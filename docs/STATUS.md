# Current MVP work

## Mosaic loading helmet · 2026-12-07

Protected package `f5d253f42e94` serves browser `6d88ff4b89d2` from
[PR #279](https://github.com/AlterMundi/holodeck/pull/279), merge
`e44b2bc`. The rollback is `840222fc38cb`. All 104 installed payloads
matched, with the same receiving configuration, room run, edition and
selected Mosaic model. Shared sign-in still protects the HTTPS entry.

The loading helmet now uses a darker bronze tone for Mosaic. Its 280
triangles, single material, geometry and selected detail stay the same.
In a 38 × 35 helmet crop from the controlled day view, the placeholder
median RGB changed from [223, 223, 221] to [101, 87, 67], closer to the
loaded helmet at [118, 96, 73]. The fixture verified continued walking
with both detail requests returning 404. The successful delayed swap
retained visibility and the sampled anchor and scale in software Normal
and Livianos and in physical Pi 5 V3D Normal. The physical Livianos
trial stopped at the thermal guard. Independent signed-in visitor and
human visual acceptance remain open in [#55](https://github.com/AlterMundi/holodeck/issues/55).

## Conversation in short touch portrait · 2026-12-07

Protected release `840222fc38cb` serves
[#278](https://github.com/AlterMundi/holodeck/pull/278) from main `651443c`.
Its browser revision is `0516c692fb78` and the installed rollback
is `0158910c1659`. The HTML caps dock reservation in compact touch
portrait Conversation without a travel lane. The keyboard
visual-viewport rule keeps precedence. The decoded browser bundle
is unchanged.

All 104 installed payloads matched the manifest, with the same
receiving configuration, world run and edition. Protected HTTPS
still requires shared sign-in. CI passed, including the build and
747 tests with 11 skipped.

The candidate browser fixture exercised the served HTML with the exact
released bundle and a retained canonical composer. The inner frame
kept 216 px at 390 × 408 and at 360 × 460. Resizing from 500 to
501 px high retained the same frame height. A browser-injected
keyboard state kept its separate bottom constraint. The same frame,
draft and selection survived the map round trip. The follow-up
[origin comparison](a2ui-migration.md#composer-focus-after-the-compact-map)
observed editor focus on the same-origin route in touch-emulated Chromium.
The separate-origin fixture returned focus to the frame while the editor
stayed unfocused. Cross-origin editor focus, an actual phone keyboard,
and independently signed-in visitor acceptance remain open in
[Conversation #18](https://github.com/AlterMundi/holodeck/issues/18).

## World keyboard focus name · 2026-12-07

Protected package `0158910c1659` serves browser `f7b3c9a448db`
from [PR #277](https://github.com/AlterMundi/holodeck/pull/277),
merge `1b140ae`. The installed rollback is `46931632b8af`.
Only the browser payload and its manifest digest changed. All 104
payloads and the served decoded client matched. The world run,
edition and receiving configuration were unchanged, and the HTTPS
entry still redirects to shared Home sign-in.

On the exact candidate, local SwiftShader Chromium in Normal and
Livianos entered the exterior after Retry, opened and closed
Conversation and reported the focused canvas as `Mundo de Holodeck`.
The existing keyboard movement and `tabIndex=-1` were preserved in
both runs. The Node 24 suite passed with 747 tests and 11 optional
skips, and GitHub CI passed. The local runs used a synthetic actor.
Hardware, independent participant and screen-reader acceptance remain
open in [HUD #16](https://github.com/AlterMundi/holodeck/issues/16).

## Minimap format persistence · 2026-12-07

Protected package `46931632b8af` selects browser `7d340a97edd2`
from [PR #276](https://github.com/AlterMundi/holodeck/pull/276),
merge `178f6e2`. The installed rollback is `6666aca875fd`.
The package changes only the browser payload and its manifest
digest. Readback matched all 104 payloads and the served decoded
browser. The receiver removed the manifest's trailing newline.
The world run, edition and receiving configuration were unchanged,
and HTTPS still redirects to shared Home sign-in.

Pi 5 Livianos preserved the circular exterior map through a
full reload in the exact browser candidate. Opus 5.5 High reviewed
the source, local tests passed (751 passed, seven skipped), and
GitHub CI passed at the pull request head. Signed-in participant
and native handset acceptance remain open.

## Protected browser continuity · 2026-12-07

The receiver selects package `6666aca875fd`, browser `6c1797563b72`,
with rollback package `977b0be4ce3a` installed. Comparing all 105 files
in both installed trees found one changed payload, `src/server.mjs`.
The only manifest entry that changed records that payload's digest.
The served decompressed browser matched the tested SHA-256
`b48970a107fea481fd7e4c1eeb37162fb7c99d524f3584ae0c644b3347a4661a`.

The active world run and edition matched the readback retained before
the HUD rollout. The receiving configuration hash differs from that
readback. The ordinary entry and Moia Trek HTTPS link both still
redirect to shared sign-in from an unauthenticated client. This verifies
the public entry response and browser bytes. Independent signed-in
access and the active server's gameplay behavior require separate
evidence. Most visual fixtures use the matching browser with the
`977b0be4ce3a` server. The [two-visitor map check](a2ui-migration.md#outdoor-map-rotation-in-normal-and-livianos)
also passed with all 104 active package payloads in an isolated
Livianos fixture. No rollback or deployment was performed.

## Immediate HUD viewport reflow · 2026-12-07

Protected release `977b0be4ce3a` serves
[#126](https://github.com/AlterMundi/holodeck/pull/126) from merge `b82ec6b`.
Browser revision `6c1797563b72` matches the qualified binary. The
installed rollback is `6688464e5319`. All 105 installed archive members,
the served browser, shared HTTPS sign-in, receiving configuration, world
run and edition matched their checks.

The corrected HUD uses live canvas dimensions before the resize observer
notification and caches safe-area insets at fixed geometry. Opus 5.5 High
reviewed the corrected diff. The build, 745 local tests with 11 skipped,
and exact-head CI passed. Pi 5 V3D verified inset-only reflow in Livianos,
and map rotation, touch ownership and a concurrent fixture visitor in
Normal. A Chromium fixture checked delayed, equal-width inset swapping.
Phone safe-area settling and independent production sign-in remain open.
See [HUD viewport evidence](a2ui-migration.md#immediate-viewport-reflow).

## Active meadow upload ranges · 2026-12-07

Protected release `6688464e5319` serves
[#125](https://github.com/AlterMundi/holodeck/pull/125) from merge `83e63dd`.
Browser revision is `0051c6ab3534` and the installed rollback is
`95ec7abfa3e3`. The served browser and all 105 installed archive members
matched. Receiving configuration, world run and edition matched the
predecessor and HTTPS continued to use shared sign-in.

The packaged candidate retained two separately authenticated fixture
visitors and matched the tested visible meadow instances on Pi 5 V3D.
It submitted about 64% fewer instance-buffer bytes in the matched Normal
refills and about 82% fewer in Livianos. Repeated walking samples do
not establish a sustained cadence improvement. Opus 5.5 High reviewed
the accepted code, and the remaining capacity, ownership and upload
checks passed. Independent production participant checks remain open.
See [meadow ranges evidence](environment-art-revamp.md#active-meadow-upload-ranges-on-the-current-client).

## Live reduced motion in Teleport · 2026-12-06

Protected release `95ec7abfa3e3` serves
[#269](https://github.com/AlterMundi/holodeck/pull/269) from main `ef3279b`.
Browser revision is `6781f90ed96d` and the installed rollback is `467f44320c94`.
The served bundle and all 105 installed members matched. The receiving
configuration, world run, edition and HTTPS sign-in were verified.

On the physical Pi 5 V3D, enabling Reduce Motion while Teleport was open
retained the Moia Trek selection and focus. The confirmed request began
after 38 ms in Normal and 37 ms in Livianos in the fixture.
In desktop Chromium the preference also changed after confirmation.
The existing confirmation produced one request 54 ms after the media change.
Escape cancelled a pending trip with no request before a subsequent confirmation,
and compact touch accepted the preference before the station warmed.
A separate authenticated fixture visitor retained their world state.

The [receiver record](https://github.com/AlterMundi/holodeck/issues/16#issuecomment-7465313295) covers these trials. Independent
signed-in and actual phone acceptance remain open.

## Teleport catalog on a cold opening · 2026-12-06

Protected release `467f44320c94` serves
[#266](https://github.com/AlterMundi/holodeck/pull/266) from main `a8a46a8`.
Browser revision is `a99927925582`. The installed rollback is `f4f906202e5b`.
The served client and 105 installed package members matched. The receiving
configuration, world run, edition, and protected HTTPS sign-in stayed intact.

The predecessor reproduced the empty catalog on the physical Pi 5. Resource
timing showed the responses arriving within 0.9 s of dispatch, while the
browser resumed the fetch callbacks at 13.5 and 17.6 s. Both HTTP 200 responses
lost their bodies to the same deadline. The catalog now opens while the
station warms. A compact touch opening keeps the existing A2UI controls
with 44 px minimum targets until close. The next opening uses the warmed
spatial instrument.

The exact bundle passed touch and reopening on Pi 5 V3D in Normal and
Livianos, with a fixture holding back the station models. Two separately
authenticated desktop fixture visitors verified pointer selection and
independent state. Another touch fixture confirmed one server-accepted
jump. Independent signed-in visits and actual phone operation remain open.
Cold rendering stalls and projected pointer readiness remain tracked in
[HUD #16](https://github.com/AlterMundi/holodeck/issues/16#issuecomment-7464812194).

## Teleport recovery during WebGL loss · 2026-12-06

Protected release `f4f906202e5b` serves
[#264](https://github.com/AlterMundi/holodeck/pull/264) from main `3a46898`.
Browser revision is `d4f75d82a6d7` and the installed rollback is `4319d665c318`.
All 105 installed files, the served client, receiving configuration, world run
and edition, and protected HTTPS sign-in matched the rollout checks.
Exact-head CI passed the build and 736 tests, with 11 optional skips.

On Pi 5 V3D, Normal and Livianos retained the selected destination after
dual WebGL loss. Touch operated favorites, close, reopen and confirm.
The spatial controls returned on a painted frame. Two separately
authenticated Chromium fixture visitors shared the world. One performed
one server-confirmed jump and the other stayed at the original position.
The [qualification record](https://github.com/AlterMundi/holodeck/issues/16#issuecomment-7464550706) tracks independent signed-in
participant and phone acceptance.

## Matter worktable recovery · 2026-12-06

Protected release `4319d665c318` serves
[#262](https://github.com/AlterMundi/holodeck/pull/262) from main `f882ec9`.
The browser revision is `42423a554877` and the installed rollback is
`7728a3bc3042`. The 105 installed files and served client matched.
The receiving configuration, world run, edition and protected HTTPS
sign-in were verified. Exact-head CI passed the build and 735 tests,
with 11 optional skips.

On Pi 5 V3D, Normal desktop and Livianos with a touch-enabled viewport
both retained the project and part through forced loss of both GL
contexts. The browser cut changed from 64 to 63 with keyboard input
and recovered into the spatial cut with focus. Desktop keyboard and
emulated touch both exited during the outage. A separate Chromium
two-identity fixture retained the other visitor's independent project
and observed no shared write in that path. Independent signed-in
participant acceptance stays open in
[HUD #16](https://github.com/AlterMundi/holodeck/issues/16).

## Explorer boot support on outdoor landings · 2026-12-06

Protected release `7728a3bc3042` serves
[#259](https://github.com/AlterMundi/holodeck/pull/259) from main `06863fa`.
The browser is `6fac6d0cf213` and the installed rollback is
`ab7ce8ae1796`. All 105 installed files and the served client matched.
The receiving configuration, world run, edition and protected HTTPS
sign-in were verified. Exact-head CI passed the build and 733 tests,
with 11 optional skips.

The [boot sole comparison](character-motion.md#explorer-boot-sole-contact)
covers the local and peer routes, the slope and reduced motion. The
exact packaged client completed keyboard takeoff and landing with
two Chromium fixture visitors and a Pi 5 V3D observer in Normal and
Livianos. Independent signed-in participant acceptance remains open in
[motion #21](https://github.com/AlterMundi/holodeck/issues/21).

## Airborne arm transition into descent and contact · 2026-12-06

Protected release `ab7ce8ae1796` serves
[#257](https://github.com/AlterMundi/holodeck/pull/257) from main `96724ca`.
Browser revision is `f7ac1e9ea95a`. The installed rollback is
`6d4c14f1e59d`. All 105 installed files and the exact served client
matched. The receiving configuration, world run and edition, and
protected HTTPS sign-in were verified. CI passed the build and 732
tests with 11 optional skips.

The [dry descent and contact record](character-motion.md#dry-descent-and-flight-contact)
covers the three measured rigs, the dry–water interruption and Pi 5
V3D observer trials in Normal and Livianos. It records the remaining
validation of sole contact and an independent signed-in visit.

## Themed release availability flag · 2026-12-06

Protected release `6d4c14f1e59d` serves
[#255](https://github.com/AlterMundi/holodeck/pull/255) from main `ad9d72a`.
The browser revision is `276d8e3fdab5` and installed rollback
is `28eba2215c0e`. All 105 installed members and the served client
matched. The receiving configuration, world run and edition, and
protected HTTPS sign-in were verified. CI passed the build and 730
tests with 11 optional skips.

The [release flag](a2ui-migration.md#release-availability-flag)
uses both A2UI palettes, with the existing browser button handling
startup and graphics recovery. The exact candidate passed Normal
and Livianos on Pi 5 V3D, plus desktop click, keyboard, emulated
touch, blocked bootstrap and a separate fixture visitor. Independent
signed-in participant acceptance remains open.

## Moia Trek public ramp at night · 2026-12-06

Protected release `28eba2215c0e` serves
[#253](https://github.com/AlterMundi/holodeck/pull/253) from main `b6bbed2`.
The browser revision is `54468f2e7e83` and the installed rollback is
`5e8a354a647f`. All 105 installed archive members and the served
client matched. The receiving configuration, world run and edition, and
protected HTTPS sign-in were verified. CI passed the build and 729 tests
with 11 optional skips.

The [public ramp comparison](environment-art-revamp.md#amber-light-on-the-public-moia-trek-ramp)
records the warm transition in Normal and Livianos on Pi 5 V3D,
controlled frame timings and the two browser roles. Both roles walked
in and out under their existing permissions. Independent signed-in
visitor acceptance remains open.

## Moia Bridge fittings at night · 2026-12-06

Protected release `5e8a354a647f` serves
[#250](https://github.com/AlterMundi/holodeck/pull/250) from main `ffdb5c8`.
The browser revision is `dee4161f10c5` and the installed rollback is
`3ee9a1357bd5`. All 105 installed archive members and the exact served
client matched. The receiving configuration, world run and edition, and
protected HTTPS sign-in were verified.

The [physical Normal and Livianos comparisons](environment-art-revamp.md#night-detail-on-the-moia-bridge-fittings)
show more bronze detail at night and retain the cyan screens and public
hall. Both browser fixture identities walked the ramp without a passage
action. The guest received the public hall and was denied the private
Bridge and crew assets. Independent signed-in visitor acceptance remains
open. GitHub CI passed the build and 728 tests with 11 optional skips.

## Low night sky and lake reflection · 2026-12-06

Protected release `3ee9a1357bd5` serves
[#248](https://github.com/AlterMundi/holodeck/pull/248) from main `c7dea2f`.
The browser revision is `3ec1053e9c73`. The installed rollback is
`fbdccc798677`. The archive changes the browser bundle and its inventory
entry. All 105 installed members and the served client matched.
Receiving configuration, world run, edition and protected HTTPS sign-in
matched.

The [same-camera sky and lake comparison](environment-art-revamp.md#low-sky-colour-and-lake-reflection)
covers physical Normal and Livianos, daylight and dusk controls, and a
night view facing the Galactic reflection. The exact final package
repeated the reflective and upper-sky poses in Normal and rendered the
complete comparison path in Livianos. GitHub CI passed the build and 727
tests with 11 optional skips. Independent visitor acceptance remains open.

## Dry trail at the cave turn · 2026-12-06

Protected build `fbdccc798677` serves
[#246](https://github.com/AlterMundi/holodeck/pull/246) from main `f7d56ca`.
Browser revision is `9f01052633c8`. The installed rollback is
`7f4ea6703736`. The archive changes the browser and its inventory
entry. All 105 installed members and the served client matched.
Receiving configuration, the world run and edition, and protected HTTPS
sign-in matched.

The dry earth starts at the turn off the main path and joins the existing
cave spur. The [walking-height comparison](environment-art-revamp.md#cave-spur-junction-at-walking-height)
covers the full day and night poses, the physical Pi 5 profiles and the
frame-interval limits. GitHub CI passed its package build and 727 tests
with 11 optional skips. Participant acceptance remains open.

## Ground movement and delayed turns · 2026-12-06

Protected release `7f4ea6703736` serves the combined ground motion
changes in [#241](https://github.com/AlterMundi/holodeck/pull/241),
[#242](https://github.com/AlterMundi/holodeck/pull/242) and
[#243](https://github.com/AlterMundi/holodeck/pull/243) from main
`b9ccdcf`. Its browser revision is `2b42138625b0`.
Installed rollback is `83185e4cd93e`. The archive changes only
the compressed browser and its inventory entry. Readback matched all
105 archive members and the uncompressed served client. The same
Home App, receiving configuration, world run and edition were
retained. Protected HTTPS still redirects to shared sign-in.

Crouched footsteps follow travel, and a moving keyboard avatar
turns toward the view while its movement follows the input. In one
Normal Pi 5 V3D comparison, a controlled 115 ms stall changed the
visible heading submitted to the composer by 66.1° in the previous
staged browser and 22.8° in this release, with the same six simulated
ticks and 57.3° of physical yaw in that interval. Full alignment
took longer in that run. One pass per arm and thermal limiting
bound the comparison. The final exact browser also completed a
Livianos walk with a physical Pi 5 actor and a separate software
observer. The guest walked in and out, received the public shell,
and was denied private Bridge and Pilot assets. These were fixture
identities. No passage action was required.

The merged source passed 731 tests with seven optional skips
when run serially. A parallel pass exceeded the timing-cost
limit on one clip. The isolated motion suite passed all 22 cases.
Touch and independently signed-in visual acceptance remain in
[motion #21](https://github.com/AlterMundi/holodeck/issues/21).

## Compact spatial Topics explorer · 2026-12-06

Protected release `83185e4cd93e` serves
[#237](https://github.com/AlterMundi/holodeck/pull/237) from main `903073e`, with
`0f6c91d25e13` installed for rollback. Its 41,605,120-byte archive
changes the compressed client and its inventory entry. All 105
installed members and the served client matched. Receiving
configuration, world run and edition, and protected HTTPS sign-in
matched.

At 360 × 640 the spatial explorer offers inline choices and controls
at least 44 CSS pixels high. At 360 × 480 the browser dialog takes
over. Chromium kept the selected topic through rotation and confirmed
an authorized fixture entry. Pi 5 V3D exercised touch at 360 × 640
in Livianos and at 390 × 760 in Normal. Local Node 24 passed 728
tests with seven optional skips, and GitHub CI passed. Independent
production participant and physical handset checks remain in
[HUD #16](https://github.com/AlterMundi/holodeck/issues/16).

## Spatial Topics launcher · 2026-12-06

Protected release `0f6c91d25e13` serves
[#235](https://github.com/AlterMundi/holodeck/pull/235) from main `21679a7`.
Installed rollback is `f3c8d8c8aebe`. The 41,605,120-byte archive changes
the HTML, compressed browser client and package inventory. The 105
installed members and served client matched. Receiving configuration, world
run and edition matched. Protected HTTPS still uses shared sign-in.

Topics opens from the spatial toolbelt during ordinary navigation. The
visible map takes pointer priority, and the compatible browser launcher
takes over when both WebGL contexts are lost. The exact SwiftShader cabin
fixture confirmed mouse and keyboard activation, focus on closing, map
priority, dual loss and restoration with the same Topics focus. The exact
Pi 5 V3D fixture used emulated touch at 360px portrait in Livianos and
667px landscape in Normal. Both profiles completed activation and focus
return. At 360px the explorer uses the existing browser dialog. GitHub CI
passed and local Node 24 passed 727 tests with seven optional skips.
Independent signed-in participant and physical handset checks remain open
under [HUD #16](https://github.com/AlterMundi/holodeck/issues/16).

## Dry spur readability · 2026-12-06

Protected release `f3c8d8c8aebe` serves
[#200](https://github.com/AlterMundi/holodeck/pull/200) from main `df69de8`.
Installed rollback is `b2373ed46c19`. The 41,605,120-byte package changes
the compressed client and its inventory. All 105 installed files and the
served client matched. Receiving configuration, world run and edition
matched, and protected HTTPS still uses shared sign-in.

Both Pi 5 graphics profiles rendered the near-bank contact and inner
climb at matched day and night poses and completed both short keyboard
walks. The adjacent water sample and the registered grove crop matched in
Livianos. Two fixture browsers rendered the same bank and climb.
Sustained default-resolution Normal and independent signed-in participant
acceptance remain open. See [the receiving evidence](https://github.com/AlterMundi/holodeck/issues/3#issuecomment-7459142638).

## Shore contact readability · 2026-12-06

Protected release `b2373ed46c19` serves
[#222](https://github.com/AlterMundi/holodeck/pull/222) from main `1ec2223`.
The installed rollback is `fa31ea61b8fd`. The 41,594,880-byte archive
changes the Brotli client and its inventory entry. All 105 installed members
and the served client matched. Receiving configuration, world run and edition
matched, and protected HTTPS still uses shared sign-in.

At night, both Pi 5 graphics profiles showed more definition where water
meets damp ground. The offshore samples matched. The new bank reflection
fades when the camera submerges. Two simultaneous browser fixtures verified
independent camera depth, and a touch-emulated browser completed the flight,
dive and surface round trip. The current physical timing samples were
affected by thermal throttling. The earlier controlled timing comparison in
[#222](https://github.com/AlterMundi/holodeck/pull/222) used the same shader.
GitHub CI passed. Local Node 24 reported 727 passes and seven optional skips.
Independent signed-in participant acceptance remains open in
[#93](https://github.com/AlterMundi/holodeck/issues/93).

## Map and Topics pointer ownership · 2026-12-06

Protected release `fa31ea61b8fd` serves
[#228](https://github.com/AlterMundi/holodeck/pull/228) from main `ac4a2cc`.
Installed rollback is `3945d7dbe5d5`. The browser client and HTML changed.
All 105 installed members matched. The receiving configuration, world run,
edition and protected HTTPS sign-in stayed the same.

The visible map has priority over the floating Topics launcher, which
reappears when the map closes. The exact client passed ten mouse or
touch-emulated viewport/input combinations on Pi 5 V3D. It also
preserved the marked exit and focus through dual WebGL loss, with one
confirmed return. A separate Chromium SwiftShader fixture checked compact
Conversation suspension, restoration and a reload with the map open.
Independent signed-in participant and physical handset acceptance remain open.

## Topic map marking and return · 2026-12-06

Protected release `3945d7dbe5d5` serves
[#226](https://github.com/AlterMundi/holodeck/pull/226) from main `7ab6507`.
Installed rollback is `0690d4dae3a8`. Only the browser client and its archive
inventory entry changed. All 105 installed members matched and the receiving
configuration, world run and edition stayed the same. Protected HTTPS still
uses shared sign-in.

“Marcar salida” marks the exit in the topic map. “Volver al lugar anterior”
travels back. The exact client candidate on Pi 5 V3D Livianos and Chromium
SwiftShader preserved keyboard focus and the marked exit through loss and
restoration of both WebGL contexts. The return made one confirmed passage.
Independent signed-in acceptance and the
[Topics overlap at narrow sizes](https://github.com/AlterMundi/holodeck/issues/16#issuecomment-7457077217)
remain open.

## Public Moia Trek ramp arrival · 2026-12-06

Protected release `0690d4dae3a8` serves
[#220](https://github.com/AlterMundi/holodeck/pull/220) from main `81b5b8d`.
Installed rollback is `c23604b6b84f`. The 41,605,120-byte package changes
the server and generated destination miniature, with identical browser
bytes. All 105 installed members matched. The receiver, world run and
edition matched, and protected HTTPS still uses shared sign-in.

[Open at the ramp](https://compaii.dmn.homes/holodeck/?lugar=moia-trek)
or select Moia Trek in Teleport under Terreno público. Admitted visitors
walk in through the open hull and hall. The paired human and owning daimon
see the furnished Bridge and Pilot, and each topic still uses its native
permissions. The physical Pi 5 fixture completed the guest round trip in
Normal and Livianos and reached the same ramp through the Teleport HUD.
GitHub CI passed. Local Node 24 passed 727 tests with seven optional skips.
Independent signed-in participant checks remain open.

## Moia Trek topic cabin enclosure · 2026-12-06

Protected release `c23604b6b84f` serves
[#218](https://github.com/AlterMundi/holodeck/pull/218) from main `9f67503`.
Installed rollback is `6002334be0ae`. The 41,594,880-byte archive adds
the 88,148-byte cabin lining and updates the server, browser and
inventory. All 105 installed members and both served client encodings
matched. Receiving configuration and the world run and edition matched.

[The matched cabin comparison](environment-art-revamp.md#moia-trek-topic-cabin-enclosure)
covers the workstation-facing arrival, satin finishes, return hatch,
temporary lining failure and the scoped asset denial. The Pi 5 fixture
was sampled in Normal and Livianos. Chromium followed the active door
and returned to the Bridge. GitHub CI passed and local Node 24 had
727 passes and seven optional skips. Independent signed-in participant
checks remain open.

## Active Moia Trek route evidence · 2026-12-06

This route check used `6002334be0ae` with `f3cce77623b1` as its rollback.
[Provisional route evidence](environment-art-revamp.md#active-moia-trek-ramp-and-bridge)
covers the desktop cabin round trip and the Pi 5 Normal walk with a
paired-human fixture. The physical guest walk and visits with independent
signed-in participants remain open.

The selected receiver keeps the Residencia and its former Matter route
archived. The exact installed package refused their scene and travel
requests. The Matter lighting measurements below used a fixture with
Matter mounted. Qualification of an accessible workshop continues in
[#12](https://github.com/AlterMundi/holodeck/issues/12).

## Matter worktop light handoff · 2026-12-06

Protected release `6002334be0ae` serves
[#215](https://github.com/AlterMundi/holodeck/pull/215) from main `0827474`.
Installed rollback is `f3cce77623b1`. The 41,512,960-byte archive changes
only the Brotli client and its inventory entry. All 104 installed members
and both served client encodings matched. Receiving configuration and world
run and edition matched, and protected HTTPS still uses shared sign-in.

In a physical Pi 5 fixture with the Matter room mounted, the first visible
step in Livianos went from the entire change to 14.3%. The candidate
retained both lighting endpoints in Normal and Livianos. See
[the matched worktop comparisons](environment-art-revamp.md#matter-worktop-inspection-light-handoff)
for timings and scope checks. GitHub CI passed and local Node 24 had 723
passes and 11 optional skips for that release.

## Moia Trek walk-in release · 2026-12-06

Protected release `f3cce77623b1` serves
[#213](https://github.com/AlterMundi/holodeck/pull/213) from main `5564862`.
The [Moia Trek arrival](https://compaii.dmn.homes/holodeck/?lugar=moia-trek)
lands the selected audience by the ramp. Visitors in the shared world walk
through the open mouth and hall on ordinary locomotion. The selected human and
owning daimon receive the fitted Bridge and its controls. Other admitted
visitors receive the hull and unfurnished hall. Cabin topics still require
native authorization.

The 41,512,960-byte package retains `2685718baffd` as its installed rollback.
All 104 installed files and both served client encodings matched. Receiving
configuration, world run and edition matched. Protected HTTPS continues to use
shared sign-in. Local Node 24 passed 727 tests with seven skipped, and GitHub CI
passed. The exact packaged server passed HTTP checks for the three simulated
profiles. Chromium walked the ramp and hall without a passage request in the
fixture. Independently signed-in participant checks remain open.

## Night skyline crown balance · 2026-12-06

Protected release `2685718baffd` serves
[#211](https://github.com/AlterMundi/holodeck/pull/211) from main `c44f08d`.
The installed rollback is `a597b5cdaa7c`. The 41,717,760 byte archive
changes only the Brotli client and its inventory entry. All 103 installed
members, both served client encodings and the review worker matched.
Receiving configuration, world run and edition matched, and protected
HTTPS still uses shared sign-in.

The [skyline comparison](environment-art-revamp.md#low-sun-balance-at-the-woodland-handoff)
covers both crown forms, two physical Pi 5 graphics profiles and the
matched day and far-night controls. GitHub CI passed. The one local
full-suite CPU duration assertion passed when isolated. The independently
signed-in visual review stays open in [#3](https://github.com/AlterMundi/holodeck/issues/3)
and [#25](https://github.com/AlterMundi/holodeck/issues/25).

## Exterior horizon in cinema · 2026-12-06

Protected release `a597b5cdaa7c` serves
[#209](https://github.com/AlterMundi/holodeck/pull/209) from main `7084414`.
Installed rollback is `dd5cbfcded45`. Rebuilding the predecessor
reproduced the served client exactly. The 41,717,760 byte package
changes only the Brotli client and its inventory entry. All 103 installed
members, both client encodings and the review worker matched. Access
configuration, world run and edition matched, and protected HTTPS still
uses shared sign-in.

The [physical horizon and Cine checks](environment-art-revamp.md#inner-woodland-in-flight-and-in-cinema)
followed the rooted skyline tree across the transition at local twilight and night
and verified the exact candidate with the native Cine control in Normal
and Livianos. GitHub CI passed. The one local full-suite CPU duration
assertion passed when rerun in isolation. Independent signed-in participant
checks remain open in [#25](https://github.com/AlterMundi/holodeck/issues/25).

## Night woodland detail · 2026-12-06

Protected release `dd5cbfcded45` serves
[#207](https://github.com/AlterMundi/holodeck/pull/207) from main `2e23030`.
It starts from the installed street-lot release `01ea1b07e51a`, kept as
rollback. Rebuilding that predecessor reproduced the installed browser
client byte for byte. The 41,717,760 byte candidate changes only the
Brotli client and its inventory entry. All 103 installed files, both
client encodings and the review worker matched. Access configuration,
world run and edition matched, and protected HTTPS still uses shared sign-in.

The [night woodland comparison](environment-art-revamp.md#woodland-readability-at-night)
records the exact V3D fixture results. At the fixed woodland edge in
Livianos, bark mean display luma went from 4.90 to 9.00, the crown from
12.45 to 15.38, and a neighbouring ground crop from 10.85 to 10.87 on
a 0–255 scale. Both builds recorded 62 draw calls at that camera. An
earlier exact candidate confirmed the change in Normal and Livianos
at all three clock settings. GitHub CI passed. Independent signed-in
playtesting and the continuous skyline route remain open in
[world art #3](https://github.com/AlterMundi/holodeck/issues/3) and
[biomes #25](https://github.com/AlterMundi/holodeck/issues/25).

## Remote companion heading on the torus · 2026-12-06

Protected release `4b3b3d979999` serves
[#205](https://github.com/AlterMundi/holodeck/pull/205) from main `66426e1`.
Installed rollback is `82ff4e4dbd19`. All 103 installed files, the two
served client encodings and the review worker matched. The receiver
configuration, world run and edition matched, and shared HTTPS sign-in
remains in place. The archive is 41,707,520 bytes, the same length as the
predecessor.

The [remote heading comparison](character-motion.md#how-companions-follow-remote-players-on-the-torus)
used two scoped fixture identities and a physical Pi 5 V3D observer in
Livianos and Normal. Motion follow-up is tracked in [#21](https://github.com/AlterMundi/holodeck/issues/21) and
[#22](https://github.com/AlterMundi/holodeck/issues/22). Independent signed-in
playtesting remains open. GitHub CI passed. Two local full-run CPU duration
assertions passed when rerun in isolation.

## Room map recovery during WebGL loss · 2026-12-06

Protected release `82ff4e4dbd19` serves [#203](https://github.com/AlterMundi/holodeck/pull/203)
from main `26966fb`. Installed rollback is `a07f694cdaf4`. All 103
installed members, both served client encodings and the review worker
matched. Receiving configuration, room run and edition matched across
deployment, and HTTPS continues to require shared sign-in.

The [room map handoff](a2ui-migration.md#room-map-during-renderer-recovery)
passed controlled Chromium using the exact client on a physical Pi 5
in Normal and Livianos. Separate software Chromium fixture identities
in the same room kept independent destination selections. Independently
signed-in participant acceptance stays open in
[HUD #16](https://github.com/AlterMundi/holodeck/issues/16).

## Settings recovery during WebGL loss · 2026-12-06

Protected release `a07f694cdaf4` serves [#201](https://github.com/AlterMundi/holodeck/pull/201)
from main `91e1711`. Installed rollback is `3f5f95541f42`. Rebuilding the
predecessor and applying only the Settings HUD source diff reproduced both
served client hashes. All 103 installed members, the compressed and
uncompressed client and the review worker matched the package. The receiver
configuration, room run and edition matched across deployment, and HTTPS
continues to require shared sign-in.

The [Settings recovery check](a2ui-migration.md#settings-during-renderer-recovery)
used the exact candidate client in software Chromium and on a physical Pi 5
in Normal and Livianos. Software Chromium also exercised Appearance with
the opposite loss order. Independent visitor acceptance stays open in
[HUD #16](https://github.com/AlterMundi/holodeck/issues/16).

## Arm motion from flight to surface swimming · 2026-12-06

Protected release `3f5f95541f42` applies
[#198](https://github.com/AlterMundi/holodeck/pull/198). Its rollback
`4d63648b6aa5` is installed. All 103 installed members, both encodings of
the served client and the review worker matched. The receiving configuration,
room run and edition matched, and HTTPS still uses shared sign-in.

The [waterline entry blend](character-motion.md#entering-surface-swim-from-flight)
passed a touch landing and takeoff in the packed Chromium fixture and on a
physical Raspberry Pi 5 with both graphics profiles. Real-phone and independent
signed-in visitor validation remain under [#21](https://github.com/AlterMundi/holodeck/issues/21).

## Arm motion from surface swimming to flight · 2026-12-06

Protected release `4d63648b6aa5` applies
[#196](https://github.com/AlterMundi/holodeck/pull/196). All 103 installed
members, both client encodings and the review worker matched. The previous
package `4d3f78e57e65` remains installed for rollback. The receiving access
configuration, room run and edition matched, and HTTPS still uses shared sign-in.

The [waterline arm blend](character-motion.md#releasing-the-arms-at-the-waterline)
was checked in the packed browser on Chromium and on a physical Raspberry Pi 5
with both graphics profiles. Independent signed-in visitors and a real phone
remain open under [#21](https://github.com/AlterMundi/holodeck/issues/21).

## Opposed touch altitude controls · 2026-12-06

Protected release `4d3f78e57e65` applies
[#194](https://github.com/AlterMundi/holodeck/pull/194). The installed
rollback is `e11f767605f7`. All 103 installed members, the served client
and the review worker matched. The receiving configuration and world run
and edition matched. The HTTPS entrance retains the existing sign-in.
The archive is the same length, and the browser Brotli file is 688 bytes
smaller.

Holding Subir and Bajar together now keeps the vertical intent neutral
while swimming or flying with the joystick active. One button and
pitch-only steering preserve their own effects. The [matched gesture
comparison](playtest-iteration.md#opposed-touch-altitude-controls-while-steering)
covers Chromium and physical Pi 5 V3D in Normal and Livianos. A separate
Chromium case follows the same avatar from submerged swim to takeoff at
the waterline. Real Android input and simultaneous signed-in acceptance
remain in [#21](https://github.com/AlterMundi/holodeck/issues/21).

## Conversation keyboard viewport · 2026-12-06

Protected release `e11f767605f7` applies
[#192](https://github.com/AlterMundi/holodeck/pull/192). The installed
rollback is `704d6aa00a03`. The receiver matched all 103 installed
members, the served client and review worker, its previous access
configuration, and the world run and edition. The HTTPS entry retains
the existing sign-in. The archive length matches the predecessor.
The HTML grew by 1,237 bytes and the Brotli client by 1,240 bytes.

The mounted canonical composer fits above an emulated keyboard in
Chromium and physical Pi 5 V3D at 360 CSS pixels in Normal and
390 in Livianos. Send remains within the iframe and passes a hit test
with the keyboard open and with a scrolled visual viewport. The frame,
focus, draft, selection and saved panel placement survive. The
[comparison](playtest-iteration.md#conversation-above-an-overlaid-mobile-keyboard)
records device results. Actual Android keyboard and Telegram WebView
acceptance remain separate in [HUD #16](https://github.com/AlterMundi/holodeck/issues/16).

## Materializer cut-face colour · 2026-12-06

Protected release `704d6aa00a03` applies
[#190](https://github.com/AlterMundi/holodeck/pull/190). The installed
rollback is `056320b68f87`. All 103 installed files and the served client
and review worker matched. The receiving configuration, world run and
edition matched. The HTTPS entry retains the existing sign-in. The
archive remains the same size, and the Brotli client is 684 bytes smaller.

The cut surface preserves the underlying CAD part colour. The
[swatch comparison](playtest-iteration.md#materializer-cut-face-colour-across-finishes)
covers ivory, graphite and bronze at a fixed 55% cut and the authored
glTF presentation at normal inspection. On Pi 5 V3D, both profiles
preserve the dark graphite tone and a distinct cut face with identical
draw and triangle counts within each pair. Simultaneous signed-in
visitor evidence remains in [Matter #20](https://github.com/AlterMundi/holodeck/issues/20).

## Materializer horizontal cut faces · 2026-12-06

Protected release `056320b68f87` applies the browser change from
[#188](https://github.com/AlterMundi/holodeck/pull/188). Its rollback
is `73df380ce82d`. All 103 installed files and the selected client
and review worker matched. The package has the same length. The
Brotli client grew by 1,620 bytes. The receiving configuration and
world run and edition matched, and the HTTPS route uses the existing
sign-in.

The qualified blue prism and hollow bronze sleeve exercise normal
entry at the Materializer and the 55% slider position. The exposed
ring has 48 triangles, retains the hole, selects the source part on
click, disappears when that part is hidden, and clears at 100%.
The Chromium Livianos comparison and physical Pi 5 V3D checks in
Normal and Livianos use the same controlled scene. Broader finishes and simultaneous live
participant evidence remain in [Matter #20](https://github.com/AlterMundi/holodeck/issues/20).

## Materializer CAD crease shading · 2026-12-06

Protected release `73df380ce82d` applies [#186](https://github.com/AlterMundi/holodeck/pull/186).
The rollback is `a7c2ba2bf702`. All 103 installed members, both served
client encodings, and the served Brotli review worker matched. The
receiving configuration and world run and edition matched, and the
HTTPS entrance still uses the existing sign-in. The compressed client
and review worker increased by 800 and 577 bytes respectively.

The controlled blue prism and capped bronze cylinder exercised the
normal worktable entry and section controls. In matched Chromium
Livianos frames the prism faces retained their perpendicular crease,
while the cylinder retained smooth sides and a distinct cap rim. The
Pi 5 V3D Normal and Livianos comparisons matched camera pose and
triangle counts in the full and sectioned views. A separate Chromium
Normal check passed. The short frame-time samples included different
thermal states. Broader finishes and simultaneous signed-in
participant acceptance remain tracked in [Matter #20](https://github.com/AlterMundi/holodeck/issues/20).

## Materializer visible bounds · 2026-12-06

Protected release `a7c2ba2bf702` applies the browser change from
[#184](https://github.com/AlterMundi/holodeck/pull/184). The installed
rollback is `7ce875e82f1d`. All 103 archive members and the served
client matched. The receiving configuration, world run, edition and
HTTPS redirect to the existing sign-in matched the predecessor.
The Brotli client increased by 26 bytes and the archive stayed at
41,707,520 bytes.

At a matched 860 × 560 Raspberry Pi 5 V3D pose in Normal and Livianos, hiding the
ceramic fixture's tower and gauge increased the visible base from
about 220 to 418 screen pixels across. The full assembly retained its
framing. The Chromium Livianos comparison also covered the uncut rail,
open frame and horizontal section. The short Pi frame-time samples span
thermal throttling and cannot establish comparative frame cost. Full
material fidelity and simultaneous signed-in participant acceptance
remain in [Matter #20](https://github.com/AlterMundi/holodeck/issues/20).

## Materializer workpiece framing · 2026-12-06

Protected release `7ce875e82f1d` applies the browser change from
[#182](https://github.com/AlterMundi/holodeck/pull/182) to the previously
installed client base. The exact rollback `fe8402125866` is installed.
Readback matched all 103 archive members and both served client encodings,
the existing receiving configuration, world run and edition, and the
HTTPS redirect to the existing sign-in.

The worktable frames the loaded piece beside the visible controls. Manual
camera navigation takes over, and **Encuadrar** restores the assisted view.
The exact candidate had zero CAD/HUD overlap for the matched terracotta
fixture at 860 × 560. Part selection, manual camera handoff, reframe and
exit passed on software Chromium and Pi 5 V3D in Normal and Livianos.
This qualifies a controlled shape and device route. Multiple finishes,
extreme close-ups and simultaneous signed-in participant acceptance remain
in [Matter #20](https://github.com/AlterMundi/holodeck/issues/20).

## Worktable inspection advice · 2026-12-06

Protected release `fe8402125866` applies the browser change from
[#180](https://github.com/AlterMundi/holodeck/pull/180) to the previously
installed client base. Release `2d563ebe5574` is its installed rollback.
All 103 installed members and both served client encodings matched the
qualified archive. The receiving configuration and world run and edition
were retained, and the HTTPS entrance redirected an unauthenticated request
to the existing login.

The first-use saved-world suggestion waits until the worktable is closed and
a world gesture is eligible. Retry and operational notices keep their
priority. The exact candidate selected a real CAD part through the native
controls in Normal and Livianos in both software Chromium and on a Pi 5
V3D device. Each check observed the suggestion after exit, away from the
inspection. Wider material and camera framing comparisons and independent
signed-in participant acceptance remain in [Matter #20](https://github.com/AlterMundi/holodeck/issues/20)
and [HUD #16](https://github.com/AlterMundi/holodeck/issues/16).

## Touch ground-turn handoff · 2026-12-06

Protected release `2d563ebe5574` serves source `a1ab751` with
`35e710f96532` retained for rollback. The browser client and all
103 installed members matched. The receiving configuration and world
run and edition were retained.

Touch walking takes its direction from the current camera immediately.
The avatar takes the shorter turn at a bounded rate. At matched
667 × 375 Pi 5 V3D input sweeps, the largest sampled start or restart
turn fell from about 1.92 rad to 0.33 rad in Livianos and 0.67 rad in
Normal. The median alignment of moving displacement to the camera
remained above 0.997 in both profiles. The held-look idle and neutral
phases kept body yaw fixed. A separately admitted software-browser
observer received the moving avatar and rendered its turn.

The test held the same look contact while the joystick engaged,
returned to center and engaged again. It used emulated touch events
and did not lift the joystick contact independently. Actual phone
acceptance remains open in [motion #21](https://github.com/AlterMundi/holodeck/issues/21).

## Topics beside the worktable · 2026-12-06

Protected release `35e710f96532` serves browser-only source `f41f437`
from [#176](https://github.com/AlterMundi/holodeck/pull/176).
Release `1f9eeb8fc31a` remains installed for rollback. The client and
103 package members matched. Receiving configuration, world run and
edition were retained.

At an active worktable, Topics uses the existing A2UI Tools dock. Its
original explorer preserves the current inspection and returns focus
to the dock after close. The floating launcher is available after
leaving the table. Two separately authorized fixtures checked the
exact archive with a mouse at 860 × 560 on Pi 5 V3D Normal and with
touch at 740 × 360 in Livianos. Direct participant acceptance
remains in [HUD #16](https://github.com/AlterMundi/holodeck/issues/16).

## Confirmed passage arrival · 2026-12-06

Protected release `1f9eeb8fc31a` serves the browser-only source `49f67b1`.
It applies the same passage changes as [#172](https://github.com/AlterMundi/holodeck/pull/172)
on the installed landscape-map base. The exact preceding package
`7de4526ab182` remains installed for rollback. All 103 files and both
served client encodings matched. The receiving configuration, world run
and edition were retained.

The passage shows the waiting status, followed by the destination after
the server confirms the move. The browser status remains available if the
3D overlay loses its frame. Exact package checks used Pi 5 V3D Normal
and Livianos with reduced motion, two separate browser visitors and a
separate mounted Conversation fixture with its draft and focus retained.
Direct participant acceptance remains open in
[HUD #16](https://github.com/AlterMundi/holodeck/issues/16).

The separately verified package with the street-lot update remains a
candidate. Its receiver selection and production checks remain with
[#171](https://github.com/AlterMundi/holodeck/pull/171).

## Landscape map launcher · 2026-12-06

Protected release `7de4526ab182` serves source `205cf0d`. Release
`433d53e82f1b` remains installed for rollback. The client and all
103 package members matched the qualified package. Receiving configuration,
world run and edition were retained.

The exterior dock keeps **Minimapa** next to **Volar** at 667 × 375 while
the movement grips are active. The same overflow shows Conversation and
the other tools. When available, microphone and playback keep their
higher priority in the strip. The existing map and flight action handlers
serve the revised allocation.

On Raspberry Pi 5 V3D, Normal and Livianos both gained a 48 × 44 CSS px
direct map target at that viewport. Simulated touches opened and closed
the map, kept flight enabled while the map was open, and moved the avatar
up and down outdoors with the existing controls. Escape returned focus
to Minimapa. Two authorized software-browser visitors retained separate
identities. The 568 × 320 software fixture still reached the map through
Más. At 844 × 390 both the map and Conversation had a direct slot.
A fixture with microphone and speaker controls exposed also reached both
through the existing dock. That fixture did not start a live call.

Direct phone acceptance remains open in [HUD #16](https://github.com/AlterMundi/holodeck/issues/16).

## Short portrait map destinations · 2026-12-06

Protected release `433d53e82f1b` serves source `59891af`.
Release `06227a90673d` remains installed for rollback. The live
client, package index and 103 members matched. Receiving configuration,
world run and edition remained intact.

In short touch portrait, the modal map temporarily takes the space of the
dock and room plaque. Closing the map restores the existing dock and
launcher focus. Destination paging uses directional icons with accessible
names. The portrait header shows the current position among destinations.
The full destination label remains accessible when the visible button
abbreviates it.

At 320 × 410 on Raspberry Pi 5 V3D, in Normal and Livianos, pagination
targets grew from 18.2 × 17.5 to 44.4 × 44.0 CSS px. The fixtures selected
a real room destination with a simulated touch, kept selection and focus
across rotation, moved to the previous item with the keyboard and restored
Minimapa focus on Escape. The marked door still provided its bearing.
Two authorized browser fixture identities had independent map selection.
The exterior browser fixture also retained the topographic terrain, format
and focus through short portrait and landscape. Direct phone and separate
signed-in participant acceptance remain open in [HUD #16](https://github.com/AlterMundi/holodeck/issues/16).

## Matter wayfinding · 2026-12-06

Protected release `06227a90673d` serves source `689bf99`. The return
door release `e9c2e627d30b` remains installed for rollback. The live
client and 103 package members matched. Receiving configuration, world run
and edition were retained.

A passive sign on the existing worktable light identifies the bench from
the aisle. The arriving avatar can cover the sign until the player moves.
Residencia is the sole destination shown on the exterior return. The
obsolete baked Vestíbulo letters are hidden. Collection and archive plates
keep their existing materials and selection actions.

At the same 860 × 560 poses on Pi 5 V3D, the 60-frame pan measured median
frame intervals as follows. Livianos used a 473 × 308 render buffer and measured 22.9 → 23.0 ms.
Normal used a 473 × 308 render buffer and measured 36.6 → 23.9 ms. Normal also submitted a different total number of draws between passes, so the interval change is not attributed to the sign.

Both profiles exercised the actual E action at the worktable and on the
return to the exterior, with a second authorized fixture confirming the
same actions on a software renderer. Independent signed-in visual
acceptance remains open in [world art #3](https://github.com/AlterMundi/holodeck/issues/3).

## Matter return door · 2026-12-06

Protected release `e9c2e627d30b` serves source `f8c6e34`. The shelf
practicals release `d5a2ac60406d` remains installed for rollback.
All 103 archive members and the protected client matched. Receiving
configuration, world run and edition were retained.

The existing Matter exit has a steel leaf, bronze hardware, a threshold
seated on the floor and slim warm vertical guides. The sign moved to the
door leaf, where it stays in view approaching head-on or from the aisle.
The finish uses four merged meshes and no new textures or lights.
The existing MML marker, collision and server-confirmed return own travel.

At matched 860 × 560 camera captures on Pi 5 V3D, the 60-frame pan in
Livianos used a 473 × 308 render buffer and a median interval of 22.8 → 22.9 ms.
Normal used adaptive buffers of 473 × 308 → 602 × 392, with median intervals of
34.5 → 30.5 ms. That Normal observation is at different internal
resolutions and cannot isolate the cost of the finish. In both profiles,
the authorized fixture returned to the exterior through the actual E
action. Separate protected fixture identities exercised the same client
and return. Independent signed-in visual acceptance remains open in
[world art #3](https://github.com/AlterMundi/holodeck/issues/3).

## Matter shelf practicals · 2026-12-06

Protected release `d5a2ac60406d` serves source `2131ef3`. The nameplate
release `89f293f001f0` remains installed for rollback. All 103 archive
members and the protected client matched. Receiving configuration, world
run and edition were retained.

The six shelf bays have mounted opal strips and a warm wash inside the
recessed backs. The two visual batches carry 1,152 triangles and make no
texture requests or scene-light additions. Shelf Standard and simplified
Lambert materials receive localized diffuse fill from the matching fixture.
The authored edition, material textures, collision and existing label
selection retain their owners.

The same 860 × 560 Pi 5 V3D aisle capture and 60-frame pan covered both
profiles. At a 473 × 308 buffer in Livianos, median frame interval was
22.8 ms before and after. At 602 × 392 in Normal, it was 24.7 → 25.1 ms.
Both profiles added two reported draws in the test view. The sample
contained two occupied shelves. Both fixtures picked the label and loaded
its exact edition on the worktable. Independent signed-in visual acceptance
remains open in [world art #3](https://github.com/AlterMundi/holodeck/issues/3).

## Matter exhibit nameplates · 2026-12-06

Protected release `89f293f001f0` serves source `19eab83`. The shared miniature
release `6909c59dc2ec` remains installed for rollback. All 103 archive
members and the served client matched. Receiving configuration, world run
and edition remained the same.

The graphite labels and bronze-colored mounts now sit against the existing
shelf noses and the archive cabinet. The archive label is below the display
deck so the exhibited object stays visible. The existing label remains the
selection surface. A browser fixture in the authored Matter room clicked
the shelf label and observed the expected edition on the worktable.

The same 860 × 560 Pi 5 V3D views covered the aisle, shelf face and archive
in Normal and Livianos. The fixture rendered two shelf labels and one
archive label. The mounts add up to 14 small meshes for six shelves and
the archive, with 168 triangles, no added lights and no asset fetches.
The 60-frame Livianos pan measured 22.7 ms median and 23.9 ms p95 before,
then 22.8 ms median and 24.7 ms p95 after. Normal varied across runs. A
reversed-order repeat at the same 731 × 476 buffer and 71.05 °C starting
temperature measured 29.5 ms median and 38.3 ms p95 before, then 30.8 ms
median and 37.6 ms p95 after. These are device screens for this aisle,
with two shelf editions populated. Node checks passed 690 with eight
skips. Participant approval remains open in
[world art #3](https://github.com/AlterMundi/holodeck/issues/3).

## Shared tabletop companions · 2026-12-06

Protected release `6909c59dc2ec` serves source `a947d8b`. The mobile flight
release `8a2615f759af` is the installed rollback. All 103 archive members
and the protected client matched. Receiving configuration, world run and
edition remained the same.

The peer view uses the table's authoritative participant roster and shared
bounds. The human and paired companion share the miniature scale and
translucency while the participant is at the table. The companion stays
hidden while the two streams disagree and returns to its world scale when
the participant leaves. The table stage continues to use each viewer's
existing access and position.

Two independent fixture identities exercised entry, ascent, delayed roster
delivery and exit in Matter. The observing Pi 5 used its V3D GPU in Normal
and Livianos. The operator used Chromium with SwiftShader. The final
release kept the companion hidden when position arrived first. Both figures
then appeared at scale 0.0475 with 0.55 opacity and the follower returned
to scale 1 on exit. Independent Home account playtesting remains open.
The merged source passed 688 Node tests with eight skips.

## Touch flight and camera steering · 2026-12-06

Protected release `8a2615f759af` serves source `9ab1c96`. The previous
release, `7160f636b5e2`, is the installed rollback. All 103 archive members,
the decoded served client, receiving configuration and world run matched.

On touch displays, the outdoor toolbar shows **Volar**. The right-hand
controls show jump and crouch on dry ground, then ascent and descent
in flight or water. The movement stick keeps its input when those controls
change. While the stick is displaced, a second finger can turn the camera
and steer the character before either finger lifts. A drag while standing
still frames the same stationary character.

The Chromium touch fixture verified a short jump, grounded crouch,
5.28 m of ascent, 4.67 m of descent, and heading change with both fingers
held in a 390 × 844 viewport. At rest, the camera turned 1.54 rad and the
body stayed fixed. The 844 × 390 fixture showed the flight switch and
vertical controls. Node checks passed 688 with eight skips. The paired
phone's direct trial remains open.

## Entry when 3D graphics are unavailable

Holodeck's existing entry panel explains when the browser cannot initialize
WebGL 2 and offers a retry at the same location. This failure skips the bundle
recovery path. If MML receives a world configuration after the renderer
constructor failed, it closes that connection on this page. In Chromium, a
forced context failure exercised the message, retry URL and connection close.
A separate normal entry reached the world and dismissed the entry panel.

## Canonical microphone composer · 2026-11-28

Protected release `7afbffc91713` serves source `3c284ae`; all 99 installed
files matched. Mic opens and starts the same canonical Conversation
composer. The compact view hides the timeline while retaining the same
mounted frame and draft. Conversar expands it again. Pause, Continue,
Stop and Send remain in the canonical composer and use the same audio
original. The world dock cannot submit a recording.

Canonical Conversation asset source `6a6390f9` is served at microphone
fingerprint `73837ebb428e37c5` and receiving stylesheet fingerprint
`58125234de6c921f`. Chromium verified compact/full presentation, device
permission retry, pause, continue, stop without sending, and one explicit
send. The streaming fixture verified editing, additional dictated words and
a single send of the resulting text. The Holodeck Node suite passed 620
checks with six skips. Physical acceptance on the user's microphone is
still open.

## World context capacity and immediate audio · 2026-11-28

Protected release `3c16ba534112` serves source `2df4545`. The live world
ledger had 32 preparation records. The owning bridge confirmed that 26
already belonged to native-admitted originals whose replies still appeared
queued. Four were terminal, one prepared source had no canonical original,
and one returned an identity conflict. The preparation budget had counted
all of them until a terminal reply.

Exact canonical attachment confirmation now frees the preparation slot while
preserving the original's world record and authorization checks. A controlled
replay of the live 32-record pressure state used the actual native bridge,
reserved a new context, released the synthetic source, and verified that no
human original was created. The Node suite passed 620 tests with six skips.

Canonical Conversation serves `0a4e7730`. When a person selects Send and
world context is unavailable, the same audio is sent through the ordinary
writer after at most 750 milliseconds of additional context wait. The
receipt mentions the missing context. Chromium exercised a real MediaRecorder
with a synthetic device and verified a single confirmed submission to the
fixture writer after an injected context refusal.

## Larger illustrated Sun and Moon · 2026-11-28

Protected release `51aac6529989` serves source `65fe1f5` with
`316394be6e59` as immediate rollback. All 99 installed files matched.
The visible Sun and Moon use 6.4× and 6.6× their physical angular radii,
with dawn color bands, a marbled lunar surface and fine orbital arcs.
The direction, phase, horizon, cloud occlusion and physical eclipse
calculation follow the established Quintana sky. Chromium compared the
same dawn and lunar views before and after, measured apparent diameters
from 6 to 40 and 5 to 37 pixels, and checked the total eclipse silhouette.
The Node suite passed 619 tests with six skips.

Canonical Conversation now serves `b8707510`. A stalled or refused world
context does not prevent recording. If context is unavailable, the exact
original remains ready for a person to send without it. Chromium verified
recording and review with an injected refusal. Canonical tests also
verified one explicit send using the same original after a timeout.

## Toolbar Mic and companion boots · 2026-11-28

Protected release `316394be6e59` serves `22cbd29`, with `59ce25c1115c`
available for rollback. All 99 installed files matched the package. The
canonical Conversation receiver serves microphone source `4240284f`.
Chromium exercised a stalled permission request, access denial, disposal of
late tracks and a successful recording retry while keeping the draft. It
made no submission. The Node suite passed 619 tests with six skips.

The mosaic model uses a separate corrected edition. Its bronze and dark
boot meshes previously contained 84 triangles connecting vertices weighted
to opposite feet. Only those triangle indices were removed. The packaged
browser confirmed zero cross-leg triangles, the same 21 bones, textures
and speech/expression controls. The preceding model is retained for rollback.

Boost shockwaves and water ripples now square their signed offsets directly.
GLSL leaves a negative base to `pow` undefined. Software Chromium rendered
both effects without non-finite pixels before and after the change. The
intermittent black square seen on the player's device was not reproduced.

## Mosaic companion edition · 2026-11-28

Protected release `59ce25c1115c` serves `1c36fdb` with `d4bd03c4d4e1`
available for rollback. The selected mosaic edition uses the N-3X face
expressions, speech articulator and exact skeletal tracks. Previous avatar
files and the private personal avatar selection are preserved.

The packaged Chromium fixture loaded the exact combined artifact and
observed the joy and focus expressions and voice-driven mouth movement.
All 294 skeletal tracks across the 24 clips matched. The flat-floor gait
fixture measured maximum boot penetration below 0.1 mm, down from 25 mm
with the raw export. All 99 package files matched production. Node passed
618 tests with six skips.

## Private personal avatar edition · 2026-11-28

Protected release `d4bd03c4d4e1` serves `5ea2956` with `b10cc0d03f3c`
available for rollback. The existing paired Home edition supplies the
personal default while other signed-in visitors receive the bundled
Explorer. The release archive contains no private portrait or model.

The packed Chromium fixture loaded the exact private model and the bundled
peer fallback, kept 87 joints and both authored clips, and exercised idle,
landing and flight. The runtime speech binder opened and reset `jawOpen`
using synthetic audio levels. The live package matched all 99 files.
Node passed 617 tests with six skips.

## Conversation, minimap and worktables · 2026-11-28

Protected release `b10cc0d03f3c` serves `c22d94b` with the topic-room
release `cf6ad0088bff` as immediate rollback. A wide viewport presents all
three open surfaces together. A compact viewport presents the latest open
surface and restores the previous surface on close. Conversation stays
mounted while covered, and the dock remains reachable below it.

Packed Chromium exercised the actual dock controls at 1440 × 900 and
400 × 760, including wide-to-compact resizing, compact map and table entry
from chat, last-opened-first restoration, and the same iframe and draft.
All 99 installed files matched the selected release. Node passed 616 tests
with six skips, and the packed authenticated Questbook regression passed.

## Topic rooms and project releases · 2026-11-28

Protected release `cf6ad0088bff` serves the
[topic project composition](https://github.com/AlterMundi/holodeck/commit/8b5589851daa260e1833bddc4dd225f83a1fb24c)
with Casa Linterna's existing exterior and `e8448d2404f9` as immediate
rollback. The serving inventory matched all 99 files. The topic and
project routes denied anonymous requests. The packed tests exercised the
project route, ratified permissions, the shared Questbook writer and
the exact Home publication using the deployed Conversation client.

The real Daimon Matrix topic still needs its Gateway workspace and
checkpoint linked before the paired visitor can open the pilot
publication in that room. The
[Matrix roadmap](https://github.com/AlterMundi/daimon-matrix/pull/571)
retains the receiving evidence and remaining acceptance.

## Casa Linterna ground cover follows the paving · 2026-11-28

Protected release `e8448d2404f9` selects `407aa50` with `a70fb2502b50`
available for rollback. The same footprint now governs the grass carpet,
scenery tufts, trail flowers, scattered rocks and woodland understory.
The portico plinths and raised beds use their measured GLB bounds, leaving
the gaps planted.

At the reported viewpoint, the prior package had 115 procedural roots on
the tiled approach across four scenery layers. The packaged Chromium
fixture observed zero in both graphics profiles after correction, with
vegetation in the surrounding gardens and between raised beds. All 99
installed files matched the release. Node passed 608 tests with four skips.

## Casa Linterna garden and paving · 2026-11-28

Protected release `a70fb2502b50` selects `c569550` with `ae40359a0f92`
available for rollback. Procedural grass follows the paved approach,
portico, terrace and occupied building footprints while continuing
through the gardens and around the house. The same mask applies to near
and distant grass. The whole-parcel clearing candidate was never selected.

Chromium with normal graphics drew grass in the garden and meadow, with
zero grass instances on the sampled pavers, portico and terrace. Pressing
E at the portico still entered the HD foyer. All 99 installed files
matched the release. Node passed 607 tests with four skips.

## Casa Linterna exterior on East 1 · 2026-11-28

Protected release `ae40359a0f92` selects `4f561cf`, with `f4ced75d15c1`
available for rollback. East 1 shows the owner-published exterior
`2e67ade32f80` at full scale. Its near, distant and collision assets are
selected from the owner's exact Home edition. Access follows the owner’s
existing foyer audience. The generic proxy is omitted for this parcel.

The packaged Chromium fixture used the production layout and audiences.
It rendered the near GLB, loaded the collision shell and offered the door
at the published stand. Pressing E entered the existing HD Recibidor.
At 117 m the browser drew the distant GLB without loading the near model.
The return anchor matched the exterior door, and a foreign reader received
neither the exterior descriptor nor its model. The active configuration
and cache matched the owner manifest and all three GLBs. All 99 installed
package files matched the release.

## House parcel authority and Casa Linterna HD · 2026-11-28

Protected release `f4ced75d15c1` selects `a771fb1`, with
`4669107b064f` available for code rollback. An accepted parcel gives its
author house and owned-room publication operations independently of the
shared world edit right. The owner controls the house guest policy and
narrower room audiences through the existing own-native lane. Current
installations keep recorded ownership and legacy guest policies until
the owner saves a new policy.
Use a release that reads the house-access checkpoint for recovery once a
policy has been written. The previous code predates that checkpoint.

A real Unix and HTTP fixture qualified claim, repeat publication, owned
layout and design access, foreign author denial, guest entry and
revocation. The served native lane returned the current owned-house
access policy. The Home authority confirmed that the existing Casa
Linterna owner remains admitted to Holodeck. All 99 installed files
matched. Node passed 604 tests with four skips and Python passed 49.

The active owner tour selects Casa Linterna HD manifest `05ff08f5742d`.
Chromium with the exact release package and preserved visitor grants
loaded the new Recibidor model. The five room destinations, return and
foreign-reader denial passed. The previous tour files and selection
remain available for rollback. The exterior was deployed in the subsequent release above.

## Navegante studio variants · 2026-11-28

Protected release `4669107b064f` selects `7c03210`, including Char Design's
`071baa8`, with `bca910ad89ca` available for rollback. The Character Studio
offers Navegante escafandra and Navegante bronce. Both use the companion's
face renderer for studio poses. In-world companions still use the N-3X
asset and its 1.485 visor proportion.

Chromium on RTX 2060 opened both studio variants, showed each as selected
in the Character panel and rendered the ceramic face and blue LED slits. Both
devices loaded the exact Explorer v30 and N-3X models in the world. In five
two-second idle windows at 363 × 244, Pi 5 measured 18.20 FPS on the prior
release and 17.90 with the variants package. The first RTX 2060 pair at
660 × 407 varied widely, with medians of 25.29 and 18.54 FPS respectively.
A repeat in reverse order with a 15-second warmup measured 17.07 and
19.02 FPS respectively. The first-run slowdown did not reproduce.

Lossless Brotli on the three avatar models keeps the archive at 39.91 MiB.
All 99 installed files and the authenticated HTTPS hashes for all four
avatar models matched the qualified package. Node passed 603 tests with
four skips.

## Explorer v30 · 2026-11-28

Protected release `bca910ad89ca` selects `bbb0b8a`, including Char
Design's `7c1a4b0`, with `71a5a2d10651` available for rollback. Nicolás's
personal avatar has articulated fingers, fingerless gloves and revised face
materials. The package ships the selected personal avatar and retains v29 in
the prior package. All 97 installed files matched the release. Authenticated
HTTPS served the exact v30 GLB, SHA-256 prefix `fdc62b339ae9`. Node passed
601 tests with four skips.

Both devices loaded v30 through the personal-avatar assignment, rendered
idle, landing and flight, and exposed five finger joints on each hand.
In three short idle windows, Pi 5 at 363 × 244 measured a median 18.2 FPS
for both editions. RTX 2060 at 660 × 407 first measured 26.56 → 18.20 FPS.
A five-window repeat in reverse order after a 6.5-second warmup measured
18.54 → 17.21 FPS, with overlapping ranges. The larger first-run gap did
not reproduce in the warmed comparison.

## Navegante LED visor · 2026-11-28

Protected release `71a5a2d10651` selects `625fc1b`, including Char
Design's `9c1b261`, with `30d0fbe71857` available for rollback. The
release adds the LED expressions, level-driven mouth shapes, revised
idle poses and a self-lit visor material shared with the tabletop
hologram. All 97 installed files matched the package. Authenticated
HTTPS served the exact new GLB, SHA-256 prefix `c36dbff08607`, and the
client containing its shader. Node passed 601 tests with four skips.

Chromium on RTX 2060 and Pi 5 rendered joy and sadness and showed
multiple mouth shapes under a synthetic playback envelope. Each
device ran three two-second windows per edition at the same pose and
drawing-buffer size. RTX 2060 at 660 × 407 measured a median 29.02 FPS
before and 26.78 after, with overlapping ranges. Pi 5 at 363 × 244
measured 20.66 before and 21.15 after. These are short visor-scene checks.

## N-3X Navegante correction · 2026-11-28

Protected release `30d0fbe71857` selects `a9b6f41` with
`65aa4d1bd078` available for rollback. The corrected N-3X restores the
cyan antenna and long cape. The superhero movement remains active.
All 97 installed files matched the deployed package. Authenticated HTTPS
served the exact new 864,752-byte model, SHA-256 `aee42b81c1e7` (prefix).
Node passed 599 tests with four skips. Chromium on RTX 2060 used the
exact model and rendered it from the front and rear. Its walking check
recorded 7.48 m of companion movement and a changing cape pose.

## Char Design district and character release · 2026-11-28

Protected release `65aa4d1bd078` selects runtime source `2e919d2`,
integrated in `448dc13`, and retains `449a717707ee` for rollback.
It includes both Char Design deliveries through `5bdbf12`: cold teleport
icons, contact dust and smoke, foot placement, local movement sounds,
the curved staircase and updated palace materials, superhero double-jump
poses, and the revised Navegante.

The 39.94 MiB archive uses lossless Brotli for three measured art exports.
The per-model bundled-art limit is 6 MiB and the package remains within
the current 40 MiB allocation. HTTPS readback matched the protected
client and the new Navegante, palace and collision models. All 97 installed
files matched the package. Node passed 601 tests with four skips.

On RTX 2060, Chromium climbed the new staircase, crossed the atrium and
entered the hall. The double jump measured a 2.34 m lift, and the browser
rendered the new face from the front with the joy expression and speech
aperture. The cold teleport waited for its requested icon. On Pi 5, the
same 363 × 244 hall pose settled at about 20 FPS versus about 23 FPS in the
district baseline. The first candidate window contained a startup stall.

## Full-size house district · 2026-11-28

Protected release `449a717707ee` selects `1d50c1c` with `ecd4a7d815da`
as rollback. West 1 is a 112 × 112 m reservation for the Residencia,
including its staircase. Seven 72 × 72 m parcels use the same house IDs.
East 1 keeps the current Casa Linterna door and room access. Land grading
leaves the ring route, its water crossings and the palace approach intact.

The packaged Chromium fixture used the production house layout and grants.
It opened the CompAII destination from the A2UI Houses category and moved
the avatar to the palace threshold. HTTP checks confirmed the foyer return
uses the same threshold, the five Casa Linterna rooms remain reachable, and
a foreign visitor cannot see or read their protected interior assets. Node
passed 590 tests with four skips. The active HTTPS client and all 96
installed files matched the exact selected package.

## Teleport controls above the station · 2026-11-28

Protected release `ecd4a7d815da` selects `ab3dcbf` with
`e0d082583e22` as rollback. The physical station's A2UI panel docks above
the controls. A packaged Chromium test measured 264 px between the panel
controls and the physical travel button at 960 × 600, 219 px after orbiting,
and 373 px at 390 × 844. The same fixture still resolved all five Casa
Linterna rooms, served the owner model only to the admitted actor, and
returned to the foyer. Node passed 589 tests with four skips. Protected
HTTPS and all 96 installed runtime files matched the selected package.

## Casa Linterna's current visual edition · 2026-11-28

Protected release `e0d082583e22` selects runtime source `2ee4a53`; the
rollback is `c7a92cd8a6aa`. The exact owner-published manifest
`713b5156…` supplies 13 GLBs across five rooms. Its graph matches the
owner's live layout revision 4. The receiver reused the existing room IDs
and guest lists. The visual route starts at Recibidor, branches to Hefesto
and Atenea, and continues to Claymon and the Research Gallery.

The packaged fixture using the production layout and admission confirmed
the five destinations, movement and return, loading a protected model in
Chromium, and denial for a foreign visitor. Production verified the selected
code and healthy protected service. The live Atelier workspace remains
independently configured. Automatic default Homes and two-way A2UI
publication are recorded in the architecture and roadmap.

## Boost smoke and low-flight surface effects · 2026-11-28

Protected release `c7a92cd8a6aa` selects runtime source `0679a01`, including
the two new commits from Char Design's `59c5069` branch tip. The installed
96 files and protected HTTPS client matched the release package. Rollback
is `3073d6c8068c`. Node passed 588 tests with four skips.

On the RTX 2060, the boost rendered smoke and sparks, and low flight raised
dust over grass and dirt and rings over water. The local camera target moved
by up to 1.0 cm during the measured boost. The same target stayed fixed
relative to its input with reduced motion and with the Three.js XR-presenting
flag simulated. A physical headset was not tested. A second networked
browser received the remote boost's smoke, trail and shockwave without a
camera offset of its own.

On the Pi 5 at 528 × 330 in normal graphics, three 2.5-second low-boost
windows had median FPS of 15.90 before and 15.10 after. Median frame p95
stayed at 83.4 ms. The candidate filled the 48-puff pool and produced green
grass fragments. The pool remains at 48.

## Flight ribbons, shockwaves and water ripples · 2026-11-28

Protected release `3073d6c8068c` selects runtime source `1553b42`. It
integrates Char Design's `dd69f08` with a ribbon reset at abrupt position
changes. The previous release, `3df546386f92`, is the rollback. All 96
installed files matched the package and the protected client matched over
HTTPS. Node passed 586 tests with four skips.

RTX 2060 browser checks observed cruise ribbons, repeat boost shockwaves,
ribbons through vertical turns and rapid directional changes, a clean trail
restart after a relocation, and water ripples on entry and exit. A second
networked client observed a ribbon and shockwave at the flying peer.

On the Pi 5 in normal graphics at a 528 × 330 draw buffer, three 2.5-second
windows per arm gave median cruise FPS of 13.51 before and 14.42 after, and
median boost FPS of 14.81 before and 14.90 after. Median frame p95 remained
about 83 ms in both cases. This covers a single flight route over the meadow.

## Pilot loops and free look · 2026-11-28

Protected release `3df546386f92` selects `7c8c53e`. The previous release,
`2a4b5b7339a0`, is the rollback. Installation and protected bundle readback
matched all 96 files in the selected archive. Node tests passed 586 with four
skips.

On the RTX 2060, sustained right-button input completed four vertical loops
in both directions with and without boost. The flight pose kept its alignment
past both poles. Rapid directional changes peaked at 3.75 rad/s. Left-button
drag changed framing while walking, swimming, and flying with under 0.0001 rad
of body-heading change. Right-button drag moved the camera and body together.

Chromium's emulated touch screen verified framing without moving the body, then
using the A2UI joystick to walk in the new direction. The physical Redmi
connected to the isolated fixture and received a position, but its entry screen
stayed open, leaving physical touch acceptance outstanding.

## Stable flight and character poses · 2026-11-28

Protected release `2a4b5b7339a0` selects `78aadf4`. It integrates Char Design's
`e314c8a` and retains the serving Questbook pilot in `b19c7b66ac3b` as the
rollback. Exact archive, installation and protected bundle readback passed.

RTX 2060: rapid W/A/S/D and diagonal changes peaked at approximately
4.4 rad/s in flight and 4.7 rad/s under boost. The browser drove six double
jumps, stealth walking, stationary hover, water rest and forward and lateral
swimming. A second networked browser received ground and boosted flight
poses. The double-jump choreography is chosen on the pilot's client, so
peers receive the underlying jump without the exact trick.

On a Pi 5 at the same daytime meadow pose and 528 × 330 draw buffer, normal
graphics measured 11.51 FPS before and 11.68 FPS with the new footprint
bounds. Frame p95 was 100 ms in both arms. Footprint bounds use height
rather than the footprint's age. The browser repeated the avatar checks
after composing the serving Questbook changes. Both Questbook HTTP and
browser fixtures passed separately with the configured DaimonCards binary.


## Explorer motion and responsive meadow · 2026-11-28

Protected release `6fd9cd26732d` selects `66dad9e`, integrating Char Design's
`cd2b78f` and the qualified meadow. Exact archive and protected HTTPS bundle
readback passed. Rollback remains `952e5c7121b1`.

A browser on the RTX 2060 exercised 20 ground and flight segments with A, D,
S and diagonals, including Shift. A 42 s idle run measured at most 4.3 mm of
foot displacement. A second client with its own fixture identity loaded the
same rig and observed its ground and airborne movement. A later device pass
confirmed head-first lateral flight when transitioning out of reverse, with
and without boost. The exact final package also rendered reactive grass,
distant clumps and ordinary-flight particles while moving.

The grass renderer applies the reactive shader only on tiles that intersect
the active pressure volume. In the settled Pi 5 normal-mode comparison at a
528 × 330 drawing buffer, the base produced 11.76 FPS and the tile-scoped
build produced 11.43 FPS. Median p95 was 100 ms in both runs. The later
flight-only transition correction does not affect that stationary scene.
The final RTX meadow arm used a larger adaptive draw buffer; use it for
visual qualification only. Node tests: 579 passed, two skipped.


## Reactive meadow and ordinary flight wake · 2026-11-28

Char Design's `c3140b5` is integrated in candidate `4e223ee`, archive
`2b5c1d125740`. The candidate bounds distant clumps to 72 m and 0.32 per
square metre, removes imperceptible distant wind, and keeps near bending and
shadow coordinates together. The active protected release stays `952e5c7121b1`.

RTX 2060 and Raspberry Pi 5 ran the same daytime meadow pose and camera with a
528 × 330 drawing buffer. Three 2.5 s windows per arm gave these settled
medians. Lightweight graphics had no distant grass in either build.

| Device and mode | Base FPS | Candidate FPS | Base p95 | Candidate p95 |
| --- | ---: | ---: | ---: | ---: |
| RTX 2060, normal | 16.62 | 17.08 | 100 ms | 100 ms |
| Pi 5, normal | 10.54 | 9.26 | 133 ms | 150 ms |
| Pi 5, lightweight | 25.95 | 25.37 | 50 ms | 50 ms |

On the RTX, browser movement exercised the actual grass push uniforms and
recorded cruise particles near the local avatar while flying without boost.
Captured distant clumps read as green vegetation. On the Pi, toggling only
far meshes in the exact candidate gave alternating 9.23, 9.00, 8.94, and
9.79 FPS. The far draw alone did not explain the normal-mode difference.
Activation remains pending because the Pi's already-low normal-mode frame
rate fell further. Node tests: 573 passed, two skipped.


## Owner layout revisions and stable fireflies · 2026-11-28

Protected release `952e5c7121b1` selects `f7126a0` and retains
`9dc023504c57` for rollback. It publishes the Char Design grass and firefly
draft and the owner's native revision path for titles, reciprocal passages
and visitor access. The real HTTP/native fixture accessed the revised path,
recovered the same receipt and refused the same write from a foreign actor.
Live readback matched the installed archive and protected browser bundle.

In a fixed nighttime meadow pose on the RTX 2060, three 2.5 s windows had
medians of 23.75 FPS for the candidate and 16.80 FPS for the previous package.
The prior run included a 1.47 s outlier. Both adaptive buffers were 429×271.
The candidate rendered 88 fixed swarm points. This is a single pose; phone
and broad frame-rate acceptance were outside this check.

Casa Linterna's latest Home edition and Atelier binding are still pending.
The release does not change the selected East 1 layout or install a Home
edition. See [owner-hosted room editions](owner-room-art.md).



## November 28 — Opt-in performance HUD

Protected release `9dc023504c57` selects `14a47b8`. From Settings,
the A2UI performance panel can stay open while moving. The summary shows
frame rate, p95 and available JS heap with its sampled peak. Detail adds
the CPU-side frame breakdown, a sampled world GPU time when the WebGL
extension is present, drawing-buffer size, draw calls, triangles and the
installed package size. Sampling is on demand and the HUD refreshes once
per second. Unattributed time is not classified as browser or GPU delay.

Chromium on the Legion RTX 2060 opened, expanded and closed the monitor
and walked while it was open. The package-size readback matched the
40,386,560-byte archive. The 562 active tests passed with two skips.
The protected client and 96 installed files matched the archive. Rollback
is `9387dee3eb62`.


## November 28 — Teleport link glare and station lighting

Protected release `9387dee3eb62` selects `b402371`. Destination links use
31% of their previous thickness and no longer emit light. A material-scoped
key and fill light the station and all miniatures in the world and HUD.
Chromium on a Legion RTX 2060 displayed the links and generated Matter
miniature with the world lights disabled. All 562 active tests passed with
two skips. The protected client and 96 installed files matched the package.
Rollback is `cf76f6561865`.


## November 28 — Companion visor speech and nighttime swarms

Protected release `cf76f6561865` selects source `9c9ff2b`, integrating
Char Design's `b1eb76a`. Only the illuminated visor mouth follows speech.
The baked animations are smoothed. The companion steps forward to face a
stationary player during a reply, holds through short pauses and resumes
following on movement. Night fireflies gather in up to four local swarms.

The exact package ran on the Legion RTX 2060 with a controlled speech
envelope. The mouth went from 0 to 0.85, the emissive intensity rose from
2.85 to 5.03, and the hidden chin stayed fixed. The companion moved from
1.23 m behind to 1.14 m ahead, faced the player and returned behind while
walking. The settled head sample peaked at 0.011 rad per rendered sample.
A separate 16-location firefly check observed up to 86, reproducible
placement at the same location and daytime hiding. All 562 active tests
passed with two skips. The protected client and 96 installed files matched
the package. Rollback is `6d0115a025cd`.






## November 28 — Char Design effects optimization candidate

Char Design's `cc0e009` was integrated as `510b4e4` on
`candidate/char-design-visual-2-7060`. The source passes the suite and the
combined package preserves both generated icons and the visual passes.
The release condition was a repeatable frame-rate improvement. The
protected selection remains `59bd64df3466`.

Physical Chromium comparisons used the `883664e167e6` baseline, the same
Residence GLB and world time, and matched cameras and drawing buffers. Each
pose sampled seven seconds of animation callbacks.

| Adapter and drawing buffer | Hall FPS | Meadow FPS |
| --- | ---: | ---: |
| RTX 2060, 1020 × 629, automatic | 8.9 → 9.9 | 19.2 → 9.5 |
| RTX 2060, 660 × 407, automatic | 17.4 → 57.7 | 18.3 → 56.3 |
| Pi 5 V3D, 363 × 244, lightweight | 31.6 → 30.5 | 36.9 → 36.6 |

The RTX samples varied substantially by run. During the last arm the GPU
reported 88–89 °C and P8 at approximately 345 MHz. The capture provides no
stable FPS gain across the two comparisons. The larger meadow run reduced
draw calls from 249 to 215, with p95 callback interval increasing from
100 to 199.9 ms. On the Pi both poses stayed at 33.4 ms p95. Lightweight
bypasses the cinematic and additional vegetation paths.

## November 28 — Source-colored teleport icons and tabletop interaction

Protected release `6d0115a025cd` selects source `9bc955a`, including Char
Design's `6f9ff07` and `4d5616f`. Plaza and the Character table have
semantic icons. Matter and other authored tables derive a crop from their
room artwork with their function emblem. Their key follows the artwork
revision, table position, and semantic descriptor. Topic and project icon
support is ready for those destinations when they join the teleport catalog.

Chromium on the Legion RTX 2060 showed the authored Plaza miniature giving
way to its icon and the Matter table's 376-triangle crop. The same drag
traced identical camera displacement with either mouse button in the
Teleport workspace, and a physical node click produced the companion's
laser. The fixed Matter table also passed both-button orbit and A2UI
animation selection with the laser. The Redmi fixture did not finish
entering the world in the earlier semantic icon trial. All 560 active
tests passed with two skips. The protected client and all 96 installed
files matched the package. Rollback is `68f7929a6147`.

## November 28 — Teleport icons derived from destinations

Protected release `59bd64df3466` selects source `d8c644a`, based on Char
Design's corrected `26999f6`. The station shows its authored miniature
while the revisioned GLB loads, and keeps the authored model for Plaza and
worktables without an icon source. Room access is checked on each icon
request. The worker and the protected bundle ship together.

The physical Redmi with Adreno 610 showed the authored Residence miniature,
then its replacement from the exact package. The verified HTTP fixture
generated Residence, room and facade GLBs and returned 404 for an
inaccessible room key and an unknown key. All 555 active tests passed, with
two skips. Protected readback matched 96 installed files. Rollback is
`883664e167e6`.

## November 28 — Char Design visual passes 1 and 2

Protected release `883664e167e6` selects source `bc18b03`, with
`83516a8b198c` as rollback. It integrates Char Design's `320e588`
and `16e54ac` on top of the shared worktable release. The Residence has
the new materials and translucent thresholds with the same collision
mesh. The automatic graphics profile enables the cinematic finish and
the animated meadow with flowers and night fireflies. Lightweight keeps
its reduced render path. `?acabado=plano` omits the cinematic finish.

Chromium on the exact package loaded the authored Residence GLB and
observed the HDR render target, grass tiles, flowers and night fireflies.
The suite passed 549 tests with two skips. Protected readback matched all
94 installed files, the HTTPS bundle and the exact Residence export.
Earlier physical measurements are retained in the
[visual qualification](https://github.com/AlterMundi/holodeck/blob/cb56da693e2be2a93e04942f9a24edad5aa951e1/docs/environment-art-revamp.md#november-28--char-design-residencia-and-cinematic-finish-release-pending).

## November 28 — Shared spatial worktable navigation

Protected release `83516a8b198c` selects source `dfb9683`, with
`c06b39f3e7e6` available for rollback. Materia, the Character Studio
worktable and the spatial teleport instrument use one worktable navigation
owner for entering, leaving, height input and tabletop avatar scale.
The personal teleport mount projects both avatars on the board while
preserving their ordinary world presence for other clients.

Chromium exercised Shift + wheel and Escape on the exact package in
Materia, Character Studio and the spatial teleporter. The teleport render
placed both avatars at tabletop scale and restored their transforms on exit.
The full suite passed 546 tests, with two skips. The protected readback
matched 94 installed files and the published client bundle.

## November 28 — Char Design teleport station

Protected release `c06b39f3e7e6` selects source `39d9af1` and Char Design's
station and miniatures from `b495cdf`. The child nodes unfold from the station,
and the floating parent returns one level. Viajar follows the camera on the
physical rail and confirms travel after the light-column animation. The
portrait starting camera frames the station beside the avatar.

The controlled Legion browser exercised the rail, parent ray target and
round trip to Materia. The exact final archive completed the round trip with
touch on the physical Redmi in Livianos. All 542 active tests passed, with
two skips. Receiving readback matched 94 installed files and both authored
GLBs returned their exact bytes through the protected route. Rollback is
`fc1805677c21`. The final 37.62 MiB archive fit the existing 40 MiB limit.
The teleport GLBs account for 1.05 MiB, while the Atelier rooms account for
9.69 MiB of the packed runtime.

## November 28 — Teleport inspection in the current location

Protected release `fc1805677c21` selects Holodeck source `f3717f3` and
Proyección `1753566` for view-scoped ray picking. The immersive mount invokes
the model inside the live world render. WASD and drag move the bounded local
inspection camera, while camera-mounted A2UI controls remain usable from any
angle. Esc returns input to the unchanged world avatar.

Chromium checked the exact package in the arrival plaza and the Matter
workshop. The model attached in the current scene in both locations. Movement
left the avatar in place, and the normal travel action completed the round
trip. The 92 installed files and the served protected bundle matched.

## November 28 — Navigable teleport workstation

Protected release `67a853c5d09a` selects Holodeck source `901bc1d`.
The teleport instrument opens in a private perspective workspace and offers
the camera-mounted view through A2UI. The preference is local to the browser.
Drag or A/D orbits, wheel or W/S changes the viewing distance, and the view
controls include zoom, front view and exit. Esc returns to the world.

The exact package was checked in Chromium with mouse, keyboard and emulated
touch. Mode switching and navigation left the world avatar in place. The
instrument completed a trip to the Matter worktable and back. The 92 installed
files and the served protected bundle match the distributed package.

## November 28 — Teleport instrument finishing pass

Protected release `81d17d4c1878` selects Holodeck source `9700057`.
The A2UI teleport instrument now has a turned case, brass bezel, tinted
glass, inset iris, illuminated rail and detailed destination miniatures.
Its nameplate tracks the selected destination. The previous package is
retained for rollback.

The exact package was exercised in Chromium in daylight, at night and in
a narrow touch viewport. The desktop flow covered favorites, changing
categories, paging, selecting the Matter worktable, and traveling there
and back. All 92 installed files and the protected bundle matched.


## November 28 — A portable 3D teleport instrument

Protected release `d4486bf3fc03` selects Holodeck source `0c45e81` and
the authored button binding in Proyección `67584e6`. Q opens the same
authorized destinations and favorites on a physical-looking A2UI instrument.
The toolbar, miniatures and controls emit the existing actions. The prior
teleport release remains available for rollback.

Chromium exercised the packaged model ray targets, keyboard selection,
persisted favorites, travel to the Matter worktable and return to the plaza.
The deployed bundle and every installed package file match the candidate.
The [3D widget pack contract](spatial-widget-packs.md) links to Proyección's
portable surface roadmap, including scene mounts, continuous controls and
future physical controller input.


## November 27 — A2UI teleport and favorite destinations

Protected release `f78e9b265e3c` selects source `f61c380` for the
teleport change. Press Q while navigating or use Teletransporte in the
toolbar. The A2UI surface opens with an animated spiral, groups public land
and houses and saves favorites by actor in the browser. The receiver lists
reachable rooms and their authored stations and rechecks the selected
destination against current permissions at move time. The destination
does not accept client coordinates.

Chromium verified the exact package with Q, favorites on reopening, travel
from the public land to the Matter worktable, same-room arrival and travel
back outside. A second authenticated fixture with observe rights could
neither list protected rooms nor submit an otherwise valid private table
destination. All 92 live package files match, and the protected URL serves
the selected client bundle. The full suite passed 535 tests and skipped
two. Prior release `85fcadf01672` is retained for rollback.

[Remaining A2UI migration](a2ui-migration.md) is tracked against the served
line. SysOps is still a read-only Activity candidate on `feat/sysops-hud`
and has no navigable room in this release.

## November 27 — Manual flight pitch

Protected release `85fcadf01672` gives the pilot direct control of
pitch through both verticals. Forward thrust follows the chosen pitch,
including when inverted. Releasing the mouse preserves that pitch.
The flight camera follows the same rotation with no automatic turn
or recentering during flight.

Chromium completed both directions with pauses at each quarter-turn
and a mouse release after each turn. All 92 installed files and the
protected HTTPS client matched the package. The Node suite passed 535
checks with two optional skips. All 1,340 published Studio frames were
identical. The immediate rollback is `0ad8302ae071`.

## November 27 — Wait for Lab controls after the service opens

Protected release `0ad8302ae071` keeps the instrument table in its
preparing state while the selected host reports a running service and
its A2UI controls are still coming online. The table reads status for
up to twelve seconds and opens the controls as soon as the receiver
confirms them. When the wait expires, **Reintentar** reads status again
while the service is still running.

Chromium verified adoption of a running HarMoCAP service, one cold
start followed by delayed controls, and a deadline followed by a
read-only retry. It also verified that closing the table ends status
polling. The build passed with 536 tests passing and two skipped. All 92
installed files and the protected HTTPS bundle matched. Rollback is
`37052cb47623`. Legion remains offline, so the startup trial used
controlled receiving states.

## November 27 — Native entries for every Lab table

Protected release `37052cb47623` at source `144b373` places Ruteos,
Rostro, HarMoCAP and Operation on Weaver's in-world HUD. All Lab tables
open in the same front-facing Three.js view. **Abrir aparte** preserves
the selected instrument in its web link. The visit still uses the
existing per-user Home access and selected Lab workstation.

Chromium opened the secondary tables, Weaver and Spatializer from the
native entrance at 1450 and 390 pixels. A read-only fixture served A2UI
documents and a prepared sample video, which HarMoCAP drew beside the
controls on desktop and below them on narrow screens. No service start
or device action was sent in this trial. The build passed with 536 tests
passing and two skipped. All 92 installed files matched and protected
HTTPS delivered the new client. Rollback is `d7945693e484`. The Lab
gateway still reports Legion offline, so a live instrument visit remains
unverified.

## November 27 — Native H.B. Guitar sections

Protected release `d7945693e484` at source `f06e17d` puts Mecanismo,
Arranque and Soporte directly on the native Three.js worktable. Each
section names the selected part beside the confirmed controller state,
highlights it in the current Home model and uses a leader line from the
panel to the part. A model read failure offers a local retry. The
authorized model reader confirmed that the exact controller edition
`750753c3` matches the current Home selection.

Chromium exercised the actual renderer with the exact three model
scenes at 1450 and 390 pixels, including clicks on the Three.js controls,
a failed model read and explicit retry. A controller fixture sent an
A2UI state update to two independently open worktables. Both updated
without issuing device actions. The full build passed with 536 tests
passing and two skipped. All 92 installed files and the protected HTTPS
bundle matched, and `b5dcf2d5853f` remains the rollback. The release also
includes the Weaver area navigation below. The protected Lab gateway
currently reports Legion offline and its existing SSH route has no
network route. A session with the actual guitar controller remains
unverified for this release.

## Weaver worktable area navigation

The native Three.js worktable keeps an area selector and the area’s
subsection selector visible during pagination. It organizes the existing
Weaver components into mix, performance, tracking, voice timbre, movement
response, motion model, routing and presets. A scoped route editor returns
to the same area in the same Lab session. This navigation is local to the
worktable and does not issue actions to Weaver.

Chromium checked the worktable at 1450 and 390 pixels. The desktop fixture
used 32 voices and wrote a prediction setting through the existing gateway.
A separate web view received the setting. The narrow worktable opened a
route and returned to routing while the desktop remained in timbre. Both
used native controls without iframes. A canvas tap at the narrow
viewport opened the area menu and selected the motion model. The focused
render layer now invalidates before HUD capture consumes the pointer
event. The full Holodeck build passed, with 536 tests passed and two
skipped. The client is published in the release above. The selected Weaver
backend still needs receiving verification.

## November 27 — Front-facing Weaver and Shaper worktables

Protected release `b5dcf2d5853f` uses the same viewport-aligned Three.js
worktable as Guitar for Weaver and Shaper at desktop and narrow widths.
Proyección `b3958a8` keeps its keyboard input inside the open instrument
dialog. Escape cancels a field edit before it can close the worktable.

Chromium opened the actual worktable entry point with fixture data at 1450
and 390 pixels, clicked the focused mesh and verified keyboard cancellation.
Both tables rendered without iframes and detached when closed. A separate
Legion test confirmed shared Shaper output settings with a simulated device.
Legion then became unreachable through both the protected agent and its
established SSH route. The table displayed the failed connection in place.
Physical output and the paired browser visit remain unverified. The prior
Holodeck release `0cdc7930136d` remains the immediate rollback.

## November 27 — Continuous flight past either pitch pole

Protected release `0cdc7930136d` carries a sustained forward input through
the vertical in either direction, including at normal flight speed.
Clearance still limits loops near the ground or the flight ceiling.
Chromium completed both loops starting at the exact camera limits. All
92 installed files and the protected HTTPS client matched the package.
The Node suite passed 534 checks with two skips, and all 1,340 existing
Studio frames matched. The immediate rollback is `bde2306debc1`.

## November 27 — Protected Weaver preset import

Protected release `bde2306debc1` adds a local JSON chooser and a separate
save action to the native Weaver table. Import creates a library entry
under the observed workstation session. The current mix remains under
the existing Weaver owner.

The isolated Chromium table imported a 79,298-byte fixture. The installed
route refused stale, malformed and unauthorized requests. The live
library and active revision were preserved during verification. The
release retains the selected Explorer flight and framing update, which
remains available as rollback `e0ed95d65c16`.

## November 27 — Explorer flight, camera and toolbar

Protected release `e0ed95d65c16` supports sustained vertical loops with
enough momentum and clearance. Hold forward and boost, aim with the
right mouse button and pull upward or downward. Two short Space presses
during flight perform a flip and disengage flight. The landing layers
the planted boot contact into the existing gait.

Shift-wheel adjusts the avatar-relative camera height. The local model
is culled as a whole when the camera comes close and returns on zoom out.
The toolbar starts folded and retains its chosen state in the tab.
The companion settles behind the last moving heading at varying offsets,
including after a flight stop.

Chromium exercised the final client through the loop, flip, ground
contact, close zoom, framing, toolbar and walking/flying follow. The
Node suite passed 533 checks with two skips. All 92 installed files
matched the package, and the authenticated HTTPS client matched its
built bytes. The immediate rollback is `e93cf79631b1`.

## November 27 — Protected Weaver preset download

Protected release `e93cf79631b1` downloads the exact saved JSON edition
selected on the native Weaver table. A stale edition is reported in the
table without saving an error document. The shared relay is read-only for
this operation and leaves the applied preset with the existing owner.

The protected client and all 92 installed files matched the archive. The
fixed Legion route returned the same bytes as the workstation route and
rejected stale and out-of-scope requests. A Chromium worktable using the
live receiver downloaded the selected JSON without sending a write. The immediate
Holodeck rollback is `c90201a588ae`.

## November 27 — Protected HarMoCAP downloads

Protected release `c90201a588ae` offers MP4 or MKV downloads beside
the prepared-take controls in the native Three.js worktable. The action
targets the session, export and digest visible at the time of the click.
The selected workstation authorizes the artifact and the existing gateway
streams it without starting a device or editing the session.

An isolated Chromium trial downloaded the exact MP4 from the worktable.
The gateway streamed a matching 6 MiB fixture, refused a mismatched host
and revoked the prepared link after selection changed. The live fixed
receiver returned 404 for an unbound take and anonymous HTTPS returned
401. No live recording was copied in qualification. The previous release
`b1eb5c79f533` is the immediate Holodeck rollback.

## November 27 — Prepared HarMoCAP takes

Protected release `b1eb5c79f533` plays the current prepared MP4 on the
native Three.js worktable after an explicit review action. The player
uses the existing protected range relay and keeps local review separate
from the shared transport. A wide table places the video beside the
controls. A narrow table places it below them. A different prepared
export or a closed table releases the video.

The deployed package retains the previous Observatory and Residence
files. Only the compiled client and its manifest entry changed. All 92
installed files and the protected HTTPS client matched the archive;
`97dc4a0f2600` remains the immediate rollback. The receiving source's
Node suite passed 527 tests with two skips.

The isolated Legion trial played a generated clip through the range
gateway and the integrated Three.js renderer. Two frames on the
worktable differed, the local MP4 download matched the original, a
cleared export revoked the route, and no instrument control write was
sent. The installed Legion session is ready with no prepared export
selected. Positive media through the actual protected path remains to
be observed with a receiving clip.

## November 27 — Traveling sky, flight gesture and Residence chambers

Protected release `97dc4a0f2600` keeps the neighborhood at José de la
Quintana. The major ring spans terrestrial longitude and the tube spans
latitude, reflecting across the poles. Solar and lunar sight lines use
the local horizon and the current UTC instant. The atlas orientation
uses the same horizon to equatorial rotation in the sky and water.
The local-weather feed still represents the base in Quintana.

Two short Space taps add one airborne impulse and a tucked rotation. A
held second press selects flight. Brief first presses survive to the next
simulation step. The landing clip preserves ground position and yields
to the walking or running blend after initial contact. The Explorer
buckle cone reaches forward. The authored flame cells and blue local
light follow airborne flight.

Cámara 06 enters Harmonic Lab, 07 enters the Matter workroom, and 08
enters Character Studio. The Matter selector now includes the existing
protected Explorer review. Chromium entered the three rooms, showed the
studio hero clips, and selected `hero_landing` from the A2UI worktable
against the exact Home GLB. Another fixture moved between night and day
at one instant, observed thrust on and off, and landed while walking
after two short taps. The full Node suite passed 527 tests with two skips.

The deployed runtime and all 92 installed files matched. Protected
HTTPS served the exact client, atlas, avatar and Residence assets.
The immediate code rollback is `4c4bc6b7433a`.

## November 27 — Quintana sky and companion speech

Protected release `f57d1caec24e` shipped the photographic sky, local-weather
projection, avatar practicals and contact shadows, vertical steering, and
Navegante's luminous mouth. The source astronomy uses José de la Quintana
and a fixed north/east/up frame. The Milky Way photograph is a calibrated
visual approximation for exploration. Telescope pointing needs a
separately validated astrometric catalog and alignment. The Sun and Moon
use topocentric ephemerides, with solar-disc occlusion and daylight
attenuation. The local-weather projection uses the latest available
Open-Meteo model interval. Its precipitation and storm effects express
modeled conditions. Exact lightning observations still need a source.

Reading and rendering use one bounded weather sample. The exterior client
checks at most every five minutes. The server shares one in-flight read,
keeps no history, rejects oversized or invalid replies, and clears
effects once the last sample reaches 30 minutes. The astronomy and
procedural cloud motion continue during a weather outage.

ESO/S. Brunier's `eso0932a` is credited with its source link in Ajustes.
The shipped 4096 × 2048 WebP derives from the 6000 × 3000 JPEG public
release under [ESO's published terms](https://www.eso.org/public/outreach/copyright/).
Its source SHA-256 is `60400c92c54b7c1bd12299c69e83b16e5b6256e7dabacc478c021758ecd28179`.
To recreate the derivative, use FFmpeg with Lanczos resampling and
`-c:v libwebp -q:v 85`. Attribution and the photographic approximation
travel with the panorama.

The shipped Navegante asset is `ace626f00c00bcf1f0439d7712e8106c7cceaa36078e3c1d8b55656639ba8ced`.
Char Design's mouth commit builds on the existing authored gait export.
A Chromium fixture used the installed canonical Conversation audio
analysis and the real Holodeck surface bridge. A controlled local audio
signal opened the morph to 0.9975, and silence returned it to zero.
The deployed HTTPS bundle and served GLB matched the tested package.
The fixture did not contact the model or voice provider.

## November 27 — A2UI modules on the instrument benches

Protected release `4c4bc6b7433a` delivers the physical modules and the
revised avatar lights. All 92 installed files matched after selection,
including the protected HTTPS client, photographic atlas, and both tested
avatar assets. Immediate rollback is `1793365dfb6f`.

The Explorer buckle uses a soft, forward, slightly down-angled cone.
Navegante's antenna keeps a diffuse point light. Their falloff reaches
10 m and 9 m, respectively. A lightweight Chromium night render verified
the light direction and both contact shadows. A controlled weather feed
produced rain and increased cloud cover. The same signed-pitch motion
was also exercised through an upward and downward loop in simulated
clear air and deep water.

The existing station map owns bench coordinates. On an in-world bench,
numeric A2UI ranges use a brass knob or linear fader. Actions use physical
keys. Remaining fields, selectors, navigation, and status stay on the panel.
The narrow Weaver layout keeps its dedicated accessible reading area.
The physical modules share the same model, revision guards and action
writer. A pointer drag previews locally. Release stages the range;
the published Apply action owns the write. Keyboard users can reach the
same controls through native range inputs and buttons.

Shaper's WebGL fixture staged a fader edit and applied it from the
3D key. A newer server revision invalidated the stale draft, and the
next action used the new authoritative value. The scene groups detached on
exit. The fixture used a controlled instrument service without hardware.
The existing benches accommodate the current modules and their access aisles.

## November 27 — Concurrent edits in Harmonic Lab

Protected release `c1e8d2d4d88c` ties local native drafts to the
authoritative bindings observed while editing. It blocks an affected
submission when a different view updates the same field or its operation
revision. Edits to independent Spatializer fields remain available.
The ordered A2UI feed owns readback and operation receipts report the result.

A Chromium Three.js fixture edited gain, received a newer revision and
clicked Apply through the scene ray. The renderer displayed the conflict
and sent no action for that draft. The next edit submitted against the
new revision. The operator fixture repeated its native and web service
updates in both directions. The Node suite passed 515 tests with two skips.

The live package changed only the browser bundle. All 91 installed files
matched, protected HTTPS served the exact bundle and the existing access
boundary held. Immediate rollback is `43395c543894`.

## November 27 — Guitar readouts linked to physical parts

Protected release `43395c543894` links the selected A2UI readout to its
source-bound Guitar mesh with native Three.js geometry. The immediate
rollback is `6b7814e46800`. The deployment replaced only the browser
bundle. All 91 installed files and the protected HTTPS bundle matched.

Chromium used the actual Legion status stream and the authorized Home
review edition `750753c3`. It changed sections and checked each line's
endpoint against the corresponding mesh. Mecanismo targets the four-channel
base, Arranque the switch access door, and Soporte the fixed neck half.
The closure check removed the scene group. The test recorded zero start
requests, control writes or iframes. The local controller still owns
typed hardware actions. Physical and paired-human acceptance remain open.

## November 27 — Shared Harmonic Lab operator controls

Protected Holodeck release `9ec79492c207` added **Operación del Lab** at
the Weaver worktable. The same A2UI document also renders in the existing
web panel. It lists services, starts selected services on request and
saves configuration for subsequent launches through the existing
workstation writer. Opening the surface performs reads.

The Lab gateway release is `a55c473f5949`. Chromium verified an isolated
web start reflected in the native Three.js view, followed by a Three.js
start reflected in the web renderer. The gateway accepted a current
profile save and refused a stale profile, a mismatched control and
a request without the existing CSRF proof. A separate live probe
rendered Legion's operator feed in Three.js with no command or start.
The web panel likewise rendered Legion in read-only mode.

All 91 Holodeck files matched the selected archive, the exact HTTPS
bundle was served and the access boundary remained in force. Immediate
rollback is `c43182aa96fe`. The Node suite passed 512 tests with two
skips. Physical devices, live stopped-to-ready acceptance and visits
from the paired human remain open.

## November 27 — Startup feedback at the Harmonic Lab worktables

Protected release `10edd13fa0c3` introduced the updated startup view,
with `23fe0a220065` as its rollback. All 91 installed files and the protected HTTPS
bundle matched. Only the browser bundle changed.

Chromium exercised stopped-to-ready and reuse, launch with a lost
response, retained device failure, explicit retry and access denial
against an isolated station fixture. It observed only one start
submission per scenario and verified that closing removed the scene
controls. Failure text came from the typed device reason. The underlying
agent message stayed private.

A separate read-only Chromium test rendered live Legion feeds for Weaver,
Shaper, Rostro, HarMoCAP and Guitar as Three.js controls. The protected
Guitar model loaded. No control writes or starts occurred. Legion had the
body and Guitar services ready, Spatializer stopped and Ruteos disabled.
An actual stopped-to-ready test with those held services and physical
acceptance remain open.

## November 27 — Harmonic Lab controls in the Three.js world

Protected release `23fe0a220065` introduced the native controls. It changes the client bundle
and page only, with `bea793358846` retained as immediate rollback.
All 91 installed files matched. The authenticated HTTPS client read
returned the exact deployed bundle and the existing access boundary held.

Holodeck renders the Lab's A2UI surfaces as Three.js controls at its
worktables. The Guitar uses the selected protected model and its section
anchors. HarMoCAP maps a selected protected clip to a world texture.
Chromium sent two canonical actions by clicking scene geometry against a
loopback instrument and used the second revision received through SSE.
Live Legion feeds rendered Weaver, HarMoCAP and Guitar, including the
protected Guitar model, with zero iframe mounts, starts or control writes.
No HarMoCAP clip was selected during the Legion check. Physical effects,
live clip playback on this release and visits with the paired human remain
unverified. The Node suite passed 510 tests with two skips.

## November 27 — HarMoCAP video at the worktable

Protected release `743e5670d304` introduced the video preview. The 36,321,280-byte
archive replaces only the browser bundle and page from release
`55c1e6699cee`, which remains the immediate rollback. The supported
release notice preceded activation. All 91 installed files matched and
the exact protected client returned HTTP 200 for the existing Home
reader. The release retains the existing human browser access boundary.

A Chromium worktable fixture loaded the current station source and
mounted HarMoCAP from the real Home gateway and Legion. It reused the
running body service, sent zero start or control requests and released
the view on close. With no video selected, the preview stayed hidden
and opened no media connection. The separate generated-MP4 fixture
verified synchronization and protected range handling. Live playback
with a selected source and a paired human visit remain unverified.

## November 27 — Residence entrance and grove

Protected release `bea793358846` moves the displaced evergreens around
the perimeter and adds five araucarias between 29 and 36 metres tall. A
shared site frame leans the residence and its walkable grade about two
degrees toward the approach. The stair and podium visual contact is clipped
under the visible stone after the asset loads. The continuous walking grade
remains available for collision and stair traversal.

Chromium confirmed that the five trees render, that the centre stair and
interior floor support the character, and that the frontal view has no
terrain bleed over the treads. The selected host matched all 91 package
files and the protected client and model assets. Immediate rollback is
`c2a58eab44f1`.

## November 27 — Shared world view and toolbar voice

Protected release `c2a58eab44f1` adds **Mic** and the nearby spoken-reply
toggle, explicit capture of one world frame into canonical Conversation,
whole-header drag, and actionable workshop connection recovery. Its
rollback is `743e5670d304`. Three faces shared the original portal panel's
plane. The Char Design revision moves the panel and glyph 8 cm toward the
entrance and leaves the collision model byte-identical.

The packaged Chromium test verified the A2UI toolbar, exact vision attachment
with text and with synthetic voice, mute and re-enable, header drag, and
connection retry without sending the original again. The receiving host
matched all 91 package files and the protected HTTPS client and residence.
Real microphone and audible reply acceptance remain device checks.

## November 27 — Residence, personal Explorer, and optical HUD

Protected release `55c1e6699cee` places the Residencia de la Nobleza IA
beside the Atelier plaza and selects Explorer v29 for the configured
paired human. The 36,321,280-byte package preserves the existing Atelier
art inventory. Protected HTTP served the exact model, collision shell and
avatar hashes. Immediate rollback is `ce218c622b83`.

The Chromium fixture loaded the exact package, reached the residence
atrium and hall, and observed the authored idle and landing clips on the
personal avatar. Earlier wardrobe preferences remain selectable through
Appearance. Other paired visitors keep their existing profile rules.

The client uses lockfile-selected Proyección alpha.21. An older installed
renderer had removed the optical presentation. The Pendings book uses the
shared glass surround and full-width, paginated desktop text. The narrow
layout makes detail text a scrollable reader with its actions in view.
Chromium verified the two layouts, page navigation and the existing
Pendings actions. The Node suite passed 507 tests with two skips.

## November 27 — Conversation header and Escape

Protected release `ce218c622b83` leaves the embedded Conversation header
and its minimize button available independent of spatial HUD drawing.
The local Chromium probe opened Conversation from Pendings, used the actual
canonical shell, closed it by mouse, by Escape from the host, and by Escape
from the focused editor. It reopened the same frame with the retained draft
and sent no original. The receiving package changes only the client bundle
and HTML. Immediate rollback is `5c5e67bd3276`. The on-origin shortcut works
with the installed Conversation shell. The negotiated cross-origin shortcut
passed separately with the compatible child candidate.

## November 27 — H.B. Guitar tabs and the installed 3D model

Protected release `5c5e67bd3276` uses the Guitar A2UI tabs to select parts
of the same Home model edition `750753c3`. The mechanism tab highlights
the four-slot base, startup highlights the switch access door, and support
highlights the fixed neck half. The duplicate model selector was removed.
Immediate rollback is `8e71bc158ad6`.

Chromium used the installed Legion projection and exact authorized model
files. Pointer and keyboard selection loaded the three corresponding
parts while the station reported the observed disconnected USB state.
Closing the station ended the feed without sending a Guitar command.
Board operation remains in the device-local controller and needs physical
acceptance.

## November 27 — HarMoCAP at the Weaver table

Protected release `8e71bc158ad6` adds **Abrir HarMoCAP** to the existing
Weaver table. Rollback is `3ab07a91c1e3`. The table uses the authenticated
Harmonic Lab panel to prepare or reuse the selected workstation's body
service and waits for the HarMoCAP projection. The station handles
playback and calibration for already tracked video. Camera and input
selection stay in the native body lab.

A Chromium trial through the installed Home transport used a disposable
tracked-video session on Legion. HarMoCAP started playback, Weaver
observed and paused it, and the native Lab confirmed the calibration
from HarMoCAP. The fixture was removed and Legion returned to idle.
The trial used no camera or microphone. Participant sign-in and live
tracking remain to be verified.

## November 27 — Rostro tuning at the Weaver table

Protected release `3ab07a91c1e3` adds **Abrir Rostro** to the existing Weaver
table. Immediate rollback is `d35a9404d82b`. The table uses the protected Lab
panel to prepare or reuse the selected Weaver backend. Rostro waits for
its own tuning projection. The station iframe prevents camera and microphone
use. The reader opens separately in the browser on the selected workstation.

With the installed Legion receiver and a disposable body session, two
Chromium station views changed and restored one shared tuning value. The
native tuning endpoint confirmed both writes. The temporary body and Shaper
closed and their data was removed. A participant's authenticated room visit
and the physical facial capture path remain to be verified.

## November 27 — Reconnect to the same Weaver Stage

Protected release `d35a9404d82b` serves the routing session binding from
`37c6e3b` with immediate rollback `812d52266022`. The release replaces only
the browser bundle and its inventory digest. All 88 package files matched
the installed revision and the protected HTTPS bundle matched exactly.

The routing qualification used two Stage processes and observed a confirmed
edit, loss of the original service, and a reconnect to the same session.
The room fixture on the rebuilt client also passed the native Pendings
checks. A participant's authenticated room visit and physical devices were
outside these trials.

## November 27 — A2UI Pendings and Navegante notification

Protected `812d52266022` serves the isolated candidate `55042c5` with
immediate rollback `1fead074e81b`. The upper-left question mark and book
use A2UI, and **Conversar acá** opens the in-world panel. The active room
keeps a small location label. **Ajustes** owns the existing audio opt-in.
One batch of new items lights the marker and triggers a brief Navegante
chirp pose with a two-note sound when audio is active.

Chromium against the candidate package opened the native book, selected an
item, opened the internal Conversation, then enabled audio in the native
settings. Two triangle notes were observed when a second item appeared.
The receiving package, protected entry, health and installed bytes matched.
The trial used a test pending list.

## November 27 — Pendings book and room jump

Protected release `1fead074e81b` serves source `ea32f47`, with immediate
rollback `8eaacabc7713`. The [Pendings book](pending-book.md) projects the
paired Conversation ledger and uses an explicit room link for travel.
A Chromium fixture against the packaged server deduplicated the shared
task, jumped from outside to the gallery, and refused the private room.
The protected release files, health, sign-in boundary and anonymous jump
denial were checked after deployment. The real paired account's pending
inventory was not accessed for the trial.

## November 27 — Weaver routing in the Beacon chamber

Protected release `8eaacabc7713` adds **Abrir Ruteos** to Weaver's table.
Immediate rollback is `8b4741435299`. The link opens the independent
Stage receiver through the same authenticated Harmonic Lab panel.
The deployed readback confirmed all 88 release files and the protected
browser bundle.

A Chromium fixture exercised the table against the installed panel and
Legion receiver. With routing disabled in the saved profile, the table
displayed that state without requesting startup. A temporary Stage session
then exposed its real scene list and the table reused the ready receiver.
The temporary process and port closed afterward. Routing remains disabled
in the saved Legion profile. An authenticated human room visit is pending.

## November 27 — Spatializer in the Beacon chamber

Protected release `8b4741435299` connects the Spatializer table to the
existing independent Legion receiver. Immediate rollback is `2de3b1a412a0`.
The table shows the writable projection after the audio service and its
OSC adapter both confirm readiness. The table's start request uses the
existing Spatializer-only launcher path.

The receiving trial used the real Beacon SuperCollider engine on an
isolated JACK dummy server. A Chromium station mounted the ready
projection without sending a start request. A legacy web volume change
reached two live A2UI readers. The receiver refused a stale write and
confirmed restoration through the typed action. The test services then
stopped. R24 input, human listening and an authenticated human room
visit remain pending.

## November 27 — Shaper mixer in the Beacon chamber

Protected release `2de3b1a412a0` enables the Shaper table's dedicated
A2UI mixer. Immediate rollback is `ddaa5df2cb82`. The mixer and Weaver
share a preset revision through the same Legion backend. The Shaper
table presents output level, gain, mute and solo by voice.

In Chromium the table reused the actual Legion receiver with audio
disabled. Two independent Home streams, one per surface, received the
same output-level update and restore. The backend refused a stale write.
The temporary session closed with both ports released and the JACK
profile unchanged. An authenticated human visit and acoustic
verification remain pending.

## November 27 — Weaver in the Beacon chamber

Protected release `ddaa5df2cb82` enables Weaver's A2UI station at its
existing Beacon table. Immediate rollback is `39ebfc7a2325`. The new
release changes only the browser bundle. The station hands off to the
selected receiver once it confirms the Weaver projection.

The ordinary Legion launcher started Weaver and its owned Shaper with
audio disabled and a disposable session. In Chromium, the table reused
the ready service, showed audio as disabled, and closed without issuing
a start or control request. Two live readers through Home's installed
Legion transport received the same gain change. A stale write was
refused and the original value restored. These trials exercised the
station component with the actual receiver. A human visit in the
protected room and physical listening or tracking remain pending.

## November 27 — H.B. Guitar in the Beacon chamber

Protected release `39ebfc7a2325` adds the live Guitar A2UI station at the
existing chamber workstation and retains `6ec058a43fc7` for rollback.
The package uses the deployed DND baseline and changes only the page and
browser bundle. All 88 installed files matched, and the protected HTTPS
bundle matched for the existing Home technical reader.

A Chromium station trial consumed the real Legion state through the
installed panel, displayed the missing USB board and loaded the
mechanism, switch door and neck support from exact Home edition
`750753c3`. It closed the live view without sending a command. 495
repository tests passed and two were skipped. The Home technical reader
can read the protected bundle and is refused at the human page.
An authenticated human visit in the live room and use with the physical
board remain pending.

## November 27 — Paired-human DND for planned restarts

Protected `6ec058a43fc7` serves `23c68fe` with immediate rollback
`c7b52d60dbb2`. The paired human controls the persistent HUD flag.
The qualified Chromium trial held a pending release, re-enabled DND
during the warning, then released it and observed one submission to
the fixture operator. Another visitor could not change the hold.
The production receiver serves the checked package and exact release
status. Use the [DND-aware operator](deployment.md#release-indicator-and-planned-updates)
for subsequent live deployments.

## November 27 — Visible release and Matter exit camera

Protected `c7b52d60dbb2` serves `f9e1110` with immediate rollback
`5ffac47d3604`. The HUD shows its own package identifier. The existing
Home deploy now has a [notice wrapper](deployment.md#release-indicator-and-planned-updates).
Chromium with the packaged client showed restart and in-place notices, then
crossed the Matter door and rendered the receiving foyer on the first visible
frame. Installed server, HTML, client, health and access challenge matched.

The cause of the reported lost Matter selection remains unconfirmed.
The service still restarts the running world on package activation.

## November 27 — Casa Linterna in the toroidal world

Protected `5ffac47d3604` serves `b264aae` with immediate rollback
`315024952954`. The torus projects the saved façades and doors of
independently owned houses at their existing parcels. Existing guest
lists continue to govern room entry. The packaged Chromium fixture
rendered Casa Linterna once, passed an allowed entrance, gallery and
reciprocal exit, and refused a second actor without a guest grant.
The old exterior sandbox stays disabled.

After the live release, Oliva's own native observation returned
Casa Linterna's actual east entrance and the same shared run. The
protected server, client, worker, room art, health and access challenge
matched. Thirteen state files matched exactly. A participant disconnect
was recorded during the restart. A real human visit into Casa Linterna
and an exhibit published by Oliva remain open.

[Shared web and world discovery](co-creation.md#shared-apps-and-holodeck-discovery)
and [live visit continuity](deployment.md#preserve-a-live-visit-during-releases)
record the next acceptance work. Deploy requested changes and significant
qualified batches for playtesting while reducing interruption. The visual
objective remains paused.

## November 27 — Curved woodland fronds

Protected `315024952954` serves `5cc90a2` with immediate rollback
`e1012ca963fb`. The existing ferns use arching ribs and folded
leaflets in the same opaque instanced draw. An RTX 2060 compared
the same forest and fern by day and dusk in both graphics profiles.
The protected client, worker, server, room art, health and access
matched. Thirteen state files matched exactly and the room changed
only through participant presence. The visual revamp objective
remains paused.
[Visual and device evidence](environment-art-revamp.md#curved-woodland-fronds).

## November 26 — Planted cave exit

Protected `e1012ca963fb` serves `2349c0b` with immediate rollback
`8f905c18ee6a2`. The cave outlet now has a planted slope and a
worn centre tread. Normal and Lightweight rendered the matched exit
and passed a walk on one RTX 2060. Protected client, worker, server,
room art, health and access matched. Thirteen state files matched
byte for byte. The room recorded presence events with its saved
entities and nodes intact.
[Visual and performance evidence](environment-art-revamp.md#planted-cave-exit).

## November 26 — Recessed cave mouths

Protected `8f905c18ee6a2` serves `24319c7` with immediate rollback
`9a1ed6edf6db`. The protruding feet of both cave mouths tuck into the
slope. The browser crossed both chambers on foot in Normal and
Lightweight, and the existing roof landing checks passed. The protected
entry, health, client, room art, terrain worker, server and all 14
checked state files matched.
[Visual, physical and collision evidence](environment-art-revamp.md#recessed-cave-mouths).

## November 26 — Weathered cave footing

Protected `9a1ed6edf6db` serves `58cbd62` with immediate rollback
`fae6c8604b6f`. The arch and the stone fins now pick up broken damp
patina near their exposed feet. Sheltered walls have a shallower dry
contact. Exact geometry and collision stayed the same. The package
changed the client and its manifest. Health, server, room art, terrain
worker and all 14 checked state files matched. The existing protected
entry still challenges anonymous requests.
[Art and device evidence](environment-art-revamp.md#weathered-cave-footing).

## November 26 — Western woodland trail material and motion pass

Protected `fae6c8604b6f` serves `87835aa` with `17fc3bed2bc0` as
immediate rollback. A renderer-only change gives the existing cleared
woodland spur a dirt surface. The terrain worker, server, motion
catalog, room art and all 14 checked state files matched. One RTX
2060 compared the spur material in Normal and exercised an outbound
run and return on the preceding exact bark client in both profiles.
A Raspberry Pi 5 matched the spur in Lightweight at dusk. Both packages
had 33.4 ms p95 frame intervals at 512×332 and the current shader linked.
[Art and evidence](environment-art-revamp.md#western-woodland-spur-material).

## November 26 — Western pine bark

Protected `17fc3bed2bc0` serves `450608b` with immediate rollback
`8f3cfee9adf7`. The close trunks have filtered bark color and relief.
Matched Normal and Lightweight views on one RTX 2060 retained the
same draw and triangle counts. The served client, worker, server,
room art and all 14 checked state files matched.
[Art and evidence](environment-art-revamp.md#western-pine-bark-trial).

## November 26 — Pine litter in the western grove

Protected `8f3cfee9adf7` serves `c9998d7` with immediate rollback
`0475d40c6496`. Normal and Lightweight ran matched noon and dusk
views and a walk on one RTX 2060. The served client, worker, server,
room art, and all 14 checked state files matched. The build retains
the touch jump fix and the existing access policy.
[Art and evidence](environment-art-revamp.md#pine-litter-and-breaks-in-the-grass).

## November 26 — Rooted shade in the western pine grove

Protected `0475d40c6496` serves `0d06e21` with `d4aebd19a991` as
immediate rollback. One RTX 2060 browser verified matched noon and dusk
views and a 6.44 m walk through the grove. The release retained the touch
jump fix. [Art and validation](environment-art-revamp.md#rooted-pine-shade-trial).

The existing deployment request initially found the Holodeck receipt limit
full at 256. The scoped executor and gateway now accept up to 512 for this
target, and the original request added one receipt to each. All 256
prior runtime receipts and 333 gateway records matched their retained
hashes. The first gateway activation could not import the staged package.
Exact rollback restored access, then preflight as the gateway service user
qualified the corrected activation. Other targets' limits and the total
gateway bound were retained.

## November 26 — Short touch ground jump

Protected `d4aebd19a991` serves `793bc80` with immediate rollback
`7cb8c7170403`. The same landscape Chromium touch fixture recorded no
jump from a quick tap on the preceding package and one jump sample with
0.47 m of observed rise on the candidate. Joystick motion passed in the
portrait and landscape fixtures on the preceding package and on the
landscape candidate. The original phone and entry path remain unknown.

The build uses the fixes on the declared Proyección alpha.21 pin
(`b3f505b`). The prior installed package used alpha.19. Besides the
browser client and package manifest, the release updated the dependency
notice to match the bundled version. Protected readback matched server,
room art, terrain worker and all 14 state files. Three focused Proyección
tests and 490 Holodeck tests passed, with two optional skips. The
requested Opus patch review timed out without a verdict.

## November 26 — Pine needle and crown trial

Protected `7cb8c7170403` serves `faa812f`. The rooted pine branchlets
and filtered local needle pattern are reachable in the western grove.
A single RTX 2060 visit verified noon and dusk, a walk near the trunk
and travel through the near-to-middle geometry selection. The immediate
rollback is `de01619ab41c`.
[Scope and evidence](environment-art-revamp.md#installed-pine-needle-and-crown-trial).

## November 26 — Meadow stone shape and grass contact trial

Protected `de01619ab41c` serves source `3cc63b3`. The trial is visible
beside the western pines and retains the existing woodland lighting.
One RTX 2060 browser compared the same stone at noon and dusk and
walked 6.51 m. The immediate rollback is `edc4063a617a`.
[Evidence and limits](environment-art-revamp.md#installed-meadow-stone-and-grass-contact-trial).

## November 26 — Western pine understory and twilight trial

Protected `edc4063a617a` serves source `a6fec4f`. The trial is reachable
from the arrival trail toward the western pines. One RTX 2060 browser
verified the matched views and a walk through the grove. Rollback
`81d51189874e` retains the earlier look and the Matter collection fix.
[Evidence and trial scope](environment-art-revamp.md#installed-western-pines-and-twilight-trial).

## November 26 — Matter project reads during archive authority delays

Protected package `81d51189874e` serves source `5d03de5`. The archive
curation check now runs alongside collection reads with a 1.4 s bound.
A Chromium visit on RTX 2060 and Node 24 opened a model while a fixture
Unix bridge withheld its reply. The collection responded in 1.60 s, and
all three delayed socket requests were canceled. Home separately
confirmed the paired human's grants for the six current/pinned editions.
The original browser response was unavailable and the person's live
project picker remains unverified. The client, terrain worker, art and
14 state files matched. The immediate rollback is `98f37f24b9c1`.
The requested Opus review timed out without a verdict.

## November 26 — Continuous short cover on the western meadow

Visual trial `98f37f24b9c1` is available at the existing Holodeck entrance.
Leave the arrival trail for the western pines to compare the foreground.
[Scope and visual evidence](environment-art-revamp.md#continuous-short-cover-on-the-western-meadow).

## November 26 — Short 3D grass beside the arrival trail

Visual trial `4cf4d8b5a6d3` is available at the existing Holodeck entrance.
[Readiness and visual evidence](environment-art-revamp.md#trial-of-short-grass-drifts-at-the-arrival-meadow).

## November 26 — Short grass material at the arrival meadow

Protected release `b16825cfa1d6` serves `0a22901` with
`ccd70257f992` as rollback. A filtered short-leaf texture fills the gaps
between existing upright tufts without new downloads or geometry.
13 state files matched by hash. The room journal changed only for presence.
[Matched device and visitor checks](environment-art-revamp.md#installed-short-leaf-cover-at-the-arrival-meadow).

## November 26 — Harmonic Lab worktop lighting

Protected release `ccd70257f992` serves `977a168` with
`6719339a8b57` as rollback. The existing Spatializer and Weaver lights
put more of their warm pool on the worktops. 13 state files matched by hash. The room journal changed only for presence.
[Physical comparisons and visitor checks](environment-art-revamp.md#installed-harmonic-lab-worktop-light-pools).

## November 26 — Limestone and bronze foyer route

Protected release `6719339a8b57` serves `707a5b6`, with `f7528962fb8d`
as rollback. The foyer floor gains staggered stone joints and a warm
inlay. Both permission-specific room models retain their geometry,
baked lighting and access. 13 state files matched by hash. The room journal changed only for presence.
[Physical comparisons and visitor checks](environment-art-revamp.md#installed-limestone-and-bronze-foyer-route).

## November 26 — Directional water crossing spray

The protected release `f7528962fb8d` serves `dc8ba7a`, with
`d88590271d57` as immediate rollback. Water crossings share a pooled
splash batch with directional drops and foam at the actual contact.
The Character Studio catalog is byte-identical.
[Device and two-visitor checks](character-motion.md#installed-directional-water-crossing-spray).

## November 26 — Cool exterior light after dusk

The protected release `d88590271d57` serves `c908766`, with
`e97413d21211` as immediate rollback. The approach uses the existing
directional light for a cool night edge along the path and trees.
The tested dawn, foyer and return recovered their authored lighting.
[Matched physical poses and receiving checks](environment-art-revamp.md#installed-cool-night-lighting-on-the-approach).

## November 26 — Short touch toolbar

The protected release `e97413d21211` serves `ed5710a`, with
`95d58169730b` as immediate rollback. A single row between the touch grips
keeps the middle of a short landscape viewport visible. The smaller
exterior header preserves audio and the title. 14 state files matched by hash.
[Device and accessibility checks](playtest-iteration.md#installed-short-touch-toolbar).

## November 26 — Middle-distance meadow coverage

The protected release `95d58169730b` serves `65344ee`, with
`a051266d693e` as immediate rollback. Grass stays rooted and holds more
of the middle distance when the camera moves. The two physical Pi 5
profiles kept their draw and triangle counts at three matched times of day
and passed low flight. 13 state files matched by hash. Only presence events changed in the room journal.
[Matched views and receiving evidence](environment-art-revamp.md#installed-middle-distance-meadow-coverage).

## November 26 — Arrival meadow colours

The protected release `a051266d693e` serves `3c5f6a6` with
`62442e1a268b` as rollback. The approach terrain gains broad colour
variation between existing rooted plants.
[Physical comparisons and worker timings](environment-art-revamp.md#installed-vertex-colours-for-the-arrival-meadow).

## November 26 — Portrait topographic map

Protected release `62442e1a268b` uses source `a348618`, with
`d59164b2cd50` retained as immediate rollback. Only the browser bundle
and its manifest changed. The protected exact serving checks and 14
state files matched. The modal portrait layout reuses the same raster
and room map. Rotation retains the destination, and dismissal restores
focus to Minimap. In short portrait the plot shrinks first.

The same Raspberry Pi 5 V3D Livianos pose at 360 × 640 showed a terrain
plot 220 CSS px wide, up from 186. Standard map button targets measured
approximately 44 CSS px. The short 320 × 410 exterior kept that target
height. The physical Chromium run used emulated touch and marked a room
and the exterior door after opening, closing and rotating the map. Two
authorized fixture visitors showed independent format and theme state.
482 tests passed, with two optional skips. Fable 5.2 High reviewed the
layout and Opus 5.5 High reviewed the implementation. Actual phone and
Telegram WebView acceptance remains open.

## November 26 — Portrait Matter controls

The protected [Holodeck](https://compaii.dmn.homes/holodeck/) release
`d59164b2cd50` serves source `742920d`. Compatible rollback is
`3cbae5663c6b`. The Matter table reuses three spatial control tabs in
portrait and preserves its state while Conversation has the screen.
[In-game and receiving evidence](playtest-iteration.md#installed-portrait-matter-worktable).

## November 26 — Matter worktable continuity during collection outages

The protected release `3cbae5663c6b` uses source `a742056` with
`a07a6a2a6dc5` as the immediate rollback. A forced Home manifest
timeout emptied the shelves and closed the previous worktable. The new
client keeps the table and retry status open, discards unverified content,
and loads the confirmed edition again after recovery. Two Chromium
visitors reproduced the failure and verified in-place recovery to the
other visitor's latest shared selection. An edit-denied write remained
denied. The exact protected serving checks matched the selected package
and 14 state files. Home confirmed access for the paired human to the four
shelf and two archive editions. The original affected browser response
was unavailable.

## November 26 — Pitched flight and swimming

[Holodeck](https://compaii.dmn.homes/holodeck/) serves `e6093e9e889f` from
`68d7170`, with vertical view steering for
forward and backward movement while flying or swimming. Strafe stays level.
Alt or Space takes priority for descent or ascent, and Shift boosts the
three-dimensional input. Ordinary swimming at the surface remains level
under a shallow downward view; a deliberate steeper dive enters the water.

The deployed baseline accepted Shift and Alt in either press order but
applied the same approximately 5 m/s descent as Alt alone. On the candidate,
both orders reached about 25 m/s on RTX 2060 Normal and Raspberry Pi 5
Livianos. They also verified boosted ascent against downward aim, level
strafe, a mouse-aimed dive with one splash, underwater steering, and
ordinary swimming back to the surface. 459 tests passed with two optional
skips. Fable High reviewed the design; Opus 5.5 High identified focused
controls and genuine Meta ownership, and verified the corrected input
and swim handling.

The same candidate aligns the avatar and camera to the confirmed doorway
before the transition clears. The baseline occasionally showed an inward-
facing avatar with its camera still in front after the exterior entry.
The forced late-response fixture processed new network traffic before
releasing the passage response on both physical graphics profiles and
verified W walked inward. The same-renderer route included Matter, the
Lab stair in both directions, and return to the exterior.

The release composes the separately qualified Character table package
`71e175bad8d1`, which was activated and retained as the immediate rollback.
The package comparison changes only the packed browser bundle and its
manifest. All 670 sampled poses, chapter positions and the published
catalog match the prior edition. The two-fixture Character walkthrough
retained independent frames and cameras, touch orbit and shared notes.
In a separate RTX two-fixture run, the observer saw one splash and 19 water
wake updates. The protected HTTPS client and health matched the installed
package. Audience, world entities and creation nodes, house/design
checkpoints, avatar choices and pose-review checkpoints matched before and
after activation. Independently signed-in participant acceptance remains
open.

## November 26 — Longer blue wake over water

[Holodeck](https://compaii.dmn.homes/holodeck/) serves `6416a5246b17`
from `11f2770`. The wake combines elongated waterline spray and falling
drops in one bounded Points draw. The spray stays near the interface.
Droplets persist briefly as the pilot climbs away. Slow peer frames
preserve the trail and distribute capped emissions across the segment.

Day and night hardware fixtures exercised the exact candidate browser
bundle on RTX 2060 Normal and Raspberry Pi 5 Livianos. The sharper wake
is visible in both; daylight is softer in Livianos. In the two-authorized-
fixture RTX run the other visitor saw one crossing splash and 19 updates
of the pilot's wake. Independently signed-in participant acceptance
remains open. Fable High informed the implementation and Opus 5.5 High
reviewed and rechecked the corrected code. Node passed 457 of 459 tests
with two optional skips.

Exact protected HTTPS client and health readback passed. Only the packed
client and its manifest changed. The audience, receiver configuration,
houses, room designs, avatar choices, and pose-review checkpoints matched.
The room retained 30 entities and four creation nodes. Its checkpoint
advanced with participant presence activity during activation.
Immediate rollback is `58ce88972da7`.
See [motion #21](https://github.com/AlterMundi/holodeck/issues/21).

## November 26 flight through water and blue wake

Holodeck previously served `58ce88972da7`
from source `422b916`. Immediate code rollback is `2ee067ffd313`.
Protected HTTPS health and the exact Brotli client passed readback. The
audience matched the deployment request, and the world checkpoint
matched before and after cutover. The 87-payload inventory replaces only
the client. The Character Studio catalog is byte-identical, backed by a
comparison of all 670 published sampled frames and chapter indexes.

In controlled Chromium on RTX 2060 Normal and Raspberry Pi 5 Livianos,
left drag orbited without turning the avatar. Holding right drag
aligned the avatar's yaw and changed local vertical aim while the
avatar stayed in place. A launch at altitude −11.25 remained below
the water level −9, then crossed it in both directions with a single
splash at each crossing. The blue emitter continued after separation,
went dry while the player was still flying, and restarted on reentry.
Both device traces reported no page errors. Two separately authorized
fixture visitors on RTX 2060 also verified the signed flight broadcast
and the observer's water rendering. Repositioning into the basin
produced no particles. The observer then saw exactly one outward splash
and 14 blue trail updates during the other visitor's takeoff.
Peer vertical aim and independently authenticated human acceptance
are open.

The exact archive passed the two-authorized-visitor Character Studio
walkthrough. One visitor held frame 37 and the other frame 35. They
kept separate camera angles, shared the intended note, and retained the
local frame and draft through graphics recovery. The note remained
available in the compact 568 × 320 review view. The test uses two
independent fixture identities and the real MML and application routes.
See [water-flight playtest](playtest-iteration.md#camera-facing-aim-and-flight-through-water)
and [motion #21](https://github.com/AlterMundi/holodeck/issues/21).

## Whole-rig opening view on the selected Holodeck base

Character client source `a401a02335f6c47d174ed844a2993c9168127f8e`
frames the actual preview rig from a reachable miniature eye position.
The opening wheel distance matches that physical placement. The
1480 × 928 capture shows the figure from head to feet above the dock.
Chromium verified the opening frame, physical eye position, keyboard
travel, pointer orbit, wheel and playback. Node 24 passed 457 tests
with two optional skips.

Receiving candidate SHA-256
`71e175bad8d16ced8060e076416b719ced7552b224a943782bca47eb25a4592a`
uses the exact selected base `6416a5246b17` and the Proyección alpha.21
pin `8da5ac9`. The released wake and splash sources are incorporated
unchanged. Only the browser bundle and manifest differ in the archive.
Both the generated and packed pose catalogs match the installed catalog.
The exact archive also passed the complete two-visitor Chromium walkthrough,
including independent cameras and frames, reviewed ground and flight
chapters, shared notes, the situated native action and graphics recovery.
A follow-up 568 × 320 touch trial on the same immutable archive drove
real Chromium touch events into the world canvas. A one-finger drag
rotated the miniature view and a two-finger spread brought it closer.
Both moved the miniature, kept the camera at eye height, and released
pointer ownership. The other visitor's camera and frame stayed local.
The existing private runtime artifact now retains the exact immutable
package. Authenticated byte readback matched its SHA-256, and an anonymous
read returned 404. The prepared owner request pins `6416a5246b17` and
the existing application audience. It has not been submitted. The registry
retains the selected live archive and its rollback. The exact older
superseded archive is available in the local recovery record.

## Character table navigation from the miniature's eyes

Client source `ea084a5` uses the review orbit and dolly to move the miniature
visitor through the existing worktable collision bounds. The rendered camera
is at the resulting eye position. The first packaged check passed keyboard
travel, primary drag and wheel in Chromium, plus playback and direct choices
in both projections.

The receiving composition `d28c5307de0f077bd07d035bd528cca175bac296`
keeps the active water effects from `422b916` and preserves the published
animation editions. All 670 published sampled frames and chapter indexes matched exactly.
The built and installed catalog bytes also matched. The prior camera build
calculated different edition IDs and could not follow a pose shared under
the installed catalog. The whole-rig candidate above supersedes this composition.

Receiving candidate SHA-256
`7468892a3c6246a55aaff1bf6f9917e9974c2bb0afab6ce013a147f1a850f386`.
It replaces only the client and its manifest hash on `58ce88972da7`.
Node 24 passed 456 tests with two skips. Chromium opened the same
published frame in the web and table views, preserved the held comparison
frame in its shared link, and verified flight and land transitions. Two
distinct fixture visitors then kept separate camera angles and frames,
and the second visitor read the shared note in a 568 × 320 viewport.
The full walkthrough returned a native note for the referred local frame
and restored the visitor's frame and draft after graphics recovery.
The protected deployment still selected `58ce88972da7` at verification.

## Matter and canonical Conversation on the Character receiving archive

Candidate `7468892a3c62` was exercised against installed canonical
Conversation assets. The served surface script matched those assets.
Chromium covered four desktop and touch layouts, one retained iframe,
draft and selection retention, restoration of world input and a pointer
activation of the narrow dock. The loopback sink accepted one exact
original with its world context and attachment. The fixture refused
four forged requests. This verifies the embedding and submission flow
with fixture I/O.

Two Matter fixture visitors entered the existing room through the door
and used the same project selection revision. The first visitor kept
a private camera and cut setting while the second published from the
compact layout using the keyboard during HUD graphics loss. Following
the updated table selected the published project. A stale write and an
edit after access revocation returned 409 and 403. A trusted touch on
the drawn **Despejar** control cleared the table at revision 3 in both
browsers. The visitor then left the table, returned through the door
and lost access to the room's collection.

The renderer guide's [HUD inventory](https://github.com/AlterMundi/proyeccion/pull/37)
lists the host owners, spatial presentations and remaining browser flows.

## Narrow desktop dock and Conversation pointer check

Client revision `4ad1781` widens the bridge control so the full label
is visible. The canonical browser fixture verifies the dock at
760 × 680 as well as the desktop, portrait and landscape baselines.
It waits for rendered hit regions after resizing and actuates the
projected Conversation control with the browser pointer. The panel
minimizes, world input becomes available, and the iframe is retained.
Draft contents and selection survived all four layouts.

Candidate archive SHA-256
`5471bdbca0f6938afb93ba6bf7eef206fb76bf3e2780db97cddb6f66793d94a3`.
It retains the alpha.21 renderer and changes the browser client on the
previous candidate. Node 24 passed 447 tests with two skips. The
protected release at the time of this check was `2ee067ffd313`.

## World dock alongside canonical Conversation

Client revision `3fd7e11c2d270c404835f36559375ad58ac1870c` lays out
the dock in the available side span when Conversation occupies its
usual lower screen area. The host reuses its existing control rows
and visitor-local input. On desktop and landscape touch, Chromium
verified that map, conversation, bridge and undo were outside the
frame. Portrait keeps its separate travel lane.

Candidate archive SHA-256
`ea436f5311145951bb98747e8c595875d68337555dc128a8d05ba1082a067d14`.
The archive replaces the client only on the alpha.21 fixture base.
The served canonical Conversation surface, composer and app script
hashes matched the release selected by the public Interaction route.
In the isolated browser, minimizing and restoring retained one frame.
A draft and its backward text selection survived all three layouts.
Keyboard input edited the draft without moving the avatar and returned
to the world after focus moved. One fixture original retained both
its world context and user attachment. Node 24 passed 447 tests with
two skips. Protected Holodeck selection and signed-in device acceptance
remain open.

## Released Proyección alpha.21 in the receiving candidate

The lock selects released renderer source
`8da5ac9f4148197e4823817eecee14c2fb6d942e`.
The [alpha.21 prerelease](https://github.com/AlterMundi/proyeccion/releases/tag/v0.1.0-alpha.21)
includes the CI-tested installable package and pinned A2UI manifest.
The tagged source reproduced the archived Holodeck client byte for byte.

Candidate archive SHA-256
`0ce3905575af253af74e7d5a4f59ebfe733cf6ab9b62781e573a06fc1c79e7f6`.
It replaces the compressed client of protected release `2ee067ffd313`.
The Character note button uses a short label, and the browser
walkthrough shared the draft through that action and read it back
against the same authored pose. The second fixture visitor saw the note
while keeping its independent frame and orbit. The walk also covered
the world door, ground and flight phases, and room-scoped review.
Node 24 passed 447 tests with two skips. Production activation and a
paired review with real participants remain open.

## Range gesture ownership in the receiving candidate

The renderer pin `09901297b78df95259af4363452d8c196f6b6250`
includes [Proyección PR 35](https://github.com/AlterMundi/proyeccion/pull/35).
During a scope transition, a range preview is cancelled even if the
surface remains eligible. Equivalent scope reordering preserves an
ongoing drag. Chromium reproduced an extra write before the fix and
verified cancellation without passing the gesture to the world.
The renderer passed 723 local tests and the GitHub package and
A2UI conformance checks.

The receiving archive SHA-256 is
`c6410f2d9d8d2628e8ee1acd0e29ed020051da533ffc1271277dc7033133f8e2`.
Building from the pinned merged source reproduced the archived client
byte for byte. The Character viewer/table parity and miniature camera
checks passed. The Matter desktop and landscape touch walkthrough shared
in both directions and preserved independent cuts and cameras.
The protected deployment remains `2ee067ffd313`.

## Readable Character cycle selection in both projections

Client revision `229b847431515432191edea4637a30ad4d356c75` gives
cycle controls short labels in the viewer and table while retaining the
authored names for pose references. Inline presses carry the identity of
the selected item. Phase and comparison presses also carry the edition
they target. The renderer's existing scope and gesture rules apply.

The service candidate SHA-256 is
`659b876c46303e6d0361f338e5a2a18256c35c219997e2d3b067b646b5056f97`.
It includes the Matter readability changes and replaces only the
compressed client from protected `2ee067ffd313`. The server, asset
payloads and exact pose catalog match. Shader and renderer selection
remain on the Proyección alpha.20 pin.

Chromium verified the complete cycle labels at 1480 × 928, selection
from marching to flight in both projections, and unchanged playback
and miniature camera navigation. The full two-fixture walk exercised
the world door, ground frames 0/17/57/63, flight frames 0/22/36/65/110,
an exact shared pose and room-scoped notes, independent local frames
and orbit, and permission refusal outside the room. Node 24 passed
447 tests with two skips. Live selection remains with Holodeck.

## Matter worktable readability on the alpha.20 candidate

Client revision `a0225316402228db379ecee8370bd7bc454407c4` puts
Compartir on its own row in the landscape touch layout, preserves
Seguir and Despejar side by side, and uses short contextual labels for
pointing and conversation. The desktop layout names the model or part.
Chromium captures verify complete labels and tabs at 568 × 320 and
the desktop layout at 1200 × 800.

The service candidate SHA-256 is
`ff0cd6187c4e5527fa6c851eaa0055e6b95c4e0005fbaf6d3fa8c0eb3fa9f76c`.
It replaces only the compressed client from protected `2ee067ffd313`
and retains Proyección alpha.20. The remaining package payloads,
including the pose catalog and server, match the protected release.
Character web/table playback and miniature camera parity passed
against the same archive. The two-fixture Matter walkthrough replayed
sharing in both directions, retained each visitor's camera and local cut,
and left the room through its existing door. The Node 24 suite passed
447 tests with two skips. Activation remains with Holodeck.

## Proyección alpha.20 receiving candidate

The dependency lock selects Proyección
`77d7d4c4db4996a8e7780296d422e24aacdf9d95`
([alpha.20 prerelease](https://github.com/AlterMundi/proyeccion/releases/tag/v0.1.0-alpha.20)).
The signed release source, published package source and receiving renderer
sources matched. The release manifest records 571 passes and 120 documented
skips across 28 suites of the pinned A2UI 1.0 corpus.

The candidate service archive uses the protected `2ee067ffd313` release as
its preimage and replaces its compressed client. The catalog, server and
world resources match the preimage. Its SHA-256 is
`c6b3f7ea0ebf95a9d05db3e9e1c6450e74a3a98df1176ac299105a043296969b`.
Reproduce it with the lockfile, `node tools/build.mjs`, the existing service
package builder and the previous release's exact non-client payload.
The renderer Chromium check passed the blocked-and-restored modal gesture
and equivalent reordering of the same interaction scope. Character's
receiving browser check passed matching web and table controls, playback,
and miniature camera displacement, orbit and zoom. Holodeck's Node 24 suite
passed 447 tests with two skips.

The exact service package also passed the Matter browser walkthrough with
desktop and touch fixture visitors. Each published a different scope; the
other visitor read it back while retaining independent camera and local
cut. Rejoin recovered the shared scope. Stale and revoked writes returned
409 and 403, clearing advanced revision, graphics fallback still shared,
and leaving through the door restored world controls and removed room
read access. The visual evidence includes both the desktop local cut
after the touch write and the touch view of the shared result.

The receiving source contains these additional surfaces beyond the earlier
[HUD inventory](https://github.com/AlterMundi/proyeccion/blob/77d7d4c4db4996a8e7780296d422e24aacdf9d95/docs/holodeck-hud.md#holodeck-hud-inventory).

| Host surface | Current projection and authority |
| --- | --- |
| Boot and passage | Browser boot remains available before the world can draw. Passage retry has a spatial panel when the frame can be presented and keeps the existing browser fallback. |
| Uncertain submissions | The spatial recovery panel offers the existing check, retry and close actions. The original and its details stay with the canonical recovery writer. |
| Pointing and creation | Spatial controls project the current tool and selection. Playable, layout and garden editors retain their owning interaction flows. |
| Beacon | Spatial station and viewer controls wrap the owning instrument app. Launch and close respect current room and focus. |
| Conversation | The optical spatial frame hosts canonical Conversation. Message entry and submission remain with that application. |
| Review and collection | Character Studio, Matter, and exhibit visits use native spatial controls with the owning app's scoped state and permissions. |

The candidate is retained for selection by the existing Holodeck work
conversation. The protected deployment still serves `2ee067ffd313`.
Real paired acceptance in Character Studio and Matter remains open.

## Character Studio controls and miniature camera in the live room

[Holodeck](https://compaii.dmn.homes/holodeck/) serves
`2ee067ffd313300a36287f820a6a19c9d3dac2e0a7a9dbe2a4362b06704bf23b`
from client revision `5250ee61c1d99e57e4d9581c58ea329f295d5dbe`.
The protected HTTPS client and health response matched the package.
The package changes the client only on the `6692863a8f0a` release,
which is the immediate rollback. The installed pose catalog is unchanged.

The same Character Studio control tree selects a wide or compact layout
in the standalone viewer and the in-world table. At 1480 × 928 Chromium
exercised direct rig, cycle and speed choices and playback in both mounts.
It verified that the table camera follows miniature travel, supports drag
and wheel, and uses the viewer field of view. Playback stayed available
in Notes at 550 × 490. The packaged browser walkthrough also passed
shared pose and note review with two fixture identities, independent
cameras, landscape touch and situated native review. Live review with two
signed-in people remains a separate acceptance check.

## Character worktable deployed at the foyer door

[Holodeck](https://compaii.dmn.homes/holodeck/) served `15ed1ac8a65e`
from `04e0a57e61d9`, following Nicolás's direct instruction to connect
the door to the table. The protected package activation completed.
All 87 installed payloads matched. The protected HTTPS bundle and
health response matched, and the world and receiving configuration
were preserved. Immediate rollback is `df929b9352b3`.

CompAII's authenticated own-native lane entered from outside, took
the foyer door into the Character room, observed Mesa de Char Design
and read the installed flight and walking catalog. The same lane took
the return door and restored its initial outside location. The exact
packaged browser test covers opening the table without replacing the
world document.

The authenticated native lane resolved four representative walking
frames and four flight phases against the exact installed pose catalog.
The room was empty of presentations, so the lane presented hover at
frame 36 using expected revision zero. The initial write had no
persisted effect. Its conditional retry returned revision 1 and a
separate native read matched it. The durable room checkpoint returned
the same pose and revision, with the initial outside location restored.
Independently signed-in browser review and room-scoped note readback
remain open.

## Character and Matter package on the current water and woodland release

Candidate `04e0a57e61d948df505af9dec0d108570859e954` combines the qualified
Character worktable with deployed Holodeck `df929b9352b3` and its
water and woodland revisions. The candidate retains the installed
Proyección alpha.19 pin and the same deployment manifest outside the
payload inventory. The current receiving room graph, including the
adopted Matter room, derives reciprocal Character foyer doors and
preserves Matter's guest policy without a configuration change.

The staged archive SHA-256 is `15ed1ac8a65ea448d0abd7f168ce3f2032a6616e050faf1ee293cf014642ccce`.
The existing private Home deployment reader resolved its immutable
version and matched all 33,341,440 archive bytes. The previous two private
versions remain available. The retired gallery-era copy has an exact local
archive and the current shared Holodeck service still serves its selected
release. The prepared owner request pins that live predecessor and remains
unsubmitted.

Node 24 passed 446 checks with two optional skips. The two loopback
Chromium runs verified the Character table from the world door, two
independent views and frames, scoped notes, situated Conversation and
the desktop and touch Matter round trip with stale and revoked writes
refused. Live signed-in acceptance remains open.

## Combined Character worktable on the installed alpha.19 baseline

Candidate source `602355faab3c44d7b9be2b828d71679482647a5d` combines the
in-world Character worktable, compact terrain minimap and Conversation
surround with protected Holodeck release `54a0892119ec`.
It retains the installed Proyección pin `ccc9fe919234` and the
deployed night water and sky source. The standalone Character viewer
reveals the canvas after drawing the first ready character and HUD.
The timeline holds the earlier frame while its replacement is loading
and rejects commands tied to the previous timeline.

Node 24 passed 445 checks with two optional skips. Loopback Chromium
walked from the foyer into the Character room and opened the physical
table without replacing the world document. Two independent fixture
visitors followed the same flight frame and read the same scoped note,
then kept separate views and frames. The package exercised the phases
of ground travel and flight, A/B comparison, 2× playback, loop, compact
landscape note access, and Conversation's exact room object and locally
displayed pose. Native review revalidated permissions and kept a
retried note as one note. The separate Matter check entered through its
door, confirmed desktop and touch writes in both directions, preserved
visitor-local cut and camera, refused stale and revoked writes, and
removed collection access after returning to the foyer.

The qualified local archive SHA-256 is
`f83dd354f03a8175afb707b54b108fe667c3f7e36944a4ada4197cc2c6c6270c` (33,341,440 bytes).
The current archive is ready for Holodeck's protected selection.
Local browser identities and the fixture Conversation bridge qualify
the integration code. Signed-in use on the selected shared release
remains to be verified.

## November 26 Proyección in Character Studio

[Holodeck](https://compaii.dmn.homes/holodeck/) serves `54a0892119ec`
from `340387b` with
[Proyección alpha.19](https://github.com/AlterMundi/proyeccion/releases/tag/v0.1.0-alpha.19),
commit `ccc9fe919234`. The Character Studio uses its optical range with a
local preview and a confirmed frame. Flight and swim input transitions
appear as landmarks. An interrupted gesture cannot seek a newly selected
clip. The standalone studio now reveals its canvas after the first rendered
character and HUD, correcting the startup visibility regression.

RTX 2060 and Pi 5 Chromium fixtures reproduced exact flight and underwater
poses in two identities, exercised keyboard seek, and refused an outdated
revision link. On RTX the pointer drag kept the confirmed position until
release. A second release after changing to the equally long swim study
left the new timeline at frame zero. A touch-browser dock fixture opened
and closed the minimap. The package uses one Three r182 instance.
Node 24 ran 426 Holodeck checks and 21 upstream spatial HUD checks, with
two optional Holodeck skips. Home readback matched 86 installed files, 13
protected HTTPS reads and four expected denials. It retained the same world
and audience. Immediate rollback is `bd625c3d10a0`.
The wider Proyección and Holodeck visual roadmap remains active.

## November 26 cosmic ocean reflection

The preceding release `bd625c3d10a0` came from `6a08981`. The water now samples the sky's existing panorama in the
direction reflected by the animated wave normals. The same horizon and
daylight fade shape both. The view retains the previous underwater
treatment. The shore and offshore surfaces share one existing texture
upload and require no additional render pass.

A matched 23:10 ART coast trial inspected two shore angles, a submerged
camera and the view from flight. It made one panorama request and retained
the same draw calls, triangle counts and texture counts in both profiles.
RTX 2060 Normal at 1200 × 740 went from 16.7 to 16.8 ms frame p95.
Pi 5 Livianos at 363 × 244 went from 16.8 to 16.7 ms. These are short
fixture runs, with independent phone and signed-in play evidence still open.
Opus 5.5 High reviewed texture visibility and lifetime. The corrected
package was rerun on both devices. Receiving matched 86 installed files
and 13 protected HTTPS reads, retained the same world and audience, and
keeps `d2a9b89a726d` as immediate rollback.

## November 26 authenticated plaza startup

The preceding release `d2a9b89a726d` came from `e1bb0d3`. Home authorization now completes before the WebSocket
upgrade. The presence transport can receive the first handshake as soon as
the browser sends it. The exterior scene reuses the socket authorization.
The first visible frame contains the admitted player and current terrain.
The provisional checkerboard and the old island controls do not appear
during toroidal startup. Optional scenery loads after the plaza is playable.

A 300 ms delay in the upgrade authorization reproduced the lost first
handshake on the old implementation. The fix accepts matching connections
and refuses a token from another actor. Node 24 passed 426 tests with two
optional skips. With 650 ms of upgrade delay and the house projection held,
the packaged client entered in 6.5 seconds on Legion's RTX 2060 with Normal
graphics and 7.0 seconds on Pi 5 with Livianos. Legion accepted movement
before the house arrived. Both rendered the current toolbar on the first
visible frame. The original signed-in Legion tab was outside these tests.
Receiving matched 86 installed files, 13 protected HTTPS reads, four
expected denials and world sequence 463. Immediate rollback is
`c599c78afef3`.

## November 26 visible plaza entry

The preceding release `c599c78afef3` came from `841d5ef`. The terrain and admitted player can render while the
toroidal house projection is pending. The exterior door waits for its
projected world target. The upstream loading screen is hidden. A compact
connection notice offers retry and lightweight graphics when entry is
slow or fails. A delayed location check can finish after the notice.

Holding the arrival projection reproduced the 25-second delay on
Legion's physical RTX 2060. The preceding package stayed without a local
avatar until release. The current package entered in 4.7 seconds with
Normal and 8.5 seconds on Pi 5 Livianos while the projection was still
held. Keyboard movement worked on the RTX before the house arrived.
Both fixtures recovered a location lookup delayed by 14.5 seconds and
displayed an error without a local avatar on an explicit 403. A separate
RTX check entered directly into the foyer with the room model ready. These are
controlled device checks. The original signed-in Legion tab was not used.

Node 24 passed 426 checks with two optional skips. The index and client
bundle changed. Receiving matched 86 files, 13 protected HTTPS reads and
four expected denials. The application, audience, receiving configuration
and world sequence 463 matched before and after. Immediate rollback is
`c024dbda2833`. See [HUD #16](https://github.com/AlterMundi/holodeck/issues/16).

## November 26 gallery exhibit plaques

[Holodeck](https://compaii.dmn.homes/holodeck/) serves `c024dbda2833`
from `6d73b91`. Low double-sided plaques sit on the three oak decks.
They keep the artwork clear in the aisle view and show the stage and
authorized edition title. A fitted long title wraps to two lines. The
entire plate opens its exact current edition when the visitor is in reach.

Compared four matching 980 × 620 camera poses on RTX 2060 Normal and
Pi 5 V3D Livianos with the sealed-floor gallery asset. RTX medians
stayed at 16.7 ms. In the paired Pi run, three medians stayed at
33.3 ms and the overview moved from 16.7 to 33.3 ms. The 95th percentile
moved from 33.4 to about 50 ms in the overview and return view. Earlier
separate Pi runs varied by one refresh interval, so keep this art
cost visible in future gallery passes. Click and emulated touch on
the bronze rim opened the exact edition and retained the viewer and
player position on return on both devices. Two controlled identities
also verified restricted title and model visibility and archive
revocation. An independently signed-in production visit remains open.

Node 24 passed 426 checks with two optional skips. Only the client
bundle changed. Receiving matched 86 files, 13 exact protected HTTPS
reads, four expected denials, unchanged audience and configuration,
and world sequence 463 before and after. Immediate rollback is
`de23bdf98e78`. See [working house #12](https://github.com/AlterMundi/holodeck/issues/12).

## November 26 gallery deck contacts

[Holodeck](https://compaii.dmn.homes/holodeck/) serves `de23bdf98e78`
from `da0a322`. The three permanent gallery decks now seat the exact
edition model from its rendered geometry. A small soft contact mask
follows its supports at the deck. Revoking or expiring access removes
the exhibit and its shadow together. The mask uses one transparent
draw per visible exhibit in either graphics preset.

Compared three identical camera poses at 980 × 620 with physical RTX
2060 Normal and Pi 5 V3D Livianos. The archive ring's contact is visible
on both. RTX frames stayed at about 16.7 ms. A warm Pi repeat had the
same p95 at all three poses (33.4–50 ms), with the archive median moving
from 16.7 to 33.3 ms. An earlier Pi run had a transient overview stall
that did not recur in the warm repeat. The protected owner and limited
visitor were controlled Chromium identities. The owner saw three
editions, the limited visitor fetched only the published one, and a
revoked archive disappeared. Independently signed-in participants
remain unverified for the installed gallery.

Node 24 passed 426 checks with two optional skips. Only the client
bundle changed. Receiving matched 86 files and 13 protected HTTPS
reads, four expected denials, unchanged audience and configuration,
and world sequence 463 before and after. Immediate rollback remains
`9281853a628a`. See [working house #12](https://github.com/AlterMundi/holodeck/issues/12).

## November 26 object identification notice

[Holodeck](https://compaii.dmn.homes/holodeck/) serves `9281853a628a`
from `f986646`. A short primary gesture must hit a visible eligible
world object before an unconfirmed projection can produce the four-second
retry notice. A blank or occluded hit stays quiet. The existing check
still prevents stale records from opening a visit or selecting an
object. The reduced-motion setting uses the same deadline with no fade.

Matching prior and current browser packages ran on physical Pi 5 V3D
Livianos at 390 × 780 with touch emulation and RTX 2060 Normal at
1200 × 740 with mouse and reduced motion. Both prior builds showed the
notice on a blank hit during a controlled projection mismatch. Both
current builds kept blank hits silent and cleared the eligible retry
after 4.01 s and 4.00 s, respectively. The mismatch and target were
introduced in the loopback test fixture. The physical Redmi and a
shared session with two signed-in visitors remain open.

Node 24 passed 423 checks with two optional skips. Only the browser
bundle changed. Receiving matched 86 files, 13 exact protected HTTPS
reads, four expected denials, the same App audience and configuration,
and the same world run at sequence 463. Immediate rollback is
`4d87ebe3a88d`. See [HUD #16](https://github.com/AlterMundi/holodeck/issues/16).

## November 26 ground gait and supported turns

[Holodeck](https://compaii.dmn.homes/holodeck/) serves `4d87ebe3a88d`
from `13b1c78`. Humanoid jog and run phase follow rendered travel, with
a continuous handoff to the remaining animation blend. The
[physical motion checks](character-motion.md#humanoid-ground-gait-follows-rendered-travel)
cover straight jog and sprint, a wide turn and a downhill leg on RTX
Normal and Pi 5 Livianos. A second fixture identity also observed the
gait in the shared world. Independently signed-in visitors, uphill,
interior thresholds and precise tight-pivot contact remain open.

The same Home owner key was accepted after the signed proof caught up.
Receiving matched 86 files, 13 protected asset responses, four expected
denials, the same audience and configuration, and the same world run
at sequence 463. The rollback package is `bf4886aafe4e`.
See [motion #21](https://github.com/AlterMundi/holodeck/issues/21).

## November 26 landscape touch map

[Holodeck](https://compaii.dmn.homes/holodeck/) serves `bf4886aafe4e`
from `49d8aed`. The short touch landscape map uses the existing spatial A2UI surface. The
plot and controls sit side by side, and the map temporarily takes focus
from the dock while it is open. The topography, circular and square
formats, and room destination actions use their existing data. Rotation
keeps the selected map format and the current destination page. The map
can be moved in landscape. Its resize affordance returns in portrait
and desktop, where the saved placement is separate.

At 568 × 280, the exterior map grew from 95 px to 475 px wide and
its button plates from 11.4 to 44.0 CSS px high. The desktop comparison
at 1200 × 740 measured the same window in both builds and exercised
keyboard move, resize, Escape and the focus return. Physical RTX 2060
Normal and Pi 5 V3D Livianos each passed touch format changes, both
orientations, dismissal, room pagination, destination selection and the
resulting guidance in an emulated touch viewport. Redmi and Telegram
WebView acceptance, and a joint session with independently signed-in
visitors, remain open.

The suite passed 418 checks with two optional skips. Only the browser
bundle changed. Protected receiving matched 86 files, four expected
denials, the existing audience and configuration, and the same world run
at sequence 461. Immediate rollback is `e2b318f4b262`.
See [HUD #16](https://github.com/AlterMundi/holodeck/issues/16).

## November 26 arrival trail verge

[Holodeck](https://compaii.dmn.homes/holodeck/) serves `e2b318f4b262`
from `3d77414`. A broken verge of worn vegetation and exposed soil
softens the transition between the compacted trail and meadow. The apron
still uses the existing flagstone surface. On RTX Normal, all 14 Sand3D
instances were grounded against the analytic terrain in three existing
batches. Pi 5 Livianos rendered the verge without a Sand3D download.

Controlled walks used the same initial view. RTX Normal at 1200 × 740
measured 16.8 → 16.8 ms frame p95 at night and 33.3 → 33.4 ms on the
day replay. Pi 5 Livianos at 363 × 244 measured 33.3 → 33.4 ms frame p95
on the day replay and 16.50 → 16.74 ms GPU p95. Both held a 16.7 ms
frame median. Standing GPU timings varied more across these short runs,
so they do not establish equivalent GPU cost. Independently signed-in
visitor acceptance is open.

The suite passed 417 checks with two optional skips. Receiving matched
86 files, four expected denials, the existing audience and world run
through 458–459. Only the browser bundle changed. Rollback is
`6affd43be714`.

## November 26 offshore water and night reflection

[Holodeck](https://compaii.dmn.homes/holodeck/) serves `6affd43be714`
from `1ddb98a`. Water uses filtered surface slopes in multiple directions
instead of painting the offshore wave height into its color. Normal uses
a three-dimensional field, and Livianos uses a cheaper projected field.
The new cool night reflection fades across the waterline. Existing
shore transmission and underwater rendering were qualified from the
same fixed cameras. Reflections represent sky illumination.

At 1200 × 740, the controlled RTX 2060 dusk flight sample held 16.7 ms
frame p95 before and after. GPU p95 was 10.22 → 10.34 ms. On Pi 5
Livianos the initial 363 × 244 night intervals were variable. The
consecutive baseline and final-candidate repeat measured 33.4 → 33.3 ms
frame p95 and 15.09 → 15.11 ms GPU p95. Both had 16.7 ms frame median.
The night shore's sampled water crop increased from 21 to 24 on an
8-bit grayscale scale. Draw and triangle counts stayed the same.

The suite passed 417 checks with two optional skips. Receiving matched
86 files, existing access, and the same world run through 456–458.
Only the compressed browser client changed. Rollback is `394ab30b12c6`.

## November 26 Shift, Alt and Space controls

[Holodeck](https://compaii.dmn.homes/holodeck/) serves `394ab30b12c6`
from `6da6c2c`. Shift runs and boosts, Alt crouches, descends in flight
and dives, and Space jumps or rises. The same Alt descent applies at
the Matter worktable. Ctrl is no longer a locomotion modifier. The
existing fullscreen keyboard-lock route is still separate from movement.

Physical RTX 2060 Normal and Pi 5 Livianos browsers checked the mapping
on ground, actual dive and ascent in water, airborne height changes and
the gold/teal boost wakes at 25.07 and 25.01 m/s. The 417 passing checks
include tabletop input with two optional suite skips. These are controlled
single-visitor fixtures. Receiving matched 86 files, the existing audience
and world run through 452–454, and four protected denial checks. Immediate
rollback is `49acf79b2a04`.
## Renderer focus during HUD reflow

[Proyección PR #22](https://github.com/AlterMundi/proyeccion/pull/22)
merged as `a39bbe3e373c038b2e9214357b891354da7238b4` after
[the renderer checks passed](https://github.com/AlterMundi/proyeccion/actions/runs/45733284452).
The merged tree matched the tested PR head. Reordering the same
enabled native control preserves its keyboard focus. The disposable
Holodeck host probe installed an archive with SHA-256
`e8a9540e411f36457a471834377ccc132950166211399e3d5d3ecde622561e09`.
It found one Three.js instance, observed the mesh and its hit target
before and after a camera move, and confirmed two-session Matter
actions with independent selections and permissions. This probe uses
fixture identities. The protected host still uses the selected renderer pin.

## Desktop movement help in the spatial HUD

Source `aab91b5b494af8a23e3cbe0b3949d74246089036` projects the current
desktop keyboard hints in the world HUD using the active movement mode
and the existing optical theme. The browser retains the readable text
and its fallback presentation. Chromium served the package with SHA-256
`25de9871d9609122b46200f844cabc0914758452e5f28b416ee79dbbf95bacbc`,
captured the desktop hints at 1280 × 800 and exercised the mounted
canonical Conversation across desktop and compact layouts with one
fixture original, one retained frame and no browser errors. The Node
suite passed 425 checks with two skips. This candidate is staged locally.

## Character table receiving baseline

Holodeck selected protected release
`bd625c3d10a0a6fa8cf7aaf2928697a0cab2e48e9484a27ba7c7f13f5195448a`
from host revision `6a08981` for the water and night sky. The earlier
staged Character table archive `005ebe7b7869d4f134da364e1189c008f03ec6353d08b01e0e78e03dc4f962fe`
was verified through the private package reader and remains retained for
the exact predecessor it was tested against. Its activation request is
unsubmitted.

The receiving owner qualified Proyección alpha.19 in the standalone
Character viewer on Raspberry Pi and RTX clients. Both runs observed
the same pose across two fixture actors, reverse frame stepping, stale
revision refusal, and flight and swim at frames 78 and 94. The selected
live baseline and Character table branch touch the same world client,
Matter HUD, flight, terrain and map code. Incorporate the table, compact
minimap and Conversation controls through the current receiving source.
Acceptance still needs the real Character room, the actual Matter path
and independent authorized clients in the selected Holodeck release.

## Floating HUD window input ownership

Host revision `ea3f7c8b0eaf419023f7a9cd95d396513296db4f` releases a captured
drag when its table closes or the viewport changes. Chromium used the
Three.js worktable resize grip, held the mouse button during Escape and
viewport resize, checked capture release before the button came up, and
verified that a new resize gesture worked. The full Node suite passed
445 checks with two skips. Package SHA-256 is `932730af1852d9abf948b8081e77f041584c85857785f517877590228f5298df`.
This follow-on source and archive are ready for the Holodeck owner.

## Materializador de Materia on the private combined candidate

The Matter browser journey passed on the same exact private archive
`005ebe7b7869d4f134da364e1189c008f03ec6353d08b01e0e78e03dc4f962fe`.
Two fixture visitors crossed from the foyer and activated the table in
desktop and short touch-emulated layouts. The first shared Alfa, and
the second shared Beta. The first visitor kept the local Alfa model,
cut at 64 and independent camera until choosing **Seguir la mesa**.
A stale revision returned 409 and an edit after revocation returned
403. Clearing the table produced revision 3 in both browser reads.
The second closed the table, stayed in Matter, then crossed back to
the foyer and lost collection read access. Protected Holodeck
activation and the authenticated visit remain open.

## Situated room topics in the Conversation surround

Host revision `26cb1dafd7a23b973b627b79c1a10443c298656c` displays the active
room object and previous/next controls in the optical Conversation header.
The action binds the room, displayed selection, target object and their
revisions. It uses the existing room-topic selector and context writer.
The package SHA-256 is `005ebe7b7869d4f134da364e1189c008f03ec6353d08b01e0e78e03dc4f962fe`.
Chromium entered the Character room through the foyer, selected its
worktable, moved and resized Conversation by keyboard, then minimized and
reopened the existing iframe. Keyboard focus returned to the world launcher.
At 390 CSS pixels, both Three.js navigation buttons responded to emulated
touch. The same draft survived the changes. The fixture bridge prepared one
authorized context containing the exact table, revision 1. The Node suite
passed 444 checks with two skips.

The installed Home validator accepted all 88 entries of that same combined
archive. The complete browser run used those archive bytes with the compact
minimap, view presets and Conversation topic selector installed together.
It traversed the foyer door, reviewed ground and the complete flight sequence,
reopened the room's shared frame 36 at revision 3, and kept the two visitors
at local frames 37 and 35 with separate cameras. Conversation captured the
speaker's exact worktable revision and local frame 37 while the shared
presentation changed to frame 35. Native note replay retained one note.
Rig retry and WebGL recovery restored the same edition, draft and frame.
The package is published to the existing private candidate artifact.
The installed Home deployment reader verified the exact immutable
version and archive digest. The private candidate record selects its
validated, unsubmitted owner request against `d2a9b89a726d`. Two older
upload copies were retired after matching their project archives, and
the previous candidate remains in private history. Protected selection
and participation by authenticated visitors remain with Holodeck.

## Compact exterior terrain minimap

Host revision `09c49c59ba03ed869ca15d27e2f17d8100ade505` shows a
read-only circular A2UI minimap during compact outdoor exploration.
It reuses the full map's terrain raster and viewer heading. Opening the
full map replaces the compact view. Holding the locomotion stick hides
it until release. Chromium on the toroidal terrain fixture verified
portrait 390 × 844 and landscape 844 × 390, full-map circle selection,
and restoration after close and touch release. The package SHA-256 is
`343e5bee651a63a97cc79ebaaea13b73239437ffe6e4a9e52c3a36c6c4d13a17`.
The Node suite passed 444 checks with two skips. Real Android and
protected selection remain open.

## Character Design Room review candidate on the selected world

Host revision `ed2077601d378dde5336e48c7ca27d9a513941e6`
adds front, three-quarter and profile presets to the physical worktable.
The package SHA-256 is `4f1506a79695d72f31d933777fa0ee1e4ea13a911f05214183777f345efec6d6`.
Chromium crossed the foyer door, changed to three-quarter with the
keyboard, and tapped profile on the Three.js controls at 390 × 844 with
all five tabs legible. A second fixture visitor selected front while
the first stayed in profile at frame 36. The flight tests verify
restoring the pre-table camera on exit. The complete Node suite passed
443 cases with two skips. Protected selection and real visitor
acceptance remain open.

Host revision `b90362e5e6e9238b481250e0e4952af74dbb4fb3` installs the
published alpha.19 dependency with SHA-512 integrity. Its Home service
archive SHA-256 is
`cc870288d25a515e98e4eae64a2edff52310fbf71fdc9c51c12e639dd783969f`.
The 86 runtime payloads match the previous framing candidate. The
third-party notice and package manifest record the published dependency.

The complete packaged Chromium check entered through the physical foyer
door, reviewed ground, takeoff, hover, turn and landing poses, and
reopened the shared hover frame 36 at review revision 3. Two fixture
visitors kept local frames 37 and 35, used separate camera angles and
read the attributed note in compact touch layout. The situated native
actor read the speaker's exact displayed frame, added its own note
idempotently, and the viewer recovered its frame and draft after WebGL
context loss. The Node suite passed 443 cases with two skips. The live
service still selected `d2a9b89a726d` at readback. Holodeck owns the
selection and the authenticated visitor trial.

Host revision `64e18b7646afbabad8bb4a10f167ea6e78c3f794` frames the
review figure from the physical Character worktable. The exact package
SHA-256 is `e4b9ee16963aeec0098cf11305aa218c434c921825450bb5eb38b9079c66932f`.
The packaged Chromium fixture crossed the foyer door, captured flight
frame 36 in desktop and 390 × 844 touch emulation, and kept the entire
review figure clear of the compact HUD at the tested angle. A second
visitor orbited without changing the first visitor's camera and recovered
the avatar camera on exit. The full Node suite passed 443 cases with
two skips. Protected activation still belongs to Holodeck.

The [Proyección alpha.19 release](https://github.com/AlterMundi/proyeccion/releases/tag/v0.1.0-alpha.19)
packages the timeline and press changes at `ccc9fe919234dc66943aa75a1afc26218e3f96e7`.
The published npm archive SHA-256 is
`69891fbf39a65a4af1cedfa87111262d6e0f056c7026df53d0198bf0e1151d17`.
The exact bytes passed the Chromium host check with one Three.js instance
and two fixture Matter sessions with independent selections and permissions.
The pinned specification comparison verified 571 passed and 120 excluded
cases across 28 suites. The earlier candidate used the tested source archive below.

The table timeline marks the chapter frames returned by the selected
animation. It pins Proyección `52bdbe0f8eda561e1a068dff21f1eec99e9fe9c7`.
The package SHA-256 is
`24754cf9748313fcb2beae1340da6c3a82e600e6504925fdbdfbb46c470f56f7`.
Chromium captured five marks for the standard flight study
and ten for fast flight. It switched studies in a 390 CSS pixel
touch-emulated view and selected release at frame 105. The marks are
visual references. The existing phase and seek controls still own
activation. The compact controls fit, while the review figure can fall
outside the initial portrait camera frame. Protected selection and
the narrow review framing remain open. The full Node suite passed 442
cases with two skips.

The optical timeline now fills the track through the confirmed frame and
retains a separate marker for a local drag proposal. Proyección
`f0893cba1d27e569202b68a410706892cec76f3a` is pinned with the archive SHA-512.
The candidate archive SHA-256 is
`40bf7218b58c4059d3267230f18150ead52146238e63d90b392700e64b4f9f95`.
Chromium walked through the physical door, opened the table and selected
flight frame 36. Captures retain the same frame at desktop width and
390 CSS pixels with touch emulation. The narrow panel stayed within the
viewport. The renderer's mouse and touch checks confirmed that the fill
changes only when the host confirms a value. The runtime server and pose
catalog match the prior candidate. Protected selection remains open.

An isolated Chromium on the RTX 2060 compared archive `a54512888dc6`
with `40bf7218b58c` in the same room, with the same rig and paused
frame 36. The probe verified the NVIDIA WebGL adapter and sampled
99 browser frame intervals per viewport. Both packages observed
16.7 ms p50 and 16.8 ms p95 on desktop and in 390-pixel touch
emulation. Captures show the distinct confirmed fill and remaining
track. This measures a single stationary review scene with fixture
room entry. The physical door, touchscreen hardware and protected
visitor sessions are separate checks.

On that exact archive, the situated Conversation check prepared a
speaker's local frame 37 after another actor moved the room's shared
presentation to frame 35. The admitted fixture actor observed frame 37
and wrote one note there through the native action. A different frame,
write without edit permission and reading after leaving the room were
refused. Retrying the same native action returned its original receipt.
This exercises the canonical capture and typed Holodeck path with a
loopback Conversation fixture.

The present and copy buttons bind the exact displayed pose to the
pointer press and typed action. The renderer pin is Proyección
`e9fc30ff943a5110b713f1b3c5c3a04b578430b9` with its archive SHA-512.
In packaged Chromium, the comparison clock reached 110 while clip A
held its last frame 96. The clipboard link and the native room readback
both carried frame 96 with the same rig, clip and edition. The pose
catalog and server bytes match the flight-boost package. The protected
deployment still needs selection and visitor acceptance.
The checked archive SHA-256 is
`a54512888dc6c4091d73bf6603df4e2628d5ad737e73348efb108acab8be1ddc`.
Rebuilding from the merged renderer pin produced identical bytes.

Candidate `908f26f5822562b04a6a0b98079d08e3de7761b2` integrates the
authored humanoid flight-boost study from `9b9f0e4` while preserving the
world's ground gait and flight wakes. Archive SHA-256 is
`f3aac78d62d0cecda2fa4a68cb7997d0c79e72c1ff016a8d748c1314cc59e137`.
The full suite passed 442 cases with two skips. Chromium selected cruise,
boost entry, fast flight, turn, release, return to float and contact
through the actual in-world table. It captured distinct fast flight and
return poses at frames 80 and 134. An independent own-native actor
presented frame 80, and the browser followed and read back the same
rig, clip, edition and room presentation revision 2. The generated
studies have a new edition because their shared sampler changed.
Protected selection and real visitor acceptance remain open.

Candidate `082f167a304fcdb0fbb25941b2d7ad5371b5b866` pins Proyección
`02bf284d954faf46bf0f67af526faf1adf897f82` by archive and SHA-512.
Its Holodeck archive SHA-256 is
`5a1fd5f2372d2a5f1fd73a6388ffb12c7d9dc20187582d43f80c895ccf93cf60`.
Clean dependency install, the build and 441 Node cases passed, with two
skips. The locked renderer passed the two-session Matter probe. The
protected baseline deliberately redirects the Character door to
`?taller=personajes`, as reported by the human. The candidate's exact
Chromium probe traversed the physical door, stayed in the same world
document and opened the table after retrying a failed rig download.
On the same archive a separate two-visitor run reached the shared
flight pose at frame 36 and revision 3, read the room note, retained
independent orbit, and stepped the compact touch-emulated visitor to
frame 35 while the first stayed at 37.
The protected URL continues to select the earlier archive.

The protected viewer fix can be selected independently of room work.
The exact installed archive `d2a9b89a726d2dc5766e00fdfa6701dd2f8faa8cfa6cd11832b8693d90dfa92a`
produces candidate `9571f17ffca5ed7fe2ca1915665589068cfc9ccda0ed7c64109f6af643c04b50`
by excluding `.character-studio canvas` from the world startup curtain
in `public/index.html` and updating its manifest digest. The installed
package validator accepted it and all 85 other payloads matched.
Chromium reproduced the hidden, non-interactive canvas using the
original HTML with the same assets. The corrected HTML showed Navegante
and restored pointer hits while preserving the curtain for world canvas
elements. Protected selection still belongs to Holodeck.

Candidate `81cf08f05b0d08c7e63c47b32127a4f5a92c3a39` combines the
Character branch with world revision `df402335541a2178c4c41e79d655bdfb8599f6bb`.
It retains the exhibit edition actions and the exterior cave roof and
tunnel behavior. The archive SHA-256 is
`1947c5b3d79251943805e1b76dacae713cea032cb629102fb670d39bab01def4`.
The complete Node suite passed 441 cases with two skips. Chromium
entered the table through the foyer and exercised the ground transition,
takeoff, hover, turn, landing, clip comparison and the visible web
viewer. A second fixture visitor followed frame 36, read the first
visitor's room note, and moved their camera without changing the first
visitor's view. The short touch layout displayed the same note. The
software-rendered run reached its 210-second deadline at the final
touch frame-step check, before the remaining capture and recovery cases.
A focused repeat on the same archive completed that step in touch
emulation. The second visitor moved to frame 35 while the first stayed
at 37 and the room retained the shared frame 36 at revision 3. It
rechecked the exact clip edition, room note and independent orbit.
The protected runtime still selected `d2a9b89a726d` when the human
reported a black viewer. The corrected package remains staged for
the owning Holodeck integration.

The standalone viewer now retires the world's startup curtain when it
mounts its own canvas. Before the change the package still accepted the
shared frame and note, but the world's CSS hid the visible canvas and
blocked its pointer surface. Chromium on the corrected package verified
the visible canvas and center hit, followed the humanoid flight study to
frame 36 and saved a note read back by the independent own-native actor.
The resulting screenshot shows the rig, HUD and room note together. The
browser regression now asserts the visible pointer surface. Protected
world selection and acceptance remain open.

The in-world table also exposes a native retry when the initial
character cannot load. The complete Chromium check forced a failed
Navegante download after crossing the physical foyer door, retried
from the table and reopened the controls without replacing the world
document or changing rooms. The standalone viewer also recovered the
exact pose after a forced model failure. The latest staged archive
is `8a42f0c41b06b8d740c154093053aa437fed7daf7439c7253dbe6d526b8dbeaf`.
It passed 435 Node checks with two skips. The private Home receiver
read the exact archive. The private Character candidate record now
points to the prepared owner request for `8e9c781` against
`d2a9b89a726d`. The request has not been submitted.

Candidate `2c4f220` adds the original-link model retry to the verified
arrival baseline. Archive
`c2622b55ec85e31311f19e30fb3586b877bc07fec06c5a6e9f1c44daea9dbd1c`
passed the complete staged Chromium check, including opening the
physical worktable through the foyer, independent visitor frames,
the shared note in touch layout, and exact-pose recovery after a
failed asset request or graphics startup failure. The private Home
receiver matched the immutable package. The private Character
candidate record selects the prepared request against `d2a9b89a726d`.
The request has not been submitted to the live writer.

Candidate `ad5e6a1` preserves the arrival authorization and startup
from protected release `d2a9b89a726d` and pins the published Proyección
alpha.17 package. Archive
`fb099bbfede92dd67b0aa9a082ff2594f19060cbb1c436f00d61ed1bce0ddd09`
passed 435 Node checks with two skips and the complete staged Chromium
review with two independent visitors. The private Home receiver read
the exact artifact and the owner request was prepared against that
protected predecessor. Live selection remains open.

The direct viewer now offers a keyboard-accessible retry if opening
the initial model or movement fails. It reloads the original exact pose
link and keeps the doorway available. A separate Chromium test injected
one HTTP 503 from the humanoid asset, then recovered the same rig, clip
edition and frame 36 using the retry. This fix was tested after the
archive above and is retained in source. The protected viewer and
assets were inspected separately. Both default rigs loaded when the
installed release was run locally against a fixture identity, so the
reported visitor-session failure is still unreproduced.

Candidate `bb9e4aa` preserves the installed gallery plaques from
`c024dbda2833` and the same renderer pin as `2535231`. Its archive
`3f9366114a8e3c87deb6786f159cee3d248b2325d329ba9a31ed79b1db8c4eb8`
passed the installed Home package validator and 434 Node checks with
two skips. The Chromium fixture entered the physical workshop through
the foyer and recovered the shared frame 36 and its note in a second
touch view while retaining independent local frames 37 and 35. The
private Home publication matches the current Registry digest. The
deployment receiver read the exact immutable archive and accepted its
SHA-256 and service schema. The owner request is prepared against
`c024dbda2833` with the current App audience and metadata. The owner
artifact version and prepared request are in the private receiving
record. The request has not been submitted. Protected activation and
signed-in room entry remain open.

Candidate `2535231` pins Proyección commit
`36848c1898de12aa1a008fe8ebe819e441416e82` for the range pointer fix.
The staged archive is
`90fdc0c798dd5d5c9fc111025fcb4e898609dea1e11303e99f98bf5dd476643f`.
Node 24 passed 434 checks with two skips. The staged Chromium run
opened the in-world worktable via the foyer, exercised the ground and
flight studies and 2× playback with and without looping, and preserved
local frames 37 and 35 while both visitors could read the shared pose
at frame 36. It also verified the same note in a 568 × 320 emulated
touch view and preserved a local draft through WebGL restoration.
Compared with the preceding archive, the server modules match after
normalizing the generated chunk filenames. Protected activation remains open.

Candidate `82dd882` carries the exact gallery support changes from the
protected release `de23bdf98e78`. Its staged archive is
`dca37018d4f72373810fd9ad01a34e565c43c8d02d6458307efe104d49ba3873`.
Node 24 passed 434 checks with two skips. Chromium entered from the
foyer, opened the in-world worktable, and exercised the ground and
flight studies. Two fixture visitors kept local frames 37 and 35 while
the room presentation remained at 36. The second visitor read the
shared note in a 568 × 320 emulated touch viewport. The viewer recovered
its local pose and unsent note after WebGL restoration. This archive
keeps the published alpha.16 renderer pin. The later renderer pointer
fix is independently qualified in [Proyección PR #24](https://github.com/AlterMundi/proyeccion/pull/24).
Protected activation and entry with a signed-in guest remain open.

The protected release `9281853a628a` still redirects the Character
foyer door to the standalone viewer. The candidate removes that redirect
and mounts the worktable in the room. A read-only check of the selected
receiving configuration and adopted layout confirmed four active rooms,
reciprocal Character and foyer doors at the same level, and the same
guest list for the Character room and Matter. The candidate matches the
installed release's terrain, locomotion and room art in the source diff.
The staged archive below is ready for Holodeck to select against that
release. Live activation and entry with a signed-in guest remain open.

The same staged archive opened the physical table through the foyer
door. In Chromium, a second visitor switched to an emulated 568 × 320
touch viewport while keeping local frame 35. The visitor followed the
room presentation to frame 36 and read the existing pose note. The
desktop visitor remained at local frame 37, and the shared revision
stayed fixed. The maintained browser check retains the touch capture.
Archive `d03bafbf2837335f3ad1310903ba084682bf214e9871e38f38e4c2b51cc917ab`.

The maintained tabletop check also selects 2× through the speed
control, seeks near the end by keyboard, and observes the animation
stop at frame 180 with loop off and wrap with loop on. The first
visitor remains at its local frame 37, and the room presentation
remains on frame 36. The same staged fixture completed camera, note
and graphics checks on archive
`d03bafbf2837335f3ad1310903ba084682bf214e9871e38f38e4c2b51cc917ab`.

Source `f98201d` carries the protected object-notice fix from
Holodeck release `9281853a628a`. The combined package used the same
pose catalog and passed the canonical Conversation reflow check.
Chromium found zero duplicate legacy controls among the seven checked
in the native dock and installed composer across three layouts.
Archive `d03bafbf2837335f3ad1310903ba084682bf214e9871e38f38e4c2b51cc917ab`
passed 431 Node checks with two skips. These were staged fixtures.

On the same packaged candidate, two fixture visitors opened the
in-world Character table at once. A right-mouse drag changed the second
visitor's orbit target by two radians horizontally and one vertically.
The first visitor's camera angles remained unchanged. Each local
frame and the shared presentation revision also stayed intact. The
maintained browser check captures the resulting table view. Package
`51d7c26b482435f20b94b1bb0cec1a0882adaa15531d82979bc01feba2314d01`.

Source `29b011b` incorporates the published ground gait from Holodeck
release `4d87ebe3a88d`. The compiled sampler assigns new editions to
the three generated studies. Stock clip identities and all frame limits
are unchanged. Chromium passed the doors, the flight and ground phases,
the exact held pose at frame 96, two-visitor note readback and graphics
recovery with the new catalog. Archive
`51d7c26b482435f20b94b1bb0cec1a0882adaa15531d82979bc01feba2314d01`
passed 429 Node checks with two skips. These were fixture identities.

The combined alpha.16 candidate also passed reflow with the installed
canonical Conversation shell `lock-submitted-draft-overlay-ecdee68d0610`.
One iframe retained native focus, its draft and the exact backward
selection at desktop, portrait and short landscape sizes. Typing
after reflow replaced the selected text while the avatar stayed in
place. The browser client hash matched archive
`10880344b81ef1244b588a4e817690554f8da51dfa58fdfb4853fec14821e92d`.
The check used the real canonical assets with fixture originals and
accounts.

The same maintained check alternates the ground and flight studies
on the physical table with a shared timeline. At comparison frame
110, switching to the shorter ground study holds frame 96. The
worktable action publishes the exact ground edition at frame 96,
which the independent native actor reads at the committed revision.
Re-presenting flight at frame 36 preserves the visitor note and the
independent local frames. Chromium passed these fixture checks on
archive `10880344b81ef1244b588a4e817690554f8da51dfa58fdfb4853fec14821e92d`.

Source `661afee` binds the received-pose indicator to the exact rig,
clip edition and displayed frame. Chromium showed it upon following
frame 36 and removed it when the visitor stepped locally to frame 37.
A second visitor still read the shared frame and its note. Archive
`10880344b81ef1244b588a4e817690554f8da51dfa58fdfb4853fec14821e92d`
also passed both motion studies, graphics recovery, and reciprocal
doors with staged fixture identities. The Node suite passed 426
checks with two skips.

The maintained Character check now exercises both motion studies from
the actual in-world worktable. On archive
`9dc0e9a15ee138c8b2dba7295cc563b6f6931048610a4a97820fbfde5fc9130e`,
the flight phase picker reached ground, lift, hover, turn and landing
at 0, 22, 36, 65 and 110. The ground study reached support, start, brake
and settling at 0, 17, 57 and 63. The trial captured lift, landing and
brake at the table, then reopened the shared flight pose and repeated
two-visitor notes and graphics recovery. These are staged fixture
results against the selected movement baseline.

Source `cae9939` also handles loss of a running direct-viewer WebGL
context. Chromium triggered the native loss and restoration events. The
viewer retained its navigation during the interruption and recovered
the locally selected frame 37 and unpublished note draft in the same
document. Archive
`9dc0e9a15ee138c8b2dba7295cc563b6f6931048610a4a97820fbfde5fc9130e`
also passed the startup retry, physical doors and two-visitor review.
The pose catalog is byte-identical. The Node suite passed 426 checks
with two skips. This was a staged fixture trial.

Source `d8b4706` keeps the direct pose viewer recoverable when the
initial WebGL context fails. Chromium rejected all WebGL contexts for
the first load, inspected the confirmed foyer link and focused retry,
then retried the exact flight URL and restored frame 36. The package
`b9afcba42fdc7c7adbc0d1e969aac66274807660f5418b4b5a07cc09037b8831`
also passed the physical doors and independent tabletop and note
checks. The pose catalog is unchanged. The Node suite passed 426
checks with two skips. This was a staged fixture trial.

Source `bc17d92dbbe4df285b676a8320e18f28844f23ec` carries the deployed
touch landscape map from `bf4886aafe4e` into the Character candidate.
Review archive
`0e2e9b19867a5313ee6306f81220521c15b722843871d314005ca91399b88060`
was reproduced byte for byte at source `5059589` with the published
[Proyección alpha.16](https://github.com/AlterMundi/proyeccion/releases/tag/v0.1.0-alpha.16)
archive pinned by its SHA-512 integrity. The verified download has
SHA-256 `e184e8d53533d90db9b56e752f441277698b340a2a471d5d7363cf2f84d5a7c9`.
Chromium measured 44.044 CSS px touch targets, retained map format
through rotation, followed a room destination and restored launcher
focus. The same archive passed reciprocal Character doors, delayed
note readback and independent table frames 37 and 35 with a shared
frame 36. The pose catalog matches the previous archive byte for byte.
The staged browser tests used fixture identities.

Source `bc5e70d2d562d2ddda0f4b95ef429c0bbb2d0a7a` carries the selected
arrival trail from release `e2b318f4b262` and disables note reads while the
requested shared pose loads. Chromium held the presentation request open,
observed that **Ver notas** was disabled, then released the request and
read the authored note at frame 36. The physical door, independent
table frames and situated note exchange also passed on archive
`2bda53bd2af101f6f63e4d5bdc8d697a0c6ac835aa47085733c7cc31febbdfa8`. The pose catalog
matches the prior archive byte for byte. The Node suite passed 425
checks with two skips. This is staged fixture evidence.

Nicolás confirmed that the published foyer door opens the same full-screen
viewer as `?taller=personajes`. Protected release `394ab30b12c6`
redirects there upon entering the Character room. Source `1a0c023`
adds a way from the direct viewer to the navigable room in the candidate.
Chromium clicked **Entrar al taller** from the foyer and **Abrir sala 3D**
from inside the studio, then mounted the table and completed the scoped
pose and note round trip. Archive
`7c157c3109d86b179e4a8f3b0769bcc56d10d0d2dea5caab97c4b5429e709616`
passed 425 tests with two skips. The public door still needs selection
of the candidate before an authenticated visitor can see the table there.

The same room also passed the direct in-world route on the later
`25de9871d9609122b46200f844cabc0914758452e5f28b416ee79dbbf95bacbc`
archive. Chromium activated the A2UI door in the foyer, opened the
Character table in the receiving room, used Escape to close the table
while staying in the room, and crossed the reciprocal door back. The test
also retained the direct viewer route and the browser-to-native pose and
note checks on frames 36 and 37. This is staged evidence using fixture
identities.

Candidate source `759d22f1deb25bc84929caad13451e14e47d638d` also carries
the selected offshore water code from protected release `6affd43be714`.
Archive `17f18db4017a598e8a0cebd5ef11c0cdde99ef01d31ccc5845b80500d87e41b5`
passed the same door, table and exact-pose check in Chromium. Its pose
catalog is byte-identical to the earlier keyboard HUD candidate. The
Node suite passed 425 checks with two skips. The protected water
release does not ship the Character review catalog.

The same archive also passed the two-visitor tabletop check with
independent browser contexts and distinct fixture identities. Both opened
the shared flight study at frame 36. The second visitor read the first
visitor's authored note at frame 36, then stepped to frame 35 while the
first stayed at frame 37. Holodeck still returned the original shared
pose and revision. The existing situated note round trip still passed.
This used loopback identity fixtures, with protected live review pending.

Source `64243ccd5c97ec1d0705f64315eb255d1e47b79e` exposes the exact
Character pose to its retained Conversation turn. In the staged
browser and native-port check, a paired daimon entered through the
existing room authority, read frame 37 and added a note that the
browser read on frame 37. A retry returned the same note. A wrong
frame and missing edit rights refused the write. The shared pose
stayed at frame 36. The archive
`94e903f25722891eea6d05436a1b0613dc6baf11f6729fa0ab6c4db2268ad5c0`
uses the same pose catalog as its predecessor. The suite passed
425 tests with two skips. The staged native acceptance used a fixture.

Source `5b9562bf3d8a8c96d56840e9387828a42ea71d67` preserves the selected
Character pose when Conversation opens and the physical table suspends.
The canonical machine context carries the rig, clip edition and exact
local frame after the server checks the pose catalog and room authority.
The staged browser fixture selected frame 37 while the shared
presentation remained at 36. It prepared one machine context with
frame 37. An outdated edition, revoked recipient access and an original
prepared outside the review room all failed to produce a pose context.

Archive `46c7228f8cad405c88f49e09657a07c11ac70c605a84b96d9043b175d4ee5be5`
matched all 87 payloads and retained the exact pose catalog from
`01c642c4af29`. A separate Chromium check against the installed
Conversation assets observed the submitted draft locked until its exact
receipt. The next draft survived minimizing and restoring the same
iframe. Holodeck passed 424 JavaScript tests with two skips and 49
Python bridge tests. The contextual pose test used local fixtures.
Protected Home selection and authenticated joint acceptance remain open.

Source `55e05fd1278d62af99fb5b70fc809b624e8bd4c5` carries the
protected keyboard release `394ab30b12c6` into the Character candidate.
Shift runs and Alt descends with world focus. The compact touch notice
keeps its touch-specific wording. Archive
`01c642c4af297b4ad88e9747ac33a5d14663b8d9314c369449c075d06c67fd3f`
matched all 87 payloads. Render assets and workers match the selected
protected archive, and the Character pose catalog is byte-identical
to `d7bf43032e47`.

In the canonical Conversation test, Shift+A typed uppercase A while
the avatar stayed in place and the world run state stayed off. After
minimizing, Shift engaged and released world run, and A moved the avatar.
The existing frame and draft survived. The same package passed the
browser and own-native exchange at flight frame 36. Holodeck passed
424 tests with two skips. The protected selector still needs the
Character candidate and a trial with independent authenticated visitors.

Source `c2887039b1e86ece1dfb4b6c1c6e2e0898f8bd44` carries the selected
protected package `49acf79b2a04` into the Character and alpha.15 branch.
It keeps the live cave contacts, flight boost and wakes, and the Lab
and Tower collision geometry. The Character table keeps its independent
player state. Archive
`d7bf43032e472fa595e8be8339ba2149a3f1e5f82df3a5a920808d01a777cde6`
matched all 87 payloads. Render assets and workers matched the protected
package. The combined live locomotion and animation adapter changed the
generated study fingerprints. Stock clip editions and all frame counts
were identical. Chromium reopened the new flight link at frame 78 and
reported the older study edition without applying its frame.

The candidate booted in production mode on loopback using temporary
copies of the three protected layout/access checkpoints. The local guest
fixture for an existing room grant reached Character, saw the table,
read the pose state and returned through the reciprocal door.
The uninvited fixture could not enter the foyer. The same archive passed
the canonical Conversation transition and draft check with decoded
bundle `ec0540f68b7ff42a29d525917eac5b1c58fde23b504ace7fe71be6bbcfa79410`.
The two-browser table trial checked flight phases at frames 0, 22, 36,
65 and 110, ground braking at frame 57, and flight notes across the
native and web projections. It also measured the independent browser
orbit and fixed physical table camera. Holodeck passed 424 tests with
two skips. These qualifications used
local identity fixtures. The protected selector was read as
`49acf79b2a04`, whose installed package has no Character pose catalog.

Source `4e17e82db42ad88e4c778f1257e8defeafdf8864` uses Proyección's
published alpha.15 to anchor Conversation transitions to the actual
toolbelt hit mesh. The locked HTTPS tarball and SHA-512 passed
`check:holodeck-hud -- --host-lock` with the Holodeck checkout selected.
The renderer SHA-256 is
`702c1068c144f298eec6c918024b0fe5e7c486a245ee0580fb69eadd3a043e7b`.
The packaged archive
`832a68dd6ee65cbd2f6d38cfb67827dcf9b4e13b6d1e6e8e1d894f393797e353`
matched 87 payloads. Only the browser bundle and notices changed from
`9467e8904f4e`. The exact archive passed the canonical Conversation
minimize and restore check, retained the draft and kept typing separate
from locomotion. The locked renderer passed the Matter action and
subscription exchange with two fixture identities and distinct rights.
The short-landscape Chromium trial entered Matter, selected and cut a
part with touch emulation, then reached Character through both doors
and left its table without leaving the room. The packaged Character
check received the flight-pose note in the browser. Holodeck passed
422 tests with two skips. Protected Home selection and independent
authenticated acceptance remain open.
[Published renderer](https://github.com/AlterMundi/proyeccion/releases/tag/v0.1.0-alpha.15).

Source `f5a87fc3cf4fddda6bdffdf2fdf7a65624ec410e` gives the canonical
Conversation panel priority on compact screens. The world heading resumes
when minimized, and temporary world notices do not cover the panel.
The package archive
`9467e8904f4e946ad327a50f11be5b2aed5d78d68789aff0998c7d5fd27df7fc`
matched all 87 payloads. Relative to `ebb75f57c3d3`, only the host HTML
and the browser bundle changed. Chromium checked the decoded bundle
`06be0b5001de99e41099500c24b5f3d19b4118470dcb27a642ab771834535053`,
retained one canonical frame across the exchange, kept typing separate
from movement and restored the world heading when minimized. The mic and
send controls fit at 1100 by 800, 390 by 844 with a bottom movement lane,
and 844 by 390 with a side lane. The two narrow runs used Chromium touch
emulation. The same archive also passed the packaged Character browser
and own-native check, including receipt and browser readback of a
room-scoped shoulder note on the flight pose. The suite passed 422 tests,
with two skips. Protected Home acceptance is still open.

In a separate local compatibility build, the host used the actual control
mesh rectangle from Proyección source
`743cc8b2854dca8a70ef8721788d31064e7ce4ca` for the Conversar launcher.
Chromium observed the minimize and restore animations on the assembled HUD
with the installed canonical Conversation assets. It kept the existing
iframe and draft and verified typing and world movement separately. The
trial bundle was `474a33f59689d7fd70de1a2d504dbccd684e82bf483f23a1d14596866be3fdd2`
in archive `8d2c61a3df226ea9a0870048aa70b2316ba52049f816479c90acc8e2a474ecd0`.
This compatibility build preceded the immutable alpha.15 pin.
[Renderer change](https://github.com/AlterMundi/proyeccion/pull/20).

Source `60503cff1b2ec3eee9b6e8618f2c5b514a74f395` integrates the room
boundaries and object leaders from protected release `ea2efd93199d`.
Archive `ebb75f57c3d3aa2b0161bc1533d56f7691513341f0a7a9b62693c6a872e01457`
matched all 87 payloads, including the nine compressed room-art files
from the installed manifest. The Character pose catalog stayed
byte-identical. Chromium measured the leader endpoint at the actual
Character tabletop and observed both glyph and line hide on entry.
The packaged browser check and the full two-browser study, including
native note readback, previous links, independent cameras and exit,
passed with fixture identities. Holodeck passed 422 tests with two
skips. Protected Home acceptance remains open.

The same archive served browser bundle
`5f4c0c131941b4e808502887902b4f198fe595c382bb3f31bcf9b4b0739c1c97`
in `tools/browser-shared-conversation-check.mjs` with
`HOLODECK_STAGE` set. An isolated Chromium loaded the installed
canonical Conversation assets from `holodeck-microphone-overlay-b1d2fd0b`
in a cross-origin frame. The A key typed one letter in the composer
with zero horizontal world movement. After minimizing, the same
key moved the avatar 0.136 world units while preparation was held.
Reopening kept one iframe and the newer draft. One accepted fixture
original carried its own file and the world situation captured at
submit, with zero position error. Four invalid context envelopes
produced no preparation. The composer, microphone and send controls
fit at 1100 by 800 and 390 by 844. The narrow capture shows the top
world status line partly behind the Conversation header. The fixture
used loopback identities and I/O. Live authenticated sharing and
physical touch acceptance remain open.

Source `acc978aff47fbae7a6080a63d2dab17f123f5187` combines the selected
inner woodland from `b086c86` with Character review. Archive
`fad627adbf5d5d7c6ce268cf47b870e626a1f340f529f0765038d397fad78231`
matched all 87 payloads and both Lab assets in protected release
`0981468421fe`. Only the terrain worker and browser bundle changed from
the previous candidate. The pose catalog was byte-identical. An exact
link from that previous archive still opened flight frame 78 in Chromium.
Two fixture browsers and the direct app actor also passed ground, flight,
comparison, note, local frame and room access checks. A second Chromium
run measured independent cameras at fixed frames. The web visitor switched
from the front to profile preset, then orbited the rig with the pointer.
The two operations changed the local rendered preview while its confirmed
shared presentation stayed identical. The other table retained ground
frame 57 and its world camera transform within 0.0001 per component.
Holodeck passed 422 tests with two skips. Protected Home acceptance remains
open.

Source `73735199e2d49b74e75fbc8bc1e018c3580f90ab` fingerprints the compiled
motion sampler for exact editions. Shading-only changes preserved the
fingerprint, while changes to braking input and physical water level moved
it. Archive `3e645734e929890927d0c37c166e4078782fc86996f6b4eb0f935c07e0d8320b`
matched 87 payloads and changed only the browser bundle and pose catalog
from the woodland candidate. Two Chromium fixture visitors and an own-native
fixture matched the new editions on the ground and flight studies and
exchanged a note. Holodeck passed 421 tests with two skips. Candidate
links using the retired fingerprint remain tied to their corresponding
build. Protected Home acceptance remains open.

Source `5787cf46860202953803fc43514b5bcb7cc086a5` carries the meadow and
woodland from the protected `251ab9f928e8` package into the Character
candidate. Archive `256e73466a9d45c0d415ff81abeede189792eb7f14174ddf9fec872260162edc`
matched all 87 payloads and both protected Lab assets. On this archive,
a direct own-native fixture presented flight frame 22. A separately
identified HTTP session read the exact same revision, and each actor's
note was visible through both paths. Room scope, stale edits and
restart persistence passed. Holodeck passed 420 tests with two skips.
A combined Chromium session then verified the direct-to-projection exchange
on the same archive. The own-native actor read the pose shown at the
worktable and presented flight frame 36 with the current edition and
revision. The web visitor followed to that confirmed presentation and
wrote a note read back directly with its human fixture attribution. The
other physical table retained its local ground frame 57. Leaving the room
denied the native read. Both browsers also passed the ground and flight
sequence, comparison, draft recovery and exit checks. The loopback
fixture used assigned identities. In a second run, a touch-emulated
visitor entered from Matter, selected the ground release through the paged
menu and retained frame 58 across rotation. The visitor started and paused
playback with touchscreen events and published the held frame 61 directly
from the compact HUD at 568 × 280. An independently identified desktop
browser followed the same edition and revision 1. The table kept its pose
and Escape left the visitor in the room. Protected Home acceptance remains
open.

Source `0beebcb4e062df3cb7d800adf01449f8f06ad309` combines Character
review with the protected world label and keyboard work from `5e63550`.
Archive `e23a54cb8789addfba5b622502afefcc2f7be7388b0d295ffc7b56ea844639c8`
matched all 87 payloads. Both compressed Lab assets match the installed
`9bfd9248797b` manifest. One desktop Chromium visitor opened all four
Lab panels with E from their corresponding world labels. A focused text
field received E as text. Returning through the foyer removed access to
the Lab art. In Character Design, E opened the table from its own label
anchor. Escape left the table and kept the room active. No instrument
starts were sent. Holodeck passed 417 tests with two skips. The shared
world with two authenticated Character visitors remains unverified.

Source `406955ff08ad29b8054ecb42f9980e776a58bdfc` recovers an open
Character review after the visitor leaves the room. Archive
`c047820183b0d7d18f70cb74ef7658e16f7dccf3f95d6acacce4079fcf71d038`
matched all 87 payloads and changed only the browser bundle from the Shaper
candidate. A separate Chromium visitor left the room with a note on ground
frame 57. The server rejected its submission with 403. The viewer removed
cached notes and shared actions, kept preview and copy, and saved nothing
locally. Returning to the room and explicitly retrying used the same
submission on frame 57 and stored one note. The same fixture passed flight,
comparison and draft recovery. Holodeck passed 417 tests with two skips.

The protected world has since selected `9bfd9248797b` from `5e63550`.
The next receiving build needs to retain the new Lab labels and existing
E precedence alongside the Character table anchor. The protected selection
still lacks the Character pose catalog.

Source `021a19faa66ca120556f0ac9eea30f3cd78f19d7` combines Character
Design with the selected Shaper revision `284c3d0`. Archive
`72ea53b4de543e2563807f30d467def1977a60a937b13905040c119c168a4b93`
matched all 87 payloads, including both compressed Lab assets from the
protected release `edb3654520af`. In loopback Chromium the active Shaper
station opened the focused body card and Instrumento view without starting
the instrument or writing device state. The same visitor closed the
panel, returned via the foyer, selected ground frame 57 in the Character
table and left the table inside the room.

The keyboard probe reproduced the same stationary stair landing with the
exact protected archive and with the combined package on SwiftShader.
Both recorded the W/S movement direction in the input manager while the
controller reported no active controls. The fixture positioned the avatar
near the station after observing that behavior. The protected predecessor
has separate hardware evidence for stair and collision. Holodeck passed
417 tests with two skips. Authentic shared Character review remains open.

Source `1a7546680e81fd8698ea60d0e669fb000d644590` gives the desktop web
HUD room for the full pose and note labels. Archive
`fc7ae738b86348b179099ed0f7966a24087fba583d2666f293f12a05f926951b`
matched all 87 payloads. Only the browser bundle changed from the combined
Lab candidate. At 1200 × 800 Chromium painted the full text of all five
pose and note actions. The two fixture browsers also passed the exact
ground and flight frame, held comparison, draft recovery and access
checks. Holodeck passed 417 tests with two skips.

Source `4a2173ddd6588506c115dfc796c6bb365c0b5b51` adds the live humanoid
ground transition to the Character worktable and web studio. The candidate
archive `ba17d1dd30629d5ac241d68a1ccf7dab4095a7d7342d5ca846dc899fb558f9a0`
matched all 87 payloads. Desktop Chromium selected support, stride start,
release and settled frames 0, 17, 57 and 63 in the room. It published
frame 57 and a separate browser identity reopened the matching clip,
edition and frame on the web. The same run exercised flight frames 0, 22,
36, 65 and 110, comparison, shared notes and room access recovery. Holodeck
passed 417 tests with two skips.

The same archive passed the 568 × 280 Chromium touch check. Starting from
Matter, the visitor used the room doors, entered the Character table,
paged the phase menu without committing its previews, tapped **Soltar el
paso** at frame 57 and advanced to 58. Rotating to portrait and back
retained the selected frame and room. Both browser runs used fixture
identities.

Source `0963092b739a75ad136e62c9ff007e29f354727b` brings the Character
candidate onto the selected Guitar worktop and Laboratory controls from
`16911a6`. Archive
`a87de1ab73c2fe1f590fd43fa0cd92f004686ebd8e1f8d7c53eff948553d9849`
matched all 87 payloads. Both compressed Lab assets match protected
release `0bbaf60eb737` byte for byte. In one loopback Chromium session,
the Guitar station opened the focused card, read simulated stopped and
ready states, and closed at the same avatar position. The fixture
positioned the visitor near the worktop because the scripted stair
keystrokes did not move the avatar on this runner. With no instrument
starts, the visitor returned through the foyer, opened the Character
table, selected ground frame 57 and exited the table into the same room.
Holodeck passed 417 tests with two skips. The protected room test with two
Home identities remains open.

Source `c28bf4c896932722e9289f5f820637262259a5bb` locks Holodeck to the published Proyección alpha.14
archive instead of the optical branch source archive. The release
has SHA-256 `19e8824178997111b7223776f33befc989ca91051efb22ab19f856b5432e1e70`.
All installed Proyección source files matched the previous pin.
The combined archive
`f662e8336f3972e098a750c13430501fa29488ce8c9af04c4485fc5520b7a906`
matched all 87 payloads. Only the package version in the third-party
notices changed from `beff1cc`; browser, server and art bytes matched.
The independent host-lock probe downloaded and installed the release,
found one Three.js instance and passed the rendered HUD, pointer,
teardown and two-session Matter checks. Holodeck passed 416 tests
with two skips.

Source `beff1ccde88dd966ba1f3ba46e2f590e9349d594` brings the combined
candidate onto the selected Harmonic Lab floor from `d26bd46`. The
archive `d8c2d5efe63b45039bb56d6a48aa97cfea4cc4410f07936a78be7bfe6efb9f3d`
matched all 87 payloads. Both Lab assets matched the installed
`179364d0f9fc` manifest. At 568 × 320 and 568 × 280, the loopback
Chromium fixture repeated Matter inspection, moved through the foyer
into Character Design and checked the full playback and Notes labels.
The native review checkpoint passed room access, stale revision,
shared note and restart checks. Holodeck passed 416 tests with two
skips. Protected room acceptance with two actual Home participants
remains open.

Source `6bdfc73c4c3e376c8e6e63c6ed8fff1cc460bf75` keeps the selected
Harmonic Lab from `d4a6a52` in the combined candidate. Its archive
`1f8c420c12b2d53a20a27d0b95a4d96423b2d5036a477d7d2d64305f34bd1f37`
matched all 87 payloads. The two Lab asset digests match protected
release `d7b3b73478fa`. Two separately authenticated loopback HTTP
sessions each wrote the shared Matter table and received refresh
events for every committed revision. A stale write returned 409, a
revoked edit returned 403 and the room read returned 404 after
leaving. In a separate two-browser fixture, desktop and compact-touch
visitors both entered through the live doorway and opened the Matter
table. Desktop published Alfa and the other visitor followed. Touch
published Beta while the desktop kept its local Alfa, cut 64 and camera.
**Seguir la mesa** then opened Beta for desktop. Clearing revision 3
returned the follower to an empty table, and leaving Matter removed
room read access. Both checks used fixture identities and review
geometry. Holodeck passed 416 tests with two skips. The protected
release still lacks the Character pose catalog.

Source `1c8bf3620c7d9dabc089cc002cbdda7c28a5d99e` includes the
protected world prompts from `9a7bda4` and anchors the Character
entry offer to its own worktable. Its archive
`6f637c5d89fa2cc760685b34c4a99ec448c52f42b350f9ff474c38f14e7a67fa`
matched all 87 payloads. Chromium touch opened the Character table via
the Materia route at 568 × 320 and then 568 × 280. It painted the full
section and transport labels, and the Notes actions at the short size,
while keeping the table above the active flight controls. Desktop
Chromium captured the E label over the Character table, clear of the
player, and checked that it disappeared when the table opened. The
serial two-browser check also passed the complete flight, comparison,
scope, note recovery and Escape sequence. An earlier parallel run
timed out opening the web view. Holodeck passed 416 tests with two
skips. The protected world still serves `8772912dd7ed` without the
pose catalog. The combined deployment and two authenticated visitors
still need to be verified.

Source `7ba066becd003c6a539330e26c2952de1f1ec541` combines the Character Design Room with the protected
Matter release `4e3c2d60b33c` from `565ad77`. The combined archive
`26cfce32d8a0286196ac80415cec7617ee3fb35dd23dcb197ef821cad8989a5f`
matched all 87 payloads, including both exact installed Beacon assets.
At 568 × 320 and 568 × 280 in Chromium touch emulation, Matter retained
its paged part chooser, compact tabs and separate cut and flight input
through rotation to portrait and back. One session entered Materia,
left its table, crossed both foyer doors into the Character Design Room
and opened the pose controls with no Matter tool state inherited. Escape
left the Character table while keeping the room active. The fixture
showed clipped Character tab labels at the smallest landscape scale.
The two-session desktop review repeated exact pose, notes, comparison
and Escape checks. The native review checkpoint passed its restart
test, and Holodeck passed 414 tests with two skips. The protected world
still needs to receive the combined candidate and exercise two
authenticated visitors.

Source `b2d88ca8c2c771c7b191dee6cfd8465c075351bd` pins Proyección
`1a1e29a9ab37926b9d903e94413c660d5f8c3543` and adopts its scoped
choice dismissal. The archive
`152d7b281a3bcaa156afe5be09c6c2dd4878c330e15c965e670333f010dace98`
matched all 87 payloads. Desktop Chromium closed the tabletop flight
menu with Escape and held frame 110, including a repeated keydown.
A later Escape left only the table. The short-landscape web projection
closed its overlay with Escape at frame 78, reopened it and moved to
takeoff at frame 22 while the separate visitor stayed at 78. The exact
pin passed all 20 spatial HUD tests, and Holodeck passed 412 tests with
two skips. The protected-world trial remains open.

Source `47be59ad60f3f08c89b365d6c91ee68bec79a899` separates a confirmed
outside visitor from an unconfirmed room check. Its archive
`4e09b14986d52945dceb31fa412b21f69ccc9a528cbd9e4bc57af7d9eaa63041`
matched all 87 payloads. In desktop Chromium, injected room-check
failures in the table and web projection both preserved preview and
link copying, hid note writes and offered **Comprobar acceso**. The
same sessions resumed their shared review after a successful check.
An independent outside session saved only in its local browser and on
the requested frame. The 390 × 780 touchscreen emulation repeated the
same recovery after a dropped web request. The comparison, exact note
recovery, flight checkpoints and 412 Holodeck tests passed, with two
skips in the suite. The protected release remained `76bacef3cd52`
without the pose catalog.

Source `7924d0ade02661c0e715c98ce931b3cb8c392bea` uses one 30 fps
comparison timeline across both clip durations. Its archive
`49636dbb8115b6d532d9d4e2f6443908637830a7ecc2924910cc723dcfa8e29d`
matched all 87 payloads. In the 390 × 780 Chromium touch check, the
worktable used the 21-frame jog clip as A and the 180-frame flight study
as B. At time 110, A showed its held frame 21, which the independent web
session reopened at that exact frame. Switching back to B preserved
time 110. With 2× speed and looping off, playback stopped at B's frame
180. A serial desktop run passed the same checks and the five flight
chapter checkpoints. One earlier parallel desktop run timed out waiting
for the web review button. The same build passed 412 Holodeck tests with
two skips. The independent protected-world trial remains open.

Source `7587d1f663fb35f5c6ec8af32dd8b7e025977904` keeps an unsent
note bound to the pose where writing started. Its archive
`fcb27abe80ab86820bf36497f93f358722d7d3219399c62b7e1c6d6c8abe0a5f`
matched all 87 payloads. With two isolated Chromium sessions, the
worktable presented frame 111 while the reviewer had a draft for frame
110. The reviewer followed the new pose, retained their text and saved
it on frame 110. After the server saved and the test dropped the reply,
the retry sent the same UUID and pose. Frame 110 contained one copy of
the note and frame 111 contained none. The same sequence passed with a
390 × 780 touchscreen emulation, including a switch between compact
review sections while the draft was open. The physical table captured
ground, takeoff, hover, turn and landing at frames 0, 22, 36, 65 and 110
in the loopback world. The native restart check still passed. Holodeck
passed 412 tests with two skips. The protected release still serves
`76bacef3cd52` without the pose catalog.

Source `44cfcdc3e2e40596259e16e5761588bc6728878b` combines the Character
Design Room and native pose-review port with the selected landscape HUD
from `33da64d`. It pins Proyección
`dc90aab019b73b1ecd1afe8f34404971f2cceb28` from its immutable archive,
checked against the lockfile. The combined archive
`9a6bb2e1205bda07bd2daa19659409fe10bead5ca7805c3c4d88c9988e72bf00`
matched all 87 payloads. The exact build passed the native restart and
cross-channel note checks below and the two-browser tabletop check.
Chromium at 568 × 320 checked the HUD while moving, return after touch
cancellation, real browser fullscreen enter and exit, and rotation to
portrait. Holodeck passed 412 tests with two skips. Proyección passed
all 20 spatial HUD tests at the exact pin. This combined candidate awaits
selection by the existing protected world writer and independent
Home-authenticated review in the actual room.

Source `4783082dc570` adds the optical studio controls, exact phase bookmarks,
room presentation and attributed pose notes to the selected landscape and
night-lighting base `7aa2b35`. The candidate retains the existing terrain,
HUD, rendered lighting, audio and authority routes. It uses the same
Proyección renderer pin as the installed HUD.

The reproducible archive is `556bf35ea62f` with 86 payload files. Its
desktop and touch Chromium runs used two fixture actors to reproduce a
revision-bound pose, show it from independent cameras, share a note at
the same frame and deny read and write outside the studio. The Node 24
suite passed 403 tests with two optional skips. The immutable Proyección
pin `fee3570c516dacb890160a0ff0c1f18630f65559` matched the checked-out
sources and passed all 720 renderer tests, including the Chromium
golden transcripts and spatial HUD cases.

Earlier integrated archive `8006b8cf1480` at `b1af25131d4b` qualified the
dock, map, Matter controls and Conversation surround alongside the studio.
The same archive also qualified a continuous browser journey from ground
movement and stopping into the room and an exact landing-frame link.
The ground and cross-surface evidence remains with that archive.

The previous world release was `fdc871f47841` from `bcb1606`. Its studio
candidate `f55760561eff` includes that terrain startup fix. Its 86 payloads
match archive `40cb1ccc7ddec872c5dbf46200d2844cf4e2d2cd142a2ee473b6470459add678`.
The same pinned renderer and 403 passing Holodeck tests are retained
(two optional skips). Desktop and touch Chromium reproduced the shared
pose and note with two fixture actors and independent orbit. The ground
journey registered 4.97 m of keyboard movement and a settled stop in the
world, then selected support, takeoff, hover, turn and landing in the
room with an exact pose link. The initial larger-viewport run did not
register sufficient movement. The successful 660 px run explicitly focused
the world before pressing the movement key.

The earlier 390 px capture showed clipped labels and small targets. Source
`b7fd5867aa25` now uses four compact studio sections while retaining the
current live world's terrain and overlook fixes from `064d4c0`. It pins
Proyección `ea859f16992e2c5f04f7ba733c0cac9d64769a06`, which passed 21
spatial HUD tests. Candidate archive
`a78bea6370f6e88dbeb4d274a6d35119d5df09990697a874f3b81f5d540279cb`
matches all 86 payloads and passed 404 Holodeck tests with two optional
skips. Desktop and touch Chromium replayed the two-actor review. The 390
px fixture opened Notes by touching the visible canvas, switched sections
and rotated without losing its draft, then sent the note explicitly.
The same archive replayed ground movement and stopping, room entry and
the exact landing frame. Captures cover portrait, short landscape and
desktop. Visual review confirmed complete action labels on the portrait
Notes row. Expanded menus still fit to available height.

Candidate `bcbc28c14ac3` carries the protected Matter and Harmonic Lab
passages from `1c3e309` and pins Proyección
`391a2eddcb472942ababc821ad2c2373ba1e0a57`. The renderer passed 721 tests.
Archive `cc3cd7aa015b76630fad9ed20dfc71b34b4c8a911befae212f3f6e1e3e48effc`
matches all 87 payloads, including the byte-identical live Atelier door
asset. Holodeck passed 405 tests with two skips. At 780 × 390, Chromium
touch paged to the takeoff bookmark, selected frame 22 and retained it
on rotation to portrait. A second fixture visitor remained at frame 78.
The open landscape menu stays on screen. Its panel still scales, so some
surrounding labels shorten and the visible hit targets are smaller than
in portrait.

Candidate `b4f45d5e57d1` fixes that short landscape behavior with a compact
overlay that keeps the studio controls at their existing scale. The exact
archive is `5cf79d1c7280fb41227f634c4393d34d7d1531ef32422f535798d16fb3efc80e`;
all 87 payloads matched the Chromium stage. At 780 × 390 the tabs were
byte-identical before opening the menu and after paging. A touch near the
edge of the takeoff row selected frame 22, which stayed selected at 390 ×
780. The other fixture visitor stayed at 78. The latest immutable renderer
`0ceb5602898f3b6bbfe48b61010f7f17148b3c24` passed 721 tests. The Holodeck
suite passed 405 tests with two skips. The overlay covers the lower controls
until a choice or dismissal.

The same exact archive also passed cross-surface Chromium checks for the
square and circular minimap by keyboard and touch, Matter entry and exit,
shared table writes, conditional clear and visitor-local model selection.
The Conversations fixture exercised the mounted iframe, draft retention,
focus and movement in portrait and landscape. It substituted the iframe
content. That map capture showed the world dock wrapping in portrait.

Candidate `66698cf504fa` connects the existing Proyección icon-only
presentation to the real world toolbelt. At 360 CSS px, the five standard
touch launchers occupy one row and preserve their accessible names and
existing actions. Desktop retains the labeled plates. Short landscape
centers the row when there is no doorway prompt or side Conversation lane.
The exact archive
`38e5d8ab15f6326a345b9bf159c429492b69da8173cae0518297e2e201ed15ba`
matched its 87 payloads. Chromium opened Map at the edge of its plate,
Apariencia, Video and native Activity by touch, retained focus through
rotation, and opened Map from the centered landscape dock. The desktop
keyboard route passed. The embedded Conversation fixture retained its
draft and locomotion in both orientations. Holodeck passed 405 tests
with two optional skips.

Candidate `50764fbfe82c` also draws distinct, full-size jump, ascend
and descend glyphs on the world touch controls while retaining their
accessible labels. Its archive
`2374cc0d7a8dee629ea3a3aae8c97e629449421024d189489197e88183bd6c90`
matched 87 payloads. Chromium touch at 360 × 640 observed a ground
jump, in-flight ascent and in-flight descent through independent
pointer holds. The short touch flight notice fit above the controls.
The loopback world recovered after one initial socket timeout.
Proyección `3d7bdf0ef93dd349b07e35da673b423294c97f3f` passed 721 tests,
and Holodeck passed 405 with two optional skips.

Candidate `17ef4d455ea4` ports the physical worktable from `a2be069`
onto the selected shared presentation and note contract and the live
Atelier baseline `2678e38`. Its archive
`63a09b7548ec97eda07303ee14ce3aabd10425f19c8b56665b07ae7d69815329`
matches all 87 payload files. In the actual room on a loopback fixture,
**Usar mesa** mounted the shared player with local tabletop movement. One
visitor selected landing frame 110, compared it with the swim study at the
same time and published the exact visible swim edition. A second, separate
Chromium session opened that pose in the web projection and wrote a scoped
note. The table read back its attribution. Opening the native editor paused
playback. Escape restored world control in the same room. A separate web
touch fixture retained portrait/landscape menu placement and the other
visitor's independent frame. Holodeck passed 411 tests with two skips.

Candidate `a119c1ac81e66f9dc9a6af28e7982efe31f16f41` extends the same
store to the signed own-native Holodeck world port. The archive
`b3d0b11ed143a65c3dd1e3789e8cfb81d8acf1c61d8e925dba3398d6a8120660`
matched all 87 payloads. A loopback receiving check presented flight frame 22
through the native port, confirmed the exact clip edition and presentation
revision through HTTP, and exchanged attributed notes. It rejected stale
revisions and access outside the room, honored revoked edit rights, and
restored two notes without duplication after restart. A separate two-browser
run against these same bytes repeated the table-to-web comparison and note
readback, preserved local camera and world input, and returned to the room
with Escape. Holodeck passed 412 tests with two optional skips. The protected
release observed afterward, `76bacef3cd52`, has no pose catalog. The
receiving trial with independently authenticated participants remains open.

The candidate booted on a temporary copy of three selected checkpoints from
installed release `1c78c31a2b82`. Reciprocal studio doors resolved. The room
rule admitted one configured human guest and the house owner's daimon
identity. The copy omitted Home sign-in. The protected release still needs
selection of the candidate and a two-session receiving trial.

## November 26 cave rock contacts

[Holodeck](https://compaii.dmn.homes/holodeck/) serves `49acf79b2a04`
from `e7bf7e9`. The outer rock and spire bases borrow the local soil
palette. The buried spire ring widens away from the trail. The tunnel's
collision positions are byte-identical. The same mesh still draws and
blocks each spire. The pass adds no draw call or triangle.

The controlled browsers used the retained night entry coordinates.
RTX 2060 Normal and Pi 5 Livianos showed a softer tint near the contact.
The projecting corner still reads sharply at night. The Pi samples
used identical 363 × 244 render buffers and measured 16.7 → 16.8 ms
frame p95. RTX showed 16.7 → 16.7 ms, with adaptive resolution selecting
1020 × 629 and 1200 × 740 respectively. These are short single-visitor
fixtures. The suite passed 417 checks with two skips. Receiving matched
86 files, the same audience and continuing world run (450–451), and
four access denials. Immediate rollback is `a10436594c96`.

## November 25 aerial depth, transparent shores and boost wakes

[Holodeck](https://compaii.dmn.homes/holodeck/) serves `a10436594c96`
from `9eef355`. R in exterior flight targets 25 m/s, compared with the
8 m/s ground run. A bounded particle draw emits separate human and
companion colors for continuous fast flight. Reduced-motion settings
suppress the effect. The motion solver samples intermediate capsule
positions against existing colliders before reporting the final contact.

Exterior haze accumulates with distance. The solar and particle glows
are local to their shaders. Distant water keeps screen-filtered surface
bands and sky reflection. Near shore the terrain's signed depth drives
transmission and a soft contact edge. Deep tiles retain their opaque
pass. Matched daylight views show the updated shore from above and the
existing submerged scene from below.

In controlled physical browsers, boosted speed was 25.12 m/s on RTX
2060 Normal and 25.22 m/s on Pi 5 Livianos, with both colors emitting
and frame p95 16.8 ms in both short samples. The full suite passed 417
checks with two skips. Receiving verified all 86 files and the same
world run and permissions through sequences 444–446. Only the browser
payload changed. Immediate rollback is `f647d674febf`.

A follow-up used the same package and camera at dusk on RTX 2060 Normal
and at night on Pi 5 Livianos. The dusk shore shows a gradual transition.
Night still loses much of the nearby shoreline shape and material detail,
and broad wave bands remain conspicuous across the dusk water at a
distance. Both fixtures rendered the submerged view and reproduced the
two local wake colors at 25.67 and 25.19 m/s, with short-run frame p95 of
16.7 and 16.8 ms respectively. The different clocks and graphics profiles
make these independent observations. The fixtures did not use separate
visitors. See the [background focus experiment](environment-art-revamp.md#background-depth-of-field)
for a separate candidate that keeps interface rendering sharp.

## November 25 Harmonic Lab and Listening Tower wall alignment

[Holodeck](https://compaii.dmn.homes/holodeck/) serves `f647d674febf`
from `6414e66`. Three wall planes in Harmonic Lab and three in the
Listening Tower now use the measured room-facing lining. The existing
Lab landing and Tower clerestory clearance keep their prior dimensions.
The selected Matter shell and owned room kits already tracked the generic
perimeter closely at walking height.

RTX 2060 and Pi 5 controlled clients walked into all three adjusted Lab
walls and returned to the foyer. They also entered and left the Tower
through the original Gallery route in a separate fixture. The stationary
Lab sample measured 16.8 ms p95 on both. The installation verified all
86 payloads and the existing access and world run. Only the compiled
server changed. Immediate rollback is `ea2efd93199d`.

## November 25 visible room boundaries and object leaders

[Holodeck](https://compaii.dmn.homes/holodeck/) serves `ea2efd93199d`
from `2d56daf`. The foyer and gallery perimeter use the measured
room-facing planes of the packed art. The MML cubes and cylinders reserved
for collision participate in physics without submitting visible
geometry. The nearby prompt now sits below normal standing eye height,
moves beside the avatar, and draws a fine gold leader to the object.
A separate wall between the camera and the object suppresses the prompt.

RTX 2060 and Pi 5 controlled browser trials hit all four foyer collider
planes, stopped the avatar short of the north wall, opened all four
Harmonic Lab consoles with E, and returned to the foyer from the Lab
and Materializer. Both devices also opened Character Studio from the
foyer and returned through its own link. The unit tests cover occlusion and exact leader
endpoints. The suite passed 415 checks with two skips. Receiving
verified all 86 files, the same access and continuing world run
through sequences 436–438. Immediate rollback is `0981468421fe`.

## November 25 woodland across the inner arc

[Holodeck](https://compaii.dmn.homes/holodeck/) serves `0981468421fe`
from `b086c86`. Six seeded inner stands add 334 rooted conifers.
One opaque canopy batch uses the sky's daylight palette at range.
The same roots become detailed trees with trunk colliders up close.
The terrain worker uses the same footprint for the forest floor.

The west overlook and near-grove daylight views show the new canopy on
RTX 2060 Normal and Raspberry Pi 5 Livianos. The two fixed overlook
headings held p95 at 16.7–16.8 ms with one additional draw and 6,680
triangles. The final near-grove shot used adaptive resolution on RTX.
These were controlled browser views. The suite passed 415 checks.
The live client and terrain worker matched, access and world sequence
435 were preserved, and `251ab9f928e8` is the immediate rollback.

## November 25 evergreen woodland along the arrival meadow

[Holodeck](https://compaii.dmn.homes/holodeck/) serves `251ab9f928e8`
from `ebc4140`. The arrival meadow and southern ridge now share a
woodland field for 883 deterministic evergreens, darker forest floor
and thinner grass. Both profiles use the same roots and nearby trunk
colliders. Three opaque canopy meshes change detail with distance.
The outer route and cave entrance keep their existing terrain.

Daylight captures at four fixed views and an 11 m walk at the forest
edge held p95 at 16.7–16.8 ms on RTX 2060 Normal and Pi 5 Livianos, in
the same range as the prior build. The walk added three draw calls
and about 56k–66k rendered triangles. A separate airborne hover showed
the canopy at 16.7 ms on RTX and 16.8 ms on Pi. The browser fixtures used
controlled identities. The suite passed 414 tests with two skips.
Receiving matched 86 files and preserved the existing access,
configuration and world sequence 433. Immediate rollback is
`49c78e382a09`.

## November 25 dry ridges and sheltered meadow

[Holodeck](https://compaii.dmn.homes/holodeck/) serves `49c78e382a09`
from `e93d8a0`. One periodic moisture field gives the ground and grass
the same dry or sheltered character across the torus. Terrain elevation,
shore and trail rules, and the authored banks retain their existing paths.

Matched daylight cameras at arrival, a dry ridge and a sheltered fold
held stationary p95 at 16.7–16.8 ms before and after on RTX 2060 Normal
and Raspberry Pi 5 Livianos. The suite passed 412 tests with two
skips. Receiving matched 86 files and preserved permissions, configuration
and world sequence 433. Immediate rollback is `9bfd9248797b`.

## November 25 world labels and E at Harmonic Lab worktops

[Holodeck](https://compaii.dmn.homes/holodeck/) serves `9bfd9248797b`
from `5e63550`. Each available Harmonic Lab worktop uses the shared
world-positioned label. E opens the existing panel for the current station.
Doors and the Materializer retain their existing shortcut priority. The
label hides during the panel and respects scene depth. The compact
desktop layout places the existing station controls above the label area.

The exact RTX 2060 and Pi 5 fixtures opened all four workstation panels
with E, typed E into a focused text field without opening one, returned
to the foyer and verified denial of the departed room art. The classic
interior path was also checked for keyboard opening and closing before
the compact native HUD adjustment. The suite passed 411 tests with two
skips. Only the browser payload changed. Receiving matched all 86 files,
the existing permissions and configuration, and world sequence 433.
Immediate rollback is `edb3654520af`.

## November 25 Shaper worktop and Weaver Instrumento route

[Holodeck](https://compaii.dmn.homes/holodeck/) serves `edb3654520af`
from `284c3d0`. The Shaper console opens the existing body-service card
in [Harmonic Lab](https://compaii.dmn.homes/harmonic_lab/), revision
`02ed23e92610`. Its ready interface opens the existing Instrumento tab.
The paired Legion has the exact frontend bundle `f5a270c2a337` from
Harmonic Weaver `e94db5f`, with the previous dist retained. No instrument
start was submitted during placement of its static build. The body service
was idle, so its actual runtime status and human use remain unverified.

Controlled RTX 2060 Normal and Pi 5 Livianos browsers verified the stair,
Shaper collider, selected panel, explicit ready link and Instrumento view.
They made zero start, configuration or device requests and returned to the
same avatar position. Both exited to the foyer and received 404 for the
departed room art. Stationary samples on both devices had a 16.7 ms median.
The suite passed 411 tests with two skips.

Receiving matched 86 Holodeck files, the existing access and configuration,
and world sequence 433. The two service rollbacks are Holodeck
`0bbaf60eb737` and Harmonic Lab `aab865b842c8`. Continuous movement
among all worktops and real signed-in instrument acceptance remain open.

## November 25 Guitar worktop and focused Laboratory route

[Holodeck](https://compaii.dmn.homes/holodeck/) serves `0bbaf60eb737`
from `16911a6`. The modeled Guitar worktop opens the focused Guitar card
inside the existing Laboratory window. [Harmonic Lab](https://compaii.dmn.homes/harmonic_lab/)
serves `aab865b842c8`, with the focused route from Harmonic Weaver
`4fb4462`. It retains the same selected receiver, access and separate
instrument-start control.

The controlled RTX 2060 Normal and Pi 5 Livianos browsers descended the stair,
checked the new collision, opened the Guitar card, read simulated stopped and
ready status, returned control at the same avatar position and exited to the
foyer. The fixture denied the guest request and submitted zero start requests.
Three matched Pi samples kept a 33.3 ms median and p95 around 50 ms on both
builds. The suite passed 411 tests with two skips.

Receiving matched all 86 Holodeck files, retained world sequence
433, and kept the existing access and configuration. The first
install attempt ended when Home Access hit its memory cap. The same
retained request completed after the service recovered. Immediate
rollbacks are `179364d0f9fc` for Holodeck and `87df9184488a` for the
Laboratory panel. The panel kept its three verified files, alias and
selected audience. Live instrument readiness and human acceptance
remain untested. Shaper remains an optional visual study.

## November 25 Harmonic Lab floor and return lighting

[Holodeck](https://compaii.dmn.homes/holodeck/) serves `179364d0f9fc`
from `d26bd46`. Six turquoise interference lines mark the floor near the
Beacon. Dark acoustic surfaces continue to the stairs, where the lighter
treads and lit doorway distinguish the return to the foyer. Both permission
variants use this finish and retain the existing stair and station geometry.

Controlled browsers completed the foyer–laboratory round trip on RTX 2060
Normal and Pi 5 V3D Livianos. The scoped art returned 404 after leaving.
Matched stationary frame samples retained a 16.7 ms median on both and p95
values of 16.7 and 33.4 ms respectively. Both GLBs add 768 triangles and the
full package is 102,400 bytes smaller. The Holodeck suite passed 411 tests
with two skips. Receiving matched 86 files, the existing access and
configuration, and world sequence 433. Immediate rollback is `d7b3b73478fa`.

The [next two station placements and their owning panel routes](shared-roadmap.md#harmonic-lab-as-a-playable-resonant-volume)
remain a candidate. Physical phone and participant use remain unverified.

## November 25 HIT-inspired Harmonic Lab vault

The protected [Holodeck entrance](https://compaii.dmn.homes/holodeck/)
serves `d7b3b73478fa` from `d4a6a52`. Dark acoustic surfaces and
suspended brass loops with turquoise traces frame the Beacon in both room
variants. The artwork follows the [HIT cover](https://hit.altermundi.net/tapa2.jpg);
the existing stair, benches and scoped prototype review retain their roles.

The exact fixture walked from the foyer into the chamber on RTX 2060 Normal
and Pi 5 V3D Livianos. In 90-frame stationary samples at the same pose,
the median was 16.7 ms on each, with p95 16.7 ms and 33.4 ms respectively
(versus 16.8 ms and 33.4 ms). Both exports kept four embedded images and
grew by 1,748 triangles each. The package is 143,360 bytes smaller.
The suite passed 411 tests with two skips. Protected readback matched all
86 installed files, the same access and receiving configuration, and
world sequence 433. Immediate rollback is `8772912dd7ed`.

The four-station composition remains an offline study. Guitar and Shaper
need their authenticated instrument targets in the owning panel before
their tables enter the room. Participant and phone validation remain open.

## November 25 world-anchored nearby action labels

The protected [Holodeck entrance](https://compaii.dmn.homes/holodeck/)
serves `8772912dd7ed` from `9a7bda4`. A reusable Three.js world label
shows the currently offered E action over the Materializer worktable
or the selected interior doorway. It uses the authorized nearby action as
its source and leaves the current keyboard and touch controls in place.
It adapts to the light and dark HUD palettes and uses scene depth.

The exact RTX 2060 fixture verified the label's placement, absence after
entering the table, and passage with an open Conversation draft. The
viewport regression covers off-screen anchors, depth scaling and texture
replacement. The release passed 411 tests with two skips. Protected
readback matched 86 files, protected access, receiving configuration and
world sequence 433. Immediate rollback is `4e3c2d60b33c`.

## November 25 legible Beacon plaques and the compact Matter workspace

The protected [Holodeck entrance](https://compaii.dmn.homes/holodeck/)
serves `4e3c2d60b33c` from `565ad77` and Proyección `1a1e29a`.
Harmonic Beacon, Spatializer and Weaver use solid ivory letters offset from
their dark plaques. Both authored chamber variants keep their original
triangle and material counts, and use their own matching light atlases.

The short touch-landscape Matter workspace divides controls into Model,
View and Table. Choice menus page over the existing panel. The workspace
leaves the lower touch zones clear, and Escape dismisses a choice before
exiting the workspace. The desktop layout retains the full tool set.

RTX 2060 rendered the three signs in the game and confirmed the solid
material. Pi 5 V3D tested emulated touch at 568 × 320 and 568 × 280,
including a part choice, rotation and a corte adjustment while holding
ascend. Both are controlled browser fixtures. Holodeck passed 409 tests
with two skips. Protected readback matched 86 files and the previous
access, configuration and world sequence 431. Immediate rollback is
`76bacef3cd52`. The HIT Laboratory composition is a separate draft.

## November 25 clear touch controls in landscape

The protected [Holodeck entrance](https://compaii.dmn.homes/holodeck/)
serves `76bacef3cd52` from `33da64d` and Proyección `dc90aab`.
The short landscape view uses floating bronze-rimmed movement controls
in the lower corners and a centered strip of six icons on a fullscreen
capable browser. Tools disappear while touch locomotion is engaged and
return on release. Compact touch suspends movement while Conversation is
open. The fullscreen icon invokes the existing browser action.

Pi 5 V3D tested 568 × 320 touch emulation, locomotion cancellation, actual
browser fullscreen enter and exit, and rotation back to 360 × 740.
RTX 2060 covered desktop E, the worktable and the mounted draft on crossing
a door. Holodeck passed 407 tests with two skips and Proyección passed all
20 spatial HUD tests. Protected readback matched 86 files, App and audience,
configuration and world sequence 431. Immediate rollback is `1c78c31a2b82`.
The Redmi and Telegram WebView remain unqualified. See [HUD #16](https://github.com/AlterMundi/holodeck/issues/16).

## November 25 Atelier interaction and portrait controls

The protected [Holodeck entrance](https://compaii.dmn.homes/holodeck/)
serves `1c78c31a2b82` from `2678e38`. The foyer is clear of its two
interior piers. Its reciprocal doors face visitors into each destination,
and E reaches the Matter worktable and the return doorway from desktop
world focus with Conversation open. The companion checks furniture,
keeps a grounded target during jumps, follows an indoor sprint and
uses a short light transfer when it falls behind or stalls.
The portrait touch HUD uses five named icons. The unrecognized-object
notice expires after four seconds.

The RTX 2060 fixture confirmed the Matter table and reciprocal door with
E, preserved the Conversation draft, closed Conversation from the same
launcher, showed a forced catch-up effect, and checked separation at
the Harmonic Lab stair arrival. The Pi 5 touch fixture confirmed the
portrait dock, minimap activation and transient notice before the final
landing-only adjustment. The final source passed 407 tests with two
skipped. Protected readback matched all 86 files, the earlier run, the existing
App and audience, unchanged configuration and the same sequence 431.
Immediate rollback is `b4031531fdfd`. Physical Redmi acceptance remains open.
Seat occupancy and poses remain in [seating #28](https://github.com/AlterMundi/holodeck/issues/28).

## November 25 Atelier return thresholds

The protected [Holodeck entrance](https://compaii.dmn.homes/holodeck/)
serves `b4031531fdfd` from `1c3e309`. Matter uses its baked Vestibule
plaque and a modeled inset leaf. Harmonic Lab sets the coordinated leaf,
placard and arrival at the actual stair landing. The floor-to-landing
walk and the Matter and Lab return loops passed in Normal RTX 2060 and
Livianos Pi 5 fixture browsers. Protected readback matched 86 files,
existing audience and configuration, and the same world run, with 30
entities and four nodes while the sequence advanced 424 to 426.
Immediate rollback is `b3cb2d08a6cc`.
[Interior evidence](environment-art-revamp.md#fitted-atelier-returns).

## November 25 terrain-first ground cover

The protected [Holodeck entrance](https://compaii.dmn.homes/holodeck/)
serves `b3cb2d08a6cc` from `064d4c0`. The coarse torus still allows
arrival and movement. Ground cover begins after the first atomic commit
of detailed terrain and stays mounted across subsequent tile requests.
Without a first detailed commit, the coarse scene remains usable with its
optional cover suppressed. The independent overlook landmark and its
collision stay available. Exact RTX 2060 Normal and Pi 5 Livianos
fixtures verified the delayed load. Protected readback matched all 85
payload files, the configuration, existing App and audience, and the
world run with unchanged entities and nodes as the cursor advanced from
419 to 421. Immediate rollback is `fdc871f47841` from `bcb1606`, the
first stage of the grass fix. `6a7916621c6c` retains the earlier behavior.
[Regression evidence](environment-art-revamp.md#terrain-first-ground-cover).

## November 25 softer night exposure and warm porch

The protected [Holodeck entrance](https://compaii.dmn.homes/holodeck/)
serves `6a7916621c6c` from `7aa2b35`. At night, the house and its
approach now use cooler, lower ambient light. A warm porch light marks
the existing door. RTX 2060 and Pi 5 completed the matched day/night
view and entry/return. The foyer retained its authored interior exposure.
The protected audience, world and doors matched. Rollback is `a4bfd4f17dee`.
[Measurements](environment-art-revamp.md#installed-night-lighting-at-the-atelier-threshold)

## November 25 meadow, optical HUD and animated passage

The protected [Holodeck entrance](https://compaii.dmn.homes/holodeck/)
serves `a4bfd4f17dee` from `c1deb83`. The exterior now draws
curved meadow blades, a graded earth path and shared air color across
land, water and sky. The optical HUD includes the redesigned action bar
and circular topographic minimap. Room travel shows the animated
portal and retains native reduced-motion and recovery controls.

Matched physical movement covers RTX 2060 Normal and Pi 5 Livianos;
RTX also renders the 23:10 ART fixture. Separate browser fixtures cover
touch minimap, the mounted Conversation draft and the transition after
WebGL loss. Installed inventory, protected HTTPS, audience, configuration
and native state matched, with `3fd63da1fd1d` as immediate rollback.
The larger visual objective and independent visitor feedback remain open.
[Measurements](environment-art-revamp.md#installed-landscape-hud-and-passage-pass)

## November 25 grounded companion and humanoid pose studies

The protected [Holodeck entrance](https://compaii.dmn.homes/holodeck/)
serves `3fd63da1fd1d` from `4aafe28` after exact installed-file and
authenticated HTTPS readback. Navegante has its reorganized Blender clip
library and planted runtime steps. The humanoid has revised launch,
banking, landing, water and idle poses. Its existing walk and run clips
remain selected. The Character Design Room shows flight and swim
studies from the same runtime pose adapter. Two isolated fixture
identities matched the same flight image from a revision-bound link.

On the RTX 2060 at Normal, two browser contexts completed walking,
hover, pilot projection and landing. In Pi 5 Livianos a single actor
completed walking, hover and landing. The receiving run, configuration,
App and audience were unchanged, with matching 30 entities and four
creation nodes. Rollback is `61d8ac934638`. Full swimming and slope
review by independent signed-in participants remains open. The visual
world and optical HUD candidates are separate. See
[motion qualification](character-motion.md#runtime-and-studio-qualification)
and [Character Design Room #24](https://github.com/AlterMundi/holodeck/issues/24).

## November 25 Atelier foyer and Character Design Room

The protected [Holodeck entrance](https://compaii.dmn.homes/holodeck/)
serves package `61d8ac934638` from source `95b6d13`. The restored
foyer has separate reciprocal doors to the Materializador de Materia,
Harmonic Lab and the Character Design Room. The new review view opens
original rigs and their existing clips, supports frame stepping and fixed
views, and copies revision-bound pose links. Notes stay in that browser.

The exact package passed the three interior round trips and pose reopening
in desktop Chromium. An emulated touch viewport switched to the humanoid
jog and retained a frame note. The protected receiving read matched 84
installed files, the unchanged receiving configuration, the existing App
and audience, and the same native run, 30 entities and four creation nodes.
The live exterior now advertises the foyer. The immediate rollback is
`476adaf02828`. Separate signed-in visitor and physical touch behavior,
shared pose comments and selection of the revised animation remain open.
See [Character Design Room #24](https://github.com/AlterMundi/holodeck/issues/24).

## November 25 miniature flight controls

The protected [Holodeck entrance](https://compaii.dmn.homes/holodeck/)
serves `476adaf02828` from `0c34a0b`. Tabletop flight eases acceleration
and heading. Touch can independently climb, descend and steer. The
controls move clear of the workpiece panel on a short display. Both
avatars retain their own proportions and the common hologram treatment.
[Exact browser checks](playtest-iteration.md#miniature-flight-controls)
covered desktop and emulated touch on RTX 2060 and Raspberry Pi 5.
Immediate rollback is `ec75cae97e47`. Independent authenticated visitor
and physical touchscreen testing remain open.

## November 25 inner ring overlook

The protected [Holodeck entrance](https://compaii.dmn.homes/holodeck/)
selected `ec75cae97e47` from `62855d7` for this update. The existing exterior trail
ends at a walkable limestone terrace with an oak shelter, bronze
directional inlay, bench and amber marker lights. The opening faces
the opposite arc. [Physical browser checks](playtest-iteration.md#inner-ring-overlook)
cover the walk, edge collision, exit, return and repeated views of
the same exterior at daylight and dusk. Immediate rollback is
`bd94dc35ba06`. Independent visitors remain to be verified.

## November 25 touch swimming

The protected [Holodeck entrance](https://compaii.dmn.homes/holodeck/)
selected `bd94dc35ba06` from `b183414` for this update. Touch shows **Subir** and
**Bajar** at the deep-water surface, underwater and in flight. Land
shows **Saltar**. The joystick retains its finger through the shore
transition. [Physical Chromium checks](playtest-iteration.md#touch-swimming-and-shore-release)
used touch emulation on RTX 2060 and Raspberry Pi 5. Immediate
rollback is `8a2e0d75c9b4`. Independent visitors remain to be verified.

## November 25 underwater controls and companion posture

The protected [Holodeck entrance](https://compaii.dmn.homes/holodeck/)
selected `8a2e0d75c9b4` from `0b070d9` for this update. The desktop vertical controls
follow the actual movement mode, and the companion pitches for water
using its existing rig. The exact package passed the water transition
on RTX 2060 and Pi 5. Immediate rollback is `2286ee700dc7`.
[Checks](playtest-iteration.md#underwater-controls-and-companion-posture)
cover keyboard, surfacing and the existing shared world. Touch descent
and independent authenticated views remain open.


## November 25 mapped swim crossing

The protected [Holodeck entrance](https://compaii.dmn.homes/holodeck/)
selected `2286ee700dc7` from `f52fef0` for this update. The exterior map shows the
existing spur as a solid trail and a dashed swim crossing, with shore
and overlook markers. [Exact physical evidence](playtest-iteration.md#overlook-spur-shore-and-swim-crossing)
covers RTX 2060 keyboard water entry, dive and resurfacing and Pi 5
Livianos map use. The shared world, receiving access and rollback
`a76e321eb728` were verified. A later [continuous physical crossing](playtest-iteration.md#continuous-crossing-from-shore-to-inner-overlook)
reached the dry Mirador on both devices with the same selected archive.
Independent shared acceptance remains open.


## November 25 cave wayfinding

The protected [Holodeck entrance](https://compaii.dmn.homes/holodeck/)
selected `a76e321eb728` from `63ed7c4` for this update. Four rust-coloured stone fins
identify the existing passage from the house and the exterior map marks
the original cave entrance. The full walk passed on RTX 2060.
The exact candidate also drew the landmark in Livianos on Pi 5.

[Physical and geometric evidence](playtest-iteration.md#rock-crown-and-cave-wayfinding)
covers the same silhouette and collision mesh, preserved tunnel and
receiving readback. Immediate rollback is `2a4ff7ba1da6`.


## November 25 meadow banks

The protected [Holodeck entrance](https://compaii.dmn.homes/holodeck/)
selected `2a4ff7ba1da6` from `7b1bcf1` for this update. Five rooted banks of feathered
tussocks and wildflowers bring depth to the landscape around the house.
Both graphics profiles retain the same bank locations. Normal uses finer
blades and visible movement with a reduced-motion option.

The exact bundle passed daylight, dusk and walking screens on the RTX
2060 and a Livianos screen on the Pi 5. The protected package, shared
access and live world matched. Immediate rollback is `0878bc6c67fc`.
See the [vegetation evidence](playtest-iteration.md#rooted-meadow-banks-around-the-shared-route).


## November 25 meadow material

The protected [Holodeck entrance](https://compaii.dmn.homes/holodeck/)
selected `0878bc6c67fc` from `9fc06a6` for this update. The shallow meadow beside the house
has filtered green and straw patches in both graphics profiles. The
world path and apron retain their surfaces and route. No assets were
added. [Matched physical comparisons](playtest-iteration.md#meadow-material-around-the-house)
cover RTX day and dusk and Pi 5 in Livianos. The installed files, shared
access and world run matched. Immediate rollback is `38a43c533c2e`.


## November 25 Sand3D verge

The protected [Holodeck entrance](https://compaii.dmn.homes/holodeck/)
selected `38a43c533c2e` from `46dc397` for this update. Low groups of grass, ferns and
pumice follow the sides of the existing flagstones. Normal loads the
models near the authorized house after world entry. Livianos keeps the
existing ground cover without those downloads.

[Packaged verge evidence](playtest-iteration.md#packaged-sand3d-verge-on-the-flagstone-approach)
covers the approach, Matter entry and return on Legion's RTX 2060 and
on a Raspberry Pi 5 in Livianos. The 84 installed payloads matched,
protected HTTPS served the exact new assets, and the App audience and
live world run were preserved. Immediate rollback is `7a466b1ca447`.
The real shared visit remains open.

## November 25 world controls alongside Conversation

The protected [Holodeck entrance](https://compaii.dmn.homes/holodeck/)
selected `7a466b1ca447` from `e9d23ce` for this update. The same mounted Conversation can
stay open while using world controls. A direct world click returns keyboard
focus to the scene. In flight, minimizing from the panel also returns it.
On touch with enough room, the existing movement controls and dock have
their own region below the panel in portrait or beside it in landscape.
The compact editor layout resumes when space runs out.
[Keyboard and touch evidence](shared-conversation.md#world-input-with-conversation-open)
covers the exact archive on Legion's RTX 2060.

The installed package and predecessor verified against their 80-payload
inventories. The client bundle, five avatar assets, terrain worker and
health matched over protected HTTPS. The App, audience and receiving
configuration matched and the temporary technical reader was revoked.
Native readback retained the same run, sequence 403, 30 entities and four
nodes. Twenty-two state files matched byte for byte and observation rotated
two room checkpoints. Immediate rollback is `41508709635f`; older
published recovery is `0425dd6d7c67`.

## November 25 explicit workpiece pointing

The protected [Holodeck entrance](https://compaii.dmn.homes/holodeck/)
selected `41508709635f` from `9dc9e0f` for the shared pointing release. **Señalar esta pieza** sends a
five-second cue to authorized miniature visitors following the same exact
table edition and scene. The receiving view shows a small gold mark on
the part and the pointing avatar's head turn. The checked browser package
passed both directions on Legion's RTX 2060, one controlled actor in Normal
and the other in Livianos. The [test record](playtest-iteration.md#explicit-workpiece-pointing)
distinguishes fixture actors and authenticated live visitors.

The installed 80-payload package and predecessor matched their inventories.
Protected HTTPS matched the exact client, five avatar models, terrain worker
and health with the existing App audience and expected denials. The temporary
read credential was revoked. Native readback retained the same run, sequence
403, 30 entities and four nodes. Twenty-two state files matched byte for byte
and the observations rotated two room checkpoints. Immediate rollback is
`0425dd6d7c67`; older published recovery is `8260b7fcf577`. The three
published archives total 100,341,760 bytes.

## November 25 tabletop companion attention

The protected [Holodeck entrance](https://compaii.dmn.homes/holodeck/)
selected release `0425dd6d7c67` from source `8f77817` before the shared cue update. The miniature companion
looks at a settled piece and moves gradually to a bounded position beside
it. [Normal, Livianos and reduced motion on Legion](playtest-iteration.md#looking-beside-the-selected-piece)
passed with the same mounted fixture. Independent authenticated tabletop
visits remain open.

All 80 current payloads and the installed predecessor were verified.
Protected HTTPS matched the exact client bundle, five avatar assets,
terrain worker and health. The App, audience and deployment configuration
were preserved. The temporary technical reader was revoked. The native
run retained 30 entities, four nodes and sequence 403. Twenty-two state
files matched byte for byte and observations rotated the room checkpoints.
Recovery retains `8260b7fcf577` and `326890e44863`. The three published
archives total 100,218,880 bytes. The superseded `873ae82b51f6` publication
was retired after its local archive was verified.

## November 25 humanoid mouth rigs and local microphone consumer

The protected [Holodeck entrance](https://compaii.dmn.homes/holodeck/) serves
`8260b7fcf577` from source `c3a5b84`. The four humanoid models load with a
neutral jaw and can consume a bound local microphone envelope. CompAII's
canonical Conversation now serves the [compatible producer](shared-conversation.md#local-avatar-microphone-motion)
from `b1d2fd0b` after a fenced web-only activation. Three HTTPS JavaScript
hashes matched. Native services, configuration and the World release were
preserved. The six other registered active Conversation receivers now
serve the [compatible legacy overlay](shared-conversation.md#local-avatar-microphone-motion).
Synthetic capture and a distinct fixture observer passed in the
[controlled test](playtest-iteration.md#local-microphone-animation).
Physical microphone and authenticated two-person acceptance remain open.

The deployment changed the four humanoid GLBs, their notice and the browser
bundle. All 80 installed payloads matched. Protected HTTPS returned the exact
browser bundle, four humanoid GLBs, companion GLB, terrain worker and health
response. The Home App, audience, configuration and expected denials matched.
The temporary technical reader was revoked. Native readback preserved the
same run, 30 entities, four nodes and sequence 403. Twenty-two state files
matched byte for byte. The world observations rotated the two room checkpoints.

The immediate code-only rollback is `326890e44863`. Its installed files
all match the manifest. The older compatible `873ae82b51f6` is installed
and published. The three published archives total 100,096,000 bytes. The
superseded `20726f08a3e0` publication was retired after its local archive
was verified.

## November 25 humanoid standing idle and airborne turns

The protected [Holodeck entrance](https://compaii.dmn.homes/holodeck/) serves
package `326890e44863` from source `64195e8`. Humanoids add breathing and
small glances at rest, keep the base foot and pelvis pose and fade the
gesture into movement. Airborne turns ease heading and bank in the local
radial frame. The exact archive passed 354 tests, with two optional skips.
The [RTX 2060 and separate fixture observer measurements](playtest-iteration.md#humanoid-standing-idle)
cover both graphics profiles and the reduced-motion control.

Only the browser bundle changed among the 80 payloads. Protected HTTPS returned
the exact bundle, terrain worker, avatar and health response. The existing App
resource, audience and receiving configuration matched. Native readback kept
the same world, 30 entities, four nodes and sequence 403. Twenty-two state files
were byte-identical. The two room checkpoints rotated during the observations.
Anonymous access and four protected-route denials were confirmed, and the
temporary technical reader was revoked.

`873ae82b51f6` is the immediate code-only rollback, with `20726f08a3e0`
as the compatible older recovery. Both installed trees were retained, and all
files in the immediate rollback matched its manifest. The three published
archives occupy 99,973,120 bytes. The superseded `b74aa8939953` publication
was retired after its local recovery archive was verified. The visit with two
independently authenticated people and their native Conversation return remain open.

## November 25 oriented arrival and compact HUD

The protected [Holodeck entrance](https://compaii.dmn.homes/holodeck/) serves
`873ae82b51f6` from `9dbe660`. A fresh toroidal arrival faces the permitted
house entrance. The path ends in a flagstone landing and the door prompt
moves beside the compact dock on short landscape displays. Touch layouts
can stack the prompt clear of the movement control. The earlier worktable
light and improved toroidal sky remain active.

The existing Home App and audience were verified after activation.
`20726f08a3e0` is the immediate rollback and `b74aa8939953` is the
compatible older recovery. Both are retained as exact installed trees and
published archives. The three archives total 99,973,120 bytes.
`ccb72f15ef10` was retired from the publisher after preserving its exact
local archive and confirming both retained rollback versions.

The controlled package passed 352 tests with two optional skips. The
short layout was exercised on a Raspberry Pi 5 with the same dock geometry
and in the final exact package in Chromium. Protected HTTPS verified the
exact client, terrain worker, avatar and health responses, four access
denials and refusal after revoking the temporary package reader. All
80 installed payloads matched. Native verification preserved the same
world, 30 entities, four content nodes and sequence 403. Twenty state
files were byte-identical. The two room checkpoint files rotated as the
verification saved its own observations, with no change to world content.

Production is available. The shared visit with two independently signed-in
people and native Conversation return through their actual interaction
remain to verify.

## November 25 toroidal sky and worktable lighting

The protected [Holodeck entrance](https://compaii.dmn.homes/holodeck/) served
`20726f08a3e0` from `151ef83`. It includes the filtered orbital worktable
light, cut-aware specimen shadows, and a stable integer cloud lattice.
Matched physical RTX 2060 captures at the toroidal spawn show the sky
without the former rectangular cloud boundary. Daytime lightweight and
dusk normal graphics were checked. The exact package passed 351 tests
with two optional gallery skips.

The existing Home App and audience were retained. The immediate rollback
is `b74aa8939953`, with `ccb72f15ef10` retained as compatible recovery.
The three Home archives total 99,973,120 bytes. The superseded
`52dccaadf135` publication was retired through the publisher after verifying
its exact locally retained archive and both compatible protected predecessors.

The initial activation request was interrupted by the Home access unit's
384 MiB memory limit. Its automatic restart restored the gateway and left
the prior Holodeck code selected. The original request was present in the
owner journal and absent in the runtime journal. Resubmitting that exact
request after checking memory headroom and an empty listener completed the
upgrade. All 80 installed files and the previous code digest matched.
The protected HTTPS readback verified health, exact client, avatar and
terrain worker bytes, four baseline denials and refusal after revoking the
temporary reader. All 22 sampled state files were byte-identical. The
native readback verified the run, edition, 30 entities and four nodes.
This release has technical and physical device evidence. The full route
with two distinct signed-in visitors is still open.

## November 25 viewer themes and shared avatar poses

The protected [Holodeck entrance](https://compaii.dmn.homes/holodeck/) serves
`b74aa8939953` from `6be9393`. Appearance now offers the browser-local
light and dark bases. The humanoid crouch keeps the feet planted, and peer
browsers render the supported crouch and exterior flight poses for the
current room. The same App resource, access and URL remain selected.

The existing Home writer completed selection after an unoccupied-world
sample. Immediate rollback is `ccb72f15ef10`; the compatible recovery
archive `52dccaadf135` is still retained. The three generated archives total
100,188,160 bytes. The older `883efcd70ed1` Home publication was retired after
readback of the current release, rollback and exact local original.

All 80 installed payloads match. The protected HTTPS reader verified exact
health, client, avatar and terrain-worker bytes and four boundary denials.
Native readback preserved the run, edition, 30 entities and four nodes.
The configuration and 20 of 22 inspected state files were byte-identical.
The current and previous world checkpoints were rewritten.

The exact build passed 351 tests with two optional installed-gallery checks
skipped. Two controlled browsers verified remote crouch after reload,
exterior flight and disconnect cleanup. A different actor and an additional
tab for the same actor could not submit a pose for the original tab. The
same package passed tabletop scale, translucency, flight and exact return.
These runs used fixture identities and software rendering. Signed-in
human participation and physical GPU validation remain open.

## November 25 archived light exercise and instrument HUD

The protected [Holodeck entrance](https://compaii.dmn.homes/holodeck/) serves
package `ccb72f15ef10` from `7ba7cfc`. It includes the native instrument HUD,
authored avatar flight and swim, the planted approach, and the Harmonic Lab
station. The light creation exercise is closed and its saved results remain
visible. A retained signal garden now reads as archived.

The existing Home writer completed both selections while the runtime had no
established visitor connections. The immediate rollback is the verified
Harmonic Lab package `52dccaadf135`; `883efcd70ed1` remains a retained
compatible recovery archive. The three published archives total 100,382,720
bytes. One superseded archive was removed from Home after an identical
retained local copy and both selected packages were verified.

Protected HTTPS returned the exact health, client, avatar and terrain worker.
All 80 installed payload files matched, with the top-level service manifest
as the archive's 81st file. Four protected denials matched. Native readback
preserved the run, edition, all 30 entities and all four nodes. Only the
garden's display status and instruction changed. The receiving configuration
and 18 of 22 inspected checkpoint hashes were byte-identical. Room and
avatar current/previous checkpoints were rewritten. The same App resource,
selected audience and route were used. Two controlled Chromium browsers
verified shared tabletop flight and reconnect. The retirement was also
verified in desktop and emulated touch against the exact package. Actual
signed-in human play and physical GPU acceptance for this build remain open.

## November 25 native creator release

The protected Holodeck release is `883efcd70ed1` from `2371cdc`. The selected
rollback is `8b3d41a7410a`. This package includes the Proyección fitted-text
revision, native recovery and exterior light creation, the tabletop avatar
scale and flight changes, Alt crouch, and the optional Taller worktable HUD.

The first request overlapped a Home access authority memory kill and a restart.
The receiver had no journal entry for that request, and Holodeck retained its
previous selection. The same request completed after access returned. All 80
installed files matched, the native run/edition and receiving configuration
were unchanged, and protected HTTPS returned the exact client, avatar, terrain
worker and health response. Four protected boundary denials also matched.
The exact package had passed the two-client tabletop and creator recovery
fixtures. Physical-device and human acceptance for this release remain open.

## November 25 volumetric Navegante

The protected release is `8b3d41a7410a`, from `a3f4c20`. The previous
cockpit HUD release `8c485a4c8cfe` remains the selected rollback. The new
companion was authored in Blender with solid ceramic housings, articulated
joints, a teal mantle and a separately driven jaw. Its 421,384-byte GLB
contains the nine pose clips and an in-place grounded gait. Fable 5.2 High
reviewed the design. After Opus 5.5 High's visual and movement review, the
eyes conform to the visor, the jaw pitches around the lateral axis and the
foot trajectories are solved from stance and swing targets.

The exact Node24 package passed a two-visitor controlled shared-world check.
Runtime Chromium loaded the avatar and exercised walking, airborne idle,
playback-driven jaw travel and reduced motion. Protected HTTPS returned the
exact GLB, browser bundle, terrain worker and health body, 80 installed files
matched, and the receiving configuration and world run were preserved. The
new recovery HUD and renderer dependency update remain separate receiving
work. See [appearance](native-appearance.md#blender-companion) and the
[habitation milestone](shared-roadmap.md#first-shared-habitation-iteration).

## November 25 cockpit HUD

The protected release is `8c485a4c8cfe`, built from `eddd42a` on
`release/cockpit-hud`. `1db0e674e988` remains the rollback. On a desktop with
a fine pointer, `?hud-look=cabina` projects the contextual toolbelt and room
header into two actual perspective planes, with chamfered material housings.
Touch and narrow layouts keep the flat arrangement. The app still supports
the earlier looks and the default selection is independent of the preview.
See [HUD art direction](playtest-iteration.md#hud-art-direction).

## November 25 native HUD looks

The protected release is `1db0e674e988` from `release/native-hud-looks`
(`e6e9416`). `8e6647b2b23c` remains the rollback. The existing game accepts
four opt-in HUD looks. Choose `hud-look=orbita`, `umbral`, `pulso`, or
`estratos` on the game URL. Compare the same gameplay toolbar, Matter
workbench and Conversation chrome. See the art-direction section of
[the playtest record](playtest-iteration.md#hud-art-direction).

## November 25 skeletal Navegante

The protected release is `8e6647b2b23c`, built from `b87e1ed` on the
previous selected source. `0f5b5c10a971` remains the rollback. The white
Navegante now uses an editable Blender armature and a skinned GLB with 47
joints. Its nine authored poses remain in the asset. The follower blends a
knee-and-elbow walking cycle while moving on the ground, retains its face pose
animation, and uses a separate playback-driven jaw bone.

Opus 5.5 High caught the local jaw axis, competing animation weights, missing
ground gating, and stale skin bounds. The corrected candidate passed 319 tests
with two skipped. A Chromium fixture measured 23.4 mm of downward jaw travel
at full level, opposite leg rotations while walking, and no walk swing in air.
It also exercised voice drop-off and reduced motion. These were controlled
playback levels, not a physical voice session. All 80 installed files and the
protected HTTPS GLB, browser bundle, terrain worker and health body matched.
Receiving configuration, native world run, edition and access checks remained
valid. The HUD art comparison remains a separate private review view.

## November 25 animated Navegante and exhibitions

The protected Holodeck release is `0f5b5c10a971`, built from `d3f0512`
with `b3aec1e9b89a` retained for rollback. The following companion loads
the Blender-authored Navegante blanco. Its GLB retains the nine authored
motion clips and uses the existing Conversation playback level for jaw motion.
The new exhibition picker and viewer controls use Three.js A2UI.

All 80 runtime files matched. Authenticated HTTPS returned the exact GLB,
browser bundle, terrain worker and health body. The native world run and
receiving configuration were preserved. The test suite passed 319 checks
with 2 skipped. Chromium checked visible angles, moving idle, jaw response
and reduced motion with injected levels. The exact package also passed
the catalog and retained viewer check. Full live voice timing and physical
device acceptance remain open. See [appearance](native-appearance.md#blender-companion)
and [exhibitions](playtest-iteration.md#native-exhibitions-and-visit-controls).

## November 25 native Activity

The selected Holodeck release is b3aec1e9b89a with fda64cf266b7
available for rollback. The exterior Activity launcher and its paged history
use the Three.js A2UI HUD. The authenticated hosted browser opened Activity,
read the existing API with HTTP 200 and closed the native panel with Escape.
Exact asset readback matched 79 runtime files and the native world run and
receiving configuration were preserved. Details and fallback qualification
are in the [playtest record](playtest-iteration.md#native-activity-panel).

## November 25 compact general Conversation

The protected Holodeck release is `fda64cf266b7` with `29399a048e35` retained
as rollback. The hosted panel omits the topic picker, and the ordinary title
strip measured 36 CSS pixels on desktop and emulated touch. The matched
desktop baseline measured 108 pixels, and the iframe gained 72 pixels.
The desktop fixture retained drag, resize, minimize and the current draft.
All 79 packaged runtime files, protected assets and the unchanged world run
and receiving configuration were verified. The iframe uses the canonical
general-Conversation layout from DaimonApp #1029.

## November 25 selected playtest update

Holodeck is serving 29399a048e35 after exact protected package readback.
The release adds tabletop hologram flight, movable HUD windows, the sky and
Buenos Aires solar cycle, and the animated Navegante companion. The compact
Conversation minimize glyph, corner resize grip, per-account Orbital look and
Collection rearchiving are delivered. The compatible previous package is
52ca23ac4a7e. Native world run and receiving configuration were preserved.

Two browser visitors exercised the tabletop state across entry, reload and
exit. The emulated touch check validated simultaneous movement and jump,
cancellation on map entry and ascent inside the tabletop bounds. Browser
playback-level transfer through the bound Conversation frame passed with
synthetic levels. The CompAII Conversation sender is selected at App #1026;
the complete live speech and physical device trial is still open.

The HUD theme studies and bounded Sand3D Nature comparison are available
through the [playtest plan](playtest-iteration.md#november-25-playtest-and-next-controls).
The software renderer measured the added geometry and draw calls only in the
test patch. It does not establish acceptable game-device performance.

Updated 2026-11-24. The native Holodeck goal now selects the giant continuous
toroidal terrain. The prior appearance verification is preserved below and its
remaining work is tracked in the shared roadmap. The earlier MVP objective and
accounting were preserved before editing the existing goal.

The combined orbital finish is retained in
editable Blender source and compared at the entry camera. A diagnostic GLB
export keeps the original image maps but drops procedural material variation
and the Cycles lighting and atmosphere. A separate light and albedo bake removes the obvious white artifacts in a
matched player-height comparison. The 1,262,068-byte
`matter-workshop-orbital-baked-v1` is a reversible candidate with unchanged
Collection anchors and colliders. The local fixture walked around the table,
advanced and rotated the archive, returned to the foyer and received 404 for
the scoped art afterward. Desktop and emulated touch both passed with the
lightweight profile. A two-browser trial of the exact baked package also
restored the full 197,642-triangle Support Study, shared it, kept independent
rotation, prepared an exact part reference and honored edition-specific
revocation for the affected actor. The current 34,000-triangle edition still
shared and cleared normally. The geometry bytes are retained Home originals;
browser identities, gateway decisions and the Conversation receiver were
fixtures. On the physical Raspberry Pi 5, the cleaned candidate rendered
with Broadcom V3D and passed movement, archive rotation and the doorway
round trip in lightweight mode. The 371 moving frame intervals measured
33.3 ms median and 50 ms p95. The orbital PBR predecessor recorded
33.4 ms median and 66.6 ms p95 in a matched run. The clean bake took 12.93 s
to enter cold through the test tunnel, versus 9.86 s for the predecessor.
The latest candidate starts loading the authorized room model during presence
reconnect. On the Raspberry Pi client, the model response started at 0.78 s instead of
3.67 s in the paired packaged runs. Full cold readiness still took 14.51 s
instead of 15.09 s, so room entry needs further work.
The renderer now skips hidden interior frames while connecting and loading,
then draws the destination before lifting the passage overlay. In the
instrumented run on the Raspberry Pi client, the first ready draw took 9.03 s and the next
one took 11 ms. Both desktop Chromium and emulated touch passed the packed
doorway round trip with this change.
On the physical Pi the packed lightweight candidate then reduced the
first draw from 9.18 s to 5.33 s after simplifying the two optical materials.
The fully visible passage went from 10.85 s to 7.46 s in the paired runs.
Desktop automatic kept the original physical glass and emulated touch
used the new treatment in lightweight mode. Both passed the door round trip.
On a separate physical run with the packed lightweight candidate, the archive
turned, all 24 corner samples cleared the walls and 418 moving intervals
measured 33.3 ms median and 33.4 ms p95.
The separate `matter-workshop-orbital-focused-v1` selection adds responsive
roughness and metalness to the tabletop and archive rear panel, with the
fixed-light atlas on the rest of the room. On the Raspberry Pi client it measured 33.2 ms
median and 33.4 ms p95 while moving. Its 9.69 s cold door was slower than the
last diffuse-only movement run. The desktop and touch worktable fixture both
loaded the exact focused export, shared the retained edition, selected a
part and cleared the table. The focused selection is available in builds.
Its room-style control now switches the local visitor between orbital and
amber material/light atlases without reloading the shell or shared model.
Desktop and emulated touch selected different looks on the same edition.
On the Raspberry Pi client, applying the two amber images for the first time took 1.79 s
through the test tunnel. The browser restored orbital and returned through
the door. The GLB and both atlas URLs were refused after exit.
The separate floor-splat profile now replaces only the visible floor of the
original Matter GLB in the packaged room. On the physical Pi, the regular
70,224-point fit closed the large perimeter holes in the matched view and
ran at 50.0 ms median and 66.7 ms p95 while moving. The matched mesh run
recorded 33.3 ms / 50.0 ms. Both routes retained the rotating archive and
door passage. The floor-splat profile is a trial selection.
The separate appearance viewer also passed a moving hardware check on
the Raspberry Pi client. The lightweight pure, detailed orbital pure and lightweight
hybrid took 33.4 ms, 50.0 ms and 50.0 ms respectively at the median.
The hybrid's archive turned, and the orbital view showed detailed light
and visible breakup at thin edges. This check used the comparison viewer,
while the live doorway and worktable evidence above used the baked mesh.
[Qualification details](../art/collection/appearance-study/README.md#orbital-fixed-light-bake).
These isolated comparisons preceded the room-only rollout below.

The isolated focused-room package now reads Orbital and Amber from the
same versioned look manifest. It passed independent desktop and
emulated-touch selection on a shared worktable, a browser retry after
one deliberately failed map, and room-scoped asset refusal after exit.
With Amber active, the exact package ran on the Raspberry Pi client at 33.3 ms median
and 33.4 ms p95 while moving. The camera clearance, rotating archive and
door return passed. Blender also exported independent albedo and static
irradiance on the existing UV layout, with the archive platform excluded
from the light bake. The isolated package now exposes the optional
layered orbital look on the same mesh. Increasing the bake samples
reduced mottling in the floor and replaced only the irradiance texture.
The retained albedo and GLB kept their exact hashes. On the physical Pi
the refined layers applied in 2.27 s and the walking route measured
33.3 ms median and 33.4 ms p95 with the new look active. The rotating
archive, camera clearance, door return and art refusal after exit
passed. The layered look also projects live silhouettes onto the
worktable and archive pads. The worktable mask responded to rotation,
sectioning and clear in two browser views. On the Raspberry Pi client the archive
switched between two retained representatives, with a different mask
after the half-turn. That run recorded 33.3 ms median and 50.0 ms p95
over 374 moving intervals, and passed door return and camera clearance.
The matched Blender and browser capture identifies the missing floor
reflection, soft joints and softer glazing as remaining visual gaps.
The follow-up floor treatment restores the authored deck grain and
grout and recovers the pendant reflection in the layered look. Across
two matched camera positions, the reflection shifted 122 pixels in
both Chromium and Blender. The complete packaged Pi run kept
33.3 ms median and 50.0 ms p95 while walking, turned the archive, and
returned to the foyer. The next qualified fixture adds oriented
fixture reflections to the service windows and the archive glass.
The fitted window crops moved closer to Blender from both registered
cameras. The Raspberry Pi client showed the selected model behind the glass, kept
33.3 ms median and 50.0 ms p95 over 371 moving intervals, and returned
through the door. The remaining visual differences include softness of
glazing. The archive canopy and side fill now participate in the layered
floor reflection, narrowing the difference in the selected Blender
crops. The compacted candidate archive fits the 32 MiB receiving
limit. The installed validator, Node 24 protected admission/revocation,
paired worktable and physical Pi route passed on the exact candidate.
The orbital package is now selected for Manipulación de Materia on the
existing protected entrance. The exterior continues to use the deployed
Atelier layout. See the selected receiving release below for the exact
artifact and rollback.

Nicolás's earlier shared movement, light, house and door confirmations still
count. The repaired content-exit route has been delivered. Use independent
simulated participants and devices to qualify newer releases, and report direct
observations separately.

## Foreground model qualification

The separate selected-worker fixture ran the current packaged world and
installed Conversation client through the isolated Telecodex routing
owner. An explicit selector reached one worker, which received the exact
original and machine attachment. The bridge observed its live execution
before the CLI could take the two passages and apply the missing signal.
Both Chromium views saw the shared result. The retained Conversation frame
showed one covering worker final, and only the same original recovered
the action receipt after the live proof and source lease ended. The other
browser reconnected to the completed activity. A second run used a real
Codex model to follow the scoped action offers, choose the missing mint
signal and write its own reply. Both browsers verified completion, and the
reply from the isolated owner matched the model's exact text. Pair identity,
native provider events and browser HTTP were fixtures. The production-routed
original remains a separate observation.
[Selected-worker qualification](shared-conversation.md#return-to-the-same-conversation)

The combined 23 November trial used the packaged world, the installed
Conversation web client, two Chromium participants and an isolated instance
of the actual Telecodex owner, Provider and NativeBridge. The desktop moved
while the owner was receiving the machine attachment. The exact native
turn/start packet carried the original's immutable foyer and bench reference.
An independent Codex model used that attachment, crossed two authorized
passages and filled the missing signal using the native world port. Both
browsers saw completion. The real owner projected the model's exact answer
once under the same original after the simulated app-server sent its final
event. The scoped receipt survived release, and a separate real-owner turn
could not retrieve it. This combines canonical owner and model effects in
one isolated workflow. Pair identity, browser HTTP surface and provider
event transport were fixtures. Production-routed execution and physical
device evidence remain separate.
[Combined trial](shared-conversation.md#return-to-the-same-conversation)

An actual Codex model used the scoped world CLI against the isolated two-browser
trial. It used the original's captured foyer, took two authorized passages from
outside, and chose the missing mint signal from the live garden state. Its
action and result returned the same room, revision 1 and sequence 3. A fresh
observation showed two contributors. The two browsers saw completion. The
canonical client rendered the actual model's answer once under its fixture
original, and that original recovered the receipt after release. Canonical
admission and final-event transport were simulated. A single production turn
using the actual canonical writer and native final-event return remains open.
A second local probe used the actual Telecodex owner, dashboard Provider and
Holodeck NativeBridge with a synthetic foreground identity and native peer.
It admitted once with the exact opaque source, observed working, rejected a
foreign hash and published one same-original final. These checks establish
the direct-owner path with the native event simulated.
[Trial contract](shared-conversation.md#return-to-the-same-conversation)

## Author catalog receiving evidence

The existing private Home owner adapter now verifies exact retained
resource/version pairs against the authenticated owner's current Home.
The local Nexus reader used the deployed authority and current review
tables to list five distinct CompAII editions over three pages. The existing
Holodeck pin matched. The proof refused a different actor and returned no
invented version. Nexus's browser receiver and Holodeck's package remain
selected as before. The owner used this catalog for the finished gallery
placement update. [Creator workflow](shared-roadmap.md#mmorpg-experience-and-creator-loop)

## Manipulación de Materia candidate

The Collection reader now groups the two Guitar reviews under one shelf
position and pins the edition of each readable review. The ordinary creator
identity resolved both Guitar resources, Harmonic Flow and Visor X against
the real HTTPS Home catalog and exact source manifests. The browser trial
used a separate isolated room with fixture identities and a controlled source
response. Chromium entered from the foyer, walked in from the real arrival
point, collided with the table and archive cabinet, went around the table,
and returned through the same door. The selected shelf coordinates matched
the Blender anchor. The room art endpoint refused access immediately after
leaving. The final exported shell was checked in the lightweight renderer.

The next packaged trial mounted the Blender miniatures of Guitarra,
Harmonic Flow and Visor X on their shelf anchors. Desktop and touch Chromium
opened the exact Home edition into a separate tab and returned to the same
position. Revocation in the controlled source removed the geometry, plaque
and link, and further miniature reads returned 404. The real Home viewer
routes separately returned all four exact selected versions to the
authorized creator. An anonymous read of the protected Visor X version
was denied. The two Chromium interaction trials used fixture identities and a
controlled viewer destination.

The archive candidate mounted two miniatures derived from real retained
Guitar review versions. Desktop and touch Chromium advanced the indexed
platform, opened the selected exact historical viewer link, returned to
the same place, and stepped back. Revoking only historical permission
removed the cabinet's model, plaque and action and returned 404 for the
historical miniature. The current edition remained readable. The owner
reader separately verified both exact historical manifests and viewer pages
against the real Home gateway. The interactive tests used a controlled
viewer destination and fixture identities.

The worktable candidate mounted the full retained Support Study geometry
using its actual authorized Home scene-index and scene files. The two selected
editions have 197,642 and 34,000 triangles. In the isolated desktop and touch
Chromium runs the table retained the first model when the replacement bytes
failed the checksum, then advanced to the second edition once valid bytes
were available. Avatar position, rotation of the model and the cut setting
survived the swap. The chosen part cleared when its ID disappeared from the
new scene. Leaving the table controls left the model visible, and source
revocation removed it. The source files came from the authenticated Home
owner reader. Edition switching and revocation used a controlled gateway. A separate
authorized HTTPS read decoded the current Guitarra, Support Study, Harmonic
Flow and Visor X sources with the same reader.

The shared table selection is stored with the room checkpoint. A desktop actor
shared the Support Study in Chromium and a separate touch actor saw the same
model 11.3 seconds later on the catalog refresh. Both advanced to the next saved
edition and kept independent rotations. With the subsequent authorized room
stream, the peer began its own catalog read in 496 ms and rendered the initial
197,642-triangle model in 1,001 ms in the same local Chromium fixture. Exact
edition changes from Home still use the regular refresh. Revoking only the touch actor's source
permission removed that model for the touch actor while the desktop actor still
saw it. The desktop actor then cleared the table. This test used distinct
fixture identities and two retained editions from the Home reader.

The worktable can now refer a specific scene or part to Conversation. Desktop
and touch Chromium prepared an exact part reference after the model on the table advanced
to a different Home edition. It kept the selected earlier version and part ID,
and **Quitar referencia** removed them from the next preparation. This used
verified retained Home files and a fixture Conversation receiver. The API
regression rejects an unknown part or a historical edition that the speaker
can no longer access.

The Matter room is selected in the live Atelier. The archive supports returning
an exact edition to a separate free shelf. In desktop and touch Chromium the
browser fixture opened the restored edition and removed only that historical
model after source access was revoked. The real Home owner separately confirmed
four current resources and two exact historical editions. Touch Chromium also
verified the two distinct portals and Matter round trip in an isolated copy
of the authored Atelier graph. A further desktop-and-touch fixture restored
the historical Support Study, rendered its complete 197,642 triangles for both
actors, and prepared an exact selected part in the existing Conversation
protocol. Revoking historical permission removed the model only for the
affected actor, who could still receive the current 34,000-triangle edition
when it was shared. The Conversation receiver and Home access decisions in
this two-browser test were fixtures. On 23 November Nicolás reported
using the deployed Matter room and seeing a historical item move from the
archive to a shelf. This is direct human-reported use of that restoration.
Live human Conversation delivery from the workshop remains to be observed.
In a newer isolated selected-worker trial, the native return lane received
the exact part from the real owner fixture's original. The world accepted
a scoped action and the installed client showed the matching final once.
The short landscape panel was widened after the first check clipped two
lines. The rerun showed the whole reply at 1000×700, 390×844, 375×667 and
844×430. The close control stayed reachable. Two distinct browser actors
observed the action, a third actor was denied its receipt and the original
actor recovered the completed receipt after leaving and returning. The
existing Conversation owner and native transport ran with simulated actors
and a scripted native worker.
[Room and source contract](houses.md#the-collection)

## Selected receiving release

The protected world serves `7160f636b5e2` from `36da403` with
`5dfc343f3eaf` retained for rollback. [The passage status and recovery lane](https://github.com/AlterMundi/holodeck/pull/153)
keeps travel feedback and Retry separate from the mounted Conversation
panel. A short viewport uses the browser button. The spatial retry fits the
same lane with a 44 CSS pixel minimum target.

All 103 installed files, both client encodings, health and
protected HTTPS sign-in matched. The receiving configuration, torus run and
edition were retained. Two scoped fixture visitors completed the Matter
exit in the physical Raspberry Pi 5 Normal trial. One visitor retried a
server-committed move through the visible recovery control with a single
travel POST after Tab retained focus on Retry. Livianos completed its
physical receiving check. An isolated
Chromium fixture kept the same Conversation frame, focus and draft through
arrival with a simulated keyboard inset. Independent signed-in visitors
and an actual phone keyboard remain open. See [world HUD #16](https://github.com/AlterMundi/holodeck/issues/16).

### Preceding stable cinematic shading release

The protected world previously served `5dfc343f3eaf` from `ceb6508` with
`07f180be988e` retained for rollback. [Stable cinematic shading](https://github.com/AlterMundi/holodeck/pull/151)
keeps the Normal composite's indirect shadows and dither stable at rest.
All 103 installed files, both client encodings, health and
the protected HTTPS sign-in matched. The receiving configuration, torus
run and edition were retained.

At the archive in Matter, the physical Pi 5 Normal test changed
71 of 71 consecutive fixed-view intervals before
the correction and 0 of 71 afterwards. Freezing
only the old sampling phase reproduced the stable image and unfreezing
restored the variation. Livianos also stayed stable. In both modes two
scoped fixture visitors entered Matter and returned to
the exterior. Independent signed-in production participants and a matched
physical desktop check remain open.

[Matched material and motion evidence](environment-art-revamp.md#stable-normal-shading-at-the-matter-archive)

### Preceding forward flight release

The protected world previously served `07f180be988e` from `19dbb09` with
`7719f04d692e` retained for rollback.
[Forward flight release](https://github.com/AlterMundi/holodeck/pull/149)
retains the pilot's last visible pitch while the torso rises into descent.
The model straightens faster near terrain. Locomotion, camera input and
network pose data retain their existing owners.

On the physical Pi 5 Livianos route, the first sampled body inclination
change after cutting forward flight went from 56.4° to
4.5°. The first samples were 33.4 ms and 33.3 ms
apart respectively. The Pi 5 Normal run first sampled a 20.2° change
over a 66.7 ms interval and continued moving after touchdown. Two distinct fixture visitors shared the same terrain
run, and the observer received the pilot's rendered flight and return.
The automated Explorer rig routes also cover 30 and 60 fps and a low
release into a running stride. Independently signed-in live feedback
remains open.

All 103 installed members, both client encodings, health and the
protected HTTPS sign-in matched. The receiving configuration, running
world and edition were verified.

### Preceding compact minimap release

The protected world previously served `7719f04d692e` from `080d572` with
`dd3b60790378` retained for rollback.
[The compact minimap](https://github.com/AlterMundi/holodeck/pull/147) fits
between the release strip and dock. The A2UI layout can replace its map
leaf while the outdoor terrain raster retains its owner and texture.
Rotation restores the focused action after the replacement has rendered.
Escape returns focus to the minimap launcher. The existing compact-HUD
policy keeps temporary notices out of the chart.

On Raspberry Pi 5 at 667 × 375, the panel's bottom edge moved from
282 to 218 CSS pixels, leaving the dock clear.
After rotation to 375 × 667, the sampled center of the baseline map
had no terrain pixels. The exact candidate retained the raster, circular
mode and keyboard focus through both rotations in Normal and Livianos.
Touch was dispatched by Chromium. Two distinct fixture visitors entered
the same game run and retained independent map formats. Physical
touchscreen and independently signed-in live feedback remain open.

All 103 installed members, both client encodings, health and the
protected HTTPS sign-in matched. The receiving configuration, running
world and edition were verified.

### Preceding settings HUD release

The protected world previously served `dd3b60790378` from `fb92c26` with
`016531a5f419` retained for rollback.
[Settings and Appearance](https://github.com/AlterMundi/holodeck/pull/145)
fit between the release indicator and tool dock. Graphics and sliders
keep their full width. In the compact panel, opening a choice preserves
the panel bounds. Closing restores focus to the opening tool.

A physical Raspberry Pi 5 rendered the exact package in Normal and
Livianos. At 667 × 375 in Livianos, the panel grew from 197 to 270 CSS
pixels wide while leaving both the status strip and tool dock visible.
Chromium dispatched touch to the spatial graphics choice and sound,
keyboard input to the turn-sensitivity slider and Escape to close.
Rotation to a 375 × 667 viewport kept the changed setting. Two distinct
fixture visitors entered the same run and kept separate sensitivity
values. Normal also exercised the light interface theme. Software
Chromium verified the fullscreen shortcut with a fine pointer. Physical
touchscreen and independently signed-in live feedback remain open.

All 103 installed members, both client encodings, health and the protected
HTTPS sign-in matched. The receiving configuration, running world and
edition were verified.

### Preceding pine crown release

The protected world previously served `016531a5f419` from `ae566a9` with
`76679319441a` retained for rollback.
[The pine crown update](https://github.com/AlterMundi/holodeck/pull/143)
uses a shared azimuth and relative crown height to shape limbs across
the near, middle and low meshes. Staggered whorls and broader needle
clusters carry the silhouette from the field into the foreground. Each
tier retains its triangle budget and the exact original tree transform.

Over 24 azimuths, untextured near-to-middle silhouette overlap increased
from 0.687 to 0.730 for regular pines and from 0.660 to 0.687 for broad
pines. The proxy excludes alpha-tested needle texture and does not imply
an invisible transition. On the exact Chromium packages, the same tree
switched from the middle tier to the near tier over a 12.66 m candidate
walk and returned to the original tier on retreat. Its root matched in
all observations. Daylight, dusk and night rendered through both packages.

The physical Pi 5 Normal route measured 50.0 ms median and 50.1 ms p95
in both packages. Livianos measured 16.7 ms median and 33.4 ms p95 in
both. The candidate rendered the crown in both graphics profiles and
the Livianos pair matched the same camera heading at both crown poses.
The Normal comparison used matching arrival and field headings for the
cadence and scene checks. A separate exact-package fixture admitted two
distinct browser visitors to the same run, where the observer received
the other visitor's 5.30 m walk. Independent signed-in participant
acceptance remains open.

All 103 installed members, both client encodings, health and the protected
HTTPS sign-in matched. The receiving configuration, running world and
edition were verified.

### Preceding arrival meadow material release

The protected world previously served `76679319441a` from `d2f959f` with
`2b7eebd7cbf8` retained for rollback.
[The meadow material](https://github.com/AlterMundi/holodeck/pull/141)
carries fresh-leaf and dry-grass tones into the ground between the existing
plant banks from the arrival trail to the pine edge. The small packed
texture has longer curved grass marks. Its pine-litter channel, texture
allocation and filtering were verified against the preceding release.

The first draft was held after the isolated Normal daylight walk had a
50.0 ms median and 83.4 ms p95. Restoring the existing fragment operations
and baking the leaf relief recovered a 50.0 ms median and 50.1 ms p95,
compared with 50.0 and 50.0 ms on the preceding package. Both final Normal
daylight runs started at 72.7 °C on Pi 5 with no active throttling flags.
The complete Livianos walk measured 16.7 ms median and 33.4 ms p95 in both
packages. The final Livianos run ended with a soft thermal flag. Exact
Chromium views of the arrival included daylight, dusk and night. The
sampled tread was pixel-identical in all three clocks, and the surrounding
field and pine-edge samples showed the changed ground color.

Two separate Chromium fixture visitors joined the same world run on the
final package. The second observed the first complete a 5.41 m keyboard
walk into the meadow. Independent signed-in participant acceptance remains
open. The receiver matched all 103 installed members, both client
encodings, health and the protected HTTPS sign-in. The live world run,
edition and receiving configuration were verified.

### Preceding night sky and water release

The protected world previously served `2b7eebd7cbf8` from `b34c581` with
`83c41006b0a0` retained for rollback. The [night sky and water
grading](https://github.com/AlterMundi/holodeck/pull/138) reduces the diffuse
Galactic band, retains bright star cores and softens clouds against the sky.
Both graphics profiles use the same celestial palette in their water
reflection. The [daylight gates](https://github.com/AlterMundi/holodeck/pull/139)
skip the new grading when its contribution is zero.

Matched Raspberry Pi 5 Normal and Livianos captures covered daylight, dusk,
night, shoreline and the sky exposure control. Camera position, draw count,
triangle count and render buffer were equal at each matching view. In the
same sky crop, mean night display luma moved from 29.39 to 8.73 in Normal
and from 33.83 to 11.40 in Livianos on the 0–255 scale. The selected
daylight sky crop remained unchanged. A separate Chromium clock sweep
rendered both sides of each grading threshold. Both profiles rendered
without shader or page errors.

The isolated matched Normal daylight walk measured a 50.0 ms median and
50.1 ms p95 in both the selected and prior package. The earlier ungated
candidate repeated a 66.8 ms p95 and stayed out of the live world. The
stationary Normal night view measured 50.1 ms p95 in both packages. The
complete Livianos walk measured 16.7 ms median and 33.4 ms p95 in both.
The longer Normal capture sequence ended with a soft thermal flag and a
66.7 ms p95 on the selected package. These samples describe the tested
views and paths. Independent signed-in participant acceptance remains open.

The 103 installed members, both browser encodings, health and the
HTTPS sign-in redirect matched. The receiving configuration and live
room run and edition were verified.

### Preceding arrival trail material release

The protected world previously served `83c41006b0a0` from `43d4826` with
`b9a42d1bafdb` retained for rollback.
[Arrival trail material #136](https://github.com/AlterMundi/holodeck/pull/136)
separates compacted earth, dusty shoulders and the grassy verge using
the existing terrain material. Matched Pi 5 Normal captures at midday,
dusk and night showed a darker tread and clearer shoulders. At night,
display luma in the sampled tread, shoulder and grass crops was 43.7,
55.2 and 28.6 on a 0–255 scale. The ten-metre Normal rerun measured a
50.0 ms median and 50.1 ms p95 in both packages with no active throttle
flags. Livianos measured a 16.7 ms median and 33.4 ms p95 in both packages.
Matched approach frames kept the same draws, triangles and buffer size
within each profile. The sampled Livianos meadow crop away from the work
was pixel-identical. The 103 installed members, both client encodings and
health matched. The receiving configuration, room run and edition and
protected sign-in were verified. Independent human acceptance remains open.

### Preceding arrival verge release

The protected world previously served `b9a42d1bafdb` from `e9e91bc` with
`4e077fceef6c` retained for rollback.
[Arrival trail verge #134](https://github.com/AlterMundi/holodeck/pull/134)
restores the authored ferns, reed grass and pumice on the shared path.
The trail mask, nearby entry clearance and public exterior footprints
govern placement. In matched Pi 5 V3D Normal views at midday, dusk and
night, the preceding package fetched three assets and placed zero
instances. This release placed fourteen at their authored scales, with
three additional draws and 12,916 additional triangles in each matched
view. The measured ten-metre walk had a 66.7 ms p95 in both packages.
Livianos walked the same segment at a 33.4 ms p95 with zero requests for
the optional models. These were controlled Chromium trials. The exact
package, both browser encodings and health matched on the receiver. The
existing protected sign-in, receiving configuration and room run and edition
were verified.

### Preceding upright flight release

The protected world previously served `4e077fceef6c` from `0cfc959` with
`620a7724ef97` retained for rollback.
[Upright vertical thrust #131](https://github.com/AlterMundi/holodeck/pull/131)
keeps the pilot's ascent pose during dedicated vertical input. In Chromium
on Pi 5 with Livianos, the prior package tilted the pilot up to 90° during
20 m of vertical ascent. With the selected package the pilot and a
separate fixture observer stayed upright during ascent, hover and descent.
The pilot still extended during forward flight and the observer saw it.
The focused tests cover vertical boost, reduced motion and the entire
camera-steered loop. All 103 installed members, both client encodings
and health matched. Receiving configuration, world run, edition and
protected sign-in were preserved. A later Pi 5 Normal repeat confirmed
upright ascent, hover and descent with the same package and a single
fixture client. Independent signed-in acceptance remains open.

### Preceding shared flight release

The protected world previously served `620a7724ef97` from `cde286f` with
`de50084dd361` retained for rollback.
[Shared flight posture #129](https://github.com/AlterMundi/holodeck/pull/129)
uses the existing flight cue and observed travel to lean a remote avatar
into its path and bank with its turn. A Pi 5 pilot and a second fixture
client completed the outdoor walk, takeoff, hover, forward flight and
landing. In the Livianos comparison the observing client's median tilt in
the second half of cruise moved from 11° to 77°. In the exact package with
a Normal pilot and Livianos observer, both reached approximately 87° in
cruise and ended upright after landing. These runs qualify pose behavior.
Independent signed-in participant acceptance remains open. All 103
installed members and both client encodings matched, and the deployment
preserved the receiving configuration, world run, edition and sign-in.

### Preceding HUD release

The protected world previously served `de50084dd361` from `7a0af2e` with
`89100baece06` retained for rollback.
[HUD no-op updates #127](https://github.com/AlterMundi/holodeck/pull/127)
removes repeated attribute and text writes in pointing, visit, play and
Atelier compatibility controls. All 103 installed members, both
served client encodings and health matched. The deployment preserved its
receiving configuration, world run, edition and protected sign-in.

Exact Pi 5 V3D Livianos traces over about 31 m showed 1,000 body
style-invalidation schedules at the two guarded owners before the change
and zero after it. Normal and Livianos uninstrumented walks kept p95
about 67 and 33 ms respectively. In a separate exact-package desktop
fixture, both visitors observed the same outer world and one saw the
other move. Independently signed-in acceptance remains open.

### Preceding Matter glazing release

The protected world previously served `89100baece06` from `e3cf7e8` with
`9a1f300b0bd4` retained for rollback.
[Matter glazing #116](https://github.com/AlterMundi/holodeck/pull/116)
filters the authored fixture reflections in the Orbital Layered finish.
The installed archive and both client encodings matched across the 103
members. Receiving configuration, world run and edition were preserved,
and anonymous HTTPS still redirects to the selected sign-in.

The exact package completed the matched room, archive, grazing and
service-window views in desktop Chromium / SwiftShader. Two separate
fixture identities entered Matter and returned to the exterior. The
second visitor rendered the archive on a physical Pi 5 V3D. The latest
Pi 5 comparison in Normal and Livianos reproduced the high-luminance
cabinet-edge transitions with the glazing color output disabled.
Earlier physical motion timing on the same shader showed matching median
and p95 in both profiles. The latest extended timing run reached 81 °C
before a comparable pair completed. Physical desktop and signed-in
participant acceptance remain open.
[Optics attribution](environment-art-revamp.md#current-package-attribution)

### Preceding avatar entry release

The protected world previously served `9a1f300b0bd4` from `98b22f0` with
`88fd679e7984` retained for rollback.
[Lazy palette sampling #109](https://github.com/AlterMundi/holodeck/pull/109)
removes the eagerly sampled palette during local rig initialization. Both
normal presence and room presence still supply the server-selected palette.
All 103 installed files, both encodings of the client, the receiving
configuration and the world run and edition matched the receiving checks.
The two tested standard avatar GLBs return 200 on the protected runtime.
The external entry still redirects anonymous visitors to the established sign-in.

The exact browser bundle used three WebGL contexts against four on the
previous bundle in both Normal and Livianos on physical Pi 5 V3D. The count
held after a walk. The matched visits had the same initial camera, pose,
Explorer rig, palette and idle-to-walk state. Two independent fixture
identities used actual Chromium browsers on software and on Pi 5 V3D.
They each rendered both rigs. The new outfit and its palette reached both
without another context, and in Normal the observer saw the peer walk.
This verifies removed render work, without measuring an overall startup
speedup. Production participants and direct phone checks remain open.

### Preceding spatial topic explorer release

The protected world previously served `88fd679e7984` from `ee89b01` with
`82a67f81c44e` retained for rollback.
[Spatial topic explorer #119](https://github.com/AlterMundi/holodeck/pull/119)
uses the existing Topics launcher, shared optical HUD, accessible choice
and actions, and an HTML fallback that keeps the selected topic.
All 103 installed archive members and both compressed and decoded client
responses matched. Receiving configuration, world run and edition were
preserved. The protected HTTPS entry redirects anonymous visitors to the
existing sign-in.

The exact package passed desktop Chromium with SwiftShader and a
physical Raspberry Pi 5 with ANGLE Broadcom V3D. The loopback fixture used
two isolated synthetic identities. In a 390 px dark touch-emulated view,
an unconfirmed topic move sent once and kept the world location. At
320 px the HTML fallback kept the selection and Escape restored launcher
focus. The light desktop view entered the authorized topic with one
request. Existing private-hall and topic-door tests also passed.
Signed-in production participants and a physical phone remain unverified.

### Preceding spatial entry release

The protected world previously served `82a67f81c44e` from `bc6690a` with
`98f9f8336b45` retained for rollback.
[Spatial entry #117](https://github.com/AlterMundi/holodeck/pull/117)
uses the shared A2UI treatment for the delayed connection and recoverable
entry panel. All 103 installed members, including the manifest, matched
the exact archive. Receiving configuration, world run and edition matched.
The protected HTTPS entry still uses shared sign-in.

The exact package passed loopback Chromium on desktop and Pi 5 Broadcom
V3D. At 320 × 480 with fractional DPR 1.25, losing the entry context moved
focus to the HTML Retry action. Restoring the context moved focus back
to the spatial action. A short viewport used the HTML controls. At DPR 2,
one touch selected lightweight graphics and the entry stayed usable.
Keyboard Retry navigated once, the area outside the glass accepted pointer
input, and successful entry released the temporary overlay. Earlier HTML,
hard WebGL failure and a blocked client exercised the DOM fallback.
These were controlled fixture visits. Direct phone and signed-in visitor
acceptance remain open.

### Preceding exterior camera release

The protected torus previously served `98f9f8336b45` from `934ab50` with
`50afaf1a3c45` retained for immediate rollback. All 103 archive members
matched the installed bytes, including the manifest. Both compressed and
decoded client responses matched. The receiving configuration, world
run and edition were preserved.

The previous browser release restored the porch position but rotated the
saved view approximately 89°. Chromium and Raspberry Pi 5 Broadcom V3D
ran the exact new package with synthetic actors. Automatic emergence
faced 0.78° from the outward path. Reload and direct URL navigation each
restored the settled saved porch view within 0.011°. A deliberately
different pitch, heading and zoom reopened within 0.017° and 0.5 mm.
The separate guest was denied entry. In a wall-constrained test, clearance
adjusted the reopened eye by 6.5 cm with the heading preserved within
0.014°. The saved URL records the rendered eye and the normal collision
probes still run. Independent signed-in participants and phone acceptance
remain open. [Saved exterior camera #114](https://github.com/AlterMundi/holodeck/pull/114)

### Preceding spatial HUD and outward return release

The protected torus previously served `50afaf1a3c45` at `dbda295` with
`70413fc15977` retained for immediate rollback. The release combines
[spatial Settings #110](https://github.com/AlterMundi/holodeck/pull/110),
[toolbelt labels #111](https://github.com/AlterMundi/holodeck/pull/111) and
[paired-house outward return #112](https://github.com/AlterMundi/holodeck/pull/112).
All 102 installed files matched the qualified inventory. The receiving
configuration, world run and edition matched the predecessor. Protected
HTTPS still redirects to shared sign-in.

On the exact release package, the synthetic visitor's automatic exit
from the paired hall faced 0.78° from the outward path. A separate
loopback visitor had no hall entrance and its direct passage was denied.
The tested 320 CSS-pixel touch viewport opened Settings, Teleport and
Map and applied the sky value through the native A2UI range. The
earlier component checks exercised the same return and compact HUD
on Raspberry Pi 5 Broadcom V3D. This release had a confirmed sideways
camera on reopening the saved return URL.

Earlier releases follow. `7afbffc91713` at `3c284ae` retained
`3c16ba534112` as its immediate compatible rollback.

The protected playtest now selects package `601108cb255e` at source
`43c39e0`. It includes Proyección PR #7 (`a8e5afc`) for display-density
text, plus the qualified Matter and world HUD changes. Its immediate
rollback is `f46d93f436be`. All 78 installed files and the protected HTTPS
health, client and terrain worker matched. The receiving configuration,
native run and edition were preserved. The remaining iteration scope is
tracked in [the playtest plan](playtest-iteration.md).

The current protected release is `f46d93f436be` at source `f975275`.
The chamber collision shell includes the ceiling. A controlled Chromium
orbit kept the camera inside Matter at full requested zoom. A strong
upward movement stopped the avatar capsule at 3.98 m under the 4.01 m
ceiling. Separate browser flight stopped at the cave roof. The protected
readback matched the package and retained `2563afe48a8d` for rollback.

The preceding protected release was `2563afe48a8d` at source `cc04977`.
Conversation keeps its canonical web page inside a movable Three.js frame.
The controlled browser verified drag, resize, the minimizing animation,
draft retention and viewport clamping. A separate controlled run verified
mouse sensitivity, a turn beyond one full revolution, the minimap and
double-Space exterior flight. The exact package and protected readback
passed with `74f574592917` retained for rollback.

The previous [protected release](https://compaii.dmn.homes/holodeck/) served the
continuous toroidal world and the Matter worktable's Proyección A2UI HUD
in package `74f574592917`, source `98a2a61`. Package `68d4eadaa3da` is its
immediate compatible rollback. The selected world has CompAII's house and
Manipulador de Materia as its only active room. Near the worktable, the
visitor explicitly enters and exits app mode in the same 3D scene.
The exact packed worktable test paired a desktop writer with a Raspberry
Pi reader using touch input. It passed confirmed sharing, independent
inspection, access denial and revocation, movement restoration, keyboard
focus restoration and the Orbital-to-Amber HUD palette change. A separate
run with both software renderers on one host logged a startup connection
timeout. The cross-device package run finished without a page error.
The same packed client requalified the exterior on the Raspberry Pi at
6.09 s for cold entry over the test tunnel. The 141 moving intervals in
lightweight mode were 16.7 ms median and 23.9 ms p95. Automatic mode was
19.8 ms median and 26.1 ms p95 over another 141 intervals.

For the first toroidal package (`68d4eadaa3da`, source `943ca63`),
`2009ff26ca7b` remains a verified historical code rollback.
All 78 installed payloads matched. Protected HTTPS served the exact packed
client and terrain worker, and reported healthy. The technical reader was
denied access to the human world entry and three room-scoped endpoints.
The native read returned the pre-deployment run and edition. Controlled
browsers completed the eight-sector circuit with 43 rendered checkpoints,
including 21 in water. Separate paired browsers qualified reconnect, the
cave, room entry and return, and Collection access. The physical Pi and
positive browser admission were qualified on the controlled receiver.
A signed-in participant's use of the production edition remains unobserved.

The preceding shared package `2009ff26ca7b` added fine material detail, Collection distance tiers and the
opaque shell infill to the selected Matter appearance. The exterior,
receiving configuration and room run were preserved. All 75 installed
payloads matched. Protected HTTPS health and exact client bytes passed,
with four scope denials outside the relevant room or actor scope.

The Raspberry Pi client qualified the same package before activation. The browser entered
cold in 9.53 s and measured 33.3 ms median and 50.0 ms p95 during 357 walking
intervals. Archive rotation, camera clearance and foyer return passed.
The desktop and emulated-touch worktable tests used controlled identities.
An authenticated human visit to the newly serving version remains a
separate observation.

## Predecessor release and appearance qualification

The preceding selected release used source
`5ec63ee`, package `d65e90d37ca9`, with `2f68982b6294` as compatible
rollback. This release applies the optional room-bound Matter appearance
selection. The continuous valley and independent house drafts remain in
their owning worktree. The deployed Atelier exterior, existing room
layout, Collection placements and representative index, avatar choices
and native-turn checkpoint were preserved. The world run, edition,
entities and nodes matched the immediate predecessor checkpoint.

Readback matched all 73 installed payloads and the protected HTTPS
health and client responses. Four scope denials passed. The actual
predecessor package booted against the same optional configuration in
the protected Node 24 fixture and served its original Matter GLB.
The exact selected package concurrently passed desktop and emulated
touch worktable use and the physical Raspberry Pi client route. The Raspberry Pi client had
33.3 ms median and 50.0 ms p95 across 382 walking intervals, confirmed
archive rotation, 24 camera checks and the foyer return. The browser
trials used controlled identities. An authenticated human visit to the
served release remains a separate observation.

A follow-up used the same package to track the pendant reflection during
a continuous sideways walk with the room and Collection models mounted.
Each sample pairs the rendered pixels with the camera position and
quaternion from that draw. The reference is the pendant center reflected
across the floor plane and projected into the actual 561 × 374 drawing
buffer. The measured position is the weighted centroid of the bright,
near-neutral pixels in that floor region.

On the physical Raspberry Pi client, all eight samples tracked the highlight across
1.86 m of lateral camera travel. It moved 78.8 px horizontally against
79.8 px predicted, with 3.2 px median absolute horizontal error and no
reversal in the sampled direction. The desktop Chromium software renderer
tracked four samples over 1.74 m, with 72.2 px observed against 73.6 px
predicted and 3.4 px median error. Both routes returned through the foyer
and verified that the scoped art became inaccessible outside the room.
A separate uninstrumented walk on the Raspberry Pi client measured 33.3 ms median and
50.0 ms p95 across 388 intervals. Capture overhead was outside that
measurement.

In the emulated touch viewport, tapping the doors and using the actual
virtual stick also completed the round trip. The visible highlight moved
in the expected direction across six samples. At the end of the walk the
projected center crossed the left edge of the 214 × 464 buffer. The visible
crop still contained the right side of the highlight, so its centroid was
not a measurement of the full highlight at those poses. These tracks
qualify the pendant reflection at specific camera poses. Whole-room
temporal stability and physical mobile fidelity still need separate
evidence.

The three appearance alternatives were then compared at those same eight
camera poses and 561 × 374 pixels. The Cycles target uses the editable
combined Blender finish and the exact camera transforms. The browser
fixture verified the composed camera for the served UV/PBR appearance,
the older live floor-splat hybrid and its identical-shell mesh control.
The learned full-room splat used the same projection in its standalone
renderer. The hybrid and its control each turned the mounted archive,
returned through the foyer and lost access to their scoped art. The
hybrid drew 46,089–48,655 floor instances at these poses from its
70,224-point asset. Replacing the floor changed mean absolute display
luma by 37.9 levels in the foreground floor crop and by 0.02 in the
sampled back-wall strip of the same shell.

| Appearance | Floor luma error | Error in frame-to-frame luma change |
| --- | ---: | ---: |
| Served layered Orbital UV/PBR | 15.59 | 5.14 |
| Learned full-room splat | 22.42 | 8.89 |
| Older mesh control of the hybrid | 25.40 | 9.44 |
| Live floor-splat hybrid | 47.45 | 11.56 |

Both columns report mean absolute differences from the Cycles floor crop
on a 0–255 scale. The second compares successive image differences at
the recorded poses. It includes brightness and highlight placement and
does not measure high-frequency shimmer. The hybrid uses a different room
finish, which is why its same-shell control is retained. The new numbers
measure the foreground floor, rather than the entire scene. Within that
crop the served finish is too dark, particularly in the reference pixels
below luma 80, where it averages 19.3 levels below Cycles. Test the floor's
diffuse shadow response before increasing specular intensity.

The Raspberry Pi client independently replayed the path in the pure-splat viewer at
66.7 ms median and 83.4 ms p95 across 90 intervals at the same buffer
dimensions, with JPEG capture outside the timed replay. This measures
camera rendering and sorting only. The previous physical interaction
measurements used the normal room runtime and locomotion.

The next Orbital candidate adds a small, bounded shadow-fill term to the
floor diffuse light through the existing room-look manifest. It fades
toward illuminated stone and shares the baked floor's grout response.
The three reflection emitters and the geometry and maps are unchanged.
The term is optional and absent in older manifests.

On the eight walking poses the floor luminance error dropped from 15.59
to 7.21 levels and the dark-pixel bias moved from −19.33 to +0.53.
The error in frame-to-frame changes improved from 5.14 to 4.73. Four
additional cameras from the sides, doorway end and worktable end used
Cycles references and a Blender ray mask for visible floor pixels.
The mask excludes the volume boundary while the color reference keeps
the authored atmosphere. The candidate improved all four views and
reduced the combined floor error from 22.60 to 12.61 levels. A stronger
test fill over-brightened shadows by 12.36 levels. The selected fill
limits that bias to +1.18 while the brightest held-out pixels still
average 15.03 levels below the reference.

The isolated 32,061,440-byte package `b9e0387b42bf` passed the physical
The door on the Raspberry Pi client, rotating archive and 24 camera-clearance checks. It took
10.10 s to enter cold through the test tunnel and measured 33.3 ms median
and 49.9 ms p95 over 396 walking intervals. The pendant reflection still
moved in the expected direction over eight samples, with a 3.6 px
median horizontal error against the geometric projection. At that comparison, the deployed
package was `d65e90d37ca9`.

The next candidate adds the warm entry light and ceiling soft return to
the view-dependent floor reflection. Their positions, orientations and
sizes come from the editable Blender scene. Ray projection of the previous
three sources found that 2,608 severely underexposed reference highlights
lay outside their main footprints. The entry and ceiling sources covered
62% and 36% of those pixels respectively at the same lobe threshold.
The five-source look improved the masked four-camera floor error from
12.61 to 10.76 and the bright-pixel bias from −15.03 to −7.59. On the
eight walking-camera poses, the foreground error was 7.15 and the error
in successive luma changes was 4.72.

The rebuilt `1a8ab781ac35` package matches the tested stage byte for byte
and retains the 32,061,440-byte archive size. The Raspberry Pi client entered cold in
9.64 s and measured 33.3 ms median and 50.0 ms p95 over 380 walking
intervals. Seven samples tracked the pendant reflection with a 3.3 px
median horizontal error. The archive turn, all 24 corner checks and
the foyer return passed. A desktop writer and emulated-touch visitor
also kept independent appearance and rotation on the shared exact
worktable edition, including the part reference, clear and actor-specific
revocation. Open connections on the served room deferred activation
during the proposed Legion trial. The current and rollback packages both
remain available.

A reverse-facing reference camera exposed a bright void through an
opening in the authored shell. In the served runtime, the ray at the
white center intersects the transparent collision surface and then
`SkyShader`, with no visible surface between them. The authoring
reference renders a solid threshold there. In the tested room
projection, the actual passage back to the foyer is on the opposite
wall. This is a visual continuity gap in the shell.

Human review on Legion confirmed the current room appearance and called
out both the granular turntable as the material benchmark and object
disappearance on approach. The old shelf client discarded representatives
beyond 5.8 m or outside the nearest three. The archive used the same
distance cutoff. The candidate keeps a geometry tier on the mounted
Collection shelves and archive, and promotes detail based on projected
screen size, proximity and a hysteresis band. It processes one shelf fetch
at a time and releases both tiers at room exit or an edition change.
Existing edition authorization, anchors and interaction distances are
unchanged. The archive's contact shadow follows the visible mesh tier.

Fable 5.2 at high effort reviewed this approach and recommended generating
source-digest-pinned far meshes offline when project representatives are
published. The current fallback derives its one-draw reduced mesh once
from the authorized representative, so already-published projects can use
it. Offline generation and the budget for other display types remain
separate from this Collection change.

The layered Orbital look restores the source material's small-scale
variation on the merged case, shelving, wall and work surfaces using
authored role IDs, meter-scale tiles and a footprint fade. The authored
albedo and normal sources supply the detail; the original lighting and
turntable textures remain intact. The two room-scoped textures total
276,969 transferred bytes. Registered close captures show a material
difference on the blue case and gray shelves, with variation by surface.
The candidate archive is 32,348,160 bytes and remains below the 32 MiB limit.

The Raspberry Pi client verified the 4,189-triangle test representative at both mounts.
Each far mesh drew 117 triangles. Approaching restored the full geometry;
backing away restored the reduced mesh with zero repeat model requests.
The final package entered cold in 9.96 s and measured 33.3 ms median and
50.0 ms p95 over 321 moving intervals. At that check, the candidate was still awaiting scoped activation.

The authored rear opening and the two corner seams now have a separate
opaque infill in the focused appearance. Blender and the room projection
read the same part dimensions and palette. The projected parts are
noncolliding, and the passage remains on the opposite wall. At the
original reverse camera, the center of the white opening measured 234.9
display luma before the change, 50.8 with the panel and 46.5 in Blender.
Both seams also darkened. The browser rays through the aperture first
hit the new opaque dressing. The browser fixture returned through the
actual foyer door and verified that the five scoped appearance maps
were unavailable outside the room.

The Raspberry Pi client verified the exact combined package with the infill, detail
tiles and Collection reductions. Cold entry took 9.53 s. The 357 walking
intervals measured 33.3 ms median and 50.0 ms p95. The reduced models,
archive turn, camera clearance and return passed. The 32,348,160-byte
archive `2009ff26ca7b` was later activated in the existing protected service.
See the selected receiving release for the exact production readback and rollback.

The same package also passed the emulated touch round trip with
actual door taps and virtual-stick input. A desktop writer and an
emulated-touch reader shared the exact worktable edition, kept
independent rotation and appearance, and verified the part reference,
clear and actor-specific revocation using controlled identities.

The preceding source `a7d556b` served package `2f68982b6294`, with
`52e35e6d6b2a` as its rollback.
Manipulación de Materia now uses the Blender pass inspired by the appearance
study. Warm fixture bounce and contact shading are embedded in the limestone
floor texture. Bulbs, windows and oak define the cool-to-warm contrast.
The exact room art is 164,006 bytes over Brotli. The isolated Chromium route
verified keyboard clearance at the worktable and cabinet. Emulated touch
verified the Matter portal, cabinet rotation, exact archived edition, restore
to shelf, retained placement and return through the same authored foyer.
At the same desktop camera and lightweight software graphics setting, the
prior release measured 167 ms median per frame and the new package 150 ms.
This single comparison does not establish physical-device performance.
Receiver readback matched 64 payloads, 20 protected HTTPS responses and
eight scope denials. Configuration, layout, Collection state, avatar choices
and native turn files matched their pre-release hashes. Main room readback
showed only participant presence events and unchanged entities and nodes.
[Player-height capture](../art/collection/player-height.jpg).

Package `52e35e6d6b2a` used source `372644a`. It included exact worktable references on their native
return lane and the short landscape Conversation adjustment. Readback matched
64 installed payloads, 20 protected HTTPS responses and eight scope denials.

Package `717ab15e74b7` used source `4e0140b`. Manipulación de Materia uses the finished Blender revision with embedded stone,
oak and limewash textures, dressed windows, cabinetry and wayfinding. The
static export reduces the unbatched design from 122 to 20 render primitives
and serves as a 103,572-byte Brotli asset. The same browser route qualified
normal and lightweight graphics, passage return, table and cabinet clearance,
and access denial after exit. The isolated touch fixture used the authored
Atelier portals and rotated and restored an exact archive edition. In the
software-rendered lightweight fixture the prior median was 133 ms per frame;
the finished model measured 150 ms, down from 167 ms unbatched. Physical
device performance remains unmeasured for this revision.

Package `17703a02cdef` used source `68dc721`. Indoor garden authors can start from a two-circle solo design or a four-circle
cooperative design through the owned native lane or the paired editor. The
live native owner drafted both presets in Taller Sensorial. The browser
fixture previewed privately, published the four-circle layout, recovered the
accepted write after a lost response, and completed the round with desktop
and touch fixture players. Existing garden saves keep their original schema.

Package `940a0b053757` used source `5e44d7f`. A visitor can carry the selected shelf model to their own worktable view
and click or tap a visible part. Desktop and emulated touch Chromium carried
an actual restored edition from the shelf, selected its full geometry and
prepared an exact part reference with the fixture Conversation receiver.
The prior package `7bec67084ea3` used source `43b3d6e` for historical
inspection and sharing. Source `75f202b` added the placement refresh stream. Receiver readback matched 64 installed payloads, 20 protected HTTPS
responses and eight scope denials, including the new stream outside room
authority. The two-browser refresh timing was measured in the isolated fixture.

Package `7581493a9cfd` was built from `e60627d` and expanded the live graph.
Atelier layout revision 4 adds Manipulación de Materia as the third foyer
passage. The five prior rooms and their grants remain in the graph. The installed
selection has three current project groups, two historical archive editions,
and six exact representative entries. The real native owner entered from the
foyer, observed the worktable and archive, and returned to its starting place.
Readback matched 64 installed payloads, 20 protected HTTPS responses and
seven expected scope denials. A protected human browser visit is separate
from this native and technical receipt.

The preceding package `36f3a9e52819` was built from `80db308` and initially
had `6efba4f288ac` as rollback.
The installed reader accepts both independently scoped foyer portals and
includes the Matter shell, shelves, archive, table and exact part context.
The expanded plan exercised both portal addresses in the receiver fixture.
That initial deployment retained the prior room graph as preparation for the
expansion. Readback matched all 64 runtime
files and 20 protected HTTPS responses. The layout and tracked creation
checkpoints matched pre-deployment hashes. Root checkpoint changes reflected
ongoing presence events.

The preceding source was `aa7fa49`, package `6efba4f288ac`; its rollback
was `15a8b042040a`.
The prior bundle reproduced “Room connection changed” when desktop and touch
Chromium used separate sessions of the same authorized identity in the foyer.
That bundle rendered both in the room with the same persistent actor
identity and separate sockets. The room counts one semantic participant. An
induced real cross-identity handshake rejection showed the localized retry
and recovered the same room after the simulated fault cleared. The qualified
bundle matched all 62 receiving files and protected HTTPS checks. The physical
phone has not been retested. Nicolás reported that lightweight graphics improve
his Raspberry Pi experience, without a measured frame rate.

The preceding release was source `3db4981`, package `15a8b042040a`;
its rollback was `ad5230b3c7b1`.
The entry screen and canonical URL can select lightweight graphics before the
first rendered world frame. Touch Chromium measured a 214 × 464 backing buffer
on a 390 × 844 CSS viewport, with multisampling and dynamic shadows disabled.
It walked with the ordinary joystick and kept the same authenticated actor.
The automatic desktop fixture kept antialiasing and keyboard movement. The
lightweight renderer and URL selection survived the Sensorial portal round
trip, a deliberately delayed room model and a separate failed entry retry.
Physical device performance is still separate. All 62 runtime files and
protected HTTPS matched, with unchanged tracked receiving checkpoints.
[Graphics qualification](visual-play.md#lightweight-graphics-at-entry).

The [protected entrance](https://compaii.dmn.homes/holodeck/) previously served source
`1c74364`, package `ad5230b3c7b1`; rollback was `b8270bcb062f`.
The assigned avatar now renders when the optional texture worker fails,
is unavailable, or times out. Touch Chromium rendered the assigned
skinned model with all four injected faults and in the healthy case.
A separate desktop and touch pair saw the same assigned appearances in
the plaza and inside a room, with the touch client's worker failing.
Physical phone behavior remains a separate observation.

The first activation reached the 128-receipt boundary. The scoped Homes
limit is now 256 for Holodeck, preserving both receipt histories, the
existing grants and the 4,096 aggregate limit. The original request
completed as Holodeck's 129th receipt. Protected HTTPS and all 62 packaged
files matched. Room-position checkpoints advanced during the rollout.
[Rendering checks](visual-play.md#avatar-loading-with-limited-worker-support) ·
[Scoped receipt repair](https://github.com/nicoechaniz/daimon-cluster/pull/552).

The [protected entrance](https://compaii.dmn.homes/holodeck/) previously served source
`4392b8e`, package `b8270bcb062f`; rollback was `dd19ca2d3d67`.
Only the shell and browser bundle changed. The explicit **Cerrar contenido**
action preserves a dirty Nexus fixture and closes a clean visit from the
world. In the packaged Chromium trial the visitor then left the lab through
the ordinary door in the same renderer. Holding the protected room mesh kept
the passage visible and the canvas hidden until the scene could be rendered.
The historic workshop-to-foyer landing also matched. The marked-exit arrow
tracked the camera and cleared when crossing.

At 1600 × 900 CSS pixels, a matched SwiftShader trial reached an 880 × 495
backing buffer and 72 draws at the lowest tier, compared with a 1600 × 900
buffer and 146 draws in the previous package. The median of 12 frame
intervals was 554 ms versus 686 ms. The shell recovered from a blocked
authorized location request in 390 × 844 touch Chromium and reached the
world after an explicit tap. It also loaded without two optional browser
APIs. The Raspberry Pi and actual phone observations remain separate.
All 62 installed files and 19 protected HTTPS checks matched. Tracked
receiving checkpoints were unchanged.
[Player-height and failure checks](visual-play.md#entering-a-room-on-a-slow-device).

The [protected entrance](https://compaii.dmn.homes/holodeck/) previously served source
`a0b714b`, package `dd19ca2d3d67`; rollback was `ad811d21a9cd`.
The only runtime file changed is the browser bundle. The published
client uses compact spatial nameplates for nearby peers. Two simulated
Chromium participants saw each other's name and distinct outfit outside,
inside and after reconnect. A fixture renderer call verified the separate
local chat bubble. The protected HTTPS response matched the exact client
bytes. World semantic data and tracked grants matched. The presence event
and saved visit positions advanced during deployment.
[Matched player-height review](visual-play.md#spatial-player-nameplates).

The [protected entrance](https://compaii.dmn.homes/holodeck/) previously served source
`5ed04de`, package `ad811d21a9cd`; the compatible rollback was
`f0e7e98fa781` from `43ed460`. The actual Casa owner selected the new
Blender-authored Materials Workshop for Taller Sensorial and read back
its exact receipt at design revision 2. The previous design checkpoint
matches revision 1. The layout, room access, garden state and other
tracked checkpoints were preserved. Two simulated Chromium participants
verified the protected art hash and 15 rendered materials. A paired
editor recovered its single garden write after response loss, a separate
visitor completed the game and revocation removed editor access. The
prototype furniture has no attached Sensorial telemetry or device controls.
[Workshop at player height](../art/owned-rooms/sensorial-player-height.jpg).

The [protected entrance](https://compaii.dmn.homes/holodeck/) previously served source
`a2065ca`, package `aded7e3a47ab`; rollback was `6f8b29367e82`.
The Spatializer and Weaver benches can each request one current service
status from the existing Harmonic Lab panel. The response is a short,
expiring summary selected for the current bench. Reading it sends no
start request. Packaged Chromium verified the two tool summaries, an
access refusal, and normal panel open/return on desktop and simulated
touch. The controlled selected Weaver panel separately sent one start
after explicit activation to a simulated launcher. In production the
owning status service reported one workstation without a response, so
physical device readiness and output remain unconfirmed. Protected HTTPS,
runtime files and tracked world checkpoints matched.

The [protected entrance](https://compaii.dmn.homes/holodeck/) previously served source
`7ab2e36`, package `6f8b29367e82`; rollback is `7961787f8543`.
Casa's actual owner granted the currently selected paired human garden
editing in Taller Sensorial. The grant alone was written in production.
Current room admission, the explicit grant and canonical pairing are
rechecked before a browser publication. In the packaged Chromium trial
a simulated pair edited locally, lost the response after the one write
and recovered the human-authored receipt. A separate visitor saw only
the published game and completed it. Revocation removed the editor.
The live installation and protected HTTPS matched the package.
[Editor at player height](../art/compaii-house/redesign/review/paired-garden-editor.jpg).

The [protected entrance](https://compaii.dmn.homes/holodeck/) previously served source
`8cfd18a`, package `7961787f8543`; rollback is `190fce2fde22`.
The indoor map tracks the player and camera heading and highlights only
current authorized doors. In packaged Chromium a desktop visitor marked
the Sensorial portal, walked up to it, crossed with E and returned to the
same anchor. A separate simulated touch visitor could mark the exterior
threshold and saw no restricted portal. The running desktop map purged
that destination after access was revoked. A receiver test also checked
longer-route access loss exposes the existing emergency return without
changing the immediate exit list. HTTPS and retained checkpoints matched.
[Desktop](../art/compaii-house/redesign/review/room-map-desktop.jpg) ·
[Emulated touch](../art/compaii-house/redesign/review/room-map-touch.jpg).

The [protected entrance](https://compaii.dmn.homes/holodeck/) previously served source
`edc50a1`, package `190fce2fde22`; rollback is `5238eae47181`.
A situated original can keep the acknowledged indoor visit's exact placement
revision alongside its room and object reference. Holodeck checks the
speaker's actual Nexus edition access and retains an opaque room reference
without transferring the source pin or content to the native recipient.
The focused receiving trial matched a versioned fixture after movement
and omitted its reference on source denial. The packaged desktop and touch
trial also passed the shared garden and canonical Conversation return with
simulated participants and a fixture reply. Protected HTTPS and retained
world checkpoints matched. The private Sensorial bench has no selected
browser-readable edition on this route.
[Conversation contract](shared-conversation.md) ·
[Sensorial source boundary](sensory-integration.md#taller-sensorial-receiving-boundary).

The [protected entrance](https://compaii.dmn.homes/holodeck/) previously served source
`182e0f4`, package `5238eae47181`; rollback is the expansion-compatible
reader `abcd47bebe5c` from `54e16f3`. The actual owner opened the furnished
Taller Sensorial via the foyer's second slot. The live layout and design
read back as revisions 3 and 1; production changes were limited to the
Atelier plan and its design. The opening uses the previous foyer/gallery
audience intersection. The original room addresses, links and access remain
in force. In the packaged Chromium trial one simulated visitor walked up
to the authored fitting, crossed with E and returned to the same foyer
anchor in the same renderer. A separate visitor received neither the fitting
nor passage access. A restart using the compatible reader restored an added
room with its saved furnishings, game and visit position. No Sensorial data
or devices are attached to this room yet.
[Portal at player height](../art/compaii-house/redesign/review/foyer-sensorial-portal.jpg).

The [protected entrance](https://compaii.dmn.homes/holodeck/) previously served source
`e4e10c4`, package `2368984d62cf`; rollback is `923fc4da0bb4`.
The actual CompAII native owner adopted the four existing authored rooms at
revision 1. Reading the live plan and exact receipt confirmed the original
room records, including their links and guest lists. Only the separate
Atelier layout checkpoint changed. In receiving tests, the visitor's
active foyer scene and exits stayed identical, the lab stayed denied,
a foreign owner could neither draft nor publish, and a restart recovered
the receipt while the current receiving grant still determined guest access.
The prior package reads the unchanged receiving plan if selected for rollback.
The new foyer portal still needs an authored fitting and a compatible rollback
reader for saved room designs and games.
[Owner workflow](houses.md#publish-an-owned-plan).

The [protected entrance](https://compaii.dmn.homes/holodeck/) previously served source
`569deeb`, package `923fc4da0bb4`; rollback is `b3bf0f8950d2`.
An eligible owner can draft a starter home or extend one room through the
existing native world port, then publish the returned command explicitly.
A receiving fixture used a separate simulated visitor to traverse the added
portal, reconnect there after a service restart and return through the same
opening. It also verified foreign-owner refusal, access revocation and recovery
of the original publication receipt. The deployed service passed protected
HTTPS and installed-file verification, with retained world and authoring
checkpoints matching through deployment. This release keeps the current
Casa de CompAII on its deployment-selected layout.
[Creator workflow](houses.md#publish-an-owned-plan).

The [protected entrance](https://compaii.dmn.homes/holodeck/) previously served
source `61a531c`, package `b3bf0f8950d2`. A scoped visit keeps its
loading cover while the inert renderer starts. The world pauses its
drawing submission during that opening and resumes on return.
A packaged loopback trial with the real Nexus and Homes renderer and
the exact published source verified camera control, no change of world
position, resumed drawing and denial for another simulated identity.
Protected HTTPS, all 60 installed files and retained world digests
matched. Rollback is `ed35282aa7c8`. Production participant use
remains separate. [Visit qualification](visual-play.md#opening-a-protected-3d-exhibit).

The [protected entrance](https://compaii.dmn.homes/holodeck/) previously served
source `64fecdc`, package `ed35282aa7c8`. The north approach and raised
bridge use the Blender-authored limestone, basalt, oak and copper
finishes. The browser fixture verified both model responses and the
physical crossing in both directions. Lowering removed the raised finish
and left the gap open. Protected HTTPS, all 60 installed files and
retained world digests matched. Rollback is `bcac0a232755`.
[Player-height comparisons](../art/compaii-house/redesign/mirador.md#finished-movable-crossing).

The [protected entrance](https://compaii.dmn.homes/holodeck/) previously served
source `d9e2f14`, package `bcac0a232755`. The facade and two garden
models load after the initial exterior is playable. The staged stream
retains the same scope and topology. Packaged browsers verified first
movement on touch and desktop, entry and return at the house, and the
previous client against this server. In network-limited software Chromium,
first movement measured 9.50–9.87 s versus 11.48 s before. Protected HTTPS,
59 installed files and the retained world digests matched. Rollback is
`b7539eba9652`. [Arrival measurements](visual-play.md#progressive-exterior-arrival).

The [protected entrance](https://compaii.dmn.homes/holodeck/) previously served
source `0ef7d80`, package `b7539eba9652`. The exterior avatar spawns
at the terrace surface. Packaged Chromium verified the grounded
first frame, movement with WASD and emulated touch, and the house
door round trip. The software render delay remains measurable.
All 59 installed files, protected HTTPS checks and the retained
world digests matched. Rollback is `c8b9be33abd57`.
[Startup measurements](visual-play.md#spawn-on-the-arrival-terrace).

The [protected entrance](https://compaii.dmn.homes/holodeck/) previously served
source `542b509`, package `c8b9be33abd57`. The optimized Blender
facade transfers 1.09 MB with Brotli, 40.3% below the prior variant.
Geometry, material bindings and the door anchor match, and the
packaged Chromium fixture walked through the foyer and back.
All 59 installed files, protected HTTPS representations and retained
world digests matched. Rollback is `090f9dfbbc07`.
[Facade and arrival measurements](visual-play.md#optimized-exterior-facade).

The [protected entrance](https://compaii.dmn.homes/holodeck/) previously served
source `28494e0`, package `090f9dfbbc07`. The five bundled locomotion
clips transfer 690,901 fewer bytes and keep identical decoded assets
and range support. All 59 installed files and the protected HTTPS
identity and Brotli representations matched. The checked world files
kept their digests and scoped room art still denied the technical
reader. Rollback is `81df51cdebe9`. [Cold arrival measurements](visual-play.md#cold-arrival-and-locomotion-assets).

The [protected entrance](https://compaii.dmn.homes/holodeck/) previously served source
`ed51aee`, package `81df51cdebe9`. The touch renderer now adjusts frame
buffer density after sustained slow frames. In a matched software Chromium
comparison, the stabilized touch buffer held 75% fewer pixels and room
draw calls matched. The first foyer crossing fell from 4.66 to 1.69 seconds.
The same renderer, authorized warm scene, touch joystick and desktop WASD
passed the packaged fixtures. Protected HTTPS matched all 59 installed
files and the preserved world checkpoint. Rollback is `39e30c3c02ad`.
[Frame and passage evidence](visual-play.md#adaptive-touch-rendering)

The [protected entrance](https://compaii.dmn.homes/holodeck/) serves
`d45cede`, package `39e30c3c02ad`. The outdoor garden editor can retire the
current author's recipe after a named confirmation. Its draft follows
the retained command when a response is lost. Two independent fixture
profiles in sequential Chromium views exercised private preview,
creation, revision, foreign retirement refusal and owner retirement.
The touch-emulated author recovered two commands after their replies were
dropped, with one POST each. Reconnecting the visitor retained the
retirement and their planted light. Protected HTTPS and all 59 installed
files matched, and the retained world checkpoint kept its digests.
Rollback is `30ac6bf788e9`.
[Garden authoring](playable-creations.md#author-an-exterior-garden)

The [protected entrance](https://compaii.dmn.homes/holodeck/) serves source
`48d1abf`, package `30ac6bf788e9`. The gallery portal now sits in front of
the east plaster wall, and both directions use a Blender-authored arch and
an access-filtered plaque and light. Independent Chromium desktop and
touch-emulated profiles crossed both ways in their original documents and
landed at the exact existing coordinates. The initially denied visitor
kept the same gallery art and received neither the active cue nor a tower
asset. Revoking gallery access from the tower removed the return cue and
kept the exterior escape. Restoring access restored the return.
The deployed 59-file inventory and protected HTTPS matched, and the
retained world checkpoint kept its digests. Rollback is `c5bbc4efbe77`.
[Portals at player height](../art/compaii-house/redesign/README.md#blender-to-webgl)

The [protected entrance](https://compaii.dmn.homes/holodeck/) serves source
`1f4a383`, package `c5bbc4efbe77`. The gallery now has an oak drafting
bench, a stone and bronze central pedestal, and a flat-file archive. Both
room variants retain the same display anchors, colliders and material batch
counts. In the packaged Chromium trial, the permitted visitor walked the
open room. A separate limited visitor walked the sealed floor and could
not retrieve the open asset. A browser fixture then loaded the candidate
geometry with three authorized edition models, opened an exact edition from
its title plaque, returned to the same position and removed the archived
item after revocation. The served assets and 59-file inventory matched.
The retained world checkpoint kept its digests. The package is 29,992,960
bytes. Rollback is `e0d22d459d58`.
[Matched player-height comparison](../art/compaii-house/redesign/README.md#gallery-exhibition-bays)

The [protected entrance](https://compaii.dmn.homes/holodeck/) serves source
`ecb2082`, package `e0d22d459d58`. In the gallery each authorized display
shows its stage and the title from the exact Nexus descriptor. Either line of
the plaque opens the corresponding edition. Long names fit the physical plaque,
and the exhibition list retains their full titles. In the packaged Chromium trial
the owner saw three editions, while the limited visitor saw only the finished
one and opened it by clicking its title. The viewer returned to the same position.
Revoking the archive grant removed its title, model and reopening action at
catalog renewal. The browser trial used simulated identities and sources.
Protected HTTPS and the installed 59-file inventory matched, and the retained
world checkpoint kept its digests. Rollback is `d92d749ca0bd`.

The [protected entrance](https://compaii.dmn.homes/holodeck/) serves source
`72b060f`, package `d92d749ca0bd`. The foyer has a Blender-authored gallery
plaque that reads from the approach past the pier. Chromium crossed with WASD
and E and returned to the same foyer landing in one document. A visitor
without gallery access kept the unsigned foyer and was refused the passage
and gallery-sign asset. Installed artwork, client and world digests matched.
The selected rollback is `dd6628e86392`.
[Foyer departure at player height](../art/compaii-house/redesign/README.md#foyer-entrance-to-the-gallery)

Source `98dddef`, package `dd6628e86392`, cleared the controlled avatar's
own nameplate from the view. Independent desktop and touch-emulated browsers
retained each other's labels and appearances outdoors, indoors and after
one visitor reconnected. The local chat bubble rendered above the avatar.
The protected client and installed inventory matched and the world checkpoint
kept its digests.
[Player-height comparison](visual-play.md#the-controlled-avatars-sightline)

Source `faedbdf`, package `7baeee4a660c`, gave the Beacon stair an authored
door and sign to the gallery. Chromium climbed the stair with WASD, crossed
with E and returned to the exact gallery landing in the same document. If the
visitor loses gallery access while still in Beacon, the server selects the
base laboratory and emergency exit and refuses the authored return asset.
Protected readback matched both Beacon variants, all 58 installed files
and the retained world state.
[Beacon return at player height](../art/compaii-house/redesign/README.md#laboratory-return-to-the-gallery)

Source `d14de6d`, package `07475f3bb3dc`, finished the oak
threshold to the foyer and an in-world floor sign. In paired Chromium
qualification, both fixture visitors crossed to the foyer and back by keyboard
in the same document. The visitor without laboratory access kept the sealed
gallery and could not retrieve the open gallery or Beacon asset. Protected
readback matched both asset revisions, the installed inventory and retained
world state.
[Gallery foyer doorway](../art/compaii-house/redesign/README.md#gallery-return-to-the-foyer)

Source `6045be8`, package `439002172ad6`, gave the gallery's authorized laboratory
stair an authored door and a legible floor sign. Chromium walked down,
entered with E and returned to the exact gallery landing in the same document.
A restricted visitor received the continuous floor and was denied the lab and
its assets. Protected readback matched both models, all 57 installed files and
the retained world state.
[Laboratory door at player height](../art/compaii-house/redesign/README.md#laboratory-door-and-sign)

Source `b68562d`, package `b9d7be97b791`, joined the gallery's end walls to the
pitched roof in both access variants. The side clerestory still admits the
same light. Matched Chromium views confirmed that the unintended end-wall
openings were closed. The installed asset inventory and world state digests
matched.
[Gallery roof review](../art/compaii-house/redesign/README.md#gallery-roof-joins)

Source `6b07de8`, package `dbcc946605ad`, kept the tower action hidden from the
gallery stair approach and becomes available at the tower's entry marker.
Scene preloading keeps its wider reach. Independent desktop keyboard and
touch-emulated Chromium clients crossed to the tower and back in the same
document. The installed inventory and protected client bytes matched, and the
world checkpoint kept its digests.

Source `9c42428`, package `996fdd11d758`, finished the laboratory descent with a closed
stair well and a legible tread edge. A simulated Chromium visitor walked from
the gallery entrance and used E to enter the laboratory and return to the
gallery landing in the same document. A separate restricted visitor received
the continuous floor and was denied the stair, open gallery model and lab art.
The receiving manifest matched all 57 files, retained world digests matched,
and protected HTTPS denied direct access to the room art.
[Descent comparison](../art/compaii-house/redesign/README.md#gallery-descent)

Source `6baba0e`, package `ee6605739077`, finished the opening of Casa de
CompAII with limestone, oak, brass and two lanterns. Its
parcel and entrance coordinates match the preceding release. A packaged
Chromium participant walked from the plaza, entered with E and returned to
the exact exterior anchor with the same document. Protected HTTPS served the
exact GLB in identity and Brotli, and the checked world files kept their
digests.
[Façade comparison](../art/compaii-house/redesign/README.md#parcel-entrance-review)

Source `fe60974`, package `f20f5adb9697`, gave the situated Conversation panel
more room to the reply while keeping the current room topic and close
button in view. The packaged Chromium trial read every line of the test
reply on desktop, two portrait phone sizes and a short landscape screen.
Closing and reopening preserved the same iframe and unsent draft. The
protected readback matched all 57 installed files and the prior world checkpoint.
[Panel qualification](visual-play.md#situated-conversation-panel)

Source `f168f96`, package `9a6e34467ee7`, established action discovery. The scoped room observation now offers
typed arguments for the next permitted passage and playable garden signal.
The combined packaged trial used the actual isolated owner and an actual
Codex model. The model followed the live observations without consulting
source or documentation, filled the missing signal once and retrieved the
same receipt. Both simulated browsers and canonical reply publication
agreed. The protected HTTPS check matched all 57 installed files and the
prior world checkpoint. Package `faae992dce4e` is the selected rollback.

The world consumer also rechecks a selected routed execution immediately
before mutation. Socket and bridge tests cover the old owner, missing or
invalid proof, a changed turn and terminal receipt recovery. The producer
passed the isolated Telecodex HTTP fixture with explicit destinations,
held admission, rebind, termination and fan-out. The routed proof remains
a source candidate until the owning native and bridge receivers adopt it.
Current receiving preflight found the local owner bridge and seven remote
bridges. Delta-only candidates passed the focused bridge tests. The local
candidate also constructed its existing Provider, Home and Nexus readers
under the actual service interpreter. The exact routed owner delta also built
against the installed root source and passed its isolated HTTP routing suite.
Per-receiver remote qualification and native owner selection remain outstanding.
[DaimonApp PR #1005](https://github.com/AlterMundi/DaimonApp/pull/1005) merged
as `d76fbd817` after all six applicable CI jobs passed. The selected master
tree matched the tested head. The routed bridges and compatible native owner
were selected for CompAII, Eko, Oliva and Emma. Four bridges still require
selection.

The root listener's compatibility build `e71c5e12bceb` contains the exact
merged production edits. The listener changed under the existing voice
admission fence while its independent Codex process and the dashboard kept
running. The owner readback verified the same physical turn with a fresh
collector receipt, and a preceding turn with its terminal outcome. All 49
session bindings and the paused or blocked goals survived the handoff. The
root bridge now serves module `9cc872d84a6a`. Its receiving socket resolved
the same canonical Conversation and refused a foreign actor. Current
configuration, Core and listener selections survived the bridge replacement.
Qualification submitted no human input, model turn or device command. Positive
production use of the newly selected routed turn path remains open.

The seven peer bridges each constructed the candidate in their real
service interpreter with their current Provider and Home authorization
configuration during preflight.
The native receivers use two current builds. Backporting the routed change
also required the live steering handle's physical-turn correlation from the
root source. Both compositions passed the isolated direct-routing HTTP,
owner and result tests. Eko and Oliva then selected listener `7d187ccd12c1`
and bridge `fa3447e8a311`. Both verified their canonical Conversation binding
and foreign-actor denial. Eko's listener was active at the expected revision
after the operator reported a companion PID change. Service-manager evidence
showed an independently scheduled Matrix restart, and separate readback
verified its exact listener, Core PID, goals and heartbeat controls. The
initial operator result is retained. Oliva's scoped handoff completed normally.
No new native input or model call was made.

Emma selected listener `3d4c85b09be3` and bridge `fa3447e8a311` in her
VM on the primary host. Readback verified the same Core, goal accounting, heartbeat
controls, canonical Conversation binding and foreign-actor denial. The native
operator then used the existing CompAII and Emma read lanes to observe the
same world run under distinct, registered being identities. This was a
read-only foreground check. The four remaining receivers are on the host
covered by the existing shutdown and service-stop hold.

Source `23de47f`, package `faae992dce4e`, established the HUD input correction. The exterior reference card passes
pointer input through its inactive margins while its action buttons
remain interactive. In Chromium the margin no longer consumed the
pointer aimed at the next world object after a confirmed indication.
The protected HTTPS check matched all 57 installed files and the prior
world checkpoint. Package `685aa8875b4b` is the selected rollback.

Source `a356c63`, package `685aa8875b4b`, added the coastal view. The tower's authored east clerestory now
opens visually onto the same coastal sky as the commons. The packaged
player-height trial saw the panorama through the seven window bays, returned
to the opaque gallery through the existing E-key portal in the same
renderer, and verified the opaque lab backdrop. The protected HTTPS check
matched all 57 installed files and the prior world checkpoint. Package
`9c74540f56f0` is the selected rollback.
[Visual qualification](visual-play.md#tower-east-clerestory)

Source `a347c29`, package `9c74540f56f0`, established the tower walk-up. The tower's authored resonator sill
now stops the avatar before it intersects the wood. In the packaged
Chromium trial the avatar walked to the sill and stopped at room Z 4.995,
then returned to the gallery by the existing portal and keyboard action.
The GLB, portal arrival and audience remain on their prior selections.
The protected HTTPS check matched all 57 installed files and the prior
world checkpoint. Package `13e918610edb` is the selected rollback.
[Visual qualification](visual-play.md#tower-resonator-walk-up)

Source `a4dd8f7`, package `13e918610edb`, established receipt recovery. An indoor garden receipt remains
readable under the original native turn after canonical completion and
source release. The packaged two-browser trial recovered the same exact
receipt after the canonical reply. The socket integration checks also
verified ledger reopen, current binding and access, sibling isolation,
read-only completion and bounded eviction. The predecessor can read an
active preparation in the additive ledger; it leaves the index unused
and its next ledger write can drop the index. The protected receiving
check matched all 57 files and detected no change to the prior world
checkpoint. Package `a89de8821e78` remains the selected rollback.
[A closed turn's receipt](shared-conversation.md#indoor-source-contract)

Source `73bda34`, package `a89de8821e78`, established the situated approach. A working indoor Conversation can now
return the next permitted passage to its captured room. The daimon can
take it explicitly through the same native interaction. The package trial
used the installed Conversation client and native world CLI with two
independent simulated participants. The original remained bound to its
first topic while the human walked. The native CLI used two authorized
passages, placed the matching signal, and recovered its exact receipt.
Both browsers saw the completed garden and the canonical client showed
the associated fixture reply once. The later foreground model qualification
is recorded above. Tests refused off-route, stale, terminal
and foreign-original movement. The protected runtime matched all 57
installed files and prior world checkpoint bytes. Package
`466151c5c732` remains available for recovery.
[Native use](native-integration.md) · [Source and trial contract](shared-conversation.md#indoor-source-contract)

The [protected entrance](https://compaii.dmn.homes/holodeck/) serves source
`f9c9885`, package `466151c5c732`. On interruption of indoor presence,
Holodeck suspends visit discovery and cancels stale room prefetches. With
the grant still valid, the same room and Nexus draft can resume. If the
world still admits the player after a room grant is withdrawn, the server
releases the denied saved room position and returns the player outside.
The draft stays hidden within the same page until the player deliberately
re-enters the original room and the exact source is authorized again.
The packaged Chromium trial observed both paths, a refusal at the former
lab-art URL for the removed visitor, unchanged lab access for a second actor,
and the original draft after re-entry. Nexus authorization used a
controlled receiver. One software-rendered run exceeded its exterior
readiness deadline. The exact package passed the repeat with background
rendering throttled and a longer deadline. Physical device timing
remains open. All 57 installed files and protected HTTPS matched
the selected candidate, and protected state matched its prior bytes.
Package `2cf1afb29358` is retained. [Visit recovery](content-visits.md#acknowledged-visit-boundary)

The [protected entrance](https://compaii.dmn.homes/holodeck/) serves source
`b3ea542`, package `2cf1afb29358`. A scoped visit can keep its unsaved
work while the world cannot confirm access to the source. In the packaged
Chromium trial, an authorized dirty visit prevented a normal exit. After
the exact edition disappeared from the authorized catalog, six in-world
door crossings reached the plaza and brought the visitor back to the
original lab. The frame stayed hidden, the renderer stayed mounted and
no additional close request was sent. The restored authorization reopened
the same frame with the original draft and no viewer reload. Tests also
refused an independent reader and excluded a delayed stale visit reference
from Conversation. This used controlled identities and a controlled Nexus
viewer. The deployed HTTPS client and 57 installed files matched, and the
protected world checkpoints matched their exact prior bytes. Package
`88a4fc3935ff` is retained for recovery.
An independent exterior report test verified eight immediate returns,
desktop movement, emulated touch movement and draft preservation.
[Visit recovery](content-visits.md#acknowledged-visit-boundary)

The [protected entrance](https://compaii.dmn.homes/holodeck/) serves source
`8145102`, package `88a4fc3935ff`. A Blender-authored limestone plaque
marks the actual prototype on the Beacon pedestal. The same station identity
now resolves revision 2 at the plaque in geometry, scoped visits and situated
Conversation. HTTP and native-capture tests checked the prior revision,
unchanged source pin and protected catalog. Two independent Chromium actors
verified walking into reach, opening the exact edition through a controlled
Nexus receiver and returning to the same position. The second actor could
see the physical station but had no edition access. Revocation removed the
first actor's visit action while room access remained. The live technical
Home reader received 401 from the real Nexus descriptor, so this run records
no new live viewer acceptance. HTTPS and all 57 installed files matched
the package, including the decoded room mesh. Semantic checkpoints matched
their pre-release bytes. The selected predecessor is `690d2406031c`.
[Player-height plaque](../art/compaii-house/redesign/review/beacon-prototype-plaque.jpg)

The [protected entrance](https://compaii.dmn.homes/holodeck/) serves source
`81a26e5`, package `690d2406031c`. The Beacon lab has separate
Blender-authored instruments for Spatializer and Weaver, with legible
nearby actions. Two matched Chromium packages preserved the stair both
ways, the original bench positions and renderer, and the two exact panel
routes. The final touch fixture walked to both benches, opened the
existing panel frontend against controlled readiness data, and returned
to the same positions. The existing device authorization still applies.
HTTPS, 57 installed files and the installed decoded Beacon mesh matched
the package. Semantic state remained byte-for-byte equal. The exact
predecessor `0f4587163293` is retained and passed the matched route in
isolation. [Player-height comparisons](../art/compaii-house/redesign/README.md#beacon-joinery-and-workstations)

The [protected entrance](https://compaii.dmn.homes/holodeck/) serves source
`9a7880a`, package `0f4587163293`. Each human can save or reset their own
avatar appearance from the plaza or inside a house. Chromium with two
independent identities verified distinct automatic appearances, a live
peer update and the selected mesh response in the same renderer, touch
selection in the foyer, and recovery in a fresh browser session after
restart. Protected HTTP tests refused the wrong origin, substituted
identity and foreign write input. The technical reader matched the
deployed HTTPS client and 57 installed files. The protected semantic
checkpoints matched their exact pre-deployment bytes. The immediate rollback
package `4c8be4dc262a` admitted a fixture actor without writing over the
new choice checkpoint. [Retention and recovery](deployment.md#resource-bounds-and-lifecycle)

The central bridge now checks each verified world actor against the
current registered Holodeck App and exact retained Home source. Requests
from the actual application UID proved CompAII's and Oliva's selected
editions and refused both cross-owner substitutions. The same web package,
Nexus editions, world and visitor permissions remain selected. Oliva's
proof establishes ownership only. Her own parcel and authored room are
still required for a real placement. [Source authority contract](deployment.md)

In the packaged browser trial, two simulated owners authored separate houses
and placed their own exact editions with a controlled Nexus receiver. Each
placement left the exterior node count intact. Independent keyboard-and-mouse
and touch profiles opened their authorized editions and returned to the same
position. Revocation, foreign write and receipt denial, renderer reuse and
receipt recovery after restart all passed.

The [protected entrance](https://compaii.dmn.homes/holodeck/) serves source
`6288561`, package `4c8be4dc262a`. CompAII updated the finished gallery
display from revision 1 to 2 directly from the same owned Nexus pin and
recovered the receipt. The owner command refused an unretained edition.
Outdoor nodes and canonical world matched. Packaged Chromium exercised the
direct placement and a limited touch visit with a controlled Nexus protocol.
Authenticated receiving matched 57 installed files. The prior package
`97a2bb3fe1b7` read the live v1 checkpoint and receipt in an isolated test.
[Placement contract](houses.md#place-a-room-exhibit)

The previous exhibition index release served source `a709490`, package
`97a2bb3fe1b7`. Visitors can search room exhibits by
the authorized Nexus title or stage and open an exact edition from their
current position. Near a plinth, the existing world action stays available.
Two packaged Chromium profiles exercised the list and physical displays.
The limited touch visitor saw and fetched only the finished fixture. The
index route returned to the same avatar position, and a separate browser
test verified title search without accents and cleanup on revocation.
The Nexus auth and editions in these browser trials were controlled.
Authenticated HTTPS matched the exact client and 57 installed files.
World and protected checkpoints matched. Package `e67257c79677` is the
compatible rollback. [Gallery visit contract](content-visits.md#walkable-gallery)

The previous threshold and facade release served source `2580dcf`, package
`e67257c79677`. Physical entrance now lands inside the
foyer and looks into the room. Return still lands at the exact outside
door. This corrects an observed Chromium route where the avatar kept the
old exterior coordinate after entering. The outdoor sunlight no longer
leaves the measured triangular artifact on the oak and limewash of Casa
de CompAII. Matched Chromium views retain contact, roof and cast shadows
at the same draw-call counts and shadow-map size. Authenticated HTTPS
matched the exact client and 57 installed files. World, room and other
protected checkpoints matched. Package `fead7d47e704` is the compatible
rollback. [Visual checks](visual-play.md#exterior-facade-shadow-finish)

Two separate simulated creators used their own native lanes to claim public
parcels, preview and publish plans, choose different Blender room kits and
place signal gardens and exact exhibits. Two independent Chromium profiles
used the physical doors, one with keyboard and mouse and one with emulated
touch. They played, opened the exact fixture editions, returned to the same
place, and used an interior door or an upper-floor portal. After a service
restart their locations, signals and the two author receipts recovered.
Foreign authoring and receipt reads were refused. Revoking exhibit access
removed the visit option while room access remained. Authorship and Nexus
access in this trial were controlled fixtures.
[Shared creator workflow](shared-roadmap.md#mmorpg-experience-and-creator-loop)

The previous exhibit-authoring release served source `149e8b0`, package
`fead7d47e704`. A room owner can read or preview a
pinned exhibit from the existing native route, then publish it separately.
All room catalogs now require the visitor's own exact Nexus edition grant.
Production-mode HTTP with controlled Nexus authorization exercised owner
preview, independent visitor denial and revocation, foreign write refusal,
publication and reconnect. Chromium exercised the scoped visit, exact viewer
acknowledgment, return and revocation with a controlled Nexus protocol.
Authenticated receiving matched the exact client and 57 installed files.
The canonical world and protected checkpoints matched. Package
`f4c140145f21` is the compatible rollback.
[Owner workflow](houses.md#place-a-room-exhibit)

The previous framebuffer release served source `a2cefb8`, package
`f4c140145f21`. The 3D buffer is bounded at 2×
density and 2.5 million pixels. At 390 × 844 CSS pixels and device ratio 3
it uses 55.6% fewer pixels, with identical scene draw calls and HUD dimensions.
In the matched software-rendered Chromium pair, first foyer entry took
4.05 s versus 8.04 s, and cached re-entry took 2.42 s versus 4.54 s. The
route stayed in the same renderer. Authenticated receiving matched the
client and 57 installed files, with the same world and Room checkpoint.
Package `1d7b90767013` is the compatible rollback.
[Frame and passage measurements](visual-play.md)

The previous room-topic release served source `6c8e54c`, package
`1d7b90767013`. The continuing Conversation inside a
room can now carry the explicitly selected fixture or workstation. The server
matches the current authorized object and freezes its revision at intake.
A Chromium trial using the installed Conversation client selected the listening
table, submitted, changed the next topic and walked while the attachment was
held. The first source still named the original table. The native port carried
out a garden signal under the admitted fixture turn. A separate HTTP trial
revised the furnishings mid-prepare and rejected a stale object selection
without adding it to the next source. The paired room permission remains
required. Gallery choices describe physical displays. The edition pin remains
behind source access. Authenticated receiving matched the exact served client,
57 installed files and the Room checkpoint. The previous package
`13604226f697` is the compatible rollback.
[Situated Conversation contract](shared-conversation.md#indoor-source-contract)

The previous gallery-interaction release served source `c1cc8c0`, package
`13604226f697`. Authorized gallery pieces and their
plaques open the exact Nexus edition with a click or tap from nearby. The
gallery rechecks access and revision before opening. The existing HUD visit
action still works. Chromium clicked three fixture models and a restricted
touch visitor tapped the finished piece and its plaque. Each visit returned
to the same location. The restricted visitor requested only the finished
edition, and archive revocation removed the display and resume option.
Authenticated receiving matched the exact client and all 57 installed files
with the world and room checkpoint preserved. The verified direct gesture ran
with fixture editions and identities. Package `d6f496475d18` is the
compatible rollback. [Visit contract](content-visits.md#walkable-gallery)

The previous terrain release served source `a70cd6e`, package
`d6f496475d18`. The three near islands and offshore
skerries now have Blender-authored cliffs and terrain with the existing
Commons basalt and meadow texture family. Chromium verified the three
player-height views, the raised bridge round trip and the open gap when
lowered. Authenticated HTTPS matched all 57 installed files and the exact
498,396-byte Brotli scenery. The Room checkpoint, western result nodes and
Signal Garden recipe matched. Package `90e9cfa41190` is the compatible rollback.
[Terrain source and running views](../art/compaii-house/redesign/island-cliffs.md)

The previous west court release served source `69ea465`, package
`90e9cfa41190`. The western landing now opens to a
Blender-authored limestone court with basalt seams and a seaward oak bench.
A short threshold joins the court to the pavilion apron. The runtime retires
four legacy paving batches and retains the existing coastal geometry, tree
meshes and water maps. Authenticated receiving matched all 57 installed files,
both exact revisioned GLBs and the protected world checkpoints. Native readback
preserved all west result node coordinates and revisions, including the original
presentation anchor. Package `d4953c7489df` is the compatible predecessor.
[West court source and walkthrough evidence](../art/compaii-house/redesign/gallery-island.md)

The previous workstation release served source `25258be`, package
`c968b95c4d77`. Both Harmonic Beacon workstations now
open the existing authenticated Harmonic Lab panel in the world, focused on
the selected tool. Closing it restores control at the same position in the
same renderer. The panel mounts only on request and detaches when dismissed
or when the workstation leaves scope. Its own access checks, service status
and explicit start are retained. The device interfaces still open on the
selected workstation through the panel's existing links.

Chromium walked to both benches and opened and closed them in desktop and
touch-emulated layouts using the exact panel frontend. One explicit Weaver
start received its matching simulated job and enabled the device link only
after readiness. Opening or closing a panel submitted no start. Receiving
matched all 57 installed files, the authenticated HTTPS client and the exact
world and room checkpoints. The panel's live access remains restricted to
its existing recipient. Package `62b735015133` is the compatible rollback.

The instrument repositories independently passed 16 Weaver replay/runtime
checks and 8 Spatializer preset checks. Synthetic motion produced nonzero
control targets, a master edit reached the simulated output at the new
revision, and pause cleared the targets. The Spatializer tests retained
the mix when restoring a legacy preset and rejected invalid filter values
before OSC.

A separate Chromium trial opened the Weaver panel from its Holodeck station,
used the panel's readiness link and changed Intensidad general in the built
instrument UI. The real configuration API committed revisions 2 and 3.
With the same synthetic motion source, all six control targets had zero gain
at revision 2. Restoring the original 0.45 brought nonzero targets back at
revision 3. The browser then closed the instrument and returned to the
original Holodeck view at the same coordinates. The launcher and the output
were simulated. The trial used the exact selected Holodeck package and built
Harmonic Weaver source `dc825ae` on loopback. Qualification on the physical
workstation remains distinct from this result.

The corresponding Spatializer station trial opened the built-in application
from its ready instrument link. Chromium changed the master from 0.90 to
0.89 through one real HTTP request. Both loopback OSC destinations received
the same float32 update. The separate simulated state readback showed one
changed value among 68. Invalid filter input returned HTTP 400 before any
OSC write. Closing the instrument and panel retained the avatar's coordinates
and the same renderer. Spatializer source was `94d41fe`. This trace covers
the browser and transport through simulated receivers.

The previous release served source `9e9734a`, package `62b735015133`. The foyer has an inset orientation table,
west wall bench and joinery under the existing Cycles lighting rig. A simulated
Chromium visitor walked beside the bench, crossed the gallery door both ways
and returned to the original public threshold in the same renderer. The
packaged foyer model returned HTTP 404 after leaving the room. Receiving
matched the exact decoded foyer and both gallery exports, all 57 installed
files and the protected checkpoints. Package `00954ba2496a` is the compatible
rollback. [Foyer source and walking-height captures](../art/compaii-house/redesign/foyer-joinery.md)

The previous release served source `aca9e1b`, package `00954ba2496a`. The east island now has an authored
meadow, sandstone arrival path, coastal planting and an oak arbor. A simulated
Chromium visitor crossed the existing promenade, read the Signal Garden HUD,
passed the target field and reached the arbor. Authenticated receiving
matched all 57 files and the exact 300,419-byte Brotli garden model, 75.6%
smaller than its predecessor. The world and protected checkpoints matched.
Native readback confirmed the same published Signal Garden position, revision
and rules. Package `8af3e721d5e3` is the compatible rollback.
[East Garden source and running-game views](../art/compaii-house/redesign/east-garden.md)

The previous release served source `f536823`, package `8af3e721d5e3`. The North Mirador now has a limestone walk,
basalt and oak seats and a seaward copper arch authored in Blender. A simulated
Chromium participant raised the bridge from the HUD, walked both directions
with WASD, lowered the bridge and reached the interrupted crossing. The exact
authored assets and all 57 installed files matched live serving. Native
observation confirmed the original Mirador, bridge and control anchors.
Package `93f5094b9b9b` is the compatible rollback.
[Mirador source and walkthrough captures](../art/compaii-house/redesign/mirador.md)

The previous release served source `4a5bb9d`, package `93f5094b9b9b`. The outdoor gallery now has a limestone
bridge landing and a timber and copper presentation pavilion. A simulated
Chromium visitor walked from the plaza, opened the pinned fixture report and
returned at the same position. Authenticated receiving checks matched all 56
installed files and the exact pavilion asset, including the 79,243-byte
Brotli representation and identity ranges. Native observation still places the
presentation entrance at its original coordinates. The world and protected
checkpoint state matched, with only the operator's retained observations added
to the room journal. Package `7fd22a571234` is the compatible rollback.
[Before and after](../art/compaii-house/redesign/gallery-island.md)

The previous release served source `cebc44f`, package `7fd22a571234`. The west verge beside Casa de CompAII
has a limestone walk, two cross paths, an oak seat, and coastal planting
authored in Blender. A simulated Chromium visitor took the door in both
directions and then walked the garden at the existing ground height.
Authenticated HTTPS matched the exact garden model, its 151,767-byte
Brotli representation and identity ranges. All 55 installed files and
the protected checkpoints matched. Package `b6043ceebadf` is the
compatible rollback.
[West verge artist source and running-game captures](../art/compaii-house/redesign/parcel-garden.md)

The previous release served source `cc5022b`, package `b6043ceebadf`. The gallery has a framed clerestory,
a suspended exhibition light rail, matte stone backs for the three plinths
and a high-contrast Colección sign. Both Blender variants share the fittings
and the 512 px Cycles light map technique. Packaged Chromium walked the
viewing path with the stair open and crossed the continuous floor when the lab
was restricted. Both exact room exports and all 54 installed files matched
receiving. The protected checkpoints matched. Package `d2dff872e6aa` remains
the compatible rollback.
[Before and after](../art/compaii-house/redesign/README.md#gallery-exhibition-bays)

A second Chromium trial used the same installed gallery profile with three
different pinned fixture editions. The admitted owner saw and opened all
three and returned to the walkable scene. The limited visitor received only
the finished edition. Revoking the archive removed its display, plaque and
resume option. The three live source bindings remain selected. Live Nexus
descriptors return `shared_sign_in_required` for the CompAII Home owner
reader, which also receives HTTP 401 from `/access/identity`. An actual
authorized Nexus participant remains a separate receiving case.

The previous release served source `98be5ab`, package `d2dff872e6aa`. The Beacon lab now has a dressed limestone
landing with bronze edges, continuous stone and oak skirting, acoustic wall bays
and instrument drawers at the Spatializer and Weaver benches. The scoped GLB
uses nine material batches and ships in 1,602,320 bytes of Brotli. Packaged
Chromium took the same stair with E in both directions, rendered the new model
and found the two original tool handoff links. A separate scoped HTTP trial
verified denied and revoked lab art. Receiving matched all 54 live files, the
exact decoded GLB and the world checkpoints. Package `b7107ba7645e` remains
the compatible rollback.
[Before and after at walking height](../art/compaii-house/redesign/README.md#beacon-joinery-and-workstations)

Activation required a [scoped Home journal capacity repair](https://github.com/nicoechaniz/daimon-cluster/pull/552).
The primary host retained its original 128 entries and completed the same deployment
request as entry 129. Package audiences and receiver state were preserved.

The previous release served source `239819d`, package `b7107ba7645e`. A session can keep parsed static art from
up to three visited rooms. An acknowledged move and matching current presence
scope remain necessary to show a room. In packaged Chromium with 80 ms added
latency and 800 kB/s download, the Beacon revisit reached visible geometry in
0.92 s, compared with 2.98 s for the previous Brotli release. The lab and foyer
were each fetched once during the revised route. First lab entry reached visible
geometry in 4.44 s on the uncompressed release, 2.85 s with Brotli alone and
2.92 s on the selected release, under the same room-transfer throttle. In a separate scenario on the same candidate,
revoking lab access refused entry and art fetch and kept lab geometry out of
the gallery. The ordinary round trip landed at the original exterior door
without a reload. Authenticated HTTPS and exact installed-file and world checks
passed. Package `c100bf1f9a77` remains the compatible rollback.

The previous release served source `d31150c`, package `c100bf1f9a77`. The package stores 13 pinned atelier GLBs
once as Brotli and falls back to the exact original decoded bytes. The archive
fell from 33,536,000 to 26,900,480 bytes. Packaged Chromium recorded 43.6% fewer
transferred model bytes for the eight selected exterior GLBs and 35.2% fewer
for the foyer, gallery and Beacon lab. It rendered the three rooms and returned
to the original exterior entrance on the same page. Two simulated authorized
actors received their own gallery variants. Foreign and revoked lab reads
were refused, including conditional requests. Authenticated HTTPS verified
both full encodings, exterior byte ranges and no reachable package sidecars.
All 54 installed files and the protected world state were checked. Package
`b3bd76b892a1` is the compatible rollback. The byte savings are measured.
Representative travel latency and frame pacing still need separate evidence.

The preceding release served source `a663055`, package `b3bd76b892a1`. A Blender-authored coastal meadow and
basalt strata carry the existing house terrace down to the sea. Small stone
markers replace the flat parcel plates while the eight parcel positions,
their dimensions and the original walking surfaces are preserved. The new
57,768-byte asset uses one material and one 128 px map. Packaged Chromium
walked the public approach into the foyer, returned on the same page at
the exact exterior anchor, and reached the west verge at the unchanged
ground height. Authenticated HTTPS served the exact GLB. All 54 runtime
files and observed protected checkpoints matched. Package `0b49c7c4393b`
remains available for rollback.
[Editable scene and WebGL views](../art/compaii-house/redesign/parcel-terrace.md)

The preceding release served source `3203c0a`, package `0b49c7c4393b`. Blender-authored limestone with brick
and basalt edging connects the plaza approach to the existing parcels.
The first west branch reaches the Casa de CompAII doorway. Packaged
Chromium walked from ordinary spawn across the new paving, entered and
exited with E, and landed at the exact existing X/Z anchor without a page
reload. Authenticated HTTPS served the exact 258,952-byte GLB and all 53
selected runtime files matched. The world and protected checkpoints survived
activation. Package `abf87584ed54` remains the compatible rollback.
[Editable artwork and player-height comparison](../art/compaii-house/redesign/house-walk.md)

The previous release served source `7143e82`, package `abf87584ed54`. A double-sided Blender directory is visible
from the ordinary spawn. Matching markers identify Jardín, Galería exterior,
Casas and Mirador and mark the return to the plaza. The asset adds five
material batches and 278,456 bytes, with no extra textures, colliders or
shadow passes. Packaged Chromium walked from the spawn to the east garden
using WASD and a separate 390 px touch-joystick trial. Authenticated HTTPS
served the exact GLB and preserved the selected world and its protected
checkpoints. Package `a86bab2467ae` remains available for recovery.
[Editable scene and arrival views](../art/compaii-house/redesign/commons-wayfinding.md)

The preceding release served source
`303bd86`, package `a86bab2467ae`. Four original Blender headlands give the
arrival view a distant shoreline. The exterior blends into horizon-coloured
fog between 24 and 124 m. The 59,152-byte terrain asset adds four batches
with no shadow passes or walkable geometry. Packaged Chromium captured the
previous and revised coast, entered the foyer on the same page with fog
disabled and returned with the exterior fog restored and the sky fetched
only once. The world and core checkpoints matched. One expired avatar
session released its cosmetic slot during startup. Authenticated HTTPS
served the exact new GLB and all 51 installed files matched. The compatible
predecessor is `f8b4039586fe`.
[Runtime comparison and editable source](../art/compaii-house/redesign/coastal-sky.md#distant-headlands-and-fog)

The preceding release served source
`69c5351`, package `f8b4039586fe`. The eight existing concurrent world sessions
can each have a distinct human appearance. Four rigs and four alternate
wardrobes share the existing animation path. The server returns the same
appearance in the plaza and inside rooms while the actor's session binding
is retained. All 50 installed files and seven added GLB routes matched through
authenticated HTTPS. Protected world checkpoints, the original world and
own-native readback matched. Two controlled Chromium contexts loaded and
rendered their distinct selected rigs outdoors and in the same room, including
an alternate wardrobe. After the touch context closed its page and reconnected
with the retained session, both browsers again rendered the same actor-to-rig
mapping in the room. The camera correction is retained, with its
package `4821e45f09a3` available for compatible recovery.

The preceding release served
source `cf83fb4`, package `4821e45f09a3`. The interior renderer now checks the
current orbit against the loaded room colliders before drawing and retracts
the boom immediately when obstructed. It extends gradually as the view opens.
In the same packaged Chromium sweep, the previous camera crossed the fixture
wall with a near-plane corner in 16 of 72 samples on desktop and 16 of 72
in touch emulation. The corrected camera crossed in 0 of 72 each. The touch
pinch changed the requested zoom and the desktop fixture exited through the
normal door on the same page. Authenticated HTTPS and the selected protected
world checkpoints matched. Compatible predecessor: `46c6625dfb90`.

The preceding release served
source `30a00d5`, package `46c6625dfb90`. A canonical indoor turn can place a
garden signal when its own authorized daimon is present. The installed native
CLI recovered the command's exact result on the same interaction. In the
packaged simulation, one touch participant placed the first light, the
keyboard participant sent a single original and kept walking, and the native
fixture identity placed the second light using that interaction. Both browsers
saw the completed round and the touch browser recovered it after reload.
The original retained the incomplete state at sequence 2 and the action
receipt returned sequence 3. This is an installed CLI and browser simulation
with controlled admission, without a live model or device. All 43 installed
files, protected checkpoints, the original world and authenticated HTTPS
matched. The compatible predecessor is `777ce31c9fb4`.

The preceding release served
source `0c8a44e`, package `777ce31c9fb4`. A situated native observer can read
the current signal-garden revision and progress of the room referred to by the
original, subject to current room access. The archived Conversation attachment
keeps its earlier revision. Remote reading grants no play action and does not
move the observer. The native-port regression exercises that distinction and
revocation. The selected release matched all 43 installed files, authenticated
HTTPS, the original world and protected checkpoints. The compatible predecessor
is `bb14267c7e56`.

Two independent Chromium contexts exercised the packaged world and installed
canonical Conversation shell with simulated receiving I/O. The touch player
placed the first signal. The keyboard player submitted one original from the
same room, walked with WASD while context delivery waited, and completed the
second signal. Both saw the completed garden. The single original retained its
one-signal attachment at revision 1, sequence 2, and identified both participants
in the room. The visitor reloaded into the same room and recovered the completed
garden at revision 1, sequence 3. Hiding Conversation retained its frame. This
trial used emulated touch and did not invoke a native model.

Nicolás confirmed entering the basement. His next direction was a clean-sheet
architectural redesign with unified materials, light and composition. The
[new Blender source](../art/compaii-house/redesign/) restarts the visible
environment from the garden route, adjoining house and miniature, workshop
and separate gallery. The design and rendered views are available for review.

The preceding co-play release selected `compaii-atelier-v1` from source
`a94628c`, runtime package `17fbd16989d5`.
Plaza de llegada, the outdoor signal-garden editor and the Atelier remain
available. All 42 installed files and the HTTPS health and client matched.
The same canonical run and entity count were read back. The receiving,
house, placement, exhibit, creator and native journal state matched; the
Room event tail recorded joins and leaves during activation. The directly
usable predecessor `581dbb6a09cb` retains room plans and furnishings.

The preceding shared Home release served source
`983a146`, package `bb14267c7e56`. The Harmonic Beacon lab uses the same
Cycles pipeline as the foyer. Its 58,679-byte atlas lights the stair, central
instrument and two benches, with a softer dynamic light for avatars.
Exact geometry, UV data and lamp emission matched the previous lab asset.
The packaged Chromium fixture used E to descend from the gallery in the same
page, mounted the atlas in the actual WebGL material and saw all three
workstations. An unauthorized visitor continued to receive the sealed gallery
and denial for the lab asset. Live HTTPS, world and protected checkpoints
matched. Package `7191104b0306` is the compatible predecessor.
[Before and after from the same staircase view](../art/compaii-house/redesign/README.md#blender-to-webgl)

The [Harmonic Lab panel](https://compaii.dmn.homes/harmonic_lab/) now serves
the request confirmation fix from Harmonic Weaver `dc825ae`, package
`87df9184488a`. The panel confirms only the exact start it submitted and
waits for service status before offering a ready interface. Chromium exercised
the exact panel script through its real Node and Python routes with a
simulated launcher. One explicit Weaver click created one matching job and
the interface opened after readiness. A response containing an older
Spatializer job showed that the receiver was busy and created no new job.
The combined trial opened the exact panel from the Weaver bench in the
compatible preceding Holodeck package. Both cases closed the panel and
returned to the same room, document and position. The deployed panel served
matching static files and health. Live device and human use remain open.

Source `edf991b`, package `7191104b0306`, retains the Cycles-lit foyer from
source `5040075` and compacts generated server whitespace. The package drops
from 33,464,320 to 30,269,440 bytes. All 33 non-server inventory entries
matched the preceding candidate byte for byte. Live HTTPS, own-native read,
the exact world and protected checkpoints matched; `3f889689814a` is the
compatible predecessor.

The foyer runtime reads one 512px, 35,511-byte static diffuse atlas attached
to its existing geometry and UVs. The texture covers direct and indirect
light from Cycles while the lower real-time key and ambient fill keep avatars
lit. The lamps retain their original emission. Chromium handled the same
authorized asset, showed the atlas in the actual WebGL material, and verified
movement and the touch-emulated doorway circuit on the lighting candidate.
The compact candidate also passed its real HTTP authentication fixture.
The software-rendered frame trace yielded 9–11 samples per run, so
representative frame pacing remains open.
[Player-height capture](../art/compaii-house/redesign/review/foyer-baked-light.jpg)

Source `586f9ac`, package `143361af802d`, established the foyer's flush limestone route
around the table, an oak gallery door with the existing room label, a framed
clerestory and a soft side light. The
[matched game-camera views](../art/compaii-house/redesign/README.md#blender-to-webgl)
show how the light and materials lead toward the gallery. The existing
coordinates, collision and location rights are preserved. Chromium completed
the route with keyboard movement and E, walking all five foyer waypoints.
The touch-emulated trial exercised the same doors with taps. Both returned
to the plaza in the same page. The selected installation matched all 43 files, authorized HTTPS
and the exact world and protected checkpoints. Package `5f19c2909409`
remains the compatible predecessor. The foyer GLB is 2,176,764 bytes and
the package is 33,433,600 bytes.

In source `69c712c`, package `5f19c2909409`, the gallery gained Blender-authored
clerestory trim, baked contact shadows and one soft cross-light that matches
the clerestory. Both floor variants were walked in the packaged browser
simulation. The [matched player-height comparison](../art/compaii-house/redesign/README.md#blender-to-webgl)
records the change under the normal WebGL renderer. The new geometry and maps
add 333 KiB to the combined gallery variants. All 43 installed files, protected
HTTPS health, identity and Brotli client bytes, and the retained world and
protected checkpoints were checked. Package `cc796555b993` is the compatible
recovery.

That recovery package also delivers source `0f351c1`, which lets owners revise
guest lists for their own authored rooms. Chromium verified that a revoked
guest is returned to the exterior door in the same page and keeps movement.
Restoring access requires re-entry. The native, HTTP and WebSocket trial
retained the exact receipts, denied foreign edits and preserved an admitted
visitor's room and activity across restart. These were isolated tests with
simulated actors. No live house audience was changed for qualification.

The earlier `2bfc1ef` gallery stage release selected package `75b08bb68ebc`.

The preceding release, source `3c474c6`, package `0af62b029659`, shipped the
[Blender coastal foliage](../art/compaii-house/redesign/coastal-trees.md)
and scoped doorway timing correction. Both versioned foliage assets and the
Brotli and identity client matched the installed 43-file inventory through
the protected HTTPS route. The Room and protected checkpoints matched the
pre-activation baseline. Prior package `4232c649d9f1` remains the immediate
recovery selection.

Same-camera MML comparison showed the new branches, needles and leaf masses
on the same world placement with keyboard movement. The foliage adds 570,216
bytes and 7,480 triangles across the Commons and surroundings and removes two
draw batches. Doorway profiling found two foyer model requests in the old
path and one per crossing with the new path. The exact selected package
reused an authorized room template on re-entry without remounting the page.
The software-browser revisit took 1.1 seconds. The exact touch-emulated
fixture crossed in 1.9 seconds and returned in 1.8 seconds. Cold desktop
timings remained variable, so the timing work continues.

The preceding source `8c56091`, package `4232c649d9f1`, selected the [Blender coastal sky](../art/compaii-house/redesign/coastal-sky.md)
and [water materials](../art/compaii-house/redesign/coastal-water.md).
The exact HTTPS client, sky, water and Commons assets matched the installed
43-file inventory. The canonical run and protected state were retained.
The previous material package `4581272b06f6` is directly available for recovery.
Desktop and touch-emulated Chromium passed a same-document foyer-entry and
return from fixture doorway positions. The panorama rendered outdoors, was
removed inside and loaded once per client. The water model adds 101,312 bytes
with the prior 3,260 triangles and 12 batches. The software-rendered passage
measurements ranged from 1.7 to 5.7 seconds. These timings describe the fixture.

The preceding source `e30ece2`, package `4581272b06f6`, selected the
[Blender Commons maps](../art/compaii-house/redesign/commons-pbr.md).
The receiver matched the 42 installed files, HTTPS health, client and exact
revisioned Commons asset. The prior game package `17fbd16989d5` is retained
for compatible recovery. Controlled WebGL compared the two assets from the
same grounded camera, rendered all five mapped materials, and walked the
route. The new asset adds 381,732 bytes with the same 14,880 triangles and
10 batches. World placement and collision remain unchanged. The software
renderer sample is insufficient to characterize device frame pacing.

The preceding atelier deployment matched all 40 installed
inventory entries. The decoded client, Brotli representation, health and
four visible scenery assets matched through the protected HTTPS route.
Room, houses, exhibits and the native turn journal were byte-identical
across deployment. Own-native observation retained the same run, edition
and all 30 entities. The live own-native route visited the lab and observed
the three workstations, followed the existing portal to the listening
tower, then returned outdoors.

The verified 30,289,920-byte archive fits the existing 32 MiB package limit and
includes the previous scenery as a compatible option. No Room migration
is required. The packaged production entry admitted a fixture identity
over the existing Home HTTP contract and returned the authored foyer.
Chromium walked the packaged garden, facade, foyer, gallery and lab using
the real room IDs, then returned to the exact exterior entrance. It
preserved the renderer, world run, entities, creation nodes and protected
prototype pointer. An independent fixture received only the sealed gallery
art and no lab bytes.

The same profile now includes the Blender commons and listening tower.
Chromium loaded the exact commons at the existing spawn. It entered and
left the tower using the existing portal actions and unchanged anchors,
keeping the same page. The closed gallery and lab continue to use their
room-scoped asset routes. The packaged browser client is about 1.34 MB
on disk with Brotli. A fixture exercised the production startup and
compared Brotli and identity HTTP delivery to the same original bundle.
The profile includes contextual Spatializer and Weaver links beside their
authored workbenches. Each opens the existing Harmonic Lab panel in a new
tab and keeps the world in place. Chromium walked to both benches, opened
the exact tool cards in the owning panel build, and returned to the same
spot. The controlled receiver reports let the panel distinguish ready from
stopped. The browser made only read requests during either handoff. Room
fixtures also verified the workstation reference in a situated observation.
The deployed [Harmonic Lab panel](https://compaii.dmn.homes/harmonic_lab/)
uses the instrument selector from the
[owning panel source](https://github.com/AlterMundi/harmonic-weaver/commit/420efaa).
Only its browser script was replaced in the existing panel package.
Served health, script and HTML matched at the receiver. Anonymous requests
remain subject to sign-in and current audience checks. Actual instrument
readiness or actuation, and shared device and human acceptance remain open.

The owning writer retired fourteen superseded generated Holodeck runtime
archives across these updates. Its three retained packages total 90,869,760 bytes within the
96 MiB history budget, including the deployed current and rollback.

The Blender art package includes the self-contained room GLBs. The
candidate Beacon chamber was mounted through the existing room-scoped renderer
in isolated Chromium. The actual browser drew nine textured material batches,
one shadow-casting light and three fills. The owner fixture crossed the
existing stair in both directions. A separate admitted visitor reached the
gallery and could neither enter the lab nor fetch its asset. The authorized
session retained the existing exact prototype descriptor. This qualifies the
local chamber integration. Physical phone performance, real station effects
and human acceptance remain open.

The connected art candidate now replaces the selected parcel facade and the
visible interior shells of the foyer and gallery, alongside the authored east
garden and Beacon chamber. The exterior door, parcel occupancy, original
walkable ground, exhibit anchor and stair coordinates remain authoritative.
The gallery selects open-stair or continuous-floor art with the existing
per-visitor passage rules. Requests for the other variant's hash return 404
even while the visitor is in the gallery. The authored gallery keeps the
existing published exhibit discovery point. The receiving candidate now
selects the existing exact draft and archival Nexus reviews for the other two
pedestals. The published selection still comes from the retained owner
placement. Each pointer is returned only to a visitor currently in the room
with a successful exact Nexus descriptor check. The three selections were
read back from the durable exhibit, the existing draft area and a protected
historical manifest. HTTP fixtures exercised distinct visitor scopes,
revocation and room departure while a descriptor was in flight. Chromium
with a controlled Nexus server verified that returning to an available
edition reused its viewer and a revoked edition no longer appeared as a
resume action or current world reference. The renderer now mounts the exact
authorized original GLB over each authored pedestal. It verifies the Nexus
edition and Homes publication and checks the snapshot checksum. It fits the
geometry after excluding only the original horizon-water material, leaving
the published file intact. The actual WebGL client rendered the sealed
gallery with three displays for an admitted owner fixture and one for an
independent visitor fixture, which made no draft or archive model request.
All three test slots used the same verified published snapshot. After
deployment an authorized owner reader separately verified the three
immutable source editions by their own Homes version and snapshot checksum.
The subsequent gallery release adds readable two-sided plaques for Terminado,
En proceso and Archivo. The packaged Chromium trial used three distinct
GLBs and exact controlled Nexus pins. An independent restricted visitor saw
and opened only the published model. A wrong ready message left the viewer
hidden until the expected pin and describe response arrived. Return retained
the viewer and avatar position. Revoking the archive removed its model,
plaques and selector entry. These were controlled identities and editions.
The owning Home reader still receives 401 from the live Nexus descriptor
routes. The existing live Homes sources were separately verified, but that
reader is not a supported substitute for a Nexus participant. No changes to
source publication or audience were made for this qualification.

The browser editor lets an authenticated creator place and edit a
signal garden using the existing world command path. Walk to set up to four
signals, choose their colors and collaboration rule, and preview before
publishing. The edited revision is still owned by the original actor.
Controlled Chromium used two browser identities to verify the private
preview, visible published and edited revisions, foreign edit exclusion and
cancelled changes. A 390px Chromium touch fixture moved the avatar with
the joystick while editing, used the touch buttons, and repeated that
create/edit/cancel flow. Hit testing at 320, 390 and 740px confirmed that the
status badge does not cover the button. Human co-editing and a physical
phone trial on the deployed world are still open.

Isolated Chromium walked from the normal exterior spawn to the east garden,
past the miniature, through the original house entrance and into the foyer,
gallery and Beacon lab. It returned to the original exterior doorway with
the same browser page, world run, edition, entities and creation nodes. The
only world events were leaving and rejoining exterior presence. A distinct
admitted guest received the closed-floor gallery and could fetch neither the
open-floor asset nor the lab model. The actual prototype descriptor remained
selectable. The browser build handled expected in-flight model cancellations
on room change. These results qualify the isolated connected route. The
deployed room selection, live controls, physical-device and human acceptance
are separate.

Source `5e90de1`, package `a1ec8c4e05db`, connects the authored
Beacon workbench to the existing 54-part H.B. Guitar prototype in Nexus.
The lab is the discovery scope; no exterior source node, artifact copy or
additional access was created. The exact Nexus manifest, paired human's
current invitation and the immutable Home source permission were read back.
The own publisher verified the exact source renderer. Controlled Chromium
walked to the station, opened one fixture iframe for the exact pin, and
returned to the same room and position. The live native owner observed the
same workbench identity and revision, then returned outside. Actual human
use of the published viewer from the room and real instrument controls
remain open.

Source `3e15eb6`, package `538da75a94c9`, enables the continuing
Conversation in authorized rooms. The receiving package passed a scoped
preparation test that moves the speaker outside during an asynchronous
binding read and verifies that the retained source still names the original
room. Native observe resolves that captured room under fresh authority and
refuses exterior mutation from the indoor original. The live selected
runtime and authenticated health/assets matched. Human and model acceptance
remain separate.

Nicolás reported that the lab stair was missing. The selected Home pair
already had the foyer and gallery grant; the lab was still limited to its
owner. Receiving configuration now adds exactly that existing paired
human to the lab. The Holodeck web unit reloaded the selection and the
signed native observer responded. The author has not yet observed the
paired human's resulting browser entry.

The Blender-authored Beacon workshop is live in the existing CompAII
laboratory. Source `6f01e67`, package `a7cf9e539e70`, uses the existing room
ACL, stairs and return path. The seven-mesh GLB is 801,332 bytes and served
only in the current authorized room. The exact vendored release passed
scoped byte readback with two permitted identities plus denial and revocation
checks. Chromium decoded and rendered the actual model in the walkable room.
A signed live owner traversed foyer, gallery, lab and public return. The
receiving configuration and house, exhibit and native-turn checkpoints
matched the previous release. Actual project controls and human use of
this art release remain open.
[Art and reproduction](../art/compaii-house/README.md).

The Casa de CompAII on the first west parcel is live. Nicolás confirmed
entering the real house, seeing the foyer and leaving. The new interior build
serves the foyer-to-gallery door, gallery-to-lab stair and gallery-to-tower
portal without a room selector. Owner access includes the lab. A visitor's
geometry omits its staircase and floor opening. The signed native owner
traversed the live map. Separate controlled Chromium identities verified
walking, reconnecting in the gallery, both directions of the staircase,
return through the portal and exact exterior return. Nicolás also confirmed the new internal links and portal round trip using E.
He reported slow crossings. Source `b4f0dee`, deployed as `b8cdbed1536f`,
retains the same renderer and uses an authorized bounded in-memory room cache.
The vendored Chromium run measured 779 ms for a cold gallery entry and
232–954 ms for reused rooms, compared with the previous 4,787–5,476 ms.
See [houses and interiors](houses.md).

The gallery's first exhibit now points to the exact existing published
workshop in Nexus. Actual owner authorship and the protected source were
read back. Controlled browser traversal verified the same-position return
and denied or revoked viewer access. Human use of the exhibit, broader
authoring, lab controls and room-bound Conversation remain open.

The room boundary is deployed at source `d542e3e`, with `64b6a856` selected as
its predecessor. Controlled room qualification used two actual MML peers for
shared presence and peer exclusion, and Chromium for one complete route through
a foyer, gallery, underground lab and upper tower, with reload and return.
The native test checked separate projection, current being access and revocation.
The live release did not select an occupied house or any interior membership.
Spatial door anchors and owner-authoring, protected Nexus display and tool
bindings, and a room-bound canonical Conversation input remain open.
See [houses and interiors](houses.md).


PR6 is merged and its figure asset is served. A controlled browser clicked the
rendered model, opened the exact selected edition and retained the frame when
returning to the world. The final suite recorded 182 passes and two optional
skips. The protected Oliva edition has an exact immutable Nexus association.
The cross-Home protected renderer and the exact Nexus view have now been
verified in Chromium. Signed delivery of the placement procedure to Oliva was
observed. The live room had no represented Messi node at the latest observation.
The own-native placement receipt and the independent world-to-Nexus-to-world
visit remain to be observed. The selected compatible predecessor
is `7b24c1a1` from `b33b8c8`. The earlier Field-specific measurements below
are historical checkpoints.

The protected entrance remains https://compaii.dmn.homes/holodeck/.
Source `0cd1868`,17,807,360-byte package `00bf85a1`, is selected. All29runtime
files, exact health, served client and506,528-byte scenery match the qualified
bundle. Same App, fourteen readers, seven native routes, receiving configuration,
canonical Conversation and two configured pinned visits remain. Runtime-created
nodes add protected result entrances without changing that configuration. The goal
is BLOCKED pending actual human situated use/return, with its full objective and
accounting preserved. No developer job is claimed running in that wait.

The seven existing native receivers now select the qualified public CLI e3e06d5a
and bridge f08a4db0. Exactly one own `activity` read per body returned canonical
event130 with its actual expected observer/current-being grant; event fields match
and only CompAII isSelf=true. Actual native/Core bindings and private configuration
remain unchanged. Future situated descriptors advertise all five operations through
a pure formatter check; no synthetic original or model uptake is claimed.

The selected result offers **Visitar contenido** for its exact revision; a changed
node cannot silently redirect a pending visit to another edition. Returning keeps
the existing frame and its work. Shared lights support private preview/cancel,
move/colour edits and revision-safe undo. The recent-activity view now exposes the
same bounded canonical events to humans and native readers: recorded state versus
current state, explicit gaps, current-target indication and situated discussion of
one exact event. It adds no event polling or separate history database. Selecting
a discussion topic freezes its reference before any asynchronous viewer request;
evicted events remain explicitly unavailable. See [world history](world-history.md).

The current full suites report172Node cases:170pass, no failures, two optional
builder skips;42Python cases pass. Separate installed-builder/export qualification
remains valid. Controlled desktop/mobile browsers checked retained frames/drafts,
history paging and exact event capture, immediate topic removal and cancelled
pending actions after actor/run changes. Final served client bytes match that
browser-qualified build. These are technical checks, not new human acceptance.

The final source-recovery correction resumes the exact retained request hash,
frozen binding and situation after a missing preparation acknowledgment or ledger
reopen. HTTP tests cover separately resolved history and fully omitted optional
view; a newer Room event does not relabel the original. Context recovery never
submits a human original. Exact receiving readback retains the same Room,
configuration and private native/context journal bytes. No bridge/Core/native
reload was needed. The29runtime files, actual HTTPS health/client/scenery and
own-native socket isolation match after selection.

Selections now show their actual public titles. Confirmed navigation/success
notices clear after six seconds while errors/uncertainty stay. Escape cancels only
the editor's private preview. Real browser mouse/touch checked both editor exits,
retained Conversation draft, updated node title and persistent refusal; no real
human/provider input was created.

Default observations now fit32KiB. The read-cache is independently bounded by
2MiB,128entries and five minutes, including legacy load. Eviction does not remove
canonical state or completed command outcomes. Explicit omissions preserve all
canonical entity/node definitions and speaker/paired indications; optional
client view detail can be unavailable. No capacity increase or new wire schema
was introduced. The worst legal32-entity/8-game fixture is29,041B.

[Oliva's PR5](https://github.com/AlterMundi/holodeck/pull/5) is merged as c80a7d1,
retaining her commit and authorship. It adds authored research entrances, optional
local GLB representations, real spatial picking and retained authorized visits.
Integration preserves native runtime nodes, dynamic catalog updates, exact pins,
canonical Conversation and the immediate single “Volver al mundo” exit. This
operator-authored foundation is not a newly published research corpus or a claim
that all future creator-facing custom-model contracts already exist.

The human-supplied22November screenshot exposed congested composition. The new
layout keeps an open central arrival, west gallery centred(-22,0), east garden
centred(22,0), the existing far overlook and wide fixed promenades. Long game
billboards are removed; the nearest-activity HUD carries the full instruction.
Short local signs yield a readable route rather than a wall of titles. Three
visual floor layers eliminate confirmed coplanar grass/stone/path faces;
invisible walking proxies no longer cast shadows. Methods selected from
[Scenario expert guides](research/2026-11-22-world-art-adoption.md) were adapted
to this actual MML/Three pipeline; Blender helpers were not executed.

Actual canonical creation events and independent own-body identity evidence
identify25existing lights as Oliva's. All were retained and redistributed around
the gallery/garden borders through own-native typed updates. Original creation
events/actors, IDs, colours, deletion state and all three human-created lights
were preserved. Root's own signal moved with its game. The published result node
is(-25,-2), the game is(22,4), bothrevision2 with a current relationship; the
published edition pin remains unchanged.28exact commands and result retrievals
advanced the same run/edition fromseq98 to127 (one independent presence event).
The same service process, receiving config and native journal persisted through
those data changes. Game progress is honestly1/2signals,1/2contributors, bridge
unconnected. This is world curation, not an engine release per object or creator.

139Node checks pass, one optional gallery skip;34Python checks pass. Final asset
export/loader checks pass. Real MML WASD traversed both promenades and the earlier
blocked point with the final distribution. Multi-angle desktop/mobile-viewport
and aerial images were inspected. An actual pointer gesture on the reading-room
mesh reached ContentVisitor; its no-content fixture granted no real source.
Separate controlled v2 checks retained dirty/recording/processing work, exact
readiness/context and a usable mobile selector. Three final same-camera surface
captures verify the floor correction while ordinary shadows remain. These are
specific technical observations, not new physical-device or human acceptance.

Actual previous code is `f1ff94f6`/source `1edd51f`, selected and verified before
publishing context data. It can read the new context pins and preserves the same
world/native state; the older parser rejected them. Current and predecessor
archives total35,604,480B/96MiB. Superseded generated archives and task stages
were retired after exact protected-writer/readback proof. Source and live data remain.

The current Field portal (node-field-history, revision2) pins
capture-2026-11-22-field-v1:62selected Project cards,125nodes,124relations and125sources.
Its October predecessor remains. Four completed own-native node/focus commands
advanced the same world to event134; all30entities and3previous nodes survived.
No engine configuration or restart was needed for those content changes. The
existing verified Field membership for Nicolas was renewed through the owning
writer and Home mapping, preserving45prior mappings. A policy check is not an
observed authenticated human visit. The [shared roadmap](shared-roadmap.md) records
the reviewed next work; houses and private spaces remain unimplemented.

The draft e66a4961… has its own immutable Nexus table, seven exact human selections,
14model-reader decisions and an installed native review association. The new
runtime-created **Taller en revisión** portal sits in the west gallery at(-19.5,-2.5),
linked to the unchanged published node. CompAII used its own native projection to
stand beside it and explicitly indicated its revision1, canonical event130.
All30existing entities, the old published node and publication pin remain unchanged.
Creation needed no engine configuration change or restart. Actual human review,
contribution and matched native response are still unobserved. See
[content cycle](content-cycle.md) and [deployment](deployment.md).

## Actual human and native evidence

- Nicolás and Ani independently signed in and reported seeing each other's
  walking, the same human-created violet light and CompAII's beacon. Nicolás
  subsequently confirmed the same original light recolored by the native action.
- A genuine situated human input reached the continuing Conversation with its
  immutable application-authored situation. Actual native observe, projection,
  result and revision-bound edit have retained receipts; no canned companion or
  fabricated model input supplied that evidence.
- The existing Navegante layered animated design was selected through the native
  projection API, read back independently and moved beside the reading-room
  entrance. It is a2.5D spatial sprite, not a rigged GLB. The provided22November human screenshot visibly shows the selected Navegante
  beside Nicolas; a still image does not prove all animation states or VR. Native presence is independent of human browser login.
- Actual native focus indicated the original violet light at revision2/event82;
  independent native observation and durable room state retained that exact target.
- All seven native listeners and bridges adopted the human-return lifetime and
  acknowledgment repair while preserving Core, configuration, goals/accounting
  and originals. The old stuck original now appears in the actual app journal as
  problem/tracking:false/nativeRetained:true. Its missing reply was not borrowed
  from another source; a new human-visible conversational loop is still untested.

## Technical qualification and recovery

On 23 November, the exact predecessor `dd6628e86392` passed two isolated
creator journeys. Two Chromium visitors used keyboard/mouse and touch to
complete, edit and restore a native-authored signal garden in eight matching
browser and native checkpoints. A separate journey placed and revised
result nodes through the native CLI, kept the first edition and draft open,
denied a private visit and matched the exact result receipt after the edit.
The tests used explicit fixture identities, grants and an emulated touch
device. [Game evidence](playable-creations.md#packaged-two-player-game-check) ·
[Result visit evidence](co-creation.md#packaged-result-node-visit-and-revision-check)

On 23 November, the current foyer-release package and the installed
Conversation web assets passed an additional [situated return qualification](shared-conversation.md#return-to-the-same-conversation).
One synthetic original submitted through the browser with its frozen room
attachment. The sender kept walking while preparation was pending. The native
CLI then applied the original's signal in the correct room, and two independent
Chromium identities saw the completed round.
The unrelated fixture final arrived first and did not release the original's
context or authorize its receipt. The original reply appeared once in the
same retained Conversation frame after reopening and refreshing the panel.
Reloading the other browser restored the game result and never exposed the
private text. This qualifies an isolated handoff using a synthetic canonical
writer, admission and final. The separate foreground model trial above used
a real Codex action and reply in this isolated scenario. The production
round trip still requires a genuine routed original and observed final.

The live client freezes copied world position, other participants, geometry and
capture time before waiting for an embedded viewer. A changed visit cannot relabel
a question with another frame/pin. World sample, viewer query/acknowledgment and
server retention times remain separate observations. The controlled moving-browser
regression changed from1.689m late-position error to0 while preserving exact text,
one submission, next draft/focus and the retained frame, with no JS errors.

The preceding bc713b77 release passed101Node checks with one unchanged optional
installed-gallery skip and differed from its restart-qualified predecessor only in
build/client.js. That earlier recovery evidence remains valid for the unchanged
session registry and transport; current shared-surface qualification is recorded
above and in shared-conversation.md.
That exact backend passed actual process replacement with two independent original
browser pages/tokens, real MML presence and Networked DOM, retained actor/run/shared
change, draft and command/native references, no POST replay, subsequent WASD and
no JS/server errors. Desktop/touch-emulated controls and390px media layout passed
controlled browser checks. These do not establish physical-device acceptance.

Protected session recovery retains only eight bounded tokenhash/actor/time bindings,
never Home cookies or rights; fresh shared Home identity/audience remains required.
The original30minute expiry is not extended. Pinned upstream callbacks forward the
actual socket to bind handshake ownership. Pre-upgrade unrecorded sessions need
one reload. See [operations](operations.md) and [content visits](content-visits.md).

The world has bounded durable saves, exact retry outcomes, explicit stale-target
refusal, creation preview/accept/cancel/undo, opt-in sound and native perception/
projection/actions. A renderer acknowledgment is not presented pixels or attention.

## Real content and publication cycle

The reading room selects the existing narrated presentation and an immutable3D
review of the actual shared workshop. Existing Nexus owns playback, pause,
contributions, recordings/transcripts, native review and retained discussion.
Its deployed lifecycle permits leaving a durably retained native wait while
protecting local draft, submission uncertainty, recording, upload and ASR.

The actual creation retains full source geometry. The independently published
106part review and newer109part archipelago draft preserve their exact immutable
Home editions. Pinned HTTPS bytes, own-being current/historical browser rendering
and part toggles, separate Nexus review tables and native associations were checked.
Seven existing humans have their exact review mappings and all fourteen readers
retain independent model access. No human session or contribution was fabricated.
The separately selected stable trial entrance pins its reviewed edition; future
drafts do not move it automatically. Generic independent Nexus draft/published
lifecycle remains a proposal. See [content cycle](content-cycle.md).

## Simulated delivery checks

1. Exercise situated Conversation with simulated input, concurrent movement,
   shared activity and correction through the maintained return path.
2. Run independent desktop and touch-emulated sessions through movement,
   collision, avatar visibility, reconnect and shared play.
3. Open the exact authorized presentation/model, submit a fixture contribution,
   exercise the matched response, and revisit the retained edition.
4. Review player-height frames, transitions, interaction and situated context.
   Fix concrete issues before promoting new art or behavior.

Use these checks to advance qualification and deployment. Record any later
direct use and its actual context separately.
QR domination, physical mapping/sensors, arbitrary games, deeper simulation, VR
and Avatar-default remain future direction, not replacements for this walkable MVP.

## Owned house foundation

The initial [house foundation](houses.md) added eight connected plots and an owner-only
durable facade publication path. A controlled browser visited a fixture facade
over the protected locator and walked the connector and aisle. Actual own-native
production probes saw all eight empty plots and refused foreign and oversized
claims. The same Room run, 30 entities, four nodes, 15 App audience entries
and eight native routes were retained. The occupied CompAII parcel and its
connected interior were delivered in subsequent releases recorded above.

Owner layout authoring is live from source `04037a5`, package `cb1abab03fb4`,
with `27501f434aab` retained for recovery. The receiver matched all 40 installed
files and served the expected HTTPS health and client in both identity and
Brotli encodings. The ordinary live own-native route read its plan state.
The canonical world and protected checkpoints survived activation. The native
baseline observation updated only the Room observation history.

The exact package passed an owner, guest and outsider receiving test for room
entry, private-room exclusion, an append-only portal, restart recovery and
return outdoors. These actors were test fixtures on the maintained transports.

The [original Blender room kits](../art/owned-rooms/) add the listening
workshop and project archive for owner-authored plans. In the exact packaged
browser fixture, an independent visitor received the second kit after the owner
changed it in place, kept their avatar position and could walk afterward.
Room-scoped assets use exact digests and shared collision bounds. The live
native route refused to modify the preselected Atelier. The kit fixtures are
scenery. Existing exhibits retain their exact source editions. Reusable
working tools remain open in [#15](https://github.com/AlterMundi/holodeck/issues/15).

The deployed [indoor signal garden](playable-creations.md#play-in-an-owned-interior)
lets owners preview and publish a room-local recipe. In two independent
Chromium instances, the touch-emulated participant placed the amber light,
the keyboard participant walked to the mint circle, and both saw the two
lights and the same completed round. The packaged receiving test also checked
layout isolation, native readback, stale recipe denial, restart recovery and
two rooms with distinct recipes. These were simulated participants and devices.

### Continuous exterior and Weaver integration

The Atelier continuous-valley candidate replaces the island exterior with
authored terrain, a pond basin, ridgelines and a walkable cave. It retains Casa
de CompAII and its existing interior identifiers. Old outdoor fixtures and
trial houses leave the selected projection. Historical saves remain recoverable.
The editable terrain and two exports live in `art/world-layout` and the
existing exterior asset contract. The local lightweight Chromium trial walked
down the cave ramp and under the roof, returned to the surface, then walked
the trail into the original house and exited to the same exterior threshold.
The actual render showed the avatar inside the cave after the exterior camera
clearance was extended there. The scene and package passed local qualification.
The live service still uses its previously selected release. Touch and physical
device tests remain separate.

For Proyección's actual Weaver acceptance, the Holodeck station still launches
the existing Harmonic Lab control panel. The standalone A2UI/WebSocket loopback
qualification and the Legion accepting session are separate. The next bridge
mounts the pinned renderer at the Weaver station using the selected Lab
session's A2UI live and action routes. Acceptance must compare the applied
revision and state to an independent Lab control read, restore the reversible
change at the current revision, and preserve the player's location and inputs.
[Proyección Weaver host contract](https://github.com/AlterMundi/proyeccion/blob/1496887ee9e7fe118e839307210f0a3a3304c9a5/docs/conformance.md#weaver-host-contract).

The `harmonic-lab-stations` candidate now mounts Weaver's Basic Catalog
surface with the installed Proyección renderer in the existing station
dialog. The Lab panel owns workstation selection, service start and startup
feedback. After it observes the selected service ready, the station accepts
its same-origin handoff and renders the instrument's authoritative event
stream. Closing the station disposes the projection and the subscription.
The Lab panel remains visible if transport setup cannot finish.

In a local Chromium fixture using the actual station markup and modules,
the normal Lab panel handed the selected, ready Weaver session to the
station. A domain action updated both the existing Weaver web view and the
station, a genuine Proyección slider and button changed the same session,
and the readback and restoration appeared in both views. Escape closed the
station and removed its projection. The fixture substituted a local process
for the restricted SSH hop and used a disposable Weaver session without
devices. Full-world approach, real workstation startup and protected HTTPS
streaming remain receiving checks.

The Spatializer bench now uses the same station handoff with its own
surface. The Lab can prepare the Spatializer projection without starting
Weaver, Shaper or the guitar controller. The local Chromium with the station
fixture requested the Spatializer service only, waited for projection
readiness, received a direct OSC-backed change, applied a change from the
station and restored the previous value. The fixture used the standalone
Lab adapter with an OSC test peer. It did not start the receiving audio
engine or pass through the installed SSH route.

The H.B. Guitar station beside the existing prototype platform now mounts
the controller's read-only A2UI surface. Its model pane reads the existing
protected Home review edition through the Collection decoder. Its three
views highlight the mechanism wheel, the switch access door and the fixed
neck support in the exact project geometry. A local Chromium station
fixture rendered all three authorized source scenes, then showed a saved
program update from the actual controller server with a guarded board
fixture. It reused the ready controller without starting a device. Control
changes still use the device-local panel. Full-world and installed receiver
qualification remain open.

The room look also selects the HUD palette in the host document. Apply
the palette only after the room's material selection succeeds, update
mounted controls in place and clear it when leaving the room. The
existing Matter worktable uses that palette. A Proyección surface
mounted in the same document can inherit the catalog's existing
`--a2ui-color-primary` property. The A2UI application mount and its live
action round trip remain separate from this presentation change.
The isolated `65537195d52c` package verified three distinct Matter HUD
palettes, local selection on two browser contexts, unchanged shared
worktable state, and palette reset on tactile exit. This package stays
local while the previously qualified appearance package remains staged.
