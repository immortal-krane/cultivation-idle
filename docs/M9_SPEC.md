# M9: Heaven and Earth Treasures, and Founding a Sect

Two features the player asked for. Save version 12.

Sources for the ideas, so the flavour is drawn from the genre rather than invented:

- **Battle Through the Heavens** (斗破苍穹): the Heavenly Flame Ranking, a numbered list of named
  flames, and the rule that a flame which devours enough others climbs to the top of the list.
  That is the backbone of Part 1, generalised from flames to all eight elements.
- **Reverend Insanity** (蛊真人): "Gu are the essence of heaven and earth", and the idea that a
  treasure must be refined and nurtured rather than merely picked up. That is where subduing comes from.
- **Coiling Dragon / Stellar Transformations** (I Eat Tomatoes): elemental essences as rare world
  objects with a single strong affinity each.
- **A Will Eternal / Renegade Immortal** (Er Gen): the sect you found is a living thing with
  disciples who have their own talent and loyalty, not a menu of upgrades.

---

## Part 1: Heaven and Earth Treasures (天材地宝)

### The Heavenly Treasure Ranking

Twenty-four named treasures hold a numbered place on the Ranking. **Rank 1 is the strongest.**
Eight elements, already defined in `src/data/roots.ts`, each with its own domain:

| Element | Domain it strengthens |
|---|---|
| Fire | Alchemy: pill quality and refining speed |
| Water | Recovery: vitality regeneration and healing |
| Wood | Life: farming, herb yield, lifespan |
| Metal | Forging: artifact quality and attack |
| Earth | Endurance: defence and formations |
| Lightning | Heaven's judgement: tribulation resistance |
| Ice | Stillness: qi stability, turbulence decay |
| Wind | Swiftness: attack speed and evasion |

A treasure is not loot. It is found wild, and it resists.

### Finding one

- **Opportunities**: the main route. A new `treasure` outcome field on an opportunity.
- **Secret realms**: deep floors can hold one.
- **World bosses**: a rare drop from the highest damage tiers.
- **Your own sect's spirit vein** (Part 2), once the vein is developed.

A found treasure goes to the Treasure Vault **unsubdued**. It does nothing until you subdue it.

### Subduing (炼化)

The dangerous step, and the one that should feel earned.

```
subduePower = realmPower + daoHeart/2 + soulDefense/4 + rootAffinityBonus - burden
chance      = clamp(subduePower / (subduePower + difficulty), 0.05, 0.95)
```

- `rootAffinityBonus`: a large bonus when your spirit root contains the treasure's element, a
  smaller one when your element **generates** it, a penalty when the treasure's element
  **overcomes** yours. Uses the cycles already in `roots.ts`.
- `burden`: each treasure already attuned makes the next harder.
- **Failure hurts**: vitality loss scaled to the treasure's potency, a spike of turbulence, and an
  injury that lingers. Failure never destroys the treasure; you may try again when stronger.
- Realm requirement: a treasure ranked far above you cannot be attempted at all.

### Attuning

Subdued treasures sit in the Vault. Only attuned ones grant their modifiers.

| Realm | Attunement slots |
|---|---|
| Foundation Establishment | 1 |
| Core Formation | 2 |
| Nascent Soul | 3 |
| Spirit Severing | 4 |

### Devouring

An attuned treasure may devour another subdued treasure. The devoured one is consumed.

- Each devour adds potency and counts toward the next rank.
- Devouring a treasure of the **same element** is worth double.
- Enough devours and the treasure **climbs the Ranking**, taking a new name at the top.
- A treasure that reaches rank 1 by devouring is a **Sovereign** treasure, the game's long chase.

**Every place it climbs raises the calibre of food the next place demands.** A treasure will not eat
more than `MAX_DEVOUR_RANK_GAP` (2) places beneath itself, and what little it does stoop to is worth
a fraction: its own rank or better is worth 1, one place below 0.6, two places below 0.3, and
anything lower is refused outright rather than silently wasted. A hand-made treasure counts as one
place below the worst ranked one, so only the bottom of the Ranking will touch it.

The consequence is deliberate: the fodder that carried a treasure through the low ranks stops working
the moment it climbs, and the last place — rank 2 to rank 1 — demands rank 4 or better, which never
drops. The peak can only be reached by feeding it a treasure you raised yourself.

### Making your own (weaker, on purpose)

Eight **Nascent Treasures**, one per element, refined by hand rather than found.

- Crafted at high Alchemy or Forging level from rare inputs plus spirit stones.
- **Unranked**: they hold no place on the Heavenly Ranking.
- Potency is roughly **55%** of a mid-rank true treasure.
- They occupy an attunement slot like any other, so they are a real bridge, not a trap.
- They can be devoured as fuel by a true treasure, which is their long-term use.

---

## Part 2: Founding a Sect

### Requirements

- **Nascent Soul** realm (index 4) or higher. This is the gate the player asked for.
- Not currently a member of another sect. Joining one later is barred while yours stands.
- 50,000 spirit stones to raise the first hall.

### Founding

You choose the name, the alignment (righteous, neutral or demonic) and a specialty, which grants a
sect-wide modifier to every disciple and to you.

### Halls

Six halls, each upgradeable through five levels, paid in spirit stones and materials.

| Hall | What it does |
|---|---|
| Disciple Hall | Raises the disciple cap and recruitment rate |
| Scripture Pavilion | Disciples cultivate faster |
| Alchemy Hall | Produces pills each day |
| Treasure Vault | Produces spirit stones each day |
| Guardian Formation | Defends against raids |
| Spirit Vein | Raises your own cultivation rate, and can yield a treasure |

### Disciples

Recruited over time, not bought. Each has a name, a realm, a root grade (talent) and loyalty.

- They cultivate on their own and rise through realms.
- Assign each to a duty: **Gathering** (materials), **Guarding** (defence), **Alchemy** (pills),
  or **Cultivating** (they grow faster, produce nothing).
- Loyalty drifts with your karma, your alignment and whether the sect is winning.
- A disciple with no loyalty leaves, and may take something with them.

### Reputation

Grows from halls, disciples and their realms. Five tiers: Unknown, Minor, Notable, Great, Dominant.
Higher reputation attracts more and better disciples, and unlocks challenging the six old sects.

### Raids

Rival sects resent a new power. Raids scale with your reputation and are resolved against
Guardian Formation level plus the strength of disciples on Guarding duty. Losing costs stones,
materials and disciples.

---

## Data and state

- `src/data/treasures.ts`: 24 ranked treasures, 8 Nascent recipes, rank and potency curves.
- `src/data/ownSect.ts`: halls, specialties, reputation tiers, disciple name pools.
- `src/engine/systems/treasures.ts`: subdue, attune, devour, and the daily vein roll.
- `src/engine/systems/ownSect.ts`: founding, halls, recruitment, duties, income, raids.
- State: `treasures: TreasureState`, `ownSect: OwnSectState`. Save version 12, with the usual
  `mergeDefaults` and `padSlotArrays` handling so old saves load untouched.
