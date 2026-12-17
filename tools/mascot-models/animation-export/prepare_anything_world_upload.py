"""Prepare a visually faithful, size-bounded GLB for Anything World upload."""

from __future__ import annotations

import argparse
from pathlib import Path
import sys

import bpy


def parse_args() -> argparse.Namespace:
    values = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    parser = argparse.ArgumentParser()
    parser.add_argument("--input", required=True)
    parser.add_argument("--output", required=True)
    parser.add_argument("--texture-size", type=int, default=4096)
    return parser.parse_args(values)


def reset() -> None:
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)


def base_color_image(material: bpy.types.Material) -> bpy.types.Image:
    if not material or not material.use_nodes:
        raise RuntimeError("source material has no nodes")
    principled = next((node for node in material.node_tree.nodes if node.type == "BSDF_PRINCIPLED"), None)
    if principled:
        base = principled.inputs.get("Base Color")
        if base and base.is_linked:
            source = base.links[0].from_node
            if source.type == "TEX_IMAGE" and source.image:
                return source.image
    candidates = [
        node.image for node in material.node_tree.nodes
        if node.type == "TEX_IMAGE" and node.image and "normal" not in node.image.name.lower()
        and "metallic" not in node.image.name.lower() and "roughness" not in node.image.name.lower()
    ]
    if len(candidates) != 1:
        raise RuntimeError("could not identify one base-color image")
    return candidates[0]


def simplified_material(image: bpy.types.Image) -> bpy.types.Material:
    material = bpy.data.materials.new("NAVA_Cat_AnythingWorld")
    material.use_nodes = True
    nodes = material.node_tree.nodes
    nodes.clear()
    output = nodes.new("ShaderNodeOutputMaterial")
    shader = nodes.new("ShaderNodeBsdfPrincipled")
    texture = nodes.new("ShaderNodeTexImage")
    texture.image = image
    shader.inputs["Metallic"].default_value = 0.0
    shader.inputs["Roughness"].default_value = 0.86
    material.node_tree.links.new(texture.outputs["Color"], shader.inputs["Base Color"])
    material.node_tree.links.new(shader.outputs["BSDF"], output.inputs["Surface"])
    return material


def main() -> None:
    args = parse_args()
    source = Path(args.input).resolve(strict=True)
    output = Path(args.output).resolve()
    output.parent.mkdir(parents=True, exist_ok=True)
    reset()
    bpy.ops.import_scene.gltf(filepath=str(source))
    meshes = [obj for obj in bpy.context.scene.objects if obj.type == "MESH"]
    if len(meshes) != 1:
        raise RuntimeError(f"expected one mesh, found {len(meshes)}")
    mesh = meshes[0]
    if len(mesh.data.vertices) > 20_000:
        raise RuntimeError(f"vertex limit exceeded: {len(mesh.data.vertices)}")
    if not mesh.data.materials:
        raise RuntimeError("mesh has no material")
    image = base_color_image(mesh.data.materials[0])
    width, height = image.size
    scale = min(1.0, args.texture_size / max(width, height))
    if scale < 1.0:
        image.scale(max(1, round(width * scale)), max(1, round(height * scale)))
    material = simplified_material(image)
    mesh.data.materials.clear()
    mesh.data.materials.append(material)
    bpy.context.view_layer.objects.active = mesh
    mesh.select_set(True)
    bpy.ops.export_scene.gltf(
        filepath=str(output),
        export_format="GLB",
        use_selection=True,
        export_animations=False,
        export_materials="EXPORT",
        export_image_format="JPEG",
        export_jpeg_quality=95,
        export_image_quality=95,
        export_unused_images=False,
        export_yup=True,
    )
    if not output.exists() or output.stat().st_size <= 0:
        raise RuntimeError("export did not produce a GLB")
    print(f"ANYTHING_WORLD_UPLOAD={output}")
    print(f"BYTES={output.stat().st_size}")
    print(f"VERTICES={len(mesh.data.vertices)}")


if __name__ == "__main__":
    main()
