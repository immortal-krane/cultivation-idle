# Save compatibility (27 December 2026)

- **Save version 170** (`SAVE_VERSION` in `src/engine/state.ts`). The packs from C1 to F2 all carry it. Nothing the overhaul did in Unity changed the save's shape; the versions moved with the website.
- What the last three added (`src/engine/save.ts`):
  - **168**: "Keep my distance" for a person, and the day a Jealous Heart last ended. Both may be missing.
  - **169**: what lessons to a disciple have spent and not yet given back. Worked out from their progress for old saves, never more than they had.
  - **170**: how much late play a season still takes, when a season's techniques are ready again, a treasure told to keep its rank, Blood Pearls. All may be missing. Imprints a season's cultivator spent on four perks that do nothing there come back.
- An older save is brought up step by step when it is loaded. F1's check with older saves passes (`f1/versions.txt.log`, 9 lines).
- Rule for later: what must be remembered is read from what the save already holds before a new field is thought of. A new field means a higher `SAVE_VERSION`, a migration, and the website able to load it.
- Checks run on fresh `-account` folders. The owner's saves are never opened.
