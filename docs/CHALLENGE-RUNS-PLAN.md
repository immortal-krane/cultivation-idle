# Challenge lives: a vow taken at the wheel

Asked by Dreamare (2026-12-04): "To encourage reincarnating more often, having challenge runs with
special rewards under a given set of conditions could be interesting", with three examples: no luck,
no equipment, no technique scrolls. Owner asked for a plan 2026-12-04. Not built.

## The idea

At the wheel, beside the Echoes, you may take **one vow** for the coming life. It changes nothing else
about the life. Keep it to its goal and its reward is yours in every life after, once. Break it or
give it up and the life goes on as an ordinary one, with nothing lost.

- **Chosen** on the Rebirth screen, in a "A vow for this life" panel under Echoes: None (the default)
  or one vow, each card saying its rule, its goal and its reward in one line each.
- **Shown** on the Legacy page while it is held: the rule, the goal and how far you are, and a
  "Give up the vow" button (a confirm: the reward is not earned this life; nothing else changes).
- **Kept** in the Chronicle: "You took the vow of Empty Hands", "You kept the vow…", "You set the vow
  down."
- **Each vow's reward comes once.** It is shown on the vow's card from then on as "Kept in life 7".
  Harder second tiers are a later step (see "Open").
- A vow is a rule the engine enforces, not a promise: what it forbids is refused with a line saying
  why ("Your vow of Empty Hands: nothing in them this life").

## The three vows

| Vow | The rule, all life | The goal | The reward, in every life after |
| --- | --- | --- | --- |
| **Born Under No Star** | Birth luck is 0. Nothing raises luck: no Fated birth, no luck from gear, Daos or bodies, no day's fortune (effective luck stays 0). Hardened by misfortune still counts: +20% cultivation at luck 0. | Reach Grade 5 · Nascent Soul. | Birth luck may roll and be raised to **110** (from 100). Effective luck keeps its 150 ceiling. |
| **Empty Hands** | No weapon, robe, treasure or charm may be worn, and the natal weapon is not summoned. Puppets, beasts and techniques are allowed. | Defeat the **Fallen Divine General** (Nascent Soul boss). | **Tempering speed +10%** on the Body Road. A body that fought bare. |
| **Self-Taught** | No technique scroll may be read. Arts come only as you walk a path: innate arts, learned by levelling it. Cultivation manuals are allowed. | Any combat path to **level 50**. | **One more technique on the belt**: 5, or 6 with Unbound Existence's technique. |

Why these three: they are Dreamare's own, each forbids a different part of the game (fortune, gear,
learning), and each reward belongs to what was given up. The goals sit early in a life, around
Nascent Soul, so a vow is a few days of a life, not a whole one. **Measure before building:** run
`npm run pacing` with each rule on over 30-40 seeds (one seed flips on RNG) and set each goal where the
vow costs a life about a quarter more time than without it.

## How it is built

- **State** (saves): `legacy.vow: { id, life } | null` for the vow held, and `legacy.vowsKept:
  Record<VowId, number>` (the life each was kept in). Both carried through `rebirthState`. A new
  `SAVE_VERSION` with a migration, or folded into the unreleased 158 if this ships with the current
  batch.
- **Data**: `src/data/vows.ts`, each vow's id, name, icon, rule, goal and reward text, its goal check
  and its reward's modifiers. Adding a vow later is a data change.
- **Rules**, each in the one place it is decided:
  - Born Under No Star: `rollInnateLuck` and the creation perks give 0; `effectiveLuck` returns 0 while
    the vow is held (`systems/luck.ts`). `misfortuneBonus` reads your own luck, so it gives its +20%.
  - Empty Hands: `equip` refuses with the vow's line; the natal weapon's summon refuses; anything
    already worn comes off when the life begins (a new life starts bare anyway).
  - Self-Taught: reading a technique scroll (`inventory.ts`, `teaches.kind === 'technique'`) refuses
    with the vow's line; `learnReachedArts` is untouched.
- **Goal**: checked where its event happens (a breakthrough, a kill, a path level-up), then the reward
  is recorded and the vow ends for this life.
- **Rewards**: one modifier source, `vowSources`, read by `collectSources`: the luck ceiling (`birth
  luck cap` read by creation and `character.ts`'s clamp), `temperingPct` +10, and `beltSize` +1.
- **UI**: the vow panel on `RebirthScreen` beside `WheelChoices`, and a Legacy page card. No new page,
  so no `UNLOCKS` entry. Open from the second life (the first time the wheel is met), sooner than the Echoes (from the third: `ECHO_FROM_LIFE`), so the panel can stand alone.
- **Rankings**: a vow life counts as any other; nothing a vow gives raises a ranked number by itself.

## Tests

`src/engine/vows.test.ts`: each rule refuses what it forbids and nothing else; giving up a vow keeps
the life and gives nothing; each goal grants its reward once and never twice; the rewards survive the
wheel and a save; the luck vow's life still gets Hardened by misfortune.

## Open (the owner's calls)

1. The goals: Nascent Soul, the Fallen Divine General, path level 50, or set by the pacing run.
2. Second tiers later (the same vow to a higher goal, a larger reward), or each vow once and done.
3. More vows later from players, for example no pills, no companions, or one element only.
