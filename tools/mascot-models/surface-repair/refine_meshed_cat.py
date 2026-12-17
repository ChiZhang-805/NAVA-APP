"""Fuse a fragmented Meshy mascot shell while preserving its baked texture.

Run through Blender. The original mesh remains the nearest-surface source for
UV transfer; the exported GLB contains only the fused, smoothed result.
"""

from __future__ import annotations

import argparse
from pathlib import Path
import sys

import bpy


def args() -> argparse.Namespace:
    parser = argparse.ArgumentParser()
    parser.add_argument("--input", required=True, type=Path)
    parser.add_argument("--output", required=True, type=Path)
    parser.add_argument("--blend", required=True, type=Path)
    parser.add_argument("--voxel-size", type=float, default=0.012)
    parser.add_argument("--smooth-iterations", type=int, default=2)
    parser.add_argument("--smooth-factor", type=float, default=0.18)
    parser.add_argument("--target-triangles", type=int, default=120_000)
    parser.add_argument("--skip-uv", action="store_true")
    parser.add_argument("--unlit", action="store_true")
    return parser.parse_args(sys.argv[sys.argv.index("--") + 1 :])


def active(obj: bpy.types.Object) -> None:
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj


def main() -> None:
    options = args()
    options.output.parent.mkdir(parents=True, exist_ok=True)
    options.blend.parent.mkdir(parents=True, exist_ok=True)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(options.input.resolve()))
    meshes = [obj for obj in bpy.context.scene.objects if obj.type == "MESH"]
    if len(meshes) != 1:
        raise RuntimeError(f"Expected one source mesh, found {len(meshes)}")
    source = meshes[0]
    if not source.data.uv_layers:
        raise RuntimeError("Source mesh has no UV layer")

    fused = source.copy()
    fused.data = source.data.copy()
    fused.name = "NAVA_Cat_Fused"
    fused.data.name = "NAVA_Cat_Fused_Mesh"
    bpy.context.collection.objects.link(fused)
    active(fused)

    fused.data.remesh_voxel_size = options.voxel_size
    fused.data.remesh_voxel_adaptivity = 0.0
    bpy.ops.object.voxel_remesh()

    smooth = fused.modifiers.new("SoftPlushSurface", "SMOOTH")
    smooth.factor = options.smooth_factor
    smooth.iterations = options.smooth_iterations
    active(fused)
    bpy.ops.object.modifier_apply(modifier=smooth.name)

    fused.data.materials.clear()
    if options.skip_uv:
        material = bpy.data.materials.new("GeometryReview")
        material.diffuse_color = (0.82, 0.9, 1.0, 1.0)
        fused.data.materials.append(material)
    else:
        # Data Transfer needs a destination UV layer. Nearest-polygon
        # interpolation preserves the painted face and paw gradients.
        fused.data.uv_layers.new(name=source.data.uv_layers.active.name)
        transfer = fused.modifiers.new("TransferOriginalUV", "DATA_TRANSFER")
        transfer.object = source
        transfer.use_loop_data = True
        transfer.data_types_loops = {"UV"}
        transfer.loop_mapping = "POLYINTERP_NEAREST"
        active(fused)
        bpy.ops.object.modifier_apply(modifier=transfer.name)
        for material in source.data.materials:
            fused.data.materials.append(material)
        if options.unlit:
            for material in fused.data.materials:
                if not material or not material.use_nodes:
                    continue
                nodes = material.node_tree.nodes
                links = material.node_tree.links
                texture = next((node for node in nodes if node.type == "TEX_IMAGE"), None)
                output = next((node for node in nodes if node.type == "OUTPUT_MATERIAL"), None)
                if texture is None or output is None:
                    continue
                for link in list(links):
                    if link.to_node == output and link.to_socket == output.inputs["Surface"]:
                        links.remove(link)
                background = nodes.new("ShaderNodeBackground")
                background.name = "NAVA_Unlit"
                background.inputs["Strength"].default_value = 1.0
                links.new(texture.outputs["Color"], background.inputs["Color"])
                links.new(background.outputs["Background"], output.inputs["Surface"])
    for polygon in fused.data.polygons:
        polygon.use_smooth = True

    triangle_count = sum(len(poly.vertices) - 2 for poly in fused.data.polygons)
    if triangle_count > options.target_triangles:
        decimate = fused.modifiers.new("MobileTriangleBudget", "DECIMATE")
        decimate.decimate_type = "COLLAPSE"
        decimate.ratio = options.target_triangles / triangle_count
        decimate.use_collapse_triangulate = True
        active(fused)
        bpy.ops.object.modifier_apply(modifier=decimate.name)

    bpy.data.objects.remove(source, do_unlink=True)
    active(fused)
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
