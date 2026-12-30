# The sounds, for the day we begin on them together

The owner, 29 December: all sounds are made after the overhaul and the expansion; they will find sounds, or we make them together. **Until then: nothing is searched for, fetched, cut or placed.** What World-e4 plays stays as it is.
This page gathers what is written so far. Nothing in it has been listened to by anybody, except the two recordings that were refused.

## What the owner wants, and what is ready

The wishes are the owner's answers on the 24 sound cards. "Written" means code that lies ready in `patches/e5-near-sounds.patch`, never compiled, played or heard. It uses recordings already in the game; the owner may well want others.

| Card | Wish | State |
| --- | --- | --- |
| Azure Foothills | sparse bamboo rustle at real groves; town voices apart from the quiet ways | written: from a real stem within 20 m, more with wind |
| Willowmere | water on turning paddles, one small creak in time with the mill | written: louder as each paddle goes in, one creak a turn |
| Blackwind Marsh | wind in the reeds, room for frogs and far splashes | written: a splash every 1.5 to 4 minutes |
| Red Dust | restrained bargaining at open stalls; do the wagon's wheels fit the road | **no recording**; the place is thought out (below); the wagon needs ears |
| Ember Wastes | a close furnace roar, a rare far eruption, strikes and warnings clear | written: heard to 26 m, 0.3 of itself in a fight; an eruption every 5 to 12 minutes |
| Frostpeak | keep it thin and quiet; check the bell and the footsteps first | nothing added; needs ears |
| Kunlun | practice calls only near real training | written |
| Mirage Sands | a low sand hiss in open wind; shelter and silence kept | **no recording** |
| Leviathan Coast | a far whale or the deep, now and then, out at sea; docks apart | written: seldomer, softer, only at sea. A second whale is wanted |
| Valley of Wailing Souls | faint wordless voices, seldom, never like a sign that something is to be done | written: a hum at night, every 4 to 10 minutes |
| Venom Jungle | calls above, insects close, water below; no steady high buzz | written: the night loop 5 dB lower (69% of its power is over 3 kHz), half the insects |
| Thousand Isles | sailcloth near boats, a splash when a diver goes under | written |
| Ghostlight Fens | cloth stirring; far chanting only at a fitting place and hour | cloth written; **no recording** of chanting; the place is thought out (below) |
| Fallen Battlefield | rare echoes of a battle far off, never like an attacker near | written: dull, every 4 to 10 minutes |
| Cloudpiercer | a temple's resonance near the heights, silence between | written: a far gong every 3 to 7 minutes |
| Southern Wilds | far beasts, seldom, from recordings with a yes; real threats easy to place | nothing added; only park recordings would do |
| All lands together | sixteen lands compared at the same loudness, by day and night, borders and doors smooth, each its own | needs the game and ears |
| Bells | all eight distinct; the ice bell's pause; the lantern chime over the water | by measure distinct; the closest pair is harbour and monastery, three half-tones apart |
| The well | the coin falls away with no landing; the draught stays | by the files it is so |
| Work by hand | every take in turn, in time with what is seen, one blow heard once | **a fault stands**, below |
| Beasts | the warning distinct and early; an attack that is stopped falls silent | a growl already begun is not cut off: to be listened for |
| Sword and flight | draw, swing, launch, speed and landing apart; less of the ground from high up | by the code it is so |
| Heaven's storm (no card) | thunder with the bolts of a breakthrough | seen from the pack after World-e5 on, and silent |
| Music (c72) | later; the quiet stays | nothing, and the slider stays hidden |
| A zither | needs no place now | clip and instrument are both missing |

Every one of these also has to fall silent or low in a fight, under a roof, below the ground, and where a place asks for silence.

## Two faults that stay until then

- **One hammer blow is heard as three, and one stroke of the axe as about four.** The recordings `forger` and `axe-0` hold several blows each. The mend needs them cut, so it went out of World-e5 with the rest.
- **A breakthrough that fails** sometimes plays 5.5 s of falling rock, close to the thunder of one that succeeds. Written: always the short dull gong. It is one line of `book.txt`.

## Places and levels thought out, for whatever recording comes

| | Bargaining, Red Dust | Chanting, the Fens |
| --- | --- | --- |
| From | the nearest open stall; a closed or empty one says nothing | the Sunken Shrine (-3130, -5330) and nowhere else; the nearest hunting ground is 506 m off |
| Hours | 6:00 to 20:30 | 4:30 to 6:00, 18:00 to 20:00 |
| Loudness | 0.22, whole to 4 m, gone at 28 m; 0.3 of it under a roof, 0.4 in rain | 0.10, whole at 60 m, gone at 190 m, and gone again inside 20 m, for nobody stands there to sing |
| Fights | none | none, and back only 20 s after the threat is over |
| Sound | -22 dB mean, 120 Hz to 2.5 kHz | -22 dB mean, 120 Hz to 1.2 kHz |
| Care | no clear modern words, engine, telephone or music | never as a joke, never with a beast or a terror |

These loudness figures were reckoned for the two refused recordings, so they are a start, not an answer.

## Recordings: what may be used

- **Refused by the owner, out for good:** "Market recorded audio" and "Chanting at Lingyin Temple, Hangzhou", both from Wikimedia Commons. They were never in the game.
- **"Temple Background"** (pauliuw, CC0) lies on the main PC. No one has heard it. It waits.
- **The 25 park recordings** stay out of GitHub, all of them. Source and rights: `PARK-RECORDINGS.md`.
- **`ghost-voice-pack`** may have been made by a machine, and is not used. No AI voices.
- **No hail** and no music.
- **The game has no page for credits.** Any recording that must be credited waits for one, and its words need the owner's yes.

## When we begin

1. Hear what is there first: the owner's listening is still open on every card.
2. Mend the two faults.
3. Go through the table land by land; for each, the owner finds a recording or we make one together.
4. `e5-near-sounds` is made anew on the code of that day; its text (`patches/e5-near-sounds.md`) says how each sound finds its thing. Its check is `-only nearsounds`, and `-nonearsounds` must fail it.
5. `node scripts/check-sounds.mjs` tells what is broken. What plays today, line by line: `../improve/SOUND.md`.
