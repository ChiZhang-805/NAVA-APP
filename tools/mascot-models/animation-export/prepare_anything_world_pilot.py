"""Prepare a static NAVA cat GLB for Anything World's 20k-vertex limit.

The source wardrobe cat contains the app armature and four local actions.  The
web service will build a new rig, so this exporter evaluates the mesh in its
rest pose, removes the previous rig/actions, performs controlled decimation,
and writes one textured mesh with no animation.
"""

from __future__ import annotations

import argparse
import json
from pathlib import Path

import bpy


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser()
    parser.add_argument("--input", required=True, type=Path)
    parser.add_argument("--output", required=True, type=Path)
    parser.add_argument("--blend", required=True, type=Path)
    parser.add_argument("--target-vertices", type=int, default=18_500)
    parser.add_argument("--strategy", choices=("decimate", "voxel"), default="decimate")
    parser.add_argument("--voxel-size", type=float, default=0.025)
    parser.add_argument("--component-report", type=Path)
    return parser.parse_args(__import__("sys").argv[__import__("sys").argv.index("--") + 1 :])


def clear_scene() -> None:
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)
    for datablocks in (bpy.data.meshes, bpy.data.armatures, bpy.data.actions):
        for datablock in list(datablocks):
            if datablock.users == 0:
                datablocks.remove(datablock)


def import_glb(path: Path) -> bpy.types.Object:
    bpy.ops.import_scene.gltf(filepath=str(path.resolve()))
    meshes = [obj for obj in bpy.context.scene.objects if obj.type == "MESH"]
    if not meshes:
        raise RuntimeError("No mesh found")
    # Local actions can carry small prop meshes (for example the bubble used by
    # bubble_touch).  The character is the dominant mesh and is the only asset
    # the external auto-rigger should receive.
    return max(meshes, key=lambda obj: len(obj.data.vertices))


def make_static_rest_mesh(source: bpy.types.Object) -> bpy.types.Object:
    for armature in [obj for obj in bpy.context.scene.objects if obj.type == "ARMATURE"]:
        armature.data.pose_position = "REST"
    bpy.context.view_layer.update()

    evaluated = source.evaluated_get(bpy.context.evaluated_depsgraph_get())
    static_mesh = bpy.data.meshes.new_from_object(
        evaluated,
        preserve_all_data_layers=True,
        depsgraph=bpy.context.evaluated_depsgraph_get(),
    )
    static = bpy.data.objects.new("NAVA_Cat_AnythingWorld", static_mesh)
    bpy.context.collection.objects.link(static)
    static.matrix_world = source.matrix_world.copy()

    for obj in list(bpy.context.scene.objects):
        if obj != static:
            bpy.data.objects.remove(obj, do_unlink=True)
    for action in list(bpy.data.actions):
        bpy.data.actions.remove(action)
    return static


def write_component_report(obj: bpy.types.Object, path: Path) -> None:
    mesh = obj.data
    adjacency = [[] for _ in mesh.vertices]
    for edge in mesh.edges:
        a, b = edge.vertices
        adjacency[a].append(b)
        adjacency[b].append(a)
    unseen = set(range(len(mesh.vertices)))
    components = []
    while unseen:
        seed = unseen.pop()
        stack = [seed]
        indices = [seed]
        while stack:
            current = stack.pop()
            for neighbor in adjacency[current]:
                if neighbor in unseen:
                    unseen.remove(neighbor)
                    stack.append(neighbor)
                    indices.append(neighbor)
        coords = [mesh.vertices[index].co for index in indices]
        minimum = [min(co[axis] for co in coords) for axis in range(3)]
        maximum = [max(co[axis] for co in coords) for axis in range(3)]
        components.append(
            {
                "vertices": len(indices),
                "minimum": [round(value, 6) for value in minimum],
                "maximum": [round(value, 6) for value in maximum],
            }
        )
    components.sort(key=lambda item: item["vertices"], reverse=True)
    payload = {
        "component_count": len(components),
        "vertex_count": len(mesh.vertices),
        "top_components": components[:100],
        "small_component_vertex_totals": {
            str(limit): sum(item["vertices"] for item in components if item["vertices"] <= limit)
            for limit in (3, 10, 25, 50, 100, 250, 500, 1000)
        },
    }
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(payload, indent=2), encoding="utf-8")


def decimate_to_budget(obj: bpy.types.Object, target_vertices: int) -> None:
    pass_index = 0
    while len(obj.data.vertices) > target_vertices and pass_index < 4:
        pass_index += 1
        current_vertices = len(obj.data.vertices)
        # Vertex and triangle reduction are not identical on this generated,
        # multi-component surface.  Re-evaluate after each controlled pass.
        ratio = max(0.01, min(0.95, (target_vertices / current_vertices) * 0.90))
        modifier = obj.modifiers.new(name=f"AnythingWorldVertexBudget_{pass_index}", type="DECIMATE")
        modifier.decimate_type = "COLLAPSE"
        modifier.ratio = ratio
        modifier.use_collapse_triangulate = True
        bpy.context.view_layer.objects.active = obj
        obj.select_set(True)
        bpy.ops.object.modifier_apply(modifier=modifier.name)
        obj.select_set(False)
    if len(obj.data.vertices) >= 20_000:
        raise RuntimeError(f"Decimation produced {len(obj.data.vertices)} vertices; budget exceeded")


def voxel_remesh(obj: bpy.types.Object, voxel_size: float) -> None:
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    obj.data.remesh_voxel_size = voxel_size
    obj.data.remesh_voxel_adaptivity = 0.0
    bpy.ops.object.voxel_remesh()
    obj.select_set(False)


def main() -> None:
    args = parse_args()
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.blend.parent.mkdir(parents=True, exist_ok=True)

    clear_scene()
    source = import_glb(args.input)
    static = make_static_rest_mesh(source)
    if args.component_report:
        write_component_report(static, args.component_report)
    if args.strategy == "voxel":
        voxel_remesh(static, args.voxel_size)
    else:
        decimate_to_budget(static, args.target_vertices)

    for polygon in static.data.polygons:
        polygon.use_smooth = True
    static["source_asset"] = args.input.name
    static["purpose"] = "Anything World rigging pilot"
    static["vertex_budget"] = 20_000

    bpy.context.scene.render.engine = "BLENDER_EEVEE"
    bpy.ops.wm.save_as_mainfile(filepath=str(args.blend.resolve()))

    bpy.ops.object.select_all(action="DESELECT")
    static.select_set(True)
    bpy.context.view_layer.objects.active = static
    bpy.ops.export_scene.gltf(
        filepath=str(args.output.resolve()),
        export_format="GLB",
        use_selection=True,
        export_animations=False,
        export_skins=False,
        export_yup=True,
        export_apply=True,
        export_image_format="AUTO",
    )
    print(
        f"ANYTHING_WORLD_PILOT={args.output.resolve()} "
        f"vertices={len(static.data.vertices)} polygons={len(static.data.polygons)}"
    )


if __name__ == "__main__":
    main()
