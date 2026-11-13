# 43 — Cultivator Overview

## Recommendation
Add one useful in-game home page. It is separate from the opening main menu: the menu welcomes/selects; the Overview helps a loaded cultivator decide what to do.

## Proposed cards
- Identity and current realm/stage.
- Current activity with actual progress and a Resume/Manage link.
- Next breakthrough requirements and missing preparation.
- Queue status, current job, and why work is blocked.
- Important injuries and expiring effects.
- Ready crops, hatches, completed tasks, or rewards.
- Relevant active/upcoming World Events.
- A small set of pinned goals.

Use derived state from existing systems. Do not duplicate ownership or invent another progression counter. Show high-priority actionable states first and keep less useful details collapsed.

## Interaction
Every card should lead to the correct tab/card/action. Show actual costs and lock reasons where an action is offered. Preserve the return path and scroll. A card count should reflect actions the player can meaningfully take, not every hidden future unlock.

Keep the summary bounded. This is not a second copy of every management page or a permanent stack of warnings. Allow simple customization/pinning if it improves focus.

## Presentation
Use a calm character scene or compact identity panel, stable cards, quiet progress, and restrained ready-state highlights. Aggregate routine rewards. Respect large text, mobile, reduced motion, and visual effects settings.

## Acceptance
On return the player can identify current work, the next useful goal, and anything that stopped. Every displayed value agrees with its source page, and navigation reaches its advertised target.
