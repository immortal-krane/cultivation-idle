# Review: story lines each have their turn (`faults/lines-in-turn.patch`, `b29b8d46`)
By `cleanup-1-4`, 2026-12-23, by reading and by trying the patch on a copy. Nothing compiled, nothing run.

**Verdict: cleared for A5, as mended in `6a6033fa`** (second reading at the foot). Below is the first reading, of `b29b8d46`: no fault that stops the queue, one mend needed, one advised.

## Can the queue get stuck? I found no way
- **A line that is up** counts down only while its own words are on the screen. Covered, it waits; when the screen is free it is shown again for at least 3 seconds, or ends if a second or less was left. The game's own words all have an end, so the screen does come free.
- **A page open:** all waits, and goes on when it closes.
- **The end of a tale** waits for another name across the screen. That name is gone after 6.1 seconds, or at once when a page opens.
- **`Earlier`** holds a line back only for an earlier line of the same tale that is itself waiting. Places in a tale only go up, so two lines cannot wait for each other.
- **A line cut by the use key** goes on `cut` and comes back after the answer. Several cuts come back last first. A cut line is always taken before a new one.
- **The engine stopped or not yet up:** the line stays where it is and goes on afterwards.
- **What only looks bad:** "Not with a beast at your heels" can come every 4 seconds for 3.5. In the half seconds between, a story's line shows and is covered again. It ends with the chase.

## Mend 1, needed: the check cannot see a lost line
- "Each could be read to its end" **cannot fail**. A line is written into `Told_` only by `Over`, which is reached with a second or less left, and time read and time left are counted together. So what is in the list has always been read.
- A line that began and never ended, or was cut and never came back, is not in the list, and nothing asks for it. That is the very fault the draft is about.
- The wait before it, `Telling_.Length == 0`, is also true for a frame between two lines, so the check can end with lines still waiting.

In `Stories`: `public bool Busy_ { get { return telling != null || cut.Count > 0 || due.Count > 0; } }`
In `StoryTour`: wait for `!st.Busy_` (60 s) in both runs before `InTurn`, and FAIL if it is still busy. In `InTurn`, FAIL with the names for every beat of the `Book` that has a line, is in `Shown_` and is not in `Told_`.

The words over `InTurn` also promise "none begun before the one before it had ended". Only the `turns` run looks at that, for its two lines. A line cut by the use key does overlap, rightly; mend the words, not the check.

## Mend 2, advised: some lines belong to their land
Waiting lines now go over a border. For a find that is right: it comes once in a life. But a line about where one stands would be told in the next land: "From here you can see both banners at once", "The stair goes up into the cloud". Such a line is not lost if dropped: it has not been shown, so it comes again when the player does. The same holds for what people say.

At the change of land, where `due.Clear()` was:
`if (id.Length > 0) due.RemoveAll(d => d.Value.land != id && d.Value.found.Length == 0);`
With `id.Length > 0`, a moment without a land drops nothing. A line already up goes on to its end.

## The new `turns` step
- The save is right: Wei Zhaoyan met, the Swordsman laid down, the sword not found. Both lines are then due at the same word, and by `Weight` the end of the tale goes first.
- Its times fit: the first line lasts about 8 seconds, the other word 2, and the line comes back within the 6 allowed.
- **It does not cross a border.** `Arrive` goes to the gate of the same land. So "told in the next land too" is not proven by any run. Either say so in `faults.md`, or look at it once by hand: search a secret near a border and step over it.
- The usual wait for a line grew from 12 or 25 seconds to 30. That is not a weaker check: the engine's own words can stand 18 seconds, and are now read first.
- `fallenBattlefield slain` says FAIL for `generalStands/night` today already (`n16c-general`), as he is laid down before it. Do not count that one against this patch.

## Where it goes
Part A5, after part A. It goes on today's files, where the story chains and the quay check already are. I found no other waiting patch that changes these four files. Pack only; nothing in the save changes.

## Second reading: `6a6033fa` and `6d49d24f`
Only what changed was read. The author compiled it outside Unity with part A's game code, exit 0; I did not repeat that. It still goes on today's files. Never run.
- **Mend 1 is in.** Both runs wait until nothing is up, cut or due, and fail after a minute. A line that began and was not told to its end is now named as a FAIL.
- **Mend 2 is in, with a difference I agree with:** what somebody said is kept over a border too, not only finds. It still makes sense a few seconds later. Lines about a place, a seat or an hour are dropped before they begin, and come again there. A moment without a land drops nothing.
- **The border is now tested.** The `turns` run goes to the Southern Wilds during the first line, and the second must be told there. The game counts the land by where the player stands, not by what has loaded, so a slow load cannot make this step fail wrongly.
