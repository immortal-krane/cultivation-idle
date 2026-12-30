# Two recordings, ready for the day the owner says yes

**Refused** (29 December): the owner has heard both and wants neither. They are out for good. Kept only as a record; what is still of use stands in `SOUNDS-LATER.md`.

29 December. **Neither is in the game, and nothing here changes it.** The owner has not listened yet; nor has anybody else. What stands below is measured from the files or read in the code, for the pack after World-e5.
The files lie on the main PC, not in git: `unity/out/owner/sounds/commons-2026-12-29/`. Each can go in without the other.

## What the files hold

| | Market | Chanting |
| --- | --- | --- |
| Length | 105 s | 63 s |
| Mean level, highest peak | -34 dB, -8 dB; nothing cut off at the top | -20 dB, -6 dB; nothing cut off at the top |
| How even | **Very uneven**: from second to second -21 to -53 dB | Even: -19 to -23 dB throughout |
| Where its power lies | 92% between 250 and 1000 Hz | 85% between 250 and 1000 Hz |
| To listen for | **A clear steady tone at 2719 Hz, at about 10 s**: perhaps a telephone, perhaps a whistle. The loudest moments, at 30 and 34 s, stand 12 to 14 dB over the rest: perhaps somebody close to the microphone | A faint whine at 16.9 kHz, which the cut takes out |

The numbers cannot tell a word, an engine or music. If the owner hears clear modern words anywhere in the market, the answer is no.

## Market: the stalls of Red Dust City

- **Cut:** 36 to 58 s and 88 to 105 s, two takes. That leaves out the tone and the loudest moments. Evened (3 to 1 over -34 dB), then brought to -22 dB; nothing under 120 Hz, nothing over 2.5 kHz. One channel, 22,050 Hz.
- **Where from:** the nearest open stall. Seven that were placed one by one stand about (2218, -1096); the rest come with the town's own plan. A closed or empty stall says nothing: somebody must be keeping it.
- **When:** 6:00 to 20:30, as the market's murmur.
- **How loud:** 0.22, whole to 4 m, gone at 28 m. Beside a stall that is about 2 dB over the murmur of the whole market (0.16) and at 16 m about 4 dB under it, so it is the stall one stands at that is heard.
- **Less:** 0.3 of it under a roof, 0.4 in rain. None in a fight, below ground, or where a place asks for silence.

## Chanting: far off over the water in the Ghostlight Fens

- **Cut:** the whole of it, softly in and out. Brought to -22 dB; nothing under 120 Hz, nothing over 1.2 kHz, as distance does. One channel, 22,050 Hz.
- **Where from:** the Sunken Shrine (-3130, -5330) and nowhere else. The nearest hunting ground, the Drowned Shrines, is 506 m away. Not from the bride's shrine, where the terror is, and not from the fourteen road shrines.
- **When:** 4:30 to 6:00 and 18:00 to 20:00, a morning and an evening service. That is a minute and a half and two minutes of a player's time in a day of 24.
- **How loud:** 0.10, whole at 60 m, gone at 190 m. At its fullest it is some 5 dB over the land's own night tone (0.06), and at 120 m about 1 dB under it.
- **Never close:** inside 60 m it fades and at 20 m it is gone, for nobody stands at the shrine to sing.
- **Never in a fight:** it fades within two seconds of a threat and does not come back until the threat has been over for 20 s. None under a roof, below ground, in rain, or where a place asks for silence.
- It is a real service of Buddhist monks. No joke, no beast and no terror may be set to it.

## How it goes in

Both as going-on sounds in `SoundNear.cs` (`e5-near-sounds`), beside the mill wheel and the furnace; that file carries one such sound at a time, and these two lands have none yet. Two lines in `book.txt`, one cutting script, two lines in the check `nearsounds`. Off with `-nonearsounds`. Nothing saved, no land build.
First `e5-near-sounds` must have stood in World-e5.

## The credit

The market is CC0: no credit is owed. In our own list all the same: "Market recorded audio", Aishatu98, Wikimedia Commons, CC0 1.0, https://commons.wikimedia.org/wiki/File:Market_recorded_audio.ogg

**The chanting must be credited where a player can find it:**

> "Chanting at Lingyin Temple, Hangzhou" by LouiseBrown1981, Wikimedia Commons, licensed under CC BY-SA 3.0. Shortened, evened and dulled for this game; our version is under the same licence.
> https://commons.wikimedia.org/wiki/File:Chanting_at_Lingyin_Temple,_Hangzhou.ogg
> https://creativecommons.org/licenses/by-sa/3.0/

- **The game has no credits page** (`SOUNDS.md`). Until there is one, or the owner names another place for the line, the chanting cannot go in. The page's words need the owner's yes. The Park Service recordings wait for the same page.
- "Same licence" is for our cut of this one recording, not for the game. The cut file should lie open, for instance in our public repository beside its credit.
- That licence also forbids locking the recording away with copy protection. If the Steam build is ever wrapped in Steam's own protection, look at this again first.
