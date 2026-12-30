# One full stop after an answer, not two

For the pack after World-e5. A slip of punctuation; no word of the text changes.

- **What was wrong:** who tells something wrong reads what it was, and the game put a full stop after the answer even when the answer has its own: "No. It is this: It is well. Go on..". Three answers have one: "Stop. It is done." (Azure Foothills), "It is well. Go on." and "A mole. Speak to him." (Willowmere).
- **Files:** `src/steam/works/judge.ts`, `src/steam/works/judge.test.ts`. The engine has to be packed again.
- **Test:** `npx vitest run src/steam/works/judge.test.ts --maxWorkers=1`: 3 passed with the mend; without it the new case fails on the two stops. Run in a copy, not in the shared folder.
- **Rows:** none waits for it.
- **Off switch:** none. Saves: untouched.
- **To look at:** tell one of them wrong on purpose and read the line.
