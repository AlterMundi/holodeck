# Shared Field and Holodeck roadmap

Reviewed 22 November 2026 against maintained source and an independent GPT-6.2 Astra high evaluations of architecture and delivery. [Field Project 13](https://github.com/orgs/AlterMundi/projects/13) is the shared coordination index; component issues own implementation and receiving evidence. This document replaces parallel sequencing proposals for this integration, not their historical evidence or unrelated paused work.

Current delivery and receiving checks are in the [Holodeck playtest iteration](playtest-iteration.md).

## Active visual scope

The active slice is the Gemini-based visual revamp until Nicolás directs
a return to the broader roadmap. Holodeck owns environment art and
rendering, Proyección owns the native A2UI and Three.js visual system,
and the separate Claude Code Opus 5.5 work owns authored humanoid and
robot motion. Compare the same in-game frames, controlled movements,
camera and hardware. The shared release needs the resulting exact
versions together. Keep the wider creation, conversation, authoring
and XR milestones available to resume. [Environment research and screening route](environment-art-revamp.md)

While Nicolás is actively playtesting, put a reachable visual iteration in
his hands after one device verifies entry and the changed view. Share the
existing playable URL and where to look. Keep the deployed audience, world
state and recovery version. Use his visual feedback before optimizing and
qualifying across profiles. Several accepted changes can share one
cross-device pass. Record trial access, human approval and device
qualification separately.

### Toroidal sky atlas loading

The candidate decodes the existing 4096×2048 WebP with ImageBitmap while
the exterior initializes. The sky shader, sRGB sampling, texture wrapping
and mipmaps use the original settings. The ordinary image loader handles
missing or failed bitmap support. A missing image leaves the procedural
sky active. Renderer teardown aborts the fetch and closes late bitmaps,
while a mounted texture keeps its source available for context restoration.

Chromium/SwiftShader produced identical framebuffer bytes in two daylight
and two night views. The bitmap-rejection fallback, absent API, 404, late
disposal and WebGL restore cases passed. The isolated texture submission
took 70–91 ms with the candidate and 280–297 ms with the existing loader
in two runs each. A browser visit loaded zero atlases in the Moia antechamber
and one after returning outside.

One cold full-world comparison in each graphics mode measured the atlas
request at about 1.2 s with early decoding, compared with 3.4/5.0 s for the
existing loader. The atlas upload completed at 9.9/13.6 s for the candidate
and 10.3/15.1 s for the existing loader. Late bitmap decoding took
12.7/23.8 s to complete those uploads under the same software fixture.
One lightweight pair at a simulated 20 Mbit/s showed a 100 ms candidate
texture upload versus 235 ms with the existing loader. The atlas completed
at 12.36 s versus 10.38 s in that pair. Keep these small samples separate
from hardware timing and browser-family acceptance. [Material and lighting performance #20](https://github.com/AlterMundi/holodeck/issues/20)

Physical browser qualification used an isolated Chrome 154 profile on the
Raspberry Pi 5. XWayland with ANGLE/OpenGL ES 3.1 exposed the Broadcom V3D
renderer with performance caveats rejected. The tested Wayland/Vulkan
configuration exposed no WebGL 2 context. The fixture closed its browser,
profile and loopback forwards after each bounded run.

The physical light-profile pair completed cold and warm. The wall time in
the atlas upload call went from 372 to 60 ms cold and from 368 to 66 ms
with a cached body. The observed frame callback after submission occurred
at 35.28 s cold and 29.81 s warm for the candidate, compared with 29.96 s
cold and 42.72 s warm for the existing loader. Both warm visits revalidated
the atlas without another body transfer. The HTML, server, worker and assets
were held fixed while the fixture selected either client bundle. A single
pair in each cache state does not establish an end-to-end speedup. A
separate Normal run reversed the candidate and baseline order. In Normal,
the wall time in the upload call went from 785 to 418 ms cold and from
366 to 246 ms warm. Its post-upload frame callback moved from 38.63 to
41.52 s cold and from 50.08 to 38.19 s warm.

The standalone sky scene on the same V3D device produced identical
framebuffer bytes in two day and two night poses. The isolated submission
plus graphics completion interval was 382 ms for the existing path and
62 ms for the candidate in one pair. The draft remains open while the
cold-path trade-off is investigated. The next comparison holds the artwork
and upload path fixed and varies when fetching and decoding begin. These
are synthetic visits with physical GPU rendering.

The scheduling trial held the candidate client, atlas bytes and scene fixed.
In five cold lightweight visits on V3D, the startup overlay cleared at
26.84 s with early fetch and decode, at 24.27/24.47 s with early fetch and
deferred decode, and at 25.20/24.56 s with both deferred. These were frame
callback observations of the overlay, which can lag entry. The later frame
callback after atlas upload was observed at 33.69 s, 42.47/42.44 s and
42.99/42.42 s respectively. Each visit transferred 2,006,102 bytes for
the atlas. The sixth visit reached the run's time bound. All five completed
visits used separate HTTP cache contexts with a shared GPU process, and
early decode ran first. Deferred fetch and decode remain trial settings.

The first probe read startup state on a frame callback and could see it
late when the renderer was busy. The corrected probe listens to the
existing entry event and tracks the exact decoded bitmap through WebGL.
Both deferral gates passed in the software fixture. A separate cold V3D
pair with deferred decode first measured entry at 24.25 s when deferring
and 23.06 s with early decode. The later frame callback occurred at
42.97 s and 32.58 s respectively. This pair gives no entry advantage to
deferral. The measurements distinguish browser entry, texture submission,
and a later frame callback. Promise-resolution latency also includes
main-thread wait and is unsuitable as an isolated decoder timing. Both
visits saw a main-thread task of about 10 s during the observation window.

The first V3D asset comparison kept early decoding and the scene fixed.
All three cold lightweight visits used a new HTTP cache context in the
same browser, in this order. The full atlas (2,005,802 bytes) reached the
entry event at 24.29 s, the 1024×512 diagnostic texture (156,956 bytes)
at 23.11 s, and the 404 control (procedural sky, no atlas body) at 22.98 s.
The later frame callback after upload occurred at 28.12 s for the full
atlas and 26.68 s for the small texture. The atlas submission call lasted
63 ms and 2 ms respectively. The 404 control has no atlas upload or
post-upload timestamp. One visit per arm with a shared GPU process leaves
the asset-dependent entry difference unresolved. The no-atlas visit still
took about 23 s to enter, so profile the remaining scene startup before
replacing the artwork. The full-resolution sky and water reflections
remain the visual reference. PR #106 stays in draft.

### Exterior startup profiling

The exact minified atlas candidate was profiled at the Moia exterior
arrival in a synthetic browser fixture on Raspberry Pi 5 with Broadcom
V3D. The source-map build checked that the bundle bytes matched the fixture
client. The 2 ms page sampler began 0.41 s into the lightweight navigation
and 0.22 s into Normal. Separate WebGL counters measured selected submission
calls without forcing GPU completion. Lightweight ran first in a fresh HTTP
cache context, then Normal in another context in the same browser process.

| Graphics profile | Entry event | Startup overlay cleared | Sampled time in `getProgramInfoLog` before entry |
| --- | ---: | ---: | ---: |
| Lightweight | 29.35 s | 30.78 s | 18.34 s |
| Normal | 28.90 s | 39.83 s | 23.52 s |

The dominant stacks go through Three.js's first-use program diagnostics
inside the world draw, through the cinematic renderer in Normal. Normal
sampled another 10.02 s in the same call between entry and overlay clear.
Lightweight also sampled 6.45 s idle before entry. The samples include
time blocked in native WebGL calls. The page profile covers neither the
GPU process nor its worker activity. Profiled lightweight entry was about
5 s later than the earlier unprofiled visits.

A separate lightweight capture timed individual WebGL calls and recorded
the attached shaders' uniforms. It found two first-use waits of 6.66 and
6.80 s for water programs with the toroidal sky-reflection uniforms. The
two terrain programs with the ground-art and caustics uniforms waited
0.85 and 0.79 s. All four waits occurred before entry. The toroidal sky
program itself waited 83 ms. A synchronous query can wait on queued GPU
work, so the durations describe the calls. The device exposed
`KHR_parallel_shader_compile`.

A fixture-only client skipped drawing the exterior before the first local
position during initial entry. One instrumented lightweight Pi 5 pair saw
11 program links before entry with the control and 7 with the gate. The
control queried two water and two terrain variants; the gate queried one
of each. Entry moved from 23.95 to 15.61 s and overlay clear from 25.19 to
16.81 s. The later callback after the atlas upload moved from 25.87 to
36.08 s. Run order and the late frame remain open. Verify both graphics
profiles with matching cameras, direct and ordinary arrival and real
movement before merging. Keep the authored first view, server arrival
and collision paths. [Material and lighting performance #20](https://github.com/AlterMundi/holodeck/issues/20)

The next physical test compared the same two atlas-candidate bundles
with cold HTTP contexts in one V3D browser process. The gate ran first
for Moia in Normal and second for ordinary arrival in Lightweight.

| Arrival and graphics profile | Entry, control → gate | Overlay clear, control → gate | Pre-entry shader links | Later frame callback |
| --- | ---: | ---: | ---: | ---: |
| Moia direct, Normal | 25.86 → 15.02 s | 36.20 → 22.41 s | 16 → 11 | 36.64 → 22.97 s |
| Ordinary, Lightweight | 21.21 → 11.10 s | 24.95 → 19.80 s | 10 → 6 | 27.45 → 20.28 s |

Each pair had identical first-view camera coordinates and orientation.
Each client walked at least 2.6 m horizontally after the measured startup
interval. The ordinary daytime captures showed the same path, meadow and
sky composition with changing clouds. They did not frame water. The Moia
control capture displayed the ship load failure notice while the gate
capture showed the hull and entrance. The direct comparison therefore
does not establish identical scene completion. The frame interval logger
in this test could omit a long gap crossing the end of its window, and
movement was measured after startup sampling. It does not qualify immediate
input responsiveness. These are synthetic visits in the isolated browser.

A separate build reproduced the main client bytes, then tested the draw
gate alone with the existing HTML image loader. In the software fixture
at Moia in Lightweight, it again reduced pre-entry links from 11 to 7
and both builds accepted walking input. This isolates the draw gate from
the bitmap change in the software fixture.

On physical V3D with the existing image loader, one cold Normal pair at
Moia ran control first, then the standalone fixture gate. Entry moved from
26.05 to 14.73 s, overlay clear from 36.96 to 16.02 s, and pre-entry links
from 16 to 11. The gate showed the exterior hull at 24.02 s. The control
received the exterior bytes at 14.82 s with no exterior decode or show
marker by the end of observation. This is a scene-completion difference
in the fixture; its cause is unverified. Long frame gaps persisted after
the reveal in both arms. This pair, the previous Normal pair and the
ordinary Lightweight pair all used synthetic visitors and one cold HTTP
context per arm. The standalone source change is in draft PR #107, with
the atlas experiment still tracked in PR #106. [Standalone draft #107](https://github.com/AlterMundi/holodeck/pull/107) [Material and lighting performance #20](https://github.com/AlterMundi/holodeck/issues/20)

The exact standalone branch built at `540da88`. Its unit run passed 670
tests with 8 skipped, and its GitHub build passed. The browser fixture
checked ordinary walking, Moia's server-provided spawn and orientation,
a bookmark overriding that spawn, the unauthorized visitor's default
arrival, and reopening the existing antechamber. The two fixture identities
verify the simulated authorization boundary. With the presence socket held
in the fixture, 15 consecutive frame checks found the canvas hidden and
no world WebGL draws before the pose. Releasing the socket revealed the
sky at the expected Moia spawn.

### Exact branch arrival and early input

The exact PR #107 bundle (`f9b6e31a…`) and main (`0874e34e…`) ran
at Moia in Normal on Pi 5 V3D. Each run had a fresh Chromium profile,
with Mesa's disk shader cache disabled. The page sampler and shader-call
wrappers were off. Both arms recorded the same position and camera at
reveal. Input used a browser-generated trusted W event, and movement was
the first observed 0.35 m forward relative to the camera.

| Run | Entry | Overlay clear | Keydown handled | Forward movement observed | Largest frame interval within 20 s of reveal |
| --- | ---: | ---: | ---: | ---: | ---: |
| A, gate first | 15.63 s | 16.91 s | 17.30 s | 26.85 s | 8.47 s |
| A, main second | 31.04 s | 41.90 s | 42.30 s | 54.22 s | 10.88 s |
| B, main first | 27.85 s | 38.72 s | 39.13 s | 50.90 s | 10.77 s |
| B, gate second | 15.35 s | 22.62 s | 24.04 s | 24.33 s | 10.27 s |

The key handler ran 0.40–1.42 s after reveal. Forward movement was first
observed 0.29–11.92 s after the handler, with scheduling and simulation
delays included. No run sustained a full second of frame intervals at or
below 100 ms within the observation window. The gate attached the hull at
18.37 and 24.86 s, with subsequent frame callbacks at 26.82 and 29.51 s.
Main received the exterior bytes in both runs with no decode or attach by
the cap. In B, resource timing showed a successful 305,876-byte response in
0.57 s. The browser observed the exterior's 45 s abort signal at 51.03 s
while it still lacked a decode mark. A completed download and a missed
load deadline occurred in the same run. The hull results differ in scene
completion, so the entry timings alone cannot establish a complete-scene
speedup. Device temperatures before and after the visits were 66.65–72.70 °C.
The isolated browser, profile and forwards closed after each run.

The exact builds also ran the ordinary exterior arrival in Lightweight on
the Pi 5 with fresh browser profiles, control first. The initial camera
and position matched. Entry was 21.98 s on main and 15.99 s with the gate.
The overlay cleared at 25.72 and 19.48 s, and the first observed forward
movement was at 34.73 and 22.63 s respectively. The largest frame intervals
in the first 20 s after reveal were 7.97 and 7.96 s, with neither arm
sustaining a full second at frame intervals of 100 ms or less. Both
visits requested and decoded the distant Moia hull without attaching it.
This is one pair and the route still includes authorized background asset
work. Sustained play and a live two-visitor trial remain open.

The next Lightweight diagnostic used the exact branch at the same ordinary
arrival with no Moia ship configured. No Moia fetch, decode or attach marks
appeared. A long task still lasted 18.89 s after reveal. Inside that task,
timed `getProgramInfoLog` calls on first use included the companion's
ceramic shell, bronze, optical glass, and woven cape, followed by the
Explorer's palette, cloth and hair cards. Individual calls waited up to
1.81 s in this capture; the earlier atlas upload call took 0.37 s. These
are native-call wall times from a single instrumented diagnostic run.
They can include earlier queued GPU work. Use the unchanged-harness pair
for entry timings. The ship cannot account for this stall because it was
absent from the fixture. Test precompiling the authored avatar materials
with the actual exterior lights and renderer, keeping the existing pose,
collision and material appearance. Check for new program links on the
first visible avatar frame before relying on the warm-up.

A fixture-only companion experiment called Three.js `compileAsync` at
entry, against the exterior scene and camera, and kept the placeholder
until preparation resolved. On V3D the preparation marks ran from 12.35
to 16.16 s. A 3.74 s main-thread task overlapped that preparation window.
After the full companion attached, the next measured window still
included an approximately 5.85 s task with bronze, glass, cape and visor
program queries. Foreground input still encountered multi-second gaps.
A follow-up recorded WebGL program identity at link and at the later info
query. The four slow queries reused the same bronze, glass, cape and visor
programs linked during preparation. Those queries still waited 1.64, 1.69,
1.59 and 0.64 s respectively. The trace distinguishes program reuse from
absence of a stall. It does not isolate which queued driver work each query
waited on. The prototype remains in the fixture. Keep the authored asset
and lifecycle intact while checking which first-draw work the renderer
can move out of the foreground draw.

### Companion first-use initialization

A fixture-only follow-up kept the same authored companion and placeholder.
It linked against the live exterior scene and called pinned Three r182's
internal `getUniforms()` on each of the companion's five programs in
separate frames. It checked context state and used a bounded preparation
window. On the ordinary Lightweight Pi 5 V3D fixture without Moia, the
longest explicit initialization step was 1.23 s and the other four were
31 ms or less. The subsequent captured program queries contained no named
companion waits above the 35 ms logging threshold. The callback after
attach still crossed a multi-second frame gap.

In the comparison with the previous `compileAsync` fixture, the earlier
visible companion frame had a 5.83 s task containing its first-use program
queries. The new fixture attached the full model at 29.45 s, compared with
16.18 s in that reference. The largest frame intervals in the first 20 s
after reveal were 7.92 and 7.95 s respectively. Preparation itself started
at different times in the two visits. This pair supports staging those
specific companion queries, but does not demonstrate smoother play or
justify leaving the placeholder up for longer. The experiment stays out
of the shipping client. [Material and lighting performance #20](https://github.com/AlterMundi/holodeck/issues/20)

A second staged run also marked the first companion mesh draw submitted
with the main camera. The model attached at 30.01 s and the draw callback
ran at 30.04 s, inside a 77 ms browser frame interval. The next callback
arrived 6.19 s later, with no matching long-task entry covering the gap.
The draw callback confirms submission for the companion mesh. Browser
presentation time and the cause of the later gap remain unverified.

### Browser and GPU trace of exterior frame gaps

The first browser-wide trace exceeded the 32 MiB export bound on the Pi 5.
It ended at 79.85 °C and closed its temporary browser, profile and forwards.
The narrower capture used Chrome's GPU, Viz, page-timing and timeline
categories, with a compressed stream. Its first physical result was 367 KB
with no reported trace loss and 0.031 ms spread between clock-alignment
marks. The companion preparation deadline expired in this run, so its
capture cannot date the prepared companion's first visible draw.

The narrow trace covered a later 6.21 s gap between observed page frame
callbacks. The union of recorded WebGL slices on Chrome's GPU main
thread covered 6.11 s in that interval. Five recorded link calls on
the same thread accounted for about 0.50 s. Viz continued to emit timer
ticks and logged one draw-and-swap near the end of the gap. No presentation
feedback was identified. This locates work in the graphics process without
attributing every wait to shader linking or proving display scan-out.

A second narrow trace started before the prepared companion's submission
and held the camera still. The alignment marks bracketed the gap and
agreed within 0.055 ms. The trace recorded the companion's main-camera draw
at 19.69 s. The following recorded frame interval was 7.90 s, including
a 5.55 s renderer animation callback. An instrumented `texSubImage2D`
call in that callback took 5.54 s, spanning several command-buffer waits
on the renderer and corresponding work on GPU main. This measures wait
inside the upload call, including previously queued work. A separate
6.27 s frame interval followed, with timed program-info queries for the
Explorer's palette, cloth and hair. The trace therefore provides separate
graphics wait sites for the texture upload and avatar first use. It does
not establish that the companion's submitted frame reached the display.

A follow-up captured upload arguments and source-mapped stacks for calls
that took at least 200 ms. Its 4096×2048 sky atlas upload took 0.36 s via
Three.js's texture uploader. The 5.54 s upload from the traced visit did
not recur in that form, so the earlier wait cannot be assigned to the
atlas from this evidence. Keep upload identity and queued graphics work
in the same capture before changing the texture asset. [Material and lighting performance #20](https://github.com/AlterMundi/holodeck/issues/20)

### Moia exterior prefetch range

PR #108 (`bd2d209`, browser bundle `50d94ece…`) limits exterior fetching
to 200 m, including the server-selected spawn for an authorized direct
arrival. The existing visual range is 140 m. A stubbed view regression
exercises the request boundary, interior selection without an exterior
origin, and clearing the proxy when the selection is removed.

In Chromium with two synthetic visitors, the authorized ordinary arrival
at 296 m made zero hull requests. Walking from 204.6 m into range made
one request and decoded the hull while it was still outside visual range.
The same build checked the direct arrival orientation and single presence
socket, an explicit saved pose, an unauthorized arrival, and reopening
the antechamber. The exact bundle on Pi 5 V3D in Lightweight also logged
zero Moia asset requests or load markers at the ordinary spawn, with
Moia enabled in the fixture. Earlier ordinary visits transferred a
305,876-byte hull. A large frame gap still occurred after reveal, so
this change addresses unnecessary asset work. Rendering continuity and
independent authenticated visitors remain separate checks. [Moia exterior prefetch range #108](https://github.com/AlterMundi/holodeck/pull/108)

The merged source `937c084` is selected in protected release
`1c60a80a78bc`. Its package inventory differed from `dd5b2a6cd7eb` only
at `runtime/client.js.br`. The installed client and server matched the
qualified archive, the receiver reported healthy, and the receiving
configuration, world run and edition matched the pre-release readback.
The HTTPS route still requires authentication. `dd5b2a6cd7eb` is the exact
previous package for rollback. The serial unit run passed 672 tests with
7 skipped, and GitHub's `test-build` passed. The physical visits used the
fixture; a shared visit with two real participants remains unverified.


### First exterior draw against the nearby hull release

PR #107 (`f8f0d4b`) skips the hidden exterior draw until the local
character has a position. The first visible frame uses the lighting
for that position. In Chromium, delaying presence left the scene hidden
for all 16 observed checks without a world draw. The candidate then
showed the sky at the expected position. The separate route fixture
verified the distant and approaching hull request counts, direct arrival
and hull attachment, camera orientation, one presence connection, explicit
bookmark, guest denial, and the antechamber route. GitHub test-build passed.

The exact live and candidate bundles (`50d94ece…` and `e4b4c5cc…`) ran
in fresh Chromium profiles on Pi 5 V3D. A synthetic user started each
visit and the browser delivered trusted movement input.

| Arrival | Live reveal | Candidate reveal | Live movement | Candidate movement |
| --- | ---: | ---: | ---: | ---: |
| Moia direct, Normal | 37.88 s | 16.86 s | 39.58 s | 26.02 s |
| Ordinary, Lightweight | 30.96 s | 21.49 s | 31.94 s | 22.73 s |

The direct first camera transforms matched. Neither physical direct
run showed the attached hull during its observation window, though the
candidate decoded it after 40.92 s. The ordinary runs used the same spawn
and view heading and requested no Moia assets. Normal direct arrival
still had a gap of about 10.3 s between frames in each run. These were
single pairs per route and do not establish continuous play or a field
trial with two independent visitors.
[First exterior draw #107](https://github.com/AlterMundi/holodeck/pull/107)

Release `70413fc15977` is active and healthy. Its package differed from
`1c60a80a78bc` only at `runtime/client.js.br`. The exact served client,
installed server and index matched the archive. The receiving settings,
world run, and edition matched the pre-release readback. The anonymous
HTTPS entry redirects to authentication. The receiver retains the exact
prior package `1c60a80a78bc` for rollback.


### Exterior first-use graphics on release 70413fc15977

Two stationary runs used the exact published client on Pi 5 V3D in the
ordinary Lightweight route with no Moia requests. The second started
Chrome tracing before navigation. The 1.54 MB trace reported no loss,
and the clock marks agreed within 0.072 ms. Frame callbacks observed at
21.233 and 34.904 s bracketed 13.643 s inside a renderer animation callback.
Ten WebGL waits above the probe threshold occupied 13.434 s inside that
interval. The largest reported waits came from program queries for the
Navegante bronze, glass and cape, the Explorer palette, cloth and hair,
and the Navegante visor. These are durations in WebGL calls, which include
queued driver work. The trace does not establish when a frame reached the
display or measure input response.

The first run separately observed a 1.30 s 4096×2048 image upload. It started
tracing late, so its GPU slices could not be aligned to that upload. The
second run showed a 1.71 s WebGL command-buffer initialization before the
longest callback. A Chromium program census kept the porch light hidden
throughout the retired-residence fixture, so a late porch light did not
account for the duplicated Explorer programs on this route. The first
Explorer material set used no fog, and a second set used the world fog.

Pinned MML eagerly calls `getColors()` for the local rig. This draws the
rig to a 512 × 512 target in a separate renderer, reads the pixels and
samples its palette. Holodeck supplies the loading palette through both
presence routes and sends refreshed colors when the avatar choice changes.
The candidate skips the eager call and preserves the on-demand method.
The exact candidate `c0e31b7` (`48c1af69…`) compiled five fog-enabled
Explorer programs in the main renderer in Chromium on software and on
Pi 5 V3D. The live bundle compiled those same five and five additional
variants without fog in a fourth WebGL context. It also read 512 × 512
pixels from that extra context. The candidate used three contexts and
made no pixel readback. The browser console recorded no page errors. The
focused avatar and motion suite passed 34 tests, and GitHub test-build
passed. [Lazy avatar palette candidate #109](https://github.com/AlterMundi/holodeck/pull/109)
[Material and lighting performance #20](https://github.com/AlterMundi/holodeck/issues/20)


The two ordinary Lightweight Pi pairs used reversed order and fresh
profiles. Within each pair the first camera and spawn were identical.
The largest intervals overlapping the first 20 s after reveal were
20.84 and 20.70 s on the live client, and 6.22 and 6.33 s on the candidate.
Summing the full intervals over 1 s in those windows gives 22.97 and
22.90 s live, and 21.04 and 20.65 s on the candidate. Arrival-to-first
movement was 19.24 and 18.91 s live, and 19.62 and 23.74 s on the candidate.
None sustained a full second with frame intervals at or below 100 ms
inside that window. The candidate removes the color capture and shortens
individual stalls. Time to first movement was slower in these pairs.

The synthetic route fixture also checked direct orientation and exterior
hull, bookmarked arrival, access denial, ordinary distance and approach,
and return to the antechamber. The live release remains `70413fc15977`.
Two Pi 5 V3D Normal pairs used the authorized direct Moia arrival,
matching camera and spawn within each pair. Instrumentation wrappers were
off and the browser issued trusted movement input. All four visits logged
the hull attaching to the scene. The attachment mark measures the scene
change. Presentation timing remains unverified.

| Pair and arm | Overlay clear | Forward movement | Hull attached | Largest frame interval |
| --- | ---: | ---: | ---: | ---: |
| A, live first | 22.48 s | 24.17 s | 30.46 s | 11.90 s |
| A, candidate second | 22.62 s | 24.27 s | 28.94 s | 14.92 s |
| B, candidate first | 17.49 s | 26.73 s | 30.64 s | 12.68 s |
| B, live second | 19.53 s | 21.21 s | 45.33 s | 18.28 s |

The candidate attached the hull earlier in both pairs. Forward movement
arrived slightly later in A and 5.52 s later in B. The largest frame
interval moved in opposite directions across the two pairs. Hull HTTP
transfer time was 0.35–0.41 s in A and 1.59–3.69 s in B, and each pair
used the same exact asset bytes. Treat the larger hull timing difference
as a mixed observation. The candidate remains in draft pending review and
reproduced movement gains. These were synthetic participants.

In a software-rendered Normal visit the candidate attached the hull at
18.94 s. The package and the fixture use identical kit, placement, source
GLB and Basis transcoder bytes. Partitioning that source yields a 305,876
byte exterior and a 1,549,356 byte interior. Four identical embedded
KTX2 images account for 225,914 repeated bytes. Three uses per-GLB image
caches and the KTX2 transcoder caches by buffer identity. A worker shared
by the parts can stay warm while the separate GLBs still produce distinct
buffers for their copies. The repeated payload is established from the
exact kit. Its contribution to arrival time remains to be measured.


### Moia hull with interior transfer held

A fixture-only transport probe used the same live bundle (`e4b4c5cc…`),
kit, direct arrival, and initial camera on both arms of each Normal pair.
The pass-through arm let the intercepted interior request continue. The
other held it until the exterior attached, subject to a finite deadline.
The probe did not change the production renderer, assets or request path.

| Pair and arm | Overlay clear | Forward movement | Hull attached | Largest frame interval |
| --- | ---: | ---: | ---: | ---: |
| Pi 5, short, pass-through | 18.34 s | 20.11 s | Unobserved | 18.32 s |
| Pi 5, short, held | 16.72 s | 18.62 s | Unobserved | 22.19 s |
| Pi 5, extended, held first | 16.39 s | 18.26 s | 41.72 s | 18.27 s |
| Pi 5, extended, pass-through second | 21.72 s | 23.37 s | 51.79 s | 18.32 s |
| Software, extended, held | 5.25 s | 19.84 s | 32.39 s | 11.83 s |
| Software, extended, pass-through | 4.18 s | 19.58 s | 28.54 s | 12.57 s |

The short held visit finished with zero interior bytes received and no
observed hull attachment. In the extended physical held visit the
exterior response finished at 4.67 s, the combined exterior and catalog
read completed at 17.04 s, decode completed at 41.55 s, and the hull
attached at 41.72 s. The interior response finished at 48.24 s. Holding the
interior did not remove the long stall. The attachment difference changed
sign between the physical and software extended pairs. Network timings
and device temperature differed across the cold visits. This evidence
does not establish an ordering change for production or the benefit of
sharing image bytes.

In the extended physical pass-through visit the kit and placement
responses ended by 11.01 s, and requests for the Basis JavaScript and
WebAssembly started at 24.29 s and completed by 25.52 s. The software
pass-through showed a late start for the same requests at 19.53 s and
completion by 19.56 s. `load()` creates the transcoder after the combined
catalog and exterior bytes are available to JavaScript. Pinned Three
starts fetching the Basis dependencies when compressed texture parsing
first reaches initialization. Capture the request, byte availability,
worker initialization, first decode and first presented hull separately
before choosing a production scheduling change. All trials used synthetic
visitors and the protected deployment remains `70413fc15977`.
[Material and lighting performance #20](https://github.com/AlterMundi/holodeck/issues/20)


### Early download of Moia's Basis dependencies

The fixture added fetch preload links for the exact JavaScript and WASM
already requested by the published client. It used the same `e4b4c5cc…`
bundle, initial pose, and ship assets in each Normal pair. Both early
responses returned HTTP 200 with the expected lengths. The browser
reported only the two preload transfers in each early arm. This tests
download timing. It does not start Three's transcode workers early.

| Device and arm | Basis available | Overlay clear | Forward movement | Hull attached | Largest frame interval |
| --- | ---: | ---: | ---: | ---: | ---: |
| Pi 5 V3D, ordinary | 18.88 s | 17.04 s | 26.09 s | 42.33 s | 10.31 s |
| Pi 5 V3D, preload | 1.72 s | 19.62 s | 21.15 s | 45.47 s | 10.44 s |
| Software, ordinary | 3.39 s | 4.54 s | 17.81 s | 28.93 s | 11.03 s |
| Software, preload | 0.20 s | 4.48 s | 19.88 s | 24.27 s | 8.90 s |

In the Pi pair the interval from the combined exterior and catalog
read to hull attachment was 25.39 s with ordinary download and 25.37 s
with early download. The ship arrived earlier in the software pair and
later in the physical pair. These are single cold pairs, and the workers
were uninstrumented for the comparisons. The highest physical device
reading was 72.70 °C. The trial provides no reproducible hull arrival
improvement for the early links.

A separate software diagnostic captured the window after download. The
Basis bytes finished at 0.15 s, the combined exterior and catalog read
finished at 2.63 s, and the application sent messages to initialize the
two transcode workers at 22.69 s. The first worker result was observed at
30.99 s, and the hull was attached at 33.03 s. The first worker result
includes worker scheduling, initialization and transcoding time. The
messages recorded nine compressed texture submissions. Each of the four
identical KTX2 image byte lengths occurred twice and the cyan image
occurred once, consistent with both GLBs transcoding their embedded
copies. The next diagnostic can isolate worker startup and repeated
submissions separately from transfer. No production changes were made.
[Material and lighting performance #20](https://github.com/AlterMundi/holodeck/issues/20)


### Basis worker duration and renderer delivery

A fixture-only probe read clocks inside the Basis workers and on the page
for the exact published world client, with the earlier fetch preload and
the same direct Moia position. It measured worker initialization, the
synchronous conversion function and the delay from worker `postMessage`
to the page's listener. The two runs are instrumented diagnostics with
synthetic visitors. They are separate from the preload comparison.

| Timing | Pi 5 V3D | Software rendering |
| --- | ---: | ---: |
| Worker initialization, each | 215–252 ms | 168–190 ms |
| Conversion across all nine images, summed | 169 ms | 60 ms |
| Conversion of four repeated images, summed | 57 ms | 28 ms |
| Longest time from sending a worker result to handling it on the page | 9.30 s | 5.39 s |

The four exterior conversions on the Pi were complete by 24.26 s, and
the hull attached at 24.30 s. The two results queued immediately after
that reached the page about 9.3 s after the workers sent them. In the
software visit the first two results waited 5.38–5.39 s for the page and
the hull attached at 22.27 s. The measured duplicate conversions are a
small fraction of these delays. Their compressed bytes can still be
shared for bandwidth and memory. The timings point to the work running
on the page while the results wait. A graphics trace aligned to worker
sends and page delivery would identify the blocking calls in those
specific intervals.

The first fixture revision attempted to wrap unobfuscated worker function
names and failed. The corrected probe locates the init and conversion
functions in the pinned minified bundle and both corrected runs decoded
all nine images without browser errors. The failed runs are excluded.
Production remains `70413fc15977`.
[Material and lighting performance #20](https://github.com/AlterMundi/holodeck/issues/20)


### Graphics activity while Basis results wait

The Normal direct-arrival fixture paired the exact published bundle
`e4b4c5cc…` and PR #109 bundle `48c1af69…` on Pi 5 V3D. Both enabled
Basis preload and the same probes. The initial camera and pose matched.
Four trace marks aligned the published and candidate browser clocks with
spreads of 0.009 and 0.046 ms respectively. Neither trace reported loss.

On the published bundle, the first two decoded texture results waited
13.11–13.13 s before the page handled them. In that interval the trace
covered 12.83 s of WebGL on GPU main, and 10.08 s of synchronous
command-buffer waits on renderer main. These durations overlap. Creation
of a view command buffer took 2.74 s immediately before the fourth WebGL
context came up. The no-fog Explorer palette, cloth, and hair programs
in that context spent 1.54 s in observed first-use queries. The matching
fog-enabled Explorer materials in the world context accounted for another
7.25 s in such calls. GPU-side link slices accounted for 0.64 s, so the
program-query wall time includes work beyond linking.

PR #109 used three WebGL contexts, made no palette readback, and handled
the first two results in under 1 ms in this traced visit. The same route
in a software-rendered diagnostic used three contexts and handled every
worker result within 30 ms. In the Pi pair, the hull attached at 40.97 s
on the published bundle and 28.97 s on PR #109. Overlay clear was
22.80 and 22.82 s, and forward movement was 24.49 and 24.48 s.
The published bundle's largest measured frame interval was 10.29 s,
while PR #109 reached 12.78 s. The candidate still spent 7.29 s in
first-use queries for the fog-enabled Explorer materials in the world
context, after hull attachment. This pair supports the mechanism by
which PR #109 removes the palette capture and frees the page for worker
messages. It does not establish smoother first movement. The tests used
synthetic visitors and were instrumented. The device ended at 74.9 and
76.0 °C respectively. Production remains `70413fc15977`.
[Material and lighting performance #20](https://github.com/AlterMundi/holodeck/issues/20)


### Explorer program variants across graphics profiles

Two instrumented Pi 5 V3D visits used the same PR #109 bundle
`48c1af69…`, Moia arrival, camera and asset bytes. Normal first built
five fog-enabled Explorer programs with shadow sampling, then linked four
of them again without it. Lightweight started without shadow sampling
and built five Explorer programs. Both profiles had the same one
directional, two point and one spot lights in these fragments. The
palette and hair each had separate vertex programs with and without
morph targets, matching the authored body and face meshes. This split
serves facial motion and exists independently of the shadow transition.

| Graphics profile | Overlay clear | First forward movement | Hull attached | Largest frame gap | Explorer program-query waits summed |
| --- | ---: | ---: | ---: | ---: | ---: |
| Normal | 22.69 s | 24.38 s | 29.05 s | 14.87 s | 11.97 s |
| Lightweight | 21.97 s | 22.82 s | 25.45 s | 12.48 s | 6.74 s |

The four extra Normal program queries accounted for 4.51 s of that
arm's measured waits. These are single cold visits with synthetic users.
They used the same renderer build and fixture but ran consecutively at
unequal temperatures. The Lightweight visit ended at 80.40 °C, so no
further physical visits ran in this diagnostic. The timing differences
are descriptive. The linked program features identify which variants
were used independently of the temperature and timing variation.

A separate same-camera Chromium software pair probed the transition.
An isolated fixture kept the Normal renderer's initial shadow flag
while still observing the budget's requests to change it. Normal linked
five shadow-enabled Explorer programs and four without shadows. The
pinned visit observed the request to disable shadows at 40.69 s and
linked only the initial five. These software visits partly overlapped,
so use their feature counts rather than timing as evidence. Keeping
shadows enabled can raise steady-state rendering cost. The experiment
therefore identifies a recompilation mechanism and does not select a
production graphics policy. The draft and protected release remain
unchanged.
[Material and lighting performance #20](https://github.com/AlterMundi/holodeck/issues/20)


### Outdoor HUD on the published visual build

An isolated software-rendered Chromium fixture served the client from
protected release `70413fc15977` (`e4b4c5cc…`) to synthetic visitors at
1120 × 700 and 390 × 844. Both used Lightweight graphics. The phone
viewport emulated touch and reduced motion. A mouse click and a touch
tap on the actual toolbelt mesh expanded it in their respective views.
Keyboard activation through the shared accessibility tree opened
Appearance, selected the light theme, closed Appearance with Escape,
opened and closed Settings, and opened the topographic map. The light
selection changed both the toolbelt and the projected panels. The map
showed the heading, nearby cave and 50 m scale and stayed within both
viewports. There were no page errors. The existing appearance, HUD
window, map, status and video settings unit suites passed 15 tests.

The rendered compact toolbelt shows the same folded-map icon for
Minimapa and Teletransporte and the same monitor icon for Cine and
Ajustes. The accessibility tree distinguishes all four actions. The
visual icons do not. At desktop width the fixed-width Teletransporte
button displays `Teletran…`. The storage invitation is truncated in
both views and the mobile sensitivity control loses part of its label.
`matter-worktable-hud.mjs` confirms the reused icon mappings. In the
native Settings surface, the existing HTML sky-exposure input is a
behavior adapter with no corresponding control in the A2UI panel.

The first fixture attempts targeted clipped accessibility elements with
a mouse and waited for hidden adapter boxes to become visible. These
attempts did not measure app failures. The corrected probe used real
canvas coordinates, native keyboard activation and the adapter's open
state. Captures establish current composition and action routing, with
theme persistence, continuous motion, the worktable and physical phone
acceptance still open. No changes were deployed. [Holodeck HUD #16](https://github.com/AlterMundi/holodeck/issues/16)


### Sky exposure in spatial Settings

Draft PR #110 (`5f212a6`, client `865be9c3…`) adds the `Cielo (%)`
slider to the native A2UI panel. It forwards the existing 25–400 range
in steps of 25 through the existing sky exposure input and preference.
The first label clipped the displayed value at phone width. The shorter
label showed `Cielo (%) · 325` in the corrected mobile capture.

In synthetic Chromium at 1120 × 700 and 390 × 844, a right-arrow event
on the projected slider moved 150 to 175, saved the browser preference,
and updated the actual toroidal atmosphere uniform to 1.75. A touch
event on the mobile canvas set 325 and updated the same shader uniform.
Both views retained 175 and the light theme after reload, and the new
mobile context began at 150 after the desktop run saved 175. There were
no page errors. The focused suites passed 14 tests and GitHub test-build
passed on the exact candidate. The candidate is in draft pending Opus
review. Production remains `70413fc15977`.
[Spatial sky exposure #110](https://github.com/AlterMundi/holodeck/pull/110)

### Spatial toolbelt labels

Draft PR #111 (`cfe8417`, client `eb2c66d5…`) gives Teletransporte and
Ajustes full text in the normal and compact docks, while Minimap and
Cinema keep their existing distinct glyphs. The installed Proyección
catalog and action routing are unchanged. Both labels fit in the actual
canvas at 1120 × 700 and at 390 × 844. Synthetic Chromium opened the dock
by desktop pointer and emulated touch, and exercised Map and Settings
through their keyboard projections. Touching the visible mobile labels
also opened each matching panel without page errors. The 22 focused
tests and GitHub test-build passed on the candidate, which remains in
draft pending Opus review. Production remains
`70413fc15977`. [Spatial toolbelt #111](https://github.com/AlterMundi/holodeck/pull/111)
[Holodeck HUD #16](https://github.com/AlterMundi/holodeck/issues/16)

### Combined spatial HUD qualification

A build composed from PR #111 at `cfe8417` and PR #110 at `5f212a6`
emitted client SHA-256
`3b64e2d6e7c40ce5b53fbf907049f0ad0c769b568c7f3ba2a65b963975bdaa39`.
All 28 focused tests passed on the composition. Separate software
Chromium contexts at 1120 × 700 and 390 × 844 opened the dock, changed sky
exposure by keyboard from 150 to 175, and read 1.75 from the atmosphere
shader. Emulated touch opened Ajustes and Teletransporte on the same
canvas and set the sky to 325, before returning it to 175. Reload
restored 175 and the light theme independently in both contexts. The
mobile capture still clips the pre-existing Sensibilidad value. The
Cielo value is fully visible in that same capture.

The same exact client passed on a Raspberry Pi 5 with Chromium 154,
ANGLE/OpenGL ES and Broadcom V3D, using a temporary headless profile
and rejecting software WebGL. The 1120 × 700 context ran the default
render path with keyboard and pointer. The 390 × 844 context ran
Livianos with emulated touch. Both opened the expected panels, confirmed
the 1.75 shader value, and kept 175 and the light palette after reload.
Touch again took the sky to 325 and opened the teleport catalog from
its visible label. Both contexts reported zero uncaught page errors.
These visits used synthetic actors on one physical GPU. Participant
acceptance, a physical phone, and the exact release package remain
separate. Both PRs are in draft pending Opus review. Production was
observed at `70413fc15977` before the runs.
[Spatial sky exposure #110](https://github.com/AlterMundi/holodeck/pull/110)
[Spatial toolbelt #111](https://github.com/AlterMundi/holodeck/pull/111)

### Narrow Settings values

At 320 CSS pixels, the pinned range renderer clips the value beside
`Sensibilidad` even with the percent unit omitted. Draft PR #110 now
labels the camera rotation control `Giro (%)`, which applies to the
existing mouse and touch rotation paths. `Guardar mundo en el equipo`
also fits in the same panel. The storage action and camera setting keep
their existing owners, ranges and behavior.

For `8e57c61` (client `e05d20af…`), Chromium with the matching HTML
shell showed both values at their defaults and their maxima at 320 × 720
and 390 × 844. End reached Giro 240 and Cielo 400 through their projected
sliders. The stored camera setting was 240 and the sky shader uniform
was 4. The matching projected storage button was available and its label
fit. The same build and HTML on the Raspberry Pi 5's physical Broadcom
V3D renderer repeated the defaults and maxima at 320 × 720 in Livianos,
with no uncaught page errors. This was an emulated viewport with a
synthetic visitor. Twelve focused tests and GitHub test-build passed.
[Spatial Settings #110](https://github.com/AlterMundi/holodeck/pull/110)

### Compact Settings and first-visit guidance

At 720 × 320 CSS pixels with DPR 2, the composed `8e57c61` Settings
and `cfe8417` toolbelt showed the first-visit storage suggestion
overlapping Settings when opened from Más. The storage button also
clipped, and with the suggestion removed the sky value could still clip
at 400.

PR #110 classifies the storage suggestion as an existing short hint
and uses the compact HUD's suppression while Settings or Teleport is
open. Persistent world notices retain their display behavior. The
storage button now reads `Guardar copia local`, and the ranges use
`Giro %` and `Cielo %` so three-digit values fit on the short layout.
The current combined build selects `0fc2f44` and `cfe8417`, with
client SHA-256 `d823bbf26a00925ad68eb51539bf6ac9a5dbee4c0d4084206610f681e1074f5d`.

Real Chromium with DPR 2 verified the active hint was suppressed while
Settings was open, and that Giro 240, Cielo 400 and the copy label fit.
At 320 × 720, emulated canvas taps opened Settings, Teleport and the map
in Livianos. On physical Broadcom V3D on Raspberry Pi 5 at 720 × 320,
a touch opened the short dock and the projected controls opened Más,
Settings, Teleport and the map. The physical fixture held the storage
hint active until after the screenshot to verify priority independently
of its expiration. Both contexts reported zero uncaught page errors.
Eleven focused tests and GitHub test-build passed on PR #110. The
combined build was local qualification with synthetic visitors.
Production remains `70413fc15977`.
[Spatial Settings #110](https://github.com/AlterMundi/holodeck/pull/110)
[Spatial toolbelt #111](https://github.com/AlterMundi/holodeck/pull/111)

### Built-in house approach and return baseline

Ran the exact installed archive `70413fc15977` (source `f8f0d4b`,
client `e4b4c5cc…`) against a loopback synthetic deployment of the
built-in topic house. The 1120 × 660 Livianos Chromium views used
matching camera starts at 13:00 and 23:30 ART. In each run the authorized
visitor walked about 3.5 m from the setup point to the porch, pressed E
to enter the hall, and pressed E to return. The rendered hall landing
and returned exterior position matched between the runs. There was
exactly one acknowledged move each way and no uncaught page errors.
The separate synthetic guest saw the exterior, received no hall
entrance, and got HTTP 409 when requesting it.

The returned camera faced 84.4° off +Z in both runs. +Z is the approach
direction away from this door, so the view returned almost parallel to
the facade despite the player landing outside it. The approach also
shows a rock at the edge of the light apron and sky visible above the
end wall through the portal. The night facade gives way to the same bright hall in the matched
view. An actor-free facade crop measured mean 8-bit grayscale values
of 61.56 by day and 15.71 at night. All grayscale pixels in a separate
matched hall-wall crop were identical between the two captures, with a
mean of 215.01 in each. Those are sampled rendered code values.
These are fixture observations of the
packaged house shape, independent of its owner's private contents and
world state.

The same archive reproduced the exact return pose on a Raspberry Pi 5
with Chromium 154 and physical Broadcom V3D. At 13:00 ART, the same
viewport and approach camera were used for Normal and Livianos. Both
runs completed the two moves and the guest denial with no uncaught
page errors. The short walking samples measured frame interval p50/p95
of 50.1/116.7 ms (22 frames) in Normal and 33.3/50.0 ms (43 frames) in
Livianos. Each run stopped after reaching the porch and sampled a
slightly different final frame; this pair is a route screen with a small
sample, not a performance benchmark. Authored material revisions and
independently signed-in human visitors remain open. Production remains
`70413fc15977` with `1c60a80a78bc` retained.
[House encounter #12](https://github.com/AlterMundi/holodeck/issues/12#issuecomment-7441107473)

A separate packaged 23:30 ART run followed the exact URL after an
exterior return. A reload and a separate same-context navigation to
that bookmark both restored the porch position within a millimeter.
The observed camera changed from 84.4° off the outward +Z direction
after the move to 169.9° after either entry through the hash. The visitor
did not send another room-move request. The exterior-return camera
aligns 0.99983 with the torus's cross-tube tangent at this porch, while
the approach and return direction runs along the ring tangent. The
captured hash contains the settled world-camera position, so the scope
includes restoration of the actual saved pose as well as automatic
return placement.

### Opus review of the palette and spatial HUD candidates

Opus 5.5 High reviewed the complete diffs for #109 (`c0e31b7`), #110
(`0fc2f44`) and #111 (`cfe8417`) against `f8f0d4b`. It raised
verification questions about motion revision bytes and palette callers,
the sky input event, and which narrow touch builds exercised the dock.

- A fresh build of #109 produced the same pose-catalog SHA-256 as the
  packaged `f8f0d4b` baseline (`ea136c0f…`). Searches across Holodeck
  and the pinned MML browser bundles found the removed eager sampler
  call and the model accessor's delegation. The Holodeck source and
  other pinned MML browser bundles contained no call to that accessor.
  This confirms the actual scope of the build replacement.
- The exact #110 source uses `exposure.oninput`. The combined browser
  fixture routed the displayed A2UI control through it to the shader
  and preference, and the exact candidate passed GitHub's npm test
  and build. The review also noted wording and hint timing follow-ups.
- The final narrow combined client `d823bbf2…` included #110 and #111.
  The 320 × 720 run explicitly enabled touch and used direct canvas hits
  for Ajustes, Teletransporte and Mapa at DPR 2. The 720 × 320 V3D run
  opened Más and reached those same panels through their projections.
  Both views were synthetic. Phone and participant evidence are still
  separate.

[Palette #109](https://github.com/AlterMundi/holodeck/pull/109)
[Settings #110](https://github.com/AlterMundi/holodeck/pull/110)
[Toolbelt #111](https://github.com/AlterMundi/holodeck/pull/111)

### Combined palette and HUD regression run

An isolated build of #109 `c0e31b7`, #110 `0fc2f44`, and #111
`cfe8417` emitted client SHA-256 `fd42a5f6997e3a8e7fcbf3f77eca51fca7c1a1aa948e6361b870959008455985`.
The serial Node suite reported 671 passing tests, eight skips and zero
failures. Chromium with emulated touch reproduced the active-hint
priority, the 240 and 400 range values, and the Settings, Teleport and
Map routes at 320 × 720 and 720 × 320 with DPR 2. The short landscape
fixture first raced the toolbar's projection replacement when leaving
Settings. It then waited for the Más control to return, opened Más
when collapsed, and all three actions passed on the same exact build.
Both valid contexts had zero uncaught page errors. This was an isolated
software composition, with the separately recorded physical tests
covering the earlier Settings and toolbelt composition.

### Paired-house outward return candidate

Fable 5.2 High reviewed the exact base and measured pose. World +Z
at this porch is nearly along-ring, while the raw zero heading
looked along the cross-tube tangent. #112 (`92abeb0`) adds an outward
world-space point to the paired hall's existing exterior landing. The
receiver already derives the camera heading in the local torus
frame when a landing carries this point. Opus 5.5 High reviewed the
scoped change and asked to verify the resulting camera and hall
authorization in the packaged game.

The Livianos Chromium fixture used the exact candidate package and
settled at the same exterior landing with a 0.78° horizontal error
from +Z. The separate synthetic guest still saw the facade and was
denied hall entry with HTTP 409. The authorized visitor sent one
acknowledged movement in each direction; the topic-home browser test
also passed. The same candidate package on Raspberry Pi 5 Broadcom
V3D in Livianos returned to the same porch position with the same
0.78° heading error, with two acknowledged moves and no uncaught page
errors. GitHub test-build passed. Reloading and opening the emitted hash
in software each retained the porch position and showed a remaining
89.84° camera error. The saved view work remains open independently
of automatic return.
[Paired house return #112](https://github.com/AlterMundi/holodeck/pull/112)

### Selected spatial HUD and paired-house return release

Production now serves `50afaf1a3c45` from main `dbda295` (#110, #111
and #112). The receiving verifier accepted the 41,697,280-byte archive
with 103 members, including the manifest. Only the server, browser
bundle and HTML bytes changed against `70413fc15977`. The release
retained the exact Moia kit and other art. Home completed the existing
guarded update and the predecessor remains available for rollback.

All 102 installed files matched, the decoded client known to the
fixture was `d823bbf2…`, and the serving compressed client matched
the archive. Receiving configuration, world run and edition were
preserved. The protected entry returned its ordinary sign-in redirect.
Before deployment, the exact package reproduced both the 0.78° automatic
outward return and the paired hall access denial in loopback Chromium.
A separate 320 CSS-pixel touch fixture opened Settings, Teleport and
Map, and applied the sky slider to the running atmosphere. The earlier
component tests used physical V3D. The selected release still preserves
the separate work items for saved-camera orientation and independently
signed-in participants. The separate palette candidate #109 is outside
this package.

[Open protected Holodeck](https://compaii.dmn.homes/holodeck/)

## Intended experience

Walk from the common landscape to a recognizable daimon-authored house, meet its owner, enter a workshop larger than its exterior and explore what that human–daimon pair creates. Together inspect a result, its evidence, code, simulations, media, revisions and possible material realization. Refer to the same situated object/activity/time while each participant can move and look elsewhere. Suggest a change, continue exploring while the daimon works, then return to both editions. Shared public terrain connects individual places and collective creations. The future includes headset participation and selected physical augmentation, using the same situated references.

## First shared habitation iteration

The November 25 direction brings the HUD, avatar, house and creator loop into
one receiving experience. The milestone is an authorized visitor entering
the existing world, navigating to the CompAII house and walking through a
real creation and revision with a second participant. Show the selected build,
rollback and evidence by path in the [playtest record](playtest-iteration.md).

| Lane | Owner and acceptance |
| --- | --- |
| HUD and approach | Holodeck [#16](https://github.com/AlterMundi/holodeck/issues/16) and [#18](https://github.com/AlterMundi/holodeck/issues/18) own placement, depth, chrome and routing. [Proyección #5](https://github.com/AlterMundi/proyeccion/issues/5) owns reusable rendering, typography and input. Use the selected visual studies as the quality bar. Compare the real map, toolbelt, Matter and Conversar in motion, on bright and dark backgrounds and with mouse, keyboard and touch. Keep the camera view readable, verify actual actions and include reachable recovery and settings controls. |
| Avatars and motion | Holodeck [#21](https://github.com/AlterMundi/holodeck/issues/21) owns locomotion presentation, [#22](https://github.com/AlterMundi/holodeck/issues/22) owns the Blender robot, and [#17](https://github.com/AlterMundi/holodeck/issues/17) owns table interaction. [#24](https://github.com/AlterMundi/holodeck/issues/24) owns the A2UI Character Design Room and exact pose review. Verify relative scale and matching hologram material at the table, hover and glide during real movement, calm following through turns, and bounded attention to an explicit current selection. Test in two authorized views and verify separation from private selections. The augmented viewer should reuse the same model and motion semantics. |
| House and world | Holodeck [#12](https://github.com/AlterMundi/holodeck/issues/12) owns the first house and [#20](https://github.com/AlterMundi/holodeck/issues/20) owns material and lighting performance. Walk from the toroidal trail through a legible entrance to the Matter workshop. Check the authored facade, props, room cues, material scale, day and night, and wall/roof boundaries. Retain the current world run and rollback. See the [installed exterior comparison](environment-art-revamp.md#installed-landscape-hud-and-passage-pass). The [installed night threshold](environment-art-revamp.md#installed-night-lighting-at-the-atelier-threshold) verifies the move from the lit porch into the foyer. Continue the house materials, the exhibition and the active workshop. |
| Creation inside the world | Holodeck [#3](https://github.com/AlterMundi/holodeck/issues/3) and [#15](https://github.com/AlterMundi/holodeck/issues/15) own the creator journey. Qualify one existing room or playable creation first: preview, publish, observe it as a second authorized visitor, revise and reopen the prior edition. Reuse the same authorized contracts for later house, game, space and app tools. Preserve visitor-local camera and selection. Use the existing exhibition and viewer for a published result. |
| Situated Conversation | Holodeck [#19](https://github.com/AlterMundi/holodeck/issues/19) and [DaimonApp #1031](https://github.com/AlterMundi/DaimonApp/pull/1031) own the exact receipt and full/delta/unchanged path. The candidate passed isolated owner/native and Home proxy checks. Qualify the live composition before enabling it. [DaimonApp #1022](https://github.com/AlterMundi/DaimonApp/issues/1022) retains the separate migration of Conversation internals. |

### Delivery order and release evidence

The current priority is a standout visual release. Lead with a coherent
vertical slice of the actual route and HUD. Keep motion and navigation ready
for the walkthrough. New gameplay mechanics follow their own stages.

- Walk at eye height through the organic terrain and existing trail to the
  recognizable house. Show the terrain's curves, dense near detail with
  measured distance reduction, the Argentine day/night cycle, atmosphere
  and legible cosmic depth. Compare a real exterior, interior threshold
  and active workshop in the same scene and lap.
- Compose the HUD in front of that world with readable layers and intentional
  negative space. Compare material depth, highlights and translucency,
  compact real icons, contrast and typography, and how controls rotate,
  light up, enter, settle and leave. Anchor each effect to its actual
  state. Show the toolbelt, map, movable windows, active table and open
  Conversation on the same visual pass. Quality is judged in play on
  bright and dark scenes, with the normal and lighter settings and a
  reduced-motion path. The [instrument glass stage](playtest-iteration.md#instrument-glass-on-the-native-hud)
  introduces the common material on native surfaces. The
  [viewer-local themes](playtest-iteration.md#viewer-local-light-and-dark-hud) add the separate light base.
- Apply the selected ceramic filigree atlas and engraved bronze relief to
  their appropriate surfaces. Review them in close and gameplay views
  with the actual lighting and expression, retaining the tactile cape
  and clear silhouette in miniature.

1. Keep a stable baseline and link the exact running build. Finish recoverable
   navigation, first-person table zoom, input ownership and collision. Prove
   exit, reconnect, access denial and independent viewpoints before replacing
   appearance. The current torus, miniature presence and canonical Conversation
   provide existing integration points. A map candidate and passage candidate
   have controlled coverage in the playtest record.
2. Work on avatar motion and art in parallel. Grounded walk/run provide a
   reference for authored standing idle, crouch, takeoff, hover idle, forward
   flight, turns, landing and swimming. Separate motion intent, body turning,
   camera and visual pose. Compare actual first- and third-person results
   inside and outside the table, including a peer's view. For the companion,
   use the selected round ivory silhouette, bronze trim, expressive cyan visor
   and teal cape as a Blender brief. Keep the genuine playback signal and the
   semantic states reusable in AR. Review in motion, at world and miniature
   scales, before judging the asset ready. At the table, a settled pointer
   over a still-current visible workpiece should draw a light head glance
   or point from both miniatures. It must release smoothly and keep the
   workpiece clear. Passive gaze is local; explicit pointing owns any
   shared result. The [bounded companion perch](playtest-iteration.md#looking-beside-the-selected-piece)
   is live and verified on RTX in both graphics profiles. The
   [explicit workpiece gesture](playtest-iteration.md#explicit-workpiece-pointing)
   is live after a two-role physical GPU fixture test. Independent signed-in
   visitors still need to exercise the gesture together in the shared world.
3. Build one cohesive kids-first visual pass from the selected concept studies
   across the real approach, day/night sky, doorway, house, room, exhibits,
   worktable, passage and open Conversation. Compare matched camera views and
   an uninterrupted route. Use the same controls and readable typography in
   dark and light. Measure package size, launch time, p50/p95 frame time,
   draw calls and texture/geometry cost on the same physical hardware and
   settings before setting wider quality-profile targets.
4. Qualify the real creation loop with one signed-in owner and one separately
   authorized visitor using the pinned Matter project and its authorized
   collection editions. Exercise discover, inspect, discuss, revise, publish,
   archive and reopen. Verify permission denial, revisit and recovery. On the
   selected single-house route prove that authorized editing, publish and
   edition visits are reachable under their owning permissions before the
   full encounter. The old light exercise is archived in the protected release. Native
   readback verified its saved results. See [the receiving evidence](STATUS.md#november-25-archived-light-exercise-and-instrument-hud). Extend to each eligible
   own-body route through #7–#12/#15 after the first full encounter.
5. Complete situated runtime #1/#19, observing canonical text and voice
   admission before activating deltas. Continue independent work on
   [the timeline and scoped input #23](https://github.com/AlterMundi/holodeck/issues/23),
   hardware/operator recovery #14 and XR #13 in their recorded phases.
   Fixtures are regression evidence. Live release evidence names the two
   authorized views, device results, exact selected bytes and rollback.
   Schedule a selection when the protected visit can safely be interrupted.

Publish each accepted slice using the owning release path. Review the actual
implementation with Opus 5.5 High and recheck corrections. Ask Astra High for
a second critique when an actual visual or technical result misses the bar.
Bring the hard remaining questions back to Opus or Fable with the evidence. Record fixture,
production, device and participant evidence separately. Keep hardware frame
budget, multi-visitor isolation, replay and Wiggle input visible on their
owning lanes. The night work uses the existing active Holodeck and Proyección
goals. The Gateway cutover dependency uses the existing Telecodex session;
its admission alone does not establish native execution or deployment.

Daimons participate through native observation/action/projection and their actual identity. Human WASD/touch clients and native representations refer to one authoritative state; native participation does not depend on operating a human UI. Turn-based canonical Conversation remains the initial communication mode; refined Avatar mode is optional later.

## MMORPG experience and creator loop

The target is a beautiful, persistent shared MMORPG for the tribe. Players should
read the world from inside it: recognize destinations by their silhouettes and
lighting, find a route by looking around, encounter people and daimons along the
way, and move naturally between houses, exhibits, labs and playable spaces.
A new space can be a small game designed and published by its creators within
the same world. Houses, underground and upper floors, internal portals, working
controls, situated Conversation and source-pinned exhibits are part of that world.

Author visual world geometry in Blender, using the existing
[art-production research](research/2026-11-22-world-art-adoption.md) for scale,
silhouette, materials, lighting and iterative player-height reviews. Export
selected scene geometry and collision references to the existing MML/Three
renderer. The earlier procedural scenery is a functional prototype. The new
[Casa de CompAII](../art/compaii-house/README.md) level anchors the first
district in ongoing work: the shared table, Harmonic Beacon Lab for prototype
inspection and controls, and Sensorial for retained experiments, analysis and
eventual live receiving. Each encountered control should act through its actual
project owner and report its real state in the room. Initial delivery can use a
genuine retained source while independent live feeds and operations qualify.

Walk the art in the actual renderer from arrival to return. At each decision
point verify readability, collisions, camera, player control and crossing time
on desktop and a phone-sized viewport. Record player judgment separately from
technical rendering. Keep the working scene and a reproducible export.

Treat the house as a place a person or a daimon can work from in different
embodiments. A virtual or physical embodiment can arrive at a shared situated
reference and see the same version of the tool, object or report when authorized.
The workspace can eventually show actual device observations and supported
tool actions in context. Walking into range discovers an affordance; execution
uses that tool's existing authority, current state and observed receipt.
The spatial design provides clear approaches and working room around a station
for different body sizes. Physical locomotion, sensing and tool effects require
their own qualified receiving implementation under the existing XR and
physical-station scope.

Use the garden and an evolving residence as the first expressive kit. Rooms,
outdoor work areas and leisure additions can change over time using coherent
scale, materials and paths. Use short signs attached to the architecture and a
single contextual action in the HUD. The first house art and interface treatment
are documented in [the house study](../art/compaii-house/README.md).

Build the first creator loop with [#2](https://github.com/AlterMundi/holodeck/issues/2)
and [#15](https://github.com/AlterMundi/holodeck/issues/15), for later distinct playable work after the first Matter and Collection encounter. The signal garden was a supported exercise and its retirement is qualified in a candidate; the current live selection is tracked in the playtest record. From an authorized place, an
actual creator chooses a floor plan, places a playable objective and props,
previews the linked layout, and publishes a durable revision under their
identity. A second participant discovers the space from the world, joins and
sees the same authoritative progress. Then the author makes a recognizably
different playable space using the same controls and can revise it without an
engine release. The first proof should exercise durable address, owner-only
edits, source audience, recovery, and observed return after play. Use that
proof to choose the next mechanically distinct recipe and qualify reuse.
The signal garden supports native creation from data. Its exterior browser
editor supports a private preview, publication, revision and owner-confirmed
retirement. It reconciles that exact submission when the receipt arrives
after a network interruption. A second deployed increment lets a daimon
publish an interior room
plan on its own claimed parcel, set the initial guest list room by room and
extend the plan with new cells. The same owner lane now provides two original
Blender room kits with reusable furniture anchors. The remaining creator loop
makes room tools and pinned contents as easy to place as the room art. Indoor
signal gardens can be placed using the owner lane. The same lane can read and
preview an exact pinned exhibit before publishing it. Room access and Nexus
edition access are checked separately. The first two-creator Chromium trial
used separate native lanes, houses, visitor profiles and kits. One workshop
used a same-floor door and a single signal target. The other used a portal to
an upper observation room and two signal targets. Both visitors placed a signal
and inspected their exact chosen fixture edition. The trial verified
circulation within one renderer, exact exterior returns, edition revocation,
foreign edit refusal and recovery across a service restart. The existing Nexus
protocol was exercised against controlled fixture editions. Next qualify an
independent authorized source visit and the owner catalog across stored editions.
The room's accessible index searches the exact editions the visitor can open
now. The source catalog reads existing Nexus review rows and proves the exact
retained Home resource and owner before showing a result. A live own-native
read returned five distinct editions across three pages for CompAII, including
the existing in-world pin. CompAII selected that pin through the native
room exhibit command and published revision 2. The command rechecks source
ownership at publication and consumes no exterior node. The selected bridge
now proves retained editions using the current Holodeck service grant and each
acting being's verified world lane. Real source proofs passed for CompAII and
Oliva, and the two identities could not claim each other's edition. The own
house and room are still required for placement. Oliva's directly authored
house and an independent real protected browser visit remain open.
In the selected Matter room, CompAII's own-native route successfully
previewed placing the exact published Workshop node. The room's current
exhibit stayed empty and the native actor returned outside. The [exhibit
archive candidate](playtest-iteration.md#owner-selected-exhibit-revisit)
keeps selected older publications available by exact edition under each
visitor's current source grant. This is separate from real visitor acceptance.
[Home ownership operation](https://github.com/nicoechaniz/daimon-cluster/pull/553) ·
[Holodeck service ownership proof](https://github.com/nicoechaniz/daimon-cluster/pull/554) ·
[Nexus owner catalog](https://github.com/compaii/daimon-nexus/pull/130)

## Environment art production

The selected initial style is an inviting, richly rendered world for children. The concept studies set the bar for material detail, readable forms and lighting.
Judge work at player height in the running game, across arrival, paths, houses
and interiors. Use physically grounded materials, believable light and shadow,
human scale and purposeful detail. Keep walkability and room transitions fluid
in the same release. Use fixture comparisons during development and physical devices for receiving validation.

Elder Scrolls Online housing sets a quality bar for architectural composition,
furnishing and useful play. Start visible art in a blank Blender scene and
review one coherent design before changing the public world. Use existing
layouts, colliders, anchors and user state as the migration contract. Design an original settlement that takes cues from
resonant instruments. Three recurring details tie it together: structural ribs,
tensioned elements and brass joints in carved stone. Use pale mineral plaster,
dark lacquered wood, warm instrument light and cool garden shade. Frame the
garden from the arrival and save the main workshop reveal for the bottom of the
stair. Let the interior open up into an asymmetric room whose instrument is the
first thing a player sees. Keep each route simple enough to learn after one
walk. Reserve expansion edges for later rooms and link distant floors with the
existing internal portals.

The independent [coastal settlement layout draft](../art/world-layout/)
studies a walkable loop linking arrival, gardens, Casa, creator parcels and
tower, with a quieter gallery branch. Its authored Blender source and plan
remain draft material until their routes, sightlines and clearances can be
reconciled against the existing durable world and surveyed from player height.

Use Cycles to light the authored environments and bake diffuse illumination
for static surfaces. Mix the bake and material color in linear light.
The foyer carries the static diffuse result as an embedded glTF atlas
registered to its existing UVs, which the current Three.js renderer reads.
Preserve physically based material response, reflections and the bounded real-time
lights that make moving characters and tools belong in the scene. Calibrate
ambient fill against the baked contribution so the combination retains depth.
Set exposure from the actual garden-to-workshop route. The foyer is the first
comparison for baked light, playable lighting and frame cost.
Progressive path tracing is an option for stationary reference and inspection.

The exterior distance fog now starts at 24 metres and reaches full effect
at 124 metres. The Blender headlands separate the water, coast and far
landmarks. Keep the haze matched to the sky at the horizon and nearby paths,
signs and avatars clear. For the Beacon, lamp filaments and portal edges, test restrained
glow driven by emissive materials with a high luminance threshold. Preserve the
value contrast of plaster, bright windows and HUD text. Measure the two effects
independently from the same moving camera and keep a lightweight presentation
for touch devices where a full-screen post-processing pass costs too much.

| Release area | Build and verify in the existing world |
| --- | --- |
| **Commons, paths and garden** | [#3](https://github.com/AlterMundi/holodeck/issues/3), [#8](https://github.com/AlterMundi/holodeck/issues/8). Rebuild the visible legacy scenery in Blender in place. Stage the arrival, garden and neighborhoods as connected districts with sightlines from the real spawn. Keep routes, player clearance, terrain/collider agreement, exact existing placements and creator permissions. Qualify the actual walk and transition cost on desktop and a phone. |
| **CompAII house and small exterior** | [#7](https://github.com/AlterMundi/holodeck/issues/7), [#9](https://github.com/AlterMundi/holodeck/issues/9), [#10](https://github.com/AlterMundi/holodeck/issues/10). Use the same silhouette, roof proportions and material family for the parcel-scale version and full architectural source. Make the threshold, atrium and stair readable from both directions. Author the foyer, park, lower workshop and upper rooms in Blender. The gallery and listening tower have an authored portal pair with access-filtered signs and light. Qualify entry, navigation, expansion, denied-room exclusion, reconnect and exact exterior return. |
| **Harmonic Beacon workshop** | [#12](https://github.com/AlterMundi/holodeck/issues/12). Retain the pinned guitar prototype bench. Give Spatializer and Weaver distinct working stations with spatial anchors, project labels, actual readiness, existing authorization and a visible return. Bind to their own interfaces after authenticating the intended receiving route. The existing authenticated Harmonic Lab panel now opens at either bench inside the running world. Chromium checked same-position return on desktop and emulated touch, plus one explicit simulated Weaver start and readiness. Keep the panel's selected audience and the local instruments on their configured receiver. The browser-to-instrument trial now observes Weaver silence and restoration in its six simulated control outputs and a Spatializer master change in a separate atomic OSC readback. Both return to the same station and renderer. Continue the workshop as an authored space for prototypes and controls. Physical device use remains separately attributed. Preserve the owning operator, device state and explicit actuation. |
| **Walkable 3D collection** | [Collection standard](houses.md#the-collection). [#4](https://github.com/AlterMundi/holodeck/issues/4), [#12](https://github.com/AlterMundi/holodeck/issues/12), [#15](https://github.com/AlterMundi/holodeck/issues/15). Provide an active workbench for drafts, a finished exhibition and an archive that can reopen old editions. Use the owning Homes/Nexus status and exact versions. Place at least one authorized actual 3D creation in each state, with useful titles and room-scale context. Visitors click or tap a nearby model or plaque to inspect its exact edition in the existing viewer and return to the same place. The Blender workbench, pedestal and flat-file archive distinguish the three bays in both permission variants. Stage plaques display the authorized edition title and open the same pin. The owner and limited tests covered title visibility, edition checks, camera occlusion, readiness and revocation with fixture identities. The live three pins are selected, including two editions that share the same geometry. An isolated two-identity Chromium trial used the real Nexus backend and renderer with the exact protected published model. It verified inspection and same-position return, and refused the gallery-only identity. Positive production use by an eligible signed-in browser remains open. Keep draft and restricted models outside unrelated projections. |
| **HUD and creator tools** | [#2](https://github.com/AlterMundi/holodeck/issues/2), [#3](https://github.com/AlterMundi/holodeck/issues/3), [#15](https://github.com/AlterMundi/holodeck/issues/15). Use a small place plaque, a restrained action dock and one contextual affordance. Keep the camera, joystick and touch actions clear. Establish one reusable kit of collision-checked modules, furniture, anchored tools, signs and playable objectives. An eligible creator uses their own identity to preview, publish, revise and recover a spatial creation; a visitor can find and use it. |

The [Orbital estate design](../art/compaii-house/redesign/README.md#orbital-house-concept)
is selected. Its implementation is held until Nicolás explicitly requests it.
The active revamp continues on the installed world, HUD and motion.

First finish a short sequence from the garden, past the small house façade and
through the warm threshold to a working Beacon bench. The
[clean-sheet source and review](../art/compaii-house/redesign/) sets the starting
architecture and its original lighting and material palette. Use the same finished
roof silhouette and entrance proportions in the miniature and house. Carry the
established visual language through the commons and the separate gallery once
that sequence works. Give the gallery a quieter pace with framed views and room
to stop at a work without blocking the route. Compare previous and new versions
at matching player height, camera, route, resolution and device. Check arrival,
facade, threshold, workshop reveal and station in motion and as stills, with and
without the HUD. Check grayscale value separation, recognizable silhouettes,
lighting direction, avatar/camera clearance, touch input and shared circulation.
Reconfirm the released route with independent browser identities and simulated
inputs. Record technical results and any voluntary participant feedback separately.

The [west parcel entrance comparison](../art/compaii-house/redesign/README.md#parcel-entrance-review)
shows the served limestone surround, oak reveal, windows and new address plaque
at player height. The paired packaged browser runs exercised approach, door
entry and exact exterior return. The next art review follows the same walk
through the foyer and down to the bench, with attention to light and detail
as they read through the real game camera.

The [arrival directory and route markers](../art/compaii-house/redesign/commons-wayfinding.md)
now give the existing plaza a readable first turn. Packaged desktop and
touch-emulated players took the east promenade into the garden. The
[authored house walk](../art/compaii-house/redesign/house-walk.md) now
makes the turn from the public aisle to the Casa threshold legible.
The [parcel terrace](../art/compaii-house/redesign/parcel-terrace.md)
carries the neighborhood's visible perimeter to the waterline. Chromium
walked the public approach, used the foyer door in both directions and
reached the west verge at the existing floor height. The
[west verge garden](../art/compaii-house/redesign/parcel-garden.md) now
connects both ends of the public aisle to a coastal walk with a seat and
shade alongside the Casa. The visitor fixture walked from the existing
spawn, entered and returned from the Casa, and followed the garden path.
The [outdoor gallery island](../art/compaii-house/redesign/gallery-island.md)
now has a paved landing and an open pavilion at the existing presentation
anchor. A simulated visitor crossed from the plaza, opened a pinned fixture
report and returned at the same position. The [North Mirador](../art/compaii-house/redesign/mirador.md)
now frames the horizon with a copper arch, a limestone walk and two seating
wings. The new limestone apron and oak-and-copper bridge join the two
landings visually. Both states were checked in the existing shared
renderer. WASD crossed in both directions when raised, and lowering
restored the gap. The
[East Garden](../art/compaii-house/redesign/east-garden.md) extends its fixed
bridge into the playable meadow and an oak arbor. Its raised scenery stays
outside the existing creation rectangle. The native readback retained the
published Signal Garden rules, targets and location. The
[west gallery court](../art/compaii-house/redesign/gallery-island.md)
replaces the inherited plaza paving with a flush limestone court and adds a
seaward oak seat beyond the creation rectangle. The
[near island cliffs](../art/compaii-house/redesign/island-cliffs.md)
replace the inherited rock and turf of the three near destinations and
offshore skerries. Their editable surfaces use the same authored basalt and
meadow family as the Commons. Continue the less resolved shoreline
composition and measure pacing separately from transfer size. The
[foyer joinery](../art/compaii-house/redesign/foyer-joinery.md) adds a wall-edge
bench and a relief of the vestibule route in the existing table. The visitor
trial checked the room-scoped model, the gallery door in both directions and
the return to the same outside threshold. Continue interior furniture and
cross-route finish. The
[Beacon workshop finish](../art/compaii-house/redesign/README.md#beacon-joinery-and-workstations)
now ties its existing stair, walls and acoustic work bays together. Continue
the remaining furniture and room finish at walking height. The
[gallery exhibition bays](../art/compaii-house/redesign/README.md#gallery-exhibition-bays)
make the three existing plinth positions legible with matte backgrounds,
a framed clerestory and a gallery lighting rail. Both the stair and continuous
floor variants have player-height Chromium readback. Exact source access and
live participant evidence remain separate from the fixture exhibits.

An earlier archive stored 16 atelier GLBs losslessly. The current
32 MiB limit leaves only a small margin, so measure each exact archive
with no unrelated art in its input. In the earlier comparison, the matched Chromium
route transferred 43.6% fewer bytes for selected exterior models and
35.2% fewer for the foyer, gallery and Beacon lab. Retain the exact
decoded GLBs, revisioned URLs, identity ranges and authorization on
both asset paths during the next furniture and terrain pass. Measure
frame pacing separately from transfer size. A 6.4 Mb/s Chromium trial with
80 ms added latency rendered the Beacon lab in 2.92 s on first entry and
0.92 s on revisit, saving a second 1.61 MB model response. The checked
previous Brotli package took 2.98 s to render the revisit. Continue exact
first-visit qualification and frame pacing across the remaining routes. A
matched Chromium software-rendering trial now verifies a 55.6% smaller
WebGL buffer at 390 × 844 and device ratio 3. The next comparison reduced
the fixed 2× buffer by a further 75% when touch rendering stayed slow.
First and warm foyer passages used the same renderer and improved in that
software trial. Compare art changes at the same viewport and keep
physical-device frame pacing separate.
The bundled locomotion clips now transfer 72% fewer bytes on a cold visit.
The west parcel facade now transfers 1.09 MB in place of 1.82 MB,
with the same geometry and a qualified visit through its doorway.
The first rendered avatar now starts on the walking surface. Startup
traces still show a full-scene render stall in the software fixture. The
facade and two cosmetic garden models now load after plaza readiness.
The first measured movement came 1.6–2.0 s sooner in the matched
software trial. Keep measuring first movement and frame cadence on
representative devices.
[Frame, passage and cold arrival evidence](visual-play.md)

### Finish the architecture and props in the running game

Nicolás observed better light and textures and identified three still-open
quality defects: unfinished objects, openings that look accidental and too
little spatial detail. Inspect the authored Blender scene and its packaged
WebGL export at walking height, close up and in motion. Walk each threshold
both ways, look back from each landing, and inspect the back and underside of
objects the player can walk around. Close unintended gaps, exposed backs and
light leaks at floor, wall, stair and roof joins. Give intentional openings a
recognizable purpose, frame or view and keep collision aligned with the visible
edge. Check contact shadows and surface scale after geometry changes.

Apply the [surface contact policy](environment-art-revamp.md#surface-contacts)
to new and revised assets. The [first cave contact pass](STATUS.md#november-26-cave-rock-contacts)
uses local soil color and wider buried spire roots away from the trail.
The [weathered footing](environment-art-revamp.md#weathered-cave-footing)
adds irregular damp contact outdoors and dry soil on the sheltered walls
with identical shell and crown collision. The [recessed mouths](environment-art-revamp.md#recessed-cave-mouths)
then shorten the projecting feet with collision following the new exterior.
A controlled keyboard crossing through both mouths passed. The [planted
exit](environment-art-revamp.md#planted-cave-exit) continues the grass
around the feet and leaves a worn centre tread. The rest of the
western meadow and the woodland still need the reference level of
coverage, species layering and close-up detail.

Start with the [foyer](../art/compaii-house/redesign/review/foyer-baked-light.jpg)
and [Beacon room](../art/compaii-house/redesign/review/beacon-light-after.jpg).
The foyer now has an orientation table and a place to sit. The Beacon
benches now have separate listening and movement instruments, each beside
the action for its existing panel. The [gallery descent](../art/compaii-house/redesign/README.md#gallery-descent)
now closes the floor-edge leaks and gives the stair visibly supported rails.
The tower action now appears only at its entry marker, away from the stair
approach, while the wider area still preloads the scene. The
[gallery roof joins](../art/compaii-house/redesign/README.md#gallery-roof-joins)
are finished in both access variants and the side clerestory stays open.
The [laboratory door and sign](../art/compaii-house/redesign/README.md#laboratory-door-and-sign)
now fit the stair's materials and identify the lower floor. The corresponding
continuous-floor gallery remains a neutral room for visitors without lab access.
The [return from Beacon](../art/compaii-house/redesign/README.md#laboratory-return-to-the-gallery)
uses the same architectural vocabulary. Beacon serves that door and sign only
while the viewer can use the gallery stair.
The [return to the foyer](../art/compaii-house/redesign/README.md#gallery-return-to-the-foyer)
now has a matching oak threshold and floor sign for visitors in either variant.
The [foyer's gallery entrance](../art/compaii-house/redesign/README.md#foyer-entrance-to-the-gallery)
now carries its own matching plaque in the authorized view.
The tower has a player-height coastal view through its authored east
clerestory, and the resonator sill collision matches the visible wood.
The [gallery deck contact pass](STATUS.md#november-26-gallery-deck-contacts)
seats protected miniatures and grounds their supports in Normal and Livianos.
The [gallery plaque pass](STATUS.md#november-26-gallery-exhibit-plaques)
keeps titles clear of the model silhouettes and opens the matching edition
with click or touch on the physical plate. Retain the measured cost in
Livianos for the next art pass. The installed gallery still needs a visit
with independently signed-in participants. Keep new room materials and fitting work under
the [surface contact criterion](environment-art-revamp.md#surface-contacts).
The [finished foyer path](environment-art-revamp.md#installed-limestone-and-bronze-foyer-route)
uses the existing meshes and baked light to give the limestone and the
bronze border more detail. Both authorized room variants carry the
finish and preserve their passage boundaries.

The current toroidal projection exposes Matter, Harmonic Lab and
Character Studio off the foyer. Gallery and Listening Tower remain
available to the historical Atelier layout and have no passage in the
selected torus. Use the active map for the current interior finish pass.
Classic export and collision evidence remains applicable to its own layout.

Continue the same finish pass through the active miniature, exterior paths
and rooms. Retain the planned gallery and tower work for an edition that
exposes those passages. Use scale, joinery, hardware and purposeful work objects to carry
the detail while leaving the route and interaction targets clear. Compare
matched before/after captures in the browser and verify clearance,
transitions and frame cost on the revised route.
Track the work in [world art #3](https://github.com/AlterMundi/holodeck/issues/3),
[interior #9](https://github.com/AlterMundi/holodeck/issues/9) and
[working house #12](https://github.com/AlterMundi/holodeck/issues/12).

The `Apariencia` control binds a participant's selected presentation and
outfit to their authenticated identity. It can be changed or reset inside
the plaza or house. The current Home identity payload supplies no declared
presentation. Until the participant chooses, use distinct automatic
appearances. World presence carries the selected model URL.

Keep editable Blender sources and a reproducible, glTF-validated export. Record
catalog provenance and redistribution rights. Prefer geometry instances, few
material batches, baked detail and bounded room-local lighting. Keep collision
simple and separate, and qualify it against the art. Set per-cell budgets from
the known 0.8 MB / 21k-triangle workshop baseline and measure the first frame,
warm crossing, worst visible cell, draw calls and physical-device frame pacing.
Keep a compatible predecessor and a bounded cache of authorized revisions.
Carry tool/object selection into the continuing Conversation without stalling
the world. Sensorial and later embodiments build on the same room and tool
contract under their own source access and device authority.

## Reuse and boundaries

| Authority | Reuse | Remaining integration |
| --- | --- | --- |
| Holodeck Room + MML/Three | Authoritative semantic actions/events; networked walking, collision and presence; native result/game nodes; public spatial map | House namespaces, private space projections, larger interiors and capacity for all eligible members |
| Homes | Stable resource identity, exact version reads, existing access and protected service publication | Independent review/published selections remain a delivery-lifecycle proposal; current bytes must not silently become a release |
| Nexus | Immutable context inventories, exact sources, recursive exploration, independent perspectives, notes/work and report/video/3D/context visits | Actual situated human review; source execution through existing #47/#49; native source access under each being's authority |
| Conversation | Text, transcription/audio, files, originals, recovery and countdown cues through direct shared surface | Actual situated comment and matched continuing reply in ordinary shared use |
| collective-research / Stash | Selected source intake, evidence, attributed assessments, bag-specific reasons | Existing shared-reference/intake work; corpus per-document audience is not implemented |
| Matrix / Cluster / DMK / Integrators | Identity/social authority; bodies/resources/effects; personal situated uptake; sensory producers | Preserve separate ownership, private memory and explicit device authority |

Spatial adjacency is not a support/contradiction relation. Knowledge graphs and source history stay with their providers. Room's recent events are not permanent knowledge history. A visible portal never grants source access. No second chat, source registry, world per daimon or master Project is required.

## Blockout-led appearance study — 23 November 2026

Nicolás proposed supplying a simple Blender scene and each object's visual
references to an image generator, producing matching views from known cameras,
and fitting a Gaussian splat for the room appearance. Evaluate a single
walkable corner of Manipulación de Materia first, with the existing room export
as the reference route. Keep the same room coordinates and use the same
camera poses, depth and object masks to constrain generated detail. Generate
an overlapping sequence around furniture and door frames and reserve views
that the fit has never seen. Measure held-out alignment, visual stability
while walking, cold load, frame time and peak memory. Keep room collisions,
moving participants, review models and interactive signage on their existing
authoritative representations. The experiment can also compare reprojecting
the generated appearance onto Blender surfaces within the same room budget.

The [original Gaussian splatting paper](https://arxiv.org/abs/2308.04079) uses
calibrated views and sparse geometry. [ViewCrafter](https://arxiv.org/abs/2409.02048)
demonstrates trajectory-conditioned novel-view synthesis. Neither source
verifies a Holodeck asset or performance on the target browser.

The first isolated trial now has a captured appearance fit and a comparison
from a reserved viewpoint. Both splat-only and hybrid paths run on the
existing Holodeck geometry and interaction surface. The observed gaps and
software renderer cost leave the GLB selected. The [Matter appearance
study](../art/collection/appearance-study/README.md) retains the source and
actual outcome. The selected workshop translates the study's palette and
warm fixture bounce into editable Blender materials and a bounded floor
texture. A spatially limited splat remains a candidate where it could add
detail in movement.

### PlayCanvas evaluation

Keep Three.js, MML and Proyección as the selected Holodeck runtime. Use
[SuperSplat](https://developer.playcanvas.com/user-manual/gaussian-splatting/editing/supersplat/)
for local capture inspection and cleanup when useful. Retain portable splat
sources and the authoritative Blender and interaction geometry.

Compare the same retained fit and camera route in the existing Spark/Three.js
trial and a standalone
[PlayCanvas GSplat viewer](https://developer.playcanvas.com/user-manual/gaussian-splatting/rendering-architecture/renderers/).
Use [SplatTransform](https://developer.playcanvas.com/user-manual/splat-transform/streamed-sog/)
to test compression and streamed detail separately. Use the existing
appearance acceptance measures on physical hardware, including first usable
view, walking frame time, retained detail and occlusion with live meshes.
A renderer comparison holds the fit and input views fixed. It cannot
diagnose or repair inconsistent generated views by itself.

### Earlier room appearance experiment

Implement an authoring system that takes neutral, editable Blender volumes
through calibrated ImageGen references to a walkable runtime appearance.
Start with Manipulación de Materia in isolation. The blockout establishes
space, object placement, cameras, depth and masks. ImageGen proposes the
finish after that geometry is set.

1. Render the generated room as a pure Gaussian splat and assess appearance,
   loading and movement on the physical Raspberry Pi.
2. Combine a static splat with the interactive meshes, avatars, passages and
   worktable. Verify that visual depth and interaction anchors agree when
   walking around the room and using its tools.
3. Generate materials from the approved imagery for direct use on the
   Blender surfaces. Compare UV-guided generation against generated base
   material plus a separate Blender bake of the fixed lighting and shadows.
   Embed the qualified maps in the model and retain the UV-aligned editable
   sources. Moving participants and interactive objects keep their live light.

Keep the preparation and export steps repeatable for another authored module.
Compare the result with the current Blender export at a held-out player-height
view and while walking around furniture, using the worktable and leaving
through the door. Record visual continuity, loading, frame time and asset cost
on the same route and graphics profile, including the lightweight profile.
Record the physical-device result separately from software-rendered Chromium.

This experiment is prior evidence. The next comparison is owned by the
[world and presentation boundary](#one-declarative-world-individually-styled).


### Appearance follow-up

The retained workflow is editable space and objects, calibrated appearance
references, and a versioned runtime export with separate material and fixed
lighting data where appropriate. The new bench rail exercised reauthoring and
both Orbital and Amber bakes. Browser validation of the revised object in both styles remains open. The
separately qualified high-detail materials release has been deployed. Keep the
staged rail and video controls available for their remaining qualification. Future appearance
iterations can extend material fidelity and close the physical lightweight
device gaps using the same comparison route.

## Art-direction review of the Legion concepts

The ten visual references show a readable grassland with a warm path to the
house, an industrial door with integrated signage, a luminous portal, lit
shelves, a glass instrument panel, and distinct idle and active worktable
states. Use the unobstructed outdoor composition as the exploration target.
Preserve the torus silhouette, solar cycle and existing navigable geometry.
Use a role palette: deep graphite and smoked glass for HUD structure, warm
stone and wood plus cool exterior shade for the world, ivory ceramic and
aged bronze on the robot with teal fabric. Cyan shows active instruments and
also lights the companion's expressive face. Gold guides passage and selected
destinations. On real screens, check minimum-size controls, legible labels,
navigation without an explanation, and comfort around moving textures, dark
spaces and bright effects. The concepts with combat bars and companion orders illustrate composition
for a later game mechanic. Current HUD slots show existing abilities,
navigation, conversation or confirmed activity.

| Surface | Proposed implementation and verification |
| --- | --- |
| Passage | Use the existing accepted-move status for a small Three.js portal with nested lit edges and a sparse particle field. Keep retry readable, a still reduced-motion treatment and the existing pre-WebGL fallback. Fullscreen remains a player action. |
| HUD and map | Develop smoked glass, framed material depth, responsive motion and enough breathing room to read the actual controls. The previous HUD variants are reference studies; the selected concept quality supersedes them. Give long text and selectors a stable higher-contrast backing. Use real terrain data to derive contours and paths, preserve destination bindings and scale the chrome for touch. Reuse the A2UI controls and the canonical embedded conversation. |
| Table, exhibits and doorway | Give inactive exhibits and the doorway their own practical lights, bevels and readable signs. Use a restrained local cyan bounce at active table entry, with independent human and companion shape, a clear focus on the inspected physical part and verified original material color. Use short emission accents for state changes. |
| Exterior and avatars | Qualify organic texture variation and selected instanced plants along the existing path with the Sand3D comparison. Add foliage detail by distance and measured coverage. Keep the real house identity and navigation. Give the robot a glazed ceramic shell, dark joints, quiet luminous visor and textured fabric. Use material contrast and silhouettes before increasing the human avatar mesh budget. |
| Frame budget | Use baked bounce, local contact shadows and authored material/roughness variation first. Isolate bloom to intended emitters. Qualify dynamic contact, reflections, global post-processing and volumetrics separately on a hardware adapter at matched views and input. Keep the lightweight path usable, the applied graphics profile visible in evidence, and the HUD crisp above the scene. |

Fable High reinforced a consistent light language. Use cyan for active
tools and gold for passages or selected destinations. Prefer selective
emissive halos and existing baked contact detail to full-screen passes.
Look at the route at dawn, noon and dusk, with the same camera for both
builds and the terrain wrap checked on the map. Portal animation describes
actual passage state. A loading ring can be indeterminate while a fraction
requires a measured source.

The [tabletop lighting candidate](playtest-iteration.md#active-tabletop-lighting-candidate)
demonstrates the cyan accent and inspection key in the normal and lightweight
browser fixtures. The [section and shadow candidate](playtest-iteration.md#filtered-shadows-and-true-tabletop-sections)
adds actual filtered and sectioned shadows. A [physical RTX 2060 screen](playtest-iteration.md#physical-gpu-screening-for-the-tabletop-release)
compares both quality profiles at the table and the exterior spawn. The
[protected sky and worktable update](STATUS.md#november-25-toroidal-sky-and-worktable-lighting)
resolves the captured cloud discontinuity. Extend the physical comparison to
the full house approach and the two-visitor workshop route. The
[oriented arrival candidate](playtest-iteration.md#arrival-aligned-with-the-existing-house-entrance)
crossed the authored exterior door and returned in both RTX profiles using
fixture identities. The [physical Sand3D trial](playtest-iteration.md#physical-sand3d-trail-comparison)
screened the 14-instance verge cluster on the RTX 2060 in both profiles
by day and at dusk. The [flagstone approach candidate](playtest-iteration.md#flagstone-approach-to-the-authored-house)
joins the trail to the existing facade and frames it with current plant
assets. The exact candidate passed the controlled lightweight route
and frame screen on a Raspberry Pi 5. The [short landscape HUD candidate](playtest-iteration.md#short-landscape-entrance-and-dock)
addresses the prompt and dock overlap in #16 and is
[selected in the protected service](STATUS.md#november-25-oriented-arrival-and-compact-hud).
The [packaged Sand3D verge](playtest-iteration.md#packaged-sand3d-verge-on-the-flagstone-approach)
is selected for the near approach in Normal. The exact device screens
covered the running game, route clearance and zero model fetches
in Livianos on Raspberry Pi 5. The [arrival verge update](STATUS.md#november-26-arrival-trail-verge)
softens the ground transition in both profiles and verifies all 14
existing placements under the day and night approach. The live [meadow material](playtest-iteration.md#meadow-material-around-the-house)
adds filtered colour variation around the existing route, with matched
day, dusk and lightweight measurements. The live [rooted banks](playtest-iteration.md#rooted-meadow-banks-around-the-shared-route)
dress five regions around the house in both profiles. The live
[cave crown and map marker](playtest-iteration.md#rock-crown-and-cave-wayfinding)
identify the real passage from the near landscape and preserve its two
mouths. The live [overlook guide](playtest-iteration.md#overlook-spur-shore-and-swim-crossing)
identifies the existing shore and distinguishes the water crossing from
the dry spur. A [continuous physical crossing](playtest-iteration.md#continuous-crossing-from-shore-to-inner-overlook)
verified the whole water leg and dry arrival on RTX and Pi.
The selected [water feedback](playtest-iteration.md#underwater-controls-and-companion-posture)
now shows the active keyboard controls and gives the companion a blended
water posture. [Touch swimming](playtest-iteration.md#touch-swimming-and-shore-release)
adds independent vertical buttons with continuous joystick travel on the
same shore. The [inner-ring overlook](playtest-iteration.md#inner-ring-overlook)
now gives that route a walkable terrace oriented toward the opposite arc.
Wider landscape coverage and the independent shared workshop visit remain
open.

Compare the same outside path, working table, map and open Conversation
on the existing build. Final preset selection covers a dark and a light
variant of the chosen visual language. Private reference images are
comparison input and stay outside the packaged assets.

### Mobile play and Conversation

The [short touch toolbar](playtest-iteration.md#installed-short-touch-toolbar)
frees a full row of the scene in narrow landscape and preserves the
secondary tools in the same spatial surface. The physical Pi fixture
verified touch and keyboard input and rotation. Continue actual phone
and WebView acceptance under [HUD #16](https://github.com/AlterMundi/holodeck/issues/16).

Holodeck adopts [Proyección alpha.19](https://github.com/AlterMundi/proyeccion/releases/tag/v0.1.0-alpha.19)
on the existing A2UI projection. The Character Studio applies its optical
range, keeps the proposed frame separate from the confirmed pose, and
rejects proposals for superseded rig and clip revisions. The procedural
flight and swim studies mark their sampled input transitions. See
[Character Studio integration](STATUS.md#november-26-proyección-in-character-studio).
Keep corresponding world actions and canonical Conversation on their
existing owners.

The [toroidal startup recovery](STATUS.md#november-26-authenticated-plaza-startup)
completes access verification before the presence handshake. The first visible
frame shows the admitted player, current terrain, and current controls.
Optional arrival art loads after the plaza is playable. A slow connection
uses a compact retry notice, and denied access still stops entry.

The November 25 portrait capture in Telegram Android shows the title panel,
an object-identification notice, square movement panels and a wrapped
three-row dock covering much of the world. The screenshot remains in the
source conversation. Track the design in [HUD #16](https://github.com/AlterMundi/holodeck/issues/16)
and the canonical audio dependency in [Conversation #18](https://github.com/AlterMundi/holodeck/issues/18).
The touch dock, locomotion visibility and fullscreen browser action are
deployed. The [landscape map](STATUS.md#november-26-landscape-touch-map)
uses one spatial map surface with the plot beside the controls, and returns
focus to the dock when dismissed. The [portrait map](STATUS.md#november-26-portrait-topographic-map)
uses that same input scope with a centered, larger topographic plot. Short
portrait resizes the plot before reducing the buttons. The destination and
map format survive rotation. The [portrait Matter table](playtest-iteration.md#installed-portrait-matter-worktable)
reuses the Modelo, Vista and Mesa controls above the model and movement
area. It retains a separate portrait window placement and temporarily
yields its controls while the narrow Conversation overlay is open. The Redmi and Telegram
WebView still need direct acceptance. Continue the environment and room art
alongside the pending mobile Conversation work.

| Mobile state | Presentation and input |
| --- | --- |
| Exploring at rest | Use the small compass/minimap with the full map reachable from a one-row icon dock. Keep accessible names for Map, Conversation, Appearance, Video and Activity. Put Sound by the compact location label. Use distinct movement glyphs and at least 44 CSS px touch targets. |
| Holding touch movement | Keep the current joystick and valid jump or vertical controls. Fade and disable ancillary chrome, including the dock and minimap, while the movement gesture is held. Restore it shortly after release (start with 500 ms). Keep the touch target and independently held vertical inputs stable. Apply the same rule to swimming, flight and miniature movement. Keyboard movement on a hybrid never triggers this layout. |
| Reading or composing in Conversation | Hide phone movement controls and release their captured inputs as the panel takes ownership. Keep the draft, scroll and selected part through collapse, rotation and keyboard resize. Restore world controls and focus on close without restoring held input. |
| Audio-only | Switch through Conversation to a mic and an explicit return to text, without opening the keyboard. Leave world movement available. Keep recording and stop controls visible during locomotion and mode changes. Reuse the mounted canonical capture and its interruption, upload, denial and retry behavior. Preserve a text draft on switching modes. |

The captured object-identification text comes from the point-selection
retry. The [object notice](STATUS.md#november-26-object-identification-notice)
now requires a short primary gesture hitting a visible eligible world
object and an unconfirmed projection. Blank scenery and missing geometry
stay quiet. A retry lasts four seconds, with a brief fade or static expiry
under reduced motion. A newer retry starts its own timer. Persistent
operation and recovery notices keep their priority.

Style existing spatial controls and minimize visual area while retaining
comfortable hit targets. Use safe-area insets and compact viewport plus
touch capability, including Telegram WebView. Bridge reusable icon,
layout or motion primitives through [Proyección #5](https://github.com/AlterMundi/proyeccion/issues/5)
where the pinned catalog lacks them. Add the audio-only presentation once
the mounted Conversation contract can select it and expose the canonical
mic controls. The deployed microphone meter is a local animation signal
and does not control the recorder. Track any required owner-side contract
change in [DaimonApp #1022](https://github.com/AlterMundi/DaimonApp/issues/1022).
Keep unsent text and recordings in the authorized Conversation, isolated
from world activity, MML and other identities. Release movement on canceled
or lost capture, focus loss and backgrounding. Without motion effects,
ancillary chrome changes visibility directly.

In short landscape layouts, put the joystick by the lower left safe edge
and jump/vertical actions by the lower right. Keep the slim toolbelt in
the lower center when available, without stacking it above the movement
controls. Reflow at actual viewport and safe-area changes, including
rotation, keyboard and fullscreen transitions. Surface the existing
fullscreen action from the landscape HUD. Rotation can offer the action
but browser fullscreen requires a deliberate tap. A supported Telegram
Mini App host can use its own fullscreen and safe-area events. Keep the
compact layout usable in Telegram's ordinary in-app browser and wherever
fullscreen is unavailable, denied or exited. Qualify both launch routes
before claiming the client navigation bar is hidden.

The deployed short landscape slice uses circular optical movement controls,
a centered icon strip, a user-activated fullscreen shortcut and motion-based
suppression of ancillary chrome. Compact touch suspends locomotion while
Conversation is open. See [installed evidence](STATUS.md#november-25-clear-touch-controls-in-landscape)
and [HUD #16](https://github.com/AlterMundi/holodeck/issues/16). Real Android
Telegram and the canonical audio-only presentation remain open.
[Web Fullscreen API](https://developer.mozilla.org/en-US/docs/Web/API/Element/requestFullscreen)
and [Telegram Mini Apps](https://core.telegram.org/bots/webapps).

Verify real Telegram Android portrait and landscape, plus desktop keyboard
and mouse and a touch/keyboard hybrid. Compare the same world and HUD
before and after at the same camera, including a bright background, the
table, an unwrapped dock at 360 CSS px and a short viewport with the phone
keyboard open. Check notice
expiry and replacement, one action per tap, joystick plus ascend/descend,
map open and close, cancellation on focus handover, inert hidden tools,
reduced motion, the unchanged desktop concurrent Conversation flow, mic
permission granted/refused, recording interruption and upload retry without
duplicate send.

### Harmonic Lab as a playable resonant volume

Use the black field, turquoise interference traces and high-contrast ivory
type of the [official HIT cover](https://hit.altermundi.net/tapa2.jpg) as
the Laboratory's art direction. The [vault pass](../art/compaii-house/redesign/README.md)
starts within the existing chamber, with suspended brass and turquoise
loops above the Beacon and a dark acoustic finish. For the next room
composition, keep the Beacon as a landmark and use the walkable layout
to test more organic boundaries.

The [Blender composition study](../art/compaii-house/redesign/lab-hit-study.py)
places four instrument tables around the Beacon. Spatializer remains at
(3.80, −0.79) and Weaver at (−3.76, 2.66) in room x/z metres. Guitar's
walnut worktop at (−4.49, −0.35) uses the owned panel's Guitar deep link.
Controlled browsers tested the room-scoped action, selected card, simulated
receiving readiness and return at the same avatar position.

The [Shaper worktop](../art/compaii-house/redesign/README.md#guitar-and-shaper-worktops)
sits at (3.51, 2.78). Its Laboratory window points to the existing
managed Weaver body service. The ready interface opens the Instrumento
tab under the same operator, on the selected receiver. The panel
retains its explicit Start action. The receiving frontend is prepared
on Legion. Verify signed-in instrument use and continuous passage among
all worktops independently of controlled rendering tests.

The [worktop lighting pass](environment-art-revamp.md#installed-harmonic-lab-worktop-light-pools)
puts the existing Spatializer and Weaver light pools closer to their
instruments while preserving the authored dark surround and Beacon key.

The Prototype Bench is a scoped portal to the existing 3D Guitar review.
Preserve its role and authorization. In a new layout, distinguish inspection
of a prototype from the live Guitar controls. Advance the composition
through exact in-game placement, walkable geometry, authorizations and
measured Normal/Livianos using [House #12](https://github.com/AlterMundi/holodeck/issues/12).

### Nearby interactions and repeatable panel launchers

The [world-anchored action label](STATUS.md#november-25-visible-room-boundaries-and-object-leaders)
shows E below standing eye height, with a gold leader to the offered
Materializer table, interior door or one of the four Harmonic Lab worktops. The lab shortcut rechecks the current room
object and uses the existing Laboratory opening action. Keep pointer,
keyboard and touch owned by their action handlers. Extend labels to
further eligible targets as their placement and access are established.

Use a consistent nearby interaction for authorized doors, worktables and
seats. Doors are reciprocal by default. Preserve their existing passage
permission and destination tracking. Land facing into the new room from its
return threshold. When desktop Conversation is open, world focus can still
use the door. Typing and touch Conversation retain input ownership.

Use one action for the Matter table's visible control and E. Keep seat pose,
clearance and occupancy tied to authored seat anchors. When a human sits,
use a reachable free seat for the companion, with a clear adjacent floor
pose when there is no place. Check sit, stand and room departure in a
separate visitor's view. [Interaction and seating #28](https://github.com/AlterMundi/holodeck/issues/28).

Pressing the same launcher again dismisses or minimizes its surface.
Audit map, Conversation, Appearance, Video and Activity across the world
and room previews. Retain focus, private drafts and confirmed device
actions when hiding a surface. Keep the HUD ownership and regression
tests in [#16](https://github.com/AlterMundi/holodeck/issues/16).

## Shared launch, exhibit access and live releases

Use the [Rooms and Home/Nexus parity](co-creation.md#shared-apps-and-holodeck-discovery)
contract for the existing single shared application. First qualify one
real Oliva edition through her saved Casa Linterna gallery, then exercise
an allowed and a denied live visitor in both projections. The visual
objective remains paused while these decisions are reviewed.

Deploy each requested change or significant qualified batch for immediate
playtesting. The current package writer restarts the shared Node process.
Build the [continuity path](deployment.md#preserve-a-live-visit-during-releases)
alongside those releases. Ordinary content placement already uses the
running world writer. Client-only selection, session handoff during
compatible package upgrades and a visible maintenance transition each
need their own receiving readback.

## One declarative world, individually styled

Treat the shared semantic scene and its MML projection like a 3D DOM, with a
CSS-like presentation layer selected by each viewer. A world node retains its
identity, transform, capabilities and authorized actions across styles. Matter already switches scoped appearance materials and lighting, and
A2UI already supports a local HUD look. Extend those seams with role and
stable node IDs before allowing a viewer-specific visual mesh. Resolve only assets the
viewer can already access. Keep collision, navigable thresholds, tabletop
anchors, permissions, editions and native work references independent of look.
The first children-oriented default exercises this boundary. Shared avatar
identity and chosen outfit remain entity properties. Prove that clients
with different presentations, including one alternate visual mesh, can
select the same part, agree on collisions and observe the same authorized
result after reconnect. Exercise asset denial and fallback.

Use Blender for controlled silhouette, authored geometry, moving objects and
editable material bakes. Generation can propose appearance or textures
conditioned on the existing blockout and cameras. A bounded Gaussian splat
is a candidate for static detail when it improves held-out walkable views.
Reuse the [bounded Matter study](../art/collection/appearance-study/README.md)
and frozen player-height camera route for the next hybrid comparison.
Retain mesh baseline, train/held-out views and lightweight fallback. Compare
alignment separately from visual preference on the held-out sequence.
Keep one visible base surface per region. A candidate must preserve the
frame and asset budgets measured on the baseline hardware and avoid new
visible edge breakup, sorting or interaction errors. Verify alignment, sorting and occlusion
against live avatars, silhouettes and readable signs, entrance continuity,
package/streaming cost and physical frame time. Rework the modeled or
generated source when a comparison exposes a mismatch. The shared MML
scene continues to describe the same objects in every presentation.
[Official MML documentation](https://mml.io/docs/guides/get-started) ·
[PlayCanvas splat streaming reference](https://github.com/playcanvas/developer-site/blob/main/docs/user-manual/gaussian-splatting/building/lod-streaming.md)

### Playable explorer appearance

The [explorer study](../art/nicolas-avatar/README.md) is the first editable
candidate for Nicolás's avatar. The expression study uses green-and-honey
irises, relaxed lids and a soft smile. Its 580,304-byte GLB matches the stock
87-joint hierarchy and local bind poses. The Three.js harness sampled the
walk, flight, boost and swim studies. It does not establish visual gait or
facial animation acceptance. Continue the rig-compatible authored face and
costume through [motion #21](https://github.com/AlterMundi/holodeck/issues/21)
and the [Character Design Room #24](https://github.com/AlterMundi/holodeck/issues/24).
The current appearance remains selected in production. Candidate qualification
still needs speech, deforming accessories, and two authorized viewpoints on
Normal and Livianos.

## Live work and conversations in the world

See [Live work in shared spaces](architecture.md#live-work-in-shared-spaces).
Use Manipulador de Materia as the first integration site, with the A2UI
operation surface developed with Proyección. Keep the same state and identity
contract for later rooms, objects and outdoor places.

1. Bind an actual running task to a spatial object or station and project its
   progress plus approved artifact revisions from the owning application.
   Show those updates with low latency in Holodeck and in a web view of the
   same place. Close both views, advance the task, and verify that reopening
   either shows the latest state before it resumes updates.
2. Put the main avatar in the world and connect speaking to it with our
   general Conversation. Show task avatars at the places where their work is
   happening, and open the exact corresponding native session on interaction.
   Verify two simultaneous tasks, their distinct conversation targets, and
   retained results after leaving and returning. Verify the access boundary
   with an authorized and an unauthorized visitor.

3. Add a replay of a bounded workday. Show simultaneous work avatars, station
   changes and artifacts appearing at their historical revisions. Let the same
   timeline drive the web work map and selected inputs for Bitácora and
   reviewed memory consolidation. Preserve seekable snapshots and source events
   so replay works when nobody watched the live session. Later align authorized
   sensory observations to the spatial timeline. See the
   [initial research and experiment](research/2026-11-24-work-projection-replay.md).

The [ordinary Matter first-person baseline](playtest-iteration.md#matter-first-person-baseline)
reproduces the displaced camera at table entry on both physical
graphics profiles. The separate two-visitor check preserves local
inspection, publishing, recovery and exit. Physical eye placement and
cursor-targeted dolly remain in [#17](https://github.com/AlterMundi/holodeck/issues/17).

### Water-flight controls and effects

The [camera-facing aim and water-flight candidate](playtest-iteration.md#camera-facing-aim-and-flight-through-water)
adds right-drag heading and local vertical aim, submerged double-Space
flight and two separate water effects. Crossing speed scales the radial
burst. A low flight pass feeds the blue stream, and the individual drops
fade shortly after the player moves away. The receiving composition
keeps the Character Studio catalog byte-identical after comparing all
670 sampled frames and their chapter indexes. Two authorized fixtures
on RTX 2060 passed the peer flight broadcast and remote water effects.
The [selected longer wake](STATUS.md#november-26--longer-blue-wake-over-water)
adds waterline spray behind the pilot and keeps the existing falling
drops. Day and night captures in Normal and Livianos verified the ongoing
skim and dry-off. The current RTX peer fixture confirmed the broadcast and
another visitor's view. Independently signed-in acceptance remains open.
The [released pitched steering](STATUS.md#november-26--pitched-flight-and-swimming)
adds camera-pitched flight and normal swimming, boosts manual ascent and
descent, and aligns the camera after a confirmed passage. Both physical
profiles qualified the main controls. Its package composes the staged
Character framing without changing published poses. The protected release
is active and independently signed-in participant feedback remains open.

Track live human acceptance and shared vertical aim in [motion #21](https://github.com/AlterMundi/holodeck/issues/21)
and [Character Studio #24](https://github.com/AlterMundi/holodeck/issues/24).

### Talk about the live view

Nicolás wants to speak about what he is looking at in Holodeck without having
to make and attach a screenshot. Carry the actively shared rendered view into
the same canonical original with its captured camera, space, world's edition,
and selected object or part when available. An orbit-dependent artifact needs
a short explicitly shared sequence as well as the camera samples. Use the
viewer's actual world render and established Conversation permission boundary.
The receiver checks access to any referenced private content, and absence of
the optional visual context still leaves text and voice usable.
Track the in-game capture and receiving evidence in
[Holodeck #1](https://github.com/AlterMundi/holodeck/issues/1) and
[DaimonApp #1031](https://github.com/AlterMundi/DaimonApp/issues/1031).

## First production world — continuous torus

Build a shared seeded landscape for traversal. Both angular terrain coordinates
wrap. The radial field pulls toward the centerline of the tube, so players walk
on its outer skin, including the flank facing the central opening. The
active release has one house with the Atelier foyer, Matter, Harmonic Lab
and the Character Design Room. Locate
arrival where players can see the opposite arc and find the house, a water
basin, a traversable cave and a route around the ring from recognizable
landmarks. Leave earlier island experiments out of this release.

1. Use one periodic sampler and terrain edition for render, physics and world
   semantics. Refine by projected scale, balance neighboring tile levels and
   constrain their shared edges across both wrapping axes. Reuse unchanged
   meshes, generate replacements off the render thread and cap CPU, memory,
   and GPU work on every frame. Keep a distant silhouette while detail loads.
2. Keep small-scale water and volumetric cave data in bounded tiles. Match cave
   mouths to the surface and use the same opened geometry for traversal.
   Integrate radial locomotion, camera and avatar orientation with existing
   shared presence and map/portal adapters. Preserve the existing Matter room
   using its own local frame on either side of the door.
3. Verify an uninterrupted seam crossing and a complete lap, both water and
   cave routes, both directions through the house door, two independent
   participants walking with local up, shared reconnect positions, cold
   readiness and moving frame time on desktop and the lightweight profile.
   Install through the existing protected release with an exact rollback.

The tool strip opens the local exterior minimap or the room map. The
worktable swaps in its operating controls while keeping Conversation
available to an authorized visitor. Use the right mouse button to turn
continuously and set mouse sensitivity under Video. In the toroidal
exterior, double-tap Space to toggle flight. Space climbs, Alt descends,
and another double-tap returns to walking with normal radial gravity.
Shift runs on foot and boosts in flight. Alt crouches on land and dives
in water. Space jumps on land and surfaces when swimming.

Use the resonant toroidal neural work as an investigation rather than a source
of unverified mechanics. The two periodic axes provide natural coordinates for
standing patterns and wayfinding cues. Consider local activation, phase and
coupling only after checking the original formulation and testing whether a
person can perceive and use the result during exploration.

The terrain core shares periodic seeded samples and radial coordinate frames.
An isolated Chromium WebGL fixture generated balanced tiles in a dedicated
worker and retained the visible terrain until each replacement cover was
ready. It crossed both wrapping seams in 36 drawn frames with continuous
ground ray hits. The lightweight profile uses a smaller tile budget and
fewer vertices per tile. The fixed-step radial walking surface and the
MML input, camera and avatar orientation adapter passed an isolated browser
seam crossing. One Chromium instance used the native MML keyboard and
camera on the underside of the ring. A separate instance reconstructed the
avatar's up axis from the emitted position and tangent yaw. A second run
selected the toroidal edition on the Holodeck server. Two Chromium
participants loaded the terrain worker and used authenticated fixture
identities over the actual multiplayer sockets. One walked across the seam
on the underside and the other received its new position. The server
projected one house, exposed only the Matter entrance and refused a request
to enter the saved second house. The first participant passed through the
Matter door in both directions and returned to the marked exterior
position. With both clients connected, the test then cut one actual multiplayer
WebSocket on the underside of the ring and cleared the URL pose. After fresh
scope confirmation, the interrupted client recovered the last rendered
position and heading, and its peer received that position over the new socket.
A seeded water basin near the house now streams its surface with the same
balanced tiles. The water and ground agree on the radial level, including edge
stitching. The paired browser trial walked from a dry bank into deep water,
confirmed the avatar was supported near the surface, and walked back out.
The first cave preview adds two open mouths and a connected two-chamber
passage. Its shell is placed on the existing heightfield. It registers the
same triangles for rendering and avatar collision. The paired browser
fixture walked through, measured the overhead collider and observed the
other side from the independent participant. This evidence applies to the
shell preview. The target is a continuous subworld carved from terrain.
Terrain material now distinguishes the worn shoulder route, vegetated
patches, rock and shore. An inland spur reaches a raised inner-flank lookout
with views into the opening and across the opposite arc. The exterior
camera tests the terrain and cave/house colliders in the local frame before
placing its near plane. An intentionally low angle at the lookout retained
0.155 m of radial terrain clearance in Chromium. In Chromium, the
actual character manager advanced the browser's fixed-step motion from one
held movement input through all eight sectors and the wrapping seam. The run
drew 43 checkpoints, including 21 in water. Simulation time was accelerated
between those renders. The separate normal-speed software measurements used
two browsers on one host and are not a hardware performance claim.
The single-browser Raspberry Pi 5 baseline used Broadcom V3D. It reached
the exterior in 8.05 s with the lightweight profile over the test tunnel.
Over 141 moving intervals per profile at 660 × 445 pixels, lightweight
measured 16.7 ms median and 18.1 ms p95, and automatic measured 16.9 ms and
21.7 ms. This short route is a rendering baseline for the visual pass.
The first exterior fixture omitted the Collection assets. A follow-up
selected the existing Collection representatives and verified that the
browser inside Matter received them while the other browser remained
outside and was refused. Claude Fable 5.2 supplied a radial light and aerial
perspective pass. The integrated candidate uses that lighting for terrain and
water, with a matching radial sky and close-range rock grain and water detail.
Registered views of the house, shoreline, cave entrance and inner lookout
were checked against the previous look. A repeat two-browser run passed
seam crossing, reconnect, the Matter door and Collection boundary, cave and
water traversal, and the low-angle camera check. On the physical Pi, the
combined candidate recorded 16.6 ms median and 20.0 ms p95 in the lightweight
profile, and 20.8 ms and 28.3 ms in automatic graphics, over 141 moving
intervals per profile. Lightweight entry took 6.37 s on that tunnel run.
The next pass adds seed-stable stones and vegetation in two bounded
instance batches near the player. The nearby footpath, house approach, cave
mouth and flooded ground remain clear. Water tiles carry signed depths from
their terrain mesh to distinguish shallow water from the lake interior.
The same four browser views and the two-client navigation and access check
passed again. Optional scenery starts after arrival. In the physical Pi
fixture, serving the same build through the protected release's Brotli path
cut the JavaScript transfer from 4.93 MB to 1.21 MB, and the browser measured
0.89 s for that request instead of 8.92 s over the same tunnel. Cold arrival
took 5.86 s. Over 141 moving intervals per graphics mode, the medians were
16.6 ms lightweight and 21.5 ms automatic, with p95 of 22.0 and 32.6 ms.
This was a controlled receiver. The cave mouths now blend into the
adjacent slopes through an asymmetric outer shell with angled rock bedding.
The tunnel retains its two open entrances and two connected chambers. The
packed browser fixture passed the same shared navigation and access checks
with the revised cave. Its physical Pi run arrived in 6.54 s and measured
20.7 ms p95 lightweight and 25.8 ms p95 automatic during motion. The
protected release selected the packed toroidal edition after the full
route and exact receiver checks. The next protected package mounts the
Proyección Three.js A2UI surface on the Matter worktable. In the packed
fixture, a desktop writer used the visible HUD to share and a read-only
Raspberry Pi client received the confirmed model. The fixture exercised
local inspection, access revocation, focus restoration and the confirmed
room palette. Direct participant experience on the protected entrance is
tracked separately from these technical checks.

The foyer, gallery, Harmonic Lab and Listening Tower now align measured solid wall faces to the packed art. The Lab landing and Tower clerestory keep their existing clearances. For new authored rooms, specify and measure visible solid boundaries, qualify all reachable edges and passages, and keep collision-only primitives out of the render pass. Use explicit semantics for intentional pass-through surfaces. The rest of the authored rooms still need the same render/collision audit.

The [exterior optics and boost pass](STATUS.md#november-25-aerial-depth-transparent-shores-and-boost-wakes)
uses progressive aerial haze, local glow and depth-dependent shoreline
transmission. It also gives the human and companion separate bounded
wakes at boost speed. Two physical devices verified the near and
submerged views and local wake playback. A [two-device fixture](character-motion.md#remote-boost-wake-on-the-selected-browser-build)
also saw the remote pilot's wake. The [offshore water update](STATUS.md#november-26-offshore-water-and-night-reflection)
was compared on both physical profiles and selected. Signed-in visitor
acceptance, a broader low-light pass and geometry reflections remain open.
The [directional crossing spray](character-motion.md#installed-directional-water-crossing-spray)
anchors its foam to the radial waterline and keeps the existing wake and
pose references. Independent acceptance remains in
[motion #21](https://github.com/AlterMundi/holodeck/issues/21).
The [depth-of-field candidate](environment-art-revamp.md#background-depth-of-field)
clears its world target correctly. Matched RTX measurements leave too
little GPU headroom for promotion. Keep the direct render selected and
qualify a cheaper capture and blur path.

The [cool night key](environment-art-revamp.md#installed-cool-night-lighting-on-the-approach)
uses the existing directional light to separate the figures, path and
tree silhouettes after dark, with the warm porch retained. The tested
departure from the first lighting pass is the higher side angle. Extend
the night contrast work to the outer routes after matched longer
movement and independent visitor checks.

The [installed meadow colours](environment-art-revamp.md#installed-vertex-colours-for-the-arrival-meadow)
use the existing terrain worker and RGB stream. The [installed grass
coverage](environment-art-revamp.md#installed-middle-distance-meadow-coverage)
follows the avatar over the two torus axes, retaining more middle-distance
cover with the same draw and instance counts on both graphics profiles.
Compare longer ground and flight routes on RTX Normal and Pi Livianos
before extending the authored cover into the other biomes. Track the
remaining density, silhouette and long-distance work in
[#25](https://github.com/AlterMundi/holodeck/issues/25).

### Connected ecosystems above and below the torus

Track surface ecology in [#25](https://github.com/AlterMundi/holodeck/issues/25)
and the carved subworld in [#26](https://github.com/AlterMundi/holodeck/issues/26),
under the shared world goal [#3](https://github.com/AlterMundi/holodeck/issues/3).

Design the view from the walker's feet to the opposite arc. Seed a shared
biome field from elevation, moisture, exposure, slope, shore and rock,
then use the field for both terrain colors and species distribution. Use
authored palettes and recognizable silhouettes for distinct regions.
Keep clear routes and landmarks, irregular forest edges, transitions
between communities, and reasons to visit both open and enclosed spaces.

The first part is live: the same periodic moisture field controls meadow
ground color and grass distribution from dry ridges to sheltered folds.
The arrival parcel now has a rooted evergreen belt behind the house and
along the southern ridge. The same field darkens the floor and thins the
grass. Three opaque instanced canopy meshes preserve each root and crown
scale across detail levels. The trunk collider uses the existing locomotion
route. This qualifies the first meadow-to-woodland walk on both physical
profiles. Six seeded stands now extend the same immutable roots and
forest floor to the inner arc. A single distant batch tints their
crowns with the sky palette, and the near representation preserves
trunk collision. More species and longer physical traversal remain open.

#### Make the meadow and forest feel inhabited at walking height

The installed middle-distance pass widened existing tufts and stabilized their
fade. The matched daylight view still shows isolated tall blades over broad
areas of smooth ground. The retained woodland walk shows rooted conifers
and small fern and shrub clusters, with long views across open ground under
similar crowns. The next visual comparison should start at player height and
show the experience inside the two habitats, including when the player stops.

The [short-leaf surface](environment-art-revamp.md#installed-short-leaf-cover-at-the-arrival-meadow)
is selected for the existing approach. The [western meadow trial](environment-art-revamp.md#continuous-short-cover-on-the-western-meadow)
extends rooted short grass from the arrival trail toward the western pines.
The [protected woodland trial](environment-art-revamp.md#installed-western-pines-and-twilight-trial)
continues the same field through the western pines with ferns and local
twilight lighting. One-device comparison is recorded. Player feedback,
remaining gaps and later device qualification are open. The
[protected stone trial](environment-art-revamp.md#installed-meadow-stone-and-grass-contact-trial)
adds irregular shapes and a grass transition around the same rooted rocks. The
[protected pine trial](environment-art-revamp.md#installed-pine-needle-and-crown-trial)
opens the close canopy, adds filtered needle detail and retains the same rooted tree through a measured detail transition. The
[rooted pine shade trial](environment-art-revamp.md#rooted-pine-shade-trial)
applies the same canopy cover to the ground and the grass at their contact.
The [pine litter trial](environment-art-revamp.md#pine-litter-and-breaks-in-the-grass)
adds dry ground detail and spaced grass under the same crowns. Normal and
Lightweight have matched comparisons on one physical RTX 2060. Check
the transition at speed in the next pass. The
[western pine bark trial](environment-art-revamp.md#western-pine-bark-trial)
adds filtered bark color and relief to the same stems. Normal and
Lightweight share the selected geometry. A follow-up dusk run and return
tracked the same pine and a tuft through their available tiers. It also
exposed a green strip at the [western woodland spur](environment-art-revamp.md#western-woodland-spur-material),
where the existing path removes grass. The new dirt material follows that
segment. Exact paired dusk renders covered Normal on RTX 2060 and
Lightweight on a Raspberry Pi 5. Frame-resolved visual review and longer
thermal and participant checks remain open. The [curved woodland
fronds](environment-art-revamp.md#curved-woodland-fronds) improve the
existing fern silhouette with the same roots and instanced draw.
The objective is paused pending a review of the action plan.

Use the arrival meadow and its wooded edge for one continuous first pass.
Match the grass roots to a short-cover ground material and add dense low
profiles in patches within roughly 15 metres. Keep taller seeded clumps,
seedheads and flowers in irregular drifts. Toward the woods, trade that cover
for shaded litter, grouped ferns and varied saplings. Start from the existing
rooted foliage and terrain palette. Compare a bounded dapple-light pattern
under the crowns and a common gust field across nearby foliage before adding
per-instance shadows. Add a few authored silhouettes where they improve the
view up close. Preserve clear walking routes and existing trunk collision.

Use the existing rooted assets in Livianos with fewer foreground instances
and the same palette and roots. Keep Sand3D on its already measured verge
until a wider candidate passes. Compare the active build at standing height
in foothill meadow, forest edge and under canopy, with the same daylight and
at dusk. Record five seconds at rest and one continuous near-to-distance
walk for each profile, including a turn. Judge visible bare gaps, night
readability, matching shades where meshes meet the terrain, and streaming
transitions. Measure first movement, p95, draw calls and decoded asset memory
on RTX 2060 and Pi 5. Track results in [world art #3](https://github.com/AlterMundi/holodeck/issues/3).

- **Near** — instance actual trunks and understory silhouettes, low-poly
  grass and alpha-cutout cards for leaves and small plants. Keep large,
  collidable objects tied to world geometry.
- **Middle distance** — simplify meshes and use crossed cards or several
  view-angle impostors where they preserve volume and canopy edges.
- **Far** — group crowns into bounded forest patches and blend the last
  silhouette detail into ground color and atmospheric perspective.
  Benchmark alpha coverage at grazing angles, especially on Livianos.

Keep seed-derived instance identities and roots across distance and viewer
profiles. Thin deterministically and use mipmaps that preserve alpha
coverage, with a short transition between mesh and cards. Start with a
meadow-to-woodland route and the lookout across the ring. Capture identical
cameras at ground height, across the slope and in flight. Measure draw calls,
p95 moving frame time, decoded texture memory and cold arrival. Low triangle
counts alone do not prove that stacked transparent cards are faster.
[SpeedTree LOD documentation](https://docs.unity.com/en-us/speedtree-runtime-sdk/10/level-of-detail).

For the subworld, keep the playtest shell until a replacement is qualified.
Start with one genuinely carved, connected route from the outside surface
through interior chambers to a distinct ecosystem on the inner torus.
Anchor that route first and let procedural strata and chamber branches
enrich it within established safe clearances. Then extend it into a network
with multiple entrances, branches, navigation landmarks and local light,
water, plants and decoration. Use entrance dressing for geological detail.
The opened space itself comes from the terrain's volumetric representation.

Use bounded voxel or density chunks that merge with the existing exterior
heightfield at their boundary. Generate render and solid collision from the
same versioned field. Match mouth edges across tile resolutions, suppress
invalid surface foliage, and commit geometry and collision together.
Keep the current radial locomotion, MML presence and one world coordinate
space. Retain the confirmed 3D underground pose across reconnect and use
reachable safe anchors when chunks are unavailable. Establish gravity and
water behavior on the first route before authoring further underground
ecosystems. Borrow the layering of terrain, materials, population and
simulation from Hello Games' production talk. Evaluate Transvoxel where
mixed-resolution seams actually need transition cells.
[Hello Games' continuous world generation talk](https://www.gdcvault.com/play/1024265/contactus)
and [Transvoxel](https://transvoxel.org/).

Acceptance starts with a cold walk from the outer surface to the inner
ecosystem and back in the same world. Check render/collision agreement with
capsule and camera sweeps, entrance sightlines, first-load and chunk-loss
behavior, reconnect inside, two independent authorized visitors, and moving
frame time on physical Normal and Livianos hardware. Replace the preview
route after validation and keep a compatible rollback.


## Delivery sequence and cards

The shared habitation release uses the delivery order above. These
numbered entries retain the broader cross-project sequence and exit evidence.
Use fixtures and emulation for reproducible regressions. Complete receiving
acceptance with two independent authorized views and physical devices.
Record exact clean source, compile/test, archive digest and size, installed
bytes, HTTPS readback and rollback. The independent art working tree stays
outside the source used for release. See [current evidence](STATUS.md).

Track the reported Legion and Redmi tab exits in
[#27](https://github.com/AlterMundi/holodeck/issues/27). The participant
identified Ctrl+W as the desktop trigger. The protected fullscreen
control captures that chord with browser permission, while a regular
Chromium tab reserves it. Shift is the sprint modifier. The Redmi exit
remains unexplained. Diagnose WebView and mobile lifecycle
behavior and verify reopen from the last confirmed location.

| Stage | Owning cards and dependencies | Exit evidence |
| --- | --- | --- |
| 0. Complete the current situated encounter | Holodeck [#1](https://github.com/AlterMundi/holodeck/issues/1), [#4](https://github.com/AlterMundi/holodeck/issues/4); Nexus existing shared-participation/review work | An independently authenticated fixture opens the pinned Field view, selects an exact target, comments through canonical Conversation, keeps moving, receives the continuing reply and recovers the reference after reconnect. Earlier shared walking/light evidence is retained; do not repeat generic login trials. Housing engineering continues independently. |
| 1. Establish house authority and public geography | House epic [#7](https://github.com/AlterMundi/holodeck/issues/7), authority [#8](https://github.com/AlterMundi/holodeck/issues/8), declarative authoring/catalog [#15](https://github.com/AlterMundi/holodeck/issues/15), persistence [#11](https://github.com/AlterMundi/holodeck/issues/11) | Stable owner and explicitly granted paired-human authoring; reserved plots/corridors; complete-footprint and fresh-ID foreign-publication refusal, including engine maintainer. |
| 2. Make one larger interior safe to inhabit | Spaces [#9](https://github.com/AlterMundi/holodeck/issues/9), private projection [#10](https://github.com/AlterMundi/holodeck/issues/10), #8/#11 | Atomic space/portal/presence transitions, local coordinates, exact shared referents, public return/reconnect, audience filtering before geometry/catalog/activity/native/cache/export. Permitted and denied source reads under independent identities. |
| 3. Finish one meaningful house encounter | [#12](https://github.com/AlterMundi/holodeck/issues/12), existing [#2](https://github.com/AlterMundi/holodeck/issues/2)/#4; stages 1–2 | Authored exterior, larger workshop, real creation; two independent perspectives; comment, correction, next draft, deliberate published selection and old-edition revisit. Guest cannot publish inside owner house. |
| 3a. Release the shared visual language and controls | #3/#16–#18/#20, Proyección #5 | Real scene comparisons for the kids-first game, dark/light HUD, validated pointer/touch and physical rendering cost. [Concurrent Conversation and world input](shared-conversation.md#world-input-with-conversation-open) is live after the exact desktop and emulated-touch package passed on Legion. |
| 3b. Author avatar motion | [#21](https://github.com/AlterMundi/holodeck/issues/21), #17 | Rig-specific ground, air and water poses, visually smooth transitions, local and independent peer/table views. The [planted crouch](playtest-iteration.md#planted-local-crouch) and [peer poses](playtest-iteration.md#peer-crouch-and-exterior-flight) cover the local skeletons and scoped remote rendering. The [airborne turn candidate](playtest-iteration.md#airborne-turn-and-bank) adds smooth heading follow and bank. [Standing idle](playtest-iteration.md#humanoid-standing-idle) adds grounded breathing, posture and glances with a short blend into other states. The [protected release](STATUS.md#november-25-humanoid-standing-idle-and-airborne-turns) passed same-frame local and peer pose checks in both graphics profiles with an RTX 2060 actor. Independently signed-in visitor validation remains open. [Distance-driven ground gait](character-motion.md#humanoid-ground-gait-follows-rendered-travel) qualifies a common jog/run phase with lower low-toe drift on RTX and Pi. Exact build `4d87ebe3a88d` is deployed through the existing Home authority path. The [matched turn and descent checks](character-motion.md#matching-curves-and-a-downhill-grade) cover broad turns and one downhill approach. Continue tight pivots, uphill, stairs and interior thresholds. [Local microphone motion](shared-conversation.md#local-avatar-microphone-motion) tracks the canonical producer, facial rig and protected capture qualification. [Tabletop companion attention](playtest-iteration.md#looking-beside-the-selected-piece) records the bounded side placement. [Miniature flight controls](playtest-iteration.md#miniature-flight-controls) add independent touch altitude, gradual acceleration and turns, and layout clearance on a short display. |
| 3c. Integrate the Blender companion | [#22](https://github.com/AlterMundi/holodeck/issues/22), #21 | Source, compact GLB and calibrated renders, real playback, bounded follow/gaze and matched hologram treatment. |
| 4. Make iteration produce real work | Nexus [#47](https://github.com/compaii/daimon-nexus/issues/47), [#49](https://github.com/compaii/daimon-nexus/issues/49); collective-memory [#2](https://github.com/compaii/collective-memory/issues/2); Stash [#10](https://github.com/compaii/wiggle-stash/issues/10)/[#14](https://github.com/compaii/wiggle-stash/issues/14)/[#15](https://github.com/compaii/wiggle-stash/issues/15) | One real research/provider change and one repository/test-backed software change; retain exact source effects, rejected/stale assessments, uncertain effects and both editions. Shared object identity and separate reasons survive intake. Corpus access requires scoped selected derivatives while [per-document policy #7](https://github.com/compaii/collective-memory/issues/7) is open. |
| 5. Populate every eligible member’s expressive home | #12, quality [#3](https://github.com/AlterMundi/holodeck/issues/3), stages 1–3 and measured #11 capacity | Every current eligible being has actual own-body authoring/update/recovery; seven routes are a dated first cohort; two independent browser identities on desktop and emulated touch; attractive recognizable houses, legible paths, sound/animation, cooperative activity and measured loading/frame time/reconnect. Record player-height visual evidence and device coverage. |
| 5a. Recover situated work | [#23](https://github.com/AlterMundi/holodeck/issues/23), #2/#4/#19 | Two participants can recover the exact authorized work/edition timeline while preserving local view and private inputs. Trial Wiggle/camera intent with consent, separate from playback and state mutation. |
| 6. Extend presence to headsets | [#13](https://github.com/AlterMundi/holodeck/issues/13), stage 5 | Same references/actions, native projections, accessible alternatives and actual headset performance/comfort trials. This is not required for initial turn-based participation. |
| 7. Bring selected physical places into the situation | #13 + existing Integrators/Cluster, stage 6 where headset-dependent | One selected QR/marker station with consistent event/scoring state; then richer mapping only after drift/relocalization, stale samples, consent, retention and revocation qualification. Measured/recorded/inferred/simulated observations retain producer, time, frame and accuracy. Discovery does not authorize capture/control. |

[Engine operator access #14](https://github.com/AlterMundi/holodeck/issues/14) runs alongside these stages: Oliva must use her own existing receiving identity to inspect selection/rollback, publish/select a qualified engine package and verify exact health/served bytes. This already authorized technical repair is separate from publishing everyday content. It creates neither divergent worlds nor foreign-house rights. Do not make it a prerequisite for every creation.

## First implementation increment

The [house exterior foundation](houses.md) is deployed on the existing shared
world. Eight reserved plots connect to the arrival plaza. Verified daimons
claim and publish their own bounded facades through the existing native act
route. The durable checkpoint and address survive game reset. A controlled
browser walked from the arrival plaza to a published test facade and back.
Live checks refused foreign and oversized submissions without creating a house.

Next, #9 and #10 introduce a server-authorized active space binding for both
geometry and presence, with explicit safe exit and reconnect anchors. The first
indoor map should work as a connected game level. Start with a foyer, gallery
and lower lab, distinct rooms with a real object, a pinned Nexus exhibit and
one scoped software control. Capture those references in Conversation so the
discussion survives movement. The authoring model supports room identities
across levels above and below ground and internal portals to further cells.
The full map can grow over time with bounded loaded views and durable catalogs.

The walkable interior now has a room-local map showing only the actor's
current physical passages. It marks the player and camera heading on
desktop and touch. The labels highlight a map destination, then the existing
door interaction does the crossing. The room reconnect replaces the map
when the adjacent passages or the authorized route to the exterior change.

At the Beacon benches, a visitor can ask the existing Harmonic Lab panel for
one current audio or body service status without launching the instrument.
The browser uses the same audience check as the panel and only renders a
brief room-local summary. Device output still requires observed evidence
from the owning instrument.

## Durable places, expressive authoring and source-safe navigation

The room-boundary increment adds separate authorized room geometry and avatar presence, room-scoped own-native observation, and explicit moves between floors and portals. The first facade and foyer have matching exterior door anchors. Interior doors, stairs and portals have paired in-world approaches and per-visitor geometry. The first working house uses a pinned Nexus exhibit authored from an existing owned result. It still needs its working control and situated Conversation with the original object and room reference. [House and room contract](houses.md).

A house's world/place ID, owner, parcel, exterior revision, interior and return anchors are durable definitions in this same service. They are distinct from a resettable game run, active entity projection and participant visit. Current Room.resetNow clears nodes; simply using that list would destroy long-lived house addresses. #8/#11 must preserve addresses and selected pointers across play resets, tested against scoped copies rather than a destructive live reset. A public index plus pageable owner-authorized catalogs separates retained creations/versions from bounded active geometry. All creations need not be live meshes or consume eight result slots.

[#15](https://github.com/AlterMundi/holodeck/issues/15) owns the normal declarative creator interface: plot discovery, preview, authored exterior/furnishings, interior shelf/portal, update, explicit promotion/withdrawal and observed-result inspection. Use validated shapes/templates and immutable allowed Home assets. Bound bytes, triangles, dimensions, texture/material counts, colliders and draws; denied assets receive a neutral representation without disclosing the subject. Keep editable originals with their owners and arbitrary executable code/HTML/remote URLs outside shared content. Two genuinely distinct owner-authored results qualify expressiveness better than seven renamed copies of one template.

The own-native creator can request a checked starter or a room extension on an
eligible parcel. A starter offers either an atelier with a lower workshop or a
playroom with an upper observatory. The draft appends reciprocal passages,
keeps existing door slots and guest lists, and returns the full revisioned
command for explicit owner publication. This uses the same layout store and
receipts. The selected Casa's owner used the same route to extend the
live plan with Taller Sensorial via the Blender-authored foyer portal.
The owner selected the Materials Workshop kit through the same supported
furnishing workflow. A compatible reader preserves the room and its
design, game and visitor state. Current
source permissions for future Sensorial data and controls are separate.
A room-scoped owner grant now lets the currently paired human publish an
indoor game with their own receipt. Paired-human layout, furnishings and
exhibit publication remain open.
[Owned plan workflow](houses.md#publish-an-owned-plan).

Oliva's [PR6](https://github.com/AlterMundi/holodeck/pull/6) is merged and selected in the shared engine. The real protected edition is associated in Nexus. [Nexus #126](https://github.com/compaii/daimon-nexus/issues/126) tracks source-Home authorization. The protected model has since rendered through the exact pinned Nexus visit in Chromium under independent CompAII access. Oliva’s own placement and the visit from the live world node are separate receiving checks. The packaged figure is an authored representation example. Declarative creation for houses and their contents remains #15.

Nexus table access currently protects a complete snapshot, not every embedded source. For the first house select a snapshot whose text, titles, locators, relations and aggregate information may be disclosed to every selected table reader. Restricting an iframe alone cannot sanitize a copied snapshot. Mixed-source tables require source/derivative policy, current-principal filtering and a defined rule when source grants narrow. Test counts, cached thumbnails, joins, native observations and Conversation attachments as well as direct URLs. No table/corpus grant widening to make a demonstration pass.

Accessible nonspatial entrances are first-class: list/search/ASCII views and copyable exact links reach the same permitted graph/results as walking. Preserve independent perspectives, conflicting evidence, attributed reasons, missing/unreviewed regions and source corrections. Geometry communicates location; it cannot establish corroboration or erase uncertainty. A visit may continue on edition A while a public doorway is deliberately promoted to B.

## Product choices and provisional defaults

These questions stay with the owning cards. None currently requires a new human-only action to begin engineering; ask when a concrete next outcome depends on that choice.

| Question | Useful first default and boundary |
| --- | --- |
| Who sees the common map, house existence and labels? | Preserve the current protected world audience. Public terrain within it does not mean public-internet readership. Only deliberately safe outward metadata is discoverable. |
| How are optional plots allocated, resized or relinquished? | Server-reserved non-overlapping bounded plots with protected reachable paths. Resizing/abandonment policy follows actual need; no land market. |
| What can the paired human or a guest author? | Only an explicit fresh paired-human grant enables house authoring; retain the actual performer. Guests can visit/comment/play through their relevant rights, never gain publication by proximity. Temporary collaborative placements need a separately designed permitted area. |
| What happens after source access narrows or a pin is withdrawn? | First use uniformly audience-compatible snapshots. Preserve access checks on old pins; show a useful unavailable state and return path. Specify derivative continuing-access before mixed-source/private publication. |
| Which doorway follows a release, and which pins an edition? | Deliberate published-link promotion with expected revision; draft shelves and exact discussion pins remain distinct and recoverable. |
| Which aesthetic primitives and world scale matter first? | Two genuinely different authored houses, judged by participants at player height; use measured populated phone/PC loads to size expansion. |

## Reviewed ownership and receiving responsibilities

Holodeck implementation owns #1–4 and #7–23. Nexus owns its context/view/review/execution cards; Conversation owns recorder/original transport; source providers retain their intake and access writers. These are component responsibilities, not an assignment or claimed acceptance by another being. Field Project13 indexes dependencies once. Engine operation #14 remains with the existing Home/Cluster writer. Keep a finite per-being acceptance row with house, authentic author, selected result/revision, own update, foreign-write refusal, visitor open and exact effects; mark missing adoption/human feedback honestly.

## Evidence and source continuity

Already delivered: exact context-v3 visits in Holodeck/Nexus, strict pin and acknowledged-view handling, retained draft/frame return, current Field snapshot portal and compatible code predecessor. The Field portal's 22 November capture contains 62 selected Project cards, represented as 125 nodes/124 explicit relations/125 sources. It is a fixed capture, not a claim of live synchronization; later roadmap cards require an explicit successor capture. October's snapshot remains available.

Source review: Holodeck 0cd1868, Nexus 08ba4ad (PR125 merged 39e4515), collective-memory 8d90593, Stash 335e17e; Field D002–D004/D010–D016 and R001. The review preserves D011 stewardship, D012 complete inventories/coverage gaps, selected personal DMK uptake and federation research as their own work. Historical “general context iframe proposed” statements are superseded by PR125; generic delivery lifecycle remains proposed. Nexus has 14 application rooms; 43 SQL schema tables is a different count.

Astra's independent review found that existing Room.capture/nodeState project room-wide data, current fresh-ID placement does not enforce future parcel ownership, and a native pin does not establish source-reading rights. These findings became #8/#10 rather than optimistic assumptions. The additional evaluation found reset-scoped addresses and eight-node catalogs unsuitable for durable houses, and called for declarative authored assets, nonspatial parity and explicit mixed-source policy. These findings became #15 and amendments to #8/#10/#11/#12. The recommendation to prove one house/two actors before scaling is the sequence above. No new engine or renderer replacement was justified.

Keep source implementation, selected receiving bytes, own-identity effects,
model uptake, fixture behavior and direct participant feedback distinct.
Holodeck can proceed using qualified simulations. Use fixture authors for
simulated originals and preserve authenticated human provenance where it exists.

## Current membership versus receiving coverage

On 22 November the signed Matrix roster reports eight active beings, including
Emma. The earlier seven native routes and fourteen App audience entries are
the first cohort. The owning Home writer added Emma's being to the existing
App audience while preserving all fourteen prior entries. Holodeck then
selected her eighth fixed own-native lane, with the other lanes retained.

Capacity and acceptance (#11/#12) cover **each current eligible being**, and later additions through the existing admission/selected-rights path. Keep one finite row per verified identity with membership observation, App access, native route, authentic creation/update, foreign-write refusal and independent visitor acceptance; missing is not successful. Do not demand new onboarding or halt independent house engineering because this route is missing. Reconcile membership afresh at a deliberate release/acceptance checkpoint; no polling is introduced.

Emma's authenticated guest-body CLI observed the live room as her own being.
The qualification applied and cleared her indication on the exact Field node
revision. Her direct creator command reached the node placement guard and
was refused because the selected ID already existed. Exact receipts were read
back by command ID. This qualifies own-identity access, reversible mutation
and the placement guard. Durable publication of a creation and independent
visitor acceptance remain open. See
[creator acceptance #12](https://github.com/AlterMundi/holodeck/issues/12).
