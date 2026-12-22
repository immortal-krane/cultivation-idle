# Player feedback package, 2026-11-21

Nineteen requests in five phases (queue and friction; power sources and treasures; equipment,
professions and bodies; cultivation identities and endgame creation; elements, eras and optional
challenges). This file is the hand-over between sessions: what is built, how it was checked, and the
exact next item. Nothing here is committed, released or on the public roadmap yet.

## Status

| # | Request | State |
| --- | --- | --- |
| 1 | Plan this batch counts the queue ahead | **Built, tested** |
| 2 | Queue controls on cards, queue from any page, reorder, bulk remove | **Built, tested** |
| 3 | Saved default activity | **Built, tested** (save 128) |
| 4 | Devour menu stays open, checklist, preview, one confirm | **Built, tested** |
| 5 | Loadout panel, natal slots, toxicity tag, current meal | **Built** (UI only; checked in the browser) |
| 6 | Three Thousand "Worked on" filter, resume | **Built, tested** |
| 7 | Dao of the World / Time traced, ability status and next step | **Built, tested** (no "Dao of Tome" exists) |
| 8 | Treasure potency capped by group | **Built, tested** (no save change) |
| 9 | Gear forged toward chosen stats, traits and sets | **Built, tested** |
| 10 | Weapon merging | **Built, tested** |
| 11 | Forged bodies: steadier trials, specialise or lay down at Grade 6 | **Built, tested** (save 128 fields) |
| 12 | Soul and Body speed sources; bath ordering | **Built, tested** |
| 13 | Branching upper-realm routes | Not started: plan below (**next, needs owner choices**) |
| 14 | Manual libraries for Qi, Body, Soul | Not started: plan below |
| 15 | Dao combinations, created arts, Lightning + Spear | **Built, tested** (partial: see notes) |
| 16 | Beast Taming waives egg conditions | **Built, tested** |
| 17 | Elements | **Partial**: matchup shown both ways, Fire burns Wood; Ice, Karmic, Death not built |
| 18 | Eras | **Built, tested** |
| 19 | Optional challenges, Endless, benchmarks | **Built, tested** (Proving Grounds; benchmarks below) |

## Phase 1, what changed for the player

1. **Plan this batch** (`src/engine/systems/batchPlan.ts`). `projectQueue` walks the queue in order:
   each craft's remaining runs (the running one only what it still has to make; an `until` job only
   what it still needs) spend their inputs and add their certain outputs; a craft that cannot afford
   all its runs counts only what it can, keeping its own reserve. Fights add nothing certain; their
   drops are flagged "may give some by chance; not counted". Within a plan, what a craft makes beyond
   what was short is there for the next ingredient (siblings sharing an intermediate). `queuePlan`
   adds the chain all or nothing; the panel says how many places it needs when it does not fit, and
   "Queued N jobs" when it does. Grades (pills of any grade) are counted as before (`costIds`).
2. **Queue controls**. A 📜 button on the top bar opens the queue over any page (desktop and phone).
   Rows drag to a new place (pointer) or move with ↑ ↓ (keyboard, touch); tick several and take them
   out at once; the running job keeps its progress when moved. Each craft shows "Short when its turn
   comes" from `queueShortages`, so a reorder that starves a craft shows at once. A beast's card has
   **Queue…** (choose the kill count, says the place it was added); a recipe's card has **Queue…**
   (choose the count, the batch plan opens with it, queues the chain).
3. **Default activity** (`state.idleActivity`: meditate, nurture the soul, temper; save 128). Used
   when the queue finishes, while every job waits to retry (marked `idle` + `queued`), and when an
   activity stops by itself (most systems drop to plain meditation; the tick catches that). Pause,
   Stop, a lost fight and anything started by hand are left alone. If the default cannot be done it
   meditates and says why once. Offline uses the same tick. Old saves waiting in meditation still read
   as waiting.
4. **Devouring** (`previewFeed`, `devourMany` in `systems/treasures.ts`; `FeedList` in
   `TreasuresPage.tsx`). The list stays open after each meal with its filter, ticks and place; tick
   several, see rank and potency before/after, what would be refused (attuned = protected, beneath it
   by then) and what would be worth less by its turn; confirm once; each is checked again as it is fed.
5. **Loadout** (`src/ui/Loadout.tsx`, on the Character page): weapon, robe, equipped treasure with
   their numbers and rules, natal bonds bound/open and the exact trial for the next, attuned
   treasures and the next slot (realm or spiritual sense), talisman belt with each one's trigger,
   healing item with toxicity. `ToxicityTag` (green accent, word and number, warning colour over the
   limit) on pills in the ring, the cultivation pill list, the character sheet. Restaurants and
   teahouses show the meal now (name, effect, time left), the one-meal rule, and on each dish
   "Refreshes it: X left becomes Y" or "Replaces Z (X left)".
6. **The Three Thousand**: `worldWork` reads the save (step grown, tending begun, offering made,
   steward, any of a world's own work) to tell worked-on from merely opened; the list's filter has
   "Worked on (n)", each such row shows its step and % to the next, and **Resume tending** (or why not).

### Tests added

- `src/engine/batchPlanQueue.test.ts` (8): the 5-copper X/Y case end to end ([gather 10, X,
  gather 15, Y], both crafted), a running job's remainder, an earlier surplus, an unaffordable earlier
  craft, two recipes sharing an intermediate, replanning after removal and reorder, random drops
  flagged, a plan that does not fit adds nothing.
- `src/engine/queueControls.test.ts` (10): reorder keeps progress, a reorder's shortage, bulk remove;
  default activity after the queue, unavailable default, waiting in the default, Stop/Pause left
  alone, a manual craft running out, save round trip and a version-126 save.
- `src/engine/feedMany.test.ts` (4): preview equals the result, worth lost after a climb, attuned
  protected, eaten exactly once.
- `src/engine/worldsWorked.test.ts` (2).
- `bodyRoad.test.ts`: a stopped tempering session now ends in the default activity, not nothing.

Checked in the browser (fixture save): top-bar queue, ↓ reorder, tick and take out, default-activity
choices, Forging recipe card plan (5 ore held, 10 Refining Stones: 35 missing; after queueing, the
next plan sees 0 held), Character loadout, Treasures feed list.

### Notes for the next session

- Save migrations are keyed by the version they upgrade **from** (`migrations[v]` runs for v -> v+1).
  The karma-log entry was keyed 127 when it should have been 126; it now runs for 127 -> 128 and
  `mergeDefaults` covered the gap. Save 128's own change is in that same 127 entry.
- The public roadmap artifact is not updated: nothing is released. Add a stage for this package
  when the owner releases Phase 1.

## Phase 2, what changed

**8. Treasure potency.** One unit of potency is the number on the card; a treasure's numbers scale
with it from its own base (`treasureModifiers`). Feeding had no ceiling: `devoured` grows by up to 1
per meal, potency by 6% of base per full meal.

- Reproduced: rank 24 -> rank 1 of the Heavenly Ranking by feeding takes 23 climbs (35-69 full meals,
  fewer when fed its own element) and left the rank-1 treasure at **3.1x to 5.1x** its base 100.
- Measured on the maxed dev save (realm 41, ten attuned Immortal treasures, unfed): treasures give
  3% of cultivation, 6% of attack and max HP, 10% of attack speed, 52% of craft quality and 65% of
  skill speed; the rest is Dao mastery, arrays, physique, soul, path levels, manuals.

| Share from treasures (ten slots) | Unfed | Fed the whole Ranking, no cap | Fed, capped |
| --- | --- | --- | --- |
| Cultivation | 3% | 10% | 5% |
| Attack | 6% | 20% | 11% |
| Max HP | 6% | 18% | 10% |
| Attack speed | 10% | 29% | 18% |
| Craft quality | 52% | 80% | 65% |
| Skill speed | 65% | 87% | 77% |

- Model chosen: **caps by group** (`potencyCap`, `POTENCY_CAP` in `src/data/treasures.ts`):
  Heavenly Ranking 100 (its first place's own base, so feeding lifts a lesser treasure toward what the
  best is and climbing is the way past it), Immortal Ranking 200 (about 1.5x its first place's 135),
  founders +25% of base, refined-by-hand none; never below a treasure's own base. A rank-1 Heavenly
  treasure fed from rank 24 now gives exactly its own numbers (+20% cultivation, not +62-103%).
  The fallback (no growth, +50-100% base) was not needed: capped, a full loadout still leaves the other
  systems most of every combat and cultivation stat.
- Saves: unchanged. Ownership, rank and `devoured` are kept; potency past the cap is shown on the card
  ("at its cap; N more was eaten and is kept, adding nothing unless the cap rises").
- Before spending: the card shows "potency X of Y at most"; the feed list says how many full meals
  are left to the cap, or that meals now only climb; the batch preview shows the cap and how much of
  the meal falls past it. The How devouring works note explains it. The Character page's bonus
  breakdown has "From your treasures: X of Y (Z%)" for every bonus.
- Tests: `src/engine/potencyCap.test.ts` (6): the 24 -> 1 route, growth toward the cap, Immortal 200,
  no cap below base, preview past the cap, a heavily fed save loads with its rank and meals.

**7. Daos.** No "Dao of Tome" exists in the data, small Daos or uniques; the nearest by name is the
Dao of Time, traced as well.

- Dao of the World: passive +3% max HP and +5% gathering yield per level (read by `skills.ts` yield);
  its ability Held Whole only sped up universe shaping (realm 17+), so slotted from its first Dao Seed
  it did nothing for most of a life. Now it also speeds tending your worlds in the Three Thousand
  (`heldWholePace` inside `tendingPace`), shown on the world's tending panel ("Held Whole: x1.10 of
  that pace", or how to get it); the ability text says both. The wiki was regenerated.
- Dao of Time: passive cultivation and lifespan; its ability The River's Bank is `waitSpeed`, read by
  crafting intervals, crops, incubators and seclusion terms, and those pages' timers already divide by it.
- Every Dao ability (Dao page slots and Dao cards) now says "Working now", or exactly why not
  (asleep and its level now; not in a slot and how many you hold; a slot your realm does not hold yet
  and which realm opens it), anything waiting on a realm (World's universe half), and the next level's
  number (`abilityStatus`, from the same values gameplay reads).
- Not done for item 7: a "last triggered" record for conditional combat abilities, and per-activity
  contribution lines for every other Dao. The engine reads abilities in many places; a trigger log in
  combat details is the next step if wanted.
- Tests: `src/engine/daoFeedback.test.ts` (4).

Checks after Phase 2: typecheck, oxlint, contrast pass; unit tests 2,824 passed after regenerating the
wiki (`npm run wiki`); Dao page status lines checked in the browser. Playwright not rerun for Phase 2.

## Phase 3, what changed

**9. Gear built toward stats** (`src/data/gearAffixes.ts`, `src/engine/systems/gearForge.ts`, `src/ui/GearForge.tsx` on the Forging page).
The game keeps no piece of gear apart from another of its kind, so a forged or merged piece is an item
of its own named from its base (`iron_sword@edge3r2+m1`); `ITEMS` builds it on first use from a cache
kept apart from the item table (so `Object.values(ITEMS)` never lists them). Saves hold only the name:
no save change. Any old piece can be worked; craft grades carry over; runes stay with the slot.
- The material chooses the family (iron/copper: Keen attack; feathers: Swift attack speed; wolf fang /
  frost jade: Piercing crit; blood essence / ember scale: Thirsting lifesteal; tusk / marrow crystal:
  Bulwark HP; fur / silk: Graceful evasion; soul essence / spirit shard: Warded soul defence; leviathan
  scale: Deep max qi; plus Tempering and Stilled, below). The material's realm scales the value (+30% per realm).
- Forging level sets the band range (I-V = 60-100% of the material's best): level 1 lands I-II, 50
  II-III... level 75 II-V, 99 III-V. The page shows every eligible stat, its value range at your level,
  the material, where to find it if you lack it, the stones, and that forging again replaces it.
- Boss and secret-realm materials give traits with 2- and 3-piece sets: Stormkeeper (thunder crystal,
  the Keeper of the Long Stair, realm 4), Fallen Ascender (immortal jade, Hall of the Fallen Ascenders,
  9), Jade Tribunal (void iron, 11), Genesis (genesis spark, 30), Abyssal (abyss pearl, 37). Set bonuses
  are a modifier source ("Stormkeeper set (2 pieces)") and listed with how many you wear.
- Natal-bound pieces are refused (forging would break the bond); worn pieces are not in the ring.

**10. Merging weapons.** Two identical pieces (same name, forged stat included), stones (2,000 x 4^realm
x tier) and 3 x tier beast cores of the piece's realm. 30% to make tier 1, 20% for tier 2 (two tier-1
pieces); both inputs, stones and cores are lost on failure. Rule chosen: bounded, not doubled: the
piece's own numbers x1.35 at tier 1 and x1.7 at tier 2; the forged stat or trait carries over unchanged;
runes (+15, x2.2 at the slot) still multiply everything. Measured on the Star Iron Sword (attack 190):
merged twice 323, against 760 if doubled twice; with +15 runes 711 and a band-V Keen +7.6% attack.
Expected cost: about 6.7 swords per tier 1, about 67 per tier 2. Natal and locked pieces are refused;
the page shows odds, cost, the output's numbers and the loss, and asks once to confirm. Inputs are spent
once and the result given once (tested over 40 seeds).

**11. Forged bodies.** Physiques (bodies forged in slots, Grade 0-6) are apart from the Body Road; this
works on the forged bodies only.
- Trials past Grade 3: a failure keeps 75% of the tempering (was 50%) and adds +5% to the next try at
  that grade, up to +20% (`body.fails`). Before -> after, expected tries and tempering spent per grade:
  3->4 at 35%: 2.86 -> 2.45 tries, x1.93 -> x1.36 tempering; 4->5 at 30%: 3.33 -> 2.73, x2.17 -> x1.43;
  5->6 at 25%: 4.00 -> 3.07, x2.50 -> x1.52. The trial card says the expected tries, the steadying so
  far, what the grade gives (share of full bonuses before and after) and how much a failure unravels.
- At Grade 6: specialise one bonus (`body.spec`), +15% of its full value per step, 5 steps, odds
  60/50/40/32/25%, fifth-tier cores and immortal jade; a failed step spends only its materials. Or lay
  the body down: its slot frees and the next body begun starts at Grade 2 (`physique.laidDown`).
  Optional fields, part of save 128.

**12. Training speed.** New modifier `soulPacePct` (Soul cultivation speed), read by `soulRate` from
the same totals as every other number. Each road now has four kinds of source:
| | Body (temperingPct) | Soul (soulPacePct) |
| --- | --- | --- |
| Alchemy, a session's push | Iron Marrow Pill, +40% for 30 min (level 30, realm 1) | Still Soul Pill, +40% for 30 min (level 42, realm 3) |
| Formation, a specialist's lasting help | Iron Furnace Array, +20%, slot and upkeep | Soul Stilling Array, +20%, slot and upkeep |
| Enchanting, worn | Tempered Hide glyph (robe) | Still Spirit glyph (treasure slot) |
| Artifact, forged | Tempering stat on a robe | Stilled stat on a treasure piece |
The Tempering Pool, Tempered Soul perk and Strength Dao already fed tempering.
- Alchemy audit (every recipe's ingredients against the realm each first drops): the Organ-Cleansing
  (realm 6) and Marrow-Washing (7) baths asked fifth-tier cores (first dropped at realm 9) and the
  Indestructible Bath (11) sixth-tier (12), so each came after the body realm it serves. They now take
  more cores of their own tier. No other alchemy recipe asks for something from more than a realm
  above it. The Dao Body Bath matches its body realm (realm 17, level 116, which opens at realm 15);
  no "Dao Bath" arrives late in the data. Nothing earned is taken away.

Tests: `gearForge.test.ts` (10), `bodyGrades.test.ts` (5), `trainingSpeed.test.ts` (3). Full unit run
2,843 passed; contrast passes; wiki regenerated. The Forging panel renders in the browser (the test save
holds no loose gear, so the forging rows were checked by tests only). Playwright not rerun since Phase 1.

## Phase 4, what changed

**16. Beast Taming and eggs** (`systems/beasts.ts`, `M6Panels.tsx`). Canonical conditions: the Blood
Jiao (`egg_bloodJiao`, `bindableBy: 'demonic'`: born a demon, or karma -50 or lower) and the Yin-Yang
Koi (`egg_yinYangKoi`, `'heavenly'`: a heavenly root), checked by `bindableReason` in
`data/worldBelow.ts`. `DAO_WAIVES_BOND` is the explicit list (demonic, heavenly); being born divine
(Bai Ze) and the Chaos Sovereign's beasts are not waived. Waived only when the Dao of Beast Taming is at
its highest level and slotted (`atUnity`). The incubator shows each requirement as Met, Set aside or
Still to meet, with what would set it aside (level now, or "slot its ability"). The Unity text says it.
Tests (`beastDaoEggs.test.ts`, 6): maxed but unslotted, slotted below max, maxed and slotted through
the incubator to hatching, Bai Ze not waived, conditions met naturally.

**15. Daos made into arts** (`data/createdArts.ts`, `systems/createdArts.ts`, `CreatedArts.tsx` on the
Dao page).
- Lightning + Spear is a fused Dao through the existing unique-Dao road: Dao of the Thunder-Piercing
  Spear (attack, attack speed, crit per level; its fused effect: a crit stuns half a second, once per
  6s, in combat.ts).
- At Dao Ancestor (realm 17), two Daos at their highest level and your martial path make an art (3 a
  life, 5 Dao Fragments each). Named `dao:<path>:<a>+<b>`; `TECHNIQUES` builds it on first use from a
  cache apart from the catalogue, so saves hold the id and it slots like any art. The first Dao is the
  delivery (lightning: qi damage, a second quicker; spear: cannot miss, x1.15 on bosses; wind: three
  cuts; blood: +25% for 5% vitality; soul: soul damage...), the second the rider (lightning: stun 1.2s;
  spear: shred 20%/8s; fire: burn; ice: weaken; poison: venom; wood: heal; earth: shield; time: -2s
  cooldown; any other: its own first bonus x5 for 10s). A rider costs 15% of the strike and 2s. Numbers
  start from the path's own realm-17 art (`lad_<path>_17_s`: x5.35, 8s), so nothing outruns the ladder.
  Synergies: Thunder-Piercing (lightning + spear: stun +0.5s, shred doubled to 40%), Wildfire (fire +
  wind, +15%), Frost Edge (ice + sword, effects +2s). The preview shows the finished numbers and what
  each Dao gave before anything is spent.
- Your own Dao can be named at Dao Ancestor (`uniqueDao.name`, optional, save 128); shown on its panel.
- Tests (`createdArts.test.ts`, 5): the fusion exists; each Dao's part and the synergy show in the
  numbers; the Lightning + Spear art is learned, slotted and cast in a real fight; save round trip and
  the limits; naming.
- Partial: a personal Dao is still fused from the fixed list (now 13 pairs) and then named; founding one
  from any two mastered Daos, and created arts on the summoned past self, are not built. Created arts'
  numbers are first-pass and want a look against the Phase 5 benchmarks.

## Plan for 13 and 14 (not built; owner choices needed)

Existing pieces to build on: three roads already run in parallel (Qi realms, the Body Road's 12 body
realms in `data/bodyRoad.ts`, the Soul Road's 18 soul realms), the Path Beyond (`data/beyondPath.ts`:
unbinding, pacts, the void) after Dao Ancestor, unique Daos, 25 Qi manuals (`data/manuals.ts`), body
methods (`data/bodyMethods.ts`) and soul methods, inheritances (Body Road), opportunities and secret
realms with clues (`data/opportunities.ts`, `treasureLeads`), and life echoes / past selves
(`systems/lifeEchoes.ts`).

13, routes: one route per road, opening at the road's middle (Qi at Nascent Soul, Body at Golden Body,
Soul at its first immortal soul realm), each found through a clue chain (an opportunity, a legacy in a
secret realm, a boss that drops the route's key) and recorded in `legacy` across lives. A route
replaces the next few breakthroughs with its own trials and gives a distinct ending bonus, a
reincarnation benefit, and a past-self combat identity (its signature art). Needs from the owner:
how many routes per road for the first release (suggest one each), their names and fantasy, and
whether a route may be changed within a life.

14, manuals: for each road, early / middle / late tiers with two or three playstyles each (for Qi:
burst, sustain, control; Body: guard, berserk, counter; Soul: suppression, insight, domain), each with
a source (shop, sect pavilion, secret realm, boss, opportunity), a drawback or opportunity cost, and the
mechanic it touches. About 25 new manuals; written as data, little engine work. Needs from the owner:
yes to the playstyle list, and whether manuals should also feed the routes in 13.

## Phase 5, what changed

**17. Elements.** Found already in place: a plain strike carries your manual's element, an art its own
element when it has one (otherwise the manual's: the rule, in `combat.ts` `roll`), and a beast's blows
meet your manual's element the same way: x1.3 when the attacker overcomes, x0.8 when it feeds.
Built: each beast's card now shows both directions in numbers ("Your strikes (Fire): x1.10 (overcomes) ·
its qi blows (Wood) on you: x0.80"), beside the existing line for belted arts. Fire burns Wood (the
players' suggestion): `FIRE_BURNS_WOOD` x1.10 (1.15 tipped a fire curse caster's fight for the Wood test
character below its target odds), with Wood into Fire already x0.8. Not built: an Ice identity
(an ice-infused sword art and an ice Soul art), Karmic and Death damage types with resistances (a new
`DamageType` touches every defence table), elemental resistances stacking, and a combat-detail
breakdown of each blow. These are the next element work.

**18. Eras** (`data/eras.ts`, `systems/time.ts`). There was no era system: seasons (a year is 24 real
hours) and the universe's epochs (shaped by the player at Dao Ancestor) are different things. Eras
last 3 years of the world (3 real days) and turn in order: Rising Qi (+8% cultivation, +10% herb
double haul), Iron Veins (+20% ore double haul), Withering (-5% cultivation, -10% herbs, +15%
woodcutting), Thunder (+5% cultivation, +5% wood and ore). Read from the world clock at the moment of
each gain, beside the seasons, so offline crosses an era's end as online does (tested: one long step
and 1,200 short ones across the boundary agree within 1%). Shown in the Almanac (what it gives, the
next era and when), the cultivation breakdown (its own line), and the gathering cards' double-haul
chance. Combat drops are not era-dependent.

**19. Optional challenges.** The leaderboard's Endless entry is the Endless Ladder board, the rung on
True Eternity's ladder (realm 41, `beyondPath.ts`), stored in the ranking since migration 011: complete
end to end, only very late. Built the Proving Grounds (`systems/challenges.ts`, Combat page, Dungeons
tab): one elite per cultivation realm, made from that realm's first boss: x2.5 vitality, x1.4 attack,
and a guard that cuts each strike's damage by 30% unless your manual's element overcomes its own. Once a day;
first clear gives a special trait material (gearAffixes.ts) and beast cores and stones, later clears
cores and a quarter of the stones. Optional: nothing onward asks for it.

Benchmarks (duel odds, the fight the elites use; `challenges.test.ts`). Builds: weak (first life, no
gear, stage 0), ordinary (realm peak, the realm's best gear), specialist (+15 runes, a twice-merged
band-V Keen weapon, a band-V Bulwark robe), optimized (specialist plus a full set of top treasures fed
to their caps):
| Realm, boss | weak | ordinary | specialist | optimized |
| --- | --- | --- | --- | --- |
| 3 Myriad Venom Mother: boss / elite | 0 / 0 | 0 / 0 | 16 / 0 | 16 / 0 |
| 6 Heaven-Torn Colossus | 0 / 0 | 6 / 0 | 100 / 31 | 100 / 81 |
| 9 The Throne of Bones | 0 / 0 | 0 / 0 | 69 / 0 | 100 / 93 |
| 12 The Prefect | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |
Read with care: the test builds have no Body Road, Soul Road, Dao mastery or extra path levels, so they
understate real players badly (an "ordinary" build loses to normal bosses). The shape is what they
show: gear upgrades turn a boss from lost to won (realm 6: 6% -> 100%), the elite asks for the full
build (31% specialist, 81% optimized), and preparation always helps (asserted at every realm). Tuning
the absolute numbers needs real saves at those realms, or a fuller benchmark build; not done. Elite
mechanics beyond the guard (interruptible attacks, endurance phases) are not built; bosses' existing
habits (bossHabits.ts) apply to the bosses, not to the duel the elites use.

Saves: `oldSaveCompat.test.ts` loads the e2e fixture (a version-125 save) with queued jobs (one part
done), old gear, a rank-1 treasure fed 69 meals, a Grade 6 body, a worked world and three past lives
added, and checks each system reads it, then saves and loads it again.

## (Superseded) notes written before Phase 2

Item 8 first, since difficulty tuning (19) depends on it.

- Potency today: `effectivePotency = def.potency * (1 + devoured * DEVOUR_POTENCY_STEP)`, step 0.06,
  `devoured` capped per meal at 1 (2fbe9a3) but **unbounded in total**. Treasure modifiers scale with
  potency (`treasureModifiers`), and `realmGrowth` scales flat bonuses with your realm.
- To do: reproduce the rank-24 -> rank-1 feeding route (count meals, final `devoured`, potency);
  measure a full attuned loadout's share of attack, HP, defence and speed against manuals, Body,
  Soul, equipment and professions (`playerStats` with and without each source); confirm what one
  potency unit is in final stats; trial a cap by group (Heavenly ~100, Immortal ~200, derived for
  Nascent/founders) inside `effectivePotency`, so `previewFeed` and the loadout panel show it with no
  further change; show cap and marginal gain on the feed list; decide how excess `devoured` is kept
  (kept and shown as "past the cap", so a later raise would count it). Fallback to evaluate: no
  potency growth and +50-100% base strength.
- Then item 7: trace `world` and `tome` Daos (`src/data/daos.ts`, `daoAbilities.ts`, unlocks, slots)
  to the calculation they affect.
