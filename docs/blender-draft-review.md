# Blender drafts in Viewer and Matter

[Holodeck #4](https://github.com/AlterMundi/holodeck/issues/4) tracks the
existing Home editions and shared review. [#17](https://github.com/AlterMundi/holodeck/issues/17)
owns Matter inspection and [#24](https://github.com/AlterMundi/holodeck/issues/24)
owns the Character Design Room. These surfaces retain their existing room
entrances and access rules.

## One existing project

Select a validated Blender file, an explicit review-only collection in its
active scene, the exact frame, and the existing Viewer draft project. Use a
bounded, task-owned stage. The operator selects the Home ID, resource ref and
current draft version from the existing Home record. Select the current Matter
receiving configuration with the same resource already in one shelf. If a
currently published link exists, check that it pins an immutable older edition
before advancing the draft. Do not retarget that link.

```sh
python3 tools/publish-review-draft.py STAGE/gallery \
  --binding HOME_BINDING --matter-config RECEIVING_CONFIG \
  --id EXISTING_DRAFT_ID --expected-resource RESOURCE_HEX \
  --expected-version CURRENT_DRAFT_VERSION_HEX \
  --blender-scene SELECTED.blend --collection 'Review collection' \
  --scene-id stable-character-scene --frame 12 \
  --decision 'Selected Blender pose for draft review by the existing readers.' \
  --prepare-only
```

Use the existing operator's read-only copy of the receiving configuration when
the runtime file is only accessible to the service. A normalized static scene
JSON from the author can replace the `.blend` input and its collection/frame
arguments. Use explicit stable scene/part IDs. Once the edition and reader scope
are selected, omit `--prepare-only` to advance the same draft in one command.
The tool reuses Blender's background exporter, the installed Viewer builder,
and the existing Home writer. It requires an existing live-review artifact,
keeps its title, summary and individual readers, checks the expected predecessor
under the writer lock, and records an exact intent and receipt. No App entry,
new project, room grant, selectable avatar or stable published link is written.

The project stays discoverable through the existing permission-filtered catalog.
Matter resolves the configured resource to the current version for each admitted
reader and verifies the exact manifest and gallery. A historical pinned entry
keeps its prior version. The single stage remains within 16 MiB and retained
project history within 200 MiB. After a confirmed write, read back the immutable
files and catalog with an existing authorized reader. Retain the exact receipt
and clean up disposable stage bytes. If the writer outcome is uncertain, retain
the intent and reconcile Home before attempting another write. For rollback use
the prior immutable pin and the existing Home writer if the current draft
selection must be restored. Preserve both editions and their historical grants.

## Static review and motion review

The Blender export evaluates the mesh at the chosen frame. It writes
millimetres in Blender Z-up and groups triangles by object and material slot.
Matter converts to its existing metre/Y-up view. Identifiers remain stable
while object names and material slot indices remain stable. The static gallery
includes vertex positions, triangle indices and a flat base colour per part.
Images, UVs, normal and roughness maps, alpha and per-pixel materials are
outside that payload. An armature can contribute to the evaluated shape at the
selected frame. Bone transforms, skin weights, morph targets, joints and clips
are absent from the resulting static gallery. Views that need them must consume
the validated animated asset rather than infer them from the static mesh.

The next format extension would keep the static gallery as the fallback and add
a versioned, optional, same-edition media reference. That reference would pin a
bounded, self-contained GLB by checksum and a validated rig/clip index by exact
edition. Viewers could load the textured or animated representation only after
permission and digest checks. A compatibility check must cover material slots,
texture size, skin joints and actual animation channels before exposing motion
controls. Treat Blender as the authoring source and Character Studio as the
owner of exact pose review. Keep the existing #24 rig, clip edition, frame,
present/follow, notes, A2UI controls and room permissions intact. Matter can
consume a static inspection mode for the same draft without gaining character
or runtime avatar selection.

Keep both modes demand-loaded. Preserve the static gallery's 256-part and
300,000-triangle format ceilings. These are validation bounds, not Pi 5
performance budgets. Before enabling a textured or animated mode on Pi 5,
measure first useful frame, memory, frame time while orbiting, and clip
scrubbing against the existing Livianos review on the physical device. Keep
the current lighter path available and avoid loading both representations
for one inspection.

## Qualification and coordinated real trial

A local Blender 5.3 fixture froze frame 12 of an animated mesh, omitted
unselected geometry, built the three live-gallery files, and passed their
bytes into the existing Matter reader from a catalog fixture. The test
confirmed the expected position, colour, unchanged project identity, the
earlier archive checksum and catalog refusal without a session. It issued
no production write. The current Matter configuration has Guitar, Harmonic
Flow and Visor X shelves. No Explorer shelf is selected.

Char Design retains the Explorer v28 artifact and publication step. When it
reports the selected real resource, predecessor or new immutable edition,
and validation receipt, use that exact selection for the Matter shelf route.
If the resource is not on a shelf, extend the existing selection after
confirming the scope with its owner and follow the normal Holodeck DND
deployment route. With an admitted reader, open that version in the Viewer and
Matter, compare the resource/version plus one part, and verify the predecessor
pin, denied access and the existing #24 pose round trip. A fixture result does
not establish this real-edition acceptance.
