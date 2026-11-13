# 07 — World map and travel

## Prior review findings — revalidate
- The review found 38 map regions versus 68 combat regions, leaving 30 later hunting areas without mapped representation.
- 'Hunt here' could lose the selected destination.
- Teleport controls hid unvisited destinations rather than explaining their requirements.
- Ghost Gate access rules differed between entry points.
- Journey progress could change when travel speed changed.
- An ascent hint named Fallen Battlefield rather than Cloudpiercer Peaks.

## Proposed organization
Extend world representation to later content while preserving the Mortal World, Upper Lands, and World Below identity. Use readable destination markers and focused destination sheets with location, access, travel options, enemies, resources, settlement functions, and player goals.

Use one set of access rules for the map, teleport, combat entry, and guidance. Display inaccessible destinations with a reason instead of a misleading action.

A route preview should show origin, destination, requirements, expected duration, relevant modifiers, and what the player can do on arrival. Store departure-time progress consistently; define how speed changes affect remaining travel without rewriting completed progress.

## Connections
Map hunting links must open the selected region. World Events should link to Combat's shared event section. The map remains the geographical context, not a duplicate event manager.

## Animation
Use subtle regional atmosphere, route drawing, an actual progress marker, destination arrival, teleport transitions, and distinct ascent/descent treatment. Preserve map zoom/selection and respect reduced motion.

## Acceptance
Every intended later region has an access path, all entry points agree on requirements, travel progress is stable, and destination links reach their advertised location.
