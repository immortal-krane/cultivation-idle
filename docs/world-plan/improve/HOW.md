# The second layer: how the 472 improvements are built

The owner reviewed every page of the reader and asked for changes to each: `ASKED.md` (their message, word for word) and `asked.json` (the same, entry by entry: `n`, `land`, `name`, `asked`). Read your entries there, not a retelling.

What was there first (`spots/lands/`, `tasks/lands/`) has been read by the owner and is **not edited**, except where they name a fault in it (an impossible condition, a wrong word, an internal id shown to the player). Everything new is laid over it as `More` (`src/steam/works/types.ts`), and has a yes of its own (`APPROVED_MORE`).

## The files

| File | What |
| --- | --- |
| `src/data/steamWorks.ts` | Shapes and limits of every definition. Changed only by the main session |
| `src/steam/works/types.ts` | `MoreWork` (what a button can do), `More` (one place's share) |
| `src/steam/works/<kind>.ts` | One handler for each kind: `button` and `press` (`registry.ts` has the contract) |
| `src/engine/systems/world/<system>.ts` | The rules of that system on the save (`state.ts` has the store, `s.kept.world`) |
| `src/steam/spots/more/<land>.ts` | One land's second layer: `export const MORE: More[]` |
| `src/steam/rooms/uses.ts`, `src/steam/rooms/more.ts` | The seventeen kinds of house, and the definitions they lead to (`place: ''`, state kept town by town) |
| `docs/world-plan/improve/record/<file>.json` | What was done for each entry. See "The record" |

## What there is to use

Works (buttons, in the `works` of a person or a thing): `bench` opens a profession's own page; `spar` a ladder of friendly opponents (five bouts a day, four ways to fight, each opponent's `tell` gives away the right one); `order` things made to order from their own materials, ready in hours; `library` browse, search, bookmark, study, copy, borrow, mend; `grow` a bed of earth; `care` a kept animal; `dwell` a ground understood deeper each time (one deepening a real day in all); `judge` telling one thing from another (three lots a day, three ranks); `borrow` something lent; `contest` on its own days, with decisions and named rivals; `ride` being carried to another place of the land; `rooms` beds and a guest book; `pool` baths; `supply` goods for a house; `records` the board with their own best; `gift` for a person who likes something.

A `Task` with `course` is run again and again: by `time` (first mark to last) or by `marks` (how far before they came down, which is no failure). It gives by its tiers only.

Asks (`when`), besides the old ones: `bond`+`of`, `knows`, `course`+`tier`, `rung`+`of`, `depth`+`of`, `eye`+`of`, `lent`, `studied`, `won`, `supplied`+`of`, `season`, `stop`+`at` (a moving place). Changes to the world are `changed` (with `model` and `by`) and lines, things and offers that wait for a deed.

**Topics** (`TopicDef`) are knowledge: learned from a book, a sitting, an activity's `gives: { topic }`, and asked for by `{ knows }` in another place or another land. This is how regions are tied together. A topic that nothing teaches is a fault; `topics.json` beside this file lists those that lands share.

## The owner's measure

1. Every place does something: an action that leads somewhere, not a page to read. **A missing action is never replaced by more words.**
2. Coming back is worth it: a better time, a next opponent, a deeper sitting, a season, a friend, an order that is ready.
3. No chores, no daily checklists, no waiting on days in a row, no unlimited rewards, no stones gambled, no trade between players. Willowmere pays no more stones or goods than it does already: there, what grows is skill, knowledge, bonds, records, access.
4. Each place keeps its own character. Do not give every place the same three systems: pick what this place would really have. At most one place in a land has a full library, one or two a ladder.
5. Most people are ordinary. No secret masters, no treasure in every house.
6. The world's rules on what may be told still hold (`../HOW-TO-WRITE-A-PLACE.md`, "Rules of the words": the nameless old sect, the Eighth Peak, no main story).

Voice, page limits and machine rules: `../HOW-TO-WRITE-A-PLACE.md`, all of it. Said lines at most 420 letters, a page 900, a label 42, a name 40, across the screen 329. No long dashes, no emoji, British spelling.

## Writing a land

- Read `ASKED.md` part 1 for your land, then your places in `spots/lands/<land>.ts`, `tasks/lands/<land>.ts` and `shared/world/places*.json`.
- For each entry decide what the owner's words really ask for, and build that. An entry whose request is met by what is there needs nothing but a record that says where it is.
- Ids are for ever: one short word that starts small. A definition's id is `<land>:<place>.<word>`, as a task's.
- New people and things say `by`: whom or what they stand beside.
- `model`: use a name that exists in the kit (`art/blender/steamkit/`); a new one is written down in the record as `needsModel`, with a line on what it looks like.
- What cannot be built with the parts there are goes to the record as `left`, honestly. Do not invent fields. Do not change another file.
- Check: `npm test -- src/steam/spots/more.test.ts -t "<land>:" --maxWorkers=1`. It plays every new activity to its end. Mend all faults of your own.

## The record

`docs/world-plan/improve/record/<land>.json`, a list, one row for every entry you were given, none left out:

```json
{ "n": 23, "id": "willowmere:oldWell", "decision": "build", "did": ["A ladder of three wrestlers (oldWell.ring)"], "how": ["spar", "knows"], "needsModel": [], "layout": [], "left": ["The well's own sound"], "approval": "words" }
```

`decision`: `build`, `there` (what was asked for exists already; say where in `did`), or `later` (say why in `left`). `layout`: what has to be moved or opened in `shared/world/spots/<land>.json`. Never write that something works in Unity: nothing here has been seen there.

## Writing a system

- The engine file holds the rules, on `GameContext`/`GameState`, returns plain words or a reason why not, touches only its own part of `s.kept.world`, calls `g.invalidate()` after a change, and refuses in a ranked season (`s.legacy.seasonal`). Rewards go only through `gainAt`, `payForWork`, `deliver`, `giveForStep`/the inventory's own functions, `friendlyBout`. Take a price from the engine, never from the text.
- The handler (`works/<kind>.ts`) calls it with `g.world((x) => rule(x, ...))`, which also writes the save. Pages: title, up to four paragraphs, up to eight buttons counting the shell's own "Back", which it adds itself, so seven at the most, and longer lists in parts with `part` (`doorCraft.ts`).
- A press may come from an old page: check every id, every limit again in the engine. Two presses of the same button never give twice.
- `keyOf(c, def)` names the state, so a house's definition is kept town by town.
- One test file each, `src/engine/systems/world/<system>.test.ts` and, for the pages, `src/steam/works/<kind>.test.ts`, using `addDefs`. Test the limits, the old page, the double press, the clock and the rebirth, not only the good way.

## Topics that lands share

`topics.json`: each is defined (`topics` of the place's `More`, with these words or better ones) and taught in the land its id begins with, and is of use in the places under `usefulIn`: an extra line, a second answer, a quicker way, a door. The land that owns it must teach it. The lands under `usefulIn` use at least one of theirs, more where it fits. Until the other land is written the check says "there is no topic": say so in your report, that fault is not yours. A land may have further topics of its own.

## For every helper

- Work only in `C:/Users/keife/Project/cultivation-idle/.claude/worktrees/world-save`; begin each command with one `cd` to it. Read `C:/Users/keife/Project/cultivation-idle/Reference/Mistakes.md` (the last 60 lines) first.
- Several helpers write in this folder at once. Touch only the files named in your task. If a shared file stands in your way, say so in your report. If something breaks in a file that is not yours, wait a minute and look again: somebody is writing it.
- Tests: only your own, one at a time, with `--maxWorkers=1`. Never `python -`. Never git but `git diff`, `git log`, `git show`, `git status`. No Unity, no packing, no deploy, no credits, no pictures made or fetched. The folder `../story/` stays shut.
- Types of the Steam files alone, once near your end: `node node_modules/typescript/bin/tsc -p C:/Users/keife/AppData/Local/Temp/claude/s/665367372662/scratchpad/tsconfig.steam.json` (about 20 seconds; look only at your own files in what it says).
- Days (`on Race day...`) and rumours in `src/steam/living/drafts/` belong to another helper. What happens at a place on a day you do build, as a `contest`, a `task` or lines with `when: [{ event }]`; for a rumours entry write a record row with `decision: "later"` and `left: ["the rumours helper"]`.
- Do all of what you were given, the hard entries as well as the easy ones. Report in under 200 words: what is built, what is not, what you doubt.

## Numbers from the finished systems

- An id has at most 50 letters in all.
- Ladder: against the right way an opponent of edge 1.0 is beaten 79 times in 100, 1.2 half the time, 1.4 one time in five; the wrong way loses nearly always. Keep the top rung at 1.3 or below, the first at 0.7 to 0.8.
- Gifts: the first item in `likes` counts 3 points, the others 2, 12 in all. What a person says to a gift needs its own quotation marks in `says`.
- `hours` (studying, orders) are real hours, as for a hive or a kiln: 1 to 8 for a book, 1 to 24 for most orders. A day of the walk is 24 real minutes.
- `LibraryDef.keeper` is the id of a person of the place, when there is one. Leaving `COPY_USES` empty, a copy costs one Talisman Paper a page and one Spirit Ink for four. A damaged book is mended before it can be studied.
- Orders are dear for graded gear (about 2.9 times its shop price, less the materials) and fair for plain things. A maker does not take currencies as material.
- A bed (`grow`) yields goods, so Willowmere has none. A house takes one delivery a week.
- A bath of heat 2 is borne by anybody, one degree more for each body realm or two qi realms. A room somebody may not have yet is not shown at all. What a house's definition gives is given once ever, in whichever town.
- `skill` of an eye gives the day's one lesson in that profession.
- There are eight crafts more: paper, lamps, weaving, glass, stone, tea, bone, bells. `CRAFTS.md` says which place teaches which, with its raw thing and its kiln. Whoever writes that place gives it the teacher, the bench and the raw thing as written there. Do not teach one of them anywhere else.
- A course by marks is run with the feet: its marks lie at least 4 m apart. One done by hand or by holding out (arrows, breath, cold, a loom, a drum) gets `hand: 'aim' | 'breath' | 'steady' | 'tap'` in its `course` (being built now): each mark is then one round of a small game.
