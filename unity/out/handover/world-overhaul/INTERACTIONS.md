# Every interaction in the Steam world

## Today (27 December 2026, read from the code of F2, not played)
**New since the audit below** (each has its script in `Assets/Scripts/Game/`):
| What | How | Script |
| --- | --- | --- |
| A searched find stays opened, turned over or dug up | by itself, from what the save knows | `SecretFind.cs` |
| Places that behave as their tale says: bells, wells, lanterns, the mill, the breathing island, 23 in all | come near; some at an hour or in a weather | `Wonders.cs` |
| Look, read, lift, touch, drink: the stories' own acts, and things to look at in the caves | use key, with its own words on the screen | `Stories.cs`, `Stories.Below.cs` |
| Ring the Bell of Frostpeak | use key beneath it; pays nothing | `Wonders.cs`, `TempleBell` |
| Pull at a sword of the Sword-Planted Cliff | use key; it does not come out | `Wonders.cs`, `PlantedSwords` |
| Sit on any stool or bench | use key; pays nothing | `Rest.cs` |
| One's home hall: go in, move, turn, put away, set down | from its page, then the use key | `AbodeHome.cs` |
| Everything the website's pages do for a town, a sect or oneself (listed in `FEATURE-INVENTORY.md`) | speak with whoever keeps it | `Doorway.cs`, `Folk.cs` |
| A moment when a place is first found | by itself | `Hud.Discovery.cs` |
| Townspeople wait out a storm under a roof | by themselves | `Crowd.Road.cs` |

**Of the "do not exist yet" list below:** done are containers that stay open, wells to look into and drink from, steles and books to read, seats inside sights, lanterns that light themselves. Hidden masters and challenges by rivals are there as pages (`doorHidden.ts`, `doorFight.ts`), not as bodies in the open. **Still missing in the world:** lighting incense or leaving an offering at a shrine, playing chess or an instrument, a notice board to walk up to, bowing at a grave, ringing the other bells. The first four need a motion clip or new words, so they wait for the owner. The other bells need only code, as the Bell of Frostpeak has it (L3349).
**Of the "weaknesses" below:** places do change now. The others were not looked at again.

## The audit of 18 December

Read-only audit of `unity/AscendantDaoSteam/Assets/Scripts/Game/*.cs` and `src/steam/*.ts`. Nothing was run. Line numbers are
as of commit 850c1586 plus the uncommitted edits in the checkout.

## The use key: who gets a press

`Rig.cs:153`, in order, first taker wins:

1. `Ferry.Near` → `Ferry.Board` (Thousand Isles ferries).
2. `Hunts.Press` (a herd, king or terror in reach: draw and strike).
3. `Acts.Press` (seat, gathering spot, bench, indoor desk or stove, field).
4. `Folk.Press` (person, secret, landmark, hidden place, lair, traveller, townsperson).
5. Otherwise **`ToggleMount()`**: E with nothing in reach calls or sends away the mount. A press a little out of range at a
   person or a secret does this, silently.

Prompts are shown one at a time at the foot of the screen; Hunts, then Acts, then Folk decide who owns it. `Hud.Toast` has
one text slot (Hud.cs:119): a later toast replaces an earlier one.

## Inventory

| # | Interaction | Trigger | Script | What happens physically | How it reaches the engine | Duplicate rewards prevented by | Cancel | Weaknesses |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | **Find a landmark / hidden place** | walk within max(13, Great+5) m flat of its middle (Folk.cs:242, every 0.2 s, 12 s per site) | Folk.Reach | nothing moves; a toast with name, lore and the Dao line | `Engine.Reach` → engine.ts:398 → `folkReach` → `reachLandmark` / `reachHiddenPlace` | `hasFound` checks in explore.ts:95 and roads.ts:179; saved in `walk.landmarks` / `roads.found` | n/a (instant) | No sound, no camera beat, no change at the place. A big model with its stand farther than the radius (flagged in SECRETS.md) may never fire. Hidden places need a map fragment the Unity map does not ask for. |
| 2 | **Map mark found** | within r + 5 m of a plan place's centre, height-limited (SaveKeeper.cs:204, 220) | SaveKeeper | toast "<title> found."; map mark goes from Heard/Unknown to Found | none (Unity's own record in the save's Steam block) | `found` set | n/a | Separate from (1): fires for hidden places without the fragment, and can overwrite (1)'s toast in the one slot. |
| 3 | **Read a landmark** | E within its front once found | Folk.Use → `folkUse` | a page: title, Dao, lore | `speak('landmark', id)` | nothing paid | page close | Before it is found E does nothing (falls to the mount). |
| 4 | **Search a secret** | E within 2.8 m flat, 2.5 m height of prop or stand | Folk.Use → `folkUse` → `claimSecret` | toast: name, found text, stones and items. Prop unchanged | `speak('secret', id)` | `walk.secrets` (explore.ts:116); answers nothing after | n/a | Prop never opens, topples or empties. Same five meshes everywhere. 2.8 m fixed: from a big landmark the prop may be inside the model. |
| 5 | **Meet a wanderer** | E within 2.7 m, 2 m height | Folk (kind cast) | page: name, title, meet text, "Introduce yourself" | `speak` → page with `answer` → `meetInPerson` | `companions.met` | page close | Out-of-land: key off, a reason shown. |
| 6 | **Talk to a cast member** (met wanderers, rivals) | E as above | Folk | page with a daily line; "Spend time with", "Give a gift" when companions are open | `answer` (engine.ts:412) → website companion actions | the website's daily limits; saved | page close | Same line all day. |
| 7 | **Hear an elder** | E as above, 6:00 to 20:00 | Folk (kind elder) | prompt becomes name over a quoted line for 4 to 18 s; Talk clip if any | `speak('elder', id)` | nothing paid | walk off | One line a real day; no page, no sound. |
| 8 | **Townsperson** | E within 2.2 m of a crowd member (Crowd.Beside) | Folk (kind towns) | a quoted line in the prompt | `speak('towns', ...)` → `townLine` | nothing paid | walk off | Unnamed; one line a day each; carries the land's secret hints. |
| 9 | **Traveller** | E at the day's meeting site | Folk (kind traveller) | a page with the opportunity and its choices | `speak` / `answer` → website opportunity | the website's once-a-day opportunity | page close | |
| 10 | **Lair** | E at its front | Folk (kind lair) | a page (what lives there, how strong) | `speak('lair', id)` | nothing paid | page close | Read-only; the hunt is in Hunts. |
| 11 | **Sit / meditate at a seat** | E within 2.2 m of a `seat` site | Acts.Use → Begin | body walks to the seat and sits (Settle) | `Engine.Work` → places.ts `workAt` | the engine's own idle action (one at a time) | move > 1.1 m or 1.5 m in height (Stay); leaving lays it down | Seats are named quiet places; nothing in the world reacts. |
| 12 | **Gather herb / ore / wood / fish** | E within 2.2 m of a gathering spot | Acts + HandWork scene (Patch / Seam / Trunk / Water) | hands work in stages (below); the prop shrinks as it is worn (GatherNode) and goes bare until it regrows (Acts.Bares) | `workAt` → the website skill action; `gatherSpot` once per regrow | the engine pays per batch on its own clock; the hands only show it (`owed` released on a finishing stroke) | step away; Draw key opens the page | Nothing kept in the save for a spot (`worn` is local). |
| 13 | **Benches** (alchemy, forging, cuisine, talismans, formations, enchanting, puppetry, beast taming, divination) | E within 3.2 m | Acts + Forge / Pot / Paper / Array / Glyph / Puppet / Bowl / Star scenes | stage by stage hand work at the bench | `workAt` with the bench's craft; `craftPage` for the recipe | as above | move > 1.1 m (forging 2.0) | Outdoor benches exist **only in the Azure Foothills** (FoothillsSites.Benches). Indoor desks and stoves (Acts.cs:126: inn and teahouse stove, refectory, talisman desk, study, armoury) wherever those rooms are. |
| 14 | **Fields** | E at the field (`land_azureFoothills_0`) | Fields.cs + Reap / Sow scenes | beds made at runtime; sow, then reap | farming through `workAt` | engine timers | leaves 2 s after letting go | Foothills only. |
| 15 | **Hunting** | E or Strike near a herd (wakes at 170 m, sleeps 215 m; a terror's den 70 m) | Hunts.cs | sword drawn, blows by hand, animals move, flee, fight back | hunts.ts `strikeFoe`, arts from the belt; terror.ts | the engine keeps each animal's life by uid; the kill and the drops are its word | walk away, sheathe | Not in the save mid-fight. |
| 16 | **Doors** | walk to a door | Doorway.cs | opens by itself; rooms load within 18 m (homes) or 34 m (shops); shops open 6:30 to 20:30, boards up when shut | none | n/a | n/a | No knock, no lock, no key. |
| 17 | **Caves and mines** | walk into the entry | Underground.cs | fade, and the player is below (mineMouth, caveSpring, caveDen, caveHermit) | none | n/a | walk out | Folk does nothing underground (`Abroad`): no finds, no people inside. |
| 18 | **Ferry** | E within 2.6 m | Ferry.cs | fade, carried to the other quay | none | n/a | n/a | |
| 19 | **Map travel** | M; pick a place | MapScreen.cs (Carry :455) | fade and stand there; free inside the land to found places, array or road between lands | `travel.ts` (road time, array cost) | engine rules | close the map | |
| 20 | **Compass** | a marked goal | Compass.cs | toast on arriving within 25 m | none | n/a | | |
| 21 | **Cave abode** | walk the abode scene's spots | Route.cs (Spot kinds Arrival, Door, Inside, Keeper, Landmark, Look) | read-only furnishing; Look toasts a summary | read of the save | n/a | | "Arranging is done on the website." |
| 22 | **Shelters, land stakes, roadside props** | none | | props only | | | | Nothing to do there. |
| 23 | Sparring | | Sparring.cs | used only by the CharacterCheck test | | | | Not in play. |

### The hand-work stages (HandWork.cs, HandRound.cs; sounds are code-made, HandSound.Of)

| Scene | Used for | Stages shown |
| --- | --- | --- |
| SeamScene | ore | Strike the seam, Break it loose, Pick it up |
| TrunkScene | wood | Set a log, Swing, Split, Gather |
| PatchScene | herbs | Part the leaves, Loosen / Free the root, Cut the stem |
| WaterScene (HandWater.cs) | fishing | Hold to aim, Let go to cast, Watch the float, Strike now, Draw it in |
| BowlScene | bait, beast feed | Tip in / Put in, Knead, Shape / Roll |
| ForgeScene | forging | Feed the fire, Take to anvil, Beat, Quench |
| PotScene | alchemy, cuisine | Add herbs / Put in pan, Fan / Stir, Lift lid / Dish up |
| PaperScene | talismans | Lay out, Write a stroke, Press the seal |
| ArrayScene | formations | Set out disc, Draw a line, Close |
| GlyphScene | enchanting | Set jade, Cut a line, Wake |
| PuppetScene | puppetry | Set out body, Fit joint, Wind thread |
| StarScene | divination | Throw, Read a stick, Mark the sign |
| ReapScene, SowScene | fields | reap, sow |

Holding the key keeps going; after about 6 s, or with Settings.WorkByItself, the hands go on alone. The engine is never told
of a press, so timing gains nothing and nothing can be paid twice. Sounds: Rock, Crack, Wood, Split, Snip, Rustle, Ring,
Hiss, Plop, Splash, Blow, Reel, Tap, Chime.

## Weaknesses across the board

- **Distances are fixed numbers** spread over scripts: Folk Talks 2.7, Searches 2.8, Shows 110, Hides 130, InSight 60; Acts
  Near 2.2, BenchNear 3.2, Away 1.1; Ferry 2.6; Underground 45; Compass 25. A model of unusual size breaks them (secrets
  inside great landmarks, finds that never fire from a water stand).
- **E falls through to the mount.** Missing a person or secret by half a metre summons the horse.
- **No discovery or conversation sound**; HandSound is only used by the hand scenes, Soundscape only for ambience.
- **One toast slot**: two finds a second apart overwrite each other.
- **No place changes state.** Searched secrets, found landmarks and visited hidden places look the same before and after.
- **Two "found" records** (SaveKeeper map marks and the engine's) that can disagree.
- **Benches and fields only in the Foothills**; other lands' crafts happen only at indoor desks and stoves.
- **Talk is one line in the prompt**, changing once a real day.

## Interactable object kinds that do not exist yet, and the cheapest mechanism to reuse

| Kind | What it would be | Cheapest existing mechanism |
| --- | --- | --- |
| Bells, gongs, drums (Tide Bell, Westwind Bell, Bell Under the Ice, the Watchers' drum, Jing Yuan's bell) | strike to ring; some ring by themselves at an hour or weather | Folk's landmark path for the prompt (add a verb to `folkNear` for found landmarks with a `ring` flag); `HandSound.Play(Of.Ring)`; for self-ringing, a GatherNode-style component reading `DayClock` and `Weather.Here.Wet` |
| Openable containers that stay open (chests, urns, coffers) | lid lifts once searched, stays open on return | the secret path as it is (`claimSecret`), plus found ids from `folkIn` read in `Folk.Learn` to set the prop's look; a two-state prop (shut / open) in gathering.py |
| Steles, books, inscriptions to read | a page of text, maybe one line per visit | Folk landmark page (`folkUse` returns a page) with a new site kind `read`, or Spot `Look` (Spot.cs:40) for indoor ones |
| Incense burners, offerings, shrines to pray at | light incense, leave an offering; smoke while lit | Acts seat (sit and pray as meditation) with a short HandScene like Bowl or Paper; smoke via the existing VFX on DayLight lanterns |
| Wells, springs, pools to drink or look into | drink, see a reflection or not | Acts seat with a one-stage scene; WaterScene's water plane for the look |
| Tea tables, chess boards | sit with someone and play or drink | Acts seat plus Folk cast `answer` buttons ("Spend time with") |
| Instruments (Yun Qingxuan's zither) | play a few notes | HandWork scene with Tap / Chime strokes, no engine call |
| Levers, gates, wheels, mechanisms (the Silent Wheel, the Ninefold Gate) | turn, open, move | GatherNode-style component that animates a child transform; Doorway's open/close for gates |
| Lanterns to light | light at dusk; Bridge of Lanterns lights itself | LanternSet / DayLight glow material, switched by a component |
| Climbable or sit-on landmarks (the Patriarch's low branch, the Fallen God's skull) | sit inside, shelter from rain | Acts seat site placed on the model (a `seat` in `Known`) |
| Notice boards, bounty boards | read quests | Spot Keeper / Menus.Keeper page, or a Folk page |
| Graves and memorial stones | bow, leave a word | Acts seat (kneel) or a Folk landmark verb; Chronicle line through a new engine call only if it must be remembered |
| Hidden masters (six in the website's finds.ts) | a person found once with a reward | Folk cast path (Stands row, `folkIn`, a `speak` kind `master` calling the website's own `finds.ts` system), so the reward guard stays in the engine |
| Rival duels in the open | challenge a rival you meet | Hunts' strike flow against a person (as Sparring.cs already rigs for the CharacterCheck test), with the engine's sparring rules |

Rule for all of them: a visual or a sound needs no engine call; anything that pays must go through one engine function that
checks a found list already in the save (as `claimSecret`, `reachLandmark`, `reachHiddenPlace` do), so pressing twice or
reloading cannot pay twice and no save shape change is needed unless a genuinely new thing must be remembered.
