# Holodeck playtest iteration

## Starting point

The receiving build `f46d93f436be` (source `f975275`, rollback `2563afe48a8d`) has the toroidal world, one house, wall and roof collision, continuous yaw, sensitivity, double-Space radial flight, a minimap, partial A2UI Matter tools, and canonical web Conversation with a movable, resizable Three.js frame and animated minimize. The pre-change tests reported 296 passes and two skips. Browser checks covered flight, yaw, sensitivity, minimap, Conversation geometry and draft continuity. Those checks do not establish participant or device acceptance for this iteration.

Playtest 285b1415 and its amendments identified soft Three.js text and overlapping controls, requested physical inspection at the worktable and refined Conversation and world controls. Collision request 789201db is part of the regression baseline.

## Reviewed design

Claude Code resolved `fable` to `claude-fable-5-2` and returned three successful reviews at high effort. The first read the implementation. Two initial follow-ups evaluated the expanded HUD scope and the final Three.js presentation requirement. Adopt the independent HUD backing buffer, device-pixel text density, one layout owner, gesture-local browser operations, an exhaustive surface inventory, stable iframe mount, size checks per slice, and one camera mode dispatcher. The user selected Three.js for visible native UI. Generate accessible DOM semantics and native input bridges from the same A2UI state. Deliberately embedded web content retains its web rendering. A loss of all WebGL presentation must remain an explicit release test and reported gap if unresolved.

The receiving bundle has 110,592 bytes available before its 32 MiB cap. Measure the release artifact at each slice. Build candidates using the tracked art from the selected baseline and exclude independent Blender edits.

## Visual direction

Use the [Space Engineers HUD](https://www.spaceengineersgame.com/space-engineers-update-01-179-0-major-new-hud-and-ui/) as an industrial sci-fi reference for compact instrument grouping and visibility over a busy scene. Holodeck's design uses its own shapes, typography and room-driven accents. Keep labels direct, with the same placement and role in each style. Give controls a neutral high-contrast base and use the room accent for focus, selection and progress.

## Closure review

Before closing each deliverable, review its actual implementation with Claude Code Opus 5.5 at high effort, act on actionable findings and rerun the affected receiving checks. Record the result and any concrete blocker.

## Delivery order

1. [Holodeck #16](https://github.com/AlterMundi/holodeck/issues/16) owns an independent Three.js HUD layer with CSS-pixel layout, resolution from device pixels and bounded density. [Proyección #5](https://github.com/AlterMundi/proyeccion/issues/5) owns reusable text raster size, placement, focus, input and catalog behavior. Prove the bottom toolbelt with Conversar, minimap and Matter entry. Compare sharpness to a browser reference at fractional and integer DPR with both graphics presets, test touch reach and pointer lock, and measure startup and frame times against the same device baseline.
2. [Holodeck #18](https://github.com/AlterMundi/holodeck/issues/18) owns the A2UI window system and the native Conversation surround, navigation, minimize, restore and resize. Keep the canonical iframe mounted, share one placement and animation clock, and preserve exact piece context, draft, history, device grants and session. Let Conversation and Matter coexist. [DaimonApp #1022](https://github.com/AlterMundi/DaimonApp/issues/1022) owns the A2UI projection of Conversation internals in the following iteration.
3. [Holodeck #17](https://github.com/AlterMundi/holodeck/issues/17) owns the client-local Matter inspection camera. Snapshot locomotion and camera on entry, use a first-person pose plus bounded orbit, view-plane pan/height, tilt and cursor-anchored physical dolly. Touch pinch uses its centroid. Reuse the room collision/near-plane path and keep explicit part rotation separate. Verify restoration on exit, passage, disconnect and revocation.
4. Cut over all native surfaces by reachable state. Inventory entry and retry, passage/recovery, title and wayfinding, toolbelt and minimap, touch movement, Appearance/video, Matter shelves/archive/table, Conversation shell, Beacon, creation and editing, activity and exhibition, visit navigation, runtime notifications and generated results controls. For each record its state writer, A2UI component, action and test fixture. Give each deliberate web embed an owner and purpose. Detect interactive visible legacy controls with fixture coverage as each surface migrates.
5. Qualify authoritative, bidirectional state/actions, desktop and touch, normal/lightweight performance, two visitors including read-only and revocation, and native/browser boundary cases. Recheck the published torus, cave, house, wall and roof, flight and yaw, rollback, and actual served package. Record participant acceptance separately.

[The shared roadmap](shared-roadmap.md) owns the subsequent Wiggle/camera, activity timeline, work-state replay and avatar work. Holodeck issues #3, #12 and #1 remain the parent experience, house integration and situated Conversation records.

## Packaged shared Matter table check

Run `node tools/browser-matter-shared-check.cjs` with the
[same staging and Playwright variables as the Character check](character-design-room.md#packaged-browser-check).
The loopback runtime uses two temporary identities and two synthetic
CAD resources. It crosses the in-world Matter door in desktop and
touch-landscape contexts and opens the native worktable. The actors
publish revisions in both directions while preserving the desktop's
local cut and camera. The check also covers stale revisions, revoked
edit rights, clearing the selection, Escape at the table, the
return door and denial of room reads after exit.

Archive `2bda53bd2af101f6f63e4d5bdc8d697a0c6ac835aa47085733c7cc31febbdfa8`
passed this check. It retained the desktop's local Alfa at cut 64 when
touch published Beta. The desktop chose to follow Beta and observed
clear revision 3. Evidence includes the two HUD views and the received
HTTP statuses. Protected participant acceptance remains separate.

The current candidate archive `15ed1ac8a65ea448d0abd7f168ce3f2032a6616e050faf1ee293cf014642ccce`
passed the expanded check. In Chromium with DPR 1.5, the automatic desktop
profile rendered a 1,800 × 1,200 HUD over a 660 × 440 world buffer. The
touch profile used DPR 1.25 and rendered a 710 × 400 HUD over a 312 × 176
world buffer. After resizing, the touch HUD was 740 × 430 over a 325 × 189
world buffer. Each HUD covered the exact world CSS rectangle without
intercepting pointer events.

The check forced real WebGL loss of the touch HUD context. The world
canvas remained usable. Keyboard activation of **Compartir** submitted
the expected revision and the second visitor observed it. Restoring the
HUD context repainted the same overlay at the correct density. The desktop
visitor retained its local cut and camera. The shared world still needs the
equivalent signed-in verification.

The renderer's alpha.20 source measured the same glyph bounds on narrow
and wide buttons at DPR 1, 1.5 and 2. Those raster checks complement the
published renderer's hit-rectangle tests and this host-specific framebuffer
check. The candidate itself retains the protected alpha.19 pin.

## Active tabletop lighting candidate

[Holodeck #20](https://github.com/AlterMundi/holodeck/issues/20) tracks this
candidate at source `791d57c`. The orbital workshop shifts its existing
key light toward a warmer side angle when a loaded model is inspected in
tabletop mode. The layered look uses the existing worktable shadow receiver
for an inset cyan edge and a slight spill around the specimen silhouette.
The receiver still respects sectioning and part visibility. Leaving the
table restores the room light. Other room profiles keep their authored setup.

Fable High reviewed the plan. Opus 5.5 High reviewed the diff, including the
profile and room reset, compatible defaults and the final fade correction.
The browser exposed a slow fade under dropped frames because MML provides a
fixed simulation step. The lighting now uses elapsed presentation time.
The effect adds zero lights, draws, render targets or texture samples.

The 80-payload candidate archive is 33,320,960 bytes with SHA-256
`b4095ad308c84313b930e4f665793397645200a50a3d734ada2ac372bc96a900`.
The exact change passed 351 tests with two optional installed-gallery skips.
Packaged Chromium at normal and lightweight settings used the actual loaded
review fixture. It confirmed the inspection light settles at 53 and returns
to 70 on exit, the pad emission goes from full to near zero, and piece
selection, cut, rotation, hide and keyboard focus restoration still work.
The protected production build remains the prior release.

The matched view shows the cyan surface accent and a warmer upper highlight
on the specimen and avatars. The pale test specimen still has visibly hard
shadow edges. Shadow quality, small-screen touch interaction and performance
of the final lighting on physical GPUs remain open.

## Filtered shadows and true tabletop sections

[Holodeck #20](https://github.com/AlterMundi/holodeck/issues/20) tracks
candidate `c20735c`. Packaged Chromium confirmed MML supplied legacy
shadow enum 2 and Three r182 allocated an ordinary nearest-depth texture.
Select the supported PCF mode at both renderer entry points. This keeps the
current 1024² map and increases sampling from one to five comparison taps
for each shadowed directional or spot receiver. Only the inspection key
widens its filter radius from 1 to 2.8. Lightweight still disables dynamic
shadow passes and retains the existing table contact and light effect.

Fable High recommended a per-light radius. Opus 5.5 High identified
missing casters when an uncapped section removes the back faces. The same
part now clips its lit and shadow passes, casts from both sides only while
sectioned, and restores ordinary culling at 100%. Visible surfaces retain their
original front-facing rendering. The depth-only change passed the
follow-up review.

The exact 80-payload archive is 33,320,960 bytes, with SHA-256
`5d38ae522df7188c5e50ab1d40b52f78ee4bd75dbbd4e73b0a99c8d7a4119b5d`.
It passed 351 tests with two optional gallery skips. Desktop Chromium with
software rendering checked the pale specimen at the same camera and 92%
cut, comparison depth sampling, restore to 100%, hide, and keyboard focus
after exit. The touch-emulated lightweight path opened and closed the panel
with taps and kept the contact effect through the same section and restore.
The filtered edge is visible by comparison. A shadow remains
under retained geometry, and the pale specimen still has a high-contrast
lighting range. A two-browser outdoor fixture confirmed crouch, flight and
disconnect reset using the same renderer bytes. The exterior fixture used
lightweight settings and development identities. Production remains on
the prior release. Physical frame time, daylight and sunset quality, and
independently authenticated visitors are open.

## Physical GPU screening for the tabletop release

The candidate `c20735c` and the immediately preceding tabletop candidate
`791d57c` ran in Google Chrome 156 on Legion's RTX 2060 (driver 615.71.09).
The actual WebGL context reported NVIDIA through ANGLE/OpenGL for every
recorded run. A dedicated Chrome profile and loopback-only fixture sessions
kept the production service and the operator's browser outside the test.
Fable High and Opus 5.5 High reviewed the method. Based on the review, the
sun date is fixed without replacing the browser frame clock. WebGL2 GPU
timers are drained without waiting synchronously and discarded on disjoint.
The test used the actual toroidal spawn and the pale specimen with the
worktable section at 92%, using the same camera setup and matching final
camera positions. The fixture did not record orientation and projection
matrices independently. The test exercised the packaged application, including MML and
the actual collection worker, with fixture identities.

The dusk run selects 22:40 UTC on November 25, the sun near the horizon in
the Argentine reference clock. Metrics summarize one short matched run
per arm. GPU median/p95 use 150 complete queries per arm and scene, with
no skipped, disjoint or undrained queries. Frame interval is measured
between consecutive composer calls. This is a release screen on one
desktop adapter, without fixed GPU clocks, independent replication or a
mobile-hardware result.

| Profile and scene | Render buffer | GPU median/p95 ms, baseline → candidate | Frame interval median/p95 ms, baseline → candidate | Draw calls |
| --- | --- | --- | --- | --- |
| Normal, exterior | 1200 × 740 | 2.46/3.59 → 2.61/2.67 | 16.60/20.90 → 16.60/20.50 | 56 → 56 |
| Normal, tabletop | 1200 × 740 | 2.82/5.77 → 3.18/6.24 | 16.60/20.90 → 16.60/20.30 | 61 → 61 |
| Lightweight, exterior | 660 × 407 | 1.36/1.40 → 1.36/2.13 | 16.70/20.10 → 16.60/20.00 | 42 → 42 |
| Lightweight, tabletop | 660 × 407 | 12.69/13.86 → 2.57/2.60 | 16.70/20.40 → 16.60/20.00 | 43 → 43 |

The table's median GPU time rose 0.36 ms at the matched buffer. Frame
interval medians held near one 60 Hz frame in this test. Both lightweight
arms verified dynamic shadows were off, so the anomalous tabletop GPU
difference is unresolved and cannot be attributed to PCF. The first daytime
set also produced both normal captures and completed the two scenes,
though the exterior changed adaptive resolution during the measurement and
that set used an earlier clock shim. Treat it as visual and diagnostic
evidence. The daytime and dusk views both show a rectangular discontinuity
in the sky near the horizon in both builds. Isolate its rendering source
before treating the exterior art as qualified. This also leaves the complete
camera route and two genuinely signed-in visitors outstanding. The second
browser job exited cleanly and its profile and tunnel were retired. The
protected production version stayed at its previous selection during those measurements.

## Toroidal cloud boundary and combined receipt

The physical canvas isolates the former rectangle to cloud density.
Removing the panorama kept the boundary, and removing the clouds removed
it. Explicit interpolation weights and a small floor bias did not resolve
it. An unsigned 32-bit lattice hash eliminated it while keeping the
interpolation, atmospheric lighting and motion. Opus 5.5 High found a
reflection collision in the first XOR variant. The integrated additive
lattice computes each shared corner in exact modular arithmetic, with
explicit high precision and fewer coordinate multiplications.

On Legion at the same dusk pose and 1200 × 740 drawing buffer, the maximum
median adjacent-pixel jump in the previous edge windows fell from 21.33
horizontal and 33.33 vertical to 1.00 and 0.33 in 8-bit RGB component units.
The exact candidate also ran with the cloud clock at 1970 and 3599 seconds
and live animation in normal dusk and lightweight daylight views. These
results cover the original spawn angle, not all sky views, long-duration
motion or mobile GPU compatibility. The cloud distribution changes.

Archive `20726f08a3e037a415d5687b8b1cf23bccc4a177a506996f931cc4e296930978`
contains the verified tabletop candidate and the revised cloud shader.
It differs from `5d38ae522df7` only in the browser bundle and inventory.
The [protected receiving record](STATUS.md#november-25-toroidal-sky-and-worktable-lighting)
records the installed package, compatible rollback and preserved world.

## Multiscale materials and lighting

[Holodeck #20](https://github.com/AlterMundi/holodeck/issues/20) tracks the receiving work. Modern engines layer detail maps and world-aligned sampling, and recommend baking expensive procedural graphs when the result permits it. Randomized tiling is applicable to isotropic signals whose contrast needs to survive a blend. View-dependent stochastic filtering has a different purpose and requires temporal stability the lightweight client cannot assume.

- [Epic detail and world-aligned texturing](https://dev.epicgames.com/documentation/en-us/unreal-engine/texturing-material-functions-in-unreal-engine)
- [Epic utility materials and baking guidance](https://dev.epicgames.com/documentation/en-us/unreal-engine/utility-material-expressions-in-unreal-engine)
- [Deliot, Heitz and Neyret histogram-preserving texture synthesis](https://unity-grenoble.github.io/website/demo/2020/10/16/demo-histogram-preserving-blend-synthesis.html)
- [NVIDIA filtering after shading](https://research.nvidia.com/labs/rtr/publication/pharr2024stochtex/stochtex.pdf)

A focused Claude Code Fable 5.2 High review completed before this implementation. It located the repeated signal in the periodic one-metre detail layer, warned about mip bleed across material-role tiles and about destroying directional grain, and recommended testing decorrelated fine and room-scale domains without additional shipped maps before heavier stochastic synthesis. The first candidate keeps the baked room irradiance, baked structural seams and specular response. It unpacks the existing five grayscale tile cores into an isolated mipmapped texture-array layer per role. Gradient-aware samples add independent fine and coarse variation inside the prior modulation amplitude, with the steel grain direction retained. The existing floor reflection and other appearance variants use their existing paths. Start validation with matched Orbital layered floor, deck and wall/shelf views in normal and lightweight, and measure identical camera motion on each client. Evaluate pattern recurrence and visible silhouette, highlight and contact lighting before proposing the selected look. Claude Code Opus 5.5 High reviewed the actual material diff. It identified cross-grain in the coarse steel band, mid-distance contrast loss and implicit anisotropy changes. The correction keeps both steel bands axis-aligned, restores primary detail weight and preserves the source anisotropy. Runtime canvas readback and projected normal boundaries remain explicit portability checks. The corrected package `1fd0283a0c64` at `d3c42bf` was 33,454,080 bytes, 100,352 bytes under the cap. The exact package rendered Orbital Layered in both modes without a shader error in controlled Chromium. Three paired camera positions and a moving sequence ran in both modes. Software-rendered p95 rose from 349.9 to 383.3 ms in normal mode and from 216.6 to 233.3 ms in lightweight. These are fixture measurements, not hardware frame times. A baseline re-run with the same toolbelt measured software p95 of 333.3 ms in normal and 250 ms in lightweight, against 383.3 and 233.3 ms for the reviewed layered candidate. The mixed result and software timing variance leave the shader budget unresolved on the actual GPU. The benchmark and the visual quality bar remain open before promoting a material. Current live digest readback is still `f46d93f436be`.

The material-gradient follow-up differentiates continuous world position
before choosing the material role or projection plane. At a boundary, a
fragment quad formerly differenced different role scales and could request
a coarser mip. The transformed vector gradients still drive anisotropic
filtering. Uniform rotation and scale reuse one scalar texel footprint for
the band fade. Fable High reviewed both operations and recommended holding
camera and drawing-buffer size constant in comparisons. Opus 5.5 High found
one missing argument in the coarse band. The corrected source passes all
331 active tests, with two existing skips. GLSL compilation was rechecked in
Chromium because source assertions alone cannot prove linking.

The corrected archive `115bb0bf6617` is 33,536,000 bytes. In a first
same-buffer normal-mode SwiftShader sweep, baseline and candidate both
measured 350 ms frame p95 at 268,620 pixels and 38 median draw calls.
Software timer-query p95 was 224.8 versus 245.9 ms. Lightweight at the same
buffer measured 250.0 versus 266.7 ms frame p95 and 142.8 versus 159.2 ms
software timer-query p95. Both lightweight medians were 133.3 ms.
There is no measured performance gain. Use an actual hardware adapter
and a matched run before
promoting this material correction. ITACA exposes SwiftShader and no DRM
graphics device. The comparison therefore records the browser renderer,
WebGL identity, device and render pixel ratios, drawing-buffer area and
draw/triangle counts, and checks whether GPU timer samples are disjoint.
Static comparison now verifies the actual Three.js render camera before
each shot. The earlier close-deck fixture aimed the player orbit camera
above the avatar and produced ceiling shots. The corrected fixture aims at
the floor and shelves explicitly. The three matched lightweight crops
retain SSIM 0.999974 or higher. That is an appearance continuity check and
does not measure seam frequency or prove a physical frame budget.
Normal-mode captures were repeated after the adaptive renderer reached the
same 660 × 407 buffer with extra shadows off on both builds. Floor and deck
crops measured SSIM above 0.99999. The wider shelf crop was 0.96867. Two
static wall and frame crops within it reached 0.99999 or better. Exact
browser captures in both modes reported zero shader errors. Higher
hardware tiers and human visual acceptance remain open.

## Situated Conversation context

[Holodeck #19](https://github.com/AlterMundi/holodeck/issues/19) tracks the semantic projection and baseline policy. The current site bridge retains machine provenance as one immutable file.
The canonical text writer allows text, files and existing presentation
references; its allowlist has no application context receipt. The current
world-action bridge validates the exact file against native admission.
The smaller transport therefore needs a supported canonical association
alongside the existing per-input file route during compatibility rollout. The focused high-effort Fable 5.2 review finished after the broader source-reading review timed out. It identified the distinction between prepared and acknowledged baselines, pose jitter, cumulative deltas, and separate per-input admission. Use the existing canonical receipt authority. Scope the baseline to the writer generation, actor, being, continuing Conversation and authorized world scope. Compare stable room, selection, coarse pose and work state independently of timestamps and request IDs. Acknowledge by retained canonical acceptance and confirmed baseline installation. Reuse exact frozen decisions on retry and require a fresh full snapshot after baseline loss. Enable delta and attachment omission in stages on an explicitly verified compatible receiving path. Treat unchanged, absent context and failed preparation as distinct results and always verify fresh access for a native action.

## Qualification in progress

Source `c82ebfb` introduces a separate transparent Three.js framebuffer for Matter A2UI and positions the entry affordance above the bottom strip and touch controls. The clean-source candidate `649618566fe5` was 33,443,840 bytes, the same archived size as the receiving baseline. The final source builds with 296 passing tests and two skips. Separate controlled desktop and touch sessions opened the table through actual pointer gestures at DPR 1.5 on this exact candidate. The test asserted a native-size HUD backing buffer while the world ran at reduced resolution. A broader on-host two-session trial did not complete, so this evidence covers individual entry and backing resolution only.

The next toolbelt change makes the minimized Conversation and minimap actions and contextual Matter entry part of one bottom A2UI surface. The hidden legacy action handlers still own routing until their panels migrate. Claude Code confirmed `claude-opus-5-5` and returned a high-effort critique of the actual diff. Its findings drove touch-size layout, safe-area wrapping, focus restoration, separation of worktable and Conversation input, and a valid minimize target. A second focused review timed out. After corrections, controlled Chromium passed desktop and touch Matter entry, the minimap action, keyboard focus restoration, and the Conversation fixture's target, drag/resize, minimize/reopen and draft preservation. These checks do not cover every safe-area device, simultaneous visitors, or the Raspberry Pi performance budget.

The captured toolbelt still compresses text horizontally in narrow controls at 1.5 DPR. The receiving evidence and requested reusable capability were posted to Proyección #5. [Proyección PR #6](https://github.com/AlterMundi/proyeccion/pull/6), merged with passing CI, supplies opt-in raster dimensions, measured ellipsis and bounded density for screen-space single-line labels. Opus 5.5 High reviewed the actual change. The correction preserves choice suffixes, the complete accessible label and the currently open menu through density changes, and bounds the raster area. All 16 spatial HUD browser tests passed. The Holodeck candidate pins the reviewed source and uses the layer's actual display ratio for its toolbelt and Matter controls. Multiline and field labels remain to migrate. Continue with density-aware lettering and the native surface cutovers. The legacy world composer still has native HTML. Measure text, frame-time cost and context recovery. Complete desktop/Pi and multi-visitor checks on the selected package before switching the protected release.

## Conversation window qualification

The canonical Conversation iframe stays mounted in a moveable window. The
shared high-density Three.js compositor now renders the frame and A2UI
header, topic navigation, reference removal and resize affordance. The
hidden native buttons and select continue to route the existing Holodeck
actions. Reference removal compares the exact rendered source revision.
The actual shell folds into and restores from the contextual toolbelt.
Restore reveals the same iframe; the motion ends independently of the world
render loop if rendering stops. The window has invisible native pointer and
keyboard grips for drag and resize. The legacy composer remains in scope for
a later native-surface cutover in this iteration.

Opus 5.5 High reviewed the implementation. Its actionable findings led to
independent reference commands, preserved keyboard focus, disabled-topic
handling, usability at short window heights and a bounded animation cleanup.
The browser fixture exposed depth clipping from scaling mesh thickness with
CSS pixel dimensions. The correction preserves catalog depth while sizing the
window in screen pixels. Controlled desktop and touchscreen runs verified drag,
resize, a rendered minimize action, restore, stable iframe and draft, and
viewport clamping. The same tests passed on exact archive `775be6260aa8`
from `e8362e3` (33,454,080 bytes). Hardware and live receiving checks
remain open.

## Map qualification

The toolbelt opens a native Three.js A2UI map for the toroidal exterior or
interior, with painted terrain or projected door/player marks, destination
paging, close/focus restoration and the existing checked return route. The
host keeps the same room-travel authority and validates a drawn destination
against the current scope and exact location. The previous browser map
remains a layout/state adapter and a compatibility presentation outside the
mounted HUD. The bearing badge after the map closes remains in the native
surface inventory.

Opus 5.5 High reviewed the implemented map in the focused run. It identified
a retained raster that could reopen stale and a stale/default heading at a
scope change. The corrections preserve a fresh raster even while the HUD is
suppressed, clear the old viewer and wait for known orientation. Tests cover
stale destination and room events, busy exit and hidden raster painting.
The source suite reported 305 passing tests and two skips. Exact archive
`5f8f9ab14f38` from `3cb6bb4` remained 33,454,080 bytes; controlled Chromium
verified exterior terrain and mesh close, interior destination selection by
keyboard semantics and touch, and launcher focus on exit. The exterior
run also verified sensitivity, pointer lock, continuous yaw and radial flight.
The installed digest remains `f46d93f436be`.

## Matter inspection qualification

The Matter tool enters a local eye-height camera around the worktable. Wheel or
pinch translate toward the selected world point at constant FOV. Right drag
or touch drag orbits, middle or Shift drag pans, Alt drag or arrows tilt, and
WASD plus Q/E translate and change height. Input continues to use the normal
A2UI action path for part rotation and confirmed Collection changes. The
inspection uses the scene collision queries and restores the prior camera
and movement input on exit. Scope also closes on room/permission loss,
opaque visit, conversation or a blocking dialog.

Claude Code Opus 5.5 High reviewed the actual inspection diff. Changes after
review keep the cursor anchor through a pinch, bound dolly speed without
reversing near a surface, align the orbit pivot after off-axis zoom, test
clearance for the near-plane corners and release owned pointer/key capture.
The exact archive `6d064eee1e76` at `a3f0abc` was 33,454,080 bytes.
Receiving Chromium passed eye-height entry, physical mouse-wheel dolly,
independent orbit, prior camera restoration, touch drag and two-finger camera
travel. The same package passed canonical Conversation draft/geometry,
the A2UI minimap, mouse sensitivity, pointer lock, continuous yaw, flight,
wall and ceiling collision, and cave headroom. The source suite reported
300 passes and two skips. The subsequent concise entry label passed its
touch check. The candidate still needs live multi-visitor and hardware
receiving checks.

## Native surface inventory

The combined Character candidate `04e0a57e61d9` retains the
[Proyección alpha.19 pin](https://github.com/AlterMundi/proyeccion/releases/tag/v0.1.0-alpha.19)
of the current Holodeck baseline. Its private archive is exact. A protected
rollout and authenticated visitor acceptance have separate evidence.

| Surface | Presentation and fallback | Authority and receiving check |
| --- | --- | --- |
| Entry and passage | `#world-entry` provides startup, retry and graphics selection before the renderer can draw. `PassageHud` presents travel and the same retry after a world frame is available. The retained passage controls cover failed draws. The direct Character viewer has its own startup retry and graphics-loss status. | The entry and room controllers own admission and travel. Exercise a startup failure, a committed passage retry and an exact Character pose link after recovery. |
| Recovery | `RecoveryHud` presents eligible retained interventions. It hands back to `#recovery-panel` on loss of drawing or usable space. | Use the existing receipt and retry controller. Verify the original ID, its readback and the current recovery scope. |
| Place and movement | `WorldStatusHud` renders location, sound, notices and wide-desktop keyboard help. `WorldMapHud` presents the full map and a read-only compact terrain minimap. `DoorPromptHud` presents bearing and passage actions. The touch stick and vertical buttons take over after a successful draw. | World state owns place and valid destinations. The visitor owns locomotion and device input. Verify map rotation, door reach, motion and return. |
| Toolbelt and settings | The native dock exposes map, Conversation, appearance, video and contextual tools. `SettingsHud` represents the existing settings forms. The browser handles media, fullscreen and available fallback controls. | Local graphics, motion and appearance preferences remain actor- or device-local. Preserve a direct user gesture for fullscreen and audio. |
| Matter and Character tables | `CollectionHud` presents the shelf and archive. `MatterWorktableHud` presents both tables. Project, edition, part and inspection controls accompany shared Matter revisions. Character review uses its own playback, pose, comparison and note actions on the same renderer. | The room and selected catalogs own confirmed effects. The tests cross the doors, open both tables, verify exact shared revisions and keep local camera, time and cutting state independent. |
| Conversation | A native `ConversationChrome` surrounds the mounted canonical web composer. Host header and resize semantics and the legacy form have browser fallbacks. | Canonical Conversation owns message and draft state. The [packaged browser check](../tools/browser-shared-conversation-check.mjs) detects duplicate visible legacy launchers and compose controls while the native surfaces are active. It also tests reflow, focus and submission. |
| Creation and pointing | `CreationHud` presents pointing and eligible light-preview actions while space and input ownership permit. The retained light and signal-garden exercise forms are gated by the exercise setting. The indoor receipt follow-up remains a browser control for visitors with an existing pending intent. | World commands own changes. Keep the exact target and revision, preview locality and any durable receipt. |
| Activity, exhibitions and visiting | `WorldActivityHud` presents the history panel and filters. `VisitHud` presents the scoped exhibition, edition choice and controls around the visited content. Their browser controls support unavailable native presentation. | World history and the resource owner supply the result or exact edition. Verify scopes, focus handoff, returning to the world and restoration of the same visit. |
| Beacon and embedded applications | `BeaconHud` presents the station and viewer surround when it fits. The Beacon viewer has a browser surround fallback. The canonical Conversation iframe, deliberately visited Nexus viewers and the Harmonic Lab payload keep their application-owned presentation. | Host controls own entry, dismiss and return. Embedded applications own their content, data and permissions. Verify authorized origins, retained frames and the departure gesture. |

The published-gait candidate passed the duplicate-control check at the
initial world dock and with Conversation open. Chromium checked five
legacy launchers and the two legacy compose controls across desktop,
portrait and landscape. It used the installed canonical Conversation
assets with fixture identities. Candidate archive
`51d7c26b482435f20b94b1bb0cec1a0882adaa15531d82979bc01feba2314d01`.

The current combined archive
`15ed1ac8a65ea448d0abd7f168ce3f2032a6616e050faf1ee293cf014642ccce`
also passed these checks with the installed canonical Holodeck Conversation
overlay `ecdee68d0610`. Chromium observed one exact original with its
context and user file, one retained frame, seven hidden duplicate controls,
and the same focused draft and selection at desktop, portrait and short
landscape sizes. The fixture used loopback I/O. The shared release still
needs a signed-in round trip.

## Situated context implementation

The Holodeck host and [DaimonApp #1031](https://github.com/AlterMundi/DaimonApp/pull/1031)
now have a browser candidate for independently retained machine receipts.
They negotiate through the existing authorized frame, freeze the choice
per original, and leave the legacy attachment path inspectable across
rollback. The journal-mode ledger stays separate, so an older Holodeck
release can still reopen its own records. A machine receipt remains
distinct from a grant to perform a world action. Fable 5.2 High confirmed
the channel negotiation, reservation retry, and compatibility path.
Opus 5.5 High identified a
same-channel animation reset regression. The corrected host emits silence
on a fresh ready announcement while preserving the negotiated mode.

The real iframe tests with controlled IO exercised both transport modes at
desktop and narrow widths, eight human text attachments, a separate
ordinary voice receipt and uncertain text acknowledgments. An edited
dictation recovered its original UUID and receipt from local storage and
sent only edited text with the two existing evidence files. Existing legacy
bytes remained readable in a separate-host rollback fixture.

The receiving draft now allocates a durable reservation order in the same
SQLite transaction as each new machine receipt. Native text may arrive
before an older recording without changing either receipt's order. Exact
retries keep the number, and upgrades preserve legacy receipts without
assigning them a synthetic order. Fable 5.2 High distinguished reservation
order, world event order and native admission. Opus 5.5 High confirmed the
atomicity and prompted the uniqueness constraint, retry/failure tests and
a compatibility migration fixture. A recreated reservation after expiry
or a restored journal cannot prove the age of the original observation.

The candidate receiver now distinguishes a full snapshot, an unchanged
capture and a delta in the direct native request. It advances the baseline
only on the matching native acceptance. A restart, observed compaction or
unprovable acceptance invalidates the selected baseline without discarding
the reservation floor. An older accepted capture cannot move the latest
baseline back. Routed native tasks keep their full source. Fable 5.2 High
and Opus 5.5 High identified the concurrency, loss and stale-full cases.
The candidate binds the exact payload at admission and marks every delta
against its original. In the controlled native qualification, ordinary
voice and text both preserve their own proof with no context attachment.

The receiving draft now anchors the expiry of new situated reservations
to the Holodeck server capture time. A separate durable clock floor prevents
a swept observation from acquiring a later order after a clock rollback.
Legacy receipts remain readable. Only capture-anchored receipts can
contribute to the native baseline. Opus 5.5 High identified a downgrade
incompatibility in the initial schema change. The final layout preserves
the old two-column order clock and keeps the expiry floor separately.
The previous writer's expiry deletion also retains a capture-anchored
deadline. Confirmed sources continue to read across expiry and restart.

DaimonApp [PR #1031](https://github.com/AlterMundi/DaimonApp/pull/1031)
now includes the owner-local archive (candidate `5bef7f94`). The journal
verifies native acceptance and the exact digest before assigning the
receipt to a separate bounded archive budget. The original bytes,
receipt and digest stay readable in the same private database. Capacity
recovery and a new reservation commit together. Fable 5.2 High reviewed
the design. Opus 5.5 High reviewed the implementation and identified the
capacity errors that remain possible when a binding has no eligible
receipt or its oldest receipt fails verification. The controlled
qualification passed 20 focused tests and the real HTTP and owner
command fixture. A later native input reused the archived baseline.
The selected service still uses the legacy route. Qualification and
activation of the compatible live browser, provider and owner pair
remain open.

The receiving candidate now includes current DaimonApp master `fb5875b8`.
The real Holodeck bridge, canonical HTTP writer, private journal and
isolated native peer exercised full source, unchanged reuse, a pose delta,
archive readback, routed full source and reestablishment after baseline
loss. Separate Chromium checks exercised both receipt and file protocols
in the cross-origin Conversation frame at 1280 and 375 CSS pixels. The
current paired Gateway executable, run in isolated fixture mode, rejects
an unknown receipt and accepts a separate legacy original. None of these
checks changes the production selection.

The current paired bridge has its owned world binding and keeps machine
receipts disabled. Select a compatible native writer and dashboard while
the bridge still advertises the file protocol. Preserve the dashboard's
selected overlay, actor binding and existing native state. Enable the
receipt advertisement only on a verified compatible pair. To roll back,
disable its advertisement first, then restore the dashboard and native
writer while preserving accepted originals and journals. A stale client
with a receipt must recover its exact original through a compatible
receiver. The prior writer refuses unknown receipt fields. It cannot
interpret or retry a journal-backed original as a new legacy capture.

Fable 5.2 High requested explicit receiving refusals. Opus 5.5 High
reviewed those cases and the resulting voice storage guard. The HTTP
test exposed clip staging before the native writer rejected an invalid
receipt. The dashboard now validates the receipt before staging media.
Swapped, wrong-binding and expired proofs leave no new original, native
packet or ASR request. A retained recording can retry its exact receipt,
including after the original reservation deadline. A different receipt for
the same recording does not stage audio. These checks passed with the real
bridge and the candidate in DaimonApp [PR #1031](https://github.com/AlterMundi/DaimonApp/pull/1031).

The optimized receiving artifact is built from `e9af42f3` with locked
all-features dependencies and SHA-256
`e2aeaafed1db0ad5432529cc3032ef7b1169556190bbaf434d0ab4bfa9cb581f`.
The HTTP and bridge fixture passed against those exact bytes. A separate
dedicated Gateway test selected those bytes with the same restored fixture
binding and Telegram disabled. An isolated two-version fixture reattached
active, paused and blocked native work from the current predecessor to this
candidate without a new turn, goal mutation or journal replay. The paired
production Gateway still has an active native session. Its live collector
handoff remains open.

The selected Home Interaction reverse-proxy route was read from the serving
Caddy configuration and exercised in a loopback copy with a disposable
upstream. It preserved the exact `X-Machine-Source` value, request body and
Interaction prefix and stripped a spoofed actor header. The live HTTPS voice
route refused an anonymous request with HTTP 403. Authenticated ingress and
receipt readback through the selected Home and Gateway pair remain open.

The Telecodex receiver check found four active physical turns with journal
correlation. It also found that the master-based candidate lacks installed
Nexus owner commands and `owner-action`. The installed profile has Nexus
configured. The exact receiving branch is `receiving/itaca-claude-private-foreground`
at `78fa4109`. A read-only merge preflight found real conflicts in the native
and web paths. Compose the receipt delta over the effective receiving source
and each selected web overlay. Recheck the preserved owner commands and
current profile before selector changes. The previously qualified candidate
remains useful isolated evidence and was left unselected.

The original Holodeck codec prototype defined a planner and reducer for full,
delta and unchanged situations. The projection keeps distinct object, station,
visit and piece selections, coarse client-reported position and a bounded
summary of canonical work events. Capture timestamps, connection identifiers
and derived work cursors are excluded from comparison. A receiver-selected lane
scopes baselines to the current actor, being, world, room and writer generation.
At that stage, only the codec contract and the full-attachment transport had
been exercised. The current receiving evidence is recorded above.

Claude Code Opus 5.5 High reviewed the code twice. The corrections add monotonic
receiving order and a retained order floor, keep full recovery from the exact
frozen projection, preserve unavailable collections and distinguish workstation
selection. Six tests cover unchanged transport noise, pose, work and selection
changes, event sanitization, bounded history, scope and generation isolation,
out-of-order delivery and recovery after losing the baseline. The tests exercise
the codec. Live zero-attachment delivery is still open under
[Holodeck #19](https://github.com/AlterMundi/holodeck/issues/19).

A later Fable High review found that a voice capture could arrive after a newer
text had installed its context. The source planner and reducer now allow the
earlier original's authorized frozen full projection without moving the
baseline back. An exact installed packet recovers its acknowledgment. Opus
5.5 High identified the late delta case, contradictory envelope fields and
malformed but correctly hashed state; the corrections request the saved full
packet for that exact original and reject malformed inputs before install.
The receiving contract identifies the shared text/voice retention transaction.
The deployed Conversation still selects the established full-file path.
The draft receiving implementation uses separate receipt and checkpoint proofs.

## Video and Appearance HUD

The shared-world toolbelt presents Video and Appearance as Three.js A2UI
panels. Both use the existing preference writers. Graphics mode and mouse
sensitivity remain client-local, avatar selection uses the paired Home
session, and Matter finishes affect the local view. Fullscreen is invoked
synchronously from the control gesture. Settings own their keyboard focus
and canvas input while open. A denied fullscreen request during Conversation
leaves the draft and display open.

Opus 5.5 High reviewed the implementation in two passes. The changes distinguish
native panels from fallback browser dialogs, keep gestures and focus inside the
visible settings surface, restore the launcher after close, and prevent a
fullscreen failure from taking over an open Conversation. Notices are laid out
above the shared toolbelt, including when it wraps to a second row. The legacy
client path for standalone interiors still uses the browser settings adapter.
The shared-world source is `c208f49`.

Exact archive `17f4ea5c7a28` is 33,464,320 bytes, 90,112 bytes below the
32 MiB ceiling. Controlled Chromium verified keyboard focus containment and
restoration, resolution mode and sensitivity changes, the mesh fullscreen
action on desktop, and a tap on the mesh close control on touch. A forced
fullscreen denial preserved the open Conversation. A second authenticated
fixture visitor retained a separate avatar preference. The Matter room's
selected style applied through the native panel and restyled the HUD.
The source suite passed 311 checks with two skips. The protected service
still selects `f46d93f436be`. Device and live acceptance remain open.

## Marked exit bearing

Closing the interior minimap leaves a Three.js A2UI bearing for its selected
exit. It displays the camera-relative heading and rounded distance, hides
inside the matching threshold or while operating Matter, and clears the exact
selection from its own control. The dismissal is scoped to the current map,
room and selection. Closing the bearing returns focus to the minimap launcher.

Opus 5.5 High identified that suppressing the legacy aid whenever the toolbelt
mounted could leave neither presentation visible after a failed HUD render.
The correction ties the legacy suppression to actual native bounds and keeps
modal and worktable suppression explicit. A second Opus 5.5 High pass prompted
clearing presentation on render and context failure, holding the browser
fallback at very narrow widths, carrying focus into the HUD when it replaces
the fallback, and invalidating actions when the target changes. Unit tests
cover heading changes, reaching the threshold and stale or mismatched
dismissals. Archive `a5e37c15bcb1` of `fff2fca` is 33,464,320 bytes. Controlled Chromium verified
the selected exit, visible bearing, rounded distance, mesh dismissal by mouse
and touch, cleared navigation, and return focus in the exact package. A real
WebGL overlay context loss released legacy suppression and the bearing was
then redrawn and dismissed through the world canvas. This test lost the
overlay context only. The source suite passed 312 tests, with two skips.
Live remains `f46d93f436be`.

## Physical doorway prompt

The live-world HUD uses the existing proximity-scoped passage controller
for its doorway button and the E shortcut. Door offers carry the current
space and a distinct revision. The owner checks that offer again after the
visit gate and requests the same native passage API as the browser fallback.
The touch button sits above the joystick and jump zones.

Two Opus 5.5 High reviews identified window and input races. The corrections
recheck open overlays before travel, transfer focus when the HUD returns to
the fallback, and reject a press if the offered door changed. In the native
HUD, creating a new control for a new offer also invalidates the in-flight
pointer target. The qualification checks captured the server's exact move
responses for Matter → exterior by mesh and exterior → Matter by E.

Archive `f722fd13a1eb` at `6d12af3` is 33,464,320 bytes. Exact-package
Chromium confirmed the request and resulting room in both directions.
Desktop used mouse and E in both normal and lightweight graphics. The
touchscreen fixture crossed both directions by tap in lightweight. The
suite passed 313 tests with two skips, including stale proximity, overlay,
held Space and stale pointer regressions. Live remains `f46d93f436be`.

## Matter collection HUD

The shelf uses the current project and edition references to select an
edition, open the canonical 3D Viewer or place it on the worktable. The
archive uses the same rotating catalog and authorized return writer as before.
Both panels are Three.js A2UI surfaces and use the active room palette.
The mounted HUD takes over from the browser controls after a successful draw.
Distance, the map, settings and worktable operation govern availability.

Two Opus 5.5 High reviews identified focus handoff, blocked Viewer popup
feedback and archive status races. The corrections keep feedback attached to
the selected edition, pause paging during a restore and keep the keyboard
on a reachable control as the catalog changes. The Viewer opens the selected
version with its opener cleared. Stale edition and room actions are rejected.

Exact archive `dec1a4c04be4` at `e0ff3b5` is 33,464,320 bytes. Controlled
Chromium verified mouse and touch activation for the canonical versioned
Viewer, placing a shelf edition on the worktable, paging in the archive and
returning the exact archived edition to the shelf (HTTP 204 and a fresh
catalog read). A second authenticated fixture visitor could open the archive
but did not receive its restore control. The suite passed 314 tests with two
skips. The protected service still selects `f46d93f436be`.

## Place, notices and sound

The main world draws the room heading, location details and status in a
Three.js A2UI header, and draws notices above the contextual toolbelt.
Heading and live announcement semantics remain in the accessibility tree.
Notices wrap by measured text width and retain the browser presentation
where their full content would exceed the HUD space. The header accounts for
safe areas and yields to settings. Sound uses the existing world audio
owner and requires browser activation. When activation cannot be read, the
trusted browser button remains available.

Opus 5.5 High reviewed this in two passes. The corrections preserve headings
and announcements, improve wrapping on narrow screens, expose the mute
control after entering a room with sound already on, and disable the
control during passage. The original standalone interior path retains its
browser controls.

Exact archive `27b6044a6b8d` at `6e38d2e` is 33,464,320 bytes. Chromium
verified the title and subtitle when entering Matter, audio activation and
mute by mouse and touch, and an announced native error notice. The exact
candidate also retained the complete notice at 320 CSS pixels and allowed
muting after a confirmed exterior-to-Matter crossing. The compatibility
probe masked the browser activation API and verified the original trusted
button. The suite passed 314 tests with two skips. Live remains
`f46d93f436be`.


## Proyección playtest deployment

At Nicolás's request, the ongoing iteration has an interim protected
playtest. Source `43c39e0` pins the merged
[Proyección density change](https://github.com/AlterMundi/proyeccion/pull/7)
at `a8e5afc`. The exact 33,464,320-byte build `601108cb255e` booted with a
receiving copy and passed the Chromium mouse and touch status checks and 314
Node tests, with two skips. Live readback matched 78 payloads, the HTTPS
client, worker and health, the receiving configuration and the native run.
Rollback is `f46d93f436be`.

Opus 5.5 High reviewed the pinned diff, which preserves package and lockfile
consistency. It found a narrower-than-square `HudJump` raster distortion and
limits for dense paragraphs. The playtest's touch jump uses the existing MML
control and this release adds no `HudJump` surface. Retain those findings for
the touch-control migration and the multiline cases. Physical-device
acceptance and the rest of the iteration remain open.


### HUD art direction

The November 25 selection contains 13 private image references. All 13
were opened and compared. Nicolás singled out the
[Pageflows cockpit image](https://pageflows.com/resources/wp-content/uploads/2024/08/HUD-Design-Example-1024x576.jpg),
also present in the staged set. Give that example priority in Cabina. The
inward-facing side surfaces, thin stationary top edges and low instrument
cluster establish depth while leaving the world visible. The physical map
and compass references support treating navigation as a tool that opens
on demand. The visor and instrument-panel samples support restrained
edge light and solid material around frequent controls. The inventory
examples keep the 3D object dominant and reveal its details beside it.
The high-contrast and pixel examples show how silhouette and hierarchy
distinguish active controls without requiring additional panels.

The [Dreamstime HUD gallery](https://www.dreamstime.com/illustration/hud-game.html)
adds useful examples of corner brackets, segmented markers and layered panel
borders. Build those details with Holodeck's own geometry, icons and materials.
Use brief motion on open, minimize or confirmed change. Hold text and hit
targets steady after the transition and honor reduced-motion preferences.
Compare the exterior toolbelt and minimap, the Matter inspection and the
open Conversation display in the same views. Keep the toolbelt readable
over bright terrain and the Matter piece clear while it is rotated. Verify
the equivalent organization and touch targets at narrow widths. The staged
images are visual references for this evaluation.

[Nasty Rodent's production guide](https://nastyrodent.com/what-is-hud-in-games/)
informs the per-control specification. The toolbelt and heading stay in the
player's view. The doorway cue follows its actual destination in the world.
The map opens on request, and the worktable's inspection controls stay next
to the selected piece. Record each control's visibility rule, state owner,
safe-area placement and keyboard and touch behavior. Use shape or labels
alongside color for state, and inspect the active and disabled states over
both bright outdoor and dark indoor scenery.

The [Alamy instrument sheet](https://www.alamy.com/hud-touch-user-interface-futuristic-circular-panels-or-bars-and-text-boxes-hud-ui-vector-screen-with-equalizer-scales-and-smart-controls-digital-to-image454041959.html)
uses segmented arcs, fine ticks and a contrasting active sector. Translate
that treatment to the actual bearing and minimap markers. Tick spacing
expresses direction and the highlighted sector follows the selected route.
Use smaller ticks at the Matter section control only for its real cut depth.

The [Coherent Labs FPS kit](https://coherent-labs.com/posts/presentation-of-a-complete-fps-interface-kit/)
shows how a consistent family of modules can serve gameplay, navigation and
settings. Test quiet, translucent surrounds against detailed scenes and a
stronger backing under text. Reuse the same silhouette, focus state and
accent roles between the toolbelt, map and settings. On touch, adapt the
grouping to the available width while preserving the controls and their
input targets.

The additional November 25 visual reference (instruction `77d43c71`)
pairs a fixed minimap and bearing above the main view with a compact
action strip below it and short hints near the relevant target. Use that
division in Cabina and the other looks for actual navigation and Matter
actions. The selected room, worktable controls and current destination
give the design its content. Keep the center available for exploration
and inspection, and show contextual hints only while their action is
available. At touch widths, verify that a displayed map or modal cannot
intercept an unrelated movement gesture or expose an underlying action.


The cockpit preview (`hud-look=cabina`) applies the November 25 visual
reference to actual Holodeck surfaces. The desktop toolbelt recedes from
eye level, the location panel turns inward, and the material housings have
visible depth. The center stays clear. The movable map, worktable and
embedded Conversation display retain front-facing controls. Cabina is
selected at load time and retains the flat arrangement on touch and narrow
viewports.

Fable 5.2 High recommended shared convergence, conservative angles and
solid material housings. Opus 5.5 High identified the crossing depth planes,
projection cache and window evidence gaps. The toolbar now stays behind
floating windows and uses projected launcher bounds. Chromium exercised
physical minimap and worktable clicks, native window drag and resize, plus
Conversation fold, restore and draft retention. The follow-up Opus review
found no remaining code blocker. The protected package matched all 80
installed files and exact HTTPS assets with the world run and access scope
intact. Physical Raspberry Pi performance is still open.


The protected native comparison now opens in Holodeck with an opt-in
`hud-look` query: `orbita`, `umbral`, `pulso`, or `estratos`. The three
views use the gameplay toolbar, an actual Matter project, and the A2UI
Conversation chrome over the canonical web frame. The material meshes follow
the existing A2UI groups and sit outside the hit targets. The chrome pivots
on entry and during toolbelt layout changes, folds on exit, and flashes
along its trim on handled actions. It honors reduced motion. The default room
and HUD settings remain independent of the comparison.

Fable High reviewed the implementation approach and prompted a visible
glass/enamel split and stable accessibility targets. The exact release
passed 319 tests with two skipped. All four looks were captured in controlled
Chromium on the real room and worktable surfaces with an isolated conversation
fixture. The packaged build passed desktop and touch Conversation drag,
resize, minimize and reopen with its draft retained. The selected archive
matched all 80 installed files and the protected HTTPS assets. Physical Pi
performance and the final dark/light selection remain open.


Holodeck owns the surface intent, room look, and interaction state. A2UI
describes controls and actions against the registered Proyección catalog.
Proyección resolves those controls into Three.js visuals and the corresponding
accessible controls. Conversation content continues to use its web renderer
within the display.

The current host can set palette, panel width, child weights, spacing, and
raster density. Panel shape, backplate material, padding, typeface and most
control dimensions are built into the renderer. For independently designed
room and application styles, extend the renderer with a host-selected,
versioned theme. The theme should define type roles, spacing, silhouettes,
borders, material and state styles, and reference locally registered icons.
Use explicit component roles for primary, secondary and chrome actions so
themes can produce distinct treatments without changing the action schema.
Keep hit areas and accessible names stable when visual chrome is reduced.
Leave custom component drawing with the registered renderer. Compare at
desktop and touch sizes, with both orbital and a contrasting room look.

Inspiration from Asphalt is the clarity of primary actions, clean negative
space, expressive typography and quick icon recognition. The Matter room
should retain its own visual language.
See the [A2UI catalog guide](https://a2ui.org/guides/defining-a-catalog/) and
[A2UI theming guide](https://github.com/a2ui-project/a2ui/blob/main/docs/public/guides/theming.md).


### November 25 playtest and next controls

The 52ca23ac4a7e release caps the Conversation minimize glyph at
11 CSS pixels and fades its background plate. The corner resize mark and
pointer target are unchanged. The exterior palette supplies an explicit dark control fill.
The browser fixture exercised drag, resize, minimize, restore, draft retention
and viewport clamping. The focused screenshot was inspected before selection.
Matter defaults to Orbital · layered light. A per-account room preference
survives new sessions, with the embedded Orbital material as load fallback.
The preceding release c2d4434bd2e6 retained Collection rearchiving. Both
selected packages passed protected byte and native world continuity checks.

The human rejected the first HUD comparison and identified Elder Scrolls
Online and Asphalt as the art references. The revised private
[HUD comparison](https://compaii.dmn.homes/view/59b2b33b3e7a4fdcbbefee7bb8d21868?display=work)
offers Meridiano and Impulso on actual toroidal and Matter captures, with
day and night settings, compass interaction, minimap, piece inspection and
a preserved sample Conversation draft. Fable High proposed a quiet edge-based
layout and a separate torus-shaped toolbelt. Opus 5.5 High reviewed the rendered
frames and found competing CTAs, an inert compass, cut framing and mobile focus
issues. The revision separates travel from the toolbelt, gives the part and its
section control priority, aligns the compass with the map indicator and
qualifies pointer and touch at desktop, 390px and 320px. World movement and
piece clipping remain native integration requirements. The mock controls
change the review display. They do not submit actions to the shared world.
The previous comparison remains in private version history.

The next [HUD comparison](https://compaii.dmn.homes/view/59b2b33b3e7a4fdcbbefee7bb8d21868?display=work)
uses the actual Proyección A2UI renderer with a Three.js instrument in each
look. Órbita selects waypoints on a toroidal relief, Umbral brings different
world previews to the foreground through translucent glass, Pulso toggles a
sample's moving scan plane and visible structure, and Estratos changes the
separation of a layered assembly. The art uses the existing Holodeck sky and
room captures. A shared material shell follows the bounds of the native
surface, with a beveled opening, lit rim and a damped deformation that keeps
labels and hit targets fixed. Effects can be disabled and follow the browser's
reduced motion setting initially. No fixture action writes shared world state.

Fable High recommended a strong luminance hierarchy, limited overlap between
translucent layers and tying spring motion to meaningful state. Opus 5.5 High
reviewed the rendered frames and found occluded buttons and focus rings,
undersized touch targets, muted scenery and a stale blending mode on Pulso.
The revised check exercises real canvas hits, keyboard actions, keyboard
adjustment of separation, reduced effects, and all four visual layouts in
Chromium at desktop, 390 and 320 CSS pixels. Hitting a control through
software WebGL leaves physical-device GPU cost open. The shell and four
instrument sources live in `src/hud-material-shell.mjs` and `art/hud-spatial/`.

### Select and ship the game-wide HUD design

The selected concept studies now set the quality bar. The previous
six-look comparison is historical. Compare the next integrated design at
arrival, with the minimap open, inside Matter around an actual part, and
with Conversation open alongside it. The historical `hud-look` previews
remain opt-in for reference.

Carry the selected direction through all native HUD surfaces, overlays,
windows and their opening, closing, focused, disabled and confirmed states.
Build coherent dark and light presets from that direction and retain
personal tuning. Apply the chosen materials, depth, typography, icon
language, spacing and motion consistently. Qualify the selected package
in the real game in bright and dark scenes, on desktop and touch, with
both graphics presets and reduced motion. Confirm the canonical
Conversation display still keeps the draft and its device/session access.
Keep preview URLs opt-in until that selection and qualification.
The [private design comparison](https://compaii.dmn.homes/view/59b2b33b3e7a4fdcbbefee7bb8d21868?display=work)
opens with three new in-engine drafts, Puente, Margen and Anillo, on the
same room and workpiece. Puente uses the Cabina perspective, Margen limits
bezel geometry to working displays, and Anillo uses rounder translucent
frames. Desktop Chromium exercised the actual toolbar, map, Matter entry,
project selection and Conversation display for each. The embedded test
payload shows the framing. Fable High addressed composition and text
contrast. Opus 5.5 High checked the draft geometry and the comparison.
Anillo's initial position encroached on the piece and was moved toward the
edge before its final capture. These are historical visual drafts.
A dedicated design workshop table is a later
project.

Position, size, typography and appearance remain independent from shared application state.
Use one shared positioning interaction for minimap, settings, Collection and
Matter worktable panels. Provide keyboard and touch input, increase hit
areas without increasing icon art, clamp windows on viewport change, and
exercise overlap and dismissal with the Conversation display.

The [Sand3D Nature trail comparison](https://compaii.dmn.homes/view/b1cb2de6ec714bfeab4962cc792c2e41?display=work)
qualifies only a focused patch next to the house. It uses the existing terrain
and ground cover, the same eye-height camera in both runs, and three additional
instance batches for 34 objects. USDA identity and conversion details are in
the evidence folder. SwiftShader measured 68 vs 71 median draw calls and
46,065 vs 77,225 median rendered triangles. Frame pacing varied considerably.
Before wider adoption, measure a culled and reduced-density variant on the
game hardware. Retain the live baseline outside the test.

The selected package 29399a048e35 keeps the room geometry and collection data in place
while changing movement and presentation. Inside the Matter work area the
player flies with the regular movement inputs, stays inside the table bounds
and appears as a small translucent figure to the other people in the room.
The room presence channel carries the active tabletop state for each connected
avatar and serves the current roster to a newly connected viewer. A second authorized browser saw the hologram at entry and after a reload and
saw the original scale and materials return on exit. Foreign connection writes
were rejected and a stale revision could not replace the newer exit. Chromium
reported aborted GLB reads for superseded room views, then loaded the current room.

The exterior uses a solar clock evaluated at Buenos Aires and a generated
space panorama behind the atmosphere. The accessible control surfaces keep
their current actions while minimap and table tools can be moved and resized.
The 3D companion reuses the selected Navegante design. Its mouth tracks the
authenticated Conversation playback signal when that capability is present.
[DaimonApp #1026](https://github.com/AlterMundi/DaimonApp/pull/1026) owns the
sender. CompAII received the exact two web assets on the existing Portability
release, preserving native processes and configuration. Sessions returned 200
with the bound human session and 401 after logout. Chromium exchanged a
synthetic playback level and reset through the two bound origins. Hearing live
speech and seeing the lips move during it still needs a live trial.

## Native Activity panel

The production audit found Activity still used its exterior HTML launcher and
dialog. The cutover is part of [Holodeck #16](https://github.com/AlterMundi/holodeck/issues/16).
The Activity read API and retained timeline stay with the existing world owner.
Fable 5.2 High's focused review recommended one controller for both
presentations, a bounded set of visible choices on narrow screens, a stable
sequence for selection, a fixed action row, and page/revision checks before
applying any action. The native panel uses Proyección's paged choice and
keeps the existing fetch boundary of up to 20 records. It retains the HTML
dialog as the presentation fallback for loss of a usable native frame.

Opus 5.5 High found that the initial native modal could open above the
Conversation or creator forms and send their Enter/Space to an Activity
control. The correction keeps the launcher unavailable during those forms,
rechecks the affordance before opening, isolates the legacy DOM overlays as
inert while Activity owns focus, and routes no external form activation
through the native modal. Close and fallback release that ownership.

The 33,536,000-byte package b3aec1e9b89a passed 316 Node tests with two skips.
Chromium exercised authoritative history pagination, snapshot tabs, Escape
focus restoration, and the external keyboard isolation regression in
lightweight desktop and normal at 390 CSS pixels with an actual emulated tap.
Desktop context loss restored the same current page in the HTML dialog.
The protected package readback preserved the prior run and compatible
fda64cf266b7 rollback. The authenticated hosted browser read Activity with
HTTP 200, opened the native HUD, closed it with Escape and logged out.
Exhibition, result navigation, creator and recovery surfaces remain under
issue #16. The broader goal also still includes device-specific performance
and live context deltas.

## Native exhibitions and visit controls

Exhibitions now share their scoped catalog, search and exact revision selection
with the native HUD. The viewer chrome also uses the HUD. The viewer page
retains its mounted frame, draft and existing close checks when a visitor
temporarily returns to the world or cancels a change of edition. The standalone
interior route still uses its compatible HTML controls.

Fable reviewed component and focus ownership. Opus identified a refresh race
that could replace the selected edition and a mismatched Search submit action.
The implementation rechecks the exact edition and uses the same action for
pointer and keyboard submission. Chromium qualified desktop search,
touch return, draft retention and recovery to HTML on WebGL loss. A second
signed-in fixture actor received only its permitted edition.

## Current release collision regression

The exact deployed Cabina archive `8c485a4c8cfe` passed the controlled
Chromium interior wall and ceiling checks and the toroidal cave flight
headroom check. Recorded limits were 5.822 m wall position and 3.926 m
camera height for that fixture, with a 3.958 m interior capsule peak and
2.279 m of cave flight headroom. This exercised the installed package bytes
with controlled local identities and does not claim physical-device or
multi-visitor performance.

## Passage and startup recovery

The live passage uses a separate Three.js A2UI surface over the existing
backdrop. It waits for the original message delay and replaces the HTML
controls only after a visible draw. The passage owns pointer and keyboard
input while active. Each passage receives a distinct A2UI surface identity.
The existing retry still reads the server-admitted place after reload.
Cold bootstrap, lost WebGL, short viewport and a stale paint use one ordinary
HTML retry. A failed native draw keeps that fallback for the rest of the passage.

Fable High recommended a paint acknowledgment and a timer independent of
animation frames. Opus 5.5 High identified render ordering, inert state,
pointer release and focus handoff. The real browser also caught a reversed
Proyección callback and a duplicate DOM-accessible control on fallback.
The corrected archive `8494a6e66177` exercised a delayed canonical move
and exactly one POST from desktop and touch. The browser returned to the
already committed destination after the native retry, lost context and
paused drawing. A failed client import left a working HTML retry. The
package remains qualified locally and unselected in production.

## Multiline HUD and recovery

The host pins Proyección `6e6facd563a146874476e0ddd6b4e89f2a5f8b02` with
archive integrity in the lockfile. The Matter status and Conversation
reference reserve two lines, including names with composed characters.
The same A2UI layer presents recovery actions. The original held input is
shown only on explicit reveal in the browser. The fallback keeps the
recovery controls available on narrow layouts. Closing tracking requires
separate confirmation and preserves the original without cancelling a
possibly accepted operation.

The exact source build passed 326 tests with two skips. Controlled
Chromium verified A2UI retry, narrow-screen fallback, original and
captured-view identity, reload without resubmission, and a new command
after closing local tracking. These are fixture checks with no native
provider calls. Package `73659b794b51` is 33,515,520 bytes. Actual
authenticated two-visitor acceptance remains open.

## Navegante movement follow-up

After the volumetric avatar reached the live service, Nicolas reported that
the movement still felt stiff. A fresh Opus 5.5 High review identified the
camera-driven follow target, unbounded onset, and cadence/distance mismatch.
The companion now keeps its selected side while the camera turns, ramps
velocity under a speed limit and advances the walk phase by distance. Its
follow frame still tracks the torus gravity frame. A review of the exact diff
caught stale velocity on tab return and a potential repeated catch-up jump at
sprint speed. The revisions reset velocity when visibility returns and use an
acceleration that supports the existing 8 m/s sprint.

Controlled Chromium exercised the same GLB and Three.js controller. A full
standing turn translated the robot by 0 m. The stop trace reached 0 m/s, a
hidden-tab return discarded stale velocity, and jaw movement and reduced
motion passed. The combined archive `e77a4ddbfe87e` is 33,515,520 bytes.
It is staged on the development host. The selected live build still serves the
volumetric model with the previous movement controller. Authored fast
locomotion and hovering, ground contact on slopes and stairs, and video review
of transitions in the real world remain part of the visual acceptance.

## Tabletop companion

### Explicit workpiece pointing

The final 33,454,080-byte archive `41508709635f` contains 80 payloads.
The 362 source tests passed with two optional skips in the Node 24 receiver
runtime. The protected runtime tests use real HTTP and MML sockets to cover
exact current and pinned editions, a recipient without source access, a
recipient leaving during the source read, proof from a different actor or
tab, and replay denial. The table checkpoint and semantic cursor stayed
unchanged through the gesture. Geometry tests cover hidden and clipped
parts, a hollow part, model removal, local rotation and cue expiry. Motion
tests cover the receiving glance, return to base pose and reduced motion.

The same unpacked package ran two independently scoped Chromium fixture actors
against the mounted Matter table on Legion's RTX 2060. One used Normal and the
other Livianos. Both sent the gesture. The receiver saw the small surface
marker on their rotated part while private selection and the shared revision
stayed fixed. The test also exercised denied source access, forged proof and
focus restoration. This was controlled browser and physical-device evidence.
An independent signed-in visit by two people remains to be observed.

### Looking beside the selected piece

Candidate `8f77817` gives the miniature companion a bounded lateral perch
when a visible part has passed pointer dwell or has been selected. It uses
the piece bounds in table coordinates and the current camera direction.
It holds the chosen side while the same part is in focus. The existing
follower still moves gradually. The planar step checks the currently
focused part's expanded bounds before movement and admits escape motion
if a repositioned part already overlaps the miniature. Where there is
no bounded safe step, the companion can look at the piece from its
current side. This is local presentation. It adds no shared state or
authority, and only tests clearance against the current focused part.

The exact archive `0425dd6d7c67` contains 80 payloads in 33,443,840 bytes.
The source suite passed 359 tests with two optional skips. In controlled
Chromium the mounted world opened the Matter table, loaded an actual
collection fixture and aimed the pointer at its exposed upper surface.
The companion turned toward it, shifted about 1.5 cm to the side, stayed
within the tabletop bounds through small pointer movements, then released
its focus when the cursor left the piece. The visual check covers that
one desktop camera and fixture. Chrome on Legion's physical RTX 2060
exercised that same fixture in Normal and Livianos. Both runs moved about
25 cm in table coordinates, held the perch through pointer jitter and
released the look on exit. With reduced motion the companion turned
without translating. This measures behavior at that camera and part.

The rebuilt browser bundle matched the decoded archive byte for byte.
Holodeck selected `0425dd6d7c67` and served the verified browser bundle
over protected HTTPS. Independent authenticated observers still need to
try it with their own avatars and workpiece selections.

Nicolas's selected view showed the companion larger than the human avatar and
opaque while the human was translucent. The companion had a separate .33
factor against the human's .19. Both now use .19 and the same material adapter,
with the ordinary materials restored on exit. The Blender asset adds authored
hover and glide cycles. A selected current object can hold the companion's gaze,
and an exact still-loaded table part can draw it closer within the table bounds.
Those reactions are viewer-local while shared companion state is pending.

Fable High reviewed the architecture and Opus 5.5 High reviewed the diff.
The latter highlighted a possible MML material subclass constructor failure,
which the first two-client browser run reproduced. The final adapter copies
into a base Three.js material and the regression covers an MML-like constructor.
Opus also found the geometric pivot and full-body pitch issues, addressed with
the part bounds center and planar facing.

The staged archive `024474ad3115` is 33,525,760 bytes and the 329-test suite
reported 327 passes and two skips. The exact archive's two-client tabletop
browser check reached the matched scale and transparency, bounded hand-led
flight and return to the prior position. Its final error audit still observed
two asynchronous failed reads for an aborted peer room-art request. The whole
browser run is therefore not a clean pass. A separate controlled Chromium
check passed scale, material restoration, expiring attention and jaw playback.
The actual protected release still serves the previous avatar controller.

## Proyección workspace comparison

The referenced Proyección workspace uses the standard A2UI catalog in a CSS3D
surface. Three.js supplies the perspective transform. The workspace applies its
own 20 px rounded edge, 24 px inner spacing, dark neutral fill and soft shadow.
Holodeck uses the separate `spatial-hud` catalog rendered as native Three.js
geometry with an accessible DOM projection. The protected avatar release pinned
`2717bf90d76c`. Holodeck's candidate incorporates the newer fitted text and
does not inherit the workspace CSS.

Fable High reviewed the selection. The optional `hud-look=taller` candidate
adds a shallow matte surround with a restrained edge to the actual worktable
HUD. It keeps the other surfaces on the current theme. Running Chromium with
the candidate verified the real worktable, flight and return on desktop and
390 CSS pixels with touch emulation. Inspection prompted a narrower surround,
safe-area placement and a shorter narrow-screen exit label. Opus 5.5 High
identified corner overhang and peak-tilt concerns, addressed in the revised
geometry and motion. Wider style application and graphics budget remain open.

## Avatar control and authored movement roadmap

Alt is crouch on the ground. Shift remains descent during flight and swimming.
R also runs, including when a browser reserves Ctrl+W. The fullscreen action
requests the browser's permission to capture W only and releases that capture
on exit. A bare cancelable Ctrl+W event is also handled when the browser
delivers it to the world. Regular-window behavior still depends on the browser.

For the November 25 desktop report in
[#27](https://github.com/AlterMundi/holodeck/issues/27), headed Chromium
156 ran the protected `b4031531fdfd` package with a fixture actor and
granted keyboard-lock permission. The native fullscreen shortcut captured
`KeyW`. A real X11 Ctrl+W chord reached the page and left the tab open.
After Escape, the same chord closed the ordinary tab and left the sentinel
tab open. A separate Normal RTX 2060 fixture flew up and around the house
for roughly one minute without a tab close or WebGL loss, then landed.
It retained at most 160 reported geometries and 24 textures across the 32
flight samples. The participant identified Ctrl+W on desktop. The Redmi
report remains open.

The humanoid rigs use mirrored bone axes. The crouch correction bends about the
body's lateral axis rather than twisting the knee along the bone. The visual
adapter still uses the standing collision capsule. The authored animation pass
must include planted crouch, transitions into and out of run, takeoff and
landing, steady hover and flight, swimming, facial idle variations and speech.
Retarget a canonical humanoid rig with per-avatar rest poses and contact
markers. All four current humanoid GLBs lack facial bones and morph targets.
Add face rigs and test each avatar. Human mouth movement uses an explicitly
enabled microphone signal. The companion's jaw continues to use actual
Conversation playback. Apply the same pose semantics to shared 3D and AR only
after verifying both independently. Close this milestone with transition video,
foot contact on flat ground/slopes, remote presence and reduced-motion tests.

## Room reload and exterior creator

The exact MML browser dependency can report a cancelled room-art fetch as
`TypeError: Failed to fetch`. A scoped Chromium diagnostic observed the
resource's abort signal and zero remaining consumers when this occurred.
Fable High and Opus 5.5 High reviewed the adaptation. It handles that
observed cancellation only for a retired resource, while requests with
live consumers and HTTP or model parse failures remain observable. The
controlled two-client package `ba5f325a0dfd` passed tabletop scale and
transparency, bounded flight, peer reload and position restoration. The
browser captured three cancelled downloads and no page errors.

The exterior light preview and world indication now have a Three.js A2UI
surface. Their visible controls call the existing Room action owners. A
draft belongs to its original run and edition. Accept locks its controls
until a definitive outcome or an explicit close of tracking. An accepted
retained outcome closes only that draft, and an uncertain original can be
retried through the recovery HUD without substituting a new command.
Creator and garden preview ownership are mutually exclusive. The native
surface yields to recovery, settings, map and embedded conversation.

Fable High identified draft mutation, stale edits and overlapping preview
ownership. Opus 5.5 High additionally found recovery precedence, focus and
Escape cases. The revised candidate keeps native recovery available, uses
the existing tracking-close semantics and restores a meaningful focus
target when the active card changes. The playable garden field editor and
production receiving validation remain separate work.

Controlled Chromium verified keyboard Escape and reopening in the native
light preview, choosing Amber, a dropped publish, the draft lock and
explicit retry from the native recovery HUD. The retry kept the exact ID
and command and committed one light. The 331-test suite gave 329 passes
and two skips. The exact Node24 package `883efcd70ed1` is 33,525,760 bytes.
Its standalone shared-world fixture admitted two clients and observed the
same mutation in both. Human-authenticated production acceptance remains
open.

The combined `883efcd70ed1` package also passed the scoped two-browser
tabletop sequence, with four retired GLB requests and zero page errors,
matching .19 figure scale and confirmed return. All 80 archived files
matched the manifest. The operator artifact received the exact archive
under its existing private audience; HTTPS readback matched the full
digest. Cutover completed on the same request after the Home access
authority resumed. The protected service selects `883efcd70ed1` and
rollback `8b3d41a7410a`. Installed inventory, world continuity, and
protected HTTPS readback are recorded in [STATUS](STATUS.md).

## Harmonic Lab station HUD

The nearby Beacon station and embedded lab window now have Three.js A2UI
controls in the live-room client. The station uses the owner's exact object
and revision for both launch and explicit status. The embedded Harmonic Lab
remains the existing authorized web page. The viewer reserves space for the
HUD and uses a narrow input scope. The standalone room retains the HTML
station controls.

Fable High identified the dialog top-layer conflict. Opus 5.5 High identified
the pre-paint input gap, frame focus, and fallback details. The revised
implementation clears held world keys on open, confines keyboard traversal,
and restores the original modal chrome on loss of the HUD context without
replacing the iframe. An Escape from a same-origin iframe returns to the world
unless an inner dialog or composition owns it. The browser owns cross-origin
frame key input.

Archive `52dccaadf135` is 33,536,000 bytes. The exact Chromium fixtures
passed on desktop and at 390 CSS pixels with an actual touchscreen tap.
They exercised one explicit status request, separate-tab launch, iframe
Escape, preserved draft on WebGL loss and a clean close. The lab's network
responses in these checks were controlled fixtures, with zero page errors.
The source suite reported 329 passes and two skips. The protected service
continues to serve the creator release while this package is staged.

## Retiring the light exercise

Light placement and the signal-garden exercise served as an early
authority and shared-state proof. Production Holodeck now selects the
retired mode in the candidate. Existing saved definitions, placed objects,
events and receipts remain loadable. New exterior light and recipe
mutations stop in the shared Room writer. Interior signal and recipe
writes stop in the shared garden writer after exact actor-scoped receipt
lookup. The browser and native surfaces stop advertising the exercise.
The bridge, general room and exhibit authoring, and world pointing remain
independent. Historical test cases opt into the exercise explicitly.

Fable High reviewed the retirement boundary before implementation. Opus
5.5 High reviewed the diff and prompted retained rejection outcomes,
owner revocation, actor-scoped pending receipt access, and explicit native
archive status. The exact package `4e578448c13c` restarts with a retained
garden, hides light tools on desktop and emulated touch and preserves the
minimap. The source suite reported 331 passing tests and two skips.
The exact combined package also passed the Harmonic Lab station and viewer
fixture on desktop and emulated touch, including browser WebGL fallback,
preserved iframe state and clean close. The exact standalone Node24 entry
passed two independent MML visitors, shared bridge state, projected updates
to both and same-original command recovery.

At the initial receiving check the selector was `883efcd70ed1` with
`8b3d41a7410a` as rollback. At the activation check two human participants were connected.
The already-published Harmonic Lab package `52dccaadf135` remains the
operator artifact's current pending version. The combined archive is
locally qualified. The supported archive writer protects both the
artifact's current and immediately previous versions, so prepare a
compatible bounded replacement or use the existing staged cutover after
the visit ends. No production selection or archive retirement occurred in
this pass.

## Terrain minimap

The outdoor minimap samples the same analytic toroidal elevation and trail
functions as locomotion. It shows shaded relief, contours, shoreline,
the actual access anchor for the house, player heading and a 50 m scale.
The native map and fallback draw from the same canvas. A cached 180 m
chart crosses both torus seams and rebuilds only after leaving a 3 m
band. Fable High reviewed sampling and heading. Opus 5.5 High identified
the relief sign, chart hysteresis, context recovery and small-label
issues. The implementation and regressions cover those corrections.

Exact package `2e4121b8de01` passed 334 tests with two skips, plus desktop
and emulated-touch Chromium map open/close with the actual terrain and
house entry. A standalone Node check across 50 warm chart rebuilds measured
3.69 ms median and 6.22 ms p95 on ITACA; these numbers exclude canvas
composition and rendering. The package is staged. Physical GPU and live
selection remain open.

## Ceramic companion and worktable glance

Navegante uses a volumetric authored Blender rig with the selected ceramic,
bronze relief and embroidered cape textures. Opus 5.5 High found the floating
trim, overlaid mouth, excessive double-sided hologram draws and dark bronze.
The revised bezel is one mapped ring with aligned colour/normal repetition.
The speech jaw remains independent. Astra High reviewed the actual turnarounds
and prompted a longer folded cape, a thinner chin and larger plain ivory areas.
The sampled Blender poses had zero cape/limb triangle intersections across 80
frames in calm, walk, hover, glide, joy and uncertain.

Tabletop mouse attention is viewer-local and additive to the existing poses.
It reuses visible worktable hit testing, ignores the companion hologram as
a hover obstruction and applies a bounded glance to each head. Fable High
reviewed local focus and pose ownership. Opus 5.5 High drove the cursor freshness,
occlusion budget, reset and near-vertical changes. The regressions cover
clipped and obstructed models, stale cursor, model changes and restoration of
the base pose. Ordinary click selection keeps its original behavior.

Exact archive `a73f695a9e97` is 33,310,720 bytes, under the 32 MiB receiver
limit. Lossless packing of an existing public figure preserved its decoded
bytes and recovered space for the materials. The exact build passed 337 tests
with two skips. Chromium on the exact Node24 package verified both heads
responding to an actual workpiece and returning toward the sampled no-hover
pose without turning it into a selection. The draw count remained nine.
The draft is staged. Full avatar state transitions and final in-game art
direction remain open. Production and physical GPU qualification
are separate receiving checks.

## Arrival aligned with the existing house entrance

[Holodeck #12](https://github.com/AlterMundi/holodeck/issues/12) tracks
candidate `ac73dcb`. A fresh toroidal arrival with one authorized entrance
now aims the avatar and orbit camera at its existing exterior approach
point. Movement still uses MML input and the existing radial frame. The
input is captured before MML initializes, consumed on first bind, and used
only at the actual spawn. Explicit pose links and visitors without an
entrance retain the ordinary view. There is no new route, access state,
collision geometry or asset.

Fable High identified the need to separate avatar yaw from camera orientation.
The first candidate's sign was wrong in Chromium. Forward input in pinned MML
is azimuth π, and the corrected camera relation uses that convention. Opus
5.5 High reviewed the correction, the first-target behavior and the earlier
capture of the explicit-pose decision. Matched browser captures confirmed the fresh
arrival frames the entrance before any movement input.

In Chrome on the RTX 2060 at the same authored house site, the baseline
placed the door 74.74° off the camera's forward axis and walking forward
increased the approach distance from 4.96 to 8.94 m. With the exact candidate
the door starts 5.81° off-axis. Using W through the existing terrain reduced
the distance to 0.12 m (normal daylight) and 0.18 m (lightweight dusk).
E reached the Matter workshop and a second E returned to the exterior door
without repeating the cold-arrival orientation. The packaged fixture
loaded the real house GLB, authored room graph, orbital Matter art and
existing terrain. A separate SwiftShader fixture verified the same round
trip. Tests with a valid 14-value explicit pose and an authorization-denied
visitor confirmed the new orientation is inapplicable in either case.

The 80-payload candidate archive is 33,320,960 bytes, SHA-256
`1f743ff0cc898d8221abe28c5c6fb61ae7697abdc726666c49c07a6746354e45`,
and passed 351 tests with two gallery skips. The device visits used fixture
identities, with an empty review service stand-in. They verify the door and
room return and do not qualify the protected collection, independent human
visits or mobile hardware. Production remains on `20726f08a3e0`.

## House approach material and planting

The toroidal arrival now has a packed-earth strip with a soft grass verge,
a little reflected night light and authored tufts and wildflowers. It keeps
the original terrain and collision. The cover follows the arc of the ring,
keeps the facade side clear at the selected door, and uses the same flowers
in both rendering profiles. Fable High reviewed the local art direction.
Opus 5.5 High caught the facade and door clearance, flower structure, night
light response and LOD boundaries. The corrections were recaptured with
the house at its actual plot and orientation.

Fixed day and night views and matched walking runs used the same 1.6 m camera
and 1100 × 675 buffer in Chromium with SwiftShader. At the house the art
added two draw calls and 792 median triangles in normal mode or 612 in
lightweight. Software frame times were mixed. At night p95 rose from 183 to
217 ms in normal mode and 150 to 217 ms in lightweight. These short runs
establish a visual and draw-cost comparison. They leave physical frame pacing
open.

Exact archive `7608545f20a1` is 33,310,720 bytes and passed 338 tests
with two skips. The package opened and closed the native map on the real
terrain in controlled Chromium. The release remains staged.

## Physical Sand3D trail comparison

[Holodeck #20](https://github.com/AlterMundi/holodeck/issues/20) tracks the
outdoor art direction. An isolated Three.js comparison reused the current
toroidal ground, cover, atmosphere, terrain worker and the original house
facade at its actual plot and orientation. The 14-instance variant adds
sensitive ferns, feather reed grass and pumice at the trail verges. The
placement nearest the facade was moved back to leave the approach clear.

Chrome 156 reported the physical RTX 2060 as its WebGL renderer. At fixed
daylight and dusk, the fixture rendered the same 150 camera poses four times
in off/on/on/off order. The normal buffer was 1200 × 740 and lightweight
was 660 × 407. The WebGL2 elapsed GPU timer returned all 2,400 samples with
zero disjoint, skipped or undrained queries.

| Fixture profile | GPU median off → on | GPU p95 off → on |
| --- | ---: | ---: |
| Normal daylight | 1.698 → 1.752 ms | 2.332 → 2.389 ms |
| Normal dusk | 1.701 → 1.757 ms | 2.335 → 2.382 ms |
| Lightweight daylight | 0.966 → 1.056 ms | 2.622 → 2.520 ms |
| Lightweight dusk | 1.023 → 1.028 ms | 2.547 → 2.619 ms |

The paired cost was three draws and 12,916 triangles in 1,194 of 1,200
poses. The other six normal-profile pairs included differences in the
background geometry workload. After omitting those pairs and the first
15 frames of each run, the per-repeat median of same-pose GPU differences
was +0.055–0.057 ms in normal and +0.063–0.074 ms in lightweight. The
observed p95 animation frame interval was 16.7 ms in each condition.
Each condition used one ABBA block and two runs per arm. Lightweight
control medians varied by 0.106–0.135 ms between repeats. The cluster
stayed enabled over the measured approach. These short runs screen the visible cluster, leaving distance
culling, full-game rendering, streaming and weaker devices to verify.

The matched day approach and dusk return views show more irregular detail
at the verges while the path and door remain readable. Some individual
clusters still stand out on otherwise bare ground. The house entrance
needs a composed transition from path to threshold before this reads as
a finished exterior. Keep the three meshes available for art iteration
and out of the default package. Compose the near-house grouping and
threshold with the actual facade, then qualify exact package size and
lightweight physical performance before adopting the optional cluster.

Fable High advised matching camera steps and checking GPU cost and the
archive separately. Opus 5.5 High flagged per-run drift, first-frame
effects and tar alignment. The paired analysis above addresses the
first two within this sample. The three GLBs total 306,436 raw bytes,
over the 233,472-byte gross difference between the protected archive
and its ceiling. A standalone Brotli pass at quality 11 produced 84,010
bytes across the three files. Exact size depends on packaging only the
compressed representation and counting inventory, tar headers,
alignment and integration code. The existing asset manifest records
Sandflow and CC-BY-4.0 attribution. Any distribution must carry it
through to the release. Production stays on `20726f08a3e0`.

## Flagstone approach to the authored house

[Holodeck #20](https://github.com/AlterMundi/holodeck/issues/20) now has
candidate `88459ee`. The approach surface flares from the dirt trail
into a textured flagstone landing beneath the existing facade steps.
Grass and wildflowers frame the opening with the same authored planting
in both graphics profiles. The exterior view's permitted entrance
sets the direction and placement. The existing MML threshold,
collision and entry action remain the authoritative route.

Fable High suggested a flared apron and stable, door-aligned paving.
Opus 5.5 High caught a clipped edge and distant paving aliasing. The
patch widened the fade region, softened subpixel joints and placed
the plants in the space between the guest anchor and the facade,
clear of the walking lane.

The corrected client showed the paving meeting the steps on the RTX
2060 in normal daylight and in Chromium with SwiftShader in lightweight
dusk. In both cases a fixture visitor walked to the house, entered Matter
and returned through the same door. The collection used a stand-in.
A clean export of `88459ee` built with the receiver's Node 24.21.0
produced the 33,331,200-byte USTAR
`580c330d8518521504dbbfa602fa1ea69c247be73d46cdb0ae7a11f67c79e912`.
The installed owner validator accepted its 80 payloads. The decoded
client matches the clean build, every packaged art file matches the
protected control, and the server bundles match after normalizing
generated import names. The clean suite passed 352 tests with two skips.
The isolated packaged production entry admitted the fixture actor through
a Home HTTP stand-in, served matching Brotli and identity JavaScript,
refused anonymous and wrong-origin world sockets, and closed the
admitted world socket and denied the API after authority revocation.

On a Raspberry Pi 5 with the Broadcom V3D 7.1.7 renderer, a controlled
visitor walked into Matter and returned to the same door from the
exact archive, at dusk in lightweight. A separate lightweight timed
walk compared the protected archive `20726f08a3e0` and the candidate at
the same fixed pose and heading in ABBA and BAAB order. The 660 × 445
browser viewport rendered a 363 × 244 buffer. Eight 2.35 s runs covered
12.67–12.89 m each. The controls gave 542 intervals and the candidate
538, with a median of 16.7 ms and p95 of 16.8 ms on both. This screens
one route in lightweight only. The physical capture also shows the
entry prompt and dock covering part of the landing at this height,
tracked in [Holodeck #16](https://github.com/AlterMundi/holodeck/issues/16).

One software run failed the immediate camera-heading assertion on
return. The instrumented repeat and the physical route verified
both the return anchor and a distinct return heading.
A protected visitor pair remains open. Production stays on
`20726f08a3e0`. The Sand3D imports remain an optional art trial.

## Short landscape entrance and dock

[Holodeck #16](https://github.com/AlterMundi/holodeck/issues/16) tracks
the doorway prompt and dock on short landscape viewports. At 660 × 445
with five exterior actions, the small prompt occupies its own place at the
left of the dock. The dock keeps its position as proximity changes. On
touch layouts with less spare room, the prompt sits on the left above the
movement input. Touch-capable compact layouts keep the nominal 44 CSS px
interactive height. The compact typography leaves room for the standard
action names and the keyboard shortcut. Longer destinations can ellipsize
on the canvas while the accessible button retains the complete name.

Fable High proposed a fixed one-row arrangement when space permits.
Opus 5.5 High found that an optional look can shift the final dock left
and that layout switches can shorten the touch clearance. The final
placement checks actual available space after the optional shift, uses
the prompt's current layout width and retains the touch clearance.
A resize band avoids repeatedly switching at a boundary.

The default look rendered the complete dock labels on a physical
Raspberry Pi 5 at 660 × 445 in lightweight. A mouse click entered the
Matter room and E returned to the same outside anchor. Chromium with
emulated touch activated the stacked control by tap. The measured
routes each sent one request per crossing. Desktop keyboard action,
the full accessible title of a long destination, and focus through a
short-to-tall resize round trip were checked in controlled Chromium.
The last typography adjustments were made after the Pi run. The
installed owner validator accepted the 33,320,960-byte archive
`873ae82b51f66274a798b3d1daae776fe2e4b8f06aa6cd7497c2df4b76518c72`
from `9dbe660` with 80 inventory payloads. The unpacked archive painted
all six complete labels including the compact E shortcut in controlled
Chromium, with the same single crossing per activation. The controlled
visitor used a stand-in collection. The [protected service selected the
exact archive](STATUS.md#november-25-oriented-arrival-and-compact-hud).
The signed-in visitor pair is still open.

## Airborne turn and bank

[Holodeck #21](https://github.com/AlterMundi/holodeck/issues/21) tracks
candidate `56a472d`. The rendered humanoid heading follows steering with
exponential damping. The previous visible heading is projected into the
current radial plane so banking responds to steering across the torus.
The bank is limited, reduced during descent and at the miniature table,
and cleared when support is confirmed. Reduced motion uses the mixer
heading. Teleports and room or table handoffs reset the visible heading.
The same render binding uses the admitted peer cues. The input, camera,
collision and scoped presence contracts are unchanged.

Fable High flagged false bank from changing radial up. Opus 5.5 High
flagged the moment of contact, reduced motion and the lateral limb axis.
The implementation releases heading and bank at confirmed ground support,
follows heading faster during descent and applies limb-local axes after
the visual yaw correction. Tests exercise both turn signs, heading wrap,
discontinuity, reduced motion on the radial frame and ground release.

The clean Node 24 archive from this source is 33,331,200 bytes,
`c368220490d44947458f231fa1d911614431e6ae949c1c3c3f37a6fd9db04495`,
with 80 payloads. All nonclient payloads match the deployed archive.
The unpacked package completed a 90° keyboard turn, flight exit and
landing in controlled Chromium. In that run the largest observed
rendered step was 27.4°, the bank peaked at 9.1° and the heading and
bank were within 2.9° of their settled values after 421 ms.
On the physical RTX 2060, the exact archive completed the held-key
turn and landed in lightweight and normal graphics. The two 90° turns
showed maximum rendered steps of 15.1° and 15.0°, an 8.5° and 8.6°
peak bank, and 333 ms and 326 ms to settle within 2.9°. These numbers
cover one short controlled local-character run per profile. The
lightweight fixture timed out closing its remote browser context after
recording the landing and passing its checks. Dedicated browser cleanup
was subsequently verified. The clean suite passed 353 tests with two optional skips.
Two distinct fixture identities in separate Chromium processes also
repeated the same 90° turn on dry terrain with radial up about 29° from
world vertical. Both exact archives used the same route and wire pose
traffic. The new archive produced peak banks of 8.5° locally and 9.4°
on the observer, both toward the turn. The control archive
`873ae82b51f6` showed no added bank or visual yaw offset in either view.
The peer saw the actor settle, land and leave, and released its renderer
entry. The verifier reconstructs XYZ base rotations from MML's public
Euler fields before comparing them with the rendered root. Confirmation
with independent signed-in people remains open.

## Humanoid standing idle

[Holodeck #21](https://github.com/AlterMundi/holodeck/issues/21) tracks
candidate `64195e8`. After a brief settled hold, the humanoid adds restrained
breathing, shoulder movement and occasional glances in body-relative axes.
The locomotion mixer retains the pelvis and feet. The upper-body accents
fade as the character walks, crouches or loses ground support. They clear
for reduced motion, a new room or a miniature table handoff. This layer
uses the same grounded animation state for keyboard and touch and evaluates
local support and independent peer state separately.

Fable High reviewed the anchoring and pre-mixer restore. Opus 5.5 High
caught the abrupt idle exit on loss of support. The revised fade composes
after the air and crouch poses, then restores before the locomotion
mixer runs. Regression coverage verifies both supported humanoid rigs
across four skins, including tilted ground, no accumulation, stationary
foot and pelvis transforms, the mixer weight gate, supported-to-unsupported
fade and reduced motion.

The clean Node 24 package contains 80 payloads. The Home package verifier
unpacked all 33,331,200 bytes at
`326890e4486302e90c2beb3a2e7eb30cbda16763330656eea6dfe458f3a7f85c`.
The clean suite passed 354 tests with two optional skips. Controlled
Chromium booted the unpacked package in both graphics profiles. During
standing samples the character root did not translate. The rendered
head and chest moved, walking with W moved the character and the avatar
returned to grounded rest after release. The measured rotations include
the stock mixer.

On the RTX 2060, the exact package ran in normal and lightweight graphics
with a separate Chromium process observing the same actor. Both runs
verified the decoded client digest `78742fa9cadc` against the verified
archive. After the SDK mixer and again after the Holodeck overlay, the
fixture sampled the same actor and frame. The added motion peaked near
5.0° at the head and 1.1° at the chest in both views. Its contribution
was zero in the world positions of both feet and the pelvis. It faded
as walking began and fell below 0.000001 radians in the reduced-motion
control. The observer released the model when the actor left. The normal
run recorded its checks before the CDP disconnect timed out. The corrected
disconnect completed on lightweight, and the dedicated RTX browser exited
cleanly with its disposable profile removed.

These are instrumented pose measurements with two fixture identities.
They do not measure GPU performance, animation phase synchronization
or sign-in with two people. An independent Chromium pair also repeated
the 90° airborne turn with the same archive. Bank peaked at 8.7° locally
and 9.3° remotely, and both views returned to their ground pose. The
[protected deployment](STATUS.md#november-25-humanoid-standing-idle-and-airborne-turns)
selects this archive with `873ae82b51f6` as its code-only rollback.

## Humanoid mouth aperture

[Holodeck #21](https://github.com/AlterMundi/holodeck/issues/21) tracks source
`4f8d192`. The original heads already had an inner upper and lower lip
ring in two face topologies. The pose opens those rings around a jaw pivot,
tapers at the corners and moves the coincident lining vertices with the
face. The complete original compressed geometry, skin and atlases remain
byte-identical inside every derivative. The appended sparse position and
normal targets preserve neutral at weight zero and follow the alternate
wardrobe atlas replacement. This is one aperture control for a measured
audio envelope.

Chromium rendered all four skins at 0, 0.5 and 1 from the front and in
three-quarter view. The largest point displacement was under 20 mm and
coincident positions stayed coincident in all four loaded models. The
clean archive `d9a0b53abdb5` occupies 33,443,840 bytes with 80 payloads.
The exact source passed 355 tests with two optional skips. The packaged
world loaded the named morph at zero, accepted a controlled 0.65 weight,
retained it while moving with W and returned exactly to neutral. That
controlled test uses an assigned weight, without audio or native dispatch.

The original rig-only archive was superseded by the selected consumer package.
The [local microphone candidate](#local-microphone-animation) adds the
consumer. Physical capture, additional facial poses and any authorized
peer voice presentation remain open.

## Local microphone animation

Source `c3a5b84` negotiates the optional signal from
[DaimonApp PR #1035](https://github.com/AlterMundi/DaimonApp/pull/1035).
The host accepts the same framed actor, visit, origin, channel and binding
as the rest of Conversation, with a seven-field envelope and quarter-step
level. Silence eases the jaw closed. Samples expire after 300 ms. The local
render binding clears on hidden, reduced motion, exit from the supported
view or loss of the bound frame. It restores the stock shape before the
mixer and adds no room state or peer presence.

The receiving verifier unpacked archive `8260b7fcf577` with 80 payloads and
33,443,840 bytes. The exact-source suite passed 357 tests with two optional
skips. In Chromium, the exact world package used the actual Conversation
frame and meter scripts from `b1d2fd0b` on a second origin. Chromium's
synthetic capture device played a generated tone and silence. The local
jaw opened to a measured weight of 0.75 and returned to zero after silence,
a stalled publisher, reduced motion and capture stop. A separate Chromium
process with a different fixture identity saw the same actor at weight zero
while the local jaw was open. This is controlled browser/media evidence.
The [protected Holodeck consumer](STATUS.md#november-25-humanoid-mouth-rigs-and-local-microphone-consumer) is selected. CompAII’s [protected web producer](shared-conversation.md#local-avatar-microphone-motion) is also selected. The receiving composition passed the synthetic two-browser fixture. A real signed-in microphone trial remains open.

## Authored flight and swimming poses

The four registered human models share two bind rigs. The flight and swim
poses now retarget against each model's actual inverse binds and blend over
the SDK mixer. Hover, glide, lift, descent, landing and swim have separate
poses. Only the local exterior pilot uses explicit flight state. Shared table
visitors use the existing table state. The local ground contact returns
leg control to the SDK during landing.

Fable High reviewed the transition plan. Opus 5.5 High found residual
stock limb rotations, abrupt lower-body restoration, elbow and knee
hyperextension, and stale state after crossing the table boundary. The
corrections use separate upper and lower blends, bind-relative hinge limits,
and a state reset on a discontinuity. The companion's Blender rig adds
distinct lift and landing clips. It now settles onto its own follow offset
before resuming ground gait and softens an interrupted clip instead of
snapping between edges. The sampled cape check covered 84 poses across
calm, walk, hover, glide, lift and landing, with zero triangle intersections
between the cape and limbs.

Exact archive `5c287af6591d` is 33,320,960 bytes. The pinned package
passed 343 tests with two skips and remains staged. Chromium on Node24
verified exterior take-off, hover, glide, descent to actual ground contact,
and a submerged dive and swim. Two independent test identities at the
table verified the common miniature factor and translucency, bounded
flight, peer reconnect and return to the entry position. A standalone
browser also verified the robot's independent speech jaw, miniature gaze
and return to its follow position. These checks used software rendering
and controlled identities.

The remaining animation work includes the grounded crouch, run and idle
quality passes, complete facial expression and microphone lip sync across
avatars, and independent authenticated visitor and physical GPU validation.

## Instrument glass on the native HUD

The default Three.js toolbelt, room title, topographic map, worktable and
Conversation header share a dark glass backing with a cool rim and short warm
highlights. The room theme can tint the same material. The optical layer is one
quad per visible surface, behind the translucent Proyección backing. It does
not capture the world framebuffer and does not participate in input. Historical
explicit HUD looks retain their existing shell and palette route.

Fable High proposed the single material plane and static reduced-motion
treatment. Opus 5.5 High found a transparent sorting hazard, stale redraws and
shared CSS defaults spilling into other panels. The rear draw order, bounded
pane reuse, matrix/extent invalidation and HUD-specific tokens address those
findings. The renderer's existing focus, controls and mounted Conversation
remain the input and state owners.

Stage `ccb72f15ef10` is 33,320,960 bytes. The exact source passed 344 tests
with two skips, including the material visibility, theme and relayout regression.
Controlled Chromium verified the daylight topographic map and a mounted
Conversation that preserves its draft while moving, resizing and minimizing.
The exact archive also passed the loaded desktop worktable cut by keyboard,
rotation, part visibility and exit-focus checks. The touch-sized capture
keeps the complete exit label and verified tabletop flight and return. The
browser checks use SwiftShader. Physical device performance,
two authenticated visitors, the full light-base theme, and the remaining
graphic hierarchy across the game remain open.

### Protected cutover

The protected selector now serves `ccb72f15ef10` with `52dccaadf135` as
immediate rollback. The exact source and 81-file archive passed 344 tests,
with two optional installed-gallery checks skipped, two controlled browser
visitors at the shared table, and saved-garden readback in desktop and
emulated touch. The standalone package also passed independent MML peer
and exact shared-command retry checks. Existing Home access, the native
world run and edition and the saved lights were observed after the cutover.
See [production readback](STATUS.md#november-25-archived-light-exercise-and-instrument-hud).

## Viewer-local light and dark HUD

Apariencia offers **Tema de la interfaz** through the existing native
settings surface and its browser fallback. Dark is the initial mode.
Light uses a pale instrument backing and darker ink, control focus and
borders. The warm Matter room keeps its own hue. The browser preference
is independent of room style, avatar and the shared world, and changing it
does not remount the canonical Conversation iframe. Named look previews
keep their placement and the dark rendition. In light mode they use the
same light backing as other native surfaces.

Fable High called out competing palette keys and a passage palette that
only updated on surface creation. Opus 5.5 High found the fallback text
and border contrast, the iframe color-scheme inheritance and the named
look differences. The correction scopes the light tokens to Holodeck
surfaces, retains the iframe's previous outer color scheme, and keys the
shared palette on the theme, room and preview.

Exact candidate `ecfa8dd033a0` is 33,320,960 bytes. The source suite passed
346 tests with two optional gallery checks skipped. Against the nominal
cool and warm light colours, the minimum calculated text and focus
contrasts are 10.98:1 and 5.99:1 across their listed fills. This is a token
comparison, with the translucent background also calculated over black.

Exact Chromium desktop and emulated-touch checks verified theme persistence,
focus and the topographic map with software rendering. Desktop also verified
the warm room variation, the retained Conversation frame and draft, and a
separate browser profile without the preference. A delayed passage recovered
keyboard focus and its committed destination after overlay WebGL loss, with
one move POST. The candidate remains staged.

## Planted local crouch

The Alt crouch lowers the hips and inclines the torso on both shipped
human rigs. It solves the legs against the standing or walking animation's
current ankle positions and orientations. The forward knee pole is
derived before moving the hips and blended near standing. Leg lengths
come from the actual posed joints in world space. The local input,
collision, camera and network pose contract are unchanged.

Fable High reviewed the IK and animation ownership. Opus 5.5 High found
the stale knee-pole origin, the ease near straight legs and residual root
pitch. The correction uses the stock leg axis, a scaled reach tolerance
and a depth that eases from zero. It delays ground pose weight while the
flight tilt visibly settles. The unit checks apply the pose to all four
models on rotated, translated and scaled bodies. They verify knee
direction, ankle position and orientation, duplicate-apply safety and
release through flight and ground contact.

The staged archive `767a588fd4ef` is 33,320,960 bytes. The package source
suite passed 350 tests with two optional gallery checks skipped. In
controlled Chromium, holding Alt while standing lowered the hip by
21.8 cm, with 0.6 cm or less vertical ankle movement in that capture.
The previous build lifted both ankles by roughly 10 cm. Alt walking,
release, ordinary exterior takeoff, hover/glide and landing passed on
the exact candidate with software rendering. MML 0.28.0 currently transmits seven base animation states and has no crouch
state. This slice fixes the player's local pose. Peer pose publication was still pending at this earlier stage. The complete
grounded clip set and physical-device acceptance remain open.

## Peer crouch and exterior flight

The Holodeck release shares the supported crouch and exterior flight
poses with peers in that room. The authenticated MML connections retain
their existing animation enum and movement authority. An optional, advertised
pose route accepts only bounded, versioned hints for the current actor's
particular MML connection. A proof derived from the tab's existing
session key covers the room, connection, pose and revision. The route receives
no raw MML session token and does not persist poses. Snapshots and changes
use the existing authenticated MML socket, with disconnect and scope cleanup.
Tabletop miniaturisation retains its existing scoped presence.

Fable High identified the released animation enum and room scope hazards.
Opus 5.5 High tightened disconnect cleanup, snapshot recovery, background-tab
release and peer flight ownership. Its follow-up reviewed the tab proof and
secure-browser fallback. The exact staged archive `b74aa8939953` is
33,331,200 bytes. It passed 351 tests with two optional gallery checks
skipped. Actual shared-Home visitor and physical-GPU evidence remain open.

The two-browser controlled run rendered an 18.5 cm remote crouch and received
its current pose after the observer reloaded. It verified the remote exterior
flight animation and retirement of its pose on disconnect. Both a different
fixture actor and a separately authenticated tab for the same actor were refused
when addressing the original tab's connection with their own proof.
The exact same package passed the two-browser tabletop sequence with
matching scale and translucency, bounded flight, reload and exact return.
These were controlled Chromium runs with software rendering and fixture
identities. The protected service now selects this package. See the [receiving evidence](STATUS.md#november-25-viewer-themes-and-shared-avatar-poses).


## Selected release approach at Argentine noon

On November 26, the 87 manifest-listed files in the fixture matched
the selected protected release `e6093e9e889f`. The isolated browser run
used the authored house and the normal player-height arrival, at
12:00 Argentina time. Both RTX profiles used 1,200 × 740 CSS pixels
and the same camera pose. Pi 5 kept that world pose with its 660 × 445
CSS viewport. The app selected each render buffer itself. Trusted W
covered the first 2.8 m of the approach. The captured near-door poses
ended within 0.4 mm of one another.

| Physical profile | World buffer | Standing frame p95 | Walking frame p95 | Draw calls / triangles while walking | Sand3D |
| --- | --- | --- | --- | --- | --- |
| RTX 2060 Normal | 1,020 × 629 | 16.7 ms | 16.8 ms | 166 / 352,565 | 14 instances, 3 model fetches |
| RTX 2060 Livianos | 660 × 407 | 16.8 ms | 16.8 ms | 93 / 173,237 | 0 instances and fetches |
| Pi 5 Livianos | 363 × 244 | 33.3 ms | 16.8 ms | 93 / 173,237 | 0 instances and fetches |

Walking samples numbered 47, 47 and 45. The figures describe the short
fixture, not sustained gameplay. Normal fills in the near verge and
retains finer edges with the same composition. The near-door capture
still shows a broad prompt across the character and a visibly abrupt
join where the dark plinth meets the ground. Path detail compresses
quickly toward the horizon. These remain visual gaps for #3/#16. This
run ends at the doorway; it does not extend the earlier interior or
two-visitor qualification. The selected release and its immediate
rollback `71e175bad8d1` were retained.

### Worn flagstone material at matched daylight

Keep the existing door frame and walkable ground. Paint the same parcel
apron with rows of differing widths and a rounded-box slab mask.
Cell-centred wear shrinks stones toward the dirt. The lip, face and
joint earth use their own roughness, blended with the existing trail
using the same layer weights as colour. The slab edge filter stays
inside each grout boundary. The far sample uses a continuous average
as the projected joints narrow.

The Pi 5 V3D measured matched fixed-camera dollies at Argentine noon,
dusk and night. The test locked the Normal framebuffer at 336 × 240
to control for the application's live adaptive pixel budget.
The lightweight profile ran at 264 × 189 in both builds.

| Profile | Draws and triangles, both builds | p95 before | p95 after |
| --- | ---: | ---: | ---: |
| Normal | 96 / 303,642 | 33.4 ms | 33.4 ms |
| Livianos | 72 / 153,322 | 16.7–16.8 ms | 16.7–16.8 ms |

The filmed Normal dusk path had a 16.7 ms median on the predecessor
and 33.3 ms on the final build. The other four Normal noon and night
median samples were 16.7 ms. The separate adaptive Normal trial settled
at different buffer sizes and serves as an appearance check. The second
fixture visitor opened the same exterior world in Livianos, resolved
the same door and made zero Sand3D requests. See the
[receiving record](STATUS.md#november-26-worn-flagstones-on-the-house-approach).

### Toroidal facade contact candidate

The exact facade GLB in protected `e6093e9e889f` rendered at
world Y 498.10 while the walkable toroidal parcel is Y 498.00.
The min vertex of the loaded facade and feet on the adjacent
grade reproduced that 10 cm gap on Pi 5 Livianos. The old art
datum matches the top of the historic ground cubes, while the
torus already has its paved grade at the parcel group origin.

Isolated candidate `0c94b586e5fb` (source `60b7d8b`) seats only
the authored toroidal visual facade on that origin. The model
and browser payload remain byte-identical. The server package
and integrity manifest are the only changed entries. Tests pin
the same proxy, door and miniature in the two layouts. 460 Node
tests passed with two optional skips.

In the exact Pi candidate, the rendered minimum and walking
grade both measured 498.00. Entry and exit by E kept the same
renderer for both packages. Independent Chromium fixtures
confirmed contact and the route at 12:00 and 23:10 Argentina
time. The side plinth still has an abrupt material boundary;
this isolates the elevation error. Opus review and production
selection are pending. Immediate rollback remains
`71e175bad8d1`.

### Local material transition around the grounded plinth

Candidate `8514ee0c5bd5` (source `12a3ee5` on `60b7d8b`) uses
a short irregular contact gradient in the existing terrain material.
Its footprint follows the presented atelier facade and clears when
the facade is absent. There is no new mesh, light, texture or asset
request. Relative to the height-only package, the only differing
entries are the browser bundle and integrity manifest. 461 Node
tests passed with two optional skips.

Pi 5 Livianos at Argentine noon matched the exact render pose and
raster sample coordinates for both packages. The median change in
8-bit screenshot luma at 8, 23, 41 and 64 cm from the exposed
plinth side was −18.2, −6.0, −1.7 and 0.0, respectively, across
10 points per distance. Samples at 88 and 112 cm matched. This
shows a localized fade rather than an extra band in the meadow.
The two screens retained 93 draw calls and 173,153 triangles
standing. Standing frame p95 was 16.7 and 16.8 ms across 90 frames
each. GPU p95 was 12.9 and 15.5 ms in those initial runs.
A repeated fixed-pose run used one browser and the 363 × 244
world buffer, with 14 blocks and no GPU timer disjoint events.
The reference package was measured both before and after the
candidate. Within the candidate, a fixture disabled only the
contact uniform for alternating blocks, leaving the shader loaded.

| Pi GPU query group | GPU samples | Median | p95 | Frame p95 |
| --- | --- | --- | --- | --- |
| Height-only before | 483 | 10.18 ms | 12.83 ms | 16.8 ms |
| Candidate contact off | 338 | 10.86 ms | 15.75 ms | 16.8 ms |
| Candidate contact on | 338 | 10.48 ms | 15.63 ms | 16.8 ms |
| Height-only after | 458 | 10.89 ms | 15.82 ms | 33.3 ms |

The active gradient showed no measurable GPU penalty in this
scene. The reference p95 varies enough across pages that the
small fixed cost of loading the changed shader remains unresolved.
The fixture crossed the same door and returned on Pi in daylight
and in software Chromium at 23:10 Argentina time. Opus review and
production selection are pending.

## Continuous approach and foyer exit orbit

The exact selected package `e6093e9e889f` completed the exterior walk,
E entry, short foyer walk, return to the door, free mouse orbit and E
exit on physical RTX 2060 Normal and Pi 5 Livianos. The browser page
and renderer marker survived both crossings. Neither route was
teleported to the threshold. Captures were taken during the foyer
orbit and after return to the exterior.

The tracked camera-to-avatar shoulder distance dropped from about
1.5 m after entry to 0.48–0.50 m while returning toward the exit.
The sampled center line reported no blocking collider before the
shoulder in these settled foyer frames. The rendered orbit capture
nonetheless shows the underside of the avatar filling the screen and
both the attached gold-line prompt and a second HUD exit button.
This is a reproduced framing and prompt issue. Center-line sampling
does not verify camera corners or render-only meshes; the route's final
return was verified by scope, marker and screenshot. Production
selection and rollback `71e175bad8d1` were unchanged.

### Projection of the avatar while the foyer camera retracts

On the same selected `e6093e9e889f` payload, a seven-angle settled
orbit sweep repeated in the aisle and next to the foyer exit. The
fixture walked to both positions. Pi 5 Livianos and independent
software-rendered Chromium produced 14 samples each. The actual
Three render camera position matched the main camera state in
every sample.

At rear level, the aim point is 1.75 m above the feet in both
locations. The effective boom changes from 2.70 m in the aisle
to 0.38 m at the exit with the requested distance still 2.70 m.
The shoulder-height marker moves from vertical normalized-device
coordinate −0.19 to −1.33, past the visible bottom (−1). At the low
diagonal, the boom similarly goes from 2.70 m to 0.56 m while the
shoulder-height marker drops from about −0.16 to −1.11. The side
orbit opens back to 2.70 m on the settled Pi run. These are camera
projection measurements against avatar-height markers, not a
mesh occlusion or pose estimate. The screenshot pair confirms
the close crop and Bayer fade near the exit.

### Eye view when the foyer orbit runs out of room

Candidate `88d54cf41c1f` from `2177e4d` keeps the usual camera orbit
while it has clearance. A collision-retracted boom below 0.72 m can
use the existing avatar eye target after checking the actual forward
near-plane center and corners. The ordinary third-person view returns
when the safe boom reaches 0.98 m. The requested zoom and rotation
stay owned by MML. A deliberate close zoom, the inspection camera,
free camera and the view outside the room keep their existing handling.

Fable 5.2 High recommended a separate short-bounds eye state because
the avatar cannot fit in the frame at the measured distance. Opus
5.5 High reviewed the actual clearance and input ownership. The pinned
MML update recomputes the main position and rotation from the target,
distance and orbit every frame, before the local position adjustment.
If the forward view is obstructed, the existing short-boom path still
applies. This work does not change the collision mesh or solve every
extreme near-plane case.

The matched software-browser doorway pose on the installed build reduced
the rear boom to 0.38 m and filled the foreground with the local avatar's
screen-door fade. The candidate shows the room from the eye with the
existing exit control still readable. On physical Pi 5, the 390 × 780
Livianos viewport and Normal desktop viewport each walked through the same
entrance, took 14 real camera samples at the aisle and exit, recovered a
2.70 m boom in the side view, and returned outside with E. The exterior
view recovered its full boom. All 481 Node checks passed, with two
optional skips. The packed comparison changes the client and integrity
manifest, at the same total 33,413,120 bytes. Two authorized fixture
actors in separate browsers entered the same foyer. The actor near the
door rendered from its eye, while the one in the aisle retained a
2.70 m boom. The initially stale remote pose in those paired reports
came from the fixture freezing browser `Date` to pin the sunset. The
pinned MML client gates position updates on the elapsed time since the
last send. On the same package and connection, the frozen actor made
zero position sends while walking. A 31 ms clock step triggered
exactly one send and the second visitor reached the actor's current
pose. With the live clock restored the visitor followed subsequent
movement. This causal result held with a physical Pi 5 Livianos actor
and a separate observing browser. A software-browser repeat sampled
the frozen observer for 650 ms before the clock step and confirmed a
stationary remote pose, followed by one gated send and live movement.
The stale pose was confined to the stopped-clock fixture. Fable 5.2
High and Opus 5.5 High advised the clock step and frozen negative control.
The protected route now selects `88d54cf41c1f` with `484ce908a11f`
as immediate rollback. Exact client and terrain worker bytes matched the
live response, the protected entrance retained its sign-in challenge
and all 14 sampled state files matched before and after activation.
Independently signed-in participant use remains open.

### Workshop plaques at the Atelier

Archive `a07a6a2a6dc5` from `31c9d81` gives the existing door and
portal plaques a darker enamel field and warm ivory lettering. The
toroidal foyer uses three doors. Each door uses a single 2.38 × 0.41 m
label plane. The separately scoped authored portal uses a revised
2.08 × 0.42 m bronze header and an inset 1.88 × 0.334 m label. The
Blender fitting still uses 4,600 triangles and five material batches.
The plaque text comes from the server's already authorized passages;
the action label carries the full destination title.

The physical Pi 5 compared both palettes from the same 8, 4 and 1.5 m
poses at 214 × 429 drawing buffer in Livianos and 363 × 244 in Normal.
At 4 m, the earlier portrait view cropped the first and last letters
of Materializador de Materia. Its full name now fits in the view.
Draw and triangle counts matched across packages at each camera and
profile. These are frame inventories, without GPU timing. A separate
two-browser fixture visited the authored portal variant. The authorized
viewer saw the two permitted plaques, including a 37-character accented
title. The other viewer saw their permitted plaque. The private fitting
and title stayed absent in that view.

Fable 5.2 High reviewed the design and Opus 5.5 High reviewed the actual
layout and size tiers. The bound matches the pinned MML text rasterizer
and the room renderer escapes the authorized title before placing it.
481 Node tests passed with two optional skips. The 33,413,120-byte
archive changes the packed server, manifest and the existing portal
art payload. Protected readback selected `a07a6a2a6dc5`, with
`88d54cf41c1f` available as the immediate rollback. The installed
server, portal, client and worker bytes matched, all 14 sampled state
files matched, and the entrance retained its sign-in challenge. The
two visitors used controlled fixture accounts. Independent participant
acceptance remains open.

### Single indoor passage control candidate

The already-consulted Fable 5.2 High passage design calls for one
revision-scoped native control near the anchor, with docked placement
when the anchor is unavailable. Source `fb48d5e` moves the existing
control to the projected endpoint of the gold leader and suppresses
the duplicate sprite. The native control remains the hit and focus
target, with the existing docked and DOM presentations available when
needed. The candidate `7402d1a8380c` changes only the packaged client
and integrity manifest relative to selected `e6093e9e889f`.

On physical RTX 2060 Normal and Pi 5 Livianos, each isolated browser
showed one native accessible exit button with the E shortcut and gold
leader. The RTX fixture clicked that button. Pi used E. Both returned
to the exterior in the same renderer. 459 Node tests passed and two
optional tests skipped. Pi 5 Livianos also passed a 390 × 780
emulated touch run. The compact dock showed one exit control and a
trusted touch on the world interaction canvas returned to the exterior.
Forced loss of the dedicated HUD WebGL context on the Pi and in a local
software-rendered browser kept the single anchored control and leader.
The existing world framebuffer drew the HUD, the control accepted a
click, and the separate layer restored after return. The world
context stayed live throughout. The camera framing issue above remains
open. The stippled close-up is consistent with MML Three.js 0.28.0
`CharacterMaterial`: per-fragment distance to the render camera drives
Bayer discard across roughly 0.3–0.8 m. It does not establish why camera
framing became so tight. Opus review and deployment remain pending.
The immediate rollback is `71e175bad8d1`.

## Packaged Sand3D verge on the flagstone approach

Source `46dc397` adds irregular groups of pumice, fern and feather reed
grass beside the existing flagstones and the actual house entrance.
There are 14 instances, 12,916 triangles and three batches. The existing
terrain and door approach keep their collision geometry. Normal downloads
the three models after the world is ready and only within 42 m of the
approach with an admitted door. The group hides past 56 m. Livianos
uses the existing ground cover and sends no Sand3D requests. A failed
request leaves that cover usable.

Exact protected archive candidate `38a43c533c2e` weighs 33,546,240 bytes
with 84 payloads. The three Brotli models total 84,010 bytes. Their
decoded bytes are verified before GLB parsing. The archive records
the [Sand3D dataset attribution](https://huggingface.co/datasets/Sandflow/sand3d-nature)
and its CC BY 4.0 license. Apart from the four new files, only the browser
bundle and the static art route changed in the exact inventory. The
clean source passed 365 tests with two optional skips. The Fable High
plan and the Opus 5.5 High code review covered load timing, distance,
fallback, attribution and the package limit.

The exact candidate and preceding selected archive use the same daylight
entry view on the Legion RTX 2060. At the same fixed daytime spawn, each
had a 16.7 ms median and p95 in one short browser frame interval sample.
The candidate drew the groups by day and at dusk. The three byte-verified
downloads returned Brotli in Normal only after the entry screen closed.
The client kept the original cover when the model requests were aborted.
A controlled Normal visitor walked the path, entered Matter through the
original door and returned to the same entrance with a distinct heading.
The new groups break up the immediate verge, while screenshots still
show broad regions of flat distant terrain.

On a Raspberry Pi 5 with V3D 7.1.7.0, the exact candidate walked into Matter
and returned at dusk in Livianos, with no requests for the three models.
The matched stationary lightweight samples measured 16.7 ms median on
both archives and 16.8 → 16.7 ms p95. These are brief device screens
using controlled fixture identities. The fixture's intentionally unavailable
collection source does not exercise a participant's authorized exhibits.

The service selected `38a43c533c2e` with `7a466b1ca447` as immediate
rollback. The installed hashes, protected GLB representations, attribution,
client, health, avatar assets and terrain worker matched the archive. The
App and audience matched, the same native run stayed at sequence 403 with
30 entities and four nodes, and the technical reader was revoked.
Independent authenticated participant acceptance remains open.


## Meadow material around the house

The near parcel retains the toroidal height, route and flagstone apron.
Its shallow shoulder blends fresh grass and dry patches in local XZ
metres, replacing the old oblique projection that stretched the rock
grain at eye height. Both graphics profiles render the broad palette.
Normal adds filtered fine grain. The look fades with slope, distance
from the house and pixel footprint. No new textures, geometry, state
fields or workbench assets are required.

The clean candidate `0878bc6c67fc` from `9fc06a6` has 84 payloads.
Only the packed browser bundle differs from `38a43c533c2e`. The archive
occupies 33,546,240 bytes and the source suite passed 365 tests with two
optional skips. Fable High diagnosed the projected grain and guided
world-space coordinates and grazing-angle filtering. Opus 5.5 High
caught a reserved identifier and corrected the route-width blend, color
filtering, and the transition into the stone apron. Physical ANGLE runs
checked the exact corrected shader.

The Legion renderer was RTX 2060 at a 1200 × 740 buffer. The Pi 5 was
Broadcom V3D 7.1.7.0 at 363 × 244 in Livianos. These matched camera
views sample 120 full compositor timer queries each, after 12 warmup
frames. They are short screens with controlled visitor identities.

| Device and view | GPU median previous → candidate | GPU p95 previous → candidate |
| --- | ---: | ---: |
| RTX daylight, arrival | 2.06 → 2.09 ms | 3.48 → 3.57 ms |
| RTX daylight, across meadow | 2.02 → 2.00 ms | 3.77 → 4.10 ms |
| RTX dusk, arrival | 2.04 → 2.01 ms | 3.47 → 3.72 ms |
| RTX dusk, across meadow | 1.95 → 1.98 ms | 3.44 → 3.58 ms |
| Pi 5 daylight, arrival | 10.67 → 11.83 ms | 14.16 → 14.86 ms |
| Pi 5 daylight, across meadow | 10.48 → 10.58 ms | 11.59 → 13.91 ms |

Median browser frame intervals remained 16.6–16.7 ms. A preceding draft
showed a single larger daytime RTX median on the meadow view. Repeating
the same control and draft brought both near 2 ms, and the selected archive
matched that range. The Pi results retain the higher measured GPU cost.
A three-metre walk at the second view passed on both physical devices.
The ground now has broader green and straw colour variation. Distant
silhouettes remain sparse and the route could use more close-range grit.

The protected receiver selected `0878bc6c67fc` with `38a43c533c2e` as
immediate rollback. The 84 installed files and protected client, models,
health and terrain worker matched. The App and audience remained the
same. The native world stayed at sequence 403 with 30 entities and four
nodes. The technical reader was revoked. Acceptance with independently
authenticated participants remains open.


## Rooted meadow banks around the shared route

The continuous torus adds five authored banks of feathered tussocks and
low lavender and cream wildflowers. Each bank uses seven lobe centers,
with an irregular edge and clear space between banks. Meshes root against
the unchanged terrain sampler. Placement rejects a ring of samples
around the entire swept canopy near the route, and a wider corridor
protects the approach and frontage. The lowest stem center is 1.62 m
before subtracting the 0.82 m canopy check radius. The last bank ends
before 70 m on the local trail axis, short of the cave.

Normal contains 366 plants and 21,342 triangles. Livianos retains 191
matching positions, simplifies the blades and uses 4,911 triangles.
Each has up to ten frustum-culled batches. Normal uses height-weighted
wind in the vertex shader around fixed roots, with no motion under the
reduced motion preference. The banks stay mounted from 124 to 142 m
during approach and departure to avoid repeated switches at the boundary.
The art lives in the local renderer and adds no downloads, authoritative
world state, collision or entrance changes.

The clean archive `2a4ff7ba1da6` from `7b1bcf1` occupies 33,546,240
bytes and has 84 payloads. Only the browser bundle differs from the
previous selection. The source suite passed 366 tests with two optional
skips. A further test asserts every swept canopy stays clear of the seam
and the cave reach. Fable High reviewed placement and budgets. Opus 5.5
High identified scatter density and center-only trail tests. The final
package uses tighter lobes, a full perimeter check and a fixed wind
phase in world space.

The RTX 2060 ran the exact package at 1200 × 740 in daylight and dusk,
with an ordinary walk through the protected fixture door into Matter.
The exterior banks disappeared from the scene on room entry. The Pi 5
rendered the same five banks in Livianos at 363 × 244 and passed the
daylight walk. Each fixed view measured 120 full compositor samples.
On the Pi, arrival GPU median was 10.78 → 10.82 ms and meadow view
10.83 → 10.86 ms. The arrival p95 was 12.50 → 14.34 ms and the meadow
p95 was 14.44 → 13.76 ms. Median browser frame intervals stayed at
16.6–16.7 ms. RTX medians for the selected build were about 2.0 ms
across the four views. These short samples use fixture actors.

A second RTX run walked 12 m and exercised four live quality changes
through the existing graphics setting. Each change left one profile
visible. Protected deployment verified all 84 installed files, the
browser and art URLs, the existing audience and the same native run
at sequence 403. Immediate compatible rollback is `0878bc6c67fc`.
The technical reader was revoked. Broader plant coverage, a strong
distant landmark and independently authenticated visits remain open.


## Rock crown and cave wayfinding

The existing toroidal cave is the nearest actual landmark on the
route toward the inner overlook. Four rust-coloured fins form a crest
beside its arrival end. The tallest and a lower neighbour break the
horizon from the house. One narrow mineral seam picks up the cool
palette. The shapes use one material, 624 triangles and no downloads.
Both graphics profiles receive the same surfaces and colliders.

The original passage construction and both mouth coordinates are
unchanged. The crown mesh provides its own matching collision.
Signed volume confirms outward winding. Vertex, edge and face-centre
checks keep it off the tunnel footprint and painted trail. A direct
triangle-distance query found at least 1.84 m to the existing shell
and 1.79 m between the closest fins. The map draws an outlined Cueva
label at the original entrance and flips its placement by measured
text width. No new access, world entity, checkpoint or destination
interaction is required.

Fable High reviewed silhouette, sightlines and real collision. Opus
5.5 High called out the initial tight separation and label clipping.
Both were corrected and verified. The exact 84-payload archive
`a76e321eb728` comes from `63ed7c4` and changes only the compressed
client bundle and entry HTML. The clean source passed 367 tests and
two optional cases were skipped.

The RTX 2060 displayed the landmark in the ordinary arrival view by
day and at dusk. A controlled visitor walked from the house around the
mouth and through the full original tunnel, emerging beyond the second
mouth. The existing minimap action rendered the Cueva label. RTX
arrival GPU median was 2.10 ms by day and 2.11 ms at dusk. In Pi 5
Livianos the matched arrival median was 10.75 → 10.76 ms and p95 was
13.30 → 14.25 ms over 120 samples. These screens use fixture identities.

The protected receiver selected `a76e321eb728`. All 84 installed
payloads, protected client and art bytes verified. The App, audience,
receiving configuration and native world matched. Immediate rollback is
`2a4ff7ba1da6`. The technical reader was revoked. Independent shared
workshop acceptance remains open.


## Overlook spur, shore and swim crossing

The same minimap texture projects the existing toroidal trail centerline.
A solid warm line follows land. Dashed cyan and the **A nado** key
appear only when the current map shows part of the water crossing.
**Orilla** labels the actual shore transitions, and **Mirador** marks
the original inner ridge. Water starts at latitude .31188 and ends at
.42481, spanning about 341 m along the tube. The cave and house markers
remain in the local map. The exterior map's accessible name describes
the visible line types through both the DOM and native A2UI. The
guide data loads on map use and the projected runs update with the
existing cached chart.

The original route and terrain outputs matched exactly at 648 samples
and across 16 land and water tile payloads with both segment budgets.
The packed terrain worker changes because it shares the extracted
centerline. No authoring state, collision or gameplay protocol changed.
Brotli quality 11 for the client reduced the exact archive by 51,200
bytes from the previous selection, to 33,495,040 bytes with 84 payloads.
The clean source passed 368 tests with two optional skips. Fable High
reviewed land/water honesty and map placement. Opus 5.5 High corrected
dash phase, the visible accessibility description and the map join test.

The exact `2286ee700dc7` archive from `f52fef0` rendered the shore,
open water and the overlook with controlled map positions on RTX 2060
daylight and Pi 5 Livianos dusk. **A nado** appeared at the shore and
in open water and disappeared near the dry overlook. On the RTX an
actual keyboard walk entered the water, Shift descended to radial
height -13.57 m and Space returned to -9.96 m. The map fixture
relocated between distant points. An uninterrupted crossing and
independently authenticated visits remain open.

The 84 installed payloads and the protected client and terrain worker
read back exactly. The receiving configuration, App audience and native
world run remained the same. Immediate rollback is `a76e321eb728`.
The temporary technical reader was revoked.


## Continuous crossing from shore to inner overlook

The exact selected archive `2286ee700dc7` from `f52fef0` ran on Legion's
RTX 2060 in Normal and Raspberry Pi 5 V3D in Livianos. Each controlled
visitor began on land before the first shore. After that initial fixture
placement the test used normal keyboard input, guiding the existing
camera azimuth along the charted spur. Each run entered the water,
descended with Shift, moved underwater, returned to the surface with
Space, crossed the second shore and climbed onto dry terrain at the
original Mirador. The map rendered the swim key at departure and
the dry landmark at arrival. The recorded avatar and camera were both
below the -9 m radial waterline in the underwater captures.

| Device | Elapsed wall time | Water leg | Total movement | Deepest radial height |
| --- | ---: | ---: | ---: | ---: |
| RTX 2060, Normal | 196.1 s | 151.2 s | 579.7 m | -29.24 m |
| Raspberry Pi 5, Livianos | 195.8 s | 151.0 s | 578.6 m | -29.23 m |

Position telemetry was read 289 and 282 times, respectively. The
largest read interval was 1.12 s. No sampled speed exceeded 5.84 m/s,
and the largest cross-track offset was 0.14 m. Interpolated crossing
of the lookout latitude passed within 4 cm of the exact landmark.
The last samples in both runs matched the analytic dry ground.
Elapsed browser and wall clocks matched at the end of both trials. The foreground
frame monitor observed 11,789 and 11,742 animation-frame intervals,
with observed maxima of 16.8 and 33.4 ms during these short runs.

Fable High reviewed the trial instrumentation and Opus 5.5 High reviewed
the new regression covering submerged travel, surfacing in deep water,
bounded displacement and final grounded arrival. The new regression
passed against isolated selected runtime source. The same protected
digest and rollback `a76e321eb728` remained selected. This is a scripted
physical check, with independently authenticated visitors still open.

The route also exposed art and guidance gaps. The Mirador currently
lands on a bare slope. In the underwater view the avatar uses the swim
pose, the companion has no distinct water locomotion state, and the
desktop key prompt still advertises crouch and jump.


## Companion cadence under dropped frames

The pinned MML client advances the player through as many fixed 60 Hz
simulation steps as fit before a draw. Its render callback still reports one
fixed step. Passing that duration to the companion caused it to fall behind
at low display rates until the distance recovery relocated it. On one
controlled straight walk at 20 fps it relocated twice and fell 14.76 m
behind. With elapsed presentation time the same route had no relocations
and stayed within 1.36 m. The client now times the follower and its wake
from the monotonic render clock, capped to the pinned MML advance limit.

The Node 24 source suite passed 449 tests with two optional skips and the
client build passed. Playwright drove the rebuilt lightweight toroidal
fixture through a 53 m walk in local Chromium software WebGL. It recorded
152 frames at 13.76 fps, no jumps over 1.5 m, a maximum follow distance of
1.36 m and no page errors. Opus 5.5 High reviewed the actual change. Its wake
timing correction was applied and included in the browser build. This
qualifies the timing defect in a controlled fixture. Joint-level jitter,
physical Normal/Livianos and two independently authenticated visitors
remain open in [#21](https://github.com/AlterMundi/holodeck/issues/21).

## Camera-facing aim and flight through water

A held right mouse button now drives the avatar's heading from the same
orbit angle as forward input. The local torso and gaze follow vertical
aim on foot, while flight aim is composed with its authored posture.
Left drag controls the orbit alone. The radial capsule and collision
solver keep their original basis. The native presence yaw is shared;
vertical aim is local presentation.

Double Space can enter or leave flight at the surface and beneath it.
The fixed-step simulation keeps the current depth, permits normal and
boost flight through water, and uses the actual bed as its lower limit.
Returning to swimming retains depth. The waterline emits one radial
burst per continuous crossing at speed. A separate blue stream tracks
flight through or close above the surface. The emission fades for 1.6 s
from the last contact and individual drops expire in .72 s. A later pass
reactivates the effect. Livianos has fewer and smaller droplets.

Controlled Chromium on RTX 2060 and Raspberry Pi 5 exercised left orbit,
standing right aim, submerged launch, both water crossings, drying and
reactivation. Those were local fixtures. The continuous wet-runoff
transition also passed in Chromium SwiftShader. The [selected release](STATUS.md#november-26-flight-through-water-and-blue-wake)
compares the published Character Studio frames and preserves its exact catalog. See
[motion #21](https://github.com/AlterMundi/holodeck/issues/21) and
[Character Studio #24](https://github.com/AlterMundi/holodeck/issues/24).

Day and night passes at 1120 × 650 on RTX 2060 Normal and Pi 5 Livianos used the
byte-identical browser bundle from the selected release `58ce88972da7`.
Both held a lateral flight path 0.19–0.42 m above the water and kept
emitting. After climbing clear, the wake expired while flight remained
active. The captures show distinct blue drops close to the feet, but
there is no sustained, legible blue streak behind the pilot from that
side view. Livianos is fainter, and the toolbar obscures part of the
flight path at the original camera pitch. The daytime run used 13:00 Argentina time and preserved the moving
clock. The bright water further reduces contrast. Increase the wake's
readable length and coverage before considering the visual change complete.

## Underwater controls and companion posture

The toroidal motion adapter reports the same local swimming and deep
surface state it uses for vertical input. The desktop hint now shows
Shift to dive and Space to rise while that input is active. On land and
in flight it shows the applicable bindings. It changes text only when
the instruction differs, including across surface and submerged states.
Repeated ascent taps preserve swim mode without enabling flight.

The ceramic companion reuses its authored glide and hover body poses
in water. The root pitches relative to toroidal gravity, lower at the
surface, steeper during descent, then nearer upright as it rises and
returns to land. Glide cadence is slower in water, and reduced motion
keeps a static base pose. The tabletop perch retains its own pose and
scale. The companion asset, presence protocol and collision are intact.

The clean candidate `8a2e0d75c9b4` from `0b070d9` has 84 payloads
and changes only the compressed client and entry HTML. The source suite
passed 370 tests, with two optional skips. Fable High reviewed the
shared mode source and pitch. Opus 5.5 High identified the flight-off
escape, live-region deduplication, stale state on teardown and the
reduced-motion blend. All four were corrected and verified on the
exact candidate or in the focused pose regression.

The protected `8a2e0d75c9b4` package was checked on RTX 2060 Normal
and Raspberry Pi 5 Livianos. Both exercised keyboard ground and flight,
deep-surface entry, descent, repeated ascent taps, surfacing and
shore exit. Shore segments used controlled starting positions. The
companion root pitched about 60–61° during the captured descent,
returned to about 23° at the deep surface and was below 1° on dry
ground. The keyboard hint was visible in the desktop capture. At
the Pi fixture viewport its copy was read from the DOM. Touch
descent, independent peers and shared visitor acceptance remain open.

All 84 installed files, protected client bytes, access configuration
and the native world state matched. Immediate rollback is
`2286ee700dc7`. The temporary technical reader was revoked.


## Touch swimming and shore release

Exterior movement keeps the joystick and swaps the jump surface for
independent **Subir** and **Bajar** controls at the deep surface and
underwater. The two fingers can move laterally and vertically together.
The renderer invalidates vertical captures when their surface changes
and retains the unchanged stick at the shore. Touch gestures on the
game canvas stay with the game. Conversation and other HTML panels
retain their browser gestures.

The exact protected release `bd94dc35ba06` from `b183414` pins Proyección
`27de258`. Its archive contains 84 payloads, with only the packed client
and entry HTML changed. Proyección passed 719 tests. Holodeck passed
370 with two optional skips. Both browsers held actual pointer capture
during a stick drag with a second finger diving, stopped vertical motion
on touch cancellation, surfaced at radial height −9.96 m and continued
onto dry ground with the stick held. Tested in Chromium on RTX 2060
Normal and Raspberry Pi 5 Livianos using emulated touch. Captures cover
390×780 and 667×375. Test visitors used fixture identities.

The installed files, protected HTTPS assets, audience, shared world
and compatible previous release matched the preflight. The task-owned
technical reader was revoked. Independent authenticated visitors and
physical touchscreen use remain unverified.


## Inner ring overlook

The exterior spur had a map landmark on a bare side slope. Holodeck
now builds a lightly graded limestone terrace around that same marker.
Staggered flags meet the trail. The curved timber shelter and bench
occupy the uphill side. Two low stone wings and three amber markers
frame the opposite arc. The bronze inlay directs the player left at
arrival toward the opening. The landmark is separate from the existing
commons North Mirador and its movable bridge.

The ground, movement solver and terrain worker share a continuous grade
near the terrace. Physical obstructions register through the existing
world collider manager. The visual stays resident after its first
approach, while its collider is scoped to nearby travel. All 4,096
sampled points and eight terrain payloads outside the edited footprint
matched the predecessor. The visible landmark uses five material
batches, 7,448 triangles and no additional texture downloads. The
invisible collision shapes use 296 triangles.

Fable High pointed to the initial view facing the slope and the need for
a legible low silhouette. Opus 5.5 High reviewed the source. The revision
corrected paving height, unsupported joins, the brace collision and
collider lifetime. The exact candidate `ec75cae97e47` from `62855d7`
passed 372 Holodeck tests with two optional skips. Three of 84 payloads
changed across the client, terrain worker and server bundle. The archive
uses 33,505,280 bytes.

The exact selected package was exercised in Chromium on RTX 2060 Normal
and Raspberry Pi 5 Livianos, at 13:00 and 19:40 Argentine time. Captures
match chart locations and headings. Within the changed site, camera
elevation follows the new support. Each device reached the terrace on
foot, stopped at the parapet, crossed the opening and returned through
it using the ordinary movement controls. The short static dusk
comparison measured 16.7 ms median and 16.7 ms p90 on both devices
before and after. It does not characterize the entire landscape or
certify an independent visitor pair.

Protected HTTPS, existing audience, exact installed files, native state
and compatible previous release were checked separately. The temporary
technical reader was revoked. The exterior and HUD roadmap remains open.


## Matter first-person baseline

The protected package `e6093e9e889f` entered ordinary Matter from the
foyer and operated the table in RTX 2060 Normal and Pi 5 Livianos
Chromium fixtures. Space and Alt moved the miniature up and down.
Escape restored the original feet position and the main camera zoom
range. The opening camera was 0.68 m from the miniature eye on both
devices. Wheel reduced the camera boom while the avatar stayed in place.
This establishes the remaining first-person and physical-dolly gap
tracked in [Matter inspection #17](https://github.com/AlterMundi/holodeck/issues/17).

A separate two-identity Chromium run of the exact archive verified
independent camera and local section inspection while the other
visitor shared a different model, keyboard publication during HUD
context loss, native touch clearing, denied stale and revoked edits,
and the return through the foyer door. That run used bundled
fixtures, desktop and emulated touch, rather than human Home accounts.

### Composed first-person Matter candidate

Source `a3fc088` composes the first-person camera, physical cursor and
pinch dolly, room collision and canonical Conversation ownership with
the protected `e2f80ab8bc2e` baseline. Candidate `2e01edfe1c85` contains
88 regular files and has unchanged art, service and state-schema pins.
It stores the existing worktable worker URL as a negotiated compressed
asset. The worker transfers one indirect index per part, preserving
triangle order. Contact and pointing share that index and keep hidden
and cut geometry out of queries.

On the physical Pi 5 with V3D and the Livianos profile, the 299,536
triangle fixture's median wheel-to-next-frame time was 29.1 ms over all
18 samples and 26.55 ms over the last 12, compared with 241.35 and 237.75
ms in the retained pre-index run. Those timings include browser scheduling.
The physical closed-part fixture opened with a zero eye offset, left a
revealed enclosure and stopped 37.88 mm outside it at reentry. Escape
restored the prior feet and the rendered 0.1 m near plane from 0.02 m
during inspection. These checks used fixture sessions. The complete
suite passed 472 tests with two optional skips.

A local two-visitor fixture preserved the desktop camera and cut while
the other visitor published, rejected a revoked edit, and cleared the
shared table through touch input. Its initial external limit expired
after return navigation, before the endpoint denial readback. The split
hardware rerun completed with ITACA desktop and physical Pi 5 touch
emulation. Shared publication in both directions and clear revision 3,
local cut 64, independent camera, 409 stale write, 403 revoked edit,
return to the foyer, and 404 after leaving were confirmed.
With canonical Conversation mounted
beside the table, composer typing and frame wheel input moved 0 m,
the draft survived one mount, and no message was sent. Ordinary world
wheel and pan, plus Space ascent, still moved the miniature. Opus 5.5
High reviewed the snapshot and reported no blocker in the reviewed
path. The published CAD material is front-sided and its bounding box
is computed at assembly. The protected operation completed with this
archive selected and `e2f80ab8bc2e` retained as the immediate rollback.

### Matter catalog timeout and recovery candidate

The exact protected archive `e6093e9e889f` reproduced an empty shelf
and a closed worktable when source manifests missed the deadline.
The server returned HTTP 200 with no projects. A direct technical
read of the real Home source returned all three project groups and
two archived editions. Each of their exact edition grants was
confirmed for the paired human. The affected browser response was
not observed.

The isolated repair `247f387bb0ff` from `9f84f6f` returns the existing
unavailable response when source failures would otherwise make the
entire collection appear empty. Valid editions remain usable during
a partial failure. Scope and per-edition authorization are checked
as before. The browser presents a short message and retries after
three seconds, withholding unchecked models in the meantime. Focused
tests cover a timed-out manifest, 429, 503, legitimate denials,
partial success and a subsequent healthy read.

On the RTX 2060 fixture, the final archive reported the outage in the
room and restored the table prompt 541 ms after the source delay was
removed. Opening the table and selecting a fixture model worked again.
The Raspberry Pi lightweight fixture also reopened the table and
selected the model, with 2,357 ms to recover the prompt in the successful
run. An earlier Pi attempt exceeded the harness's initial 6.5 s wait,
so these are observations rather than latency guarantees.

Two independent fixture identities on the same physical RTX profile
also exercised actor-specific upstream failure. The affected visitor
received 503 and their table closed. The other published a different
model, advancing shared revision 1 to 2. The recovered visitor reopened
the table and loaded that new model. Removing edit rights from the
second visitor yielded 403 on a clear request, with the shared model
and revision 2 preserved. No browser page errors were observed.

The archive matches the protected release's 88-entry inventory. Only
the server entry, packed browser code and integrity manifest differ.
The camera experiment is independent. 459 Node tests passed with two
optional skips. The protected app remains `e6093e9e889f` and its
immediate rollback remains `71e175bad8d1`. Opus follow-up remains
pending after the provider reported a five-hour limit.

### Combined Matter catalog and indoor passage candidate

The exact composition `7dc2ee33d637` (source `6078f01` on
`9f84f6f`) joins the catalog recovery and anchored native button.
The protected archive and candidate have the same 88 entries. Only
the packed client, server entry and integrity manifest differ.
459 Node tests passed with two optional skips.

With two fixture identities on Pi 5 Livianos and independent
software Chromium, a delay scoped to the first visitor produced
503 and cleared their local stale presentation. The second visitor
published a new piece and the recovered first visitor loaded it.
Revocation of the second visitor's edit right denied a clear with
403 and preserved shared revision 2. The first visitor then went
from Matter through the foyer to the exterior with E. The foyer
showed one accessible anchored exit and its leader. The first visitor
kept the same renderer. The second remained in Matter with the
shared piece. Browser page-error counts were zero.

`e6093e9e889f` stays selected and `71e175bad8d1` remains its
immediate rollback. Opus review, release selection and real
participant readback are pending.

### Composed exterior, passage and Matter journey

Exact candidate `59873be5a42e` at `240c007` composes the grounded
facade and terrain contact with the anchored passage and Matter
catalog recovery. The product source changes are the four already
screened commits. The 33,351,680-byte archive retains the selected
release's 88 paths, changing only the server entry, packed browser
client and integrity manifest. 461 Node tests passed with two
optional skips.

The Pi 5 Livianos and software Chromium fixtures verified a loaded
grounded facade and active contact footprint at public arrival.
The first visitor walked to the exterior door and used E to enter.
The contact stayed scoped to the exterior. In Matter, a source
timeout affected only the first visitor, the second could publish a
piece to shared revision 2, and the recovered first visitor could
load it. Removing the second visitor's edit permission was enforced.
The first visitor used the one anchored exit in the foyer, stayed
in the same renderer, and regained the same facade contact on
return. The second remained in Matter at revision 2. Both browsers
reported zero page errors. The Pi run used a fresh physical browser
after its previous bounded fixture session expired.

Opus 5.5 High reviewed the three slices together. It verified the
exact `59873be5a42e` archive hash, 88-entry inventory and packed signs
of all three changes. The review identified that the world notice borrows
the moving vertical coordinate of the anchored door, gateway 5xx
other than 503 bypass the catalog retry, and partial loss of the
selected worktable edition can look like a revocation. It also
identified the need to measure doorway paving under the contact tint
and focus at the edge of the anchored button's visibility.

Follow-up source `f686eb8` corrects the plain gateway errors. The
regression initially failed on 504. It passes on 500/502/503/504, with
one notice during the same outage and a fresh notice after an
intervening refusal. All four focused collection tests pass. This
source has not been composed into a new archive. Notice anchoring,
selected-edition partial loss and the doorway and camera evidence gaps
remain open on the reviewed archive. The protected `e6093e9e889f`
and immediate rollback `71e175bad8d1` remain selected and available.
Production and independent participant verification remain open.

The matched cold-arrival check used three fresh Chromium contexts for
each exact archive, interleaved on the physical Pi 5 in Livianos with a
960 × 600 viewport and Broadcom V3D. It timed mounted local character
and settled arrival HUD, then the ready facade. It used a loopback test
fixture rather than deployed Home authentication.

| Arrival measure | Selected median (range) | Candidate median (range) |
| --- | ---: | ---: |
| Local character and settled HUD | 5.42 s (4.27–7.55) | 4.37 s (4.03–5.88) |
| Local character, HUD and facade | 8.97 s (5.80–21.90) | 6.98 s (6.28–9.97) |

All six runs requested zero Matter catalog or work asset routes before
these milestones and had zero page errors. Each run used 29 distinct
request paths. Comparing the exact archives gives the same 88 files
and a 724-byte increase in the compressed startup client. The limited
sample varies substantially by run and still shows multi-second waits.
It establishes that the Matter retry did not pull its models into
the tested arrival path. It does not establish a fleet-wide speedup.

A separate instrumented candidate entry on the same Pi observed the
compressed 1.47 MB client from 0.45 to 2.76 s, the initial space response
at 3.49 s, local character at 5.24 s and visible HUD at 5.81 s. The
facade completed after arrival. The initial static title “Plaza de llegada”
was hidden until it had already changed to “Holodeck”. Five main-thread
tasks of at least 50 ms started before HUD reveal and totalled 2.32 s,
including a 1.12 s task immediately after the space response. The
resource timings do not identify the contents of that task. Two
content-visit collection reads began before reveal, and the first state
refresh was separate from the initial space read. No Matter catalog or
model was fetched. This single instrumented sample identifies stages
to profile and does not apportion cost between compilation, scene
initialization, animation decodes and device scheduling.

A second Pi cold arrival captured Chromium renderer CPU samples every
2.5 ms against an external source map. The mapped build produced the same
uncompressed client bytes as the exact candidate. During the 1.17 s
post-space-response task, 210 of 466 samples landed in Three.js
`WebGLProgram.onFirstUse` under the first scene draws, and 58 landed in
Tweakpane module code. The startup profile also caught 162 samples in
BVH bounds computation called from `ToroidalCave.update`, outside that
post-space-response task. The existing proximity check creates and
registers both cave colliders during arrival, with the cave centre
108.8 m from the spawn and an activation radius of 170 m. The marked
browser frame showed the HUD by 4.88 s in the profiled run. These are
renderer samples, not separate measurements of GPU shader time, and
the run includes profiler overhead.

### Composed visual arrival-to-table capture

Exact `59873be5a42e` traversed exterior arrival, foyer and the Matter
table with E in both Pi 5 graphics profiles. Each capture used CSS
1200 × 800 with device scale 1. Exterior, Matter entrance and worktable
camera states matched to recording precision. The foyer used the same
player position with a 0.10 m camera-height difference, so its framing
comparison is approximate. The daylight exterior world rendered at
840 × 560 in Normal and 660 × 440 in Livianos. Both recorded 660 × 440
indoors on the adaptive renderer.

At arrival both images distinguish the stone-textured approach, the
meadow and the facade base. The wider ground remains visually sparse
in both profiles, especially on the lightweight side of the path. The
controlled exterior has the current compact facade. The selected mansion
concept remains on its existing implementation hold. In the foyer and
at the Matter entrance the one off-screen door fallback appears across
the avatar near the centre of the view. The entry prompt remains
labelled and functional. At the worktable the miniature is 0.68 m away
horizontally from the camera and its full body remains in frame, facing
away from the intended tabletop view. Both clients exposed the fixture
catalog project options; these captures precede model selection. This
composition qualifies collection recovery and passage independently
from first-person framing and remaining exterior art fidelity.

### Sand3D verge on the composed package

At fixed Argentine noon on Pi 5, both graphics profiles started at
the same camera and walked the first 2.8 m of the flagstone approach
under the exact composed `59873be5a42e` package. The Normal run
requested the three models and rendered all 14 rooted instances in
three batches, adding visible stones and tufts beside the clear route.
Livianos made zero Sand3D requests and kept the existing grass and
flowers. The three compressed assets and their notice match the
protected package byte for byte (84,010 model bytes).

Standing frame median and p95 were 33.3/50.1 ms in Normal and
16.7/33.3 ms in Livianos. Walking was 33.4/50.0 ms and 16.7/33.4 ms
respectively. These short whole-profile samples use different
framebuffers and cover densities. They do not isolate Sand3D cost.
An earlier Normal context exceeded the fixture's 18 s wait for the
planting. The instrumented Normal repeat reached the expected groups,
so cold normal-mode planting latency is still a variance to check.

An exact-candidate repeat isolated the visible Sand3D batches on the
physical Pi in Normal. With the same stationary camera and the same
scene, the fixture changed only group visibility during the draw. It
recorded two ABBA sequences after discarding the first 12 frames of each
46-frame block. The adaptive renderer changed resolution once, so results
are compared separately within each framebuffer. Shadows remained on.
All 272 WebGL2 elapsed queries completed, with zero disjoint or skipped
samples.

| Framebuffer | Samples off/on | GPU median off → on | GPU p95 off → on |
| --- | ---: | ---: | ---: |
| 561 × 378 | 89/68 | 27.25 → 28.33 ms | 42.22 → 44.92 ms |
| 461 × 311 | 47/68 | 23.67 → 25.79 ms | 36.16 → 38.20 ms |

Every visible frame adds exactly three draws and 12,916 triangles.
Draw-call CPU median stayed at 9.2 and 8.7 ms respectively across the
visibility conditions. The smaller framebuffer includes a partially
sampled off block because the adaptation crossed that block. This is
one stationary in-game comparison, with models already loaded. It
does not estimate download, decode or full-route cost.

Three instrumented Normal cold contexts separated request time from
presentation. All three asset responses were 200 and completed
0.21–0.24 s after the first request in their run. The two successful
contexts first showed the cluster at 8.09 and 9.09 s from navigation,
3.65 and 4.15 s after HUD reveal. Their requests began 3.26 and 3.72 s
after HUD reveal. The slower context began requesting at 20.85 s
(9.24 s after HUD reveal), during a 6.85 s main-thread task. Its responses
completed at 21.08–21.09 s, but no Sand3D SHA-256 computation was
observed and the group was still empty at the bounded wait. Another
1.71 s task immediately followed. The existing terrain cover stayed
usable. This local trace distinguishes an intermittent post-response
failure from slow transfer. The cause of the main-thread stall and
the exact point of the optional load failure remain unverified.

Three ordinary instrumented repeats decoded all three bodies and showed
14 instances. A separate fault injection delayed only the fern body read
by nine seconds after HTTP 200. Its transfer was already reported
complete at 9.69 s from navigation. The shared eight-second signal
timed out at 17.51 s, and the actual fern body read rejected with
`TimeoutError` at 18.72 s. The other two bodies had already passed the
hash step. The cluster remained empty through the 45-second fixture
wait, with exactly the initial three requests and the arrival HUD still
usable. This demonstrates how a late body read can suppress the whole
optional group for the current visit. It does not assign that cause
to the earlier uncontrolled stall.

### Independent recovery of Sand3D verge models

The same controlled late-body failure on the prior selected package
`2e01edfe1c85` left zero instances and made three total asset requests
in the 45-second local Chromium fixture. The protected successor
`5d7af59dd405` is from `a1c00b0`. It publishes a valid batch as soon as
its size, digest and single-mesh structure are verified. It uses an
eight-second deadline per attempt and two retry delays of 1 and 4
seconds for transient failures. A model makes at most three attempts
in one exterior renderer lifetime, including cancellations. Each
decoded response is capped at its pinned size. Leaving range or
switching to Livianos aborts the pending work and hides the batches.
The existing lighter scenery remains available throughout.

The exact successor on physical Pi 5 V3D produced 10 visible reed and
rock instances with the fern's first body stalled. Retrying only the
fern brought the total to 14. There were four asset requests and the
partial and repaired groups were observed at 29.30 s and 37.72 s from
navigation in that injected-fault run. Both graphics profiles were
captured from arrival at a fixed scene time. Livianos used its ordinary
scenery with zero Sand3D requests. The independent fixture visitor on
ITACA, also in Livianos, kept zero requests and a hidden verge while
the Pi repaired its Normal view in the same running scene. The scene
still appears sparse farther from the planted route.

The 88-entry package keeps the three model bytes, placement, full
draw counts, server, service contract and stored state. Only the
client bundle and inventory hash changed. Fable 5.2 High reviewed the
design and Opus 5.5 High reviewed the patch. All 474 required tests
passed. The protected update completed with `2e01edfe1c85` retained as
rollback. The fault-timing proof applies to the injected browser path,
and a human session on the selected service remains to be observed.

### Meadow silhouette at matched arrival cameras

Source `cd162ec` broadens the previous narrow field foliage while
keeping the first two tall blades in each tuft. It widens the lower
blades, warms their bases and narrows distant tufts before they
visually sink. The two batches, original deterministic distribution,
tall blade tips, path guards and art inputs stay in the existing route.
Fable High reviewed the shape and Opus 5.5 High reviewed the exact
diff. The wind direction and wider landscape density remain separate.

Physical Pi 5 Normal and Livianos compared the two exact banks of
package bytes at identical arrival cameras at Argentine noon.
Normal retained 355 near and 1,920 middle-distance tufts with
25 and 15 triangles per tuft. Livianos retained 918 outer tufts
with 12 triangles each and zero Sand3D requests. The recorded
whole-scene standing draw/triangle counts remained 165/351,274
and 93/173,153 respectively. Matched Normal dusk stills also
retained the camera and read the wider clumps against the dark soil.

With the same 461 × 311 Normal buffer and shadows on, 104 elapsed GPU
samples per package toggled the two field meshes without changing the
camera. Median/p95 with the meadow visible were 22.99/35.40 ms on
`5d7af59dd405` and 22.86/34.96 ms on `35f640d7283c`. With the meadow
hidden they were 21.55/32.85 and 21.69/34.15 ms. The initial moving
sample varied at the median in Normal (16.7 → 33.2 ms) with similar
p95 (33.4 → 34.0 ms). In a second Normal run controlled by travel
distance, 9.16 m in both builds, moving median/p95 were 33.30/66.70 ms
before and 33.40/50.60 ms after. Only 46 and 42 samples were available.
The Livianos moving p95 was 33.4 → 33.3 ms. These are bounded physical
fixture observations.

A geometry check sampled six positions on the approach and compared
the unswayed field vertices against the stronger trail mask. The two
implementations matched exactly on the sampled fringe crossings and
maximum mask values. A separate two-identity browser fixture verified
one visitor in Normal and one in Livianos in the same scene, with
independent density and zero optional requests for the latter.
The protected package is selected, with only the packed browser
bundle and its inventory entry changed. The 88-file package passed
474 tests with two optional skips. The immediate rollback is
`5d7af59dd405`. Independent signed-in observation remains open.

### Inner-ring skyline light and form

Source `5fc3900` offsets the two closed skirts and retains the 20
triangles in each distant crown. It darkens the lower rim, adds a
directional wrap term using the local sun and shares the sky's facing
colour through haze. The six stand definitions, world roots, trunk
collision, range and variant selection stay in their original places.
Fable 5.2 High reviewed the design; Opus 5.5 High reviewed the exact
change. The normals and instanced material are present and both shaders
compiled on Pi V3D.

On a matched 30-degree instrumented lookout camera using the ordinary
position URL in an exterior fixture, each archive selected 223
standard and 111 spreading crowns. Noon and dusk Normal kept the
561 × 378 buffer, 46 draws and 168,150 triangles. Frame p95 was
33.3 → 16.8 ms at noon and 33.4 → 33.4 ms at dusk in those short
samples. Dusk Livianos kept 363 × 244, 39 draws and 82,403 triangles,
with p95 16.8 → 17.3 ms. The night exact views matched their pose and
instance budgets, but the adaptive buffers differed (461 × 311 and
561 × 378) and are not used for direct performance comparison. The
more varied dark crowns remain discernible on the shaded face at dusk.

An independent pair of fixture browsers in the same world retained
223/111 selected crowns in both profiles, with no Sand3D requests
from the Livianos visitor. The selected 88-file package
`74f3f1d70646` changes the packed client and its inventory hash only.
All 474 required tests passed and `35f640d7283c` remains the immediate
rollback. The short fixed view does not prove a seamless transition
at 640 m in motion or acceptance by a signed-in player.

### Distributed inner woodland transition in motion

Source `3f4ec1c` spreads the inner-tree skyline thresholds from 520 to
640 m, with an 8 m return margin and one representation per tree.
The 6 m refresh cadence remains. The skyline width is eased back to
the original above 900 m and the conservative geometry sphere includes
the expanded width. Outer trees retain their original cutoff, and root
transforms, collision and assets remain pinned.

The first 96 m candidate reduced totals but grew the busiest 20 m
window from 13 to 16. The selected 120 m band held or improved the
widest peaks on the original route. The exact source replay covered
about 445 m round trip and measured 154 → 120 total changes, 13 → 12 in
the worst 20 m and five per individual update on both builds. One of
six held-out paths grew from 12 to 13. The change does not remove the
individual lit-to-skyline contrast switch.

A physical Pi 5 exterior fixture moved both player pose and camera
past the same tree from about 530 to 747 m and back at fixed dusk.
The first Normal fixture advanced its scripted travel by wall time
during a pause and skipped over 100 m of samples. The repeated Normal
pair capped simulated time per frame. In the matched 363 × 244 buffer
it observed 16.7 ms median, 33.3 ms p95 and 66.7 ms maximum on both
builds, with peak draws 67 → 69 and peak scene triangles 141,088 →
136,106. Livianos observed p95 16.8 ms in both builds. The final Normal
sample saw the reference tree switch around 619 m outward and return
around 597 m; render update and observation cadence contribute to that
difference. The physical check is a scripted moving fixture, not a
live human flight or acceptance.

Two independent fixture visitors at separate locations showed the
same rooted tree in skyline form for one and full form for the other.
Fable 5.2 High reviewed each approach and Opus 5.5 High reviewed the
actual final diff. The selected `3dd7ce42fdc6` archive changed only the
packed browser bundle and inventory. 474 checks passed with two
optional skips, and `74f3f1d70646` remains the immediate rollback.

### Independent native HUD preferences on the composed route

Exact `59873be5a42e` ran with two independent browser contexts on
Pi 5 Livianos and in software Chromium. A started with reduced motion,
opened native Appearance by keyboard and selected Light. The Light
panel token and stored preference survived E entry to the foyer and a
subsequent reload there. B retained the default Dark token with no
stored override, stayed outdoors, and did not inherit A's settings.

A opened the native terrain map, switched the square map to circular,
closed and reopened it, and retained the circular view. B still
received the square view. This measures the format in each live page,
while theme persistence was separately checked across reload. The
Pi map raster was 384 × 384 pixels with 1,671 colors and 31 gold marker
pixels. Neither browser logged a page error. These are keyboard-driven
fixture outcomes, with participant validation and production cutover
still pending.

### Canonical Conversation geometry across interior passages

Exact Holodeck `59873be5a42e` and the locally installed canonical
Conversation assets `a74ab8f56ba2` ran together in the cross-origin
HTTPS loopback fixture. With Light and reduced motion active, trusted
pointer input moved the panel 106 px left and resized it from
510 × 756 to 566 × 676 CSS px. The final panel stayed at
(644, 22) through normal E transitions from the foyer to Matter
and back, with the same actual iframe identity and one load. The
canonical textarea retained its unsent draft and backward selection.
There were zero sends or context preparations and no page or frame
errors. This probes the real canonical assets with synthetic services
and a software renderer. It leaves device and participant checks open.

## Miniature flight controls

A miniature visitor can steer, rise or descend using independent
spatial touch controls. The left stick owns planar movement. Two
separately held altitude buttons work with it. The keyboard still uses
Space and Shift. Releasing or cancelling an axis parks it immediately.
Acceleration while held eases toward the command, heading turns on
the shortest arc and collision push-out cannot feed movement velocity.
The table still restores the original position and camera range at
exit. Each body uses 19% of its own world scale and .55 opacity.

The controls use the existing Proyección inputs and actual worktable
window bounds. A short landscape display groups altitude alongside
the stick, clear of the piece controls. A narrow portrait display
can place the three targets in a row. Room heading and workpiece panel
stay separate in the measured landscape view.

Selected package `476adaf02828` from `0c34a0b` changed only the
client of 84 installed payloads. Holodeck passed 375 tests and skipped
two optional cases. Opus 5.5 High diagnosed collision impulse and
clock hazards and reviewed their corrections and the layout. The exact
package exercised ascent, release, descent, simultaneous climb and
travel, scale, hologram and return in RTX 2060 Normal and Pi 5 Livianos.
The workpiece stayed mounted in 667×375 and 340×620 touch viewports.
The ordinary keyboard route also passed on the RTX. These used
emulated touch in Chromium and controlled identities.

Separate Chromium fixture actors verified pointing, independent
rotation, unchanged selection, expiry and revoked-reader denial.
The release preserved the installed file inventory, protected Home
audience, native world and compatible previous package. The technical
reader was revoked. An independently authenticated visitor pair and
fingers on a physical touchscreen remain unverified.

## Optical A2UI HUD visual candidate

Holodeck pins Proyección `b0749091ba3f` with its codeload SHA-512. The
host selects navigation, primary and utility styles independently of A2UI
messages. The renderer draws the accents, focus and disabled treatment on
the same Three.js surfaces and retains labels alongside dock symbols.
Square and circular exterior minimaps use the same terrain and destinations.
The circular layout moves the scale and legends inside its clipping bounds.

Source `56db955` produced identical copies of archive `35fc6849a60d`
with 85 verified payload files. Controlled Chromium exercised the square and
circular map with keyboard and touchscreen. Two separate fixture clients
shared a worktable model, retained local inspection, enforced read-only and
stale-action checks and restored movement on exit. The canonical Conversation
mount passed focus and touch movement tests with a local Conversation fixture.
The visual sample included the existing portal and the earlier touch journey.

The topographic HUD candidate differentiates index contours from minor
contours, gives the player arrow a high-contrast outline and adds distinct
square and circular rims. Both layouts use the same terrain samples,
destinations and 50 m scale. Switching format repaints the marks over the
cached elevation raster. The exact archive `745798604d13` passed keyboard and
canvas-touch opening, format switching and closing in local Chromium, with
the live terrain raster and original navigation actions. The loopback fixture's
favicon returned 404. Source and capture receipts accompany the candidate.

The Conversation surround uses the pinned Proyección `fee3570c516d`
renderer. Its native heading combines the Conversation glyph, the themed
focus accent and title typography. Raster density follows the actual placed
scale of the embedded app's header. Archive `94596951a02a` passed the
canonical mount path with a loopback Conversation fixture. Keyboard focus
returned to the world after minimizing. Touch movement and jumping stayed
available beside the panel, and moving it or rotating the viewport preserved
the iframe and its draft. Desktop, portrait and landscape captures are
retained with the exact package.

The early software render timings cover short fixture runs. The latest host
also changed atmosphere, so those timings do not isolate HUD cost. Use one
physical device and matching atmosphere for the final comparison. Reconcile
portrait treatment and the rest of the art direction against the selected
private Gemini references before the visual acceptance.

### World and application HUD in the Character candidate

This inventory follows the host wiring in `908f26f`, which pins Proyección
`02bf284`. Presentation remains conditional on the scene, visitor authority
and a successfully painted HUD. The protected release has its own selection.

| Surface | Spatial presentation and owning action path | Browser surface or remaining check |
| --- | --- | --- |
| Initial entry, passage and recovery | `PassageHud` and `RecoveryHud` use the world's room handoff and existing retry action when the overlay can paint. | Initial sign-in and boot are browser controls. Check retained focus after a real graphics loss and restored draw. |
| World status, movement and dock | `WorldStatusHud` and the toolbelt project room labels, sound, notices, movement help and contextual actions. Locomotion uses separate HUD inputs for steering and vertical motion. | The browser controls take over before a successful draw or when the overlay is unavailable. Check pointer cancellation in a physical touch session. |
| Minimap, doors and pointing | `WorldMapHud`, `DoorPromptHud` and `CreationHud` use the terrain raster, room exits, proximity and current pointed target. | The underlying browser controls preserve their existing actions and serve as fallback. Keep host-owned travel and selection checks in the two-visitor journey. |
| Appearance and graphics | `SettingsHud` renders the selected appearance and video controls. `HudLookPreview` previews the local theme in the existing layer. | Theme and input choices are visitor-local where the host defines them that way. Confirm per-actor appearance readback after the protected selection. |
| Creation and play | The toolbelt and `CreationHud` expose contextual creation and pointing actions. | Garden editing, layout authoring and playable forms retain browser UI. Verify create, edit, cancel and undo with a second visitor before migrating them. |
| Conversation and Activity | `ConversationDisplay` draws the title and window controls around the canonical Conversation iframe. `WorldActivityHud` projects the existing history and selection. | The mounted composer, attachments and voice stay in canonical Conversation. Moving, resizing and minimizing remain local to the visitor. |
| Matter, exhibits and visits | `MatterWorktableHud`, `CollectionHud` and `VisitHud` project the real scene, part inspection, edition choices and share/follow/clear actions. | A selected Nexus viewer retains its own presentation. The protected visit still needs separate authorized visitors and full entry, share, clear and return evidence. |
| Beacon and Harmonic Lab | `BeaconHud` projects the existing launcher and controls on compatible viewports. | The browser fallback serves small or unavailable layers. The Harmonic Lab panel remains its selected embedded app. |
| Character workshop | The world table and direct web viewer both use the Three.js renderer and the same typed pose and note operations. | Room entry, review authority and presentation are Holodeck-owned. Fixtures proved independent orbit and the exact shared frame. Protected visitor acceptance remains open. |

## Owner-selected exhibit revisit

Candidate `96a0cbef5815` from `a6fe224` retains up to three earlier
publications explicitly selected by the room owner. The catalog opens
only the exact pinned revision each visitor can still access. An open
edition survives a newer publication and parks if the source grant is
revoked. The visible gallery plinth keeps its own edition binding.

The exact 84-payload package passed 377 Node tests, with two optional
cases skipped. On RTX 2060 and Pi 5, two fixture identities saw the
appropriate editions, preserved the old open edition across a new
publication, and lost access after revocation. A fresh RTX Chromium
session reopened the old exact edition from the catalog. The live
native owner separately previewed a real Nexus edition in Matter,
verified the preview left the room unchanged, and returned outside.
The deployment dry run passed. The protected selector and the shared
world stayed in place while the game was in use. A production cutover
and independently authenticated visitor acceptance remain pending.

## Worn approach trail and verge

The existing trail leads into the house paving. Its compacted middle has
less loose gravel, while ground grain and broad soil variation carry
through the verge and joints. Close flagstone shapes retain their original
course warp and fade into the same bed at distance. The terrain material
adds no textures or draw calls.

The separate-scuff experiment was rejected on the physical Pi 5. It
raised the Normal GPU median at dusk from 22.3–23.0 ms in repeat
baseline runs to 26.5 ms. It also darkened the sampled foreground at
dusk. The revised shader reuses one dust field for the tread, verge and
flagstone warp. In the matched noon crop, its average grayscale value
stayed at 149.6/255 and the pixel standard deviation fell from 6.24 to
4.67. The dusk crop went from 62.24 to 60.14/255.

The second experiment `cb4ecc10bd0e` matched the camera and draw counts
in both profiles. At 336 × 240, Normal recorded 33.4 ms p95 at noon,
dusk and night on both versions (160 draws, 349,220 triangles). At
264 × 189, Livianos recorded 16.7–16.8 ms p95 on the revised candidate
(93 draws, 173,153 triangles). The second fixture identity resolved
the same door and made zero Sand3D requests in Livianos. All 477
required tests passed with two optional skips.

The frame-time percentiles hid a dusk GPU cost in the second experiment.
The unpaired V3D timer showed 25.5 ms at dusk and 25.4–25.7 ms at night.
Normal's matched baseline dusk runs were 22.3–23.0 ms and its night runs
were 24.6–25.2 ms. The second archive stayed in qualification.

The material-only candidate `4948f734eb53` from `75daef5` retains the selected
apron shader and limits the change to the packed earth, gravel and
roughness. The V3D median was 21.8 ms at dusk and 24.7–25.2 ms on
two night samples. Each used 240–245 GPU results. The near-baseline
night timings temper the apparent dusk gain. This comparison supports
shipping the material without either flagstone branch experiment.

In a separate solo Normal noon run, the published GPU medians were
25.5–26.1 ms and the material-only candidate was 26.8–27.1 ms.
Both produced an occasional 49–50 ms p95; two of the candidate's
three noon samples were at 33.4 ms. The candidate noon crop remained
at 149.6/255 with reduced variation, and the dusk crop retained the
published brightness (62.24 against 62.49/255). This is a material
comparison with a roughly 1 ms noon cost, not a general speedup.

The repeated solo Livianos night samples measured 14.8–15.0 ms GPU
on the published package and 15.2–15.6 ms on the candidate. The
candidate p95 was 16.8 ms in two samples and 33.3 ms in one.
The exact candidate passed 477 required tests, two optional skips,
and both physical render profiles. Its independent second fixture
visitor resolved the same door and requested no Sand3D in Livianos.

Fable High reviewed the tradeoff between extra noise and dynamic branches.
The completed Opus 5.5 High review found no shader-logic problem and
reported a non-applying diff and a parser error. Applying the exact
reviewed patch to the real Git preimage in an isolated index yielded
the exact expected output blob. Both Git blobs passed Node syntax checks,
and the archived candidate compiled and rendered on Pi WebGL. The
two reported source failures did not reproduce.

Protected selection completed with `4948f734eb53` active and
`a4301a1817a57` retained. The served Brotli client matched the selected
archive. The health response and all 14 sampled state files matched.

## Shoreline terrain response pilot

The exact published pre-trail package `a4301a1817a57` supplied the
same dusk bank, submerged camera and aerial basin view on physical Pi 5
in both profiles. In the older bank pose, Livianos at 363 × 244 used
14.17 ms median GPU and 16.7 ms p95. Normal at 660 × 445 used 36.75 ms
median GPU and 50.8 ms p95. The existing water showed animated warm and
purple sky reflection. Its dark foreground bank transition was still
understated.

Fable High recommended improving contact in the terrain material and
leaving scene reflection captures for a separate, measured pass. The
water-only signed-depth varying is unavailable on the terrain shader.
The trial uses the terrain's interpolated radial height for the same
water datum and its smooth normal for slope. Sampler slopes along the
local pilot bank had median 0.575, with 5th–95th percentiles 0.415–0.643.
The archived pilot `bb4b480c5c15` adds no textures, geometry or
rendering passes. All 477 required tests passed with two optional skips.

A same-program on/off sequence produced only a subtle appearance
difference in the familiar bank view. Geometry was stable in the
Livianos bank run, where on/off GPU medians overlapped at the latter
end (16.29–16.49 ms) after a faster 14.66 ms first off sample. Normal
showed both GPU variation and a different terrain representation in
one off sample, so its bank timing is not a qualified delta.
A later terrain scan showed the older bank camera's actor anchor was
2.28 m above the water datum and about 4 m from the nearest crossing.
The closest contact patch is near `u=.0151022, v=.258227`, with dry
ground toward decreasing u. Reframe the contact there and use a settled
tile set before deciding if the material merits a release. The pilot
is separate from production.

The follow-up moved the actual render camera to the registered edge
and took fixed eye-height and grazing views in Pi 5 Livianos at dusk.
The matching poses and draw/triangle counts held through the on/off
samples. Eye-height GPU medians overlapped (14.36–15.42 ms off,
14.72–15.44 ms on). Grazing medians also overlapped (16.04–16.30 ms
off, 16.10–16.37 ms on). These compare the uniform within the same
compiled shader and do not isolate its cost against the legacy
program. The grazing image still had a distinct border despite the
small change in bed tint. That leaves the pilot unselected and locates
the next comparison on the dry-to-shallow transition at that edge.

### Ramp the shallow reflection

The next experiment controlled water coverage as well as the wet bank.
At grazing cosine 0.055 and signed depth 7.5 cm, the published optical
curve reached 0.672 opacity. The exponential reflection coverage reduces
that sample to 0.231–0.356 across the capped swell footprint range.
Published and candidate reach 0.8 in the deep path and the backface
formula is identical. The edge follows the signed bathymetry and uses
the existing swell footprint to widen resolved grazing pixels.

Candidate `8127ce5e1092` showed a softer dusk transition on Pi 5.
At the same light-profile grazing camera, four of five fixed luminance
transects reduced peak steps. The strongest fell from 4.29 to 3.29
grayscale levels per pixel. The selected steps were still perceptible.
The Livianos dusk p95 stayed at 16.7–16.8 ms across both builds. Normal
dusk timings varied within a run, so they did not demonstrate a speed
change. The exact two-identity fixture received the existing signed
flight pose, one splash and repeated wake updates.

Fable High proposed the exponential ramp and a slope-aware wet band.
Opus 5.5 High identified a possible glow inversion on the dry bench at
night and a change in the submerged bed when the camera crosses the
surface. The follow-up scales the sheen by daylight and makes wet soil
independent of camera height. The water fade returns to the original
optical formula just before the eye crosses the surface. The first
physical follow-up caught an interpolated negative literal tokenized
as a decrement. The corrected source parenthesizes that datum and
requires its own real-render qualification.

The corrected stage `7d4b282fc6ac` from `e9c44ef` passed 477
required tests with two optional skips. The exact Opus re-review
confirmed the now-parenthesized literal, continuous branch bounds and
the preserved deep and backface optical formula. A two-identity
Chromium check waited for both particle systems and observed one
splash plus four wake updates with no page or shader errors.

The first matched corrected dusk run retained the 16.7 ms p95 in
Livianos. Normal's close view was slower in both samples (82.7–83.3 ms
p95 against 66.8–67.4 ms). Its grazing frame p95 was similar to the
baseline. The close Normal result requires replication under matched
conditions before selection.

The corrected nighttime crossing measured ten exact camera heights
from 18 cm above to 12 cm below the surface over a 28.6 cm shallow
bed. Both shader uniforms matched the physical pose to within 1 mm.
The named profiles rendered the exact corrected archive at the
same dusk poses. Livianos also kept its measured frame p95 at
16.7–17.3 ms through the noon and night cases.

The Pi reported 85.6 °C and active frequency and thermal limits
during the late part of the test batch. The reading was after the
initial Normal samples and cannot establish their per-frame cause.
The protected package remained selected while comparing the Normal
close pose again with recorded start and end device telemetry.

In a second normal repeat at comparable initial temperature, the build
difference was one draw and exactly 44,833 triangles, matching the
default avatar mesh. The shader comparison then excluded the same
mesh in both windows. The exact camera, 111 draws and 143,451 triangles
matched. Before/after sensors recorded no active flags on either
isolated run. The baseline covered 75.2–79.6 °C and the candidate
76.3–81.8 °C. Frame p95 was 50.7 and 66.8 ms on the baseline and
66.7 ms in both candidate samples. GPU median was 31.1–31.7 ms before
and 32.5–33.5 ms after, a 1.6 ms increase averaged across the two
samples. This is a material improvement with a measured cost.

The protected cutover selected `7d4b282fc6ac` from `e9c44ef`.
The exact served client, runtime health, protected audience and
14 state files matched. `4948f734eb53` remains the immediate rollback.

## Perspective sky coverage for displaced cameras

On the exact shore release `7d4b282fc6ac`, Pi 5 Livianos recorded
905 native render draws during orbit and 24.8 m of flight. The
rendering camera and sky center coincided in those frames. The diagonal
in the earlier shoreline capture came from a fixture that changed the
render camera after the sky update. That fixture moved the camera
11.52 m from the sky center of the 10 m dome.

A 65 × 65 real WebGL target rendered the shipped vertex shader with
a test-only direction marker and the same sphere. The shore release
covered all 4,225 pixels for zero offset, both 3.2 cm offsets and a
5 m offset. At 5 m the center direction was already wrong by 30.44°.
Coverage fell to 22 pixels at 12 m and zero at 50 m. At zero offset
the foreground depth marker stayed opaque and red.

Fable 5.2 High recommended a rotation-only projection. The same
draw now takes world-space directions into the active rendering
camera's view and projects them at far depth. The CPU eye still owns
underwater optics and lighting. The candidate has no new rendering
pass, texture or bundled asset. Opus 5.5 High reviewed the actual
diff. The world stage places the atmosphere at the scene root on
the same world axes as terrain and reflected water.

The selected package `20835117a7cd` from `8543100` covered all
4,225 pixels at each of six offsets in both Pi 5 profiles. The
decoded center error was 0.31° in every sample. The depth marker
remained intact. The shifted game camera no longer showed the
diagonal and ordinary flight registered 25.1 m in Livianos and
23.1 m in Normal. The two-identity check saw both panorama textures,
a flight broadcast, one splash and two wake updates. All 477
required tests passed with two optional skips.

Protected selection completed with exact served bytes, health,
audience and 14 sampled state files verified. Immediate rollback is
`7d4b282fc6ac`.

## Local bank reflection pilot

The bay at `u=.016, v=.258227` gives two real shoreline angles
facing the grass bank and rock outcrop. On the selected sky release
`20835117a7cd`, the water in those views reflects the cosmos and
sky. The silhouette of the bank is absent from the reflection.

Fable High recommended a terrain-height lookup inside the existing
water material. A planar reflection would redraw the scene and would
misalign with the torus curvature. The pilot samples a fixed 160 m
square from the canonical terrain, including the curved elevation in
the local frame. The RG8 raster is 50 KiB. It only builds in Normal
with explicit `?reflejos=orilla` and near the bay after detailed
terrain settles. It reuses the terrain worker and adds no draw pass.
The material fades out before the viewer leaves its patch. Livianos
selects the original water material.

The first shaded comparison showed reflections of the bank with
excessive serration. Fable's focused review recommended a calmer
bank-only normal, a wider angular hit and overlapping contributions
from the near samples. The smoother physical comparison preserved
higher-frequency ripples on the sky reflection and reduced the
hard notches from the bank. The height solver with three iterations
was checked at all 25,600 cells. Its largest unquantized height
residual was 5.7 mm.

Opus 5.5 High identified two reserved GLSL identifiers, a transition
that could pop and the single worker request's possible disruption
of tile scheduling. The shader compiled after renaming the identifiers.
The bank contribution now fades with viewer range, camera immersion
and low reflection elevation. The exact smoother image still had
one worker turnaround near 858 ms on Pi. Candidate `6a1c78c120bf`
from `df63c5d` builds eight 20-row batches through the same queue.
The focused test verified byte equality with the full raster and
priority for terrain work after an in-flight bank batch.

The final worker-loss correction, `a403f7f`, restores the ordinary water
material and clears any partial raster while retaining the last committed
terrain. The regression first installs the reflection, stops the worker,
then checks the water material after switching to Livianos. An additional
regression stops the worker between rows and checks that the committed
tiles remain visible. The full Node suite passed 479 tests with two optional
skips. Opus 5.5 High reviewed the corrected runtime. Two independent
browser fixture identities selected Normal and Livianos in the same world. Their
materials differed as intended and the second browser received the signed
flight, splash and wake updates. These fixtures used controlled identities.

The resulting archive `d9ec4391f1f4` uses the existing 88-file inventory
and adds 1,610 Brotli client bytes and 678 worker bytes to the selected
sky release. In a physical Pi 5 comparison at dusk, both runs used this
exact package, Normal mode, the same two poses, 660 × 445 buffers and
identical draw and triangle counts. The diagnostic hid the same human
mesh in both runs. The reflection softened the reflected bank in both
views. The two 90-frame windows at each pose measured GPU medians of
25.91–25.96 ms without the effect and 28.22–30.20 ms with it, facing the
bank. Along the shore they measured 26.98–27.23 ms and 29.97–31.69 ms.
The corresponding frame p95 was 33.4–50.7 ms without it and 66.6 ms
with it. Both trials arrived at the thermal soft limit and the
reflection trial started warmer. These are observed costs on the device,
not a thermal-isolated estimate of shader cost.
The same build on the physical Pi in Livianos, with the opt-in URL,
used the standard water program and requested zero bank rows. The four
90-frame windows measured 13.38–15.09 ms GPU median and a frame p95 of
16.7 ms in three windows and 33.4 ms in one.

Keep this candidate out of production. The current appearance is subtle
for the cost observed in Normal. A future comparison should first reduce
the reflected ray's texture reads and retain the smoother grazing-view
silhouette. The selected release remains `20835117a7cd` with rollback
`7d4b282fc6ac`. The pilot covers the relief of the bank. Vegetation,
rocks placed as props, buildings and dynamic entities still need their
own reflection treatment.

#### Shorter bank sampling

Fable 5.2 High proposed exact per-distance slope bounds. A conservative
bound sampled from the real raster puts even the furthest tap's cutoff
above 25° of elevation, outside most of the grazing views in this
comparison. The shorter candidate reuses Fable's inverse normalization
and hoists the UV and height decode, while sampling at 2.4, 7.1, 25 and
49 m with a modestly widened transition.

A deterministic CPU comparison used the decoded raster and 776,160
directions around the bay. Against the seven-sample version, the four
samples shifted the raw reflection weight by 0.010 at p95. A loss
from above 0.25 to below 0.10 occurred on 0.18% of the directions with
reference weight above 0.25. This compares the coverage of the two
approximate shaders before Fresnel, shading or motion. Source
`f00ba5a` builds as `9179b7880e8e`, changing only the compressed client
and package integrity record relative to `d9ec4391f1f4`.

Opus 5.5 High confirmed the normalization, coverage and GLSL ES 3
changes and identified the gap between 7.1 and 25 m as a possible source
of brightness variation in motion. Its proposed alternate near positions
and transition widths were checked on the same CPU sweep. They changed
the p95 raw weight error by less than 0.0005 near the chosen width, with
mixed results on low-input-angle coverage. The GPU candidate retains
the measured four positions. Its farthest texel stays at least 8 m
inside the chart. All 479 Node tests passed with two optional skips.

The physical Pi 5 comparison used the exact four-sample package with the
effect on and off. Camera poses, draw counts, terrain coverage and
660 × 445 buffers matched. Facing the bank, the two 90-frame windows
measured GPU medians of 25.73–25.98 ms off and 27.48–27.79 ms on.
Along the shore they measured 26.80–27.24 ms off and 28.44–29.25 ms on.
Against the same package with the effect off, this is an observed
increase of 1.51–2.06 ms. The slower frame p95 was 66.6 ms in one
grazing window, supporting opt-in use. Temperatures started 2.8°C
apart. Current throttle flags were clear at both endpoints.

The physical browser traversed 46 camera poses at dusk with live
ripples, then left the bay and recovered the ordinary water program.
Livianos on the same Pi used standard water and requested no bank
rows despite the opt-in query. Its GPU median ranged from 13.67 to
14.32 ms, with frame p95 between 16.7 and 16.8 ms. Two separately
authorized fixture visitors exercised the Normal and Livianos split,
the scoped flight broadcast, splash and wake. Their accounts were
controlled for the fixture.

The protected release selects `9179b7880e8e` with `20835117a7cd` as
rollback. The deployed client and worker match the qualified archive.
The receiving route kept the access challenge and all 14 selected
state checks passed. A fresh exterior browser fixture opened the
positioned link at the cove and activated the reflection through
`?reflejos=orilla`. The standard route retains existing water.
An independently signed-in participant visit is still open.
