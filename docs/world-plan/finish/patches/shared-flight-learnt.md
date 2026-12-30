# Flight is learnt at Foundation (card c76). Ready, and OFF

- **Do not turn it on** until the early ways in `SIX-ANSWERS.md` are walked and the coordinator says so. Without `-learnflight` nothing changes: everybody flies.
- With `-learnflight`: below Foundation the F key says so and does nothing, and the line of keys leaves "fly" out. Asked at each press, so a breakthrough counts at once. Nobody in the air is put down.
- Only the key asks. The checks call `Walker.Fly()` and fly as ever.
- A game without a save, or with no realm known, refuses nothing.
- **The one new line, approved by the owner on 29 December 2026:** "You cannot stand on a sword yet. That is learnt at Foundation Establishment." The yes is for the words. Flying stays as it is until every early route, other transport, old saves and stuck recovery are walked.
- Files: `Walker.cs`, `SaveKeeper.cs`, `Hud.cs`. Tried with `git apply --check`; not compiled, not seen.
- For release: `MustLearn` becomes true by itself and a flag turns it off, in one line of `Walker.cs`.
