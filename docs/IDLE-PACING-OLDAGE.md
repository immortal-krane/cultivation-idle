# Idle Pacing Report (the idle audit, phase 1)

> **Generated file.** Produced by `npm run idlepacing`. Do not edit by hand. Plan: docs/IDLE-AUDIT-PLAN.md.

**Played**: the prepared bot plays a second life, after ending the first at the checkpoint `scripts/.checkpoints/seed-1-realm-11.json` (of old age) and spending its imprints for 150 game days on 10 seeds (1 to 10), in 5-second steps. Simulated in 26 min.

What it does: realm gear at each realm, meditation on the best route, each breakthrough as soon as the base is full, a Dao worked when a realm asks for one. From Earth Immortal on it also takes a Dao of its own (the pair of Daos nearest Unity), raises it, and fights the weakest lord of its realm. It never fights for fun, gathers or crafts.

**Given, not played**: the breakthrough pills, tribulation supplies and Dao catalysts. The bot is handed them at each attempt. The last table counts them: a real player has to make or buy every one, and that time is not in these hours.

## When each realm is reached

| Realm | Reached by | Day reached (median) | 10% to 90% | Time in the realm (median) |
|---|---|---|---|---|
| Qi Refining | 10 of 10 | 0.2 h | 0.2 h to 0.3 h | 0.8 h |
| Foundation Establishment | 10 of 10 | 1.0 h | 0.9 h to 1.4 h | 1.4 h |
| Core Formation | 10 of 10 | 2.4 h | 2.2 h to 3.9 h | 15.4 h |
| Nascent Soul | 10 of 10 | 17.6 h | 14.7 h to 23.1 h | 25.5 h |
| Spirit Severing | 10 of 10 | 42.1 h | 37.1 h to 2.5 days | 2.9 days |
| Void Refinement | 10 of 10 | 4.6 days | 4.0 days to 5.5 days | 6.7 days |
| Body Integration | 10 of 10 | 11.4 days | 9.5 days to 14.2 days | 9.4 days |
| Great Ascension | 10 of 10 | 20.5 days | 17.5 days to 24.8 days | 12.8 days |
| Earth Immortal | 10 of 10 | 33.0 days | 29.4 days to 37.0 days | 11.9 days |
| Heaven Immortal | 10 of 10 | 44.9 days | 41.2 days to 49.2 days | 14.9 days |
| True Immortal | 10 of 10 | 59.0 days | 54.9 days to 66.6 days | 16.4 days |
| Golden Immortal | 10 of 10 | 75.4 days | 71.8 days to 82.4 days | 20.1 days |
| Immortal Lord | 10 of 10 | 96.2 days | 88.9 days to 103.2 days | 23.3 days |
| Immortal King | 10 of 10 | 117.0 days | 108.8 days to 128.2 days | 25.1 days |
| Immortal Emperor | 7 of 10 | 139.0 days | 133.2 days to 146.0 days | still there |
| Immortal Venerate | 0 of 10 | | | |

## The walls

Hours a run sat at a full base with its breakthrough held by something else, summed over the run; a lord fight counts against its lord. Two walls of one realm can hold at the same time (working your own Dao while the lord is still unbeaten), so they overlap. Only runs that met the wall are counted.

| Realm: what held it | Runs that met it | Hours held (median) | 90% of runs within |
|---|---|---|---|
| Immortal Emperor: A lord of your realm | 8 of 10 | 22.0 h | 44.9 h |
| Immortal Lord: A lord of your realm | 10 of 10 | 1.1 h | 43.0 h |
| Immortal Emperor: Your own Dao | 8 of 10 | 0.6 h | 1.6 h |
| Immortal King: A lord of your realm | 10 of 10 | 0.6 h | 4.6 h |
| Golden Immortal: A lord of your realm | 10 of 10 | 0.5 h | 0.5 h |
| Golden Immortal: Your own Dao | 10 of 10 | 0.4 h | 0.4 h |
| Immortal King: Your own Dao | 10 of 10 | 0.3 h | 4.3 h |
| Immortal Lord: Your own Dao | 10 of 10 | 0.2 h | 1.0 h |
| Earth Immortal: Your own Dao | 10 of 10 | 0.0 h | 0.5 h |
| Heaven Immortal: Your own Dao | 10 of 10 | 0.0 h | 0.5 h |
| True Immortal: Your own Dao | 10 of 10 | 0.0 h | 0.7 h |

**The three biggest**: Immortal Emperor: A lord of your realm (22.0 h); Immortal Lord: A lord of your realm (1.1 h); Immortal Emperor: Your own Dao (0.6 h).

## Lords and your own Dao

- Lord fights started (median per run): 5; lost: 1. Most in one run: 8 fights, 4 lost.

| Lord | Realm | Fights (all runs) | Lost | Won |
|---|---|---|---|---|
| Marshal of the Jade Court | True Immortal | 10 | 0 | 10 |
| The Prefect | Golden Immortal | 15 | 5 | 10 |
| The Undefeated | Immortal Lord | 10 | 0 | 10 |
| The Vein That Died | Immortal King | 14 | 7 | 7 |

- Own Dao at the end: Dao of Endless Spring L7 (8), Dao of Endless Spring L6 (2).

## Given, not made

What the bot was handed over the run, per run (median), and the work to make it (**projected**, not played: scripts/making.ts). Making is at base speed, every input gathered, no skill speed or double hauls, so a real player is faster. Levelling is each profession from nothing to the level its recipes ask, on its best work, once for the whole life.

| Item | Per run (median) | Making it (projected) |
|---|---|---|
| Lightning Warding Talisman | 521 | 7.7 h |
| Thunder-Warding Pill | 67 | 1.0 h |
| Heart-Calming Pill | 67 | 1.0 h |
| Heaven-Sheltering Talisman | 61 | 1.6 h |
| Heart-Mirror Talisman | 61 | 1.7 h |
| Clear Mind Pill | 54 | 0.5 h |
| Tribulation Lotus Pill | 53 | 1.6 h |
| Dao Enlightenment Tea | 8 | 0.1 h |
| Spirit Severing Pill | 6 | 0.2 h |
| Void Crossing Pill | 4 | 0.1 h |
| Soul Condensation Pill | 3 | 0.1 h |
| Foundation Establishment Pill | 2 | 0.0 h |
| Golden Core Condensing Pill | 2 | 0.0 h |

- Making all of it: about 15.6 h of work in a life (projected).
- Professions it asks for, levelled once (projected): Alchemy 96 (26.1 h), Herb Gathering 95 (2.6 days), Mining 86 (32.3 h), Talisman Crafting 80 (2.7 days), Spirit Woodcutting 63 (4.0 h); 7.9 days in all.
- Not made by any recipe, so hunted or bought: 6 Hundred-Year Jade Ginseng, 73 Second-Tier Beast Core, 9 Fourth-Tier Beast Core, 8 Severed Spirit Shard.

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
