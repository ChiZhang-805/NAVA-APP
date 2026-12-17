"""Carve a clean tapered channel between the fused front paws."""

from __future__ import annotations

import argparse
from pathlib import Path
import sys

import bpy


def unlit_material(name: str, color: tuple[float, float, float, float]) -> bpy.types.Material:
    material = bpy.data.materials.new(name)
    material.use_nodes = True
    nodes = material.node_tree.nodes
    nodes.clear()
    emission = nodes.new("ShaderNodeEmission")
    emission.inputs["Color"].default_value = color
    emission.inputs["Strength"].default_value = 1.0
    output = nodes.new("ShaderNodeOutputMaterial")
    material.node_tree.links.new(emission.outputs["Emission"], output.inputs["Surface"])
    return material


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--input", required=True, type=Path)
    parser.add_argument("--output", required=True, type=Path)
    parser.add_argument("--blend", required=True, type=Path)
    options = parser.parse_args(sys.argv[sys.argv.index("--") + 1 :])
    options.output.parent.mkdir(parents=True, exist_ok=True)
    options.blend.parent.mkdir(parents=True, exist_ok=True)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(options.input.resolve()))
    target = next(obj for obj in bpy.context.scene.objects if obj.type == "MESH")

    # The reconstructed body is slightly asymmetric.  This tapered cutter follows
    # the actual midpoint between its two front paws: narrow at the chest and wider
    # at floor contact, matching the approved front drawing.
    bpy.ops.mesh.primitive_cone_add(
        vertices=64,
        radius1=0.060,
        radius2=0.018,
        depth=0.70,
        end_fill_type="NGON",
        location=(-0.085, -0.73, -0.64),
    )
    cutter = bpy.context.active_object
    cutter.name = "NAVA_Paw_Gap_Cutter"
    cutter.scale.y = 8.0
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)

    bpy.context.view_layer.objects.active = target
    modifier = target.modifiers.new(name="NAVA_Clean_Paw_Gap", type="BOOLEAN")
    modifier.operation = "DIFFERENCE"
    modifier.solver = "EXACT"
    modifier.object = cutter
    bpy.ops.object.modifier_apply(modifier=modifier.name)
    bpy.data.objects.remove(cutter, do_unlink=True)

    pale = unlit_material("NAVA_Paw_Gap_Pale", (0.88, 0.94, 1.0, 1.0))
    navy = unlit_material("NAVA_Paw_Clean_Navy", (0.006, 0.025, 0.055, 1.0))
    target.data.materials.append(pale)
    pale_index = len(target.data.materials) - 1
    target.data.materials.append(navy)
    navy_index = len(target.data.materials) - 1

    for polygon in target.data.polygons:
        center = polygon.center
        if -0.16 < center.x < -0.01 and center.y < -0.35 and center.z < -0.25:
            polygon.material_index = pale_index
        elif 0.00 < center.x < 0.18 and center.y < -0.20 and center.z < -0.55:
            polygon.material_index = navy_index

    for polygon in target.data.polygons:
        polygon.use_smooth = True
    bpy.ops.object.select_all(action="DESELECT")
    target.select_set(True)
    bpy.context.view_layer.objects.active = target
    bpy.ops.wm.save_as_mainfile(filepath=str(options.blend.resolve()))
    bpy.ops.export_scene.gltf(
        filepath=str(options.output.resolve()),
        export_format="GLB",
        use_selection=True,
        export_materials="EXPORT",
        export_image_format="AUTO",
        export_apply=True,
    )


if __name__ == "__main__":
    main()
