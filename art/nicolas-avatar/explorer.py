"""Author Nicolás's explorer on the live MML human armature.

    blender -b --python-exit-code 17 --python art/nicolas-avatar/explorer.py -- <output dir>

Writes explorer-blockout.blend with separately editable skinned parts and
explorer-blockout.glb with two skinned draws sharing one palette material.
The face draw carries the `jawOpen` speech morph (default 0) and a broader
`smile` pose.  The stock skeleton is imported untouched; the stock surface is
discarded and every visible surface below is authored here.  The private
likeness informs proportions only; it is never used as a texture.
"""
import math
import random
import sys
import time
from pathlib import Path

import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree

T0 = time.time()
TAU = math.tau
output = Path(sys.argv[sys.argv.index("--") + 1]).resolve()
output.mkdir(parents=True, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version = 0
project = Path(__file__).resolve().parents[2]
STOCK = project / "public/assets/avatar-1-bodyA-skin01.glb"
bpy.ops.import_scene.gltf(filepath=str(STOCK))
rig, = (o for o in bpy.data.objects if o.type == "ARMATURE")
for o in list(bpy.data.objects):
    if o.type == "MESH":
        bpy.data.objects.remove(o, do_unlink=True)
REST = {b.name: ((rig.matrix_world @ b.head_local).copy(), b.parent.name if b.parent else None)
        for b in rig.data.bones}
rng = random.Random(1405)


def J(name):
    return (rig.matrix_world @ rig.data.bones[name].head_local).copy()


# ---------------------------------------------------------------- math helpers
def clamp(v, lo=0.0, hi=1.0):
    return lo if v < lo else hi if v > hi else v


def smooth(e0, e1, x):
    t = clamp((x - e0) / (e1 - e0))
    return t * t * (3 - 2 * t)


def spow(v, p):
    return math.copysign(abs(v) ** p, v)


def gauss(x, z, cx, cz, rx, rz):
    return math.exp(-((x - cx) / rx) ** 2 - ((z - cz) / rz) ** 2)


def linspace(a, b, n):
    return [a + (b - a) * i / (n - 1) for i in range(n - 1)] + [b]


def curve(keys, x):
    """Finite-difference cubic Hermite through (x, values...) keys."""
    n = len(keys)
    if x <= keys[0][0]:
        return keys[0][1:]
    if x >= keys[-1][0]:
        return keys[-1][1:]
    i = 0
    while keys[i + 1][0] < x:
        i += 1
    x0, x1 = keys[i][0], keys[i + 1][0]
    h = x1 - x0
    t = (x - x0) / h

    def slope(k):
        a, b = keys[max(k - 1, 0)], keys[min(k + 1, n - 1)]
        return [(vb - va) / (b[0] - a[0]) for va, vb in zip(a[1:], b[1:])]

    m0, m1 = slope(i), slope(i + 1)
    h00, h10 = 2 * t ** 3 - 3 * t ** 2 + 1, t ** 3 - 2 * t ** 2 + t
    h01, h11 = -2 * t ** 3 + 3 * t ** 2, t ** 3 - t ** 2
    return tuple(h00 * p0 + h10 * h * a + h01 * p1 + h11 * h * b
                 for p0, p1, a, b in zip(keys[i][1:], keys[i + 1][1:], m0, m1))


def catmull(points, count):
    p = [2 * points[0] - points[1]] + list(points) + [2 * points[-1] - points[-2]]
    segs = len(points) - 1
    out = []
    for k in range(count):
        t = k / (count - 1) * segs
        i = min(int(t), segs - 1)
        u = t - i
        a, b, c, d = p[i], p[i + 1], p[i + 2], p[i + 3]
        out.append(0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u
                          + (3 * b - a - 3 * c + d) * u ** 3))
    return out


def polyline(points):
    """Return (cumulative lengths, sampler(s) -> point)."""
    cum = [0.0]
    for a, b in zip(points, points[1:]):
        cum.append(cum[-1] + (b - a).length)

    def at(s):
        for k in range(len(points) - 1):
            if s <= cum[k + 1] or k == len(points) - 2:
                t = (s - cum[k]) / (cum[k + 1] - cum[k])
                return points[k].lerp(points[k + 1], t)
    return cum, at


def chain_s(s, bounds, names, blend):
    e = [1.0] + [smooth(b - blend, b + blend, s) for b in bounds] + [0.0]
    out = {}
    for k, name in enumerate(names):
        if e[k] - e[k + 1] > 1e-4:
            out[name] = out.get(name, 0.0) + e[k] - e[k + 1]
    return out


def mix(w, extra, f):
    out = {k: v * (1 - f) for k, v in w.items()}
    for k, v in extra.items():
        out[k] = out.get(k, 0) + v * f
    return out


def perp_frame(T, hint):
    """u, v with u x v = T (so rings run counter-clockwise about T)."""
    v = hint - T * hint.dot(T)
    if v.length < 1e-6:
        v = T.orthogonal()
    v.normalize()
    return v.cross(T), v


# ---------------------------------------------------------------- palette
PAL = [  # tag, sRGB base, roughness, metallic, emission
    ("skin", (0.78, 0.57, 0.47), .55, 0, 0), ("skin_warm", (0.78, 0.51, 0.43), .55, 0, 0),
    ("lip", (0.62, 0.32, 0.28), .45, 0, 0), ("skin_deep", (0.46, 0.25, 0.20), .70, 0, 0),
    ("mouth", (0.20, 0.06, 0.06), .60, 0, 0), ("tongue", (0.50, 0.19, 0.18), .50, 0, 0),
    ("teeth", (0.93, 0.90, 0.83), .30, 0, 0), ("sclera", (0.93, 0.90, 0.85), .22, 0, 0),
    ("iris_green", (0.30, 0.50, 0.24), .25, 0, 0), ("iris_limbus", (0.13, 0.22, 0.11), .25, 0, 0),
    ("iris_honey", (0.78, 0.50, 0.14), .25, 0, 0), ("pupil", (0.02, 0.02, 0.02), .15, 0, 0),
    ("lash", (0.17, 0.14, 0.13), .70, 0, 0), ("brow", (0.33, 0.31, 0.30), .80, 0, 0),
    ("hair", (0.50, 0.49, 0.48), .62, 0, 0), ("hair_light", (0.66, 0.65, 0.63), .58, 0, 0),
    ("hair_dark", (0.29, 0.28, 0.28), .70, 0, 0), ("beard", (0.53, 0.52, 0.50), .65, 0, 0),
    ("beard_light", (0.70, 0.69, 0.67), .60, 0, 0), ("beard_dark", (0.31, 0.30, 0.29), .70, 0, 0),
    ("teal", (0.11, 0.37, 0.40), .75, 0, 0), ("teal_dark", (0.07, 0.24, 0.27), .80, 0, 0),
    ("navy", (0.16, 0.15, 0.25), .80, 0, 0), ("navy_dark", (0.09, 0.09, 0.15), .85, 0, 0),
    ("gold", (0.88, 0.68, 0.33), .35, .9, 0), ("champagne", (0.82, 0.74, 0.58), .30, .75, 0),
    ("bronze", (0.62, 0.41, 0.20), .38, .85, 0), ("leather", (0.23, 0.18, 0.16), .60, 0, 0),
    ("leather_dark", (0.09, 0.08, 0.08), .70, 0, 0), ("glove", (0.14, 0.13, 0.13), .65, 0, 0),
    ("graphite", (0.23, 0.24, 0.26), .45, .35, 0), ("cyan", (0.42, 0.95, 1.00), .30, 0, 1.0),
    ("cyan_soft", (0.27, 0.78, 0.85), .20, 0, 0.6),
]
CELL = {tag: (((k % 8) + .5) / 8, ((k // 8) + .5) / 8) for k, (tag, *_rest) in enumerate(PAL)}


def palette_image(name, colour, noncolor=False):
    img = bpy.data.images.new(name, 32, 32, alpha=False)
    if noncolor:
        img.colorspace_settings.name = "Non-Color"
    px = [0.0] * (32 * 32 * 4)
    for k, entry in enumerate(PAL):
        rgb = colour(entry)
        cx, cy = k % 8, k // 8
        for yy in range(cy * 4, cy * 4 + 4):
            for xx in range(cx * 4, cx * 4 + 4):
                i = (yy * 32 + xx) * 4
                px[i:i + 4] = (*rgb, 1.0)
    img.pixels.foreach_set(px)
    img.file_format = "PNG"
    img.pack()
    return img


base_img = palette_image("Explorer palette base", lambda e: e[1])
orm_img = palette_image("Explorer palette roughness-metal", lambda e: (1.0, e[2], e[3]), True)
emit_img = palette_image("Explorer palette emission", lambda e: tuple(c * e[4] for c in e[1]))
PALETTE = bpy.data.materials.new("Explorer palette")
PALETTE.use_nodes = True
nt = PALETTE.node_tree
bsdf = nt.nodes["Principled BSDF"]


def tex_node(img, x):
    node = nt.nodes.new("ShaderNodeTexImage")
    node.image, node.interpolation, node.location = img, "Closest", (x, 0)
    return node


tb, to, te = tex_node(base_img, -700), tex_node(orm_img, -900), tex_node(emit_img, -700)
sep = nt.nodes.new("ShaderNodeSeparateColor")
nt.links.new(tb.outputs["Color"], bsdf.inputs["Base Color"])
nt.links.new(to.outputs["Color"], sep.inputs["Color"])
nt.links.new(sep.outputs["Green"], bsdf.inputs["Roughness"])
nt.links.new(sep.outputs["Blue"], bsdf.inputs["Metallic"])
nt.links.new(te.outputs["Color"], bsdf.inputs["Emission Color"])
bsdf.inputs["Emission Strength"].default_value = 1.0


# ---------------------------------------------------------------- mesh builder
class M:
    def __init__(self):
        self.v, self.w, self.f, self.t = [], [], [], []
        self.dj, self.ds = [], []

    def add(self, co, w):
        self.v.append(Vector(co))
        self.w.append(w)
        self.dj.append(Vector())
        self.ds.append(Vector())
        return len(self.v) - 1

    def face(self, ids, tag):
        self.f.append(tuple(ids))
        self.t.append(tag)

    def centre(self, ids):
        return sum((self.v[k] for k in ids), Vector()) / len(ids)

    def connect(self, ids, tag, closed=True, flip=False):
        n = len(ids[0])
        for i in range(len(ids) - 1):
            for j in range(n if closed else n - 1):
                q = [ids[i][j], ids[i][(j + 1) % n], ids[i + 1][(j + 1) % n], ids[i + 1][j]]
                if flip:
                    q.reverse()
                self.face(q, tag if isinstance(tag, str) else tag(i, j, self.centre(q)))

    def grid(self, rings, tag, weight, closed=True, flip=False):
        ids = [[self.add(p, weight(i, p) if callable(weight) else weight) for p in ring]
               for i, ring in enumerate(rings)]
        self.connect(ids, tag, closed, flip)
        return ids

    def fan(self, ring, centre, tag, weight, flip=False):
        ci = self.add(centre, weight(-1, Vector(centre)) if callable(weight) else weight)
        n = len(ring)
        for j in range(n):
            tri = [ring[j], ring[(j + 1) % n], ci]
            if flip:
                tri.reverse()
            self.face(tri, tag if isinstance(tag, str) else tag(-1, j, self.centre(tri)))
        return ci

    def sheet(self, outer, inner, tags, weight, closed=False):
        """Two-sided panel: outer rows/columns, inner copy and rims between them."""
        oi = [[self.add(p, weight(p)) for p in row] for row in outer]
        ii = [[self.add(p, weight(p)) for p in row] for row in inner]
        self.connect(oi, tags[0], closed)
        self.connect(ii, tags[1], closed, flip=True)
        n = len(oi[0])
        for j in range(n if closed else n - 1):
            k = (j + 1) % n
            self.face([ii[0][j], ii[0][k], oi[0][k], oi[0][j]], tags[2])
            self.face([oi[-1][j], oi[-1][k], ii[-1][k], ii[-1][j]], tags[2])
        if not closed:
            for i in range(len(oi) - 1):
                self.face([ii[i][0], oi[i][0], oi[i + 1][0], ii[i + 1][0]], tags[2])
                self.face([oi[i][-1], ii[i][-1], ii[i + 1][-1], oi[i + 1][-1]], tags[2])
        return oi, ii


FACE, BODY = [], []


REST_SMILE = 0.4    # share of the broad smile baked into the default (tender, cheerful repose)


def build(name, m, group="body", shade=True):
    rest = [v + d * REST_SMILE for v, d in zip(m.v, m.ds)] if group == "face" else m.v
    me = bpy.data.meshes.new(name)
    me.from_pydata([tuple(v) for v in rest], [], m.f)
    me.update()
    layer = me.uv_layers.new(name="UVMap")
    uv = []
    for poly, tag in zip(me.polygons, m.t):
        uv.extend(CELL[tag] * poly.loop_total)
    layer.data.foreach_set("uv", uv)
    me.materials.append(PALETTE)
    me.polygons.foreach_set("use_smooth", [shade] * len(me.polygons))
    obj = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(obj)
    obj.parent = rig
    obj.matrix_parent_inverse = rig.matrix_world.inverted()
    groups = {}
    for i, w in enumerate(m.w):
        if isinstance(w, str):
            w = {w: 1.0}
        total = sum(w.values())
        for bone, value in w.items():
            if value / total < 1e-3:
                continue
            if bone not in groups:
                assert bone in rig.data.bones, bone
                groups[bone] = obj.vertex_groups.new(name=bone)
            groups[bone].add([i], value / total, "REPLACE")
    mod = obj.modifiers.new("Live humanoid skeleton", "ARMATURE")
    mod.object = rig
    if group == "face":
        obj.shape_key_add(name="Basis", from_mix=False)
        # jawOpen opens from the resting face; smile reaches the full broad grin
        for key, target in (("jawOpen", [r + d for r, d in zip(rest, m.dj)]),
                            ("smile", [v + d for v, d in zip(m.v, m.ds)])):
            block = obj.shape_key_add(name=key, from_mix=False)
            co = []
            for p in target:
                co.extend(p)
            block.data.foreach_set("co", co)
            block.value = 0.0
    (FACE if group == "face" else BODY).append(obj)
    return obj


def circle(c, T, r, n, hint=Vector((0, 0, 1)), ru=None, e=1.0, phase=0.0):
    u, v = perp_frame(T.normalized(), hint)
    ru = ru or r
    return [c + u * ru * spow(math.cos(phase + TAU * j / n), e) + v * r * spow(math.sin(phase + TAU * j / n), e)
            for j in range(n)]


def tube(m, centres, radii, tag, weight, sides=8, hint=Vector((0, -1, 0)), caps=(True, True),
         ratio=1.0, e=1.0, tips=(None, None)):
    """Sweep rings along centres; weight(i, point) or bone name; tag(i, j, c) or str."""
    rings = []
    for i, c in enumerate(centres):
        T = (centres[min(i + 1, len(centres) - 1)] - centres[max(i - 1, 0)]).normalized()
        h = hint(i, c) if callable(hint) else hint
        r = radii[i]
        rings.append(circle(c, T, r * ratio, sides, h, ru=r, e=e))
    ids = m.grid(rings, tag, weight)
    w0 = weight(0, centres[0]) if callable(weight) else weight
    w1 = weight(len(centres) - 1, centres[-1]) if callable(weight) else weight
    cap_tag = tag if isinstance(tag, str) else (lambda i, j, c: tag(0, j, c))
    end_tag = tag if isinstance(tag, str) else (lambda i, j, c: tag(len(centres) - 2, j, c))
    if caps[0]:
        m.fan(ids[0], tips[0] or centres[0], cap_tag, w0, flip=True)
    if caps[1]:
        m.fan(ids[-1], tips[1] or centres[-1], end_tag, w1)
    return ids


def torus(m, c, n, R, r, tag, weight, nu=16, nv=6):
    u, v = perp_frame(n.normalized(), Vector((0, 0, 1)) if abs(n.normalized().z) < .9 else Vector((0, 1, 0)))
    n = n.normalized()
    rows = []
    for a in range(nu):
        ph = TAU * a / nu
        d = u * math.cos(ph) + v * math.sin(ph)
        rows.append([c + d * (R + r * math.cos(TAU * b / nv)) + n * r * math.sin(TAU * b / nv) for b in range(nv)])
    ids = [[m.add(p, weight) for p in row] for row in rows]
    m.connect(ids + [ids[0]], tag, closed=True, flip=True)


def rbox(m, c, T, hint, hu, hv, depth, tag, weight, e=0.4, sides=8, bevel=0.85):
    T = T.normalized()
    centres = [c + T * depth * t for t in (-.5, -.42, .42, .5)]
    scales = (bevel, 1, 1, bevel)
    rings = [circle(cc, T, hv * s, sides, hint, ru=hu * s, e=e, phase=TAU / sides / 2)
             for cc, s in zip(centres, scales)]
    ids = m.grid(rings, tag, weight)
    m.fan(ids[0], centres[0], tag, weight, flip=True)
    m.fan(ids[-1], centres[-1], tag, weight)


# ================================================================ HEAD
ZM = 1.6405          # mouth line at the philtrum
JAW_PIVOT = Vector((0, 0.012, 1.676))
JAW_ANGLE = 0.17     # full speech aperture (radians about +X)
HEAD_KEYS = [  # z, half width, front depth, back depth, centre y
    (1.490, .056, .050, .054, .022), (1.540, .050, .046, .052, .022), (1.565, .050, .050, .056, .020),
    (1.575, .056, .070, .062, .016), (1.582, .061, .086, .068, .012), (1.595, .066, .093, .076, .010),
    (1.615, .072, .097, .086, .008), (1.640, .076, .099, .095, .006), (1.665, .079, .100, .101, .006),
    (1.690, .081, .100, .106, .006), (1.715, .081, .099, .110, .006), (1.745, .080, .100, .113, .007),
    (1.775, .077, .097, .111, .009), (1.800, .070, .088, .104, .011), (1.820, .058, .072, .090, .012),
    (1.835, .040, .048, .064, .013), (1.844, .017, .020, .028, .014)]
TAPER = [(1.50, 0.0), (1.565, .05), (1.582, .26), (1.60, .24), (1.62, .17), (1.64, .11),
         (1.665, .05), (1.69, .01), (1.72, 0.0)]
NOSE = [(1.650, 0, .011), (1.654, .003, .012), (1.659, .014, .0125), (1.664, .026, .013), (1.671, .031, .0125),
        (1.678, .028, .0115), (1.688, .021, .010), (1.700, .014, .009), (1.712, .008, .0085),
        (1.725, .003, .0085), (1.733, 0, .0085)]


def face_relief(x, z):
    ax = abs(x)
    d = 0.0
    if 1.650 < z < 1.733:
        p, wn = curve(NOSE, z)
        u = ax / wn
        if u < 1:
            d -= p * (1 - u * u) ** 2
    d -= .008 * gauss(ax, z, .0125, 1.663, .0065, .0065)     # nostril wings
    d += .0065 * gauss(ax, z, .033, 1.719, .018, .012)       # eye sockets
    d -= .006 * gauss(ax, z, .031, 1.746, .030, .0075)       # brow ridge
    d -= .0105 * gauss(ax, z, .043, 1.679, .019, .014)       # lifted cheek apples
    d -= .004 * gauss(ax, z, .060, 1.700, .014, .016)        # cheekbones
    d += .003 * gauss(ax, z, .062, 1.636, .012, .020)        # under-cheek plane
    # smile fold from the nostril wing past the mouth corner, with the cheek bulging above it
    t = clamp(((ax - .017) * .017 + (z - 1.662) * -.032) / (.017 ** 2 + .032 ** 2))
    dist = math.hypot(ax - (.017 + .017 * t), z - (1.662 - .032 * t))
    d += .0022 * math.exp(-(dist / .0028) ** 2) * (1 - .5 * t)
    d -= .0022 * math.exp(-((dist - .007) / .005) ** 2) * (ax > .017 + .017 * t)
    d -= .0055 * gauss(x, z, 0, 1.6465, .021, .0055)         # upper lip
    d -= .0050 * gauss(x, z, 0, 1.6335, .019, .005)          # lower lip
    d += .0055 * gauss(ax, z, .026, 1.6445, .006, .006)      # smile corners
    d += .0025 * gauss(x, z, 0, 1.621, .018, .0045)          # under-lip crease
    d -= .007 * gauss(x, z, 0, 1.598, .017, .012)            # chin
    d += .004 * gauss(ax, z, .071, 1.748, .012, .018)        # temples
    d += .0015 * gauss(x, z, 0, 1.729, .008, .006)           # nose root
    return d


def smile_lift(x):
    return .0064 * min(1.0, (x / .025) ** 2) * (1 - smooth(.030, .048, abs(x)))


def head_xyz(z0, a):
    s, c = math.sin(a), math.cos(a)
    A, DF, DB, YC = curve(HEAD_KEYS, z0)
    tp = curve(TAPER, z0)[0]
    x = A * spow(s, .86) * (1 - tp * max(c, 0) ** 2)
    y = YC - DF * spow(c, .92) if c >= 0 else YC + DB * spow(-c, .92)
    z = z0 + .026 * clamp(1 - c) * smooth(1.53, 1.575, z0) * (1 - smooth(1.60, 1.68, z0))
    front = smooth(.15, .55, c)
    if front > 0:
        z += smile_lift(x) * math.exp(-((z - ZM) / .009) ** 2) * front
        y += face_relief(x, z) * front
    return Vector((x, y, z))


def jaw_offset(p, w):
    if w <= 0:
        return Vector()
    ang = JAW_ANGLE * w
    dy, dz = p.y - JAW_PIVOT.y, p.z - JAW_PIVOT.z
    ny = dy * math.cos(ang) - dz * math.sin(ang)
    nz = dy * math.sin(ang) + dz * math.cos(ang)
    return Vector((0, ny - dy, nz - dz))


def jaw_field(p, front=1.0):
    sharp = 1 - smooth(.022, .036, abs(p.x))
    soft = smooth(ZM + .003, ZM - .012, p.z)
    w = sharp * (1.0 if p.z < ZM - .0005 else 0.0) + (1 - sharp) * soft
    return w * front * smooth(1.552, 1.579, p.z)


def smile_offset(p, lower):
    ax = abs(p.x)
    sx = math.copysign(1, p.x) if p.x else 0
    gc = gauss(ax, p.z, .026, 1.645, .013, .012)
    gk = gauss(ax, p.z, .040, 1.675, .022, .016)
    d = Vector((sx * .0025 * gc, .0030 * gc - .0012 * gk, .0042 * gc + .0022 * gk))
    if lower:
        d.z -= .0030 * gauss(p.x, p.z, 0, 1.636, .020, .010)
    return d


FX = [.0065 * k for k in range(1, 12)]
POS = [math.asin(min(.995, x / .077)) for x in FX] + [math.radians(d) for d in (86, 110, 135, 160)]
ALPHAS = [-a for a in reversed(POS)] + [0.0] + POS + [math.pi]
JC = ALPHAS.index(0.0)
NA = len(ALPHAS)
ROWS = ([1.49, 1.530, 1.556, 1.568, 1.576] + linspace(1.583, ZM, 10)
        + linspace(ZM, 1.70, 10)[1:] + linspace(1.70, 1.76, 10)[1:]
        + [1.770, 1.783, 1.797, 1.81, 1.822, 1.832, 1.840])
IM = min(range(len(ROWS)), key=lambda i: abs(ROWS[i] - ZM))
NECK_B = [J("neck_01").z, J("neck_02").z, J("head").z]
NECK_N = ["spine_05", "neck_01", "neck_02", "head"]


def head_weight(p, a):
    jaw = smooth(1.555, 1.585, p.z) * smooth(-.3, .3, math.cos(a))
    return mix(chain_s(p.z, NECK_B, NECK_N, .02), {"head": 1.0}, jaw)


head = M()
hgrid, halpha = [], {}
for i, z0 in enumerate(ROWS):
    row = []
    for j, a in enumerate(ALPHAS):
        p = head_xyz(z0, a)
        k = head.add(p, head_weight(p, a))
        halpha[k] = a
        row.append(k)
    hgrid.append(row)
dup = {}
for j in range(NA):
    if abs(j - JC) <= 3:
        src = hgrid[IM][j]
        p = head.v[src].copy()
        part = 1 - (p.x / .026) ** 2          # resting smile: lips just parted at the centre
        p.y += .0007
        p.z -= .0019 * part
        head.v[src].z += .0004 * part
        dup[j] = head.add(p, head.w[src])
        halpha[dup[j]] = ALPHAS[j]
# inner lip roll: both slit edges turn back into the mouth so no cheek interior shows through
roll_up, roll_lo = {}, {}
for j in range(JC - 4, JC + 5):
    for edge, store, dz in ((hgrid[IM][j], roll_up, .0012), (dup.get(j, hgrid[IM][j]), roll_lo, -.0012)):
        p = head.v[edge].copy()
        corner = abs(j - JC) == 4
        p += Vector((-math.copysign(.0015, p.x) if corner else 0, .0050, 0 if corner else dz))
        if corner and store is roll_lo:
            store[j] = roll_up[j]
            continue
        store[j] = head.add(p, head.w[edge])
        halpha[store[j]] = ALPHAS[j]


def head_tag(i, j, c):
    k = j - JC
    if i == IM - 1 and -4 <= k <= 3:
        return "lip"
    if i == IM - 2 and -3 <= k <= 2:
        return "lip"
    if i == IM and -4 <= k <= 3:
        return "lip"
    if c.y < -.07 and .002 < abs(c.x) < .012 and 1.651 < c.z < 1.661:
        return "skin_deep"
    if c.y < -.05 and gauss(c.x, c.z, 0, 1.671, .009, .007) > .5:
        return "skin_warm"
    return "skin"


for i in range(len(ROWS) - 1):
    for j in range(NA):
        j1 = (j + 1) % NA
        a0, a1, b0, b1 = hgrid[i][j], hgrid[i][j1], hgrid[i + 1][j], hgrid[i + 1][j1]
        if i + 1 == IM and abs(j - JC) <= 4 and abs(j1 - JC) <= 4:
            b0, b1 = dup.get(j, b0), dup.get(j1, b1)
        q = [a0, a1, b1, b0]
        head.face(q, head_tag(i, j, head.centre(q)))
for j in range(JC - 4, JC + 4):
    up0, up1 = hgrid[IM][j], hgrid[IM][j + 1]
    lo0, lo1 = dup.get(j, up0), dup.get(j + 1, up1)
    head.face([up0, roll_up[j], roll_up[j + 1], up1], "lip")           # faces down into the mouth
    head.face([lo0, lo1, roll_lo[j + 1], roll_lo[j]], "lip")           # faces up into the mouth
pole = head.fan(hgrid[-1], (0, .014, 1.8465), "skin", "head")
halpha[pole] = 0.0
lower_lip = set(dup.values()) | {k for j, k in roll_lo.items() if abs(j - JC) < 4}
for idx, p in enumerate(head.v):
    a = halpha[idx]
    c = math.cos(a)
    front = smooth(-.15, .45, c)
    row_lower = p.z < ZM - .0005
    if idx in lower_lip:
        w = front
    elif abs(p.z - ZM) < 1e-9 or (p.z >= ZM and abs(p.x) < .026):
        w = 0.0
    else:
        w = jaw_field(p, front)
    head.dj[idx] = jaw_offset(p, w)
    if w > 0:
        head.w[idx] = "head"    # speech morph vertices ride the head bone only, never the neck
    lower = idx in lower_lip or row_lower
    d = smile_offset(p, lower) * smooth(.1, .5, c)
    if not lower and abs(p.x) < .022 and abs(p.z - ZM) < .004:
        d.z += .0012
    head.ds[idx] = d
HEAD_SKIN = head
bvh = BVHTree.FromPolygons(head.v, head.f)


def skin_hit(x, z):
    hit = bvh.ray_cast(Vector((x, -.4, z)), Vector((0, 1, 0)))
    loc, nor = hit[0], hit[1]
    if nor.y > 0:
        nor = -nor
    return loc, nor


build("Face skin", head, "face")

# ---------------------------------------------------------------- eyes and lids
RE = .0132
POLAR = [.10, .19, .29, .41, .53, .60, .80, 1.10, 1.50, 2.3]


def iris_tag(pm):
    return ("pupil" if pm < .19 else "iris_honey" if pm < .29 else "iris_green" if pm < .53
            else "iris_limbus" if pm < .60 else "sclera")


for s, side in ((1, "l"), (-1, "r")):
    xe, ze = s * .0325, 1.7185
    loc, _n = skin_hit(xe, ze)
    E = Vector((xe, loc.y + RE - .0062, ze))
    G = Vector((-s * .04, -1, -.03)).normalized()
    eye = M()
    rings = []
    for pa in POLAR:
        flat = 1 - .025 * max(0, 1 - pa / .60)
        u, v = perp_frame(-G, Vector((0, 0, 1)))
        rings.append([E + (G * math.cos(pa) + (u * math.cos(TAU * j / 13) + v * math.sin(TAU * j / 13))
                           * math.sin(pa)) * RE * flat for j in range(13)])
    ids = eye.grid(rings, lambda i, j, c: iris_tag((POLAR[i] + POLAR[i + 1]) / 2), "head")
    eye.fan(ids[0], E + G * RE * .975, "pupil", "head", flip=True)
    eye.fan(ids[-1], E - G * RE, "sclera", "head")
    build(f"Eye {side}", eye, "face")

    def lid_dir(phi, e):
        return Vector((math.sin(phi) * math.cos(e), -math.cos(phi) * math.cos(e), math.sin(e)))

    phis = [-1.55 + 3.1 * j / 12 for j in range(13)]     # lid edges sink into the socket at both corners
    for upper in (True, False):
        lid = M()

        def edge(phi):
            tilt = .05 * s * phi
            ph = min(abs(phi), 1.45)
            if upper:     # gentle lid resting just over the top of the iris
                return .40 * math.cos(ph * 1.05) ** .8 - .05 + tilt
            return -.38 * math.cos(ph) ** .7 + .05 + tilt     # cheek-lifted lower lid

        if upper:
            offs = [(0, RE + .0004), (.05, RE + .0017), (.13, RE + .0018), (.35, RE + .0016),
                    (.65, RE + .0014), (1.0, RE + .0012)]
        else:
            offs = [(-.85, RE + .0010), (-.55, RE + .0011), (-.30, RE + .0012), (-.10, RE + .0013),
                    (-.04, RE + .0013), (0, RE + .0004)]
        rows = []
        for de, r in offs:
            row = []
            for phi in phis:
                row.append(E + lid_dir(phi, edge(phi) + de) * r)
            rows.append(row)
        if upper:
            tags = lambda i, j, c: "lash" if i == 0 else "skin"
        else:
            tags = lambda i, j, c, n=len(offs): "skin_warm" if i == n - 2 else "skin"
        lid.grid(rows, tags, "head", closed=False)
        for idx, p in enumerate(lid.v):
            rel = (p - E)
            ang = (.04 if upper else -.10)   # smile: upper lid settles, lower lid lifts
            d = Vector((0, rel.y * math.cos(ang) - rel.z * math.sin(ang) - rel.y,
                        rel.y * math.sin(ang) + rel.z * math.cos(ang) - rel.z))
            lid.ds[idx] = d * (1.0 if upper else smooth(-.55, -.2, math.asin(clamp(rel.z / rel.length, -1, 1))))
        build(f"{'Upper' if upper else 'Lower'} lid {side}", lid, "face")

    # relaxed, full brow: low gentle arch, slightly lifted inner head, tapering tail
    brow = M()
    rows = []
    for edge_off in (-1, -.35, .35, 1):
        row = []
        for k in range(10):
            t = k / 9
            x = s * (.010 + .050 * t)
            zc = 1.7415 + .0060 * math.sin(math.pi * t ** .9) - .0030 * t ** 2
            half = .0010 + .0034 * math.sin(math.pi * min(1, .25 + t * .85)) ** .7
            loc, nor = skin_hit(x, zc + edge_off * half)
            ends = smooth(0, .15, t) * smooth(1, .85, t)          # both ends sit flush on the skin
            row.append(loc + nor * (.0003 + (.0004 + .0022 * (1 - abs(edge_off) ** 2)) * ends))
        rows.append(row if s > 0 else row[::-1])
    ids = brow.grid(rows, "brow", "head", closed=False)
    for idx in range(len(brow.v)):
        brow.ds[idx] = Vector((0, 0, .0009))
    build(f"Brow {side}", brow, "face")

    # ear: flattened shell with a recessed bowl, flared back edge
    ear = M()
    side_x = head_xyz(1.70, s * math.pi / 2).x
    EC = Vector((side_x + s * .002, .018, 1.700))
    rx, ry, rz = .0085, .0165, .0285
    flare, tilt = .32, .20
    rings, dent = [], set()
    for pa in linspace(.25, math.pi - .25, 8):
        ring = []
        for j in range(12):
            th = TAU * j / 12
            lx = rx * math.sin(pa) * math.cos(th)
            ly = ry * math.sin(pa) * math.sin(th) * (1 - .25 * max(0, -math.cos(pa)))
            lz = -rz * math.cos(pa)
            rr = (ly / ry) ** 2 + (lz / rz) ** 2
            if lx > 0 and rr < .5:
                lx -= .0065 * (1 - rr / .5)
                dent.add(len(ear.v) + len(rings) * 12 + j)
            # rotate: flare back edge outward, tilt top backward
            y1 = ly * math.cos(tilt) - lz * math.sin(-tilt)
            z1 = ly * math.sin(-tilt) + lz * math.cos(tilt)
            x2 = lx * math.cos(flare) + y1 * math.sin(flare)
            y2 = -lx * math.sin(flare) + y1 * math.cos(flare)
            ring.append(EC + Vector((s * x2, y2, z1)))
        rings.append(ring)

    ids = ear.grid(rings, "skin", "head", flip=(s < 0))
    ear.fan(ids[0], sum(rings[0], Vector()) / 12, "skin", "head", flip=(s > 0))
    ear.fan(ids[-1], sum(rings[-1], Vector()) / 12, "skin", "head", flip=(s < 0))
    for fi, fids in enumerate(ear.f):       # shade the recessed bowl
        if sum(k in dent for k in fids) >= 3:
            ear.t[fi] = "skin_deep"
    build(f"Ear {side}", ear, "face")

# ---------------------------------------------------------------- mouth interior
bag = M()
rings = []
for pa in linspace(.2, math.pi - .2, 7):      # spans the full smiling slit, corner to corner
    rings.append([Vector((.0315 * math.sin(pa) * math.cos(TAU * j / 12),
                         -.073 - .0175 * math.sin(pa) * math.sin(TAU * j / 12),
                         1.639 - .0165 * math.cos(pa))) for j in range(12)])
ids = bag.grid(rings, lambda i, j, c: "tongue" if c.z < 1.633 and c.y < -.08 else "mouth", "head", flip=True)
bag.fan(ids[0], (0, -.073, 1.6225), "mouth", "head")
bag.fan(ids[-1], (0, -.073, 1.6555), "mouth", "head", flip=True)
for idx, p in enumerate(bag.v):
    bag.dj[idx] = jaw_offset(p, smooth(ZM + .004, ZM - .008, p.z))
build("Mouth interior", bag, "face")
teeth = M()
rows = []
for zt in (1.6352, 1.6390, 1.6435):
    rows.append([Vector((x, -.0925 + 22 * x * x, zt + smile_lift(x) * .8)) for x in linspace(-.021, .021, 9)])
teeth.grid(rows, "teeth", "head", closed=False)
build("Upper teeth", teeth, "face")

# ---------------------------------------------------------------- moustache and goatee
beard = M()
path2d = [(-.0335, 1.616), (-.0345, 1.629), (-.0325, 1.642), (-.0245, 1.6505), (-.012, 1.6535), (0, 1.653),
          (.012, 1.6535), (.0245, 1.6505), (.0325, 1.642), (.0345, 1.629), (.0335, 1.616)]
pts, nors = [], []
for x, z in path2d:
    loc, nor = skin_hit(x, z)
    pts.append(loc)
    nors.append(nor)
cen = catmull(pts, 21)
nrm = catmull(nors, 21)
rad, cen2 = [], []
for k, (c, n) in enumerate(zip(cen, nrm)):
    t = k / 20
    # full over the lip, thinning where it frames the smiling corners
    width = .0030 + .0050 * math.sin(math.pi * t) ** 1.6 - .0010 * math.exp(-((t - .5) / .05) ** 2)
    rad.append(width)
    cen2.append(c + n.normalized() * .0018)
tube(beard, cen2, rad, lambda i, j, c: "beard_dark" if j in (3, 4) or i in (0, 1, 18, 19) else "beard",
     "head", sides=6, hint=lambda i, c: nrm[i], ratio=.55)

GOATEE = [  # z, half width, half depth, front thickness over skin, free centre y
    (1.630, .012, .0048, .0026, None), (1.619, .0225, .0070, .0044, None), (1.605, .0275, .0098, .0064, None),
    (1.591, .0270, .0128, .0082, None), (1.578, .0230, .0140, 0, -.0795), (1.562, .0170, .0120, 0, -.0812),
    (1.547, .0112, .0095, 0, -.0820), (1.533, .0066, .0068, 0, -.0815)]
cents, rings = [], []
for z, hw, hd, th, fy in GOATEE:
    if fy is None:
        loc, _n = skin_hit(0, z)
        side_loc, _n2 = skin_hit(hw * .9, z)
        cy = loc.y - th + hd
        bend = max(0.0, side_loc.y - loc.y) + .001
    else:
        cy, bend = fy, .004
    c = Vector((0, cy, z))
    cents.append(c)
    ring = []
    for j in range(10):
        th_ = TAU * j / 10
        cu, sv = math.cos(th_), math.sin(th_)
        ring.append(c + Vector((hw * cu, -(hd * sv - bend * cu * cu), 0)))
    rings.append(ring)
ids = beard.grid(rings[::-1], lambda i, j, c: "beard_light" if j in (6, 8) and i % 2 else
                 "beard_dark" if j in (1, 3, 9) else "beard", "head", flip=True)
beard.fan(ids[0], Vector((0, -.0805, 1.517)), "beard_light", "head")
beard.fan(ids[-1], cents[0], "beard", "head", flip=True)
GKEYS = sorted((g[0], c.y, g[1], g[2]) for g, c in zip(GOATEE, cents))


def goatee_front(x, z):
    cy, hw, hd = curve(GKEYS, z)
    return cy - hd * math.sqrt(max(0.0, 1 - min(1.0, (x / hw) ** 2)))


for k, (x0, wave) in enumerate(((-.011, 1), (.001, -1), (.012, 1))):
    pts, rad = [], []
    for t in linspace(0, 1, 8):
        z = 1.600 - .072 * t
        x = x0 * (1 - t) ** 1.1 + wave * .002 * math.sin(t * 6 + k)
        r = .0036 * (1 - t * .75)
        pts.append(Vector((x, goatee_front(x, z) + r * .55, z)))
        rad.append(r)
    tube(beard, pts, rad, "beard_light" if k == 1 else "beard_dark", "head", sides=5, ratio=.6,
         tips=(None, Vector((0, goatee_front(0, 1.524) + .002, 1.518))))
for idx, p in enumerate(beard.v):
    beard.dj[idx] = jaw_offset(p, smooth(ZM + .002, ZM - .010, p.z))
    beard.ds[idx] = smile_offset(p, p.z < ZM) * .8
build("Moustache and goatee", beard, "face")

# ================================================================ HAIR
HC = Vector((0, .012, 1.70))
HAIRLINE = [(0, 1.789), (.18, 1.794), (.38, 1.813), (.56, 1.818), (.75, 1.800), (.95, 1.776), (1.10, 1.758),
            (1.25, 1.744), (1.45, 1.736), (1.62, 1.730), (1.80, 1.70), (2.1, 1.64), (2.5, 1.605), (math.pi, 1.595)]
cap = M()
inside = {k for row in hgrid for j, k in enumerate(row)
          if head.v[k].z > curve(HAIRLINE, abs(ALPHAS[j]))[0] - .001}
cap_quads = [q for i in range(len(hgrid) - 1) for j in range(NA)
             for q in ([hgrid[i][j], hgrid[i][(j + 1) % NA], hgrid[i + 1][(j + 1) % NA], hgrid[i + 1][j]],)
             if all(k in inside for k in q)]
edges, nbr = {}, {}
for q in cap_quads + [[hgrid[-1][j], hgrid[-1][(j + 1) % NA], pole] for j in range(NA)]:
    for a, b in zip(q, q[1:] + q[:1]):
        edges[frozenset((a, b))] = edges.get(frozenset((a, b)), 0) + 1
        nbr.setdefault(a, set()).add(b)
        nbr.setdefault(b, set()).add(a)
# rings from the real cap boundary: the edge tucks into the skin, thickness grows over two rings
depth = {k: 0 for e, n in edges.items() if n == 1 for k in e}
frontier = list(depth)
while frontier:
    nxt = []
    for a in frontier:
        for b in nbr[a]:
            if b not in depth:
                depth[b] = depth[a] + 1
                nxt.append(b)
    frontier = nxt
cap_ids = {}
for i, row in enumerate(hgrid):
    for j, k in enumerate(row):
        if k not in nbr:
            continue
        up = head.v[hgrid[i + 1][j]] if i + 1 < len(hgrid) else head.v[pole]
        down = head.v[hgrid[max(i - 1, 0)][j]]
        nrm_ = (head.v[row[(j + 1) % NA]] - head.v[row[j - 1]]).cross(up - down).normalized()
        off = (-.0008, .0026, .0050)[min(depth.get(k, 2), 2)]
        cap_ids[k] = cap.add(head.v[k] + nrm_ * off, "head")
for q in cap_quads:
    cap.face([cap_ids[k] for k in q], "hair_dark")
cap.fan([cap_ids[k] for k in hgrid[-1]], HC + Vector((0, .002, .152)), "hair_dark", "head")
build("Scalp hair", cap)


def scalp(p, lift):
    d = (p - HC).normalized()
    hit = bvh.ray_cast(HC, d)
    r = hit[3] if hit[0] is not None else (p - HC).length
    return HC + d * (r + lift)


locks = M()


def lock(ctrl, width, tag, ratio=.58, wave=.0055, samples=11, sides=5):
    pts = [scalp(Vector(c[:3]), c[3]) for c in ctrl]
    cen = catmull(pts, samples)
    phase = rng.uniform(0, TAU)
    rings = []
    for i, c in enumerate(cen):
        t = i / (samples - 1)
        T = (cen[min(i + 1, samples - 1)] - cen[max(i - 1, 0)]).normalized()
        N = (c - HC).normalized()
        u, v = perp_frame(T, N)
        w = width * (.45 + .55 * smooth(0, .22, t) + .25 * t * (1 - t)) * (1 - t ** 1.8) + .0010
        h = w * ratio
        off = (u * wave * math.sin(TAU * 1.25 * t + phase)
               + v * .0025 * math.sin(TAU * 1.25 * t + phase + 1.3)) * smooth(0, .25, t)
        ring = []
        for j in range(sides):
            th = TAU * j / sides + math.pi / 2
            sv = math.sin(th)
            ring.append(c + off + u * w * math.cos(th) + v * h * sv * (1.0 if sv > 0 else .45))
        rings.append(ring)
    top = lambda i, j, c, s=sides: tag if math.sin(TAU * (j + .5) / s + math.pi / 2) > -.2 else "hair_dark"
    ids = locks.grid(rings[:-1], top, "head")
    locks.fan(ids[0], cen[0], "hair_dark", "head", flip=True)
    locks.fan(ids[-1], cen[-1] + (cen[-1] - cen[-2]) * .8, top, "head")


def shade():
    return rng.choice(("hair", "hair", "hair_light", "hair_light", "hair_dark"))


def jit(a=.003):
    return rng.uniform(-a, a)


# front sweep from the M hairline straight back over the crown; the receded temples stay open
for x0 in (-.058, -.018, 0, .018, .058):
    x = x0 + jit(.002)
    hz = curve(HAIRLINE, math.asin(min(.99, abs(x0) / .081)))[0] + .006
    lock([(x, -.09, hz, -.002), (x * 1.1, -.06, hz + .035, .011 + jit(.002)), (x * 1.25, -.01, 1.87, .019),
          (x * 1.4, .06, 1.865, .021), (x * 1.55, .115, 1.80, .022), (x * 1.65, .13, 1.72, .020),
          (x * 1.75 + jit(.006), .115, 1.65, .024)], .025 + jit(.003), shade())
# second layer for crown volume, rooted behind the temple recession
for x0 in (-.055, -.035, -.011, .011, .035, .055):
    x = x0 + jit(.003)
    lock([(x, -.045, 1.845, .002), (x * 1.15, 0, 1.875, .024), (x * 1.3, .07, 1.86, .028),
          (x * 1.45, .12, 1.78, .029), (x * 1.55, .125, 1.69, .028), (x * 1.6 + jit(.008), .105, 1.61, .030)],
         .029 + jit(.003), shade())
# temples sweep above the ears; the longer hair falls behind them
for s in (1, -1):
    lock([(s * .066, -.058, 1.786, .001), (s * .080, -.015, 1.79, .012), (s * .086, .045, 1.775, .020),
          (s * .078, .095, 1.72, .024), (s * .070, .105, 1.64, .026), (s * .074, .090, 1.575, .032)],
         .026, "hair_light")
    lock([(s * .074, -.032, 1.758, .001), (s * .085, .008, 1.752, .010), (s * .088, .048, 1.738, .016),
          (s * .080, .085, 1.69, .022), (s * .076, .085, 1.62, .026), (s * .084, .070, 1.562, .034)],
         .022, "hair")
    lock([(s * .050, -.045, 1.83, .004), (s * .068, .015, 1.835, .022), (s * .078, .070, 1.80, .028),
          (s * .075, .110, 1.73, .030), (s * .066, .110, 1.64, .030), (s * .060, .095, 1.565, .035)],
         .029, shade())
# back of the head down to the nape, tips lifting off the collar
for x0 in (-.04, -.02, 0, .02, .04):
    x = x0 + jit(.003)
    lock([(x, .03, 1.855, .004), (x * 1.2, .085, 1.83, .026), (x * 1.3, .125, 1.76, .030),
          (x * 1.35, .125, 1.68, .030), (x * 1.45, .10, 1.61, .031), (x * 1.6 + jit(.01), .08, 1.552, .038)],
         .030 + jit(.003), shade())
build("Swept hair locks", locks)

# ================================================================ COSTUME
SPINE_B = [J(n).z for n in ("spine_01", "spine_02", "spine_03", "spine_04", "spine_05", "neck_01")]
SPINE_N = ["pelvis", "spine_01", "spine_02", "spine_03", "spine_04", "spine_05", "neck_01"]


def torso_w(p):
    w = chain_s(p.z, SPINE_B, SPINE_N, .035)
    cl = smooth(.105, .165, abs(p.x)) * smooth(1.35, 1.43, p.z) * .55
    return mix(w, {"clavicle_" + ("l" if p.x > 0 else "r"): 1.0}, cl) if cl > 0 else w


TORSO_KEYS = [(0.92, .158, .112, .118, .000), (0.98, .156, .110, .115, .000), (1.04, .141, .103, .101, .000),
              (1.12, .146, .107, .103, .002), (1.20, .156, .113, .109, .004), (1.28, .165, .118, .115, .008),
              (1.36, .170, .118, .118, .012), (1.42, .168, .110, .114, .016), (1.46, .155, .095, .105, .020),
              (1.49, .120, .076, .090, .022), (1.51, .082, .062, .072, .022), (1.525, .066, .056, .062, .022)]


def torso_xyz(z, th, pad=0.0):
    A, DF, DB, YC = curve(TORSO_KEYS, z)
    s, c = math.sin(th), math.cos(th)
    x = (A + pad) * spow(s, .8)
    y = YC - (DF + pad) * spow(c, .9) if c >= 0 else YC + (DB + pad) * spow(-c, .9)
    return Vector((x, y, z))


def laurel(m, surf, weight, path, leaves=6, size=.020, pad=.0026):
    """Gold laurel sprig as raised leaf plates on a parametric cloth surface surf(z, th, pad)."""
    pts = catmull([Vector((th, z, 0)) for th, z in path], leaves + 1)
    for k in range(leaves):
        th, z = pts[k].x, pts[k].y
        th2, z2 = pts[k + 1].x, pts[k + 1].y
        p, q = surf(z, th, pad), surf(z2, th2, pad)
        n = (surf(z, th + .01, pad) - surf(z, th - .01, pad)).cross(
            surf(z + .01, th, pad) - surf(z - .01, th, pad)).normalized()
        d = (q - p).normalized()
        side = n.cross(d)
        s = size * (1 - .35 * k / leaves)
        for sgn in (1, -1):
            a = (d * math.cos(.75) + side * sgn * math.sin(.75)).normalized()
            base = p + side * sgn * .002
            tip = base + a * s
            mid = base + a * s * .45
            w = n.cross(a).normalized() * s * .22
            quad = [m.add(base, weight(base)), m.add(mid - w, weight(mid)), m.add(tip + n * .0006, weight(tip)),
                    m.add(mid + w, weight(mid))]
            P = [m.v[i] for i in quad]
            if (P[1] - P[0]).cross(P[2] - P[0]).dot(n) < 0:
                quad.reverse()
            m.face(quad, "gold")
        # stem segment
        b0, b1 = m.add(p - side * .0012, weight(p)), m.add(p + side * .0012, weight(p))
        b2, b3 = m.add(q + side * .0012, weight(q)), m.add(q - side * .0012, weight(q))
        quad = [b0, b1, b2, b3]
        P = [m.v[i] for i in quad]
        if (P[1] - P[0]).cross(P[2] - P[0]).dot(n) < 0:
            quad.reverse()
        m.face(quad, "gold")


TCOLS = 24
TZ = [0.92, 0.96, 1.00, 1.04, 1.08, 1.13, 1.19, 1.25, 1.31, 1.36, 1.40, 1.435, 1.46, 1.48, 1.50, 1.515, 1.525]
PANEL = TAU * 3 / TCOLS


def torso_tag(i, j, c):
    th = TAU * (j + .5) / TCOLS
    if c.z > 1.47:
        return "navy_dark"
    if min(th, TAU - th) < PANEL and c.z > 1.0:
        return "teal"
    return "navy"


coat = M()
ids = coat.grid([[torso_xyz(z, TAU * j / TCOLS) for j in range(TCOLS)] for z in TZ], torso_tag,
                lambda i, p: torso_w(p))
coat.fan(ids[0], Vector((0, 0, .925)), "navy", "pelvis", flip=True)
coat.fan(ids[-1], Vector((0, .022, 1.528)), "navy_dark", lambda i, p: torso_w(p))
for th in (0.0, PANEL, -PANEL):
    pts = [torso_xyz(z, th, .0022) for z in TZ if (1.0 if th else .99) <= z <= 1.47]
    tube(coat, pts, [.0032] * len(pts), "gold", lambda i, p: torso_w(p), sides=4)
for s in (1, -1):    # chest laurels on the split teal panels
    laurel(coat, torso_xyz, torso_w, [(s * .52, 1.13), (s * .42, 1.22), (s * .36, 1.33), (s * .40, 1.41)],
           leaves=5, size=.017)
# a stand collar, open at the throat
outer, inner = [], []
for z in (1.478, 1.50, 1.525, 1.55, 1.572, 1.594):
    gap = .30 + .35 * smooth(1.478, 1.594, z)
    fl = .006 * smooth(1.55, 1.594, z)
    o_row, i_row = [], []
    for j in range(15):
        th = gap + (TAU - 2 * gap) * j / 14
        for row, pad in ((o_row, 0), (i_row, -.0045)):
            row.append(Vector(((.076 + fl + pad) * spow(math.sin(th), .9),
                               .020 - (.071 + fl + pad) * spow(math.cos(th), .9) if math.cos(th) >= 0 else
                               .020 + (.072 + fl + pad) * spow(-math.cos(th), .9), z)))
    outer.append(o_row)
    inner.append(i_row)
coat.sheet(outer, inner, ("teal", "navy", "gold"),
           lambda p: {"spine_05": 1 - .75 * smooth(1.49, 1.59, p.z), "neck_01": .75 * smooth(1.49, 1.59, p.z)})
# belt and fittings
belt_rows = [[torso_xyz(z, TAU * j / TCOLS, pad) for j in range(TCOLS)]
             for z, pad in ((1.006, .010), (1.010, .019), (1.054, .019), (1.058, .010))]
coat.grid(belt_rows, "leather", lambda i, p: torso_w(p))
front = torso_xyz(1.032, 0, .019)
rbox(coat, front + Vector((0, -.004, 0)), Vector((0, -1, 0)), Vector((0, 0, 1)), .029, .022, .012, "bronze",
     "pelvis")
rbox(coat, front + Vector((0, -.011, 0)), Vector((0, -1, 0)), Vector((0, 0, 1)), .016, .010, .006, "cyan",
     "pelvis", e=.7)
# compass on the right hip
CN = Vector((-.45, -1, .05)).normalized()
CC = Vector((-.150, -.090, .962))
torus(coat, CC, CN, .033, .0065, "bronze", "pelvis", nu=14, nv=5)
disc = [CC + d for d in circle(Vector(), CN, .031, 14)]
ring_ids = [coat.add(p + CN * .002, "pelvis") for p in disc]
coat.fan(ring_ids, CC + CN * .004, "cyan", "pelvis")
back_ids = [coat.add(p - CN * .006, "pelvis") for p in disc]
coat.fan(back_ids, CC - CN * .008, "bronze", "pelvis", flip=True)
rbox(coat, CC + CN * .006, CN, Vector((.2, 0, 1)), .0022, .022, .002, "gold", "pelvis", e=.9, sides=4)
torus(coat, CC + Vector((.004, .002, .044)), Vector((1, 0, 0)), .008, .0025, "bronze", "pelvis", nu=8, nv=4)
build("Coat body, collar and belt", coat)

# split skirt panels with gold hem and lining
SKIRT_KEYS = [(0.565, .214, .153, .168), (0.70, .205, .146, .158), (0.80, .198, .140, .150),
              (0.88, .183, .130, .139), (0.95, .166, .120, .126), (1.012, .152, .112, .114)]


def skirt_xyz(z, th, pad=0.0):
    A, DF, DB = curve(SKIRT_KEYS, z)
    s, c = math.sin(th), math.cos(th)
    x = (A + pad) * spow(s, .85)
    y = .004 - (DF + pad) * spow(c, .9) if c >= 0 else .004 + (DB + pad) * spow(-c, .9)
    return Vector((x, y, z))


def skirt_w(p):
    f = .72 * smooth(.99, .60, p.z)
    left = smooth(-.05, .05, p.x)
    w = {"pelvis": 1 - f}
    if f > 0:
        w["thigh_l"] = f * left
        w["thigh_r"] = f * (1 - left)
    return w


SZ = [0.565, 0.63, 0.71, 0.79, 0.87, 0.94, 1.012]
SCOLS = 23
BOUNDS = (1.20, 2.15)


def skirt_gap(z):
    return .05 + .27 * smooth(.97, .60, z)


def skirt_tag(i, j, c):
    th = math.atan2(c.x, -(c.y - .004)) % TAU
    d = min(th, TAU - th)
    return "teal" if d < BOUNDS[0] or d > BOUNDS[1] else "navy"


skirt = M()
outer, inner = [], []
for z in SZ:
    g = skirt_gap(z)
    hem = .02 * (1 - smooth(.565, .62, z))
    o_row, i_row = [], []
    for j in range(SCOLS):
        th = g + (TAU - 2 * g) * j / (SCOLS - 1)
        lift = hem * max(0, math.cos(th))
        o_row.append(skirt_xyz(z + lift, th))
        i_row.append(skirt_xyz(z + lift, th, -.006))
    outer.append(o_row)
    inner.append(i_row)
skirt.sheet(outer, inner, (skirt_tag, "teal_dark", "gold"), skirt_w)
for d in BOUNDS:
    for th in (d, TAU - d):
        pts = [skirt_xyz(z, th, .0022) for z in SZ[1:-1]]
        tube(skirt, pts, [.003] * len(pts), "gold", lambda i, p: skirt_w(p), sides=4)
for s in (1, -1):    # laurel sprigs on the front corners and rising from the back hem
    laurel(skirt, skirt_xyz, skirt_w, [(s * .46, .60), (s * .62, .66), (s * .80, .74), (s * .92, .83)],
           leaves=6, size=.024)
    laurel(skirt, skirt_xyz, skirt_w, [(math.pi + s * .05, .60), (math.pi + s * .22, .66),
                                       (math.pi + s * .40, .72), (math.pi + s * .52, .79)], leaves=5, size=.022)
build("Split coat skirt", skirt)

# legs and boots
legs = M()
for s, side in ((1, "l"), (-1, "r")):
    th_, ca, ft = J("thigh_" + side), J("calf_" + side), J("foot_" + side)
    pts = [Vector((s * .075, -.010, 1.075)), th_, ca, ft]
    cum, at = polyline(pts)
    L1, L2 = cum[1], cum[2]
    ss = [0, .04, L1, L1 + .08, L1 + .16, L1 + .24, L1 + .32, L2 - .06, L2 - .03, L2,
          L2 + .03, L2 + .07, L2 + .165]
    RK = [(0, .096), (L1, .090), (L1 + .2, .077), (L2 - .05, .061), (L2, .057), (L2 + .08, .057),
          (L2 + .17, .050)]
    names = ["pelvis", "thigh_" + side, "calf_" + side, "foot_" + side]
    tube(legs, [at(x) for x in ss], [curve(RK, x)[0] for x in ss], "navy",
         lambda i, p, ss=ss, cum=cum, names=names: chain_s(ss[i] if i >= 0 else ss[-1], cum[1:], names, .04),
         sides=10, ratio=1.05)
    # boot shaft with a turned-down lip that closes the opening
    shaft_pts = [ca, ft]
    cumb, atb = polyline(shaft_pts)

    def z_to_s(z, ca=ca, ft=ft, Lb=cumb[1]):
        return (ca.z - z) / (ca.z - ft.z) * Lb
    zs = [.462, .470, .440, .40, .32, .24, .17, ft.z]
    rs = [.052, .071, .069, .064, .058, .055, .052, .050]
    cents = [atb(z_to_s(z)) for z in zs]

    def shaft_w(i, p, ft=ft, side=side):
        k = smooth(ft.z + .01, ft.z + .07, p.z)
        return {"calf_" + side: k + 1e-4, "foot_" + side: 1 - k + 1e-4}
    tube(legs, cents, rs, lambda i, j, c: "leather_dark" if i in (0, 5) else "leather", shaft_w,
         sides=12, hint=Vector((0, -1, 0)), caps=(False, True))
    # bronze cuff band and an ankle buckle
    c0 = atb(z_to_s(.425))
    band = [c0 + Vector((0, 0, dz)) for dz in (.014, .010, -.010, -.014)]
    tube(legs, band, [.069, .074, .074, .069], "bronze", "calf_" + side, sides=12, caps=(False, False))
    rbox(legs, atb(z_to_s(.205)) + Vector((s * .055, -.004, 0)), Vector((s, 0, 0)), Vector((0, 0, 1)),
         .014, .012, .006, "bronze", "calf_" + side)
    # foot
    SECT = [(.100, .030, .070), (.088, .041, .094), (.050, .047, .130), (-.005, .049, .126),
            (-.060, .052, .100), (-.120, .052, .077), (-.160, .048, .064), (-.184, .039, .054),
            (-.195, .028, .044)]
    rings, cents = [], []
    for y, w, h in SECT:
        xc = ft.x + s * .006 * smooth(.0, -.15, y)
        cz = -.004 + h / 2
        c = Vector((xc, y, cz))
        cents.append(c)
        ring = []
        for j in range(12):
            th = TAU * j / 12
            cs, sn = math.cos(th), math.sin(th)
            ring.append(c + Vector((w * spow(cs, .7), 0, h / 2 * (spow(sn, .8) if sn > 0 else spow(sn, .3)))))
        rings.append(ring)

    def foot_w(i, p, side=side):
        b = smooth(-.07, -.115, p.y)
        return {"foot_" + side: 1 - b + 1e-4, "ball_" + side: b}

    def foot_tag(i, j, c):
        return "leather_dark" if c.z < .014 else "leather"
    # rows progress heel to toe (-Y); (x, z) rings already turn counter-clockwise about -Y
    ids = legs.grid(rings, foot_tag, foot_w)
    legs.fan(ids[0], cents[0] + Vector((0, .004, 0)), "leather", foot_w, flip=True)
    legs.fan(ids[-1], cents[-1] + Vector((0, -.005, 0)), "leather", foot_w)
    glow = [Vector((ft.x + s * (curve([(y_, w_) for y_, w_, _h in SECT[::-1]], y)[0] + .0012)
                    + s * .006 * smooth(0, -.15, y), y, .024)) for y in linspace(.05, -.165, 9)]
    tube(legs, glow, [.0028] * 9, "cyan", foot_w, sides=4)
build("Trousers and boots", legs)

# sleeves, bracers, gloves and hands
arms = M()
for s, side in ((1, "l"), (-1, "r")):
    ua, la, ha = J("upperarm_" + side), J("lowerarm_" + side), J("hand_" + side)
    fwd = (ha - la).normalized()
    pts = [Vector((s * .125, .035, 1.445)), ua, la, ha + fwd * .012]
    cum, at = polyline(pts)
    L1, L2, L3 = cum[1], cum[2], cum[3] - .012
    ss = [0, .03, L1, L1 + .07, L1 + .14, L1 + .21, L2 - .04, L2 - .015, L2 + .015, L2 + .04,
          L2 + .11, L2 + .18, L3, L3 + .012]
    RK = [(0, .062), (L1, .060), (L1 + .08, .055), (L2 - .03, .046), (L2, .044), (L2 + .05, .045),
          (L3 - .02, .036), (L3 + .012, .035)]
    names = ["clavicle_" + side, "upperarm_" + side, "lowerarm_" + side, "hand_" + side]
    tube(arms, [at(x) for x in ss], [curve(RK, x)[0] for x in ss], "navy",
         lambda i, p, ss=ss, b=(L1, L2, L3), names=names: chain_s(ss[i] if i >= 0 else ss[-1], b, names, .03),
         sides=10)
    # bracer plate
    ts = [.18, .21, .27, .55, .76, .83, .88]
    rs = [.044, .053, .054, .052, .050, .049, .042]
    tube(arms, [la.lerp(ha, t) for t in ts], rs,
         lambda i, j, c: "bronze" if i in (0, 1, 5) else "teal" if i == 4 else "champagne",
         "lowerarm_" + side, sides=10, hint=Vector((s, 0, .4)), ratio=.92)
    # fingerless glove cuff
    gs = [.86, .90, 1.0, 1.08]
    tube(arms, [la.lerp(ha, t) for t in gs], [.040, .042, .040, .036],
         lambda i, j, c: "teal" if i == 0 else "glove",
         lambda i, p, la=la, ha=ha, side=side: {"lowerarm_" + side: 1 - smooth(.92, 1.0, (p - la).dot(ha - la)
                                                                                / (ha - la).length_squared),
                                                "hand_" + side: smooth(.92, 1.0, (p - la).dot(ha - la)
                                                                       / (ha - la).length_squared) + 1e-4},
         sides=10)
    # palm
    knuckles = [J(f"{f}_01_{side}") for f in ("index", "middle", "ring", "pinky")]
    K = sum(knuckles, Vector()) / 4
    T = (K - ha).normalized()
    across = knuckles[0] - knuckles[3]
    u = (across - T * across.dot(T)).normalized()
    v = T.cross(u)
    palm_rings, palm_c = [], []
    for t, hw, hv in ((-.05, .029, .021), (.25, .040, .023), (.55, .047, .021), (.85, .048, .018), (1.0, .045, .015)):
        c = ha.lerp(K, t)
        palm_c.append(c)
        palm_rings.append([c + u * hw * spow(math.cos(TAU * j / 10), .6) + v * hv * spow(math.sin(TAU * j / 10), .6)
                           for j in range(10)])
    ids = arms.grid(palm_rings, "glove", "hand_" + side)
    arms.fan(ids[0], palm_c[0], "glove", "hand_" + side, flip=True)
    arms.fan(ids[-1], palm_c[-1], "glove", "hand_" + side)
    for f, r0 in (("index", .0112), ("middle", .0116), ("ring", .0108), ("pinky", .0095), ("thumb", .0128)):
        f1, f2, f3 = (J(f"{f}_0{k}_{side}") for k in (1, 2, 3))
        d1 = (f2 - f1).normalized()
        d3 = (f3 - f2).normalized()
        L3 = (f3 - f2).length * .95
        start = f1 - d1 * (.012 if f != "thumb" else .004)
        cents = [start, f1, f1.lerp(f2, .6), f2, f3, f3 + d3 * L3 * .6]
        rads = [r0 * k for k in (1.0, 1.0, .95, .91, .84, .78)]
        cumf, _at = polyline(cents)
        meta = f"{f}_metacarpal_{side}" if f != "thumb" else f"thumb_01_{side}"
        fnames = [meta, f"{f}_01_{side}", f"{f}_02_{side}", f"{f}_03_{side}"]
        fb = [cumf[1], cumf[3], cumf[4]]
        tube(arms, cents, rads, lambda i, j, c, k2=3: "glove" if i < k2 else "skin",
             lambda i, p, cumf=cumf, fnames=fnames, fb=fb: chain_s(cumf[i] if i >= 0 else cumf[-1], fb, fnames, .006),
             sides=5, hint=v, tips=(None, f3 + d3 * L3))
    # shoulder armour: domed pauldron on the clavicle, two lames on the upper arm
    Pc = ua + Vector((s * .012, .006, .040))
    Nd = Vector((s * .55, 0, 1)).normalized()
    a2 = Vector((0, 1, 0))
    a1 = a2.cross(Nd)
    outer, inner = [], []
    for e in (-.35, -.22, .15, .65, 1.15):
        o_row, i_row = [], []
        for j in range(13):
            ph = TAU * j / 13
            for row, d in ((o_row, 0), (i_row, -.006)):
                row.append(Pc + a1 * (.090 + d) * math.cos(e) * math.cos(ph)
                           + a2 * (.094 + d) * math.cos(e) * math.sin(ph) + Nd * (.062 + d) * math.sin(e))
        outer.append(o_row)
        inner.append(i_row)
    oi, ii = arms.sheet(outer, inner, (lambda i, j, c: "bronze" if i == 0 else "champagne",
                                       "bronze", "gold"), lambda p, side=side: "clavicle_" + side, closed=True)
    arms.fan(oi[-1], Pc + Nd * .062, "champagne", "clavicle_" + side)
    arms.fan(ii[-1], Pc + Nd * .056, "bronze", "clavicle_" + side, flip=True)
    T = (la - ua).normalized()
    for t0, t1, r in ((.12, .34, .066),):
        outer, inner = [], []
        for t in linspace(t0, t1, 3):
            c = ua.lerp(la, t)
            u, v = perp_frame(T, Vector((s, 0, .3)))
            o_row, i_row = [], []
            for k in range(9):
                ph = math.pi / 2 - 1.9 + 3.8 * k / 8
                for row, d in ((o_row, 0), (i_row, -.004)):
                    row.append(c + (u * math.cos(ph) + v * math.sin(ph)) * (r + d + .006 * (t - t0) / (t1 - t0)))
            outer.append(o_row)
            inner.append(i_row)
        arms.sheet(outer, inner, ("champagne", "bronze", "bronze"), lambda p, side=side: "upperarm_" + side)
build("Sleeves, armour and gloves", arms)

# flight pack with twin thrusters
pack = M()
core_rows = []
for z, k in ((1.165, .7), (1.175, .92), (1.19, 1), (1.45, 1), (1.465, .92), (1.472, .7)):
    c = Vector((0, .188, z))
    core_rows.append([c + Vector((.058 * k * spow(math.cos(TAU * j / 12), .45),
                                  .046 * k * spow(math.sin(TAU * j / 12), .45), 0)) for j in range(12)])
ids = pack.grid(core_rows, "graphite", "spine_05")
pack.fan(ids[0], Vector((0, .188, 1.165)), "graphite", "spine_05", flip=True)
pack.fan(ids[-1], Vector((0, .188, 1.472)), "graphite", "spine_05")
for s in (1, -1):
    rows = []
    for z, k in ((1.14, .75), (1.15, .95), (1.17, 1), (1.40, 1), (1.44, .85), (1.46, .55)):
        c = Vector((s * .088, .192, z))
        rows.append([c + Vector((.046 * k * spow(math.cos(TAU * j / 12), .55),
                                 .058 * k * spow(math.sin(TAU * j / 12), .55), 0)) for j in range(12)])
    ids = pack.grid(rows, lambda i, j, c: "bronze" if i in (0, 4) else "champagne", "spine_05")
    pack.fan(ids[0], Vector((s * .088, .192, 1.14)), "bronze", "spine_05", flip=True)
    pack.fan(ids[-1], Vector((s * .088, .192, 1.46)), "champagne", "spine_05")
    nz = Vector((s * .088, .192, 0))
    rows = [circle(nz + Vector((0, 0, z)), Vector((0, 0, -1)), r, 10) for z, r in
            ((1.145, .030), (1.12, .033), (1.098, .040), (1.094, .036), (1.104, .027))]
    ids = pack.grid(rows, lambda i, j, c: "graphite", "spine_05")
    pack.fan(ids[-1], nz + Vector((0, 0, 1.108)), "cyan", "spine_05")
torus(pack, Vector((0, .236, 1.405)), Vector((0, 1, 0)), .024, .0055, "cyan", "spine_05", nu=12, nv=5)
torus(pack, Vector((0, .234, 1.405)), Vector((0, 1, 0)), .034, .004, "bronze", "spine_05", nu=12, nv=4)
lamp = [pack.add(p, "spine_05") for p in circle(Vector((0, .2345, 1.405)), Vector((0, 1, 0)), .019, 12)]
pack.fan(lamp, Vector((0, .237, 1.405)), "cyan_soft", "spine_05")
for s in (1, -1):
    strap = [Vector((s * .07, .15, 1.44)), Vector((s * .085, .10, 1.49)), Vector((s * .10, .0, 1.495)),
             Vector((s * .10, -.09, 1.43))]
    tube(pack, catmull(strap, 6), [.008] * 6, "leather_dark", lambda i, p: torso_w(p), sides=4, ratio=.4,
         hint=lambda i, c: (c - Vector((0, .02, 1.35))).normalized())
build("Flight pack", pack)

# ================================================================ SAVE / EXPORT
scene = bpy.context.scene
scene["design_stage"] = ("authored candidate: connected face, green-and-honey eyes, swept locks, goatee, "
                         "jawOpen/smile morphs, skinned costume; embroidery and texture bake pending")
tri = lambda o: sum(len(p.vertices) - 2 for p in o.data.polygons)
for o in FACE + BODY:
    print("PART", f"{o.name:32s}", tri(o))
print("TRIS face", sum(tri(o) for o in FACE), "body", sum(tri(o) for o in BODY))
bpy.ops.wm.save_as_mainfile(filepath=str(output / "explorer-blockout.blend"))

moved_before = 0
for o in FACE:
    kb = o.data.shape_keys.key_blocks
    moved_before += sum((a.co - b.co).length > 1e-5 for a, b in zip(kb["Basis"].data, kb["jawOpen"].data))
for parts, name in ((FACE, "Explorer face"), (BODY, "Explorer body")):
    bpy.ops.object.select_all(action="DESELECT")
    for o in parts:
        o.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]
    bpy.ops.object.join()
    parts[0].name = parts[0].data.name = name
face_obj = bpy.data.objects["Explorer face"]
kb = face_obj.data.shape_keys.key_blocks
moved_after = sum((a.co - b.co).length > 1e-5 for a, b in zip(kb["Basis"].data, kb["jawOpen"].data))
print("JOIN keys", [k.name for k in kb], "jaw verts", moved_before, "->", moved_after)
glb = output / "explorer-blockout.glb"
bpy.ops.export_scene.gltf(filepath=str(glb), export_format="GLB", export_animations=False, export_yup=True,
                          export_skins=True, export_morph=True)
print("EXPORT seconds", round(time.time() - T0, 1))

# ---------------------------------------------------------------- re-import the GLB and check it
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(glb))
arm = next(o for o in bpy.data.objects if o.type == "ARMATURE")
dev = max(((arm.matrix_world @ arm.data.bones[n].head_local) - h).length for n, (h, _p) in REST.items())
parents = all((arm.data.bones[n].parent.name if arm.data.bones[n].parent else None) == p
              for n, (_h, p) in REST.items())
print("CHECK bones", len(arm.data.bones), "of", len(REST), "max head drift", f"{dev:.2e}", "parents", parents)
total = 0
for o in bpy.data.objects:
    if o.type != "MESH" or not o.vertex_groups:   # skip the importer's bone-shape icosphere
        continue
    o.data.calc_loop_triangles()
    n = len(o.data.loop_triangles)
    total += n
    keys = [k.name for k in o.data.shape_keys.key_blocks] if o.data.shape_keys else []
    info = ""
    if "jawOpen" in keys:
        kb = o.data.shape_keys.key_blocks
        d = [(a.co - b.co).length for a, b in zip(kb[0].data, kb["jawOpen"].data)]
        info = f"jaw moved {sum(x > 1e-5 for x in d)} max {max(d):.4f} default {kb['jawOpen'].value}"
    print("CHECK mesh", o.name, "materials", len(o.data.materials), "tris", n, "groups", len(o.vertex_groups),
          "keys", keys, info)
print("CHECK total tris", total, "bytes", glb.stat().st_size, "seconds", round(time.time() - T0, 1))

# speech morph contract: moved vertices are head-rigid, lips and beard both move,
# and the jaw (closed and open) stays fixed in head space while the spine and neck bend.
from mathutils import Quaternion  # noqa: E402
face = next(o for o in bpy.data.objects if o.type == "MESH" and o.data.shape_keys)
kb = face.data.shape_keys.key_blocks
jaw_idx = [i for i, (a, b) in enumerate(zip(kb[0].data, kb["jawOpen"].data)) if (a.co - b.co).length > 1e-5]
names = {g.index: g.name for g in face.vertex_groups}
loose = sum(1 for i in jaw_idx if sum(g.weight for g in face.data.vertices[i].groups
                                      if names[g.group] == "head") < .999)
beard_moved = sum(1 for i in jaw_idx if (face.matrix_world @ kb[0].data[i].co).z < 1.575)
lip = max((a.co - b.co).length for a, b in ((kb[0].data[i], kb["jawOpen"].data[i]) for i in jaw_idx)
          if (face.matrix_world @ a.co).z > 1.62)
print("CHECK jawOpen verts", len(jaw_idx), "not head-rigid", loose, "below-chin beard verts moved", beard_moved,
      f"lip aperture {lip:.4f} m")
pose = {"spine_03": 12, "spine_05": 10, "neck_01": 22, "neck_02": 16, "head": -18}
for jaw in (0.0, 1.0):
    kb["jawOpen"].value = jaw
    for pb in arm.pose.bones:
        pb.rotation_mode = "QUATERNION"
        pb.rotation_quaternion = Quaternion()
    bpy.context.view_layer.update()
    deps = bpy.context.evaluated_depsgraph_get()
    rest = [face.matrix_world @ v.co for v in face.evaluated_get(deps).to_mesh().vertices]
    rest_head = arm.matrix_world @ arm.pose.bones["head"].matrix
    for bone, deg in pose.items():
        arm.pose.bones[bone].rotation_quaternion = Quaternion((1, 0, .3), math.radians(deg))
    bpy.context.view_layer.update()
    deps = bpy.context.evaluated_depsgraph_get()
    posed = [face.matrix_world @ v.co for v in face.evaluated_get(deps).to_mesh().vertices]
    back = (arm.matrix_world @ arm.pose.bones["head"].matrix) @ rest_head.inverted()
    back.invert()
    drift = max((back @ posed[i] - rest[i]).length for i in jaw_idx)
    print(f"CHECK posed spine/neck/head, jawOpen={jaw}: max jaw-vertex drift in head space {drift:.2e} m")
