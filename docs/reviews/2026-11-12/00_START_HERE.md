# Ascendant Dao — complete review reference

This is the consolidated reference for the discussion beginning with Monsters and ending with the Cultivator Overview recommendation.

## Scope and authority
- The game project was reviewed read-only. Creating this separate reference package does not authorize changes to the game.
- This package contains recommendations and previously reported findings, not implemented changes.
- It is an organized synthesis, not a verbatim chat transcript. Earlier sections were consolidated from retained review notes; later sections include the detailed recommendations available in the conversation.
- Treat numerical examples and bug reports as observations from the review snapshot. The project is changing: reproduce each issue against the current checkout before editing.
- Preserve the user's latest direction: exactly 3,000 Dao-bound worlds; attaining a Dao lights its corresponding world; World Events belong in Combat; opening the game should present a main game page rather than default account screens.
- Preserve existing saves, earned rewards, stable identifiers, and purchased or unlocked progression.
- The existing game's mechanical truth takes precedence over hardcoded interface estimates. Proposed changes must be explicit.
- No source code, credentials, player saves, private account data, or game assets are included.

## Read in this order
1. 01_CLAUDE_HANDOFF.md — operating constraints and implementation approach.
2. 02_MASTER_REVIEW.md — every numbered topic in one document.
3. 03_PRIORITIES_AND_FINDINGS.csv — review findings with status and acceptance criteria.
4. 04_IMPLEMENTATION_ROADMAP.md — dependency order.
5. 05_VALIDATION_SCENARIOS.md — meaningful end-to-end checks.
6. topics/ — individual documents for focused work.
7. animations/ — the animation specification across pages.

## How to interpret labels
**Observed in review**: source behavior or a controlled in-memory result described during review.
**Prior review finding — revalidate**: retained from an earlier review; do not assume it remains unfixed.
**Proposal**: a design recommendation, not a current feature or a user-approved implementation.
**Future option**: deliberately lower priority; not required to complete the core polish pass.

The package intentionally starts at Monsters. The separate earlier techniques-ranking audit and earlier generated visual-reference assets are outside this requested span; techniques are covered where they interact with Combat, Dao, presets, and Codex.
