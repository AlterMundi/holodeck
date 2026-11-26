# Nicolás's explorer

Nicolás selected the explorer in his three-view concept and supplied a private
likeness portrait. Use the smile, swept-back silver hair and tapered beard from
the portrait. Carry the split teal coat, bronze armour, gold embroidery, cyan
compass and two-nozzle pack from the concept. The original references stay in
the private conversation. See the [rig and expression contract](rig-contract.md).

## Authored explorer candidate

The Blender source in `explorer.py` builds the editable asset and browser
export. `review.py` renders four sheets from the saved model and GLB.

```sh
blender -b --python-exit-code 17 --python art/nicolas-avatar/explorer.py -- .state/nicolas-avatar-authored
blender -b .state/nicolas-avatar-authored/explorer-blockout.blend --python-exit-code 19 --python art/nicolas-avatar/review.py
node art/nicolas-avatar/check-rig.mjs .state/nicolas-avatar-authored/explorer-blockout.glb
```

The Opus 5.5 High candidate has a connected face with green-and-honey irises,
a resting smile and separate full smile and jaw shapes. Its fitted costume has
a split teal coat, gold stitching, bronze armour and a two-nozzle pack. Its
export is 722,732 bytes, 15,908 triangles and two skinned draws. It preserves
the 87 stock joints and world-space rest pose. The checking path confirmed
744 deforming speech vertices over the 670 motion-study samples, with at
least 22.93 mm peak displacement per sampled pose and exact neutral recovery.
The Blender contact sheets are draft review evidence. A second sheet applied
actual game poses to the final GLB beside Navegante at eight points in the
continuous route: walk, crouch, takeoff, glide, landing, wade, surface swim and
submersion. The authored sleeves and trousers keep a continuous silhouette
through those sampled bends. That comparison uses stock pose samples rendered
offline. The exact local GLB has SHA-256
`95362404846298f0943d4f93023f28d1dc7818ee69a2b401579dc62926fd87e8`.
Physical walking, crouch clearance, live speech and visibility to a second
authenticated visitor remain open before changing the playable appearance.

Use the authored candidate for the next Char Design iteration. Keep the
approved green-and-honey gaze and shared humanoid skeleton. Check the two
silhouettes in motion in the same world, then qualify face and garment
deformation in the actual runtime. The private likeness reference is only
for authoring and is outside the Blender export and repository.

## Proportions study

Run the supplied Blender entry point from the repository:

```sh
blender -b --python-exit-code 18 --python art/nicolas-avatar/blockout.py -- .state/nicolas-avatar-blockout
```

It writes one editable Blender scene and a batched GLB. The stock MML human
armature preserves existing pose compatibility. The stock surface is removed.
The blockout geometry and materials are authored here. The mesh mostly uses rigid
weights for proportions. The coat hems blend toward the thighs to study
movement clearance. The 87 joints keep the stock names, hierarchy and rest
transforms within 1 µm of translation. With the expression study, the export measures
12,016 triangles, thirteen skinned material draws and 580,304 bytes. It is a local study
and is not registered under the current player's appearance. Blender rendered the green-and-honey eyes and resting smile at
frontal, three-quarter and game-scale framing. Three.js loaded and sampled the current walk,
flight, boost and swim studies with their target bones. These are binding and
pose-sampling checks, not visual acceptance of the final movement.

Check a new GLB against the shipping armature and its motion studies:

```sh
node art/nicolas-avatar/check-rig.mjs .state/nicolas-avatar-blockout/explorer-blockout.glb --blockout
```

This checks joint hierarchy, relative bind matrices and stock rest transforms
in both joint-local and world coordinates,
loads the mesh in Three.js, and runs the same motion studies as the review room.
It also reports skinned draw count, triangle count and exported morph names.
Omit `--blockout` for an authored model. In each sampled frame, the
check inspects the actual jaw vertices in head space before and during
speech and after restoring the resting expression. It checks that the
jaw stays attached to the head, that the live mouth driver moves the
mesh and that every sampled vertex returns to its neutral position.
A temporary Blender fixture validated both paths: a working target moved
66 vertices while an identically named empty target was rejected.
The check uses CPU skinning. Verify the face, lips, beard and costume
visually on the rendered character.

For the visual articulation check, run the existing
[avatar motion route](../../tools/avatar-motion/sequence.mjs) with the
candidate's absolute GLB path. Use the matching Blender contact-sheet tool
to inspect its skinned costume beside Navegante. The proportions study has
been rendered at samples from walk, crouch, launch, glide, landing, wade,
surface swim and submersion. The short wade sample is taken early in the
actual shoreline crossing, before this route enters swimming. The attached
armour and pack follow the selected rig. The rigid segmented sleeves,
knees and coat panels are still study geometry, so the authored costume
needs the same review for continuous silhouettes and clearance. These
are offline renders of sampled game poses.

Develop the face from the resting smile with a separate expressive smile pose,
movable lids and a jaw that carries the beard. Sculpt eyes, cheeks and nose to read at
the ordinary game camera distance. Replace the blockout hair masses with
solid swept locks. Weight the coat across torso joints and give the tails
independent motion with thigh and boot clearance. Keep the armour and flight
pack on their rigid attachment bones. Bake detailed embroidery, grain and
metal variation into compact textures after the mesh and weights are stable.

Compare the actual explorer with the same contact and locomotion tests we
use for the existing human and Navegante. Verify crouch, walk, run, hover,
boost, swim, landing, speech and independent-view decoding on Normal and
Livianos. Compare the live companion's reported position skips against its
isolated gait separately in [#21](https://github.com/AlterMundi/holodeck/issues/21).
