# Idle Pacing Report (the idle audit, phase 1)

> **Generated file.** Produced by `npm run idlepacing`. Do not edit by hand. Plan: docs/IDLE-AUDIT-PLAN.md.

**Played**: the prepared bot plays a first life from a new character for 200 game days on 30 seeds (1 to 30), in 5-second steps. Simulated in 105 min.

What it does: realm gear at each realm, meditation on the best route, each breakthrough as soon as the base is full, a Dao worked when a realm asks for one. From Earth Immortal on it also takes a Dao of its own (the pair of Daos nearest Unity), raises it, and fights the weakest lord of its realm. It never fights for fun, gathers or crafts.

**Given, not played**: the breakthrough pills, tribulation supplies and Dao catalysts. The bot is handed them at each attempt. The last table counts them: a real player has to make or buy every one, and that time is not in these hours.

## When each realm is reached

| Realm | Reached by | Day reached (median) | 10% to 90% | Time in the realm (median) |
|---|---|---|---|---|
| Qi Refining | 30 of 30 | 0.2 h | 0.2 h to 0.3 h | 0.8 h |
| Foundation Establishment | 30 of 30 | 1.1 h | 1.1 h to 1.2 h | 2.3 h |
| Core Formation | 30 of 30 | 3.4 h | 3.0 h to 4.6 h | 23.0 h |
| Nascent Soul | 30 of 30 | 26.7 h | 22.6 h to 30.4 h | 35.7 h |
| Spirit Severing | 30 of 30 | 2.6 days | 2.2 days to 3.5 days | 5.7 days |
| Void Refinement | 30 of 30 | 8.5 days | 7.0 days to 10.7 days | 12.3 days |
| Body Integration | 30 of 30 | 20.9 days | 17.3 days to 24.3 days | 18.9 days |
| Great Ascension | 30 of 30 | 40.2 days | 33.3 days to 48.2 days | 26.6 days |
| Earth Immortal | 30 of 30 | 68.0 days | 55.9 days to 73.9 days | 35.7 days |
| Heaven Immortal | 30 of 30 | 105.2 days | 86.8 days to 115.3 days | 64.2 days |
| True Immortal | 30 of 30 | 165.7 days | 144.2 days to 184.8 days | 35.2 days |
| Golden Immortal | 12 of 30 | 193.8 days | 168.4 days to 197.7 days | still there |
| Immortal Lord | 0 of 30 | | | |

## The walls

Hours a run sat at a full base with its breakthrough held by something else, summed over the run; a lord fight counts against its lord. Two walls of one realm can hold at the same time (working your own Dao while the lord is still unbeaten), so they overlap. Only runs that met the wall are counted.

| Realm: what held it | Runs that met it | Hours held (median) | 90% of runs within |
|---|---|---|---|
| True Immortal: A lord of your realm | 30 of 30 | 23.7 days | 29.0 days |
| Heaven Immortal: A lord of your realm | 30 of 30 | 2.6 days | 5.3 days |
| Earth Immortal: A lord of your realm | 30 of 30 | 22.3 h | 41.0 h |
| Earth Immortal: Your own Dao | 30 of 30 | 22.2 h | 40.9 h |
| Golden Immortal: Your own Dao | 10 of 30 | 0.2 h | 0.6 h |
| True Immortal: Your own Dao | 30 of 30 | 0.2 h | 0.7 h |
| Heaven Immortal: Your own Dao | 30 of 30 | 0.2 h | 0.4 h |
| Golden Immortal: A lord of your realm | 13 of 30 | 0.1 h | 0.7 h |

**The three biggest**: True Immortal: A lord of your realm (23.7 days); Heaven Immortal: A lord of your realm (2.6 days); Earth Immortal: A lord of your realm (22.3 h).

## Lords and your own Dao

- Lord fights started (median per run): 34; lost: 31. Most in one run: 40 fights, 37 lost.

| Lord | Realm | Fights (all runs) | Lost | Won |
|---|---|---|---|---|
| The Ninth Cauldron | Great Ascension | 30 | 0 | 30 |
| The Thing That Waits Above | Earth Immortal | 115 | 85 | 30 |
| Warden of the Shore | Heaven Immortal | 775 | 745 | 30 |
| Marshal of the Jade Court | True Immortal | 13 | 0 | 13 |

- Own Dao at the end: Dao of Endless Spring L3 (18), Dao of Endless Spring L4 (7), Dao of the Heaven-Splitting Edge L4 (3), Dao of the Heaven-Splitting Edge L3 (2).

## Given, not made

What the bot was handed over the run, per run (median), and the work to make it (**projected**, not played: scripts/making.ts). Making is at base speed, every input gathered, no skill speed or double hauls, so a real player is faster. Levelling is each profession from nothing to the level its recipes ask, on its best work, once for the whole life.

| Item | Per run (median) | Making it (projected) |
|---|---|---|
| Lightning Warding Talisman | 317 | 4.7 h |
| Dao Enlightenment Tea | 170 | 1.7 h |
| Thunder-Warding Pill | 51 | 0.8 h |
| Heart-Calming Pill | 50 | 0.8 h |
| Heaven-Sheltering Talisman | 46 | 1.2 h |
| Heart-Mirror Talisman | 46 | 1.3 h |
| Clear Mind Pill | 38 | 0.3 h |
| Tribulation Lotus Pill | 37 | 1.1 h |
| Void Crossing Pill | 5 | 0.1 h |
| Soul Condensation Pill | 4 | 0.2 h |
| Spirit Severing Pill | 4 | 0.1 h |
| Golden Core Condensing Pill | 2 | 0.0 h |
| Foundation Establishment Pill | 1 | 0.0 h |

- Making all of it: about 12.3 h of work in a life (projected).
- Professions it asks for, levelled once (projected): Alchemy 96 (26.1 h), Herb Gathering 95 (2.6 days), Mining 86 (32.3 h), Talisman Crafting 80 (2.7 days), Spirit Woodcutting 63 (4.0 h); 7.9 days in all.
- Not made by any recipe, so hunted or bought: 5 Hundred-Year Jade Ginseng, 56 Second-Tier Beast Core, 8 Fourth-Tier Beast Core, 10 Severed Spirit Shard.

## Where each run ended

- Seed 1: True Immortal, Peak Stage, reached at 192.1 days. meditate · accumulate 0% · turbulence 0 · deviations 8 · Dao Heart 50 · buffs: none · Dao: water L9 (0%); wood L9 (0%)
- Seed 2: Golden Immortal, Middle Stage, reached at 199.7 days. meditate · accumulate 0% · turbulence 1 · deviations 12 · Dao Heart 50 · buffs: none · Dao: water L9 (0%); wood L9 (0%)
- Seed 3: Golden Immortal, Early Stage, reached at 197.7 days. meditate · accumulate 0% · turbulence 1 · deviations 24 · Dao Heart 50 · buffs: none · Dao: water L9 (0%); wood L9 (0%)
- Seed 4: True Immortal, Peak Stage, reached at 199.0 days. meditate · accumulate 0% · turbulence 0 · deviations 19 · Dao Heart 50 · buffs: none · Dao: water L9 (0%); wood L9 (0%)
- Seed 5: Golden Immortal, Early Stage, reached at 193.8 days. meditate · accumulate 0% · turbulence 1 · deviations 11 · Dao Heart 50 · buffs: none · Dao: water L9 (0%); wood L9 (0%)
- Seed 6: Golden Immortal, Peak Stage, reached at 193.4 days. meditate · accumulate 0% · turbulence 2 · deviations 14 · Dao Heart 50 · buffs: none · Dao: water L9 (0%); wood L9 (0%)
- Seed 7: True Immortal, Peak Stage, reached at 195.3 days. meditate · accumulate 0% · turbulence 0 · deviations 24 · Dao Heart 50 · buffs: none · Dao: wind L9 (0%); lightning L9 (0%)
- Seed 8: Golden Immortal, Late Stage, reached at 195.2 days. meditate · accumulate 0% · turbulence 2 · deviations 7 · Dao Heart 50 · buffs: none · Dao: water L9 (0%); wood L9 (0%)
- Seed 9: True Immortal, Peak Stage, reached at 194.7 days. meditate · accumulate 0% · turbulence 0 · deviations 17 · Dao Heart 50 · buffs: none · Dao: water L9 (0%); wood L9 (0%)
- Seed 10: True Immortal, Peak Stage, reached at 193.8 days. meditate · accumulate 0% · turbulence 2 · deviations 26 · Dao Heart 50 · buffs: none · Dao: water L9 (0%); wood L9 (0%)
- Seed 11: Golden Immortal, Peak Stage, reached at 194.1 days. meditate · accumulate 0% · turbulence 2 · deviations 24 · Dao Heart 50 · buffs: none · Dao: wind L9 (0%); lightning L9 (0%)
- Seed 12: True Immortal, Late Stage, reached at 194.3 days. meditate · accumulate 0% · turbulence 2 · deviations 11 · Dao Heart 50 · buffs: none · Dao: water L9 (0%); wood L9 (0%)
- Seed 13: Golden Immortal, Early Stage, reached at 197.3 days. meditate · accumulate 0% · turbulence 1 · deviations 12 · Dao Heart 50 · buffs: none · Dao: water L9 (0%); wood L9 (0%)
- Seed 14: True Immortal, Peak Stage, reached at 191.9 days. meditate · accumulate 0% · turbulence 2 · deviations 18 · Dao Heart 50 · buffs: none · Dao: lightning L9 (0%); cloud L9 (0%)
- Seed 15: True Immortal, Early Stage, reached at 195.7 days. meditate · accumulate 0% · turbulence 1 · deviations 12 · Dao Heart 50 · buffs: none · Dao: water L9 (0%); wood L9 (0%)
- Seed 16: Golden Immortal, Early Stage, reached at 199.0 days. meditate · accumulate 0% · turbulence 1 · deviations 16 · Dao Heart 50 · buffs: none · Dao: wind L9 (0%); lightning L9 (0%)
- Seed 17: True Immortal, Peak Stage, reached at 190.5 days. meditate · accumulate 0% · turbulence 0 · deviations 8 · Dao Heart 50 · buffs: none · Dao: water L9 (0%); wood L9 (0%)
- Seed 18: Golden Immortal, Early Stage, reached at 194.2 days. meditate · accumulate 0% · turbulence 1 · deviations 12 · Dao Heart 50 · buffs: none · Dao: water L9 (0%); wood L9 (0%)
- Seed 19: True Immortal, Peak Stage, reached at 199.2 days. meditate · accumulate 0% · turbulence 2 · deviations 10 · Dao Heart 50 · buffs: none · Dao: water L9 (0%); wood L9 (0%)
- Seed 20: True Immortal, Peak Stage, reached at 198.5 days. meditate · accumulate 0% · turbulence 2 · deviations 15 · Dao Heart 50 · buffs: none · Dao: fire L9 (0%); water L9 (0%)
- Seed 21: True Immortal, Late Stage, reached at 199.8 days. meditate · accumulate 0% · turbulence 2 · deviations 16 · Dao Heart 50 · buffs: none · Dao: water L9 (0%); wood L9 (0%)
- Seed 22: True Immortal, Peak Stage, reached at 186.2 days. meditate · accumulate 0% · turbulence 2 · deviations 9 · Dao Heart 50 · buffs: none · Dao: water L9 (0%); wood L9 (0%)
- Seed 23: Golden Immortal, Early Stage, reached at 196.5 days. meditate · accumulate 0% · turbulence 0 · deviations 13 · Dao Heart 50 · buffs: none · Dao: lightning L9 (0%); cloud L9 (0%)
- Seed 24: Golden Immortal, Peak Stage, reached at 192.4 days. meditate · accumulate 0% · turbulence 0 · deviations 14 · Dao Heart 50 · buffs: none · Dao: fire L9 (0%); water L9 (0%)
- Seed 25: True Immortal, Late Stage, reached at 192.0 days. meditate · accumulate 0% · turbulence 2 · deviations 7 · Dao Heart 50 · buffs: none · Dao: water L9 (0%); wood L9 (0%)
- Seed 26: True Immortal, Late Stage, reached at 192.0 days. meditate · accumulate 0% · turbulence 2 · deviations 9 · Dao Heart 50 · buffs: none · Dao: water L9 (0%); wood L9 (0%)
- Seed 27: True Immortal, Peak Stage, reached at 189.1 days. meditate · accumulate 0% · turbulence 2 · deviations 9 · Dao Heart 50 · buffs: none · Dao: water L9 (0%); wood L9 (0%)
- Seed 28: True Immortal, Peak Stage, reached at 188.3 days. meditate · accumulate 0% · turbulence 2 · deviations 21 · Dao Heart 50 · buffs: none · Dao: water L9 (0%); wood L9 (0%)
- Seed 29: True Immortal, Middle Stage, reached at 196.7 days. meditate · accumulate 0% · turbulence 1 · deviations 8 · Dao Heart 50 · buffs: none · Dao: water L9 (0%); wood L9 (0%)
- Seed 30: Golden Immortal, Late Stage, reached at 192.1 days. meditate · accumulate 0% · turbulence 2 · deviations 9 · Dao Heart 50 · buffs: none · Dao: water L9 (0%); wood L9 (0%)
