"""Cover Meshy face artifacts with one curved, clean NAVA face decal."""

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
    return parser.parse_args(sys.argv[sys.argv.index("--") + 1 :])


def make_texture(path: Path, size: int = 1024) -> bpy.types.Image:
    pixels: list[float] = []
    for row in range(size):
        v = row / (size - 1)
        for column in range(size):
            u = column / (size - 1)
            dx = (u - 0.5) / 0.49
            dy = (v - 0.5) / 0.48
            radius = math.sqrt(dx * dx + dy * dy)
            alpha = 1.0 - max(0.0, min(1.0, (radius - 0.68) / 0.30))
            color = (5 / 255, 24 / 255, 47 / 255, alpha)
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
    image = bpy.data.images.new("NAVA_Clean_Face_Decal", width=size, height=size, alpha=True)
    image.pixels.foreach_set(pixels)
    path.parent.mkdir(parents=True, exist_ok=True)
    image.filepath_raw = str(path)
    image.file_format = "PNG"
    image.save()
    image.pack()
    return image


def material(image: bpy.types.Image) -> bpy.types.Material:
    result = bpy.data.materials.new("NAVA_Clean_Face_Decal")
    result.use_nodes = True
    nodes = result.node_tree.nodes
    nodes.clear()
    texture = nodes.new("ShaderNodeTexImage")
    texture.image = image
    shader = nodes.new("ShaderNodeBsdfPrincipled")
    shader.inputs["Metallic"].default_value = 0.0
    shader.inputs["Roughness"].default_value = 0.82
    output = nodes.new("ShaderNodeOutputMaterial")
    result.node_tree.links.new(texture.outputs["Color"], shader.inputs["Base Color"])
    result.node_tree.links.new(texture.outputs["Alpha"], shader.inputs["Alpha"])
    result.node_tree.links.new(shader.outputs["BSDF"], output.inputs["Surface"])
    result.surface_render_method = "DITHERED"
    return result


def make_patch(face_material: bpy.types.Material) -> bpy.types.Object:
    grid = 40
    center_x, center_z = -0.19, 0.14
    radius_x, radius_z = 0.42, 0.31
    vertices, uvs, faces = [], [], []
    for row in range(grid + 1):
        v = row / grid
        for column in range(grid + 1):
            u = column / grid
            nx, nz = (u - 0.5) * 2.0, (v - 0.5) * 2.0
            x = center_x + radius_x * nx
            z = center_z + radius_z * nz
            radius_squared = min(1.5, nx * nx + nz * nz)
            # Wrap the decal around the convex muzzle instead of leaving a
            # front-facing card that becomes visible in profile.
            y = -0.982 + 0.38 * radius_squared
            vertices.append((x, y, z))
            uvs.append((u, v))
    stride = grid + 1
    for row in range(grid):
        for column in range(grid):
            a = row * stride + column
            faces.append((a, a + 1, a + stride + 1, a + stride))
    mesh = bpy.data.meshes.new("NAVA_Clean_Face_Decal_Mesh")
    mesh.from_pydata(vertices, [], faces)
    mesh.update()
    uv_layer = mesh.uv_layers.new(name="UVMap")
    for polygon in mesh.polygons:
        for loop_index in polygon.loop_indices:
            uv_layer.data[loop_index].uv = uvs[mesh.loops[loop_index].vertex_index]
    patch = bpy.data.objects.new("NAVA_Clean_Face_Decal", mesh)
    bpy.context.collection.objects.link(patch)
    patch.data.materials.append(face_material)
    for polygon in patch.data.polygons:
        polygon.use_smooth = True
    return patch


def main() -> None:
    options = parse_args()
    options.output.parent.mkdir(parents=True, exist_ok=True)
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)
    bpy.ops.import_scene.gltf(filepath=str(options.input.resolve(strict=True)))
    body = max((obj for obj in bpy.context.scene.objects if obj.type == "MESH"), key=lambda obj: len(obj.data.vertices))
    patch = make_patch(material(make_texture(options.texture.resolve())))
    total_vertices = len(body.data.vertices) + len(patch.data.vertices)
    if total_vertices >= 20_000:
        raise RuntimeError(f"vertex budget exceeded: {total_vertices}")

    bpy.ops.object.select_all(action="DESELECT")
    body.select_set(True)
    patch.select_set(True)
    bpy.context.view_layer.objects.active = body
    bpy.ops.object.join()
    body.name = "NAVA_Cat_AnythingWorld_Clean"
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
    print(f"VERTICES={len(body.data.vertices)}")
    print(f"MATERIALS={len(body.data.materials)}")
    print(f"BYTES={options.output.stat().st_size}")


if __name__ == "__main__":
    main()
