"""Project the approved front reference onto the front-paw texture islands."""

from __future__ import annotations

import argparse
from pathlib import Path
import sys

import bpy
import numpy as np


def raster_triangle(width: int, height: int, points: list[tuple[float, float]]):
    xs = np.asarray([point[0] for point in points], dtype=np.float64)
    ys = np.asarray([point[1] for point in points], dtype=np.float64)
    min_x = max(0, int(np.floor(xs.min())))
    max_x = min(width - 1, int(np.ceil(xs.max())))
    min_y = max(0, int(np.floor(ys.min())))
    max_y = min(height - 1, int(np.ceil(ys.max())))
    if min_x > max_x or min_y > max_y:
        return None
    grid_x, grid_y = np.meshgrid(
        np.arange(min_x, max_x + 1, dtype=np.float64),
        np.arange(min_y, max_y + 1, dtype=np.float64),
    )
    x0, x1, x2 = xs
    y0, y1, y2 = ys
    denominator = (y1 - y2) * (x0 - x2) + (x2 - x1) * (y0 - y2)
    if abs(denominator) < 1e-12:
        return None
    a = ((y1 - y2) * (grid_x - x2) + (x2 - x1) * (grid_y - y2)) / denominator
    b = ((y2 - y0) * (grid_x - x2) + (x0 - x2) * (grid_y - y2)) / denominator
    c = 1.0 - a - b
    return min_x, min_y, (a >= -0.001) & (b >= -0.001) & (c >= -0.001), a, b, c


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--input", required=True, type=Path)
    parser.add_argument("--reference", required=True, type=Path)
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
    if uv_layer is None:
        raise RuntimeError("No active UV layer")
    image = next(
        node.image
        for material in obj.data.materials
        if material and material.use_nodes
        for node in material.node_tree.nodes
        if node.type == "TEX_IMAGE" and node.image is not None
    )
    reference = bpy.data.images.load(str(options.reference.resolve()), check_existing=False)

    width, height = image.size
    pixels = np.empty(width * height * 4, dtype=np.float32)
    image.pixels.foreach_get(pixels)
    rgba = pixels.reshape((height, width, 4))
    ref_width, ref_height = reference.size
    ref_pixels = np.empty(ref_width * ref_height * 4, dtype=np.float32)
    reference.pixels.foreach_get(ref_pixels)
    ref_rgba = ref_pixels.reshape((ref_height, ref_width, 4))

    # Calibrated once from the approved V9 front reference and the reconstructed
    # mesh bounds.  The same mapping keeps both paws, the white gap, and the floor
    # contact aligned with the approved image instead of relying on Meshy's bake.
    object_x_min, object_x_max = -0.867, 0.855
    object_z_min, object_z_max = -0.921, 0.914
    reference_x_min, reference_x_max = 187.0, 865.0
    reference_y_bottom, reference_y_top = 139.0, 803.0

    changed = 0
    selected_faces = 0
    for polygon in obj.data.polygons:
        if len(polygon.loop_indices) != 3 or polygon.normal.y >= -0.08:
            continue
        vertices = [obj.data.vertices[index].co for index in polygon.vertices]
        if max(vertex.z for vertex in vertices) > -0.20:
            continue
        if max(vertex.x for vertex in vertices) < -0.48 or min(vertex.x for vertex in vertices) > 0.22:
            continue
        points = []
        for loop_index in polygon.loop_indices:
            uv = uv_layer.data[loop_index].uv
            points.append((uv.x * (width - 1), uv.y * (height - 1)))
        raster = raster_triangle(width, height, points)
        if raster is None:
            continue
        min_x, min_y, triangle, a, b, c = raster
        world_x = a * vertices[0].x + b * vertices[1].x + c * vertices[2].x
        world_z = a * vertices[0].z + b * vertices[1].z + c * vertices[2].z
        paw_zone = triangle & (world_x >= -0.48) & (world_x <= 0.22) & (world_z <= -0.20)
        if not paw_zone.any():
            continue
        selected_faces += 1
        ref_x = reference_x_min + (world_x - object_x_min) / (object_x_max - object_x_min) * (reference_x_max - reference_x_min)
        ref_y = reference_y_bottom + (world_z - object_z_min) / (object_z_max - object_z_min) * (reference_y_top - reference_y_bottom)
        ref_x = np.clip(np.rint(ref_x).astype(np.int32), 0, ref_width - 1)
        ref_y = np.clip(np.rint(ref_y).astype(np.int32), 0, ref_height - 1)
        source = ref_rgba[ref_y, ref_x, :3]
        region = rgba[min_y : min_y + triangle.shape[0], min_x : min_x + triangle.shape[1], :3]
        region[paw_zone] = source[paw_zone]
        changed += int(paw_zone.sum())

    if selected_faces < 100 or changed < 1000:
        raise RuntimeError(f"Unexpected projection coverage: faces={selected_faces}, pixels={changed}")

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
    print(f"NAVA_REFERENCE_PROJECTED_FACES={selected_faces}")
    print(f"NAVA_REFERENCE_PROJECTED_PIXELS={changed}")


if __name__ == "__main__":
    main()
