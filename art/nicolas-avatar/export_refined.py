"""Join the refined explorer into face/body meshes and export the skinned GLB.

    blender -b <refined explorer.blend> --python art/nicolas-avatar/export_refined.py -- <out.glb>

Shape-keyed head parts (face, lids, brows, eyes, ears, mouth, beard) join into
"Explorer face" so the jawOpen and smile morphs stay one target set; everything
else joins into "Explorer body". Materials stay separate primitives. The blend
on disk is not modified.
"""
import sys
from pathlib import Path

import bpy

glb = Path(sys.argv[sys.argv.index("--") + 1]).resolve()
glb.parent.mkdir(parents=True, exist_ok=True)
meshes = [o for o in bpy.data.objects if o.type == "MESH" and o.parent and o.parent.type == "ARMATURE"]
face = [o for o in meshes if o.data.shape_keys]
body = [o for o in meshes if not o.data.shape_keys]
tri = lambda o: sum(len(p.vertices) - 2 for p in o.data.polygons)  # noqa: E731
for o in sorted(meshes, key=tri, reverse=True):
    print("PART", f"{o.name:30s}", tri(o), "keys" if o.data.shape_keys else "")
print("TRIS face", sum(map(tri, face)), "body", sum(map(tri, body)))
for parts, name in ((face, "Explorer face"), (body, "Explorer body")):
    bpy.ops.object.select_all(action="DESELECT")
    for o in parts:
        o.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]
    bpy.ops.object.join()
    parts[0].name = parts[0].data.name = name
kb = bpy.data.objects["Explorer face"].data.shape_keys.key_blocks
print("KEYS", [k.name for k in kb])
bpy.ops.export_scene.gltf(filepath=str(glb), export_format="GLB", export_animations=False, export_yup=True,
                          export_skins=True, export_morph=True, export_image_format="AUTO")
print("EXPORT", glb, glb.stat().st_size, "bytes")
