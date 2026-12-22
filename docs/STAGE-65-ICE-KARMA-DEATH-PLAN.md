# Stage 65: ice, karma and death

**Status, checked 2026-12-22:** built and live. Its two open questions were answered 2026-12-22 (at the end).

Asked by players on 2026-11-21 (PLAYER-FEEDBACK item 17): "an Ice identity (an ice-infused sword art and an ice
Soul art)", and "Karmic and Death damage types with resistances". The karmic and demonic roads were built
first (KARMIC-PATH-PLAN.md). This plan and the build were done on 2026-12-04 in the worktree
suggestions-and-fixes-306646. Nothing is committed yet.

## 1. Ice, an element of its own

Until now ice was water in all but name. A Frostfang Wolf was a water beast. A Frost-Edged sword art
carried no element at all. Ice now fights as itself.

| Ice against | Rule | Why |
| --- | --- | --- |
| Wood | ×1.3 | Frost kills what grows. |
| Fire | ×0.8 | It melts. |
| Ice | ×0.8 | Cold does not chill cold. |
| Water, metal, earth | ×1 | |

| Against ice | Rule | Why |
| --- | --- | --- |
| Fire | ×1.3 | Fire melts it. |
| Water, ice | ×0.8 | Water feeds the ice. |
| Wood, metal, earth | ×1 | |

- **Mastery.** A Water root or an Ice root masters cold blows. A Variant Ice root's mastery was already
  water's.
- **Who is cold.** Beasts with an icy name that were water or had no element become ice. That covers
  the Frostfang Wolf, the Ice Soul Wraith, the Frostpeak Wyrm and Whitefang of the High Pass. The
  Snowpeak Ape and the Summit Snow Leopard keep their earth and metal: they live in the snow, but they
  are not made of it.
- **Cold arts.** Arts with an icy name and no element now carry ice. That is the ice-infused sword
  art (Frost-Edged Crescent and Frost-Edged Sword Intent), the spear's Piercing Frost, the fan's Frost
  Cloud and Winter Palace, and the bow's Frost-Fletched and Frost-Nail arts.
- **Icy reactions.** An icy art leaves the Chilled mark. Two reactions use it: Frozen (ice on a soaked
  foe) and Shattered (fire on a chilled foe).
- **The ice Soul art.** A new soul art, **Hoarfrost Thought**, learned at Soul level 8. It costs 30 Soul
  Energy, does 190% soul damage as ice and has a 10 s cooldown. It sits between Soul Needle and Mind
  Shatter.
- **The spell chain.** It counts ice as water, the base it was always given.

## 2. Karmic and Death damage

These were not made new damage types. A new type would need a fourth defence on every foe, every piece
of gear and every table. Instead, karmic and death are a blow's **nature**. The blow keeps its
physical, qi or soul type and the armour that goes with it. Its nature then meets a resistance that
**every foe has**. The resistance comes from what the foe is, read from its name. Soul weakness is
already read the same way.

A nature blow has an edge of ×1.25, then the foe's resistance is taken off it.

| Foe | Death resists | Karmic resists |
| --- | --- | --- |
| The living (beasts, cultivators) | 0% (×1.25) | beasts 25% (×0.94), cultivators 0% (×1.25) |
| A boss | at least 25% | as its kind |
| The lifeless (golems, puppets, statues) | 50% (×0.63) | as a beast |
| The dead (corpses, wraiths, ghosts, liches) | 75% (×0.31) | as a beast |
| The demonic (demons, fiends, blood beasts, cultists) | as living | −40% (×1.75) |
| The heavenly (celestial, divine, qilin, phoenix, saint) | as living | 60% (×0.5) |

**Tied to karma.** The rings forged on the karmic road decide this:

- Each lit turn of the **Golden Ring of Merit** turns 2% of every blow karmic.
- Each lit turn of the **Crimson Ring of Sin** turns 2% of every blow to death.
- At most 18% of a blow, at nine turns on the road you walk. A neutral heart lights both rings at half.
- A share from a ring only ever helps. Where the foe resists, that share lands as an ordinary blow. The
  ring is a gift of the road, not a trap.

**Arts of a nature.** These are judged in full, so here a resistance does bite:

- **Karmic:** the Soul and Formation paths' Judgement arts, and Heaven's Verdict Sword. A judgement is
  karma's own verdict.
- **Death:** the Poison path's Sky-Withering Bloom and Blight, and the Corpse Lotus Gu.

**Shown.** A foe's card shows its two resistances, but only when you carry something that reads them
(a lit ring or a belted art of that nature). That keeps the card clear for everyone else. An art's
card shows its nature beside its element.

## 3. Saves and checks

Nothing new is saved: elements and natures are data, and the rings already exist. No SAVE_VERSION.
The code is in `src/data/blowNatures.ts` (resistances, the edge, the ring share, which arts), `combat.ts`
(`elementMultiplier`'s ice rules, `natureFactor` in every blow) and the foe card, the art card and the
Karma tab.

`src/engine/iceKarmaDeath.test.ts` (7 pass): ice's matchups both ways and a Water root's mastery of it;
the cold beasts and Frost-Edged arts carry ice, the Snow Leopard keeps metal, a spell keeps its own
element; Hoarfrost Thought is an innate soul art of ice; every foe has both resistances; a Judgement is
karmic and a Withering art is death, judged in full; a ring's share helps the demonic and never hurts the
resisted; a lit Ring of Merit makes a blow on a demon land harder. The combat, hunt, moments, soul,
karma rings, technique ladder, fair balance and ranking tests also pass (`content.test`'s art check fails
only because this worktree has no art folder).

Seen in the browser (the test save, put back after): the Frostfang Wolf and the Ice Soul Wraith show
Ice, "its blows (Ice) on you: ×1.30" for a Wood cultivator; with both rings lit, "Karmic ×0.94 · Death
×1.25" on the wolf and "Death ×0.31" on the wraith; the Karma tab says "2% of every blow lands as karma".

## Open (the owner's calls)

**Answered 2026-12-22** (owner: "go with what you recommend"): 1. The numbers stay. 2. No: Fate-Severing arts stay as they are.

1. The numbers: the ×1.25 edge, 2% a turn (18% at most), and the resistances in the table.
2. Whether Fate-Severing arts (every path's rank 22) should be karmic too. Left out: it would turn a whole
   rank of every path karmic, not a choice.
