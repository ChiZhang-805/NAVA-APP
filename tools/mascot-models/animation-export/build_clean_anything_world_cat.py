"""Build a smooth, clean NAVA cat from a fragmented Meshy source.

The Meshy model is used only as a silhouette envelope.  Its fragmented texture
and face geometry are deliberately discarded so that shell seams, duplicate
eyes, and white thread artifacts cannot survive into the upload asset.
"""

from __future__ import annotations

import argparse
import math
from pathlib import Path
import sys

import bpy
from mathutils import Vector


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser()
    parser.add_argument("--input", required=True, type=Path)
    parser.add_argument("--output", required=True, type=Path)
    parser.add_argument("--evidence", required=True, type=Path)
    parser.add_argument("--voxel-size", type=float, default=0.032)
    return parser.parse_args(sys.argv[sys.argv.index("--") + 1 :])


def reset() -> None:
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)


def principled(name: str, color: tuple[float, float, float, float], roughness: float = 0.88) -> bpy.types.Material:
    material = bpy.data.materials.new(name)
    material.use_nodes = True
    shader = next(node for node in material.node_tree.nodes if node.type == "BSDF_PRINCIPLED")
    shader.inputs["Base Color"].default_value = color
    shader.inputs["Metallic"].default_value = 0.0
    shader.inputs["Roughness"].default_value = roughness
    return material


def surface_y(body: bpy.types.Object, x: float, z: float, offset: float) -> float:
    hit, location, _normal, _index = body.ray_cast(
        Vector((x, -2.0, z)), Vector((0.0, 1.0, 0.0)), distance=4.0
    )
    return (location.y if hit else -0.93) - offset


def make_mask(body: bpy.types.Object, material: bpy.types.Material) -> bpy.types.Object:
    center_x, center_z = -0.10, 0.14
    radius_x, radius_z = 0.39, 0.31
    rings, segments = 14, 56
    vertices = [(center_x, surface_y(body, center_x, center_z, 0.006), center_z)]
    for ring in range(1, rings + 1):
        scale = ring / rings
        for segment in range(segments):
            angle = 2.0 * math.pi * segment / segments
            x = center_x + radius_x * scale * math.cos(angle)
            z = center_z + radius_z * scale * math.sin(angle)
            vertices.append((x, surface_y(body, x, z, 0.006), z))
    faces = []
    for segment in range(segments):
        faces.append((0, 1 + segment, 1 + (segment + 1) % segments))
    for ring in range(1, rings):
        inner = 1 + (ring - 1) * segments
        outer = 1 + ring * segments
        for segment in range(segments):
            nxt = (segment + 1) % segments
            faces.append((inner + segment, outer + segment, outer + nxt, inner + nxt))
    mesh = bpy.data.meshes.new("NAVA_Face_Mask_Mesh")
    mesh.from_pydata(vertices, [], faces)
    mesh.update()
    mask = bpy.data.objects.new("NAVA_Face_Mask", mesh)
    bpy.context.collection.objects.link(mask)
    mask.data.materials.append(material)
    for polygon in mask.data.polygons:
        polygon.use_smooth = True
    return mask


def tube_from_points(name: str, body: bpy.types.Object, points_xz: list[tuple[float, float]], material: bpy.types.Material, bevel: float) -> bpy.types.Object:
    curve = bpy.data.curves.new(name + "_Curve", type="CURVE")
    curve.dimensions = "3D"
    curve.resolution_u = 2
    curve.bevel_depth = bevel
    curve.bevel_resolution = 3
    spline = curve.splines.new("BEZIER")
    spline.bezier_points.add(len(points_xz) - 1)
    for point, (x, z) in zip(spline.bezier_points, points_xz):
        point.co = (x, surface_y(body, x, z, 0.016), z)
        point.handle_left_type = "AUTO"
        point.handle_right_type = "AUTO"
    obj = bpy.data.objects.new(name, curve)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(material)
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.convert(target="MESH")
    obj.select_set(False)
    return obj


def make_nose(body: bpy.types.Object, material: bpy.types.Material) -> bpy.types.Object:
    points = [(-0.10, 0.06), (-0.145, 0.115), (-0.055, 0.115)]
    verts = [(x, surface_y(body, x, z, 0.018), z) for x, z in points]
    mesh = bpy.data.meshes.new("NAVA_Nose_Mesh")
    mesh.from_pydata(verts, [], [(0, 1, 2)])
    mesh.update()
    nose = bpy.data.objects.new("NAVA_Nose", mesh)
    bpy.context.collection.objects.link(nose)
    nose.data.materials.append(material)
    return nose


def main() -> None:
    options = parse_args()
    options.output.parent.mkdir(parents=True, exist_ok=True)
    options.evidence.mkdir(parents=True, exist_ok=True)
    reset()
    bpy.ops.import_scene.gltf(filepath=str(options.input.resolve()))
    source = max((obj for obj in bpy.context.scene.objects if obj.type == "MESH"), key=lambda obj: len(obj.data.vertices))

    body = source.copy()
    body.data = source.data.copy()
    body.name = "NAVA_Cat_Body"
    bpy.context.collection.objects.link(body)

    # Meshy reconstructed the head ruff and torso as adjacent shells, leaving a
    # dark belt-like groove around the back.  Add one fully enclosed, overlapping
    # volume before the voxel union so the final surface is continuous there.
    bpy.ops.mesh.primitive_torus_add(
        major_segments=64,
        minor_segments=16,
        major_radius=0.43,
        minor_radius=0.115,
        location=(-0.10, 0.0, 0.11),
    )
    bridge = bpy.context.active_object
    bridge.name = "Temporary_Neck_Bridge"
    bridge.scale = (1.0, 0.92, 1.0)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    bpy.ops.object.select_all(action="DESELECT")
    body.select_set(True)
    bridge.select_set(True)
    bpy.context.view_layer.objects.active = body
    bpy.ops.object.join()

    bpy.context.view_layer.objects.active = body
    body.select_set(True)
    body.data.remesh_voxel_size = options.voxel_size
    body.data.remesh_voxel_adaptivity = 0.0
    bpy.ops.object.voxel_remesh()
    body.select_set(False)
    bpy.data.objects.remove(source, do_unlink=True)

    smooth = body.modifiers.new("Gentle_Surface", type="SMOOTH")
    smooth.factor = 0.22
    smooth.iterations = 2
    bpy.context.view_layer.objects.active = body
    body.select_set(True)
    bpy.ops.object.modifier_apply(modifier=smooth.name)
    body.select_set(False)
    for polygon in body.data.polygons:
        polygon.use_smooth = True

    body.data.materials.clear()
    body.data.materials.append(principled("NAVA_Ice_Fur", (0.78, 0.90, 0.98, 1.0), 0.92))
    navy = principled("NAVA_Navy_Mask", (0.012, 0.042, 0.085, 1.0), 0.84)
    white = principled("NAVA_Face_White", (1.0, 0.995, 0.965, 1.0), 0.72)

    parts = [body, make_mask(body, navy)]
    left_eye = [(-0.285 + i * 0.012, 0.205 + 0.045 * (1.0 - ((i - 8) / 8) ** 2)) for i in range(17)]
    right_eye = [(0.005 + i * 0.012, 0.205 + 0.045 * (1.0 - ((i - 8) / 8) ** 2)) for i in range(17)]
    parts.append(tube_from_points("NAVA_Left_Eye", body, left_eye, white, 0.018))
    parts.append(tube_from_points("NAVA_Right_Eye", body, right_eye, white, 0.018))
    parts.append(make_nose(body, white))

    total_vertices = sum(len(obj.data.vertices) for obj in parts)
    if total_vertices >= 20_000:
        raise RuntimeError(f"asset exceeds Anything World vertex budget: {total_vertices}")

    for obj in parts:
        obj["purpose"] = "Anything World smooth animation source"
        obj.select_set(True)
    bpy.context.view_layer.objects.active = body
    bpy.ops.export_scene.gltf(
        filepath=str(options.output.resolve()),
        export_format="GLB",
        use_selection=True,
        export_animations=False,
        export_skins=False,
        export_yup=True,
        export_apply=True,
        export_image_format="AUTO",
    )
    print(f"OUTPUT={options.output.resolve()}")
    print(f"VERTICES={total_vertices}")
    print(f"BODY_VERTICES={len(body.data.vertices)}")
    print(f"BYTES={options.output.stat().st_size}")


if __name__ == "__main__":
    main()
