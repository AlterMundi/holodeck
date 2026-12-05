"""Generate the hair-card texture (RGBA, alpha-clipped) for the explorer's wild hair.

    studio-python art/nicolas-avatar/hair_texture.py art/nicolas-avatar/textures/hair-strands.png

Four 128-px columns, each one lock seen flat: light silver, warm mid grey, dark root
grey and a thin wisp. Roots at the bottom (v = 0), tips at the top (v = 1).
Each lock has an opaque tapering core streaked along its length, fringe strands at
its edges and a tip split into pointed sub-locks. The solid core survives alpha
clipping and mipmapping at game distance, so the cards read as soft clumps
instead of shredded strands.
"""
import sys

import numpy as np
from PIL import Image

W, H, COL = 512, 1024, 128
rng = np.random.default_rng(11)
rgba = np.zeros((H, W, 4), np.float32)
TONES = [(.50, .48, .46), (.39, .37, .34), (.28, .26, .24), (.48, .46, .44)]
CORE = [.36, .36, .34, .16]          # core half-width at the root, as a share of the column


def smoothstep(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0, 1)
    return t * t * (3 - 2 * t)


xs = np.arange(COL, dtype=np.float32)
for col in range(4):
    x0 = col * COL
    tone = np.array(TONES[col])
    phase = rng.uniform(0, 6.28)
    streak_f = rng.uniform(.25, .45, 5)
    streak_p = rng.uniform(0, 6.28, 5)
    splits = int(rng.integers(3, 6))

    def centre(t):
        return COL / 2 + 6 * np.sin(t * 5 + phase) + 3 * np.sin(t * 11 + phase * 2)

    for row in range(H):
        t = 1 - row / (H - 1)                     # 0 root (bottom) .. 1 tip (top)
        cx = centre(t)
        w = COL * CORE[col] * (1 - .85 * t ** 1.4) + 1.5
        d = np.abs(xs - cx)
        rel = (xs - cx) / w
        if t > .62:                               # split tip: notches between pointed sub-locks
            k = smoothstep(.62, .95, t)
            notch = np.abs(np.sin((rel * .5 + .5) * np.pi * splits))
            w_eff = w * (1 - k * .75 * (1 - notch))
        else:
            w_eff = w
        a = 1 - smoothstep(w_eff - 1.2, w_eff + 1.2, d)
        streak = sum(np.sin(xs * f + p + t * 3) for f, p in zip(streak_f, streak_p)) / 5
        body = smoothstep(.3, 1, 1 - np.clip(np.abs(rel), 0, 1))
        shade = tone[None, :] * (1 + .16 * streak[:, None] - .10 * (1 - t) + .06 * body[:, None])
        rgba[row, x0:x0 + COL, :3] = np.where(a[:, None] > 0, shade, tone * .8)
        rgba[row, x0:x0 + COL, 3] = a
    for _ in range(22 if col < 3 else 10):        # fringe strands leaving the core edge
        t0 = rng.uniform(.05, .7)
        side = rng.choice((-1, 1))
        drift = rng.uniform(.15, .5) * side
        length = rng.uniform(.25, .5)
        width = rng.uniform(1.0, 1.8)
        for row in range(H):
            t = 1 - row / (H - 1)
            if not t0 <= t <= min(1, t0 + length):
                continue
            s = (t - t0) / length
            w = COL * CORE[col] * (1 - .85 * t ** 1.4)
            x = centre(t) + side * w * .85 + drift * COL * .35 * s ** 1.3
            a = np.clip(width * (1 - s * .7) + .5 - np.abs(xs - x), 0, 1)
            seg = rgba[row, x0:x0 + COL]
            seg[:, :3] = np.where(a[:, None] > seg[:, 3:4], tone * (1.05 - .1 * s), seg[:, :3])
            seg[:, 3] = np.maximum(seg[:, 3], a)
out = (np.clip(rgba, 0, 1) * 255).astype(np.uint8)
Image.fromarray(out, "RGBA").save(sys.argv[1])
print("hair texture", sys.argv[1], out.shape)
