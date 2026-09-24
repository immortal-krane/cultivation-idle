# M17 — The martial paths are the weapon styles

Save version **19**.

M16 put weapon styles *beside* the six cultivation paths: two axes, levelled separately. Playing it
showed the problem — the style was a second thing to manage rather than a thing to be. This merges
them. **Your path and your weapon are one choice, made at creation, kept for the life.**

## Eleven paths

The seven martial paths, each of which is a weapon style:

| Path | English | Resource | Dao it deepens |
| --- | --- | --- | --- |
| Jian | Straight sword | Sword Intent | Sword |
| Dao | Saber | Momentum | Sword |
| Qiang | Spear | Focus | Metal |
| Gun | Staff | Root | Earth |
| Bian | Whip | Coil | Water |
| Shan | Fan | Gathered Wind | Lightning |
| Quan | Fist | Blood Qi | Strength |

And the four that do not depend on what you are holding: **Soul**, **Five Elements Spellcraft**,
**Poison & Gu Arts**, **Formation Combat**. They are unchanged.

`sword` became `jian` and `body` became `quan`. Nothing was deleted: Jian inherited Sword
Cultivation's resource, techniques and feel; Quan inherited Body Cultivation's.

## Chosen at creation, and permanent

Character creation has a third required choice, **How You Fight**, beside the spirit root and the
manual. The screen says plainly that it cannot be changed — not at a breakthrough, not for spirit
stones, only by a new life.

There is deliberately **no setter**. `Game` exposes no `setPath` and no `setWeaponStyle`, and a test
asserts their absence, because a permanence enforced only by the interface is not permanence.

That is what makes rebirth mean something more than a number reset, and what makes a second
character a genuinely different playthrough rather than the same one with different scenery.

## A path teaches its own arts

The 21 weapon arts written for M16 are now **ordinary techniques** of their path, going through the
same casting, mastery, cooldown and belt machinery as everything else. The parallel style-art system
is gone, along with its second belt and its second xp ledger.

They are marked `innate`, which means **no scroll sells them**. You work them out by walking the
path: when the path levels, anything it has earned and not yet opened, opens. A technique you had to
buy would not be *your* path's art.

Every martial path opens with a technique at level 1, so no choice at creation can leave you with an
empty belt.

## The weapon in your hand is the whole rule

Every weapon item carries a `weaponType`. Hold something your path does not know and:

- its passive bonuses are worth **`MISMATCH_POTENCY` (35%)**, and the modifier list says
  *"(wrong weapon)"* so you can see exactly what it is costing you;
- **its techniques will not come out at all** — the affinity rule is not a damage penalty, it is
  your art refusing to happen.

An empty hand counts as a fist, which is why Quan can never be caught holding the wrong thing, and
why it gives the least raw damage of the seven. The four non-weapon paths are always at home: a soul
cultivator is not doing anything with their hands that a fan would interfere with.

## Migration 18 → 19

Existing characters keep everything. `sword` → `jian` and `body` → `quan`, carrying path level,
belt and learned techniques across unchanged: the path someone has walked for a hundred hours is the
same path under the name it should always have had.

A weapon style chosen under M16 is deliberately **not** honoured. Moving a sword cultivator onto the
spear because they had been practising it would leave them holding a path they have no techniques
for. The path is what was real, so the path is what survives.

`src/data/combat.ts` · `src/data/types.ts` · `src/engine/systems/weaponStyle.ts` · `src/ui/pages/CharacterCreation.tsx`

## Four bugs the review found afterwards

Every one of them came from this restructure, and none was caught by types or tests:

1. **The lookup built too early.** `TECHNIQUES` was assembled from the array *before* the arts were
   pushed into it, so it silently omitted all 21 and the game rendered a blank screen the moment a
   character held one.
2. **`hits` was ignored.** Eight arts declare multiple strikes; the only code that honoured `hits`
   was the style-art caster, deleted with the parallel system. Serpent Storm's nine strikes landed
   once. `castTechnique` now rolls each blow separately, and the technique counts as landed if any
   of them did.
3. **Everyone started holding a sword.** Six of the seven paths therefore began at
   `MISMATCH_POTENCY` with their own techniques refusing to fire. Each martial path now has a
   `starterWeapon`, and a test asserts every path starts matched.
4. **Everyone learned two openers.** `STARTER_TECHNIQUES` granted a jian form *and* a quan form
   regardless of the choice just made. Creation now grants only the chosen path's opener.

The pattern in all four: the type system cannot see a lookup built in the wrong order, an optional
field nobody reads, or a starting item that is merely *wrong* rather than invalid.

## A bug worth remembering

`TECHNIQUES`, the id lookup, was built from the array **before** the arts were pushed into it. Types
passed, tests passed, and the game rendered a blank screen the moment a character held one — because
the lookup silently omitted every weapon art. Two content tests now assert that the lookup contains
the whole list and that every technique sits on a path that exists.
