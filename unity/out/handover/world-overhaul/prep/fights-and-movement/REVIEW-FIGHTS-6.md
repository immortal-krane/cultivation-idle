# Fights 6 (`a37fb0fc`), read 2026-12-24, 23:10

By `cleanup-1-4`, by reading. Nothing was compiled, run or seen by me. **The owner has not said yes, so it goes into no pack.**

**Verdict: `1-kinds` reads right, with one small mend to make. `2-terrors-habits` reads right but for one mend. Both go on after tonight's sixteen drafts (tried on a throwaway index).**

**Later (`d593367e`): both mends are made and right. Both patches are cleared, by reading, and still go on after tonight's sixteen drafts. They wait for the owner's yes.**

## To mend (done)
1. **`2-terrors-habits`: venom before the first blow.** `terrorHabit` drains vitality from the moment the terror comes at them, but `engaged` is only set by the first blow, on either side. Somebody who keeps away for most of a minute falls under half their vitality with `engaged` still false, and the rule asked at the door ("whole enough") can then turn them away in the middle of the fight. *Way out:* set `engaged = true` where the venom first takes something.
2. **`1-kinds`: `owed` has no upper end.** A beast that waits its turn is paid all of the wait back, at most down to 0.3 s between blows. By the numbers the wait is short, but a pack held up for some seconds pays it back in a row of quick blows. *Way out:* never owe more than one `every`.

## The five questions
1. **A blow lost or fallen twice in a run:** no. `told` is set with the one call that strikes, and the call at the end asks for it. A page stops the run where it is and it goes on after. A stun, a fall and going home end it with no blow, as a stun during the drawing back does today.
2. **The player as a wall or a roof:** no, on any layer, since a CharacterController is passed over by its type. The beasts themselves are on layer 2, which `Solid` leaves out, so they do not stop each other or themselves either.
3. **The body on again:** yes. Every living beast comes by that line each frame, going home and roaming too. After a charge that stopped at somebody it may stay off until they part (it stands 0.3 m from them, and 0.4 is asked): nobody is pushed, and blows do not ask the collider. A fallen one has all of them off anyway.
4. **`damage.mjs`:** the same steps in the same order as the C#, on open ground. Not in it: walls, slopes, keeping out of each other's way, looking again after 0.3 s, pages, stuns.
5. **The habit's clock:** the client cannot tell more than really went by, and a page adds nothing. Leaving the lair clears the habit, and heals the terror with it, so nothing is won. An art not aimed at it does not count for the backlash, as the author says.

**Only the game can say:** charges on slopes and among trees, how pacing people look, whether a lane is seen in time.
