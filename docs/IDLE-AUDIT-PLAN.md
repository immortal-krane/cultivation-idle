# Idle audit: the plan for what is left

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

Still to do in Phase 1: the bot making or buying its own supplies (so their time counts); the Body
and Soul roads (it walks neither); a rebirth and a late epoch stretch, started from the checkpoints.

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

Done when: `docs/IDLE-SYSTEMS-AUDIT.md` holds one finding per row, and each fix it calls for is in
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

## Phase 5: fixes and goals (the audit's step 4)

The fixes Phases 1 to 4 call for, smallest first, each with its focused test. New goals only for a
gap seen in play, then measured again with the same Phase 1 runs, so it is clear what each change
bought.

## Order and size

Phase 1 comes first; everything else reads its numbers. Phases 3 and 4 can run beside Phase 2.
Rough size: Phase 1, two sessions; Phase 2, one to two; Phase 3, one per two rows; Phase 4, one;
Phase 5 depends on what is found.
