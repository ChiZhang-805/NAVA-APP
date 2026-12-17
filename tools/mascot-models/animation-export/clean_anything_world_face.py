"""Remove small bright Meshy artifacts around the NAVA cat's intended face marks."""

from __future__ import annotations

import argparse
from collections import deque
from pathlib import Path
import sys

import bpy
import bmesh
import numpy as np


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser()
    parser.add_argument("--input", required=True, type=Path)
    parser.add_argument("--output", required=True, type=Path)
    return parser.parse_args(sys.argv[sys.argv.index("--") + 1 :])


def base_image(material: bpy.types.Material) -> bpy.types.Image:
    for node in material.node_tree.nodes:
        if node.type == "TEX_IMAGE" and node.image:
            return node.image
    raise RuntimeError("missing base image")


def components(mesh: bpy.types.Mesh) -> tuple[list[list[int]], list[int]]:
    adjacency = [[] for _ in mesh.vertices]
    for edge in mesh.edges:
        a, b = edge.vertices
        adjacency[a].append(b)
        adjacency[b].append(a)
    component_of = [-1] * len(mesh.vertices)
    groups: list[list[int]] = []
    for start in range(len(mesh.vertices)):
        if component_of[start] >= 0:
            continue
        component_id = len(groups)
        queue = deque([start])
        component_of[start] = component_id
        vertices = []
        while queue:
            vertex = queue.popleft()
            vertices.append(vertex)
            for neighbour in adjacency[vertex]:
                if component_of[neighbour] < 0:
                    component_of[neighbour] = component_id
                    queue.append(neighbour)
        groups.append(vertices)
    return groups, component_of


def main() -> None:
    options = parse_args()
    options.output.parent.mkdir(parents=True, exist_ok=True)
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)
    bpy.ops.import_scene.gltf(filepath=str(options.input.resolve(strict=True)))
    obj = max((item for item in bpy.context.scene.objects if item.type == "MESH"), key=lambda item: len(item.data.vertices))
    mesh = obj.data
    groups, component_of = components(mesh)
    image = base_image(mesh.materials[0])
    width, height = image.size
    pixels = np.empty(len(image.pixels), dtype=np.float32)
    image.pixels.foreach_get(pixels)
    uv_layer = mesh.uv_layers.active
    if uv_layer is None:
        raise RuntimeError("missing UV layer")

    luminance_sum = [0.0] * len(groups)
    luminance_count = [0] * len(groups)
    for polygon in mesh.polygons:
        component_id = component_of[polygon.vertices[0]]
        for loop_index in polygon.loop_indices:
            u, v = uv_layer.data[loop_index].uv
            x = min(width - 1, max(0, int((u % 1.0) * (width - 1))))
            y = min(height - 1, max(0, int((v % 1.0) * (height - 1))))
            offset = (y * width + x) * 4
            r, g, b = pixels[offset : offset + 3]
            luminance_sum[component_id] += 0.2126 * r + 0.7152 * g + 0.0722 * b
            luminance_count[component_id] += 1

    delete_vertices: set[int] = set()
    removed = []
    for component_id, vertex_ids in enumerate(groups):
        coords = [mesh.vertices[index].co for index in vertex_ids]
        centroid = tuple(sum(co[axis] for co in coords) / len(coords) for axis in range(3))
        x, y, z = centroid
        average_luminance = luminance_sum[component_id] / max(1, luminance_count[component_id])
        intended_left_eye = len(vertex_ids) >= 120 and x < -0.28 and 0.08 < z < 0.32
        intended_right_eye = len(vertex_ids) >= 120 and x > -0.10 and 0.08 < z < 0.35
        intended_nose = len(vertex_ids) >= 65 and -0.25 < x < -0.10 and y < -0.88 and 0.08 < z < 0.20
        in_face = -0.58 < x < 0.24 and y < -0.81 and 0.04 < z < 0.36
        if in_face and average_luminance > 0.58 and not (intended_left_eye or intended_right_eye or intended_nose):
            delete_vertices.update(vertex_ids)
            removed.append((component_id, len(vertex_ids), round(average_luminance, 3), tuple(round(value, 3) for value in centroid)))

    bm = bmesh.new()
    bm.from_mesh(mesh)
    doomed = [vertex for vertex in bm.verts if vertex.index in delete_vertices]
    bmesh.ops.delete(bm, geom=doomed, context="VERTS")
    bm.to_mesh(mesh)
    bm.free()
    mesh.update()

    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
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
    print(f"REMOVED_COMPONENTS={len(removed)}")
    print(f"REMOVED_VERTICES={len(delete_vertices)}")
    for row in removed[:20]:
        print("REMOVED", row)
    print(f"OUTPUT={options.output.resolve()}")


if __name__ == "__main__":
    main()
