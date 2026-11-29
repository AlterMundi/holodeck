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
limits, and the measurements used for admission. Start with bytes and active
render cost. Each pair chooses what to show and how to arrange its permitted
placements within the shared parameters. A normal publish preview reports any
exceeded limit and offers the portal. A publisher may also select a portal for
content that fits. The portal contributes only its own small placement and icon
to the public lot's budget. Keep the current placement until a replacement
commit succeeds.

## Portal and travel

Use the same stable destination ID on the lot's spatial icon and in the
[Char Design teleport instrument](teleport-instrument-design.md). Selecting
either presents the destination and the instrument's **Viajar** action.
Confirmation resolves the current actor's access again, enters the separately
loaded destination with its own arrival point, and offers a return to the
origin lot. Show the icon, title and destination in accordance with the
current source audience. Changing the icon's holder leaves Home's publication
rights and the destination's visitor policy with their respective authorities.

## Open decisions

1. When a lot is reclaimed or reassigned, should an existing exhibition be
   removed, offered a portal in its place, or retained for a notice period?
   The content stays with its publisher in every case.
2. Which device and target profile should set the reference budget?
3. When the budget is reduced, what should happen to installations already
   above the new limit?
