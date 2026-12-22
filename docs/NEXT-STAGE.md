# What is left to do

Rewritten 2026-12-22. The one list of what is not built, for the website. Steam has its own:
[STEAM-UNITY-PLAN.md](STEAM-UNITY-PLAN.md) and `unity/out/handover/world-overhaul/PRIORITIES.md`.

Every question that waited for the owner was answered on 2026-12-22 with "go with what you recommend".
"No" means closed: open it again only for a new reason.

## 1. Yes: built, waiting for the next release

All twelve things approved on 2026-12-22 were built the same day. None is live until the next
`/ship-game`, which must also update the season server, since a season plays by the same rules there.

| What | Where it is |
| --- | --- |
| The interface wording pass, finished | [WORDING-PASS-2026-12.md](WORDING-PASS-2026-12.md) |
| Points back from the four Legacy perks that do nothing in a season | `src/engine/save.ts`, migration 169 |
| Puppets sent for what a batch is short of | The batch plan, `src/engine/systems/puppetGather.ts` |
| Storage Ring and Codex by effect | `src/ui/itemEffects.ts` |
| A treasure held at its rank; one tempered every day | Treasures, Details. The daily one never takes the step that climbs a rank: that is left to the player. |
| A pushed batch's masterpiece chance, 3% to 5% | `src/engine/systems/fineCraft.ts` |
| Pills say what they replace and which is stronger | `src/ui/pillEffects.ts` |
| Fishing level with the other gathering crafts | It was behind: about half as much a second at level 50, a fifth by 95. `src/data/fishing.ts`; a test holds them within 15%. |
| The walk's finds without 3D | A land's sheet, Walk by list. `src/ui/onFoot.ts` |
| A returning player's messages one at a time | `src/ui/noticeTurn.ts` |
| A reason to be evil | Blood Pearls, [KARMIC-PATH-PLAN.md](KARMIC-PATH-PLAN.md), part 5 |

Nothing else is approved and unbuilt.

## 2. No: closed

| Asked | Why not |
| --- | --- |
| Temporary buffs as multipliers | They would multiply with everything else, and late numbers already compound. |
| A slider for how much qi the meridians take | There would be one best setting, so it is a chore and not a choice. |
| Hidden recipes 50% faster; challenging a master without their tasks | Both skip the part of the game they belong to. |
| Stability back from fish meals | Rest and pills do this. Meals already heal and strengthen. |
| Consumable groups | The automatic buffs do most of it. Look again if players still ask after 7. |
| An easier food for the Fate Gu | It is meant to cost more than you can keep up. |
| Life Essence at True Eternity | Your years no longer count there, so there are none to draw. |
| Higher rune levels, more for the Dao of Puppetry, more for Left to Change | More power at the end, where power is not what is missing. |
| Taking a weapon back counting for An Ancient Hand | It is for opening a past life's grave. The Heirloom Chest is a different thing. |
| Evening out the starting body tier | It evens out within the first realms. |
| A Yandere companion; a True Eternity world boss, "The Self" | New people and world bosses wait for the story. |
| Echoes and vows in a season | Left out on purpose, so a season starts level. |
| A full heal from the Dao of Cooking | Settled: a meal heals its own amount and a tenth of your health. |
| Fate-Severing arts dealing karmic damage | It would turn a whole rank of every path karmic. |
| Second tiers for the disciplines | Each is once and done. |
| Fewer, longer steps while catching up on a long fight | It would change the dice. About 12 seconds after a day away is fine. |
| The rest of the connections audit's proposals ([CONNECTIONS-AUDIT-2026-11-30.md](CONNECTIONS-AUDIT-2026-11-30.md)) | All touch balance and nobody has asked for them. |
| Marking saves that have no checksum | It could accuse an honest player with an old save. |
| Fewer pages opening in Qi Refining; a shorter wait before Spirit Woodcutting | Page reveals are permanent, and the longest wait is about 20 minutes. |

Already done when the lists were checked, so no longer questions: the combat Dao rebalance, Deep
Contemplation needing Clarity, and sect shares paid at the realm they were earned in.

## 3. Only the owner can do these

- **Walk the first five lands** and note what is wrong:
  [lands-audit/OWNER-WALK-1.md](lands-audit/OWNER-WALK-1.md). It is the last step of
  [LANDS-FIX-PLAN.md](LANDS-FIX-PLAN.md).
- **Paint** (`npm run prompts` writes the current lists): 1,653 technique icons, the Cultivation
  backdrop at about 2,430 wide, and the gaps in [ART-NEEDS-2026-11-25.md](ART-NEEDS-2026-11-25.md).
- **Say when the story is ready.** The ancient seal ([STAGE-57-WORLD-PLAN.md](STAGE-57-WORLD-PLAN.md))
  and three achievements wait for it. Nothing of the story goes in before then.
- **Upload the itch build** and post the devlogs.

## 4. Needs a player or a device

- One player's crash (needs their save), one slow load (their device and browser), and two reports
  whose pictures were missing.
- A real phone, a 4K or 150%-scaled screen, a slower PC. The target phone is a mid-range Android about
  three years old.
- How the realms above True Immortal feel. A bot reaches them, but only a person can say.

## 5. Measured, and left as it is

- **Alchemy's first open on the fullest save**, about 200 ms, once a session.
- **The launch script**, about 1.24 MB as sent, kept after the first visit.
- **New reference pictures for more buildings and props:** `art/NEW-MODEL-PROMPTS.txt`, when the owner
  wants more models.
