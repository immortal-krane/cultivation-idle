# The gate of a walled yard can be shut and opened by hand (G39)

Compiled outside Unity on top of the 80 patches of set-10 (game, editor and pack: 0 errors). Not seen in Unity or in the game.

**What it does.** A yard's gate is picked as before (`compoundGate`, `compoundGateRich`). What is drawn is the bare gatehouse, with two leaves hung in it, standing open.
Somebody on foot who has stopped 1.4 to 2.6 m before the opening and looks at it may shut it with the use key, and open it again with the same key.
A shut gate opens by itself when:
- one of the town, or somebody with a name, is within 3 m, or any other body is in the opening;
- the cultivator walks up to it, or comes back to it after going more than 4.5 m away;
- the cultivator is more than 40 m away, or its tile comes in again.

It stops nobody once it begins to open. It cannot be shut while somebody is in the way, nor from a mount or in the air.

**The word.** A house's door has no key and no words: it opens for whoever is near. So there was nothing to take over. The prompt is the one word "Close", which the game already has on its buttons. A shut gate shows no prompt, because the game has no lone word "Open".

**Needs** the pieces `compoundGateBare`, `compoundGateRichBare`, `yardLeaf` and `yardLeafRich` in the kit. Where one is missing, or a land gives its gates a look of their own, the old gate is drawn; a missing piece is named in the builder's report.

**Files.** New: `Editor/LandYardGates.cs`, `Scripts/Game/YardGate.cs`, `Scripts/Game/YardHand.cs`. Small changes: `Editor/FoothillsKits.cs` (what is drawn), `Scripts/Game/Rig.cs` (last in the use key's order), `Scripts/Game/SaveKeeper.cs` (the prompt's place).

**Switch.** `-oldyardgates` in the builder gives the old gates in one piece; in the game the leaves stay open and ask nothing. Nothing saved, no new words, no sound.

**To look at**
- A plain and a rich gate, open: each leaf lies along the passage's wall on the yard's side, and does not stand in the wall or the step.
- Shut: the leaves meet in the middle without a gap one sees through, from the street and from the yard.
- Shut it, stand still, and wait for one of the town: it opens before they reach it.
- Shut it, walk at it: it opens and does not hold you. Shut it, go off, come back on a mount at full speed: it is open in time.
- The use key beside it still talks, sits and calls the beast as before.
- From 50 m and more: the gate's look does not change as its far model comes in.
