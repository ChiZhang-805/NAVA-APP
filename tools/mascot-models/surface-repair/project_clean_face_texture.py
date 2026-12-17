"""Project a clean NAVA face into the cat's existing UV texture and bake it."""

from __future__ import annotations

import argparse
import math
from pathlib import Path
import sys

import bpy


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser()
    parser.add_argument("--input", required=True, type=Path)
    parser.add_argument("--output", required=True, type=Path)
    parser.add_argument("--evidence", required=True, type=Path)
    parser.add_argument("--texture-size", type=int, default=4096)
    return parser.parse_args(sys.argv[sys.argv.index("--") + 1 :])


def first_image(material: bpy.types.Material) -> bpy.types.Image:
    for node in material.node_tree.nodes:
        if node.type == "TEX_IMAGE" and node.image:
            return node.image
    raise RuntimeError("input material has no texture image")


def clean_face(path: Path, size: int = 1024) -> bpy.types.Image:
    pixels: list[float] = []
    for row in range(size):
        v = row / (size - 1)
        for column in range(size):
            u = column / (size - 1)
            dx = (u - 0.5) / 0.49
            color_dy = (v - 0.5) / 0.30
            alpha_dy = (v - 0.5) / 0.49
            color_radius = math.sqrt(dx * dx + color_dy * color_dy)
            alpha_radius = math.sqrt(dx * dx + alpha_dy * alpha_dy)
            edge_blend = max(0.0, min(1.0, (color_radius - 0.66) / 0.32))
            navy = (5 / 255, 24 / 255, 47 / 255)
            fur = (0.73, 0.84, 0.94)
            alpha = 1.0 - max(0.0, min(1.0, (alpha_radius - 0.96) / 0.035))
            color = tuple(navy[index] * (1.0 - edge_blend) + fur[index] * edge_blend for index in range(3)) + (alpha,)
            for center_x in (0.31, 0.69):
                eye_x = (u - center_x) / 0.13
                if abs(eye_x) <= 1.0:
                    eye_y = 0.60 + 0.060 * (1.0 - eye_x * eye_x)
                    if abs(v - eye_y) < 0.018:
                        color = (1.0, 0.995, 0.965, 1.0)
            if 0.40 <= v <= 0.50:
                half_width = 0.052 * (v - 0.40) / 0.10
                if abs(u - 0.5) <= half_width:
                    color = (1.0, 0.995, 0.965, 1.0)
            pixels.extend(color)
    image = bpy.data.images.new("NAVA_Clean_Face_Projection", width=size, height=size, alpha=True)
    image.pixels.foreach_set(pixels)
    image.filepath_raw = str(path)
    image.file_format = "PNG"
    image.save()
    image.pack()
    return image


def projection_material(
    original: bpy.types.Image,
    face: bpy.types.Image,
    bake_target: bpy.types.Image,
    bounds: tuple[tuple[float, float, float], tuple[float, float, float]],
) -> tuple[bpy.types.Material, bpy.types.Node]:
    result = bpy.data.materials.new("NAVA_Face_Projection_Bake")
    result.use_nodes = True
    nodes = result.node_tree.nodes
    nodes.clear()
    texcoord = nodes.new("ShaderNodeTexCoord")
    original_tex = nodes.new("ShaderNodeTexImage")
    original_tex.image = original
    face_tex = nodes.new("ShaderNodeTexImage")
    face_tex.image = face
    face_tex.extension = "CLIP"
    separate = nodes.new("ShaderNodeSeparateXYZ")
    map_x = nodes.new("ShaderNodeMapRange")
    map_z = nodes.new("ShaderNodeMapRange")
    geometry = nodes.new("ShaderNodeNewGeometry")
    front_dot = nodes.new("ShaderNodeVectorMath")
    front_dot.operation = "DOT_PRODUCT"
    front_dot.inputs[1].default_value = (0.0, -1.0, 0.0)
    front_mask = nodes.new("ShaderNodeMapRange")
    combine = nodes.new("ShaderNodeCombineXYZ")
    multiply = nodes.new("ShaderNodeMath")
    multiply.operation = "MULTIPLY"
    mix = nodes.new("ShaderNodeMixRGB")
    emission = nodes.new("ShaderNodeEmission")
    output = nodes.new("ShaderNodeOutputMaterial")
    bake_node = nodes.new("ShaderNodeTexImage")
    bake_node.image = bake_target

    lo, hi = bounds
    center_x, center_z = -0.19, 0.10
    radius_x, radius_z = 0.46, 0.56
    x_min = (center_x - radius_x - lo[0]) / (hi[0] - lo[0])
    x_max = (center_x + radius_x - lo[0]) / (hi[0] - lo[0])
    z_min = (center_z - radius_z - lo[2]) / (hi[2] - lo[2])
    z_max = (center_z + radius_z - lo[2]) / (hi[2] - lo[2])
    for mapper, minimum, maximum in ((map_x, x_min, x_max), (map_z, z_min, z_max)):
        mapper.inputs["From Min"].default_value = minimum
        mapper.inputs["From Max"].default_value = maximum
        mapper.inputs["To Min"].default_value = 0.0
        mapper.inputs["To Max"].default_value = 1.0
        mapper.clamp = False
    front_mask.inputs["From Min"].default_value = 0.0
    front_mask.inputs["From Max"].default_value = 0.35
    front_mask.inputs["To Min"].default_value = 0.0
    front_mask.inputs["To Max"].default_value = 1.0
    front_mask.clamp = True

    result.node_tree.links.new(texcoord.outputs["UV"], original_tex.inputs["Vector"])
    result.node_tree.links.new(texcoord.outputs["Generated"], separate.inputs["Vector"])
    result.node_tree.links.new(separate.outputs["X"], map_x.inputs["Value"])
    result.node_tree.links.new(separate.outputs["Z"], map_z.inputs["Value"])
    result.node_tree.links.new(geometry.outputs["Normal"], front_dot.inputs[0])
    result.node_tree.links.new(front_dot.outputs["Value"], front_mask.inputs["Value"])
    result.node_tree.links.new(map_x.outputs["Result"], combine.inputs["X"])
    result.node_tree.links.new(map_z.outputs["Result"], combine.inputs["Y"])
    result.node_tree.links.new(combine.outputs["Vector"], face_tex.inputs["Vector"])
    result.node_tree.links.new(face_tex.outputs["Alpha"], multiply.inputs[0])
    result.node_tree.links.new(front_mask.outputs["Result"], multiply.inputs[1])
    result.node_tree.links.new(multiply.outputs[0], mix.inputs[0])
    result.node_tree.links.new(original_tex.outputs["Color"], mix.inputs[1])
    result.node_tree.links.new(face_tex.outputs["Color"], mix.inputs[2])
    result.node_tree.links.new(mix.outputs["Color"], emission.inputs["Color"])
    result.node_tree.links.new(emission.outputs["Emission"], output.inputs["Surface"])
    nodes.active = bake_node
    bake_node.select = True
    return result, bake_node


def final_material(image: bpy.types.Image) -> bpy.types.Material:
    result = bpy.data.materials.new("NAVA_Cat_Final")
    result.use_nodes = True
    shader = next(node for node in result.node_tree.nodes if node.type == "BSDF_PRINCIPLED")
    texture = result.node_tree.nodes.new("ShaderNodeTexImage")
    texture.image = image
    result.node_tree.links.new(texture.outputs["Color"], shader.inputs["Base Color"])
    shader.inputs["Metallic"].default_value = 0.0
    shader.inputs["Roughness"].default_value = 0.86
    return result


def main() -> None:
    options = parse_args()
    options.output.parent.mkdir(parents=True, exist_ok=True)
    options.evidence.mkdir(parents=True, exist_ok=True)
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)
    bpy.ops.import_scene.gltf(filepath=str(options.input.resolve(strict=True)))
    obj = max((item for item in bpy.context.scene.objects if item.type == "MESH"), key=lambda item: len(item.data.vertices))
    original = first_image(obj.data.materials[0])
    face = clean_face(options.evidence / "clean-face-projection.png")
    baked = bpy.data.images.new(
        "NAVA_Cat_Final_BaseColor",
        width=options.texture_size,
        height=options.texture_size,
        alpha=False,
    )
    baked.generated_color = (0.74, 0.86, 0.96, 1.0)
    coords = [vertex.co for vertex in obj.data.vertices]
    bounds = (
        tuple(min(co[axis] for co in coords) for axis in range(3)),
        tuple(max(co[axis] for co in coords) for axis in range(3)),
    )
    bake_material, bake_node = projection_material(original, face, baked, bounds)
    obj.data.materials.clear()
    obj.data.materials.append(bake_material)
    obj.active_material.node_tree.nodes.active = bake_node
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.context.scene.render.engine = "CYCLES"
    bpy.context.scene.cycles.samples = 1
    bpy.context.scene.render.bake.use_clear = True
    bpy.ops.object.bake(type="EMIT", use_selected_to_active=False, margin=12)
    baked.filepath_raw = str(options.evidence / "final-base-color.png")
    baked.file_format = "PNG"
    baked.save()
    baked.pack()
    obj.data.materials.clear()
    obj.data.materials.append(final_material(baked))
    bpy.ops.export_scene.gltf(
        filepath=str(options.output.resolve()),
        export_format="GLB",
        use_selection=True,
        export_animations=False,
        export_image_format="JPEG",
        export_jpeg_quality=95,
        export_image_quality=95,
        export_yup=True,
    )
    print(f"OUTPUT={options.output.resolve()}")
    print(f"VERTICES={len(obj.data.vertices)}")
    print(f"BYTES={options.output.stat().st_size}")


if __name__ == "__main__":
    main()
