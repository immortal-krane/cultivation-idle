# Fights 6: kinds that fight in different ways

**A proposal. The owner has not said yes, so it goes into no pack.** Cut 24 December on the files with the animals in (`819ba8a9`); patch 2 cut again 25 December on `6d77a315`, with C2b in. The page for the owner is [for-the-owner.md](for-the-owner.md).

| File | What it is |
| --- | --- |
| `1-kinds.patch` | the ways of fighting. Client only: no engine change, nothing in the save |
| `2-terrors-habits.patch` | the terrors do what their pages say. Goes on after 1; leave it out and 1 stands alone. Changes the engine, so it needs `sync-shared` |
| `damage.mjs`, `damage.txt`, `without.txt` | damage a minute before and after, and the same run without the patch |

## How it works

- The engine keeps saying how often a kind strikes and what a blow takes. From the start of one blow to the start of the next is that same time, whatever the way.
- What changes is how a blow is told, whom it meets, and what the beast does until the next. All of it is one table in `HerdWays.cs`.
- A blow is a **ring** round the beast (go out of it) or a **lane** on the ground (step to one side). The lane is laid when the beast draws back and does not turn after you.
- At most two of a ground's four draw back at once. One that waits its turn gets the wait back before its next blow. Still exactly four to a ground.

## (a) The ways

| Way | What you see coming | What you do about it |
| --- | --- | --- |
| **charge** | It goes off about 3 m, turns and lowers its head. A lane runs through you and past. 0.65 s, then it runs at 11 m/s. | Step to the side; backing off does not help. It then has to turn about: strike then. Stay on it and some blows are the old short one. |
| **circle** | It walks round you between blows, within reach of your blade, and darts in. The old ring, 0.55 s. | Turn with it, or strike it as it passes. In a pack two come at a time: step out past the two. |
| **quick** | A small ring that fills in 0.42 s, 1.3 m from its side. | One pace back is enough, but at once. |
| **snap** | A short lane before its jaws, tongue or tail, 2.8 m past its nose, 0.7 s. It begins from 2 m off. | Go to its flank. Straight back is not enough. |
| **heavy** | A wide ring, 2.3 m, that fills slowly: 0.85 s. | Get right out, or step aside late. Its next blow is as far off as before, so there is time to strike. |
| **pass** | A spirit swells and a lane runs through you. 0.65 s. It drifts through and out behind you. | Step to the side and turn round: it is behind you now. |
| **swoop** | A bird draws off, rises, and a long lane runs past you. 0.6 s. | Step to the side. It is slow to come about. |
| **duel** | A person paces slowly round you, facing you. The old ring, 0.55 s. | As now, with an opponent who does not stand still. |

A terror has a second way for every third blow.

| Kind | Way | One blow every |
| --- | --- | --- |
| **azureFoothills** | | |
| Spirit Rabbit | quick | 2.6 s |
| Grey Foothill Wolf | circle | 2.4 s |
| Green Scale Serpent | quick | 2.2 s |
| Iron-back Boar | charge | 2.8 s |
| Rogue Cultivator | duel | 2.4 s |
| Moonshadow Wolf King (king) | circle | 2.6 s |
| **blackwindMarsh** | | |
| Venomous Marsh Toad | snap | 2.6 s |
| Blackwind Python | quick | 2.8 s |
| Corpse Silk Spider | circle | 2.4 s |
| Blood Moon Disciple | duel | 2.2 s |
| Blackwater Crocodile King (king) | snap | 3 s |
| **emberWastes** | | |
| Ember Scorpion | snap | 2.4 s |
| Flame Spirit Wisp | pass | 2 s |
| Scorch Iron Golem | heavy | 3.2 s |
| Ashen Wanderer | duel | 2.3 s |
| Blazing Salamander King (king) | snap | 2.8 s |
| **frostpeak** | | |
| Frostfang Wolf | circle | 2.2 s |
| Thunder Roc | swoop | 2.2 s |
| Ice Soul Wraith | pass | 2.4 s |
| Snowpeak Ape Elder | heavy | 3 s |
| Frostpeak Wyrm (king) | snap | 3 s |
| **leviathanCoast** | | |
| Tide Serpent | quick | 2.6 s |
| Blood Moon Elder | duel | 2.4 s |
| Abyssal Leviathan (king) | snap | 3.2 s |
| **soulValley** | | |
| Wailing Ghost | pass | 2.4 s |
| Soul-Eating Moth | swoop | 2 s |
| Hollow General’s Armor | heavy | 3 s |
| Ghost King of the Valley (king) | pass | 2.6 s |
| **venomJungle** | | |
| Crimson Poison Frog | snap | 2.3 s |
| Gold-Thread Gu Centipede | quick | 2.2 s |
| Venom Sect Shaman | duel | 2.4 s |
| Myriad Venom Mother (king) | snap | 2.8 s |
| **fallenBattlefield** | | |
| Revenant Soldier | heavy | 2.6 s |
| God-Blood Wraith | pass | 2.4 s |
| Fallen Divine General | heavy | 3 s |
| Corpse of a Fallen God (king) | heavy | 3.4 s |
| **willowmere** | | |
| Paddy Crab | circle | 2.6 s |
| Willow Goose | circle | 2.4 s |
| Spirit Water Buffalo | charge | 2.2 s |
| Walking Scarecrow | heavy | 2.8 s |
| Old Whiskers, the Golden Carp (king) | snap | 2.6 s |
| **redDust** | | |
| Dust Jackal | circle | 2.6 s |
| Red Dust Bandit | duel | 2.4 s |
| Red Sand Viper | quick | 2.8 s |
| Counterfeit Immortal | duel | 2.4 s |
| Bandit Captain | duel | 2.2 s |
| The Toll King of Red Dust (king) | heavy | 3 s |
| **kunlun** | | |
| Stonehorn Ram | charge | 2.4 s |
| Ruin Sentinel | heavy | 3.2 s |
| Highland Vulture | swoop | 2.2 s |
| Unquiet Disciple of Kunlun | duel | 2.3 s |
| The Broken Sword Patriarch (king) | duel | 2.8 s |
| **mirageSands** | | |
| Glass Scorpion | snap | 2.4 s |
| Mirage Fox | circle | 2 s |
| Dune Wurm | snap | 3.2 s |
| Tomb Guardian | heavy | 2.3 s |
| The Sleeping Queen of the Sands (king) | duel | 2.8 s |
| **thousandIsles** | | |
| Coral-Shell Crab | circle | 2.2 s |
| Reef Shark | charge | 2.6 s |
| Drowned Pearl Diver | duel | 2.4 s |
| Isle Pirate | duel | 2.4 s |
| The Turtle Who Carries an Isle (king) | snap | 3 s |
| **ghostlightFens** | | |
| Fen Light | pass | 2.4 s |
| Mire Leech | quick | 2.6 s |
| Bog-Drowned Corpse | heavy | 2.6 s |
| The Pale Bride | duel | 2.4 s |
| The Lantern Keeper (king) | duel | 2.8 s |
| **cloudpiercer** | | |
| Cloud Crane | swoop | 2.4 s |
| Summit Snow Leopard | circle | 2.4 s |
| Failed Ascendant | duel | 2.4 s |
| Cliff Ape | heavy | 2.4 s |
| The Keeper of the Long Stair (king) | heavy | 3 s |
| **southernWilds** | | |
| Ancient Tusker | charge | 2.4 s |
| Canopy Weaver | circle | 2.4 s |
| Shadow-Striped Tiger | circle | 2.4 s |
| Walking Elder Tree | heavy | 2.4 s |
| The White Stag of the Deep Wood (king) | charge | 3.2 s |
| **azureFoothills** | | |
| Greymane, the Wolf Who Waits (terror) | circle, every third charge | 2.6 s |
| **willowmere** | | |
| Mud-Jaw, Eater of Ferries (terror) | snap, every third heavy | 2.6 s |
| **blackwindMarsh** | | |
| Old Sunken-Eye (terror) | snap, every third charge | 3 s |
| **redDust** | | |
| Red Ledger, the Bandit Lord (terror) | heavy, every third quick | 3 s |
| **emberWastes** | | |
| The Cinder Widow (terror) | snap, every third heavy | 2.8 s |
| **frostpeak** | | |
| Whitefang of the High Pass (terror) | snap, every third heavy | 3 s |
| **kunlun** | | |
| The Hollow Swordsman (terror) | duel, every third charge | 2.8 s |
| **mirageSands** | | |
| The Thirst That Walks (terror) | duel, every third pass | 2.8 s |
| **leviathanCoast** | | |
| The Tide That Remembers (terror) | snap, every third heavy | 3.2 s |
| **soulValley** | | |
| The Weeping Magistrate (terror) | pass, every third heavy | 2.6 s |
| **venomJungle** | | |
| Nine-Sting Grandmother (terror) | snap, every third quick | 2.8 s |
| **thousandIsles** | | |
| Grandfather Reef (terror) | snap, every third heavy | 3 s |
| **ghostlightFens** | | |
| The Bride of the Lanterns (terror) | duel, every third pass | 2.8 s |
| **fallenBattlefield** | | |
| The General Who Would Not Lie Down (terror) | heavy, every third charge | 3 s |
| **cloudpiercer** | | |
| The Stair-Breaker (terror) | heavy, every third charge | 3 s |
| **southernWilds** | | |
| Antler-Crown, the Old Wood’s Anger (terror) | charge, every third heavy | 3.2 s |

## (b) Damage over a minute

`node damage.mjs` plays each kind for ten minutes against somebody who stands and takes it. All 93 numbers are in `damage.txt`.

- **One alone:** every kind within 1.7% of today. **Four together, at all 32 grounds:** within 1.6%.
- **It rolls no dice.** A blow counts as the beast's attack, the same on both sides. Chance to hit, armour and crits are the engine's and are not touched.
- **For somebody who moves, it is not the same, and that is the point.** Seen after a quarter of a second, today's ring cannot quite be walked out of (0.01 s short). A charge can, with 0.03 to 0.18 s to spare; a snap by a broad beast cannot (0.09 s short). Every way can be run out of, with at least 0.11 s to spare (the snake; today 0.18). A blow of your own holds your feet meanwhile, now as before.
- **How often you can hit back:** all stay within your blade and its step in (3.5 m) at least 88% of the time (the Ancient Tusker is the lowest).
- **Two limits I set wider after the first runs.** The Water Buffalo strikes every 2.2 s, too soon to go off each time, so against somebody who stays on it only half its blows are charges. And the reach limit went from 90% to 85% for the Tusker.

## (d) The terrors' habits

I read "named on their pages" as question 4 of the run list: the pages promise a habit, and the fight by hand does not show it. The patch makes the fight do it. No page's words change. Under the terror's name the screen says what the habit is doing and what answers it.

| Habit | Terrors | What it costs |
| --- | --- | --- |
| Venom tide | Greymane, Mud-Jaw, Old Sunken-Eye, Whitefang, the Tide That Remembers, Nine-Sting Grandmother, Grandfather Reef, Antler-Crown | **Never washed out, 90% of your vitality in the first minute**, though it never kills alone. One dish or pill clears it |
| Stone shell | Red Ledger, the Hollow Swordsman, the General, the Stair-Breaker | 4 s in every 12 a blow does 30% (physical), 55% (qi) or 80% (soul). A sword fight lasts about 30% longer if it is never cracked |
| Soul backlash | the Thirst That Walks, the Weeping Magistrate, the Bride | a second art within 3 s costs 40% of one of its blows, less your soul defence |
| Last stand | the Cinder Widow | under 30% of her life she strikes 1.5 times as often |

- The numbers are the website's. The clock is the fight's own and stands still while a page is open, so there is time to take a pill.
- An older life's "Familiar Opponent" cancels the first showing, as on the website.
- **Not covered:** an art that is not aimed at the terror (a heal, a guard) does not count for the backlash. On the website it does.

## (e) Clips

**None is needed for the patch to work.** The bodies without bones are moved by code. The people have ten clips each (Walk, Run, Stand, Attack, Heavy, Cast, Flinch, Die, Die2, Roar). A terror with bones uses Heavy for its main blow and Attack for its other.

| Missing | For | Now instead |
| --- | --- | --- |
| **Attack, Heavy, Flinch, Die** | the Snowpeak Ape Elder, which has only Walk, Run and Stand | **it strikes without moving, in today's game too.** This one matters most |
| a running cut | the Hollow Swordsman, the Stair-Breaker | Attack, then Run |
| a glide through | the Thirst That Walks, the Bride of the Lanterns | Attack, then Run |
| a short stab | Red Ledger | Attack |
| a sidestep, left and right | the people who duel | Walk, going sideways: their feet will slide a little |

The earlier note asked for a second blow for five terrors. They already carry one, so those clips are for looks.

## (f) Checks

| Check | With the patch | Without it |
| --- | --- | --- |
| `node damage.mjs` (seconds) | **ran: PASS** | `--without`: **ran: FAIL** on both lines marked (new) |
| `npm test -- src/steam/terror.test.ts` | **ran on a scratch copy: 13 of 13** | the new tests on today's engine: **the 5 new fail**, the 8 old ones pass |
| `-savecheck fights -land azureFoothills -shots`, about 6 min | not run | the same with `-oneway`: every line marked (new) must say FAIL |
| the same with `-land blackwindMarsh` (snaps) and `-land frostpeak` (birds, spirits) | not run | with `-oneway`, as above |
| `hunts-check.py`, then `-den`, `-perch`, `-den -feel`. The patch mends `HuntsTour`, which held every blow to one length and one reach | not run | today's results are the yardstick |

`fights` needs a cultivator who may enter the land. It passes no blow to the engine, so nobody is hurt.

## What is not proven

- **Nothing was seen in the game.** Both patches compile with Unity's own compiler in a scratch folder, and apply in order to today's files. The types of the engine files were checked.
- `damage.mjs` is my copy of the C# steps, on flat ground with nothing in the way. The `fights` check measures the real thing.
- **Look at first:** a charge on a slope or among trees; whether a spirit or bird passing through you pushes you; the lane on uneven ground; a long body (Tusker, crocodile) turning about; pacing people's feet.
- Tell living-world: `Threatened` and `Fights` mean what they did. No clip was added or renamed.
- After patch 2: `node unity/tools/sync-shared.mjs`, then the pack.
