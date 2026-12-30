# Insides on paper: bell temple, buried court, Sun Pagoda, caravanserai, peak pagoda

By the lands 6 to 8 session, 2026-12-22. **All five now have draft kit code** (`../insides/in_<name>.py`, the court's `../insides/court.py`), walked and drawn on paper. Nothing is built or seen in Blender or the game. Sizes come from the kit's own code; what stands round each building comes from `../insides-what-stands-there.md`.

- **Corrected after the first review** (`../REVIEW-INSIDES.md`): the bell temple's door, the peak pagoda's stair, the caravanserai's stair.
- **Where a draft and a drawing differ, the draft is right.** Pictures of the drafts are in `drafts/` on the main PC (not in git; `try.sh` draws them again). Two drawings are old: `sunPagoda.png` and `peakPagoda.png` show stairs too steep for the shared parts (38 degrees at most).
- The drawings are the five pictures beside this file, also together in `plans.html`.
- `python plans.py` checks and draws them again. It walks a body 0.8 m wide (the player is 0.7) from the way in to every room. It checks that each stair comes up inside the walls above, through its opening, under 50 degrees, with 2 m over the head. Stairs are at least 0.95 m wide, doorways 1.2 m and hallways 2 m clear, as `../insides-great-kit.md` asks.
- It does **not** check climbing itself, the camera, roof timbers or how anything looks.

| Building | Rooms | Doors to hang | New model |
| --- | --- | --- | --- |
| `bellTemple` | entrance hall, prayer hall, gallery, corridor and eleven rooms on two floors | 1 | `bellTempleOpen`, `bellTempleRoom0`, `Room1` |
| `buriedCourt` | passage, hall, two side rooms, hallway, tomb, tunnel | none, a mouth | `cavernCourt` only |
| `sunPagoda` | four floors, one room each | 1 | `sunPagodaOpen`, `sunPagodaRoom0` |
| `caravanserai` | eleven rooms off the open gallery | 11, one leaf each | `caravanseraiOpen`, `caravanseraiRoom0` |
| `peakPagoda` | two floors, one room each | 1 | `peakPagodaOpen`, `peakPagodaRoom0` |

## 1. The bell temple, Frostpeak (`bellTemple.png`)
**The idea:** the great bell hangs over a hall made for listening to it. The rooms lie inside the two stone terraces.

**The walk:** in from the ground by a door in the lower terrace's front, left of the great stair (x -8 to -6, y -16.5). Through the entrance hall, across the corridor and straight on into the prayer hall, with the altar ahead. The corridor runs right round the hall and serves every other room. A stair on either side goes up to a gallery that looks down on the bowls.

| Room | Size, m | What it holds, and why |
| --- | --- | --- |
| Entrance hall (z 0.3) | 16.4 x 4.8 | bench, stove, cloaks and staves by the way in |
| Sledges | 11.9 x 4.8 | two sledges and snow shovels: how the sick are brought down |
| Gallery (z 3.6) | 21 x 21, 3.4 wide | rail, offerings, a bench, boards with the keepers' names |
| Prayer hall (z 0.3) | 14 x 14, 6.4 high | altar, mats, a ring of nine bronze bowls under the bell, four pillars |
| Corridor | 2.2 wide, 3.2 at the sides | lamps; the two stairs, against the hall, with 2 m left beside them |
| Four cells | 3.7 x 4 | bed, chest, one thing of its keeper's own |
| Wash room | 3.7 x 4 | tubs, towels |
| Common room | 3.7 x 11 | long table, brazier, shelves |
| Sick room | 3.7 x 9.6 | three beds, medicine: climbers come in frozen |
| Rope and timber | 10.5 x 4.7 | a spare striking trunk, rope |
| Count of strokes | 10 x 4.7 | a desk, and a tally of every stroke by year |
| Store | 10.5 x 4.7 | jars, firewood |

- **The door** is on the ground because the lower terrace cannot be reached on foot: the two outer stairs nearly touch. It is 2 m wide, with a low doorstep to the 0.3 m floor. The open model leaves out the icicles over it.
- **The front left corner stays solid** (x under -13): a haystack stands half in it.
- **Not a second keepers' hall.** `bellHall` stands 160 m away and is where they gather. It has a bell, tea things and rows of cushions: none of those here.
- **People:** two at prayer, one at the tally, one in the sick room, two at the table in the evening.
- **Light:** no windows. Lamps in the corridor and round the gallery, one shaft of warm light on the bowls.
- **Left alone:** both outer stairs, the rails, the censer, the bell, its trunk and the whole upper terrace. "Ring the bell" asks for feet within 1.7 m of the terrace's height, so it will not be offered in the hall or gallery below.
- **To settle in Blender:** a pier 1.8 m thick stands under each of the bell's four posts, its middle 7.4 m out so that the corridor stays clear; the posts are at 7.7. The upper terrace's own wall crosses the side corridors overhead and needs arches or beams there. In the draft the corridor is 2.95 m high and 2.65 m clear under its beams.
- **One place under the 2 m rule:** upstairs, each stair opening leaves 1.1 m on either side of it.
- **Two room models:** `Room0` the entrance hall, corridor and rooms, with the door; `Room1` the prayer hall and gallery, `joined`.
- **"Inside" is several boxes:** the lower floor up to z 3.3, the prayer hall and gallery only within the upper terrace's walls (11.2) and up to z 6.7. So nobody who climbs outside to ring the bell counts as indoors.

## 2. The buried court, Mirage Sands (`buriedCourt.png`)
**The idea:** the dead bring their complaints here to be judged. The judge's seat is empty.

**It should be a cavern, as the mines are** (the other session's advice, and I agree). One walks into the dark at the end of the arched way and stands in the court after a short fade. The rock behind the face is oval and too thin at the corners for this plan, and the ground may rise there. A cavern leaves the face exactly as it is.

**The walk:** entry, lamp passage, hall of audience. Past the seat by either side, down the hall of guards to the tomb. Then back by the robbers' tunnel, which comes out among the jars.

| Room | Size, m | What it holds, and why |
| --- | --- | --- |
| Lamp passage | 29.6 x 2.2 | niches with lamps, sand heaped at both ends |
| Hall of audience | 12 x 5.8, 5.2 high | empty seat on a dais, petition stone, four pillars |
| Scribes | 8.2 x 5.4 | clay tablets, two desks, one lamp still lit: somebody is copying |
| Jar store | 8.2 x 5.4 | oil and grain jars; the tunnel's mouth between them |
| Behind the seat | 12 x 2.2 | bare; the judge's own way in |
| Hall of guards | 4 x 19 | eight stone guards, 2.6 m clear between them |
| Tomb | 10 x 7.4 | stone bed, empty; lid on the floor; ropes, a basket |
| Robbers' tunnel | 2 wide | rough, propped with timber |

- **People:** one tomb guardian in the hall, one copyist. Nobody in the tomb.
- **Light:** lamps up to the seat, very few after it, one robbers' lamp in the tomb.
- **Kept small on purpose:** nothing to win and no fight. The hunt outside and its king stay where they are.
- **In Unity:** the draft door code hooks up a cavern named `cavernCourt` by itself: in at y 11, out at y 8. It needs the spots `arrive` and `leave`, and the looks `guard` and `clerk` for its two people. Nobody can ride or fly in. The way's end should look dark.
- **To ask when it is drawn:** lamps in a room light within 14 m, and this cavern is 45 m long. See how the mines' lamps do it.

## 3. The Sun Pagoda, Ninewells (`sunPagoda.png`)
**The idea:** the lamp that brings caravans in at night. Each floor is one step of keeping it.

| Floor | Inside, m | What it holds, and why |
| --- | --- | --- |
| Ground, z 1.5 | 8.7 | sun shrine: altar, gilt sun, two mats, oil given by travellers |
| Second, z 5.57 | 7.2 | caravan register: who came, who has not |
| Third, z 8.54 | 5.7 | oil, wicks, spare glass |
| Top, z 11.51 | 4.2 | the great lamp, a seat, windows on four sides |

- **The walk, redrawn for the shared stair (38 degrees, 1.1 m wide):** the first stair runs along the back, behind the wall with the gilt sun, up to the left. The second runs along the front, up to the right. The third turns in two flights round the back left corner. So one crosses every room.
- **It is built at 0.9 of its drawn depth.** The long flights run along x, where nothing is squeezed. The draft was walked at both depths, to the top.
- **Each stair keeps inside the walls of the storey above,** which is narrower.
- **The door:** the closed model draws none, though its code asks for one. The open one needs a real opening, 2.4 m wide.
- **People:** a shrine keeper by day, a lamp keeper at the top from dusk.
- **Not the city pagoda again:** that one has cushions, tea and a map.
- **In the shrine,** let the gilt sun and the oil jars lead: altar and mats alone would look like the city pagoda. 
- **To look at:** the camera on the top floor, and whether the windows show the lake.

## 4. The caravanserai, eight of them (`caravanserai.png`)
**The idea:** the yard is open today and full of beasts. The inside is the floor above, where the people sleep.

**The walk:** through the arch, across the yard, up the steps at the right, along the gallery, in at any of eleven doors.

| Rooms | What they hold, and why |
| --- | --- |
| Common room, middle of the back | stove, long table: the one room for everybody |
| Keeper, by the stair | counter and bed: nobody goes up unseen |
| Strong room, back corner | boxes held for merchants |
| Master's room, other corner | bed, desk |
| Drivers, six beds and four beds | bunks, bundles |
| Merchant; two rooms of two beds | a rug and a chest; plain beds |
| Saddles; linen | what the yard needs, near the stair and the stalls |

- Every room is 3.3 m deep, and each takes one of the doors already drawn on the gallery.
- **The steps are drawn today but nothing holds a body up on them.** They need a solid ramp: 3.3 m up in 4.2 m, 38 degrees.
- **The arch, yard and gallery stay outdoors.** Each room has its own door on the gallery: one leaf (`single`), 1.2 m wide where today's painted panels are 1.1, `step` 0.8. The keeper's door comes first in the list. (The review suggested one doorless way in at the gallery's head; the door code's author advises against it, because the gallery would count as indoors.)
- **One room model for all eleven rooms and all eight buildings,** `kind: 'inn'`. Few lamps: one open door brings in everything. Each person's way starts at the door of their own room.
- **The stair's mouth:** a gallery post stands in it. The review asked to move the stair 0.25 m right in the closed model too; the task says the closed model stays unchanged. So the **open** model widens the steps by 0.25 m to the right (x 7.9 to 9.35), with the solid ramp from x 8.15, clear of the post. The rail opens there, and the rest of it becomes solid. If the small change shows as one comes near, moving the stair in both is for the coordinator to allow.
- **To look at:** the gallery is narrower than the 2 m asked of hallways. It is drawn so today and cannot grow without changing the outside.
- **People:** keeper by day, sleepers at night, two or three in the common room in the evening.

## 5. The peak pagoda, eight of them (`peakPagoda.png`)
**The idea:** shelter for one traveller. It is 5 m wide, so it gets two rooms and no more.

| Floor | Inside, m | What it holds, and why |
| --- | --- | --- |
| Ground, z 0.9 | 4.9 | small altar, one mat, umbrellas left for the next person |
| Upper, z 4.04 | 4.2, 2.4 high: its ceiling goes up into the hollow roof above it | window seat over the drop, tea table, chest |

- **The stair** turns once round the back left corner: 3.05 m up in 4.0 m, 37 degrees, 1.1 m wide (redrawn: the cleared one was 40 degrees and 1 m).
- **The three storeys above stay shut.** They are 1.9 m high, too low for a body and a camera.
- **The door** is 1.4 m wide in the middle of the front, where the closed model has a post between two windows. The open one replaces that post. Both windows stay where they are; the door cuts a strip off the inner edge of each.
- **The risk is the camera.** This is the smallest room of the five. Build and look at it first of the pagodas; if it is bad, keep only the ground floor.
- **People:** nobody. Three of Cloudpiercer's have no bridge and are reached by flying. The same model also stands where one can walk, so the model itself does **not** say so. In the land's plan `farPagoda0`, `farPagoda2` and `farPagoda4` each get `"cutOff": "no bridge to it", "cutOffReach": <metres>`, how far from the middle one must still get: the edge of its rock. Not measured yet. The plan draws each rock's flat top 17 m in radius, but the pagoda need not stand in its middle. Goes in with the great insides, not before; the three are listed in `../insides-all.md`.
- `insides` still wants one place with a way to it: the window seat.

## What waits, and on whom
1. **A read of the drafts** (cleanup-1-4), above all the two pagodas' new stairs.
2. **For structures:**
   - A stair's way through a loft that turns a corner (`corner_way`) is written out in both pagodas. It could be a shared part.
   - `kind: 'inn'` is set by a small class in `in_caravanserai.py`, for the shared house has no field for it.
   - The court is a set of its own. `build.py` needs `SETS['court'] = ()`, and it is built with `--set court`.
3. **Blender,** one run at a time, in a private copy. Look at the camera first in the peak pagoda and on the Sun Pagoda's top floor.
4. **The door code** (`../insides-great-kit.md`): cleared on paper, not compiled.

None of the five goes into the real kit before the door code is in the game: it takes any `<name>Open` it finds.

**What the drafts were tried for:** each place reached on foot from the ground, doors, triangles, lamps, people and colours, with stand-ins for Blender. `sh ../insides/try.sh <name> look`, and `sh ../insides/try_court.sh look` for the court.

**Seen in passing, not changed:** the censer on the bell temple's lower terrace stands in the middle of the second outer stair. One can pass on either side. Moving it would change the closed model.
