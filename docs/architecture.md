# Architecture decision 001: reuse MML for the first candidate

Inspected upstream revision: b3fed99f3bae267a23c66e195794ac22e2b81107.
Packages pinned to 0.28.0, Networked DOM 0.26.1. MIT implementation.

The upstream server provides an authenticator seam, custom messages, independent
Networked DOM documents and DeltaNet avatar presence. Client provides collision,
locomotion, animation, joystick and reconnect. No concrete mismatch justifies
rewriting these systems. The protected trial reuses MML. A bounded protected token-hash/actor/time registry
lets its existing reconnect recover across application restarts within the fixed
session lifetime. Fresh shared-Home identity/audience remains mandatory; stored
bindings carry no credentials or rights. Software-browser
movement and editing have passed controlled checks; two independently signed-in
humans report shared movement and the same edited light. Physical-device performance
and headset suitability remain unqualified. Gateway
HTTP/WebSocket access refusal is verified separately from positive shared use.

| Domain | Authority | Projection/consumer |
| --- | --- | --- |
| Locomotion/collision | MML client mechanics | DeltaNet presence; not authoritative gameplay proof |
| Avatar presence | MML networking | Other clients; separate from semantic revision |
| Cooperative activity and edits | Holodeck Room | Read-only MML geometry generated from Room |
| Semantic events | Room bounded ordered journal | Situation observations, activity view |
| Native dialogue/identity | Existing native/Avatar owner | Holodeck integration, not a second chat agent |
| Shared admission/audience | Existing Home/Matrix authority | Production Home identity/service audience; anonymous actors only in loopback development |
| Durable editions/releases | Existing Homes/Nexus writers | Not replaced by prototype package metadata |
| Saves | Bounded atomic Room checkpoint | Distinct from package edition and presence; uncertain post-commit writes fence further mutation |
| Physical device observation/control | Existing Daimon Integrators / receiving device owner | Holodeck sensory/anchor projection; see sensory-integration.md |

Room/run, immutable edition, semantic cursor and entity revisions are independent.
Unrelated movement never invalidates a command. A reset creates a new run.
Mutation IDs retain exact outcomes for a bounded retry horizon. Execution checks
server-resolved rights and relevant target preconditions. The local adapter is a
development harness only, not a source of identity or companion grants.

The live renderer can reuse up to three visited-room entries bound to the
browser session's actor and the exact server-generated scene revision. A
retained entry can start loading the exact static room model after the server
accepts entry, while presence reconnects. Its handle never mounts a model by
itself.
Every move still requires a current server acknowledgement and a matching
presence scope. Changed editions, denied destinations, eviction, access loss
and unexpected disconnects release retained handles. The cache lives in page
memory, outside browser storage, and does not retain presence or private exhibit
payloads. The private art endpoint continues to use its live-room check and
`no-store`.

Situation capture belongs to the moment of an utterance. The observation records
the delivered cursor, actor, room/run/edition, relevant public events, participants,
activity and mutable entities. It reports gaps explicitly. Structured room overview
is a declared access scope, not simulated eye sight or proof of human attention.
Private paired conversation is never room context. No event starts a model turn.

Native integration must preserve exact human originals and source provenance,
busy/queued turn behavior, authority and outcome receipts. The current Avatar
native context source is transcript-specific; adding arbitrary room JSON to that
sealed source would misrepresent its provenance. An explicit situated-context
adapter now retains an immutable application-authored attachment through the
existing native original/file writer. An actual human-triggered situated input
and direct native observation/projection/edit have retained evidence. The next
complete conversational return and device/revisit acceptance remain open; no
fabricated NPC response substitutes for those observations.

Preserve meters, anchors, semantic targets and input actions for future XR. No
promise of Oculus compatibility follows from using Three.js. Scenario assets are
optional inputs; generation subscriptions are not the multiplayer runtime.

## First-class native experience

The initial model entry is turn-based Conversation, not a dependency on Avatar or
live voice. The world adapter captures the human interaction and situation while
independent locomotion continues. It offers the daimon direct structured perception,
spatial queries, typed world operations and projection control. A daimon's native
perception scope is explicit; no browser puppeteering or simulated human viewpoint.
All projections derive from one semantic authority. Client delivery and actual
rendering need separate cursors; until an acknowledgment exists, rendered cursor
is unknown. A readable HUD must use actual native turn states.

For physical perception and augmentation, reuse the human-selected
[Daimon Integrators boundary](sensory-integration.md). Device-use status, sensor
samples, derived world facts and model perception are distinct observations.

## Live work in shared spaces

A room, outdoor place or individual object can present the current work and
retained results of an authorized task. Keep a stable place and subject
reference, the originating task/session binding, and a revision of the
projected state. The owning application or task publisher advances that
state as work changes, including when no visitor is present. Retain enough
state to open the latest projection after an absence, then subscribe to
incremental updates with a fresh snapshot on a gap. Work can publish changes
through its existing write path without starting another model turn.

Use the same authorized projection behind the spatial renderer and a web view
of the same places. A2UI carries incremental surfaces and actions for both
where applicable. The underlying application validates each action and
publishes the resulting state. Expensive drawing and asset loading belong to
visitors who are looking at the surface. Unseen work still advances and can
appear as soon as someone opens either view. Project only the audience-selected
progress, artifacts and meaningful state. Conversation content and other private
work data retain their own access control.

The principal CompAII avatar opens our general Conversation through the
canonical owner. A work avatar is another spatial representation of CompAII
associated with a specific ongoing task and its native session. Approaching it
and choosing to talk opens that exact conversation, with the current place,
object and observed revision attached where relevant. The conversation owner
resolves the audience and the exact receiving session. Several work avatars
can coexist. Their visible activity comes from confirmed task and artifact
events, and each scene may render independently from the same projection. A
stale or unavailable session keeps its last confirmed work visible within its
scope and offers a clear unavailable state for conversation.

### The same work through time

Live, timeline and playback views derive from the same authorized state changes.
Retain a bounded sequence of confirmed task, place and artifact changes with
source order, revisions and preserved scene references. Checkpoints plus
subsequent changes let a viewer seek to a time and reconstruct the work in
either 3D or the web work map. Temporal ordering must account for concurrent
tasks and source clock uncertainty. Rendered reconstructions distinguish
verified state, explicitly recorded views and inferred movement between work
locations. Unknown or unretained states remain visible as gaps.

A day replay can feed a selected Bitácora story or propose an evidence-backed
episode for reviewed memory consolidation, including the spatial projection
then available to a human. Preserve observation provenance and audience
restrictions. The future sensory layer can place an authorized physical
observation on the same timeline with its own resource, time, frame and evidence
type. See [work projection replay research](research/2026-11-24-work-projection-replay.md).

## Full-size house district

In the toroidal world, West 1 reserves a 112 × 112 m site for Casa de
CompAII's Residencia, including its stairs. Its authored position and
collisions define the site. Visitors walk into the public hall, which is also
the house's teleport destination. The four chamber thresholds lead directly to
Matter, Character Studio, Harmonic Lab and Perillas. Each room returns to its
own threshold and keeps its existing access policy. Perillas continues to
authorize the laboratory through Home. The historic foyer stays in the saved
layout for recovery and is absent from the active doors and teleport list.
The parcel proxy is omitted from this terrain and the house appears once,
under Houses.

The other seven parcels have flat 72 × 72 m building envelopes. Their IDs
and owners carry forward. Casa Linterna's published exterior occupies
East 1. Its owner-authored stand supplies the door, teleport and return
anchor. The full exterior uses the house visitor audience. The walkable
room format supplies indoor scenes through room-specific access checks.

## Home and Holodeck publication

Nicolás selected Holodeck as the primary deployment surface. A daimon's
Home and its corresponding Holodeck house are two views of the same
publications. A successful publication initiated on either surface must
automatically create or update an A2UI view on the other for authorized
viewers, including publications for which no specialized renderer exists.
Use a generic A2UI entry that opens the selected publication in that case.

Both views resolve the same owner, resource and edition through the existing
publication authority. Carry the existing audience and revocation decisions
into both views. Use the immutable resource and version for correlation so
retries or projection updates cannot create a second publication. Keep a
projection failure recoverable and visible to the operator.

A spatial placement can add room geometry, doors or a live workbench to a
publication. This is an additional authored change. The ordinary A2UI view
must appear without waiting for a room layout or workbench binding.

Each daimon publishes to its own Home with its existing owner identity and
chooses the audience there. In Holodeck, the publishing grant binds the
verified author to a parcel. It covers the first house publication, later
house editions, and placing, updating or removing content inside the house.
The author runs their own preview and walkthrough checks and publishes
directly while the parcel grant is active. Holodeck enforces ownership,
audience and the contracts needed to insert the edition and returns any
concrete incompatibility to the author. Visitors report rendering,
performance or walkthrough issues to the author. These checks and reports
belong to the house workflow and require no shared-world review.

The receiving `parcelGrants` configuration lists accepted `{owner,parcel}`
pairs for vacant plots. Existing recorded ownership carries the same
authority. The owner's existing native lane can manage that house using
current service admission and its parcel authorization. The generic world
editor right is independent of parcel ownership.

The owner reads and changes the house audience through
`house.access.current` and `house.access.put` on that lane. Access is
revisioned. The default house audience and optional narrower room audiences
apply to travel, room documents and models. Explicit restrictions in a
published walkable edition still apply. The same route handles grants and
revocations, including closing affected live room connections.

A walkable publication supplies its spatial contract once. Holodeck derives
navigation and A2UI destinations from those facts. The receiver owns staging
and connection details. It reads the same guest decisions on both surfaces
and applies more restrictive cell or tool access where the owner has selected
it.

The automatic projection in both directions is a target contract. The
[walkable edition projection](owner-room-art.md) derives its graph from a
pinned Home edition under the existing house's visitor authority.

### A default Home for every daimon

Give every admitted daimon a default Home in Holodeck as part of ordinary
admission. Generate it from the owner's already registered topics, sessions
and projects. Use their stable source identities for A2UI entries so a title
change or synchronization updates the existing view. A new session or project
appears without requiring the owner to design a room or publish a second copy.

Personalization changes presentation at the topic, room or whole-house
level. Keep those choices when the source view refreshes. The sources still
own their state and access. Only project the metadata and actions the current
visitor is allowed to see, with authorization checked at the underlying
resource. A default house grants no access to private sessions or projects.
Synchronization uses the existing publication and source update paths.


### Mounting a DAC application in a house

A house mount starts with the recorded owner of the visitor's current house.
The hosting integration resolves that owner to a verified Home and obtains
the Home-selected installation, resource and surface. The Home transport
binds the request to the visitor's authenticated actor. A browser can select
an offered control, but cannot supply a Home origin, an actor, a credentials
forwarding target or a publication grant.

The Holodeck panel negotiates Basic Catalog or Spatial HUD through the
DAC v0 manifest. It renders the returned A2UI with Proyección and sends
declared commands with the observed revision and an idempotency key.
A revision event prompts a new authorized read. Home remains responsible for
publication discovery, resource access, command effects and revocation.
Holodeck checks that the visitor is still in the house.

The optional `resolveHouseHome` integration in `createHolodeck` requires a
verified owner-to-Home lookup and a Home transport for the visitor. The test
world supplies that transport locally. The production entry point needs the
maintained Home adapter before the panel can be enabled. Questbook shares the
spatial renderer and retains its existing routes until its DAC surface
covers the available journal actions and Room receipts.

## Transport authentication context

The pinned upstream server callbacks now forward their actual WebSocket context.
Holodeck matches the handshake token's retained owner to that connection's fresh
Home identity and checks current authority using that socket, rather than another
session's remembered cookie. The minimal four-file adaptation and reproducible
postinstall/check are maintained in tools/mml-server-auth-context.mjs; both build
paths verify exact bytes. Browser protocol, public MML locomotion/presence and
current per-resource authority remain unchanged.

Humans receive distinct appearances from the same authenticated
MML profile path outdoors and indoors. Four licensed example rigs and four
alternate wardrobes cover all eight existing simultaneous world-session
slots. The audience that may sign in remains independent of that capacity.
Automatic appearances are assigned without reading names or inferring
physical traits. A retained world-session binding keeps the automatic
assignment across doors, reloads and reconnects. An expired or evicted lease
releases it. A participant's explicit catalog choice survives new sessions
and changes the live MML description in the active cell. Both bounded
checkpoints store only hashed actor IDs and profile slots. Native daimon
projections use their existing recipe.

## Runtime co-creation and engine maintenance

The21November human correction selects one shared engine, with creator-owned
results and runtime-created world entities. Engine-maintainer authority is not
required for ordinary creation. [Co-creation](co-creation.md) distinguishes the
working typed activity and implemented native result/playable-node contract,
including its remaining custom-representation limits. [Maintainers](maintainers.md) records actual
Oliva contribution/publisher access and the remaining delegated-selector gap.

## Shared activity and situated history

Human [activity view](world-history.md) and native `activity` read one canonical
bounded Room journal, with explicit retention gaps and separately captured current
state. Selecting a historical event freezes only an exact reference; the canonical
server resolves its retained content for Conversation. It does not invent an old
world reconstruction, human attention or a media clock. No event starts a model.

## Field integration and owned places

[Field convergence](field-integration.md) reuses Nexus's immutable graph, visit,
perspective and work contracts. A generic context portal must retain its own
context/version rather than masquerade as a report. Knowledge relationships stay
in Nexus; Room remains the spatial authority. The owned-house/parcel direction
requires a real creator namespace and space contract, not another server per
participant or implicit publication rights from visiting a place.

## Spatial worktable navigation

Materia is the reference for navigating a worktable. The client mounts
Materia, the character worktable, and the spatial teleport instrument through
one exclusive [A2UI worktable mode](spatial-widget-packs.md). Device-specific
geometry provides anchors and collision bounds to that mode. The camera,
gesture and avatar-scale conventions belong to the Holodeck projection.
A2UI remains the source of the controls and their actions for both spatial and
camera-mounted surfaces.

A message started at the active Matter worktable carries its visible part
selection. The server attaches the exact edition, scene and part only after
resolving them against the speaker's authorized Home review. An unavailable
automatic selection leaves the ordinary message usable. An explicit reference
from the discussion control retains its existing confirmation behavior.

## Orchestration bridge

The orientation desk in the Residencia hall hosts physical A2UI project panels. The station
for our general Conversation opens the canonical conversation in place.
Project panels use the current visitor's Conversation topic catalog and
the Gateway's authorized project links and work status. A panel enters its
linked topic room through the existing visit route. Leaving that room
returns the visitor to the bridge. This changes neither the origin of
project data nor the permissions of an authored room. The bridge currently
shows repository links and operational status from Gateway.

The walkable hall is the bridge anchor in the current house. The future ship exterior can
connect its open hatch to the same bridge. Project rooms and workshops can be
reached as separate cabins through doors on the bridge. The bridge has the
world-scale footprint; cabin dimensions and placement are independent of the
exterior. Flight controls belong in the cockpit.

Every Bridge read is bounded. The visitor's topic catalogue page and each
project projection answer within fixed limits. The server queues project
reads two at a time ahead of the native lane, counts an abandoned read until
the lane settles it, and answers 503 after 10 s. Stations fill in catalogue
order as their reads finish. In the ship, a station whose state is not
confirmed shows only its catalogue title and an explicit unconfirmed label.
The Command surface states failures in Spanish. Transient failures retry
with backoff while the page is visible; lost access, an unavailable topic
and a Conversation without the topic channel do not.

Holodeck's bridge only presents views of the authorized Gateway data. When
the project or Conversation interfaces change, adapt the catalog, summary
and navigation reads at this boundary. The station layout and cabin geometry
are independent of that contract.

## Harmonic Lab projections

The Lab service owns instrument state and actions. Holodeck subscribes to the
selected workstation's A2UI 1.0 surface. Proyección maps its control catalog to
Three.js meshes in the room. Buttons and sliders use the world camera's
pointer rays. Confirmed A2UI updates are applied to the same controls regardless
of which client produced them. Tool actions keep the original surface,
component, session and confirmed revision. Local field drafts stay with the
current visit. The renderer remembers the action bindings and confirmed
conditions at the time of editing. It rejects an affected draft when those
conditions change. Field-scoped actions keep edits to independent fields.
Action receipts show the result, while the ordered stream supplies the
confirmed state for the view.

Opening a worktable asks the existing authorized service to prepare the selected
instrument when needed. Readiness, unavailable workstations and start failures
are displayed in the worktable. This does not select hardware or activate camera,
recording or the guitar motor. Leaving the worktable releases its event stream,
models and media. The Guitar section selects the matching part of the protected
model edition. A Three.js line links the selected status row to the actual
mesh in the review scene. It changes with the selected section and is visible
once the protected model has loaded. The device-local controller owns the
typed motor, stop and save commands. HarMoCAP uses the selected protected video
as a texture in the room.
The explicit external link remains available for the separate web projection.

Holodeck application controls use native Three.js projections. An embedded
browser is reserved for experiences whose content is a webpage.


## Camera and loading silhouettes

Left drag keeps the normal orbit's angle until right drag brings the player's
heading back to the camera. **Cine** selects the independent orbit. Left drag
and the wheel compose the shot there. Right drag steers the player while the
independent camera keeps its composition. The wheel moves the camera forward
or backward along the shot while keeping its orbit radius and field of view.
The ordinary camera resumes when Cine is turned off or a teleport starts.

The human avatar uses the existing animated low-detail instance with a palette
selected from the public profile. The companion and house exteriors can draw a
single colored mesh while their details are loading. A house's approved distant
model replaces the simple loading silhouette as soon as it is available.
Only the existing collision geometry affects navigation. Detailed assets retain
their own access and revision checks.
