# Known issues

One line each; the audit named holds the detail. "Seen today" means on the 2026-12-18 build with my own eyes.

## Side stories (2026-12-19, seventh session)
- Fixed in run s9 (session 9): Who Trims the Lamp (the Reed Shrine is found by standing within 4 m of its builder stand, `Folk.cs` Reach; story ends) and Where the Venom Goes (the Tuoba Ye fault was the check, which now comes at him from four then eight sides). Red Dust's crowd beat passes now.
- Three town-crowd talk beats (First Bowl and What the Mill Grinds in Willowmere, Diver's Pearl in Thousand Isles) still cannot set up: even settled, nobody stands still within 60 m of where the beat is tried at 10:00. Likely the world (where those towns' crowds stand); next, print the crowd stages there.
- The Seat in the Skull: its two seat beats wait on builder B. The fallenGod's head is a solid face (`fallen.py` `_face`), no hollow; a seat inside needs a remodelled head with an opening and an eye (kit rebuild + Fallen rebuild). Not started.
- Count the Stones: the 13th stone now stands 13 m out from the Inward Circle, facing out (`FoothillsSites.Secrets`), and the story ends. It is still the old stump/crate prop (`secretHollow`), not a hollow stone: needs a Blender prop.
- The rice bowl (riceMother) and venom bowl (coiledIdol) are not placed by eye (`Ahead`/`Side` in `Stories.cs` RiceBowl/VenomBowl); nobody has looked at them. The bell has not been heard.
- A story's lines and end note can show again in a later sitting (closed and reopened game) for 8 stories whose last beat is a seat, a talk or a look: cupStillWarm, huaLianRope, trimsLamp, glassRemembers, blankPlanks, seatInSkull, twoBanners, downTheWell. Within one sitting each beat shows once. Owner accepted no new save field.
- On Steam a hidden place can only be found while the save's map region is that land (`state.map.regionId`); nothing in Steam sets it when you walk into another land (checks set it by hand). Worth the owner's look.
- twoBanners-dusk picture looks more like day than evening (Haiku, unsure).

## Seen today
- Frostpeak `bellTemple` view in the checks points at a cliff (stale view, the bell moved). The bell itself is fine.
- `den-approach` view has a bridge rail in the lens (bad view point, not a world fault).
- Views at the Hanging Garden, Watcher's Tree and Frostpeak's longest bridge had to step back out of trees.
- Debtors' Well, Kunlun's First Step and others stand on bare ground with nothing round them.
- The mill's wheel is on the wall away from the lane.
- The Island That Breathes does not move (static model).
- Ice bell: fixed (`3572a54f`), the ring is seen on the ice. With `-wonders` and the eye far off it takes the lake bed's height (124.9) until the ice tile loads; near it, 130.4.
- Shrine in the Reeds: the blink at waking is fixed in code (`15f6c261`: made afresh in one step); eight pictures from arrival were all lit, but the water's arrival inside them is not proven.
- Hanging Garden: has a flowering tree now (`15f6c261`), made of large flat-sided leaf masses: blocky beside the jungle's own trees, wants a proper model. Never seen whole in one picture. First Step's lights are larger.
- guWenshu: fixed in the check (`45dbb9d2`). It walked straight at a rail; it now tries the other sides and reaches him.
- Hunts check "a step aside" 2.3 m once: not reproduced. The check now measures the room behind the walker; on the first run after, only 3.9 m was clear behind them where the step wants up to 6. So the likely cause is ground behind the walker cutting the step short (inferred, not proven). The check now turns their back to open ground; limit unchanged.
- `Rig.Return` over a roof: fixed (`66752ce3`), seen at the mill. Ferries and open sea in a plain landing are still unchecked.
- A free camera in a views tour does not count as a walker afoot: beasts hold still, so a terror's walk home cannot be pictured that way.
- The sun-gold cuttings (Mirage Sands): fixed (`ba2f5071`). A neighbour's yard fence crossed the mine's way in; the cave check now walks in and out.
- A wonder that needs its building's turn (banner, gate, watcher's tree) waits until the building is loaded; the caravan's staves wait for the sand. Seen needed: with `-wonders` both woke before their land was in.
- The Watcher's stool, book and bow are placed by the log but have not been seen in a picture.
- The old "X found." map toast still shows with the new Discovered moment at landmarks (two "found" systems, `SECRETS.md` note 5).
- No Pillow on this PC: contact sheets are made in the editor (see `SESSION-HANDOVER.md`).
- A stone needle stands on the footpath to the Cliff Stair (Azure, about 762 E, 660 N), 20 m west of where the den's new path leaves it (`out/overhaul/afterA/p8views/stair-rock.png`). The walker in the game is stopped once and walks round. It was there before the rebuild. The crag rule should keep 5 m off any road; why it did not here is not found.
- Leviathan Coast: the trail from Saltgrass to its lookout is cut short at 10581 E, 1663 N in Unity's road check (the same two lines as before the rebuild; the collider is named "c").
- Blackwind and the Fens: 4 ways to places and 2 roads cut short in each, as before their rebuild. Not looked into.
- The hunts check can fail on the luck of its animals: with two wolves in the ground the test cultivator is driven off mid-check and three later lines fail. A rerun passed 24 of 24.
- The two terrors moved by `75fd635a` (Old Sunken-Eye to the bank, The Tide That Remembers to the beach) were seen at their stands but not fought.
- The kit's bridge and span models and their lists (`art/models/steam/kit/bridge_*.glb`, `sect*.glb`, `kit.json`, `art/blender/steamkit/bridges.json`, `sectspans.json`) are rewritten by every `chain.py before`. They show as changed in git; the changes are row order and binary noise, not design. Not committed.
- Thousand Isles, seen once in Unity's place check (pack of 23:22, gone on the next rebuild because the ore spots came out elsewhere): a village's melon cart standing in "the way to Spirit Jade" at 9628 E, -3159 N. Likely, not proven: `ClearWays` keeps whatever is within 3.5 m of either end of a way, and a roadside cart can be that near where a way leaves the road. A rule tried for it took nothing out and was taken back. Can come back on any rebuild of any land.
- Mirage Sands, Ninewells Oasis: a merchant (Lift) at 6615 E, -3835 N whose way home touches an open-fronted house (`resCommonGOpen`). New with the rebuild (people are dealt out afresh); not looked into.
- Mirage Sands, Glasswind: "the back street in Glasswind from 6027 E, -2278 N" is cut short at its first step by a street prop, 10 m from the mine. As before the rebuild.
- Greymane held up on his way home, once in three den-check runs since Azure was rebuilt (final pack, first run: 4 m in 25 s, left standing 30 m from his place, and the fight after it never touched him). The rerun passed. Not pictured; cause not found. It may be the ground round the den's new path (dead trees and boulders stand by it).

## From the audits (recheck on today's build before fixing)
- Combat: fleeing by flight or cave, wind-up reset by the menu, no qi check before a burst, safe perches, no wind-up
  warning, terrors pop in between 45 and 70 m and wake through ridges (`COMBAT-AUDIT.md`).
- Greymane's den: has its own path now (`4df8bcb2`).
- People off the map: fixed (`e9f0e770`), and the Azure sect's 24 have doors (`4df8bcb2`). 14 real people in six lands still
  have no way home; each is named with the reason in `NPC-ROUTES-AUDIT.md`.
- The seven places with nowhere to stand: fixed (`75fd635a`), each seen. The Spring Cave path was never 89% (the report
  measured the river bed; it is 27% on its bridge). Still: six lands have no mine or cavern; Frostpeak bell path 45%
  (`FEATURE-INVENTORY.md`).
- 48 secrets share five props; four sit inside big landmark models; 13 places are found from too far off
  (`SECRETS.md`).
- 14 rivals of four sects have no place to stand and are never drawn (`NPCS.md`).
- Red Dust's second mine has no map mark or save id; Venom Jungle diggings and Southern Wilds amber pits have nothing
  underground (`CAVES-AUDIT.md`).
- Visual: floating squares on the Red Dust to Ember border, a bridge into Cinderforge's wall, floating summit slabs at
  Cloudpiercer, maroon smears on fields, hard tint seams at borders (`VISUAL-AUDIT.md`; mostly older pictures, two of
  its verdicts were already disproved today).

## Tooling
- `graphify` is not installed on the main PC.
- The Unity link answers on the `UnityMCP` server name, not `unityMCP`, after a script reload.
- `BuildPlayer.World()` through the link returns an empty failure but the pack runs: wait for the `[Build]` line.
- Editing `Assets/Resources/HandBits.shader` makes the next pack a full data rebuild (26 minutes, not 80 s).
- `world-overhaul/waitpack.sh` (`mark` before the pack, plain after) gives up after 6 minutes and then prints only the "made from" line: that is not a finished pack.
- `game.sh` always adds its own fresh `-account` and `-testcultivator`; to run on a made save (`extras/terror-save.py`), launch the exe directly with `-account <folder>/acc`.
- A views file's `hour=` seemed to take effect one view late in `job7a`.

## From the benchmark journey (2026-12-19, seen in pictures on the pack of `ba2f5071`)
- Session 9 views (run s9): f3-seat now opens (seat prompt, fall partly behind a pine, usable). h2-mouth is still inside pine leaves and the new h2b-mouth shows rock and slope with no mouth: the Hermit's cave mouth is still unseen (two tries failed; needs a printed map of trees round 253 E 684 N first). The night country road is readable (n3b-road, seen by me). n3-road not opened.
- Twin Falls are slopes of white water, not falls (`JOURNEY-AUDIT.md` Part 3 has the cause and the rule waiting).
- Nothing lives on the Cloud Stream by Cloudrest's east wall: no boat, landing, steps or people. (Fixed in run j2: people seen by day, see Journey batch 1 below.)
- The Hermit's Empty Cave is in plain sight of its path; there is no passage behind any fall.
- Greymane's den stands on bare lawn: no tracks or traces.
- Open roads have no light at night between the town and the sect.
- `spans.py work` gives the same report as the real build for everything up to the kept places, so it can prove a ground or way change in 70 s. A change that moves the first kept place (the seat by Twin Falls) deals out all the later ones afresh.

## 2026-12-19 (session 6)
- Twin Falls: jagged torn spikes of ground at the east fall's wall beside the stream (seen by me).
- West fall: the lower sheet reads as a flat white rectangle (seen by me).
- East fall: no good view from below; the journey views stand above the lip (seen by me).
- Seat by Twin Falls: a pine stands in front of it, bench not visible in f3-seat (seen by Haiku only).
- Cliff Stair path is still 28%, over the 25% limit (as before, not worse).
- Riverside landing: the four people (fishers, porter, washerwoman) are built but not seen anywhere. Likely cause, not verified: no path laid to the landing, and the homes pass took them out. (Fixed in run j2: people seen by day, see Journey batch 1 below.)
- The house beside the landing (241 E, -93 N) stands on an exposed grey plinth hanging over the bank (seen by me). (Left as is by judgement, session 8.)
- Fish rack, barrels and lantern at the landing not seen by me (Haiku saw barrels).
- View points still bad (seen by Haiku only): s4-north on a green tiled roof (fail), c3-road against a village wall and roof (unsure), d2-stair does not show the den.
- Hunts check "the foot of the screen says what it is" failed once for the wolf, passed on a rerun.
- 3 people with no way home: oldMan and townswoman at -886 E 1142 N, townswoman at -786 E 943 N.

## Journey batch 1 (2026-12-19, eighth session, run j2)
- Twin Falls: a large torn green spike of ground at the east fall's lip (f2-east). Cause: the named-fall carving in `FoothillsGround.cs` near 716 E 640 N, west bank of the east fall. Needs a land rebuild and a pack.
- Twin Falls: the lower sheet of both falls is a flat white sheet with a chevron pattern (water look, not worked on).
- View f3-seat: camera inside a tree's leaves. View h2-mouth (Hermit's cave): blocked by a tree trunk, so the mouth is unseen. View n3-road shows no road, so the country road at night is unjudged.
- A dark smudge on the lawn below the Hermit's cave (h1, h3), cause unknown.
- Greymane's den: still a wide plain lawn round it.
- The landing is empty at night, by its people's hours (not a fault).
- Not heard, not played by hand: every look is a still picture.
