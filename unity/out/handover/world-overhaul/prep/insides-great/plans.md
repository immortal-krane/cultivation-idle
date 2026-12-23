# Insides on paper: bell temple, buried court, Sun Pagoda, caravanserai, peak pagoda

By the lands 6 to 8 session, 2026-12-22. **Plans only: no kit code, and nothing built or seen in Blender or the game.** Sizes come from the kit's own code; what stands round each building comes from `../insides-what-stands-there.md`.

- The drawings are the five pictures beside this file, also together in `plans.html`.
- `python plans.py` checks and draws them again. It walks a body 0.8 m wide (the player is 0.7) from the way in to every room. It checks that each stair comes up inside the walls above, through its opening, under 50 degrees, with 2 m over the head. Doorways are at least 1.2 m wide and hallways 2 m clear, as `../insides-great-kit.md` asks.
- It does **not** check climbing itself, the camera, roof timbers or how anything looks.

| Building | Rooms | Doors to hang | New model |
| --- | --- | --- | --- |
| `bellTemple` | hall, gallery, corridor and ten rooms on two floors | 1 outside | `bellTempleOpen`, `bellTempleRoom0` to `Room2` |
| `buriedCourt` | passage, hall, two side rooms, hallway, tomb, tunnel | none, a mouth | `cavernCourt` only |
| `sunPagoda` | four floors, one room each | 1 | `sunPagodaOpen`, `sunPagodaRoom0` |
| `caravanserai` | eleven rooms off the open gallery | 11, one leaf each | `caravanseraiOpen`, `caravanseraiRoom0` to `Room2` |
| `peakPagoda` | two floors, one room each | 1 | `peakPagodaOpen`, `peakPagodaRoom0` |

## 1. The bell temple, Frostpeak (`bellTemple.png`)
**The idea:** the great bell hangs over a hall made for listening to it. The rooms lie inside the two stone terraces.

**The walk:** up the first outer stair to the lower terrace. A door left of the second stair (x -7.4 to -5.4, y -11.2) opens on a gallery that looks down into the prayer hall. A stair on either side goes down to a corridor, which runs right round the hall and serves every other room.

| Room | Size, m | What it holds, and why |
| --- | --- | --- |
| Gallery (z 3.6) | 21 x 21, 3.5 wide | rail, offerings, a bench, boards with the keepers' names |
| Prayer hall (z 0.3) | 14 x 14, 6.4 high | altar, mats, a ring of nine bronze bowls under the bell, four pillars |
| Corridor | 2.2 wide, 3.2 at the sides | lamps; the two stairs, against the hall, with 2 m left beside them |
| Four cells | 3.7 x 4 | bed, chest, one thing of its keeper's own |
| Wash room | 3.7 x 4 | tubs, towels |
| Common room | 3.7 x 11 | long table, brazier, shelves |
| Sick room | 3.7 x 9.6 | three beds, medicine: climbers come in frozen |
| Rope and timber | 10.5 x 4.7 | a spare striking trunk, rope |
| Count of strokes | 10 x 4.7 | a desk, and a tally of every stroke by year |
| Store | 10.5 x 4.7 | jars, firewood |

- **Not a second keepers' hall.** `bellHall` stands 160 m away and is where they gather. Look at its room first, so that no furniture is repeated.
- **People:** two at prayer, one at the tally, one in the sick room, two at the table in the evening.
- **Light:** no windows. Lamps in the corridor and round the gallery, one shaft of warm light on the bowls.
- **Left alone:** both outer stairs, the rails, the censer, the bell, its trunk and the whole upper terrace. "Ring the bell" asks for feet within 1.7 m of the terrace's height, so it will not be offered in the hall or gallery below.
- **To settle in Blender:** the bell's four posts stand at 7.7 m from the middle. Their piers are drawn in the wall between hall and corridor, and stand free on the gallery. The upper terrace's own wall crosses the side corridors overhead, so it needs a row of arches or beams there.
- **One place under the 2 m rule:** upstairs, each stair opening leaves 1.1 m on either side of it. One can go round by the back or by the other side; the reviewer should say whether that is enough.
- **Three wings:** `Room0` the hall, gallery and corridor, with the door; `Room1` the cells, wash room and rope; `Room2` the common room, sick room, tally and store. The last two are `joined`.
- The other session suggested a door in the lower terrace's front. This one is a storey higher: it is nearer the bell, clear of the icicles, and opens on the best view first.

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
- **In Unity:** the draft door code hooks up a cavern named `cavernCourt` by itself: in at y 11, out at y 8. The way's end should look dark.
- **To ask when it is drawn:** lamps in a room light within 14 m, and this cavern is 45 m long. See how the mines' lamps do it.

## 3. The Sun Pagoda, Ninewells (`sunPagoda.png`)
**The idea:** the lamp that brings caravans in at night. Each floor is one step of keeping it.

| Floor | Inside, m | What it holds, and why |
| --- | --- | --- |
| Ground, z 1.5 | 8.7 | sun shrine: altar, gilt sun, two mats, oil given by travellers |
| Second, z 5.57 | 7.2 | caravan register: who came, who has not |
| Third, z 8.54 | 5.7 | oil, wicks, spare glass |
| Top, z 11.51 | 4.2 | the great lamp, a seat, windows on four sides |

- **The walk:** each stair starts on the other side from the last, so one crosses every room.
- **It is built at 0.9 of its drawn depth.** The plans were checked both ways. Built, the last stair is 48 degrees; the game allows 50 indoors, so it must not get steeper.
- **Each stair stands about a metre in from the outer wall,** because the storey above is narrower. Against the wall, one would climb into stone.
- **The door:** the closed model draws none, though its code asks for one. The open one needs a real opening, 2.4 m wide.
- **People:** a shrine keeper by day, a lamp keeper at the top from dusk.
- **Not the city pagoda again:** that one has cushions, tea and a map.
- **To look at:** the camera on the top floor, and whether the windows show the lake.

## 4. The caravanserai, eight of them (`caravanserai.png`)
**The idea:** the yard is open today and full of beasts. The inside is the floor above, where the people sleep.

**The walk:** through the arch, across the yard, up the steps at the right, along the gallery.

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
- **The arch and yard stay open.** The gallery is out of doors, so each room is entered from it by its own door: `insides` allows many. Each has one leaf (`single`), 1.2 m wide where today's painted panels are 1.1, and `step` 1.0, because the gallery is only 1.3 m deep.
- **Three wings,** back, left and right, all `kind: 'inn'`. The same three serve all eight buildings. Some stand mirrored in the city; that must be looked at.
- **To look at:** the gallery is narrower than the 2 m asked of hallways. It is drawn so today and cannot grow without changing the outside.
- **People:** keeper by day, sleepers at night, two or three in the common room in the evening.

## 5. The peak pagoda, eight of them (`peakPagoda.png`)
**The idea:** shelter for one traveller. It is 5 m wide, so it gets two rooms and no more.

| Floor | Inside, m | What it holds, and why |
| --- | --- | --- |
| Ground, z 0.9 | 4.9 | small altar, one mat, umbrellas left for the next person |
| Upper, z 4.04 | 4.2, 1.9 high at the walls | window seat over the drop, tea table, chest |

- **The stair** turns once round the back left corner: 3.1 m up in 3.75 m, 40 degrees.
- **The three storeys above stay shut.** They are 1.9 m high, too low for a body and a camera.
- **The door** is 1.4 m wide in the middle of the front, where the closed model has a post between two windows. The open one replaces that post. The windows move apart or go: a change to the open model's front that shows up close.
- **The risk is the camera.** This is the smallest room of the five. Build and look at it first of the pagodas; if it is bad, keep only the ground floor.
- **People:** nobody. Three of Cloudpiercer's have no bridge and are reached by flying. The same model also stands where one can walk, so its sockets do **not** say `apart`; the inside check needs to excuse those three places another way (door code).
- `insides` still wants one place with a way to it: the window seat.

## What waits, and on whom
1. **Kit code:** the shared hallway, stair and floor parts (structures).
2. **The door code** (`../insides-great-kit.md`): drafted, not compiled, under review; names may change.
3. **Review** of these plans (cleanup-1-4).
4. **Order when it starts:** Sun Pagoda, bell temple, buried court, caravanserai, peak pagoda. The pagoda uses the stair and floor parts most plainly, so it tests them.

None of the five goes into the real kit before the shared code is in: the game takes any `<name>Open` it finds.
