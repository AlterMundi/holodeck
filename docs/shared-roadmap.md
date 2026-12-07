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

The [Explorer boot sole comparison](character-motion.md#explorer-boot-sole-contact)
tracks dry touchdown and the handoff to ground gait. The physical
receiver separates visible contact, interpolated position and pose
signals. Follow independently signed-in acceptance and the remaining
remote landing work in [motion #21](https://github.com/AlterMundi/holodeck/issues/21).
The [jump mixer check](character-motion.md#ordinary-jump-base-animation-weights)
confirmed the early idle blend in the pilot and a separate Pi 5 observer.
With W held through takeoff and descent, the moving-jump fixture also
showed the walking blend while the pilot reported no support. The
observer's rendered root was 53–58 cm above the analytic terrain at
the sampled walking weights. The [interleaved comparison](character-motion.md#interleaved-moving-jump-comparison)
found that keeping the air clip in a diagnostic suppressed the
early walking blend, while the measured observer boots were still
above terrain at the first sampled ground state. A [render-input trace](character-motion.md#render-input-and-boot-clearance-on-the-observer)
found that the observer animation layer received positions above
the height thresholds for terrain landing contact and general foot
placement in those first ground samples.
The [sampled yaw boundary check](character-motion.md#ground-steering-across-the-yaw-boundary)
exercised two 60° heading-target changes on the ground with W held.
The sampled mesh orientations showed no wrap-sized step in either
fixture view. Direction between samples and visual settling remain open.
The [low-flight yaw check](character-motion.md#low-flight-steering-across-the-yaw-boundary)
measured signed mesh headings in both fixture views. The last sampled
heading was within 0.1° of the target on the pilot and 1.5° on the
observer. The test used a scripted step change in the camera target.
The [boosted flight extension](character-motion.md#boosted-flight-steering-across-the-yaw-boundary)
also checked the observer's flight-to-boost-to-flight sequence and
straight-line displacement between the pilot's start, pre-release
and final browser samples. A separate follow-up recorded the game
position in the DevTools-dispatched W key-up listener and measured
1.265 m of straight-line displacement to the last sample in both trials.
The [companion range check](character-motion.md#remote-companion-visibility-on-return-into-range)
confirmed that the retained companion began drawing in the main scene
after the Pi 5 observer returned inside 30 m of the Explorer. In a separate
fixture approach using DevTools input, the companion drew and its root
stayed 1.01–2.16 m from the received Explorer position while the Pi 5
observer's avatar stayed fixed.
The [Mosaic loading helmet release](STATUS.md#mosaic-loading-helmet--2026-12-07)
reduces the palette change during a delayed detail load. The local
placeholder remains visible with both detail requests unavailable.
The other loading silhouettes and independent visitor acceptance remain in
[loading art #55](https://github.com/AlterMundi/holodeck/issues/55).
The [Casa Linterna exterior loading check](environment-art-revamp.md#casa-linterna-through-an-interrupted-exterior-load)
recorded both detail levels in a fixed-camera loopback fixture, separate
collision registration, and denial of the exterior assets. The generic
silhouette survived failed downloads and still understates the authored
portico.
The [walking check](environment-art-revamp.md#walking-into-the-casa-linterna-entrance)
sampled two keyboard approaches that came to rest short of the facade
and the doorway. E reached the fixture hall in software Normal and
physical Pi 5 Livianos. Independent signed-in entry and exit remain open.
The [return and distance-band check](environment-art-revamp.md#casa-linterna-detail-thresholds-and-return-to-the-path)
verified the E return to the authored exterior landing in software
Normal and Pi 5 Livianos. Both selected the expected detail models on
either side of the distance band.
The [moving detail check](environment-art-revamp.md#walking-across-casa-linternas-detail-thresholds)
found a single switch per crossing and one visible house model in all
sampled frames in controlled software Normal and Pi 5 Livianos fixtures.
The [base-color comparison](environment-art-revamp.md#casa-linterna-base-color-comparison)
isolated a source of the daytime brightness step in one SwiftShader
facade crop. A matched owner-authored detail pair remains open.
The [fixed night comparison](environment-art-revamp.md#casa-linterna-at-night-across-detail-levels)
reproduced the step in a facade crop in software Normal and on
physical Pi 5 Livianos.
The [author export reproduction](environment-art-revamp.md#reproducing-the-selected-casa-linterna-exterior)
identified the source that reconstructs the selected exterior pair.
The [stone palette measurement](environment-art-revamp.md#casa-linterna-stone-palette-in-the-selected-export)
found that the court's distant materials keep their base-color factors
while dropping the map. The main limestone's far color is within one
RGB8 step per channel of its unweighted texture mean.
The [distant court palette preview](environment-art-revamp.md#casa-linterna-distant-court-palette-preview)
tested the measured multiplier on a facade crop in software by day
and night and on the physical Pi 5 at night. The original exported
assets remain selected.
The [adjusted-palette walking check](environment-art-revamp.md#walking-with-the-adjusted-casa-linterna-court-colors)
recorded one sampled switch per crossing with the browser-only color
change. Draw records included the three adjusted materials in both
profiles. Visual continuity on a revised owner edition remains open.
The [exported court palette candidate](environment-art-revamp.md#exported-casa-linterna-court-palette-candidate)
retains the near and collision artwork exactly and changes three
distant material colors. [Draft #280](https://github.com/AlterMundi/holodeck/pull/280)
targets the author branch. The fixture rehearsal selected the candidate
and restored the previous exterior, covering the asset digests and
denial to an uninvited fixture identity. Owner publication and signed-in acceptance remain open.
In an isolated pilot selector diagnostic, all ten sampled unsupported
descent frames retained air. The observer's first sampled non-air state
was near the analytic floor, with a remaining mismatch in the rendered root.
The [boot sample comparison](character-motion.md#boot-samples-during-the-moving-jump-return)
shows root height and boot clearance diverging. The diagnostic's last
idle snapshots had boots 0.45–1.17 cm above terrain and roots 47–52 cm below.

The [Sand3D receiving recheck](environment-art-revamp.md#receiving-recheck-after-the-explorer-landing-update)
confirms the existing approach planting and the zero-download Livianos
route. The [Pi 5 missing-model check](environment-art-revamp.md#walking-the-approach-when-the-planting-fails-to-load)
verifies the approach stays walkable with all three Sand3D models unavailable.
The [fixed-pose draw comparison](environment-art-revamp.md#fixed-pose-sand3d-draw-cost-on-the-installed-build)
confirms three extra calls and 12,916 triangles in Normal. Every
timing arm overlapped thermal limiting even though the board began
unthrottled. The [current-client comparison](environment-art-revamp.md#current-package-colour-and-thermal-checks)
measured the day and night verge contribution and recorded the
physical thermal cutoff before a paired Normal timing sample.
The exact client entered the route in Livianos with zero Sand3D
requests and no planting batches.
Direct SSH to the RTX 2060 receiver returned `No route to host`.
A smaller Pi fixture hit the thermal cutoff before a timed leg. Track sustained
cost and the remaining landscape review in
[biomes #25](https://github.com/AlterMundi/holodeck/issues/25).

The [Conversation keyboard follow-up](a2ui-migration.md#world-keyboard-input-after-closing-conversation)
showed that W moved the Explorer after closing the panel in Normal and
Livianos, both rendered by SwiftShader. The
[receiving release](STATUS.md#world-keyboard-focus-name--2026-12-07)
adds the accessible name to the canvas. The [Orca trace](a2ui-migration.md#linux-accessibility-readback-after-closing-conversation)
generated the canvas name after native Enter on the minimize button.
A [Pi 5 check](a2ui-migration.md#physical-pi-5-keyboard-return) verified
the focused canvas name in Chromium's accessibility tree and W
movement in both graphics profiles.
Track independent participant and other screen-reader checks in
[HUD #16](https://github.com/AlterMundi/holodeck/issues/16).
The [short touch editor check](a2ui-migration.md#touching-the-retained-composer-after-the-minimap)
confirmed that tapping the visible composer after the minimap resumes
editing the retained draft in the same cross-origin iframe. This used
Chromium touch emulation.
The [compact send check](a2ui-migration.md#one-send-after-the-compact-minimap)
received one original in the mock Gateway and kept the draft until the
fixture acknowledgement. Actual phone-keyboard acceptance remains open.
The [focused draft during context loss](a2ui-migration.md#draft-editing-through-dual-webgl-context-loss)
remained editable through dual WebGL loss and restoration. Browser
texture errors leave world rendering recovery open.
The [restored world upload trace](a2ui-migration.md#texture-upload-trace-in-the-restored-world)
recorded uploads mismatched to the observed bound texture allocation
and duplicate morph-target allocations on archive `3bb32179245d`.
The [property-getter control](a2ui-migration.md#the-restored-renderer-property-getter)
recorded duplicate morph allocations in the control run and none in
the run that retained the restored getter. General material upload
errors occurred in both traces.
The [payload-identity trace](a2ui-migration.md#identifying-the-remaining-instanced-texture-uploads)
matched the material-upload after-call errors to instanced matrix and
bone textures. The [warm-cache comparison](a2ui-migration.md#resetting-the-instanced-material-cache-after-restoration)
drained queued errors before uploads. It recorded fresh matrix errors
in the control and none in the local cache-reset arm. Bone uploads in
the control added no fresh error codes. The [matched exterior captures](a2ui-migration.md#exterior-lighting-after-a-matched-webgl-restore)
showed that exterior colors still changed after a cache reset in Light
mode on SwiftShader and Pi 5. With the cache reset applied, a sky
environment cube rebuild recovered the sampled colors on SwiftShader
and Pi 5. The SwiftShader run that kept the material cache intact
retained small differences in the grass and path crops after rebuilding
the cube. In Normal mode at a matched low-resolution tier with shadows
disabled, the same combined repair brought the mean difference below
0.002 levels in both sampled terrain crops on Pi 5 and SwiftShader.
A controlled repeat at the same resolution forced the shadow flag on
and confirmed a directional shadow map was allocated. The terrain
color samples met the same bound. The larger controlled 561 × 376
fixture reached a mean difference below 0.001 in both terrain crops
on both renderers. Natural higher tiers, terrain shadow sampling,
cast-shadow shapes and production recovery remain open.

A receiving readback on 2026-12-07 matched the served client to the
fixture bundle. The fixture and installed manifests agreed, and all
104 payload digests matched on both. The installed rollback passed
file digest readback.

The [shadow-control probe](a2ui-migration.md#shadow-controls-and-the-restored-renderer)
observed that Three replaces its shadow-map object on restore. The
usual color crops did not reach the measured darkening threshold.
The isolated SwiftShader and Pi 5 runs both found the graphics
selector still updating the retired object after WebGL restored.
A source-level check reproduced the stale shadow state in both
switch directions. A diagnostic that forwarded shadow-enable writes to
the replacement object recovered off → on → off for Livianos →
Normal → Livianos on both renderers. The production change and cast-shadow qualification
remain open.

The [Matter renderer recovery check](a2ui-migration.md#matter-worktable-during-renderer-recovery)
covers project, piece, cut and input handoff across both renderers.
Independent participant acceptance remains in [HUD #16](https://github.com/AlterMundi/holodeck/issues/16).

The [Teleport renderer recovery release](a2ui-migration.md#teleport-during-renderer-recovery)
is served in `f4f906202e5b` with `4319d665c318` installed for rollback.
The catalog and touch toolbelt action remain usable under dual WebGL loss.
The [qualification record](https://github.com/AlterMundi/holodeck/issues/16#issuecomment-7464550706) tracks participant acceptance.

The [cold Teleport catalog update](STATUS.md#teleport-catalog-on-a-cold-opening--2026-12-06)
is served in `467f44320c94` with `f4f906202e5b` installed for rollback.
The destination list can open while the station warms. Compact touch
keeps 44 px targets until close. The
[qualification record](https://github.com/AlterMundi/holodeck/issues/16#issuecomment-7464812194) tracks exact-package checks,
actual phone acceptance, and separate cold rendering performance work.

The earlier comparison build is `0690d4dae3a8` with `c23604b6b84f` installed for
rollback. In isolated visits on the exact package, the
[map and dock](https://github.com/AlterMundi/holodeck/issues/16#issuecomment-7455614930)
retain their own theme across reload in both Pi 5 graphics profiles.
[Teleport camera and input](https://github.com/AlterMundi/holodeck/issues/16#issuecomment-7456136983)
stay local and Escape restores the world controls. A
[cold catalog](https://github.com/AlterMundi/holodeck/issues/16#issuecomment-7456238448)
could time out reading a successful response on that historical build.
The internal ready mark can precede usable targets in other openings.
The earlier [Reduce Motion regression](https://github.com/AlterMundi/holodeck/issues/16#issuecomment-7456532143)
held a confirmation for about 1.2 s after a preference change on the old build.
The [live preference release](STATUS.md#live-reduced-motion-in-teleport--2026-12-06)
serves `95ec7abfa3e3` with `467f44320c94` installed for rollback.
The open instrument applies the change and a pending confirmed trip
completes once. [Qualification evidence](https://github.com/AlterMundi/holodeck/issues/16#issuecomment-7465313295)
tracks independent participants and actual phones. Projected pointer readiness
remains open under HUD #16.

[Two-viewer motion](https://github.com/AlterMundi/holodeck/issues/21#issuecomment-7455772659)
shows takeoff and landing at full world scale on the physical Pi 5
observer in Normal and Livianos. The
[crouch and companion check](https://github.com/AlterMundi/holodeck/issues/21#issuecomment-7455720439)
uses a fixed Livianos observer camera. The
[current microphone check](https://github.com/AlterMundi/holodeck/issues/21#issuecomment-7456483795)
used the served Conversation assets and generated PCM. Explorer's mouth
moved and settled after discard in the local view, and the same avatar
stayed at rest in the other fixture view. These runs used separate fixture
identities. Independently signed-in visits, physical microphone and
phone checks, and the authorized remote voice path remain open.

The [room-map recovery release](STATUS.md#room-map-recovery-during-webgl-loss--2026-12-06)
first served in `82ff4e4dbd19` with `a07f694cdaf4` for rollback. It
preserves the destination and existing focus owner when both WebGL
contexts fail. On package `95ec7abfa3e3`, cabin map focus, marking and the
confirmed return still work after recovery. [The active-package repeat](a2ui-migration.md#topic-cabin-map-after-both-contexts-restore) confirmed the same map behavior with HUD context loss first on Pi 5. The cabin image remains blank
after both contexts restore, including after closing the map. Restoring
only the world context also degrades the cabin materials in Livianos on
Pi 5 V3D and in SwiftShader. A HUD-only loss preserved the cabin in the
desktop control. The physical Livianos approach shows the same blank
world after restoration in both the installed package and the GPU
terrain candidate. Rebuilding the environment cube recovered the isolated
cabin image pixel-for-pixel. The same diagnostic in the installed client
left the cabin degraded and the cube texture handle invalid. In the desktop
fixture, replacing that cube and forcing affected materials to select valid
programs brought back the arches and hatch. Re-uploading the cabin's four
texture atlases restored more surface detail. Providing a fresh PBR lookup
texture brought 94.7% of the sampled cabin pixels within two channel levels
of the pre-loss image. A follow-up traced the stale properties getter to
the avatar instancing layer. Restoring Three.js's new getter, clearing the
instancing caches, and rebuilding the instance buffer and sky cube reached
97.2% in the desktop fixture and 97.9% on a physical Pi 5 in Normal and
Livianos. The final traced intervals on the Pi showed valid program, texture
and buffer bindings, with the map still marked and focused. A desktop
repeat-loss fixture preserved the semantic map during dual loss and
subsequently confirmed one authorized return to the exterior. The same
diagnostic brought back the exterior on Pi 5 Livianos and allowed a
5.89 m walk in the same document without a passage request. The recovered
exterior retained a lighting difference and a WebGL error. A desktop control
restored the reference lighting by showing MML's hidden sky only during the
environment cube update. The Pi trace separately identified duplicate
morph-texture allocations in the restored context. A second restoration on
the Pi applied the diagnostic before the first draw, matched the exterior
crop pixel-for-pixel and recorded 12 successful morph texture allocations.
The local GPU terrain candidate also rebuilt a valid terrain texture and
matched the stock exterior crop pixel-for-pixel in that Pi fixture.
In the split-device fixture, recovery in the Pi owner browser preserved
the desktop guest's view and the Bridge and crew asset permissions for
both actors. The [installed Bridge repeat](a2ui-migration.md#bridge-appearance-after-a-confirmed-return)
reproduced the empty environment binding in `46931632b8af`. The avatar
instancing layer changed the restored renderer's properties getter in the
cabin and reassigned the pre-loss getter during the return transition. The
first sampled Bridge material after settling still used an empty environment
texture. Substituting the restored getter in the fixture gave all 40
sampled draws a half-float environment binding. The first Moia Surface
texel was nonzero and differed from the ordinary return. With the restored
getter in place, a cube camera update with the sky hidden matched none of
the seven ordinary-return texels. The following same-document update with
the sky visible matched all seven samples. With camera pose, projection and
clock held fixed on Pi 5 Livianos, whole-frame mean absolute RGB-channel error
against ordinary return fell from 44.88 to 3.85 after the visible-sky update.
Character appearance differed across screenshots. Three matched poses
from a scripted yaw sweep on that Pi showed lower error after the
visible-sky update. The Normal-profile repeat also showed lower image
error after that update, but shadows remained enabled after restoration at the 379 × 297
buffer that the ordinary run drew without shadows at two angles. The installed
pixel budget was then observed clearing shadows on the pre-loss shadow map
while the restored renderer used a different object. In one ordered
on/off/on diagnostic, the median callback interval was lower with
shadows off. The shadow-budget repair, a controlled performance benchmark,
physical input and signed-in acceptance remain open. DevTools-dispatched W key events
moved the recovered fixture avatar 3.96 m in Livianos and 4.07 m in Normal
in the same document. The first Moia Surface draw sampled after each walk
matched seven texels from the corresponding pre-walk draw. In the Normal
run the avatar and camera were within 2 cm of their final samples at the
first post-release check, 34.8 ms after key-up. Independently authenticated participants and
production scene recovery stay open in [HUD #16](https://github.com/AlterMundi/holodeck/issues/16#issuecomment-7467212405).

The [Settings recovery release](STATUS.md#settings-recovery-during-webgl-loss--2026-12-06)
first served in `a07f694cdaf4` with `3f5f95541f42` for rollback. The
active form and focus remain usable during dual WebGL failure and return to
spatial controls on the next opening after restoration. Participant checks
remain in
[HUD #16](https://github.com/AlterMundi/holodeck/issues/16).

The [touch ground-turn release](STATUS.md#touch-ground-turn-handoff--2026-12-06)
is served in `2d563ebe5574`. It keeps camera-relative movement immediate
while easing the avatar's visual turn when the touch stick engages or
re-engages. Pi 5 V3D checks covered both graphics profiles, and a
separate software-browser visitor observed the rendered turn. Actual
phone acceptance stays in [motion #21](https://github.com/AlterMundi/holodeck/issues/21).

The [Topics and worktable update](STATUS.md#topics-beside-the-worktable--2026-12-06)
is served in `35e710f96532`. The active worktable keeps its inspection
and exit affordance while Topics opens from the dock. Both fixture
input paths checked the topic dialog, focus and table exit. Direct
participant acceptance stays in
[HUD #16](https://github.com/AlterMundi/holodeck/issues/16).

The [confirmed arrival status](STATUS.md#confirmed-passage-arrival--2026-12-06)
is served in `1f9eeb8fc31a` with `7de4526ab182` for rollback. It uses the
existing 3D HUD for ordinary passages, with the accessible browser lane
as a fallback. The destination name appears after the move is confirmed.
Pi 5 V3D Normal and Livianos checked reduced motion. Two independent
fixture visitors completed the route. A separate Conversation fixture
preserved the mounted composer, its draft and focus. The browser-only
release keeps the installed world and receiving options. The already
tested street-lot candidate `4543ebfe8782` remains available for its
own cutover. Participant acceptance stays open in
[HUD #16](https://github.com/AlterMundi/holodeck/issues/16).

The [passage status and recovery lane](STATUS.md#selected-receiving-release)
first served in `7160f636b5e2` with `5dfc343f3eaf` retained for rollback. It keeps the
original astral art and the mounted chat readable alongside a slow
passage. Native and browser recovery use the original committed move.
The wider visual route and participant acceptance stay open in [HUD #16](https://github.com/AlterMundi/holodeck/issues/16).

The [installed fallback retry repeat](a2ui-migration.md#passage-artwork-during-fallback-and-retry)
keeps the portal artwork and retrieves the committed destination after
one passage POST in each physical graphics profile. The desktop
fixture observed the layout shift from the spatial status to the
browser status. The [keyboard repeat](a2ui-migration.md#keyboard-retry-and-focus-handoff)
verified spatial Retry in Normal and automatic browser Retry focus
after an injected HUD loss in Livianos. The
[compact landscape](a2ui-migration.md#compact-landscape-touch-retry) and
[portrait touch repeats](a2ui-migration.md#portrait-touch-retry) verified
the browser target's 44 CSS pixel minimum dimension and recovery with
touch emulation in both profiles. The [spatial touch check](a2ui-migration.md#spatial-retry-with-touch-emulation)
also recovered the committed destination by emulated touch on the
rendered 3D button in both profiles. The [Chromium accessibility tree](a2ui-migration.md#browser-accessibility-tree-during-passage)
exposed one live status and one focused Retry within the passage at slow
load in both profiles. After an injected HUD loss, Livianos exposed a
focused browser Retry and a live status with the same message. The
[arrival focus check](a2ui-migration.md#keyboard-focus-after-retry-arrival)
found body focus at the restored exterior and unnamed canvases focused
within the first four Tab presses in both profiles. The [local SwiftShader diagnostic](a2ui-migration.md#identifying-the-world-focus-target)
identified the world interaction canvas after the second Tab in runs
with spatial Retry and no injected HUD loss. Physical touchscreen,
assistive technology and independent production sign-ins remain open.

The [stable cinematic shading release](https://github.com/AlterMundi/holodeck/pull/151)
first served in `5dfc343f3eaf` with `07f180be988e` retained for rollback. The matched
physical Matter study isolated moving ambient-occlusion samples in Normal
and stabilized the archive at rest. The full visual route and participant
acceptance stay open in [world art #3](https://github.com/AlterMundi/holodeck/issues/3).

The [forward flight release](https://github.com/AlterMundi/holodeck/pull/149) first served
in `07f180be988e` with `7719f04d692e` retained for rollback. The pilot stays
inclined on the first frame after cutting forward flight and then
straightens before landing. The rest of the authored motion and live
participant acceptance remain in [motion #21](https://github.com/AlterMundi/holodeck/issues/21).

The [compact minimap update](https://github.com/AlterMundi/holodeck/pull/147) first served
in `7719f04d692e` with `dd3b60790378` retained for rollback. The relief and
keyboard focus survive rotation in both physical graphics profiles.
Shared HUD and live participant acceptance stay open in
[HUD #16](https://github.com/AlterMundi/holodeck/issues/16).

The [Settings and Appearance update](https://github.com/AlterMundi/holodeck/pull/145)
first served in `dd3b60790378` with `016531a5f419` retained for rollback.
Both physical graphics profiles, short-view choices, rotation and isolated
visitor settings were exercised. Wider shared HUD and live participant
acceptance stay open in [HUD #16](https://github.com/AlterMundi/holodeck/issues/16).

The [pine crown update](https://github.com/AlterMundi/holodeck/pull/143) first served in
`016531a5f419` with `76679319441a` retained for rollback.
The adjacent pine meshes share more silhouette area and the same rooted
tree crossed both ways between the near and middle tiers. Both Pi 5 profiles
retained their measured arrival walk cadence. Keep the remaining distance
transitions and independent acceptance open in
[biomes #25](https://github.com/AlterMundi/holodeck/issues/25).

The [arrival meadow material](https://github.com/AlterMundi/holodeck/pull/141)
previously served in `76679319441a`.
The existing ground detail and vertex placement carry distinct short
cover into the pine edge. The final shader recovered the matched Normal
daylight pacing and both profiles retained their measured walk cadence in
the controlled trials. Two separate fixture visitors observed the same
meadow walk. The broader landscape comparison remains under
[biomes #25](https://github.com/AlterMundi/holodeck/issues/25).

The [continuous flight to the inner woodland](environment-art-revamp.md#inner-woodland-in-flight-and-in-cinema)
checked one rooted crown across the skyline switch on physical Normal
and Livianos at local twilight and night. The [Cine correction](https://github.com/AlterMundi/holodeck/pull/209)
retains the same horizon as the regular player camera. Wider visual and
independently signed-in acceptance continue in [#3](https://github.com/AlterMundi/holodeck/issues/3)
and [#25](https://github.com/AlterMundi/holodeck/issues/25).

The [Moia Bridge fittings comparison](environment-art-revamp.md#night-detail-on-the-moia-bridge-fittings)
records the plate 09 warmth on the private consoles in both graphics
profiles and the public hall's guest view.
The [Moia ramp comparison](environment-art-revamp.md#amber-light-on-the-public-moia-trek-ramp)
records the plate 02 lighting transition on the public walk from the
terrain into the Bridge.
The [skyline light calibration](environment-art-revamp.md#low-sun-balance-at-the-woodland-handoff)
reduces the material step in the measured night crowns and retains the
previous distant and daytime colour. The physical comparison records
both canopy forms and separates local solar daylight from the Argentine
reference clock. The full reference-art review and signed-in acceptance
remain open in [#3](https://github.com/AlterMundi/holodeck/issues/3) and
[#25](https://github.com/AlterMundi/holodeck/issues/25).

The [Matter worktop cue](environment-art-revamp.md#matter-worktop-inspection-light-handoff)
keeps the inspection light from jumping on a slow frame while a piece is
loaded. The same room and worktop states still use the authored light
endpoints in a fixture with Matter mounted. The selected receiver archives
the Residencia and its former Matter route. The
[active Moia Trek arrival](environment-art-revamp.md#active-moia-trek-ramp-and-bridge)
leads to its Bridge and
[enclosed topic cabins](environment-art-revamp.md#moia-trek-topic-cabin-enclosure).
The physical guest round trip passed in Normal and Livianos from the public
ramp arrival. The paired-human fixture on the same package walked from the
ramp to the Bridge, entered an authorized topic cabin and returned facing
the hall. The [current-package ramp recheck](https://github.com/AlterMundi/holodeck/issues/3#issuecomment-7467212580)
records matched day and night views on physical Pi 5. The paired-human fixture
in Normal received the Bridge and Pilot. The guest in Livianos walked the
public hall with both assets denied. Neither traversal issued a passage
request. Independent signed-in participant checks remain open. The cabin
has a project station. The Materializador worktable and collection still
belong to the archived room, and Taller Claymon belongs to a separate house.
Track the reachable Materializador route and its exact project editions in
[#12](https://github.com/AlterMundi/holodeck/issues/12#issuecomment-7455813290)
and the material comparisons in [#20](https://github.com/AlterMundi/holodeck/issues/20).

The [night woodland comparison](environment-art-revamp.md#woodland-readability-at-night)
repeated the approach, woodland edge and inner lookout in both physical
Pi 5 profiles. After dark, the nearby tree material retains more texture
while the adjustment fades before the skyline switch.
Continue the wider moving scene and independent participant acceptance
through [world art #3](https://github.com/AlterMundi/holodeck/issues/3) and
[biomes #25](https://github.com/AlterMundi/holodeck/issues/25).

The [shoreline release](STATUS.md#shore-contact-readability--2026-12-06)
keeps the treatment near the waterline and fades its new bank reflection as
the camera submerges. Both Pi 5 graphics profiles verified the night view.
Two browser fixtures verified independent camera depth in the same exterior.
Independent signed-in participant acceptance remains open in
[water effects #93](https://github.com/AlterMundi/holodeck/issues/93).
The [dry spur release](STATUS.md#dry-spur-readability--2026-12-06)
carries the mineral soil from the near bank to the climb while preserving
the damp contact strip and the existing grove crop. The physical Normal
and Livianos route checks cover short walking windows and matched day
and night images. Sustained default-resolution Normal and independent
participant acceptance remain open in
[world art #3](https://github.com/AlterMundi/holodeck/issues/3).

The [Moia ramp at night](https://github.com/AlterMundi/holodeck/issues/3#issuecomment-7455943958)
remains walkable in both physical graphics profiles. Its illuminated
hatch reads farther away than the dark foot of the ramp. The
[continuous day and night walks](https://github.com/AlterMundi/holodeck/issues/3#issuecomment-7456596918)
completed eight Pi 5 rounds from the public arrival through the hall and
back. The guest fixture was denied the protected Bridge and crew assets.
The device warmed between profiles, so those runs do not isolate their
relative rendering cost.

The [Pi startup trace](https://github.com/AlterMundi/holodeck/issues/3#issuecomment-7456670505)
places much of the cold delay in synchronous GPU program queries before
the shell is drawn. The [draw attribution](https://github.com/AlterMundi/holodeck/issues/3#issuecomment-7456739798)
identifies expensive avatar, loading placeholder and Navegante programs,
and a separate first-draw cost for the real hull. In
[controlled variants](https://github.com/AlterMundi/holodeck/issues/3#issuecomment-7456817579)
disabling Three.js shader diagnostics left the wait in the first query
for active uniforms. The
[readiness check](https://github.com/AlterMundi/holodeck/issues/3#issuecomment-7456847582)
found pending programs in the production package on Pi 5 V3D and cheap
readiness queries through `KHR_parallel_shader_compile`. The SwiftShader
fixture lacked that extension. World art #3 owns startup qualification
and the ramp cue. These results are from controlled fixture visits.
Startup changes and independently signed-in visits remain unqualified.
The [current Pi 5 walk-in comparison](visual-play.md#moia-trek-startup-and-profile-persistence)
takes **47.8–49.0 s** to observed sustained movement with fresh Livianos
profiles and **13.1 s** after restarting with a retained profile.
With the HTTP cache and asset service worker bypassed at the next restart,
the server sent the complete client bundle and hull. That visit reached the
walking sample at 23.0 s. The benefit survived those asset
transfers. The experiment does not isolate which persisted browser cache
contributed to it.
The [world art evidence](https://github.com/AlterMundi/holodeck/issues/3#issuecomment-7465075944) tracks qualification of the cold first
visit on the actual artistic scene. A device or browser configuration change
has its own acceptance.

The [GPUCache isolation](visual-play.md#moia-trek-gpucache-isolation)
reproduced the long stall after parking only the Chromium GPUCache and
removed it after restoring the exact original directory.
A separate hold on Bridge, crew and Teleport model requests left the
longest startup task at 11.9 s and delayed Bridge and crew visibility.
[Follow-up evidence](https://github.com/AlterMundi/holodeck/issues/3#issuecomment-7465220120) tracks the remaining cold program cost.

The [cold graphics program trace](visual-play.md#moia-trek-cold-graphics-program-trace)
reproduced the initial wait in both graphics profiles on protected
package `95ec7abfa3e3`. The first two blocking program queries together waited
about ten seconds in each cold visit. Debugger attribution located the
water surface and the temporary ship marker at those calls. The process
trace puts most of the wait in CPU work on Chromium's graphics thread.
The native samples show V3D shader compilation and register allocation
in both intervals. Decoder timing and the submitted programs point to
the first coarse terrain and water draws. Individual driver variants
remain open. A [regional terrain control](https://github.com/AlterMundi/holodeck/issues/3#issuecomment-7466339627)
isolated about six seconds of first-draw cost in the regional color
calculation. Limiting its GLSL scope left the timing unchanged. The
[sky capture trial](https://github.com/AlterMundi/holodeck/issues/3#issuecomment-7465537873)
kept the trial client outside the release after mixed arrival timings.
The [bounded noise lattice trial](https://github.com/AlterMundi/holodeck/issues/3#issuecomment-7466533962)
measured one visit per variant and profile on Pi 5 V3D. The first coarse
terrain draw was 0.48 s faster in Livianos and 0.69 s faster in Normal.
The fixture could walk 13.0 s earlier in Livianos and 4.8 s later in Normal.
In the numerical audit, 23 of 98,304 lattice samples differed from the GPU
hash by more than 0.025. The trial stays outside the release while the
matching visual and arrival checks remain open.

A [cold-start isolation trial](environment-art-revamp.md#water-and-bloom-during-cold-startup)
deferred water, bloom and both together on Pi 5 V3D. Deferring both moved
the longest early wait to the remaining composite and gave no faster entry
in that run. In [Livianos](environment-art-revamp.md#cold-startup-in-livianos),
which already skips bloom, deferring water moved the wait of about 7.5 s to
the next material readback. The [direct terrain isolation](environment-art-revamp.md#first-coarse-terrain-draw-on-pi-5)
let water draw in both profiles before restoring the terrain. The
long wait returned immediately after the first terrain draw. The
draw-order trial stays outside the release.

The [matched Livianos captures](https://github.com/AlterMundi/holodeck/issues/3#issuecomment-7457660118)
separate an early hull from a settled ramp. The candidate draws the hull
much earlier, while the complete scene improves by only one to two seconds.
[Bounded terrain batches](https://github.com/AlterMundi/holodeck/issues/3#issuecomment-7457732957)
bring the settled frame forward modestly without changing terrain, water
or collision. The work remains experimental while the first coherent
frame and optional render stalls are qualified.

The [coarse-water experiment](https://github.com/AlterMundi/holodeck/issues/3#issuecomment-7458306590)
removed the initial pale strip and shortened the first water shader wait
in both cold comparisons on physical Pi 5 Livianos. The hull and detailed
ramp appeared early in one run. That image omitted the avatars and was
followed by a long frame gap. The reverse run did not repeat the early
image. Keep the experiment off the release path and isolate avatar shader
prewarm against the actual render target. Sustained movement, complete
frames with the avatars, both graphics profiles and independent signed-in
visits remain open.

The [avatar first-use comparison](https://github.com/AlterMundi/holodeck/issues/3#issuecomment-7458574793)
confirmed that the real companion draws can reuse prewarmed programs in
Normal and Livianos. Twelve first-use diagnostic calls still blocked
1.56–1.74 s apiece after the completion check reported ready. Both
held-forward fixtures reached the hall, with substantial gaps between
frames. The treatment remains experimental. The [native synchronization comparison](https://github.com/AlterMundi/holodeck/issues/3#issuecomment-7458830784)
moved the cold 4.9 s wait into a framebuffer read, with almost unchanged
combined cost. The same-profile reload made those queries inexpensive.
Keep readback as a diagnostic and measure total time to correctly drawn
avatars and accepted movement before changing startup or materials. Production and independent
participant acceptance stay separate.

The [Pi 5 revisit check](https://github.com/AlterMundi/holodeck/issues/3#issuecomment-7457273702)
measured about 27–29 s to attach the hull on the first visit and 4–5 s
after ordinary reloads in the same browser. The warm hard reload transferred
about 3 MB and attached the hull in 6.1 s. Normal could draw the hull while
the terrain along the ramp was still settling. Track the first settled
exterior frame as well as the hull attachment mark. The Pi reported
intermittent thermal limits during this fixture test.

[Peer ramp trials](https://github.com/AlterMundi/holodeck/issues/22#issuecomment-7457208595)
distinguished the received network pose from the actual presented avatar.
The companion maintained scale and followed through the public hall in both
Pi 5 profiles. The received-position outlier did not recur in the repeat runs.
Independent signed-in acceptance remains open.

The [topic map labels](STATUS.md#topic-map-marking-and-return--2026-12-06)
are live. Fixture recovery preserved keyboard focus and the marked exit.
The [Topics overlap fix](STATUS.md#map-and-topics-pointer-ownership--2026-12-06)
is live. The spatial and browser maps keep pointer priority while visible.
The [spatial Topics launcher](STATUS.md#spatial-topics-launcher--2026-12-06)
is live. A topic cabin fixture confirmed the map and recovery handoffs.
Physical handset and independent participant checks remain in
[HUD #16](https://github.com/AlterMundi/holodeck/issues/16). The
[compact portrait explorer](STATUS.md#compact-spatial-topics-explorer--2026-12-06)
keeps the same topic page and selected room while increasing touch targets.
Protected `83185e4cd93e` retains `0f6c91d25e13` for rollback.

The preceding [night sky and water treatment](https://github.com/AlterMundi/holodeck/pull/138)
first served in `2b7eebd7cbf8`.
Both Pi 5 profiles rendered the night sky and shoreline at matched poses.
The [low sky and lake comparison](environment-art-revamp.md#low-sky-colour-and-lake-reflection)
extends the shared grading to near-horizon celestial light. It includes a
deliberately aligned Galactic reflection, an upper-sky control, and a
short physical camera sweep.
The isolated Normal daytime walk recovered the preceding release's cadence
after the daytime shader path was separated. Independent signed-in visual
acceptance and the wider reference-art comparison remain open.

The [night waterline candidate](environment-art-revamp.md#night-waterline-candidate)
keeps lakebed caustics at the shore and makes the wet strip more legible in
the matched night view. Promotion and participant checks remain open in
[water #93](https://github.com/AlterMundi/holodeck/issues/93).

The preceding [arrival trail material #136](https://github.com/AlterMundi/holodeck/pull/136)
first served in `83c41006b0a0`.
Matched Pi 5 Normal and Livianos views show compacted earth toward the
middle, dust on the shoulders and legible separation from the grassy verge
after dark. The broader landscape comparison remains under
[biomes #25](https://github.com/AlterMundi/holodeck/issues/25).

The preceding [arrival trail verge #134](https://github.com/AlterMundi/holodeck/pull/134)
first served in `b9a42d1bafdb`.
Pi 5 Normal confirmed the fourteen original verge instances at matched
day, dusk and night poses and walked the existing path. Pi 5 Livianos
walked the same route without fetching the optional models. Continue the
broader landscape composition under [biomes #25](https://github.com/AlterMundi/holodeck/issues/25).

The preceding [upright vertical thrust fix #131](https://github.com/AlterMundi/holodeck/pull/131)
first served in `4e077fceef6c`. The pilot
and observer stayed upright through dedicated vertical movement in the
physical Pi 5 Livianos run. A separate Pi 5 Normal pilot confirmed the same
pose in all three phases. Full camera-steered loops and reduced motion
remain covered by the avatar motion suite. Independent signed-in
acceptance remains open under #21.

The preceding [shared flight posture #129](https://github.com/AlterMundi/holodeck/pull/129)
first served in `620a7724ef97`.
In the two-client Pi 5 flight comparison the observing client leaned
into the same forward cruise as the pilot and returned upright at rest.
Independent signed-in participant acceptance remains open under #21.

The preceding [HUD write reduction #127](https://github.com/AlterMundi/holodeck/pull/127)
first served in `de50084dd361`.
The exact Pi 5 traces removed repeated pointing and visit style
invalidations. Ordinary walking cadence was comparable in both graphics
profiles, and two fixture visitors verified shared movement. Keep the
viewport cache as a separate release. [Selected receiving release](STATUS.md#selected-receiving-release)
The [viewport reflow #126](a2ui-migration.md#immediate-viewport-reflow)
serves in `977b0be4ce3a`. It tracks live canvas size and retained the
touch map across both Pi 5 viewport rotations while the other fixture
visitor kept its own dock and map state.

The [meadow orientation draft #123](https://github.com/AlterMundi/holodeck/pull/123)
reduced CPU update time in an [isolated scene with identical output](https://github.com/AlterMundi/holodeck/issues/25#issuecomment-7443536139).
The [current-client recheck](environment-art-revamp.md#retained-meadow-orientations-on-the-current-client)
compares its active plant attributes with the installed buffer-range change.
Measurement of both exact packages on Pi 5 found no sustained cadence
improvement over a 36-metre walk and low flight in each graphics profile.
The candidate remains a draft. Continue the [biome work #25](https://github.com/AlterMundi/holodeck/issues/25#issuecomment-7443718741)
with trace-based separation of scene updates and rendering at controlled
temperature before increasing vegetation density or changing the selected package.

The [packed meadow upload candidate #125](environment-art-revamp.md#active-meadow-upload-ranges-on-the-current-client)
preserved two fixture visitors' shared outdoor run and independent movement.
The receiver with V3D ran Normal and the separate Chromium software
renderer ran Livianos. The [repeated Pi 5 walks in Normal](environment-art-revamp.md#normal-walking-cadence-with-active-meadow-ranges)
leave any user-visible cadence gain unverified. [Release `6688464e5319`](STATUS.md#active-meadow-upload-ranges--2026-12-07) retains `95ec7abfa3e3` for rollback.

Paired-house return and reopening the saved exterior camera are deployed
and qualified on Chromium and Raspberry Pi 5 with synthetic actors.
Independent signed-in visitor and phone acceptance remain in the visual
playtest. [Receiving release and rollback](STATUS.md#selected-receiving-release)
[House encounter #12](https://github.com/AlterMundi/holodeck/issues/12)

The delayed connection and startup recovery card use the same spatial
buttons, palette and glass as the world tools in the
[published entry update #117](https://github.com/AlterMundi/holodeck/pull/117).
Exact-package Chromium and Raspberry Pi verify the torus admission,
pointer clipping, keyboard retry, WebGL loss and hard failure, plus the
earlier page with the new bundle. Release `82a67f81c44e` retains
`98f9f8336b45` for rollback. [Entry and fallback contract](a2ui-migration.md)

The spatial [Topics explorer #119](https://github.com/AlterMundi/holodeck/pull/119)
is deployed in `88fd679e7984` with `82a67f81c44e` for rollback.
Its keyboard and touch-emulated paths, same-selection resize fallback,
and admitted and unconfirmed moves passed the exact package on desktop
Chromium and Pi 5 V3D with two synthetic actors. The world and Conversation
retain their existing topic authorities. Production participant acceptance
remains open. [Receiving checks](STATUS.md#selected-receiving-release)

The [avatar entry package #109](https://github.com/AlterMundi/holodeck/pull/109)
serves the existing rigs and server palettes with one fewer WebGL context
in Normal and Livianos. Pi 5 V3D measured the reduction and matched initial
camera, pose and gait against the preceding package. Two separate fixture
browsers rendered both rigs, propagated an outfit change without another
context and observed remote walking in Normal. The selection is
`9a1f300b0bd4`, with `88fd679e7984` for rollback. Startup latency and the
production participant trial remain open.
[Receiving checks](STATUS.md#selected-receiving-release)
The [Matter glazing release #116](https://github.com/AlterMundi/holodeck/pull/116)
filters the fixed fixture reflections across the workshop and archive.
Protected `89100baece06` retains `9a1f300b0bd4` for rollback. Pi 5 V3D
attributed the brightest sampled changes in both graphics profiles to
the cabinet edge behind the pane. Two test visitors on software Chromium
and physical Pi 5 verified the archive and exterior return. Physical
desktop and signed-in participant checks remain open.
[Matched Matter captures](environment-art-revamp.md#current-package-attribution)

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
  The [release flag](a2ui-migration.md#release-availability-flag)
  uses the shared palette and retains the browser availability control
  for initial entry and renderer recovery.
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
   The [dry descent and contact comparison](character-motion.md#dry-descent-and-flight-contact)
   records arm continuity, support and water interruption on the tested rigs.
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

The [Matter exhibit nameplate release](STATUS.md#matter-exhibit-nameplates--2026-12-06)
moves the archive title off the display area and seats both collection and
archive labels on their existing furniture. Matched physical Pi 5 checks
covered both graphics profiles and the existing label action. The
[shelf practicals release](STATUS.md#matter-shelf-practicals--2026-12-06)
adds the warm cabinet wash and localized exhibit fill in both profiles.
The [return door release](STATUS.md#matter-return-door--2026-12-06) brings
the sign inside a framed steel leaf and verifies E to the exterior in both
profiles. The [wayfinding release](STATUS.md#matter-wayfinding--2026-12-06)
identifies the worktable with a mounted sign and uses one destination label
on the return door. Independent signed-in visual acceptance remains open.

The [released worktable focus change](STATUS.md#worktable-inspection-advice--2026-12-06)
loads and selects a scaled CAD part through the normal worktable controls.
The [fixture](playtest-iteration.md#keeping-advice-off-the-inspected-part)
identified an optional storage suggestion across the center of the part in
Livianos. The suggestion now stays outside active inspection while retry and
error feedback retain priority. Matched physical comparisons still need parts
with different colors and finishes and framing around the active controls.

The [released inspection framing change](STATUS.md#materializer-workpiece-framing--2026-12-06)
uses the worktable and Conversation panel geometry to frame the local view.
The existing miniature controls take over when the visitor moves. The
[qualification record](playtest-iteration.md#framing-the-workpiece-beside-its-controls)
retains the model and layout decisions for the wider material comparison.
The [visible workpiece release](STATUS.md#materializer-visible-bounds--2026-12-06)
distinguishes the authored presentation from its CAD picking proxies.
The [comparison](playtest-iteration.md#framing-the-visible-workpiece) checks
a rail, multipart ceramic model and open frame, including the viewport
after hiding parts and after a horizontal section.

The [released CAD crease shading change](STATUS.md#materializer-cad-crease-shading--2026-12-06)
separates intentional hard edges from tessellated curved surfaces in the
Materializer's existing review worker. The review edition and ordered
contact faces still provide selection, clipping and semantic references.
The [comparison](playtest-iteration.md#cad-edges-and-curved-surfaces) keeps
the prism, cylinder and section checks attached to the workbench study.

The [horizontal cut face change](STATUS.md#materializer-horizontal-cut-faces--2026-12-06)
makes the exposed material legible on closed CAD workpieces. The
[comparison](playtest-iteration.md#exposed-cad-surfaces-at-the-horizontal-cut)
checks the same camera and section position, the open hole and local
selection on the source part. The
[cut-face colour release](STATUS.md#materializer-cut-face-colour--2026-12-06)
keeps dark graphite distinct from bronze and ivory under the same table
lighting. Matching Pi 5 views cover both profiles. The uncut CAD
and authored glTF swatches retain their sampled colours.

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
in Livianos on Raspberry Pi 5. The December 6 browser regression screen
kept all 14 placements and the walkable path on the served
`7de4526ab182` and the street-lot and passage candidate `4543ebfe8782`.
Both Normal runs used the same 84,010 encoded model bytes.
The [current-build Pi 5 comparison](https://github.com/AlterMundi/holodeck/issues/25#issuecomment-7456006059)
isolated three draw calls and 12,916 triangles from the same camera.
The [cooled follow-up](https://github.com/AlterMundi/holodeck/issues/25#issuecomment-7456058009)
found median GPU times within 0.41 ms across the three steady samples.
The [moving Pi 5 comparison](environment-art-revamp.md#sand3d-on-the-moving-flagstone-approach)
recorded the same three extra calls along the walked approach. Frame
intervals varied in both directions on the hot board. On package
`95ec7abfa3e3`, the matched Normal day and night tread crops differed by at
most one channel level when masking the plants. The two attempted moving
arms were excluded for thermal throttling at 85.35 °C. Sustained timing
and wider placement remain open, and the 14 plants stay on this verge.
The [delayed-model traversal](environment-art-revamp.md#walking-the-approach-while-one-sand3d-model-is-delayed)
on `977b0be4ce3a` retained walking in Normal while one of three
models loaded late and a separate Livianos fixture observed the same walk
without requesting Sand3D. The [matched protected browser captures](environment-art-revamp.md#trail-readability-in-the-protected-browser) show that near tread remains visible after dark while the distant bend loses contrast in both profiles. The [night walk on the same browser](environment-art-revamp.md#night-approach-while-walking-out-and-back) confirms route continuity and weak distant contrast in motion.
The [exterior art-brief comparison](environment-art-revamp.md#exterior-composition-against-the-written-art-brief)
covers three matched positions in both profiles by day, dusk and night.
The reverse trail has the clearest layered silhouettes by day. Night
continuity and direct comparison with the selected plates remain open.
The [night coverage diagnostic](environment-art-revamp.md#night-trail-coverage-at-the-reverse-pose)
found no local trail finish or reflected-light coverage in the far
Livianos samples. They lie before the authored approach bounds in the
reverse view.
The [sky exposure comparison](environment-art-revamp.md#sky-exposure-and-night-trail-contrast)
brightened the sky without establishing a trail contrast gain in the
sampled night view on Pi 5 Normal and Livianos.
The [arrival verge update](STATUS.md#november-26-arrival-trail-verge)
softens the ground transition in both profiles and verifies all 14
existing placements under the day and night approach. The live [meadow material](playtest-iteration.md#meadow-material-around-the-house)
adds filtered colour variation around the existing route, with matched
day, dusk and lightweight measurements. The live [rooted banks](playtest-iteration.md#rooted-meadow-banks-around-the-shared-route)
dress five regions around the house in both profiles. The live
[cave crown and map marker](playtest-iteration.md#rock-crown-and-cave-wayfinding)
identify the real passage from the near landscape and preserve its two
mouths. The [cave spur junction comparison](environment-art-revamp.md#cave-spur-junction-at-walking-height)
shows the same approach by day and at night in both profiles. The dry
tread now begins at the turn off the main path in the selected material.
The live [overlook guide](playtest-iteration.md#overlook-spur-shore-and-swim-crossing)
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

The [keyboard viewport release](STATUS.md#conversation-keyboard-viewport--2026-12-06)
fits the same mounted Conversation above the on-screen keyboard
and keeps its send control reachable while the visual viewport
scrolls. The [fixture](playtest-iteration.md#conversation-above-an-overlaid-mobile-keyboard)
checks the default and moved placement, unsent draft, selection and
focus at 360 and 390 CSS pixels. Actual Android keyboard and Telegram
WebView acceptance remain open.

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
portrait resizes the plot before reducing the buttons. The
[short portrait map release](STATUS.md#short-portrait-map-destinations--2026-12-06)
yields the dock space to the map, grows the targets, and restores
launcher focus. The destination and map format survive rotation. The
[landscape dock release](STATUS.md#landscape-map-launcher--2026-12-06)
keeps Minimapa beside Volar at 667 × 375. The [portrait Matter table](playtest-iteration.md#installed-portrait-matter-worktable)
reuses the Modelo, Vista and Mesa controls above the model and movement
area. It retains a separate portrait window placement and temporarily
yields its controls while the narrow Conversation overlay is open. The Redmi and Telegram
WebView still need direct acceptance. The [short portrait draft check](a2ui-migration.md#canonical-draft-through-compact-map-and-viewport-changes)
preserved the canonical draft through the map but found a zero-height
iframe at 390 × 408. The [protected correction](STATUS.md#conversation-in-short-touch-portrait--2026-12-07)
restored usable height by capping dock reservation on narrow touch
portraits. The [origin comparison](a2ui-migration.md#composer-focus-after-the-compact-map)
observed editor focus on the same-origin route and frame focus on the
separate-origin route. Cross-origin composer focus, the native phone
keyboard, and independently signed-in visitor acceptance remain open
in [Conversation #18](https://github.com/AlterMundi/holodeck/issues/18).
Continue environment and room art alongside the pending mobile
Conversation work.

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

The [Matter wheel and exit repeat](playtest-iteration.md#matter-wheel-and-exit-on-the-current-package)
measures wheel camera travel and restored movement on physical Pi 5
Normal hardware. In the repeat the rendered camera returned to its
prior orbit after an exit sweep. The earlier displaced-camera baseline
covered both graphics profiles. The separate two-visitor check covers
local inspection, publishing and recovery. A physical Pi 5 follow-up in
Normal and Livianos confirmed the horizontal dolly direction toward
off-center cursor coordinates and preserved a sampled CAD surface point
at its original screen position in both profiles under manual framing.
The [closed-cube section check](playtest-iteration.md#wheel-anchor-on-a-cad-section)
retained the projected point on the generated cut face in both profiles.
The [first-wheel assisted check](playtest-iteration.md#first-wheel-with-assisted-framing)
reproduced a 477 CSS pixel drift after the projection changed in both
profiles. The Normal draw trace shows intermediate positions with
default motion and the full shift on the first sampled draw with
browser reduced motion. Keep the assisted-to-manual handoff, physical
eye placement, physical input on sections, additional section geometries,
exit transition and participant acceptance in
[#17](https://github.com/AlterMundi/holodeck/issues/17).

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

The [opposed touch altitude release](STATUS.md#opposed-touch-altitude-controls--2026-12-06)
preserves neutral altitude intent with both buttons held and the joystick
active. The [matched gestures](playtest-iteration.md#opposed-touch-altitude-controls-while-steering)
check descent and ascent separately and verify underwater pitch and flight.
The Chromium transition from swimming to takeoff uses the same avatar and
existing world controls.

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
movement and independent visitor checks. The [later night terrain comparison](environment-art-revamp.md#later-night-terrain-concept-against-the-exterior-captures)
shows the November 26 concept's lamp-lit path to the house and the
separation between foreground vegetation, conifers and the far ridge.
The [three selected Gemini frames](environment-art-revamp.md#recovered-gemini-selection-and-receiving-views)
are now verified from the November 25 original. They give separate
targets for the astral passage and the exterior with expanded and
circular map treatments. The [fixed-pose terrain haze comparison](environment-art-revamp.md#distance-haze-at-the-reverse-trail)
lightened the distant ridge with little change to the sampled
foreground. The [trail tuft silhouette comparison](environment-art-revamp.md#silhouette-of-the-existing-trail-side-tufts)
kept the same draw submissions, while motion between the unchanged
frames obscured the scale adjustment. The [isolated mask](environment-art-revamp.md#isolated-silhouette-at-the-lower-approach)
confirmed small absolute coverage at one lower-approach pose.
The [three-layer comparison](environment-art-revamp.md#meadow-layers-at-the-lower-approach)
found more projected coverage in the near meadow. The [paired draws
along the approach](environment-art-revamp.md#near-meadow-in-the-scene-along-the-approach)
showed a local effect with the terrain in view. The [redistribution
probe](environment-art-revamp.md#redistributing-existing-meadow-tufts-along-the-verge)
placed additional clumps near the path at the same instance count.
The [out-and-back root check](environment-art-revamp.md#root-availability-across-the-outward-and-return-walk)
found no persistent near-layer roots in the fixed strip behind
the start. The [fixed outer roster](environment-art-revamp.md#a-fixed-outer-layer-donor-roster-during-a-rendered-walk)
kept all 52 destination roots fixed on one rendered out-and-back.
Its [matched scene pairs](environment-art-revamp.md#matched-views-of-the-fixed-outer-roster-variant)
changed the first two views and had no visible effect in the third.
A [longer band for the same 52 instances](environment-art-revamp.md#reach-of-the-fixed-budget-verge-band)
reached the third view with smaller image changes near the start.
The [Pi 5 comparison](environment-art-revamp.md#physical-normal-and-livianos-at-the-lower-approach-start)
reproduced the starting-view result in both graphics profiles.
The physical walking probe lost fixed donors at the third pose.
The [paired Pi 5 GPU samples](environment-art-revamp.md#physical-gpu-timings-for-the-short-and-long-verge-bands)
found overlapping times and thermal limits in stationary runs.
The [physical short-walk sample](environment-art-revamp.md#physical-moving-scene-sample-at-the-lower-approach)
retained all 52 donors in recorded calls but did not resolve
incremental GPU cost. General placement and sustained cost
remain unqualified.
Near vegetation and woodland layering remain open in [#25](https://github.com/AlterMundi/holodeck/issues/25).
The [walking-height check](environment-art-revamp.md#reading-the-spur-at-walking-height)
found a faint main tread in the physical Livianos night frame beyond the
turn. The corrected Pi 5 walk reached the spur in both profiles. The
paired stills show a readable near strip when aligned to the spur and
a less distinct turn after dark. The [short walk measurements](environment-art-revamp.md#animation-intervals-on-the-short-spur-walk)
recorded animation callback intervals while W was held. A [cooled repeat](environment-art-revamp.md#short-walk-with-a-cooler-start-and-thermal-samples)
reversed the profile order and still showed longer Normal intervals
during the day, with no active limits at the one or two sampled points
per daytime leg. Both profiles reported the soft limit before and during
their night approach. Sustained comparison and the effect of night
rendering remain open. The [fixed-pose triangle diagnostic](environment-art-revamp.md#triangle-submissions-at-a-fixed-spur-pose)
counted over half of the excess Normal triangles in the instanced
grass-tile draw submissions at one software-rendered pose. A [short GPU check](environment-art-revamp.md#physical-gpu-timing-with-grass-tile-drawing-masked)
at one stationary Pi 5 pose recorded composer medians about 4–6 ms lower
when those draws were skipped, with 5–7 samples per window. The [partial coverage check](environment-art-revamp.md#partial-grass-coverage-at-the-same-physical-pose)
showed more near-edge tufts with half of the draws' instances retained
than with zero at that camera. The half-count GPU median was 3.5 ms
above zero in that short sequence. At night, a [software-rendered comparison](environment-art-revamp.md#night-grass-coverage-and-the-thermal-limit)
still shows edge tufts with half coverage. The Pi 5 thermal guard
stopped both of those earlier night attempts. The [software spur comparison](environment-art-revamp.md#preserve-near-grass-while-thinning-the-distance)
kept the foreground fuller by preserving near coverage, at a similar
submission count to uniform thinning. The [keyboard-walk trace](environment-art-revamp.md#grass-density-while-crossing-the-tile-boundary)
compared cutoff and eased counts on the same draws. Easing reduced
the largest change at the 16 m boundary from 234 to six instances
on the same pair and gave a higher median computed share. The
[daylight replay](environment-art-revamp.md#daylight-view-of-the-density-crossing)
selected a crossing whose tile origin projected inside the image.
The paired stills did not clearly isolate a discrete density change.
Physical night timing, timing by mesh family along the route and
appearance in sustained movement remain open. The
[dry coastal spur trial](environment-art-revamp.md#dry-coastal-spur-and-inner-lookout-trial)
improves night separation at the opposite bank and inner lookout on Pi 5.
The optimized trial preserves the visible mask and passed a matched
fixed-buffer walk. The sustained adaptive Normal route passed navigation on
Pi 5 but reached thermal limits on both builds. The refreshed trial
`cd1eefbcbd23` qualified the local dry-to-wet transition in matched
Normal and Livianos views against protected `a07f694cdaf4`. Sustained
performance without thermal limits and participant validation remain open.
The follow-up confirmed a soft temperature limit on the protected build
within the first 10 s under the selected fanless Pi profile. Use adequate
cooling for the sustained throughput comparison and retain the fanless
numbers separately.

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
| 3a. Release the shared visual language and controls | #3/#16–#18/#20, Proyección #5 | Real scene comparisons for the kids-first game, dark/light HUD, validated pointer/touch and physical rendering cost. [Concurrent Conversation and world input](shared-conversation.md#world-input-with-conversation-open) is live after the exact desktop and emulated-touch package passed on Legion. [Outdoor map rotation and touch isolation](a2ui-migration.md#outdoor-map-rotation-in-normal-and-livianos) passed on Pi 5 V3D in Normal and Livianos with a second fixture visitor. |
| 3b. Author avatar motion | [#21](https://github.com/AlterMundi/holodeck/issues/21), #17 | Rig-specific ground, air and water poses, visually smooth transitions, local and independent peer/table views. The [planted crouch](playtest-iteration.md#planted-local-crouch) and [peer poses](playtest-iteration.md#peer-crouch-and-exterior-flight) cover the local skeletons and scoped remote rendering. The [airborne turn candidate](playtest-iteration.md#airborne-turn-and-bank) adds smooth heading follow and bank. [Standing idle](playtest-iteration.md#humanoid-standing-idle) adds grounded breathing, posture and glances with a short blend into other states. The [protected release](STATUS.md#november-25-humanoid-standing-idle-and-airborne-turns) passed same-frame local and peer pose checks in both graphics profiles with an RTX 2060 actor. Independently signed-in visitor validation remains open. [Distance-driven ground gait](character-motion.md#humanoid-ground-gait-follows-rendered-travel) qualifies a common jog/run phase with lower low-toe drift on RTX and Pi. Exact build `4d87ebe3a88d` is deployed through the existing Home authority path. The [matched turn and descent checks](character-motion.md#matching-curves-and-a-downhill-grade) cover broad turns and one downhill approach. [Inner-spur ground contact](character-motion.md#ground-contact-on-the-inner-spur) compares the current package uphill and downhill on physical V3D in both profiles. [Moia mesh support](character-motion.md#moia-ramp-and-hall-support) adds a calibrated two-rig diagnostic baseline, local V3D runs and a separate fixture peer. [Crouch cadence at Moia](character-motion.md#crouch-cadence-on-the-public-moia-approach) isolates the slow movement question on the public ramp. The [crouched travel source candidate](character-motion.md#source-candidate-for-crouched-travel) adds the distance clock for both local and peer renders. The [keyboard restart comparison](character-motion.md#keyboard-restart-after-a-camera-reversal) adds a bounded turn after a stationary orbit. The [protected ground motion release](STATUS.md#ground-movement-and-delayed-turns--2026-12-06) ships the combined crouch cadence, keyboard turn and delay-aware heading changes. The [draw-level comparison](character-motion.md#exterior-ground-heading-through-a-delayed-draw) records the bounded turn on a late draw. Keep perceptual turn quality, sustained stance, matching peer depth, stairs and other interior thresholds open. [Surface stroke to flight](character-motion.md#releasing-the-arms-at-the-waterline) and [flight into surface swim](character-motion.md#entering-surface-swim-from-flight) preserve the displayed arm pose across the waterline on both shipped body rigs. [Local microphone motion](shared-conversation.md#local-avatar-microphone-motion) tracks the canonical producer, facial rig and protected capture qualification. [Tabletop companion attention](playtest-iteration.md#looking-beside-the-selected-piece) records the bounded side placement. [Miniature flight controls](playtest-iteration.md#miniature-flight-controls) add independent touch altitude, gradual acceleration and turns, and layout clearance on a short display. |
| 3c. Integrate the Blender companion | [#22](https://github.com/AlterMundi/holodeck/issues/22), #21 | Source, compact GLB and calibrated renders, real playback, bounded follow/gaze and matched hologram treatment. The [shared tabletop companion release](STATUS.md#shared-tabletop-companions--2026-12-06) verified both miniature figures, roster order and recovery at world scale in Matter through a two-identity fixture with a physical observer in both graphics profiles. [Remote companion heading](character-motion.md#how-companions-follow-remote-players-on-the-torus) uses the moving player’s local terrain frame outdoors. The [protected release](STATUS.md#remote-companion-heading-on-the-torus--2026-12-06) passed a two-identity route with a physical V3D observer. The [stop-and-reverse recording](character-motion.md#navegante-stopping-and-reversing-on-the-exterior-path) confirms stable peer scale at rest and identifies abrupt boot and shin motion during some steps. The [same-frame contact probe](character-motion.md#navegante-boot-rotation-before-and-after-ground-contact) locates the measured peaks in the contact adjustment. The [contact state comparison](character-motion.md#contact-state-and-toe-pitch-in-normal-and-livianos) distinguishes planted boot pitch from shin rotation during swing. The [bent-swing probe](character-motion.md#shin-direction-in-the-bent-swing) locates a measured shin jump in the computed target direction. [Root-relative replay](character-motion.md#reconstructing-the-swing-in-the-companions-frame) finds ankle changes more influential than hip changes in the six largest sampled direction changes. The [swing-stage replay](character-motion.md#separating-swing-progress-from-the-moving-landing-point) identifies swing advancement as the largest ankle displacement term in the three strongest same-swing peaks on Pi 5. The [phase and reach comparison](character-motion.md#swing-phase-and-sensitivity-at-short-reach) places the strongest changes near mid-swing and measures increased solver sensitivity in short-reach poses. The [leg geometry replay](character-motion.md#hip-to-ankle-axis-and-knee-bend-direction) finds that rotation of the hip-to-ankle axis and bend direction accounts for the largest same-swing peak, with a separate extension-sensitive case. Independent Home account playtesting remains open. |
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
