# Second pass: the rules for every helper

1. **NEVER type `python -` in any form**, no heredoc into python either. It opens a prompt that hangs. Write a script file and run that, or use `python -c`. Six helpers have broken this.
2. Work in `C:/Users/keife/Project/cultivation-idle/.claude/worktrees/world-save` (branch `steam-lore`). No commit, no push, no stash, no branch: the main session commits. Do not open, start or call Unity or any unityMCP tool. No Meshy, no generated or fetched images. No deploy. The website is not touched.
3. Read `HOW.md` ("For every helper") first, then your part. What the owner asked is in `ASKED.md` (Part 1, entries; Part 2, systems) and `asked.json` by number. What was done and is left: `record/<land>.json`, `CHECKLIST.md`, `OPEN.md`.
4. Touch only your own files. If you need a change in somebody else's file, say so in your report, with the exact line.
5. Words the owner has approved stay as they are: `src/steam/spots/lands/willowmere.ts`, `src/steam/tasks/lands/willowmere.ts`, every `shipped.ts`. Nothing is added to an `APPROVED*` list. All new words are drafts.
6. Never weaken, skip or loosen a test. A wrong test is reported, with why.
7. The machine is small: Vitest with `--maxWorkers=1`, only the files you need; stop under 1.5 GB of free memory. Leave no program running.
8. The voice of the writing: plain, dry, warm, exact; British spelling; no long dashes; nobody secretly powerful, no treasure in every house, pay in small things. The old soul sect stays nameless and nobody hints at who killed it; the cause of the Eighth Peak is never told; no hints about the Blood Moon beyond what stands there; the planned main story is not touched. No names of our weekdays or months, no words of our own time.
9. Say honestly what you did not do. "Done" is for what works in code and is tested; what needs Unity is `left`.
