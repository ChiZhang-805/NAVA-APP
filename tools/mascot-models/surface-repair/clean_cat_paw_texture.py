"""Remove bright bake misses only inside the two front-paw UV regions."""

from __future__ import annotations

import argparse
from pathlib import Path
import sys

import bpy
import numpy as np
from mathutils import Vector
from mathutils.geometry import barycentric_transform


def triangle_mask(width: int, height: int, points: list[tuple[float, float]]):
    xs = np.array([p[0] for p in points], dtype=np.float64)
    ys = np.array([p[1] for p in points], dtype=np.float64)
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
    denom = (y1 - y2) * (x0 - x2) + (x2 - x1) * (y0 - y2)
    if abs(denom) < 1e-12:
        return None
    a = ((y1 - y2) * (grid_x - x2) + (x2 - x1) * (grid_y - y2)) / denom
    b = ((y2 - y0) * (grid_x - x2) + (x0 - x2) * (grid_y - y2)) / denom
    c = 1.0 - a - b
    return min_x, min_y, (a >= -0.002) & (b >= -0.002) & (c >= -0.002), a, b, c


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
    meshes = [obj for obj in bpy.context.scene.objects if obj.type == "MESH"]
    if len(meshes) != 1:
        raise RuntimeError(f"Expected one mesh, found {len(meshes)}")
    obj = meshes[0]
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
    width, height = image.size
    pixels = np.empty(width * height * 4, dtype=np.float32)
    image.pixels.foreach_get(pixels)
    rgba = pixels.reshape((height, width, 4))

    navy = np.array([0.006, 0.025, 0.055], dtype=np.float32)
    depsgraph = bpy.context.evaluated_depsgraph_get()
    target_faces: set[int] = set()
    target_pixels: set[tuple[int, int]] = set()
    # Probe only the tiny white bake-miss area on the viewer-right paw.  Rays are
    # cast from the canonical front direction so unrelated bright belly pixels and
    # the intentional white gap between the paws remain untouched.
    for z in np.linspace(-0.95, -0.55, 241):
        for x in np.linspace(0.000, 0.155, 181):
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
                Vector((uv_layer.data[loop_index].uv.x, uv_layer.data[loop_index].uv.y, 0.0))
                for loop_index in polygon.loop_indices
            ]
            uv = barycentric_transform(
                location,
                vertices[0], vertices[1], vertices[2],
                uv_points[0], uv_points[1], uv_points[2],
            )
            px = min(width - 1, max(0, round(uv.x * (width - 1))))
            py = min(height - 1, max(0, round(uv.y * (height - 1))))
            if np.all(rgba[py, px, :3] > 0.65):
                target_faces.add(face_index)
                target_pixels.add((px, py))

    if not target_faces or not target_pixels:
        raise RuntimeError("No bright paw bake-miss faces found")
    changed = 0
    selected_faces = len(target_faces)
    for px, py in sorted(target_pixels):
        for x in range(max(0, px - 1), min(width, px + 2)):
            for y in range(max(0, py - 1), min(height, py + 2)):
                if (x - px) ** 2 + (y - py) ** 2 <= 1 and np.all(rgba[y, x, :3] > 0.65):
                    rgba[y, x, :3] = navy
                    changed += 1

    # Restore the intentional white channel between the two paws after the navy
    # inpaint.  This second projection is spatially defined, so UV-island adjacency
    # cannot leave a dark bridge across the gap.
    pale = np.array([0.88, 0.94, 1.0], dtype=np.float32)
    gap_pixels: set[tuple[int, int]] = set()
    for z in np.linspace(-0.92, -0.68, 181):
        for x in np.linspace(-0.145, -0.040, 121):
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
                Vector((uv_layer.data[loop_index].uv.x, uv_layer.data[loop_index].uv.y, 0.0))
                for loop_index in polygon.loop_indices
            ]
            uv = barycentric_transform(
                location,
                vertices[0], vertices[1], vertices[2],
                uv_points[0], uv_points[1], uv_points[2],
            )
            gap_pixels.add((
                min(width - 1, max(0, round(uv.x * (width - 1)))),
                min(height - 1, max(0, round(uv.y * (height - 1)))),
            ))
    for px, py in gap_pixels:
        rgba[py, px, :3] = pale

    if selected_faces < 20 or changed < 20:
        raise RuntimeError(
            f"Unexpected paw cleanup selection: faces={selected_faces}, pixels={changed}"
        )
    image.pixels.foreach_set(rgba.reshape(-1))
    image.update()
    image.filepath_raw = str(options.texture.resolve())
    image.file_format = "PNG"
    image.save()
    # GLB imports keep the original encoded image packed.  Replace that blob with
    # the edited PNG bytes so the exporter cannot silently reuse the old texture.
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
    print(f"NAVA_PAW_UV_FACES={selected_faces}")
    print(f"NAVA_PAW_BRIGHT_PIXELS_REPAIRED={changed}")


if __name__ == "__main__":
    main()
