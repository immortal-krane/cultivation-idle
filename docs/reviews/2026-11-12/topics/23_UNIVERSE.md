# 23 — Universe with exactly 3,000 worlds

## User direction
Create a universe containing exactly 3,000 worlds. When the player attains another Dao, its corresponding world lights up.

## Proposed model
Use one stable Dao ID for one stable world ID. World identity and map position must not depend on array ordering, current filters, daily rolls, or whichever Dao was attained most recently.

Represent Dormant → Awakened → Developing → Mastered as clearly defined visual/progression states. The exact later development rules are a proposal; the central requirement is the first-attainment awakening.

Keep permanent discovery/world history distinct from current-life Dao attainment. Reincarnation may change current-life comprehension according to existing rules without erasing a permanently awakened world.

## Universe presentation
Use a readable cosmic view with clusters and progressive detail rather than 3,000 equally complex DOM cards or active 3D worlds. Support search, filters, zoom, selection, focus on newly awakened worlds, and an accessible list/detail alternative.

A world detail should identify its Dao, awakening state, current-life progress, milestones, and any implemented development benefit. Link to Study this Dao and return from Dao Comprehension through View its world.

## Awakening animation
Light one actual world, briefly trace the connection from the Dao, and show a short discovery message. Batch large migrations/offline awakenings. Never replay the first-awakening reward on every render, reload, or life.

## Acceptance
Exactly 3,000 unique IDs exist; no duplicate worlds; stable positions; reordering/filtering preserves identity; old earned progress maps correctly; first attainment triggers once; the universe remains usable on mobile/reduced motion.
