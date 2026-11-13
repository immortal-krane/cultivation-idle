# 41 — Main menu / opening game page

## User direction
Open the game on a main game page instead of default account screens.

## Current behavior
A title screen already exists, but an entered flag skips it on later visits. In cloud-enabled builds, signed-out routing opens authentication and signed-in users are taken to the roster. The proposed change is a proper default front door, not merely another picture in front of the same account gate.

## Menu
| Action | Destination |
|---|---|
| Continue | Last selected cultivator after normal save checks |
| Begin Your Journey | New-player primary action when no save exists |
| New Cultivator | Creation in an available slot |
| Cultivators & Saves | Roster, imports, backups, recovery |
| Account | Sign in, register, manage current account |
| Guide | Help before entering gameplay |
| Settings | Presentation/accessibility before play |
| Updates | Recent changes |

Show a Continue preview with name, portrait/emblem, realm/stage, last played, and save state. Resolve only what is necessary; do not pretend unauthenticated cloud metadata is available.

## Visual design
Use the existing painted xianxia backdrop, logo, short introduction, one clear menu panel, smaller character preview, and a restrained update notice. Keep legal/community/install links secondary. Avoid a wall of account fields.

Recommend a visible Play on this device route even when cloud is configured. If cloud characters require sign-in, Continue should request it while preserving the intended destination, never create an unrelated local character silently.

## Routing rules
- Default to the main menu; an optional skip-menu preference can exist if desired later.
- Add Return to Main Menu separately from Sign Out.
- Continue remembers identity, not permission to overwrite a conflicting save.
- Missing/deleted slots fall back to selection with an explanation.
- Recovery links retain their special handling.
- Reuse one game/session owner; menu transitions must not create duplicate ticking/catch-up instances.
- Show real loading/catch-up progress, without replaying offline gains.

## Animation and acceptance
Slow mist/light, short menu fades, immediate input, subdued audio that respects pre-game settings. New/returning/signed-out/offline/conflict/recovery paths all reach the correct destination without defaulting to account management unnecessarily.
