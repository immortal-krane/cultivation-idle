# Lifespan as a currency

**Status, checked 2026-12-22:** built and live.

Asked by Adorian and Ava (2026-12-03): "it adds more use to your lifespan (we have too much)". Written
and built 2026-12-04 (worktree suggestions-and-fixes-306646, uncommitted, save 158).

Years can already be burned for an hour of power (Character page, five burns), and each burn makes the
next dearer (the December audit). This adds two things to spend them on that a burn cannot buy, priced
the same way: a share of the whole life, never won back, counted into what makes later burns dearer.

## 1. Life Essence and life-price pills (Alchemy)

**Draw life essence** (Character page, beside the burns): 10 years at Qi Refining, the same share of a
life at every realm, for 3 Life Essence (命元). Essence keeps; it is an alchemy ingredient.

Three recipes take it. Per year of life they give more than a burn does, but cost herbs, a recipe level
and the time at the furnace:

| Pill | Alchemy | Takes | Gives |
| --- | --- | --- | --- |
| Heaven-Defying Qi Pill (逆天聚气丹) | 40 | 1 essence, herbs | cultivation +60% (more) for an hour |
| Life-Bound Body Pill (命锁丹) | 55 | 1 essence, herbs, a core | attack +40%, vitality +25% (more) for an hour |
| Heart-Devouring Pill (噬心丹), demonic | 70 | 1 essence, bloodvine, a core | cultivation +150% (more) for 15 minutes, **then** Torn Meridians for 30: cultivation −40%, attack −15% |

The last is Adorian's own example. A pill's effect can now leave an after-cost when it ends.

## 2. Secrets of the Heavens (Divination)

Three new readings, each once a real day like the others, paid in fate threads, star fragments **and
years**:

| Reading | Divination | Years (at Qi Refining) | What it gives |
| --- | --- | --- | --- |
| A Secret of the Dao | 50 | 10 | An hour of your contemplation's insight at once, into the Dao you contemplate (or your furthest one) |
| A Future Glimpsed | 65 | 15 | A sudden enlightenment now, to spend on qi, a Dao or a craft |
| Heaven Looks Away | 80 | 25 | Your next tribulation comes at its gentlest (heaven's anger at its lowest) |

## Not built

- **Commanding the weather.** The weather is worked out from the land and the hour so the walk and the
  game always show the same sky; forcing it in one would split them. Left for the walk's own plans.
- **Teleport talismans and arrays** (Adorian): they belong with the map's travel, plan 4 of the 12-04 report.

## Checks

`src/engine/lifespanCurrency.test.ts` (8): drawing essence costs years and makes later burns dearer;
the recipes and pills exist; the Heart-Devouring Pill leaves Torn Meridians as an injury; the readings
take years, Heaven Looks Away makes the next storm gentle and is spent by it, A Future Glimpsed is
refused while an insight is held, A Secret of the Dao gives insight; an older save gains `heavenAway`.
Save 158 (unreleased) adds `player.heavenAway`.
