"""Generate the explorer's embroidered teal cloth atlas (base colour + ORM).

    studio-python art/nicolas-avatar/cloth_texture.py art/nicolas-avatar/textures

Writes cloth-base.png and cloth-orm.png (1024 x 1024). Regions, each one mirrored
half of a panel with u = 0 at the centre seam / opening and u = 1 at the outer edge,
v = 0 at the bottom:
  top-left      vest chest panel: acanthus scrolls above, a laurel sprig below
  top-right     front skirt panel: laurel branch rising from the hem
  bottom-left   back skirt panel: centred hem ornament
  bottom-right  plain teal weave
The gold work is drawn as vector strokes (rendered by Inkscape) over a woven teal ground.
"""
import math
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
import svgwrite
from PIL import Image, ImageFilter

out = Path(sys.argv[1])
out.mkdir(parents=True, exist_ok=True)
S = 1024
H = 512
GOLD_HI, GOLD, GOLD_LO, OUTLINE = "#f3d79a", "#d9a952", "#9c6d2c", "#3f2c14"
rng = np.random.default_rng(5)


def region(ox, oy):
    """Map panel (u, v) in [0,1] to atlas pixels for the region whose top-left is (ox, oy)."""
    return lambda u, v: (ox + u * H, oy + (1 - v) * H)


def smooth_path(pts):
    d = f"M {pts[0][0]:.1f} {pts[0][1]:.1f} "
    for i in range(1, len(pts) - 1):
        mx, my = (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2
        d += f"Q {pts[i][0]:.1f} {pts[i][1]:.1f} {mx:.1f} {my:.1f} "
    d += f"L {pts[-1][0]:.1f} {pts[-1][1]:.1f}"
    return d


dwg = svgwrite.Drawing(size=(S, S))
grad = dwg.linearGradient(start=(0, 0), end=(0, 1), id="gold")
grad.add_stop_color(0, GOLD_HI)
grad.add_stop_color(.55, GOLD)
grad.add_stop_color(1, GOLD_LO)
dwg.defs.add(grad)
layer_out = dwg.add(dwg.g(id="outline"))
layer_gold = dwg.add(dwg.g(id="gold"))
layer_hi = dwg.add(dwg.g(id="highlight"))


def stroke(pts, width):
    d = smooth_path(pts)
    layer_out.add(dwg.path(d=d, fill="none", stroke=OUTLINE, stroke_width=width + 3.2, stroke_linecap="round",
                           stroke_linejoin="round", opacity=.85))
    layer_gold.add(dwg.path(d=d, fill="none", stroke="url(#gold)", stroke_width=width, stroke_linecap="round",
                            stroke_linejoin="round"))
    layer_hi.add(dwg.path(d=d, fill="none", stroke=GOLD_HI, stroke_width=max(.8, width * .28),
                          stroke_linecap="round", opacity=.7, transform="translate(-0.6,-0.8)"))


def leaf(cx, cy, ang, length, width):
    """Pointed leaf as a filled lens shape."""
    ca, sa = math.cos(ang), math.sin(ang)
    tip = (cx + ca * length, cy + sa * length)
    nx, ny = -sa * width, ca * width
    m1 = (cx + ca * length * .45 + nx, cy + sa * length * .45 + ny)
    m2 = (cx + ca * length * .45 - nx, cy + sa * length * .45 - ny)
    d = (f"M {cx:.1f} {cy:.1f} Q {m1[0]:.1f} {m1[1]:.1f} {tip[0]:.1f} {tip[1]:.1f} "
         f"Q {m2[0]:.1f} {m2[1]:.1f} {cx:.1f} {cy:.1f} Z")
    layer_out.add(dwg.path(d=d, fill=OUTLINE, stroke=OUTLINE, stroke_width=3, opacity=.85))
    layer_gold.add(dwg.path(d=d, fill="url(#gold)"))
    vein = smooth_path([(cx, cy), (cx + ca * length * .5, cy + sa * length * .5), tip])
    layer_hi.add(dwg.path(d=vein, fill="none", stroke=GOLD_LO, stroke_width=1.2, opacity=.8))


def spiral(cx, cy, r0, turns, ang0, sign=1, shrink=.22):
    pts = []
    n = int(40 * turns)
    for i in range(n + 1):
        t = i / n
        a = ang0 + sign * t * turns * math.tau
        r = r0 * (1 - t) ** .85 + r0 * shrink * t
        pts.append((cx + math.cos(a) * r, cy + math.sin(a) * r))
    return pts


def bez(p0, p1, p2, p3, n=24):
    pts = []
    for i in range(n + 1):
        t = i / n
        a, b, c, d = (1 - t) ** 3, 3 * t * (1 - t) ** 2, 3 * t * t * (1 - t), t ** 3
        pts.append((a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]))
    return pts


def laurel_branch(P, path, leaves, size, width=4.0):
    pts = [P(u, v) for u, v in path]
    stroke(pts, width)
    for k in range(1, leaves + 1):
        i = int((len(pts) - 1) * k / (leaves + 1))
        (x0, y0), (x1, y1) = pts[i], pts[min(i + 1, len(pts) - 1)]
        ang = math.atan2(y1 - y0, x1 - x0)
        s = size * (1 - .4 * k / leaves)
        for sgn in (1, -1):
            leaf(x0, y0, ang + sgn * .75, s, s * .32)
    (x0, y0), (x1, y1) = pts[-2], pts[-1]
    leaf(x1, y1, math.atan2(y1 - y0, x1 - x0), size * .6, size * .2)


def vine(P, u, v, ang, length, curl, depth, width, box, rnd):
    """A scrolling vine in panel space: curls into a spiral, sprouting alternating leaves and side vines."""
    steps = 48
    pts = []
    x, y, a = u, v, ang
    k = 0.0
    for i in range(steps + 1):
        t = i / steps
        pts.append(P(x, y))
        k = curl * (.8 + 16 * t ** 2.6)                # gentle start, tight spiral end
        a += k * length / steps
        x += math.cos(a) * length / steps
        y += math.sin(a) * length / steps
        if not (box[0] <= x <= box[1] and box[2] <= y <= box[3]):
            break
        if depth > 0 and i in (8, 16, 24, 31) and rnd.random() < .85:
            side = 1 if (i // 8) % 2 else -1
            vine(P, x, y, a + side * rnd.uniform(.8, 1.2), length * rnd.uniform(.38, .5), -side * abs(curl) * 1.3,
                 depth - 1, width * .72, box, rnd)
        if i % 6 == 3 and i < steps - 12:
            side = 1 if (i // 5) % 2 else -1
            px, py = P(x, y)
            # pixel-space direction: v grows upward, image y grows downward
            leaf(px, py, -(a + side * 1.0), H * length * .085 + 7, (H * length * .085 + 7) * .38)
    if len(pts) > 2:
        stroke(pts, width)


import random  # noqa: E402

# ---- vest chest panel (top-left)
P = region(0, 0)
r = random.Random(3)
box = (.10, .97, .05, .97)
vine(P, .14, .95, -.15, .95, -1.0, 1, 5.25, box, r)
vine(P, .14, .55, .25, .80, 1.0, 1, 4.50, box, r)
vine(P, .16, .10, .55, .70, -1.1, 1, 3.75, box, r)
stroke([P(.06, 0), P(.06, 1)], 8)                       # trim along the opening
stroke([P(0, .03), P(1, .03)], 5)                        # waist seam
# ---- front skirt panel (top-right)
P = region(H, 0)
r = random.Random(4)
box = (.09, .97, .10, .97)
vine(P, .12, .12, .95, 1.00, -.9, 1, 5.25, box, r)
vine(P, .50, .12, .40, .70, 1.0, 1, 4.12, box, r)
stroke([P(.05, 0), P(.05, 1)], 8)
stroke([P(0, .04), P(1, .04)], 9)                        # gold hem
stroke([P(0, .08), P(1, .08)], 3.5)
# ---- back skirt panel (bottom-left): centred hem ornament
P = region(0, H)
r = random.Random(6)
box = (.0, .93, .10, .60)
vine(P, .02, .12, .35, .75, -1.0, 1, 4.88, box, r)
vine(P, .02, .12, 1.45, .40, -1.3, 1, 4.12, box, r)
stroke([P(0, .04), P(1, .04)], 9)
stroke([P(0, .08), P(1, .08)], 3.5)
stroke([P(.97, 0), P(.97, 1)], 7)
# ---- plain region (bottom-right) carries only the weave

svg_path = Path(tempfile.mkdtemp()) / "embroidery.svg"
dwg.saveas(svg_path)
png_path = svg_path.with_suffix(".png")
subprocess.run(["inkscape", str(svg_path), "-o", str(png_path), "-w", str(S), "-h", str(S),
                "--export-background-opacity=0"], check=True, capture_output=True)
emb = np.asarray(Image.open(png_path).convert("RGBA"), np.float32) / 255

# woven teal ground with soft shading toward the panel edges
teal = np.array([.075, .27, .29])
yy, xx = np.mgrid[0:S, 0:S]
weave = (np.sin(xx * 1.9) * np.sin(yy * 1.9) * .5 + .5) * .05 + rng.normal(0, .015, (S, S))
blur = np.asarray(Image.fromarray((rng.random((S // 8, S // 8)) * 255).astype(np.uint8)).resize((S, S), Image.BICUBIC),
                  np.float32) / 255
ground = teal[None, None, :] * (0.92 + weave[..., None] + (blur[..., None] - .5) * .10)
a = emb[..., 3:4]
base = ground * (1 - a) + emb[..., :3] * a
# raised embroidery: a soft drop shadow on the cloth
shadow = np.asarray(Image.fromarray((emb[..., 3] * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(3)),
                    np.float32)[..., None] / 255
shadow = np.roll(np.roll(shadow, 2, 0), 2, 1)
base = base * (1 - .35 * shadow * (1 - a))
Image.fromarray((np.clip(base, 0, 1) * 255).astype(np.uint8), "RGB").save(out / "cloth-base.jpg", quality=88)
gold_mask = np.clip(a[..., 0] * 1.2, 0, 1)
orm = np.stack([np.ones((S, S)), .82 - .48 * gold_mask, .85 * gold_mask], -1)
Image.fromarray((orm * 255).astype(np.uint8), "RGB").save(out / "cloth-orm.png")
print("cloth texture", out / "cloth-base.jpg", out / "cloth-orm.png")
