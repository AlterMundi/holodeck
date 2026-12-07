# Holodeck environment art revamp

Nicolás selected three Gemini frames as the quality target. The outdoor
views place layered meadow, a readable path and a detailed home under
an open sky with distinct middle and distant silhouettes. The celestial
arc contributes color and scale above the horizon. The astral passage
has a luminous cyan and brass threshold. Review the full in-game
approach at eye height and the view from the first bend before using
an isolated material close-up to make a release decision.

## Current baseline and observed gaps

The initial art comparison used `476adaf02828`. It has authored vegetation near
the house, coarse scattered props beyond it, a seeded level-of-detail
torus, an Argentine solar clock, procedural clouds, a projected cosmic
panorama, and materials that already use radial lighting. The production
surface can look flat between nearby vegetation banks. The cosmic
panorama occupies more of the dusk frame than in the selected references.
The detailed house and local plants need a coherent foreground,
middle distance and horizon in the same moving shot.

A clean visual branch off that production source built a draft with
continuous ground shading and deterministic camera-neighborhood grass
tiles. Each tile uses canonical torus coordinates, a bounded candidate
count and retained seeds during camera movement. Close plants use root-
fixed vertex wind, small mid-distance tufts supplement the palette, and
distant slopes carry continuous material variation. The first Chromium
fixture loaded the new material at arrival and a remote tile without a
shader error. This was a functional software-rendered check. The first
remote sample was at the water and is unsuitable for an artistic meadow
comparison. Use the dry cave approach and overlook for traveled matches.

The branch also contains the team's initial portal and interface work.
The built-in image generator produced an original landscape plate with
an upright cyan/brass astrolabe portal in a dark interstellar field and
space for live text below. The 29,820-byte AVIF is a derivative of that
plate. DOM status follows the actual arrival state. CSS runs the visual
motion and reduced-motion alternative. The existing A2UI retry still
works and reverts to the browser control if WebGL is lost.

## Environment decisions

### Vegetation by distance

The [selected forest release](STATUS.md#november-26-character-table-water-depth-and-closed-doorway-clearance)
adds a broad, asymmetric evergreen crown beside the original narrow family.
Both use the same placed trees and preserve the selected family across
detail switches. The instance capacity is split by family and empty meshes
are hidden. Matched forest-edge, ground travel and flight checks cover the
inner arc. The open distance transitions and canopy lighting remain in
[biomes #25](https://github.com/AlterMundi/holodeck/issues/25).

Use the maintained analytic terrain for elevation, wetness, slope and
trail masks. Keep the foreground plants grounded on its actual surface
at both ends of each torus address seam. Group grass by wrapped tiles.
Use individual shapes, flowers and seed heads within silhouette range,
fewer crossing tufts and cooler color at middle distance, and color,
normal and roughness variation on the terrain farther out. Let wind
change the bent tips and their lighting while roots remain fixed. Avoid
height changes solely to improve the appearance of a grass patch.
Split new-cell preparation from draw calls and measure CPU upload spikes
while running and turning. Delay density increases until those costs
are measured. [GPU Gems virtual botany](https://developer.nvidia.com/gpugems/gpugems2/part-i-geometric-complexity/chapter-1-toward-photorealism-in-virtual-botany)

The torus already has streamed terrain tiles, seam coordination and
walkable collision. Apply gradual visual detail transitions within that
system. A clipmap is an option only if same-route measurements expose
a sustained geometry or update bottleneck. [Geometry clipmaps](https://hhoppe.com/proj/geomclipmap/)

The current open field keeps separate near and far instance batches. It
caches deterministic plant samples by wrapped tile but rewrites the instance
matrices and colors for the whole visible neighborhood when the field cell
changes. The authored meadow banks already maintain bounded per-cell batches.
Measure a running crossing and a low flight first, logging instance uploads,
draw count and GPU time. If the whole-neighborhood upload is visible in frame
pacing, try reusing bounded tile buffers and updating only entering tiles.
Compare the extra draw calls with the CPU work saved. Keep opaque blade
geometry and shader wind for the near field. Use simplified middle-distance
tufts and match their root tint and lighting to distant ground coverage.
Compare Normal and Livianos on the same route before increasing density.
Instance counts and distance fade ranges are tuning outputs of that comparison.

#### Branchlets in nearby pine crowns (local draft)

Candidate `2f857516e807` from `81b7210` splits the nearby and middle
whorls into staggered branchlets, with quieter stems and tip-to-root
colour. The same instancing, root positions and distant canopy tiers
remain. The trees use no new asset requests.

A same-camera upward view on one RTX 2060 opened more sky between the
leaves. A fixed blue-channel proxy in the upper 450 rows rose from
22.6% to 35.8% of the image at noon. It estimates relative openness
for this particular view. A 6.50 m walk and matched dusk view passed.
The scene used 106 draws in both versions and 527,342 versus 505,818
triangles at an 850×552 buffer. Median animation frame interval was
16.7 ms in both. The closest branchlets still read as occasional flat
triangles. The draft remains local for refinement and a subsequent
check of the silhouette while crossing detail transitions.

The next local archive `11fc02fe5faa` (`f38df5a`) connects the stem of
broad pines to their leaning branch hubs. A targeted noon/dusk view
looking up into a broad pine and a 6.56 m walk passed on the same RTX
2060. That camera differs from the first pair. The focused test also
checks that the stem ring crosses an upper whorl hub. Both archives
remain drafts.

#### Installed pine needle and crown trial

Protected `7cb8c7170403` (`faa812f`) uses the connected branchlets and
a small locally generated, mipmapped needle chart on nearby trees. The
opaque cutout is removed as the projected detail becomes too small.
Bark and distant tree materials keep their own appearance. The one
128×128 two-channel texture is allocated on first material use, with
no asset request.

The selected broad crown was compared at noon and dusk on one RTX
2060. The camera showed needle-shaped edges where the earlier draft
had flat foliage. The previous geometric draft and the new chart
both showed 92 draws and 495,535 triangles at the matched 850×552
view. A separate real keyboard run moved the same tree from 11.99 m in
the near batch to 43.66 m in the middle batch without losing its
root. That verifies selection continuity, with visual transition
quality and lightweight cost still available for later review.
The protected runtime read matched 14 state files, terrain worker,
server and room art. Immediate rollback is `de01619ab41c`.

#### Rooted pine shade trial

Protected `0475d40c6496` (`0d06e21`) shares a single locally generated
256×256 shade map between the terrain and the base of nearby vegetation.
It follows the authored pine roots through detail tiers. The existing
daylight input reduces the shade after dark. The map adds no asset request
or shadow draw pass. This trial darkens the ground immediately under the
pines with a soft edge. It models local canopy cover, whose shape stays
fixed as the sun moves.

The exact packaged candidate was walked 6.44 m on one RTX 2060. Matched woodland
poses at noon and dusk retained 135 draws and 545,590 triangles at an
850×552 buffer. Frame-interval p95 was 16.7 ms at noon and 16.8 ms at
dusk. GPU timings were unavailable. The first-pass goal is soft contact
between the grass and ground. The next art comparison should check
patches of needle litter and short understory between trunks while
keeping the meadow approach continuous.

The protected package read matched the served client and terrain worker,
server, room art and 11 state files. The remaining files reflected a
completed facade edit and live observation changes during the window.
Immediate rollback is `d4aebd19a991`, which includes the touch jump fix.
Fable recommended the shared rooted map. Two Opus art review invocations
expired without a verdict.

#### Pine litter and breaks in the grass

Package `8f3cfee9adf7` (`c9998d7`) gives the western pines warm earth
and a filtered pattern of dry needles, with irregular edges. Grass keeps
its same candidate roots and grows shorter and sparser in deep litter.
The two existing sampled textures each pack grass or shade with a second
litter channel, adding 80 KiB of base texture data. The scene adds no
texture requests or geometry batches.

One RTX 2060 ran matched noon and dusk views with both profiles at an
850×552 buffer. Normal retained 135 draws and went from 545,590 to
544,755 triangles. Lightweight retained 97 draws and went from 324,043
to 323,815 triangles. Frame-interval p95 was between 16.7 and 16.8 ms
and was limited by presentation rate. The candidate walked 6.55 m in
Normal and 6.61 m in Lightweight. A fast transition past the grass fade,
the Pi 5 and the paired human's acceptance remain open.

#### Western pine bark trial

Package `17fc3bed2bc0` (`450608b`) adds staggered bark plates, warm
fiber and narrow cracks to the existing stems. Smooth radial normals
give the bark a continuous lighting surface. Silhouette geometry and
trunk collisions keep their existing shapes. A local 128×128, 64 KiB
base texture is generated once and shared across the rendered stem
tiers. The unwrapped derivatives filter the map and fade both tint and
relief as the detail gets smaller on screen.

One physical RTX 2060 walked 6.56 m in Normal and 6.61 m in Lightweight.
Matched noon and dusk poses at 850×552 kept 135 draws and 544,755
triangles in Normal and 97 draws and 323,815 triangles in Lightweight.
Frame-interval p95 was 16.7–16.8 ms at the presentation cap. Fable
identified grazing motion as the next useful check. The matched moving
poses exercise filtering over a short sweep. A subsequent dusk pass loaded exact protected client bytes in a loopback
fixture on the same physical RTX 2060. The controlled camera swept
about 170° around a trunk from 2.25 m. Browser keyboard input then drove
an outbound run of 47.51 m in Normal and 45.84 m in Lightweight, followed
by a walk back. The tracked pine appeared in one tier at all 18/17
outbound and 25 return samples. The tracked tuft switched to the outer
batch in Normal, left both batches and returned. Lightweight used the
outer batch throughout its visible portion. The maximum recorded rAF
interval was 16.8 ms on both profiles at 1000×650 CSS pixels and DPR 1.
These samples establish geometry selection and presentation cadence.
A frame-resolved visual check for shimmer, Pi 5 and paired-human
acceptance remain open.

#### Western woodland spur material

The return from the pine trial crosses an existing grass-free trail
segment whose vertex tint reads green from player height. Protected package
`fae6c8604b6f` (`87835aa`) follows that segment with dry dirt and
a soft verge in the existing terrain material. The fragment mask
matches `terrainTrail` in the bounded test region. A numerical mirror
matched it at 14,016 positions. The first implementation changed the
motion-study edition hashes through a shared numerical module. The
renderer-only version preserved the worker, server and motion catalog
bytes alongside the route geometry and planting rules.

Matched noon and dusk views at the spur used 148 draws and 356,835
triangles on one physical RTX 2060 at 850×552, before and after. The
visible result is qualified in Normal on that device. In Lightweight,
a physical Raspberry Pi 5 with Chromium 154 and Broadcom V3D ran both
archive clients at the same dusk pose. Browser response bytes matched
the corresponding stages. The current terrain program linked and
included the western spur shader. Matched frames show the dirt strip
through the center and foreground. Both runs submitted 82 draws and
215,199 triangles at 512×332. Across 164 moving-camera frame intervals
each, median was 16.7 ms and p95 was 33.4 ms, with no interval above
50 ms. A separate keyboard step walked 6.38 m on the current archive.

The board was 67.0→76.3 °C for the preceding run and 74.1→78.5 °C for
the current run. Neither endpoint reported a current throttle flag.
The headless loopback fixture measures presentation cadence, with no
available GPU timer samples or production login. The unmatched initial
temperature and one pass per build limit the performance comparison.
The material pass covers the western grove segment. A sustained
thermal run, the rest of the spur and participant acceptance remain
open.

#### Dry coastal spur and inner lookout trial

[Draft #200](https://github.com/AlterMundi/holodeck/pull/200) carries the
worn route from the western grove onto the dry approach to the water and
the climb on the other bank. The terrain evaluates the same toroidal track
used by the existing vegetation and map. Mineral soil and a bounded cool
skylight fill give the route a readable value difference. The colour change
fades into the existing wet strip and stops above the waterline. This is one terrain material with no new maps,
buffers, placements, collision or draw passes.

Matched day and night captures cover the ridge, near bank, opposite bank
and lookout on Pi 5 V3D. At the opposite bank by night, sampled trail
lightness minus the two adjacent patches rose from 2.7 to 14.6 CIE L* in
Livianos and from 3.4 to 15.7 in Normal. At the lookout it rose from
1.7 to 10.8 and from −2.4 to 6.2, respectively. The near waterline
has a smaller separation. Stable night poses retained matching draw
and triangle counts. One early Normal daylight sample arrived while
terrain was still streaming and is excluded from that comparison.

Each profile walked about 12 m through the ridge at night. Livianos
p95 was 36.2 ms before and 35.8 ms with the candidate. Normal was
83.0 and 89.5 ms. The Pi reported current thermal flags at the end of
all four runs and the starting temperatures differed. A shorter repeat in
Normal measured 69.8 ms for the baseline and 109.1 ms for the trial. Its
starting temperatures were 77.7 °C and 81.0 °C. Only the trial reported a
current thermal flag at the end of this repeat. These short walks leave
Normal throughput unresolved and the trial stays unpromoted.

The reconstructed baseline client matched the served package byte for
byte before applying the terrain patch. The trial stays out of production
during the separate Moia Trek integration. No change of audience, world
state or installed rollback was made by the trial.

The follow-up keeps the fine spur calculation and rejects fragments
outside a conservative 11 m band first. The band uses the double-angle
identity in the upper half of the torus and allows for both track endpoints,
the existing 3.6 m radius, and conversion to world longitude. The bound
was 9.765 m and a dense numerical probe covered 89,945 positions. WebGL on
physical Pi 5 V3D evaluated 109,610 positions, including 60,863 visible
mask values, with zero differences. In Livianos, both camera poses
matched exactly and two path-only night crops were pixel-identical to the
first guard trial. The packaged follow-up completed the night walk at
35.5 ms p95 with the same 87 draw calls.

Automatic Normal varied the drawing buffer across runs. Stock measured
55.2 ms p95 at 475 × 319 on entry. The optimized draft measured 66.7 ms
p95 at 578 × 387 on entry. Treat those samples as observations of
adaptive graphics, rather than a comparison of the shader at the same
rendering resolution. The exact follow-up archive `c43af3babefa` changes
only the browser bundle and its manifest against protected
`3f5f95541f42`.

A separate Normal fixture fixed the drawing buffer at 374 × 250
throughout both 12 m walks. Both starts were 74.9 °C, both returned no
current throttle flag and both ended the sample at 165 draw calls. With
stock and the guarded trial, median frame intervals were 36.1 and
32.4 ms, and p95 was 66.7 and 49.9 ms. A reduced fixed buffer makes the
pair comparable but does not establish sustained throughput at the
default adaptive resolution or show what independently signed-in
visitors see.

The sustained adaptive Normal trial used the exact protected and guarded
archives on one physical Pi 5. Keyboard travel climbed from the opposite
bank toward the lookout, turned and returned without repositioning.
All four walks covered about 153 m and stayed within 3 cm of the track
center. The endpoints and steering policy were the same. The table summarizes only
moving frames after the entry warm-up and excludes the pause at the turn.

| Order | Build | Start °C | Move s | Buffer during motion | Median / p95 / p99 ms |
| --- | --- | ---: | ---: | --- | --- |
| 1 | Protected | 72.2 | 32.6 | 374 × 250 throughout | 29.0 / 48.3 / 62.8 |
| 2 | Guarded | 74.9 | 29.0 | 475 × 319 for 5.1 s, then 374 × 250 | 36.8 / 62.1 / 84.3 |
| 3 | Guarded | 76.0 | 29.1 | 475 × 319 for 0.5 s, then 374 × 250 | 35.9 / 63.9 / 89.5 |
| 4 | Protected | 74.9 | 28.8 | 374 × 250 throughout | 36.1 / 62.2 / 89.4 |

A sensor sampled temperature and current flags every two seconds using
the Pi clock. The host bracketed the Pi clock during the run. All four
walks reached 85.35 °C and registered current limit flags. At the two
74.9 °C starts (runs 2 and 4), p95 was nearly equal. The guarded run used
about 11% more pixels on average over time, while its slowest 1% averaged
128.2 ms against 104.1 ms on stock. Starting temperature alone does not
match the thermal history or the scaler's pre-walk state. These are adaptive
results under thermal load, separate from the fixed-buffer test. They
leave sustained performance without thermal limits and independent
participant acceptance open. The draft remains undeployed.

The [dry spur release](STATUS.md#dry-spur-readability--2026-12-06)
subsequently qualified the bounded material change against the protected
shore-contact build. The comparisons below retain their original trial
baselines and thermal conditions.

The refreshed draft archive `cd1eefbcbd23` starts from protected
`a07f694cdaf4` and retains its Settings recovery. Only the browser bundle
and its manifest entry change. The earlier near-bank frame was 5.6 m above
the first water level crossing and aimed toward the lake. New camera cuts
look down and across the bank, then back uphill. In an oblique Pi 5 V3D
Livianos night frame, mean CIE L* in a dry-path patch rose from 6.32 to
13.61. Nearby grass and water patches changed by 0.03 and 0.12 L*,
respectively. In the corresponding day frame the dry patch changed from
56.31 to 55.17 L*. These are matched screen crops, not a luminance
measurement of the entire bank. The camera positions, 374 × 250 drawing
buffer and 78 draw calls matched at the oblique comparison. Software
Chromium reproduced the local change. A separate registered western
grove view in software Chromium kept its 100 × 26 path crop pixel
identical in day and night. This checks one grove view alongside the
existing physical mask comparison across both corridors.

A separate day/night view on software Chromium and Pi 5 V3D Normal looks
downhill from 1.65 m above water at the transition itself. The dry earth
fades into the existing dark wet band. This checks the first crossing
at both times of day. The Pi reached thermal limits in these captures,
so the new comparison qualifies visual evidence only. The draft remains
provisional pending a sustained Normal comparison without thermal limits
and independent visitor validation.

A follow-up on the same protected and draft packages kept the Pi 5's
selected fanless 1.5 GHz profile. Browser lifecycle freeze alone left the
renderer active. Suspending the fixture compositor and parking its tab
lowered V3D to 500 MHz and let the prepared scene cool. The protected run
resumed at 76.55 °C without current limit flags, then covered 153.08 m
at 374 × 250 with no scaler transitions. The first current soft
temperature limit was sampled 9.91 s into the walk. It reached 84.8 °C.
Samples were at roughly 2 s intervals, so transient flags between samples
remain possible.

The draft did not meet the same initial cooldown criterion within the
bounded run. There is no matched new frame-time pair. Keep the earlier
fixed-buffer evidence separate. Sustained Normal qualification needs a
physical run under adequate cooling, with both packages coming from the
same graphics and thermal state. The measured fanless profile is retained.

### Air and light

Link the horizon, the terrain's distant color and the low-angle sun.
Start with height- and distance-dependent transmittance on each body's
existing radial frame. Keep the panorama recognizable through clear air
and restore more of its color at dusk with the same solar clock.
For clouds, use the lit edge and underbody to read volume at grazing
angles. Compare the existing low-cost directional field with a lookup
texture for atmospheric transmittance before considering per-pixel
volumetric integration. [Hillaire, scalable atmosphere rendering](https://sebh.github.io/publications/egsr2020.pdf)

Keep materials physically legible with roughness variation, ground
contact and sky bounce. Compare the existing house silhouette with
the selected concept at the same camera height. Prioritize masonry
relief, trim around openings, warm window light and the threshold.
Use selective emission around windows, the robot visor and the tabletop.
For composited landscape or facade details, evaluate meshes, image
cards or splats against equal views, motion parallax, package size and
light response. Use physical geometry wherever visitors can cross or
touch a surface.

### Surface contacts

When objects meet terrain or other objects, make the contact read as part of
the scene. This applies indoors and outdoors, including architectural joins
and the waterline. Preserve crisp edges where the construction or material
calls for them, and give the actual joint believable support and lighting.

Choose the treatment that fits the materials. Seat rocks into uneven ground,
vary their base silhouette, and continue local grit, soil or vegetation at the
foot. Use local contact shadow or baked occlusion where it helps show weight.
Use a bevel, a fitted joint or material trim where two built surfaces meet.
At wet edges, let depth, wetness and transparency carry the transition.
Keep collision aligned with the visible solid surface.

Review at eye height from both sides that visitors can reach and while moving
past the object. Check daylight and dusk or night, where a dark terrain can
hide sparse ground cover and leave an abrupt seam. Keep the matched view in
the environment review evidence when resolving a reported example.

### Curved woodland fronds

Source `5cc90a2` gives the existing ferns irregular arching ribs,
staggered pinnae and colour that rises from a cool core to lighter tips.
The mesh uses 195 opaque triangles per fern with the existing instanced
draw and existing roots in both graphics profiles. It adds no assets
and changes no collision. Fable recommended curved crowns, notched
outlines and a folded leaflet. Opus verified the winding and triangle
count against the final function.

One RTX 2060 browser compared the exact same fern and woodland walk
at Argentine noon and dusk. Normal and Lightweight both held 16.7 ms
median and 16.7–16.8 ms p95 at 850×552, with the same respective draw
counts of 135 and 97. Both completed a controlled keyboard walk. The
suite passed 492 tests with two skips. Participant and additional
device checks remain open. This is a local foliage improvement within
the wider meadow and woodland work.

### Planted cave exit

Source `2349c0b` gives the outlet a larger uphill belt of rooted grass,
a shorter belt on the other side and a lightly worn centre tread. The
existing instanced meadow supplies the blades. A generated 8 KiB mask
drives plants and filtered ground colour from the same toroidal field.
Normal and Lightweight keep the same added candidate indices, while
Lightweight uses the cheaper four-blade geometry. The reserve is bounded
by the number of cells that can intersect the outlet. The terrain worker,
cave geometry, gameplay and collisions remain byte-identical.

Matched browser screenshots on one RTX 2060 covered noon and dusk in
both profiles at 850×552. Median frame intervals stayed at 16.7 ms
and p95 stayed at 16.7–16.8 ms with 101 draws in Normal and 89 in
Lightweight. Compared with the preceding exit build, added plants
accounted for 3,140 scene triangles in Normal and 1,428 in Lightweight.
A walk near the exit passed in each profile. The full suite passed
492 tests with two skips. A focused clearance test checked the planted
roots against the existing shared
rock surface and verified a clear tread through the middle. Opus
identified an overlap between the tread and ground shading and a
hard-coded shader bound. The final build reduces meadow shading
in the tread and computes the bound from the outlet coordinates.
Independent signed-in visits and multi-device optimization remain open.

### Recessed cave mouths

Source `24319c7` shortens and buries the protruding low exterior feet at
both cave mouths. The unequal setbacks fade out along the cave and below
the shoulders of each arch. The roof, inner shell, crown mesh and index
topology match the preceding build. The visible exterior shell remains
the collider. A focused geometry check keeps a minimum spacing between
successive outer sections. In this build the closest pair stays about
0.66 m apart along the ring, over half the nominal spacing. The shell
keeps 2,368 triangles and the existing roof landing cases pass.

One physical RTX 2060 rendered matched arrival and exit views at
Argentine noon and dusk. The exit matched in Normal and Lightweight.
Both profiles completed an ordinary keyboard walk from the arrival
entrance through the chambers to beyond the exit, with pose readback
along the passage. The frame median stayed 16.7 ms and p95 16.7–16.8 ms
at 850×552. Respective exit views matched 101 and 89 draws. The
suite passed 491 tests with two skips. Fable informed the asymmetry and
feathered setback. Opus flagged the risk of compressed sections,
which the new geometry test covers.

The arrival-side point no longer projects as far onto the trail.
The exit has shorter feet and still needs better ground cover to tie
them to its uphill meadow. Independent signed-in visits remain open.
[Receiving selection](STATUS.md#november-26--recessed-cave-mouths).

### Weathered cave footing

`58cbd62` uses radial clearance in metres to wear the existing arch and
crown where they meet the seeded ground. Rock grain breaks up dampness
and patina along exposed feet. The interior has narrower dry soil
color and softer contact shade. The same 2,368 shell and 624 crown
triangles serve rendering and collision, with byte-identical positions
and indices. No new asset, draw pass or terrain worker changes.

On one physical RTX 2060, the exact candidate was compared against
`fae6c8604b6f` from the same eye-height arrival view at Argentine noon
and dusk in both graphics profiles. An ordinary keyboard walk near
the entrance moved 6.39 m in Normal and 6.50 m in Lightweight. At
850×552, frame intervals were 16.7 ms median and 16.7–16.8 ms p95
in the matched runs. Both packages used 131 scene draws in Normal
and 95 in Lightweight. These were short controlled browser runs.
First-approach shader latency, the far-mouth visual view and independent
signed-in visits remain unmeasured for this package.

The exposed feet read darker and less uniform up close. The projecting
corner still has a sharp silhouette. Shaping that outline and
continuing grit or vegetation into the foot would address the remaining
edge. Fable recommended varying the clearance by patch and keeping
the interior dry. Opus identified the shader cache and interior
wetness issues, which were fixed before the final browser comparison.
The suite passed 490 tests with two skips.
[Receiving selection](STATUS.md#november-26--weathered-cave-footing).

### Weathered meadow stones (local candidate)

Source `f236dc8`, archive `9dcfeec3efe5`, gives the existing instanced
meadow stones world-space mineral grain with a darker foot and an
irregular moss transition. The existing terrain positions, scale and
opaque draw stay in place. The stone shader uses the same noise as
the cave and stonework. The new contact height is radial and measured
in metres from the seeded root.

The same boulder was compared at noon and dusk on an RTX 2060 using the
active woodland build as baseline. The surface and foot now read with
more tonal variation. The faceted outline and some blades passing into
the stone are still visible. The 6.51 m walk passed with no browser
errors. Both versions gave 163 draws, 586,370 triangles and a 16.7 ms
median animation-frame interval at an 850×552 draw buffer. The candidate
remains local. It adds no external assets.

### Installed meadow stone and grass contact trial

Protected `de01619ab41c` (`3cc63b3)) adds a worn, irregular outline to
the same rooted stones. Ground cover uses an oriented approximation of
each rock's footprint to taper blades near the base. A broad first
taper made the rock look surrounded by bare turf. The installed pass
uses a 0.29 m taper to make the transition smaller. Some contact on
steep surfaces and next to authored plant banks can still need work.

The forest-edge pose and a 6.51 m walk passed in Chromium on an RTX 2060.
Both matched cameras recorded 163 draws and a 16.7 ms median frame
interval at 850×552. The measured triangle count changed from 586,370
to 590,354. Both profiles use the same stone roots. The lightweight
cost and live player feedback are still to be checked. The protected
receiver matched 14 state files, server, other room art and terrain
worker. The immediate rollback is `edc4063a617a`.

### Cosmic sky reflected in water

The November 26 water reference calls for a broken ribbon of amber and
magenta following the planet, dark blue water outside that ribbon, a softer
distant shoreline, and readable silhouettes where the characters meet water.
The reference is an art target. Use the actual coast and sky orientation in
the comparison.

Start with the current water tiles, layered wave normals, Fresnel and
depth-based shore transmission. Share the existing cosmic panorama and its
daylight attenuation with the water shader. Sample it using the wave-perturbed
reflection direction in world space, with the same radial horizon and underwater
fade. Keep the reflected planet narrow enough to read against dark water.
Compare the scene at eye level, in the shallows, underwater, and from flight.
Check that the reflected planet follows camera motion and stays aligned across
tile seams, and that the coast reads at day and dusk.

Use existing light and haze controls for soft character contour light and
distant relief. Try localized ripples and shading at the avatar waterline.
Keep the HUD outside world effects. The shared panorama adds no new download
or second scene render. Measure first visible frame and GPU frame time on
Normal and Livianos. Consider a bounded local reflection target only if
reflections of nearby characters or rocks still matter after that trial.
A global planar mirror assumes flat water, while the world's up direction
changes around the torus. Review bloom as a separate optional effect.

### Visual review follow-up

The independent Astra High review checked the estate previsualization,
captured Holodeck coast and woodland views, and the current rendering path.
It assessed Gemini's water and foliage recommendations from retained text.
Both profiles should preserve the scene's composition and depth cues.
Normal can add selective close detail where Livianos uses simpler shapes.

Claude Code Fable 5.2 High inspected the estate previsualization and the
terrain, sky, field and meadow-bank sources. Its alternative first water
trial is a directional glint from the planet's position, angular size and
palette, broadened by wave slope. Compare that with the shared panorama
sample at the same coast and solar time. Choose the simplest variant that
keeps the visible planet and reflection aligned and avoids shimmer. The
estate and water studies show different skies. Use one in-game sky for each
matched comparison, with a common directional reference for sky, water and
character lighting.

Fable also proposed feeding the same localized lantern falloff into the
terrain path and nearby plant tint. Try that against the current lighting
at a fixed player-height view. Evaluate present-view depth and soft shadow
separately from the prior depth-of-field cost. Reserve further passes for
specific measured gaps.

Qualify water in a lateral shoreline turn, shallows crossing and short
flight. The planet's reflection must move with view direction, retain dark
gaps between glints and stay coherent across tile edges. Check character
readability against the reflective band and check the same view with bloom
disabled. For foliage, prefer shaded understory clusters, overlapping
uneven crowns and readable clearings. Compare one passage from an open
clearing into the trees and one near-ground flight. Track density jumps,
alpha-edge shimmer, instance uploads and GPU time. Use the same internal
render size and clock in each baseline and candidate. Keep phone validation
distinct from Pi 5 Livianos and RTX 2060 Normal measurements.

### Background depth of field

Try an optional exterior mode that keeps the avatar, nearby path and
interaction targets sharp. Increase blur gently over a range of metres
behind the subject. Keep the HUD and text outside the effect. Preserve
the current direct render in Livianos and when the option is off.

The pinned MML composer draws the world, clears depth, then draws its
overlay scene. Holodeck draws its A2UI HUD afterward. Prototype at the
world draw boundary, using the world's color and depth from the same
render. Test a bounded, depth-aware blur at reduced resolution before
considering the stock Three.js BokehPass, which renders a separate depth
pass. Qualified integration still needs a supported world-draw hook.
Check that foreground grass and avatar edges stay clean and that shallow
transparent water does not inherit an implausible blur from the seabed.
Compare matched renders at zero blur for color and antialiasing, then
measure GPU cost and frame pacing while turning and flying at dusk.
[Three.js BokehPass](https://threejs.org/docs/pages/BokehPass.html)

The first local prototype captured half-float color and depth during
the normal world draw and added one fullscreen triangle. It softened
the distant shore but carried stale arrival geometry into later camera
positions, including underwater. This candidate was withheld. On Pi 5
Livianos with the preview requested, the fallback matched the direct
path's draw, triangle and texture counts at the same render size. RTX
timings used different adaptive resolutions and do not establish a
matched GPU cost.

The next candidate, `fdea015`, clears color and depth in its private target
before each world draw. Both desktop RTX with MSAA and software Chromium
without it confirmed the renderer has auto-clear disabled. The corrected
shore and underwater captures no longer show previous arrival geometry.
In a dusk coastal crop the sky and hill soften while nearby characters
and A2UI remain readable. A controlled Pi 5 night run with the preview
requested stayed on the lightweight direct path, with 22 textures and
16.7 ms frame p95 in that short sample.

An exact candidate run pinned both RTX buffers to 900 × 555 and compared
90 flight frames at the same view. GPU median went from 3.11 to 13.68 ms
and p95 from 10.60 to 16.20 ms. Frame p95 was 16.8 and 16.7 ms. The GPU
numbers include the existing world and overlay draws. The trial is
single-visitor and short, but this leaves too little GPU headroom for
Normal. Keep the direct release. Isolate the multisampled capture cost
from the blur kernel, and evaluate a lower-resolution effect against
foreground edges and shore transparency before promoting a candidate.

## Installed vertex colours for the arrival meadow

Protected package `a051266d693e` serves source `3c5f6a6`. The immediate
rollback is `62442e1a268b`. Earlier fragment-swath pilots stayed in trial
after their thermal comparison was inconclusive. The selected version
stores a broad, periodic colour field in the RGB stream already built by
the terrain worker, within 76 metres of arrival. It keeps the worn trail
and shore masks and interpolates the local field over the existing
coarse-to-fine chords on both axes. The shader, texture inventory and
vertex payload shape are unchanged.

Matched noon, dusk and night poses in physical Pi 5 Normal (336 × 240
buffer) and Livianos (264 × 189) retained 142 / 80 draws and
329,205 / 159,030 triangles. The daylight meadow crop changed by a mean
2.7 / 3.1 RGB steps of 255; a wall crop was pixel-identical at all
three clocks. Livianos measured about 16.7–16.8 ms p95 in the exact
installed build. The Normal render timings ran at different physical
temperatures with active throttle in the trial. Treat those as render
checks, without a frame-speed comparison.

Separate ABBA/BAAB trials used the exact two terrain workers in a single
physical Pi Chromium instance, without running a 3D scene. Eight
batches per worker and profile measured turnaround and transfer over
the arrival tiles. Batch median was 173.6 → 158.6 ms (64 tiles) and
384.9 → 387.1 ms (112 tiles). Batch p95 was 180.5 → 175.9 ms and
408.2 → 398.8 ms, respectively. Board telemetry began at 75.7 °C and
ended at 78.5 °C, with historical flags only at those readings.
Mesh positions, normals, indices and water arrays were byte-identical in
the separate deterministic terrain comparison.

The two controlled visitors saw the same doorway coordinate and the
Livianos visitor requested zero Sand3D assets. The published Character
catalog stayed byte-identical after an exact 670-pose and chapter
comparison. Fable 5.2 High informed the worker design; Opus 5.5 High
review prompted finite and exact two-axis edge tests. 483 automated
tests passed with two optional skips. Installed server, client, worker,
room art and protected serving checks matched. Thirteen state files
matched by hash. The room journal recorded presence events during the
cut and retained its durable content across the adjacent saves.
Independent participant acceptance and a controlled Normal frame-time
comparison remain open.

## Continuous short cover on the western meadow

Trial `98f37f24b9c1` replaces the three isolated low-grass drifts with
adjacent 9 m tiles on the existing route from the arrival trail toward the
western pines. Each tile grows from deterministic jittered roots. Low leaves
thin toward the shore and trail, and sink into the ground as distance
increases. Tiles are generated near the player without an asset download.
The meadow banks and taller vegetation provide contrast above the low layer.

One RTX 2060 browser reached the exterior, rendered the daylight view and
completed a 7 m walk. The close view showed a more connected foreground.
Gaps remain farther up the slope and the coverage is limited to the west
side of the trail. The closer shapes still read as angular blades. This is
provisional pending player feedback. Device optimization follows approval.

### Finer blades and middle-distance colour (local candidate)

Source `6bc2b7a` prepared the archive `a367976da5eb`. The candidate keeps
the western roots and replaces the flat spikes with narrower bent ribbons.
It extends the staggered geometry fade from 33 m to 43 m and carries olive
and dry-straw variation in the filtered terrain past the grass fade. The
comparison uses the same camera at noon on an RTX 2060, plus a dusk check
and a 7 m walk. The candidate showed more continuity uphill and finer
silhouettes at the same 850×552 draw buffer. The scene peaked at 485,340
triangles and 135 draws for that noon view, compared with 291,077 and 129 on
the installed version. Both reported a median animation-frame interval of
16.7 ms. The test has no GPU timer readings. This candidate is local while
the installed meadow trial is available for feedback.

### Western pines and ground-cover transition (local candidate)

Candidate `2264a32a81e8` from `eacc497` composes the curved blades, the
extended grass field and the fern mixture on top of protected
`81d51189874e`. The same rooted field crosses the western meadow and
continues under the pines. It uses the terrain's woodland density to make
the blades shorter and darker while retaining low cover in dense stands.
Ferns share the existing 384 understory slots. No asset fetch was added.

The matched noon and dusk views under the trees on one RTX 2060 showed
more coverage toward the far ridge and distinguishable fern shapes.
The first trial lost too much foreground cover under the canopy. The
retained iteration recovers some of it with wider curved leaves and
less thinning. The fern selection was 48 ferns and 27 shrubs in the
observed path. A 6.56 m walk completed without client errors. The matched
view peaked at 516,123 triangles and 135 draws against 272,822 and 114.
Both had a 16.7 ms median animation-frame interval at 850×552. No GPU
timer readings were available. At dusk, the lower understory still
reads too dark and broad clearings remain between nearby clumps.
The installed version remains the playable western meadow trial.

### Installed western pines and twilight trial

Protected `edc4063a617a` (`a6fec4f`) makes the composed woodland field and
fern trial available on the existing arrival route. The local vegetation
shader now uses radial orientation and height to separate cooler leaf tips
from darker roots around dusk. Root contact remains present in daylight.
The scene's ambient light and exposure are shared with the rest of the world.

The same RTX 2060 view at noon and dusk and a 6.44 m forest walk passed.
In selected dusk regions, the fern and the trunk rose about 2.2 display luma
levels on a 0–255 scale, while the surrounding floor rose 0.16. The noon
regions stayed within 0.12 levels. This is a local lighting improvement,
with darker vegetation and gaps still visible across the grove.
The exact scene held 135 draws, 516,123 triangles and a 16.7 ms median
animation-frame interval at 850×552. A subsequent wider device pass and
player feedback are pending. Fourteen protected state files, the server,
terrain worker and room art matched. The immediate rollback is
`81d51189874e`.

## Trial of short grass drifts at the arrival meadow

Protected visual trial `4cf4d8b5a6d3` serves source `818502a`, with
`b16825cfa1d6` available for rollback. Three seeded drifts put rooted short grass
between the existing tall plants along the arrival meadow toward the trees.
The geometry is opaque, uses the existing ground and daylight, and has no
asset fetch. Normal admits 1,112 short clumps, with 740 of the same roots
selected in Livianos. Only the client bundle and manifest changed.

The single-device trial used RTX 2060 Normal. It showed all three drifts
and completed a 7.8 m keyboard walk. The matched daylight view added three
draws and 5,560 triangles. This was a readiness and visual comparison,
with participant acceptance and cross-device optimisation open. Fable 5.2
High informed the density layer. Opus 5.5 High reviewed the exact art patch.
The 10 scoped scenery tests passed. Protected receiving readback matched
the running client, server, terrain worker and scoped art. The existing
audience and rollback remain selected.

## Installed short-leaf cover at the arrival meadow

Protected release `b16825cfa1d6` serves `0a22901`, with `ccd70257f992`
available for rollback. The ground between upright tufts now reads as
shorter grass beside the approach. A single local 128 by 128 R8 repeat
is generated only in the terrain renderer. Filtered leaf relief keeps
the existing terrain colour, mutes subpixel detail and has the same
pattern in Normal and Livianos. The top-level texture uses 16 KiB and
has no download. Draws, terrain geometry, room links and planted roots
are unchanged.

At matched noon, dusk and night moving-camera samples, p95 was
16.7–16.8 ms on RTX 2060 Normal and Pi 5 V3D Livianos for both packages.
The matched buffers were 561 × 378 and 264 × 189 respectively. At every
measured sample, draws and triangles were identical within each profile
(114 / 245,754 and 70 / 94,642). Both Pi runs ended warmer than they
began, with historical throttle flags only in recorded pre/post readings.
In one close RTX ground crop, mean display luma went from 150.5 to
148.5/255 while the mean absolute horizontal-neighbour difference grew
from 0.05 to 1.14. This measures local texture contrast, with real lower
vegetation density and a continuous meadow-to-forest walk still to do.

Two Chromium fixture visitors resolved the same house entrance. The
Livianos peer downloaded no Sand3D models. Independently signed-in human
acceptance is open. Fable 5.2 High informed the short cover. Opus 5.5
High reviewed the final bytes after neutralising the mip-level tint and
checking anisotropy, masks and texture disposal. 488 tests passed with
two optional skips. 13 state files matched by hash. The room journal changed only for presence. The server, worker, scoped art and client
matched the selected serving release.

## Installed middle-distance meadow coverage

Protected release `95d58169730b` serves `65344ee`, with `a051266d693e` as
the immediate rollback. 13 state files matched by hash. Only presence events changed in the room journal. Exact readback matched the browser,
terrain worker, server and room art. The release changes the browser
bundle and its manifest.

Wider root-fixed grass tufts and a rounded falloff in wrapped ground
coordinates give the arrival meadow more visible coverage at mid distance.
The falloff follows the avatar's position on the torus. Zoom, orbit and
radial altitude leave the coverage unchanged while the avatar stays over
the same patch. The GPU collapses grass before the streamed cells swap.
The Normal and Livianos draw and instance budgets stay fixed.

On Pi 5 Broadcom V3D, matched noon, dusk and night views reported
127 draws / 262,218 triangles in Normal and 71 / 95,234 in Livianos
in both builds. Candidate p95 frame intervals at those poses were
33.4 ms and 16.7–16.8 ms, respectively. The Normal run ended at
82.9 °C with a current thermal flag. These are fixed-pose samples.
Native input in the controlled run moved the avatar 8.0 m and 8.9 m
in low flight across the respective profiles. The separate controlled
visitor resolved the same door and Livianos requested no Sand3D assets.
The test suite passed 484 cases with two optional skips. Added tests
verify deterministic root attributes, radial climbs and coverage before
either wrapped streaming axis exchanges cells.

Fable 5.2 High suggested the rounded distance in tile coordinates and
a late, staggered fade. Opus 5.5 High checked the edge math and the
per-geometry attribute bindings. Each mesh profile adds two floats per
possible tuft. The grass stays opaque and uses no separate shadow pass.
Longer routes, RTX Normal and independent participant acceptance remain
open.

## Installed cool night lighting on the approach

The protected release `d88590271d57` serves `c908766`, with
`e97413d21211` as immediate rollback. It uses the existing directional
light as a cool three-quarter key after sunset. The Argentine clock
brings the sun to zero before changing direction. The warm porch lamp
still marks the threshold. The sky keeps the solar clock and the water
shader keeps the authored reflection instead of adding this direct
light.

Pi 5 Broadcom V3D comparisons used matched approach poses at noon,
dusk and night on Normal (336 × 240 buffer) and Livianos (264 × 189).
Noon and dusk key direction, intensity and colour matched. The
night path crop rose from 43.5 to
48.4 on a 255-step display scale.
A separate local shore screenshot rose from 26.4
to 27.0 in the water crop with the same
wave phase. The displayed values describe these regions.
The matched renders kept 111 / 72 draws and 314,032 / 158,233
triangles in Normal and Livianos. The hot Normal candidate hit
49.9 ms p95 and registered a current thermal flag. A separate
night-only comparison measured 33.4 ms baseline
and 33.4 ms candidate p95, with final board flags
`0xe0008` and `0xe0008`.
Median differed (16.8 and 33.3 ms). Both runs
ended at 82.3 °C. The samples leave sustained Normal throughput open.

The two profiles passed low flight. A second controlled visitor saw
the same doorway. A separate Pi fixture passed the early dawn change,
then loaded the foyer with ambient .22 and the outdoor key hidden.
Returning to the exterior restored the cool key. Independent
participant and longer sustained desktop acceptance remain open.
Fable 5.2 High informed the use of the existing light and Opus 5.5 High
checked the production diff. 485 tests passed with two optional skips.
14 state files matched by hash. The protected challenge and the exact installed client,
server, worker, room art and health matched.

## Installed limestone and bronze foyer route

Protected release `6719339a8b57` serves `707a5b6`, with `f7528962fb8d`
as immediate rollback. Honed limestone picks up staggered, low-contrast
stone joints. The pale route and the bronze line in its basalt border
lead around the orientation table. The original baked light and contact
shadows provide the lighting. The browser applies the finish to the
three matching floor heights in the authored foyer, keeping both
permission-specific GLBs, the collision and the pose catalog unchanged.

The same cameras at the entry, looking along the path and beside the
bench were sampled on Pi 5 Livianos and RTX 2060 Normal. The entry crop
partially intersects the live avatar in both captures; the lower angle
and bench clearly show the floor treatment. Room draw/triangle counts
matched at each camera. Pi 5 p95 was 16.7 / 16.8 / 16.7 ms before and
33.4 / 16.7 / 16.7 ms after. On RTX 2060 the registered buffers were
matched and p95 was 16.7 / 16.7 / 16.7 ms before and
16.8 / 16.7 / 16.7 ms after. These are short camera samples.

Two authorized Chromium fixture visitors loaded the finish on the
correct open and sealed foyer models. The limited visitor's gallery
passage was denied, and fetching the other variant was HTTP 404.
The physical route entered the foyer with E. Independent participant
acceptance and longer phone motion remain open.

Fable 5.2 High informed the stone courses and bronze border. Opus 5.5
High reviewed the scoped shader and lifecycle. 487 tests passed with
two optional skips. 13 state files matched by hash. The room journal changed only for presence. Installed foyer variants, room art,
client, worker, server and protected health matched.

## Installed Harmonic Lab worktop light pools

Protected release `ccd70257f992` serves source `977a168` with `6719339a8b57`
as rollback. The existing Spatializer and Weaver lights concentrate warmth
on their worktops. The farther acoustic wall stays darker. The Beacon
key, authored HIT vault, geometry, panel actions and model bytes are
unchanged. The archive differs only in the server bundle and manifest.
The only server byte changes are the two light parameter sets.

At the same entry, Spatializer and Weaver camera poses, RTX 2060 Normal
p95 was 16.7 / 16.7 / 16.8 to 16.7 / 16.7 / 16.8 ms. Pi 5 V3D Livianos was 16.8 / 16.8 / 16.7 to
16.8 / 33.4 / 16.7 ms. A separate 120-frame Pi sample at Spatializer was
16.7 to 33.4 ms p95, and median
16.7 to 16.7 ms. With candidate
run first, p95 was 16.8 ms for candidate and
33.4 ms for baseline. The slower sample followed run
order in this check. Matching pictures used identical per-device draw-buffer
sizes, draw counts and triangles.
The selected control crops gained mean display luma from 84.5 to 93.3
for Spatializer and 84.5 to 96.0 for Weaver on RTX, without a sampled
pixel channel reaching 250. These are local still samples.

A two-visitor Chromium fixture entered with E, opened and dismissed each
target panel using its usual keyboard action, and returned through the
scoped passage endpoint. The limited visitor got 409 on passage and
404 on the art. The first visitor could read the art in the room and got
404 after leaving. Both physical profiles resolved the same focused
panel routes. Independent human use and instrument output are not
established by these fixtures.

Fable 5.2 High advised separating local light pools. The current dark vault
already has the broad baked hierarchy, so the pass reuses two existing
practicals. Opus 5.5 High reviewed the exact parameters and requested the
glare check. 487 tests passed with two optional skips. Protected serving
matched the client, terrain worker, server, both chamber models and
return leaf. 13 state files matched by hash. The room journal changed only for presence.

## Matter worktop inspection light handoff

The orbital Matter room shifts its existing key toward the piece when the
worktop is active and the model is ready. On a slow frame the old cue used
all elapsed time at once. In the selected Chromium SwiftShader fixture the
first changed frame covered 82.0% of the cue, and leaving the table covered
56.6% of the return in one frame.

The updated cue limits one frame to 20.8% of the remaining difference.
At 30 fps and above it retains the authored timing. It retains the cool
46-unit room key and warmer 36-unit inspection key, the same positions and
the 1.0 to 2.8 shadow radius. Three.js uses PCF shadows in the normal
renderer. Sustained low frame rates play the cue over more wall time.
In the SwiftShader comparison the approach to 98% took 0.53 s before and
4.22 s after. At the settled piece, the matched desktop crop differed by
0.01 mean absolute RGB levels.

Fable 5.2 High selected the model-ready edge and the reversible frame-step
probe. Opus 5.5 High checked the cap, normal cadence, reverse transition and
room reset. The fixture visits Matter via the supported route, selects a
project, holds the model on the table and leaves through the existing
control. A separate admitted fixture visitor still outside received 404
for the same scoped art URL that returned 200 inside Matter.

The physical Pi 5 V3D comparison used the same worktable route, piece and
407 × 253 draw buffer at the first model-ready sample. The first visible
step is a percentage of the total cue. Time to 98% starts at that first
sample. The median and p95 describe the short inspection interval, which
includes adaptive resolution and cold-frame variation.

| Profile | First step before → after | Time to 98% before → after | Median / p95 before → after |
| --- | --- | --- | --- |
| Normal | 22.5% → 20.8% | 0.53 s → 0.79 s | 16.4 / 21.8 ms → 16.6 / 35.1 ms |
| Livianos | 100% → 14.3% | first sample → 0.98 s | 16.6 / 162.7 ms → 24.6 / 43.0 ms |

Both updated profiles reached the same inspection endpoint and returned to
the same room key. No change to rendering speed can be inferred from these
short transition samples. The shader, meshes and authored room art are
shared with the previous edition. The selected receiver keeps the former
foyer and Matter room archived with the Residencia. The worktop fixture
mounts Matter to qualify the reusable lighting change. A playable
workshop route and participant acceptance remain in
[#12](https://github.com/AlterMundi/holodeck/issues/12),
[#20](https://github.com/AlterMundi/holodeck/issues/20), and
[#3](https://github.com/AlterMundi/holodeck/issues/3).

## Active Moia Trek ramp and Bridge

The selected receiver serves Moia Trek on the retired Residencia lot.
The ordinary exterior scopes the ramp, hull and Bridge shell as one place.
The human and owning daimon receive the installed Bridge fittings. An
admitted visitor outside that pair receives the same walkable shell.

On the exact served archive `6002334be0ae`, Chromium used the ramp from
outdoor ground to the Bridge and back with locomotion. The paired-human
fixture kept its exterior scope through the threshold. There were no
navigation or passage requests during the walk. At a Bridge station the
same fixture selected a project, used the cabin door and returned to the
hall facing inward. Both cabin and return requests returned 200. In a
separate Node 24 HTTP replay of the same archive, the former Matter room,
Lab and foyer were absent from door and
Teleport options. A paired-human fixture retaining an old guest grant
received 404 for the archived scene and 409 for direct travel.

On the fanless Pi 5 with V3D, the paired-human fixture walked the ramp and
crossed the threshold in Normal, then turned and returned to ground.
It recorded no page exceptions, navigation, passage requests or old
palace asset loads. The hull first appeared at 41.0 s in the first cold
run and at 7.1 s on the later warm run. The cold run supplied the ramp
capture. The warm run supplied the full walk. These are individual samples
and include terrain, art and browser work. In the warm run, 109 moving
centreline samples measured 73.0 ms median and 138.5 ms p95 between
browser frames. Both timings are baselines for further profiling. The
fanless Pi reached 86.2 °C and reported its soft temperature limit at
teardown, so these runs do not isolate the graphics-profile cost.

The earlier guest Livianos fixture used a saved world pose and drifted about
2 m before stopping at the jamb. The paired-human fixture reproduced that
result with the same saved pose. Saved poses bypass the server-selected
facing at the ramp. [Release 0690d4dae3a8](STATUS.md#public-moia-trek-ramp-arrival--2026-12-06)
offers that arrival to any admitted observer through the stable location URL
or the Teleport HUD.

The exact package ran on Pi 5 Chromium with V3D. The guest fixture walked
the hall and back in Normal and Livianos from the stable location URL, and
again in Livianos after selecting Moia Trek in the HUD. All three runs
crossed the hatch without a passage request or navigation. Near the centre
of the hall the guest was within 4.6 cm of the centreline at height 1.688 m.
The physical browser requested the public shell only. Explicit probes
returned 404 for the Bridge and crew files. The exact test suite refused a
guest cabin and anonymous destination and travel requests.

In the baseline, the cabin had a floor, two jambs and workstation furniture
within an invisible collision boundary. The station and worktable appeared
against outdoor sky. The active [cabin enclosure](#moia-trek-topic-cabin-enclosure)
uses the same topic route.

Independent signed-in use is still pending. The former worktop route
remains evidence for the reusable Matter lighting, and the current playable
route is tracked in [#12](https://github.com/AlterMundi/holodeck/issues/12).

### Walk-in and Bridge visibility with the active server

The isolated copy of protected package `6666aca875fd` matched all
104 payload files in its installed manifest. Two test identities
walked from the exterior up the ramp into the hall and back on
Pi 5 V3D, one after the other. The paired-human fixture used
Normal and the invited account used Livianos. Neither walk made
a travel or passage POST, and neither produced a browser error.

The paired-human run loaded the hull, Bridge fittings, and crew
assets successfully. The guest loaded the hull and received 404
when explicitly requesting either restricted asset. The guest's
ordinary walk issued neither restricted request. The day and night
captures at the foot of the ramp, entrance, and hall show the
fitted Bridge to the paired-human fixture and the unfurnished
lit hall to the guest fixture. The [original release](STATUS.md#moia-trek-walk-in-release--2026-12-06)
established this access split. This repeat verifies it against
the currently installed server with fixture authorization.
It does not exercise the real Home grants or the owning daimon's
separate sign-in.

## Night detail on the Moia Bridge fittings

Plate 09 places warm bronze fittings under the amber vault and separates
them from the cyan controls. On the installed walk-in scene, the console
bases and chair structure were difficult to separate at night. The first
art trial replaced the existing environment map on those fittings and
made the sampled bronze darker in both lighting conditions. The selected
source keeps the existing environment and adds a bounded amber bounce
to the private material's diffuse and specular terms. It fades out in
daylight and follows the existing ambient-occlusion modulation. The
public hall and its deck retain the stock materials.

On a physical Pi 5 with Broadcom V3D, matching the hall camera in both
profiles gave the following mean display luma on the 0–255 scale.

| Night crop | Normal before → candidate | Livianos before → candidate |
| --- | ---: | ---: |
| Bronze console base | 25.72 → 32.13 | 31.17 → 37.53 |
| Bronze chair | 32.73 → 37.49 | 36.25 → 40.57 |
| Cyan display | 35.99 → 36.02 | 38.93 → 38.93 |

The night captures kept the foot of the bronze furniture visible at
the deck. The daytime console base crop changed by under 0.01 mean
absolute RGB levels per channel in each profile. The exact candidate
used one additional compiled program and matched the texture and draw
counts at the same camera. The dome, body frame, floor and topic
navigation use their existing projections.

In a second stationary Normal comparison at the same camera and 473 × 286
buffer, both passes cooled to 77.4 °C before resuming. Over 88 frame
intervals, median/p95 changed from 44.1/78.1 ms to 44.0/77.3 ms.
The baseline ended at 85.1 °C with V3D at 500 MHz, and the candidate
ended at 84.0 °C with V3D at 960 MHz. The runs remain thermally distinct.
This measures the prewarmed scene. Cold entry combines assembly and
Pilot decoding, and the observed timings do not isolate a shader cost.

The paired human and admitted guest fixtures both walked in from the
ramp and returned to the outside without a passage action. The guest
saw the public hall and deck and made no automatic request for the
private Bridge or crew files. Explicit checks from that fixture
returned 404 for both files. An independent real signed-in visit
remains open.

## Amber light on the public Moia Trek ramp

The night exterior reference in plate 02 carries light from the mouth
down the ramp. In the running world the amber ribs and vault read from
the approach, but the ramp surface was almost flat in luma. The ramp
now receives a local amber reflection strongest near the mouth and
fading toward the terrain. Transverse highlights fade below their
screen footprint. This uses the v10 frame's existing PBR maps and ramp
surface. The ground, hull, rails and public hall deck keep their
finishes, and the night term fades out during the day.

In the admitted guest's matched arrival pose on SwiftShader, the
upper ramp crop rose from 31.17 to 49.81 mean luma and the lower crop
from 29.84 to 31.15 on the 0–255 scale. The daytime ramp crops matched
exactly, as did the night hull and vault crops. On Pi 5 in Normal,
the upper ramp crop rose from 28.76 to 47.66 and the lower crop from
26.98 to 28.43. In Livianos, the upper crop rose from 31.07 to 49.73
and the lower crop from 29.71 to 31.04. At the arrival viewpoint
draw and texture counts matched in each profile.

During the inward ramp crossings, median/p95 frame intervals were
38.0/62.0 ms before and 48.5/65.0 ms with the change in Normal.
Livianos went from 27.5/50.0 ms to 37.0/55.0 ms. These are single
runs with different thermal conditions and V3D clocks. For example,
the Normal baseline started at 75.2 °C and the candidate at 82.9 °C.
The first exterior scene marker was 32.13/30.58 s in Normal and
33.08/27.84 s in Livianos, with download and decode timings varying.
A fixed Normal camera in the candidate alternated the ramp bounce
off and on for 176 intervals in each condition. The median/p95
was 49.45/104.60 ms off and 46.80/107.80 ms on. This isolates the
running night term in a prewarmed view and leaves first shader
compilation and cold arrival outside that comparison.

The owner and guest fixtures both entered the mouth and walked back
without a passage action. The owner received the private Bridge and
crew files and the guest received 404 for the same requests. The
guest's walk-in hull was public in each profile. The lighting uses
the selected public GLB and existing colliders and access rules.
An independent signed-in visit remains open.

## Moia Trek topic cabin enclosure

The Blender-authored lining covers the 9.6 × 7.2 m cabin floor with a ceramic
vault, bronze ribs, low wall panels and teal hatch leaves. It is the exact
88,148-byte GLB selected in [#218](https://github.com/AlterMundi/holodeck/pull/218).
The camera enters facing the workstation. The return stays at the selected
door in the Bridge. The original room bounds own collision. The new light
keys the table, and its deck and work surface use a cabin-local satin
finish. The existing kit colour and trim remain visible.

The matched entry, bench and return views use the same camera coordinates
and FOV in Chromium and on the Pi 5 with V3D. The bright-blue sky proxy in
the desktop entry's upper crop moved from 63.0% to 0.0%. The deck crop
scored 203.3 mean luma in the polished enclosure trial and 73.4 in the
selected satin version, on an 8-bit RGB-derived scale.

| Pi 5 profile | Bench median / p95 before → selected | Median draws before → selected | Cabin visible after navigation before → selected |
| --- | --- | --- | --- |
| Normal | 21.4 / 39.9 ms → 30.6 / 48.0 ms | 33 → 39 | 15.40 s → 9.77 s |
| Livianos | 16.4 / 16.7 ms → 16.3 / 16.7 ms | 10 → 18 | 12.11 s → 11.23 s |

The frame samples include brief settled bench capture intervals. The
navigation times are individual fixture samples with different cold-cache
and rendering work. The lining decoded before the fittings in the two
selected samples.

The paired-human Chromium fixture walked into the Bridge, chose a topic,
used its cabin door and returned. Both requests returned 200. The exact
packed server served the lining while the fixture was in its authorized
cabin. The guest, the paired daimon still outside and the returning human
received 404 for the same asset. A simulated asset error retained the kit
fittings on retry. Physical captures exercised both profiles with a
server-confirmed fixture visit. Independent signed-in participant checks
and the physical guest ramp approach remain in
[#12](https://github.com/AlterMundi/holodeck/issues/12).

Fable High reviewed the fit, lighting, entry camera and loading boundary.
Opus 5.5 High reviewed the selected client and server changes, especially
the scoped material disposal and asset delivery.

## Screening route

Use identical graphics quality, resolution, seed, camera and solar clock
to compare the active build and the candidate. On RTX 2060 Normal and
Pi 5 Livianos record CPU and GPU frame time separately where supported,
draw calls, triangles, worst moving intervals, worker/upload spikes and
package bytes. Sample cold arrival, calm standing, a continuous run past
the house, the dry cave approach, a long ridge view and the portal.
Review individual frames and a continuous pass across a tile seam.
Compare daylight, dusk, a handheld viewport and reduced motion. Carry
the same in-game camera and art cues to the Proyección and character
motion work. Publish exact evidence and a compatible rollback through
the existing service route.

## First measured atmosphere candidate

The corrected build uses a common linear-light horizon color for sky,
land and water. It attenuates the cosmic panorama in daylight, warms
the sunward air toward dusk, integrates ground haze between the eye
and the visible terrain, and samples the reflected sky direction at
the water. Fable High identified the divergent colors and overly strong
panorama. Opus 5.5 High prompted the symmetric path density, amber
dusk, reflection direction and fixes for texture derivatives and
night fog. Chromium's lightweight dusk and day checks compiled the
candidate shaders. The revised build and the physical daylight test
used the same environment files from `d6930a6`.

Production `476adaf02828` versus candidate `2eb727d13160`, same scripted
daylight camera and movement. Values are p95 milliseconds over the
first 55 samples after warm-up.

| Device and view | Frame interval | GPU time | Draw calls |
| --- | ---: | ---: | ---: |
| RTX 2060 Normal, arrival at 1,200 × 740 | 21.0 → 21.9 | 4.04 → 5.61 | 159 → 160 |
| RTX 2060 Normal, dry ridge | 21.1 → 20.7 | 2.78 → 4.65 | 114 → 115 |
| Raspberry Pi 5 Livianos, arrival at 363 × 244 render buffer | 29.4 → 24.2 | 13.45 → 13.00 | 85 → 87 |
| Raspberry Pi 5 Livianos, dry ridge | 17.3 → 20.0 | 13.78 → 13.85 | 83 → 84 |

These short controlled samples establish the first cost comparison,
with similar frame pacing and increased GPU cost on the RTX. They
are insufficient to qualify continuous visual quality or diagnose
the Pi ridge frame-interval difference. The foreground banks gain
coverage, but large individual grass clumps and sparse middle-distance
detail are still visible against the reference. Next reduce repeated
vertex work, improve blade silhouettes and evaluate sustained flight,
dusk, water transition and the actual detailed house. The isolated
environment candidate has no production selection.


## Installed landscape, HUD and passage pass

Protected package `a4bfd4f17dee` from `c1deb83` merges the optical
HUD and terrain branches with the installed foyer and motion release.
The near meadow now uses curved, narrower blades with many stable
appearances across rooted tiles. The weaker render profile shares the
same seeded addresses and uses simpler geometry. The blades sink into
the ground in a staggered distance fade. The path uses stable grit,
dust and roughness in world metres. The AVIF-backed passage runs its
motion and retry on the existing route.

The pair below used the same camera starts, 15:40 ART, graphics profile
and 55 moving samples per view. Figures are p95 milliseconds for interval
and GPU time. Baseline `3fd63da1fd1d`, final `a4bfd4f17dee`.

| Route | Frame interval | GPU time |
| --- | ---: | ---: |
| RTX 2060 Normal, arrival (1200 × 740 render buffer) | 21.4 → 21.4 | 4.68 → 4.28 |
| RTX 2060 Normal, dry ridge | 19.5 → 21.4 | 2.81 → 3.26 |
| Raspberry Pi 5 Livianos, arrival (363 × 244) | 30.6 → 27.8 | 17.05 → 15.79 |
| Raspberry Pi 5 Livianos, dry ridge | 20.6 → 17.2 | 11.30 → 12.31 |

A separate 23:10 ART RTX run rendered both views at 1020 × 629 after
adaptive resolution and completed the same moving checks. A 390 × 780
touch fixture opened the circular topographic map and closed it through
the native control. A separate desktop and touch test preserved the
mounted Conversation draft through the portrait and landscape control
routes. The passage's WebGL-loss test retried a single committed move,
and no duplicate travel request was sent. The suite passed 399 Node
tests with two optional skips.

The package matched 85 installed files, the existing protected audience
and receiving configuration, and native run, 30 entities and four
creation nodes. The immediate rollback is `3fd63da1fd1d`.
The night screenshot still shows strong illumination on the cream house.
The meadow is sparse in some parts of the arrival view, and the fixture
runs do not establish independent visitor feedback or final quality of
the facade, exhibits and workbench. Do not extend the optional Sand3D
assets beyond their tested trail until the wider route is composed.


## Installed night lighting at the Atelier threshold

Protected package `6a7916621c6c` from `7aa2b35` makes exterior ambient
and reflected lighting follow the Argentine solar clock. The existing
porch sconce gets one warm point light with no shadows, located from
the packaged facade's transform. The terrain retains a cool readable
floor at night. The baked foyer, geometry, room graph and admission
keep their own existing configuration.

At a matched RTX camera, an 80 × 46 pixel crop on the cream side wall
had the same median luma by day before and after the change (182.6/255).
At 23:10 ART it dropped from 171.9 to 73.5. A separate footpath crop went
from 50.9 to 41.5. The small warm sconce and sill read against the wall.
This is a local pixel comparison on the displayed output and does not
measure brightness for every surface or physical display.

At rest, each of two scenes used 36 rAF intervals. RTX 2060 Normal
kept 161 draw calls and p95 16.8 ms by day and 16.7 ms at night.
Pi 5 Livianos kept 88 draw calls and around 16.7–16.8 ms on both
versions. Each physical browser entered the existing foyer and returned
to the same exterior. The foyer recovered ambient 0.22 and disabled the
porch light, then the exterior restored the nighttime fill. Pi logged
one state read conflict during the switch and reached the correct views.

Four hundred Node tests passed with two optional skips. Fable High
reviewed the lighting direction and Opus 5.5 High reviewed the binding.
The final fixture rechecked a replaced fill light, re-applied environment
intensity and a moved facade. The deployment matched 85 installed files,
the protected UI assets, audience, configuration and native world with
30 entities and four creation nodes. Rollback is `a4bfd4f17dee`.
Continue through the exhibit rooms and active workbench in the same
visual language, with independent signed-in visitors still pending.

### Active interior reference on the torus

The exact protected package `6a7916621c6c` ran in a Chromium fixture
from the foyer through Matter and Harmonic Lab and back. Matter's return
has a generic projected door and a second floating “Vestíbulo” label over
the authored lintel. Harmonic Lab's return reads as a generic blue door
tacked on top of the stair landing. The existing Prototypes, Spatializer
and Weaver station objects resolve in the active Lab.

Use those live torus rooms for subsequent comparisons. Let the authorized
destination own a single readable plaque integrated with its frame. Preserve
the current passage slots, interaction prompts and collision clearance.
Compare the instruments from the approach and at use distance before
changing architectural fill, then review the active table and exhibits.

### Fitted Atelier returns

The source at `1c3e309` places an original Blender leaf in Matter's
existing steel jamb and uses the baked plaque above it. Harmonic Lab
reuses the leaf at the upper stair tread with one aligned plaque.
The existing MML door stays a reciprocal link on the same level.
The visible staircase now matches six solid treads and two outboard
rails, with arrival at the upper tread. The fitted leaf has no collider
of its own. Its revision is covered by the same room grant and passage
list used to render it. The normal non-toroidal gallery stair remains.

The editable exporter is
[`atelier-return-leaf.py`](../art/compaii-house/redesign/atelier-return-leaf.py).
Its original four PBR materials use no texture payload. The leaf is
1,296 triangles in four primitives and 93,832 bytes decoded or 13,754
bytes in the package. Total archive size is 33,525,760 bytes, with
the previous client bundle intact.

Exact package `b4031531fdfd` passed the Matter and Lab round trips on
RTX 2060 Normal and Pi 5 Livianos. Both browsers walked from the Lab
landing to the floor and back to 0.94 m. The fitted asset URL resolved in
its two scoped rooms and returned 404 from the foyer and exterior.
These used fixture identities. A separate software browser rendered both
doors but exceeded a timed walk assertion during concurrent qualification.
402 Node tests passed with two optional skips. Protected readback matched
86 payload files and the original configuration and audience. The active
world retained its identity and state. Immediate rollback is `b3cb2d08a6cc`.

### Terrain-first ground cover

Holding the terrain worker's script response reproduced the reported
floating grass on the installed predecessor. Four coarse torus patches
rendered while 2,749 scenery instances used the analytical surface.
The fix keeps the existing early arrival but delays optional ground cover
until the first detailed replacement is committed. Later selections retain
the previous detailed surface and the placed cover until the new set is
ready. A failed worker before the first commit leaves cover hidden.

The first rollout gated the whole scenery group. The code review caught
that this also withheld the authored overlook and its collider. The
follow-up keeps their original lifecycle, defers only analytic
ground cover and avoids preparing empty instanced field draws.

The exact packed client in `b3cb2d08a6cc` held at four patches and zero
cover on RTX 2060 Normal and Raspberry Pi 5 Livianos. After the script
response was released, they drew 112 and 64 patches and 2,749 and 1,165
cover instances. A separate Chromium fixture moved 0.81 m on the coarse
surface before releasing the script. Aborting the request kept the
coarse scene available without cover. These are fixture identities and
controlled browser loads, not a repeat of the phone playtest. The
artificial wait still exposes the coarse geometry around the authored
facade. 401 Node tests passed with two optional skips. The new regression
asserts that the overlook collider is registered and disposed with
terrain detail still pending.

### Shallow-water caustics

Two scrolling 128 × 128 Voronoi masks share one texture and project light
onto the lakebed. The pattern uses world-space metres and starts fading at
0.95 m of depth, reaching zero by 2.8 m. Distance and daylight also fade
the effect. Use `?causticas=off` to compare the same view without the
caustics texture. The water surface retains its depth optics, contact strip
and reflection.

The source technique is [Stalwart Fox's water note](https://www.youtube.com/shorts/lF_oc6Tq0iU).

#### Night waterline candidate

The served `0690d4dae3a8` already limits the lakebed pattern to the
shore. The whole-lake trial lost the pattern in reflection and opaque
water. Continue that experiment and its comparison in
[#93](https://github.com/AlterMundi/holodeck/issues/93).

Candidate `dbf537bf8ffb` keeps the lakebed caustics in the same shallow
band. The existing foam resolves over the projected depth of a pixel,
with coverage tapering by 0.55 m. Night adds a dim minimum to the crests
and cool sky light to the existing wet-soil strip. The added soil reflection
fades out over the waterline handoff as the camera submerges. Full daylight
keeps the previous lighting. There are no new texture reads or scene objects.

At a matched grazing camera in Chromium Livianos, with the solar clock
and water phase fixed, sampled night luma rose from 9.55 to 12.45 at the
water edge and from 5.46 to 10.71 on the damp bank (0–255). The offshore
mean remained 31.09. The same daylight and early-dusk crops matched at
92 draws and a 374 × 250 drawing buffer. A software-browser camera turn
does not establish physical frame cost. Keep the candidate separate
from the served release while physical timing and participant checks
are incomplete.


### Filtered reflections in the Matter workshop

The candidate for [#20](https://github.com/AlterMundi/holodeck/issues/20)
works on the installed Orbital Layered room's two glazing materials.
It spreads the authored fixture reflections by the projected pixel
footprint and a reflection lobe calibrated to the Blender roughness.
A low reflected fill and a bounded Fresnel response retain the readable
service bays and the model behind the archive glass. The emitters and
panes share the room coordinate system. This approximates reflected light
from the fixed fixtures. It does not model rough transmission or recreate
a dynamic room reflection.

The exact candidate archive `9cdcfde1f3dc` (41,697,280 bytes)
changes the compressed client and its inventory entry against protected
`98f9f8336b45`. The client is 1,314 bytes larger before archive padding.
There are no new assets or scene renders. Fable High reviewed the
approach, and Opus 5.5 High reviewed the checked branch including the
grazing fill, output transform and local fixture frame.

Matched Pi 5 V3D Livianos screenshots show the same archive fixture
model and four registered views. A window-halo crop averaged 97.2
to 34.6 in grayscale code values. The sample on the representative
piece was 181.1 to 178.5 and the reference wall crop was unchanged
at 87.2. For 75 intervals on the same scripted camera path and
616 × 396 render buffer, Livianos kept median 33.4 ms and p95 50.1 ms,
and Normal kept median 50.0 ms and p95 66.7 ms. Both separate fixture
identities entered and left the scoped room. Desktop Chromium also
rendered the candidate and completed the same camera path, using
SwiftShader. Physical desktop GPU and signed-in participant checks
remain open, as does the comparison of full Blender transmission.
That comparison did not change the protected runtime.
[Optical glazing candidate #116](https://github.com/AlterMundi/holodeck/pull/116)

A separate slow sweep at the grazing archive view captured 120 lossless
moving frames plus eight stationary frames per build on the same Pi 5
Livianos buffer. In a fixed pane crop, the 99th percentile of absolute
second temporal differences in display-derived linear luminance fell
from 0.0080 to 0.0044. The stationary sequence was identical. The maximum
increased from 0.693 to 0.726 at a single sampled pixel. This screen
combines reflection transitions with background parallax and neither
isolates flicker nor substitutes for a viewer's motion judgment.
The matched Normal path on the same GPU and buffer gave 0.0353 to
0.0227 for the moving p99 and 0.0284 to 0.0162 for the stationary p99.
Its maximum moving sample went from 0.2420 to 0.2888. Static variation
under Normal is part of the measured floor. The physical desktop GPU
check remains open.

### Current-package attribution

The refreshed candidate `89100baece06` differs from the installed
`9a1f300b0bd4` only in the packed browser client and inventory.
On physical Pi 5 V3D, we repeated the poses where the largest changes
had occurred. For each pose we recorded the glass, the same scene with
only pane color output disabled, and the restored glass. Both materials
already have depth writes off, so hiding their color leaves the
underlying room geometry. The pane transforms stayed fixed. No
logarithmic depth or clipping planes were active on these panes.

| Matched probe | Before, glass | Candidate, glass | Candidate, no glass |
| --- | ---: | ---: | ---: |
| Normal, candidate's peak pixel | 0.0736 | 0.2838 | 0.3027 |
| Livianos, candidate's peak pixel | 0.6308 | 0.7258 | 1.0458 |

The numbers are absolute second differences on display-derived linear
luminance. In Normal the surrounding five-by-five patch correlated
0.997 with the bare scene's differences. In Livianos it correlated
0.996. The local repeat differences were at most 0.0047 in Normal
and zero in Livianos. The previously hidden cabinet edge moves
across the pixel in both scenes. The brighter baseline reflections
reduce its visibility more. This test isolates the cabinet contribution
at the selected poses and does not certify the entire pane as artifact-free.

Over the previous full swipe, the Normal p99 was lower with the
candidate, while its p99.9 rose from 0.1234 to 0.1316 and the count
above 0.1 rose from 1,364 to 1,724 out of 878,982 samples. In Livianos,
p99.9 fell from 0.3181 to 0.3023 and that count fell from 1,916 to
1,833. The rare-pixel probe explains the largest cases without
identifying every pixel in the tail. The active acceptance remains
legibility in motion and in the room as a whole.

The protected runtime selected this package as `89100baece06`, retaining
`9a1f300b0bd4` for rollback. Desktop software Chromium and a physical Pi 5
V3D visitor rendered the archive in two scoped fixture sessions and both
returned to the exterior. A fresh long timing pair was stopped after the
Pi reached 81 °C. The earlier matched frame-interval measurements remain
separate evidence. Desktop GPU and participant validation stay open.
[Receiving checks](STATUS.md#selected-receiving-release)

### Stable Normal shading at the Matter archive

The Normal composite used a different rotation for its ten ambient-occlusion
samples and a different output dither each frame. There was no history to
average the resulting frames. [The selected correction](https://github.com/AlterMundi/holodeck/pull/151) ties the
sample phase to the pixel and removes the frame uniform. It introduces no
assets, draw passes or light changes. Livianos continues to use its direct
output path.

The two exact packages were compared at the same archive camera on physical
Pi 5 V3D. The internal buffer was 484 × 310. In an 87 × 25 cabinet crop,
the prior Normal output changed in 71/71 consecutive fixed-view intervals.
Temporarily holding only its phase froze all 23 repeat intervals. Restoring
the ordinary phase restored changes in all 23 intervals. The candidate
Normal and Livianos crops were unchanged over 71 intervals at rest. Both
moved during the controlled pan and returned to a stable view in the same
crop. Matched full-view screenshots and a four-position candidate strip
show the fixture behind the pane, the lights and the room at player height.
The strip shows spatial changes during the pan. It does not assess every
material in motion.

In the 23 moving intervals the Normal median was
33.3 ms before and 34.4 ms after.
The p95 was 39.8 ms and 56.2 ms,
respectively. The candidate Normal run warmed the Pi from 72.7 to 78.2 °C
with no current throttle flags. This short run does not establish a
performance improvement or isolate the timing difference from thermal and
host variation. The Livianos run ended at 82.1 °C with its soft-temperature
limit active. Use it for rendering and room passage, and exclude its timing
from performance comparisons. The view remains subject to real silhouette movement and
fixed spatial grain. Desktop GPU, wider moving scenes and production
participants remain separate checks.

Only the browser bundle and its inventory entry differ in the package.
[Selected release and recovery](STATUS.md#selected-receiving-release)

## Sand3D on the moving flagstone approach

The exact receiving package `7f4ea6703736` ran on a physical Raspberry
Pi 5 with Broadcom V3D in a loopback world fixture. Normal reused the
same Chromium tab and masked only the render layers of the three live
Sand3D batches. The route followed the flagstone approach in both
directions. Each arm took three round trips at the same starting point
and camera headings. The order was masked, visible, visible, masked.
The Normal requests and model memory are shared by both conditions.
A fresh Livianos profile walked the same approach with zero Sand3D
batches and zero Sand3D asset requests.

The 14 placements add 12,916 triangles across three model batches. The
three Brotli files total 84,010 bytes. Their glTF geometry buffers total
302,828 bytes and the models contain no images. The verified buffer
total measures the model payload in the GLBs.

At one walking-height pose, each 860 × 520 day/night pair shows how the
near plants add distinct low shapes
next to the trail by day. The leaves and pumice have a weaker silhouette
at night. A 3,750-pixel control crop in the middle of the flagstones matched
exactly in each day and night pair. The art comparison covers this verge
at that pose.

At 473 × 286, both comparisons found three additional median draw calls
across 36 matched direction and 1 m position bins, with at least three
moving frames in each arm per bin. The median of the per-bin
visible-minus-masked frame-interval differences was +1.1 ms in the first pair and −2.0 ms in
the reversed pair. The two visible arms themselves differed by −1.2 ms
under the same matching. Median whole-composer GPU time across the legs
was 40.3 and 41.4 ms with plants visible and 42.0 and 40.7 ms with them
masked. The board reached 83.7–85.4 °C with thermal limiting. The variation
and the endpoint-only temperature readings leave the sustained timing
cost unresolved. The placement stays on this approach. A wider planting
pass and a reference-quality art review remain open.

### Receiving recheck after the Explorer landing update

Protected package `7728a3bc3042` and browser `6fac6d0cf213` were
confirmed at the receiver, with `ab7ce8ae1796` installed for rollback.
A Pi 5 Broadcom V3D fixture used the exact packaged browser at
473 × 286. Normal drew the same three batches and fourteen placements.
Livianos walked out and back in a fresh profile with zero Sand3D model
requests and zero batches. That check covered the placement and lazy
loading through the current world client.

The same Normal session measured eight single round trips with one
discarded visible warmup and equal 18-second rendering pauses.
The visible-minus-masked difference was three median draw calls
in each of four comparisons with 36 matched direction and position
bins per pair. Median frame-interval differences ranged from
−0.05 to +4.83 ms in those pairs and −1.25 to +1.80 ms in same-mask
repeat pairs. All eight arms showed live thermal limiting, with
temperatures up to 85.9 °C and V3D readings between about 960 and
500 MHz. The draw delta is stable in this route. The frame intervals
leave incremental cost unresolved.

In a separate cold-screen attempt, the page froze for 48 seconds before
each planned arm. After resuming and setting the route, the launch
measurements still showed live thermal limiting at 85.9–87 °C. All four
arms were excluded before motion.

Day and night images used the same path pose. The right verge changed
by 1.085 mean absolute RGB levels by day and 0.471 at night (0–255),
while the middle path patch changed by at most 0.010. The plants
make a small contribution to the near silhouette and remain fainter
at night. This is one in-game pose.

A separate two-browser fixture observed the Normal avatar walk from
9.50 to 18.41 m along the approach. The Livianos observer saw the moving
avatar with zero Sand3D requests and no Sand3D batches. It used an
independent test identity. A visit by an independently signed-in
participant and a wider landscape review remain open in
[#25](https://github.com/AlterMundi/holodeck/issues/25).

### Walking the approach when the planting fails to load

The package served at the receiver was `95ec7abfa3e3` with browser
`6781f90ed96d`. A Pi 5 fixture used that exact browser in Normal on
Broadcom V3D at 860 × 520. The fixture returned HTTP 404 for all three
Sand3D models. It rendered the regular terrain and meadow with zero
Sand3D batches. The avatar walked from 9.50 m to 32.65 m along the
approach axis and returned to 8.00 m. It stayed in the exterior and
the same document throughout. Height at the three recorded endpoints
matched to within 0.001 m. The test used a fixture identity and
checked locomotion through the missing-model case.

A software-rendered Normal control received input but reached only
22.25 m within the 36-second outbound window. The physical pass
establishes route continuity under asset failure. A matched hardware
frame-time comparison in motion remains open in
[#25](https://github.com/AlterMundi/holodeck/issues/25).

### Walking the approach while one Sand3D model is delayed

The test used the exact selected release `977b0be4ce3a` browser
`6c1797563b72` in an isolated world. A Normal visitor on Pi 5
V3D had two plant batches and regular meadow when Chromium delayed
the fern model. The visitor walked from 9.50 m to 17.25 m along
the path with ten placements visible. After the held request was
released, the visitor reached 32.16 m and returned to 7.73 m in
the same document. All 14 placements and three Brotli model responses
were present at the end.

A separate Livianos fixture visitor observed the moving avatar at
the start, turn and return. Its own position stayed fixed and it
requested no Sand3D models. Both identities remained in the same
outdoor run. This covers partial visual arrival through a delayed
asset response. The test does not measure sustained cadence, native
participant sign-in or the effect of wider planting.

### Thermal limit on a shorter hardware comparison

A follow-up used the same published browser on Pi 5 V3D in Normal at
384 × 252. A single outbound pass covered 10 m. The visible warmup
reached 85.35 °C. After the frozen-tab cooling interval, the first
timed arm still began at 85.9 °C with a live thermal flag. The trial
ended without a valid pair. After closing the disposable browser,
three readings over 24 seconds were 81.2, 81.2 and 79.6 °C, each with
no live limiting. The shorter route and smaller viewport still need
sustained cooling or another physical device for a timing comparison.

### Fixed-pose Sand3D draw cost on the installed build

A Pi 5 V3D Normal fixture used all 104 verified payloads from installed
package `46931632b8af` (browser `7d340a97edd2`). One session held the
approach camera and toggled only the layer masks of the existing three
plant batches. The four arms were masked, visible, visible, masked. All
arms recorded a 211 × 138 drawing buffer, identical camera endpoints
and a stationary avatar. Both conditions kept the plant models loaded.

The renderer counters read after `composer.render` reported 251 draw
calls and 869,762 triangles with the batches masked, and 254 calls
and 882,678 triangles with them visible. The counts held across every
sampled render in the four arms. The difference at this pose was
three draw calls and 12,916 triangles.

The board was at 74.1 °C with no live flags before the browser started.
The first arm began at 81.5 °C with no live flags, then finished with
the soft temperature limit flag active. The remaining three arms
started and ended with that flag active. Samples reached 85.35 °C,
and V3D samples ranged from approximately 500 to 960 MHz. The frame
intervals and the 3–4 GPU timer results per arm are excluded from the
comparison. There is no eligible stationary timing pair. This run qualifies the
draw delta at one viewpoint in Normal. Sustained walking cost,
Livianos timing, wider placement and signed-in acceptance remain in
[biomes #25](https://github.com/AlterMundi/holodeck/issues/25).

### Current-package colour and thermal checks

A software Chromium fixture on the exact selected client
`3bb32179245d` compared the three Sand3D batches visible and masked
from one fixed approach camera with a 374 × 250 drawing buffer.
Day and night used pinned 13:00 and 00:00 Argentine local clocks
respectively. The fourteen plants used three successful Brotli model
responses. The right verge changed by a mean of 1.53 RGB channel
levels by day and 0.51 at night. The sampled path changed by less
than 0.01 and the sky matched. This pose shows a localized daytime
silhouette contribution and a weaker one at night.

A separate moving comparison on Pi 5 V3D used Normal and a short
one-way route, with a pause between conditions. The first masked leg
completed its 11.27 m Z-axis trace at 80.4 °C without a current limiting
flag. The guard sampled 81.5 °C and a current limiter flag during the
next attempt and stopped the browser before recording the visible
leg. This run supplies no incremental timing estimate.

Two separate Livianos trials also hit the thermal guard. The shorter
retry recorded zero Sand3D requests and no planting batches after
entry. Its separate movement trace covered 6.94 m along world Z and
reported limiting at 80.95 °C at the end. The guard closed the browser
before it could recheck the model requests. These checks establish
zero-download entry and a short walk. The end-of-walk request count
and a timed profile comparison remain open.

A direct SSH attempt to the earlier Legion RTX 2060 receiver returned
`No route to host` before authentication. The Pi 5 retry selected a
455 × 330 viewport at browser density 0.55, down from a 560 × 380
viewport, and tried freezing the page before the first timed leg.
The guard sampled 82.05 °C and closed the test browser. The harness
reported a closed target on resume and wrote no timed-leg result.
This attempt gives no paired timing and does not isolate Sand3D's
contribution to the temperature rise.

## Woodland readability at night

The selected exterior fixture used the exact package `4b3b3d979999` on
a physical Pi 5 with Broadcom V3D. The approach, woodland edge and inner
lookout used the same cameras in Normal and Livianos at 13:00 and 23:10
Argentina. The two profiles rendered at 374 × 250 and each completed
a dry ridge walk of about 12 m. Normal and Livianos recorded p95 frame
intervals of 66.3 and 48.6 ms in these short runs. Board temperature
and throttling varied, so these timings describe the runs rather than a
performance difference between builds. Normal loaded the three existing
Sand3D model files. Livianos loaded none. Their placement remains scoped to
the previously qualified verge.

The night path stayed readable. The trunk and lower crown at the woodland
edge lost detail in both profiles. At that pose, a reversible probe altered
only the existing material balance for the rooted trees. On physical
Livianos, mean display-luma change in the trunk, crown and ground crops was
+4.09, +2.91 and +0.03 on a 0–255 scale. The restored trunk matched its
repeat. At dusk the same crops changed by +1.66, +3.02 and −0.06. All
daylight crop changes were under 0.01 levels in that probe.

The tree material now keeps more of the existing illumination nearby.
The adjustment fades from 160 to 440 m. The earliest existing skyline
switch is 520 m. Foliage placement, understory materials, collision, lights,
shadows and art assets keep their existing controls. An exact candidate
rendered the woodland in Normal and Livianos on V3D with the same day,
dusk and night poses. This exterior slice leaves the continuous
first-bend and skyline walk, the inhabited house and the broader
reference-art review open in [#3](https://github.com/AlterMundi/holodeck/issues/3)
and [#25](https://github.com/AlterMundi/holodeck/issues/25).

The [protected release](STATUS.md#night-woodland-detail--2026-12-06)
repeats the Livianos night comparison over the exact installed street-lot
package. The new browser client keeps the other deployed files and the
existing world and access state.

### Reading the current approach at night

The published `95ec7abfa3e3` client `6781f90ed96d` drew
three matched positions and headings on Pi 5 V3D Livianos,
at 13:00, 19:42 and 23:10 in Córdoba. The 680 × 456
captures use a 374 × 250 world buffer and fixed weather.
The visual check covered two opposite headings on the flagstone
approach and a view 65 m along the ring on the meadow shoulder.

On the forward approach the near trail stayed readable at night.
Its sampled lightness was 6.8 CIE L* above the neighboring grass.
The sampled far land silhouette was 10.8 L* darker than the
adjacent sky by day and just 0.5 L* darker at night. On the
meadow shoulder, the same contrast shrank from 11.4 to 0.2 L*,
and the nearby trail was 2.7 L* above the sampled grass at
night. These are local screen patches at fixed camera poses.
The loss of middle-distance definition and horizon separation
keeps the reference-art match open in [#25](https://github.com/AlterMundi/holodeck/issues/25).

Normal reproduced the same horizon loss in a separate physical run.
All nine camera positions matched exactly and the world buffers
were the same size. Normal's far land versus sky contrast fell
from 12.8 to 0.8 L* on the approach and from 12.3 to 0.3 L* on
the meadow shoulder. The near approach still separated road
and grass by 7.2 L* at night. On the outer shoulder, that local
road crop was 0.7 L* darker than the neighboring grass in
Normal and 2.7 L* brighter in Livianos. The contrast issue
affects both profiles in the distance. The nearer path detail
depends on the profile and the viewpoint.

The existing Sky Exposure setting was checked at 25%, 150% and
400% at the same nighttime approach pose in Livianos. On Pi 5,
the terrain silhouette stayed at 4.90 L* and near road contrast
stayed at 6.88 L*. The low sky changed from 5.27 to 5.67 L*,
less than 0.8 L* away from the terrain at every setting. The upper
sky sample changed from 1.41 to 3.85 L*. Returning to 150%
reproduced the original sample values. The existing control changes
celestial brightness in this view and leaves the low horizon
contrast unresolved.

A reversible shader probe in the published Livianos client
isolated the terrain material's own distance haze. It multiplied
only that term by 1, 0, and 1 in the same Pi 5 V3D scene. The
meadow horizon contrast rose from 0.55 to 0.85 L* when the term
was disabled, still close to the sky. The path contrast changed
from 6.88 to 6.91 L*. The restored values matched the first
capture, with identical camera, draw counts and triangles.
This test rules out that haze term alone as the cause of the
near-invisible silhouette in the sampled view.

Hiding the toroidal terrain for one fixture capture removed the
distant silhouette and exposed the sky behind it. Keeping the
camera fixed, doubling the atmospheric hemisphere fill changed
the signed silhouette contrast from −0.55 to +0.14 L*.
Quadrupling it raised the contrast to +1.57 L* but brightened the
near grass by 3.22 L*. The sky sample and restored baseline
matched. This identifies the silhouette as world terrain and
shows that global fill is weak at separating it from the sky
while also changing the foreground. The test adjusted only the
disposable renderer and used the published Livianos client on Pi 5.

The published Livianos client then walked the approach at 23:10
Córdoba on Pi 5 V3D. The avatar started at 9.50 m on the route
axis, passed 48.4 m and returned past 0 m with keyboard input.
It stayed in the exterior and the same document. Capture position
was recorded before and after each screenshot while the key stayed
held. In the outbound capture intervals of 15.9–23.4 m and
39.9–48.4 m, the screen-centre trail patches were 8.9 and 1.3 L*
above the average flanking patches, respectively. The three
return captures were 2.3–2.9 L* above their flanks. The paving
remained readable nearby and the worn continuation was harder
to follow. These captures test visual continuity in motion.
They do not measure frame cost or visitor wayfinding success.

### Active meadow upload ranges on the current client

The existing [#125 patch](https://github.com/AlterMundi/holodeck/pull/125)
was carried onto the current source in [candidate 90a1cbd](https://github.com/AlterMundi/holodeck/commit/90a1cbd).
Only the packaged browser was replaced in the comparison with
`95ec7abfa3e3`. In Normal on Pi 5 V3D, the two browsers walked
30.02 and 29.80 m with five field refreshes each. Four single
refills had identical near and far instance counts, no buffer
allocations and positions within 0.23 m. The median number of
bytes passed to WebGL `ARRAY_BUFFER bufferSubData` fell from
679,824 to 245,334 across those refills. This measures submitted
bytes rather than hardware bus traffic. The geometry counters
were not identical across the separately sampled frames.

In V3D Livianos the candidate ran first. Six refills matched the
far plant counts and positions within 0.17 m. Both clients drew
zero near plants, but only the candidate left the unused near
buffer version untouched. The medians fell from 507,528 to 91,686
submitted bytes. The browser build, 743 local tests and PR CI
passed on the current tree (11 local skips). Different starting
thermal states and a single arm per version leave cadence unresolved.
The [receiving record](STATUS.md#active-meadow-upload-ranges--2026-12-07) covers the later review and deployment.

A separate Normal V3D comparison pinned six avatar positions across
the route, both sides of the torus seam and a return to the route
start. Across 14,762 paired active plants, counts, visibility,
world orientations, colors and root UVs matched. Some local mesh
anchors differed by up to 3.7 cm. Applying each mesh's world
transform reduced the maximum root-position difference to
3.7 micrometres. This checks the live scene's active instance
attributes independently of animated shading and framebuffer output.

A two-visitor packed-client check used PR head `dbd4c2e` and decoded
browser SHA-256
`39c4c62c5e20d27bd3fd0ccbcdb86ebff46fa90fe4bd31bd9d765ed5966f92bd`.
A Pi 5 V3D visitor in Normal walked 36.35 m over seven meadow
refills, and a separate Chromium SwiftShader visitor in Livianos
walked 10.34 m. Both fixture identities stayed in the same outdoor
run. Each client observed the other's final position within 7 mm
and its own position remained fixed while the other visitor walked.
This checks presence and independent movement with the packed
candidate. The visitors used fixture authentication, so independent
production sign-in and sustained rendering cadence remain open.

### Casa Linterna through an interrupted exterior load

The decoded client `3bb32179245d` from the
[verified protected release `f5d253f42e94`](STATUS.md#mosaic-loading-helmet--2026-12-07)
ran in a two-identity loopback fixture with the actual selected Casa
Linterna exterior manifest `2e67ade32f80` and all three hashed models.
The admissible view first drew the colored 32-triangle silhouette. In
Normal, releasing the distance model and then the near model switched
the visible child at a fixed camera. The four states retained the same
parent root position, scale and yaw. The invisible collision model
loaded separately and registered one collider for the house. This
fixed-camera test compared staged responses. A distance-based detail
switch remains untested here. In Livianos,
all three model requests returned 404 on the first attempt and retry,
and the loading silhouette stayed visible. A second fixture session
without house access received 404 for each exact asset route.

The same controlled handoff completed on physical Pi 5 V3D in Normal at
365 × 263. The root transform stayed fixed, and the invisible collider
registered after the separate collision download. The fixture's second
identity again received 404 for all three models. Livianos at 236 × 170
kept the silhouette through the three failed model downloads and their
retry, without registering a collider for the house.

The paired 620 × 468 Normal captures of the placeholder and near model
use the same player and camera positions. The [exterior loader](../src/toroidal-house-exteriors.mjs)
passes the saved facade dimensions to the generic silhouette. In these
captures, that silhouette is visibly smaller than the authored portico,
and its warm walls give way to lighter detailed stone. The identities
and response order were controlled in the fixture. Independent Home
sign-in and participant acceptance remain open. Track them and the
silhouette proportions in
[loading art #55](https://github.com/AlterMundi/holodeck/issues/55).

### Walking into the Casa Linterna entrance

On packed client `3bb32179245d` and exterior edition `2e67ade32f80`, a
synthetic visitor held W at a 3 m lateral offset from the entrance and
then along the centerline. With the collider registered, the final
grounded samples came to local approach depths of 2.21 m and 2.07 m,
respectively, in both SwiftShader Normal and physical Pi 5 V3D Livianos.
The last 380 ms or more of each sampled approach changed horizontal
position by at most 7 cm. The Pi doorway approach drifted at most 36 cm
sideways. At the entrance, pressing E returned the fixture hall with
HTTP 200 in both runs. The second fixture identity received 404 for all
three exterior models.

A separate ray probe of the approved collider hit the offset line at
1.60 m depth and the centerline at 1.465 m, at body heights of 0.7, 1.0
and 1.5 m. These are controlled exterior-input and transition results.
Independent signed-in entry and exit acceptance remains open.

### Casa Linterna detail thresholds and return to the path

The same Casa Linterna edition and packed client ran the return and
distance check in the SwiftShader Normal fixture. With both exterior
files loaded, nominal offsets of 70, 85, 104, 85 and 70 m selected near,
near, distant, distant and near. Within the 75–95 m band the previous
model stayed visible. The collider deregistered at 104 m and returned at 85 m even
while the distant model remained visible. All five samples used the
same exterior root. These fixed-position probes establish the distance
thresholds. The comparison below samples model selection during walking.

The physical Pi 5 V3D Livianos fixture used the same decoded bundle and
recorded the same model and collider sequence. The second identity
received HTTP 409 when trying the ordinary entrance command and remained
outside. All three asset requests from that identity returned 404.

In the SwiftShader Normal fixture, W brought the player to the entrance.
After entering by E, that player pressed E at the exit in the hall. Both
requests returned HTTP 200. Once the world was playable again, the
player was back outside, 1.1 cm from the authored landing in the
horizontal plane. A separate Pi 5 V3D Livianos visit repeated the entry
and return and landed within 1.2 cm. The room's return anchor matched
the exterior entrance descriptor. Real signed-in visitor acceptance
remains open.

### Walking across Casa Linterna's detail thresholds

Two controlled keyboard fixtures kept the house in view on decoded
client `3bb32179245d` and exterior edition `2e67ade32f80`. The outward
walk crossed 95 m with S, and the inward walk crossed 75 m with W.
Chromium SwiftShader Normal sampled 17 and 15 animation frames, respectively. Pi 5 V3D Livianos sampled 121
and 149. In each trial, exactly one detail model was visible in each
sample and the visible selection changed once. The captured draw callbacks
included both models on either side of the switch. The Pi used a 198 × 145
buffer. The sampled switch brackets were 94.84–95.34 m outward and
74.56–75.06 m inward in Chromium Normal, and 94.89–95.06 m outward and
74.95–75.06 m inward on the Pi. Frame pacing and visitor perception
remain open, as does coverage of every WebGL pass.

At a nominal 85 m, two additional SwiftShader day captures retained
opposite detail models at an identical sampled player and camera pose.
The same 22 × 12 pixel facade crop had median RGB [201, 203, 202] with
the near model and [210, 212, 214] with the distant model. The near GLB
lists three textures and the distant GLB lists none. The capture
establishes a local appearance difference. Its separate material and
shadow contributions remain open.

### Casa Linterna base-color comparison

In a separate SwiftShader Normal run on the same packed client and
exterior edition, the renderer reported shadow maps disabled. At 85 m,
a browser-only perturbation removed three base-color textures shared by
all five mapped near materials, then restored them on the same model.
The same 22 × 12 crop at (269, 216) in the 620 × 468 frames had median RGB [198, 203, 200] before, [213, 216, 218] with the maps
removed, and [198, 203, 200] after restoration. The normal distant model
measured [210, 212, 214]. The recorded camera position stayed fixed
through the near perturbation, and the sampled near and distant camera
poses matched.

Removing the maps made that crop 3–4 levels brighter per channel than
the distant model. The brightness step occurred with shadow maps disabled.
The contribution of shadows with those maps enabled remains unmeasured.
This comparison covers one crop under one daylight setup. The signed
edition remains served as authored.

### Casa Linterna at night across detail levels

Both fixed-position replays used the same packed client and exterior
edition with the browser clock set near `2026-12-07T04:00:00Z`
(01:00 in Córdoba). Each renderer reported shadow maps disabled.
Chromium SwiftShader Normal showed the night sky and illuminated porch
in its 620 × 468 screenshots. At nominally 85 m, the crop used in the
daylight comparison had median RGB [50, 54, 57] with the authored near
model, [62, 72, 88] with the five near materials’ base-color maps
removed, [50, 54, 57] after restoration, and [62, 70, 81] with the
distant model.
The near and distant samples matched in player and camera pose. Camera
position stayed fixed through the near perturbation.

In this crop, the farther facade remained brighter with the authored
materials at night. Without the near maps, the red median matched the
distant one, and green and blue were 2 and 7 levels higher. This measures
one facade patch and one night condition on the existing edition.

The physical Pi 5 V3D Livianos replay matched poses within the run
and recorded a 198 × 145 drawing buffer in a 360 × 264 screenshot.
A 12 × 7 facade crop at (157, 122) had medians of [59, 64, 60] near,
[72, 84, 91] with the maps disabled, [59, 64, 60] restored, and
[68, 64, 72] distant. The distant crop was brighter in red and blue,
with the same green median. With the near maps removed, all three
medians exceeded the distant crop. Restoring the maps reversed the
change in both profiles. The screenshot sizes and modes differ, so
compare the perturbations within each profile.

### Reproducing the selected Casa Linterna exterior

The [author's exterior exporter](https://github.com/AlterMundi/holodeck/blob/a2f245e/art/linterna/precinct/estate-exterior/export.mjs)
from Annie and Oliva's commit `a2f245e` reproduced selected edition
`2e67ade32f80` byte for byte. An isolated Chromium run used the declared
Three.js 0.182.0 and esbuild 0.24.2. The manifest and all three GLBs
matched the selected bytes. The generated geometry report matched the
digest in the manifest. The near and distant meshes contain 36,142 and
11,398 triangles, respectively. The exporter checked the parcel bounds,
the closed doorway, and clearance on 1,053 path samples.

The exterior's court materials use the stone texture in the near
model and flat colors in the distant model. The main limestone
material follows the same split. These source differences are consistent
with the base-color contribution measured in Holodeck. The source
reproduction used the existing signed edition as its reference.

### Casa Linterna stone palette in the selected export

The first texture in the near GLB of edition `2e67ade32f80`
has 16,384 opaque texels. Its unweighted mean after sRGB decoding is
linear RGB [0.649, 0.538, 0.376]. The source assigns this map to the
court base, lime and ivory materials, exported as near materials 0–2.
Their distant counterparts retain the same respective factors. The
distant GLB defines no textures. For
example, the court ivory factor [0.905, 0.823, 0.665] becomes roughly
[0.587, 0.442, 0.250] after multiplication by the mean texture value.

The main limestone texture has 196,608 opaque texels and a white
base-color factor. Its linear mean encodes back to sRGB [218, 202, 172].
The distant limestone source uses [219, 202, 171], within one RGB8 step
per channel of that mean. Both measurements use whole-texture averages
and precede UV coverage, scene lighting and tone mapping. A new palette
and its rendered color match remain open.

### Casa Linterna distant court palette preview

A browser-only comparison on client `3bb32179245d` and exterior
`2e67ade32f80` multiplied the distant base, lime and ivory colors by
the unweighted linear mean of the near court stone texture. Each of
the three original factors matched exactly one distant material. The
fixture changed only those material colors in memory and restored
them after the comparison.

Chromium SwiftShader Normal captured the existing 22 × 12 facade crop
at nominally 85 m. The player and camera positions matched in all four
captures within each run. Camera readback also matched rotation and FOV
between the original near and distant captures. Shadow maps were
disabled.

| Profile and light | Near | Distant | Distant with adjusted court colors | Distant restored |
| --- | --- | --- | --- | --- |
| SwiftShader Normal day | [196, 202, 200] | [210, 212, 214] | [198, 203, 200] | [210, 212, 214] |
| SwiftShader Normal night | [50, 54, 57] | [62, 70, 81] | [51, 52, 56] | [62, 70, 81] |

The physical Pi 5 V3D Livianos night replay used a 12 × 7 crop at
(157, 122) in a 360 × 264 screenshot, with a 198 × 145 drawing buffer.
The same checks confirmed matching positions in all four captures,
matching rotation and FOV for the original pair, three changed
materials, and disabled shadow maps. The near,
distant, adjusted distant and restored distant medians were
[59, 64, 60], [68, 64, 72], [65, 63, 60] and [68, 64, 72].

The adjustment brought every channel in the two software crops within
two RGB8 levels of the near model. On the Pi, the red and blue
differences fell from 9 to 6 and 12 to 0, while green moved from no
difference to 1 level.
This was a fixed-pose test of existing model bytes with a browser-only
color adjustment.

### Walking with the adjusted Casa Linterna court colors

Isolated keyboard fixtures on client `3bb32179245d` and exterior
edition `2e67ade32f80` applied the same three distant color changes
in the browser. They used S to cross 95 m outward and W to cross 75 m
inward with the house in view. Chromium SwiftShader Normal sampled 17 outward and 15 inward
animation callbacks. Physical Pi 5 V3D Livianos sampled 120 and 148.
Every sample reported exactly one visible detail model. The sampled
selection changed once per crossing. Separate draw callbacks included
both models and each of the three adjusted materials on both crossings
in each profile. The separate draw counts were 17 outward and 15
inward in Normal, and 119 and 140 on the Pi. The Pi used a 198 × 145
drawing buffer. The two streams were sampled independently, without
a per-frame pairing between visibility samples and draw records.

In Normal the switches fell between samples at 94.84 and 95.34 m
outward and 75.23 and 74.73 m inward. The Pi brackets were 94.89 and
95.06 m outward and 75.01 and 74.90 m inward. In both runs, a second,
uninvited fixture identity received no exterior descriptor and got
404 for all three protected assets.

The test covers model selection and drawing with a local material
change. Visual continuity while moving and real signed-in visitor
acceptance still need a revised owner edition.

### Exported Casa Linterna court palette candidate

A rebuild from Annie and Oliva's exporter `a2f245e` used the
[court palette change `038ccfc`](https://github.com/AlterMundi/holodeck/commit/038ccfc)
to apply the measured near stone tint to the three distant court colors. Candidate
manifest `59d5a3f0c81d` keeps the near and collision GLBs byte for byte.
The distant GLB `899ea50afe75` is 509,128 bytes, an increase of eight.
Its binary chunk is identical. The only changes to the parsed glTF JSON
are three base-color factors. Both distant files contain zero textures.

With those exact candidate bytes in an isolated fixture, Chromium
SwiftShader Normal crossed both thresholds using the same packed client
`3bb32179245d`. Each crossing had one sampled visibility switch and
both models drew. All three adjusted materials drew on both crossings.
An uninvited fixture identity received no exterior descriptor and three
asset 404s.

On a physical Pi 5 V3D Livianos night fixture at nominally 85 m,
the same sampled player and camera pose gave near and distant crop
medians of [59, 64, 60] and [65, 63, 60]. This reproduced the local
palette preview's medians on the same profile with the color baked
into the distant GLB. The existing published edition remains the
production reference. This candidate still needs the owning
publication and an independent signed-in visit.

The [draft source change #280](https://github.com/AlterMundi/holodeck/pull/280)
targets the Casa Linterna author branch. A local receiving rehearsal
staged both manifests and all four distinct GLBs by digest, then
started the same packed server `ade92ce6d607` three times with one
fixture state directory. It selected `2e67ade32f80`, then `59d5a3f0c81d`, and
restored `2e67ade32f80`.

An admitted fixture identity read all three current assets and their
exact digests matched in each start. Requests for the other edition's
distant digest returned 404, and an uninvited fixture identity
received no descriptor and three asset 404s. The exterior destination,
placement and distance thresholds matched on all three starts. The
house checkpoint matched byte for byte before and after, and the last
HTTP readback reproduced the first.
This exercises selection and rollback in a fixture with staged bytes.
Production publication and actual visitor acceptance remain open.

### Retained meadow orientations on the current client

The runtime change from [draft #123](https://github.com/AlterMundi/holodeck/pull/123)
applied unchanged to main `651443c`, above the deployed #125 buffer
update. The packed fixture compared decoded client `87acc6efb655`
with candidate `082982725ab9` in Normal. Six fixed world poses covered
the route start, two refills, both sides of the torus seam and return.
Chromium SwiftShader matched 14,762 paired active plants in count,
visibility, orientation, color, root UV and world position. The
Livianos comparison matched the active attributes of 5,964 paired
plants with at most 3.4 micrometres of world-root difference. The
candidate browser build passed, with 747 tests passed and 11 skipped.
The pose check measures scene attributes. It does not measure walking
cadence, animated framebuffer parity or resource cost.

On a physical Pi 5, a Normal comparison at the same 365 × 263 drawing
buffer reproduced the match for all 14,762 paired plants with zero
world-root displacement. The higher-resolution candidate visit stopped
at the 82 °C guard. The reduced viewport let both arms finish. The
candidate reached 81.8 °C, so these visits supply attribute evidence
without comparative performance timings.

Separately instrumented clients timed `placeField` from refill entry
through replacement of the active tile cache in the packed Chromium
SwiftShader world.
The control, candidate, candidate, control order produced 14 measured
refills per client and profile. Each refill reused 110 of 121 tiles.
Median elapsed work fell from 8.7 to 5.7 ms in Normal and from 4.5 to
3.2 ms in Livianos. First-fill timings varied. In Livianos the two
candidate runs took 21.4 and 26.8 ms against 14.6 and 20.2 ms for the
controls. This diagnostic excludes GPU submission and frame pacing.

The full-world V3D timing run stopped at the thermal guard. A separate
CPU-only Chromium trial on the physical Pi 5 then called `placeField`
at eight fixed cells with GPU rendering disabled, after two warm-up
visits per variant and graphics profile. Two control–candidate–
candidate–control sequences gave 28 retained updates and four first fills
per variant and profile. The median retained-call cost fell from 8.30 to
5.75 ms in Normal and from 3.30 to 2.20 ms in Livianos. The first-fill
medians were 32.00 versus 35.25 ms and 13.50 versus 13.65 ms, respectively.
The ranges overlap in both profiles. The board went from 71.4 to 72.5 °C
with no active throttle flags at either read. This isolates CPU-side
`placeField` cost. Keep #123 in draft until a moving full-world view
establishes the benefit with the regeneration cost.

The retained rotation uses the absolute root, yaw and frozen torus
edition. `placeField` is the sole writer of these samples and replaces
its tile map with the current window on each refill. Instancing copies
the stored rotation before composing against the moving anchor.

### Normal walking cadence with active meadow ranges

On physical Pi 5 V3D, the published browser and the packaged #125
candidate were compared in both orders. A later candidate visit
started at 82.9 °C. The first attempt at its reverse control started
with the board's thermal limit active and its result was discarded.
An unintended software rerun of that control was excluded. The cooler
candidate–published repeat started each visit below 77 °C and ended
with the thermal limit active at 85.1 °C and 84.5 °C, respectively.
Each accepted visit started in a fresh Chromium profile and walked
the route twice with Normal terrain and the same 517 × 346 drawing
buffer. Frame callback intervals were measured between the 4 m and
26 m marks. Each walk covered at least 38 m and seven field refills.

| Visit | Browser | Start temperature | Median intervals by walk (ms) | p95 intervals by walk (ms) |
| --- | --- | ---: | ---: | ---: |
| 1 | Published | 74.7 °C | 50.0 / 49.8 | 90.3 / 116.7 |
| 2 | Candidate | 75.7 °C | 50.0 / 55.2 | 89.2 / 101.8 |
| 3 | Candidate | 82.9 °C | 50.0 / 61.3 | 106.2 / 151.6 |
| 5 | Candidate | 76.8 °C | 50.0 / 60.6 | 101.7 / 102.9 |
| 6 | Published | 76.3 °C | 57.8 / 62.1 | 106.5 / 148.6 |

Across the four cooler visits, the median of the four walk
medians per browser was 53.9 ms for published
and 52.6 ms for the candidate. The medians of the walk
p95s were 111.6 and 101.8 ms. These are browser
animation callback intervals. The sample has too few visits to
characterize display presentation or a sustained user-visible
cadence gain. Thermal limits during the walks were not continuously
sampled. The lower submitted buffer bytes remain a separate
measured result.

### Cold sky atlas on the current browser

The existing [#106 bitmap-loading patch](https://github.com/AlterMundi/holodeck/pull/106)
was transferred onto the source of published browser `6781f90ed96d`
and tested in a disposable package differing only in the compressed
browser client. Two fresh Normal sessions on Pi 5 V3D each fetched
one 2,005,802-byte atlas. With the published client, the request
started at 17.73 s, the response ended at 19.51 s and the first
frame callback after texture submission was at 20.27 s. With the
candidate those points were 3.67 s, 14.55 s and 24.70 s.
The WebGL call itself fell from 365 to 59 ms. The candidate
still reached the post-submission frame later in this cold pair.

This is a sequential loopback pair on physical hardware, without
a matched thermal or network repeat. The result identifies where to
trace the remaining time between body arrival and texture submission.
It does not qualify the draft for release.

A reverse-order cold pair traced the candidate's response through
`Response.blob`, `createImageBitmap` and WebGL. The atlas response
ended at 7.59 s. The browser began reading the body at 16.51 s,
became ready to decode it at 18.25 s and received the bitmap at
19.54 s. Upload began 26 ms later. Reported main-thread long
tasks overlapped 11.43 of the 11.98 seconds from network response
to WebGL submission. Most of the gap preceded bitmap decoding.
That submission itself took 3.66 s in this run, versus 59 ms
in the first pair. The second pair used different world drawing
buffer sizes and does not rank cold-start performance.

A separate Pi 5 CPU profile used the same candidate browser.
The source map was built without changing the served browser bytes.
Between the atlas response and the start of reading its body
(16.79–23.76 s), 6.89 of 6.97 sampled seconds fell in Three.js
`WebGLProgram.onFirstUse`, called by `getUniforms` on the first
draw. That routine queries shader and program diagnostics before
initializing cached uniforms and attributes. The profile identifies
the path around the wait; it does not separate individual native
WebGL calls. This points at first-draw program work overlapping
loading, rather than an atlas decoder consuming that interval.

Native call timing on the same candidate and Pi 5 identified the
synchronization point. Of the 2.50 s from atlas response to body
read, a single `getProgramInfoLog` call overlapped 2.36 s.
The complete call lasted 2.66 s. Other first-use
`getProgramInfoLog` calls in the same visit took 7.49 and 3.81 s
outside that interval. These wall-clock waits may include
previously queued shader linking or other driver work. They
locate the stall at shader-program status readback and do not
measure the cost of formatting or retrieving the log alone.

A cold fixture on the same browser and Pi 5 suppressed only
`getProgramInfoLog` returns, leaving the remaining native diagnostics
and link checks intact. The two longest initial waits moved to
`getShaderInfoLog`: 7.48 and 2.65 s for programs in the same
ordinal slots as the previous 7.49 and 2.66 s waits. The latter
still overlapped the period between body arrival and reading.
This is evidence that skipping the first diagnostic moves the
synchronization point. It does not remove the underlying driver
wait or qualify a diagnostic change for release.

The same Pi 5 browser exposed `KHR_parallel_shader_compile` on
both measured contexts. A `COMPLETION_STATUS_KHR` probe immediately
before each first program log read returned incomplete in all
30 cases and took at most 0.1 ms. The following log reads for
the two largest initial programs took 7.47 and 2.72 s. This
establishes that the driver can report readiness without the
large blocking wait in this fixture. It does not establish a
startup gain from postponing any draw, which was not changed.

The two initial programs that waited 7.49 and 2.65 s during
world drawing were captured from the same candidate browser.
A fresh disposable Pi 5 Chromium profile linked their exact
GLSL in a standalone V3D WebGL 2 context. Both links completed
after about 215 ms while the main thread continued delivering
animation callbacks. Submitting both programs took 3.0 ms,
the slowest completion probe was 0.3 ms, and the longest
observed animation callback interval was 16.74 ms. This
isolates linking the programs alone. It excludes rendering
and the other GPU work from the original startup, and cannot
predict the cold-world improvement.

Matching the captured GLSL to the renderer identifies the 7.49 s
wait as the radial water material in `src/toroidal-terrain-renderer.mjs`
and the 2.65 s wait as the bloom prefilter in `src/cinematic-grade.mjs`.
The atlas response callback was delayed by those first draws. This
identifies the render passes to isolate during a startup trial and
leaves the cause of the driver wait open.

### Water and bloom during cold startup

Four Normal starts on Pi 5 V3D used fresh Chromium profiles and
the same instrumented sky-atlas candidate. The diagnostic switches
kept the water meshes out of rendering or set the bloom pass and its
composite strength to zero. All arms kept the scene, final composite
and sky atlas. Each skipped pass was restored after the browser
reported entry and the first animation callback after atlas upload.

| Deferred until entry | Callback after atlas upload | Entry observed | Longest program log wait before entry |
| --- | ---: | ---: | ---: |
| Control | 27.57 s | 27.60 s | 7.52 s |
| Water | 29.89 s | 23.54 s | 7.33 s |
| Bloom | 24.80 s | 31.11 s | 7.47 s |
| Water and bloom | 28.15 s | 28.17 s | 7.35 s |

The control's 7.52 s wait was recorded when Three first used the
water program. With both passes deferred, a 7.35 s wait surfaced
at the final composite's matching shader signature. This is
consistent with a synchronous query draining earlier GPU work.
Both effects deferred together left entry 0.57 s later than the
control in this run. Deferring water alone made the entry sample
4.06 s earlier while the callback after atlas upload came 2.32 s
later. The test was one visit per arm in fixed order,
with the board at 71.9–78.5 °C at launch. Entry is a harness
observation and not a direct measurement of a visually complete
frame. No code or renderer setting was deployed.

### Cold startup in Livianos

Two additional cold Pi 5 V3D visits used identical diagnostic client
bytes in Livianos at 374 × 250. The profile naturally omitted bloom.
In the control, the first water program readback took 7.71 s after
the coarse terrain draw. Deferring water moved a 7.52 s wait onto
the next standard material, whose compiled source lengths matched
the following program in the control. No water draw appeared before
entry in the deferred arm. Its first water query took 0.91 s after
restoration. The longest frame gaps were 9.37 s in the control and
8.45 s with water deferred.

| Water timing | Callback after atlas upload | Entry observed |
| --- | ---: | ---: |
| Existing order | 28.63 s | 35.15 s |
| Deferred until entry | 25.08 s | 41.39 s |

The profile and deferred draw kept the first multi-second wait.
The location of the wait changed, while the earlier atlas callback
did not translate into earlier entry. This was one run per arm,
at 73.6 °C and 76.8 °C when Chromium started. The result supports
investigating the earlier terrain draw and GPU queue rather than
shipping a draw-order change from these samples.

### First coarse terrain draw on Pi 5

This diagnostic changed only the terrain material's visibility during
startup. The water child meshes stayed in the scene and used their
ordinary material. The four fresh Chromium profiles used identical
diagnostic browser bytes in paired Normal and Livianos runs. The
fixture restored the terrain after observing programmatic entry and
the animation callback after atlas upload.

| Profile | Condition | First terrain draw | First water draw | Longest program log wait before restoration | First program log wait after terrain draw |
| --- | --- | ---: | ---: | ---: | ---: |
| Livianos | Existing order | 7.84 s | 15.61 s | 7.74 s | 7.74 s |
| Livianos | Terrain deferred | 29.78 s | 7.74 s | 2.47 s | 7.66 s |
| Normal | Existing order | 8.30 s | 15.86 s | 7.52 s | 7.52 s |
| Normal | Terrain deferred | 40.69 s | 7.98 s | 2.66 s | 7.44 s |

The earlier readback at the water program includes time from the
preceding terrain draw. Water already drew before the terrain in
both deferred runs. After the terrain was restored, the long wait
reappeared at the following program readback. This separates the
dominant first-draw cost from the earlier water and bloom query
locations in the browser trace. The terrain program source lengths
matched within each profile. Each condition ran once. Chromium
started at 74.1–79.6 °C, and the adaptive Normal drawing buffer
observed at entry differed between runs. The fixture renders an
incomplete scene before restoration. These measurements isolate a
wait and leave complete cold walks with both avatars unqualified.

## Cave spur junction at walking height

The current terrain already reserves the turn from the main path toward
the cave. In release `7f4ea6703736` the per-fragment worn tread starts
late at this junction. The near path in the approach frames reads as a
gap between the plants, then the existing earth becomes visible farther
up the spur. This appears in full local day and at night at the same
walking-height camera.

The material change extends the existing worn earth through the dry
junction using the existing radial width and the same soil, roughness
and low-sun response. Its coverage fades through the join and is
constrained to the approach. The existing route and its grade, the
planting mask and the cave mesh retain their existing data.

The first physical screen used a Pi 5 with Broadcom V3D in Normal and
Livianos. At four fixed poses the day and night frames shared the same
camera position, direction and 63.47° field of view. Local daylight was
1 and 0. Both profiles walked about 39 m to the far pose in both lighting
conditions. Normal used the same three existing Sand3D model requests and
Livianos used none. The trial used game fixtures.

In Normal, the 52 × 48 pixel crop of the junction tread had a mean
absolute per-channel difference of 15.53 levels by day and 6.25 by
night. The night crop changed from green toward less saturated earth
without a broad brightness increase. The sky control stayed within
0.01 levels and the established farther tread within 0.32 levels. In
Livianos, the corresponding tread deltas were 13.64 and 5.58 levels.
The sky control matched, and the farther tread was within 0.02 levels.
These are framed crops. The night legibility also depends on the shape
of the tread and its contrast with the plants outside it.

The final source anchors the join directly to the spur's start and handles
either sign of the world coordinate in the generated shader. The exact
candidate and predecessor ran in this order:
predecessor, candidate, candidate, predecessor. At 473 × 286 the Normal
walks were about 19 m. Across six shared 2 m position bins, the
candidate-minus-predecessor median frame-interval difference was +2.3 ms
and −5.2 ms. The candidate repeat varied by −5.1 ms. Walk starts ranged
from 77.7 to 80.4 °C and all arms reached current limiting flags. Long
intervals occurred on both editions. These walks cover the junction in
motion under those conditions. Sustained thermal and participant
qualification remains open.

The [protected release](STATUS.md#dry-trail-at-the-cave-turn--2026-12-06)
retains the existing world and access, with the prior package installed
for rollback.

## Low sky colour and lake reflection

The horizon has its own radial up direction at each point on the torus.
This treatment trades some of the low celestial atlas for the existing air
colour and gives the atlas a warmer grade through that part of the sky.
The sky and the water use the same angular fade and colour coefficients.
The fade ends at a sine of elevation of 0.38, about 22°. At full daylight
the existing branch skips the night grade. This uses the same sky and
water draw passes and texture samples.

On physical Pi 5 V3D, matched trail poses in Normal and Livianos covered
local daylight 1.0, dusk 0.588 and night 0.0. The selected daylight sky
crops matched pixel for pixel. The dusk low-band change was about 1 RGB
level per channel on the 0–255 scale. At night, mean display luma in
that band rose from 5.75 to 7.17 in Normal and 8.28 to 10.12 in
Livianos. At one sampled canopy edge the gap between the sky and
canopy rose from 4.87 to 5.67 levels in Normal and 5.92 to 6.72 in
Livianos.

The final Normal client repeated the comparison with the Galactic centre
about 11° above open water on the simulated May night. At the same
camera and 473 × 286 buffer the bright sky crop went from 137.06 to
121.63 mean display luma. Its visible shimmer went from 57.52 to 52.29.
An open-water control was within 0.001 RGB levels per channel. Those
frames kept 133 calls and 215,586 triangles. An upper-sky control above
the fade covered 155,628 pixels and matched exactly.

The final Normal night sweep used the same camera path and fixed buffer.
After parking the browsers at 77.65 and 78.20 °C, the passes started at
82.05 and 80.95 °C, with no current limit flags. The interval median
was 46.65 then 46.90 ms, with p95 at 92.4 then 97.3 ms. Whole-composer
GPU medians were 48.43 and 47.24 ms over 15 samples each. Both passed
into the soft thermal limit, so these short measurements describe this
test. Sustained pacing and independent participant acceptance remain open.

The [protected release](STATUS.md#low-night-sky-and-lake-reflection--2026-12-06)
retains the world and access, and keeps the previous package installed
for rollback.

## Inner woodland in flight and in cinema

Four continuous approaches on physical Pi 5 V3D used the deployed
`dd5cbfcded45` game at 13:00 and 23:10 Argentina in Normal and Livianos.
The solar model puts those inner-arc samples at local twilight and
night, respectively.
The pilot flew from 685 m to 470–472 m from the same rooted inner-arc
tree. Its original distant canopy changed to the lit spreading tree
between 531 and 528 m, with the same root and one instance in every
sampled frame. The fixed 374 × 250 buffer recorded p95 intervals of
19.0 / 33.3 ms in Livianos and 67.9 / 66.4 ms in Normal at night / twilight.
These are short route observations. Thermal conditions varied across
the passes, including present throttling in the Normal night run.

The same rooted tree was then viewed from one fixed night pose within its
8 m geometry hysteresis band. The software Chromium fixture selected the
two existing materials using the normal distance history. The crop around
the crown changed from 15.97 to 12.91 mean display luma and back to
15.97 on a 0–255 scale. The neighbouring slope crop remained at 12.30.
That is a local difference at an enlarged 14° framing. The continuous
route kept the crown rooted. It does not establish the visual severity of
that local material step at ordinary field of view.

The larger defect was the separate cinema camera cutting the scene at
400 m. At a fixed 538 m frame the crown and slope were clipped despite
being present in the scene. The player camera used 10,000 m. The
[#209 change](https://github.com/AlterMundi/holodeck/pull/209) copies the
player camera's far plane when Holodeck initialises its cinema camera.
Both keep their existing camera controls, HUD and world placement.

In the exact candidate the actual Cine button entered and left the
camera, retaining the 10,000 m extent after a viewport resize. The
nighttime Livianos parity pose kept 38 draws and 16,596 triangles in
both player and cinema views. The Normal pair kept 54 draws and 22,028
triangles, with short p95 intervals of 34.3 and 34.7 ms for the player and
cinema views during that run. The software predecessor Cine view
submitted 17 draws and 11,995 triangles because it culled distant terrain.
Restoring the player's horizon costs more than that clipped view. Independent
signed-in testing, larger cinema sweeps and the shared art comparison
stay open in [#3](https://github.com/AlterMundi/holodeck/issues/3) and
[#25](https://github.com/AlterMundi/holodeck/issues/25).

## Low-sun balance at the woodland handoff

The fixed night camera inside the tree's hysteresis band isolated a
brightness step between the skyline and lit meshes. Reducing the existing
skyline material factor lowered the brightness of two canopy forms while
the control slope stayed stable. A temporary silhouette mask also isolated
146 pixels shared by both meshes of the spreading tree. There the mean
display luma was 20.52 for the original skyline, 12.87 for the
0.18 probe and 8.61 for the lit tree. The setting reduces the difference
in both placements while preserving each model's silhouette.

The selected shader uses the existing crown distance envelope. The
adjustment is strongest at full night and fades away by local daylight
0.24. At unchanged night lighting the original palette returns by 900 m.
The switch distances, roots, terrain and draw passes stay the same.
The final exact V3D Livianos capture reduced the crop difference between
the two representations from 3.05 to 0.67 display-luma levels in the
spreading tree view. The adjoining slope remained 12.26. The V3D Normal
capture of a different canopy form showed a 0.11 level gap in the exact
candidate. Its restored skyline crop varied by 0.26 levels from its
first sample. These numbers describe the framed patches, including any
other crowns that overlap them.

The exact software Chromium match kept both observed crops pixel-identical
at local full daylight and at night 970 m from the tree. Physical Livianos
also rendered at local crepuscular daylight of about 0.345. The toroidal
astronomy uses the viewer's mapped latitude and longitude. The older
13:00 Argentina samples in the inner arc had local daylight 0.26–0.53,
which puts those samples in twilight. The wider day/night art review,
other woodland types and independently signed-in participants remain
tracked in [#25](https://github.com/AlterMundi/holodeck/issues/25) and
[#3](https://github.com/AlterMundi/holodeck/issues/3).

The exact candidate also completed a continuous night flight on physical
Pi 5 Livianos from 685 to 470 m from the root. All 502 sampled flight
frames kept exactly one instance at that root. The representation switched
between 529.53 and 528.43 m. The 38.9 ms p95 describes this warm flight
and is not a matched performance comparison. The [protected release](STATUS.md#night-skyline-crown-balance--2026-12-06) retains the running world
and the preceding rollback.

## Trail readability in the protected browser

The Pi 5 V3D fixture captured 18 frames on the browser bytes selected by
protected release `6666aca875fd`. It tested the meadow approach, the
reverse view along the path and the bend toward the rock pinnacles in
Normal and Livianos. Player and camera positions matched across both
profiles and all three times at each viewpoint. Solar daylight was 1,
0.572–0.681, and 0 for the three sampled times. Both profiles used the
same 374 × 250 drawing buffer and completed without browser errors.

The near tread is visible in every night frame. Its continuation at
distance, especially toward the bend, loses separation from adjoining
ground in both profiles. Along the near verge, Normal adds visible
plant detail and retains the 14 instanced Sand3D placements across
the three batches. Livianos keeps the path and the coarse canopy
without those batches. The bend has lit plant accents near the player
in Normal, while the distant turn itself is still difficult to read.

Across the nine frames, Normal submitted 173–256 draws, while Livianos
submitted 92–105. These are scene-wide renderer counters, not the
incremental Sand3D cost. The Normal start reported active thermal
throttling, so these frames supply visual and draw-count evidence only.
This is a matched stationary fixture rather than a walking or participant
test. No art asset or release changed.

### Exterior composition against the written art brief

The exact installed package `46931632b8af` was captured in a Pi 5 V3D
fixture with Normal and Livianos. The 18 images match position,
orientation, FOV, aspect and the 374 × 250 drawing buffer across the
profiles. Each profile covers meadow, reverse trail and rocky bend at
13:00, 19:42 and 23:10 Argentina. This comparison uses the retained
brief's path and landscape criteria. At the time the selected
Gemini frames had not yet been recovered.

| Brief criterion | What the in-game views show |
| --- | --- |
| A warm readable path | Day and dusk keep the approach and reverse route distinguishable from the banks. At night the near tread remains visible in both profiles, while its continuation and the bend lose definition. |
| Layered meadow and distinctive silhouettes | The reverse view separates foreground grass, tree line and far ridge best in daylight. Normal adds denser vegetation and some visible light accents. The rocky pinnacles mark the bend in both profiles, although the low ridge and middle-distance foliage merge into the ground at night. |
| An open sky that gives color and scale | The dusk disc and warmer horizon separate the sky from the land in the reverse view. The other two dusk views have less color separation. At night the stars are visible, while the terrain silhouettes give fewer depth cues. |

These stationary third-person shots do not cover the house facade,
astral passage, moving transitions or material closeups. The matching
poses support a composition comparison in the sampled views. They leave
direct visual acceptance against the selected plates and participant
acceptance open in [world art #3](https://github.com/AlterMundi/holodeck/issues/3)
and [biomes #25](https://github.com/AlterMundi/holodeck/issues/25).
The Normal run started with live thermal limiting. No render timing
conclusion was taken from this check.

### Recovered Gemini selection and receiving views

The three images selected in Nicolás's visual direction on November 25
were recovered from the retained original and verified against its
SHA-256 records. The November 26 night-residence concept remains
a later reference.

| Selected frame | Dimensions | SHA-256 prefix | Visible reference |
| --- | ---: | --- | --- |
| Astral passage | 1331 × 743 | `e17c570e4487` | Gold and cyan threshold against a dark sky, with a luminous opening and a `Cambiando de lugar…` caption. |
| Exterior and expanded map | 1207 × 673 | `66b85fc4d7f4` | Shaded terrain map layered above meadow, conifers and distant ridges. A masonry path leads to the house while the celestial arc stays above the horizon. |
| Exterior and circular minimap | 1376 × 768 | `74eed29aabd2` | The same composition with a compact compass ring and framed HUD. |

The passage artwork in the physical Pi 5 retry capture
(`46931632b8af`) follows the palette and central threshold, with
centered waiting text and Retry legible in the later stills. The reference has a stronger
interior swirl and radiating light; the receiving still has a calmer,
darker opening. The shot does not compare perceived motion or passage
duration. [Waiting and retry captures](a2ui-migration.md#passage-artwork-during-fallback-and-retry)

The 374 × 250 physical exterior views on `46931632b8af` preserve a
readable near trail in daylight and dusk and distinguish the pine
line in the reverse view. The two reference exteriors show deeper
layering: dense and varied blades close to the avatars, a darker
middle band of trees, several desaturated ridges and a warm,
distinct celestial streak. The live views show a sparser, smoother
daytime foreground, and the bend has distinct rock pinnacles.
Those reference frames are over 1200 pixels wide. The camera,
scene and lighting differ. The exterior captures do
not establish parity of the house facade or the full lighting route.

On exact deployed client `87acc6efb655`
([package `0158910c1659`](STATUS.md#world-keyboard-focus-name--2026-12-07)), an isolated Normal SwiftShader visit used one outdoor camera for
both map shapes at 1207 × 673. Both live shapes use the same top-right framed panel
with close and format controls. The references distinguish a
larger expanded map with more terrain-relief detail from a small circular
compass with less surrounding chrome. In the capture the current
dock expands into labeled controls over the lower scene. The
selected concepts distribute tools between smaller strips and side
panels. Their portraits, character levels, quest markers, chat text,
skill bars and combat orders are illustrative. The quality target
concerns visual hierarchy and material depth around real controls.

### Distance haze at the reverse trail

A browser-only probe on the exact installed client `87acc6efb655`
(package `0158910c1659`) kept one reverse-trail camera and compared
the original coefficients (factor 1), factor 1.6 in the terrain
haze exponent, factor 1.6 in the terrain and skyline-material haze
exponents, and a return to factor 1. All frames used the instrumented
shader programs. The haze ceilings and layout stayed fixed. Chromium
SwiftShader ran at Normal with a 680 × 456 viewport. The first two
daylight passes were discarded as resolution or scene batches were
still settling. The final daylight and dusk frames held the same
374 × 250 buffer, 173 draw calls and 522,851 submitted triangles.
The fixed scene times were 13:00 and 19:42 ART.

The terrain probe lightened the ridge in both series. Mean absolute
RGB-channel changes on the 0–255 scale were 4.75 by day and 10.94 at
dusk in the ridge crop, and 0.48 and 0.56 in the foreground crop.
The crops use inclusive coordinates in the upscaled screenshot:
x 278–384 and y 118–129 for the ridge, x 473–594 and y 295–310 for
the foreground. Each mean returned to 0.00 at two decimals after
restoring the original coefficients. A direct comparison with the
terrain-only arm found no detectable additional skyline-material
effect in those crops at the same precision. Animated vegetation
continues between screenshots, so this comparison cannot assign
changes in the rest of the image to the skyline material.

The scene retained its sparse foreground and woodland. The selected concepts'
dense verge, dark conifer band and successive ridges remain open.
The probe ran in an isolated fixture. It gives no physical GPU
cost or independent visitor result.

### Silhouette of the existing trail-side tufts

An isolated Normal SwiftShader browser loaded and hash-checked client
`87acc6efb655` from [package `0158910c1659`](STATUS.md#world-keyboard-focus-name--2026-12-07).
The probe patched the `Trail-side tufts` main material during four
daytime captures: factor 1 for height and
spread, 1.45 for height alone, 1.45 for height and 1.28 for spread,
and factor 1 again. The probe checked the original instance matrices and draw counts
before and after each capture. The probe scales the blade vertices in object
space and corrects the normals for that scale.

The 374 × 250 drawing buffer, camera, 36 tuft transforms and draw
counts matched within each viewpoint. The two factor-1 captures
bracket each run. The table counts pixels in the full 680 × 456
screenshot with a maximum absolute RGB-channel difference of at
least 12 on a 0–255 scale relative to the first factor-1 image.

| View | Draw calls | Submitted triangles | Height only | Height and spread | Factor 1 repeated |
| --- | ---: | ---: | ---: | ---: | ---: |
| Spur | 247 | 814,032 | 16,558 | 23,962 | 22,966 |
| Lower approach | 248 | 659,662 | 3,101 | 3,644 | 4,277 |

The spur camera looks across the slope, away from the ribbon's main
sequence on the lower approach. The lower-approach comparison uses
a camera facing along that planting. At the spur, the variation between unchanged captures is comparable
to the adjusted frames. On the lower approach, it exceeds both adjusted
frames at each of the three thresholds checked (4, 12 and 24). Animated vegetation and avatars continued
between screenshots. The full-frame comparison cannot resolve the
incremental effect on the target plants. It gives no reason to adopt
these scale values. A subsequent isolated comparison needs to locate
the projected tufts and separate those pixels from moving ground
cover before the scale can be evaluated in a moving scene.

The test kept the same draw submissions because it changed vertex
positions within existing instances. It provides no GPU timings or
participant evidence. The isolated shader was never installed.

#### Isolated silhouette at the lower approach

The same exact software-rendered client drew the 36 existing tufts
by themselves into a 374 × 250 binary mask, using the lower-approach
camera and the mesh's world and instance transforms. The offscreen
pass used a white shader output on a cleared RGBA target, marking
a pixel when its red channel exceeded 127. The rest of the scene
was absent. The four masks were rendered synchronously from one
camera state.

| Variant | Pixels covered | Added vs. baseline | Removed vs. baseline |
| --- | ---: | ---: | ---: |
| Baseline | 111 | 0 | 0 |
| Height ×1.45 | 164 | 91 | 38 |
| Height ×1.45 and spread ×1.28 | 191 | 96 | 16 |
| Baseline repeated | 111 | 0 | 0 |

The repeated baseline mask matched byte for byte. The combined scale
raised the silhouette coverage by 80 pixels, from about 0.12% to
0.20% of the offscreen frame. This establishes that the scale changed
the projected geometry, while putting the small potential coverage in
context. The mask omits occlusion by the rest of the world, shading,
and motion. It provides no physical performance or visibility result
for the composite scene. The isolated pass made no change to the
installed build.

#### Meadow layers at the lower approach

A second isolated SwiftShader pass used the exact same package and
lower-approach camera. The cloned meadow materials retained their
existing wind and distance-fade shader code, with viewer and wind
values fixed during the capture. The measured reduced-motion wind
multiplier was zero. Only the near meadow's blade geometry was
scaled (width ×1.18 and height ×1.30). The viewport, projection
and the 374 × 250 mask target matched across the seven renders.

| Drawn layers | Submitted instances | Mask pixels | Lower-half pixels |
| --- | ---: | ---: | ---: |
| Trail-side tufts | 36 | 111 | 89 |
| Near meadow | 385 | 1,041 | 258 |
| Outer meadow | 1,796 | 602 | 0 |
| All three at baseline | 2,217 | 1,743 | 347 |
| Near meadow with scale | 385 | 1,496 | 348 |
| All three with scale applied to near meadow | 2,217 | 2,188 | 437 |

Recounting the saved masks verified the lower-half column (rows
125–249). Both combined masks equal the pixel unions of their
three individually drawn layers, including the scaled near mask
for the scaled variant. Returning to the baseline scales reproduced
the original combined mask byte for byte. In this view, the near meadow has the largest projected footprint
of the three layers. Scaling it adds 445 net pixels to their combined
mask, from 1.86% to 2.34% of the frame. Its effect is measurable
without adding instances to the cloned meshes. Terrain and other objects
were absent from the mask, so these pixel counts do not measure
how much grass a player sees. Detailed grass tiles, flowers and
the Sand3D models were outside this comparison. The variant remains
a software diagnostic. It has no physical timing or participant result
and was not installed.

#### Near meadow in the scene along the approach

The exact installed client `87acc6efb655` drew the main world scene
into a 374 × 250 color and depth target at two poses in the Normal
SwiftShader fixture. One was the lower-approach start, and the other
was captured while W was held after the Explorer moved 3.41 m.
For each pose, one synchronous browser task drew factors 1, the
candidate (width ×1.18 and height ×1.30), and factors 1 again.
Only the near meadow's main material received the scale. Terrain
and actors are visible in the retained PNGs. The direct render
reused baseline shadow maps without drawing a candidate shadow pass.
It bypassed compositor post-processing and the HUD.

| Pose | Near meadow instances | Pixels changed by at least 12 | Of those, lower half | Changed after restoring |
| --- | ---: | ---: | ---: | ---: |
| Start | 385 | 525 | 92 | 0 |
| 3.41 m into the walk | 378 | 621 | 317 | 0 |

The pixel threshold is the largest absolute RGB-channel difference
from the factor-1 capture on a 0–255 scale. The lower half means
rows 125–249. A binary comparison verified identical original and
restored PNG bytes within each pose. At both poses, the matched
PNGs show local changes to blade silhouettes and the same broad
gaps in the verge next to the tread. This comparison samples two
poses along one walk. They do not establish continuous animation quality,
performance on physical hardware, or participant acceptance.
This renderer probe was not installed.

#### Redistributing existing meadow tufts along the verge

A browser-only variant moved 52 near-meadow tuft instances whose
roots projected outside the current camera with a margin. It placed
them in two irregular bands, one on each side of the lower approach.
It retained the donor matrix scale and left vertex and instance colors
in place. Each new root used the terrain elevation, toroidal
orientation and matching UV. Positions were about 5.91–7.60 m
laterally from the centerline. They passed the fixture's tread and
residence-clearance checks and the Linterna grass-cover gate (≥0.97). This was a foreground placement
probe using the original budget, without changing the plant generator.

The Normal SwiftShader browser used exact client `87acc6efb655` and
matched the camera positions and orientations from the scale probe.
Within each pose, baseline, redistribution and restore were drawn to
one 374 × 250 target from one scene state. Terrain and actors are
visible in the retained PNGs. The direct scene draw bypassed the
compositor and reused baseline shadow maps without redrawing shadows.

| Pose | Near meadow instances | Pixels changed by at least 12 | Of those, lower half | Changed after restoration |
| --- | ---: | ---: | ---: | ---: |
| Start | 385 | 400 | 273 | 0 |
| 3.41 m along the path | 378 | 313 | 194 | 0 |

The threshold is the maximum RGB-channel difference from baseline,
with rows 125–249 counted in the lower half. The restored PNGs matched
byte for byte. The stills show small clumps now occupying some
previously bare ground along the verge, with gaps still visible.
Redistribution changed more lower-half pixels than scaling at the
starting pose (273 versus 92) and fewer after the walk (194 versus
317). That distribution is different from an increase in plant
size, and the pixel count alone does not rank their appearance.
The same destination roots were used in both poses. Donor selection
was camera-relative and the experiment does not qualify a placement
policy for continuous navigation. The prototype gives no physical
GPU cost or participant acceptance. It was not installed.

#### Root availability across the outward and return walk

The exact `87acc6efb655` client advanced 12.52 m in world Z along
the approach and returned to within 3.1 cm in the ground plane
of the starting position. The Normal SwiftShader fixture recorded 22 checkpoints at
stage boundaries and changes in the near or outer meadow instance
lists. It keyed each root by its original toroidal UV pair. The
fixture observed six distinct near lists containing 378–435 roots.
At the return the ordered near and outer lists matched the start.

| Root selection | Present at every checkpoint |
| --- | ---: |
| Near layer | 187 |
| Either layer | 1,539 |
| Near layer in the fixed strip behind the start | 0 |
| Outer layer in the same strip | 263 |
| Either layer in the same strip | 401 |

The fixed strip is all submitted roots with an unwrapped torus
longitude of less than 14 m along the major ring. Its boundary is
about 4 m behind the starting point. Of the 401 persistent roots
in this strip, 138 switched between near and outer. This measures
draw-list membership rather than per-pixel visibility. The strip
has no stable supply for an offscreen-donor policy restricted to
the near layer. This does not establish that borrowing outer
instances preserves appearance or the cost of the near mesh.
The installed generator and rendering were not modified.

#### A fixed outer-layer donor roster during a rendered walk

The exact `87acc6efb655` client ran a second Normal SwiftShader
walk with a fixed roster of 52 outer-meadow roots from the previous
checkpoint intersection. The roster was keyed by toroidal UV and
mapped one-to-one to the same 52 verge destinations used in the
earlier stills. Before each normal composer call, the browser probe
moved the matched entries to those destinations. Immediately after
the call it restored the original matrices and UVs. The donor geometry
and colors remained those of the outer mesh.

All 52 donor entries were present on all 70 measured calls, including
28 on the outward leg and 28 on the return. The walk advanced 12.97 m
in world Z and ended 0.31 m in the ground plane from its start. The
CPU-side outer instance count ranged from 1,611 to 1,796 across the
route. The probe recorded that it matched before and after each call. The maximum CPU readback error in
any planted world position was below 0.000001 m.

The ordinary browser rendered all three screenshots while the probe
was enabled, at start, turn and return. They sample different camera poses
without baseline pairs, so they do not isolate a visual improvement.
The count and coordinate checks establish continuity of the chosen
placements over this specific route in the fixture. Matching each
destination from a previous route's intersection and uploading
attributes around each draw are diagnostic methods. They give no
physical performance measurement, mode parity, or participant result.
No runtime variant was installed.

#### Matched views of the fixed outer-roster variant

The exact `87acc6efb655` Normal SwiftShader client used the same 52
outer-layer donor identities and verge destinations as the rendered
out-and-back. At three points on the outward leg, the probe drew
baseline, redistributed, and restored states in one synchronous
task per pose. Terrain and actors are visible in the retained PNGs.
The direct 374 × 250 scene draw bypasses the post-processing composer
and disables shadow-map updates. The measured differences therefore
exclude refreshed shadows for the relocated tufts. Held W input
advanced the camera between the three captures.

| World Z advance | Outer instances | Pixels changed by at least 12 | Of those, lower half | Pixels changed after restoration |
| --- | ---: | ---: | ---: | ---: |
| 0 m | 1,796 | 401 | 295 | 0 |
| 6.41 m | 1,768 | 212 | 163 | 0 |
| 12.75 m | 1,723 | 0 | 0 | 0 |

The comparison uses the largest absolute difference of RGB
channels per pixel on a 0–255 scale. The lower half is rows 125–249.
At the last pose there was no pixel difference even at threshold 1,
although the probe applied all 52 relocations. The result distinguishes availability of the fixed
roots from visible coverage along the route. The comparison does not isolate clipping, occlusion or
other rendering causes for the zero difference. The first two
pairs show a local change to verge clumps. It remains a software
candidate with no physical GPU or visitor result and no installation.

#### Reach of the fixed-budget verge band

The same Normal SwiftShader client `87acc6efb655` directly drew two
fixed layouts using the same 52 outer-meadow donors, dimensions
and count. Both bands started at 17.75 m in the approach chart. The
short band extended to 33.44 m and the longer band to 45.44 m. Both
used the same lateral pattern and passed the existing prototype's
tread, residence clearance and Linterna grass-cover checks. At
each pose, baseline, short, long and restored draws shared one camera
and one 374 × 250 target with shadow-map updates disabled.

| World Z advance | Roots in camera clip volume, short / long | Padded boxes not trivially outside, short / long | Changed pixels ≥12, short / long |
| --- | ---: | ---: | ---: |
| 0 m | 41 / 43 | 42 / 45 | 401 / 227 |
| 6.64 m | 17 / 33 | 20 / 34 | 165 / 144 |
| 12.58 m | 0 / 22 | 1 / 22 | 1 / 121 |

The box test rejects a plant if every corner of its object-space
geometry box, padded by 0.25 units per axis and transformed by the
instance and camera, falls beyond the same clip plane. It does
not test terrain or vegetation occlusion. The pixel test counts pixels whose maximum absolute
RGB-channel difference from baseline is at least 12 of 255.
A byte comparison of each baseline and restored PNG matched. At
the last pose the short band has no roots in view and only one
padded box survives the clip test. The longer layout produces a
small image change there, while changing fewer pixels at the start
and midpoint. This establishes a geometric reach constraint and a trade in the
distribution of image changes, without ranking the art quality or
measuring physical GPU cost. The prototype was not installed.

#### Physical Normal and Livianos at the lower-approach start

A Pi 5 Broadcom V3D browser used the same lower-approach setup
in separate Normal and Livianos fixtures. The source checked the
served client against hash `87acc6efb655` before capturing. The
pose setup requested the same spawn and orbit in both profiles.
Each profile drew its baseline, short band, long band, and
restored state synchronously to a 374 × 250 target with its
shadow-map updates disabled. The same 52 destinations per band
were used in both modes. Livianos used 52 donors from its lower
seed budget, so plant identity and geometry need not match Normal.

| Profile | Short band pixels ≥12 | Long band pixels ≥12 | Restored pixels ≥12 | Restored pixels with any RGB difference |
| --- | ---: | ---: | ---: | ---: |
| Normal | 407 | 225 | 0 | 682 |
| Livianos | 364 | 241 | 0 | 718 |

Pixel counts are relative to each profile's own baseline, using the
maximum absolute RGB difference per pixel on the 0–255 scale. Exact
restore assertions failed in both runs after saving the PNGs and
before writing the structured route result. An independent decode of all
saved PNGs found no alpha changes and no restored pixel reached the
diagnostic threshold of 12. The close-to-start data reproduce the
larger local pixel change for the short band at that threshold. They
do not establish a complete profile-to-profile equivalence.

An earlier Normal walking attempt saved the start and middle pairs.
It stopped at the third pose because the selected donor roster was
incomplete. This is a physical-route limit of the diagnostic roster,
which was selected on the software route. Entry and exit temperatures
were 69.7–75.7 °C in the fixed Normal run and 73.0–76.3 °C in Livianos.
All four checks returned `0xe0000`, with historical bits set and
current flags clear. The endpoint reads do not exclude a transient
limit. These are two static profile comparisons plus an incomplete walk,
with no sustained
GPU timing or visitor result. No variant was installed.

#### Physical GPU timings for the short and long verge bands

The exact `87acc6efb655` fixture timed selected ordinary composer
calls at the lower-approach start on Pi 5 V3D with
`EXT_disjoint_timer_query_webgl2`. A matrix and UV update placed
the 52 donors before each window. No window measured the placement
update itself. The windows ran in the order baseline, short, long,
long, short, baseline, separated by an untimed settling interval.
Only results from the measured composer calls are shown.

| Normal window | GPU median (ms) | Sample range (ms) | Queries |
| --- | ---: | ---: | ---: |
| Baseline first | 39.077 | 34.984–132.700 | 15 |
| Short first | 36.761 | 36.245–37.403 | 14 |
| Long first | 36.779 | 36.001–39.203 | 14 |
| Long second | 36.806 | 35.899–37.618 | 14 |
| Short second | 36.650 | 36.185–39.587 | 14 |
| Baseline last | 36.245 | 35.789–37.220 | 14 |

All 539 observed Normal composer calls used the same camera, 374 ×
250 drawing buffer, 1,796 outer instances and expected matrix and UV
versions. The probe observed no disjoint results while queries were
pending. Seventeen thermal
checks over the browser run ranged from 70.3 °C to 84.0 °C with two
current limit observations. The ending check was 81.8 °C with the
active soft-temperature bit set. The timer sample medians for the
short and long variants are closer to one another than the two
baseline medians. The run does not resolve an incremental GPU cost.

| Livianos window | GPU median (ms) | Sample range (ms) | Queries |
| --- | ---: | ---: | ---: |
| Baseline first | 17.656 | 15.726–24.190 | 34 |
| Short first | 17.725 | 15.720–20.659 | 36 |
| Long first | 17.902 | 17.186–27.550 | 36 |
| Long second | 17.842 | 15.775–30.784 | 31 |
| Short second | 18.003 | 16.235–30.748 | 28 |
| Baseline last | 17.861 | 17.052–30.882 | 30 |

All 1,036 observed Livianos calls had the same camera, 374 × 250
buffer, 854 outer instances and expected matrix and UV versions.
The probe also observed no disjoint results while queries were
pending. Sixteen thermal
checks over the browser run ranged from 75.2 °C to 84.5 °C, with
four current limit observations. The final check read 83.4 °C with
the active soft-temperature bit set. In Livianos, the full sample
ranges overlap for baseline, short and long. Both profiles ran
from a stationary view. The measurements do not establish a causal
GPU cost difference, sustained walking performance, or participant
acceptance. No variant was installed.

#### Physical moving-scene sample at the lower approach

The exact `87acc6efb655` client ran three separate W walks per
profile on the Pi 5 V3D fixture. Each reset to the same lower-approach
spawn, with the original layout, long band, and original layout
again. The probe updated transferred matrices and UVs after the
game replaced a meadow list. It did not time the first composer call
using a rebuilt list. It also excluded calls missing any of the 52
donor identities. The timer collected eligible full composer GPU
draws and associated them with world Z. The table restricts samples
in each leg to the common interval from start through less than
6 m of Z advance.

| Normal leg | Queries in first 6 m | GPU median (ms) | Sample range (ms) |
| --- | ---: | ---: | ---: |
| Baseline first | 4 | 43.837 | 41.718–45.438 |
| Long band | 5 | 38.894 | 36.985–46.976 |
| Baseline last | 5 | 36.910 | 35.629–43.831 |

All 146 observed Normal composer calls had all 52 donor identities;
87 had an unchanged list since the preceding call and were eligible
for query selection. The drawing buffer was 374 × 250 throughout.
The completed legs each advanced about 8 m or more before the
keyboard stop took effect. The whole recorded legs yielded 6, 7 and
6 GPU queries. Fourteen periodic temperature checks ranged from
71.9 °C to 82.3 °C with no active flags in those samples. The ending
check read 82.3 °C with the soft-temperature flag active.

| Livianos leg | Queries in first 6 m | GPU median (ms) | Sample range (ms) |
| --- | ---: | ---: | ---: |
| Baseline first | 12 | 17.782 | 17.092–31.974 |
| Long band | 11 | 17.853 | 16.099–30.002 |
| Baseline last | 10 | 17.787 | 15.614–33.595 |

All 286 observed Livianos calls had all 52 donor identities and
the same 374 × 250 buffer. After list rebuilds and donor checks,
194 calls were eligible for query selection. The whole recorded
legs yielded 17, 15 and 13 GPU queries. Fourteen periodic
temperature checks ranged from 76.3 °C to 84.5 °C, with three
active limit observations. The ending check read 84.0 °C with
the soft-temperature flag active.

The repeated Normal baselines moved more than the separation
between the candidate and either baseline. Livianos ranges overlap
and the candidate median stays within 0.08 ms of both baselines.
These are sparse moving-view GPU samples from one short route.
They neither establish an incremental cost nor include the
query-excluded cost of applying a rebuilt list. The observed
short route retained the chosen donors. It does not replace
the longer-route donor loss or establish participant acceptance.
No variant was installed.

### Later night-terrain concept against the exterior captures

The November 26 Holodeck conversation included a night terrain view of
the proposed residence, alongside separate plan and material studies.
The retained JPEG candidates match the corresponding photo records by
byte count and image dimensions, and their contents align with the
captions. These are later references. See the separate
[November 25 Gemini selection](#recovered-gemini-selection-and-receiving-views)
for the original quality target.

The night view shows a curving cobbled path that remains legible between
warm lamps all the way to the door. Cool highlights pick out foreground
leaves, with distinct conifers at middle distance and a softer ridge
beyond. In both Pi 5 profiles on `46931632b8af`, the meadow and reverse
views keep the near tread readable at night, but lose definition farther
away. The thin stretch in the bend view nearly disappears. The players
remain visible, with more prominent highlights on the companion. The
bank silhouettes and tree line separate less clearly, and Livianos
retains the broad landforms with fewer nearby plants. The concept and
fixture have different scenes and cameras. The fixture views leave the
facade, lighting continuity to a destination and participant acceptance
open.

### Reading the spur at walking height

An isolated Pi 5 V3D fixture verified the installed `46931632b8af`
manifest and decoded client in both graphics profiles. Keyboard travel
from ring coordinate 65 reached 82.1–83.1 along the main tread for the
day and night samples, past the spur entrance. Grass edges define the
main tread in the Normal night frame. The main tread is faint in the
Livianos night frame. The probe held W during its screenshots and the
later shots landed outside the trail mask. These physical runs do not
show the turn onto the spur.

A Chromium/SwiftShader repeat used the same package, released W before
each capture, and moved the junction threshold from 78.6 to 78.1.
In Normal and Livianos, both day and night samples reached the spur about
four meters off the main tread, where the sampled trail mask was 1.
From this aligned view, the foreground strip remained visible at night,
while its contrast weakened toward the trees. The local and physical
runs used different renderers and camera poses. Local Normal also used
a larger drawing buffer for the initial daylight sample.

The revised walk then ran on Pi 5 V3D with the same verified package.
All four day/night spur samples reached the authored tread in Normal
and Livianos. The sampled lateral offsets from the main path were
5.33–5.84 m, with trail mask 1 and a 374 × 250 drawing buffer in every
capture. Day and night camera separation within each profile was less
than half a meter at both the junction and the spur. In both profiles,
the right turn separates less clearly from the main path at night than
by day. Once facing along the spur at night, the nearby tread and
banks read more clearly than at the junction, while contrast drops
toward the conifers.
These are paired stills after keyboard travel at nearby poses. They
leave sustained timing and independent visitor judgment open.

### Animation intervals on the short spur walk

The physical Pi 5 fixture used the same verified package and the corrected
keyboard route. A temporary browser probe recorded consecutive
`requestAnimationFrame` callbacks while W was held, and read player
position to verify displacement. Image capture stayed outside the timed
intervals. These are callback intervals for a short walk, including
input startup. They do not measure GPU time or display presentation.

All legs ended on the authored path at a 374 × 250 drawing buffer.
The approach displaced the player 14.4–15.0 m and the spur leg
4.8–5.3 m between the first and final callback samples.

| Leg | Livianos p95 and interval count | Normal p95 and interval count |
| --- | ---: | ---: |
| Day approach | 33.4 ms, 152 | 66.2 ms, 65 |
| Day spur | 34.6 ms, 48 | 59.6 ms, 21 |
| Night approach | 33.3 ms, 148 | 93.0 ms, 57 |
| Night spur | 38.8 ms, 41 | 108.3 ms, 18 |

The nearest-rank p95 for the 18-interval Normal night spur is the sample
maximum. Livianos ran first, with 70.8 °C before and 82.9 °C after.
Normal started at 81.8 °C and its post-run snapshot was 82.9 °C. Of
the four snapshots, only that last one showed the active soft
temperature limit bit (`0x8`). Historical limiting bits were already
set before both runs. These boundary snapshots cannot isolate limiting
during either walk. A sustained comparison with matched thermal
conditions remains open. [Firmware flag definition](https://www.raspberrypi.com/documentation/computers/os.html#get_throttled)

### Short walk with a cooler start and thermal samples

A repeat on the same Pi 5 and package ran Normal before Livianos with
a cooldown between the profiles. The browser recorded callback
timestamps while W was held at a 374 × 250 drawing buffer.
The fixture also sampled the board temperature and firmware flags
about every two seconds and aligned those samples with the browser's
walk timestamps.

| Leg | Normal p95 and interval count | Livianos p95 and interval count |
| --- | ---: | ---: |
| Day approach | 67.9 ms, 63 | 24.6 ms, 157 |
| Day spur | 74.5 ms, 22 | 33.6 ms, 44 |
| Night approach | 74.9 ms, 67 | 37.9 ms, 139 |
| Night spur | 75.8 ms, 21 | 38.8 ms, 43 |

Launch temperatures were 71.9 °C in Normal and 73.0 °C in Livianos.
The samples nearest the initial walk were 76.3 °C and 77.9 °C,
respectively. Each daytime leg contained one or two samples with clear
active flags. The Normal p95 was already higher in these short daytime
legs. Livianos showed the soft limit about one second after its day spur.
Both profiles showed the soft limit before and during their night
approaches, which followed the daytime legs. The two short night spur
windows had no internal thermal sample. Livianos reported frequency
capping and throttling shortly after its night spur.

The Normal thermal sampler remained active for part of the Livianos
run, adding another small telemetry workload. The samples cannot rule
out transient limits or isolate rendering cost from warming and observer
load. A sustained comparison remains open.

### Triangle submissions at a fixed spur pose

The earlier Pi 5 reports include a rendering-counter snapshot at the
daytime spur: 247 calls and 814,270 triangles in Normal, and 126 calls
and 349,441 triangles in Livianos. The snapshots are counters from the
browser renderer at adjacent poses.

A local Chromium/SwiftShader fixture then checked the same package and
the same exterior spur pose in both profiles. The position, camera,
camera orientation, field of view and 374 × 250 sample buffer matched.
Normal had a larger entry buffer before it adapted. Over 25 animation
callback waits, the fixture observed the
draw-call and triangle counter increments inside `renderBufferDirect`
on the world renderer. These are aggregate submissions in the
instrumented window, including repeated submissions in different
passes.

| Observed triangle submissions | Normal | Livianos | Difference |
| --- | ---: | ---: | ---: |
| Total | 12,518,838 | 5,925,685 | 6,593,153 |
| `grass-tile` | 3,562,410 | 0 | 3,562,410 |
| Ground cover from the named meadow banks and cover groups | 3,665,225 | 2,445,435 | 1,219,790 |
| Woodland | 2,465,525 | 1,679,500 | 786,025 |
| Terrain group | 887,250 | 308,350 | 578,900 |
| Other, excluding `grass-tile` | 1,938,428 | 1,492,400 | 446,028 |

The object-name read separates `grass-tile` from the ancestry-based
`other` group. The source creates those instanced meshes under
`holodeck-grass-carpet`, separate from the named ground-cover groups.
Their submitted triangles equal 54% of the observed arithmetic
difference between the runs. Both windows showed zero Sand3D
submissions. Timing by mesh family, the effect of removing the grass
and coverage of the full physical route remain open.

### Physical GPU timing with grass tile drawing masked

The isolated Pi 5 V3D fixture ran protected package `46931632b8af`
with decoded client `6df387f37785` in Normal at the fixed daytime spur
pose. The camera and 374 × 250 buffer matched across four 1.75-second
windows. The browser timed selected full composer calls, including
their passes, with `EXT_disjoint_timer_query_webgl2`. The inner windows
skipped `renderBufferDirect` calls for objects named `grass-tile` in any
pass that submitted them. The outer windows submitted them as usual.

| Window | GPU median | Sample range | Samples | Grass calls submitted / skipped |
| --- | ---: | ---: | ---: | ---: |
| Baseline | 42.22 ms | 41.46–50.48 ms | 5 | 1,027 / 0 |
| Masked | 38.28 ms | 37.85–43.45 ms | 7 | 0 / 1,617 |
| Masked repeat | 37.64 ms | 37.47–38.56 ms | 6 | 0 / 1,584 |
| Baseline restored | 43.54 ms | 43.38–43.84 ms | 6 | 1,386 / 0 |

The differences between the sampled medians were about 4–6 ms, with
zero disjoint events. The first baseline averaged 28 grass calls per
composer call. The remaining windows averaged 33 submitted or skipped.
The 36 thermal snapshots showed no active limit flags and retained the
historical flag bits. Launch was 68.6 °C, the highest sample was 82.3 °C,
and the final reading was 80.7 °C. Workload and temperature varied
within this stationary comparison. Sustained movement, visual tradeoffs
and savings beyond the sampled composer calls remain open.

### Partial grass coverage at the same physical pose

A follow-up kept the same protected package, daytime camera, Normal
profile and 374 × 250 drawing buffer on Pi 5. During each grass tile
draw the probe retained all instances, the first half by index, or zero,
then restored the original count. The half window retained 49.9% of
the requested grass instances, summed across draw calls. The probe
left the separately submitted flowers in place.

| Window | Composer GPU median | Sample range | Queries |
| --- | ---: | ---: | ---: |
| Full | 48.79 ms | 44.18–49.76 ms | 6 |
| Half | 41.17 ms | 41.08–41.72 ms | 6 |
| Zero | 37.70 ms | 37.62–38.67 ms | 7 |
| Full restored | 44.23 ms | 43.47–52.73 ms | 5 |

In these stills, the half-count retains visible foreground tufts where
the zero-count verge looks flatter. The captures share a camera and were
taken outside the timing windows. The first full window averaged about
6,463 requested instances per composer call. Half, zero and restored
full averaged 7,088 requested instances per call before masking. Their
medians were 41.17, 37.70 and 44.23 ms respectively, but the gap between
the two full windows was larger than the half-to-restored gap.

Five of the 44 periodic thermal snapshots and the post-run snapshot
showed the active soft limit, with a maximum sampled 85.1 °C. The
sequential timing windows leave the size of any saving unresolved.
Appearance at different distances, movement, and the night tradeoff
remain open.

### Night grass coverage and the thermal limit

Two attempts to collect a matching night comparison on Pi 5 stopped
at the thermal guard with an active soft limit and a reading of 84 °C.
The first run reached one full-density window before stopping. It did
not retain a timing report, and the independent-browser retry stopped
before its first timed window.

A separate Chromium run with SwiftShader used the installed package
`46931632b8af` in Normal at 23:10 world local time, with one fixed
spur camera for all four captures. The half-count, zero-count and restored full captures share
a 374 × 250 drawing buffer. The initial full capture used a larger
buffer and is excluded from the visual comparison. Half retained
49.9% of the requested grass-tile instances across its sampled
submissions. Flowers were left in place. The half-count capture shows
grass along the verge, particularly in the near foreground. The
zero-count capture is flatter there. Full coverage looks denser,
although the requested population varied between the captures.
There were no completed timing queries for either full window, so
these captures establish neither a timing difference nor how the
density change looks in motion.

### Preserve near grass while thinning the distance

A Normal SwiftShader fixture on exact package `46931632b8af` compared
the spur and reverse trail at 23:10 world local time. Each view shares the same
camera, orientation and 374 × 250 buffer across three variants. It
waited for the original detailed grass count to settle, then verified
the same near and far counts before and after each capture. The probe
changed only the number of instances submitted by the detailed grass
tiles. Flowers, the distant meadow meshes, and the rest of the scene
continued on the existing renderer.

The distance variant kept all existing instances for tiles whose origins
were within 16 m of the player in 3D, and about 30% for farther tiles.
The uniform variant used a half-count prefix throughout. The existing
grass generator places instances in pseudorandom order within tiles.

| View | Unmodified submissions | Uniform half | Preserve near |
| --- | ---: | ---: | ---: |
| Spur | 7,088 | 3,534 (49.9%) | 3,345 (47.2%) |
| Reverse trail | 4,263 | 2,122 (49.8%) | 1,442 (33.8%) |

Near the spur, the preserve-near still keeps more of the left foreground
tufts where uniform thinning leaves more bare ground. The reverse
view has much less near grass to begin with, and the foreground and
tread are similar across its three stills. The two reduced-coverage
variants have comparable submission counts at the spur. At the reverse
view they have different budgets. A renderer submission count does not
show how many of those instances survive shader thinning.

Keep the near-coverage variant for a moving comparison. The 16 m
tile-origin split is a probe cutoff. Before adopting a density change,
check the boundary in motion, the look at daylight, and the cost on
physical Normal and Livianos profiles.

### Grass density while crossing the tile boundary

The manifest-verified package `46931632b8af`, client SHA-256
`6df387f37785…`, was exercised in a Normal SwiftShader fixture fixed
at 23:10 Argentina time. The scripted W input walked about 14 m on
the main trail, stopped for a camera re-aim and then walked about
4 m into the spur. The route ran once with the 16 m cutoff and once
with an eased 14–22 m drop to the same far share of 30%. Both runs
ended in the exterior.

For each composer call the diagnostic computed both policies from the
same player position and original tile submission. It compared
consecutive calls within each leg where a tile origin crossed 16 m,
the tile was submitted once in each call, and its unmodified count
matched. Each run had ten qualifying pairs, seven on the main trail
and three on the spur. Both runs crossed the same tiles, with identical
main-trail pairs. The largest cutoff jump changed 234 of 334 instances
in one tile. The eased calculation changed six on that pair and at
most 15 on any pair crossing 16 m. Applying the same count and
submission criteria to all 425 sampled pairs that touched the
14–22 m ramp gave a maximum eased change of 19 instances.

On the first main leg the computed median shares were 48.2% with
easing and 45.0% with the cutoff. The active policy submitted its
count and the other was computed from the same draw. Culled tiles do
not reach the probe, and the shader can hide submitted instances.
These figures show how the submission transition changes at the
sampled stride and frame rate.

A separate image run captured the largest cutoff pair at matching
walker positions across both policies, about 0.52 m apart within each
pair. The 374 × 250 night frames do not clearly distinguish that tile's
change in density. The camera moves between positions and the companion's
pose differs between policy runs. The images leave the perceptibility
of the density transition and behavior at other frame rates open.
Neither run measured hardware frame cost.

### Daylight view of the density crossing

The same Normal SwiftShader package and keyboard walk on the main
trail were repeated with the scene clock fixed to 13:00 Argentina time. The probe recorded each
eligible tile's origin in projected camera coordinates as well as its
draw count. A 234-instance jump matched the night trace's largest
change. Its tile origin was outside the left edge in both frames.
The tile reached the renderer, so an off-screen origin does not rule
out some of its blades appearing in the image. This is why the largest
draw-count change alone is insufficient for choosing a visual sample.

A repeat selected the strongest crossing whose tile origin projected
inside the image before and after. At matching walker positions, about
0.50 m apart, the cutoff changed 99 to 331 submissions for the selected
tile, while easing changed 283 to 296. The retained frame pairs are
374 × 250 and locate the tile origin on the right meadow, above the
near verge. At this resolution neither the whole views nor the
enlarged meadow crop clearly isolate a discrete change in that tile
between the two sampled frames. The same-position images also do not
clearly distinguish the two policies near the marked origin. The tile
origin marks a point, not a screen-space mask, so the images cannot
establish whether the tile contributes visible pixels. Perceptibility
during a live walk and performance on physical hardware remain open.

### Night contrast along the reverse view

Rectangles sampled at the same pixel coordinates in the reverse view
confirm that the apparent night contrast loss is present at a fixed
camera and drawing-buffer size. The figures are differences between
mean display luma on the tread and on nearby ground at the same image
height, on a 0–255 scale. The sample positions were selected after
viewing the daylight image. They describe this view only.

| Profile | Near, night | Middle, night | Far, night | Far, day |
| --- | ---: | ---: | ---: | ---: |
| Normal | 41.01 | 15.92 | 1.74 | 8.40 |
| Livianos | 37.30 | 15.27 | 3.91 | 15.34 |

The terrain shader already adds cool reflected light through
`holoApproachSkylight`, weighted by the path and verge mask and
suppressed in daylight. The main approach applies that weight inside
its authored placement bounds, and the spur and apron have their own
weights. The screenshots do not isolate this term from distance, grazing
angle, shadow or aerial perspective. They provide a repeatable target
for a local visual comparison. The day contrast also drops with
distance, and the magnitude of the night difference falls further
in the far sample.

### Isolating reflected trail light

A Livianos run on Pi 5 V3D took three frames at the same night pose.
An inspection-only shader uniform multiplied the existing reflected
trail light by 1, 0, and 1 again. The probe was applied in memory after
the exact protected browser bytes loaded. All three frames had the same
camera coordinates, 374 × 250 drawing buffer, and 92 draw calls. The
initial and restored samples matched at the recorded precision.

| Sample | Tread / neighbouring ground, normal lighting | Tread / neighbouring ground, trail fill disabled |
| --- | ---: | ---: |
| Near | 75.36 / 38.05 | 60.27 / 22.07 |
| Middle | 39.54 / 24.26 | 15.24 / 12.49 |
| Far | 17.38 / 13.47 | 17.38 / 13.47 |

The existing fill brightens both surfaces in the near sample and
raises the tread-to-ground difference from 2.75 to 15.27 display levels
in the middle sample. Neither far crop changes. Multiplying the existing
fill intensity would therefore have no measured effect there. This
ablation isolates the current fill term at one viewpoint in Livianos.
It does not isolate what produces the remaining far contrast or qualify
a change to the coverage mask.

### Aerial perspective and grazing-angle attenuation

At the same reverse night pose, a second Livianos Pi 5 V3D fixture
independently masked the terrain's aerial-perspective blend and its
view-angle darkening. It used the exact protected browser bytes and
applied two probe uniforms in memory. Camera coordinates, drawing
buffer, draw calls and triangle counts matched across four frames.
Restoring both terms reproduced every measured crop value.

| Terrain lighting | Near contrast | Middle contrast | Far contrast |
| --- | ---: | ---: | ---: |
| Unchanged | 37.30 | 15.27 | 3.91 |
| Aerial-perspective blend masked | 37.37 | 15.41 | 4.64 |
| Grazing-angle darkening masked | 37.97 | 15.29 | 3.58 |

With grazing-angle darkening disabled, the far tread brightened from
17.38 to 21.49 display luma levels and the bank brightened from
13.47 to 17.91. Contrast fell slightly. Masking aerial perspective
increased far contrast by 0.73 levels. Neither comparison restored
the near-to-far loss observed from this position. Together with the
reflected-light test, this constrains which existing lighting terms
can explain the loss. The experiment does not measure every night
pose or change the live material.

### Night trail coverage at the reverse pose

The exact browser from installed package `46931632b8af` ran on a
physical Pi 5 V3D at the same reverse trail pose in Normal and Livianos,
with the same 374 × 250 drawing buffer. A fixture-only shader probe
displayed the local trail finish mask and the reflected-light mask as
color channels. Another mode encoded positive world Z and the surface
normal's alignment to radial up. The browser restored its usual
shading after the captures.

In Livianos, every terrain pixel in the existing near and middle
tread sample rectangles read full mask and fill at the captured
8-bit precision. The middle bank retained fill while its local trail
finish mask read zero. In both far sample rectangles all 240 terrain
pixels per rectangle read zero for both channels. Their positive-Z
channel was also zero. That channel clamps negative values, so it
does not recover signed coordinates. It places these samples below
the authored local approach's world-Z start at 6 m. The local shader
block uses world Z directly as its second approach coordinate.
Other terrain color contributions can remain visible there.

Normal shows the same sharp reduction in apparent coverage, but its
cinematic output pass remaps the probe colors, so it supplies a visual
comparison only. The Livianos baseline and restored crops matched
exactly. In Normal, scene-wide draw counts varied across the captures
despite the fixed camera. This is a coverage diagnostic at one pose,
with no terrain lighting change or timing conclusion. Trail continuity
outside the local approach and participant verification remain open
in [biomes #25](https://github.com/AlterMundi/holodeck/issues/25).

### Sky exposure and night trail contrast

On physical Pi 5 V3D, an isolated fixture loaded the exact browser from
installed package `46931632b8af`. Normal and Livianos used the same
night scene at 23:10 Argentina, fixed camera and avatar pose, and
374 × 250 drawing buffer. The existing sky exposure input ran through
150%, 25%, 400%, then 150% again. Render counters and camera settings
stayed the same within each profile. The pixel rectangles were chosen
from the preceding package's view before inspecting these captures.

For the captured sky patch, mean 8-bit display luma rose from 1.67 to
10.71 in Normal, and from 3.28 to 15.00 in Livianos between 25% and
400%. The sky patch matched the initial image when exposure returned to
150% in each profile. The near tread and neighbouring ground patches
were pixel-identical across the sweep in both profiles. Livianos'
two far patches were also identical. In Normal, the far tread varied
by at most one RGB channel level. The far bank varied spatially across
the two extreme settings by 1.51 mean absolute display luma levels,
and by 1.64 between the two 150% images. The four Normal far-contrast
samples ranged from 10.44 to 10.76 levels.

The control sets the atmosphere's sky shader uniform. At this one
pose, brightening the stars did not establish a reliable improvement
in trail contrast. This fixture used desktop automation and a single
night pose. Wider terrain lighting, other paths and participant
acceptance remain open in [biomes #25](https://github.com/AlterMundi/holodeck/issues/25).

### Night approach while walking out and back

The protected browser bytes selected by `6666aca875fd` completed
keyboard walking out and back on the same torus in a Pi 5 V3D
fixture in both graphics profiles. Starting near world z=9.50 m,
Livianos passed z=41.74 m before the turn and ended at −14.71 m.
Normal passed z=46.96 m before the turn and ended at −11.16 m.
Both runs stayed in the exterior and in their original documents.
Normal retained the three Sand3D batches (14 instances). Livianos
drew none. Neither run reported browser errors.

The moving frames show the near trail fading out toward the horizon
in both profiles. Normal makes more of the verge visible, while the
far tread remains hard to follow. Screenshot requests allowed the
avatar to advance while captures were in flight. These sequences
qualify the route and give qualitative evidence in motion, with the
fixed-pose captures above providing the comparison between profiles.
The board reported current thermal throttling during the experiment,
so no frame cadence conclusion was taken from these runs.
