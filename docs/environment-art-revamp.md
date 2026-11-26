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

#### Capture and blur cost isolation

Fable 5.2 High recommended separating target format, multisampling,
depth resolve and the blur in the same scene. Opus 5.5 High asked
for actual camera matrices, capture counts and compositor order.
The revised loopback diagnostic `9828c305b3bb` pins the dusk camera
and 660 × 445 buffer, resets GPU queries between phases and records
the render sequence. Direct renders world, clears depth and renders
the overlay. The diagnostic adds a composite before the depth clear.
Every eligible measured frame captured, and the camera matrices and
world triangles matched across phases. On the same physical Pi in
Livianos, direct and both requested blur modes produced zero captures
at the native 363 × 244 buffer. Two independent browser fixture identities
verified that starting and stopping the diagnostic only affected its
own viewport.

On physical Pi 5 Normal, direct GPU medians at the start and end
were 20.81 and 19.20 ms. RGBA8 without AA measured 15.22 ms,
4× RGBA8 with a depth renderbuffer measured 19.74 ms, and replacing
that buffer with a sampled depth texture measured 20.25 ms.
Half-float MSAA capture and copy measured 22.69 ms. Adding the
eight-tap blur raised this to 23.79 ms. The corresponding frame
p95 reached 50 ms, while the two direct windows were about 33 ms.
The run warmed from 72.5°C to 82.3°C and reached the thermal soft
limit. Treat the adjacent phase differences as candidate-selection
evidence. They do not establish a calibrated renderer cost.

A second run verified the projection and world camera matrices on
every measured draw, with zero mismatches. It repeated the capture
formats in reverse order around the blur. Half-float copy measured
22.43 and 22.85 ms against 26.53 ms with the blur. RGBA8 with sampled
depth measured 19.95 ms before those phases and 27.42 ms after them.
The direct endpoints were 20.52 and 19.32 ms. It also reached the soft
thermal limit. The result supports measuring both capture and blur
again in the actual candidate. The apparent eight-bit saving was
sample-order dependent here.

The RGBA8 shot retained near antialiasing with MSAA, while single
sampling showed rougher tree edges. The next prototype should measure
an antialiased eight-bit capture with a smaller far-field kernel against
dark colors, the transparency of nearby water and a moving foreground.
The pinned Three.js API accepts an sRGB color space on both the target
texture and its multisample storage. Test that path for dark precision
with ordinary render targets. It still needs a direct-image comparison
because storing sRGB does not establish identical tone mapping or
transparency blending.
This diagnostic is retained outside production. The protected build
remains `9179b7880e8e`, with rollback `20835117a7cd`. The RTX 2060
was unreachable for the new comparison.

#### HDR far-focus prototype

The actual exterior renderer reports ACES. The sRGB8 target with a
NoToneMapping guard therefore fell back to direct. Applying ACES after an
eight-bit capture would lose the original highlight range before tone
mapping. Fable 5.2 High recommended a packed linear HDR target with a
half-float fallback. The prototype uses the standard Three render-target
options, checks the chosen color and depth sample counts, and applies
the current tone mapping and output encoding during compositing.

The fragment samples four far colors, weighting each by its own distance.
It protects the near-water segment using the elevation of the actual
toroidal camera and a conservative curvature bound. This uses the shared
surface datum and no extra geometry draw. A seeded comparison sampled
50,000 camera segments, including 11,432 that encountered the water
datum. None of those were allowed to blur by the bound.

Physical Pi 5 confirmed R11F_G11F_B10F with 4× antialiasing and complete
framebuffers. The preliminary focus run compared the zero-strength
composite and the active effect back to back on the same frame. In the
shore view all 196,020 pixels in the lower two bands were identical. In
the underwater view all 293,700 pixels were identical. The far view
showed a real blur. This isolates the effect within the new capture
path. It does not compare the water's color to the direct path.
Separate direct and zero-strength screenshots from the same poses
showed p95 RGB differences of one byte in a distant terrain crop and
one byte in an underwater crop. The near-surface crop differed by up
to six bytes at p95, with mean channel differences at or below 1.15
bytes. Those independent captures include live water phase changes.

Opus 5.5 High identified the mismatch between interpolated color and
nearest depth, a grazing-angle weighting artifact, and the need to
keep the capture live through exterior frames. Source `25e0feb`
aligns the far samples to texel centers, keeps the sharp sample in
the weighted average, gates neighbors on their circle of confusion
and retains the capture across exterior frames. Unsupported sample
counts keep the ordinary renderer. The exact archive `117db8184223`
changes only the Brotli client and package integrity manifest. The
full Node suite passed 479 tests with two optional skips.

The exact Pi 5 rerun reused one world capture for the zero-radius and
active composites. All 196,020 tested lower shore pixels and all
293,700 underwater pixels matched exactly. At the distant pose it
measured 25.97 ms GPU median and 50 ms frame p95, at 660 × 445. The
preceding build's identical direct path at the matching pose measured
25.50 and 50 ms, with the same world geometry. The only extra draw was
the composite. A separate run starting warmer recorded 35.73 ms GPU
median, so the comparison is sensitive to run conditions. The matched
cycle also reached the soft thermal limit. Two independent controlled
browser visitors ran the exact candidate, with ten captures in Normal
and zero in Livianos. The preceding physical Livianos run kept the
ordinary renderer for all three poses and measured 16.8 ms frame p95
in its distance window.

This prototype stayed local. Its 1.6-million-pixel cap disabled the
effect at 1920 × 1080 and device-pixel ratio 1 before the adaptive
change below. Depthless foreground effects still needed a moving-camera
visual pass.

#### Full-size viewport and exterior motion

Source `a4b7a7b`, archive `484ce908a11f`, applies the focus allocation
limit through the existing adaptive DPR controller in the opted-in
Normal exterior. CSS layout and camera aspect stay at the requested
viewport. The four symmetric integer taps come from the actual target
height. Color and depth use the same clamped texel. Fable 5.2 High
identified the need to follow render-buffer changes independently of
DOM resize. Opus 5.5 High checked uniform upload, the cap and fallback.
The implementation rejects unsupported formats until reload and releases
the target outside the exterior or in Livianos.

Physical Pi 5 Normal ran a 1920 × 1080 viewport. The adaptive buffer
was 1056 × 594 and continued capturing at 865 × 487 after a separate
DPR request without a DOM resize. Both framebuffers were complete.
A 0.33-radian orbit during a real flight ascent through the water
produced a splash and 34 water-trail buffer updates with the effect
active. Pi 5 Livianos kept its ordinary 1056 × 594 buffer at the same
viewport, generated the splash and 28 water-trail updates, and never
allocated a focus target. Two separately authorized fixture browser identities exercised
Normal capture and the Livianos direct path. The 480-test Node suite
passed with two optional skips.

The protected release selects `484ce908a11f` with `9179b7880e8e` as
rollback. The normal exterior enables this preview only at
[`?enfoque=fondo`](https://compaii.dmn.homes/holodeck/?enfoque=fondo).
The ordinary entrance, Livianos and interiors keep the direct world draw.
The client and worker matched the qualified bytes. All 14 sampled state
files and the access challenge were retained. The physical flight and
two-browser runs used controlled participants. Independently signed-in
acceptance and a native-resolution desktop GPU run remain open.

## Meadow material between rooted clumps

Candidate archive `3c7c402ecdc0` from `14bc558` applies fixed elongated
colour variation between the rooted plants around the arrival parcel. It samples the same
metre-scale pattern in Normal and Livianos, then filters the finer grain
earlier in Normal. Fable 5.2 High identified the risk of visible bands or
moving noise when changing scales. Each pattern stays fixed in world space
and filters independently. The existing slope, elevation and trail mask
limits coverage, without adding meshes or textures.

At identical cameras on a physical Pi 5, the fixed 336 × 240 Normal
buffer used 142 draws and 329,205 triangles before and after. Livianos
used 80 draws and 159,030 triangles at 264 × 189. At Argentine noon,
dusk and night, the p95 interval stayed within 0.1 ms of baseline after
rounding. These short runs measure frame intervals, without GPU timing.
The average absolute RGB difference in a 145 × 53 ground crop was 3.89,
1.82 and 1.08 of 255 in Normal. The adjacent 95 × 51 wall crop stayed
pixel-identical. A dusk camera sweep crossed the torus address seam,
rose 24 m, and stepped the render buffer down from 336 × 240 to 264 × 189.
Both builds completed the sweep without shader or page errors and matched
at 165 draws. The three inspected frames around and after the change
kept the terrain pattern spatially coherent. Two distinct controlled
visitors saw the same doorway coordinate; the Livianos visitor requested
zero Sand3D assets. Independently signed-in use and matched desktop GPU
timing remain open.

A separate 241-sample GPU timer pass at dusk measured 17.64 to 22.97 ms
in installed-then-candidate order. Reversing the order measured 18.68 ms
on the candidate first and 24.14 ms on the installed build second.
Each second run took longer while rAF p95 remained 33.4 ms. A nearby
board reading was 80.7 °C with historical but no active throttle flags.
This ordering confound leaves the exact shader cost unresolved. The
two-scale candidate stayed off the protected route.

The one-sample revision `0315a43ba1e7` from `08162e4` uses the established
derivative footprint and one broad fixed lookup in each profile. It removes
the separate Normal fine-noise branch. Opus 5.5 High reviewed the first build and prompted a
warmer straw tint. The shader uses world Y deliberately on this local
upper ring and calls only derivative-free value noise inside the branch.
The focused Opus 5.5 High review confirmed that derivative filtering
remains in uniform control flow. Outside the painted trail box, the
radial distance is at least 13.27 m within the arrival window, where the
meadow's trail edge mask is already saturated.

The one-sample build passed 480 Node tests, with two optional skips,
and the three-clock rendering comparison on software and on the physical
Pi 5. Both physical profiles kept their previous draw and triangle counts.
The two controlled fixture visitors retained the shared doorway, and the
Livianos visitor made zero Sand3D requests. The 241-sample physical GPU
comparison measured 22.94 ms on the installed package and 25.14 ms on
this candidate. The board reached 85.1 °C with active throttling during
the trial, including in the visual runs. The timer comparison leaves the
shader cost open. Production remains on `484ce908a11f`, with
`9179b7880e8e` available for immediate rollback. Repeat the same-route
GPU screen with both sides at comparable stable temperatures and clocks.

The exact-package paired Normal fixture holds two frozen, independent
browser views on the same Pi and alternates 64-frame ABBA/BAAB blocks.
It measures GPU time at the same pixels, draw counts and camera path.
The installed-against-itself control varied by 5.12%. Five of the six
quads changed temperature, clock or active throttle flags. The last
quad was comparable only at the throttled 500 MHz clock. It measured
26.21 ms installed and 26.50 ms candidate (+1.09%). One hot quad cannot
establish the cost in ordinary operation.

The next fixture pins the buffer, drains pending GPU queries at each
block boundary, records disjoint queries and rejects active thermal
flags or mixed clocks. It uses the Pi's clock for both the browser
samples and board telemetry. With both test tabs frozen, the Wayland
browser attempt failed to cool to its unthrottled start range within
35 seconds and exited before samples. A separate compositor-free
Chromium probe reported physical Broadcom V3D and the same WebGL2
GPU timer extension. The full compositor-free test also reheated
during scene setup. Both test pages loaded, but the 35-second idle
window ended at about 81 °C and no unthrottled block started. At the
end of cleanup the board read 79.6 °C with no active flags and the
task-owned browser and telemetry processes had exited. The selected
RTX 2060 SSH route returned no route to host.

Fable 5.2 High reviewed the experimental design. Opus 5.5 High
identified stale cooldown readings, differing workload controls and
build-dependent startup slots. The next test harness requires fresh
post-block board readings and a narrow temperature band, supports an
exact installed/installed control in the same two tab slots, and can
reverse package startup order and slots. These controls are prepared,
without a successful physical comparison yet. The protected package
and its rollback are still selected as recorded above.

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
