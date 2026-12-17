"""Remove stray bright fibers from the navy face while preserving eyes and nose."""

from __future__ import annotations

import argparse
from pathlib import Path
import sys

import bpy
import numpy as np
from mathutils import Vector
from mathutils.geometry import barycentric_transform


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--input", required=True, type=Path)
    parser.add_argument("--output", required=True, type=Path)
    parser.add_argument("--blend", required=True, type=Path)
    parser.add_argument("--texture", required=True, type=Path)
    options = parser.parse_args(sys.argv[sys.argv.index("--") + 1 :])
    for path in (options.output, options.blend, options.texture):
        path.parent.mkdir(parents=True, exist_ok=True)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(options.input.resolve()))
    obj = next(obj for obj in bpy.context.scene.objects if obj.type == "MESH")
    uv_layer = obj.data.uv_layers.active
    image = next(
        node.image
        for material in obj.data.materials
        if material and material.use_nodes
        for node in material.node_tree.nodes
        if node.type == "TEX_IMAGE" and node.image is not None
    )
    width, height = image.size
    pixels = np.empty(width * height * 4, dtype=np.float32)
    image.pixels.foreach_get(pixels)
    rgba = pixels.reshape((height, width, 4))
    depsgraph = bpy.context.evaluated_depsgraph_get()

    target_pixels: set[tuple[int, int]] = set()
    for z in np.linspace(-0.10, 0.40, 401):
        for x in np.linspace(-0.55, 0.17, 481):
            nx = (x + 0.19) / 0.43
            nz = (z - 0.14) / 0.31
            if nx * nx + nz * nz > 0.62:
                continue
            preserve_eye_left = -0.55 < x < -0.26 and 0.16 < z < 0.34
            preserve_eye_right = -0.13 < x < 0.14 and 0.16 < z < 0.34
            preserve_nose = -0.29 < x < -0.09 and 0.00 < z < 0.20
            if preserve_eye_left or preserve_eye_right or preserve_nose:
                continue
            hit, location, _normal, face_index, hit_obj, _matrix = bpy.context.scene.ray_cast(
                depsgraph,
                Vector((float(x), -3.0, float(z))),
                Vector((0.0, 1.0, 0.0)),
                distance=6.0,
            )
            if not hit or hit_obj != obj or face_index < 0:
                continue
            polygon = obj.data.polygons[face_index]
            if len(polygon.vertices) != 3:
                continue
            vertices = [obj.data.vertices[index].co for index in polygon.vertices]
            uv_points = [
                Vector((uv_layer.data[loop].uv.x, uv_layer.data[loop].uv.y, 0.0))
                for loop in polygon.loop_indices
            ]
            uv = barycentric_transform(
                location,
                vertices[0], vertices[1], vertices[2],
                uv_points[0], uv_points[1], uv_points[2],
            )
            px = min(width - 1, max(0, round(uv.x * (width - 1))))
            py = min(height - 1, max(0, round(uv.y * (height - 1))))
            if rgba[py, px, :3].mean() > 0.20:
                target_pixels.add((px, py))

    navy = np.array([0.006, 0.025, 0.055], dtype=np.float32)
    for px, py in target_pixels:
        rgba[py, px, :3] = navy
    if len(target_pixels) < 20:
        raise RuntimeError(f"Unexpectedly small face cleanup: {len(target_pixels)} pixels")

    image.pixels.foreach_set(rgba.reshape(-1))
    image.update()
    image.filepath_raw = str(options.texture.resolve())
    image.file_format = "PNG"
    image.save()
    encoded = options.texture.read_bytes()
    image.pack(data=encoded, data_len=len(encoded))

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
    print(f"NAVA_FACE_PIXELS_CLEANED={len(target_pixels)}")


if __name__ == "__main__":
    main()
