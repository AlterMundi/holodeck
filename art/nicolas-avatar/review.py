"""Render review sheets from the saved explorer blend and its exported GLB.

    blender -b output/explorer-blockout.blend --python art/nicolas-avatar/review.py

Writes four PNGs next to the blend:
  review-face.png        blend parts: front, three-quarter, jawOpen=1, smile=1
  review-turnaround.png  imported GLB: front, profile, back (orthographic)
  review-game.png        imported GLB at ordinary game-camera distance
  review-poses.png       imported GLB posed through the stock skeleton: stride, crouch, arm raised
Back faces render magenta so culled (inside-out) geometry is visible in review.
"""
import math
import time
from pathlib import Path

import bpy
import numpy as np
from mathutils import Matrix, Vector

T0 = time.time()
out = Path(bpy.data.filepath).resolve().parent
scene = bpy.context.scene
scene.render.engine = "CYCLES"
scene.cycles.device = "CPU"
scene.cycles.samples = 20
scene.cycles.use_adaptive_sampling = True
scene.cycles.use_denoising = True
scene.render.film_transparent = False
scene.view_settings.view_transform = "Standard"   # palette colours as the glTF viewer shows them
scene.render.image_settings.file_format = "PNG"

world = bpy.data.worlds.new("Review")
world.use_nodes = True
world.node_tree.nodes["Background"].inputs[0].default_value = (.035, .05, .07, 1)
world.node_tree.nodes["Background"].inputs[1].default_value = 1.0
scene.world = world

# flag back faces magenta (Three.js culls them)
mat = bpy.data.materials["Explorer palette"]
nt = mat.node_tree
out_node = next(n for n in nt.nodes if n.type == "OUTPUT_MATERIAL")
bsdf = nt.nodes["Principled BSDF"]
geo = nt.nodes.new("ShaderNodeNewGeometry")
magenta = nt.nodes.new("ShaderNodeEmission")
magenta.inputs[0].default_value = (1, 0, 1, 1)
magenta.inputs[1].default_value = 2.0
mixer = nt.nodes.new("ShaderNodeMixShader")
nt.links.new(geo.outputs["Backfacing"], mixer.inputs[0])
nt.links.new(bsdf.outputs[0], mixer.inputs[1])
nt.links.new(magenta.outputs[0], mixer.inputs[2])
nt.links.new(mixer.outputs[0], out_node.inputs["Surface"])


def aim(obj, target):
    obj.rotation_euler = (Vector(target) - obj.location).to_track_quat("-Z", "Y").to_euler()


def light(name, loc, energy, size, target=(0, 0, 1.2), colour=(1, 1, 1)):
    data = bpy.data.lights.new(name, "AREA")
    data.energy, data.size, data.color = energy, size, colour
    obj = bpy.data.objects.new(name, data)
    scene.collection.objects.link(obj)
    obj.location = loc
    aim(obj, target)
    return obj


key = light("Key", (-1.6, -2.6, 2.9), 330, 2.0, colour=(1, .95, .88))
fill = light("Fill", (2.4, -2.0, 1.6), 110, 2.5, colour=(.85, .92, 1))
rim = light("Rim", (.8, 2.8, 2.6), 300, 1.5, colour=(.8, .95, 1))
cam = bpy.data.objects.new("Review camera", bpy.data.cameras.new("Review camera"))
scene.collection.objects.link(cam)
scene.camera = cam
floor = None


def shot(path, loc, target, lens=85, res=(420, 520), ortho=None, samples=20):
    cam.location = loc
    aim(cam, target)
    cam.data.type = "ORTHO" if ortho else "PERSP"
    if ortho:
        cam.data.ortho_scale = ortho
    cam.data.lens = lens
    cam.data.clip_start = .02
    scene.render.resolution_x, scene.render.resolution_y = res
    scene.cycles.samples = samples
    scene.render.filepath = str(path)
    bpy.ops.render.render(write_still=True)
    img = bpy.data.images.load(str(path))
    px = np.empty(res[0] * res[1] * 4, dtype=np.float32)
    img.pixels.foreach_get(px)
    bpy.data.images.remove(img)
    path.unlink()
    return px.reshape(res[1], res[0], 4)


def save(panels, name):
    h = max(p.shape[0] for p in panels)
    panels = [np.pad(p, ((h - p.shape[0], 0), (0, 0), (0, 0)), constant_values=1) for p in panels]
    sheet = np.concatenate(panels, axis=1)
    img = bpy.data.images.new(name, sheet.shape[1], sheet.shape[0], alpha=False)
    img.pixels.foreach_set(sheet.ravel())
    img.filepath_raw = str(out / name)
    img.file_format = "PNG"
    img.save()
    print("REVIEW wrote", name, sheet.shape[1], "x", sheet.shape[0], round(time.time() - T0, 1))


tmp = out / "_panel.png"
face_parts = [o for o in scene.objects if o.type == "MESH" and o.data.shape_keys]


def keys(jaw=0.0, smile=0.0):
    for o in face_parts:
        kb = o.data.shape_keys.key_blocks
        kb["jawOpen"].value, kb["smile"].value = jaw, smile


# ---------------------------------------------------------------- face sheet (editable blend)
head = Vector((0, -.01, 1.70))
panels = []
keys()
panels.append(shot(tmp, (0, -.95, 1.71), head))
panels.append(shot(tmp, (.62, -.72, 1.73), head))
keys(jaw=1.0)
panels.append(shot(tmp, (0, -.95, 1.71), head))
keys(smile=1.0)
panels.append(shot(tmp, (.30, -.90, 1.72), head))
keys()
hair = [o for o in scene.objects if o.name in ("Swept hair locks", "Scalp hair")]
for o in hair:
    o.hide_render = True
panels.append(shot(tmp, (.62, -.72, 1.73), head))     # diagnostic: hairless three-quarter
for o in hair:
    o.hide_render = False
save(panels, "review-face.png")

# ---------------------------------------------------------------- imported GLB
for o in list(scene.objects):
    if o.type in {"MESH", "ARMATURE"}:
        o.hide_render = True
before = set(bpy.data.objects)
bpy.ops.import_scene.gltf(filepath=str(out / "explorer-blockout.glb"))
imported = [o for o in bpy.data.objects if o not in before]
arm = next(o for o in imported if o.type == "ARMATURE")
arm.rotation_mode = "XYZ"
for o in imported:
    if o.type == "MESH" and not o.vertex_groups:      # importer's bone-shape icosphere
        o.hide_render = True
meshes = [o for o in imported if o.type == "MESH" and o.vertex_groups]
print("REVIEW glb meshes", [(m.name, len(m.data.polygons), [k.name for k in m.data.shape_keys.key_blocks]
                             if m.data.shape_keys else []) for m in meshes])
for m in meshes:
    for slot in m.material_slots:
        if slot.material and slot.material.node_tree:
            t = slot.material.node_tree
            o_n = next(n for n in t.nodes if n.type == "OUTPUT_MATERIAL")
            src = o_n.inputs["Surface"].links[0].from_socket
            g = t.nodes.new("ShaderNodeNewGeometry")
            e = t.nodes.new("ShaderNodeEmission")
            e.inputs[0].default_value = (1, 0, 1, 1)
            mx = t.nodes.new("ShaderNodeMixShader")
            t.links.new(g.outputs["Backfacing"], mx.inputs[0])
            t.links.new(src, mx.inputs[1])
            t.links.new(e.outputs[0], mx.inputs[2])
            t.links.new(mx.outputs[0], o_n.inputs["Surface"])
bpy.ops.mesh.primitive_circle_add(vertices=48, radius=1.4, fill_type="NGON", location=(0, 0, 0))
floor = bpy.context.object
fm = bpy.data.materials.new("Floor")
fm.use_nodes = True
fm.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (.025, .03, .035, 1)
floor.data.materials.append(fm)

panels = []
for yaw in (0, math.pi / 2, math.pi):
    arm.rotation_euler = (0, 0, yaw)
    panels.append(shot(tmp, (0, -6, .95), (0, 0, .95), res=(520, 900), ortho=2.1, samples=16))
arm.rotation_euler = (0, 0, 0)
save(panels, "review-turnaround.png")

# ordinary third-person framing: the explorer is ~170 px tall
panels = [shot(tmp, (1.9, -3.7, 2.1), (0, 0, .95), lens=45, res=(320, 300), samples=24),
          shot(tmp, (-1.5, 3.8, 2.1), (0, 0, .95), lens=45, res=(320, 300), samples=24)]
save(panels, "review-game.png")

# ---------------------------------------------------------------- poses through the stock skeleton
pose = arm.pose


def turn(bone, axis, degrees):
    pb = pose.bones[bone]
    bpy.context.view_layer.update()
    head_w = pb.head.copy()
    R = Matrix.Rotation(math.radians(degrees), 4, axis)
    pb.matrix = Matrix.Translation(head_w) @ R @ Matrix.Translation(-head_w) @ pb.matrix
    bpy.context.view_layer.update()


def reset():
    for pb in pose.bones:
        pb.matrix_basis = Matrix()
    bpy.context.view_layer.update()


def side(n):
    return n


panels = []
reset()   # stride
turn("thigh_l", "X", -32); turn("calf_l", "X", 38); turn("thigh_r", "X", 22); turn("calf_r", "X", 18)
turn("upperarm_l", "X", 20); turn("upperarm_r", "X", -24); turn("spine_03", "Z", 6)
panels.append(shot(tmp, (2.4, -2.6, 1.0), (0, 0, .8), lens=50, res=(340, 620), samples=14))
reset()   # crouch
turn("pelvis", "X", 0)
for s in ("l", "r"):
    turn("thigh_" + s, "X", -78); turn("calf_" + s, "X", 105); turn("foot_" + s, "X", -25)
turn("spine_02", "X", -18)
arm.location.z = -.33
panels.append(shot(tmp, (3.6, -3.6, 1.0), (0, 0, .62), lens=50, res=(340, 620), samples=14))
arm.location.z = 0
reset()   # concept pose: right hand in the hair, flight arm out
turn("upperarm_r", "Y", 0); turn("upperarm_r", "X", -40); turn("upperarm_r", "Y", -95)
turn("lowerarm_r", "X", -110)
turn("upperarm_l", "Y", 40)
for o in meshes:
    if o.data.shape_keys and "smile" in o.data.shape_keys.key_blocks:
        o.data.shape_keys.key_blocks["smile"].value = 1.0
panels.append(shot(tmp, (-1.6, -4.2, 1.3), (0, 0, 1.0), lens=50, res=(420, 620), samples=14))
save(panels, "review-poses.png")
print("REVIEW done", round(time.time() - T0, 1))
