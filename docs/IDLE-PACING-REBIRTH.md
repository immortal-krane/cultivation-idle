# Idle Pacing Report (the idle audit, phase 1)

> **Generated file.** Produced by `npm run idlepacing`. Do not edit by hand. Plan: docs/IDLE-AUDIT-PLAN.md.

**Played**: the prepared bot plays a second life, after ending the first at the checkpoint `scripts/.checkpoints/seed-1-realm-11.json` (by choice) and spending its imprints for 150 game days on 30 seeds (1 to 30), in 5-second steps. Simulated in 71 min.

What it does: realm gear at each realm, meditation on the best route, each breakthrough as soon as the base is full, a Dao worked when a realm asks for one. From Earth Immortal on it also takes a Dao of its own (the pair of Daos nearest Unity), raises it, and fights the weakest lord of its realm. It never fights for fun, gathers or crafts.

**Given, not played**: the breakthrough pills, tribulation supplies and Dao catalysts. The bot is handed them at each attempt. The last table counts them: a real player has to make or buy every one, and that time is not in these hours.

## When each realm is reached

| Realm | Reached by | Day reached (median) | 10% to 90% | Time in the realm (median) |
|---|---|---|---|---|
| Qi Refining | 30 of 30 | 0.2 h | 0.2 h to 0.3 h | 0.7 h |
| Foundation Establishment | 30 of 30 | 0.9 h | 0.9 h to 1.2 h | 1.4 h |
| Core Formation | 30 of 30 | 2.4 h | 2.1 h to 3.1 h | 13.7 h |
| Nascent Soul | 30 of 30 | 16.4 h | 14.6 h to 21.2 h | 22.9 h |
| Spirit Severing | 30 of 30 | 40.1 h | 35.8 h to 46.0 h | 2.9 days |
| Void Refinement | 30 of 30 | 4.6 days | 4.0 days to 6.2 days | 6.3 days |
| Body Integration | 30 of 30 | 11.4 days | 9.4 days to 13.1 days | 9.3 days |
| Great Ascension | 30 of 30 | 20.5 days | 17.4 days to 23.6 days | 12.3 days |
| Earth Immortal | 30 of 30 | 33.0 days | 29.6 days to 37.0 days | 12.1 days |
| Heaven Immortal | 30 of 30 | 45.1 days | 41.2 days to 51.8 days | 15.7 days |
| True Immortal | 30 of 30 | 60.5 days | 55.5 days to 68.7 days | 16.4 days |
| Golden Immortal | 30 of 30 | 77.0 days | 71.7 days to 85.7 days | 20.4 days |
| Immortal Lord | 30 of 30 | 97.3 days | 88.9 days to 107.4 days | 21.3 days |
| Immortal King | 30 of 30 | 118.5 days | 109.5 days to 129.4 days | 24.1 days |
| Immortal Emperor | 21 of 30 | 139.5 days | 133.2 days to 146.7 days | still there |
| Immortal Venerate | 0 of 30 | | | |

## The walls

Hours a run sat at a full base with its breakthrough held by something else, summed over the run; a lord fight counts against its lord. Two walls of one realm can hold at the same time (working your own Dao while the lord is still unbeaten), so they overlap. Only runs that met the wall are counted.

| Realm: what held it | Runs that met it | Hours held (median) | 90% of runs within |
|---|---|---|---|
| Immortal Emperor: A lord of your realm | 24 of 30 | 5.8 h | 44.0 h |
| Immortal Lord: A lord of your realm | 30 of 30 | 0.6 h | 21.6 h |
| Immortal Emperor: Your own Dao | 24 of 30 | 0.6 h | 0.9 h |
| Immortal King: A lord of your realm | 30 of 30 | 0.6 h | 1.3 h |
| Immortal King: Your own Dao | 30 of 30 | 0.3 h | 1.0 h |
| Golden Immortal: A lord of your realm | 30 of 30 | 0.3 h | 1.4 h |
| Immortal Lord: Your own Dao | 30 of 30 | 0.2 h | 0.9 h |
| Golden Immortal: Your own Dao | 30 of 30 | 0.2 h | 1.3 h |
| True Immortal: Your own Dao | 30 of 30 | 0.2 h | 0.7 h |
| Earth Immortal: Your own Dao | 30 of 30 | 0.0 h | 0.3 h |
| Heaven Immortal: Your own Dao | 30 of 30 | 0.0 h | 0.3 h |

**The three biggest**: Immortal Emperor: A lord of your realm (5.8 h); Immortal Lord: A lord of your realm (0.6 h); Immortal Emperor: Your own Dao (0.6 h).

## Lords and your own Dao

- Lord fights started (median per run): 4; lost: 0. Most in one run: 8 fights, 4 lost.

| Lord | Realm | Fights (all runs) | Lost | Won |
|---|---|---|---|---|
| Marshal of the Jade Court | True Immortal | 30 | 0 | 30 |
| The Prefect | Golden Immortal | 35 | 5 | 30 |
| The Undefeated | Immortal Lord | 30 | 0 | 30 |
| The Vein That Died | Immortal King | 37 | 15 | 22 |

- Own Dao at the end: Dao of Endless Spring L7 (24), Dao of Endless Spring L6 (6).

## Given, not made

What the bot was handed over the run, per run (median), and the work to make it (**projected**, not played: scripts/making.ts). Making is at base speed, every input gathered, no skill speed or double hauls, so a real player is faster. Levelling is each profession from nothing to the level its recipes ask, on its best work, once for the whole life.

| Item | Per run (median) | Making it (projected) |
|---|---|---|
| Lightning Warding Talisman | 521 | 7.7 h |
| Thunder-Warding Pill | 65 | 1.0 h |
| Heart-Calming Pill | 65 | 1.0 h |
| Heaven-Sheltering Talisman | 59 | 1.6 h |
| Heart-Mirror Talisman | 59 | 1.7 h |
| Clear Mind Pill | 52 | 0.4 h |
| Tribulation Lotus Pill | 51 | 1.5 h |
| Spirit Severing Pill | 4 | 0.1 h |
| Void Crossing Pill | 4 | 0.1 h |
| Soul Condensation Pill | 3 | 0.1 h |
| Golden Core Condensing Pill | 2 | 0.0 h |
| Foundation Establishment Pill | 1 | 0.0 h |
| Dao Enlightenment Tea | 0 | 0.0 h |

- Making all of it: about 15.2 h of work in a life (projected).
- Professions it asks for, levelled once (projected): Alchemy 96 (26.1 h), Herb Gathering 95 (2.6 days), Mining 86 (32.3 h), Talisman Crafting 80 (2.7 days), Spirit Woodcutting 63 (4.0 h); 7.9 days in all.
- Not made by any recipe, so hunted or bought: 5 Hundred-Year Jade Ginseng, 70 Second-Tier Beast Core, 7 Fourth-Tier Beast Core, 8 Severed Spirit Shard.

## Where each run ended

- Seed 1: Immortal Emperor, Late Stage, reached at 149.0 days. meditate · accumulate 0% · turbulence 1 · deviations 17 · Dao Heart 50 · buffs: none · Dao: water L9 (0%); wood L9 (0%)
- Seed 2: Immortal Emperor, Early Stage, reached at 146.0 days. meditate · accumulate 0% · turbulence 1 · deviations 22 · Dao Heart 50 · buffs: none · Dao: water L9 (0%); wood L9 (0%)
- Seed 3: Immortal Emperor, Late Stage, reached at 143.0 days. meditate · accumulate 0% · turbulence 1 · deviations 18 · Dao Heart 50 · buffs: none · Dao: water L9 (0%); wood L9 (0%)
- Seed 4: Immortal Emperor, Late Stage, reached at 144.9 days. meditate · accumulate 0% · turbulence 1 · deviations 24 · Dao Heart 50 · buffs: none · Dao: water L9 (0%); wood L9 (0%)
- Seed 5: Immortal Emperor, Late Stage, reached at 149.9 days. meditate · accumulate 0% · turbulence 1 · deviations 19 · Dao Heart 50 · buffs: none · Dao: water L9 (0%); wood L9 (0%)
- Seed 6: Immortal Emperor, Middle Stage, reached at 145.1 days. meditate · accumulate 0% · turbulence 1 · deviations 19 · Dao Heart 50 · buffs: none · Dao: water L9 (0%); wood L9 (0%)
- Seed 7: Immortal King, Peak Stage, reached at 144.1 days. meditate · accumulate 0% · turbulence 0 · deviations 19 · Dao Heart 50 · buffs: none · Dao: water L9 (0%); wood L9 (0%)
- Seed 8: Immortal Emperor, Late Stage, reached at 144.4 days. meditate · accumulate 0% · turbulence 1 · deviations 11 · Dao Heart 50 · buffs: none · Dao: water L9 (0%); wood L9 (0%)
- Seed 9: Immortal King, Peak Stage, reached at 141.6 days. contemplate · stabilize 100% · turbulence 0 · deviations 16 · Dao Heart 50 · buffs: none · Dao: water L9 (0%); wood L9 (0%)
- Seed 10: Immortal King, Peak Stage, reached at 144.5 days. meditate · accumulate 0% · turbulence 2 · deviations 23 · Dao Heart 50 · buffs: none · Dao: water L9 (0%); wood L9 (0%)
- Seed 11: Immortal Emperor, Middle Stage, reached at 146.1 days. meditate · accumulate 0% · turbulence 1 · deviations 19 · Dao Heart 50 · buffs: none · Dao: water L9 (0%); wood L9 (0%)
- Seed 12: Immortal Emperor, Late Stage, reached at 149.4 days. meditate · accumulate 0% · turbulence 1 · deviations 24 · Dao Heart 50 · buffs: none · Dao: water L9 (0%); wood L9 (0%)
- Seed 13: Immortal Emperor, Middle Stage, reached at 149.4 days. meditate · accumulate 0% · turbulence 1 · deviations 13 · Dao Heart 50 · buffs: none · Dao: water L9 (0%); wood L9 (0%)
- Seed 14: Immortal Emperor, Peak Stage, reached at 149.6 days. meditate · accumulate 0% · turbulence 2 · deviations 11 · Dao Heart 55 · buffs: none · Dao: water L9 (0%); wood L9 (0%)
- Seed 15: Immortal Emperor, Early Stage, reached at 148.2 days. meditate · accumulate 0% · turbulence 1 · deviations 14 · Dao Heart 50 · buffs: none · Dao: water L9 (0%); wood L9 (0%)
- Seed 16: Immortal King, Peak Stage, reached at 144.0 days. meditate · accumulate 0% · turbulence 0 · deviations 18 · Dao Heart 50 · buffs: none · Dao: water L9 (0%); wood L9 (0%)
- Seed 17: Immortal King, Peak Stage, reached at 141.1 days. contemplate · stabilize 100% · turbulence 0 · deviations 7 · Dao Heart 50 · buffs: none · Dao: water L9 (0%); wood L9 (0%)
- Seed 18: Immortal Emperor, Late Stage, reached at 143.4 days. meditate · accumulate 0% · turbulence 0 · deviations 12 · Dao Heart 50 · buffs: none · Dao: water L9 (0%); wood L9 (0%)
- Seed 19: Immortal Emperor, Late Stage, reached at 148.4 days. meditate · accumulate 0% · turbulence 1 · deviations 11 · Dao Heart 50 · buffs: none · Dao: water L9 (0%); wood L9 (0%)
- Seed 20: Immortal Emperor, Late Stage, reached at 149.1 days. meditate · accumulate 0% · turbulence 0 · deviations 12 · Dao Heart 50 · buffs: none · Dao: water L9 (0%); wood L9 (0%)
- Seed 21: Immortal King, Peak Stage, reached at 139.6 days. meditate · accumulate 0% · turbulence 2 · deviations 9 · Dao Heart 53 · buffs: none · Dao: water L9 (0%); wood L9 (0%)
- Seed 22: Immortal King, Late Stage, reached at 149.5 days. meditate · accumulate 0% · turbulence 1 · deviations 12 · Dao Heart 50 · buffs: none · Dao: water L9 (0%); wood L9 (0%)
- Seed 23: Immortal Emperor, Early Stage, reached at 146.7 days. meditate · accumulate 0% · turbulence 0 · deviations 26 · Dao Heart 50 · buffs: none · Dao: water L9 (0%); wood L9 (0%)
- Seed 24: Immortal Emperor, Early Stage, reached at 147.5 days. meditate · accumulate 0% · turbulence 0 · deviations 9 · Dao Heart 50 · buffs: none · Dao: water L9 (0%); wood L9 (0%)
- Seed 25: Immortal King, Middle Stage, reached at 144.9 days. meditate · accumulate 0% · turbulence 1 · deviations 20 · Dao Heart 50 · buffs: none · Dao: water L9 (0%); wood L9 (0%)
- Seed 26: Immortal Emperor, Middle Stage, reached at 147.2 days. meditate · accumulate 0% · turbulence 1 · deviations 21 · Dao Heart 50 · buffs: none · Dao: water L9 (0%); wood L9 (0%)
- Seed 27: Immortal Emperor, Early Stage, reached at 146.1 days. meditate · accumulate 0% · turbulence 1 · deviations 20 · Dao Heart 50 · buffs: none · Dao: water L9 (0%); wood L9 (0%)
- Seed 28: Immortal Emperor, Late Stage, reached at 144.1 days. meditate · accumulate 0% · turbulence 1 · deviations 17 · Dao Heart 50 · buffs: none · Dao: water L9 (0%); wood L9 (0%)
- Seed 29: Immortal King, Peak Stage, reached at 144.8 days. meditate · accumulate 0% · turbulence 2 · deviations 19 · Dao Heart 50 · buffs: none · Dao: water L9 (0%); wood L9 (0%)
- Seed 30: Immortal Emperor, Peak Stage, reached at 149.2 days. meditate · accumulate 0% · turbulence 2 · deviations 10 · Dao Heart 50 · buffs: none · Dao: water L9 (0%); wood L9 (0%)
