"""Bake a clean NAVA face into the existing GLB UV texture without extra geometry."""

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
    parser.add_argument("--texture", required=True, type=Path)
    parser.add_argument("--texture-size", type=int, default=4096)
    return parser.parse_args(sys.argv[sys.argv.index("--") + 1 :])


def source_image(material: bpy.types.Material) -> bpy.types.Image:
    for node in material.node_tree.nodes:
        if node.type == "TEX_IMAGE" and node.image:
            return node.image
    raise RuntimeError("source base color missing")


def emission_material(name: str, image: bpy.types.Image) -> bpy.types.Material:
    result = bpy.data.materials.new(name)
    result.use_nodes = True
    nodes = result.node_tree.nodes
    nodes.clear()
    texture = nodes.new("ShaderNodeTexImage")
    texture.image = image
    emission = nodes.new("ShaderNodeEmission")
    output = nodes.new("ShaderNodeOutputMaterial")
    result.node_tree.links.new(texture.outputs["Color"], emission.inputs["Color"])
    result.node_tree.links.new(emission.outputs["Emission"], output.inputs["Surface"])
    return result


def target_material(image: bpy.types.Image) -> tuple[bpy.types.Material, bpy.types.Node]:
    result = bpy.data.materials.new("NAVA_Cat_Clean_Baked")
    result.use_nodes = True
    nodes = result.node_tree.nodes
    nodes.clear()
    texture = nodes.new("ShaderNodeTexImage")
    texture.image = image
    shader = nodes.new("ShaderNodeBsdfPrincipled")
    shader.inputs["Metallic"].default_value = 0.0
    shader.inputs["Roughness"].default_value = 0.86
    output = nodes.new("ShaderNodeOutputMaterial")
    result.node_tree.links.new(texture.outputs["Color"], shader.inputs["Base Color"])
    result.node_tree.links.new(shader.outputs["BSDF"], output.inputs["Surface"])
    nodes.active = texture
    texture.select = True
    return result, texture


def make_face_image(path: Path, size: int = 1024) -> bpy.types.Image:
    pixels: list[float] = []
    body_edge = (0.73, 0.84, 0.94)
    navy = (5 / 255, 24 / 255, 47 / 255)
    for row in range(size):
        v = row / (size - 1)
        for column in range(size):
            u = column / (size - 1)
            dx, dy = (u - 0.5) / 0.50, (v - 0.5) / 0.50
            radius = min(1.0, math.sqrt(dx * dx + dy * dy))
            blend = max(0.0, min(1.0, (radius - 0.66) / 0.34))
            color = tuple(navy[index] * (1.0 - blend) + body_edge[index] * blend for index in range(3)) + (1.0,)
            for center_x in (0.31, 0.69):
                eye_x = (u - center_x) / 0.13
                if abs(eye_x) <= 1.0:
                    eye_y = 0.58 + 0.060 * (1.0 - eye_x * eye_x)
                    if abs(v - eye_y) < 0.018:
                        color = (1.0, 0.995, 0.965, 1.0)
            if 0.405 <= v <= 0.505:
                half_width = 0.052 * (v - 0.405) / 0.10
                if abs(u - 0.5) <= half_width:
                    color = (1.0, 0.995, 0.965, 1.0)
            pixels.extend(color)
    image = bpy.data.images.new("NAVA_Clean_Face_Bake_Source", width=size, height=size, alpha=False)
    image.pixels.foreach_set(pixels)
    path.parent.mkdir(parents=True, exist_ok=True)
    image.filepath_raw = str(path)
    image.file_format = "PNG"
    image.save()
    image.pack()
    return image


def make_ellipse_patch(face_material: bpy.types.Material) -> bpy.types.Object:
    center_x, center_z = -0.19, 0.14
    radius_x, radius_z = 0.43, 0.32
    rings, segments = 20, 64
    vertices = [(center_x, -0.984, center_z)]
    uvs = [(0.5, 0.5)]
    for ring in range(1, rings + 1):
        scale = ring / rings
        for segment in range(segments):
            angle = 2.0 * math.pi * segment / segments
            nx, nz = scale * math.cos(angle), scale * math.sin(angle)
            x = center_x + radius_x * nx
            z = center_z + radius_z * nz
            y = -0.984 + 0.38 * (nx * nx + nz * nz)
            vertices.append((x, y, z))
            uvs.append((0.5 + 0.5 * nx, 0.5 + 0.5 * nz))
    faces = []
    for segment in range(segments):
        faces.append((0, 1 + segment, 1 + (segment + 1) % segments))
    for ring in range(1, rings):
        inner, outer = 1 + (ring - 1) * segments, 1 + ring * segments
        for segment in range(segments):
            nxt = (segment + 1) % segments
            faces.append((inner + segment, outer + segment, outer + nxt, inner + nxt))
    mesh = bpy.data.meshes.new("NAVA_Clean_Face_Bake_Patch")
    mesh.from_pydata(vertices, [], faces)
    mesh.update()
    uv_layer = mesh.uv_layers.new(name="UVMap")
    for polygon in mesh.polygons:
        for loop_index in polygon.loop_indices:
            uv_layer.data[loop_index].uv = uvs[mesh.loops[loop_index].vertex_index]
    patch = bpy.data.objects.new("NAVA_Clean_Face_Bake_Patch", mesh)
    bpy.context.collection.objects.link(patch)
    patch.data.materials.append(face_material)
    return patch


def main() -> None:
    options = parse_args()
    options.output.parent.mkdir(parents=True, exist_ok=True)
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)
    bpy.ops.import_scene.gltf(filepath=str(options.input.resolve(strict=True)))
    source = max((obj for obj in bpy.context.scene.objects if obj.type == "MESH"), key=lambda obj: len(obj.data.vertices))
    original = source_image(source.data.materials[0])
    source.data.materials.clear()
    source.data.materials.append(emission_material("NAVA_Original_Emission", original))
    patch = make_ellipse_patch(emission_material("NAVA_Face_Emission", make_face_image(options.texture.resolve())))

    target = source.copy()
    target.data = source.data.copy()
    target.name = "NAVA_Cat_Clean_Target"
    bpy.context.collection.objects.link(target)
    baked = bpy.data.images.new(
        "NAVA_Cat_Clean_BaseColor",
        width=options.texture_size,
        height=options.texture_size,
        alpha=False,
    )
    baked.generated_color = (0.75, 0.86, 0.96, 1.0)
    target_mat, target_node = target_material(baked)
    target.data.materials.clear()
    target.data.materials.append(target_mat)

    bpy.ops.object.select_all(action="DESELECT")
    source.select_set(True)
    patch.select_set(True)
    target.select_set(True)
    bpy.context.view_layer.objects.active = target
    target.active_material.node_tree.nodes.active = target_node
    bpy.context.scene.render.engine = "BLENDER_EEVEE"
    bpy.context.scene.render.bake.use_clear = True
    bpy.context.scene.render.engine = "CYCLES"
    bpy.context.scene.cycles.samples = 1
    bpy.ops.object.bake(
        type="EMIT",
        use_selected_to_active=True,
        cage_extrusion=0.025,
        max_ray_distance=0.09,
        margin=12,
    )
    baked.filepath_raw = str(options.texture.resolve().with_name("clean-cat-base-color.png"))
    baked.file_format = "PNG"
    baked.save()
    baked.pack()
    bpy.data.objects.remove(source, do_unlink=True)
    bpy.data.objects.remove(patch, do_unlink=True)

    bpy.ops.object.select_all(action="DESELECT")
    target.select_set(True)
    bpy.context.view_layer.objects.active = target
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
    print(f"VERTICES={len(target.data.vertices)}")
    print(f"BYTES={options.output.stat().st_size}")


if __name__ == "__main__":
    main()
