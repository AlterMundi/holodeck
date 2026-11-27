"""Export a selected Blender collection and frame to the Viewer static scene."""
import hashlib
import json
from pathlib import Path
import sys

import bpy

MAX_TRIANGLES = 300_000
MAX_PARTS = 256


def color_for(material):
    if material is None:
        return '#b5bdc8'
    rgb = material.diffuse_color[:3]
    if material.use_nodes:
        shader = next((node for node in material.node_tree.nodes if node.type == 'BSDF_PRINCIPLED'), None)
        if shader:
            rgb = shader.inputs['Base Color'].default_value[:3]
    def encode(n):
        n = max(0, min(1, n))
        return round(255 * (n * 12.92 if n <= .0031308 else 1.055 * n ** (1/2.4) - .055))
    return '#' + ''.join(f'{encode(n):02x}' for n in rgb)


def main(collection_name, scene_id, frame, output):
    scene = bpy.context.scene
    collection = bpy.data.collections.get(collection_name)
    if collection is None or collection not in scene.collection.children_recursive:
        raise ValueError('Select the existing review collection in the active Blender scene')
    scene.frame_set(int(frame))
    if scene.frame_current != int(frame):
        raise ValueError('The selected Blender frame is outside the supported range')
    depsgraph = bpy.context.evaluated_depsgraph_get()
    mm = 1000 * scene.unit_settings.scale_length
    parts = []
    triangles = 0
    for source in sorted(collection.all_objects, key=lambda item: item.name):
        if source.type != 'MESH' or not source.visible_get():
            continue
        obj = source.evaluated_get(depsgraph)
        mesh = obj.to_mesh()
        try:
            mesh.calc_loop_triangles()
            triangles += len(mesh.loop_triangles)
            if triangles > MAX_TRIANGLES:
                raise ValueError('Use a bounded review mesh with at most 300,000 triangles')
            groups = {}
            for tri in mesh.loop_triangles:
                groups.setdefault(tri.material_index, []).append(tri.vertices[:])
            for slot, faces in sorted(groups.items()):
                if len(parts) >= MAX_PARTS:
                    raise ValueError('Use at most 256 material parts')
                material = mesh.materials[slot] if slot < len(mesh.materials) else None
                ids = sorted({index for face in faces for index in face})
                mapping = {index: i for i, index in enumerate(ids)}
                points = [(obj.matrix_world @ mesh.vertices[index].co) * mm for index in ids]
                key = hashlib.sha256(f'{source.name}\0{slot}'.encode()).hexdigest()[:24]
                label = f'{source.name} · {material.name}' if material else source.name
                parts.append({'id': 'mesh-' + key, 'label': label[:180], 'color': color_for(material),
                              'vertices': [[round(value, 5) for value in point] for point in points],
                              'faces': [[mapping[index] for index in face] for face in faces]})
        finally:
            obj.to_mesh_clear()
    if not parts:
        raise ValueError('The selected collection contains no visible triangle mesh')
    data = {'id': scene_id, 'title': collection_name, 'units': 'mm',
            'note': f'Pose fija de Blender · fotograma {frame}', 'status': 'Borrador',
            'scope': 'Geometría evaluada y colores de material', 'parts': parts}
    encoded = json.dumps(data, allow_nan=False, separators=(',', ':'))
    if len(encoded.encode()) > 8 * 1024 * 1024:
        raise ValueError('Export a static scene below 8 MiB')
    with Path(output).open('x') as destination:
        destination.write(encoded)


main(*sys.argv[sys.argv.index('--') + 1:])
