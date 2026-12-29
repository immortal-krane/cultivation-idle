# The set for World-e4

Gathered by prep-code, 29 December 2026. Order: `set-4.txt`, 36 patches, top to bottom. Made against `6d2a910c`, tried again on `ba2e97c1`: **the kit and `kit-quiet` are in since `15b4d9d6`, so begin at the second line.**

**Closed 29 December, 14:40: all of it is in since `09bf8d7e`.** Others added five to `set-4.txt` after this page was written: `kunlun-hung-walk`, `bare-stones`, `dry-mine-stones`, `wings-with-bodies`, `glow-caps`; each has its own note. All 41 were compared with the tip: every one is there. `untouched-flowers` is for World-e5. What follows is as it was written before.

**Proven:** all of them go on that tip in this order and compile outside Unity (game, editor and pack: 0 errors; the land plans still read as JSON). **Not proven:** nothing here has run in the game, and no land has been built with it.

## Before the patches (done with `15b4d9d6`)

`python <main>/unity/out/handover/world-overhaul/prep/kit-d2/eleventh/fifth/take.py <this checkout> --write`, then the patches, then import the ten new kit pieces and `ribSands`. Without it eight lands build, but say NOT IN THE KIT.

## Code: only a pack

| Patch | Off | Look at | Needs beside it |
| --- | --- | --- | --- |
| `kit-quiet` | the old model and row | `ribSands` near by and from the beach | `take.py`, import |
| `e4-checks` | checks only | the table in its note | its saves; a throwaway account |
| `seat-at-the-sage` | `-nosageseat` | `-only sageseat` | the check is in `e4-checks`; nothing else (the ring of mats is left out of the lands, see `land2-README`) |
| `tour-uses-pages` | without `-use` nothing changes | one land first | a readied account |
| `set-down-near-side-ways` | `-nodecks` | the three places in its note | |
| `clever-beast-has-room` | `-noclever` | `last-clever` | |
| `e4-lives-played` | checks only | `lifeend` and `nextlife` will fail, and rightly | accounts from `test-lives.cjs` |
| `e4-by-the-way` | `-noteastands` | `bouts`, `bytheway`, `strange` | |
| `e4-day-walked` | check only | `-only daywalked`, 15 minutes | |
| `e4-leaves-in-a-gale` | `-tightleaves` | `-only gale` | shader import |
| `e4-low-mist` | `-nolowmist` | `-only lowmist`; over 0.1 ms: leave it out | shader import |
| `e4-open-forge` | `-noopenforge` | `-only openforge`, arms and hammer | |
| `e4-qi-signs` | `-samemotes` | `-only qishapes` | shader import; the look is a proposal for the owner |
| `room-lamps-off-the-wall` | `-lampsbywalls` | `-only roomlamps` | the check is in `e4-checks` |

`promptlook` in `e4-checks` will fail as well: a message takes the place of the one before it. That is the game, not the check.

## Lands: all sixteen are to be built again

| Patch | Lands | Look at in the report |
| --- | --- | --- |
| `doors-of-the-new-places` | all: houses of new places count as homes | "with no way home" |
| `one-more-long-look` | Soul Valley | one number more under "found by each look" |
| `moth-market-keeps-its-hours` | Venom Jungle | nobody there at noon; 16 without a door (a reckoning) |
| `two-houses-at-pickers-row` | Fallen Battlefield | "a house" twice; needs `doors-of-the-new-places` |
| `land2-code` and one `land2-` for each land | all sixteen | `land2-README.md`; "set down last of all" with no NO ROOM |
| `isles-without-the-pirates` | Thousand Isles | no pirates' rock or village at 8410/-2838 |

`land2-code` goes on before any land. **Willowmere and Cloudpiercer are the trial**, as the expansion decided. Then those with a row of their own: Southern Wilds, Ember Wastes, Mirage Sands, Ghostlight Fens, Red Dust, Frostpeak, Leviathan Coast. Then Venom Jungle, Soul Valley, Kunlun, Azure, Blackwind, Fallen Battlefield, Thousand Isles.

If time runs short, a land not built again stays as in World-e3 and nothing breaks: then leave its `land2-` out. Venom Jungle, Soul Valley, Red Dust and the Fallen Battlefield come first of the rest, for they have people without a door.

`isles-without-the-pirates` does what the expansion had decided: an empty village is not shown before the owner has read its words. With a yes, take this one patch off and build the Isles again.

## Not in this set

- The five of 28 December that wait for the owner, `NOT-IN-YET.md`. `rival-with-your-own-look` and `land-venomJungle-pools-HELD` still go on, but are held.
- Every other patch in this folder: in already, changed since, or replaced.
- **What comes later than 15:00 on 29 December goes into World-e5.**
