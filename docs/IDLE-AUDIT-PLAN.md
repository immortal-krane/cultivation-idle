# Idle audit: the plan for what is left

**Status, checked 2026-12-22:** finished and live; nothing is left in it.

From the idle game audit of 2026-12-06 (`Ascendant_Dao_Idle_Game_Audit.md`, the owner's copy).
Its first two steps are built in worktree `treasures-under-heaven-01cb1b`: the save clash (every
branch now meets at save 164) and the queue fixes (hidden recipes, stock goals, Fierce fire, the
breakthrough pill hint). This plan covers everything after that.

The rule the audit sets, and this plan keeps: **measure first, change only what the measuring shows.**
Each phase ends in a short report in `docs/` and a list of fixes; the fixes are built in their own
phase, each with its focused test, and nothing is retuned on a hunch. No new grind or system is
added to fill a gap that has not been seen in play.

## Before starting

- Merge the open worktrees that change what is being measured: the player bug batch
  (`ascendant-dao-bugs-92ac6f`), the named roots (`plan-review-7d9f8c`), the season fixes
  (`roadmap-session-status-a87b91`) and this one. Measuring a branch that is about to change wastes
  the run. Season work stays out of everything below (the audit's own rule).
- Record the baseline: the commit, `npm run pacing`, `npm run playedpacing` and `npm run bodyroad`
  outputs as they stand, so later numbers compare against the same build.
- Label every number in every report as one of: **played** (the bot took the actions), **projected**
  (worked out, not played), or **player** (from a real save or report).

## Phase 1: the played climb (the audit's step 3)

The played pacing bot (`scripts/played-pacing.test.ts`, `docs/PLAYED_PACING.md`) stops at Great
Ascension peak because it never ascends. The 42-realm projection (`docs/REALM_PACING.md`) misses
failed breakthroughs, Dao gates, buying and gathering, and activity time.

1. Teach the bot to take the ascension, and to buy or make what a breakthrough needs instead of
   assuming it.
2. Add test saves seeded at each checkpoint, so each stretch can be played on its own in minutes:
   - a fresh start with no manuals, to its first real preparation;
   - a Qi, Body and Soul checkpoint in the same life;
   - an active player arriving at Void Refinement;
   - a Great Ascension promotion;
   - a late universe epoch;
   - a real rebirth, voluntary and from old age.
3. Run each over 30 to 40 seeds (one seed flips on luck; see the pacing guard note).
4. Report: hours per stretch, failed breakthroughs, what was bought or made, where the bot waited
   and why. Mark the three biggest walls.

**Status (2026-12-06): first part done.** The bot now ascends: it takes a Dao of its own, raises
it, and fights its realm's lord (`src/engine/balance/sim.ts`). It counts its walls and what it is
handed. `npm run idlepacing` (30 seeds, 150 days) wrote `docs/IDLE-PACING-REPORT.md`; checkpoints of
every seed at every realm are in `scripts/.checkpoints/` (not committed) for `IDLE_FROM`.

What it found (played, 30 seeds; supplies given, not made):
- Great Ascension at day 37 (33-45), Earth Immortal 64, Heaven Immortal 99. Most of the time is
  filling the base: 26, 31 and 61 days in those three realms.
- 28 of 30 runs end at Heaven Immortal's peak, held by its lord, Warden of the Shore: 6,951 fights,
  2 won. With realm gear and path arts alone, the bot cannot pass it. A real player brings refined
  gear, the Body Road, treasures and beasts, which the bot does not; whether a real build passes is
  Phase 3's builds check, and it comes first there.
- Earth Immortal asks for your own Dao: about 22 hours (up to 37) of raising a second Dao to Unity.
  The bot's first Dao is often one with no pairing (Darkness), so it has to raise two; nothing in the
  game tells a player beforehand which Daos pair. A Phase 2 guidance candidate.
- The Earth Immortal lord (The Thing That Waits Above) is beaten after about 15 tries.
- Per run the bot was handed about 215 warding talismans, 45 to 50 each of the storm and heart pills,
  and 34 Tribulation Lotus Pills. That making time is not in the hours above.

**The Warden fight, tested (2026-12-06).** From seed 1's checkpoint at Heaven Immortal (peak stage,
pill toxicity cleared), 10 fights per build, in the real combat engine:

| Build | Damage a second | Health | Won | Warden's health left when lost |
|---|---|---|---|---|
| Realm gear (the bot) | 5.4 M | 226 M | 0 of 10 | 87% |
| + Flawless gear | 6.5 M | 238 M | 0 of 10 | 84% |
| + refined +9 | 8.6 M | 264 M | 0 of 10 | 78% |
| + Golden Body (Body Road 8) | 9.3 M | 305 M | 0 of 10 | 69% |
| + soul at Primordial Spirit | 9.5 M | 333 M | 0 of 10 | 69% |
| + Heavenly treasures in every slot | 11.3 M | 343 M | 0 of 10 | 58% |
| Earth Immortal lord, realm gear only (for comparison) | | 67 M | 0 of 10 | 29% |

- The Warden has 2.2 billion health and hits for about 3.5 M a second. Every build dies in 70 to 90
  seconds; the best would need about 200 seconds of its damage. So the gap is about **2.4 times the
  damage** of a well-built cultivator, or that much more staying power.
- Healing holds at half health until pill toxicity reaches its limit, about 20 pills in; after that
  auto-heal stops. In the climb the bot also arrived with toxicity already over the limit from its
  breakthrough pills, so it had no healing at all.
- Why this lord and not the last: from Earth to Heaven Immortal the lord's health grows 4.3 times
  (realm curve times 25% lord growth), but a cultivator's attack only about 2.2 times, because
  Heaven Immortal has no gear tier of its own (Jade Immortal gear covers ranks 9 and 10). With every
  layer above, the bot's damage against the Warden only matches bare realm gear against the Earth
  Immortal lord.
- Not tried: beasts, Dao abilities and the Unity mastery bonus, combat pills and buffs, a named
  weapon, other paths. Loading the four highest-level sword arts cut damage to a fifth, so the bot's
  art choice matters a lot (worth its own look in the builds check).
- The comment on `lordGrowth` (src/data/combat.ts) says the lords were sized against Heavenly Ranking
  players standing 3 to 14 times a lord's power. Whether real players at Heaven Immortal pass the
  Warden is the open question: their builds would answer it. Changing any number waits for that.

**Real players against the Warden (live saves, 2026-12-06, read-only, blocked accounts left out).**
The Warden is not a wall for real players; the bot is the weak one.

- Saves at Heaven Immortal: 26, of which 16 have killed the Warden. At the next realm 15 of 17 have
  (the other two went past by another way). 14 Earth Immortals have killed it before reaching its
  realm (kills carry over between lives, so some are reborn players). Of 13 at Heaven Immortal's
  peak, 4 have not beaten it yet.
- Ranking builds at Heaven Immortal (19): attack 17.6 M / 46 M / 99 M (quarter, middle, three
  quarters), health 633 M (middle), physical defence 6.7 M, crit chance 100%, crit damage 1.64x, a
  blow every 0.91 s. The bot's best build: attack 12 M, health 343 M, defence 6.6 M, crit 60%, a blow
  every 2.06 s.
- Worked out as attack x crit / interval, a middle player deals about 11 times the bot's damage, and
  the lowest quarter about 4 times. The Warden needs about 2.4 times the bot's. **Most of the gap is
  attack speed and crit**, which the bot never builds, not raw attack.
- So the 28 of 30 runs stopped at Heaven Immortal in the played climb are the bot's limit, not the
  game's. Before Phase 1's numbers past Great Ascension mean anything, the bot needs a real fighter's
  build: attack speed and crit to the ranking's lower quarter at least. Nothing in the game changes.

**The bot fixed: it raises its Daos (2026-12-06).** Where the gap really was:

- Every player at Heaven Immortal holds nearly every Dao at its ninth level (median 575 Dao levels in
  all; first-life players at realms 9 to 11 have 544). The bot had two Daos at 9 and the rest at 0:
  it only ever meditated. Supreme arts are not it (half of these players belt none), nor gear (they
  wear Mythic Jade Immortal gear, refined +9 to +15).
- The Daos carry the speed and crit: Wind, Space, Spacetime, Chaos and the Bow give attack speed;
  Metal, Destruction, the Moon and the Saber give crit. The same bot with every Dao at 9: attack 29 M,
  crit 92%, a blow every 1.00 s, health 677 M. Players: 46 M (all paths; sword users 20 M), 100%,
  0.91 s, 633 M. So the bot with its Daos raised is a real player's build.
- Raising them costs time. From the Heaven Immortal checkpoint, contemplating alone takes about 900
  game hours to reach the players' 550 levels (some levels wait for True Immortal).
- The change (src/engine/balance/sim.ts, `workDaos`): whenever a breakthrough is held at a full base
  (a lord, epochs, healing an injury), the prepared bot contemplates its Daos, the lowest first,
  instead of sitting in meditation. Beaten by a lord, it raises its Daos for a day of game time and
  tries again. That time counts on the wall.
- From the checkpoint (3 seeds, 130 days): the Warden fell after about 22 days of this (25 fights
  lost first), the True Immortal lord fell at the first try, and the runs reached Golden Immortal.
  A player spreads that Dao work over the whole climb, so in the bot's run it all lands at the Warden.

**The climb again, with the fixed bot (30 seeds, 200 game days, 2026-12-06).** Every run now passes
the Warden; 18 end at True Immortal's later stages and 12 in Golden Immortal. Median day each realm
was reached: Great Ascension 40, Earth Immortal 68, Heaven Immortal 105, True Immortal 166, Golden
Immortal 194 (12 runs). The walls (named by the realm the lord stands before):

- The Warden of the Shore (before True Immortal): 23.7 days at a full base (90% within 29), about 25
  lost fights a run, then won by all 30. This is where the bot does its Dao work, which players
  spread over the whole climb, so it overstates the wall a player feels.
- The Thing That Waits Above (before Heaven Immortal): 2.6 days, 85 of 115 fights lost.
- The Ninth Cauldron (before Earth Immortal): won at the first try in every run; the 22 h there is
  the own Dao, taken and raised at the same time.
- The Marshal of the Jade Court (before Golden Immortal): won at the first try (13 runs).
- Handed rather than made, per run: 317 warding talismans, 170 Dao Enlightenment Teas, about 50 each
  of Thunder-Warding and Heart-Calming Pills, 46 of each tribulation talisman, 37 Tribulation Lotus
  Pills. Making those is still not in the hours.

**Phase 1 finished (2026-12-06).** Every stretch is now measured. **Played** means the bot played it
in the real engine (30 seeds unless said). **Projected** means worked out from the game's data, not
played. **Simulated** means one seed from a made-up save. Reports: `docs/IDLE-PACING-REPORT.md`
(first life), `docs/IDLE-PACING-REBIRTH.md` and `docs/IDLE-PACING-OLDAGE.md` (second life),
`docs/BODY_ROAD_REPORT.md`, `docs/SOUL_ROAD_REPORT.md`, `docs/EPOCH_WAIT_REPORT.md`.

*Hours per stretch, first life (played, median).* Day each realm was reached: Core Formation 3.4 h,
Nascent Soul 27 h, Spirit Severing 2.6 days, Void Refinement 8.5, Body Integration 20.9, Great
Ascension 40.2, Earth Immortal 68, Heaven Immortal 105, True Immortal 166, Golden Immortal 194 (12 of
30 runs inside 200 days).

*Second life (played).* Ended by choice at True Immortal (30 seeds) and spending the imprints:
Earth Immortal on day 33, True Immortal on day 60, Immortal King on day 118, Immortal Emperor on day
140 (21 of 30 runs inside 150 days). That is about 2.7 times the first life's pace. Ended by old age
(10 seeds): the same, seed for seed. Old age pays 20% fewer imprints (1,319 against 1,649), but both
are enough to buy every perk level the bot wants, so the penalty costs nothing after this first life.

*Failed breakthroughs (played, the bot's deviations a run).* First life: median 12 (7 to 26). Second
life: median 17 (7 to 26), from more realms climbed. No realm stopped a run by failing; the walls
below are all requirements, not luck.

*Made or bought (projected, `scripts/making.ts`).* A first life is handed about 317 warding
talismans, 170 Dao Enlightenment Teas, about 50 each of Thunder-Warding and Heart-Calming Pills, 46
of each tribulation talisman and 37 Tribulation Lotus Pills. Making all of it is about 12 hours of
work at base speed (15 hours in a second life, which climbs further). Levelling the five professions
it needs (Alchemy 96, Herb Gathering 95, Mining 86, Talisman Crafting 80, Spirit Woodcutting 63) is
about 7.9 days, once. No recipe makes about 56 Second-Tier and 8 Fourth-Tier Beast Cores, 10 Severed
Spirit Shards and 5 Hundred-Year Jade Ginseng, so those are hunted or bought. **Supplies are not a
wall**: about 8 days of profession work, spread over 166 days of climb.

*Body and Soul roads (projected, set beside the played first life).* Tempering, its supplies and the
soul sittings take the same action slot as meditation, so they add to the climb:

| Qi realm | Bot's time in it (played) | Body road | Soul road (Deep) | Added |
|---|---|---|---|---|
| Qi Refining and Foundation | 3.1 h | 4.0 h | | +129% |
| Core Formation | 23 h | 4.5 h | 1.5 h | +26% |
| Nascent Soul | 36 h | 6.5 h | 4.6 h | +31% |
| Spirit Severing | 5.7 days | 13.3 h | 13.7 h | +20% |
| Void Refinement | 12.3 days | 27.6 h | | +9% |
| Body Integration | 18.9 days | 41.0 h | 41.0 h | +18% |
| Great Ascension | 26.6 days | | 54.7 h | +9% |
| Earth Immortal | 35.7 days | 64.5 h | | +8% |
| Heaven Immortal | 64.2 days | | 82.0 h | +5% |
| True Immortal | 35.2 days | 96.5 h | | +11% |

Both roads through True Immortal come to about 455 hours (19 days), about a tenth on top of the
climb. They fit in one life. The first two body realms take longer than their qi realms, but those
are an hour or two each. Each body king falls one qi realm after its own up to Marrow Washing;
from Golden Body on it takes two realms (three for Saint and Dao Body).

*Late epochs (simulated, one seed, Dao Ancestor).* The bot cannot reach Dao Ancestor in 200 days, so
the epoch report stands in. With an epoch 36 hours from whole, staying and playing makes it whole in
26 hours, against 36 for idling. Reincarnating banks 2,598 imprints but leaves you at Nascent Soul.

*The three biggest walls (played, first life).*

1. **The Warden of the Shore, before True Immortal: 23.7 days** at a full base, about 25 fights
   lost, then won in every run. Most of this is the bot doing all its Dao work there. A player
   spreads that work over the whole climb, so this overstates the wall a player feels. Phase 2 should
   still tell players the Warden wants their Daos raised.
2. **The Thing That Waits Above, before Heaven Immortal: 2.6 days**, 85 of 115 fights lost.
3. **Your own Dao, before Earth Immortal: 22 hours**, taken and raised while the Ninth Cauldron is
   fought (the Cauldron falls at the first try).

In the second life the walls shrink to hours. The largest is the Immortal Emperor's lord (The Vein
That Died: 6 hours median, 44 hours for the slowest tenth, 15 of 37 fights lost).

*Found on the way, for Phase 4 (what survives a rebirth).* Kill counts carry into the next life
(`legacy.ts`, `stats: old.stats`), and the lord requirement checks them
(`systems/cultivation.ts`, `kill_<lord>`). So a lord beaten once is never asked for again: in the
second life the bot never fought the Ninth Cauldron, the Thing That Waits Above or the Warden. That
was not intended (the breakthrough's own comment says "in this life"). **Fixed 2026-12-06, the
owner's call: ask again each life.** A lord's fall is now kept in this life's `lordNods` (`by: 'fight'`),
which a new life starts empty. An older save keeps a lord of its present realm it has already
beaten. The second-life numbers above were measured before the fix, so they are faster than a
player's now: rerun `IDLE-PACING-REBIRTH` to see the lords' cost again.

Done when: `docs/IDLE-PACING-REPORT.md` exists with played numbers for every stretch, and the walls
are named with their cause.

## Phase 2: guidance where a player gets stuck

Each item below gets checked against Phase 1 first; build only those Phase 1 shows to matter.

- **First preparation.** Before Foundation peak, one small goal that teaches gathering or buying an
  ingredient, making or finding a pill, and coming back to the breakthrough panel. The Routes report's
  23.5 h (meditation only) against 3.5 h (prepared) at Core Formation is the gap it closes.
- **Every source of a breakthrough pill.** The pill hint now says when a brew is ready. It should also
  name the other routes, each with its own requirement: for the Void Crossing Pill, Alchemy 82, the
  Spirit Severing auction lot, and later merchant stock. Say plainly which pills are optional
  (the Void Crossing Pill adds 12%) and which are gates.
- **Soul page.** Show the first remnant source the player can actually reach (not the best hunting
  ground), the Still against Deep choice, and the reserve at which it falls back. Measure a player
  without an Essence farm.
- **Body page.** Before a queued session stops, show the next meal, bath or material it will run out
  of. Check the Unbroken Frame clue as the bug batch left it before touching it again.
- **Storms and fail streaks.** Compare preparation used and hours to the next attempt, at light,
  ordinary and heavy preparation, at Spirit Severing, Earth Immortal and after Dao Ancestor. Keep
  failed cultivation, a failed storm and a Heart Demon apart in what the player is told.
- **Late epochs.** Make an epoch's progress visible from the main goal view, with the wall-clock
  time kept apart from what the player can add. Test the first time step after rebirth and the
  "finished" notice.

**Phase 2 done (2026-12-06).** Each item checked against Phase 1, then built or set aside:

- **First preparation: built.** Before the first storm a cultivator ever faces (Core Formation's),
  once the base is nearly or wholly ready and no warding talisman is held, the top-bar goal reads
  "Before your first storm: carry Lightning Warding Talismans" and its Go opens where they are
  sold. One held, or a storm survived in any life, and it never shows again. Why: meditation alone
  took 23.5 h to Core Formation against 3.5 h prepared, and reached Nascent Soul in none of 30 runs
  (Routes report, played). `systems/goals.ts` (`firstPreparation`), `goals.test.ts`.
- **Every source of a breakthrough pill: built.** Under the pill hint, a folded "Other ways to a
  … Pill" lists every source but the furnace (market, sect treasury, dungeon, drop, merchant,
  auction), each with what it asks of you now and a Go where you can use it, and says plainly that
  the pill is optional (no breakthrough pill is a gate). The merchant line no longer says "his" for
  Granny Shen. `CultivationPage.tsx` (`PillOtherWays`), `e2e/breakthrough-pill-hint.spec.ts`.
- **Soul page: built.** With no Essence above the reserve, a line names the nearest Essence source
  you can reach now (not the richest), with a Go. Still against Deep and the reserve were already
  shown. A player without an Essence farm sits Still at 40% pace: Awakened Soul 11.4 h against the
  bot's 36 h in Nascent Soul (projected, 32% added, against 13% Deep). `SoulPage.tsx`
  (`EssenceSource`), `e2e/soul-essence-source.spec.ts`.
- **Body page: built.** Short of supplies, the page names the one that runs out first, after how
  many sessions, and the nearest place to get more, with a Go. Supplies take longer than tempering
  for most of the road (Body Road report). The Unbroken Frame clue is in the bug batch's worktree,
  not here: left until that merges. `BodyRoad.tsx` (`RunsOutFirst`), `e2e/body-runs-out.spec.ts`.
- **Storms and fail streaks: not needed.** The Tribulation report already plays light, ordinary and
  heavy preparation at every realm, and what a failure costs (Spirit Severing 11.7 h to try again,
  Earth Immortal 13.7 h, past Dao Ancestor 18-20 h). Phase 1 saw no run held by a storm (failed
  breakthroughs a median 12 a life, played). A failed breakthrough, a failed storm and a Heart Demon
  already log different words and are counted apart (`noteFailure`).
- **Late epochs: built (the goal); the rest to Phase 4.** A breakthrough held by the universe now
  says in the goal whether an epoch is taking shape, whole and waiting for its choice, or ready to
  begin, with the wall-clock time until it is whole at its own pace (the works shape more, and are
  not counted in it). Phase 1 cannot reach Dao Ancestor in 200 days, so this is not measured played.
  The first step after rebirth is in Phase 4's test. `systems/universe.ts` (`epochSecondsLeft`),
  `goals.ts`, `goals.test.ts`.

Tests: `npx vitest run src/engine/goals.test.ts` 6/6; `npm run a11y -- e2e/breakthrough-pill-hint.spec.ts
e2e/soul-essence-source.spec.ts e2e/body-runs-out.spec.ts`, desktop 5/5 and phone 3/3 on the new cases.

Done when: each item is either built with its focused test, or noted in this file as not needed,
with the Phase 1 number that says so.

## Phase 3: the system checks

One scenario each, run with the real engine. Each produces a short finding; a fix only where the
finding shows a player losing time or being misled.

| System | Scenario | What to look for |
|---|---|---|
| Offline and the Away report (`src/engine/away.ts`, `awayQueue.ts`) | The same session online and offline: idle, manual and automatic; waiting; a queue moving on; midnight; death of old age during catch-up; reload right after return; a stash running out | Exact counters agree (not the luck rolls). "Why it stopped" and how to resume sit above the story. |
| Queue and shared stock (`standing.ts`, `standingOrder.ts`, `queueProjection.ts`) | One bank wanted by crafting, auto-heal, food, Body and Soul work, puppets and a standing order | Which of them respect reservations, who gets stock first, and whether the page says so. |
| Combat and builds | Three realistic builds at each checkpoint: an idle hunt, a same-realm lord, the Arena Ward, a dungeon | Time, deaths, pills used, counters landed. Pick one strong path and one neglected one to look at, not a retune of every art. |
| Crafting and materials | Ward supplies, the Void Crossing Pill, a Soul remnant, a high-tier core, an endgame craft | Every requirement, alternate source, time and price; scheduled or random supply kept apart from sure supply; low-realm ingredients still needed late. |
| Beasts and treasures | One egg from hatch to evolution; the egg The Beast That Waits returns; a treasure climbing several ranks | Eggs, essence, feed and farming needs stay visible; the collection reads right after rebirth. |
| Sects, clans, companions, disciples | Join a sect, earn a rank, take a disciple, finish a timed order, then be reborn | Real gains against the rebirth ledger; the next rank's benefit shown; a clear next step on return. |
| Story, opportunities, Codex | A choice that opens a follow-up; one declined or expired; a replay | The journal points to someone or somewhere reachable now; a replay pays nothing twice; help returns you to the craft or breakthrough you left. |
| Collections | Manuals, found races, named roots, beasts, festival keepsakes | The same three questions the achievements now answer: what is missing, can I still get it, where do I go. |
| Saves and the cloud (`src/platform/sync*.ts`, `backups.ts`) | Old saves opened and saved, a cancelled restore, a save with no cloud, the same cultivator offline on one device while another moves on | The conflict preview shows realm, named roots, races, carried perks and collections. Keep the current "ask when both changed"; no automatic merge. |
| Phones | A blocked breakthrough to its ingredient source and back; typing a quantity; moving a queued job; a carry-forward choice | Focus and state come back on the merged build at 375 px; a real iPhone when the owner has one to hand. |

Done when: `docs/archive/IDLE-SYSTEMS-AUDIT.md` holds one finding per row, and each fix it calls for is in
Phase 5's list.

## Phase 4: what survives a rebirth

One test save holding items, skills, a queued craft, a finished Route, a companion, a named beast, an
epoch under way and one waiting, and all six carried perks used. Cloned for a voluntary rebirth and
one from old age. A focused test (beside `src/engine/carry.test.ts`) checks:

| Data | The rule |
|---|---|
| Achievements, titles, Imprints, Codex, Routes | Kept once; the new life still has its own Route rewards. |
| Daos | Understanding kept; abilities depend on the new life. |
| Skills, recipes, manuals | Held levels against remembered catch-up and Hands Kept; each recipe and manual exception by its own rule. |
| Universe | An epoch under way carries on; a new one waits for its realm; the waiting choice shown right before and after. |
| Companions, beasts, disciples, home | The reset, and each exception; a returned egg kept apart from the last life's beasts. |
| Named roots, Heavenly treasures | Found and held kept apart; nothing recorded twice; old saves upgraded. (Named roots after their merge.) |

Done when: the test passes for both rebirths, and anything it shows wrong is fixed or listed for Phase 5.

**Done (2026-12-06).** `src/engine/rebirthSurvives.test.ts`: one life at realm 20 with all of the above,
turned by choice and by old age through `endLife`, `reincarnate` and `createCharacter`, then saved and
loaded. 17 cases, all pass for both. What it found (**played**, in the engine):

- Every row of the table holds. Achievements, title, imprints (credited once, at death), Codex and the
  Route's found and first-finished marks are kept; the new life has the Route's past-life benefit and
  not its finishing reward until it finishes it again. Daos are remembered and wake to their level once
  the realm holds them. Hands Kept brings alchemy back at half (level 20 of 40); other skills start at 0
  with Muscle Memory's catch-up; lost recipes and manuals are kept once. The epoch under way keeps
  shaping at realm 0 and its shape can be chosen there; the next epoch and the second universe wait
  for their realm. Beasts, disciples and the queue are gone; the chosen beast comes back as one egg at
  the wild's middle blood, settling in the kept pen once. Named roots and Heavenly treasures found are
  kept apart from what was held, and finding them again records nothing. A 162 save is upgraded once.
- The lord fix holds: a lord beaten in the last life is asked for again, and the kill counts stay.
- Nothing was wrong enough to fix in this phase. Two things go to Phase 5 (below).

## Phase 5: fixes and goals (the audit's step 4)

From Phase 4 (each an owner call, not a bug in the table's rules):

1. **Player settings are lost every life.** Junk marks, locked items, standing answers, queue routines,
   restock rules, goals, auto-buffs and gear sets all reset at rebirth (`rebirthState` starts from a
   fresh state and keeps only favourites of these). Favourites were kept for the same complaint (Legion,
   2026-11-29). The lock list is the worst: it guards against selling by a slip, by plain item id, and
   is gone in the next life. Suggest keeping junk, locked and standing answers; routines, restock and
   goals too (their jobs wait until they open); gear sets not (their gear is gone).
2. **Eternal Vow keeps everyone you met.** With a bond-10 partner, the next life keeps the whole
   `companions.met` list, so friends need not be met again; without it, nobody is kept. The rebirth list
   says companions met are lost and only the partner returns. Either keep only the partner, or say so.

The fixes Phases 1 to 4 call for, smallest first, each with its focused test. New goals only for a
gap seen in play, then measured again with the same Phase 1 runs, so it is clear what each change
bought.

**From Phase 3** (`docs/archive/IDLE-SYSTEMS-AUDIT.md`, 2026-12-06), smallest first:

1. **Partly done in Phase 2** (the rounds line; `He next brings one` and `his stall` remain). Merchant lines in the Codex use each merchant's own pronoun (Granny Shen is "she"), in
   `codex.ts` (`carries it on his rounds`, `He next brings one`, `buy it in his stall`). Row 4.
2. Label supply honestly: a region's native herbs and the auction pool as chance; a travelling
   merchant as scheduled (sure, with its next visit), not chance. Row 4.
3. The Ward's stance: start on Guard, or say beside Press that the junior falls most often there
   (Press lost 7 of 10 for the unraised bot below Earth Immortal; Guard won 30 of 30). Check over more seeds before any
   retune. Row 3.
4. The sect promotion box says what the next rank gives (stipend, sect bonus), not only what it asks.
   Row 6.
5. The rebirth ledger names the sect that will remember you and what it gives back (20% of the
   contribution, once). Row 6.
6. At the day's turn, pay daily tasks that are finished and unclaimed (every reward is fixed), and
   during a catch-up turn the day at midnight, so work after it counts for the new day. Row 1.
7. Keep the away report until it is read (in the save or session storage), so a reload right after
   returning does not lose it. Row 1.
8. The Techniques page names where each unfound manual comes from (`itemSources` of its scroll, 53 of
   54 have sources), with a Go button; the same Go for Codex beasts and races. Row 8.
9. The item card's Go (`ItemConnections`) sets the way back, as the breakthrough panel and queue do;
   and coming back by "Back to your plan" puts the focus on the panel left, not the page. Rows 7, 10.
10. `usableSources` judges a gathering land (`r.natives`) by whether your realm may go there, so the
    breakthrough panel's Go never picks a land that would kill you (from Spirit Severing it sent the
    player to The Void Margin for the Void Crossing Pill's iron). Rows 4, 10.
11. Show the egg that waits: on the Beasts page and the rebirth screen, "your <kind> waits for a beast
    pen with a free incubator". Row 5.
12. The evolve needs say what raises purity (the beast's own line cores, or tier cores, and how many
    from where it stands). Row 5.
13. The default activity and the forged-body and road sessions keep what the queue has set aside
    (`setAside`), and the Body page says when a material is waiting for a queued craft. Row 2.
14. The conflict screen shows each copy's life, imprints, named roots, races, carried perks and
    collection counts, and keeps the copy not chosen as a backup before replacing it. Keep "ask when
    both changed"; no merge. Row 9.
15. Say where Daos decide a fight: on a lost lord or dungeon run, name the Dao levels still open to the
    realm (they turned the Earth Immortal lord from 0 of 5 to 5 of 5). Ties to Phase 2's Warden note.
    Row 3.
16. Builds still to measure: one strong and one neglected weapon path, each from a save built for it
    (the checkpoints carry sword gear only). Row 3.

**Phase 5 progress (2026-12-06).** Done, each with a focused test:

- #10 Go skips a land your realm cannot reach (`usableSources`, "The land wants ...").
- #1 and #2: merchant lines name the merchant, no pronoun; gathering lands, the auction, glints and
  dungeon seals say "a chance"; a merchant is a timetable, not a chance.
- #4 the sect promotion box says what the next rank gives (stipend, bonus multiplier); #5 the rebirth
  ledger names the sect that remembers you and what it gives back.
- #13 (Body part): Body Road and forged-body sessions never spend what a queued craft still needs, and
  "Missing X" says when it is set aside for a queued craft. Still open: a default activity that is a
  craft (smelting, brewing) can still spend another queued craft's inputs.
- #6 yesterday's finished tasks are paid as the day turns, and the day turns at midnight inside an
  absence; #7 the away report is kept in the tab (session storage, an hour) until read.
- #9 Go from a Storage Ring or Codex item sets the way back to that item's card.
- #15 a lost lord or dungeon names how many Dao levels the realm still allows.
- #11 the waiting egg is said on the Beasts page, in the rebirth ledger and on the first day of the
  life; #12 the purity need says how many line cores or Fourth-Tier cores it takes.

Then (same day):

- #3 the Ward over 30 checkpoint seeds, three tries each, the bot as it arrives: Core Formation, press
  won 10 of 90 (the junior fell in 80), guard 38 of 90; Void Refinement, press 2 of 90, guard 89 of 90;
  Earth Immortal, press 87, guard 90. Guard is never worse, so the Ward now starts on Guard and says
  beside Press that it is for a fighter well ahead. No numbers changed.
- #8 an unfound manual names where its scroll comes from (the nearest usable source, Go, the way back).
- #14 the conflict screen shows each copy's life, imprints, Imprint Tree perks, named roots, races,
  achievements and Codex items, warns when one copy is a life further on, and keeps the copy not
  chosen in Earlier copies before replacing it.
- #16: see "Paths measured" below.

Owner's calls (2026-12-06), built: a new life keeps junk and locked marks, standing answers, queue
routines, restock rules, goals and auto-buffs (gear sets go with their gear; the rebirth list says so);
Eternal Vow brings back only the partner, as the rebirth screen said. Tested in rebirthSurvives.test.ts.

Then, "fix the rest" (same day):

- #13 finished: a craft waiting its turn keeps what it still needs from the crafts queued behind it
  ("Spirit Grass is set aside for Minor Healing Pill, which waits its turn"). A craft that makes something
  the waiting one uses may still spend it, and a craft held only by this rule keeps nothing back, so two
  jobs never hold each other. queueAudit.test.ts (fails without the change), queue tests 64/64.
- World bosses: the first three (Dragon-Turtle, Flame Serpent, Frost Phoenix) were tuned against a test
  fighter with no weapon; the bot has carried a sword since 2026-12-05 (main c860051), and with it they
  gave 5.5-7% an assault where every later boss gives about 2% (the owner's choice of 2026-11-14):
  Silver in one assault, Gold in three. Vitality 40k/45k/130k is now 100k/145k/390k, about 2.2% each.
  A live boss rescales its health, so no save change. worldBossesBeyond 25/25 (3 failed on main).
- Path outliers: Formation (x0.68 in a hunt) is weak in hunts by design (combat.ts: "the boss path", its
  attack trimmed so it leads bosses by under a tenth). Shan (x0.77) is inside the spread. Kuilei (x1.55)
  is the one outlier left: a cut takes power from players who chose it, so it waits for the owner.

Kuilei: left as it is (owner, 2026-12-06). Phase 5 is finished.

**Paths measured (#16, 2026-12-06).** The fairness report's hunt ranks Kuilei strongest (×1.53 of the
median path) and Gun and Quan weakest (×0.62). Each was then built for itself (`gearUp`: its own
weapon, the realm's robe and treasure, its own arts) on 10 checkpoint seeds at the realm's last stage,
the sword beside them, the bot's Daos as it arrived. Lord: the realm's weakest, one try, 10 minutes.
Hunt: the realm's toughest ordinary beast, 10 minutes.

| Realm | Jian (sword) | Kuilei (puppets) | Gun (staff) | Quan (fist) |
|---|---|---|---|---|
| Core Formation: lord / hunt kills | 10 of 10 / 3.3 | 10 / 4.1 | 10 / 1.0 | 10 / 1.3 |
| Void Refinement | 10 / 8.2 | 10 / 8.8 | 10 / 4.1 | 10 / 4.6 |
| Earth Immortal | 10 / 9.1 | 10 / 10.2 | **1 of 10** / 4.2 | **1 of 10** / 4.4 |

Gun and Quan kill about half as fast as the sword at every realm, and at Earth Immortal lose the lord
(The Throne of Bones) 9 times in 10 where the sword and puppets win every time. Nobody died. This is a
balance call for the owner (raise the two paths, or leave them as harder roads and say so on the Paths
page); nothing was changed.

**Then, "Strengthen them" (same day): the paths were not weak, the bot's belt was.** The bot (`gearUp`)
belted the last four arts a path opens. The staff's and the fist's manual arts are mostly guards, a
stance and mending (Bamboo in the Wind, Stone Bridge Guardian Art, Bronze Bell Body Art, Jade Marrow
Washing), so it fought with three defensive arts and one attack. Belted with attacks they already have,
they kill near the sword's pace. The bot now swaps a guard, stance or mending art for the latest attack
the realm allows; a belt of attacks already (the sword's at every realm past Qi Refining) is untouched.
No art or path numbers changed.

| Realm | Jian | Kuilei | Gun | Quan |
|---|---|---|---|---|
| Core Formation: lord / hunt kills | 10 of 10 / 3.3 | 10 / 5.4 | 10 / 2.4 | 10 / 3.2 |
| Void Refinement | 10 / 8.2 | 10 / 10.0 | 10 / 7.0 | 10 / 8.9 |
| Earth Immortal | 10 / 9.1 | 10 / 11.8 | **10 of 10** / 8.0 | **10 of 10** / 10.4 |

Fairness ranking (hunt, against the median path) after: Gun ×0.91, Quan ×1.21, neither died; lowest are
now Formation ×0.68 and Shan ×0.77, strongest still Kuilei ×1.55. Gun stays a little slower than the
sword, the price of the staff's health and shield, which fits a guarding path.

## Order and size

Phase 1 comes first; everything else reads its numbers. Phases 3 and 4 can run beside Phase 2.
Rough size: Phase 1, two sessions; Phase 2, one to two; Phase 3, one per two rows; Phase 4, one;
Phase 5 depends on what is found.
