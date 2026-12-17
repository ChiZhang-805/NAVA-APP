"""Optimize a Meshy cat while preserving its authored UV texture exactly."""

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
    parser.add_argument("--texture", required=True, type=Path)
    parser.add_argument("--target-triangles", type=int, default=120000)
    parser.add_argument("--texture-size", type=int, default=4096)
    options = parser.parse_args(sys.argv[sys.argv.index("--") + 1 :])
    options.output.parent.mkdir(parents=True, exist_ok=True)
    options.blend.parent.mkdir(parents=True, exist_ok=True)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(options.input.resolve()))
    meshes = [obj for obj in bpy.context.scene.objects if obj.type == "MESH"]
    if len(meshes) != 1:
        raise RuntimeError(f"Expected one mesh, found {len(meshes)}")
    obj = meshes[0]
    obj.name = "NAVA_Cat_Final"
    obj.data.name = "NAVA_Cat_Final_Mesh"
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)

    for polygon in obj.data.polygons:
        polygon.use_smooth = True
    triangle_count = sum(len(polygon.vertices) - 2 for polygon in obj.data.polygons)
    if triangle_count > options.target_triangles:
        decimate = obj.modifiers.new("NAVA_Mobile_Decimate", "DECIMATE")
        decimate.decimate_type = "COLLAPSE"
        decimate.ratio = options.target_triangles / triangle_count
        decimate.use_collapse_triangulate = True
        decimate.use_symmetry = False
        bpy.ops.object.modifier_apply(modifier=decimate.name)

    texture_images: list[bpy.types.Image] = []
    for material in obj.data.materials:
        if material is None or not material.use_nodes:
            continue
        nodes = material.node_tree.nodes
        links = material.node_tree.links
        texture = next((node for node in nodes if node.type == "TEX_IMAGE" and node.image), None)
        output = next((node for node in nodes if node.type == "OUTPUT_MATERIAL"), None)
        if texture is None or output is None:
            continue
        texture_images.append(texture.image)
        for link in list(links):
            if link.to_node == output and link.to_socket == output.inputs["Surface"]:
                links.remove(link)
        unlit = nodes.new("ShaderNodeBackground")
        unlit.name = "NAVA_Unlit"
        unlit.inputs["Strength"].default_value = 1.0
        links.new(texture.outputs["Color"], unlit.inputs["Color"])
        links.new(unlit.outputs["Background"], output.inputs["Surface"])

    for index, image in enumerate(dict.fromkeys(texture_images)):
        image.scale(options.texture_size, options.texture_size)
        texture_path = options.texture if index == 0 else options.texture.with_stem(f"{options.texture.stem}-{index}")
        texture_path.parent.mkdir(parents=True, exist_ok=True)
        image.filepath_raw = str(texture_path.resolve())
        image.file_format = "JPEG"
        image.save()
        encoded = texture_path.read_bytes()
        image.pack(data=encoded, data_len=len(encoded))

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
