# Tonight's last pack (C2b): what was read, 2026-12-24, 23:05

By `cleanup-1-4`, by reading. Nothing was compiled, tested or seen by me. On a throwaway index all 16 cleared drafts go on together, in the order below, and also with `low-doors` among them.

**Cleared (all in `faults/`), in this order:** `doors-mend-A`, `doors-mend-B`, `founder-trial`, `door-at-night`, `sword-key-in-flinch`, `mount-in-a-lane`, `round-the-mount`, `ice-and-lava-lines`, `drink-when-land-is-in`, `stick-by-time`, `mount-seen-again`, `mount-tells-nobody`, `sword-called-off`, `use-key-in-the-dark`, `out-of-the-water`, `movement-checks`.

**Not cleared**
- `low-doors`: **cleared later, 23:13**, with its clamp made. It goes in last, after `movement-checks`.
- `room-for-you` (`house-folk-wait` is withdrawn): read, **not cleared**, two mends asked. Two people can wait for each other for good, since whoever waits does not turn (32 of 827 runs of a small script over the built rooms; none with the turn made first). And people leaving together pass through each other (under 0.4 m in 85 of 355 rooms; none if one gets up at a time).
- `doors-mend-A`: **back with its author.** In the C2 pack `DoorTour` broke off: it reads `on.name` after the page was built anew (`DoorTour.cs:164`). My reading missed it. To be read again.
- `land-mends/9-goldsteps-boat`: the Isles must be built again, so not tonight. The landing still has to be looked at for a tree or stone.

**What was looked at hardest**
- **The quick double press (`doors-mend-A`):** every press on a page goes through `Folk.Answer`, which now refuses while the page is new (0.35 s from the first picture after it was made), while an answer is awaited, and when no page is open. Close and Esc do not ask. A page closed meanwhile stays closed, and what was won is still told. "What is yours" closes its menu before it asks, so it still opens. The checks that press pages wait 0.6 s or more.
- `drink-when-land-is-in`: the tiles asked for lie within the ground's own radius, far inside the 770 m the streamer keeps, so it cannot wait for good.
- `founder-trial`: the 'library and gear' promise stays; I did not follow it to its page.

**Known and small:** round the mount people step up to 1.65 m off their path, and nothing asks for floor there: by a quay one may walk on air for a moment.

**Must be run, since nobody has:** the compile; `doorArts`, `doorOwnSect` and `doors` tests; `doors-check.py` (a line "LOOK the second press came ..." means the double press was not tried: run it again); `rooms`, `hunts`, `life`, `moves`.

## Later the same evening, 23:20: twenty are cleared
This replaces what is said above of `low-doors`, `room-for-you` and `doors-mend-A`. By reading; nothing compiled or run by me. All twenty go on together on a throwaway index, in this order: `doors-mend-A` (23:15), `doors-mend-B`, `founder-trial`, `doors-mend-D`, `door-at-night`, `sword-key-in-flinch`, `mount-in-a-lane`, `round-the-mount`, `seller-before-buyer`, `ice-and-lava-lines`, `drink-when-land-is-in`, `stick-by-time`, `mount-seen-again`, `mount-tells-nobody`, `sword-called-off`, `use-key-in-the-dark`, `out-of-the-water`, `movement-checks`, `low-doors`, `room-for-you` (23:19).
- `doors-mend-A`: the button's name is taken before the press; a part that breaks off is a FAIL and the tour goes on.
- `doors-mend-D`: a press that throws is undone and told, and the days go on. It needs the engine packed again.
- `seller-before-buyer`: the seller one faces goes before the buyer beside them. Stories take either. It measures through walls, as before.
- `room-for-you`: who waits turns first, and one gets up at a time. Coming in together, two people may still be 0.34 m apart in `resRichARoom1` and `sectHallSideRoom8`.
- **The home:** `home-1-engine` (after `doors-mend-D`, `engine.ts`) and `home-2-unity` (`DoorTour.cs`, and the use key in `Rig.cs`) no longer go on. Both are to be cut again once C2b is in main.
