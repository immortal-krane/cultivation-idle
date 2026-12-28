# Friendly bouts fought by hand, land by land

The Moon Duel in Blackwind Marsh is the first (three patches by ex-lands-3 in `patches/`, `friendly-bout-*`). The engine's part is in since
28 December 2026 and changes nothing until a rung has a `look`. **Nobody has seen a bout in the game.** So no other land takes it over
before the Moon Duel has been fought in a pack: won, lost, walked away from, and one begun and never drawn for.

## How a land takes it over

1. Give a rung `look: 'discipleMale'` or `look: 'discipleFemale'` in the land's file. No word changes, so nothing new is to be read.
   Rungs without it stay on the page, and one list may have both.
2. Do not touch `edge` and `right`: the engine makes the number of blows of them (`blowsOf` in `ladder.ts`).
3. Try the land's file with `npm test -- src/steam/works/spar.test.ts src/steam/spots/faults.test.ts --maxWorkers=2`, and tell the
   expansion: `ship-spots.mjs` writes the places again.
4. The place needs level ground, 4.2 m free on some side of whoever keeps the list. If not, the client says "There is not enough room
   here", and that opponent cannot be fought at all: look at it in the pack before the land counts as done.

## Which ones suit

It is a bout with blunt blades between two grown people in a disciple's robe, on their own feet.

| List | Verdict |
| --- | --- |
| Moon Duel (Blackwind Marsh) | First. Old Mo Dao stays on the page: he is no disciple |
| The bouts under the Stone (Azure Sword) | Next: the sister with the cold, Long Ke, the two brothers, Duan Qi, Lin Tian. Not Bao, who is eleven; not the warden |
| The floor with three walls (Frostpeak) | Next: Pei Song with a sword, Tang Wei, Qiu Lan. Not Pei Song with a broom, nor the shadow. Three walls: measure the floor |
| The morning bouts of a sect (every sect hall) | After those two, if a hall has 4.2 m free: the first has a robe that is too large, the others fit |
| Ring of the eleven, the black floor (Soul Valley) | Not yet: they are swords' ghosts and the player's own likeness, and need bodies of their own |
| All others | Stay on the page: they push, wrestle, balance, sail, or fight with staves, poles and a goose |

A child is never fought by hand.
