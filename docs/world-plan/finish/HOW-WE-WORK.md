# Who does what, and how nobody gets in another's way

28 December 2026, by the coordinator (`local_5a6ba302-0b4c-4cc3-9c10-35c9ca4f590d`). The work goes in three rounds. Nobody stops after the first.

1. **Judge.** Every row of your file gets a state, with evidence. Existing work is looked at first; nothing is changed in this round.
2. **Build.** What is `missing` or `partial` and needs no Unity: write it, with a focused test, in your own files. Best first: what a player would miss most, then what many places gain from.
3. **Prove.** When the expansion's pack is there: play your entries by the checks, look at pictures at full size, mend, play again. Only then `done`.

| Session | Rows | Writes in |
| --- | --- | --- |
| ex-lands-1 | `lands-a` (Willowmere, Azure, Red Dust, Soul Valley) | `src/steam/spots/more/` and `record/` of these lands |
| ex-lands-2 | `lands-b`, `lands-d` (Frostpeak, Cloudpiercer, Venom; Ember, Coast, Sands, Isles) | the same for these |
| ex-lands-3 | `lands-c`, `houses` (Marsh, Fens, Kunlun, Battlefield, Wilds; shared buildings) | the same, and `src/steam/rooms/` |
| ex-shared | `shared`, `wider` | `src/engine/systems/world/`, `src/steam/works/`, `src/steam/living/`, `src/steam/checks/`, `src/data/steamWorks.ts` |
| the expansion (`local_31362592-e407-418a-98d9-cc6421b128c2`) | proof in Unity: borders, ways, rooms, packs, walks | all C#, `shared/`, layouts, kit, everything that is generated |

All work in the one checkout `.claude/worktrees/world-save` on `steam-lore`.

- **No C# file, nothing in `shared/`, `scripts/spots-layout/` or `unity/` is edited by anyone but the expansion**: Unity takes such edits in by itself in the middle of a run. Write a patch into `docs/world-plan/finish/patches/` (try it with `git apply --check`) and tell the expansion.
- Something needed in another's file: send them the lines. ex-shared decides about the engine.
- The shape of the save stays as it is (172). Whoever thinks they need a change asks the coordinator first.
- Generated files (`ship-spots.mjs`, `ship-map.mjs`, the engine's pack) are made by the expansion before a pack, not by you.
- Tests: only the file and case that covers the change, `--maxWorkers=2`, never two sessions' worth at once if the PC is slow. No type check or lint of the whole project, no `verify`, no `/ship-game`, no deploy.
- Quiet windows for frame times: while the coordinator or lands-13-16 says so, only read and write small files. No Unity, Blender or packed game but by the session whose turn it is.
- Commit by name, small and often, titles that say what changed for the player; push `steam-lore` after each piece. Never stage what is not yours, never stash, never merge into `main`. The repo is public: no assignment file, no audit page, nothing private.
- The week's usage must last until 1 January. Sorting, counting and reading against a list go to a Sonnet 5.6 helper (Agent with `model: "sonnet"`), at most two at once; you check what comes back. Reports to the coordinator are short: what is done, what is next, what waits for whom.
- Fortnite open on this PC, or the word "pause": stop everything at once.
