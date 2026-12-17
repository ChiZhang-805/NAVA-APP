"""Turn a fragmented Meshy beret extraction into one smooth reviewable prop.

The worn-character reconstruction is used only as a shape source.  Voxel
remeshing removes the hundreds of disconnected texture-shell fragments and the
result receives a fresh UV layout plus the reviewed lavender felt texture.

Run with Blender::

    blender --background --factory-startup --python refine_extracted_beret.py -- \
      --input fitted.glb --texture felt.png --output refined.glb --blend refined.blend
"""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

import bpy
import bmesh


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser()
    parser.add_argument("--input", required=True, type=Path)
    parser.add_argument("--texture", required=True, type=Path)
    parser.add_argument("--output", required=True, type=Path)
    parser.add_argument("--blend", required=True, type=Path)
    parser.add_argument("--voxel-size", type=float, default=0.018)
    parser.add_argument("--smooth-iterations", type=int, default=5)
    parser.add_argument("--target-triangles", type=int, default=18000)
    parser.add_argument(
        "--crop-below",
        type=float,
        help="Discard generated cat/fur fragments below this fitted Z before remeshing.",
    )
    parser.add_argument(
        "--convex-hull",
        action="store_true",
        help="Rebuild a continuous outer cap from the extracted silhouette points.",
    )
    return parser.parse_args(sys.argv[sys.argv.index("--") + 1 :])


def make_unlit_felt(texture_path: Path) -> bpy.types.Material:
    image = bpy.data.images.load(str(texture_path.resolve()), check_existing=False)
    image.pack()
    material = bpy.data.materials.new("Mist lavender felt")
    material.use_nodes = True
    nodes = material.node_tree.nodes
    links = material.node_tree.links
    nodes.clear()
    output = nodes.new("ShaderNodeOutputMaterial")
    texture = nodes.new("ShaderNodeTexImage")
    texture.image = image
    emission = nodes.new("ShaderNodeEmission")
    emission.inputs["Strength"].default_value = 1.0
    links.new(texture.outputs["Color"], emission.inputs["Color"])
    links.new(emission.outputs["Emission"], output.inputs["Surface"])
    return material


options = parse_args()
for path in (options.input, options.texture):
    if not path.exists():
        raise FileNotFoundError(path)
options.output.parent.mkdir(parents=True, exist_ok=True)
options.blend.parent.mkdir(parents=True, exist_ok=True)

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(options.input.resolve()))
meshes = [obj for obj in bpy.context.scene.objects if obj.type == "MESH"]
if len(meshes) != 1:
    raise RuntimeError(f"Expected one extracted beret mesh, found {len(meshes)}")
obj = meshes[0]
obj.name = "NAVA_Mist_Beret_Refined"

cropped_faces = 0
sealed_crop_edges = 0
if options.crop_below is not None:
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    doomed = [face for face in bm.faces if face.calc_center_median().z < options.crop_below]
    cropped_faces = len(doomed)
    if doomed:
        bmesh.ops.delete(bm, geom=doomed, context="FACES")
        loose = [vert for vert in bm.verts if not vert.link_faces]
        if loose:
            bmesh.ops.delete(bm, geom=loose, context="VERTS")
        bm.to_mesh(obj.data)
        obj.data.update()
    bm.free()

if options.convex_hull:
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.mesh.convex_hull(
        delete_unused=True,
        use_existing_faces=False,
        make_holes=False,
        join_triangles=True,
    )
    bpy.ops.object.mode_set(mode="OBJECT")

# Realize the imported geometry before voxel reconstruction.
bpy.context.view_layer.objects.active = obj
obj.select_set(True)
bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
obj.data.remesh_voxel_size = options.voxel_size
obj.data.remesh_voxel_adaptivity = 0.0
bpy.ops.object.voxel_remesh()

smooth = obj.modifiers.new("Broad felt smoothing", "SMOOTH")
smooth.factor = 0.22
smooth.iterations = options.smooth_iterations
bpy.ops.object.modifier_apply(modifier=smooth.name)

# The initial crop removes most generated cat/fur geometry before the voxel
# reconstruction.  Voxel remeshing can soften that rough boundary into a
# scalloped hem, so make one exact planar cut after smoothing and seal it.  The
# fitted hat band hides this underside, while the exterior silhouette stays
# continuous in front, profile, and rear views.
if options.crop_below is not None:
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    bmesh.ops.bisect_plane(
        bm,
        geom=list(bm.verts) + list(bm.edges) + list(bm.faces),
        dist=0.0001,
        plane_co=(0.0, 0.0, options.crop_below),
        plane_no=(0.0, 0.0, 1.0),
        clear_inner=True,
        clear_outer=False,
        use_snap_center=False,
    )
    boundary = [edge for edge in bm.edges if len(edge.link_faces) == 1]
    sealed_crop_edges = len(boundary)
    if boundary:
        bmesh.ops.holes_fill(bm, edges=boundary, sides=0)
    bm.normal_update()
    bm.to_mesh(obj.data)
    obj.data.update()
    bm.free()

if len(obj.data.polygons) > options.target_triangles:
    decimate = obj.modifiers.new("Mobile silhouette reduction", "DECIMATE")
    decimate.ratio = options.target_triangles / len(obj.data.polygons)
    decimate.use_collapse_triangulate = True
    bpy.ops.object.modifier_apply(modifier=decimate.name)

for polygon in obj.data.polygons:
    polygon.use_smooth = True

# Voxel remeshing creates new vertices, so rebuild rather than reuse stale UVs.
bpy.ops.object.mode_set(mode="EDIT")
bpy.ops.mesh.select_all(action="SELECT")
bpy.ops.uv.smart_project(angle_limit=1.15192, island_margin=0.02)
bpy.ops.object.mode_set(mode="OBJECT")

obj.data.materials.clear()
obj.data.materials.append(make_unlit_felt(options.texture))
obj["source"] = "Refined from Meshy two-view worn-character beret extraction"
obj["voxelSize"] = options.voxel_size
obj["smoothIterations"] = options.smooth_iterations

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
    "input": str(options.input.resolve()),
    "texture": str(options.texture.resolve()),
    "output": str(options.output.resolve()),
    "blend": str(options.blend.resolve()),
    "voxelSize": options.voxel_size,
    "smoothIterations": options.smooth_iterations,
    "cropBelow": options.crop_below,
    "croppedFaces": cropped_faces,
    "sealedCropEdges": sealed_crop_edges,
    "convexHull": options.convex_hull,
    "vertices": len(obj.data.vertices),
    "polygons": len(obj.data.polygons),
    "bytes": options.output.stat().st_size,
}
options.output.with_suffix(".json").write_text(json.dumps(report, indent=2), encoding="utf-8")
print(json.dumps(report))
