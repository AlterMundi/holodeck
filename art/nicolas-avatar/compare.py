"""Render the explorer beside the concept sheet with matching views.

    blender -b <explorer.blend> --python art/nicolas-avatar/compare.py -- <review-dir> [ref-dir]

Writes face.png (front and three-quarter close-ups), views.png (front, right
side, back) and game.png (ordinary game-camera distance) into <review-dir>.
When ref-dir holds the private reference crops (face.png, face-side.png,
front.png, side.png, back.png), also writes compare-face.png and
compare-views.png pairing each render with the matching concept view.
The crops stay in the private scratch tree and are never exported.
"""
import math
import os
import subprocess
import sys
from pathlib import Path

import bpy
from mathutils import Vector

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
out = Path(argv[0] if argv else "review").resolve()
ref = Path(argv[1]).resolve() if len(argv) > 1 else None
out.mkdir(parents=True, exist_ok=True)

scene = bpy.context.scene
scene.render.engine = "CYCLES"
scene.cycles.device = "CPU"
scene.cycles.samples = 48
scene.cycles.use_adaptive_sampling = True
scene.cycles.use_denoising = True
scene.view_settings.view_transform = "Filmic"   # closest stock transform to Holodeck's ACES filmic
scene.view_settings.look = "None"
scene.view_settings.exposure = 0.2
scene.render.image_settings.file_format = "PNG"
scene.render.film_transparent = False

for o in list(scene.objects):
    if o.type in {"LIGHT", "CAMERA"}:
        bpy.data.objects.remove(o)

world = bpy.data.worlds.new("Compare")
world.use_nodes = True
bg = world.node_tree.nodes["Background"]
bg.inputs[0].default_value = (.045, .065, .095, 1)
bg.inputs[1].default_value = 0.6
scene.world = world


# back faces of opaque materials render magenta: Three.js culls them, so they would be holes in game
for mname in ("Explorer palette", "Explorer cloth"):
    mat = bpy.data.materials.get(mname)
    if not mat:
        continue
    nt = mat.node_tree
    out_node = next(n for n in nt.nodes if n.type == "OUTPUT_MATERIAL")
    bsdf = nt.nodes["Principled BSDF"]
    geo = nt.nodes.new("ShaderNodeNewGeometry")
    magenta = nt.nodes.new("ShaderNodeEmission")
    magenta.inputs[0].default_value = (1, 0, 1, 1)
    mixer = nt.nodes.new("ShaderNodeMixShader")
    nt.links.new(geo.outputs["Backfacing"], mixer.inputs[0])
    nt.links.new(bsdf.outputs[0], mixer.inputs[1])
    nt.links.new(magenta.outputs[0], mixer.inputs[2])
    nt.links.new(mixer.outputs[0], out_node.inputs["Surface"])


def aim(obj, target):
    obj.rotation_euler = (Vector(target) - obj.location).to_track_quat("-Z", "Y").to_euler()


def light(name, loc, energy, size, target, colour):
    data = bpy.data.lights.new(name, "AREA")
    data.energy, data.size, data.color = energy, size, colour
    obj = bpy.data.objects.new(name, data)
    scene.collection.objects.link(obj)
    obj.location = loc
    aim(obj, target)
    return obj


# concept-sheet lighting: warm key front-left, soft cool fill, strong cyan rim from behind
rig_lights = [
    light("Key", (-1.8, -2.8, 2.6), 230, 2.2, (0, 0, 1.3), (1, .93, .84)),
    light("Fill", (2.6, -2.2, 1.4), 70, 3.0, (0, 0, 1.1), (.80, .88, 1)),
    light("Rim L", (-2.2, 2.4, 2.4), 260, 1.6, (0, 0, 1.4), (.65, .85, 1)),
    light("Rim R", (2.2, 2.4, 2.0), 200, 1.6, (0, 0, 1.2), (.65, .85, 1)),
]

cam = bpy.data.objects.new("Compare camera", bpy.data.cameras.new("Compare camera"))
scene.collection.objects.link(cam)
scene.camera = cam

rig = next(o for o in scene.objects if o.type == "ARMATURE")
head = rig.matrix_world @ rig.data.bones["head"].head_local
FACE = Vector((0, head.y - .02, 1.75))


def shot(path, loc, target, lens=85, res=(480, 600), ortho=None, samples=48):
    cam.location = loc
    aim(cam, target)
    cam.data.type = "ORTHO" if ortho else "PERSP"
    if ortho:
        cam.data.ortho_scale = ortho
    cam.data.lens = lens
    cam.data.clip_start = .01
    scene.render.resolution_x, scene.render.resolution_y = res
    scene.cycles.samples = samples
    scene.render.filepath = str(path)
    bpy.ops.render.render(write_still=True)
    return path


def orbit(yaw_deg, dist, target, dz=0.0):
    """Camera position looking at the character's face; yaw 0 = front (-Y), +yaw toward its right side (-X)."""
    a = math.radians(yaw_deg)
    return Vector((target.x - dist * math.sin(a), target.y - dist * math.cos(a), target.z + dz))


frames = []
frames.append(shot(out / "_face_front.png", orbit(12, 1.55, FACE, .02), FACE, lens=85))
frames.append(shot(out / "_face_side.png", orbit(62, 1.55, FACE, .03), FACE, lens=85))

QUICK = os.environ.get("QUICK") == "face"
if QUICK:
    subprocess.run(["magick", *map(str, frames), "+append", str(out / "face.png")], check=True)
    if ref and (ref / "face.png").exists():
        subprocess.run(["magick", "(", str(ref / "face.png"), str(ref / "face-side.png"), "-resize", "x600", "+append", ")",
                        "(", str(out / "face.png"), "-resize", "x600", ")", "-append", str(out / "compare-face.png")], check=True)
    for p in frames:
        Path(p).unlink()
    print("COMPARE", out)
    raise SystemExit(0)

mid = Vector((0, 0, 1.0))
views = [shot(out / f"_view_{n}.png", orbit(y, 6, mid), mid, res=(560, 1000), ortho=2.25, samples=32)
         for n, y in (("front", 0), ("side", 90), ("back", 180))]

floor = bpy.data.objects.new("Floor", bpy.data.meshes.new("Floor"))
floor.data.from_pydata([(-3, -3, 0), (3, -3, 0), (3, 3, 0), (-3, 3, 0)], [], [(0, 1, 2, 3)])
scene.collection.objects.link(floor)
game = shot(out / "game.png", Vector((1.6, -4.4, 2.6)), Vector((0, 0, .95)), lens=50, res=(640, 400), samples=32)
bpy.data.objects.remove(floor)


def magick(*args):
    subprocess.run(["magick", *map(str, args)], check=True)


magick(*frames, "+append", out / "face.png")
magick(*views, "+append", out / "views.png")
if ref and (ref / "face.png").exists():
    magick("(", ref / "face.png", ref / "face-side.png", "-resize", "x600", "+append", ")",
           "(", out / "face.png", "-resize", "x600", ")", "-append", out / "compare-face.png")
    magick("(", ref / "front.png", ref / "side.png", ref / "back.png", "-resize", "x600", "+append", ")",
           "(", out / "views.png", "-resize", "x600", ")", "+append", out / "compare-views.png")
for p in [*frames, *views]:
    Path(p).unlink()
print("COMPARE", out)
