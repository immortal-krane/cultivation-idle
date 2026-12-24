# How a new place is written

For whoever writes, builds or checks one of the 258 new places. The owner went to bed on 2026-12-24 with: finish everything in the expansion that needs no Unity.

## Who owns which file

| Files | What |
| --- | --- |
| `src/steam/spots/types.ts` | The format. Do not change it: ask in your report |
| `src/steam/spots/run.ts`, `src/steam/doorSpot.ts`, `src/steam/spots/list.ts` | What is done with a place, its pages, and the list |
| `src/steam/spots/lands/<land>.ts` | One land's people and things: `export const <LAND>_SPOTS: Spot[]` (upper case, as `RED_DUST_SPOTS`) |
| `src/steam/tasks/lands/<land>.ts` | One land's activities: `export const <LAND>_TASKS: Task[]`, in the format of `src/steam/tasks/types.ts` |
| `shared/world/spots/<land>.json` | Where everything stands, written by a script |

Nobody but the owner's main session commits. Touch only the files you were given.

## Rules of the words

- **The voice** is that of `src/steam/tasks/drafts.ts` and `src/steam/schools/willowStaffHall.ts`. Read a good part of both first. Plain, dry, warm, exact. Short sentences. One odd true detail beats three fine words. People talk about their work, their knees and each other, not about destiny. Nobody explains the joke.
- **What a place is** stands in `shared/world/places-words.json` (why, people, do, reward, links) and `shared/world/places.json`. Keep its facts, its names and its links. Where it promises something, the promise is kept or the word is left out. Never leave a promise as words alone.
- **Everything is a draft until the owner has read it.** Leave `read: false` alone.
- **Never:** who destroyed the old soul sect in the Valley of Wailing Souls, or a hint at it (it stays nameless); why the Eighth Peak is gone; anything of a main story; the folder `../story/`; betting with stones; trading between players; a treasure in every house or a secret master behind every door. Most people are ordinary, and that is on purpose.
- They/them for the player ("you" in the text). No emoji. No long dashes. British spelling, as in the drafts.
- No chores for their own sake: an activity has something to notice, decide or learn. Something `again: true` must be worth doing twice.
- **A Steam page does not scroll.** At most four paragraphs of text on a page and eight buttons.

## Rules of what is given

- `pay`: at most what `fairPay` allows (20 stones, or one plain ingredient), once a day. `gives`: a `Gain` (`src/engine/systems/knownGain.ts`), checked by `fairGain`. At most one task in four gives insight, body or an art. `keep`: a keepsake, once, and it should be something the place would really give.
- Only items, Daos, arts and regions that exist in `src/data/`. Check every id.
- What cannot be done with the parts there are, leave out and name in your report. Do not invent fields.

## What a place has

At least: everybody the words name, each with two to four lines (one of them for somebody who came back, or did something here); the things one would walk up to; and what the words say one can do there, as tasks of one to four parts. A small place has 1 to 3 tasks, a middling one 2 to 4, a village 3 to 5. Marks have short plain ids (`north`, `jar2`), and every mark needs a place somebody can stand at. Task ids are `<place id>.<word>`. A task somebody offers is in their `offers`, one that belongs to a thing is in the thing's.

Different places in one land must not all be the same shape: vary choosing, noticing, carrying, waiting, climbing, solving, guessing, giving. Seasons, hours, weather, realm and sense make a place worth a second visit. Tie some places to others by what people say and by `when: { done: [...] }`.

## Rules of the machine

- The computer is busy with the Unity world. Run only the tests that cover your files: `npm test -- <file> --maxWorkers=2`. No whole suites, no build, no lint of everything, no typecheck of everything unless you were told to. A timeout under load is no failure: run it again.
- **Never type `python -`, with or without anything after it.** A script file by name, or `python -c`. The rule has been broken over twenty times: read each command through before you send it.
- Never open or stop Unity, never touch the main folder `C:/Users/keife/Project/cultivation-idle` outside this worktree except to read, never `git add`, `commit`, `stash`, `checkout` or `push`.
- Use absolute paths, or begin each command with one `cd` to the worktree.
- No pictures made by an AI and none fetched. Nothing that costs the owner's Meshy credits.
- End with a report under 200 words: what is done, what is not, what you were unsure of. Honest, no selling.

## Figures

`host`, `scholar`, `guard`, `sectElder`, `porter`, `merchant` and `monk` are men. `stallholder` is a woman, as are `oldWoman`, `youthFemale` and `discipleFemale`. Give each person a figure that fits what the words call them.
