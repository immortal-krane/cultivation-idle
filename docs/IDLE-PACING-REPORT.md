# Idle Pacing Report (the idle audit, phase 1)

> **Generated file.** Produced by `npm run idlepacing`. Do not edit by hand. Plan: docs/IDLE-AUDIT-PLAN.md.

**Played**: the prepared bot plays on from the checkpoint `scripts/.checkpoints/seed-1-realm-10.json` for 130 game days on 3 seeds (1 to 3), in 5-second steps. Simulated in 9 min.

What it does: realm gear at each realm, meditation on the best route, each breakthrough as soon as the base is full, a Dao worked when a realm asks for one. From Earth Immortal on it also takes a Dao of its own (the pair of Daos nearest Unity), raises it, and fights the weakest lord of its realm. It never fights for fun, gathers or crafts.

**Given, not played**: the breakthrough pills, tribulation supplies and Dao catalysts. The bot is handed them at each attempt. The last table counts them: a real player has to make or buy every one, and that time is not in these hours.

## When each realm is reached

| Realm | Reached by | Day reached (median) | 10% to 90% | Time in the realm (median) |
|---|---|---|---|---|
| Qi Refining | 0 of 3 | | | |

## The walls

Hours a run sat at a full base with its breakthrough held by something else, summed over the run; a lord fight counts against its lord. Two walls of one realm can hold at the same time (working your own Dao while the lord is still unbeaten), so they overlap. Only runs that met the wall are counted.

| Realm: what held it | Runs that met it | Hours held (median) | 90% of runs within |
|---|---|---|---|
| True Immortal: A lord of your realm | 3 of 3 | 22.0 days | 23.7 days |
| True Immortal: Your own Dao | 3 of 3 | 0.2 h | 1.7 h |
| Golden Immortal: A lord of your realm | 3 of 3 | 0.1 h | 0.9 h |
| Golden Immortal: Your own Dao | 3 of 3 | 0.0 h | 0.8 h |

**The three biggest**: True Immortal: A lord of your realm (22.0 days); True Immortal: Your own Dao (0.2 h); Golden Immortal: A lord of your realm (0.1 h).

## Lords and your own Dao

- Lord fights started (median per run): 27; lost: 25. Most in one run: 29 fights, 27 lost.

| Lord | Realm | Fights (all runs) | Lost | Won |
|---|---|---|---|---|
| Warden of the Shore | Heaven Immortal | 77 | 74 | 3 |
| Marshal of the Jade Court | True Immortal | 3 | 0 | 3 |

- Own Dao at the end: Dao of Endless Spring L4 (3).

## Given, not made

What the bot was handed over the run, per run (median). Each is time a player spends making or buying it.

| Item | Per run (median) |
|---|---|
| Dao Enlightenment Tea | 168 |
| Lightning Warding Talisman | 111 |
| Clear Mind Pill | 12 |
| Thunder-Warding Pill | 12 |
| Heaven-Sheltering Talisman | 12 |
| Tribulation Lotus Pill | 12 |
| Heart-Calming Pill | 12 |
| Heart-Mirror Talisman | 12 |

## Where each run ended

- Seed 1: Golden Immortal, Middle Stage, reached at 125.8 days. meditate · accumulate 0% · turbulence 0 · deviations 17 · Dao Heart 50 · buffs: none · Dao: water L9 (0%); wood L9 (0%)
- Seed 2: Golden Immortal, Middle Stage, reached at 124.1 days. meditate · accumulate 0% · turbulence 1 · deviations 17 · Dao Heart 50 · buffs: none · Dao: water L9 (0%); wood L9 (0%)
- Seed 3: Golden Immortal, Middle Stage, reached at 127.1 days. meditate · accumulate 0% · turbulence 1 · deviations 19 · Dao Heart 50 · buffs: none · Dao: water L9 (0%); wood L9 (0%)
