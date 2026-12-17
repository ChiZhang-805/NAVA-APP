"""Assemble the immutable canonical cat with one fitted accessory for review."""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

import bpy
import bmesh
import math
from mathutils import Vector


def args() -> argparse.Namespace:
    parser = argparse.ArgumentParser()
    parser.add_argument("--cat", required=True, type=Path)
    parser.add_argument("--accessory", required=True, type=Path)
    parser.add_argument("--output", required=True, type=Path)
    parser.add_argument("--blend", required=True, type=Path)
    parser.add_argument("--accessory-scale", type=float, default=1.0)
    parser.add_argument("--accessory-offset", nargs=3, type=float, default=(0.0, 0.0, 0.0))
    parser.add_argument(
        "--accessory-trim-below",
        type=float,
        help="Final world-space Z plane used to trim and seal the fitted accessory hem.",
    )
    parser.add_argument("--accessory-texture", type=Path)
    parser.add_argument("--add-beret-band", action="store_true")
    parser.add_argument("--add-beret-under-cap", action="store_true")
    parser.add_argument("--hide-cat-crown-above", type=float)
    parser.add_argument("--hide-cat-ears-above", type=float)
    parser.add_argument("--hide-cat-ears-min-abs-x", type=float, default=0.12)
    parser.add_argument("--fold-cat-ears-above", type=float)
    parser.add_argument("--fold-cat-ears-to", type=float, default=0.40)
    parser.add_argument("--fold-cat-ears-min-abs-x", type=float, default=0.18)
    parser.add_argument("--fold-cat-ears-x-scale", type=float, default=0.72)
    parser.add_argument("--beret-band-z", type=float, default=0.49)
    parser.add_argument("--beret-band-y", type=float, default=0.01)
    parser.add_argument("--beret-under-cap-y", type=float, default=-0.09)
    parser.add_argument("--beret-band-radius-x", type=float, default=0.60)
    parser.add_argument("--beret-band-radius-y", type=float, default=0.48)
    parser.add_argument("--beret-band-tube", type=float, default=0.052)
    return parser.parse_args(sys.argv[sys.argv.index("--") + 1 :])


def import_glb(path: Path) -> list[bpy.types.Object]:
    before = set(bpy.context.scene.objects)
    bpy.ops.import_scene.gltf(filepath=str(path.resolve()))
    return list(set(bpy.context.scene.objects) - before)


def make_unlit(material: bpy.types.Material) -> None:
    if not material.use_nodes:
        return
    nodes = material.node_tree.nodes
    links = material.node_tree.links
    texture = next((node for node in nodes if node.type == "TEX_IMAGE" and node.image), None)
    output = next((node for node in nodes if node.type == "OUTPUT_MATERIAL"), None)
    if texture is None or output is None:
        return
    for link in list(output.inputs["Surface"].links):
        links.remove(link)
    unlit = nodes.new("ShaderNodeEmission")
    unlit.name = "NAVA shadowless accessory"
    unlit.inputs["Strength"].default_value = 1.0
    links.new(texture.outputs["Color"], unlit.inputs["Color"])
    links.new(unlit.outputs["Emission"], output.inputs["Surface"])


def replace_texture(material: bpy.types.Material, image: bpy.types.Image) -> None:
    if not material.use_nodes:
        return
    for node in material.node_tree.nodes:
        if node.type == "TEX_IMAGE":
            node.image = image


def solid_unlit(name: str, colour: tuple[float, float, float, float]) -> bpy.types.Material:
    material = bpy.data.materials.new(name)
    material.use_nodes = True
    nodes = material.node_tree.nodes
    links = material.node_tree.links
    nodes.clear()
    output = nodes.new("ShaderNodeOutputMaterial")
    emission = nodes.new("ShaderNodeEmission")
    emission.inputs["Color"].default_value = colour
    emission.inputs["Strength"].default_value = 1.0
    links.new(emission.outputs["Emission"], output.inputs["Surface"])
    material.diffuse_color = colour
    return material


def hide_cat_crown(objects: list[bpy.types.Object], cutoff: float) -> int:
    """Remove only the crown hidden inside a hat; keep the approved cat below it."""
    removed = 0
    for obj in objects:
        if obj.type != "MESH":
            continue
        bm = bmesh.new()
        bm.from_mesh(obj.data)
        doomed = []
        for vertex in bm.verts:
            world_position = obj.matrix_world @ vertex.co
            if world_position.z > cutoff:
                doomed.append(vertex)
        removed += len(doomed)
        if doomed:
            bmesh.ops.delete(bm, geom=doomed, context="VERTS")
            boundary = [edge for edge in bm.edges if len(edge.link_faces) == 1]
            if boundary:
                bmesh.ops.holes_fill(bm, edges=boundary, sides=0)
            bm.normal_update()
            bm.to_mesh(obj.data)
            obj.data.update()
        bm.free()
    return removed


def hide_cat_ears(objects: list[bpy.types.Object], cutoff: float, min_abs_x: float) -> int:
    """Remove ear vertices enclosed by the hat while retaining the forehead centre.

    Vertex removal is intentional here.  Deleting only faces by their centres
    can leave long surviving polygons whose ear-tip vertices stretch across the
    hat/forehead boundary and appear as rectangular spikes in the render.
    """
    removed = 0
    for obj in objects:
        if obj.type != "MESH":
            continue
        bm = bmesh.new()
        bm.from_mesh(obj.data)
        doomed = []
        for vertex in bm.verts:
            world_position = obj.matrix_world @ vertex.co
            if world_position.z > cutoff and abs(world_position.x) > min_abs_x:
                doomed.append(vertex)
        removed += len(doomed)
        if doomed:
            bmesh.ops.delete(bm, geom=doomed, context="VERTS")
            boundary = [edge for edge in bm.edges if len(edge.link_faces) == 1]
            if boundary:
                bmesh.ops.holes_fill(bm, edges=boundary, sides=0)
            bm.normal_update()
            bm.to_mesh(obj.data)
            obj.data.update()
        bm.free()
    return removed


def trim_accessory_below(objects: list[bpy.types.Object], cutoff: float) -> tuple[int, int]:
    """Cut the fitted accessory at one exact world-space plane and seal its underside."""
    cut_geometry = 0
    sealed_edges = 0
    world_point = Vector((0.0, 0.0, cutoff))
    world_normal = Vector((0.0, 0.0, 1.0))
    for obj in objects:
        if obj.type != "MESH":
            continue
        inverse = obj.matrix_world.inverted_safe()
        plane_co = inverse @ world_point
        plane_no = obj.matrix_world.to_3x3().transposed() @ world_normal
        plane_no.normalize()
        bm = bmesh.new()
        bm.from_mesh(obj.data)
        result = bmesh.ops.bisect_plane(
            bm,
            geom=list(bm.verts) + list(bm.edges) + list(bm.faces),
            dist=0.0001,
            plane_co=plane_co,
            plane_no=plane_no,
            clear_inner=True,
            clear_outer=False,
            use_snap_center=False,
        )
        cut_geometry += len(result.get("geom_cut", []))
        boundary = [edge for edge in bm.edges if len(edge.link_faces) == 1]
        sealed_edges += len(boundary)
        if boundary:
            bmesh.ops.holes_fill(bm, edges=boundary, sides=0)
        bm.normal_update()
        bm.to_mesh(obj.data)
        obj.data.update()
        bm.free()
    return cut_geometry, sealed_edges


def fold_cat_ears(
    objects: list[bpy.types.Object],
    cutoff: float,
    target_z: float,
    min_abs_x: float,
    x_scale: float,
) -> int:
    """Compress ear tips into the hat volume without cutting the cat surface."""
    moved = 0
    for obj in objects:
        if obj.type != "MESH":
            continue
        inverse = obj.matrix_world.inverted_safe()
        for vertex in obj.data.vertices:
            world = obj.matrix_world @ vertex.co
            if world.z <= cutoff or abs(world.x) <= min_abs_x:
                continue
            height = max(world.z - cutoff, 0.0)
            world.z = target_z + min(height * 0.08, 0.025)
            world.x *= x_scale
            vertex.co = inverse @ world
            moved += 1
        obj.data.update()
    return moved


def add_rolled_beret_band(options: argparse.Namespace, parent: bpy.types.Object) -> bpy.types.Object:
    """Create a softly tilted elliptical rolled band that follows the cat head."""
    segments = 96
    sides = 12
    vertices: list[tuple[float, float, float]] = []
    faces: list[tuple[int, int, int, int]] = []
    for i in range(segments):
        angle = math.tau * i / segments
        x = options.beret_band_radius_x * math.cos(angle)
        y = options.beret_band_radius_y * math.sin(angle) + options.beret_band_y
        # A small side tilt follows the asymmetrical beret without becoming a rigid ring.
        centre_z = options.beret_band_z - 0.025 * math.cos(angle) + 0.012 * math.sin(angle)
        radial = Vector((math.cos(angle), math.sin(angle), 0.0))
        for j in range(sides):
            cross = math.tau * j / sides
            offset = radial * (math.cos(cross) * options.beret_band_tube)
            offset.z = math.sin(cross) * options.beret_band_tube * 0.78
            vertices.append((x + offset.x, y + offset.y, centre_z + offset.z))
    for i in range(segments):
        ni = (i + 1) % segments
        for j in range(sides):
            nj = (j + 1) % sides
            faces.append((i * sides + j, ni * sides + j, ni * sides + nj, i * sides + nj))
    mesh = bpy.data.meshes.new("Mist beret rolled band mesh")
    mesh.from_pydata(vertices, [], faces)
    mesh.update()
    band = bpy.data.objects.new("NAVA_Mist_Beret_Rolled_Band", mesh)
    bpy.context.scene.collection.objects.link(band)
    for polygon in mesh.polygons:
        polygon.use_smooth = True
    band.data.materials.append(solid_unlit("Mist lavender rolled band", (0.52, 0.39, 0.68, 1.0)))
    band.parent = parent
    return band


def add_beret_under_cap(options: argparse.Namespace, parent: bpy.types.Object) -> bpy.types.Object:
    """Fill the hidden ear volume so no cut surface or generated gap can show."""
    bpy.ops.mesh.primitive_uv_sphere_add(
        segments=64,
        ring_count=24,
        location=(0.0, options.beret_under_cap_y, options.beret_band_z + 0.075),
    )
    cap = bpy.context.object
    cap.name = "NAVA_Mist_Beret_Under_Cap"
    cap.scale = (
        options.beret_band_radius_x * 0.98,
        options.beret_band_radius_y * 1.15,
        options.beret_band_tube * 3.00,
    )
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    for polygon in cap.data.polygons:
        polygon.use_smooth = True
    cap.data.materials.append(solid_unlit("Mist lavender under cap", (0.48, 0.35, 0.64, 1.0)))
    cap.parent = parent
    return cap


options = args()
for path in (options.cat, options.accessory):
    if not path.exists():
        raise FileNotFoundError(path)
options.output.parent.mkdir(parents=True, exist_ok=True)
options.blend.parent.mkdir(parents=True, exist_ok=True)

bpy.ops.wm.read_factory_settings(use_empty=True)
cat_objects = import_glb(options.cat)
accessory_objects = import_glb(options.accessory)
removed_cat_faces = 0
if options.hide_cat_crown_above is not None:
    removed_cat_faces = hide_cat_crown(cat_objects, options.hide_cat_crown_above)
removed_cat_ear_faces = 0
if options.hide_cat_ears_above is not None:
    removed_cat_ear_faces = hide_cat_ears(
        cat_objects,
        options.hide_cat_ears_above,
        options.hide_cat_ears_min_abs_x,
    )
folded_cat_ear_vertices = 0
if options.fold_cat_ears_above is not None:
    folded_cat_ear_vertices = fold_cat_ears(
        cat_objects,
        options.fold_cat_ears_above,
        options.fold_cat_ears_to,
        options.fold_cat_ears_min_abs_x,
        options.fold_cat_ears_x_scale,
    )
accessory_roots = [obj for obj in accessory_objects if obj.parent is None]
for obj in accessory_roots:
    obj.scale = (options.accessory_scale,) * 3
    obj.location = tuple(options.accessory_offset)

trimmed_accessory_geometry = 0
sealed_accessory_edges = 0
if options.accessory_trim_below is not None:
    bpy.context.view_layer.update()
    trimmed_accessory_geometry, sealed_accessory_edges = trim_accessory_below(
        accessory_objects,
        options.accessory_trim_below,
    )

replacement_image = None
if options.accessory_texture:
    replacement_image = bpy.data.images.load(str(options.accessory_texture.resolve()), check_existing=False)
    replacement_image.pack()

for obj in cat_objects:
    if obj.type == "MESH":
        obj.name = "NAVA_Canonical_Cat"
for obj in accessory_objects:
    if obj.type == "MESH":
        obj.name = "NAVA_Mist_Beret"
        for material in obj.data.materials:
            if material:
                if replacement_image:
                    replace_texture(material, replacement_image)
                make_unlit(material)

root = bpy.data.objects.new("NAVA_Cat_With_Mist_Beret", None)
bpy.context.scene.collection.objects.link(root)
for obj in cat_objects + accessory_objects:
    if obj.parent is None:
        obj.parent = root
root["canonicalCatUnchanged"] = True
root["accessorySlot"] = "head"
root["reviewStatus"] = "pilot"

if options.add_beret_band:
    add_rolled_beret_band(options, root)
if options.add_beret_under_cap:
    add_beret_under_cap(options, root)

bpy.context.preferences.filepaths.save_version = 0
bpy.ops.wm.save_as_mainfile(filepath=str(options.blend.resolve()))
bpy.ops.export_scene.gltf(
    filepath=str(options.output.resolve()),
    export_format="GLB",
    export_animations=False,
    export_extras=True,
    export_yup=True,
)

report = {
    "cat": str(options.cat.resolve()),
    "accessory": str(options.accessory.resolve()),
    "output": str(options.output.resolve()),
    "meshObjects": [obj.name for obj in bpy.context.scene.objects if obj.type == "MESH"],
    "bytes": options.output.stat().st_size,
    "accessoryScale": options.accessory_scale,
    "accessoryOffset": list(options.accessory_offset),
    "accessoryTrimBelow": options.accessory_trim_below,
    "trimmedAccessoryGeometry": trimmed_accessory_geometry,
    "sealedAccessoryEdges": sealed_accessory_edges,
    "accessoryTexture": str(options.accessory_texture.resolve()) if options.accessory_texture else None,
    "beretBandAdded": options.add_beret_band,
    "beretUnderCapAdded": options.add_beret_under_cap,
    "hiddenCatCrownCutoff": options.hide_cat_crown_above,
    "removedCatFaces": removed_cat_faces,
    "hiddenCatEarsAbove": options.hide_cat_ears_above,
    "hiddenCatEarsMinAbsX": options.hide_cat_ears_min_abs_x if options.hide_cat_ears_above is not None else None,
    "removedCatEarFaces": removed_cat_ear_faces,
    "foldedCatEarsAbove": options.fold_cat_ears_above,
    "foldedCatEarsTo": options.fold_cat_ears_to if options.fold_cat_ears_above is not None else None,
    "foldedCatEarVertices": folded_cat_ear_vertices,
    "beretBand": {
        "z": options.beret_band_z,
        "y": options.beret_band_y,
        "underCapY": options.beret_under_cap_y,
        "radiusX": options.beret_band_radius_x,
        "radiusY": options.beret_band_radius_y,
        "tube": options.beret_band_tube,
    } if options.add_beret_band else None,
}
options.output.with_suffix(".json").write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
print(json.dumps(report, ensure_ascii=False))
