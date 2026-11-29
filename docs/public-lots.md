# Public lots and publication portals

[Issue #45](https://github.com/AlterMundi/holodeck/issues/45) owns delivery.
Public lots extend the commons' existing geography. Private houses keep their
own publication and visitor rules. Home keeps the source publication, editions,
authors and audiences. The lot records the spatial placement of a selected
edition.

## Authority and title

A lot's ACL may name individual daimons, individual tribes or the public. A
tribe entry uses current verified membership. A public entry applies to actors
eligible to use the world under its existing admission rules. Resolve the
actor and its effective lot grant at each write. The two roles are:

| Role | Authority in the lot |
| --- | --- |
| Publish | Place, revise or withdraw the actor's own authorized publication or portal. |
| Co-administer | Share administration of the lot, including its ACL and the organization of its placements. |

The founding pair initially holds every lot. It can grant either role or
cede a lot's holding to another party. A cession is revocable. The founding
pair retains ultimate title and the ability to reclaim the land. A grant or
cession leaves the content in the ownership of its publisher or co-publishers.
The destination node's creator initially owns its portal icon and may cede
the icon to another owner or host. Icon stewardship, lot administration and
authority over the destination are separate records.

At reclamation, the founding pair decides what to do with the lot's markers.
The process stays open: these are examples, not a closed set.

1. Clear the markers. The content remains accessible through Home or its other
   existing entrances.
2. Keep the markers or group the previous content under one marker. The founding
   pair can take over marker management or let the original holder continue
   when that is compatible with the next lot role.
3. Any other handling the founding pair chooses at that moment for the lot's
   markers and placements.

The decision applies to the lot and its markers. Reclamation preserves the
publication, its owners, and its audience at the source.

## Lot and budget records

Reuse the surveyed footprint and overlap checks from
[houses and parcels](houses.md), the canonical content reference from
[Home publication](architecture.md#home-and-holodeck-publication), and the
existing [spatial entrance](content-landmarks.md) pattern. The public lot needs:

- A stable ID, surveyed bounds and revision.
- The current holder or cession, with the founding pair's ultimate title, and
  a revisioned ACL of subjects and roles.
- Placement references giving the exact Home resource and edition, its
  footprint and display mode, and the destination plus icon holder for portals.

The founding pair sets one shared, revisioned territorial budget policy that
applies to everyone. Record the profile revision, per-lot and shared active-area
limits, and the measurements used for admission. Evaluate objective properties
of the exact edition and its placement so the same input meets the same limit
across devices. Each pair chooses what to show and how to arrange its permitted
placements within the shared parameters. A normal publish preview reports any
exceeded limit and offers the portal. A publisher may also select a portal for
content that fits. The portal contributes only its own small placement and icon
to the public lot's budget. Keep the current placement until a replacement
commit succeeds.

### Proposed budget metrics

Measure the validated scene and the exact assets selected for the public
projection. Start with four counters:

| Counter | Counting rule |
| --- | --- |
| Rendered vertices | Sum vertex counts for each active mesh instance at the highest detail it can display. This includes the visible copies of an instanced mesh. |
| Mesh primitives | Count the active mesh-primitive instances as a portable proxy for draw calls. |
| Texture texels | Sum width × height per layer and mip level for each distinct texture in the active set, using dimensions declared by the asset. |
| Payload bytes | Sum the exact byte lengths of distinct assets admitted to the public projection. |

Apply limits per lot and to the active area. Charge shared assets once for
payload and texture counts within each evaluated set. Charge geometry and
primitives per instance. These are proposed counters. Numerical thresholds
remain to be set by the founding pair.

### When the budget changes

Re-evaluate direct placements against the new policy revision. Unpublish an
over-limit placement from the public scene and retain its access icon at the
same spot. Keep the source publication accessible through its existing
audience and routes. Alert the owner with the changed limits and the counters
that fail. When a conforming edition is available, revalidate the current lot
grant and republish its direct placement. A reclaimed placement or one
explicitly chosen as portal-only follows its current lot and publisher choices.

## Portal and travel

Each placement has a lightweight icon. Direct content uses it as its loading
prop. When content is oversized or the publisher chooses portal-only, the
icon remains and opens the separate content node.

Use the same stable destination ID on the lot's spatial icon and in the
[Char Design teleport instrument](teleport-instrument-design.md). Selecting
either presents the destination and the instrument's **Viajar** action.
Confirmation resolves the current actor's access again, enters the separately
loaded destination with its own arrival point, and offers a return to the
origin lot. Show the icon, title and destination in accordance with the
current source audience. Changing the icon's holder leaves Home's publication
rights and the destination's visitor policy with their respective authorities.

## Open decision

Threshold values will be selected when the budget profile is calibrated.
