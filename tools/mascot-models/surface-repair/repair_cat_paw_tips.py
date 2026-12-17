"""Replace only the lowest front-paw tip faces with a clean navy unlit material."""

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
    meshes = [obj for obj in bpy.context.scene.objects if obj.type == "MESH"]
    if len(meshes) != 1:
        raise RuntimeError(f"Expected one mesh, found {len(meshes)}")
    obj = meshes[0]

    navy = bpy.data.materials.new("NAVA_Paw_Tip_Navy")
    navy.use_nodes = True
    nodes = navy.node_tree.nodes
    links = navy.node_tree.links
    nodes.clear()
    output = nodes.new("ShaderNodeOutputMaterial")
    background = nodes.new("ShaderNodeBackground")
    background.inputs["Color"].default_value = (0.006, 0.025, 0.055, 1.0)
    background.inputs["Strength"].default_value = 1.0
    links.new(background.outputs["Background"], output.inputs["Surface"])
    obj.data.materials.append(navy)
    navy_index = len(obj.data.materials) - 1

    repaired = 0
    for polygon in obj.data.polygons:
        center = polygon.center
        # Front faces are -Y in the authored orientation. This narrow region
        # covers both paw bottoms while excluding the belly and grounded tail.
        if (
            center.y < -0.58
            and center.z < -0.79
            and 0.11 < abs(center.x) < 0.40
        ):
            polygon.material_index = navy_index
            repaired += 1
    if repaired < 20:
        raise RuntimeError(f"Paw-tip selection unexpectedly small: {repaired}")

    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    bpy.ops.wm.save_as_mainfile(filepath=str(options.blend.resolve()))
    bpy.ops.export_scene.gltf(
        filepath=str(options.output.resolve()),
        export_format="GLB",
        use_selection=True,
        export_materials="EXPORT",
        export_image_format="AUTO",
        export_apply=True,
    )
    print(f"NAVA_PAW_TIP_FACES={repaired}")


if __name__ == "__main__":
    main()
