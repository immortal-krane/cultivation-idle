# The mortal lands checked for broken things: the plan

Written 2026-12-11 at the owner's request: "a plan to look at all the lands for broken things, and the
land that needs fixing, like not being able to walk through certain things and repositioning things."
**Steps 1 and 2 are done (2026-12-14): what was found is in [lands-audit/README.md](lands-audit/README.md).
The flooded buildings are fixed (lands-audit/FLOOD-FIXES.md); the other faults are planned in
[LANDS-FIX-PLAN.md](LANDS-FIX-PLAN.md).** This is the website's walk, the sixteen mortal lands as
they are today; the larger Steam lands are built separately in Unity (`docs/STEAM-UNITY-PLAN.md`).

## What counts as broken

Each land is checked for the same list. A fault is anything a player would notice while walking.

| Kind | What it looks like | How it is found |
| --- | --- | --- |
| **Walk-through** | you walk through a wall, rock, tree trunk, statue, cart or bridge rail | every placed model checked for a solid footprint (below) |
| **Invisible wall** | you stop in open ground, or a footprint is much larger than its model | footprint compared with the model's real outline |
| **Shut in** | a door, stall, gathering spot, landmark, person or hunting ground cannot be reached | a walking map of the land, filled from the arrival point |
| **Blocked way** | a prop or building stands on a lane, a doorway, a stair or a bridge end | lanes, doors and bridge ends checked against every footprint |
| **Floating or sunk** | a building, prop or plant hangs in the air or is buried in a slope | each piece's base compared with the ground under its corners |
| **Overlapping** | two buildings or props stand in each other | footprints checked against each other (`meets()` in `site.ts`) |
| **In the water** | a house, stall or spot stands in a river, pond or lava | pieces checked against the water and lava shapes |
| **Out of place** | a piece stands where the painting or its map sheet does not put it | the land from above beside its map sheet (`docs/map-sheets/`) |
| **Camera** | the camera goes inside a wall or a hill, or loses you behind a building | a camera sweep round each spot people stop at |
| **People and beasts** | townsfolk or a herd stuck in a wall, walking through houses, standing in a doorway | their walking areas checked against footprints |
| **Looks wrong** | holes in a model, flicker where two surfaces meet, a missing texture, a piece facing the wrong way | the owner's walk and the picture tour |

## How the walk stops you today

The walk stops the figure with flat rectangles on the ground, one per solid thing (`Solid` and
`pushOut()` in `src/world3d/controller.ts`), with the figure as a circle of 0.35 m
(`PERSON_RADIUS` in `walker.ts`). A model with no rectangle can be walked through; a rectangle that is
too big is an invisible wall; a round or long model (a tree trunk, a curved wall, a bridge rail) needs
more than one rectangle or a shape of its own. Townsfolk and beasts use the same footprints
(`residents.ts`), so a missing one lets them through as well.

## Step 1: a checker that walks every land for us (no game change)

A test that builds each of the sixteen lands without a screen, as the world tests already do, and
writes a report per land. It changes nothing in the game.

1. **Footprints.** For every piece and prop, compare its model's outline seen from above (read from
   the `.glb`) with its solid footprint: none, too small, too big, or turned wrong.
2. **The walking map.** Lay a half-metre grid over the land, mark what the figure can stand on
   (ground, decks, bridges, stairs; not water, lava, cliffs or solids), and fill it from the arrival
   point. Every door, stall, gathering spot, landmark, person, hunting ground, glint and exit must be
   reached. A thing that cannot be reached is listed with the nearest place that can.
3. **Ways kept clear.** Lanes, doorways, stair feet and bridge ends checked for anything standing on
   them, with how much room is left (a lane under 1.5 m clear is listed).
4. **Ground.** Each piece's base against the ground under its four corners: floating over 0.3 m, sunk
   over 0.5 m, or standing on too steep a slope.
5. **Overlaps and water.** Pieces inside each other, and pieces standing in water or lava.
6. **People and herds.** Each resident's and herd's walking area against the footprints.

The report goes in `docs/lands-audit/<land>.md`, one line per fault with where it is. The faults it can
find this way become a test in the normal suite once they are fixed, so a later change cannot bring
them back.

## Step 2: the picture tour

For what a test cannot judge (looks wrong, out of place, the camera), a browser run stands at each
land's arrival, square, gate, landmarks and stops, and takes the same four views at each: from above,
at eye level turning round, and the camera pulled in against the nearest wall. The pictures go beside
each land's report.

## Step 3: the owner's walk

The owner walks each land once with the report and pictures open, and adds what they find: things
that feel wrong, a building that should move, a path that feels too long. Each note gets a number in
that land's report, exactly as `docs/map-sheets/BUILT-REGIONS-FIXES.md` did for five lands on 12-08.

## Step 4: one fix sheet per land, then fixes

For each land, a fix sheet as on 12-08: today's land from above, red numbers for the fixes, and one line
each saying what moves and where. The owner approves each number. Then the fixes, land by land.

**Rules for every fix**

- Every gathering spot, landmark, hunting ground, secret and door players know stays where it is. If a
  fix needs one to move, the owner decides.
- Moving a piece moves its footprint with it; a new model comes with its footprint from the start.
- Each fixed fault gets a line in the checker's test, so it stays fixed.
- Each land is measured in the walk before and after (frame time, see `docs/PERFORMANCE-PLAN.md`): a fix
  never makes a land slower.
- The changes stay in the website's walk; the Steam lands copy the layout from the shared export.

## Order

The lands in the order players reach them, so the most-walked come first:

1. Azure Foothills, Willowmere, Blackwind Marsh, Red Dust Crossroads, Ember Wastes (the five fixed on
   12-08: checked again first, since those fixes moved things)
2. Frostpeak, Kunlun Highlands, Mirage Sands, Leviathan Coast, Valley of Wailing Souls
3. Venom Jungle, Thousand Isles, Ghostlight Fens, Cloudpiercer, Fallen Battlefield, Southern Wilds

Steps 1 and 2 can run over all sixteen in one go; steps 3 and 4 go land by land.

## Also in this pass

These stage 67 lines (stage 62 until 2026-12-11) are about the same lands and fit the same walk-through:

- Blackwind Marsh: the broken boardwalks, the reeds at the waterline and the ferryman's lantern (the
  Croc King that swims and climbs out comes with the beasts' movement, on Steam).
- The Thousand Isles read as real islands, with bridges between them.
- The six great sects' seats from the map, seen from outside, with their drill yards. Going inside
  their halls is Steam only (owner, 2026-12-11).
- The large buildings at their painted size: gate halls, pagodas, towers and palaces.

## Questions for the owner

1. Should the checker's faults block a release once a land is fixed (a test that fails), or only be
   reported?
2. For the owner's walk: one land a sitting, or all five of a group before any fixing starts?
