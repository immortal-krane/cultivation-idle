# 22 — Shared animation direction

The full page-by-page specification is in animations/01_ALL_PAGE_ANIMATIONS.md.

## Shared timing targets
- Controls: approximately 100–150 ms.
- Panels and tabs: approximately 150–220 ms.
- Routine reward feedback: approximately 300–600 ms.
- Important milestones: approximately 1–2 seconds, skippable when appropriate.

These are presentation guidelines, not changes to simulation time. Quick repetition and large offline result batches should aggregate feedback.

## Rules
Animate actual state transitions. Make actions respond immediately, preserve focus/scroll, and do not reorder live cards under the pointer. Keep combat effects, floating numbers, and target identity separate. A killing blow must remain visible after target cleanup.

Use primarily opacity and transforms for movement. Respect reduced motion, effects-off settings, visibility/background behavior, keyboard/touch controls, and player readability. Keep rank/element/status distinctions meaningful across themes.

## Priority
Fix truthful states, impact timing, effect lifetime, and interaction responsiveness first. Add distinct page identities second. Use expensive ambient particles only where measured performance allows.

## Acceptance
Skips never change gameplay, all settings apply consistently, simultaneous effects remain readable, terminal effects survive, and weak devices can use the game smoothly.
