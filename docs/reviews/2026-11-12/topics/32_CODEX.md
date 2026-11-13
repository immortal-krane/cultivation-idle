# 32 — Cultivation Codex

## Existing foundation
Review counted 1,572 base items and 441 monsters. Codex also records techniques and spirit beasts across lives. Story is deliberately excluded from collection completion; keep that distinction.

## Observed issues
Item search counts all matches but renders only the first 60 without pagination. A fully discovered catalog has 85 base items with 'pill' in the name, so results can become inaccessible. Add pagination/load more or a clear scoped limit.

Bestiary 'Hunt it' opens generic Combat rather than its exact region/monster. The engine already exposes item-use information, but cards emphasize sources. World-event source links currently point to World and must be updated when events move to Combat.

## Proposed improvements
Search across categories; filters for discovered/undiscovered, realm, source, and type; remembered tab/search/folds; recent discoveries; a focused detail view. Preserve unknown identity and drop concealment consistently.

Show where an item comes from, what uses it, current ownership, quantities obtained, relevant grade handling, and links to actual targets. Keep collection counts based on the same definitions as displayed records. Audit special/unavailable entries rather than creating impossible completion targets.

## Animation
Brief first-discovery stamps, quiet panel transitions, stable list position, and optional completion milestones. Never make every opened card replay its discovery celebration.

## Acceptance
Every counted search match can be reached, all source links land correctly, filters do not alter historical completion, and mutually exclusive stories do not block collection completion.
