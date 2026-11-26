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

## Physical exterior walk, reversal and rest on the composed build

Exact `59873be5a42e` ran on Pi 5 Livianos in independent normal-
motion and reduced-motion browser contexts. At the paved arrival a
trusted keyboard walk moved the human about 9.05 m, followed by a
pause, a rightward leg, and an immediate leftward reversal. The
recorder sampled the presented companion root and head quaternion
alongside the live avatar on every render frame.

| Measurement | Normal motion | Reduced motion |
| --- | ---: | ---: |
| Frames after excluding intervals over 50 ms | 510 | 506 |
| Companion net horizontal displacement after the reversal stop | 0.983 m | 0.004 m |
| Human net horizontal displacement in the same rest window | 0.003 m | 0.004 m |
| Companion root turn p95 per sampled frame in the reversal | 8.32° | <0.01° |
| Companion head turn p95 per sampled frame in the reversal | 4.81° | 0° |
| Largest companion step at 12–23 ms frame intervals | 0.194 m | 0.222 m |
| Median companion minus human step vector, reversal | 45.0 mm | 0.046 mm |

The normal fixture reproduces a long visible correction after the
player has stopped, with a sharp body turn in motion. The reduced
path keeps rig accents still and copies the translated leader target
each frame on the level stretch. Its nearly zero residual reflects
direct positional following. The recorded level route establishes
neither a room-transfer snap nor joint continuity in other media.
Production remains on the previous build.

### Same-route companion replay at fixed frame rates

The 516 player positions from the normal-motion Pi recording drove the
actual companion controller and rig from source `240c007` in Node. The
GLB matched the unpacked candidate byte for byte. The replay used the
original timestamps, then sampled the same path at fixed 20 and 60 Hz.
The fixed-rate paths use linear interpolation between recorded positions.

| Measurement | Recorded timing | 20 Hz | 60 Hz |
| --- | ---: | ---: | ---: |
| Companion net movement in the final rest | 0.939 m | 0.781 m | 0.989 m |
| Peak body turning speed | 553°/s | 531°/s | 550°/s |
| Sampled planted contacts spanning multiple frames | 32 | 13 | 31 |
| Sampled planted contacts exceeding 5 mm of toe-marker drift | 0 | 0 | 0 |

At original timing the replay's companion root matched the browser
position within 6.9 cm at p95 and 13.1 cm at worst. It reproduced the
roughly one-metre correction after the reversal. Both fixed rates
reproduced a sharp body turn. For each continuous planted contact with
the same sole target, the reconstructed toe marker moved less than
0.001 mm between sampled poses. The 20 Hz sample can miss short
contacts, and the rig marker does not measure the skinned silhouette
or motion during swings and contact changes. This level-ground route
points to follow translation and heading as the next controls to
investigate. Indoor transfers, uneven ground and airborne motion
remain outside this replay.

An instrumented repeat located the extra correction. At 60 Hz the
ground-follow step reached within 0.07 mm of its target. Its realised
speed dropped to 0.004 m/s for that frame while stored follow speed
remained 2.76 m/s. On the next frame it travelled away from the target
at 2.59 m/s. The remaining gap grew to 0.36 m before it turned back.
The recorded-timing replay and 20 Hz also reached the target and then
moved away. The position step clips travel to the remaining distance
and retains the pre-clip velocity. At 60 Hz the five changes between
travel heading and facing the player spanned 483 ms. This repeats the
low-speed heading trigger around a single stop. Peak body turn during
rest was 543°/s at 60 Hz and 277°/s at 20 Hz. The replay isolates the
position clamp and the 0.25 m/s heading switch as distinct controls.

A separate straight-stop check used normal toroidal locomotion from the same
paved start. It released forward input after three seconds of crouching,
walking or sprinting, using a 60 Hz input clock and companion updates at
60 Hz, 20 Hz and a repeating uneven cadence (17–50 ms). The straight walk
reproduced departure after clipping in all three runs (0.10–1.19 m/s away
from target within the next three samples). Every sprint reproduced it
more strongly (3.54–4.17 m/s away), together with a 546–560°/s peak turn
after release. The three crouch runs showed a single heading transition
and no clipped stop with substantial retained velocity. These are synthetic
input runs on the packaged rig and runtime. The physical Pi reversal is
the observed player route.

An additional two-rate comparison drove the live toroidal and Matter
locomotion controllers with synthetic inputs. It isolated horizontal
release during exterior boost, surface swimming, submerged swimming and
miniature flight with an empty table. Companion poses matched the intended
medium in the two seconds after release and the miniature stayed inside
the table bounds.

| Route | 20 Hz peak body turn while leader below 0.05 m/s | 60 Hz |
| --- | ---: | ---: |
| Exterior boost | 251°/s | 249°/s |
| Surface swim | 239°/s | 237°/s |
| Submerged swim | 175°/s | 213°/s |
| Miniature flight | 539°/s | 541°/s |

The miniature reproduced the clipped-motion rebound at both rates,
moving away from its target at up to 0.72 m/s in world units. The boost
retained 17.84–20.60 m/s after clipping, with no measured departure in the
following three samples on this route. Neither swimming route triggered
the near-target clip. These tests use an empty bench and do not cover
perches, model collision, transitions between media or the remote
hologram. Keep the tabletop stop as a companion regression fixture
alongside the exterior walk and sprint.

### Directional companion steps

Inside a dry lateral stride, open with the foot toward travel and lean
the body slightly in that direction. World contacts remain fixed while
the free foot plans its landing from the same pre-update foot positions
as its counterpart. A lateral direction change can increase clearance
during a swing, and the foot carries it through landing. The angular
swing profile stays with the step that began it. Forward, wading,
swimming and flight matched every joint transform in the selected
steady-state A/B cases.

At 1.4 m/s on level ground, the predecessor crossed rendered toe markers
by up to 19.4 cm at 20, 60 and 90 Hz. The new poses keep about 13 cm of
clearance in the same traces. A forward-to-side path with a delayed
heading now has its own regression test. The held profile had a 17.99 cm
overlap on that route, and the deployed profile kept 13.10 cm clearance.
At 6.5 m/s, the minimum gap matched within 0.03 mm between left and right
in the measured fixed-rate routes. Broader turns, slopes and furniture
need their own physical checks.

Three repeatable replays of recorded exterior body paths showed 31
negative toe projections in 129 lateral samples before the change and
one after. The residual overlap was 1.85 cm. In separate physical Pi 5
V3D Livianos traversals, the final version stayed at or above 6.6 cm of
separation in all 44 near-lateral samples and moved within 28 cm of the
visitor. The baseline showed 21.6 cm of overlap in its worst sampled
frame. Independent browser frame timings limit matched comparison to
the controlled replays. A second fixture visitor kept its own local
companion. See [the receiving record](STATUS.md#november-26-a-leading-foot-for-companion-sidesteps).

### Companion foot contacts follow the realised step

The player-clearance nudge used to move the companion after its
animation speed had been calculated. Keep the existing navigation
velocity for facing and braking. After the planar clearance step and
before surface correction, send the realised tangent velocity to the
ground gait. The contact solver uses that direction for the step even
when the torso is still oriented toward the player.

The same shipped rig and fixed path at 20, 60 and 90 Hz produced the same
root positions, root rotations and navigation velocities per frame.
Peak errors between actual planar travel and the animation velocity went
from 5.40, 5.70 and 5.75 m/s to zero. One pre-change frame at each rate
had the robot moving over 0.6 m/s with a ground pose input below
0.12 m/s. No such frames remained in those replays. The ground approach
curve can still move quickly at very short distances.

The Pi 5 V3D browser drove the same keyboard sequence in Livianos
on both releases. The closest samples were 32 cm and 29 cm with
different browser frame timings. Both runs saw articulated feet. The
second fixture visitor's own companion stayed in place while the first
visitor moved. Measuring planted-foot drift across close passes and
testing furniture and thresholds remain open. The
[receiving record](STATUS.md#november-26-companion-steps-through-close-passes)
pins the production version and rollback.

### Companion follow and heading candidate

Fable 5.2 High reviewed the recorded reversal, straight-stop and
miniature traces. Source `1e70abd` uses a step-aware ground and
miniature braking allowance, reconciles stored planar velocity with
the realised post-clip or post-detour step, and keeps a travel-heading
latch plus a capped turn. The initially proposed 0.90 m/s re-engagement
failed the existing 0.60 m/s slow-walk stride-spread check. The
qualified source uses 0.55 m/s to enter and 0.35 m/s to release.
The reduced-motion ground path keeps direct placement. A separate
reduced-motion transfer treatment remains open.

With the same fixed-rate replay, post-reversal net travel changed
from 0.781 to 0.429 m at 20 Hz and from 0.989 to 0.436 m at 60 Hz.
The model's peak turn was 300°/s in both. No sampled planted contact
exceeded 5 mm of toe-marker drift. Straight sprint at fixed and mixed
cadence no longer showed the clipped retreat. The empty tabletop
replay remained in bounds with a 200°/s maximum while the player
was stationary. The boost, surface and submerged controls kept
their previous poses. The new sprint test fails on the prior
controller and passes on the candidate.

The physical Pi 5 Livianos comparison used the same keyboard sequence
with normal and reduced motion. The normal-motion baseline 9.05 m
first leg and candidate 8.99 m first leg were close. The intervals
are separate live browser runs, rather than identical frame times.

| Measure | Baseline `59873be5a42e` | Follow candidate `992c108bde6e` |
| --- | ---: | ---: |
| Normal motion companion net displacement in final rest | 0.983 m | 0.498 m |
| Normal motion companion path in final rest | 1.385 m | 0.498 m |
| Normal motion reversal body turn p95 per sampled frame | 8.32° | 5.76° |
| Normal motion reversal head turn p95 per sampled frame | 4.81° | 4.35° |
| Reduced-motion companion net displacement in final rest | 0.004 m | 0.005 m |

The live browser sample still saw an 8.37° step over a sampled 16.7 ms
interval. The solver's per-update cap is not a verified cap on
browser-sampled angular speed. The exact package has 88 files and is
33,351,680 bytes. The server and XHR worker remain byte-equivalent upon
normalizing the three regenerated internal chunk filenames and
their imports. 463 Node tests passed with two optional skips.
The Opus follow-up review, model-occupied two-visitor table check,
and production validation remain pending.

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
| Human hands at the surface | below the waterline in every swim and scull phase |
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
- The robot remains viewer-local. Peers do not see each other's companion.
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
