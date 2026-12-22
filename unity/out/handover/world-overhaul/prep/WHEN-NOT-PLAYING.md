# When the owner says they are not playing

> **2026-12-22, 13:40:** lands 6 to 8 are built, committed and pushed (`3c3a390d`). `unity/Builds/World` is a good pack of 11:22 (save 170) with their second build. Their third build goes into the lands 9 to 12 pack: run `unity/out/overhaul/g6/NEXT-PACK.md` on it. `finds`, `shop-keepers` and `stray-crags` are in: do not apply them again. Unity is with lands 9 to 12.

> **2026-12-22, 07:30:** lands 1 to 4 are finished (`67836a68`); `unity/Builds/World` was a good pack at 05:53. Item 3c is done. The clean-up's three patches and `faults/` 1 to 4 and 6 to 10 are in: do not apply them again. Lands 6 to 8 are being built by their own session.
>
> **Earlier on 2026-12-22:** Ember Wastes is finished and `unity/Builds/World` is a good pack (2026-12-21 23:26). **In the project and committed: `shared-homes`, `border-country`, `small-fixes`, `stories`. Do not apply them again.** Not applied: `stories-13-16`, `stories-models`, `model-seats`, the clean-up's patches and those in `faults/`. Items 1, 3a and the first four patches of 3b below are done. Next is 3c, the clean-up of lands 1 to 4.

Written 2026-12-21, 19:50. Goal: as many lands finished as possible by 2026-12-25. Start nothing here until the owner says so.

1. The Ember Wastes pack did NOT finish: at the owner's word Unity was ended by force at about 19:54 on 2026-12-21, part way through
   packing. The land's rebuild, the join and the Unity checks had finished before that (19:40). Open the editor with
   `-executeMethod AscendantDao.EditorTools.ConnectClaude.Run`, read its console for damage from the forced end, then pack again.
   Do not trust `unity/Builds/World` until that new pack has succeeded.
2. **Done 2026-12-21:** all eleven house sets (lands 6 to 16) are whole and looked at. What every structure's state is: `structures.md`.
   Left for a moment when no other Blender is running: put the redrawn kit pieces in the kit, about 10 seconds each,
   `blender --background --factory-startup --python art/blender/steamkit/build.py -- --set dunes` (then `highland`, `fens`, `isles`, `fallen`), and let Unity import.
   New since: the hollow skull (`fallen`), the drowned town (`fens`) and the wreck's figurehead (`isles`).
   New 2026-12-22: 48 hidden finds (`finds` set and `finds.patch`, once for all lands: `finds.md`), rooms for five sect halls (a `use` word in sheets 5, 6, 10, 11), marks in the Glass Field (`ember`), Kilnrow's own mine (`caves`, `../regions/04-redDust.md`).
   Do each with its own land. `secretStone` (Soul Valley) needs today's kit rebuilt with `chain.py`.
3. One session at a time in the Unity editor, each on Opus 5.6, medium effort:
   a. Ember Wastes, `prep/05-emberWastes.md`. Advice: apply the patches and its border and colour changes BEFORE packing. A third land rebuild
      and join is about 11 minutes and saves a second 27-minute pack.
   b. Patches, all before any house set is installed: `shared-homes`, `border-country`, `small-fixes`, `stories`, then
      `stories-13-16`, `stories-models` and `model-seats`, each by itself. All seven compile in a copy (0 errors); at 22:50 the first four were in. Then dry run Red Dust and compare its counts, as `shared-homes.md` step 3 says.
   c. Clean-up of lands 1 to 4 in ONE run with one join and one pack (`prep/cleanup-1-4.md`), about an hour plus checks. Advice: before the
      new lands. The owner may say otherwise.
   d. Lands 6, 7, 8 and on, from their sheets. Install a land's house set only after b.
4. All paper work is done (2026-12-21 evening): lands 5 to 16, the clean-up and seven patches. Patch order: `shared-homes`, `border-country`,
   `small-fixes`, `stories`, `stories-13-16`, `stories-models`, `model-seats`. The first four can be checked in one line; the others one after another. All seven
   compile with Unity's own compiler in a copy: 0 errors, no new warnings. What the last two need: `stories-models.md`.
   - `woods.grove`, `woods.lone` and `woods.bare` do nothing until pasted into the plans: lines are in `small-fixes.md`. First rebuild Willowmere
     without them: its landing should have 5 people, not 4.
   - Pictures of lands 13 to 16 are older than their last build (12-17, 12-18): look again first. Cloudpiercer's black blocks may be a shader fault.
   - Stories for lands 13 to 16 are typed in `stories-13-16.patch`; `stories-13-16.md` says which wait on the owner or on fresh pictures.
