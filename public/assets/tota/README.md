# Tota table pieces

Served to the Tota table board (`src/tota-table-client.mjs`). Each file is
optional at runtime: the board checks it with a HEAD request and keeps its
primitive piece when it is missing. Releases pack the GLBs into
`runtime/art/assets/tota/*.glb.br` through `TOTA_ASSET_REVISIONS` in
`src/packed-art.mjs` (the same route as the other animated characters);
`hero-clips.json` is served as a plain public file.

| Path | Source | Notes |
| --- | --- | --- |
| `assets/tota/hero.glb` | Tota topic `art/hero/tota-hero-anim.glb` (sha256 0778dfcada8f…) | Muse hero on the explorer's 87-joint armature; contract clips idle, move, attack, cast_fireball, cast_stun, heal, hit, death, respawn, victory. Rebuild: `art/hero/run.sh`. |
| `assets/tota/hero-clips.json` | Tota topic `art/hero/clips.json` (sha256 2d36b360ce66…) | 30 fps; `eventFrame` per clip is where the board fires the slash, fireball, stun and heal effects. |
| `assets/tota/tower.glb` | Muse Nano `published/tota-piezas-home/torre.glb` | Decimated 92918 → 5000 faces, textures ≤ 1024 px. |
| `assets/tota/ancient.glb` | Muse Nano `published/tota-piezas-home/ancient.glb` | 4776 faces. |
| `assets/tota/creep.glb` | Muse Nano `published/tota-piezas-home/creep.glb` | 4902 → 2999 faces; drawn instanced and team-tinted. A rig on the Navegante armature comes later. |

The three pieces are rebuilt with
`blender -b --factory-startup -P art/pieces/build_pieces.py -- published/tota-piezas-home art/pieces`
in the Tota topic: meshes joined, decimated to a face budget, origin at the
base centre and 1 m tall (the board scales each kind). Generated for this
project with Muse 3D; copy the files again and update the digests in
`src/packed-art.mjs` when they change.
