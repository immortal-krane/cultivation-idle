# Checks on the laptop

For the Claude session on the laptop, written 25 December 2026 by the coordinator on the main PC. The owner asked for it ("how should i let you run on the laptop"). The main PC builds; the laptop plays checks that need no mouse, and measures speed on a weak graphics chip.

The owner copies the folder `AscendantDao-laptop` (made on the main PC's drive F:) to the laptop. In it: `World/` the packed game, `scripts/` our check scripts with their folders, this file.

1. Read `CLAUDE.md`, `Home.md` and `Reference/Mistakes.md` (run `node ../ascendant-dao-notes/sync.mjs` first), then this. Change no game code, build nothing, never deploy from here.
2. **The owner's saves.** Every start of the game gets `-account <a folder of your own>`. Never start it plainly by double click, never touch `AppData\LocalLow\Ascendant Dao`.
3. The laptop on its charger, nothing else running. Stop if less than 3 GB of memory is free. If the owner plays a game, stop ours.
4. First the speed: `measure-here.cmd` beside `AscendantDao.exe` (half an hour, both settings). Read the script first; its starts have no `-account`, so add one before you run it.
5. Then the checks: put `World` at `unity/Builds/World` and the scripts at `unity/out/` of the repo there. The paths in them name `C:/Users/keife/Project/cultivation-idle`: change them if the repo stands elsewhere. Try one land's story check (Azure). Its result must be the same as on the main PC (`TEST-RESULTS.md`) before anything else from here counts.
6. Then, one game at a time: the stories of all 16 lands, the rooms by the alphabet, the walks. Nothing that needs the real mouse, and no comparing of frame times with the main PC's.
7. Results as one short table in `Reference/Laptop-checks.md` (the notes), then sync, so that the main PC reads them. Pictures of faults stay in the folder.
8. Small jobs go to Sonnet 5.6.
