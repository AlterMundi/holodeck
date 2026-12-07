# Holodeck interface migration

A2UI is the default for every new or revised Holodeck interface. A specific
exception requires an explicit request from Nicolás. Implement the surface
using the shared Proyección catalog and use the corresponding native
application or world API for state, permissions and actions. Use the spatial
and accessible renderers of the same A2UI surface for visual and keyboard
interaction.

| Surface | Current shared-view implementation | Remaining work |
| --- | --- | --- |
| Travel, map, toolbar, tools and notifications | Spatial A2UI including the teleport catalog, the minimap, doors, world status and passage status. The compact minimap fits between the status strip and dock, and the outdoor raster keeps its lifetime across layout changes. | Audit when the legacy HTML controls can still appear, including on context loss |
| Matters, exhibits and Lab operations | Spatial A2UI worktable, collection, exhibit navigation and Beacon controls | Audit remaining legacy status and fallback controls; preserve viewers and media adapters |
| Entry and initial connection | The delayed connection and initial recovery card use spatial A2UI from [#117](https://github.com/AlterMundi/holodeck/pull/117). | Preserve the HTML bootstrap for hard WebGL or client-load failures. The ordinary world admission and MML load sequence keep their existing ownership. |
| Release availability | A spatial A2UI flag follows the viewer palette. The bootstrap button owns permission and activation, and the release alert keeps its live region. | The browser button serves while the spatial flag is unavailable. Release control stays restricted to the configured human. |
| Settings and Appearance | Spatial A2UI derives the visual and keyboard controls from the same surface. Panel size uses the rendered bounds and the space between the release indicator and dock. Compact lists open inside the panel. | Preserve the HTML dialog when the spatial renderer is unavailable and keep persistence with the existing browser settings adapters. |
| Archived light exercise | The protected release disables outdoor light play and indoor signal gardens. Existing garden receipts remain readable through the owner. | Keep the archive and receipt recovery. The cumulative HUD branch covers historical authoring and play, which are outside the current visual migration. |
| Light preview and world pointing | Shared view already projects visible actions through CreationHud on the normal path | Audit context-loss fallback and remaining world-facing editors; retain the live CreationHud contracts |
| Topic explorer | The catalog and room entry are read and authorized by Conversation and the world. The explorer uses the shared spatial HUD with a single choice and the matching accessible controls. | The existing launcher opens the panel. The HTML dialog takes over when there is too little space or when graphics are unavailable. |
| Conversation | Canonical Conversation owns the composer, recording and recognition, history and delivery | Render the canonical state/actions via A2UI in Holodeck; keep links, files, live audio and pending sends in Conversation |
| SysOps | A2UI activity views on feat/sysops-hud (3114e41) | Integrate the read-only panel with live shared view. A navigable room and Shared Resources projection have separate scope |

See [3D widget packs](spatial-widget-packs.md) for authored physical controls in the HUD and workbenches.

The cumulative branch includes changes from older shared-view revisions.
A merge dry run found conflicts in the entry HTML, client, HUD placement, and widget build. Integrate active surfaces individually and preserve the current input and navigation behavior. Entry and recovery have already landed in the shared-view renderer.
Before retiring a fallback, cover its ordinary, keyboard-only and recovery
paths using an A2UI renderer. Sign-in and embedded application content keep
their owning service and access checks.

The [HUD invalidation follow-up #16](https://github.com/AlterMundi/holodeck/issues/16#issuecomment-7444129289)
guards unchanged writes in the pointing, exhibition, playable and Atelier
HTML controls. State transitions still update the labels and visibility.
A matched Pi 5 Livianos route removed 1,000 scheduled body style
invalidations from the two main update paths. The trace data is an
attribution check. Ordinary frame cadence is measured separately.


The entry HUD shares the world palette and instrument glass. Its overlay
is created when there is a visible delay or recoverable failure and is
released when the world is entered. Retry and graphics mode use the same
navigation owner through both renderers. The protected package
`82a67f81c44e` retains the runtime inventory and is the same archive size
as `98f9f8336b45`; the changes are HTML, compressed browser code and its
manifest entry. Fable and Opus reviewed the integration including the
old-HTML compatibility guard, focus handoff and the clipped pointer area.
[Exact receiving evidence and rollback](STATUS.md#selected-receiving-release).

## Settings during renderer recovery

Settings and Appearance share their existing form state with the spatial
HUD. If the overlay loses WebGL while the world renderer can still draw, its
controls stay in the spatial HUD. If neither context can draw, the open form
moves to the browser dialog with its value and keyboard focus. The dialog
stays usable through restoration. The next opening uses the spatial HUD
when it can draw again.

The protected predecessor `3f5f95541f42` reproduced an invisible open
Settings form under forced dual loss. The qualification package
`a07f694cdaf4` verifies the fallback and return in Chromium on a physical
Pi 5 with V3D, both graphics profiles and a compact touch-enabled viewport.
Software Chromium also preserved the selected theme through Appearance
recovery. The [protected release](STATUS.md#settings-recovery-during-webgl-loss--2026-12-06)
serves that package. Its server and HTML match the predecessor. The broader
recovery and independent participant checks remain in
[HUD #16](https://github.com/AlterMundi/holodeck/issues/16).

An isolated copy of active package `46931632b8af` repeated this
in Livianos on a physical Pi 5 V3D. The world renderer kept the
spatial Settings controls usable when the overlay context failed.
With both contexts down, the browser dialog took focus on the
same sensitivity control and one Right Arrow raised it from
105% to 110%. After both contexts were restored, Escape closed
the browser dialog and the next spatial opening still showed
110%. The fixture used keyboard input and reduced motion. No
browser errors were recorded. The scene's visual parity after
context recovery remains a separate check.

On the published package `95ec7abfa3e3` (browser `6781f90ed96d`),
a physical Pi 5 V3D fixture opened Appearance from the short
landscape toolbelt via More. Changing the accessible Theme control
to Light updated the world HUD. A complete reload restored Light
in both the control and the HUD, with the same exterior position.
The check used touch emulation for the dock and the semantic
settings control for the theme.

A shared-exterior fixture connected two distinct test identities to
the same world and confirmed mutual presence. The Pi 5 visitor
selected Light through Appearance and recovered it after reloading.
The concurrent visitor stayed on Dark in the same document and
with the same connection before, during and after that reload.
Both browsers used the published package. This is a fixture isolation
check; independently authenticated participant acceptance remains in
[HUD #16](https://github.com/AlterMundi/holodeck/issues/16).

A repeat using the browser bytes selected by protected release
`6666aca875fd` passed with the physical Pi 5 V3D visitor in Normal
and the separate software Chromium visitor in Livianos. Both
identities saw each other in the same exterior. The Pi visitor
opened Appearance through the touch-emulated toolbelt, selected
Light, then fully reloaded. The control and HUD both restored
Light at the same exterior position. The second visitor retained
Dark, its original document and its original connection after
the first rejoined. Both documents loaded the same decoded
client and recorded no browser errors. This is fixture evidence
for per-browser appearance and reload isolation.

The safe-area invalidation gap from [draft #126](https://github.com/AlterMundi/holodeck/pull/126)
still reproduces on `95ec7abfa3e3`. In a Pi 5 Livianos fixture at
667 × 375, a simulated inset change increased the probe width from
24 to 116 CSS px while the dock position and inset read count
stayed unchanged. Changing the viewport width by one pixel then
caused one inset read and moved the dock by 58.5 px horizontally
and 26 px vertically. This exercises a CSS safe-area change without
a viewport resize. It does not measure native mobile browser behavior
or overall frame time.

The existing #126 patch also passed that fixture when carried onto
the current client source in [candidate b42bffa](https://github.com/AlterMundi/holodeck/commit/b42bffa).
The unmodified source rebuilt byte-identically to the published client.
The isolated fixture replaced only the Brotli client. Its dock moved
58 px right and 26 px up at 667 × 375 after one inset read, before
any viewport resize. The read count then remained stable. The client
build and 12 focused tests passed. The complete local suite passed
744 tests with 11 skipped. The same candidate in Normal retained
the outdoor minimap during touch-emulated rotation, suppressed
locomotion while open and returned control without reloading.
[PR #126](https://github.com/AlterMundi/holodeck/pull/126) now carries
the exact tested tree. This is a candidate validation on Pi 5 with touch
emulation. Opus 5.5 High review and release remain open.

### Safe-area rotation with two visitors

A second packed check used `d07ce17` and the decoded SHA-256
`348ca0b8514cf504c3609fb883cf68703dfb600073c3bff0bac8b02c12dfaaa1`
in two authenticated fixture browsers in the same outdoor run.
The Normal Pi 5 V3D touch viewport turned from 667 × 375 to
375 × 667 and back with its map open. The close control stayed
within the portrait viewport, and the player stayed still with
the map open. After closing it, touch moved the player 5.86 m
in the same document. Meanwhile, the separate Livianos Chromium
visitor kept its 820 × 520 viewport, dock bounds, closed map and
document. That visitor could walk while the Pi visitor's map was
open. Phone rotation and independent production sign-in remain
unverified.

### Immediate viewport reflow

Opus review found that the initial #126 candidate could return cached canvas
dimensions before the resize observer ran. The corrected head `1661285`
reads the current dimensions before using cached insets. The bearing
threshold, Conversation dock span and cockpit clearance react immediately
to width changes. The inset-only change moved the dock 58 px on Pi 5 V3D
in Livianos at an unchanged 667 × 375 viewport. A Chromium fixture also
swapped the horizontal insets with the same total after an orientation
event and then settled without more inset style reads. The corrected
Normal candidate retained the touch map through both viewport turns and
let a separate Livianos fixture visitor walk while the first stayed still.
The [receiving record](STATUS.md#immediate-hud-viewport-reflow--2026-12-07)
covers the installed version.

#### Safe-area changes at a fixed viewport

The protected browser bytes identified below also passed the inset-only
check in Normal on the physical Pi 5 V3D. At an unchanged 667 × 375,
the fixture widened the CSS inset probe from 24 to 116 px. The
toolbelt moved 58 CSS px right and 26 CSS px up after one computed
style read in each profile. In both cases a subsequent one-pixel
viewport resize still moved the toolbelt and inset reads stopped
once geometry settled. The fixture injects CSS insets in Chromium.
Native browser safe-area reporting remains unverified.

#### Outdoor map rotation in Normal and Livianos

The same two-visitor fixture passed in both graphics profiles using
decoded browser SHA-256
`b48970a107fea481fd7e4c1eeb37162fb7c99d524f3584ae0c644b3347a4661a`
from package `977b0be4ce3a`. Protected release `6666aca875fd` still
selects those browser bytes. The physical Pi 5 V3D browser used touch
and orientation emulation. The concurrent Chromium visitor used
SwiftShader in Livianos.

| Pi 5 profile | Movement while map open | Movement after closing | Concurrent visitor movement |
| --- | ---: | ---: | ---: |
| Normal | 0 m | 5.31 m | 0.92 m |
| Livianos | 0 m | 5.41 m | 0.86 m |

In both runs the close control stayed inside the 375 × 667 portrait
viewport, the map stayed open through the rotation back to landscape,
and closing it returned locomotion without reloading or changing rooms.
The concurrent visitor's map stayed closed and its viewport, dock and
document were stable. Both runs finished without browser errors.
A repeat used an isolated copy of active package `6666aca875fd`.
All 104 payload files matched its installed manifest, including the
newer server bundle. On Pi 5 Livianos the first test visitor stayed
still while its map owned touch, retained its map through both
orientation changes, then moved 5.23 m after closing the map. The
concurrent visitor moved 1.03 m independently while the first map
was open. The fixture recorded no browser errors.

Native phone rotation and independent Home sign-in remain open.

## Room map during renderer recovery

The spatial toolbelt offers Topics during ordinary navigation and at the
worktable. The browser launcher remains available until the toolbelt draws and
when WebGL cannot draw the HUD. Both open the same explorer. A visible map takes
pointer priority and hides Topics in both presentations. A compact suspended
map gives priority back to the foreground panel. The
[receiver record](STATUS.md#spatial-topics-launcher--2026-12-06)
covers the pointer, keyboard and recovery checks.

The room map keeps the same destination selection and map session during
graphics recovery. The spatial HUD continues to draw when one renderer
survives. When both WebGL contexts are lost the existing browser map
takes over, and only that projection offers map controls. An active
destination control keeps its focus through the handoff. The spatial
controls return after their first painted frame. Focus outside the map
belongs to its current owner.

Protected package `a07f694cdaf4` reproduced a room map that stayed open
but invisible during dual loss. Package `82ff4e4dbd19` passed the map
handoff in both graphics profiles on a physical Pi 5 with V3D and a
compact touch-enabled viewport. The checks covered either context
failing first, opening the map during an outage, changing a destination
through the browser map and preserving world focus on recovery. Two
software Chromium fixture identities kept independent destinations in
the same room. The [protected release](STATUS.md#room-map-recovery-during-webgl-loss--2026-12-06)
has the fix. Participant acceptance remains in
[HUD #16](https://github.com/AlterMundi/holodeck/issues/16).

### Topic cabin map after both contexts restore

On an isolated copy of the active package `6666aca875fd`, the
physical Pi 5 V3D fixture in Livianos lost the HUD graphics context
first, then the world graphics context. The marked exit stayed
selected. After the second loss, focus moved to the corresponding
browser map control. Restoring the world and HUD contexts returned
focus to the same control in the spatial map. Recovery initiated
no passage. Pressing Enter on the return control sent one successful
passage request and reached the exterior.

The restoration screenshot still shows the cabin background
without its rendered interior behind the recovered HUD. The map and
return remain usable while the cabin rendering defect stays open.
A repeat captured the rendered cabin before the loss and again
with the restored map closed. The cabin floor, arches and props
were visible before the loss. After closing the restored map,
its scene area was black while the HUD and marked exit still
drew. Reopening the map and returning produced one successful
passage and an exterior scope. The screenshot 1.8 s after
confirming the exterior scope still showed the transition with
the Retry control; the run ended before observing a usable
exterior frame. This distinguishes server-confirmed passage
from a completed visual return.

In a follow-up on the same active package, the first snapshot after
the confirmed passage still showed Retry and a connected world.
After an additional 18-second wait, the passage HUD had closed
without intervention, the Bridge and avatar were visible, and
the document was unchanged. Exactly one passage POST returned 200.
This proves that one fixture run made a visual return after the
slow-state warning. The warning had disappeared before the
planned Retry check, so that control was not used. The frame was
not compared to a matched pre-loss Bridge image.

A third run exercised Retry while the slow-state warning was
still visible. In the active package the passage Retry action
reloads the document. The fixture observed one new navigation
after the click, no repeat passage POST, and the same confirmed
exterior scope. The Bridge, avatar and toolbelt drew again with
the passage prompt closed. This tests the offered recovery
action with an admitted fixture identity. It leaves the
same-document cabin rendering defect open.

The fixture used an admitted test identity and intentional WebGL
context loss. It did not test a production Home sign-in.

#### Bridge appearance after a confirmed return

Two Pi 5 Livianos runs on active package `6666aca875fd` returned
from the same topic cabin to the Bridge. The first returned without
losing either context. The second lost both, restored them, then
used the same exit. Both completed one passage. After the passage
HUD closed, the two captures matched avatar position, camera
position and rotation, and viewport dimensions exactly. The world
clock was not frozen between runs.

The restored scene drew the furniture, canopy and avatar, but
materials were visibly darker. Mean display luma on a starboard
wall crop fell from 27.89 to 8.45 on a 0–255 scale, and a canopy
crop fell from 138.86 to 110.29. The screenshot does not identify
which lighting or material input changed. It confirms that
control recovery, confirmed arrival and visible scene recovery can
all succeed while the appearance differs from the ordinary return.

A repeat fixed the client solar clock at 16:00 UTC on 2026-12-05
for both final captures. Avatar position, camera pose and viewport
again matched exactly. The starboard wall measured 74.78 display
luma without context loss and 16.28 after loss. The window rim
crop measured 82.93 and 22.46, and the canopy measured 196.79 and
145.03. The continuing loss of brightness under the same clock
rules out advancing solar time as an explanation for the measured
difference. The fixture still does not isolate the affected
rendering resource.

A read-only follow-up inspected renderer resources in the same
active package, with the solar clock held fixed. In the ordinary
return, WebGL accepted both the scene environment and sky cube
texture handles, and the three named Bridge materials had cached
programs and texture handles. After dual context restoration,
both environment handles were still present but failed
`gl.isTexture`. The cached programs for Moia Surface, the amber
ribs, and the cyan inlay failed the program validity check, and
their base colour, normal, metalness and roughness maps had no
cached handles in the inspected renderer properties. The sampled
camera shifted by 18 cm between runs, so this check makes no new
pixel comparison. The probe inspects cached renderer ownership
and does not identify every texture bound by the individual draws.

A follow-up sampled the main WebGL renderer after draws using the
three named materials. All 40 observed draws after an ordinary
return had a valid current program matching the cached program.
After dual context restoration, all 40 observed draws also had
a valid current program, but it was different from the invalid
cached program. The active albedo, environment and BRDF lookup
samplers all referenced valid 2D texture handles in the observed
draws. The scene environment and sky cube handles queried
separately still failed the validity check. This distinguishes
invalid cached references from the live draw's bindings. WebGL
handle validity does not establish that the bound textures
contain the intended lighting data.

GPU readback then sampled the active environment texture in the
same isolated Pi 5 Livianos fixture with the same solar time.
The ordinary return bound a half-float RGBA texture. Its first
texel read approximately (1.103, 1.433, 1.602, 1.000). After
dual context restoration, the same sampler bound an unsigned-byte
RGBA texture whose first texel read (0, 0, 0, 0). The other six
probed coordinates also read zero, although the test did not
establish the restored texture dimensions. The scene could
therefore draw with a valid handle while sampling a different
lighting resource. The two runs had different camera positions.
This is a resource readback, not a new frame-parity comparison
or a complete inventory of the restored BRDF lookup.

A final identity check after a recovered return captured the
environment texture already bound for `Moia Surface`. The
probe briefly asked Three.js to bind its empty 2D texture
on the same unit and compared the WebGL object identities.
They matched. The probe restored the previous binding before
drawing continued. The bundled Three.js creates this fallback
as one RGBA unsigned-byte texel containing zeros. This identifies
the observed zero texture as the renderer's placeholder. It does
not determine where the intended environment stopped reaching
the sampler or qualify a scene recovery change.

An isolated Pi 5 Livianos repeat served all 104 verified payloads of
installed release `46931632b8af`. The ordinary and post-loss runs each recorded
one successful passage request on the return to the Bridge. In 40 ordinary draws across Moia
Surface, the amber ribs and cyan inlay, the exposed renderer properties
listed a valid environment texture and matched the active program.
The corresponding draws sampled a half-float texture. In all 40 post-loss
draws the exposed material entries provided neither uniforms nor a matching
program reference.
Every sampled environment binding had a handle accepted by
`gl.isTexture`. The first matched Three.js's empty 2D texture. The client solar time was
fixed in both runs, with about 18 cm between the camera positions.

The instrumented repeat captured the properties getter in the trusted
WebGL restoration event. At the Bridge, all 40 sampled draws used the same
renderer and properties object from that event, with a changed getter.
The restored store's membership check did not find any of the sampled
materials. The map kept its marked exit and focus and the admitted test
identity returned with one confirmed passage. This records a
renderer property mismatch during the Bridge draws in the installed build.
A follow-up on the same installed package intercepted assignments to
that getter from WebGL restoration until the Bridge samples. The first
eight distinct assignments alternated between the avatar instancing
layer's `patchMaterial` and `unpatchMaterial` in the topic cabin. At
those offsets the installed code assigns the getter from a map keyed by
material and then assigns the function saved as `_propertiesGetBase`.
The instrument recorded only the first eight changes and preserved each
assigned value. At the Bridge, the getter differed from the one captured
at restoration, and the first environment binding matched the empty
texture again.

A separate run on the same installed package counted assignments that
changed the getter and kept the latest caller. At the first sampled Moia
Surface `onAfterRender` after settling, the last recorded assignment
was number 3,180, from avatar instancing's `unpatchMaterial` during the
return transition. The assigned getter was the function captured before
the probe induced WebGL loss and differed from the one in the WebGL
restoration event. The sampled environment binding matched Three.js's
empty texture. The map retained its focus and marked exit and the
fixture recorded one successful return passage. The effect of any
repair remains unverified.

A single-variable fixture on the same package replaced assignments of
the pre-loss getter with the one captured at the restoration event.
It passed through assignments of all other getter values. After return, all
40 sampled Bridge draws matched the active program through the exposed
properties and sampled a half-float environment texture. The first Moia
Surface sample no longer matched the empty texture. Its first texel
read approximately (0.729, 0.761, 0.792, 1.000), compared with
(1.103, 1.433, 1.602, 1.000) after the ordinary return at the same solar
time. The exposed properties no longer held either the scene environment
handle or the sky cube handle. Substituting the getter recovered the
material lookup and a nonzero first texel on Moia Surface in this run.
Radiance differed from the ordinary return and image parity remains open. The map kept its focus and marked
exit, with one confirmed passage for the fixture identity. The
substitution was applied only in the isolated browser probe.

A further Pi 5 Livianos fixture kept that getter substitution active and
updated the existing cube render target twice in the same document
after returning to the Bridge. With the procedural sky hidden, the
first sampled Moia Surface texel read zero in all four channels and
none of the seven sampled texels matched the ordinary return. The next
cube camera update ran with the sky visible and matched all seven
half-float texels from the ordinary return at the same solar time.
The paired test used hidden then visible order. A separate recovery run
with only a visible update also matched the seven texels. The probe
restored the sky's prior visibility after each update. The fixture kept
the map's marked exit and focus and made one confirmed return passage.
Camera positions differed across runs. Visual frame parity and
production qualification remain open.

A Pi 5 Livianos comparison on `46931632b8af` captured ordinary return
and recovery using an identical camera position, rotation, projection,
viewport and solar time. The initial attempt pinned position and
rotation only, and the two returned scenes still reported different
projection matrices. The comparison explicitly pinned the ordinary
projection during the recovered capture. The browser probe used the
restored getter and took a screenshot before and after the visible-sky
cube update, both after returning to the Bridge.

Against the ordinary return, whole-frame mean absolute RGB-channel
error on the 0–255 scale fell from 44.88 to 3.85. The wall, canopy
and console crops ended at 1.33, 0.53 and 0.74 respectively.
The share of pixels with at most two levels of error in each RGB
channel was 67.13% across the frame, 73.04% on the wall, 99.52% on the
canopy and 98.87% on the console. Character visibility and poses differ
in the captures. The comparison covers selected surfaces in a fixed view.
In-motion parity and production qualification remain open. The recovery fixture
kept the map's focus and marked exit and confirmed one return passage.

The isolated Pi 5 Livianos browser repeated that comparison over a
scripted camera sweep from −0.30 to +0.30 radians relative to the
center view. Screenshots were taken once the camera reached each of
three matching angles, with position, projection, viewport and solar
time verified equal at the capture poses.
Whole-frame mean absolute RGB-channel errors against the ordinary
return were 45.879, 45.465 and 45.204 before the visible-sky update and
5.177, 5.974 and 5.636 after it, in sweep order. All 40 sampled material
draws on either side of the update reported the restored getter. The
map showed the same mark and focus before loss and after restoration.
The fixture confirmed one return passage. The comparison covers three
poses on the scripted sweep. Frame cadence, player-controlled motion,
the Normal profile and signed-in acceptance remain open for this run.

A Pi 5 V3D repeat used the default Normal profile on the same installed
package. Across the three matched yaw offsets, mean absolute RGB-channel
error against the ordinary return was 49.451–50.346 before the visible-sky
update and 3.780–5.963 afterward. In the ordinary run the drawing buffer
went from ratio 0.70 at 482 × 378 with shadows enabled to ratio 0.55 at
379 × 297 with shadows disabled. The recovered run reported ratio 0.55
at 379 × 297 with shadows enabled in all six captures (three angles
before and after the sky update). At the first angle the ratio differed
and the shadow state matched. At the other two angles the ratio matched
and the shadow state differed.

The installed bundle's pixel budget captures the shadow-map object at
setup. The pinned Three.js renderer creates a fresh shadow-map object on
restoration. That is a candidate explanation for the observed shadow
state. The fixture did not trace writes to either object. Frame cadence
was outside the measurements. The Pi reported 75.2 °C before the
ordinary run and 82.9 °C before the recovered run. Both recorded one
confirmed return passage. The recovered run also showed the same map
focus and marked exit at the before-loss and restored checks.

A follow-up captured the shadow-map object before loss and recorded
assignments to its `enabled` flag after restoration. In the Normal
Bridge fixture, the pixel budget's ordinary sampling path wrote
`false` to the pre-loss object at ratio 0.55. The renderer exposed a
different shadow-map object with shadows enabled. Calling the existing
pixel-ratio setter once added another `false` write to the original
object, with the restored object still enabled. The recorded addresses
resolve to the budget's sampling and ratio-setting paths in the exact
installed bundle. The map focus and marked exit matched at the before-loss
and restored checks. The fixture recorded one successful return passage.

With the camera fixed and the same restored 379 × 297 buffer, a short
on/off/on diagnostic toggled the active shadow map. The median interval
between browser animation-frame callbacks was 41.1, 33.2 and 37.2 ms
respectively over 24 intervals per phase. The Pi read 74.1 °C before
the run and 85.1 °C after it, and the throttle flags changed from
`0xe0000` to `0xe0006`. The result describes one ordered run. A
controlled benchmark, game input and the product repair remain open.

A Pi 5 Livianos fixture exercised the ordinary keyboard walk after
the visible-sky update. The probe removed its fixed camera override
before sending W key-down and key-up through Chromium DevTools. The
game moved the avatar 3.96 m on the horizontal plane and the camera
moved 3.95 m. The fixture stayed in the same document, with no
observed navigation or passage POST during the walk. The Bridge is a
walk-in inside the logical exterior space, which remained selected.
The renderer's WebGL context reported no loss at the final check.
In the first Moia Surface sample after the walk, seven environment
texels matched the post-update values from before the walk. The
post-walk capture shows the avatar inside the furnished Bridge.
This run used a fixture identity, with the getter and sky diagnostics
applied only in its browser. Physical keyboard and signed-in
participant acceptance remain open.

The Normal-profile Pi 5 fixture repeated the W input after releasing
the camera override. It moved the avatar 4.07 m horizontally, with
4.07 m of camera displacement. At the first sample after key-up
(34.8 ms), the avatar and camera were each within 2 cm in 3D distance
of their last position samples.
They stayed within that tolerance through all 49 post-release samples
over about 2 s. The adaptive ratio stayed at 0.55 over those samples.
The first Moia Surface draw sampled after walking matched the
seven texels sampled from one pre-walk draw. The fixture stayed in the same document and
logical exterior space, with no navigation or passage POST during the
walk. This tests game handling of W events sent by Chromium DevTools.
Physical input and independently signed-in visits remain open.

### Outdoor minimap and touch locomotion

On the current package `95ec7abfa3e3` (browser `6781f90ed96d`),
Chromium used physical Pi 5 V3D and a compact touch-emulated viewport.
A touch drag on the movement control moved the avatar before the
exterior minimap opened. The same gesture moved it zero metres
while the map held focus, and a fresh drag moved it again after
closing via the map's spatial control. This passed in Normal and
Livianos. Both runs kept the exterior scope and same browser
document.

The Normal run also rotated the open map from 667 × 375 to 375 × 667
and back. The map stayed open and the portrait close control
remained within the viewport. These fixture checks use emulated
touch and viewport rotation. Physical phone input remains open
in [HUD #16](https://github.com/AlterMundi/holodeck/issues/16).

A follow-up tapped the circular format control on the same published
client in Livianos. The circle persisted after closing and reopening
the map in one document. After a complete reload the map reopened
square, and the format control again offered a circular view.
The exterior scope, map caption for the house, cave and lookout, and
player position were recovered. The measured displacement was under
1 mm. [PR #276](https://github.com/AlterMundi/holodeck/pull/276)
stores this exterior format as a browser-local preference. In the
isolated Pi 5 Livianos candidate, the circular map survived a
complete reload with the same exterior scope and less than 1 mm
of position drift. The client build and 751 local tests passed
with seven skipped. Opus 5.5 High reviewed the source diff.
The [protected release](STATUS.md#minimap-format-persistence--2026-12-07) now serves that exact browser.

A two-visitor repeat used an isolated copy of all 104 payloads
from the active release `46931632b8af`. Both fixture identities
shared the same outdoor run. The Pi 5 V3D browser in Normal kept
its circular map through a full reload. The concurrent Chromium
visitor in Livianos kept its square map open in the original
document and with its original connection. The first browser
returned to within 1 mm of its prior position. This checks
browser-local preference isolation with emulated touch.
Independent Home sign-ins and native phone input remain open.

### Composer focus after the compact map

Chromium ran two 390 × 844 touch-emulated visits with the same input on
the exact Holodeck client `87acc6efb655` and the canonical Conversation
surface `55b3af270e69`. One visit served both pages through a loopback
HTTPS reverse proxy under one origin. The other loaded the world over
loopback HTTP and embedded Conversation from a separate HTTPS origin.
In both, opening the circular map hid the active conversation. Closing
the map revealed that same frame with its draft and backward selection
at offsets 4–12. The frame loaded once in each visit. No message,
attachment, or context preparation was sent.

| Conversation route | Focus while using the map | Focus after closing the map |
| --- | --- | --- |
| Same origin | Map control | Conversation editor |
| Separate origin | Map control | Conversation iframe |

A repeat dispatched a printable key after closing the map. On the
same-origin route the character replaced the retained selection. On the
separate-origin route the draft stayed unchanged until a tap focused the
editor, after which the same key inserted one character. The avatar
stayed in place. Both repeats mounted once and recorded zero original,
attachment, or context requests.

A separate-origin control served both pages through the same HTTPS
listener and proxy, with `localhost` for the world and `127.0.0.1` for
Conversation. Closing the map still required a tap into the editor to
resume typing. The same draft, selection and mounted frame survived.

The same functional check ran on the physical Pi 5 with Broadcom V3D
and touch emulation. In both Normal and Livianos, the same-origin
editor resumed typing immediately and the separate-origin editor
required the tap. All four completed visits kept one frame and the
draft, with no scene movement, browser errors, or sends. The first
separate-origin Normal trial stopped at the 82 °C test cap before
typing. A fresh visit after cooldown completed it. This check measured
input behavior only.

The [Conversation host](../src/shared-conversation-host.mjs) exposes the
child document to `focusWorkspace()` only when the frame's origin, path
and visit match. The separate-origin route can focus the iframe element.
Focusing its editor requires the canonical child. Track that handoff with
[Conversation #18](https://github.com/AlterMundi/holodeck/issues/18).
The tests used synthetic fixtures. A physical keyboard, phone keyboard,
and acceptance with independently signed-in visitors remain unverified.

### Canonical draft through compact map and viewport changes

A Chromium touch fixture on exact Holodeck client `87acc6efb655`
mounted the retained canonical Conversation shell
(`conversation-surface.js` SHA-256 prefix `55b3af270e69`) through
synthetic loopback services. One draft and the backward selection
at character offsets 4–12 survived portrait, landscape, short
portrait, and reopening after dismissing the circular map. The
same iframe loaded once and the same document stayed active. No
message, attachment, or context preparation was sent.

| Active Conversation view | Viewport | Inner iframe height | Composer focused |
| --- | --- | ---: | --- |
| Portrait | 390 × 844 | 280 px | Yes |
| Landscape | 844 × 390 | 225 px | Yes |
| Short portrait | 390 × 408 | 0 px | Yes |
| Short portrait with browser-only CSS candidate | 390 × 408 | 216 px | Yes |
| Short portrait after removing candidate | 390 × 408 | 0 px | Yes |
| Reopened after touching the map and closing it | 390 × 844 | 280 px | No |

In short portrait the compact Conversation panel still reserved space
below it even though no travel lane was present. The browser-only
candidate removed that reservation for compact, shared Conversation
at heights up to 500 px and widths up to 740 px. It applied only without a travel lane
or the keyboard-viewport state. The inner Send button bottom was
188 px, inside the candidate's 216 px iframe. The candidate covered
the dock area in this pose, so the run does not qualify dock hit
targets. Removing the rule reproduced the zero-height iframe. The test shrinks the layout
viewport. It does not exercise a native phone keyboard or prove the
separate visual-viewport handler. The retained draft recovered on
reopening, while focus remained outside the composer. The CSS
candidate was not included in a build or installed.

### Touching the retained composer after the minimap

A loopback Chromium fixture loaded packed Holodeck client `3bb32179245d`
and installed Conversation assets from Gateway `2026.12.07.10`. It
used an HTTPS cross-origin iframe and simulated touch. The fixture
bootstrapped the HTML for a mock Gateway and seeded the initial draft,
focus and selection. At 390 × 844,
844 × 390 and 390 × 408 CSS pixels, the same iframe kept an unsent
draft and backward selection. The circular minimap round trip kept one
iframe load. Conversation reopened at 390 × 408 with a 216 CSS px
iframe. The Send control ended 188 CSS px from the top of the frame.

The editor lacked focus immediately after reopening. A single touch
at the editor's visible coordinates entered the same iframe, focused
the editor and placed the caret. Input inserted one character at that
caret in the existing draft. The tapped point was inside the visible
iframe. No message, file or context-preparation write occurred.

The input used Chromium's touch and text emulation. This covers the
viewport and hit target with an active draft. A native phone keyboard
and an independent signed-in visit remain open in
[HUD #16](https://github.com/AlterMundi/holodeck/issues/16).

#### One send after the compact minimap

On the same archived client and installed Conversation assets, a
separate 390 × 408 touch-emulation fixture tapped Send after returning
from the circular minimap and editing the retained draft. The mock
Gateway held its acknowledgement. The editor kept the draft while
Send was disabled. A second tap during that wait did not produce
another submission.

The mock server received one original containing the exact edited
text. The fixture received one context-preparation call with the same
original ID and handed back one synthetic `holodeck-situation.json`
reference, included in the original. After the mock acknowledgement,
the draft cleared in the same iframe. This verifies touch activation
and acknowledgement in the compact UI. Native admission, real context
contents and the phone keyboard remain to be checked.

#### Draft editing through dual WebGL context loss

A separate Chromium touch-emulation run used archived client
`3bb32179245d`, installed Gateway `2026.12.07.10` assets and local
fixture APIs. The editor kept focus after returning from the compact
minimap at 390 × 408 CSS pixels. The fixture injected loss on the
spatial HUD canvas first, then the world composer renderer canvas,
and restored them in the same order. The browser recorded
all four context events and reported both contexts lost and later
both restored.

The same 216 CSS px Conversation iframe retained focus, draft and
caret across the loss. The fixture inserted one character at that
caret while both contexts were lost. Restoration preserved the edited
draft and caret, and the fixture inserted another character after
restoration without touching the editor again. There was one iframe
load and no submission, file upload or context preparation.

Chromium logged texture upload errors during the run. The evidence
covers editor continuity. World rendering and a native phone keyboard
remain separate receiving checks.

#### Texture upload trace in the restored world

On archived client `3bb32179245d` a SwiftShader repeat armed the
upload trace before the first context restored. For each instrumented call it read
the currently bound texture, the last allocation observed for that
object, and the WebGL error immediately before and after the call.
The trace consumed the error flags. It is a local diagnostic.

The bounded trace recorded forty `texSubImage2D` calls with a nonzero
error code immediately after upload. For thirty-nine calls, the last
observed allocation of the bound texture was 1 × 1 RGBA unsigned-byte.
The other attempted a 64 × 64 upload against a texture whose last
observed allocation was 12 × 12. The rejected data
were all RGBA float arrays. The exact bundle's call sites trace 13
12 × 12 uploads through the skeleton's `boneTexture` uniform. The
other 27 came through the general material-uniform uploader, with sizes
of 64 × 64 and 632 × 632. Their individual uniforms remain unresolved.

The same run recorded nine rejected `texStorage3D` calls with identical
parameters to an earlier successful allocation of the bound object.
Those calls were on the morph-target texture path. The trace records two error patterns at
different call sites. A shared cause remains possible. The same
Conversation iframe remained editable. A repair for the production renderer and
visual verification after restoration remain open.

#### The restored renderer property getter

Two isolated SwiftShader runs on `3bb32179245d` observed the renderer
property getter after its world context restored. The first observed
writer of the exact pre-loss getter was the avatar instancer's
`unpatchMaterial`, called from `onAfterRender`. In the control
run that getter reached the restored store 140 times. In the second
run, a browser-only setter substituted the freshly restored getter
on 150 attempts to assign the exact pre-loss reference. It let other
getter assignments pass through.

| Recorded error after the call | Control | Preserve the fresh getter |
| --- | ---: | ---: |
| Morph-target `texStorage3D` | 9 | 0 |
| Skeleton `boneTexture` upload | 1 | 0 |
| General material-uniform upload | 24 | 27 |

Both runs kept the compact Conversation editor mounted and editable.
The recorded windows differ in length, so the table gives counts
rather than error rates. Preserving the fresh getter removed the
observed duplicate morph allocations from this trace. Rejected
general material uploads persisted, with 64 × 64 and 632 × 632
data targeting textures of other recorded sizes. The browser-only
substitution is diagnostic. World rendering, a production repair and
participant acceptance remain open.

#### Identifying the remaining instanced texture uploads

A further SwiftShader run on `3bb32179245d` retained the fresh
renderer getter using the same browser diagnostic. It identified
failed upload payloads by exact typed-array identity against the
image data in five scene texture fields: `matricesTexture`,
`boneTexture`, `colorsTexture`, `materialColorsTexture` and
`uniformsTexture`. All 29 general-material calls with a nonzero after-call error code
matched one `InstancedMesh2` texture. This trace read one error flag
before each upload, so the after-call codes can include queued errors.

| Source matched by payload identity | Nonzero after-call codes | Last recorded allocation of the bound texture |
| --- | ---: | --- |
| `matricesTexture`, 64 × 64 | 15 | `texStorage2D` RGBA32F at 12 × 12 |
| `boneTexture`, 632 × 632 | 14 | `texImage2D` RGBA16F at 1536 × 2048 |

The installed `@mml-io/3d-web-threejs` 0.28.0 assigns both as shader
uniforms. The recorded stacks for both payloads reached the bundle's
general material-uniform uploader. The earlier direct skeleton upload
had a different stack.
The probe substituted the fresh getter on 160 attempts to reassign
the exact old getter. This identifies the uploads with nonzero after-call codes while the
restored getter is kept. The reason for the mismatched
bindings and the production repair remain open.

#### Resetting the instanced material cache after restoration

Two local SwiftShader runs on `3bb32179245d` first confirmed a warm
cache on the `InstancedMesh2` object with 64 × 64 matrices and 632 × 632
bone data. Both kept the new renderer getter after restoration. The
second also cleared the object's material property maps and cached
base getter on the world-context restore event. Neither changed the
instance buffer or texture data.

The trace drained queued WebGL errors before each instrumented call
and read the next error immediately afterwards. In the warm control,
13 matrix uploads returned `INVALID_VALUE` after the call, with a bound
texture last recorded at 12 × 12. After resetting the cache, all
14 recorded matrix calls that had queued errors were bound to a texture
last recorded at 64 × 64, and none added a fresh error code. The control
still attempted to reassign the exact old getter 140 times. The cache
reset recorded no such assignments. In the control, 24 bone uploads
had a queued error before the call and produced no fresh code.

The per-call drain separates the fresh matrix upload errors in the
control from codes already pending in the renderer. Both runs kept
one Conversation iframe. The fixture inserted text during loss and
after restoration in both runs. A production
repair and rendered-scene verification remain open.

#### Exterior lighting after a matched WebGL restore

Local tests of archived bundle `3bb32179245d` captured the arrival trail
at the same camera and player poses and fixed world time before and after
restoring WebGL.

A receiving readback on 2026-12-07 confirmed that
the protected service was still serving this bundle in package
`f5d253f42e94` (browser revision `6d88ff4b89d2`). The fixture and
installed manifests agreed, and all 104 payload digests matched on both. All
104 payloads of the installed rollback `840222fc38cb` passed digest
verification. The browser tests described here use the local fixture.

In Light mode, the drawing buffer stayed at 374 × 250
on SwiftShader and 250 × 181 on Pi 5 V3D. The Normal-mode SwiftShader pair
was excluded from the pixel comparison because adaptive resolution
changed the drawing buffer from 578 × 387 to 475 × 319.

The mean absolute difference per RGB channel on a 0–255 scale was
22.74 in the sampled grass and 24.05 on the path in all three
SwiftShader runs before any cube rebuild. The probes substituted the
restored renderer getter for the pre-loss getter. Resetting the
instanced-material cache eliminated attempts to reassign the old getter
(70 to zero), with the same differences in the terrain samples. On
Pi 5 the cache-reset arm recorded 22.66 and 24.29 in its own grass and
path crops. The sampled sky pixels matched before and after in every
Light-mode arm.

With the cache reset applied, regenerating the sky environment cube
brought all three sampled crops back to zero difference on both
SwiftShader and Pi 5 V3D. This repeat on Pi 5 held a 374 × 250 drawing
buffer and used the same crop coordinates as SwiftShader. The grass
and path initially differed by 22.62 and 23.92 per channel respectively.
The sky was hidden before and after the cube rebuild.

A separate SwiftShader run rebuilt the cube while leaving the
instanced-material cache intact. It still substituted the restored
renderer getter on 60 old-getter assignments. The grass and path
differences went from 22.74 and 24.05 to 0.61 and 0.57. The two new
runs recorded zero browser page errors. These comparisons cover selected
crops in the local Light-mode fixture.

A Normal-mode repeat on Pi 5 V3D started with a 578 × 387 drawing
buffer on entry. Its ordinary adaptive budget settled at 374 × 250
before the first capture and held there for all three captures with
the shadow pass disabled. The SwiftShader repeat used a test device
scale factor of 0.55 to hold the same buffer, also with the shadow
pass disabled. Both retained the same pose and world time within
each run and recorded zero browser page errors.

After the cache reset but before rebuilding the sky cube, the grass
and path differed by 25.41 and 28.71 mean channel levels on Pi 5 and
25.56 and 28.85 on SwiftShader. After the cube rebuild, only 11
of 31,200 grass RGB channels and 9 of 21,600 path channels differed
on Pi 5, each by one level. SwiftShader had 43 and 4 such differences.
The sky crop had a mean residual of 0.009 on Pi 5 and 0.005 on
SwiftShader after the rebuild. The Normal-mode comparison covers the sampled
adaptive tier with shadows off.

A second controlled Normal-mode comparison forced the shadow pass
on at the same 374 × 250 drawing buffer (test device scale 0.55).
At this tier, the ordinary setting was off on both renderers. All
three capture records from Pi 5 V3D and SwiftShader included an
allocated 1,024 × 1,024 directional shadow map. Camera pose, player
position and the pinned browser clock matched. With the material cache reset already applied, rebuilding
the sky cube brought the mean differences in grass and path below
0.002 RGB levels on both renderers. Every residual channel difference
in those crops was at most one level. The fixtures recorded zero browser page
errors. This comparison checks terrain color recovery with the shadow
flag forced and a shadow map allocated. It does not establish shadow
sampling in those crops or recovery of cast-shadow shapes.

The same forced-shadow fixture used a larger viewport to hold a
561 × 376 buffer on both renderers, 2.26 times the previous
374 × 250 forced-shadow Normal-mode comparison.
On Pi 5 V3D, the post-restore differences in grass and path averaged
25.43 and 28.59 RGB channel levels before the cube rebuild. The rebuilt
grass crop had zero changed channels of 70,200. The path had six
one-level changes of 48,600 channels. SwiftShader recovered both
terrain crops to under 0.001 mean levels. The camera, player position,
pinned clock and buffer matched within each run. This is a
higher-resolution fixture with forced shadows. Production recovery
and natural higher-tier behavior remain open.

#### Shadow controls and the restored renderer

The SwiftShader probe observed Three replace its shadow-map object
during WebGL restoration. The probe forced shadows on at a 374 × 250
buffer, then switched the current object off for a second capture,
before loss and after the combined cache reset and cube rebuild.
The usual grass and path crops had zero pixels that darkened by at
least 15 summed RGB levels with shadows on. Broader regions responded,
but only 10–12% of the union of detected darkened pixels overlapped
before and after recovery in the three sampled regions. The result
does not establish recovery of an individual cast-shadow shape.

A separate SwiftShader run exercised the existing graphics-setting
change handler on the exact selected bundle. Before loss, the
Livianos → Normal → Livianos sequence changed the active renderer's
shadow flag off → on → off. The probe returned to Normal immediately
before loss and recorded shadows enabled. It recorded shadows
disabled after the first restored frames and before the second
selection sequence. During the second sequence, the URL entered and
left Livianos as expected and the original shadow object still
followed off → on → off. The current renderer's shadow flag stayed
off throughout. Camera, player position, pinned clock and the
374 × 250 buffer matched at the pre-loss and post-restore samples.
The fixture recorded zero page errors. Pi 5 V3D repeated the full
settings sequence on the same packed client with a fixed 374 × 250
buffer. It recorded the same old-object off → on → off pattern, the
active object remaining off after recovery, and zero page errors.
Both isolated browser fixtures reproduced Normal failing to enable
shadows. Starting with a replacement map already enabled was tested
only in the source-level model below. The pixel-budget closure
writes the shadow object it captured at installation.

An isolated check of the maintained pixel-budget module modeled
Three replacing the shadow-map object while carrying over its enabled
state. It reproduced both directions. Normal → Livianos reduced the
pixel ratio to 0.55 but left shadows enabled in the replacement
map. Livianos → Normal set the ratio to 1 but left shadows disabled.
In each case the previous object received the intended shadow state.

A follow-up on the same bundle used an in-browser diagnostic to
forward writes to the retired object's shadow-enable flag to the
current object. On Pi 5 V3D and SwiftShader, the Livianos → Normal →
Livianos sequence normally left the active flag off → off → off
after context loss. With the diagnostic it followed off → on → off,
matching the sequence before loss. Each run recorded four forwarded
writes and zero browser page errors. The fixture capped device
density at 0.55, so this checked shadow settings at a fixed buffer
size. It reads the flag immediately after each selection. Rendered
shadow qualification and the production code change remain open.

## Passage artwork during fallback and retry

Pi 5 V3D Chromium fixtures ran the exact installed package
`46931632b8af` in Normal and Livianos. Each used the ordinary exit
from the isolated, archived Matter chamber. The fixture let the server
commit the exterior arrival, then held back its response. The cyan
and brass portal stayed visible under the waiting and retry states.
The first Normal screenshot shows the smaller, left-aligned spatial
status. A later screenshot shows the larger, centered browser
status. The screenshot and DOM observations were sequential and
could straddle the handoff.

Emulating reduced motion during the held passage changed the three
sampled CSS animation names to `none` in both profiles. The browser
presented a single live status element with the waiting or slow-load
message. The slow message and keyboard retry appeared in the browser
lane in both runs, with reduced motion active. The probe explicitly
focused that button. Enter reloaded to the committed exterior with
one passage POST in each run.

This follow-up exercised the fallback retry, without forcing context
loss after it appeared. Native retry and automatic focus transfer
remain outside these runs. The smaller spatial status and the change
in alignment on fallback are still visible in the image comparison.
Participant acceptance with signed-in accounts stays open in
[HUD #16](https://github.com/AlterMundi/holodeck/issues/16).

### Keyboard retry and focus handoff

A Pi 5 V3D repeat used the exact installed browser for
`46931632b8af` in Normal and Livianos, at 860 × 520 CSS pixels
with browser reduced motion enabled. The fixture committed the same
Matter-to-exterior move, held its response, and took no screenshots
during the passage. The spatial Retry control received focus on its
own in both runs, before the first Tab. Tab left focus on Retry.

Normal used Enter on the spatial Retry control. In Livianos, the
fixture forced WebGL context loss on the focused HUD. Focus transferred
to the browser Retry button without a focus call from the probe.
Enter opened a new document before the fixture released the held
response in both runs. A server scope read then confirmed the
exterior. Each run saw one passage POST.

The focus trace records the observed states and does not rule out
a transient drop between samples. These were desktop keyboard
automation runs with fixture identities. Touch, assistive technology,
and production participants remain open in
[HUD #16](https://github.com/AlterMundi/holodeck/issues/16).

### Compact landscape touch retry

The same installed browser was exercised in Normal and Livianos on
Pi 5 V3D using Chromium touch emulation at 667 × 375 CSS pixels. The
fixture opened the passage with E and held the committed move response.
It then issued the retry through a touchscreen tap on the browser
button. The button measured 106.77 × 44 CSS pixels and was fully inside
the visual viewport. The center and four inset corner hit tests
resolved to the button in both runs.

The browser recorded touch pointer-down and pointer-up on that button.
The tap was followed by a new document before release of the held
response. The server still reported the committed exterior with one
passage POST in each run. This covers the browser retry in compact
landscape. Native spatial touch and a physical touchscreen result remain in
[HUD #16](https://github.com/AlterMundi/holodeck/issues/16).

### Portrait touch retry

The runner matched all 104 fixture payloads to the installed manifest
for `46931632b8af`. Both Pi 5 V3D runs checked the decoded client
(`6df387f37785`). The Chromium fixture used a 390 × 844 CSS pixel
viewport with touch emulation and configured reduced motion. It waited
for HTTP 200 from the Matter exit and held that response from the
page. In both traces the slow-load message and retry availability
appeared while the spatial surface was still active. The browser
button became active on the next recorded state without an injected
renderer outage. Its 106.77 × 44 CSS pixel target fit inside the
viewport and passed the center and four inset corner hit tests.

The browser recorded the emulated touch pointer-down, pointer-up, and
click on Retry. A main-frame navigation and the disappearance of the
old document marker confirmed a new document before the held response
was released. The fixture observed one POST to the space travel routes
per run, and a fresh server read confirmed the exterior in both. This
qualifies the browser button in a portrait viewport with fixture
authorization. The spatial HUD hit-tests its rendered button and then
invokes the ordinary Retry action.

### Spatial retry with touch emulation

The runner verified the 104 payload files listed in the installed
`46931632b8af` manifest and checked the decoded client (`6df387f37785`).
In Chromium 154 on a physical Pi 5 with V3D, both Normal and Livianos
showed Retry in the 3D surface at 860 × 520 CSS pixels. Each screenshot
placed the button center at approximately (787, 539) image pixels.
The probe issued an emulated tap at (629.6, 431.2) CSS pixels, using
the 1.25 device pixel ratio.

A document capture listener observed the emulated touch pointer-down
and pointer-up while the spatial surface was active. It then recorded
the HUD's programmatic click on the ordinary Retry button. During the
measured exit, the only POST to `/api/space` or `/api/space/jump` was the
Matter-to-exterior passage triggered by E. The server returned 200 and
the fixture held its response. A main-frame navigation and loss of the
old document marker preceded release of that response. A fresh server
read confirmed the exterior in each run. Physical touchscreen,
assistive technology and independent production sign-ins still need checks in
[HUD #16](https://github.com/AlterMundi/holodeck/issues/16).

### Browser accessibility tree during passage

The Chromium accessibility tree on Pi 5 V3D was sampled inside the
passage with the 104 payload files verified against the installed
`46931632b8af` manifest. At 860 × 520 CSS pixels, Normal and Livianos
both exposed one polite, atomic status with the waiting message and
no Retry button within the passage at that sample. Focus was on the
passage container, which had an empty accessible name. In the slow-load
sample, one status carried the delay message and one button named
`Reintentar` had focus in the spatial surface.

After the probe deliberately lost the HUD WebGL context in Livianos,
Chromium exposed one focused browser button with the same name and one
live status with the delay message. Enter recovered the committed
exterior in both runs, using spatial Retry in Normal and browser Retry
in Livianos. No second POST to the measured space routes was observed.
The samples do not establish live announcements during the passage or
at arrival, or navigation with assistive technology. Those checks remain open in
[HUD #16](https://github.com/AlterMundi/holodeck/issues/16).

### Keyboard focus after retry arrival

The isolated Pi 5 V3D repeat checked the 104 payload files listed in
the installed `46931632b8af` manifest and verified the decoded client
(`6df387f37785`). It sampled the new document before releasing the
held response, then again after the exterior was ready. Normal used
spatial Retry. Livianos used the browser Retry after injected HUD loss.
The DOM active element was the body at both points in each run.
Chromium exposed the focused web area `Holodeck · Plaza de llegada`.

After readiness, the first Tab reached `Minimizar conversación` in both
runs. The installed client gives unmodified Tab a Conversation shortcut
when the world can accept it. These samples record focus after each
keypress with that shortcut enabled.

| Profile | Second Tab | Third Tab | Fourth Tab |
| --- | --- | --- | --- |
| Normal | Unnamed canvas | `Conversación con tu daimon` iframe | Unnamed canvas |
| Livianos | `Ocultar contexto de Holodeck` | Unnamed canvas | `Conversación con tu daimon` iframe |

In both runs all four focus samples were outside the passage. The
samples do not identify whether the two Normal canvas stops refer to
the same element, isolate the cause of the different sequence from the
different retry paths, or verify what a screen reader announces.

#### Identifying the world focus target

A local Chromium/SwiftShader diagnostic checked the 104 payloads in the
installed `46931632b8af` manifest and the decoded client (`6df387f37785`).
In both runs Enter recovered the exterior while the spatial Retry button
had focus. The probe did not inject HUD loss. Conversation was hidden
at readiness, visible after the first Tab, and hidden again after the
second. At that second keypress the world interaction canvas got focus
in each run. It had `tabIndex=-1` and an empty accessible name.

Across six Tab presses, the probe recorded one backend DOM node ID for
all canvas samples within each browser document. Later presses differed.
In Normal, one Tab moved to the context control while Conversation
stayed open. The installed client intercepts unmodified Tab when the
Conversation shortcut applies. The source's close path accounts for this
programmatic canvas focus through `focusWorkspace()` and `focusWorld()`.
The probe sampled the focus result without recording function calls or
identifying the canvas nodes in the earlier Pi 5 runs.

#### World keyboard input after closing Conversation

The loopback fixture used a synthetic actor in one local Chromium
SwiftShader run per graphics profile. The launcher checked all 104
payloads in installed package `46931632b8af` and the fixture checked
the served client digest `6df387f37785`. DevTools and the client's
development hooks supplied the focus and locomotion samples.

With spatial Retry focused, Enter loaded a replacement exterior
document. Focus was on the body at readiness. In both Normal and
Livianos, Tab opened the hidden Conversation panel and a second Tab
closed it and moved focus to the world rendering canvas. That canvas
was focused and the panel hidden at all four samples before,
during and after the held W key. The test did not click or request
pointer lock.

The held-key samples found the Explorer 2.02 m from its starting
point in Normal and 1.41 m in Livianos. The samples were triggered
after at least 1.2 m of movement. Normal moved another 4.2 cm
between post-release samples taken after waits of 1.2 s and a further
0.85 s. Livianos moved less than 1 mm between those samples. Each
run ended in the exterior with one measured space POST during exit
and no additional measured POST while walking. Chromium exposed the
focused canvas with an empty name in both runs. These runs did not
use a hardware GPU, an independent participant or a screen reader.

A Livianos repeat set the test label `Mundo de Holodeck` on the
focused canvas at runtime after the walk. Chromium's accessibility
tree then reported that name for the same backend DOM node, still with
role Canvas and `tabIndex=-1`. At that stage the delivered bundle did not set the label. The
[receiving release](STATUS.md#world-keyboard-focus-name--2026-12-07)
now sets it at canvas initialization. Both candidate profiles reported
the label after closing Conversation, and W moved the Explorer. The Linux reader check follows below. An independently signed-in
visit remains open.

#### Linux accessibility readback after closing Conversation

A local X11 fixture used the exact deployed archive `0158910c1659`,
Chromium 156 with SwiftShader in Livianos, and Orca 48.1 on an isolated
D-Bus session. A synthetic actor used the existing `Minimizar
conversación` button with native Enter. The panel closed, the world
canvas focused, and the automated W input moved the Explorer 1.58 m
before release in the exterior.

Linux AT-SPI reported the focused `canvas` named `Mundo de Holodeck`.
Orca generated `Mundo de Holodeck canvas.` and logged the call to its
Speech Dispatcher backend. Speech Dispatcher was configured with an
ALSA null device. This checks announcement text without listening to
synthesized audio.
The first two-Tab attempt reached the context control on the
second Tab, with the panel still open. The successful check
exercises the explicit minimize button. Independent user input and
other screen-reader/browser combinations remain open.

#### Physical Pi 5 keyboard return

The exact protected package `0158910c1659` was mounted in a
loopback fixture and its 104 payloads were verified. Chromium on
Pi 5 V3D served the same decoded client `87acc6efb655`. Each
profile made a fresh exterior visit with a synthetic actor. Tab
opened Conversation and Enter activated the explicit minimize
button. Chromium's accessibility tree named the focused
canvas `Mundo de Holodeck` in both profiles. The canvas retained
`tabIndex=-1`; W moved the avatar while the panel stayed hidden.

| Profile | Forward displacement before W release | Peak sampled temperature |
| --- | ---: | ---: |
| Livianos | 2.58 m | 73.6 °C |
| Normal | 2.41 m | 77.4 °C |

Both visits ended in the exterior. Horizontal movement between the two
settling samples after releasing W was below 1 mm in both runs.
No thermal limit was active at the sampled times. Historical thermal
flags were already set before both runs. The fixture drove key events through browser automation and did not run a screen reader
on the Pi. The Orca speech result above is from a separate software
fixture. Independent signed-in and handset acceptance remain open.

## Matter worktable during renderer recovery

The active Matter worktable keeps its project, part and cut while graphics
recover. As long as either renderer can draw, the spatial surface stays
active. When both contexts are lost, the browser form takes over the same
worktable state and actions. Its focused control returns to the spatial
surface after paint. A foreground map or dialog keeps its own focus.
The browser form has an explicit exit that works during the outage.

The exact predecessor reproduced a hidden browser form with a selected
part and the spatial cut control focused. The [receiver record](STATUS.md#matter-worktable-recovery--2026-12-06)
tracks the keyboard, touch and two-visitor fixture checks, and remaining
participant acceptance stays in [HUD #16](https://github.com/AlterMundi/holodeck/issues/16).


A two-visitor fixture server used all 104 verified payloads from installed
release `46931632b8af`. Both browsers verified the decoded client bundle
(SHA-256 prefix `6df387f37785`) on their first navigation. The primary
browser ran Chromium with V3D on a physical Pi 5. The peer ran a separate
local Chromium process with SwiftShader and emulated touch, requesting
Livianos. The primary render loop was held while the peer loaded.

With both contexts lost on the Pi, the browser form kept project Alfa,
its selected part and the cut at 64. Arrow Left changed the cut to 63.
On HUD recovery the spatial slider reflected 63 and regained keyboard
focus. The primary identity could leave the table during a second loss.
After the keyboard change the peer still showed project Beta with
collection revision zero. The primary revision was zero after leaving,
and the probe observed no POST to the collection endpoint during
recovery. This repeat covers keyboard recovery. Independent Home
sign-ins and visual recovery of the 3D scene remain open.

## Compact topic explorer

The compact portrait explorer uses an inline topic choice inside the same
spatial explorer. The heading and close action stay in place when the list
expands. The touch scale gives the choice, entries and actions a 44 CSS px
target height. Wide screens keep the existing explorer layout.

Both layouts retain the active catalog page, selection, and authorized room
entry. Camera and movement controls stay outside the compact modal. The
existing browser dialog takes over when the safe viewport cannot fit or the
HUD cannot paint. See the [receiving record](STATUS.md#compact-spatial-topics-explorer--2026-12-06)
and the remaining checks in [HUD #16](https://github.com/AlterMundi/holodeck/issues/16).

## Release availability flag

The top availability flag projects the bootstrap control's confirmed
pressed and disabled state onto one A2UI button. The renderer draws
its label, flag, pressed state and keyboard focus using the dock palette.
The HTML slot reserves the same space before and after handoff and the
status announcement can wrap onto its own row in portrait. The browser
button supplies preboot, modal and graphics recovery interaction.

The A2UI pointer and keyboard paths activate the existing release
controller. It continues to check permission and submit the mutation.
On dual WebGL loss the browser button recovers the focus of the active
spatial flag. The returning spatial surface takes over after paint.
Two controlled browser identities verified the operator path and the
visitor's absence of the flag. At 360 CSS pixels the status line moves
below the flag, whose reserved slot stays in place during recovery.
Chromium at DPR 1.25 exercised canvas click, emulated touch, Enter
and fallback Space, with one request per gesture. The blocked-bundle
fixture exercised the original HTML button before spatial startup.
The exact build repeated the clicked, keyboard and recovery paths on
Pi 5 V3D in Normal and Livianos. The sampled control ink and fill gave
contrast ratios of 12.88:1 in Oscuro and 13.60:1 in Claro in both
profiles. Desktop software captures cover the same flag over the
day and night arrival.
Independent signed-in participant acceptance remains in
[HUD #16](https://github.com/AlterMundi/holodeck/issues/16).

## Passage feedback and recovery

The transition uses the original astral backdrop and a reserved status lane.
The always-mounted Conversation temporarily fits above that lane. Its inline
window placement, iframe and focus are preserved during a normal in-page
arrival. The same retry activation is available on the Three.js surface and
in the DOM. The spatial target must fit the lane and reach 44 CSS pixels in
both dimensions. Short viewports, a smaller visual viewport, and a lost
renderer use the existing browser button. Reduced motion keeps the plate
still. The status describes actual travel and has a live region.

[Package evidence and rollback](STATUS.md#selected-receiving-release)

## Teleport during renderer recovery

The teleport catalog keeps the same destination, favorites, and route
confirmation while one context still draws. If both WebGL contexts fail,
the accessible projection of the existing A2UI catalog becomes visible.
Q and the exposed toolbelt action reopen that same catalog. Touch and keyboard
still select a destination and the server confirms the move. Tab cycles within
Teleport while it is open. After paint, the spatial controls resume using the
saved view preference.

On a cold opening the same catalog can be used while the spatial station
warms. A compact touch opening exposes the accessible controls at a
minimum 44 CSS px until close. It avoids rendering hidden duplicate station
controls. The next opening uses the spatial station once its model is ready.
The reader retains the authenticated catalog and gives headers and body
separate bounded deadlines. The [cold-opening receiver record](STATUS.md#teleport-catalog-on-a-cold-opening--2026-12-06)
tracks the analysis and exact browser checks.

The [protected release](STATUS.md#teleport-recovery-during-webgl-loss--2026-12-06)
records the Pi 5 and independent fixture checks. Participant acceptance remains
in [HUD #16](https://github.com/AlterMundi/holodeck/issues/16).

## Live reduced motion in Teleport

Teleport applies the current browser Reduce Motion preference to the open
station. Its pose settles without moving the focus or destination
selection. A confirmation can travel immediately with reduced motion,
including when the preference changes during the optional travel clip.
Both completion paths consume the same confirmed action. Escape or an
explicit access denial clears the pending action. The server still confirms
travel.

The [protected release](STATUS.md#live-reduced-motion-in-teleport--2026-12-06)
records the physical, cold touch and independent fixture checks.
