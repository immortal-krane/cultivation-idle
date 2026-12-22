# When the owner says they are not playing

Written 2026-12-21, 19:50. Goal: as many lands finished as possible by 2026-12-25. Start nothing here until the owner says so.

1. The Ember Wastes pack did NOT finish: at the owner's word Unity was ended by force at about 19:54 on 2026-12-21, part way through
   packing. The land's rebuild, the join and the Unity checks had finished before that (19:40). Open the editor with
   `-executeMethod AscendantDao.EditorTools.ConnectClaude.Run`, read its console for damage from the forced end, then pack again.
   Do not trust `unity/Builds/World` until that new pack has succeeded.
2. Build the house sets for lands 8 to 16 in Blender (`art/blender/landhomes/all.sh`, about a minute each). It needs no Unity,
   so it can run beside step 3, but not beside a game check.
3. One session at a time in the Unity editor, each on Opus 5.6, medium effort:
   a. Ember Wastes, `prep/05-emberWastes.md`. Advice: apply the patches and its border and colour changes BEFORE packing. A third land rebuild
      and join is about 11 minutes and saves a second 27-minute pack.
   b. Patches, all before any house set is installed: `shared-homes`, `border-country`, then `small-fixes` and `stories` if they are
      there. None has been compiled. Then dry run Red Dust and compare its counts, as `shared-homes.md` step 3 says.
   c. Clean-up of lands 1 to 4 in ONE run with one join and one pack (`prep/cleanup-1-4.md`), about an hour plus checks. Advice: before the
      new lands. The owner may say otherwise.
   d. Lands 6, 7, 8 and on, from their sheets. Install a land's house set only after b.
4. Being written now: lands 13 to 16 (session prep-13-16) and the last two patches (session prep-code).
