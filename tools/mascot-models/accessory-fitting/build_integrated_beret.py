"""Build a single sealed beret mesh matched to the approved NAVA cat proportions."""

from __future__ import annotations

import argparse
import json
import math
import sys
from pathlib import Path

import bpy
from mathutils import Vector


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser()
    parser.add_argument("--texture", required=True, type=Path)
    parser.add_argument("--output", required=True, type=Path)
    parser.add_argument("--blend", required=True, type=Path)
    parser.add_argument("--voxel-size", type=float, default=0.012)
    return parser.parse_args(sys.argv[sys.argv.index("--") + 1 :])


def felt_material(texture_path: Path) -> bpy.types.Material:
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


def apply_transform(obj: bpy.types.Object) -> None:
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    obj.select_set(False)


options = parse_args()
if not options.texture.exists():
    raise FileNotFoundError(options.texture)
options.output.parent.mkdir(parents=True, exist_ok=True)
options.blend.parent.mkdir(parents=True, exist_ok=True)

bpy.ops.wm.read_factory_settings(use_empty=True)

# The whole crown and its lower turn-in are one continuous profile.  Earlier
# candidates added a torus and an under-cap here; those parts read as a second
# floating hat layer and could leave a visible line above the forehead.
profile = (
    # z, radius x, radius y, x shift, y centre
    # The lower rings extend farther towards the face so the hat physically
    # overlaps the forehead instead of sitting behind it in front/profile view.
    (0.398, 0.475, 0.535, 0.000, -0.060),
    (0.415, 0.505, 0.545, 0.002, -0.060),
    (0.445, 0.545, 0.535, 0.008, -0.060),
    (0.492, 0.595, 0.510, 0.018, -0.058),
    (0.555, 0.625, 0.490, 0.032, -0.056),
    (0.625, 0.612, 0.474, 0.047, -0.055),
    (0.688, 0.565, 0.450, 0.060, -0.055),
    (0.742, 0.475, 0.405, 0.070, -0.055),
    (0.782, 0.335, 0.325, 0.076, -0.055),
    (0.807, 0.165, 0.185, 0.078, -0.055),
)
segments = 160
vertices: list[tuple[float, float, float]] = []
faces: list[tuple[int, ...]] = []

for z, radius_x, radius_y, shift_x, centre_y in profile:
    height_factor = (z - profile[0][0]) / (profile[-1][0] - profile[0][0])
    for segment in range(segments):
        angle = math.tau * segment / segments
        positive_x = max(math.cos(angle), 0.0)
        # One restrained side relaxation makes the beret feel worn while the
        # lower contact edge remains centred and entirely on the cat's head.
        x = shift_x + radius_x * math.cos(angle)
        y = centre_y + radius_y * math.sin(angle)
        local_z = z - 0.014 * positive_x * height_factor
        vertices.append((x, y, local_z))

for ring in range(len(profile) - 1):
    next_ring = ring + 1
    for segment in range(segments):
        next_segment = (segment + 1) % segments
        faces.append(
            (
                ring * segments + segment,
                ring * segments + next_segment,
                next_ring * segments + next_segment,
                next_ring * segments + segment,
            )
        )

bottom_index = len(vertices)
vertices.append((0.0, -0.060, 0.398))
top_index = len(vertices)
vertices.append((0.078, -0.055, 0.814))
for segment in range(segments):
    next_segment = (segment + 1) % segments
    faces.append((bottom_index, next_segment, segment))
    top_ring = (len(profile) - 1) * segments
    faces.append((top_ring + segment, top_ring + next_segment, top_index))

crown_mesh = bpy.data.meshes.new("Integrated beret crown mesh")
crown_mesh.from_pydata(vertices, [], faces)
crown_mesh.update()
crown = bpy.data.objects.new("Beret_Crown_Source", crown_mesh)
bpy.context.scene.collection.objects.link(crown)
for polygon in crown.data.polygons:
    polygon.use_smooth = True

# Rounded stalk, leaning with the crown instead of standing as a rigid peg.
bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, location=(0.075, -0.035, 0.842))
stalk = bpy.context.object
stalk.name = "Beret_Stalk_Source"
stalk.scale = (0.036, 0.034, 0.070)
stalk.rotation_euler[1] = -0.18
apply_transform(stalk)

# Join overlapping closed sources and voxel-remesh once.  This is the step that
# makes crown, edge, and stalk one sealed manifold-looking cloth surface.
bpy.ops.object.select_all(action="DESELECT")
for obj in (crown, stalk):
    obj.select_set(True)
bpy.context.view_layer.objects.active = crown
bpy.ops.object.join()
hat = crown
hat.name = "NAVA_Mist_Beret_Integrated"
hat.data.remesh_voxel_size = options.voxel_size
hat.data.remesh_voxel_adaptivity = 0.0
bpy.ops.object.voxel_remesh()

# Bake the designed placement into vertices.  The wardrobe assembler treats an
# imported root object as an accessory transform and resets that root to zero;
# baking here keeps the hat on the cat's head after round-trip GLB import.
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)

smooth = hat.modifiers.new("Soft integrated felt", "SMOOTH")
smooth.factor = 0.16
smooth.iterations = 4
bpy.context.view_layer.objects.active = hat
bpy.ops.object.modifier_apply(modifier=smooth.name)

for polygon in hat.data.polygons:
    polygon.use_smooth = True

bpy.ops.object.mode_set(mode="EDIT")
bpy.ops.mesh.select_all(action="SELECT")
bpy.ops.uv.smart_project(angle_limit=1.15192, island_margin=0.02)
bpy.ops.object.mode_set(mode="OBJECT")

hat.data.materials.append(felt_material(options.texture))
hat["construction"] = "single continuous-profile crown and voxel-unioned stalk"
hat["accessorySlot"] = "head"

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
    "output": str(options.output.resolve()),
    "blend": str(options.blend.resolve()),
    "voxelSize": options.voxel_size,
    "vertices": len(hat.data.vertices),
    "polygons": len(hat.data.polygons),
    "bytes": options.output.stat().st_size,
    "bounds": [list(hat.bound_box[0]), list(hat.bound_box[6])],
}
options.output.with_suffix(".json").write_text(json.dumps(report, indent=2), encoding="utf-8")
print(json.dumps(report))
