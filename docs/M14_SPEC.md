# M14 — The Dao rework, and a pass of modifications

Save version **16**.

## §1 Dao comprehension is a percentage

`DaoProgress.insight` is **gone**. Comprehension is now `percent`, 0 to 100, inside the current
level, and at 100 you need a breakthrough — combat, an opportunity, or a catalyst.

- Every completed 10% pays out a tenth of a level immediately, via `daoEffectiveLevel()`. Progress
  is felt continuously instead of only at the end of a bar.
- `DAO_LEVEL_REALM_REQ` gates each level behind a realm, so you cannot run all nine levels of a Dao
  at Foundation Establishment.
- **Migration 15 → 16** converts the old absolute insight into the same fraction of the same bar, so
  a Dao sitting on half its old bar arrives sitting at 50%. Nobody loses ground.
- `gainInsight()` still takes absolute insight and converts internally, so every caller was
  unchanged. Seclusion and master's guidance route through it, and teaching a disciple spends
  `TEACH_PERCENT_COST` comprehension and repays `TEACH_PERCENT_RETURN`.

`src/data/daos.ts` · `src/engine/systems/dao.ts`

## §2 Dao companions are opposite-gender

The gate lives in `vowRequirements` **only**. It was briefly in `courtCheck`, which also governs
gifting and spending time — that wrongly blocked ordinary friendship with same-gender characters.
Rivals are unaffected and can be any gender.

## §3 Gifts take a quantity

`MAX_GIFT_QTY` is 20, and value scales as `1 + log2(n)` so generosity counts for something without
being linear. Ten of something is not ten times one of it.

## §4 Per-path technique loadouts

`player.loadouts` is keyed by `PathId`. Switching paths saves the belt you were using and restores
the one you last used on the path you moved to, so changing your mind is not a re-equipping chore.

## §5 Multi-element manuals

`CultivationManualDef.elements[]` requires **every** listed element and grants all their benefits,
but runs slower per extra element via `multiElementPenalty()`. Four new manuals, including a
five-element sutra only a Pseudo Root can use.

The trade is explicit: more elements, more benefits, slower.

## §6 Root awakenings

Surviving tribulation lightning can rarely awaken a root-matched innate physique —
`tryRootAwakening()` in `tribulation.ts`, capped at 15% even with maximum luck.

## §7 Spirit Severing and the realms above it

Spirit Severing was `locked: true`, so the real ceiling had been Nascent Soul. It is now open, and
above it sit **Void Refinement** (6) and **Immortal Ascension** (7, `ASCENSION_REALM`). Treasure
slots and the Dao realm ladder were extended to match.
