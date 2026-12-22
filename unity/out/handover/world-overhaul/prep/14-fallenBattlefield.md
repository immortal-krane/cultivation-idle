# 14 Fallen Battlefield: prepared on paper, 2026-12-21

Plan to use: `prep/plans/fallenBattlefield.json`. Views: `prep/views/fallenBattlefield.txt`, 42.
**Nothing was built, dry run or seen in the game.** Marks: **seen** = in a picture, **read** = from a report or code, **unproven** = needs the build.

Do first: apply `shared-homes.patch` and `border-country.patch`, then `python art/blender/landhomes/install.py fallenBattlefield` (the set `homesField` is whole, 41 models). The plan names that set; without it the build stops.

## Faults
Pictures: `unity/out/batch-fallenBattlefield-thousandIsles-views-fallenBattlefield/`, 2026-12-17 21:05. The land was rebuilt later (report 12-18 20:08), so look again first.

| Seen in | Fault | In the plan |
| --- | --- | --- |
| godAir, red, godCourt, ironLine, town, wide | one bright flat orange-red to the horizon | duller base, and thirteen new patches: ash, churned clay, straw, black diggings, scorched hill |
| arrive, town, street | Banner's Rest is a log-cabin village among green firs, with cabbages | `homesField`, trodden camp ground, dead trees, weapon racks |
| ironLine, lastWell | Azure and northern houses, firs, green trees | the same set and planting |
| swordGrave | red bushes and trees stand in front of the swords | a clearing round it, lanterns and spears beside it |
| brokenBanner | a small banner on a green meadow under pink trees | moved to the last red ground before the sand, dead tree, spears, stones |
| generalsMound, lastBanner, longestBridge, war53, wide | pink blossom on a battlefield | no blossom |
| lastBanner, godAir, red | dark green banyans dotted over the red | no planted banyans; wild strays are fixed in code (`FoothillsWilds.cs:181`) |
| to-blackwindMarsh, -fens, to-ghostlightFens | bright lawn meets red in a band | green made duller and faded wider, `border` entry |
| to-redDust | mustard-yellow field between two red lands | the Red Dust's own grass colour |
| the seven border views | nothing marks a border | arches and halts |

Good, leave alone: the god and his court, the ring of walls, the mourners' tents, the general's black banner, the timber bridge.

## What the plan changes
- **Ground:** as above. The three village patches keep the grass thin and the earth trodden.
- **Trees:** `blossom` 0, a swap list, more dead trees and fewer red ones. `wayside: "dry"`.
- **Houses:** `homesField` everywhere, `dust` 0.45 to 0.55.
- **Arches:** `warArch` on all seven roads out, 30 to 55 m inside the border: marsh (46, -3428), Red Dust (2358, -2611), jungle (2958, -4239), Mirage (4553, -3992), Fens (303, -4725), under the battlefield (552, -5482), shore path (1065, -6438). The four old `cinderGate`s were Emberwaste's gates and stood 260 to 860 m inside; they go.
- **Halts:** seven, `haltMarsh` to `haltFensShore`, added last in `places`.
- **The Banner That Will Not Fall** moves from (3321, -4162) to near (3950, -3720). Its own hint says "east, past the last of the swords", and Feng Xiao says "where the sand starts". The seat where the sand begins (3772, -3661) then looks at it, 190 m off. Moving it can shift the war pieces placed after it; compare the lists.
- **Dressed:** Sword Grave, Last Banner, Generals' Mound.

## House set: made, 2026-12-21
Whole: 41 models in `art/blender/out/homes-fallenBattlefield/`, looked at from front and back (`sheet-front.jpg`, `sheet-back.jpg`). **Not installed, not seen in Unity.** The roof edges are dark old timber, no longer orange, and the roof stones are real stones lying on the slope.

## Other recorded faults
- Paths: 140 place ways and 118 roads, 0 cut short. People: 0 with no way home. Camera: 0 blocked. **Clean; keep it so.**
- Red Dust road 17% where the limit is 13%. Noted only.
- Stand-offs: the god 38.5 m, the Sword Grave 13.5 m, the unrusted sword 9 m, the General 7.5 m. Look at the first after the build: that is far to "find" it from.
- Least rain cover of any land, a roof every 101 m on average. The halts are shrines, and whether they count as cover is **unproven**.
- **The skull is hollow now** (Blender, 2026-12-21, owner said yes; `build.py -- --set fallen`; not seen in Unity). The way in is under the ear on the side of his open hand; a
  stair goes up inside to a shelf 6.8 m over the ground, with a mat, a lamp and a roof, looking out through the broken eye over the field. Both stuck beats of The
  Seat in the Skull need the seat itself, by name. That is `model-seats.patch` and one key in this land's plan, already there:
  `"seat": {"id": "seatSkull", "name": "the seat in the skull", "at": [-57.6, 3.3], "up": 6.8}` on `fallenGod`. How to check it: `stories-models.md`.
- The three secrets use the shared props. Kit work.

## Side stories
Typed in `stories-13-16.patch` (2026-12-21, compiles, not played): `unrustedSword`, `generalStands`, `standardBearer`. What each one waits on is in `stories-13-16.md`.

| Story | State |
| --- | --- |
| The Unrusted Sword | **Ready to type.** All four beats go by finding or talking, so distance does not matter. |
| What the General Would Not Lie Down For | **Ready to type.** The lair is a real site stood at from 7.5 m; the beat asks 45 m. `laid` needs a won fight to prove. **Unproven:** he may wake before the line shows. |
| The Standard-Bearer's Grave | **Ready with one line changed.** The seat stands at (919, -3973), 38 m up. The cairn is at (696, -3948), 62 m up: above and west of the wood, not below it. Use: "West of the wood, up by the Generals' Mound, a small heap of stones." It is a shared prop 0.9 m high, not "the length of a man". |
| Two Banners (built) | Feng Xiao says the far banner "is lying down" and the find says "broken in the sand". The model stands upright on nothing, which is its whole point. See question 1. |

Owner questions:
1. Reword Two Banners to match the standing banner? **My recommendation: yes.** Feng Xiao: "There is another one, east, where the sand starts. It has no business standing." The find: "Cut through at the knee, and still up. Two armies, and the field kept both."
2. The hollow skull: **answered yes and built, 2026-12-21.**

## Check after the dry run
- Seven arches on their roads, clear of the Red Dust and jungle bends, each with its halt.
- The war pieces: 88 before, 88 after, none on a road.
- The banner stands on red ground with sand behind, and the seat sees it.
- From the air at (1538, -3721) at least three ground colours show.
