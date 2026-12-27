# Side stories

**Today (27 December 2026): 85 stories with 236 beats are in the game, and every beat has passed in E1's play checks. The table is at the end, "Played on E1". What stands above it is the plan of 19 December: where they differ, the table is right. Nobody has judged how the stories read or feel in play.**

Status: proposed, 2026-12-19. None written into the game. The owner approved side stories on 2026-12-19; each one still
needs a yes before it is built. The main story (`../story/`) was not read or used. Mortal lands only.

75 stories in 16 lands, plus 5 chains that run across lands. Each draws only on what is in the game now: named people
(`NPCS.md`), landmarks, hidden places, secrets (`SECRETS.md`), terrors, trades. Interaction numbers (#1 to #23) are
`INTERACTIONS.md`.

Rules for every story:
- The reward is one the engine already pays once (a secret's `claimSecret`, `reachLandmark` / `reachHiddenPlace`, a
  companion meeting, a seat's meditation), or only the moment. No new currency, item, power or save field. Any that would
  need one is marked QUESTION FOR OWNER.
- No fetch quests. Each story makes a place's existing tale matter on the ground: go, look, sit, wait for an hour or weather,
  search.
- No 2D art, character models or animation by Claude. Stories that need any say so and are not on the first-build list.
- Steps that only show something (a light, a sound, a hint line) need no engine call, so they cannot pay twice.

Earlier ideas (lamp at the Reed Shrine, the miller's sack, the debtors' coin, the Fens' lights, the fishermen's bow, the
bell's keeper) are folded into the land lists below.

**Drafts ready to type in (2026-12-21):** `QUEST-DRAFTS.md` has every remaining story for lands 05 to 16 (34) and
four chains as `Stories.Book.cs` blocks, with ids checked against the game's data. Three wait on models or a sight;
the chains still need the owner's yes.

## Build first (one or two per land, 31 in all)

Approved by the owner 2026-12-19. All 31 are now in the Unity game (commit 9df6ec70, `Stories.cs`, `Stories.Book.cs`); drafted as data in `unity/out/overhaul/stories/` (`INTEGRATE.md` says how to drop them in).

Picked for: cheapest to build well, no owner-only assets, uses a wonder or secret that is already there, a real moment.
"None" = needs no build beyond the story's own lines and checks.

| Land | Story | Cost | Build | Status |
| --- | --- | --- | --- | --- |
| Azure Foothills | The Cup Still Warm | small | none (after the Azure rebuild lands) | Compiled, Tested (2 of 2 beats), seen by Haiku; seen by me: no |
| Azure Foothills | Hua Lian's Rope | small | none | Compiled, Tested (3 of 3 beats), seen by Haiku; seen by me: no |
| Willowmere | The first bowl | small | none | Compiled, Tested (2 of 3 beats; run s9 the same); seen by me: no; session 11 (run m1): the check now goes to the nearest free person first; the beat reaches a townsperson but no words come (LOOK), not traced; the rice bowl is placed (Ahead 1.7, Side 0.7), seen on the front step at 6:30 |
| Willowmere | What the mill grinds | small | none (works with either mill answer) | Compiled, Tested (3 of 4 beats; run s9 the same); seen by me: no; session 11 (run m1): the town-crowd beat millGrinds/told now PASSES (the check goes to the nearest free person first); 0 wrong |
| Blackwind Marsh | Who trims the lamp | small | none; uses the Reed Shrine lamp | Compiled, Tested (run s9: the story ends, 0 wrong of 7); fixed in run s9: standing within 4 m of the builder's stand now finds a place (`Folk.cs` Reach). Seen by me: the seat at night, words show; the lamp across the water is not visible |
| Blackwind Marsh | The scout's cache | small | none | Compiled, Tested (3 of 3 beats); seen by me: no |
| Red Dust | A coin for a debt | small | none; uses the Debtors' Well | Compiled, Tested (run s9: the crowd beat now passes, 0 of 7 wrong); seen by me: no |
| Red Dust | The toll-keeper's last day | small | none | Compiled, Tested (4 of 4 beats), seen by Haiku; seen by me: no |
| Ember Wastes | What the glass remembers | small | none | Compiled, Tested (3 of 3 beats), seen by Haiku; seen by me: no |
| Ember Wastes | The first hiding place | small | none | Compiled, Tested (3 of 3 beats); seen by me: no |
| Frostpeak | Where the Cairns End | small | none | Compiled, Tested (3 of 3 beats); seen by me: no |
| Frostpeak | The Talisman That Did Not Fail | small | none | Compiled, Tested (4 of 4 beats); seen by me: no |
| Kunlun | The Name Face Down | small | none | Compiled, Tested (3 of 3 beats), seen by Haiku; seen by me: no |
| Kunlun | A Stone for Every One | small | none | Compiled, Tested (2 of 2 beats); seen by me: no |
| Mirage Sands | From Her Shoulder | small | none | Compiled, Tested (3 of 3 beats), seen by Haiku; seen by me: no |
| Mirage Sands | The Second Oasis | small | none | Compiled, Tested (3 of 3 beats); seen by me: no |
| Leviathan Coast | It Gives on the Third Try | small | one local counter (owner question) | Compiled, Tested (5 of 5 beats); seen by me: no |
| Leviathan Coast | The Blank Planks | small | none | Compiled, Tested (4 of 4 beats), seen by Haiku; seen by me: no |
| Soul Valley | Count the Stones | small | builder: move the 13th stone out of the ring | Compiled, Tested (3 of 3 beats, run s9 0 wrong of 7; the end now comes to the stone at its new stand), seen by Haiku; seen by me: the end beat (the stone sits on the platform edge outside the ring stones, words show). The stone is still the old stump/crate prop, not a hollow stone: needs a Blender prop |
| Soul Valley | The Master Who Went to the Edge | small | none | Compiled, Tested (3 of 3 beats); seen by me: no |
| Venom Jungle | Barefoot to the Mother Tree | small | none | Compiled, Tested (3 of 3 beats), seen by Haiku; seen by me: no |
| Venom Jungle | Where the Venom Goes | medium | run-time: the idol's bowl by hour | Compiled, Tested (run s9: Tuoba Ye passes, 0 of 8 wrong; the fault was the check, not the world); seen by me: no; session 11: the idol's bowl is placed (Ahead 4.0, Side 1.2), seen full and green on the second step at 19:00 (run m2); seen by Haiku (m1) empty at 6:00; 0 wrong in m1 and m2 |
| Thousand Isles | Cut Your Own | small | none | Compiled, Tested (3 of 3 beats), seen by Haiku; seen by me: no |
| Thousand Isles | The Diver's Pearl | small | none | Compiled, Tested (session 11, run m1: 0 wrong 0 LOOK, diversPearl/told now PASSES); seen by me: no |
| Ghostlight Fens | The Lamp-Maker's Oil | small | none | Compiled, Tested (2 of 2 beats); seen by me: no |
| Ghostlight Fens | The Service Hours | medium | run-time: the shrine bell at set hours | Compiled, Tested (3 of 3 beats), seen by Haiku; seen by me: no; the bell is not heard yet |
| Fallen Battlefield | Two Banners | small | none | Compiled, Tested (4 of 4 beats), seen by Haiku; seen by me: yes (session 11): the check sits at 17.7, the start of the 17.5-19.5 window, so the light is late afternoon; the dusk light is right, no change; m1 0 wrong |
| Fallen Battlefield | The Seat in the Skull | medium | builder: one seat in the skull (also a rain shelter) | Compiled, Tested (1 of 3 beats; run s9: 0 wrong of 8 + 2 OFF, the two skull seat beats); seen by me: no; waits on builder B, handed back: the god's head is a solid face (`fallen.py` `_face`), a seat inside needs a remodelled head with an opening and an eye; its talk beat passes |
| Cloudpiercer | A Cup at the Foot of the Stair | small | none (recheck the stair's place first) | Compiled, Tested (3 of 3 beats); seen by me: no |
| Cloudpiercer | Look Down the Well | small | none | Compiled, Tested (2 of 2 beats), seen by Haiku; seen by me: no |
| Southern Wilds | Past the Last Red Cord | small | none | Compiled, Tested (3 of 3 beats); seen by me: no |

Why these first: 26 of the 31 need nothing built, so a writing session can do them in one pass and a views tour plus a
savecheck row proves each. The five builds are each one script or one plan line that also fixes or improves the land.
Leave the large ones (Look Up, The Face That Looks Up) and any needing a new verb until the owner answers the verb questions.

## Chains across lands (later; each needs the owner's yes)

Built only from sites that exist. Each pays nothing new: the moment is noticing the link.
1. **The impossible inheritance.** Hermit's Empty Cave (Azure, The Cup Still Warm), First Step (`hpFirstStep`, Kunlun),
   Well Into the Sky (`hpSkyWell`, Cloudpiercer). The same cup or mark at all three; a townsfolk line in each land points at
   the next. Needs: three props (Blender by code), hint lines. Medium.
2. **The sword that never rusted.** Unrusted sword (`fieldSword`) and Sword Grave (Fallen Battlefield), Sword-Planted Cliff
   (`swordCliff`, Kunlun), Sword-Testing Stone (Azure, Lu Changfeng). Uses The Unrusted Sword and The Swords Still Hum. Small
   once those are built.
3. **The bells.** Bell Under the Ice and the Bell of Frostpeak, Westwind Bell (Kunlun), Tide Bell (Leviathan), the
   Sunken Shrine's bell (Fens), the Pearlhaven harbour bell (Isles). Each rings on its own rule (hour, rain, still night);
   hearing all of them is the puzzle. Needs the `ring` verb or self-ringing parts, and the weather question. Large.
4. **The ledger and the debt.** Shang Yinniang (`shangYinniang`) and Du Zhanhun (`duZhanhun`), both wanderers who already
   travel, tied to the Debtors' Well (Red Dust) and the salt road (Saltgate, Saltash). This is the brief's "merchant across
   sixteen lands" kept to people who exist. New lines only. Medium.
5. **The traveller's journal.** Not designed: fragments would be new written lore and could compete with the main story.
   QUESTION FOR OWNER.

---

## Side stories, lands 02 to 05 (draft A, 2026-12-19)

Draws only on what is in the game. Interaction numbers are INTERACTIONS.md rows: 1 find landmark/hidden place, 3 read a found
landmark, 4 search a secret, 5 meet a wanderer, 7 hear an elder, 8 townsperson line, 10 lair page, 11 sit at a seat, 17 cave.
"New kind" = a kind listed in INTERACTIONS.md as not existing yet. Named people are only those standing in the world today
(NPCS.md); the other lines come from unnamed townsfolk (#8), who carry each land's secret hints. Several hidden places need the
map fragment the Unity map does not ask for (INTERACTIONS #1); each story that ends at one says so.

## 02 Willowmere Plains (no named person stands here; townsfolk and landmarks carry it)

### The first bowl (willowmere) cost: small  rank: 1
- People: a Paddyford townsperson (unnamed, #8)
- Steps: 1) Paddyford (shrine at its heart): a townsperson's line says the first bowl of the harvest goes to the Rice Mother (#8). 2) riceMother: walk up (#1), read her (#3). 3) At first light (6:00 to 7:00) a bowl of rice stands at her feet; before and after, none. 4) willowUrn: search the hollow behind her (#4).
- Build: run-time script (a bowl prop at her feet at dawn only, from an existing urn or bowl mesh, switched by `DayClock`); no builder change.
- Owner-only assets: none if an existing bowl or jar mesh fits; else one small bowl model.
- Reward: willowUrn's `claimSecret` (300 stones, 10 spirit rice, 2 qi gathering pills), once. No new reward; it is the secret's own.
- Proof: a views tour picture at riceMother at 6:30 with the bowl and one at noon without; a savecheck row that willowUrn is claimed.

### What the mill grinds (willowmere) cost: small  rank: 2
- People: a Millrace townsperson (unnamed, #8)
- Steps: 1) Millrace: a townsperson's line says the miller trusted the river, not the bank. 2) hpMillersWheel: come to the mill at dawn and hear it grind; walk round the whole house to the back wall to see the wheel turn over dry grass (#1; the hidden place). 3) Follow the western brook to willowChest (-2807 E, -107 N, 680 m from a road) and search the strongbox sunk by the willow root (#4).
- Build: run-time script (the mill's grinding and flour already exist; the townsperson's line is one new line). Builder only if the owner moves the wheel to the lane side (OWNER-DECISIONS 3): then step 2 is simply "walk up".
- Owner-only assets: none.
- Reward: reachHiddenPlace (hpMillersWheel, 1/4 level of water Dao) and willowChest's `claimSecret` (500 stones, 3 dew lotus), each once. Both are the engine's own; nothing new.
- Proof: a views tour picture at the back wall with the wheel; a savecheck row for hpMillersWheel found and willowChest claimed.

### Rain for the stele (willowmere) cost: small  rank: 3
- People: Goosewater townsfolk (unnamed, #8)
- Steps: 1) rainCallingStele: walk up (#1) and read it (#3). 2) Come back in rain (`Weather.Here.Wet`) and sit at "the seat on the old dyke" (-1599 E, -1823 N), 150 m from the stele (#11). 3) In rain, townsfolk near the stele have one new line: the farmers read it aloud, badly.
- Build: run-time script (a rain-only townsperson line near the stele; no new site).
- Owner-only assets: none.
- Reward: the moment, plus the seat's meditation. Nothing is paid beyond the seat's own idle action, so the economy is untouched.
- Proof: a folk check line "told: ..." for a townsperson at the stele with rain forced on.

### The boy's watch (willowmere) cost: small  rank: 4
- People: a Dyke End townsperson (unnamed, #8)
- Steps: 1) Dyke End (-2000 E, -240 N): a townsperson says a boy kept watch from the only high ground. 2) willowCairn (-1340 E, 180 N, 30 m): climb to it and search the cairn (#4). 3) Sit at "the seat in the river wood" (-1504 E, -286 N) on the way back (#11).
- Build: nothing. The dependency: the report says "no room for the shepherd's lookout" (recheck in game). If it is absent, the story waits for the willowmere Rebuild A.
- Owner-only assets: none.
- Reward: willowCairn's `claimSecret` (200 stones, 1 body tempering pill), once.
- Proof: a savecheck row for willowCairn claimed; a views tour picture at the cairn.

## 03 Blackwind Marsh

### Who trims the lamp (blackwindMarsh) cost: small  rank: 1
- People: Mu Chengfeng, the Ferryman of the Black Water (muChengfeng)
- Steps: 1) Eelgrass quay: meet Mu Chengfeng (#5) and talk (#6 daily line). 2) The trail from Eelgrass to its lookout (-1479 E, -3852 N); walk it. 3) hpReedShrine (-1562 E, -3786 N): stand at the statue before 3:00 and watch the lamp go out at 3:00 and burn again (the wonder is built). 4) Sit at "the seat in the reeds" or "the seat over the lagoon" for the dark hour (#11).
- Build: run-time script (one new line of Mu Chengfeng's, after he is met, about the third hour). The trail is cut short by water colliders today and the shrine is come to from 17.5 m, over the find radius: both are work-order faults 1 and 2 in the region file; the story depends on them.
- Owner-only assets: none.
- Reward: reachHiddenPlace (hpReedShrine, 1/4 level of water Dao), once; the companion meet if not yet made. The map fragment must be read first (INTERACTIONS #1). Nothing new.
- Proof: a views tour picture at the shrine at 2:55 and at 3:05 (already shown in `wonders2`); a savecheck row for hpReedShrine found.

### The scout's cache (blackwindMarsh) cost: small  rank: 2
- People: Hei Yao, the Night Lotus (heiYao); Xue Wuhen, Qin Muyao, Yan Hongluan (rivals, optional)
- Steps: 1) Cinnabar Ford: meet Hei Yao (#5). 2) "The seat above the red road" (-419 E, -2905 N): sit (#11) and look at the dry high ground. 3) marshCairn (-57 E, -2628 N, 14 m, 82 m from a road): search it (#4).
- Build: nothing, or one new line for Hei Yao pointing at the high ground (run-time).
- Owner-only assets: none.
- Reward: marshCairn's `claimSecret` (500 stones, 2 escape talismans, 3 beast cores), once.
- Proof: a savecheck row for marshCairn claimed; folk check line for Hei Yao.

### The offering that stays dry (blackwindMarsh) cost: medium  rank: 3
- People: a Reedmoor Landing townsperson (unnamed, #8); Old Sunken-Eye (terror)
- Steps: 1) drownedShrine (-2290 E, -3640 N): reach (#1), read (#3): the roof above the water. 2) Old Sunken-Eye's page at the new bank, 36 m off (#10). 3) marshUrn: search the jar kept dry under a step (#4), from where the walker can stand (it is come to from 28 m, over the find radius).
- Build: run-time (a note in the townsperson's line); depends on fault 1 (stand) in the region file. No fight is asked; the terror stays the player's choice.
- Owner-only assets: none.
- Reward: reachLandmark (drownedShrine, 1/10 water Dao) and marshUrn's `claimSecret` (300 stones, 3 body tempering, 3 calm qi pills), once each.
- Proof: a views tour at the bank with the roof in the frame; savecheck rows for both.

### Names on the willow (blackwindMarsh) cost: medium  rank: 4
- People: Zhao Yin, Elder of the Soul Tower (zhaoYin); Ye Wushuang (yeWushuang)
- Steps: 1) hangingWillow (-1190 E, -3722 N): reach (#1), read the page (#3). 2) The Blood Moon hall: hear Zhao Yin (#7), 6:00 to 20:00; his line is about lanterns that are people. 3) Sit at "the seat over the lagoon" (#11) with the willow and the hall in view.
- Build: run-time (nothing new; the willow's red cords are in its mesh). Stand note: come to from 22 m; fault 1.
- Owner-only assets: none.
- Reward: reachLandmark (hangingWillow, 1/10 wood Dao), once. Otherwise the moment.
- Proof: folk check line for Zhao Yin (stand 1.7 m away, not 3.1 m, per NPCS.md); a views tour picture.

### Nine in the right order (blackwindMarsh) cost: medium  rank: 5
- People: none
- Steps: 1) serpentStele (-762 E, -3396 N): reach (#1), read (#3). 2) Walk round the stele through nine ordered spots (a new kind: ordered visits). The right order turns a serpent's head to the player; the wrong order does nothing.
- Build: run-time script (nine invisible spots, a toast, one small turn of a serpent via a non-static prop if the stele has one; else only the toast). The stele's walk is cut short by a kit building (fault 2).
- Owner-only assets: none, or one stele with nine separate heads if the owner wants the turn.
- Reward: the moment only. QUESTION FOR OWNER: should the right order pay anything? Recommend no.
- Proof: a folk or tour check that the nine spots in order fire the toast and a shuffled order does not.

## 04 Red Dust Crossroads (no named person stands here)

### A coin for a debt (redDust) cost: small  rank: 1
- People: a Red Dust City townsperson (unnamed, #8)
- Steps: 1) Red Dust City, near the east gate: a townsperson's line says the city throws its debts east of the walls. 2) hpDebtorsWell (1986 E, -1400 N): walk up (#1); the coins show to the brim and glint (built); a coin falls as the walker reaches the rim. 3) The well asks nothing of the walker's purse.
- Build: run-time script (the coin fall's sound and a one-line townsperson hint). No new kind.
- Owner-only assets: none; the falling coin's sound is made by code and not yet heard by the owner (OWNER-DECISIONS 1).
- Reward: reachHiddenPlace (hpDebtorsWell, 1/4 level of karma Dao), once. No coin is spent, so the economy is untouched.
- Proof: a views tour picture at the well (`wonders2/well-stand.png` already); a savecheck row for hpDebtorsWell found.

### The toll-keeper's last day (redDust) cost: small  rank: 2
- People: Red Dust City townsfolk (unnamed, #8)
- Steps: 1) milestoneOfRoads (2292 E, -1200 N): reach (#1), read (#3). 2) caravanBanners (2551 E, -1280 N): reach and read. 3) oldCustomsHouse (3205 E, -1087 N): reach and read: the ledgers, the merchants' incense. 4) customsChest: search it (#4) from 5 m.
- Build: nothing (all four are in the game). Optional: a lit incense stick at the customs house (kind "incense burners", run-time).
- Owner-only assets: none; an incense stick model only if the owner wants it.
- Reward: reachLandmark x3 (1/10 each of earth, wind, karma Dao) and customsChest's `claimSecret` (1200 stones, 4 spirit stone shards), once each. All the engine's own.
- Proof: savecheck rows for the three landmarks and customsChest; a views tour picture at the customs house.

### The short cut round the toll fort (redDust) cost: small  rank: 3
- People: Caravan Rest hunters (unnamed, #8)
- Steps: 1) Caravan Rest (3285 E, -1800 N): a hunter's line about the caravan master who knew a short cut. 2) The gate on the old salt road (2960 E, -1480 N): see the toll fort. 3) The gutted watchtower on the old salt road (3492 E, -1981 N, path 26%, 8 m): look at the lair of Red Ledger beside it (#10, page). 4) "The seat under the old arches" (2329 E, -1751 N): sit (#11). 5) redDustBones (2575 E, -1829 N, 230 m from a road): search (#4).
- Build: nothing but a hunter's line (run-time).
- Owner-only assets: none.
- Reward: redDustBones's `claimSecret` (800 stones, 3 beast cores, 3 qi gathering pills), once.
- Proof: a savecheck row for redDustBones claimed; a views tour picture at the watchtower.

### The smugglers' hill (redDust) cost: small  rank: 4
- People: Saltgate merchants (unnamed, #8)
- Steps: 1) Saltgate (3540 E, -1000 N): a merchant's line says smugglers watched the gates from a hill. 2) "The seat where the sand begins" (3477 E, -1855 N): sit (#11). 3) redDustUrn (4120 E, -1646 N, 39 m, 570 m from a road): search (#4).
- Build: nothing but a merchant's line.
- Owner-only assets: none.
- Reward: redDustUrn's `claimSecret` (600 stones, 1 hundred year ginseng, 3 jade ginseng), once.
- Proof: a savecheck row for redDustUrn claimed.

## 05 Ember Wastes

### What the glass remembers (emberWastes) cost: small  rank: 1
- People: An Qiyue, the Quiet Forge (anQiyue)
- Steps: 1) Cinderforge: meet An Qiyue (#5). 2) glassCrater (7355 E, -638 N): reach (#1), read (#3). 3) hpGlassField (5443 E, -1897 N): walk up (#1) and stand where the duellists stood; the fire vision plays (built; the map fragment is needed). 4) Sit at "the seat on the ash plain" (6675 E, -1684 N) (#11).
- Build: run-time (one new line of An Qiyue's about the glass). The Glass Field is already a wonder.
- Owner-only assets: none.
- Reward: reachLandmark (glassCrater, 1/10 fire Dao), reachHiddenPlace (hpGlassField, 1/4 fire Dao), once each. All the engine's own.
- Proof: a views tour picture at the Glass Field with `-wonders` (already in `five-close3`); savecheck rows for both.

### The first hiding place (emberWastes) cost: small  rank: 2
- People: Gao Bai, Elder of the Thousand Furnaces (gaoBai); Wen Shuyi (wenShuyi)
- Steps: 1) firstFurnace (6106 E, 88 N): reach (#1), read (#3). 2) The Hundred Pills hall: hear Gao Bai and Wen Shuyi (#7, 6:00 to 20:00); Gao Bai says "Smell that?", Wen Shuyi "Every life is a recipe". 3) emberChest: search the stash (#4) from 8 m.
- Build: run-time (optional: the furnace's glow and smoke at night, a "cold and still" fault in SECRETS).
- Owner-only assets: none.
- Reward: reachLandmark (firstFurnace, 1/10 fire Dao) and emberChest's `claimSecret` (1500 stones, 4 scorch iron, 2 spirit condensing pills), once each.
- Proof: folk check lines for both elders (stand 1.7 m away); savecheck rows for firstFurnace and emberChest.

### The yearly measuring (emberWastes) cost: medium  rank: 3
- People: Pei Ruolan, Elder of the Herb Terraces (peiRuolan)
- Steps: 1) ashColossus (6190 E, -788 N): reach (#1), read (#3). 2) At the foot, a row of survey stakes (new: run-time props). 3) Pei Ruolan (#7) says the sect measures the giant each spring. 4) "The seat at the top of the south pass" (6324 E, -1214 N): sit (#11). 5) emberCairn (6306 E, -1120 N, 253 m up, 440 m from a road): search the surveyor's cairn (#4).
- Build: run-time script (the stakes as primitive props; Pei Ruolan's line). The path to the Colossus is 30% steep (fault 4).
- Owner-only assets: none.
- Reward: reachLandmark (ashColossus, 1/10 earth Dao) and emberCairn's `claimSecret`, once each. No new reward.
- Proof: a views tour picture of the stakes; savecheck rows for both.

### The one who came to cut his own (emberWastes) cost: small  rank: 4
- People: an Emberhook townsperson (unnamed, #8)
- Steps: 1) glassCrater: read (#3). 2) Walk 340 m east to the prospector (7681 E, -766 N, 236 m from a road) and search (#4). 3) Look back at the crater from there.
- Build: nothing.
- Owner-only assets: none.
- Reward: emberBones's `claimSecret`, once.
- Proof: a savecheck row for emberBones claimed.

### Tea at the Hundred Pills (emberWastes) cost: medium  rank: 5
- People: Wen Shuyi (wenShuyi), Gao Bai (gaoBai), Pei Ruolan (peiRuolan)
- Steps: 1) Walk to the hall (about 6300 E, -1630 N). 2) Hear each elder (#7). 3) Sit at a new seat by the herb hall (#11): Wen Shuyi's "Sit. Drink. It is only tea. Probably."
- Build: builder change (one `seat` site in the plan); the hall has no rooms.
- Owner-only assets: none.
- Reward: the moment and the seat's meditation only.
- Proof: a folk check for the three; a savecheck row that the seat exists.


## Side stories, lands 06 to 09 (draft B, 2026-12-19)

Rules kept: only what is in the game; lore made physical; no fetch; no new reward and no new save field. Every payout below
is one the engine already pays once (`claimSecret`, `reachLandmark`, `reachHiddenPlace`, a `meetInPerson`). "Progress" is
read from the lists the save already holds (found landmarks, secrets, hidden places), so a story step may change a look or
a line, never a payout. Hidden places need the map fragment first (INTERACTIONS #1). Interaction numbers are INTERACTIONS.md.
Bell, ring, read and well kinds are in its "kinds that do not exist yet" table.

---------------------------------------------------------------------------------------------------------------
## 06 Frostpeak (`frostpeak`)

### Where the Cairns End (frostpeak) cost: small  rank: 1
- People: Bai Luoxue, the Ice-Walker (baiLuoxue); townsfolk (#8): "Tracks with no depth to them, up above the trees."
- Steps: 1) town Frostmarch Hold: a townsperson (#8) mentions the tracks. 2) her stand (-3169, 195.5, -2643.5 in Unity; 3169 E, 2643 N): meet her (#5), her lines say the cold is not noticed. 3) `seat` "the seat at the top of the pass" (3167 E, 2638 N): sit (#11) and look down the ridge, as she would. 4) `frostCairn` (5006 E, 2725 N, 207 m): search the cairn (#4), "a cairn at the top of every climb they survive".
- Build: nothing. (Optional run-time: after step 2 the Compass (#20) marks the cairn.)
- Owner-only assets: none.
- Reward: Bai Luoxue's `meetInPerson` and the cairn's `claimSecret` (2000 stones, 2 snow lotus, 2 frost jade). Both already pay once; the story adds a reason to walk 1.8 km of ridge, so it does not touch the economy.
- Proof: folk check line "told: Bai Luoxue" at her stand (it is in folk-check11); a savecheck row for `frostCairn` found; a views picture at the cairn.

### The Talisman That Did Not Fail (frostpeak) cost: small  rank: 2
- People: Kong Jue, Abbot (kongJue); Mo Gang, Elder of the Iron Hall (moGang).
- Steps: 1) bell hall (-4144, 172, -2933): hear Kong Jue (#7, 6:00 to 20:00): "Endure heaven, and heaven yields." 2) Iron Hall (-4083, 143.2, -2919): hear Mo Gang (#7): "Hit me. No, harder." 3) `thunderSplitPine` (1051 E, 2185 N, 186 m, far west): walk to it, found (#1), read it (#3). 4) `frostHollow` (1045 E, 2185 N): search the stump 5.5 m beside the pine (#4).
- Build: nothing. A later builder item (new prop with talismans in the cracks) would make step 4 look right; it is not needed.
- Owner-only assets: none.
- Reward: `reachLandmark` and `claimSecret` (1000 stones, 2 thunder talismans, 2 thunder crystals). Already paid once each.
- Proof: savecheck rows for `thunderSplitPine` and `frostHollow`; a folk line check at both elders; a views picture at the pine.

### The Bell That Rings Once (frostpeak) cost: medium  rank: 3
- People: Jing Yuan, Elder of the Bell (jingYuan).
- Steps: 1) bell temple (-4161, 172, -2935): Jing Yuan (#7): "I ring the bell with my hand." 2) `hpFrozenBell` (4215 E, 2640 N): find it (#1; map fragment needed). 3) `seat` "the seat by the frozen lake" (4009 E, 2411 N): sit (#11) at dawn. 4) A run-time component rings the ice bell once (HandSound Ring), and the snow stops falling for the length of the note (snow only drawn off; no weather state changes).
- Build: run-time script (a bell component that reads `DayClock` and the player's seat, plays Ring once per visit). Needs the "ring" verb on a found landmark in INTERACTIONS.
- Owner-only assets: none (the Ring sound already ships in HandSound). A real bell tone would be the owner's.
- Reward: the moment; the hidden place's own `reachHiddenPlace`, already paid at step 2.
- Proof: a views picture at the lake at dawn, the console line of the ring; sound is "not heard" until a person hears it.

### The Sage's Breath (frostpeak) cost: medium  rank: 4
- People: Kong Jue (kongJue), who says the sage is dead (his lines).
- Steps: 1) hear Kong Jue (#7). 2) `frozenSage` (2489 E, 2552 N): find it (#1), read it (#3). 3) `seat` "the seat among the snow pines" (2175 E, 2642 N, 38 m off road): sit (#11) on a clear night. 4) A run-time breath of fog on the ice by the sage (reuses the lantern VFX), only on clear nights.
- Build: run-time script (VFX component by `DayClock` and `Weather.Here.Wet`, as `Marks.cs:115`).
- Owner-only assets: none; a better mist is optional art.
- Reward: the moment; `reachLandmark` paid at step 2.
- Proof: a views tour at night, clear sky, at the sage; "not seen moving" until someone watches.

---------------------------------------------------------------------------------------------------------------
## 07 Kunlun Highlands (`kunlun`)

### The Name Face Down (kunlun) cost: small  rank: 1
- People: townspeople of Ramstone Camp (#8): "Never turn the name board over. Not even to read it."
- Steps: 1) Ramstone Camp (7110 E, 890 N): a townsperson (#8). 2) `kunlunGate` (7990 E, 967 N, 203 m): find it (#1), look at the name board in the grass (a Look/read page, #3: "Nobody has turned it over"). 3) `kunlunHollow` (7985 E, 964 N): search behind the loose stone (#4).
- Build: nothing. Check by eye that the board lies on the ground (SECRETS.md).
- Owner-only assets: none.
- Reward: `reachLandmark` (metal Dao 1/10) and `claimSecret` (1200 stones, 2 base consolidation pills, 4 black iron). Both pay once.
- Proof: savecheck rows `kunlunGate` and `kunlunHollow` (the older check named both as moved 8000 m: rerun first); a views picture of the board.

### A Stone for Every One (kunlun) cost: small  rank: 2
- People: miners of Ramstone Camp (#8); no named person.
- Steps: 1) Ramstone Camp: a miner (#8) tells the cairn custom. 2) the Ramstone diggings (7199 E, 988 N): go in (#17) and work one ore spot (#12). 3) `kunlunCairn` (7873 E, 947 N, 208 m): search the tall cairn (#4).
- Build: nothing.
- Owner-only assets: none.
- Reward: the ore the engine already pays for gathering, and `claimSecret` (800 stones, 2 violet gold ore, 3 earth marrow crystal). Nothing carried to the cairn; no item is spent.
- Proof: savecheck row `kunlunCairn`; the mine tour (never run for this land, CAVES-AUDIT).

### The Disciple Who Went Round (kunlun) cost: small  rank: 3
- People: none named. The lore: one disciple "ran with the sect's manual".
- Steps: 1) `swordCliff` (7651 E, 1023 N): find it (#1), see the swords driven in. 2) `hpFirstStep` (8261 E, 1031 N): find it (#1; map fragment). 3) `kunlunBones` (8737 E, 1515 N, 6 m): walk about 700 m east-north-east; search (#4).
- Build: nothing. (Optional run-time: after step 2 the Compass marks the bones.)
- Owner-only assets: none.
- Reward: `reachLandmark`, `reachHiddenPlace` and `claimSecret` (1000 stones, manual of the golden edge, 2 level-2 beast cores). Already paid once.
- Proof: savecheck rows for the three; a views picture on the road between.

### The Swords Still Hum (kunlun) cost: small  rank: 4
- People: none.
- Steps: 1) walk the path to `swordCliff` (370 m, 29%). 2) within 30 m of the swords a low hum rises. 3) `seat` "the seat over the quarry" (7828 E, 981 N): sit (#11), the hum under the wind.
- Build: run-time script (a proximity audio source).
- Owner-only assets: a hum loop (owner, or a CC0 one).
- Reward: the moment only.
- Proof: a savecheck line that the component exists; "not heard" until a person hears it.

### The Bell Put Down (kunlun) cost: medium  rank: 5
- People: Ramstone miners (#8): "When the bells ring in the old towers, put your pick down."
- Steps: 1) a Ramstone miner (#8). 2) `seat` "the seat where the bell can be heard" (7514 E, 1326 N): sit (#11), listen in a hard wind. 3) `westwindBell` (7908 E, 1097 N): find it (#1), walk the 496 m path.
- Build: run-time script (ring once in a storm; there is no "hard west wind" state, `Weather.Wet` stands in; see questions).
- Owner-only assets: none; a real bell sound is the owner's.
- Reward: `reachLandmark` (wind Dao 1/10), paid once at step 3.
- Proof: a views picture at the bell; the console line of the ring.

---------------------------------------------------------------------------------------------------------------
## 08 Mirage Sands (`mirageSands`)

### From Her Shoulder (mirageSands) cost: small  rank: 1
- People: townspeople of Ninewells (#8): "The queen's statue watches the oasis. People who dig at her back say she watches them too."
- Steps: 1) Ninewells Oasis (6518 E, -3836 N): a townsperson (#8). 2) `sandQueenStatue` (7480 E, -3120 N): find it (#1). 3) `seat` "the seat at the watcher's shoulder" (7635 E, -3084 N): sit (#11), look toward the oasis. 4) `sandUrn` (7475 E, -3121 N): search in the sand at her back (#4).
- Build: nothing. (The statue lies down, so her gaze is not shown; see fault 3.)
- Owner-only assets: none.
- Reward: `reachLandmark` (illusion Dao 1/10) and `claimSecret` (1500 stones, 2 golden essence ore).
- Proof: savecheck rows for the landmark, the seat and `sandUrn`; a views picture from the seat.

### Noon at the Tomb (mirageSands) cost: medium  rank: 2
- People: none; townsfolk. The terror The Thirst That Walks (lair `terror_mirageSands`).
- Steps: 1) `deadKingsDial` (7060 E, -2560 N): find it (#1) and stand in it at noon (the shadows fall true). 2) the Compass (#20) marks the tomb that shows at noon (5408 E, -3386 N). 3) at the tomb mouth read the lair page (#10).
- Build: run-time script (a Compass goal set when the player is in the Dial at noon).
- Owner-only assets: none.
- Reward: `reachLandmark` (sun Dao 1/10) at step 1; the page. No fight needed; the terror is optional and its drops are the hunt's own.
- Proof: a views picture at the Dial at noon, a savecheck row for the lair.

### The Second Oasis (mirageSands) cost: small  rank: 3
- People: townspeople (#8): "If you see a second oasis past the first one, look away and count to a hundred."
- Steps: 1) Ninewells: a townsperson (#8). 2) the wells (first to ninth; "fourth well" missing in the list, check): walk the line of the wells and sit (#11) at "the seat under the date palms" (6762 E, -3711 N). 3) `sandBones` (7316 E, -2470 N, 37 m, 422 m from the road): search the dead man (#4), water skin still full.
- Build: nothing.
- Owner-only assets: none.
- Reward: `claimSecret` (1300 stones, a purity-refining pill, 2 level-2 beast cores).
- Proof: savecheck row for `sandBones`; a views picture at the wells.

### Same Well, Both Sides (mirageSands) cost: small  rank: 4
- People: Ninewells townsfolk (#8): "The tomb guards and the grave robbers drink here together."
- Steps: 1) Ninewells: a townsperson (#8). 2) Saltferry caravan yard (7985 E, -2830 N): a townsperson there (#8). 3) `sandChest` (8269 E, -3033 N, 268 m from the road): search the robber's bundle in the reeds (#4).
- Build: nothing.
- Owner-only assets: none.
- Reward: `claimSecret` (1000 stones, 3 ember scale, 4 cinnabar).
- Proof: savecheck row for `sandChest`.

### Faces to the Oasis (mirageSands) cost: small  rank: 5
- People: Ninewells' oldest guide (a townsperson, #8).
- Steps: 1) `halfBuriedGate` (5503 E, -3674 N): find it (#1), duck under the lintel. 2) `hpBuriedCaravan` (5060 E, -2660 N): find it (#1; map fragment; the wagons face the oasis). 3) walk the line to Ninewells.
- Build: nothing. (Camels and drivers need new models: owner asset, see questions.)
- Owner-only assets: none to run; camels and drivers if the owner wants them.
- Reward: `reachLandmark` and `reachHiddenPlace`, paid once.
- Proof: savecheck rows for the two; a views picture at the caravan.

---------------------------------------------------------------------------------------------------------------
## 09 Leviathan Coast (`leviathanCoast`)

### It Gives on the Third Try (leviathanCoast) cost: small  rank: 1
- People: Shang Yinniang, the Harbour Ledger (shangYinniang), who prices crates.
- Steps: 1) Tidewatch Harbour: meet her (#5; 9941 E, 277 N). 2) `leviathanJaw` (10728 E, 790 N): find it (#1), walk through the arch. 3) `coastUrn` (10724 E, 786 N): search under the jaw (#4). 4) `coastChest` (10174 E, 168 N): press the chest; the first two presses answer "it does not give" and the third opens it (#4).
- Build: run-time script (a counter that calls the existing search only on the third press; no save).
- Owner-only assets: none.
- Reward: `meetInPerson`, `claimSecret` for urn (1500 stones, 3 spirit spring water, 1 level-3 beast core) and chest (3500 stones, 2 leviathan scales). Each pays once; the counter pays nothing.
- Proof: savecheck rows for both; a folk line check at Shang Yinniang; the third press as a check line.

### The Blank Planks (leviathanCoast) cost: small  rank: 2
- People: Shang Yinniang (shangYinniang); Du Zhanhun, the Debt Collector (duZhanhun).
- Steps: 1) Harbour: meet Shang Yinniang (#5), then Du Zhanhun (9870 E, 282 N; #5), who follows those who owe. 2) `tidewatchPier` (9959 E, 250 N): walk the planks (#1), read them (#3): the newest are blank. 3) `seat` "the seat over the harbour" (10269 E, 200 N): sit (#11) at dusk.
- Build: nothing; a later builder change (names carved on the planks) makes it better.
- Owner-only assets: none.
- Reward: two `meetInPerson` and `reachLandmark` (water Dao 1/10), paid once.
- Proof: folk checks for both; a savecheck row for the pier; a views picture on the planks.

### Before the Storm (leviathanCoast) cost: medium  rank: 3
- People: townspeople of the harbour (#8): "The harbour master counts the boats every morning and gets a different number."
- Steps: 1) Harbour: a townsperson (#8). 2) `tideBell` (10868 E, 1060 N): find it (#1). 3) `seat` "the seat facing the bones" (10594 E, 1024 N): sit (#11) and wait. 4) The bell rings once as rain arrives.
- Build: run-time script (a bell component reading `Weather.Here.Wet`; it cannot ring before rain without a forecast, see questions).
- Owner-only assets: none; a real bell tone is the owner's.
- Reward: `reachLandmark` (metal Dao 1/10), paid at step 2.
- Proof: a views picture at the bell in rain; "not heard" until heard.

### The Hunter Who Made It Back (leviathanCoast) cost: small  rank: 4
- People: Gullwatch hunters (#8).
- Steps: 1) Gullwatch (9735 E, -165 N): a hunter (#8). 2) `seat` "the seat above the ferry" (9161 E, -372 N): sit (#11). 3) `coastBones` (8466 E, -321 N, 43 m): search (#4), the scroll in his coat is dry.
- Build: nothing.
- Owner-only assets: none.
- Reward: `claimSecret` (2500 stones, manual of the frozen heart).
- Proof: savecheck row for `coastBones`.

### The Gate at the Lowest Tide (leviathanCoast) cost: medium  rank: 5
- People: Du Zhanhun (duZhanhun); fishermen (#8).
- Steps: 1) Harbour: meet Du Zhanhun (#5). 2) fish once at the black sand (10787 E, 796 N; #12). 3) `hpDrownedGate` (10838 E, 700 N): find it (#1; map fragment). 4) at a fixed hour the second board shows.
- Build: run-time script (a time-of-day swap of the second board; there is no tide system).
- Owner-only assets: none.
- Reward: `reachHiddenPlace` (water Dao 1/4), paid once.
- Proof: a views picture at the gate at the set hour.

---------------------------------------------------------------------------------------------------------------

## Side stories, lands 10-13 (soulValley, venomJungle, thousandIsles, ghostlightFens)
Draft 2026-12-19. Everything here uses only what is already in the game: named people, landmarks, hidden places, secrets, terrors, seats, townsfolk. No fetch quests. No new save fields. Interaction numbers are rows of INTERACTIONS.md: #1 find landmark or hidden place, #3 read a landmark, #4 search a secret, #5 meet a wanderer, #6 talk to a met person, #7 hear an elder, #8 townsperson, #10 lair page, #11 sit at a seat, #12 gather or fish, #18 ferry, #20 compass goal. "New kind" means a kind that does not exist yet (INTERACTIONS.md, last table). Rewards are the ones the engine already pays once a life (`claimSecret`, `reachLandmark`, `reachHiddenPlace`); a hidden place pays only after its map fragment is read. Nothing here pays twice or adds an item.

## soulValley (Valley of Wailing Souls, Nine Star)

### Count the Stones (soulValley) cost: small  rank: 1
- People: Geng Wuyou (gengWuyou), Hua Mian (huaMian)
- Steps: 1) Lantern Rest, any townsperson (#8): hear "the circle has twelve stones, the masters count thirteen" (the secret's own hint). 2) `inwardCircle`: walk to the middle (#1), read it (#3). 3) The seat that faces the Circle (#11): sit and count: twelve lean in. 4) `soulStones`: search the thirteenth stone, which stands outside the ring (#4). 5) Optionally speak with Geng Wuyou (#5, #6) and Hua Mian (#7): "Turn left at the third stone."
- Build: builder change (put the thirteenth stone outside the ring, facing out; work order item 3). Nothing else.
- Owner-only assets: none (a hollow standing stone is one kit model; the stump may do if it is placed outside).
- Reward: `soulStones` via `claimSecret` and `inwardCircle` via `reachLandmark`, both already paid once. Does not touch the economy.
- Proof: views tour picture at `inwardCircle` and at `soulStones` (outside the ring); a savecheck row for `soulStones`; a folk line for gengWuyou.

### The Master Who Went to the Edge (soulValley) cost: small  rank: 2
- People: Xuan Ji (xuanJi), Lin Shou (linShou)
- Steps: 1) The Nine Star hall: hear Xuan Ji (#7): "You found the pavilion. That means we let you." 2) Hear Lin Shou (#7), the star charts. 3) Set the compass (#20) for the valley's edge, 244 m from a road. 4) `soulUrn`: search the master's kit (#4).
- Build: nothing, or a builder change to stand array flags round the jar (needs a flag prop).
- Owner-only assets: none (array flags are optional).
- Reward: `soulUrn` via `claimSecret`.
- Proof: a savecheck row for `soulUrn`; a views picture at its stand; the elders' lines in the folk check.

### The Moon Oracle's Pool (soulValley) cost: medium  rank: 3
- People: Shen Yue (shenYue)
- Steps: 1) Meet Shen Yue (#5): "You are late." 2) Walk to `reflectionlessPool` (#1, #3). 3) Look into the pool (new kind `look`, a one-stage seat scene): the sky and stones show, the player does not. 4) Sit at the seat among the plum trees or the seat on the violet bank (#11) until dusk; Shen Yue's answer is his daily line (#6).
- Build: run-time script (a look verb: hide the player in a reflection plane; one-stage scene as the seat) and a builder change (water that shows the sky, work order item 4).
- Owner-only assets: none (the water shader is code).
- Reward: `reflectionlessPool` via `reachLandmark`, once. Just the moment otherwise.
- Proof: a views picture at the pool with no reflection of the player; a check that the look prompt appears at the stand.

### The Last Word (soulValley) cost: medium  rank: 4
- People: none named (townsfolk, #8)
- Steps: 1) `weepingStele`: read it (#3). The wailing grows as you come close (run-time sound). 2) Take the map fragment's hint "north-east, on the slope the mourners do not climb". 3) `hpLastWord`: find it (#1, #3). 4) The seat under the needles (#11): sit and say nothing.
- Build: run-time script (a looped wailing that swells within 60 m of the Stele and stops at the Stone); nothing else.
- Owner-only assets: one looped sound (owner or code-made, see question 2).
- Reward: `weepingStele` via `reachLandmark`; `hpLastWord` via `reachHiddenPlace` only if the fragment was read.
- Proof: a sound check at 50 m and 3 m from the Stele; a views picture at the Stone; a savecheck row for both.

## venomJungle (Myriad Venom Jungle, Myriad Beast)

### Where the Venom Goes (venomJungle) cost: medium  rank: 1
- People: Tuoba Ye (tuobaYe)
- Steps: 1) Nineleaf Camp, any townsperson (#8): "the bowl is always empty by morning". 2) Meet Tuoba Ye (#5): "She likes you." 3) `coiledIdol`: at dusk read it (#3): the bowl is full. 4) Return at dawn: it is empty. 5) `jungleUrn`: search the jar behind the idol (#4).
- Build: run-time script (the bowl is full from evening to the small hours and empty by dawn, from `DayClock`; the jar prompt is the existing secret); builder change optional (a crack from bowl to jar).
- Owner-only assets: none.
- Reward: `jungleUrn` via `claimSecret`, `coiledIdol` via `reachLandmark`.
- Proof: two views pictures at the idol, evening and dawn; a savecheck row for `jungleUrn`.

### Barefoot to the Mother Tree (venomJungle) cost: small  rank: 2
- People: Ba Tieshan (baTieshan), Ning Xiu (ningXiu), Shan Hu (shanHu)
- Steps: 1) The Myriad Beast hall: hear Ba Tieshan, Ning Xiu and Shan Hu (#7): "The beast does not lie", "Don't touch the jars." 2) The seat facing the Mother Tree (#11): sit with no mount. 3) `motherTree`: find it (#1), read it (#3). 4) `jungleHollow`: search the hollow in the roots (#4).
- Build: builder change (the hollow stands in the roots, in reach and in view; work order item 2) and a site clearing round the tree (item 1).
- Owner-only assets: none.
- Reward: `jungleHollow` via `claimSecret`, `motherTree` via `reachLandmark`.
- Proof: a views picture at the roots showing the hollow and a clearing; a savecheck row for `jungleHollow`.

### The Grandmother's Grandchildren (venomJungle) cost: small  rank: 3
- People: Lan Ruoxi (lanRuoxi), Tuoba Ye (tuobaYe), Shan Hu (shanHu)
- Steps: 1) Meet Lan Ruoxi (#5) with her wounded wolf. 2) Hear Shan Hu at the kennels (#7): "That one's grandmother bit a Core Formation..." 3) Walk to the Mistpen side and read the lair page of Nine-Sting Grandmother (#10) from its front, not entering. 4) Optional: fight her as the game already allows.
- Build: nothing. Walking order is the player's.
- Owner-only assets: none.
- Reward: the moment only. Her fight pays what it already pays.
- Proof: a views picture at the lair front; folk check lines for lanRuoxi and shanHu.

### Look Up (venomJungle) cost: large  rank: 4
- People: none named (townsfolk, #8)
- Steps: 1) `vineEatenGate`: find it (#1) and read it (#3): the name is gone, a page is cut from the oldest record. 2) Read the map fragment: "West, under the tallest canopy, look up." 3) `hpHangedGarden`: arrive under the tree (#1), look up (new kind `look`), the garden is in the branches. 4) The seat above the pens or the seat by the Dust River (#11): sit.
- Build: builder change (the garden is a real tree-top garden, not a hollow; work order item 4) and run-time script (the look verb).
- Owner-only assets: one tree model with a garden in its branches.
- Reward: `hpHangedGarden` via `reachHiddenPlace` once, with its fragment.
- Proof: a views picture from under the tree looking up; a savecheck row for `hpHangedGarden`.

### The Body Cultivator Who Went Deep (venomJungle) cost: small  rank: 5
- People: none named (townsfolk, #8)
- Steps: 1) Townsperson hint: a body cultivator went into the jungle to prove poison could not touch him. 2) Set the compass (#20) for the far south-west; the walk is 788 m from a road. 3) `jungleBones`: search the remains (#4).
- Build: nothing. If the distance is kept, a trail marker is optional.
- Owner-only assets: none.
- Reward: `jungleBones` via `claimSecret`.
- Proof: a savecheck row for `jungleBones`; a way check that the remains can be walked to.

## thousandIsles (The Thousand Isles, no sect, no named people)

### Cut Your Own (thousandIsles) cost: small  rank: 1
- People: none named (Pearlhaven townsfolk, #8)
- Steps: 1) Take the ferry to the isle (#18) or walk from Pearlhaven. 2) `lighthouseStele`: climb to the slab (#1), read it (#3): one character from every settler, none alike. 3) The seat above the rice steps (#11): sit. 4) `isleUrn`: search the founders' jar (#4): "Cut your own."
- Build: nothing needed. Optional run-time script: the existing glyph hands (Cut a line) used as a carve with no engine call.
- Owner-only assets: none.
- Reward: `isleUrn` via `claimSecret`, `lighthouseStele` via `reachLandmark`.
- Proof: a views picture at the stele; a savecheck row for `isleUrn`.

### The Diver's Pearl (thousandIsles) cost: small  rank: 2
- People: none named (townsfolk, #8, at the divers' houses)
- Steps: 1) Townsperson hint: a diver went out to the farthest reef alone for a pearl. 2) The pearl divers' house and drying house (lone models). 3) Walk the divers' walk to the reef (needs the walk fixed; work order item 3). 4) `isleBones`: search the diver (#4): "She is still holding it."
- Build: builder change (the divers' walk no longer falls).
- Owner-only assets: none.
- Reward: `isleBones` via `claimSecret`.
- Proof: a way check that the divers' walk is not cut short; a savecheck row for `isleBones`.

### The Island That Breathes (thousandIsles) cost: medium  rank: 3
- People: none named (townsfolk, #8: "the old fishermen bow to it")
- Steps: 1) Townsperson hint. 2) The bank in the ring (fishing spot, #12) looks to the east. 3) `hpTurtleIsle`: find it (#1), watch it rise and fall against the tide. 4) The seat by the coral (#11): sit and watch one slow breath.
- Build: run-time script (the island's model rises and sinks slowly, against the tide) and a builder change (size so it can be seen; work order item 1).
- Owner-only assets: none.
- Reward: `hpTurtleIsle` via `reachHiddenPlace` once, with its fragment.
- Proof: two views pictures a few minutes apart; a savecheck row.

### The Unpainted Boards (thousandIsles) cost: small  rank: 4
- People: none named (townsfolk, #8)
- Steps: 1) Ride the ferry to Pearl Quay (#18). 2) `pearlQuay`: walk it (#1, #3): painted boards, a few bare. 3) The seat over the harbour (#11): sit at dusk. 4) Strike the harbour bell (new kind `ring`, using the ring sound that exists).
- Build: builder change (a few bare planks among painted ones) and run-time script (a ring verb on the bell).
- Owner-only assets: none.
- Reward: `pearlQuay` via `reachLandmark`. The moment otherwise.
- Proof: a views picture of the quay boards; the ring sound heard.

### Touch the Nose for Luck (thousandIsles) cost: medium  rank: 5
- People: none named (townsfolk, #8)
- Steps: 1) Townsperson hint: the adults do it at night. 2) `wreckPool`: come by night (hours 22 to 4) (#1). 3) A prompt "Touch the figurehead" (new kind: a one-stage seat at the water).
- Build: run-time script (the prompt only at night) and builder change (a figurehead under the water).
- Owner-only assets: one figurehead model.
- Reward: `wreckPool` via `reachLandmark`. The moment otherwise.
- Proof: a night views picture at the pool; no prompt by day.

## ghostlightFens (Ghostlight Fens, no sect, no named people)

### The Service Hours (ghostlightFens) cost: medium  rank: 1
- People: none named (Lampwick townsfolk, #8)
- Steps: 1) Townsperson hint: "the bell in the sunken shrine still rings for its services." 2) `sunkenShrine`: come at night in still weather (#1). 3) The seat facing the white arches (#11): sit and hear it ring at the hours. 4) `fenUrn`: search the reliquary from the shrine's step (#4).
- Build: run-time script (the shrine's bell rings at set hours on still nights; silent in rain; the ring sound that exists, `DayClock`, `Weather.Here.Wet`).
- Owner-only assets: none (see question 2 for a finer bell).
- Reward: `fenUrn` via `claimSecret`, `sunkenShrine` via `reachLandmark`.
- Proof: a sound check on a still night; a savecheck row for `fenUrn`; a views picture at the step.

### The Lamp-Maker's Oil (ghostlightFens) cost: small  rank: 2
- People: none named (Lampwick townsfolk, #8)
- Steps: 1) Townsperson hint: "Lampwick has one lamp-maker, and nobody has seen where she gets her oil." 2) `lanternTree`: come at night, when it is lit (#1, #3): there are always exactly enough lamps. 3) `fenHollow`: search the hollow in its roots (#4).
- Build: builder change (the hollow among the roots, not a separate stump; work order item 7) and a run-time check that the paper glows (`LanternSet`/`DayLight`).
- Owner-only assets: none.
- Reward: `fenHollow` via `claimSecret`, `lanternTree` via `reachLandmark`.
- Proof: a night views picture at the tree showing lit lamps; a savecheck row for `fenHollow`.

### Do Not Follow the Lights (ghostlightFens) cost: medium  rank: 3
- People: none named (Lampwick townsfolk, #8: "do not follow the lights")
- Steps: 1) Townsperson hint. 2) At night, a line of small lights leads off the south shore road. 3) Follow it to the far south (156 m from a road). 4) `fenBones`: search the remains (#4): the scroll is dry in its case.
- Build: run-time script (a trail of glow points at night leading to the remains) or builder change (lantern posts).
- Owner-only assets: none.
- Reward: `fenBones` via `claimSecret`.
- Proof: a night views picture of the trail; a savecheck row for `fenBones`.

### The Face That Looks Up (ghostlightFens) cost: large  rank: 4
- People: none named
- Steps: 1) `poolOfLights`: come at night (#1, #3). 2) Look into it (new kind `look`): a lamp-lit town on the bottom, one figure looking up. 3) Read the map fragment: "West, across the black water, following the lights." 4) `hpLanternBridge`: cross the white causeway to the bridge that ends in the middle of the fen (#1).
- Build: run-time script (the look verb and a lit scene under the water) and a run-time glow on the bridge's lanterns; builder change (the causeway's east side no longer cut short; work order item 4).
- Owner-only assets: one small drowned-town model or picture-in-water, or the lit surface alone.
- Reward: `poolOfLights` via `reachLandmark`; `hpLanternBridge` via `reachHiddenPlace` with its fragment.
- Proof: a night views picture at the pool and at the bridge; a way check on the causeway.

### Are You Him? (ghostlightFens) cost: medium  rank: 5
- People: none named (the Bride of the Lanterns is the terror)
- Steps: 1) The bride's road to the bride's shrine. 2) The seat on the south shore (#11): sit. 3) Read the lair page at the Bride's front (#10): she asks every traveller if they are the groom. 4) A page with two answers, with no effect.
- Build: run-time script (the page at the lair, text only).
- Owner-only assets: none.
- Reward: the moment only. The fight is the game's own.
- Proof: a views picture at the lair front; the page text in a folk check.


## Side stories D: fallenBattlefield, cloudpiercer, southernWilds, azureFoothills (draft 2026-12-19)

Interaction numbers are rows of INTERACTIONS.md. "Seat" is # 11, "search" # 4, "find" # 1, "read landmark" # 3, "meet" # 5,
"talk" # 6, "elder" # 7, "townsperson" # 8, "lair page" # 10, "gather" # 12, "hunt" # 15, "cave" # 17. Coordinates are plan E, N.
All rewards are what the engine already pays once. No story adds a save field.

## fallenBattlefield

### The Seat in the Skull (fallenBattlefield) cost: medium  rank: 1
- People: Qiao Wanqing, the Stone Reader (qiaoWanqing), stands by the god at 1826 E, -3934 N.
- Steps: 1) fallenGod (1760 E, -3830 N): find it from the open ground beside it (#1), read it (#3): "a skull with room inside to shelter from the rain". 2) qiaoWanqing: meet (#5), then talk (#6). 3) a new `seat` site inside the skull: sit (#11), best in rain.
- Build: builder change: one `seat` site on the skull of the `fallenGod` model, with a roof over it (also a rain shelter for the worst-covered land). Run-time: nothing.
- Owner-only assets: none.
- Reward: the seat's meditation (the engine's idle action) and the companion meet. Pays nothing new.
- Proof: a views tour picture at the seat; a savecheck row that the new seat id is kept and reachable; a folk check line for qiaoWanqing.

### Two Banners (fallenBattlefield) cost: small  rank: 2
- People: Feng Xiao, the Laughing Blade (fengXiao), drinking at the Last Banner at 1118 E, -3886 N.
- Steps: 1) lastBanner (1120 E, -3880 N): meet Feng Xiao (#5), find and read the landmark (#3). 2) walk the battlefield road east to hpBrokenBanner (3321 E, -4162 N): find it (#1). 3) the seat where the sand begins (4011 E, -3846 N): sit (#11) at dusk. 4) Feng Xiao: talk (#6) another day.
- Build: nothing, once the work order's builder fix makes the hidden banner big enough to see. Run-time: the compass (#20) marks the second banner after the first is found.
- Owner-only assets: none.
- Reward: reachLandmark and reachHiddenPlace, the companion meet, the seat's meditation. All paid once by the engine already.
- Proof: a views tour picture at each banner; savecheck sites for lastBanner, hpBrokenBanner and the seat; folk check line for fengXiao.

### The Unrusted Sword (fallenBattlefield) cost: small  rank: 3
- People: Wei Zhaoyan, the Nine-Spear Widow (weiZhaoyan), stands at 1430 E, -3915 N.
- Steps: 1) weiZhaoyan: meet (#5). 2) swordGrave (2060 E, -3130 N): find and read it (#3). 3) fieldSword (2057 E, -3135 N): search it (#4); the one that has not rusted. 4) weiZhaoyan: talk (#6).
- Build: nothing. A builder fix would move the sword to stand clear of shrubs and give it a real sword prop (work order 5, 6).
- Owner-only assets: none (a sword prop could be made in Blender by code).
- Reward: claimSecret fieldSword (4000 stones, 1 tech_ten_thousand, already set) and reachLandmark; no change to either.
- Proof: a folk check line that the search prompt appears at the grave; the savecheck row for fieldSword; a views picture of the sword.

### What the General Would Not Lie Down For (fallenBattlefield) cost: small  rank: 4
- People: Wei Zhaoyan (weiZhaoyan).
- Steps: 1) the Revenant Lines hunt (2191 E, -3330 N): hunt (#15) to the east. 2) the General's lair (3720 E, -3180 N): read the lair page (#10) from the front. 3) fight the terror (#15) with the arts you hold. 4) weiZhaoyan: talk (#6).
- Build: nothing.
- Owner-only assets: none.
- Reward: the terror's own drops (the engine's), unchanged.
- Proof: the hunts check at the lair; a folk check line; the terror was not fought after `75fd635a`, so a fight run is needed.

### The Standard-Bearer's Grave (fallenBattlefield) cost: small  rank: 5
- People: Feng Xiao (fengXiao).
- Steps: 1) lastBanner (1120 E, -3880 N): read (#3). 2) west past the General's Mound king's clearing (632 E, -3837 N) to fieldCairn (696 E, -3948 N), 528 m from a road: search (#4). 3) the seat in the scarlet wood (924 E, -3970 N): sit (#11).
- Build: nothing; the cairn wants a man-sized prop (builder change, work order 6).
- Owner-only assets: none.
- Reward: claimSecret fieldCairn (3000 stones, 2 beast_core_4, 1 longevity_pill, already set).
- Proof: savecheck row fieldCairn; a views picture at the cairn.

## cloudpiercer

### A Cup at the Foot of the Stair (cloudpiercer) cost: small  rank: 1
- People: the monks of Cloudsaddle (townspeople, #8, unnamed).
- Steps: 1) Cloudsaddle (8480 E, 2915 N): a townsperson says the monks give each climber a cup of tea (#8). 2) stairFoot (8466 E, 3040 N): find (#1) and read the stele, "Every one of you will be asked why." (#3, a `read` verb if the line cannot be read there). 3) peakUrn beside the first step: search (#4). 4) the seat under the Long Stair (8207 E, 2845 N): sit (#11).
- Build: run-time: show the stele line on the landmark page; nothing else.
- Owner-only assets: none.
- Reward: claimSecret peakUrn (4000 stones, 1 dao_enlightenment_tea, already set), reachLandmark.
- Proof: savecheck for stairFoot (first settle the "moved 8980 m" doubt); a views picture at the stele; a folk check for the page text.

### The Climber Without the Stair (cloudpiercer) cost: small  rank: 2
- People: townspeople of Seaward (8) for the hint.
- Steps: 1) Seaward (9470 E, 2130 N): a townsperson tells it (#8). 2) leave the sea road and walk to the ledge at peakBones (8926 E, 1598 N), 716 m from a road: search (#4); the ring on the ledge above. 3) the seat that sees the sea (9393 E, 2018 N): sit (#11).
- Build: nothing.
- Owner-only assets: none.
- Reward: claimSecret peakBones (6000 stones, 2 starsilver_ore, 1 soul_condensation_pill).
- Proof: savecheck for peakBones; a folk check line at the ledge.

### Look Down the Well (cloudpiercer) cost: small  rank: 3
- People: none.
- Steps: 1) cloudSeaPine (8849 E, 3267 N): find (#1). 2) the seat at the edge of the cloud (8852 E, 3094 N): sit (#11) near dawn. 3) hpSkyWell (8942 E, 3181 N): find (#1); look in. Sky at the bottom.
- Build: nothing; the painted sky stays noon at night (builder fix, work order 9).
- Owner-only assets: none.
- Reward: reachLandmark and reachHiddenPlace; the seat's meditation.
- Proof: views pictures at the pine and the well; savecheck for hpSkyWell.

### The Stair-Breaker's Foot (cloudpiercer) cost: small  rank: 4
- People: none.
- Steps: 1) stairFoot: read (#3). 2) the lair (8461 E, 3197 N), above the stair: read the lair page (#10). 3) walk the Long Stair hunt (8579 E, 3021 N) and the king's clearing (8686 E, 3024 N): hunt (#15). 4) face the Stair-Breaker (#15).
- Build: nothing.
- Owner-only assets: none.
- Reward: the engine's own terror and king drops.
- Proof: the hunts check at the lair; not yet fought at 6 m off the lair.

## southernWilds

### The Watcher's Book (southernWilds) cost: medium  rank: 1
- People: hunters of Redcord Watch (townspeople, #8).
- Steps: 1) Redcord Watch (9030 E, -4912 N): a townsperson tells of a book of beasts kept for sixty years (#8). 2) the watcher's path (216 m) to hpWatchersPlatform (8230 E, -4650 N): find it (#1). 3) climb to the deck; read the book (a `read` verb at the platform, Spot Look style; a kind that does not exist yet).
- Build: builder change: a stand under the platform's deck and a read site on it; run-time: a page with the book's lines.
- Owner-only assets: none (book, stool, bow already placed by the log, not yet seen).
- Reward: reachHiddenPlace (1/4 level of beastTaming Dao, already set). A read pays nothing.
- Proof: a views picture of the deck; savecheck for hpWatchersPlatform.

### Past the Last Red Cord (southernWilds) cost: small  rank: 2
- People: hunters of Redcord Watch (#8).
- Steps: 1) Redcord Watch: hint (#8). 2) lastRedCord (9146 E, -5248 N): find (#1), read (#3); ring a bell if a `ring` verb exists. 3) walk north past the end of the trail to wildsBones (8484 E, -3490 N), 476 m from a road: search (#4); the red cord tied there.
- Build: builder change: a red cord model on the bones (the land already has "a red cord" lone-place models). Run-time: a ring verb (optional).
- Owner-only assets: none.
- Reward: claimSecret wildsBones (7000 stones, 2 golden_silk_nanmu, 1 nine_leaf_clover), reachLandmark.
- Proof: savecheck for wildsBones; views pictures at the cord and the bones.

### The Tamer Who Came South (southernWilds) cost: small  rank: 3
- People: Reedmere townspeople (#8); Lan Ruoxi (lanRuoxi, Venom Jungle) is the tamer the hint speaks of.
- Steps: 1) Reedmere (8200 E, -6480 N): hint (#8). 2) the reed water (8150 E, -6596 N): fish (#12). 3) wildsChest (8378 E, -6787 N), 492 m from a road at the water's edge: search (#4). 4) the seat in the reeds (7943 E, -6433 N): sit (#11).
- Build: nothing; the chest wants a padded-box prop (work order 8).
- Owner-only assets: none.
- Reward: claimSecret wildsChest (4500 stones, 6 jade_ginseng, 2 beast_core_3).
- Proof: savecheck for wildsChest; a folk check at the shore.

### The Face on the Idol (southernWilds) cost: small  rank: 4
- People: none.
- Steps: 1) beastAncestorIdol (8101 E, -5564 N): find (#1), read (#3); the antlered head. 2) the lair of Antler-Crown (7795 E, -4965 N): read the lair page (#10). 3) face Antler-Crown (#15).
- Build: nothing.
- Owner-only assets: none.
- Reward: the engine's terror drops and reachLandmark.
- Proof: hunts check at the lair; a views picture of the idol clear of leaves.

### What the Elder Is Given (southernWilds) cost: small  rank: 5
- People: none.
- Steps: 1) the seat before the Elder (9597 E, -5033 N): sit (#11). 2) elderOfTrees (9560 E, -5236 N): find (#1), read (#3). 3) wildsHollow in the roots: search (#4).
- Build: builder change: the hoard stand moved to the arch (work order 4).
- Owner-only assets: none.
- Reward: claimSecret wildsHollow (5000 stones, 1 beast_core_4, 2 purple_lingzhi).
- Proof: savecheck for wildsHollow; a views picture at the arch.

## azureFoothills

### The Cup Still Warm (azureFoothills) cost: small  rank: 1
- People: none.
- Steps: 1) hpHermitsCave (253 E, 684 N): find it at the mouth (#1). 2) walk in (#17), to the round cell. 3) sit on the mat (#11): a bowl, a mat, a cup half full.
- Build: nothing.
- Owner-only assets: none.
- Reward: reachHiddenPlace (1/4 level of cloud Dao, already set); the seat's meditation.
- Proof: the cave check (walk in and out); a views picture in the cell; savecheck for hpHermitsCave.

### Hua Lian's Rope (azureFoothills) cost: small  rank: 2
- People: Hua Lian, the Wandering Herbalist (huaLian) at -821 E, 519 N, by the stone needles.
- Steps: 1) the seat among the stone needles (-800 E, 532 N): sit (#11), then meet Hua Lian (#5). 2) gather a herb near her (#12). 3) talk (#6).
- Build: nothing.
- Owner-only assets: none.
- Reward: the companion meet.
- Proof: the folk check for huaLian; a views picture at the needles.

### Under the First Patriarch's Pine (azureFoothills) cost: small  rank: 3
- People: none.
- Steps: 1) patriarchPine (656 E, 855 N): find (#1), read (#3). 2) the First Patriarch's seat (648 E, 852 N): sit (#11). 3) azureUrn (658 E, 860 N): search (#4).
- Build: nothing; the urn would be moved among the roots (work order 4).
- Owner-only assets: none.
- Reward: claimSecret azureUrn (200 stones, 3 spirit_jade, 1 manual_azure_wood) and reachLandmark.
- Proof: savecheck for azureUrn; a views picture at the pine.

### Greymane Waits (azureFoothills) cost: small  rank: 4
- People: Lu Changfeng (luChangfeng), Sect Head, at 912 E, 1193 N.
- Steps: 1) luChangfeng: hear him (#7), 6:00 to 20:00. 2) the seat by Twin Falls (688 E, 625 N): sit (#11). 3) the lair (776 E, 670 N): read the lair page (#10). 4) fight Greymane (#15).
- Build: nothing; after the rebuild the den path and the home walk must be checked.
- Owner-only assets: none.
- Reward: the engine's terror drops.
- Proof: the den check (a fight run), plus the folk check line for luChangfeng.

### Who Sweeps the Steps (azureFoothills) cost: medium  rank: 5
- People: none.
- Steps: 1) cloudWashingSteps (603 E, 1309 N): find at dusk (#1). 2) return at dawn: the leaves strewn on the steps the evening before are gone at 6:00. 3) sit at the steps' foot (#11).
- Build: run-time script: a leaf prop on the steps shown from dusk to 6:00 (reads `DayClock`).
- Owner-only assets: none (reuse a leaf prop).
- Reward: reachLandmark only.
- Proof: two views pictures, at 20:00 and 7:00.



Session 12: Azure stories 0 wrong of 6; Willowmere 0 wrong of 8, but firstBowl/told still LOOK (no words even after the check waits 4 s; millGrinds/told gets words after 1.1 s). Not traced.

## Played on E1 (26 December 2026)
Read from `Stories.Book.cs` and `Stories.Below.cs`, set against `out/overhaul/e1/story-*`, `qi-*` and `gone-*.txt.log`. A beat counts when it has a PASS in at least one of those runs.

| Land | Story | id | Beats passed | Not passed |
|---|---|---|---|---|
| azureFoothills | The Cup Still Warm | cupStillWarm | 2 of 2 | - |
| azureFoothills | Hua Lian's Rope | huaLianRope | 3 of 3 | - |
| willowmere | The First Bowl | firstBowl | 3 of 3 | - |
| willowmere | What the Mill Grinds | millGrinds | 4 of 4 | - |
| blackwindMarsh | Who Trims the Lamp | trimsLamp | 3 of 3 | - |
| blackwindMarsh | The Scout's Cache | scoutsCache | 3 of 3 | - |
| redDust | A Coin for a Debt | coinForDebt | 2 of 2 | - |
| redDust | The Toll-Keeper's Last Day | tollKeeper | 4 of 4 | - |
| redDust | The Ledger and the Debt | ledgerDebtWell | 1 of 1 | - |
| emberWastes | What the Glass Remembers | glassRemembers | 3 of 3 | - |
| emberWastes | The First Hiding Place | firstHiding | 3 of 3 | - |
| emberWastes | The Yearly Measuring | yearlyMeasuring | 4 of 4 | - |
| emberWastes | The Ones Who Came to Cut Their Own | cutTheirOwn | 3 of 3 | - |
| emberWastes | Tea at the Hundred Pills | teaHundredPills | 3 of 3 | - |
| frostpeak | Where the Cairns End | cairnsEnd | 3 of 3 | - |
| frostpeak | The Talisman That Did Not Fail | talismanHeld | 4 of 4 | - |
| frostpeak | The Bell That Rings Once | bellRingsOnce | 3 of 3 | - |
| frostpeak | The Sage's Breath | sagesBreath | 3 of 3 | - |
| frostpeak | The Bells Nobody Rings | bellsFrost | 1 of 1 | - |
| kunlun | The Name Face Down | nameFaceDown | 3 of 3 | - |
| kunlun | A Stone for Every One | stoneForEach | 2 of 2 | - |
| kunlun | The Disciple Who Went Round | wentRound | 3 of 3 | - |
| kunlun | The Swords Still Hum | swordsHum | 2 of 2 | - |
| kunlun | The Bell Put Down | bellPutDown | 3 of 3 | - |
| mirageSands | From Her Shoulder | herShoulder | 3 of 3 | - |
| mirageSands | The Second Oasis | secondOasis | 3 of 3 | - |
| mirageSands | Noon at the Tomb | noonTomb | 4 of 4 | - |
| mirageSands | Same Well, Both Sides | sameWell | 3 of 3 | - |
| mirageSands | The Nine Wells | nineWells | 9 of 9 | - |
| mirageSands | Faces to the Oasis | facesOasis | 4 of 4 | - |
| leviathanCoast | It Gives on the Third Try | thirdTry | 3 of 3 | - |
| leviathanCoast | The Blank Planks | blankPlanks | 4 of 4 | - |
| leviathanCoast | Before the Storm | beforeStorm | 3 of 3 | - |
| leviathanCoast | The Hunter Who Made It Back | hunterBack | 3 of 3 | - |
| leviathanCoast | The Gate at the Lowest Tide | lowestTide | 3 of 3 | - |
| leviathanCoast | The Bells Nobody Rings | bellsTide | 1 of 1 | - |
| leviathanCoast | The Ledger and the Debt | ledgerDebtHarbour | 2 of 2 | - |
| soulValley | Count the Stones | countStones | 3 of 3 | - |
| soulValley | The Master Who Went to the Edge | masterEdge | 3 of 3 | - |
| soulValley | The Moon Oracle's Pool | moonPool | 4 of 4 | - |
| soulValley | The Last Word | lastWord | 4 of 4 | - |
| venomJungle | Where the Venom Goes | venomGoes | 4 of 4 | - |
| venomJungle | Barefoot to the Mother Tree | barefoot | 3 of 3 | - |
| venomJungle | The Grandmother's Grandchildren | grandchildren | 3 of 3 | - |
| venomJungle | The Body Cultivator Who Went Deep | wentDeep | 3 of 3 | - |
| venomJungle | The Tamer Who Came South | tamerSouthLan | 1 of 1 | - |
| thousandIsles | Cut Your Own | cutYourOwn | 3 of 3 | - |
| thousandIsles | The Diver's Pearl | diversPearl | 2 of 2 | - |
| thousandIsles | The Island That Breathes | islandBreathes | 3 of 3 | - |
| thousandIsles | The Unpainted Boards | unpaintedBoards | 3 of 3 | - |
| thousandIsles | Touch the Nose for Luck | touchNose | 2 of 2 | - |
| ghostlightFens | The Lamp-Maker's Oil | lampOil | 2 of 2 | - |
| ghostlightFens | The Service Hours | serviceHours | 3 of 3 | - |
| ghostlightFens | The Bells Nobody Rings | bellsFen | 1 of 1 | - |
| ghostlightFens | Do Not Follow the Lights | followLights | 3 of 3 | - |
| ghostlightFens | Are You Him? | areYouHim | 2 of 2 | - |
| ghostlightFens | The Face That Looks Up | faceLooksUp | 2 of 2 | - |
| fallenBattlefield | The Seat in the Skull | seatInSkull | 3 of 3 | - |
| fallenBattlefield | Two Banners | twoBanners | 4 of 4 | - |
| fallenBattlefield | The Unrusted Sword | unrustedSword | 4 of 4 | - |
| fallenBattlefield | What the General Would Not Lie Down For | generalStands | 2 of 2 | - |
| fallenBattlefield | The Standard-Bearer's Grave | standardBearer | 3 of 3 | - |
| cloudpiercer | A Cup at the Foot of the Stair | cupAtStair | 3 of 3 | - |
| cloudpiercer | Look Down the Well | downTheWell | 2 of 2 | - |
| cloudpiercer | The Climber Without the Stair | noStair | 3 of 3 | - |
| cloudpiercer | The Stair-Breaker's Foot | stairBreaker | 2 of 2 | - |
| southernWilds | Past the Last Red Cord | lastRedCord | 3 of 3 | - |
| southernWilds | The Watcher's Book | watchersBook | 3 of 3 | - |
| southernWilds | The Tamer Who Came South | tamerSouth | 3 of 3 | - |
| southernWilds | The Face on the Idol | faceOnIdol | 3 of 3 | - |
| southernWilds | What the Elder Is Given | elderGiven | 3 of 3 | - |
| azureFoothills | What Is Gone | gone_azureFoothills | 2 of 2 | - |
| willowmere | What Is Gone | gone_willowmere | 2 of 2 | - |
| blackwindMarsh | What Is Gone | gone_blackwindMarsh | 2 of 2 | - |
| redDust | What Is Gone | gone_redDust | 2 of 2 | - |
| emberWastes | What Is Gone | gone_emberWastes | 2 of 2 | - |
| frostpeak | What Is Gone | gone_frostpeak | 2 of 2 | - |
| kunlun | What Is Gone | gone_kunlun | 2 of 2 | - |
| mirageSands | What Is Gone | gone_mirageSands | 2 of 2 | - |
| leviathanCoast | What Is Gone | gone_leviathanCoast | 2 of 2 | - |
| soulValley | What Is Gone | gone_soulValley | 2 of 2 | - |
| venomJungle | What Is Gone | gone_venomJungle | 2 of 2 | - |
| thousandIsles | What Is Gone | gone_thousandIsles | 2 of 2 | - |
| ghostlightFens | What Is Gone | gone_ghostlightFens | 2 of 2 | - |
| southernWilds | What Is Gone | gone_southernWilds | 2 of 2 | - |
