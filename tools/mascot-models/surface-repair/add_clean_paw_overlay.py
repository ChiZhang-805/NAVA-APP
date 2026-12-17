"""Cover a localized paw texture bake miss with a closed, flush navy paw cap."""

from __future__ import annotations

import argparse
from pathlib import Path
import sys

import bpy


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

    material = bpy.data.materials.new("NAVA_Paw_Navy_Unlit")
    material.use_nodes = True
    nodes = material.node_tree.nodes
    nodes.clear()
    emission = nodes.new("ShaderNodeEmission")
    emission.inputs["Color"].default_value = (0.006, 0.025, 0.055, 1.0)
    emission.inputs["Strength"].default_value = 1.0
    output = nodes.new("ShaderNodeOutputMaterial")
    material.node_tree.links.new(emission.outputs["Emission"], output.inputs["Surface"])

    # The Meshy bake miss is confined to the lower half of the viewer-right paw.
    # A mostly embedded ellipsoid exposes only a smooth front cap, matching the
    # paw's existing rounded volume without touching the white gap between paws.
    bpy.ops.mesh.primitive_uv_sphere_add(
        segments=64,
        ring_count=32,
        location=(0.080, -0.790, -0.850),
    )
    cap = bpy.context.active_object
    cap.name = "NAVA_Right_Paw_Clean_Cap"
    cap.scale = (0.055, 0.025, 0.090)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    cap.data.materials.append(material)
    for polygon in cap.data.polygons:
        polygon.use_smooth = True

    bpy.ops.object.select_all(action="SELECT")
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
