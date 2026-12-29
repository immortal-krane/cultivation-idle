# Three things to look at in the Great Jaw's cave and in the wreck's hold

Goes on after set 1. Compiled outside Unity, not run in the game. No land build, nothing saved.

The check was right: neither room had any words. The wreck's hold would have failed next, as soon as it let one in.
The six lines are new words, so they **wait for the owner** (`WORDS-lands-c-2.md`). Until a yes they show only with `-waitingwords`; a yes is `AllCaves = true` in `Stories.Below.cs`.
Without the flag both rooms go on failing "fewer than three things to look at". That is the true state, and the check is not changed for it.

Look at: `under` with `-waitingwords`. Each of the six is asked from beside it, and none is asked through a wall.
