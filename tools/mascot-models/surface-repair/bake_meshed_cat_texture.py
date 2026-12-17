"""Bake a Meshy source texture onto a continuous fused mascot shell."""

from __future__ import annotations

import argparse
from pathlib import Path
import sys

import bpy


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser()
    parser.add_argument("--source", required=True, type=Path)
    parser.add_argument("--target", required=True, type=Path)
    parser.add_argument("--output", required=True, type=Path)
    parser.add_argument("--blend", required=True, type=Path)
    parser.add_argument("--texture", required=True, type=Path)
    parser.add_argument("--size", type=int, default=4096)
    parser.add_argument("--cage-extrusion", type=float, default=0.04)
    return parser.parse_args(sys.argv[sys.argv.index("--") + 1 :])


def import_single(path: Path, name: str) -> bpy.types.Object:
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str(path.resolve()))
    meshes = [obj for obj in bpy.data.objects if obj not in before and obj.type == "MESH"]
    if len(meshes) != 1:
        raise RuntimeError(f"Expected one mesh in {path}, found {len(meshes)}")
    meshes[0].name = name
    return meshes[0]


def select_only(*objects: bpy.types.Object, active: bpy.types.Object) -> None:
    bpy.ops.object.select_all(action="DESELECT")
    for obj in objects:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = active


def main() -> None:
    options = parse_args()
    for path in (options.output, options.blend, options.texture):
        path.parent.mkdir(parents=True, exist_ok=True)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    source = import_single(options.source, "Meshy_Texture_Source")
    target = import_single(options.target, "NAVA_Cat_Final")

    select_only(target, active=target)
    for layer in list(target.data.uv_layers):
        target.data.uv_layers.remove(layer)
    target.data.uv_layers.new(name="NAVA_Final_UV")
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.smart_project(angle_limit=1.15192, island_margin=0.012)
    bpy.ops.object.mode_set(mode="OBJECT")

    image = bpy.data.images.new(
        "NAVA_Cat_Baked_BaseColor",
        width=options.size,
        height=options.size,
        alpha=False,
        float_buffer=False,
    )
    image.generated_color = (0.88, 0.94, 1.0, 1.0)

    material = bpy.data.materials.new("NAVA_Cat_Shadowless")
    material.use_nodes = True
    nodes = material.node_tree.nodes
    links = material.node_tree.links
    nodes.clear()
    output = nodes.new("ShaderNodeOutputMaterial")
    principled = nodes.new("ShaderNodeBsdfPrincipled")
    texture = nodes.new("ShaderNodeTexImage")
    texture.image = image
    texture.interpolation = "Linear"
    links.new(texture.outputs["Color"], principled.inputs["Base Color"])
    links.new(principled.outputs["BSDF"], output.inputs["Surface"])
    target.data.materials.clear()
    target.data.materials.append(material)
    nodes.active = texture
    texture.select = True

    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.samples = 1
    scene.render.bake.use_selected_to_active = True
    scene.render.bake.cage_extrusion = options.cage_extrusion
    scene.render.bake.margin = 64
    scene.render.bake.use_clear = True
    select_only(source, target, active=target)
    bpy.ops.object.bake(type="DIFFUSE", pass_filter={"COLOR"})

    image.filepath_raw = str(options.texture.resolve())
    image.file_format = "PNG"
    image.save()
    encoded = options.texture.read_bytes()
    image.pack(data=encoded, data_len=len(encoded))

    # Background shader maps to KHR_materials_unlit in the glTF exporter.
    links.remove(principled.outputs["BSDF"].links[0])
    nodes.remove(principled)
    unlit = nodes.new("ShaderNodeBackground")
    unlit.name = "NAVA_Unlit"
    unlit.inputs["Strength"].default_value = 1.0
    links.new(texture.outputs["Color"], unlit.inputs["Color"])
    links.new(unlit.outputs["Background"], output.inputs["Surface"])

    bpy.data.objects.remove(source, do_unlink=True)
    select_only(target, active=target)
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
