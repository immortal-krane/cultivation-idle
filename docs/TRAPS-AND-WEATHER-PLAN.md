# Secret realm traps and violent weather

**Status, checked 2026-12-22:** built and live.

Asked by Adorian (2026-12-03): "Secret Realms: to make it more challenging, they need to have more traps
that you can solve with your stats, like evasion, or sense, to be more fun!, like a proper dungeon!" and
"Crazy Weather: some locations need more extreme weather, or random weather that gives you a debuff.
Right now the weather is very chill. Maybe in the lower world it makes it more violent?" Owner chose it
2026-12-04. Built the same day (worktree suggestions-and-fixes-306646, uncommitted, save 158).

## 1. Traps in secret realms

Today a realm's only trap is the one a failed treasure search springs, and it is a luck roll. A new
floor, as common as a herb garden, is a trapped passage that blocks the way on. Two kinds:

| Trap | Answered by | How the odds are worked out |
| --- | --- | --- |
| A Hall of Blades | Evasion | Your evasion against the blades' aim: the realm's beasts' accuracy, sharper each floor (as their strength grows). Even evasion and aim: half. |
| An Illusion Formation | Spiritual sense | Your sense margin over the realm (the same margin that sees behind a fork's doors): even, half; 300 over, near-certain; each floor deeper a little harder. |

Each offers two ways on:

- **Answer it** (dodge through the blades, or see through the illusion): pass untouched and take what
  it guards, a find from the realm's treasure table. Fail, and it springs: a quarter of your vitality
  (less with the Dao of Truth's foresight, as the treasure trap), and you are through with nothing.
- **Force your way through**: no roll, a third of your vitality, nothing found.

Odds are shown before you choose, as every floor's are. A fork can hide a trap down one passage
("scratches on the walls, and old bones").

## 2. Violent weather

The weather stays the walk's own (the same land, day and hour always show the same sky). Now on about
one day in six, the weather a land already has turns violent, all that day, at full strength in the walk
too. Violent weather gives more of what it gave and takes something, shown with the weather everywhere
it is shown:

| Weather | Violent | Gives | Takes |
| --- | --- | --- | --- |
| Storm | Tempest | a lightning manual +20%, tribulations 5% easier | accuracy −10% |
| Snow | Blizzard | an ice or water manual +20% | attack speed −10% |
| Falling ash | Ashfall | a fire manual +20% | vitality regeneration −30% |
| Dust | Dust storm | | accuracy −10% |
| Mist | Blinding fog | a quarter of the ambushes | accuracy −5% |
| Rain | Downpour | fields grow half again as fast | evasion −5% |

Clear skies and the Soul Valley's motes never turn. The Chronicle says when violent weather comes in
where you are. *Changed while planning:* "under the heavenly calamity" is left out: tribulations
already bring their own storm, and tying the sky to your karma would split the walk's sky from the game's.

## 3. Saves and checks

Save 158 (unreleased): a floor's `trap` kind. No migration needed: a run saved before it has no trap floor.

`src/engine/trapsAndWeather.test.ts` (7 pass): a trap takes only its two ways on; more evasion, better
odds against blades; an illusion grows harder deeper and easier with more sense; forcing costs vitality
and finds nothing; answered or sprung, the way opens; about one day in six turns violent, at full
strength, never in the Soul Valley; a violent day reaches your totals and the Chronicle. The secret realm,
weather and sky tests also pass. Seen in the browser: an Illusion Formation on floor 2 of the Sunken
Sutra Library, with its odds (54%) and both ways on (the test save's run put back after). The violent
weather line was not seen in the browser: the test save's land was calm that day; the test covers it.
