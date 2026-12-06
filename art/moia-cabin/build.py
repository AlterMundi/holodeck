"""Export the Moia Trek cabin lining. Dimensions are in Holodeck metres.

Run: blender -b -t 2 -P art/moia-cabin/build.py
"""
import math
from pathlib import Path

import bpy

OUTPUT = Path(__file__).with_name("enclosure.glb")
HALF_WIDTH = 4.88
HALF_DEPTH = 3.68
SPRING = 1.18
RISE = 2.26
STEPS = 36

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.scene.render.engine = "CYCLES"

geometry = {}


def material(name, rgb, roughness, metal=0, glow=0):
    result = bpy.data.materials.new(name=name)
    result.diffuse_color = (*rgb, 1)
    result.use_nodes = True
    shader = result.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Base Color"].default_value = (*rgb, 1)
    shader.inputs["Roughness"].default_value = roughness
    shader.inputs["Metallic"].default_value = metal
    shader.inputs["Emission Color"].default_value = (*rgb, 1)
    shader.inputs["Emission Strength"].default_value = glow
    geometry[result] = ([], [])
    return result


membrane = material("Warm ceramic membrane", (.55, .35, .19), .54, glow=.34)
side_panel = material("Smoked bronze lower panels", (.075, .046, .026), .43, .47, .08)
rib = material("Dark cast bronze ribs", (.126, .080, .041), .37, .55, .12)
bulkhead = material("Satin umber bulkhead", (.17, .106, .059), .50, .26, .20)
inset = material("Glazed teal hatches", (.023, .100, .115), .32, .38, .18)
trim = material("Brushed copper seams", (.42, .23, .091), .34, .65, .14)
light = material("Warm opal guide light", (.84, .49, .20), .53, glow=1.05)


def face(mat, *points):
    vertices, faces = geometry[mat]
    start = len(vertices)
    vertices.extend((x, -z, y) for x, y, z in points)
    faces.append(tuple(range(start, len(vertices))))


def box(mat, lo, hi):
    left, bottom, near = lo
    right, top, far = hi
    points = (
        (left, bottom, near), (right, bottom, near), (right, top, near), (left, top, near),
        (left, bottom, far), (right, bottom, far), (right, top, far), (left, top, far),
    )
    for quad in ((0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4),
                 (3, 7, 6, 2), (0, 4, 7, 3), (1, 2, 6, 5)):
        face(mat, *(points[i] for i in quad))


def vault(inset_by=0):
    return [
        ((HALF_WIDTH-inset_by)*math.cos(angle), SPRING+(RISE-inset_by)*math.sin(angle))
        for angle in (math.pi*i/STEPS for i in range(STEPS+1))
    ]


def lining(points, near, far, mat):
    for (x0, y0), (x1, y1) in zip(points, points[1:]):
        face(mat, (x0, y0, near), (x0, y0, far), (x1, y1, far), (x1, y1, near))


def arch_rib(near, far):
    outer, inner = vault(), vault(.135)
    lining(inner, near, far, rib)
    for i in range(STEPS):
        (x0, y0), (x1, y1) = outer[i:i+2]
        (a0, b0), (a1, b1) = inner[i:i+2]
        face(rib, (x0, y0, near), (x1, y1, near), (a1, b1, near), (a0, b0, near))
        face(rib, (a0, b0, far), (a1, b1, far), (x1, y1, far), (x0, y0, far))


def end_wall(z):
    # Vertical strips meet the same profile as the vault and fill to the floor.
    points = vault()
    for (x0, y0), (x1, y1) in zip(points, points[1:]):
        face(bulkhead, (x0, y0, z), (x1, y1, z), (x1, 0, z), (x0, 0, z))


lining(vault(), -HALF_DEPTH, HALF_DEPTH, membrane)
for z in (-3.54, -1.2, 1.2, 3.54):
    arch_rib(z-.07, z+.07)
    for x in (-HALF_WIDTH+.11, HALF_WIDTH-.11):
        box(rib, (x-.11, 0, z-.07), (x+.11, SPRING, z+.07))
for sign in (-1, 1):
    x = sign*HALF_WIDTH
    face(side_panel, (x, -.02, -HALF_DEPTH), (x, SPRING, -HALF_DEPTH),
         (x, SPRING, HALF_DEPTH), (x, -.02, HALF_DEPTH))
    x = sign*(HALF_WIDTH-.038)
    box(trim, (x-.015, 1.055, -3.54), (x+.015, 1.103, 3.54))
    for z in (-2.4, 0, 2.4):
        box(light, (x-.017, 1.106, z-.45), (x+.017, 1.136, z+.45))
    x = sign*(HALF_WIDTH-.16)
    box(side_panel, (x-.15, -.022, -3.53), (x+.15, .105, 3.53))
    x = sign*4.39
    box(trim, (x-.014, -.01, -3.45), (x+.014, .01, 3.45))

for z in (-HALF_DEPTH, HALF_DEPTH):
    end_wall(z)

# The kit's jambs stay visible and retain the existing passage. Set the dark
# leaves behind them so the inactive north opening reads as a closed hatch.
for x, z in ((0, -3.624), (2.5, 3.618)):
    arched_panel = [
        (x+.66*math.cos(angle), 1.14+1.18*math.sin(angle), z)
        for angle in (math.pi*i/20 for i in range(21))
    ]
    face(inset, (x+.66, 0, z), *arched_panel, (x-.66, 0, z))
    box(trim, (x-.016, .17, z-.029), (x+.016, 2.31, z+.029))
    for side in (-1, 1):
        u = x+side*.56
        box(light, (u-.018, .24, z-.028), (u+.018, 1.69, z+.028))

# Panel breaks behind the furnishings use solid, low-sheen insets.
for x in (-2.53, -.77):
    box(side_panel, (x-.65, .53, 3.625), (x+.65, 2.32, 3.674))
    box(trim, (x-.59, 2.19, 3.605), (x+.59, 2.235, 3.626))
for x in (-2.97, 2.97):
    box(side_panel, (x-.61, .46, -3.675), (x+.61, 2.19, -3.621))
    box(trim, (x-.55, 2.056, -3.622), (x+.55, 2.10, -3.606))

for mat, (vertices, faces) in geometry.items():
    mesh = bpy.data.meshes.new(mat.name)
    mesh.from_pydata(vertices, [], faces)
    mesh.update()
    obj = bpy.data.objects.new(mat.name, mesh)
    bpy.context.collection.objects.link(obj)
    mesh.materials.append(mat)

bpy.ops.export_scene.gltf(
    filepath=str(OUTPUT),
    export_format="GLB",
    export_yup=True,
    export_normals=True,
    export_texcoords=False,
    export_materials="EXPORT",
)
