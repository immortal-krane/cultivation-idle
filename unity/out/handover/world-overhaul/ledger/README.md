# How the finish checklist is worked

The owner's assignment of 25 December 2026 is `Ascendant-Dao-Unity-Finish-Overhaul-Claude.md` in the project root (not in git: the repo is public). Every line of it has a row in `rows.json`; `FINISH-LEDGER.md` shows rows and words together (made by `report`, also not in git).

```
node unity/out/handover/world-overhaul/ledger/ledger.mjs find <words>
node unity/out/handover/world-overhaul/ledger/ledger.mjs set L1234 state=missing "next=..." 
node unity/out/handover/world-overhaul/ledger/ledger.mjs split F022 "part" "part"
node unity/out/handover/world-overhaul/ledger/ledger.mjs batch <file>   # many rows at once, one a line: "L1234 state=missing | next=..." or "L1460-L1465 state=context | note=..."
node unity/out/handover/world-overhaul/ledger/ledger.mjs check
```

**States.** `unmapped` nobody has judged it. `context` it explains and asks nothing (say why in `note`). `same` another row covers it (`ref`). `missing`, `partial`, `unverified` as they say. `held` the owner said no or not yet, or must decide (`decision` names the entry in `OWNER-DECISIONS.md`). `present` the audit found it, not checked by us. `done` only with `build`, `evidence` and `seen` (how: check name, picture at full size, played, heard).

**Words of the assignment and our states.** Its "Unreviewed" is `unmapped`; "Proposed" and "Approved" are `missing` with the draft named in `next`; "Implemented", "Compiled" and "In progress" are `partial`; "Tested" and "Visually verified" are `partial` while anything is left and `done` when nothing is, with the check or picture in `evidence` and `seen`; "Complete" is `done`. "Manually played" is only ever the owner's.

**Rules**
1. A picture proves no motion or sound; a check proves only what it checks; a line in the code proves nothing seen. "Heard" can only be the owner.
2. Read `OWNER-DECISIONS.md` before calling anything missing or drafting it. Never turn a "no" into work. No main story, no 2D art, no new people or creature models, no Meshy, no motion clips.
3. Many asks in one line: `split`, one row per ask that can be true or false alone.
4. Search newer code, drafts in `prep/` and `faults/` before calling a thing missing.
5. New drafts are patches in `prep/faults/`, read by cleanup-1-4 before they go into any pack. Everything after C2b goes into the next pack, never into C2b.
6. One writer per range of lines (below). Commit `rows.json` alone, by name, with `git add -f`; if it was changed meanwhile, read it again and set your rows again.

**Who judges which lines**

| Lines | What | Session |
| --- | --- | --- |
| 1-111, 5349-5639 | the assignment, second-look findings | the coordinator |
| 908-1459 | today's state, repairs, visual direction | cleanup-1-4 |
| 1460-1921, 4634-4822 | lands 1 to 5 | second-look-1-5 |
| 1922-2170, 4823-4907 | lands 6 to 8 | lands-6-8 |
| 2171-2513, 4908-5034 | lands 9 to 12 | prep-9-12 |
| 2514-2857, 5035-5152 | lands 13 to 16 | prep-13-16 |
| 2858-3299 | discoveries, caves, insides, life, activities | living-world |
| 3300-3799 | quests, small details, fights, movement, map, sound, speed, beyond | prep-code |
| 3800-4633 | process, records, rules, the old general brief | prep-6-8 |

## Rows that close with others (28 December)

`parts` names the rows under a heading, `ties` the rows of the expansion that answer one of ours (`tie`: full or part). `node parts.mjs` says what could close and what is left, `--write` writes it, `--land willowmere` lists by place what one look there closes. What to run in which round: `ROUNDS.md`.
