# Authored character motion

## Current motion feedback

Nicolás reports rapid joint and position corrections in the live companion,
including occasional visible skips while following a walking avatar. Compare
the same gait in the Character Studio and the live exterior. In the exterior,
measure world-space displacement, step contacts and follow corrections on the
same route at steady and uneven cadence. Keep this in
[Holodeck #21](https://github.com/AlterMundi/holodeck/issues/21).

Nicolás requested a bespoke human avatar with the same rig and animation
quality bar as Navegante. He selected the explorer in the supplied front,
profile and back concept and provided a personal portrait for likeness. The
portrait and concept remain in the private conversation. The existing avatar
remains selected during authoring. Its water compositing is a separate
rendering correction.


Scope: the local presentation of the human avatars and the CompAII robot.
Physics, network authority, the pose protocol, renderer and HUD stay as they are.

## Starting evidence

`2d82a5d` was driven through its actual controller, packaged GLB and
`ToroidalLocomotion` in Node (`tools/avatar-motion/rig.mjs`).

| Route | Teleports | Largest lag | Planted-foot slip, mean / worst |
| --- | --- | --- | --- |
| Interior, player 1.65 m/s | 0 | 1.5 m | 0.58 / 2.89 m/s |
| Interior, player 5 m/s | 1 | 10.2 m | 0.77 / 3.63 m/s |
| Exterior walk, 5 m/s | 1 | 9.5 m | 0.86 / 3.89 m/s |
| Exterior run, 8 m/s | 3 | 9.5 m | 0.93 / 4.01 m/s |

The feet were at ground height. The robot read as floating because its feet
slid, not because of its altitude. Its ground speed was capped at 2.4 m/s
while the player moves at 5 and 8, and past 11 m it was repositioned in one
frame. A clip with one stride length cannot hold contact while it blends with
another, accelerates or turns. A short route does not reach steady gait, which
is why the Matter fixture could not show enough foot travel.

For the humans, yaw followed input in about 0.1 s in the air and at once on the
ground, bank stopped at 10°, the torso was held at its bind pose, and all tilt
pivoted at the feet. The swim pose was keyed by feet depth alone. At the
surface the shoulders are 0.46 m above the water, so reaching arms showed.

## Practice

1. **Block poses first.** Each phrase has anticipation, action, contact or
   extreme, and settle. Storytelling poses are readable in silhouette.
2. **Weight before limbs.** Hips lead, the torso counters, the head keeps the
   line of sight, then arms and cape follow with delay.
3. **Contacts are constraints.** A planted foot keeps its ground point. Legs
   are solved to it. Stride length and cadence follow measured speed.
4. **Time with spacing.** Fast out of an extreme, slow into a hold. Pauses are
   authored: the swim glide, a glance, the beat before an idle gesture.
5. **Respond at once, finish fluidly.** Physics never waits for a pose. Visible
   heading, bank and lean are critically damped followers of real motion.
6. **Three separate questions.** Physics says where the body is. The medium says
   what it is in. Presentation chooses pose, tilt, pivot and blend.

## State gates

`src/avatar-medium.mjs` owns the medium for either character, with depths for
its own body and hysteresis at each edge.

| State | Gate | Presentation |
| --- | --- | --- |
| ground | supported, water below the wading depth | stock gait plus accents, robot foot planner |
| wade | supported, water above the wading depth | ground gait, arms clear of the water |
| surface | floating at draft over deep water | upright scull, prone stroke when travelling |
| submerged | shoulders under water | stroke with a streamlined hold, pitch by travel |
| air | explicit flight, or unsupported | launch, hover, glide and bank, flare |

Edges: touchdown absorbs by impact speed. A hard stop braces and settles.
Crossing the table boundary or any discontinuity resets to a rest state.

## Acceptance

| Check | Bound |
| --- | --- |
| Robot planted-foot drift, level ground, 0.4 to 8 m/s | under 5 mm per contact |
| Robot following a 5 and an 8 m/s player | no repositioning, lag under 5 m |
| Robot foot travel | at least 0.25 m in the body frame at walking speed |
| Robot sole under ground | under 15 mm |
| Human crouch, absorb and brace | ankles within 1 mm of the mixer's contact |
| Airborne 90° input | settled in 0.4 to 1.1 s, bank 15° to 32° in forward flight, no overshoot over 2° |
| Human hands at the surface | below the waterline in every established swim and scull phase |
| Frame rate | same result at 60 and 20 fps within the bounds above |
| Reduced motion | no idle, accent, bank, lean, stride or jaw movement |
| Peer | same medium and poses from position and the shared pose cue only |
| Speech | `anchor-mouth` stays unkeyed and returns to rest |
| Cost | under 1 ms mean per character update in Node |

Evidence kinds are kept apart: numeric samples of the runtime modules, Blender
renders of those sampled skeletons, and the actual browser with its own camera.

## Candidate checkpoint, 25 November 2026

Status: implemented and verified headlessly. **Not yet seen in the game
renderer.** The candidate is not packaged, staged, pushed or deployed.

| Part | Source |
| --- | --- |
| Robot clips, 24 | `art/compaii-avatar/motion.py`, packed scene, registered GLB |
| Robot layers, gestures, jaw, blink | `src/companion-figure.mjs` |
| Robot contacts | `src/companion-gait.mjs` |
| Robot placement, medium, bank | `src/companion-avatar.mjs` |
| Medium gates and timing | `src/avatar-medium.mjs`, `src/avatar-motion-curves.mjs` |
| Human phrases | `src/humanoid-flight-poses.mjs` |
| Human blending, pivot, absorb, brake | `src/flight-avatar-animation.mjs` |
| Human trunk and idle | `src/humanoid-ground-accents.mjs`, `src/humanoid-standing-idle.mjs` |

`src/client.mjs` gained one argument, so the robot lowers with a crouching
player. The stock attributed human walk, run and air clips are unchanged.

Measured by `test/character-motion.test.mjs` and
`tools/avatar-motion/companion-samples.mjs`:

| Check | Result |
| --- | --- |
| Robot teleports, nine routes at 60 and 20 fps | 0 |
| Robot lag behind a 5 / 8 m/s player | at most 2.4 / 2.5 m, was 9.5 m |
| Robot planted-toe drift | under 0.2 mm, was 0.6 to 1.1 m/s of slip |
| Robot foot spread while walking | 0.35 m at 0.6 m/s, 0.74 m at 5 m/s |
| Robot lowest sole | at ground height, terrain slopes included |
| Human hands while afloat, both rigs | 10 cm or more under the surface |
| Human bank and pitch on the route | 17.5° and 41° |
| Human 90° airborne turn | settles within 1.1 s, no 2° overshoot |
| Update cost, Node | 0.13 ms human, 0.06 ms robot |
| Cape against limbs, 24 clips | 0 crossings, control detected 108 |

A contact the legs cannot reach ends as a step, so drift is measured over
contacts the planner keeps. During the hand-over from flight legs, a landing
ankle is within 12 mm of the mixer's contact. On entering deep water the wading
arms take up to a quarter second to go under.

The route test runs as local and as peer actor on both bind rigs. Reduced
motion is covered for both characters. The suite passed 398 tests with two
optional skips, and 49 Python tests. `tools/build.mjs` built the bundle. These
runs used Node 20.19.2. The GLB grew from 547,864 to 648,348 bytes.

Contact sheets were rendered in Blender 5.2.2 from the sampled skeletons on the
shipped meshes, from the side and from behind the player. They are local, under
`.state/avatar-motion/`. Regenerate them with:

```sh
node tools/avatar-motion/sequence.mjs avatar-1-bodyA-skin01.glb SAMPLES.json
blender -b --python-exit-code 19 --python tools/avatar-motion/render.py -- SAMPLES.json SHEET.png follow
```

Open before acceptance:

- Chromium, the game camera and the Matter route. This session had no
  permission to start a browser, and none was started.
- Node 24. The selected runtime also needed a permission that was not given.
- Two browsers showing one another, real network interpolation, real colliders
  on stairs and house floors, and a frame cost on a physical GPU.
- The human gait on slopes keeps the stock feet. Foot sliding of the stock clips
  under the host's own playback rate was not measured.
- The companion was viewer-local in this initial study. [Remote companion
  heading](#how-companions-follow-remote-players-on-the-torus) covers the later shared exterior path.
- Mouths follow a signal level. No phoneme shapes exist on either rig.
- Nicolás's judgement of the motion.


## Humanoid ground gait follows rendered travel

The deployed build `4d87ebe3a88d` from `13b1c78` synchronizes the stock jog and run clips to the
avatar's projected ground travel. The shared cycle aligns the approximate
contact windows when the clips blend. The controller may advance several
simulation steps between two draws. The gait uses the controller's clip
clocks for those steps, then subtracts the renderer's single mixer step
from the assigned time. A timed handoff keeps the current phase until the
ground clips fade after takeoff or another medium change.

Both published rig families were sampled with the MML track filter.
During low moving-toe intervals the jog clip moved back at about 4.55 m/s
and the run at about 6.15 m/s. The world targets 5 and 8 m/s.
On the physical Pi the previous cadence experiment looked worse because
it capped travel to one mixer step per draw. The exact corrected package
passed the same walk, sprint and jump inputs on RTX 2060 Normal and
Pi 5 V3D Livianos. Walk and sprint were sampled along the outside
arrival route with 100 eligible render pairs per mode and build.

| Device and mode | Median low-toe drift per selected interval, before → after | Drift as fraction of actor travel, before → after |
| --- | --- | --- |
| RTX 2060 Normal, jog | 2.61 → 0.54 cm | 27.5% → 7.2% |
| RTX 2060 Normal, run | 2.82 → 1.42 cm | 30.0% → 7.7% |
| Pi 5 V3D Livianos, jog | 1.43 → 0.88 cm | 8.6% → 7.0% |
| Pi 5 V3D Livianos, run | 6.07 → 1.34 cm | 23.8% → 7.5% |

The toe samples use low, rearward-moving bones as a stance proxy.
Frame time and route distance vary within the measured intervals. This
estimates skating and does not establish planted contacts on stairs,
slopes or during tight turns. In a separate context on the physical
RTX, a second fixture identity observed the first actor's jog and run
through the shared world. Both physical profiles recorded actual
ungrounded and grounded frames across a keyboard jump with finite bone
positions. Real independently signed-in visitors and the interior
threshold contact review remain open.

The exact source passed 421 Node 24 checks with two optional skips.
Actual owner readback accepted the current signed proof using the
existing owner key. The retained retirement and deployment then
continued under their original requests. One gateway restart caused
a lost deployment response while its journal recorded
`runtime-dispatching`. The exact retry observed or resumed that
request. Receiving verified 86 files, 13 exact protected HTTPS reads,
four expected denials, unchanged configuration and audience, and world
sequence 463. Immediate rollback is `bf4886aafe4e`.
See [motion #21](https://github.com/AlterMundi/holodeck/issues/21).

### Matching curves and a downhill grade

A second paired comparison of the same exact packages used the same
arrival spawn, `W` locomotion and a distance-keyed camera target
through a straight approach, a broad turn, a tighter reversal and a
descent. Camera intent was scripted, while position and grounding still
came from the running game. Both profiles covered about 59 m in each
build, with approximately 79–82° of observed heading change in the broad
turn. The final leg had a median signed grade of −22.6% across all four
runs. This covers descent, with uphill and stairs still open.

| Device/profile | Median low-toe slip in broad turn, before → after | Median low-toe slip on descent, before → after |
| --- | --- | --- |
| RTX 2060 Normal | 26.3% → 7.5% | 25.6% → 7.7% |
| Pi 5 V3D Livianos | 10.8% → 6.9% | 19.5% → 8.1% |

Slip is measured against planar actor travel while the ball of the foot
is low and moving back in the rig. The tight turn had 8 candidate
stance intervals on RTX and 3 on Pi. It showed less drift in this
trace, with sparse downhill overlap and residual slip of 9.7% and
12.3%. It remains a target for contact work. Fable reviewed the route
design and Opus reviewed the actual samples and their limits.

### Ground contact on the inner spur

The [motion qualification](https://github.com/AlterMundi/holodeck/issues/21#issuecomment-7459746890)
used protected package `0f6c91d25e13` unchanged in a fixture. Physical
Pi 5 V3D covered uphill, crouched uphill and downhill in Normal and
Livianos. The median uphill grades were 22.0% and 20.9%. Across the
Normal uphill and crouched uphill samples, one ball bone was more than
25 mm below the terrain. Livianos had none in either ascent. These
frames sample bone clearance during both swing and stance. They leave
visible sole contact and foot slip unverified.

At a different slow walking pace, an offline Body A and Body B A/B
showed more below-terrain ball samples with the existing foot solver
enabled. That finding needs a matched rendered pass at the same pace.
This qualification leaves the deployed motion unchanged. Stairs,
mesh floors and independently authenticated peers remain open.


### Moia ramp and hall support

The [mesh-support fixture](https://github.com/AlterMundi/holodeck/issues/21#issuecomment-7460066208)
ran the exact browser in protected `83185e4cd93e` through public
Moia Trek. Keyboard travel crossed the approach, ramp, threshold and
hall and returned without a passage request. Pi 5 V3D ran Body B in
Normal and Livianos. A Chromium SwiftShader fixture sampled Body A.

The existing terrain-height guard condition matched none of the 129
grounded ramp frames on Pi. The same proxy matched all 1,591 grounded
frames from the dry spur baseline with identical motion and terrain
source. On the ship, the read-only rays used the current mesh support
and ignored wall hits. Static sole calibration placed the ball bones
about 35 mm above the local sole vertices in Body A and 26 mm in Body B.
With those offsets, none of the 192 ramp probes or 154 hall probes on
Pi measured more than 25 mm below the support. Those counts include
swing frames. The offsets and a small number of consecutive near-floor
samples leave planted stance and tangential slip unverified.

Two concurrent fixture browsers rendered the guest locally and as a
peer. The observer stayed at the approach and recorded 33 downward
peer ray hits on the ramp and 45 on the hall floor. The guest received
the public shell and was denied the Bridge fittings and Pilot. Keep
the solver unchanged from this baseline. Matching slow-walk
trajectories, stair treads and independently signed-in peers remain open.

### Crouch cadence on the public Moia approach

The [crouch cadence check](https://github.com/AlterMundi/holodeck/issues/21#issuecomment-7460266680)
walked Body B along the same public approach, ramp and hall in both
directions on Pi 5 V3D. The exact deployed browser in
`83185e4cd93e` ran a crouched pass at about 1.5–1.7 m/s in Normal
and Livianos, and a jog control at 4.5–5.0 m/s in Livianos. No test
used the door to travel. The guest received the walk-in shell and
was denied the private fittings and Pilot.

The 15 mm clearance window found no sustained moving ramp contacts.
The static hall control recorded less than 0.4 mm drift for the
right ball bone in the two crouch captures. An exploratory
95 mm window found more low-ball motion relative to actor travel
during crouch than during jog. This window can include swing.
The crouch/jog speed difference, one repetition per condition,
and the Pi reporting thermal limiting after the Normal run leave
that comparison descriptive. The software Body A trace did not
slow down with Alt and does not qualify as a crouch control.

A loopback A/B isolated the visual crouch gate. Both bundles included
the same temporary phase probe. Variant `407f474284de` enabled the
existing travel clock while crouching. Control `1805416eefd8` retained
the deployed behavior. Body B made one round trip per bundle in
Livianos at 1.64 m/s in both. The control used the stock animation
clock, corresponding to 0.87 cycles per metre. The variant recorded
0.32 inward and 0.31 outward from pairs using the modeled phase. The variant applied the distance clock in 558 of 580
grounded crouch frames. The median absolute fore-aft displacement
of the low ball bone, divided by actor travel, went from 1.42–1.80
to 0.05–0.13 across the four side-by-direction groups. Keep this
result scoped to selected low-foot frame pairs on the ramp. The
two bundles completed the route with the same denials, no
navigation and no browser errors. The variant ran second and the Pi
reported a soft thermal limit after the comparison. The temporary
gate also enabled the clock for remote crouch. This trial measured
only the local actor.

This experiment reproduces a cadence mismatch and gives a source
change to compare visually. It leaves the authored crouch posture
and deployed solver unchanged. Compare the slower animated stride
against the current silhouette, including starts, stops and peer
playback, before promoting it. A larger sample with actual sole
contact, another rig on physical hardware and independent signed-in
participants is still open.

### Source candidate for crouched travel

The [crouch travel candidate](https://github.com/AlterMundi/holodeck/issues/21#issuecomment-7460410641) applies the same
distance clock to grounded crouch for the local and remote renders.
A two-rig regression checks the phase through standing crouch,
movement, standing travel and stopping. The flight and table gates
still select the existing behavior.

Candidate package `d576fb9c5762` serves browser `053302dc5955`.
Pi 5 V3D ran Body B in Livianos and Body A in Normal through the
public Moia threshold, static crouch and release, a camera reversal
and the walk out. The Pi reported soft thermal limiting at the end
of both passes. The device traces measure pose, speed and heading.
The renderer test and the earlier instrumented A/B provide phase
evidence. A separate software fixture pair showed the observer the
guest's crossing, crouch and standing recovery. Its inward walk
paced at about 4.9 m/s, outside the Pi crouch range of 1.4–1.6 m/s.
Sparse aligned rest frames showed different crouch depths in those
two views. This run leaves matched-speed peer comparison open.
Guests still received only the public shell, with private Bridge
assets denied and no passage navigation. The total run passed
729 Node 24 checks with seven optional skips.

The samples do not demonstrate planted sole contact or a smooth
ground pivot. Starting after the stopped camera reversal produced
heading steps of up to 43° and 62° in the two Pi profiles. The
candidate stays staged. The selected receiver is still
`83185e4cd93e` with `0f6c91d25e13` for rollback.

### Keyboard restart after a camera reversal

In the exterior torus, keyboard travel now uses the same capped
heading turn as touch. The travel direction still comes from the
current view on the first step. The standing body holds its
heading while the camera orbits. The adapter regression also
covers starting to turn during a jump and releasing movement
partway through. Aiming, powered flight and swimming retain their
existing heading path.

The [public Moia comparison](https://github.com/AlterMundi/holodeck/issues/21)
used the served baseline `83185e4cd93e` and the loopback candidate
`1cbf52d4c343` with the staged crouch cadence. Both Pi 5 V3D
conditions crossed the threshold, held their position through a
180° camera reversal and walked out. On Body B in Livianos the
largest sampled body heading change at restart was 28.1° on the
baseline and 24.4° on the candidate. On Body A in Normal it was
43.0° and 42.3°, respectively. These are single browser traces
at different frame intervals. The renderer was within 10° of its
settled heading roughly 0.26 s after the first sampled 2 cm of
travel in either baseline, and 0.46 s and 0.39 s in the candidate
passes. These intervals do not measure response from key press.
The browser sampling can skip updates. Unit coverage establishes
the per-update budget and camera-relative first step. The measured
Normal result leaves perceptual turn quality open.

### Exterior ground heading through a delayed draw

The [motion issue](https://github.com/AlterMundi/holodeck/issues/21)
tracks the Normal-profile Pi 5 instrumented restart. The trace
joins the trusted key event, each controller update, the MML
rotation before Holodeck's animation and the rotation passed to
the composer. In one 118 ms interval on the previous candidate,
six controller updates each turned at most 9.55°. The MML body
accumulated 57.3° and the visible rotation changed by 66.9°.

The source keeps the existing critically damped follower for
ordinary draws, flight and swim. On a delayed dry outdoor ground
draw, it limits the integration time to 50 ms and the visible
advance to 0.4 rad, with a velocity bound when the cap engages.
The regression covers the ordinary-step formula, a 118 ms gap,
recovery without overshoot, and clipping a near-half-turn. Sustained
frames slower than 20 fps can take longer to settle.

The [protected release](STATUS.md#ground-movement-and-delayed-turns--2026-12-06)
selects package `7f4ea6703736` with `83185e4cd93e` installed
for rollback. The bounded test does not establish planted contacts,
actual screen refresh cadence, or signed-in peer acceptance.

## Installed directional water crossing spray

The protected release `f7528962fb8d` serves `dc8ba7a` with
`d88590271d57` as immediate rollback. The splash holds its contact point
at the true radial waterline while side detection settles. Shallow,
moving crossings throw a tapered fan along travel. More vertical
crossings retain a compact crown. A few short-lived foam flecks follow
the waterline's apparent angle. The foam and droplets share one pooled
Points batch with the previous maximum count.

Paired release comparisons preserve the Character Studio pose catalog
byte for byte. The authored water, transparency and longer blue flight
wake use the existing rendering path. The hardware route produced one
splash per crossing on RTX 2060 Normal at night and Pi 5 Livianos in
daylight. They continued to emit the longer wake after the exit,
settle it when dry and resume it on reentry. Normal emitted
3 and 4 foam flecks
on the two sampled crossings. Livianos used
2 and 3.
With the observer on the dry bank, repositioning the pilot produced
no splash. Two controlled identities verified the signed flight pose. The observer saw one remote burst
with 3 foam flecks and 32 trail
updates.

Fable 5.2 High informed the fan, crown and foam. Opus 5.5 High reviewed
the final patch. The seam regression verifies the remembered contact
point, bounded particles and forward dominant fan. The full suite
passed 486 tests with two optional skips. 14 state files matched by hash. The installed protected
client, server, worker, room art and health matched.
Independent participant acceptance remains open.

## Remote boost wake on the selected browser build

A controlled two-client run of live package `394ab30b12c6` used RTX
2060 Normal for the pilot and Pi 5 Livianos for a stationary observer.
They had separate fixture actors, world connections, and hardware
compositors. Each client received the exact decompressed browser bundle.
At boost the observer's peer moved 15.1 m, and all 13 sampled particles
projected inside the camera frame. They used the remote pilot's color,
near the pilot rather than the observing avatar. The wake then hid and
the active particle list emptied. The wake is faint at this distance in
Livianos. The robot still follows the local character on each client.

The test clock advances from the selected local daytime. Freezing
`Date.now()` had prevented one client from sending subsequent movement.
The successful fixture uses the normal movement and pose transports.
Two signed-in Home visitors and human motion feedback remain open.

## Runtime and studio qualification

The separate motion/studio candidate `3fd63da1fd1d` at source
`4aafe28` is based on the deployed foyer. The packed archive is
33,474,560 bytes. Higher Brotli compression of the original foyer GLB
keeps its inflated bytes identical and does not change its URL.
The exact source passes 397 Node 24 tests with two optional skips.

The two-person Chromium fixture reproduced the same flight image at
frame 78, reverse stepping and stale-edition handling, and reviewed
the swim pose at frame 94. A narrow Chromium viewport exercised the
humanoid rig, authored selection, a stock jog-cycle choice and a local
pose note. Fable High reviewed the design and Opus 5.5 High reviewed
the implementation. The corrections cover frame-zero timing, authored
root offsets, rejected clip identifiers and cleanup during failed
selection or page exit.

The RTX 2060 at Normal quality followed 35.0 m alongside 35.9 m of
player movement. Two distinct fixture identities connected, hovered,
observed the pilot as a peer and landed. The Pi 5 in Livianos followed
30.4 m alongside 31.3 m of player movement and completed hover and
landing with one fixture identity. The displayed robot ankles moved.
Both physical runs used real keyboard events. Grouping the double
press in the browser corrected a harness delay above the game's input
window. A separate sub-20 fps SwiftShader walk sample fell behind; no
claim is made about sustained CPU-only play or human author judgement.

The exact package `3fd63da1fd1d` was deployed through the existing
protected Home along with the authored humanoid studies. The same
run, edition, 30 entities and four creation nodes were read back.
The protected App, audience and configuration matched, and the
exterior still led to the foyer. Rollback is `61d8ac934638`.
Independent signed-in feedback, physically observed shore transitions,
human stride contact, and joint presenter/notes remain open.

## Flight boost and model replacement

The live humanoid reads the same directional sprint input that drives
toroidal acceleration. The ordinary flight has three readable silhouettes:
near-vertical float, forward glide with hands following the body, and boost
with a diagonal reach. The boost gathers before extending, and release
raises the chest and opens the arms before settling. The current timing is
0.36 seconds in and 0.52 seconds out. Both transitions start from the current
blend if interrupted. The exterior avatar-pose cue carries the active boost
to peer views. The signal changes pose presentation only.

Char Design's **Vuelo rápido y regreso a flotación** study samples the live
controller at 30 Hz, with bookmarks for float, cruise, entering boost, steady
boost, turning, release and returning to float. Animation references for
silhouette and spacing are [DC's Superman anniversary short](
https://www.dc.com/blog/2013/10/14/the-superman-anniversary-short-75-points-of-annotation)
and [Pixar in a Box](https://www.khanacademy.org/computing/pixar/animate).
The choreography and avatar are authored for Holodeck.

A new mesh can use the current motions by skinning it to the chosen humanoid
armature. Review its bind pose, skin weights, contact positions and ranges of
motion. A different compatible skeleton needs a verified joint mapping and
retargeting, including rest axes, body proportions and hand and foot contacts.
Char Design pins model and motion editions independently for review. A new
asset is selected after its own checks. This slice authors motion on the
existing rig while the separate character authoring integration progresses.

## Releasing the arms at the waterline

Surface swimming still keeps the hands under the radial waterline. When the
constraint has actually moved an arm, the rig blends both of its joints from
the last displayed surface pose into the ordinary flight pose over 0.24 s.
The old plane stops affecting the avatar as soon as it leaves the surface.
Changing the medium does not change the controller, camera or network pose
format. Re-entering water uses the current plane immediately. Resetting or
suspending the rig clears the old pose.

The focused regression uses the shipped body A and body B glTF rigs at a
rotated world orientation. It tests both shoulders and elbows throughout the
release, submerged hand height, the final overhead reach, and both reset and
suspension. In a fixed strong-stroke comparison at 60 Hz, with the surface
6 cm below the shoulder, the first left-arm step fell from 101–103° to
about 1.4°. The hand moved less than 2 cm in the first frame, previously
about 68 cm. This isolates the arm rig and excludes camera and body travel.
Independent signed-in observations and a real phone trial remain in
[#21](https://github.com/AlterMundi/holodeck/issues/21).

The exact deployment candidate was exercised with native browser touch input,
from deep swim to floating at the surface, then airborne without repositioning.
Chromium with software graphics and a physical Pi 5 (V3D) both completed the
sequence. In the Pi's Livianos profile, one sampled transition moved the
displayed upper arm 10.2° in 16.4 ms before the change and 2.4° in 16.3 ms
after it. The Normal candidate also completed takeoff. These are whole-avatar
browser samples. The fixed-pose rig comparison above isolates the release.
The [protected deployment](STATUS.md#arm-motion-from-surface-swimming-to-flight--2026-12-06)
keeps the same world and sign-in.

## Entering surface swim from flight

A flying avatar that enters surface swim blends from its displayed arm
orientations into the newly constrained swimming pose over 0.24 s. The hands
can pass through the surface during that entry, then stay below the waterline
in established swimming and sculling. Flying low with flight enabled uses the
ordinary flight pose. Starting in water and crossing from a wade use the full
constraint immediately. The same blend can reverse from the displayed pose if
flight is toggled during the crossing.

In the fixed 60 Hz raised-arm case, the first shoulder step went from about
125° to 1.7° on both shipped rigs. The hand crossed the plane over several
frames instead of dropping about 69 cm in one frame. Both elbows, a settled
swim, a mid-entry reversal, initial swim and wading are exercised at 20, 60
and 120 Hz on those rigs. This measurement excludes body and camera travel.

The packed browser check switched off flight over open water, settled at the
ordinary swim height, then took off again using touch without repositioning.
The exact candidate passed in software Chromium and on Pi 5 V3D in Normal
and Livianos. In Livianos, the shoulder rotated 24.1° over the 16.4 ms
surface-contact frame on the previous package and 0.9° over 16.6 ms on the
candidate. These whole-avatar observations are distinct from the fixed rig
comparison. The [protected deployment](STATUS.md#arm-motion-from-flight-to-surface-swimming--2026-12-06)
keeps the existing world and access.

## Dry descent and flight contact

On dry ground the shoulders and elbows carry their displayed local
orientations into descent and contact over 0.18 s. A short drop can begin
the contact blend while the descent blend is still running. Entering the
water uses the existing waterline blend from the current arm pose.
Reducing motion clears the dry transition. The Explorer's authored
brace eases in over the same interval for its arms. Its pelvis, legs
and support correction use their original timing.

The 60 Hz toroidal locomotion and mixer comparison sampled body A,
body B and Explorer in local and peer paths. The low flight release
reduced the largest first shoulder step from 29.05° to 0.70°.
The following contact changed from 13.38–16.38° to 0.34–1.71°.
In Explorer, the contact after the longer drop went from 16.10°
to 1.72° and the following peak from 19.74° to 14.22°.
Ground state, physical height and both displayed foot trajectories
matched on the recorded routes.
In both builds the Explorer's ankle joints were about 0.34 m above
the local terrain on the first supported frame of the longer drop,
compared with 0.11 m at the sampled standing beat. This is a joint
height on the mixer route. The [boot sole comparison](#explorer-boot-sole-contact)
uses lower surface vertices from the shipped GLB.

The rig regression exercises direct contact and descent before
contact at 20, 60 and 120 Hz, including leg equivalence and settling
into the same authored pose. Existing water-entry and water-exit tests
cover the surface constraints.

Two Chromium fixture identities used the exact bundle outdoors. The
pilot took off with the regular keyboard controls and a second client
observed the flight and return. On Pi 5 V3D the observer measured
about 1.44 m of ascent in Normal and 1.45 m in Livianos. The avatar's
and companion's scales matched at standing, flight and return. The
existing pose endpoint confirmed ground, flight and ground. Normal
observer frame intervals were 40.6/73.6 ms median/p95 in the baseline
and 64.4/82.2 ms in the candidate, and Livianos measured 20.8/51.2 ms
and 22.8/50.0 ms. The profiles ran at differing temperatures, GPU
clocks and flight heights. These whole-scene samples do not isolate
the animation cost or resolve the joint-level measurements above.
Independently signed-in acceptance remains open.

## Explorer boot sole contact

Dry outdoor touchdowns use low points fitted from the loaded boot geometry
in its bind pose. The landing pose and terrain leg solve run first. A short
visual shift then follows the lowest sole through compression and fades as
the ground gait resumes. The capsule stays on its physics path. The visual
shift skips authored collision surfaces, interior floors, tables and water.
Reduced motion keeps the support correction without the authored brace.

In the 60 Hz toroidal replay, the closest sole started 20.8, 21.9 and
16.1 cm above the ground on local low, long and moving drops. With the
correction it started 5.0, 5.3 and 4.2 cm up and was within 1.5 cm by the
third supported frame. The peer replay reached the same third-frame bound.
The comparison samples weighted surface vertices from the shipped Explorer
GLB. The in-engine correction uses a small bone-local approximation.
On a separate slope of about 44%, the local closest sole began 3.0 to
4.0 cm from the terrain and was within 1.8 cm by the sixth supported
frame, including the transition to walking. Each probe samples the ground
directly beneath it so slope changes across a boot affect contact.

### Visible sole contact in a receiving browser

The published browser `6781f90ed96d` from package `95ec7abfa3e3`
was exercised in two independent fixture sessions. The Explorer took
off and landed outdoors by keyboard. The Pi 5 V3D observer ran
Livianos and sampled the lowest rendered vertex influenced by each
boot's bones. In 129 observer samples, when the received character
position first reached the resting terrain level, the visible boots
were still about 41 cm above the terrain. Both came within 5 cm after
289 ms, 3 cm after 400 ms and 1.5 cm after 601 ms. In the pilot,
the first observed grounded frame was already within 1 cm, but the
software-rendered browser supplied only eight samples over the sequence.

This measures visible support relative to received character position
in one outdoor landing, with a fixture identity on each side. It leaves
independently signed-in visits open. The timing includes
the receiver's presentation and any rendering stalls. The Pi reported a
live thermal flag at the end, so the result does not isolate latency or
contradict the 60 Hz rig replay. Investigate the remote touchdown in
[motion #21](https://github.com/AlterMundi/holodeck/issues/21).

A second physical run recorded the received altitude, the rendered
character transform and both boot vertices together. At the first
received resting sample the character transform was still 26.3 cm
above its target in Normal and 53.4 cm in Livianos. The boot
clearances were 26.8–27.9 cm and 54.4–54.5 cm. During the constant
resting target, median exponential decay rates of the rendered
height offset were 7.984 and 8.008 s⁻¹. The bundled MML remote
controller uses 8 s⁻¹. The boots followed the interpolated
character height in these landings. The fixture used one landing
per profile, and the Pi reported live thermal limiting, so the
different starting gaps do not measure a quality-tier difference.

A third fixture landing on Livianos recorded the pose broadcast and
the base animation state in the same observing browser. The base state
changed from air to idle while the received position was still 1.51 m
above its resting altitude. The Holodeck `ground` pose arrived on the
separate broadcast 1.78 s before the first sampled resting position.
The base state stayed idle through that contact. The rendered boots
were still 35.6 cm up when the received position reached the floor.
In this route both existing pose signals precede physical contact.
The relative timings describe one fixture landing and are not
measurements of internet latency.

Three ordinary jumps served as a control on the same Pi 5 and
published browser. They peaked at 82–83 cm. The observer received
only air and idle from the base movement stream, with no pose
broadcast during the jumps. Idle resumed at 79–83 cm, approximately
1.11–1.17 s before the first sample within 8 cm of resting altitude.
In that first near-ground sample the rendered character remained
13–16 cm above rest. The bundled MML selector uses a 20 cm threshold
while ascending and 180 cm otherwise for the air animation,
even when the controller still reports unsupported. The Holodeck
toroidal bridge passes that animation state through the movement
stream, so ordinary jumps also have an early idle transition.

With reduced motion enabled in both browser contexts, the same
published client still interpolated the remote descent. The physical
Pi 5 observer in Livianos measured a median constant-target decay of
7.984 s⁻¹ across ten frame intervals. Both visible boots were 10.9 cm
above the terrain at the first exact floor coordinate received, and
settled within 1.2 cm. The upper-arm rotations after the received
near-ground sample differed from their settled poses by at most
1.21°, versus 2.71° in one earlier default-motion run. These are
separate single landings with different incoming trajectories. The
interpolation coefficient is comparable; elapsed times to plant
the feet and maximum joint movement are fixture observations.

### Ordinary jump transitions on the active server

Three ordinary jumps reproduced early remote idle against an
isolated copy of active package `6666aca875fd`, with all 104 payload
files matching the installed manifest. The pilot ran Chromium in
Livianos and the physical Pi 5 V3D observer ran Normal. Both
fixture visitors remained outdoors. Explorer and companion
scales matched before and after the sequence.

The observer registered 214 frames across the three jumps. It switched
back to idle at 81–82 cm above the resting altitude, 0.89–1.30 s
before the first sample within 8 cm of rest. At that near-ground
sample the rendered Explorer transform was still 16.8–22.9 cm above
the resting altitude. The observer received no companion pose changes
during the sequence. The logged pose requests contained only the
ground state. This repeats the earlier Livianos observation in
Normal and narrows the discrepancy to the base movement state and
the rendered remote transform. It is fixture evidence and does not
measure latency over the production transport.

### Where the ordinary jump changes to idle

A read-only probe on the pilot in the active-package fixture sampled
the movement state prepared for transmission. In all three jumps it
changed from air to idle while the pilot still reported unsupported
and descending, 81.6–82.5 cm above the ground. The separate Pi 5
Normal observer switched to idle at 81–82 cm above rest. The switch
therefore occurs before transmission. The observer does not originate
that choice.

The toroidal controller records support, height and vertical
velocity before assigning the result of the MML animation selector to
its network state. The selector allows an unsupported air pose above
20 cm on ascent, but requires 180 cm on descent. These jumps remain
below the descending threshold. The selector also supplies the local
animation mixer. The pilot sampled transitions coarsely, with
283–533 ms between the adjacent air and idle frames. Those intervals
do not measure exact transition timing or network latency. No
animation code was changed.

### Ordinary jumps with reduced motion enabled

The active-package fixture repeated the three ordinary jumps with
`prefers-reduced-motion: reduce` confirmed in both browsers. The Pi 5
V3D observer used Normal. It returned to idle at 80–81 cm above rest
and still rendered Explorer 19.2–35.7 cm up when the received
position first came within 8 cm of rest. Both scales stayed stable and
the run produced no browser errors.

After the received target stopped at floor level, consecutive frame
intervals up to 50 ms yielded median apparent decay rates of
7.996 s⁻¹ with the default preference and 7.288 s⁻¹ with reduced
motion, across 14 and 18 intervals respectively. The distributions
overlap and the frame intervals differ. The runs confirm continued
remote interpolation under both preferences. They do not establish
a preference-dependent rate or a like-for-like timing difference.

### Ordinary jump base animation weights

A fixture on installed package `46931632b8af` repeated three standing
Explorer jumps. The pilot ran Chromium SwiftShader in Livianos and
the Pi 5 V3D observer ran Normal. The first sampled descent in each
jump reported idle in the pilot's network state while its model
still reported the air clip. In all three jumps, a subsequent
unsupported descending sample gave the running idle action at least
90% effective weight at 52–71 cm of controller-reported height.

On the observer, the first sample after the air state with the idle
clip and its running action at 90% or higher showed the received position
73–82 cm above its first resting sample in world Y. The rendered mesh root was still
22–36 cm above its first resting sample in world Y. The pilot and peer used
independent fixture identities in the same exterior space, with 65 and
233 samples respectively. These observations cover the base mixer.
Exact switch times, signed-in acceptance and a product repair remain open.

The same installed package also exercised three ordinary moving
jumps. The pilot held W, waited for the network walking state, then
pressed Space and kept W held until the controller reported support again. In each trial a sampled
unsupported descent showed walking in the pilot's network state and
at least 90% effective weight on the running walking action. The first
such sampled action weights were at 38–62 cm of controller-reported height.

On the Pi 5 Normal observer, the first sample after a received air
state with a received walking state, a walking clip and at least 90%
effective weight on the running walking action showed 74–76 cm of
received radial height above the analytic torus terrain. Its rendered
mesh root was 53–58 cm above that terrain at the sampled positions.
These are root heights relative to the terrain function, with the
separate pilot support flag measured only in the pilot. The comparison
does not mark the exact contact frame or infer transport timing.
The two distinct fixture identities shared the exterior and kept their
avatar and companion scales. In standing and moving jumps alike,
the pilot's base mixer played a ground action at high weight while
the controller still reported no support.

A pilot-only diagnostic substituted air for walking in the ordinary
selector after it had first selected air, while unsupported and
descending. It used all 104 verified payloads of installed package
`46931632b8af` in the fixture (decoded client SHA-256 prefix
`6df387f37785`). The two fixture identities were a SwiftShader
Livianos pilot and a Pi 5 V3D Normal observer. The three moving jumps
held W into landing. All ten sampled unsupported descent frames
used air in the network state with effective air weight 1.0. The
first supported sample in each trial still had W held and reported
walking in the pilot's network state.

The observer sampled air followed by walking in two trials and air
followed by idle in the third. Each trial's first sampled received
non-air position was within 1 mm of the analytic terrain height.
In the two trials with a walking state, the first received walking
sample came with a rendered mesh root 20.5 cm below and 14.4 cm above
the analytic terrain, respectively. The test measured the mesh root.
Boot contact and the effect of a product repair remain open. The
received state improved under the diagnostic and the rendered root
still differed from the received position in these samples.

### Boot samples during the moving-jump return

Both moving-jump records include the per-boot minimum world-Y vertex
among vertices with at least 0.7 combined foot and toe skin weight.
The readback measures radial clearance at each respective vertex
against the analytic toroidal terrain. At the first received position
within 1 mm of terrain sampled after air, six boot samples per run
(two per jump) ranged from 17.6 to 34.4 cm above terrain in the ordinary
run and from 6.9 to 38.3 cm in the selector diagnostic. The runs used
separate approach and arrival samples.

In the last idle snapshot of each ordinary trial, boot samples were
2.7–4.6 cm above terrain and rendered mesh roots ranged from 14.3 cm
below to 2.6 cm above it. In the diagnostic's last idle snapshots,
boot samples were 0.45–1.17 cm above terrain while roots were
47.1–52.4 cm below. Root height and boot clearance diverged in these
captures. A direct visual landing check should track the boots. The
vertex sample does not establish contact across the whole sole or
identify the exact plant frame.

### Interleaved moving-jump comparison

The exact deployed archive `0158910c1659` with decoded client
`87acc6efb655` was run in loopback with two distinct synthetic actors
on Chromium SwiftShader. The pilot
used Livianos throughout. Two sequences interleaved the current
selector and the diagnostic hold-air selector, using a Normal
observer in one sequence and Livianos in the other. Each sequence
contained three jumps per selector with W held into first support.
The only diagnostic intervention was keeping air after the selector
had already entered air and tried to return walking while unsupported
at or after the apex. The probe only wrapped the animation selector.
The two conditions used separately executed jumps.

With the current selector, all six jumps sampled a running walking
action at 90% weight or higher during unsupported descent. The
controller's reported height at the first such sample was 42–62 cm.
The hold-air trials sampled no such frame across 20 unsupported
descending samples. The pilot's first supported sample still had W
held and reported walking in all twelve jumps.

| Selector | First sampled observer ground state after air | Received radial position above terrain | Observer boot samples above terrain |
| --- | ---: | ---: | ---: |
| Current | 6 of 6 trials | 67–75 cm | 62–87 cm |
| Hold air diagnostic | 5 of 6 trials | 0 cm reported | 19–47 cm |

The Normal observer recorded no ground state in its remaining
hold-air trial. The Normal observer windows had 4–8 samples and the
Livianos windows 16–20. In the observed hold-air transitions the received
position reached terrain at the first sampled ground state. The boot column measures one skinned vertex per boot at the first
sampled ground state. It does not identify the exact contact frame.
The sampled clearance shows that the selector change alone did not
ensure the displayed boots were near terrain at those samples. The diagnostic
did not change or qualify the product, and this repeat did not use
physical graphics or independently signed-in participants.

### Render input and boot clearance on the observer

A further six-jump loopback comparison on exact deployed archive
`0158910c1659` (decoded client `87acc6efb655`) used Livianos and
SwiftShader on both browsers. It sampled the remote subject's input
to the character render manager, received state, mesh root and one
skinned vertex per boot. The pilot interleaved three ordinary jumps
with three hold-air diagnostic jumps.

At the first sampled ground state in each hold-air trial, the received
position was on the analytic terrain. The position passed to the
render manager was still **13.7–17.7 cm** above terrain and the
sampled boot vertices were **21.2–40.9 cm** above it. In the ordinary
trials the first sampled ground state had render inputs **70.0–73.0 cm**
above terrain.

The existing terrain-landing contact path checks for less than 4 cm
of clearance at its input position. The general foot placement path
has a 10 cm threshold. At each first hold-air ground sample the input
was outside both height thresholds. As a proxy for the source clearance check, the first later sampled
ground inputs within 10 cm appeared **167–200 ms** after the first
ground sample. Inputs within 4 cm, with a render-call interval at or
below 350 ms and displacement below 5 m, were first sampled
**333–400 ms** after it. The ground states at that later sample were
idle in two trials and walking in one, and the boot vertices were
**2.5–26.4 cm** above terrain. These intervals separate observer
samples and do not identify threshold crossing times. The check
reconstructs a subset of the conditions from render inputs. It does not trace execution of the
solver, measure actual collision contact, or establish which remaining
pose layer accounts for all boot clearance. The diagnostic changed
no deployed software and used synthetic actors.

### Ground steering across the yaw boundary

The isolated fixture used all 104 verified server payloads from
installed package `46931632b8af`. Both browsers also verified the
decoded client bundle (SHA-256 prefix `6df387f37785`). Chromium W
key events moved the SwiftShader Livianos pilot while the probe set
camera-heading targets from 150° to 210° and back, one trial each
way. A Pi 5 V3D Normal observer used a separate fixture identity in
the same exterior.

For each browser the analysis window starts at the last sampled
network heading within 0.5° of the starting target before wrapping
and ends at the first such sample of the destination after wrapping.
The raw heading samples jump about 303° on the pilot and 310° on
the observer at the representation boundary. Using the shortest
signed difference, the sampled network steps sum to +60° and
−60°, consistent with the selected endpoints. Over three to six
samples per window the largest unsigned orientation difference
between adjacent sampled mesh quaternions was 19.0° on the pilot
and 5.3° on the observer. The snapshots do not establish the
direction taken between frames or the final settled orientation.
Physical camera input, flight turns and signed-in acceptance remain
open.

### Low-flight steering across the yaw boundary

The installed-package fixture ran 150° to 210° and back in low
flight. The SwiftShader Livianos pilot took off through Chromium
keyboard input and steered with W and a programmatic camera target.
The Pi 5 Normal observer received the flight pose in both windows.
The pilot remained in flight throughout its sampled windows. The
sampled position stayed at least 1.47 m above the analytic terrain.

The browser probe projected the mesh's right axis onto the torus
tangent plane and used the shortest signed change between adjacent
samples. Net sampled signed change was +59.9° and −59.9° on the pilot
and +61.4° and −61.0° on the observer. In the last samples, projected
heading was within 0.1° of the targets on the pilot and 1.5° on the
observer. The largest sampled step was 51.8° on the pilot and 8.7°
on the observer. The pilot windows contained 12–14 samples and the
observer windows 40 each. The camera target changed in one step.
Settling time, latency, physical camera input, high-speed flight and
participant acceptance remain open.

### Boosted-flight steering across the yaw boundary

Two fixture identities on package `46931632b8af` repeated the
heading changes with W and Shift held until the observer sampled
the peer's `fly-fast` pose near the scripted target heading. The
SwiftShader Livianos pilot
started above 5 m of analytic terrain clearance. The Pi 5 V3D
Normal observer sampled `fly → fly-fast → fly` for both changes.
The last projected mesh headings were within 0.6° of their targets
on both clients.

Straight-line pilot displacement was 11.0–11.5 m between the start
and pre-release samples and 5.4–7.1 m between the pre-release and
last samples, an interval of 1.3–1.47 s. Release latency, peak speed
and braking distance were outside this measurement. The observed
visitor distance was 40.5 m at the final check. Avatar and companion
scales both matched their starting values. The avatar remained
loaded and the companion reported `visible: false`. Physical camera
input and independent sign-in remain open.

A repeat on the same installed package read the pilot's game
position in a page listener when the Chromium DevTools W key-up
arrived. The straight-line displacement from that position to the
last sample rounded to 1.265 m in each trial. The pilot remained
in flight. The first position samples after which all later samples
stayed within 10 cm of the final position were recorded 130.3 and
202.9 ms after the listener timestamp. The observation windows
extended 2.06 and 2.11 s after the event, with 32 and 34 post-release
samples. The observer again sampled `fly → fly-fast → fly` in both trials.

The earlier 5.4–7.1 m estimate came from separate trials and started
at a sample collected before key-up. Exact stopping time, physical
input latency and participant acceptance remain open.

### Remote companion visibility on return into range

The installed client (package `46931632b8af`, decoded bundle
SHA-256 prefix `6df387f37785`) applies a 30 m distance gate between
avatar positions for remote companions in the ordinary exterior
path with no table active. In the isolated two-visitor fixture, the
Pi 5 V3D Normal observer recorded the remote companion's `visible`
flag as false at 41.84 m after the SwiftShader Livianos pilot's boost
run. The avatar mesh was still loaded. DevTools-dispatched W events
and a scripted heading moved the observer toward the pilot. The first
recorded sample with `visible: true` was at 29.88 m. The companion had
the same Three.js object UUID and root scale [1, 1, 1] in both samples.
Both browsers stayed in the exterior scope. The visibility flag was
verified at one re-entry, with its appearance in motion, physical
input and independent sign-in still open.

A second Pi 5 Normal fixture run captured the observer's scene on both
sides of the threshold in a dark exterior. The last hidden
sample was at 30.08 m and the first with `visible: true` was at
29.92 m. The companion logged no main scene mesh draws during the
sampled hidden interval. After the crossing it drew with the active world camera.
Both screenshots show the Explorer. The second shows the companion
beside it, with the same companion root UUID and scale recorded
across the crossing.

The root jumped 29.39 m between the last hidden and first visible
samples. Over the 74 visible samples that followed, including the
first, the probe recorded a constant world root position. This
describes one reappearance next to the Explorer with the tracking
camera. Re-entry across wider motion conditions and independent
sign-in remain open.

Another fixture run kept the Pi 5 Normal observer's avatar stationary
with a tracking camera. The pilot approached with DevTools W input and
a scripted heading. Distance between the observing avatar and the
received Explorer position was 30.43 m at the companion's last hidden
sample and 29.94 m at its first visible sample. The same root UUID and
scale were retained and main-scene draws resumed. The after-crossing
image shows the Explorer in flight with the companion beside it.

During the 141 visible samples, the received Explorer position
changed 6.25 m and the companion root changed 4.18 m from first to
last. Sampled companion root-to-received-Explorer separation ranged
from 1.01 to 2.16 m. The sampled window spans 5.27 s. This is one
approach in the exterior fixture using browser-generated input.
Signed-in participant acceptance remains open.

## How companions follow remote players on the torus

The receiver computes the peer companion's heading from the observed player's
successive world positions. On the torus it projects that movement onto the
same two terrain tangents used to place the companion. A jump or climb along
the local vertical preserves the last heading. The existing headings and
movement thresholds still apply inside rooms and at worktables, and a sample
from one coordinate frame is never differenced against another.

The focused regression compares both tangent directions to the avatar's
toroidal rotation, checks motion across both seams, and checks that vertical
travel and sub-threshold movement preserve heading.

Two scoped Chromium fixture identities exercised the packed client and the
same outdoor route with a physical Raspberry Pi 5 V3D observer. The table
reports median distance behind the moving player and median absolute
side offset after the start of each run. The Normal run travelled a shorter
distance under thermal throttling, so only the Livianos rows form a matched
before/after comparison.

| Observing profile | Edition | Travel | Behind | Side offset |
|---|---|---:|---:|---:|
| Livianos | Predecessor | 12.50 m | 1.44 m | 1.31 m |
| Livianos | Candidate | 12.16 m | 2.05 m | 0.78 m |
| Normal | Candidate | 5.87 m | 1.92 m | 0.77 m |

The local companion's matched Livianos side offset stayed near 0.97 m.
The fixture used real browsers and the packaged presence server. Its actors
used fixture identities. Independent signed-in visits remain under
[#22](https://github.com/AlterMundi/holodeck/issues/22).

## Navegante stopping and reversing on the exterior path

Two fixture visitors ran the exact browser from protected package
`977b0be4ce3a` (`6c1797563b72`). The pilot used Chromium
SwiftShader in Livianos and the observer used Pi 5 V3D in Normal.
The pilot walked from the approach to the end of the tested section,
waited and walked back. The remote companion retained its scale and
visibility in every captured step. Its root settled to the same
position in the last 700 ms of each stop in both recordings.

The first recording caught a 126.8° change in the left ankle's
parent-local rotation between observer samples 33.4 ms apart on
the return. The companion root turned 1.3° in that interval.
A second recording sampled the boot and shin in world coordinates.
In that run the largest left boot turn in an interval of at most
50 ms on the return was 42.8° over 33.1 ms, with only 0.6° of root
turn and about 12.5 cm of boot travel. A separate outward step
changed the local ankle rotation by 60.7° while the boot's world
rotation changed 7.2° and the shin turned 67.1°. The local ankle
angle alone therefore overstates the visible boot turn. The
remaining fast shin and boot movements need perceptual verification.
Both runs used live fixture presence and do not establish participant
acceptance.

### Navegante boot rotation before and after ground contact

A diagnostic browser from the same `977b0be4ce3a` client recorded
world boot and shin rotations immediately before and after the existing
contact adjustment. It composed the bone quaternions without changing
scene matrices. The post-adjustment boot rotation matched the following
observer readback to within 0.008°. A separate fixture identity drove
the pilot, and the observer used Pi 5 V3D in Normal.

| Phase | Sample interval | Boot rotation before contact adjustment | Boot rotation after contact adjustment | Companion root rotation |
| --- | ---: | ---: | ---: | ---: |
| Outward walk | 29.9 ms | 2.1° | 37.8° | 1.4° |
| Braking | 30.1 ms | 1.2° | 42.3° | 0.7° |
| Return walk | 39.5 ms | 3.8° | 34.0° | 0.1° |

The table uses the largest post-adjustment boot change in each phase
among intervals of at most 50 ms. In a different return sample, the shin
changed 7.7° before contact adjustment and 66.5° after it, while the boot
changed 2.5° after adjustment. The rapid boot and shin rotation in these
samples appears during the contact pass. This separates it from the
incoming mixed pose and root heading. It does not yet distinguish
foot-contact transitions from the joint solve or qualify a change to
either. The existing 32 companion and character motion tests passed.

### Contact state and toe pitch in Normal and Livianos

One additional run per graphics profile used a physical Pi 5 observer
and a second fixture browser as pilot. The diagnostic browser preserved
the original motion logic from package `977b0be4ce3a` and recorded
planted/swing state, the solved toe pitch, and world joint rotations.

| Observer profile | Largest boot change at intervals ≤50 ms | Time | Contact state | Toe pitch change | Largest shin change |
| --- | ---: | ---: | --- | ---: | ---: |
| Normal | 36.8° | 41.6 ms | Planted throughout | 36.8° | 89.7° in 39.1 ms |
| Livianos | 40.3° | 22.9 ms | Planted throughout | 40.3° | 109.6° in 16.3 ms |

Across the selected 418 Normal and 924 Livianos sample pairs, 17 of
20 boot rotations of 25° or more occurred without a change between
plant and swing. The largest shin rotations occurred during continuous
swing, with boot turns of 7.5° and 9.4° respectively. That separates
the planted toe roll from the largest observed shin rotations. The
data do not isolate what causes the shin solve to move that quickly.
The first Normal attempt was excluded because it collected too few
rest samples from the pilot. Neither successful run selected new
runtime code or established participant acceptance.

### Shin direction in the bent swing

With the same published browser revision `6c1797563b72`, a Livianos
observer on Pi 5 V3D recorded the hip, requested ankle, calculated knee
and shin aim in the contact solve. The fixture used the `977b0be4ce3a`
server composition. The receiver had subsequently selected
`6666aca875fd`, changing the server bundle while retaining identical
decoded browser bytes.

Seven of 1,007 observer sample pairs at intervals of at most 50 ms had
at least 40° of left shin rotation. In the largest, the foot stayed in
swing, and the shin rotated 73.2° over 23.9 ms. The incoming mixed
shin pose changed by 6.0°, and the target direction from knee to ankle
changed by 70.6°. The solve's bend direction changed 61.0°. The
hip-to-requested-ankle distances in those samples were 21.5% and
18.0% of combined leg length. Neither used a reach clamp.

For this sample the large rotation is already present in the geometry
the joint is asked to reach. It is not predominantly axial twist from
aligning the shin to an otherwise stable axis. The two requested
ankle positions differed by 17.8 cm and the hip positions differed
by 12.6 cm. The test does not establish why the ankle target and
hip moved relative to one another or how often this happens across
terrain. No motion behavior was deployed.

### Reconstructing the swing in the companion's frame

An offline replay of 1,007 same-phase sample pairs reproduced the
recorded shin target directions within 0.001°. It used the recorded
hip, requested ankle, forward direction and segment lengths, and
the production knee geometry. To isolate the leg from common body
movement, it also expressed both endpoint positions in the companion
root's frame before holding one endpoint fixed.

| Sample | Observed shin target change | Ankle moved alone | Hip moved alone |
| --- | ---: | ---: | ---: |
| Return, 23.9 ms | 70.6° | 36.9° | 22.2° |
| Return, 16.7 ms | 64.0° | 50.6° | 2.9° |
| Walk, 41.4 ms | 60.2° | 59.6° | 6.2° |

The relative ankle change moved the target direction more than the
relative hip change in the six largest sampled direction changes, although both
moved and their angle effects are nonlinear. For the largest, the
ankle moved 5.6 cm and the hip 3.4 cm relative to the body. Linear
interpolation between the captured endpoints implies a minimum
hip-to-ankle distance of 16.6% of the combined leg length in that
interval. This replay identifies which input the close-range solution
is sensitive to. It does not establish whether the ankle trajectory
comes from ordinary swing progress, moving the intended landing point,
or grounding against the terrain.

### Separating swing progress from the moving landing point

An isolated two-identity run on a physical Pi 5 V3D observer in Livianos
recorded the left foot's swing stages using the browser bytes selected by
release `6666aca875fd`. The probe reads the landing target before and
after terrain placement, the interpolated sole before and after ground
lift, and the requested ankle before the reach solve. The analysis selects
consecutive samples within one swing, at most 50 ms apart. It reconstructs
the observed world-space ankle displacement as five vectors, including
the ankle offset from the sole, and checks the computed shin direction
within 0.001°.

In 377 qualifying pairs, the three largest shin target changes were:

| Phase | Target direction change | Ankle movement from swing progress | Ankle movement from landing retarget | Recomputed direction change with progress held | With landing retarget held |
| --- | ---: | ---: | ---: | ---: | ---: |
| Return | 45.27° in 16.7 ms | 12.62 cm | 1.15 cm | 13.96° | 35.72° |
| Stop | 42.84° in 16.3 ms | 21.82 cm | 6.53 cm | 7.96° | 54.78° |
| Walk | 41.85° in 23.9 ms | 13.44 cm | 1.67 cm | 31.44° | 32.09° |

Terrain placement and ground lift together contributed at most 0.01 cm
to these three pairs at the recorded precision. Each recomputation keeps
the new frame's hip and bend direction and removes one vector from the
new ankle request. The angles are nonlinear. Holding the landing retarget
can also amplify the change, as it did during the stop. This prioritizes
the rate of advancement through the swing and its interaction with the
bent leg geometry for the next investigation. The trace covers a specific
path and foot and does not qualify a correction.

The first recording tripped the fixture's strict 1.2 m stop-phase
threshold at a measured 1.2000000000000028 m while the remote player
converged to its resting position. Both players had zero longitudinal
movement in the final 700 ms. A repeat used an inclusive boundary with
roundoff tolerance and separately asserted late-window settlement.
It passed with 0.75 m of remote convergence, zero late-window movement
at both stops, unchanged companion scale, and no browser errors.

The repeat added 365 qualifying pairs. The three largest direction
changes, 67.15°, 50.42°, and 41.80°, again had swing progress as the
largest ankle displacement term. Removing that term increased the
second-largest angle to 71.97° and reduced the other two. The result
narrows the diagnosis to the interaction between swing advancement
and the bent-leg solve. It does not show that simply slowing the swing
will reduce all peaks. The instrumented recordings were fixture-only
and did not change the running client.

### Swing phase and sensitivity at short reach

All six strongest changes across the two recordings occurred with the
later sample at 43–59% of the swing timer. The last quarter contained
four of the 23 pairs with a direction change of at least 30°. A fix
confined to touchdown timing would leave the six strongest sampled
changes to explain.

To quantify sensitivity separately from the actual ankle velocity,
the replay also displaced the later frame's requested ankle by 1 cm
in each positive and negative world-axis direction while holding the
hip, forward vector, and segment lengths fixed. For each frame it
kept the largest of the six computed shin-direction changes:

| Later-frame hip-to-ankle distance as fraction of combined leg length | Frames | Median maximum change |
| --- | ---: | ---: |
| Below 25% | 8 | 9.33° |
| 25–50% | 78 | 4.65° |
| 50–75% | 139 | 3.23° |
| 75–95% | 272 | 3.38° |
| At least 95% | 245 | 1.83° |

The short-reach sample is small and contains frames from the same
swings. It demonstrates measured amplification in those poses.
Other configurations also produced abrupt motion, including a
38.45° change in a pair whose hip-to-ankle distance stayed above
79% in both samples. These finite perturbations are diagnostic and
do not establish a safe reach threshold or a gait change.

### Hip-to-ankle axis and knee bend direction

The replay reconstructed both recorded shin directions to within 0.001°
from the source solver's two unit vectors and reach. The first unit
vector runs from hip to requested ankle. The second points in the knee's
bend direction, computed by projecting the companion's forward vector
onto the plane perpendicular to the first vector. At fixed reach, a
change in either vector rotates the shin. At fixed vectors, reach changes
the weight of each vector in the solution.

In the largest same-swing change from the two Pi 5 recordings, the
67.15° change coincided with a 75.18° turn in the hip-to-ankle axis
and a 74.51° turn in the projected bend direction. The input forward
direction moved 0.69°. Holding that input at its previous value still
produced 67.08°. Changing only reach, with both vectors held, produced
8.06°. Holding reach and changing both vectors produced 75.17°.
All four recomputations describe the sampled pair rather than an
alternative animation. Their angles do not add linearly.

Among all 23 pairs that changed by at least 30°, the projected forward
vector had a length of at least 0.338 in both frames. The solver skips
the bend when the squared length falls below 0.000001. The measured
peaks are well outside that cutoff. One 38.45° case was more responsive
to reach changes alone (29.76°) than to rotating both directions at fixed
reach (18.44°). The strongest recorded peak can therefore be attributed
to a large rotation of the leg geometry under a nearly fixed heading.
The 38.45° case demonstrates a separate sensitivity to extension on the
same route. These findings are specific to the recorded left-foot motion.
