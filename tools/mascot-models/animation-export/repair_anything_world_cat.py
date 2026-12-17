"""Fuse Meshy shell fragments, rebake color, and replace the face cleanly."""

from __future__ import annotations

import argparse
import math
from pathlib import Path
import sys

import bpy
from mathutils import Vector


def args() -> argparse.Namespace:
    parser = argparse.ArgumentParser()
    parser.add_argument("--input", required=True, type=Path)
    parser.add_argument("--output", required=True, type=Path)
    parser.add_argument("--evidence", required=True, type=Path)
    parser.add_argument("--voxel-size", type=float, default=0.025)
    parser.add_argument("--texture-size", type=int, default=2048)
    return parser.parse_args(sys.argv[sys.argv.index("--") + 1 :])


def reset() -> None:
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)


def base_image(material: bpy.types.Material) -> bpy.types.Image:
    for node in material.node_tree.nodes:
        if node.type == "BSDF_PRINCIPLED":
            socket = node.inputs.get("Base Color")
            if socket and socket.is_linked:
                source = socket.links[0].from_node
                if source.type == "TEX_IMAGE" and source.image:
                    return source.image
    images = [
        node.image for node in material.node_tree.nodes
        if node.type == "TEX_IMAGE" and node.image
        and "normal" not in node.image.name.lower()
        and "metallic" not in node.image.name.lower()
        and "roughness" not in node.image.name.lower()
    ]
    if len(images) != 1:
        raise RuntimeError("Could not identify one base-color image")
    return images[0]


def emission_material(image: bpy.types.Image) -> bpy.types.Material:
    material = bpy.data.materials.new("NAVA_BakeSource")
    material.use_nodes = True
    nodes = material.node_tree.nodes
    nodes.clear()
    texture = nodes.new("ShaderNodeTexImage")
    texture.image = image
    emission = nodes.new("ShaderNodeEmission")
    output = nodes.new("ShaderNodeOutputMaterial")
    material.node_tree.links.new(texture.outputs["Color"], emission.inputs["Color"])
    material.node_tree.links.new(emission.outputs["Emission"], output.inputs["Surface"])
    return material


def target_material(image: bpy.types.Image) -> tuple[bpy.types.Material, bpy.types.Node]:
    material = bpy.data.materials.new("NAVA_Cat_Baked")
    material.use_nodes = True
    nodes = material.node_tree.nodes
    nodes.clear()
    texture = nodes.new("ShaderNodeTexImage")
    texture.image = image
    shader = nodes.new("ShaderNodeBsdfPrincipled")
    shader.inputs["Metallic"].default_value = 0.0
    shader.inputs["Roughness"].default_value = 0.86
    output = nodes.new("ShaderNodeOutputMaterial")
    material.node_tree.links.new(texture.outputs["Color"], shader.inputs["Base Color"])
    material.node_tree.links.new(shader.outputs["BSDF"], output.inputs["Surface"])
    nodes.active = texture
    texture.select = True
    return material, texture


def smart_uv(obj: bpy.types.Object) -> None:
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=0.012)
    bpy.ops.object.mode_set(mode="OBJECT")
    obj.select_set(False)


def make_face_texture(path: Path, size: int = 1024) -> bpy.types.Image:
    pixels = []
    for y in range(size):
        v = y / (size - 1)
        for x in range(size):
            u = x / (size - 1)
            dx = (u - 0.5) / 0.49
            dy = (v - 0.5) / 0.48
            radius = math.sqrt(dx * dx + dy * dy)
            alpha = max(0.0, min(1.0, (1.0 - radius) / 0.30))
            color = (8 / 255, 28 / 255, 52 / 255, alpha)
            for center_x in (0.35, 0.65):
                eye_x = (u - center_x) / 0.105
                if abs(eye_x) <= 1.0:
                    eye_y = 0.57 + 0.050 * (1.0 - eye_x * eye_x)
                    if abs(v - eye_y) < 0.014:
                        color = (1.0, 1.0, 0.98, 1.0)
            if 0.455 <= v <= 0.535:
                half_width = 0.045 * (v - 0.455) / 0.080
                if abs(u - 0.5) <= half_width:
                    color = (1.0, 1.0, 0.98, 1.0)
            pixels.extend(color)
    image = bpy.data.images.new("NAVA_Clean_Face_1K", width=size, height=size, alpha=True)
    image.pixels.foreach_set(pixels)
    path.parent.mkdir(parents=True, exist_ok=True)
    image.filepath_raw = str(path)
    image.file_format = "PNG"
    image.save()
    image.pack()
    return image


def face_patch_material(image: bpy.types.Image) -> bpy.types.Material:
    material = bpy.data.materials.new("NAVA_Clean_Face")
    material.use_nodes = True
    nodes = material.node_tree.nodes
    nodes.clear()
    texture = nodes.new("ShaderNodeTexImage")
    texture.image = image
    shader = nodes.new("ShaderNodeBsdfPrincipled")
    shader.inputs["Metallic"].default_value = 0.0
    shader.inputs["Roughness"].default_value = 0.82
    output = nodes.new("ShaderNodeOutputMaterial")
    material.node_tree.links.new(texture.outputs["Color"], shader.inputs["Base Color"])
    material.node_tree.links.new(texture.outputs["Alpha"], shader.inputs["Alpha"])
    material.node_tree.links.new(shader.outputs["BSDF"], output.inputs["Surface"])
    if hasattr(material, "surface_render_method"):
        material.surface_render_method = "DITHERED"
    return material


def make_face_patch(body: bpy.types.Object, material: bpy.types.Material) -> bpy.types.Object:
    grid = 32
    center_x, center_z = -0.10, 0.14
    radius_x, radius_z = 0.37, 0.31
    vertices, uvs, faces = [], [], []
    for row in range(grid + 1):
        v = row / grid
        z = center_z + (v - 0.5) * radius_z * 2.0
        for column in range(grid + 1):
            u = column / grid
            x = center_x + (u - 0.5) * radius_x * 2.0
            hit, location, unused_normal, unused_index = body.ray_cast(
                Vector((x, -2.0, z)), Vector((0.0, 1.0, 0.0)), distance=4.0
            )
            if not hit:
                location = Vector((x, -0.93, z))
            vertices.append((x, location.y - 0.008, z))
            uvs.append((u, 1.0 - v))
    stride = grid + 1
    for row in range(grid):
        for column in range(grid):
            a = row * stride + column
            faces.append((a, a + 1, a + stride + 1, a + stride))
    mesh = bpy.data.meshes.new("NAVA_Clean_Face_Mesh")
    mesh.from_pydata(vertices, [], faces)
    mesh.update()
    uv_layer = mesh.uv_layers.new(name="UVMap")
    for polygon in mesh.polygons:
        for loop_index in polygon.loop_indices:
            uv_layer.data[loop_index].uv = uvs[mesh.loops[loop_index].vertex_index]
    patch = bpy.data.objects.new("NAVA_Clean_Face", mesh)
    bpy.context.collection.objects.link(patch)
    patch.data.materials.append(material)
    for polygon in patch.data.polygons:
        polygon.use_smooth = True
    return patch


def main() -> None:
    options = args()
    options.output.parent.mkdir(parents=True, exist_ok=True)
    options.evidence.mkdir(parents=True, exist_ok=True)
    reset()
    bpy.ops.import_scene.gltf(filepath=str(options.input.resolve()))
    high = max((obj for obj in bpy.context.scene.objects if obj.type == "MESH"), key=lambda obj: len(obj.data.vertices))
    source_image = base_image(high.data.materials[0])
    high.data.materials.clear()
    high.data.materials.append(emission_material(source_image))

    low = high.copy()
    low.data = high.data.copy()
    low.name = "NAVA_Cat_Fused"
    bpy.context.collection.objects.link(low)
    bpy.context.view_layer.objects.active = low
    low.select_set(True)
    low.data.remesh_voxel_size = options.voxel_size
    low.data.remesh_voxel_adaptivity = 0.0
    bpy.ops.object.voxel_remesh()
    low.select_set(False)
    for polygon in low.data.polygons:
        polygon.use_smooth = True
    if len(low.data.vertices) >= 19_000:
        raise RuntimeError(f"voxel result exceeds budget: {len(low.data.vertices)}")
    smart_uv(low)

    bake_image = bpy.data.images.new("NAVA_Cat_BaseColor_2K", width=options.texture_size, height=options.texture_size, alpha=False)
    bake_image.generated_color = (0.92, 0.97, 1.0, 1.0)
    material, image_node = target_material(bake_image)
    low.data.materials.clear()
    low.data.materials.append(material)

    bpy.context.scene.render.engine = "BLENDER_EEVEE"
    bpy.context.scene.render.bake.use_clear = True
    bpy.ops.object.select_all(action="DESELECT")
    high.select_set(True)
    low.select_set(True)
    bpy.context.view_layer.objects.active = low
    low.active_material.node_tree.nodes.active = image_node
    bpy.context.scene.render.engine = "CYCLES"
    bpy.context.scene.cycles.samples = 1
    bpy.ops.object.bake(
        type="EMIT",
        use_selected_to_active=True,
        cage_extrusion=0.05,
        max_ray_distance=0.18,
        margin=12,
    )
    texture_path = options.evidence / "body-base-color.png"
    bake_image.filepath_raw = str(texture_path)
    bake_image.file_format = "PNG"
    bake_image.save()
    bake_image.pack()
    bpy.data.objects.remove(high, do_unlink=True)

    face_image = make_face_texture(options.evidence / "clean-face.png")
    face = make_face_patch(low, face_patch_material(face_image))
    low["purpose"] = "Anything World clean rigging source"
    face["purpose"] = "Clean stable face overlay"

    bpy.ops.object.select_all(action="DESELECT")
    low.select_set(True)
    face.select_set(True)
    bpy.context.view_layer.objects.active = low
    bpy.ops.export_scene.gltf(
        filepath=str(options.output.resolve()),
        export_format="GLB",
        use_selection=True,
        export_animations=False,
        export_skins=False,
        export_yup=True,
        export_apply=True,
        export_image_format="AUTO",
    )
    print(f"REPAIRED={options.output.resolve()}")
    print(f"BODY_VERTICES={len(low.data.vertices)} FACE_VERTICES={len(face.data.vertices)}")
    print(f"BYTES={options.output.stat().st_size}")


if __name__ == "__main__":
    main()
