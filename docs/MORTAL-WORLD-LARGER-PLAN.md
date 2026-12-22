# The larger Mortal World

Decided by the owner on 2026-12-08: "the upper and below world will be built in unity, for steam.
and the mortal world will be build larger and have more buildings/interactivity." Answered the same
day: **twice as wide**, and **all four kinds of interactivity** (enter more buildings, people with
tasks, things to use, more to find).

So the web game's walk stays the Mortal World's 16 regions, and the Upper Lands and the World Below
move to the Unity build for Steam (`docs/archive/STEAM-PLAN.md`; the old web plan for them,
`docs/UPPER-AND-BELOW-WALK-PLAN.md`, is now the Unity project's brief).

## What stays

- Everything inside today's walk stays where it is: every town, sect seat, landmark, gathering
  spot, hunting ground, secret and map-sheet building (`src/world3d/outskirts/*.json` pins them).
  The larger region is today's region with a new ring of land round it.
- Every shop, keeper and person. No change to the game's numbers without the owner's word.

## The size

| | Today | Larger |
| --- | --- | --- |
| How far you may walk from the town (`WALK_RADIUS`) | 155 m | 310 m |
| Land drawn (`HALF`) | 185 m | 340 m |
| Walkable ground | about 75,000 m² | about 300,000 m², four times |
| Walking across at a run | about 40 s | about 80 s |

The road stones move out to the new edge on the same bearings, and each road runs on to them.
The mountains that close the walk move out with it.

## The new ring of land (155 to 310 m)

Each region's ring is read from the world map painting round the region, as the first sheets
were (`docs/map-sheets/`): what lies between this region and its neighbours. Each region gets a
sheet for its ring, for the owner's approval before it is built, in the same form as before (the
map crop, today, the proposal, a gold first walk). In each ring, roughly:

- **Two or three hamlets** of 4 to 8 houses, each with something of its own: a mill, a ferry, a
  kiln, a shrine, a hunting lodge, an orchard.
- **Farms and fields, woods and wild ground** between them, and the region's water carried out.
- **The roads to the neighbours** with a wayside place on each (an inn, a toll post, a shrine).
- **One large building of the map's own** where the painting shows one (as the first sheets did).

Every new building is a Blender model built by code, as before.

## The four kinds of interactivity

### 1. Enter more buildings

Today you enter the venues, the sect's halls and your cave abode. Larger:

- **Houses, inns, towers, mills and lodges** open on to rooms of their kind: a handful of room
  layouts per building type (a one-room house, a two-room house, an inn's common room, a tower's
  stair, a mill floor), dressed from the furniture models already made, so each door leads
  somewhere without a room built by hand for every house.
- **The great buildings** (the Memorial Temple, the Red Cord Tower, the pagodas, the Drowned Hall)
  get rooms of their own.
- Someone lives in each, from the townsfolk models.

### 2. People with tasks

- **Small errands** from the townsfolk and travellers in the new hamlets: carry this, find that,
  clear the wolves from the orchard, read this letter to my brother in the next village. Each is
  a few minutes of walking and uses what the game already has (items, hunts, gathering spots).
- **They remember you:** a person you have helped greets you, and after a few errands offers a
  better one, or a discount, or news.
- A **daily allowance** of errands per region, so they add to a play session without replacing
  the game's own ways of earning. Rewards come from the game's own tables.
- This needs a new part of the save (`SAVE_VERSION` bump and a migration).

### 3. Things to use

Each does something small when you walk up and use it:

- **Wells** (a drink: a short rest), **shrines** (a prayer: the day's blessing, once a day),
  **bells and gongs** (ring them), **notice boards** (the region's news and the errands on offer),
  **boats and ferries** (cross the water to the other bank), **benches and pavilions** (sit and
  watch the day go by), **forges and kilns** (watch the work; the smith talks).
- None changes the game's balance without the owner's word: what each gives is listed for
  approval with the first region.

### 4. More to find

- Each region's ring gets **three to five new finds** of the kinds the walk already has (caches,
  glints, hidden places), placed where the ring's land invites a look (a cave behind a fall, a
  shrine in a wood, a wreck in the reeds).
- The rewards use the existing tables.

## Drawing four times the land

Red Dust's square already runs at about 20 frames a second on this machine (780M, lighter
drawing). Four times the land must not make the game slower, so the first release is about
drawing, before any new land is laid:

- **Fog and draw distance** tuned so far land fades in, not all of it at once.
- **The ground in pieces** (chunks), drawn finer near you and coarser far off.
- **Trees, rocks and grass by distance:** close ones in full, far ones as simple shapes or not at
  all; grass only near you (it is already limited).
- **Far buildings simplified** or left out past a distance.
- Measured before and after on desktop and on a phone, with the existing frame-time test
  (`docs/FRAME_TIME_REPORT.md`).

## The order

1. **Drawing:** chunks, distance, fog. Frame time measured on Red Dust and the Foothills. No
   new land yet.
2. **The pilot region, the Azure Foothills:** made twice as wide, its ring's sheet first for
   approval, then built with two hamlets, a few new buildings, interiors for its houses, its wells
   and shrine usable, one errand-giver and three new finds. This is where the four kinds are
   first built and where the owner judges them.
3. **The other 15 regions**, one sheet and one build at a time, in the order players reach them.
4. **Errands across the world**, once they are right in the Foothills.

The walking tests (`src/world3d/*.test.ts`, `e2e/walk.spec.ts`) grow with each region, as they
did with the map sheets.

## Questions for the owner (with the pilot region)

- May the larger regions add **new gathering spots and hunting grounds** in the ring? They feed
  the game's economy, so more of them is a balance change.
- What should an **errand** give? (Suggested: small amounts from the existing tables, a daily
  allowance, and people who remember you.)
- **Phones:** keep the same size on phones, or a smaller ring there if the frame time asks?
