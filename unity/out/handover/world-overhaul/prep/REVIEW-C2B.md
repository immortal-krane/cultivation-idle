# Tonight's last pack (C2b): what was read, 2026-12-24, 23:05

By `cleanup-1-4`, by reading. Nothing was compiled, tested or seen by me. On a throwaway index all 16 cleared drafts go on together, in the order below, and also with `low-doors` among them.

**Cleared (all in `faults/`), in this order:** `doors-mend-A`, `doors-mend-B`, `founder-trial`, `door-at-night`, `sword-key-in-flinch`, `mount-in-a-lane`, `round-the-mount`, `ice-and-lava-lines`, `drink-when-land-is-in`, `stick-by-time`, `mount-seen-again`, `mount-tells-nobody`, `sword-called-off`, `use-key-in-the-dark`, `out-of-the-water`, `movement-checks`.

**Not cleared**
- `low-doors`: its stoop is kept a moment after the view has come down by itself, so the view can dive to -24 on the way out of a house, and to about -40 when pulled down by hand at a door. One clamp mends it (sent to the author). If it is not back in time it stays out; the rest does not need it.
- `room-for-you` and `house-folk-wait`: two drafts for one thing, on the same lines. Not read to the end. At most one goes in.
- `land-mends/9-goldsteps-boat`: the Isles must be built again, so not tonight. The landing still has to be looked at for a tree or stone.

**What was looked at hardest**
- **The quick double press (`doors-mend-A`):** every press on a page goes through `Folk.Answer`, which now refuses while the page is new (0.35 s from the first picture after it was made), while an answer is awaited, and when no page is open. Close and Esc do not ask. A page closed meanwhile stays closed, and what was won is still told. "What is yours" closes its menu before it asks, so it still opens. The checks that press pages wait 0.6 s or more.
- `drink-when-land-is-in`: the tiles asked for lie within the ground's own radius, far inside the 770 m the streamer keeps, so it cannot wait for good.
- `founder-trial`: the 'library and gear' promise stays; I did not follow it to its page.

**Known and small:** round the mount people step up to 1.65 m off their path, and nothing asks for floor there: by a quay one may walk on air for a moment.

**Must be run, since nobody has:** the compile; `doorArts`, `doorOwnSect` and `doors` tests; `doors-check.py` (a line "LOOK the second press came ..." means the double press was not tried: run it again); `rooms`, `hunts`, `life`, `moves`.
