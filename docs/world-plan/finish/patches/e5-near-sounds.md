# e5-near-sounds (living-world, for World-e5)

**OUT of World-e5** (29 December): the owner makes all sounds together after the overhaul and the expansion. Do not apply it and do not run `far-sounds.mjs`. See `../SOUNDS-LATER.md`.

The owner's answers of 29 December on the sixteen lands and the eight groups (section 3), as far as recordings we already have allow.
**Nobody has heard any of it.** I judge by numbers and by reading the code. The owner's listening stays open on every card.
Not compiled yet (no compile until World-e4 stands), not run, not seen.

**Put in:** apply `e5-near-sounds.patch`, then, before Unity opens, make the eleven recordings:
`node scripts/far-sounds.mjs`, or with the folder of main's `Assets/Sounds/Resources/Sounds` as its one argument. It fetches nothing.
It needs `sc-*`, `loop-crowd`, `cm-explosion_crunch_004`, `cavein-0`, `s1-gong_01`, `s1-gong_02`, `forger`, `axe-0` and `ru-01.wav.meta` there.
Then `node scripts/check-sounds.mjs --with <that folder>`: 0 broken (it was so here, 724 lines).
**Off:** `-nonearsounds` (all that is heard from a thing itself, and the divers' splash). The other changes are lines of `book.txt`, and one of `LandSound.cs`.

## What changes for the player

| Land | Now |
| --- | --- |
| Azure Foothills | bamboo rustles, from a real stem within 20 m, more with wind; never without bamboo |
| Willowmere | the river's voice at a turning wheel, louder as each of the twenty paddles goes in; one creak in each turn, at the same spoke. A dry wheel says nothing here |
| Blackwind Marsh | reeds in the wind; a far splash every 1.5 to 4 minutes; the frogs are as they were |
| Ember Wastes | a low roar at a smelter or forge, heard to 26 m, down to 0.3 of itself in a fight; the far eruption is a sound of its own now, every 5 to 12 minutes. Until now it was the same thunderclap as a breakthrough's |
| Kunlun | now and then a short call from a woman at sword drill. The robbers' cries there are men's, so neither is taken for the other |
| Leviathan Coast | the whale is seldomer, softer, a little lower, and only out at sea |
| Valley of Wailing Souls | a wordless hum at night, very soft, every 4 to 10 minutes; no beast of that land has this voice |
| Venom Jungle | about 5 dB less of the night loop, half the insects: 69% of that loop's power lies over 3 kHz and it never stopped. Calls above and insects at one's feet are there already (`JungleVoices.cs`) |
| Thousand Isles | sails near junks, more with wind; a splash as each pearl diver goes under |
| Ghostlight Fens | cloth stirs at the fens' halls and long houses, from 17:00 to 7:00 |
| Fallen Battlefield | a battle far off, 11 to 13 s, nothing left over about 650 Hz, every 4 to 10 minutes; a near fighter is bright and short |
| Cloudpiercer | a low far gong from the high halls, every 3 to 7 minutes, silence between |
| Frostpeak, Southern Wilds | nothing added. Frostpeak was to be checked first; the Wilds have their bellow |
| **Red Dust, Mirage Sands** | **nothing added: no recording fits** (below) |

All of it is still in a fight, under a roof, below the ground and where a place asks for silence. The mill and the furnace are only softer.

**Mended on the way:**
- **One blow was heard as three.** The anvil recording `forger` holds blows at 0.03, 0.35 and 0.62 s, and `axe-0` about four chops in one second. Both were played for a single stroke seen, one's own and a smith's. They are cut into single blows (`anvil-1/2`, `axe-1/2`).
- **A failed breakthrough** was by chance a gong or 5.5 s of falling rock, which is near to the thunder of a success. It is always the short dull gong now, under a second.

## Where the new recordings come from (all CC0, all in the game already)

| New | Made of | Makers |
| --- | --- | --- |
| far-battle-0/1/2 | sword clashes and a shouting crowd, slowed, dulled, in a wide space | StarNinjas |
| far-eruption-0/1 | an explosion, a cave-in | untamedpixels; StarNinjas |
| temple-far-0/1 | two gongs, slowed | rubberduck |
| anvil-1/2 | hammer-on-anvil | themightyglider |
| axe-1/2 | woodcutting | fvcalderan |

The voices used (humming: Nocturnal_Vanguard; calls: cicifyre) were in the game before. Our own list of 23 December found no mention of AI on
their pages. I could not read the pages again today (the site refuses it), so that is all the proof there is. `ghost-voice-pack` may be made by a machine and is not used.

## What has no recording, for the owner

| Wanted | State |
| --- | --- |
| Bargaining at stalls (Red Dust) | nothing; the murmur of the market is all there is. The wagon is a park recording, on this PC only |
| Low sand hiss in the wind (Mirage Sands) | nothing |
| Ceremonial chanting (the Fens) | one candidate is on this PC, "Temple Background" (pauliuw, CC0). By its name alone I cannot say what is in it: it needs ears |
| A second whale; more beasts for the Southern Wilds | only park recordings |

I downloaded nothing. New downloads need the owner's own yes.

## Measured, and read in the code

- **Bells.** Eight voices, by hum and length: harbour bell 52 Hz, 12 s; monastery bell 62 Hz, 11 s; ice bell 98 Hz; fens' shrine 131 Hz, 8 s; the lands' small bell 196 Hz, 4 s; planted sword 311 Hz, 3.2 s; the lantern chime 1318, 1975 and 2637 Hz, 5 s. **Closest pair: harbour and monastery**, three half-tones apart and as long, in lands far from each other. The ice bell stills the weather for as long as it rings, then waits 4 to 7 minutes.
- **The well.** The coin falls away for 2.6 s with no landing in it, each 14 to 30 s within 14 m; the draught is a voice of its own and goes on.
- **Work.** One's own strokes sound in the frame of the stroke; a smith's from the frame his hammer is down. Recordings begin within 0.07 s. A take is rested; the last is never first choice again.
- **Beasts.** The growl begins with the drawing back, the cry 0.3 to 0.7 s later and always before the blow; it is dropped if the beast is stopped. Heavier is lower and louder. A growl already begun is not cut off: to be listened for.
- **Flight.** Launch swells: its loudest moment is 0.27 to 0.52 s after leaving the ground. The sounds of the land go between 30 and 130 m up.
- **Storm.** Thunder comes 1.2 s (near: louder, clearer) to 6 s (far) after the light. Under a roof rain is at 0.6 of itself and dull. No hail anywhere.
- **Borders and doors.** Loops change over some 12 s at a border and 2 s at a door.
- **Not measured:** the sixteen mixes at matched levels as they leave the speakers. That needs the game running. By the code, crickets by night go from 0 (Frostpeak) to 0.34 (Willowmere, the Marsh, the Southern Wilds), steady wind from 0.02 (Venom Jungle) to 0.18 (Cloudpiercer).

## To play

`-only nearsounds` says of each of eight lands whether such a thing was found and heard from where it is, and that the wheel is silent 60 m off. With
`-nonearsounds` it must say FAIL. "LOOK … nothing was tried" means just that. Then `-only junglevoices` and `-only divers` as before.
Cost: a look three times a second; bamboo and reeds are searched only when a rustle is due. To be measured: under 0.1 ms.

**Files:** new `SoundNear.cs`, `LastLandsTour.NearSounds.cs`, `scripts/far-sounds.mjs`; one line each in `SoundWorks.cs` (Seek), `Divers.cs` (Dive), `LandSound.cs`, `check-sounds.mjs`; a new look-up in `Wilds.cs`; `book.txt`. Nothing saved, no words, no land build.
