"""Refine the Opus explorer toward the concept sheet, starting from its saved blend.

    blender -b .state/opus-explorer-model/output/explorer-blockout.blend \
        --python art/nicolas-avatar/refine.py -- <out-dir>

The Opus blend is only read. Every stage deforms or replaces authored parts
while keeping the stock 87-joint armature, its rest pose and the jawOpen
morph. Shape keys are deformed together with the basis so speech and smile
shapes follow the new face. Writes <out-dir>/explorer.blend.
"""
import math
import sys
from pathlib import Path

import bpy
from mathutils import Vector

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
out = Path(argv[0] if argv else ".state/explorer-refine/work").resolve()
out.mkdir(parents=True, exist_ok=True)

OB = bpy.data.objects
FACE_PARTS = [o for o in OB if o.type == "MESH" and o.data.shape_keys]
HAIR_PARTS = [OB["Scalp hair"], OB["Swept hair locks"]]
HEAD_PARTS = FACE_PARTS + HAIR_PARTS


# ---------------------------------------------------------------- helpers
def clamp(v, lo=0.0, hi=1.0):
    return max(lo, min(hi, v))


def smooth(e0, e1, x):
    t = clamp((x - e0) / (e1 - e0))
    return t * t * (3 - 2 * t)


def bump(d, r):
    """Smooth radial falloff: 1 at the centre, 0 from radius r."""
    return 0.0 if d >= r else (1 - (d / r) ** 2) ** 2


def blocks(o):
    if o.data.shape_keys:
        return [kb.data for kb in o.data.shape_keys.key_blocks]
    return [o.data.vertices]


def deform(fn, parts=HEAD_PARTS):
    """Apply a world-space point field to every vertex of every shape of the parts."""
    for o in parts:
        mw, mi = o.matrix_world, o.matrix_world.inverted()
        for coll in blocks(o):
            for v in coll:
                v.co = mi @ fn(mw @ v.co, o)
        if o.data.shape_keys:
            basis = o.data.shape_keys.key_blocks[0]
            for v, b in zip(o.data.vertices, basis.data):
                v.co = b.co
        o.data.update()


def bake_into_rest(key, amount, parts=FACE_PARTS):
    """Move part of a shape into the rest pose; the other shapes keep their relative offsets."""
    for o in parts:
        kb = o.data.shape_keys.key_blocks
        if key not in kb:
            continue
        delta = [(t.co - b.co) * amount for t, b in zip(kb[key].data, kb[0].data)]
        for block in kb:
            for v, d in zip(block.data, delta):
                v.co += d
        for v, b in zip(o.data.vertices, kb[0].data):
            v.co = b.co
        o.data.update()


def region_scale(centre, radius, factor, axes=(1, 1, 1), core=0.0):
    """Scale about centre with full effect inside core*radius, fading to none at radius."""
    c = Vector(centre)

    def fn(p, _o):
        d = (p - c).length
        w = 1.0 if d <= core * radius else bump((d - core * radius) / (1 - core), radius)
        if w == 0:
            return p
        rel = p - c
        s = [1 + (factor - 1) * a * w for a in axes]
        return c + Vector((rel.x * s[0], rel.y * s[1], rel.z * s[2]))
    return fn


def region_move(centre, radius, offset, core=0.0):
    c, off = Vector(centre), Vector(offset)

    def fn(p, _o):
        d = (p - c).length
        w = 1.0 if d <= core * radius else bump((d - core * radius) / (1 - core), radius)
        return p + off * w
    return fn


def sym(centre, offset=None):
    """The centre (and optional offset) mirrored across x = 0."""
    c = Vector(centre)
    m = Vector((-c.x, c.y, c.z))
    if offset is None:
        return (c, m)
    o = Vector(offset)
    return ((c, o), (m, Vector((-o.x, o.y, o.z))))


def parts(*names):
    return [OB[n] for n in names]


def centroid(o):
    return sum((o.matrix_world @ v.co for v in o.data.vertices), Vector()) / len(o.data.vertices)


# ================================================================ STAGE 1: head and face
EYE_L, EYE_R = centroid(OB["Eye l"]), centroid(OB["Eye r"])
NECK_PIVOT = Vector((0, 0.012, 1.585))

# a cheerful resting face: the full smile with a slightly parted mouth
bake_into_rest("smile", 0.95)
bake_into_rest("jawOpen", 0.40)


# stylized proportions: a larger head over the unchanged neck seam
def head_scale(p, o):
    w = smooth(1.555, 1.62, p.z) if o.name == "Face skin" else 1.0
    s = 1 + 0.13 * w
    return NECK_PIVOT + (p - NECK_PIVOT) * s


deform(head_scale)
EYE_L, EYE_R = centroid(OB["Eye l"]), centroid(OB["Eye r"])

# big round eyes: the eyeball, lids and socket grow about the eye centre
for c in (EYE_L, EYE_R):
    deform(region_scale(c, 0.034, 1.32, core=0.42))


# ---- palette cells (same layout as explorer.py) for retagging faces
PAL_TAGS = ["skin", "skin_warm", "lip", "skin_deep", "mouth", "tongue", "teeth", "sclera", "iris_green",
            "iris_limbus", "iris_honey", "pupil", "lash", "brow", "hair", "hair_light", "hair_dark", "beard",
            "beard_light", "beard_dark", "teal", "teal_dark", "navy", "navy_dark", "gold", "champagne",
            "bronze", "leather", "leather_dark", "glove", "graphite", "cyan", "cyan_soft",
            # added by the refinement
            "slate", "leather_brown", "flame", "blush", "blush_soft", "cream_dark"]
CELL = {t: (((k % 8) + .5) / 8, ((k // 8) + .5) / 8) for k, t in enumerate(PAL_TAGS)}


def _cell_write(img_name, tag, rgb):
    img = bpy.data.images[img_name]
    px = list(img.pixels)
    k = PAL_TAGS.index(tag)
    cx, cy = k % 8, k // 8
    for yy in range(cy * 4, cy * 4 + 4):
        for xx in range(cx * 4, cx * 4 + 4):
            i = (yy * 32 + xx) * 4
            px[i:i + 4] = (*rgb, 1.0)
    img.pixels.foreach_set(px)
    img.update()
    img.pack()


def set_pal(tag, rgb=None, rough=None, metal=None, emit=None):
    """Write one palette cell: sRGB base colour, roughness/metal (G/B of the ORM image), emission."""
    if rgb is not None:
        _cell_write("Explorer palette base", tag, rgb)
    if rough is not None or metal is not None:
        img = bpy.data.images["Explorer palette roughness-metal"]
        k = PAL_TAGS.index(tag)
        i = (((k // 8) * 4 + 1) * 32 + (k % 8) * 4 + 1) * 4
        cur = img.pixels[i:i + 4]
        _cell_write("Explorer palette roughness-metal", tag,
                    (1.0, cur[1] if rough is None else rough, cur[2] if metal is None else metal))
    if emit is not None:
        _cell_write("Explorer palette emission", tag, emit)


# concept-sheet colour: warm tan skin, ruddy nose, warm silver-grey hair and beard, dark brows
for tag, rgb in (("skin", (.80, .56, .43)), ("skin_warm", (.84, .47, .39)), ("lip", (.66, .33, .29)),
                 ("hair", (.38, .36, .34)), ("hair_light", (.50, .48, .46)), ("hair_dark", (.24, .22, .21)),
                 ("beard", (.50, .48, .45)), ("beard_light", (.62, .60, .57)), ("beard_dark", (.35, .33, .31)),
                 ("brow", (.30, .26, .23))):
    set_pal(tag, rgb)
# armour reads as satin cream-bronze plate rather than mirror gold
set_pal("champagne", (.80, .72, .57), rough=.40, metal=.55)
set_pal("cream_dark", (.62, .54, .41), rough=.45, metal=.55)
set_pal("bronze", (.55, .38, .21), rough=.40, metal=.80)
set_pal("gold", (.86, .66, .31), rough=.30, metal=.90)
set_pal("slate", (.15, .16, .21), rough=.60, metal=0)
set_pal("navy", (.14, .13, .22))
set_pal("navy_dark", (.08, .08, .13))
set_pal("teal", (.08, .28, .30))
set_pal("teal_dark", (.05, .18, .20))
set_pal("leather_brown", (.36, .25, .17), rough=.58, metal=0)
set_pal("flame", (.20, .45, 1.0), rough=.3, metal=0, emit=(.10, .35, 1.0))
set_pal("blush", (.84, .50, .41), rough=.55, metal=0)
set_pal("cyan", (.16, .70, .82), emit=(.04, .52, .72))          # saturated glow that survives ACES
set_pal("cyan_soft", (.14, .60, .72), emit=(.03, .40, .58))
set_pal("blush_soft", (.82, .53, .42), rough=.55, metal=0)
PALETTE_MAT = bpy.data.materials["Explorer palette"]
PALETTE_MAT.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = 1.8   # brighter compass/thrusters


def retag(o, tag_of):
    """Reassign palette cells per polygon; tag_of(poly, centre) returns a tag or None to keep."""
    me, mw = o.data, o.matrix_world
    uv = me.uv_layers["UVMap"].data
    for poly in me.polygons:
        t = tag_of(poly, mw @ poly.center)
        if t:
            for li in poly.loop_indices:
                uv[li].uv = CELL[t]


def replace_mesh(o, verts, faces, tags, group="head", smooth_shade=True, recalc=True):
    """Swap an object's mesh, keeping its material, armature binding and (static) shape keys."""
    keys = [k.name for k in o.data.shape_keys.key_blocks] if o.data.shape_keys else []
    old = o.data
    mi = o.matrix_world.inverted()
    me = bpy.data.meshes.new(old.name)
    me.from_pydata([tuple(mi @ Vector(v)) for v in verts], [], faces)
    me.update()
    if recalc:
        orient_outward(me)                  # outward, so Three.js back-face culling keeps them
    uv = me.uv_layers.new(name="UVMap")
    for poly, t in zip(me.polygons, tags):
        for li in poly.loop_indices:
            uv.data[li].uv = CELL[t]
    for m in old.materials:
        me.materials.append(m)
    me.polygons.foreach_set("use_smooth", [smooth_shade] * len(me.polygons))
    o.data = me
    bpy.data.meshes.remove(old)
    for g in list(o.vertex_groups):
        o.vertex_groups.remove(g)
    o.vertex_groups.new(name=group).add(list(range(len(me.vertices))), 1.0, "REPLACE")
    for k in keys:
        o.shape_key_add(name=k, from_mix=False)


def orient_outward(me):
    """Flip any closed island whose signed volume is negative, so every face points outward."""
    import bmesh
    bm = bmesh.new()
    bm.from_mesh(me)
    seen, flips = set(), 0
    for f in bm.faces:
        if f.index in seen:
            continue
        stack, comp = [f], []
        while stack:
            x = stack.pop()
            if x.index in seen:
                continue
            seen.add(x.index)
            comp.append(x)
            for e in x.edges:
                stack.extend(g for g in e.link_faces if g.index not in seen)
        bmesh.ops.recalc_face_normals(bm, faces=comp)
        c = sum((v.co for f_ in comp for v in f_.verts), Vector()) / sum(len(f_.verts) for f_ in comp)
        vol = 0.0
        for f_ in comp:
            vs = [v.co - c for v in f_.verts]
            for i in range(1, len(vs) - 1):
                vol += vs[0].dot(vs[i].cross(vs[i + 1]))
        if vol < 0:
            bmesh.ops.reverse_faces(bm, faces=comp)
            flips += 1
    bm.to_mesh(me)
    bm.free()
    me.update()
    return flips


# rebuilt eyeballs: finer rings, a larger green-and-honey iris and a gentle cornea bulge
IRIS = .66                      # iris edge, radians from the gaze axis
EYE_RINGS = [.0, .10, .21, .30, .40, .50, .58, .66, .72, .85, 1.05, 1.30, 1.60, 1.95, 2.35, 2.75]
EYE_SEG = 24


def eye_tag(a):
    return ("pupil" if a < .21 else "iris_honey" if a < .33 else "iris_green" if a < .58
            else "iris_limbus" if a < IRIS else "sclera")


for side in "lr":
    eye = OB[f"Eye {side}"]
    P = [eye.matrix_world @ v.co for v in eye.data.vertices]
    lo = Vector([min(p[i] for p in P) for i in range(3)])
    hi = Vector([max(p[i] for p in P) for i in range(3)])
    c = (lo + hi) / 2
    R = sum((p - c).length for p in P) / len(P)
    uvl = eye.data.uv_layers["UVMap"].data
    pupil = [eye.matrix_world.to_3x3() @ poly.normal for poly in eye.data.polygons
             if abs(uvl[poly.loop_start].uv[0] - CELL["pupil"][0]) < 1e-3
             and abs(uvl[poly.loop_start].uv[1] - CELL["pupil"][1]) < 1e-3]
    G = sum(pupil, Vector()).normalized()
    U = G.cross(Vector((0, 0, 1))).normalized()
    V = U.cross(G).normalized()

    def radius(a, R=R):
        return R * (1 + .07 * math.cos(min(a / IRIS, 1) * math.pi / 2)) if a < IRIS else R

    verts = [c + G * radius(0)]
    for a in EYE_RINGS[1:]:
        for k in range(EYE_SEG):
            ph = math.tau * k / EYE_SEG
            d = U * (math.sin(a) * math.cos(ph)) + V * (math.sin(a) * math.sin(ph)) + G * math.cos(a)
            verts.append(c + d * radius(a))
    verts.append(c - G * R)
    faces, tags = [], []

    def ring(r, k):
        return 1 + r * EYE_SEG + k % EYE_SEG
    for k in range(EYE_SEG):
        faces.append((0, ring(0, k), ring(0, k + 1)))
        tags.append("pupil")
    for r in range(len(EYE_RINGS) - 2):
        mid = (EYE_RINGS[r + 1] + EYE_RINGS[r + 2]) / 2
        for k in range(EYE_SEG):
            faces.append((ring(r, k), ring(r + 1, k), ring(r + 1, k + 1), ring(r, k + 1)))
            tags.append(eye_tag(mid))
    last = len(verts) - 1
    for k in range(EYE_SEG):
        faces.append((ring(len(EYE_RINGS) - 2, k), last, ring(len(EYE_RINGS) - 2, k + 1)))
        tags.append("sclera")
    replace_mesh(eye, verts, faces, tags)
    print("REFINE eye", side, "radius", round(R, 4), "gaze", tuple(round(g, 3) for g in G))


def rotate_about(centre, axis, angle, names):
    from mathutils import Matrix
    R = Matrix.Rotation(angle, 4, axis)
    c = Vector(centre)
    deform(lambda p, o: c + (R @ (p - c)) if o.name in names else p, parts(*names))


# open, round eyes: upper lids lift, lower lids drop slightly (still cheek-lifted)
for side, c in (("l", EYE_L), ("r", EYE_R)):
    rotate_about(c, "X", math.radians(-17), [f"Upper lid {side}"])
    rotate_about(c, "X", math.radians(5), [f"Lower lid {side}"])

# thick arched brows, lifted with the inner ends raised
for side, c in (("l", EYE_L), ("r", EYE_R)):
    b = OB[f"Brow {side}"]
    bc = centroid(b)
    sx = 1 if side == "l" else -1

    def brow(p, o, bc=bc, sx=sx):
        rel = p - bc
        u = rel.x * sx                      # outward along the brow
        rel = Vector((rel.x * 1.12, rel.y * 1.25, rel.z * 2.3))
        arch = .0045 * (1 - (u / .028) ** 2)  # arch peaks mid-brow
        inner = .002 * smooth(.0, -.025, u)  # inner ends lifted (cheerful surprise)
        return bc + rel + Vector((0, -.002, .0055 + arch + inner))
    deform(brow, [b])

# big rounded nose tip
skin = OB["Face skin"]
tip = min((skin.matrix_world @ v.co for v in skin.data.vertices), key=lambda p: p.y)
bulb = tip + Vector((0, .011, -.003))
deform(region_scale(bulb, .026, 1.62, axes=(1.0, .8, 1.0), core=.45))   # round tip and nostril wings
deform(region_move(tip + Vector((0, 0, .004)), .026, (0, .002, -.006)))     # tip droops toward the lip
# rounded lifted cheek apples
for c in sym((.042, -.095, 1.683)):
    deform(region_move(c, .028, (0, -.006, .003)))
# a wider grin
mouth = Vector((0, -.09, 1.648))
deform(region_scale(mouth, .06, 1.12, axes=(1, 0, .4), core=.3))

# a broader, rounder mid-face (cheekbones), leaving the neck seam alone
def midface(p, o):
    w = math.exp(-((p.z - 1.70) / .055) ** 2) * smooth(.06, -.04, p.y)
    return Vector((p.x * (1 + .07 * w), p.y, p.z))


deform(midface)


# a wider, rounder stylized head (the concept's broad cheeks), tapering into the unchanged neck
def widen(p, o):
    w = smooth(1.585, 1.645, p.z)
    cheek = math.exp(-((p.z - 1.685) / .035) ** 2) * smooth(.05, -.06, p.y)
    return Vector((p.x * (1 + .13 * w + .07 * cheek), p.y, p.z))


deform(widen)
EYE_L, EYE_R = centroid(OB["Eye l"]), centroid(OB["Eye r"])
for c in (EYE_L, EYE_R):
    deform(region_scale(c, 0.036, 1.12, core=0.45))
# the broad open grin
deform(region_scale(Vector((0, -.10, 1.646)), .070, 1.34, axes=(1, 0, .30), core=.45))
# smile folds from the nostril wings past the mouth corners, cheeks bulging above them
for sx in (1, -1):
    for t in [i / 6 for i in range(7)]:
        x, z = sx * (.026 + .030 * t), 1.668 - .034 * t
        pt, _n = (lambda q: (q, None))(Vector((x, -.11 + .035 * t, z)))
        deform(region_move(pt, .009, (0, .0022, 0)), parts("Face skin"))
        deform(region_move(pt + Vector((sx * .010, -.004, .007)), .015, (0, -.0024, .0008)), parts("Face skin"))
# grin corners pulled up and back; cheeks pushed up into the lower lids
for sx in (1, -1):
    deform(region_move(Vector((sx * .044, -.085, 1.646)), .022, (sx * .002, .004, .008), core=.2))
    deform(region_move(Vector((sx * .040, -.10, 1.676)), .024, (0, -.003, .005)), parts("Face skin", f"Lower lid {'l' if sx > 0 else 'r'}"))
for side in "lr":
    e = OB[f"Ear {side}"]
    deform(region_scale(centroid(e), .05, 1.22, core=.8), [e])


# ================================================================ STAGE 2: wild silver hair
import random  # noqa: E402
import bmesh  # noqa: E402
from mathutils import Matrix, noise  # noqa: E402

rnd = random.Random(7)
scalp = OB["Scalp hair"]
SP = [scalp.matrix_world @ v.co for v in scalp.data.vertices]
S_LO = Vector([min(p[i] for p in SP) for i in range(3)])
S_HI = Vector([max(p[i] for p in SP) for i in range(3)])
HC = Vector(((S_LO.x + S_HI.x) / 2, (S_LO.y + S_HI.y) / 2, S_LO.z + .62 * (S_HI.z - S_LO.z)))
HR = Vector(((S_HI.x - S_LO.x) / 2, (S_HI.y - S_LO.y) / 2, (S_HI.z - HC.z)))
print("REFINE scalp centre", tuple(round(a, 3) for a in HC), "radii", tuple(round(a, 3) for a in HR))
UP, BACK = Vector((0, 0, 1)), Vector((0, 1, 0))


def ell_normal(p, R):
    q = p - HC
    return Vector((q.x / R.x ** 2, q.y / R.y ** 2, q.z / R.z ** 2)).normalized()


def push_out(p, R, pad):
    q = p - HC
    k = math.sqrt((q.x / (R.x + pad)) ** 2 + (q.y / (R.y + pad)) ** 2 + (q.z / (R.z + pad)) ** 2)
    return HC + q / k if k < 1 else p


# 1. inflate the scalp cap into a lumpy hair mass; the hairline edge stays on the skin
bm = bmesh.new()
bm.from_mesh(scalp.data)
bm.verts.ensure_lookup_table()
hops = {v.index: 0 for v in bm.verts if v.is_boundary}
frontier = list(hops)
while frontier:
    nxt = []
    for i in frontier:
        for e in bm.verts[i].link_edges:
            j = e.other_vert(bm.verts[i]).index
            if j not in hops:
                hops[j] = hops[i] + 1
                nxt.append(j)
    frontier = nxt
bm.free()
mi = scalp.matrix_world.inverted()
HAIRLINE = []
for v in scalp.data.vertices:
    p = scalp.matrix_world @ v.co
    q = p - HC
    h = hops.get(v.index, 9)
    if q.y < -.25 * HR.y and h <= 4:                   # bring the forehead hairline down a little
        p = p + Vector((0, 0, -.016 * (1 - h / 5) * clamp(-q.y / HR.y * 1.4)))
        p = push_out(p, HR, .002)
        q = p - HC
    if h == 0 and q.y < -.2 * HR.y:
        HAIRLINE.append(p.copy())
    n = ell_normal(p, HR)
    front = clamp(-q.y / HR.y)
    top = clamp(q.z / HR.z)
    lump = noise.noise(p * 38) * .007
    thick = (.026 + .018 * top + .014 * (1 - front) + lump) * smooth(0, 3, hops.get(v.index, 9))
    v.co = mi @ (p + n * thick)
scalp.data.update()
HM = HR + Vector((.034, .030, .038))          # collision ellipsoid around the mass


def mass_roots(count):
    me = scalp.data
    me.calc_loop_triangles()
    tris, areas = [], []
    for t in me.loop_triangles:
        a, b, c = (scalp.matrix_world @ me.vertices[i].co for i in t.vertices)
        tris.append((a, b, c))
        areas.append(((b - a).cross(c - a)).length / 2)
    total = sum(areas)
    roots = []
    while len(roots) < count:
        r = rnd.random() * total
        for (a, b, c), ar in zip(tris, areas):
            r -= ar
            if r <= 0:
                break
        u, v = rnd.random(), rnd.random()
        if u + v > 1:
            u, v = 1 - u, 1 - v
        p = a + (b - a) * u + (c - a) * v
        q = p - HC
        if q.z < -.45 * HR.z and q.y < -.25 * HR.y:   # keep the temples and sideburn zone clear
            continue
        if q.z > .55 * HR.z and rnd.random() < .45:   # thinner crown, fuller sides
            continue
        roots.append((p, ell_normal(p, HM)))
    return roots


def lock_path(root, n, length, steps):
    q = root - HC
    front = clamp(-q.y / HR.y)
    top = clamp(q.z / HR.z)
    radial = Vector((q.x, max(q.y, 0) * .6, 0))
    radial = radial.normalized() if radial.length > 1e-4 else BACK
    # along the surface: away from the crown, swept up-and-back off the forehead
    flow = radial * (.9 - .3 * front) + BACK * (.25 + 1.1 * front) + UP * (.25 + .15 * front) - UP * .35 * (1 - top)
    flow -= UP * .25 * clamp(-q.z / HR.z) * (1 - front)        # lower sides and back fall toward the jaw
    flow += Vector((rnd.uniform(-.4, .4), rnd.uniform(-.3, .3), rnd.uniform(-.3, .3)))
    tang = flow - n * flow.dot(n)
    d = (tang.normalized() + n * rnd.uniform(.12, .28)).normalized()
    axis = n.cross(d).normalized() if n.cross(d).length > 1e-4 else Vector((1, 0, 0))
    curl = rnd.choice((-1, 1)) * rnd.uniform(.5, 1.5)           # total tip turn, radians
    wave_f, wave_a = rnd.uniform(1.2, 2.0), rnd.uniform(.35, .65)
    wave_p = rnd.uniform(0, 6.28)
    pts, p = [root - n * .006], root.copy()
    for i in range(1, steps + 1):
        t = i / steps
        ds = length / steps
        ang = curl * smooth(.45, 1, t) / steps * 2.2 + .5 * wave_a * math.cos(wave_f * math.tau * t) / steps
        d = Matrix.Rotation(ang, 3, axis) @ d
        nn = ell_normal(p, HM)                                    # in-surface S-wave: soft swept waves
        d = Matrix.Rotation(wave_a * math.cos(wave_f * math.tau * t + wave_p) * 2.4 / steps, 3, nn) @ d
        d += nn * .05 * t * (1 - .7 * front)                      # ends lift a little, not over the brow
        d.z -= .10 * t * (1 - top)
        d.z = max(d.z, -.15) if front > .5 else d.z
        d.normalize()
        p = push_out(p + d * ds, HM, .004 + .012 * t)
        pts.append(p.copy())
    return pts


def lock_mesh(pts, width, ratio, tag_root, tag_tip, verts, faces, tags, sides=4):
    """Flat tapered clump along pts; the broad side lies on the hair volume."""
    rings = []
    B = None
    for i, p in enumerate(pts):
        t = i / (len(pts) - 1)
        T = (pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)]).normalized()
        if B is None:
            B = T.cross(ell_normal(p, HM)).normalized()
        B = (B - T * B.dot(T)).normalized()            # parallel transport: no flips along the lock
        N = B.cross(T).normalized()
        w = width * (.55 + .45 * smooth(0, .25, t)) * (1 - smooth(.6, 1.0, t) * .72)
        ring = []
        for k in range(sides):
            a = math.tau * k / sides
            ring.append(len(verts))
            verts.append(p + B * (math.cos(a) * w) + N * (math.sin(a) * w * ratio))
        rings.append(ring)
    for i in range(len(rings) - 1):
        for k in range(sides):
            faces.append((rings[i][k], rings[i][(k + 1) % sides], rings[i + 1][(k + 1) % sides], rings[i + 1][k]))
            tags.append(tag_root if i < len(rings) * .4 else tag_tip)
    tip = len(verts)
    verts.append(pts[-1] + (pts[-1] - pts[-2]).normalized() * width * .3)
    for k in range(sides):
        faces.append((rings[-1][k], rings[-1][(k + 1) % sides], tip))
        tags.append(tag_tip)
    faces.append(tuple(reversed(rings[0])))
    tags.append(tag_root)


hv, hf, ht = [], [], []
roots = mass_roots(70)
for p in HAIRLINE:
    for _ in range(1):
        j = p + Vector((rnd.uniform(-.008, .008), rnd.uniform(.004, .03), rnd.uniform(.004, .02)))
        roots.append((push_out(j, HR, .004), ell_normal(j, HM)))
print("REFINE hairline roots", len(HAIRLINE))
LOCKS = []
for root, n in roots:
    q = root - HC
    length = rnd.uniform(.11, .19) * (1.12 if q.z > 0 else 1.0)
    shade_ = rnd.random()
    tip_tag = "hair_light" if shade_ < .5 else "hair" if shade_ < .88 else "hair_dark"
    pts = lock_path(root, n, length, 9)
    width = rnd.uniform(.030, .046)
    lock_mesh(pts, width, rnd.uniform(.28, .40), "hair" if shade_ < .65 else "hair_dark", tip_tag, hv, hf, ht)
    LOCKS.append((pts, width, shade_))
replace_mesh(OB["Swept hair locks"], hv, hf, ht)
OB["Swept hair locks"].name = "Wild hair locks"
retag(scalp, lambda poly, c: "hair_dark" if noise.noise(c * 60) < .15 else "hair")
print("REFINE hair locks tris", sum(len(f) - 2 for f in hf))


# 2. alpha-clipped strand cards over the clumps: the soft, fluffy edge of the concept's hair
HAIR_TEX = Path(__file__).resolve().parent / "textures" / "hair-strands.png"
hair_img = bpy.data.images.load(str(HAIR_TEX))
hair_img.pack()
HAIR_MAT = bpy.data.materials.new("Explorer hair cards")
HAIR_MAT.use_backface_culling = False
nt = HAIR_MAT.node_tree
bsdf = nt.nodes["Principled BSDF"]
tex = nt.nodes.new("ShaderNodeTexImage")
tex.image = hair_img
clip = nt.nodes.new("ShaderNodeMath")
clip.operation = "ROUND"                      # glTF exporter: alpha MASK with 0.5 cutoff
nt.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
nt.links.new(tex.outputs["Alpha"], clip.inputs[0])
nt.links.new(clip.outputs[0], bsdf.inputs["Alpha"])
bsdf.inputs["Roughness"].default_value = .58
HAIR_MAT.surface_render_method = "DITHERED"


def card(pts, width, col, lift, verts, faces, uvs, flare=1.0, out_fn=None):
    out_fn = out_fn or (lambda p: ell_normal(p, HM))
    B = None
    base = len(verts)
    for i, p in enumerate(pts):
        t = i / (len(pts) - 1)
        T = (pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)]).normalized()
        if B is None:
            B = T.cross(out_fn(p)).normalized()
        B = (B - T * B.dot(T)).normalized()
        N = B.cross(T).normalized()
        w = width * (.7 + .5 * t * flare)
        c = p + N * lift
        verts += [c - B * w, c + B * w]
        uvs += [(col * .25 + .01, t), (col * .25 + .24, t)]
    for i in range(len(pts) - 1):
        a = base + 2 * i
        faces.append((a, a + 1, a + 3, a + 2))


cv, cf, cuv = [], [], []
for pts, width, shade_ in LOCKS:
    col = 0 if shade_ < .5 else 1 if shade_ < .88 else 2
    card(pts, width * 1.5, col, width * .42, cv, cf, cuv)
# card-only locks fill the volume softly between the clumps
for root, n in mass_roots(140):
    q = root - HC
    pts = lock_path(root, n, rnd.uniform(.12, .20) * (1.12 if q.z > 0 else 1.0), 9)
    shade_ = rnd.random()
    card(pts, rnd.uniform(.030, .048), 0 if shade_ < .45 else 1 if shade_ < .85 else 2, .006, cv, cf, cuv)
# wisps: longer, thinner cards that break the silhouette
for root, n in mass_roots(36):
    pts = lock_path(root, n, rnd.uniform(.14, .21), 9)
    card(pts, rnd.uniform(.02, .032), 3, .004, cv, cf, cuv, flare=1.6)
me = bpy.data.meshes.new("Hair cards")
me.from_pydata([tuple(v) for v in cv], [], cf)
me.update()
uvl = me.uv_layers.new(name="UVMap")
for poly in me.polygons:
    for li, vi in zip(poly.loop_indices, poly.vertices):
        uvl.data[li].uv = cuv[vi]
me.materials.append(HAIR_MAT)
me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
cards = bpy.data.objects.new("Hair cards", me)
bpy.context.scene.collection.objects.link(cards)
rig = next(o for o in OB if o.type == "ARMATURE")
cards.parent = rig
cards.matrix_parent_inverse = rig.matrix_world.inverted()
cards.vertex_groups.new(name="head").add(list(range(len(cv))), 1.0, "REPLACE")
cards.modifiers.new("Live humanoid skeleton", "ARMATURE").object = rig
print("REFINE hair cards tris", 2 * len(cf))


# ================================================================ STAGE 3: beard, moustache and goatee
from mathutils.kdtree import KDTree  # noqa: E402
from mathutils.bvhtree import BVHTree  # noqa: E402

skin = OB["Face skin"]
skb = skin.data.shape_keys.key_blocks
SKP = [skin.matrix_world @ v.co for v in skb[0].data]
SK_D = {k.name: [skin.matrix_world.to_3x3() @ (a.co - b.co) for a, b in zip(k.data, skb[0].data)] for k in skb[1:]}
skin_bvh = BVHTree.FromPolygons(SKP, [tuple(p.vertices) for p in skin.data.polygons])
LIP_Z = (1.630, 1.660)
MOUTH = Vector((0, 0, 1.645))


def on_skin(x, z, lift=0.0):
    hit = skin_bvh.ray_cast(Vector((x, -.5, z)), Vector((0, 1, 0)))
    if hit[0] is None:
        return None, None
    n = hit[1] if hit[1].y < 0 else -hit[1]
    return hit[0] + n * lift, n


def beard_region(p):
    ax = abs(p.x)
    if p.y > .035 or p.z < 1.565:
        return False
    line = 1.652 + .60 * max(0, ax - .036)            # cheek line rising to the sideburns
    if ax > .074 and p.y > -.035:
        line = max(line, 1.712)                        # sideburns up to the hair at the ear
    if p.z > line:
        return False
    if (p.x / .041) ** 2 + ((p.z - MOUTH.z) / .021) ** 2 < 1:   # keep the lips and open mouth clear
        return False
    if ax < .022 and p.z > 1.664:                     # nostrils
        return False
    return True


sel = {i for i, p in enumerate(SKP) if beard_region(p)}
polys = [p for p in skin.data.polygons if all(v in sel for v in p.vertices)]
index = {}
for poly in polys:
    for v in poly.vertices:
        index.setdefault(v, len(index))
src = sorted(index, key=index.get)
bfaces = [tuple(index[v] for v in poly.vertices) for poly in polys]
# boundary hops on the shell for a feathered edge
import collections  # noqa: E402
edges = collections.Counter()
for f in bfaces:
    for a_, b_ in zip(f, f[1:] + f[:1]):
        edges[tuple(sorted((a_, b_)))] += 1
nbr = collections.defaultdict(set)
for (a_, b_), c in edges.items():
    nbr[a_].add(b_)
    nbr[b_].add(a_)
bhops = {v: 0 for e, c in edges.items() if c == 1 for v in e}
frontier = list(bhops)
while frontier:
    nxt = []
    for v in frontier:
        for u in nbr[v]:
            if u not in bhops:
                bhops[u] = bhops[v] + 1
                nxt.append(u)
    frontier = nxt


def beard_thick(p):
    ax = abs(p.x)
    chin = math.exp(-((ax / .032) ** 2)) * smooth(1.64, 1.60, p.z)
    return .0032 + .0065 * chin + .0012 * noise.noise(p * 90)


def beard_line(ax, y):
    line = 1.652 + .60 * max(0, ax - .036)
    if ax > .074 and y > -.035:
        line = max(line, 1.712)
    return line


bverts, keys = [], {k: [] for k in SK_D}
for i in src:
    n = skin.matrix_world.to_3x3() @ skin.data.vertices[i].normal
    p0 = SKP[i]
    if bhops.get(index[i], 9) == 0 and p0.z > 1.60:
        # smooth the stair-stepped grid edge onto the true cheek line or the lip ellipse
        ax = abs(p0.x)
        line = beard_line(ax, p0.y)
        e = (p0.x / .041) ** 2 + ((p0.z - MOUTH.z) / .021) ** 2
        if e < 1.6 and ax < .05:
            k = 1 / math.sqrt(max(e, 1e-6))
            target = Vector((p0.x * k, 0, MOUTH.z + (p0.z - MOUTH.z) * k))
        else:
            target = Vector((p0.x, 0, line))
        if abs(target.z - p0.z) < .012 and abs(target.x - p0.x) < .012:
            hit, _n = on_skin(target.x, target.z, 0)
            if hit is not None and (hit - p0).length < .02:
                p0 = hit
    off = n.normalized() * beard_thick(p0) * smooth(0, 2, bhops.get(index[i], 9))
    bverts.append(p0 + off)
    for k in SK_D:
        keys[k].append(SK_D[k][i])
btags = []
for f in bfaces:
    c = sum((bverts[v] for v in f), Vector()) / len(f)
    btags.append("beard")


def make_part(name, verts, faces, tags, key_deltas, groups, material=None, uvs=None, closed=False):
    """A new head part with Basis/jawOpen/smile keys and explicit per-vertex bone weights."""
    me = bpy.data.meshes.new(name)
    me.from_pydata([tuple(v) for v in verts], [], faces)
    me.update()
    if closed:
        orient_outward(me)
    uvl = me.uv_layers.new(name="UVMap")
    for pi, poly in enumerate(me.polygons):
        for li, vi in zip(poly.loop_indices, poly.vertices):
            uvl.data[li].uv = uvs[vi] if uvs else CELL[tags[pi]]
    me.materials.append(material or OB["Face skin"].data.materials[0])
    me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
    o = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(o)
    o.parent = rig
    o.matrix_parent_inverse = rig.matrix_world.inverted()
    for vi, w in enumerate(groups):
        for bone, value in w.items():
            g = o.vertex_groups.get(bone) or o.vertex_groups.new(name=bone)
            g.add([vi], value, "REPLACE")
    o.modifiers.new("Live humanoid skeleton", "ARMATURE").object = rig
    o.shape_key_add(name="Basis", from_mix=False)
    for k, ds in key_deltas.items():
        kb = o.shape_key_add(name=k, from_mix=False)
        kb.data.foreach_set("co", [c for v, d in zip(verts, ds) for c in (v + d)])
        kb.value = 0.0
    return o


def skin_groups(i):
    names = {g.index: g.name for g in skin.vertex_groups}
    return {names[g.group]: g.weight for g in skin.data.vertices[i].groups if g.weight > 1e-4}


shell = make_part("Beard shell", bverts, bfaces, btags, keys, [skin_groups(i) for i in src])
print("REFINE beard shell verts", len(bverts), "tris", sum(len(f) - 2 for f in bfaces))

# key transfer for free-standing beard pieces: average the nearest moving skin vertices
front_idx = [i for i, p in enumerate(SKP) if p.y < -.02 and 1.55 < p.z < 1.70]
kd = KDTree(len(front_idx))
for j, i in enumerate(front_idx):
    kd.insert(SKP[i], j)
kd.balance()


def transfer(p, lower):
    """jawOpen/smile deltas for a point: from the chin for jaw pieces, from the upper lip otherwise."""
    q = Vector((p.x, p.y, max(p.z, 1.585)))
    hits = kd.find_n(q, 4)
    out = {}
    for k in SK_D:
        acc, wsum = Vector(), 0.0
        for co, j, d in hits:
            i = front_idx[j]
            if not lower and k == "jawOpen":
                continue
            w = 1 / (d + 1e-4)
            acc += SK_D[k][i] * w
            wsum += w
        out[k] = acc / wsum if wsum else Vector()
    return out


def tube(path, widths, ratio, tagf, verts, faces, tags, sides=6, out=Vector((0, -1, 0))):
    rings, B = [], None
    for i, p in enumerate(path):
        T = (path[min(i + 1, len(path) - 1)] - path[max(i - 1, 0)]).normalized()
        if B is None:
            B = T.cross(out).normalized()
        B = (B - T * B.dot(T)).normalized()
        N = B.cross(T).normalized()
        ring = []
        for k in range(sides):
            a = math.tau * k / sides
            ring.append(len(verts))
            verts.append(p + B * (math.cos(a) * widths[i]) + N * (math.sin(a) * widths[i] * ratio))
        rings.append(ring)
    for i in range(len(rings) - 1):
        for k in range(sides):
            faces.append((rings[i][k], rings[i][(k + 1) % sides], rings[i + 1][(k + 1) % sides], rings[i + 1][k]))
            tags.append(tagf(i / (len(rings) - 1)))
    for ring, end in ((rings[0], path[0] - (path[1] - path[0]) * .3), (rings[-1], path[-1] + (path[-1] - path[-2]) * .5)):
        c = len(verts)
        verts.append(end)
        for k in range(sides):
            faces.append((ring[k], ring[(k + 1) % sides], c) if ring is rings[-1] else (ring[(k + 1) % sides], ring[k], c))
            tags.append(tagf(1.0 if ring is rings[-1] else 0.0))


mv, mf, mt = [], [], []
lower_flags = []
# moustache: full, from under the nose drooping past the mouth corners into the beard
for sx in (1, -1):
    path = []
    for t in [0, .2, .4, .6, .8, 1.0]:
        x = sx * (.003 + .050 * t)
        z = 1.6650 - .004 * t + .004 * smooth(.5, 1, t)       # swept slightly up with the grin
        pt, _n = on_skin(x, z, .0045 + .002 * math.sin(math.pi * t))
        path.append(pt)
    n0 = len(mv)
    tube(path, [.0055, .0070, .0068, .0058, .0042, .002], .55,
         lambda t: "beard" if t < .7 else "beard_light", mv, mf, mt)
    lower_flags += [False] * (len(mv) - n0)
# goatee: from below the lower lip, past the chin, tapering to a point toward the collar
chin, _n = on_skin(0, 1.605, 0)
path = [on_skin(0, 1.627, .006)[0], on_skin(0, 1.612, .010)[0], chin + Vector((0, -.012, -.010)),
        chin + Vector((0, -.012, -.035)), chin + Vector((0, -.006, -.062)), chin + Vector((0, .002, -.088)),
        chin + Vector((0, .006, -.108))]
n0 = len(mv)
tube(path, [.030, .038, .040, .035, .026, .015, .004], .58, lambda t: "beard_dark" if t < .15 else "beard", mv, mf, mt,
     sides=8)
lower_flags += [True] * (len(mv) - n0)
mkeys = {k: [] for k in SK_D}
for p, low in zip(mv, lower_flags):
    d = transfer(p, low)
    for k in SK_D:
        mkeys[k].append(d[k])
old = OB["Moustache and goatee"]
bpy.data.objects.remove(old)
beard = make_part("Moustache and goatee", mv, mf, mt, mkeys, [{"head": 1.0}] * len(mv), closed=True)
print("REFINE moustache+goatee tris", sum(len(f) - 2 for f in mf))

# fluffy cards on the goatee, chin and jaw edge
bcv, bcf, bcu, bcl = [], [], [], []
for k in range(12):
    a = (k / 11 - .5) * 2.2
    off = Vector((math.sin(a) * .028, -abs(math.cos(a)) * .010, 0))
    pts = [pp + off * (1 - .7 * t) + Vector((0, 0, 0)) for t, pp in zip([i / 6 for i in range(7)], path)]
    n0 = len(bcv)
    card(pts, .012, 1 if k % 3 else 3, .002, bcv, bcf, bcu, flare=.3, out_fn=lambda p: Vector((0, -1, 0)))
    bcl += [True] * (len(bcv) - n0)
for k in range(22):
    sx = 1 if k % 2 else -1
    t = (k // 2) / 10
    x = sx * (.030 + .045 * t)
    z = 1.612 + .075 * t * t
    top, _n = on_skin(x, z, .004)
    if top.y > .03:
        continue
    pts = [top + Vector((0, -.002 * i, -.008 * i)) for i in range(4)]
    n0 = len(bcv)
    card(pts, .010, 1, .001, bcv, bcf, bcu, flare=.4, out_fn=lambda p, sx=sx: Vector((sx * .6, -.8, 0)).normalized())
    bcl += [True] * (len(bcv) - n0)
# fluffy cover over the whole beard shell: short downward cards rooted on the shell
for vi in range(0, len(bverts), 3):
    root = bverts[vi]
    if rnd.random() < .15:
        continue
    sx = 1 if root.x >= 0 else -1
    bout = Vector((root.x * 6, -1, 0)).normalized()
    L = .022 + .010 * math.exp(-(root.x / .03) ** 2) * smooth(1.64, 1.59, root.z)
    pts = [root + bout * .002 + Vector((sx * .0015 * i, -.0025 * i, -L / 3 * i)) for i in range(4)]
    n0 = len(bcv)
    card(pts, .010, 1, .0005, bcv, bcf, bcu, flare=.5, out_fn=lambda p, bout=bout: bout)
    bcl += [root.z < 1.64] * (len(bcv) - n0)
bkeys = {k: [] for k in SK_D}
for p, low in zip(bcv, bcl):
    d = transfer(p, low)
    for k in SK_D:
        bkeys[k].append(d[k])
bcards = make_part("Beard cards", bcv, bcf, None, bkeys, [{"head": 1.0}] * len(bcv), material=HAIR_MAT, uvs=bcu)
print("REFINE beard cards tris", 2 * len(bcf))


# ruddy nose and cheeks (the concept's warm, sun-touched face)
skin = OB["Face skin"]
tipn = min((skin.matrix_world @ v.co for v in skin.data.vertices), key=lambda p: p.y)
EYE_L, EYE_R = centroid(OB["Eye l"]), centroid(OB["Eye r"])


def ruddy(poly, c):
    if (c - tipn).length < .020 or (c - (tipn + Vector((0, .012, -.006)))).length < .016:
        return "skin_warm"
    for e in (EYE_L, EYE_R):
        ch = e + Vector((math.copysign(.010, e.x), -.004, -.036))
        d = (c - ch).length
        if d < .016:
            return "blush"
        if d < .026:
            return "blush_soft"
    return None


retag(skin, ruddy)

# ================================================================ STAGE 4: armour, boots, compass, thrusters
def islands(o):
    """Connected face islands: (vertex index set, centroid, tag counter)."""
    me = o.data
    uvd = me.uv_layers["UVMap"].data
    inv = {v: k for k, v in CELL.items()}
    parent = list(range(len(me.vertices)))

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x
    for poly in me.polygons:
        vs = list(poly.vertices)
        for v in vs[1:]:
            parent[find(v)] = find(vs[0])
    groups = collections.defaultdict(lambda: (set(), collections.Counter()))
    for poly in me.polygons:
        r = find(poly.vertices[0])
        vs, tags = groups[r]
        vs.update(poly.vertices)
        uv = tuple(uvd[poly.loop_start].uv)
        tag = min(inv, key=lambda c: (c[0] - uv[0]) ** 2 + (c[1] - uv[1]) ** 2)
        tags[inv[tag]] += 1
    out = []
    for vs, tags in groups.values():
        c = sum((o.matrix_world @ me.vertices[i].co for i in vs), Vector()) / len(vs)
        out.append((vs, c, tags))
    return out


def move_verts(o, idx, fn):
    mw, mi = o.matrix_world, o.matrix_world.inverted()
    for i in idx:
        v = o.data.vertices[i]
        v.co = mi @ fn(mw @ v.co)
    o.data.update()


def retag_verts(o, idx, tag_of):
    uvd = o.data.uv_layers["UVMap"].data
    for poly in o.data.polygons:
        if poly.vertices[0] in idx:
            t = tag_of(o.matrix_world @ poly.center)
            if t:
                for li in poly.loop_indices:
                    uvd[li].uv = CELL[t]


def duplicate_island(o, idx, fn):
    """Copy an island (faces, UVs, weights) and place the copy with a point function."""
    bm = bmesh.new()
    bm.from_mesh(o.data)
    bm.verts.ensure_lookup_table()
    faces = [f for f in bm.faces if all(v.index in idx for v in f.verts)]
    res = bmesh.ops.duplicate(bm, geom=faces)
    mw, mi = o.matrix_world, o.matrix_world.inverted()
    for e in res["geom"]:
        if isinstance(e, bmesh.types.BMVert):
            e.co = mi @ fn(mw @ e.co)
    bm.to_mesh(o.data)
    bm.free()
    o.data.update()


rig_b = lambda n: rig.matrix_world @ rig.data.bones[n].head_local  # noqa: E731
arms = OB["Sleeves, armour and gloves"]
for side, sx in (("l", 1), ("r", -1)):
    ua, la, ha = rig_b("upperarm_" + side), rig_b("lowerarm_" + side), rig_b("hand_" + side)
    isl = [(vs, c, t) for vs, c, t in islands(arms) if c.x * sx > 0]
    # pauldron: flatter, wider plate with a flared rim
    vs, c, t = min((i for i in isl if i[2]["champagne"] and i[2]["gold"]), key=lambda i: (i[1] - ua).length)
    Pc = ua + Vector((sx * .012, .006, .040))
    Nd = Vector((sx * .55, 0, 1)).normalized()

    def pauldron(p, Pc=Pc, Nd=Nd):
        rel = p - Pc
        h = rel.dot(Nd)
        r = rel - Nd * h
        flare = 1.24 + .32 * smooth(.01, -.03, h)
        return Pc + Nd * (h * .80 + .006) + r * flare
    move_verts(arms, vs, pauldron)
    retag_verts(arms, vs, lambda q: None)
    # lames: the existing one moves up under the rim, a second one overlaps below it
    vs2, c2, t2 = min((i for i in isl if i[2]["champagne"] and not i[2]["gold"] and (i[1] - ua).length < .12),
                      key=lambda i: (i[1] - ua).length)
    A = (la - ua).normalized()
    move_verts(arms, vs2, lambda p, A=A: ua + (p - ua) * 1.06 - A * .008)
    duplicate_island(arms, vs2, lambda p, A=A, c2=c2: c2 + (p - c2) * .96 + A * .052)
    # bracer: long cream forearm plate from below the elbow to the wrist, gold rims and teal bands
    isl = [(vs, c, t) for vs, c, t in islands(arms) if c.x * sx > 0]
    vs3, c3, t3 = min((i for i in isl if i[2]["bronze"] and i[2]["teal"]), key=lambda i: (i[1] - la.lerp(ha, .5)).length)
    L = (ha - la).length
    F = (ha - la).normalized()

    def bracer(p):
        t = (p - la).dot(F) / L
        axis = la + F * (t * L)
        nt = .08 + (t - .18) * (.86 - .08) / (.88 - .18)
        grow = 1.05 + .10 * smooth(.35, .10, nt)
        return la + F * (nt * L) + (p - axis) * grow
    move_verts(arms, vs3, bracer)

    def bracer_tag(q):
        t = (q - la).dot(F) / L
        return ("gold" if t < .13 or .82 < t < .9 else "teal" if .70 < t < .78 else "cream_dark" if t < .2
                else "champagne")
    retag_verts(arms, vs3, bracer_tag)

# boots: slate shaft, a broad brown cuff, a shin strap, buckled instep straps and a sturdier foot
legs = OB["Trousers and boots"]
for side, sx in (("l", 1), ("r", -1)):
    isl = [(vs, c, t) for vs, c, t in islands(legs) if c.x * sx > 0]
    shaft = max((i for i in isl if i[2]["leather"] and i[1].z > .2), key=lambda i: len(i[0]))
    retag_verts(legs, shaft[0], lambda q: "slate" if q.z < .41 else "leather_brown")
    cuff = min((i for i in isl if i[2]["bronze"] and i[1].z > .38), key=lambda i: abs(i[1].z - .425))
    cc = cuff[1]
    move_verts(legs, cuff[0], lambda p, cc=cc: Vector((cc.x + (p.x - cc.x) * 1.03, cc.y + (p.y - cc.y) * 1.03,
                                                       cc.z + (p.z - cc.z) * 3.2)))
    retag_verts(legs, cuff[0], lambda q, cc=cc: "bronze" if abs(q.z - cc.z) > .035 else "leather_brown")
    duplicate_island(legs, cuff[0], lambda p, cc=cc: Vector((cc.x + (p.x - cc.x) * .93, cc.y + (p.y - cc.y) * .93,
                                                             .30 + (p.z - cc.z) * .22)))
    buckle = min((i for i in isl if i[2]["bronze"] and i[1].z < .3), key=lambda i: abs(i[1].z - .205))
    retag_verts(legs, buckle[0], lambda q: "gold")
    foot = max((i for i in isl if i[2]["leather"] and i[1].z < .1), key=lambda i: len(i[0]))
    fc = foot[1]
    move_verts(legs, foot[0], lambda p, fc=fc: Vector((fc.x + (p.x - fc.x) * 1.10, p.y * 1.04 + .004,
                                                       p.z * 1.12)))
    retag_verts(legs, foot[0], lambda q: "leather_dark" if q.z < .016 else "slate")
    glow = min((i for i in isl if i[2]["cyan"]), key=lambda i: (i[1] - fc).length)
    move_verts(legs, glow[0], lambda p, fc=fc: Vector((fc.x + (p.x - fc.x) * 1.10, p.y * 1.04 + .004, p.z * 1.12)))
# instep straps with gold buckles over each foot (new rigid parts on the foot bone)
sv, sf, st, sw = [], [], [], []
for side, sx in (("l", 1), ("r", -1)):
    fpts = [legs.matrix_world @ v.co for i in max((i for i in islands(legs) if i[1].x * sx > 0 and i[1].z < .1
                                                   and i[2]["slate"]), key=lambda i: len(i[0]))[0]
            for v in [legs.data.vertices[i]]]
    for y0 in (.050 * 1.04 + .004, -.005 * 1.04 + .004):     # the foot's instep cross-section rings
        ring = [p for p in fpts if abs(p.y - y0) < .004]
        cx = sum(p.x for p in ring) / len(ring)
        w = max(abs(p.x - cx) for p in ring) + .004
        ztop = max(p.z for p in ring) + .003
        base = len(sv)
        n = 14
        for k in range(n):
            a = math.pi * k / (n - 1)
            x, z = cx + math.cos(a) * w, .012 + (ztop - .012) * max(0.0, math.sin(a)) ** .7
            for dy in (-.009, .009):
                for lift in (0, .004):
                    sv.append(Vector((x + math.cos(a) * lift, y0 + dy, z + math.sin(a) * lift)))
                    sw.append({"foot_" + side: 1.0})
        for k in range(n - 1):
            q = [base + 4 * k + j for j in range(4)]
            r_ = [base + 4 * (k + 1) + j for j in range(4)]
            for a_, b_ in ((1, 3), (3, 2), (2, 0), (0, 1)):
                sf.append((q[a_], q[b_], r_[b_], r_[a_]))
                st.append("leather_brown")
        # buckle on the outer side
        bc = Vector((cx + sx * (w + .003), y0, .045))
        base = len(sv)
        for dx, dy, dz in [(-.002, -.011, -.011), (.004, -.011, -.011), (.004, .011, -.011), (-.002, .011, -.011),
                           (-.002, -.011, .011), (.004, -.011, .011), (.004, .011, .011), (-.002, .011, .011)]:
            sv.append(bc + Vector((dx * sx, dy, dz)))
            sw.append({"foot_" + side: 1.0})
        for f in ((0, 1, 2, 3), (4, 7, 6, 5), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)):
            sf.append(tuple(base + i for i in f))
            st.append("gold")
straps = bpy.data.objects.new("Boot straps", bpy.data.meshes.new("Boot straps"))
straps.data.from_pydata([tuple(v) for v in sv], [], sf)
bpy.context.scene.collection.objects.link(straps)
straps.data.materials.append(PALETTE_MAT)
uvl = straps.data.uv_layers.new(name="UVMap")
for poly, t in zip(straps.data.polygons, st):
    for li in poly.loop_indices:
        uvl.data[li].uv = CELL[t]
import bmesh as _bm  # noqa: E402
orient_outward(straps.data)
straps.parent = rig
straps.matrix_parent_inverse = rig.matrix_world.inverted()
for vi, w in enumerate(sw):
    for bone, val in w.items():
        (straps.vertex_groups.get(bone) or straps.vertex_groups.new(name=bone)).add([vi], val, "REPLACE")
straps.modifiers.new("Live humanoid skeleton", "ARMATURE").object = rig

# the hip compass doubles in size and stands off the coat
coat = OB["Coat body, collar and belt"]
for vs, c, t in islands(coat):
    if c.x < -.1 and c.z < 1.0 and (t["cyan"] or t["bronze"] or t["gold"]):
        move_verts(coat, vs, lambda p, c=c: Vector((-.150, -.090, .962)) + Vector((-.012, -.014, -.006))
                   + (p - Vector((-.150, -.090, .962))) * 1.9)

def is_tag(uvd, poly, tag):
    uv = uvd[poly.loop_start].uv
    c = CELL[tag]
    return abs(uv[0] - c[0]) < 1e-3 and abs(uv[1] - c[1]) < 1e-3


# glowing compass glass: front-facing faces inside the bronze rim (the gold needle stays)
CC2 = Vector((-.150, -.090, .962)) + Vector((-.012, -.014, -.006))
uvd = coat.data.uv_layers["UVMap"].data
glass = 0
for poly in coat.data.polygons:
    c = coat.matrix_world @ poly.center
    n = coat.matrix_world.to_3x3() @ poly.normal
    if (c - CC2).length < .040 and n.dot(Vector((-.45, -1, .05)).normalized()) > .6 and not is_tag(uvd, poly, "gold"):
        for li in poly.loop_indices:
            uvd[li].uv = CELL["cyan"]
        glass += 1
print("REFINE compass glass faces", glass)

# thruster flames under both nozzles (emissive, rigid on the pack)
pack = OB["Flight pack"]
fv, ff, ft_ = [], [], []
for sx in (1, -1):
    tipz = 1.094
    c = Vector((sx * .088, .192, tipz))
    base = len(fv)
    rings = [(0, .028), (.03, .034), (.075, .026), (.13, .012)]
    for dz, r in rings:
        for k in range(10):
            a = math.tau * k / 10
            fv.append(c + Vector((math.cos(a) * r, math.sin(a) * r, -dz)))
    for i in range(len(rings) - 1):
        for k in range(10):
            ff.append((base + i * 10 + k, base + i * 10 + (k + 1) % 10, base + (i + 1) * 10 + (k + 1) % 10,
                       base + (i + 1) * 10 + k))
            ft_.append("flame")
    tip = len(fv)
    fv.append(c + Vector((0, 0, -.17)))
    for k in range(10):
        ff.append((base + 30 + k, base + 30 + (k + 1) % 10, tip))
        ft_.append("flame")
flames = bpy.data.objects.new("Thruster flames", bpy.data.meshes.new("Thruster flames"))
flames.data.from_pydata([tuple(v) for v in fv], [], ff)
bpy.context.scene.collection.objects.link(flames)
flames.data.materials.append(PALETTE_MAT)
uvl = flames.data.uv_layers.new(name="UVMap")
for poly, t in zip(flames.data.polygons, ft_):
    for li in poly.loop_indices:
        uvl.data[li].uv = CELL[t]
orient_outward(flames.data)
flames.parent = rig
flames.matrix_parent_inverse = rig.matrix_world.inverted()
flames.vertex_groups.new(name="spine_05").add(list(range(len(fv))), 1.0, "REPLACE")
flames.modifiers.new("Live humanoid skeleton", "ARMATURE").object = rig
print("REFINE costume: armour reshaped, boots strapped, compass x1.9, flames", len(ff))


# ================================================================ STAGE 5: embroidered teal cloth
TEX = Path(__file__).resolve().parent / "textures"
CLOTH = bpy.data.materials.new("Explorer cloth")
nt = CLOTH.node_tree
bsdf = nt.nodes["Principled BSDF"]
for fname, x in (("cloth-base.jpg", -600), ("cloth-orm.png", -800)):
    img = bpy.data.images.load(str(TEX / fname))
    img.pack()
    node = nt.nodes.new("ShaderNodeTexImage")
    node.image, node.location = img, (x, 0)
    if fname == "cloth-base.jpg":
        nt.links.new(node.outputs["Color"], bsdf.inputs["Base Color"])
    else:
        img.colorspace_settings.name = "Non-Color"
        sep = nt.nodes.new("ShaderNodeSeparateColor")
        nt.links.new(node.outputs["Color"], sep.inputs["Color"])
        nt.links.new(sep.outputs["Green"], bsdf.inputs["Roughness"])
        nt.links.new(sep.outputs["Blue"], bsdf.inputs["Metallic"])
TEAL_CELL = CELL["teal"]
PANEL = math.tau * 3 / 24


def drop_small_gold(o):
    """Remove the raised geometric laurel leaves; the embroidery texture replaces them."""
    doomed = set()
    for vs, c, t in islands(o):
        if sum(t.values()) <= 2 and t["gold"]:
            doomed |= vs
    bm = bmesh.new()
    bm.from_mesh(o.data)
    bm.verts.ensure_lookup_table()
    bmesh.ops.delete(bm, geom=[bm.verts[i] for i in doomed], context="VERTS")
    bm.to_mesh(o.data)
    bm.free()
    o.data.update()
    return len(doomed)


def texture_panels(o, mapper):
    me = o.data
    me.materials.append(CLOTH)
    ci = len(me.materials) - 1
    uvd = me.uv_layers["UVMap"].data
    n = 0
    for poly in me.polygons:
        if not is_tag(uvd, poly, "teal"):
            continue
        poly.material_index = ci
        for li in poly.loop_indices:
            p = o.matrix_world @ me.vertices[me.loops[li].vertex_index].co
            uvd[li].uv = mapper(p)
        n += 1
    return n


def torso_uv(p):
    th = math.atan2(p.x, -p.y)
    u = clamp(abs(th) / PANEL)
    v = clamp((p.z - 1.0) / .47)
    return (u * .5, .5 + v * .5)


def skirt_uv(p):
    th = math.atan2(p.x, -(p.y - .004)) % math.tau
    d = min(th, math.tau - th)
    v = clamp((p.z - .565) / (1.012 - .565))
    if d < 1.6:
        g = .05 + .27 * smooth(.97, .60, p.z)
        u = clamp((d - g) / (1.20 - g))
        return (.5 + u * .5, .5 + v * .5)
    u = clamp((math.pi - d) / (math.pi - 2.15))
    return (u * .5, v * .5)


coat_skirt = OB["Split coat skirt"]
print("REFINE removed laurel verts", drop_small_gold(coat), drop_small_gold(coat_skirt))
print("REFINE embroidered faces", texture_panels(coat, torso_uv), texture_panels(coat_skirt, skirt_uv))

scene = bpy.context.scene
scene["design_stage"] = "refine stage 1: cheerful rest, stylized head, eyes"
bpy.ops.wm.save_as_mainfile(filepath=str(out / "explorer.blend"))
print("REFINE saved", out / "explorer.blend")
