# Ascendant Dao — the specification

Everything written down about the game, in one place: what it is, what each milestone added and
why, the redesign, how it is run, and the ideas not built yet. Code comments point here by section,
as `docs/SPEC.md (M8)` or `docs/SPEC.md ("Fonts")`. The balance and pacing reports beside this file
are written by `npm run balance` and `npm run pacing`, not by hand.

## Contents

- **Part 1 - The game**
  - Game design
- **Part 2 - Milestones, in the order they shipped**
  - M1 — The Difficult Road
  - M1.5 — Meridians, Opportunities & Physiques
  - M2 — Artisans
  - M3 — Combat Expansion
  - M4 — Sects & NPCs
  - M5 — Secret Realms & World Events
  - M6 — Cave Abode & Companions
  - Dao Companions
  - M7 — Reincarnation & Balance
  - M8 — Release (Web + Phone)
  - M9 — Heaven and Earth Treasures, and Founding a Sect
  - M10 — The Auction House
  - M11 — Closed-Door Seclusion, Spiritual Sense, Master & Disciple
  - M12 — Several cultivators on one account
  - M13 — Tier 2
  - M14 — The Dao rework, and a pass of modifications
  - M15 — The Region Map and Gu Cultivation
  - M16 — Weapon Styles, and the cost of a ceiling
  - M17 — The martial paths are the weapon styles
  - M18 — The front of the game, and two paths that were not working
  - M19 — Walking the world (third person)
  - The redesign: a richer ink-wash game
  - Many bodies, and Facing the Wall (2026-09-29)
  - Every profession to 99 (2026-09-30)
  - Tribulations with odds (2026-09-30)
- **Part 3 - Running the game**
  - Deploying Ascendant Dao (web + phone)
  - Cloud accounts (Supabase)
  - Fonts
  - Compliance and accessibility record
  - Publishing on itch.io
- **Part 4 - Ideas not yet built**
  - Ideas from the genre

---

# Part 1 - The game

## Game design


> Working title. A xianxia cultivation idle/incremental game in the spirit of Melvor Idle.
> Platform: Web (TypeScript + React + Vite), desktop wrapper (Tauri) later.
> Status: Living document. Numbers marked **[T]** are tunables that the balancing sim will adjust.

---

### 1. Vision & Pillars

**Fantasy:** You are a mortal with a spirit root, climbing the realms of cultivation — refining qi, building your
foundation, forming a golden core, birthing a nascent soul — until you face the heavens themselves.

**Pillars**

1. **Cultivation is the spine.** Every skill, fight and choice feeds your cultivation or is gated by it. Your realm is
   always the headline number.
2. **Interlocking crafts.** Like Melvor, gathering feeds artisan skills which feed combat which feeds gathering. No
   skill is an island: alchemy needs herbs *and* a flame; formations need forged array flags *and* talisman ink.
3. **Quality, not just quantity.** Breakthroughs don't just succeed or fail — they produce a *Foundation grade*, a
   *Core grade*, a *Soul strength* that shape the rest of the run. Preparation matters.
4. **Risk you can prepare for.** Bottlenecks, tribulations, qi deviation, heart demons, pill toxicity. Nothing
   random is un-mitigable.
5. **Respect idle time.** Full offline progress, no timers that punish being away, choices queue instead of
   blocking.
6. **Data-driven depth.** All content lives in typed data files so the game can grow to hundreds of items,
   techniques and monsters without code changes.

---

### 2. Core Loop

```
             ┌──────────── Meditate (cultivation base) ─────────────┐
             │                                                      ▼
 Gather ──► Craft (pills, treasures, arrays, talismans) ──► Breakthrough / Tribulation
   ▲              │                                                 │
   │              ▼                                                 ▼
   └──── Combat & Secret Realms (materials, manuals, spirit stones) ◄── New realm unlocks
                                  regions, skill caps, techniques
```

**Short loop (minutes):** pick an action (meditate, gather, craft, fight), watch progress, collect.
**Mid loop (hours):** prepare a major breakthrough — brew the pill, set the formation, refine the treasure.
**Long loop (days/weeks):** climb realms, join/rise in a sect, clear secret realms, reincarnate for permanent power.

Only **one primary action** runs at a time (as in Melvor). Meditation is a primary action, but many sources grant
*passive* cultivation (cave abode qi density, cultivation manuals with "circulation" passives) so no activity feels
like it is "stealing" from cultivation.

---

### 3. Character

#### 3.1 Spirit Roots

Rolled at character creation (limited rerolls; more via reincarnation perks). The numbers live in
`data/roots.ts`; the screens read odds from the same weights the roll uses.

| Grade | Elements | Chance per roll | Purity rolls | Grade talent | Storm mult | Breakthrough lost binding them |
|---|---|---|---|---|---|---|
| Heavenly | 1 | 2 in 100 | 55–100 | ×3.0 | ×1.0 | 0 |
| Variant (Lightning / Ice / Wind) | 1 | 3 in 100 | 55–100 | ×2.6 | ×1.0 | 0 |
| Earth-grade | 2 | 12 in 100 | 35–100 | ×1.8 | ×1.2 | 4 points |
| Human | 3 | 30 in 100 | 30–100 | ×1.2 | ×1.0 | 8 points |
| Mixed | 4 | 30 in 100 | 40–100 | ×0.8 | ×0.9 | 10 points |
| Pseudo | 5 | 23 in 100 | 40–100 | ×0.5 | ×0.8 | 12 points |

- **Cultivation pace** is the number of elements and their purity: `rootPace(count) × (0.5 + avgPurity/100)`, where a
  stage takes 1, 1.4, 1.8, 2.1 or 2.3 times as long for one to five elements.
- **Grade talent** (`gradeTalent × (0.5 + avgPurity/100)`) is not the player's pace. It counts at the Heavenly Gates and
  in how fast children grow. Grade also decides sect entrance, children's roots and heaven's disfavour.
- **Elements:** Metal, Wood, Water, Fire, Earth; variants count as a base element (Lightning = Metal, Ice = Water,
  Wind = Wood). Every element gives a gift and a mastery, smaller the more a root holds.
- **Manuals:** a single-element manual of a held element runs ×1.5, one your root overcomes ×0.7, one your root
  nourishes ×1.1. A manual asking for several elements runs ×1.5 held whole or ×0.45 in part, divided by
  `1 + 0.22 × (elements − 1)`.
- **Harmony methods** (Three Talent Scripture, Five Elements Primordial Sutra): held whole, the divisor uses 0.10 in
  place of 0.22, and a failed breakthrough takes 35% less Qi. A root holding earth, water and wood is taught the
  Scripture at Foundation. A five-element root with all five elemental Daos at level 2 is taught the Sutra at Nascent
  Soul (`engine/systems/harmony.ts`).

"Heaven envies talent": single roots cultivate faster and draw heaven's disfavour. Roots of many elements are slower,
and answer with more gifts, a deeper foundation and the Harmony methods.

#### 3.2 Special Physiques

~10% chance at creation, otherwise obtainable via secret realm inheritances and bloodline awakening.

| Physique | Effect |
|---|---|
| Innate Sword Body | +Sword path XP, sword intent builds 2× faster |
| Nine Yang Divine Body | Fire affinity, immune to fire-based qi deviation, +body path HP |
| Frost Yin Body | Ice affinity, +soul defense, −fire techniques |
| Myriad Poison Body | Immune to poison, pill toxicity capacity ×2 |
| Heaven-Swallowing Vessel | Can absorb defeated enemies' qi (small cultivation gain per kill) |
| Spirit Pupil | +divine sense, reveals hidden secret realm floors |
| Primordial Chaos Body | Legendary; only via reincarnation perks |

#### 3.3 Core Attributes

| Attribute | Meaning |
|---|---|
| **Cultivation Base** | Progress toward the next stage (the main bar) |
| **Qi** | Combat resource and circulation pool; max scales with realm |
| **Vitality (HP)** | Max from realm + body cultivation |
| **Divine Sense** | Soul attack/defense, detection, secret realm scouting |
| **Lifespan** | Years remaining; realms extend it; see §11 Reincarnation |
| **Dao Heart** | 0–100 stability; resists heart demons and qi deviation |
| **Karma** | −1000…+1000; shapes tribulations, events, sect access |
| **Pill Toxicity** | Accumulates per pill; decays over time; high toxicity lowers pill efficacy |

---

### 4. Cultivation Realms

| # | Realm | Minor stages | Lifespan | Skill level cap | Notes |
|---|---|---|---|---|---|
| 0 | Mortal (Body Tempering) | 9 | 80 | 20 | Tutorial realm |
| 1 | Qi Refining | 9 layers | 120 | 35 | Unlocks spells, sects |
| 2 | Foundation Establishment | Early / Mid / Late / Peak | 250 | 50 | **Foundation grade** |
| 3 | Core Formation | Early / Mid / Late / Peak | 500 | 65 | **Core grade 9→1**, first Lightning Tribulation |
| 4 | Nascent Soul | Early / Mid / Late / Peak | 1,000 | 80 | **Soul strength**, heart demon tribulation, found a sect |
| 5 | Spirit Severing | Early / Mid / Late / Peak | 2,000 | 90 | Sever one of: Mortal / Emotion / Self |
| 6 | Void Refining | Early / Mid / Late / Peak | 5,000 | 99 | Space Dao, void rifts |
| 7 | Body Integration | Early / Mid / Late / Peak | 10,000 | 105 | Merge with the Dao |
| 8 | Mahayana | Early / Mid / Late / Peak | 30,000 | 115 | World bosses |
| 9 | Tribulation Transcendence | 9 tribulations | — | 120 | Final ascension |
| 10 | True Immortal | expansion | ∞ | — | Immortal Realm expansion |

**Skill level caps tied to realm** are a central interlock: *your mortal body cannot comprehend deeper alchemy.*
Excess XP is banked (not lost) and applied when the cap rises.

#### 4.1 Cultivation Rate

```
qiPerSecond = realmBaseRate[r]
            × rootMult
            × manualMult × elementCompatibility
            × (1 + Σ %cultivation modifiers)        // pills, formations, sect, physique
            × environmentQiDensity                  // region / cave abode, 0.5 … 5.0
```

Stage requirement **[T]**: `req(r, s) = realmBase[r] × (1 + 0.35·s)`; `realmBase` grows ≈ ×6 per realm while
`realmBaseRate` grows ≈ ×4.5, so each realm takes longer, and multipliers from crafting/combat are what keep pace.

Target pacing (active + offline, average build) **[T]**:
Mortal 10 min · Qi Refining 1.5 h · Foundation 6 h · Core 20 h · Nascent Soul 60 h · Spirit Severing 150 h …

#### 4.2 Minor Stages & Bottlenecks

- Filling the bar advances a minor stage automatically.
- The **Peak** stage of each realm is a **bottleneck**: the bar fills to 100% but the breakthrough must be
  *attempted*. Bottlenecks can require items (Foundation Establishment Pill), Dao comprehension levels, or a
  completed trial.

#### 4.3 Major Breakthroughs

```
successChance = baseChance[r]
              + Σ pill bonuses (diminishing per pill of the same kind)
              + formation bonus + location bonus
              + (daoHeart − 50) × 0.2%
              − toxicityPenalty − injuryPenalty
clamped to [1%, 95%]  (100% only via rare Heaven-grade items)
```

| Into realm | Base chance **[T]** | Requirement |
|---|---|---|
| Qi Refining | 90% | — |
| Foundation Establishment | 35% | — (Foundation Establishment Pill +30%) |
| Core Formation | 20% | Any Dao at comprehension 1 |
| Nascent Soul | 10% | Survive tribulation; Dao at 3 |
| Spirit Severing+ | 5% | Realm-specific trial |

**Failure:** lose 20–50% of peak progress, gain *Meridian Injury* (−50% cultivation for five minutes), and roll
`qiDeviationChance = 10% × (1 − daoHeart/100) + toxicity/200`. **Qi Deviation** is a longer debuff that can also
reduce Dao Heart; cured by specific pills or a Buddhist sect elder.

#### 4.4 Breakthrough Quality (signature system)

Surplus success chance and preparation are converted into a permanent quality grade:

- **Foundation grade** — Cracked / Flawed / Standard / Perfect / Heavenly Dao Foundation.
  Determined by `margin = successChance − roll` and pills used. Mult on all later cultivation (×0.8 … ×1.5).
- **Golden Core grade** — 9th grade (worst) → 1st grade → *Flawless Core*. Determined by accumulated **qi purity**
  (earned by using higher-grade pills, cultivating in dense qi, and not rushing). Affects max qi and spell power.
- **Nascent Soul strength** — Determined by divine sense and Dao Heart; affects soul path and heart demon resistance.

Players can deliberately *delay* breakthroughs to improve quality — a meaningful idle trade-off.

#### 4.5 Tribulations

**Heavenly Lightning Tribulation** (Core Formation, Nascent Soul, and every realm after):

- A scripted fight vs. the heavens: N waves of lightning (3 / 6 / 9 / …), each dealing
  `tribulationPower[r] × rootTribMult × karmaMult` split across physical/qi/soul.
- Defenses: HP, Tribulation Formations (absorb waves), lightning-resist treasures, body cultivation (can
  *absorb* a % of damage as permanent body refinement), talismans consumed per wave.
- Surviving each wave grants **Tribulation Lightning Refinement** (permanent small stat gains); surviving all
  grants the realm and a bonus.
- Failing: severe injury, lose the peak progress; below 10% HP on a late wave risks death (reincarnation).
- A preview screen shows estimated survival chance given current preparation. No blind dice rolls.

**Heart Demon Tribulation** (Nascent Soul+): a Dao Heart check shaped by Karma history — the events you chose
(sparing enemies, betraying allies) come back as illusions. Failure leaves a *Heart Demon* debuff until cleansed.

#### 4.6 Pill Toxicity

Each pill adds toxicity (0–100+). Efficacy = `1 − max(0, toxicity − threshold)/100`. Toxicity decays over time;
alchemy can refine *Detox Pills*; Myriad Poison Body doubles the threshold. Prevents chain-popping pills and makes
*high-grade* pills (less toxic per effect) matter.

---

### 5. Non-Combat Skills

All skills level 1–120 (capped by realm), using the Melvor/RuneScape XP curve:
`xpForLevel(L) = floor( Σ_{n=1}^{L−1} floor(n + 300 · 2^(n/7)) / 4 )`.

Each recipe/node has **Comprehension** (per-action mastery, 1–99): higher comprehension = faster actions, better
quality rolls, chance to preserve materials. Total comprehension per skill unlocks skill-wide bonuses at thresholds.

#### 5.1 Gathering

| Skill | Produces | Notes |
|---|---|---|
| **Herb Gathering** | Spirit herbs, roots, fungi | Region-bound nodes; rare "hundred-year" / "thousand-year" variants |
| **Mining** | Ores, jade, spirit stones | Spirit veins deplete and regenerate; divine sense finds rich veins |
| **Spirit Woodcutting** | Spirit wood, resin | Talisman paper, array flags, furnace fuel |
| **Spirit Fishing** | Spirit fish, pearls | Lakes and seas; beast-core fish are rare |
| **Beast Harvesting** | Hides, bones, blood, cores | Processes combat corpses into materials (preserves chance) |

#### 5.2 Artisan

| Skill | Produces | Depth hooks |
|---|---|---|
| **Alchemy** | Pills, elixirs, detox pills | **Furnaces** (tiers) + **Flames** (mundane, Earth Fire, Beast Flame, Heavenly Flames — collectible, each with passives). **Fire control mode:** Gentle (slow, +quality) / Steady / Fierce (fast, −quality, dregs risk). **Pill grades:** Low / Mid / High / Peak; rare **Pill Patterns**. Failures yield Pill Dregs (fertilizer). |
| **Artifact Forging** | Weapons, robes, treasures | Grades Mortal → Spirit → Treasure → Earth → Heaven. **Spirit imprints** (random affixes). **Refinement +1…+9** with rising risk. **Natal Treasure** grows with you. |
| **Formations** | Array flags, array plates, formation discs | Categories: Gathering (qi density), Defense (tribulations), Killing (combat traps), Illusion, Concealment (secret realms). Installed in cave abode slots or carried into combat. |
| **Talisman Crafting** | Talismans | Paper (woodcutting) + ink (beast blood). Combat consumables: Fireball, Thunder, Escape, Golden Shield. |
| **Spirit Farming** | Herbs grown in the cave abode | Timed plots; pill dregs as fertilizer; spirit vein boosts yield |
| **Spirit Cuisine** | Food | In-combat healing + short buffs |
| **Puppetry** | Combat puppets, gathering puppets | Late unlock; automated helpers |

#### 5.3 Insight Skills

| Skill | Purpose |
|---|---|
| **Dao Comprehension** | Meditate on a Dao (Sword, Blade, Fire, Water, Earth, Metal, Wood, Lightning, Wind, Space, Time, Life, Death, Karma, Slaughter). Dao levels grant passives and gate breakthroughs. Epiphanies: rare random insight bursts while fighting with a matching path. |
| **Divination** | Read fate (Melvor Astrology analogue): reroll-able passive "constellations of fate"; forecast secret realm openings and events. |
| **Beast Taming** | Hatch and raise spirit beasts from eggs; beasts fight beside you or boost gathering. |

---

### 6. Combat

#### 6.1 Model

Real-time auto-battler on the 50 ms game tick (like Melvor), with extra depth:

- **Three damage types:** Physical · Qi (elemental) · Soul. Each has a matching defense: Physique · Qi Shield ·
  Soul Defense.
- **Resources:** Qi (most techniques), Blood Qi (body path), Soul Energy (soul path).
- **Loadout:** 1 primary Combat Path, up to 4 **technique slots** (auto-cast in priority order when ready and
  affordable), 1 movement technique, weapon, robe, 2 treasures, natal treasure, talisman belt (auto-use rules),
  pill pouch (auto-consume thresholds), spirit beast companion.

#### 6.2 Formulas **[T]**

```
hitChance = acc < eva ? 0.5·acc/eva : 1 − 0.5·eva/acc
damage    = rand(0.7, 1.0) · maxHit · elementMult · realmSuppression · (1 − DR)
DR        = def / (def + 100 · tierScale)        capped at 75%
realmSuppression = 1.25 ^ clamp(attackerRealm − defenderRealm, −3, 3)
```

**Five Elements cycle.** Overcoming (Wood › Earth › Water › Fire › Metal › Wood): +30% damage.
Generating (Wood → Fire → Earth → Metal → Water → Wood) — feeding the target: −20%.

**Realm suppression** is intentionally strong: the realm gap should feel meaningful, and "fighting above your realm"
is a build achievement (soul path and killing arrays are partial counters).

#### 6.3 Combat Paths

Each path is its own skill (1–120), levelled by damage dealt with that path's techniques. Paths define resource,
signature mechanic, and technique pool. 1.0 targets the first eight.

| Path | Resource | Signature mechanic |
|---|---|---|
| **Sword Cultivation** | Qi | **Sword Intent** stacks build per hit, consumed by finishers. Tiers: Sword Heart → Sword Intent → Sword Domain → Sword Dao. Flying swords at high level. |
| **Body Cultivation** | Blood Qi | Huge HP, regen, physical damage. **Body Tempering tiers:** Copper Skin → Iron Bone → Jade Marrow → Golden Body → Vajra Indestructible. Absorbs tribulation lightning. |
| **Soul Cultivation** | Soul Energy | Soul damage ignores physique; stuns, confusion, fear. Strong vs. higher realms, fragile. |
| **Five Elements Spellcraft** | Qi | Element combos (e.g. Wood then Fire = Wildfire), AoE vs. packs, element-swapping. |
| **Poison & Gu Arts** | Qi | Stacking DoTs, Gu worms bred via Beast Taming, synergy with Alchemy. |
| **Formation Combat** | Array flags | Pre-fight traps and killing arrays crafted in Formations; strong vs. bosses. |
| **Blood Demonic Arts** | HP | Sacrifice HP for power, lifesteal, karma loss; demonic sects only. |
| **Buddhist Vajra Arts** | Qi | Golden Bell shields, purification, karma gain; righteous only. |
| Later: Saber, Spear, Sound (guqin) Dao, Puppet Mastery, Beast Master |

#### 6.4 Techniques

**Grades:** Mortal · Yellow · Profound · Earth · Heaven · Immortal.
**Technique mastery:** Initial → Minor Success → Major Success → Perfection → Great Perfection (use-based; each tier
adds effects, not just numbers).

Types: **Cultivation Manuals** (main method; sets element, cultivation mult, passives), **Martial Arts** (active
techniques), **Movement Techniques** (evasion, attack speed), **Secret Arts** (burst with a cost, e.g. Blood Essence
Burning).

Example — Sword path:

| Technique | Grade | Effect |
|---|---|---|
| Azure Cloud Sword Art: *Cloud-Piercing Thrust* | Yellow | 140% hit, +1 intent |
| Flowing Water Sword | Profound | Counter-stance: next hit taken is parried and returned |
| Sword Qi Crescent | Profound | Consumes 3 intent, 300% qi damage |
| Ten Thousand Swords Return to One | Heaven | Consumes all intent, 90% per stack, cannot miss |

Example — Body path:

| Technique | Grade | Effect |
|---|---|---|
| Iron Fist of the Mountain | Yellow | 150% physical, 10% stun |
| Bronze Skin Tempering (passive) | Yellow | +physique, +10% HP |
| Blood Qi Surge | Profound | Spend 20% HP → +50% damage for 5 s |
| Vajra Body: *Unbreakable* | Earth | 3 s immunity; heals by damage prevented |

#### 6.5 Monsters & Regions

Regions are the world map. Each has a qi density, gathering nodes, monster roster, a boss, and one or more secret
realms.

| Region | Realm band | Element theme |
|---|---|---|
| Azure Cloud Foothills | Mortal–Qi Refining | Wood |
| Blackwind Marsh | Qi Refining | Water / Poison |
| Scorched Ember Wastes | Foundation | Fire |
| Frostpeak Range | Foundation–Core | Water / Ice |
| Eastern Leviathan Sea | Core | Water |
| Ancient Battlefield of Fallen Gods | Nascent Soul | Metal / Slaughter |
| Void Rift Frontier | Void Refining+ | Space |

Monster data: realm & stage, HP, attack type/element, defenses, techniques, loot table (weighted + guaranteed +
rare), beast core chance, spirit stone drop.

---

### 7. Sects & NPCs

#### 7.1 Sects

Joinable from Qi Refining (entrance exam depends on root grade; low roots can join as servants and rise via merit).

| Sect | Alignment | Specialty |
|---|---|---|
| Azure Cloud Sword Sect | Righteous | Sword path, sword manuals |
| Hundred Pills Valley | Neutral | Alchemy, flames |
| Myriad Beast Mountain | Neutral | Beast taming, poison |
| Heavenly Thunder Monastery | Righteous | Buddhist & body path |
| Nine Star Formation Pavilion | Neutral | Formations, talismans |
| Blood Moon Palace | Demonic | Blood arts, soul path |

**Ranks:** Servant → Outer Disciple → Inner Disciple → Core Disciple → Elder → Grand Elder → (Sect Master).
**Contribution points** from sect missions (skill/combat tasks with deadlines that respect idle play), donations and
tournaments. Spent at the **Sect Treasury** and **Scripture Pavilion** (manual library, rank-gated).
**Sect events:** inner-sect tournament, sect wars (demonic vs. righteous), expeditions.

**Found your own sect** (Nascent Soul+): recruit disciples with their own roots, assign them to skills (idle
workers), build halls, defend against raids.

#### 7.2 NPCs

- **Rivals:** ~6 named cultivators simulated on their own growth curves. They appear in tournaments, compete for
  secret realm treasures, and remember how you treated them (friend / grudge / sworn enemy / dao companion).
- **Masters:** assign a master in your sect for a path bonus and questline.
- **Merchants & wandering cultivators:** rotating stock, rare manuals.

#### 7.3 Karma, Alignment & Dao Heart

- **Karma** changes from event choices (sparing, killing, stealing, aiding). High karma: weaker tribulations,
  righteous access, Buddhist bonuses. Low karma: stronger heart demons, demonic access, blood arts power.
- **Dao Heart** grows from overcoming tribulations and keeping to your chosen alignment; drops from qi deviation and
  betraying your own path.

#### 7.4 Events

Random encounters while doing actions ("A wounded senior offers you a storage ring…"). Events **queue** in an
inbox rather than blocking idle play; unresolved events auto-resolve with a safe default after a timeout.

---

### 8. Secret Realms, Dungeons & Bosses

- **Secret Realms:** open on a real-time schedule (e.g. every 8 h), with a **realm cap** (e.g. "Foundation and
  below" — the space can't hold stronger cultivators). Limited supplies allowed in. Multi-floor runs with a choice
  per floor: fight, gather, search (divine sense), or push deeper. Death or retreat ejects you with what you've
  secured.
- **Inheritance Trials:** Dao Heart / path trials that grant legendary manuals, physiques or flames.
- **Dungeons:** fixed monster gauntlets per region (Melvor-style), with unique drops.
- **World Bosses:** timed events at Mahayana tier; contribution-based rewards.
- **Sect Wars:** seasonal PvE sect vs. sect battles with rival NPCs.

---

### 9. Cave Abode

The player base. Location determines base qi density.

- **Spirit Vein** (upgradeable): passive qi density.
- **Rooms:** Meditation Chamber, Alchemy Room (furnace slot), Forge, Herb Garden (farming plots), Beast Pen,
  Formation Core (slots for Gathering / Defense / Concealment arrays).
- **Upgrades** cost spirit stones + materials across many skills (the Melvor "Township" style sink).

---

### 10. Items & Economy

- **Currencies:** Spirit Stones (Low / Mid / High / Supreme, 100:1), Sect Contribution, Merit (sect founding),
  Dao Imprints (reincarnation).
- **Item categories:** herbs, ores, woods, fish, beast materials, pills, weapons, robes, treasures, flames,
  furnaces, array flags/plates, talismans, manuals, eggs, keys/tokens, quest items.
- **Bank:** tabs, search, sort, lock, bulk sell, item info with "used in / obtained from" cross-references.
- **Sinks:** cave abode, refinement, pill toxicity, sect treasury, tribulation consumables, reincarnation.

---

### 11. Reincarnation (Prestige)

- Lifespan passes with real play time at a readable rate **[T]**. Realms extend it; longevity pills add more.
- When lifespan runs out — or voluntarily at Nascent Soul+ — you reincarnate.
- Earn **Dao Imprints** based on highest realm, breakthrough qualities, Dao levels and achievements.
- Spend on permanent perks: extra root rerolls, starting purity, remembered manuals, skill XP retention %, chance of
  special physique, Chaos Root unlock.
- Lifespan is tuned so a player who keeps progressing rarely runs out before choosing to reincarnate.

---

### 12. Quality-of-Life & Meta

- Full **offline progress** (default cap 24 h, extendable) with a "while you were away" summary.
- Autosave + manual save, cloud-ready export/import strings, versioned saves with migrations.
- Notifications, statistics, completion log (**Cultivation Codex**: items, monsters, techniques, pets).
- Achievements ("Fought three realms above yourself", "Flawless Core").
- Keyboard shortcuts, accessible colours, number formatting options.
- No pay-to-win.

---

### 13. Technical Architecture

```
src/
  engine/          Pure TypeScript simulation — no React
    game.ts          Game class: state, tick loop, action dispatch
    state.ts         Serializable GameState type
    rng.ts           Seeded RNG (stored in state → deterministic sims & tests)
    modifiers.ts     Modifier aggregation (every bonus is a modifier from a source)
    xp.ts            XP curves
    systems/         cultivation, skills, combat, inventory, offline
    save.ts          Serialize / versioned migrations / import-export
  data/            All content as typed data (realms, roots, items, skills, monsters, techniques, regions)
  ui/              React components & pages; subscribe to engine snapshots
  tests/           Vitest: formulas, save round-trips, offline simulation
tools/
  balance-sim.ts   Headless engine runs to measure time-to-realm across builds
```

- **Fixed 50 ms tick.** Engine is advanced by wall-clock delta; UI re-renders at ~10 fps from a snapshot version
  counter.
- **Modifier system:** every bonus (root, manual, pill buff, equipment, sect, formation) is expressed as
  `{ key, value }` from a source. Aggregated and cached; invalidated on change. Makes tooltips like
  "Cultivation speed: +50% manual, +20% formation…" free.
- **Offline:** on load, elapsed time is simulated in large steps using the same systems (with a fast path for
  combat averaging).
- **Determinism:** RNG seed lives in state; balance sim and tests are reproducible.

---

### 14. Roadmap

| Milestone | Scope |
|---|---|
| **M0 — Core Engine** ✅ | Tick loop, modifiers, seeded RNG, saves & offline; character creation (spirit roots, physiques); meditation, minor stages, major breakthroughs with quality, Mortal → Foundation; Herb Gathering, Mining, Alchemy; bank & equipment; auto-combat with Sword & Body paths, techniques, one region; realm-capped skill levels |
| **M1 — The Difficult Road** ✅ | Qi circulation cycles (routes, acupoints, pace, turbulence, resonance), per-level stabilization, Foundation Flaws, Qi Purity, realm settling; Levels 1–9 through Foundation, Early→Peak from Core Formation; Core Formation & Nascent Soul with lightning and heart demon tribulations; Golden Core grades & Nascent Soul strength; luck (innate, daily, lucky rolls); Dao Comprehension; calendar, day/night, seasons, daily tasks, play-time records; Supabase accounts & cloud saves; installable PWA. See [SPEC.md (M1)](#m1--the-difficult-road) |
| **M1.5 — Meridians, Opportunities & Physiques** ✅ | Minor acupoint benefits with escalating cost; the Eight Heavenly Gates (talent-gated breaching); Opportunities with choices and checks; Dao bottlenecks, barriers, catalysts and epiphanies; acquired physique forging (stages, tempering, trials). See [SPEC.md (M1.5)](#m15--meridians-opportunities--physiques) |
| **M2 — Artisans** ✅ (see [SPEC.md (M2)](#m2--artisans)) | Forging (imprints, refinement), Formations, Talismans, Spirit Farming, Cuisine, flames & furnaces |
| **M3 — Combat Expansion** ✅ (see [SPEC.md (M3)](#m3--combat-expansion)) | Soul, Spellcraft, Poison, Formation paths; technique mastery tiers; 3 more regions; dungeons |
| **M4 — Sects & NPCs** ✅ (see [SPEC.md (M4)](#m4--sects--npcs); founding your own sect deferred) | Sects, ranks, missions, library; rivals; karma & events inbox |
| **M5 — Secret Realms** ✅ (see [SPEC.md (M5)](#m5--secret-realms--world-events)) | Scheduled realms, inheritance trials, world bosses, sect wars |
| **M6 — Abode & Companions** ✅ (see [SPEC.md (M6)](#m6--cave-abode--companions)) | Cave abode, Beast Taming, Puppetry, Divination |
| **M7 — Reincarnation & Balance** ✅ (see [SPEC.md (M7)](#m7--reincarnation--balance), [BALANCE_REPORT.md](BALANCE_REPORT.md)) | Lifespan/death, Dao Imprints, balance sim pass, achievements, codex |
| **Post-release — Dao Companions** ✅ (see [SPEC.md (Dao Companions)](#dao-companions)) | Court rivals or wandering cultivators, swear the Dao vow, dual cultivation, tribulation & combat support, bond levels and partner events |
| **M8 — Release** ✅ (see [SPEC.md (M8)](#m8--release-web--phone), [SPEC.md (Deploying)](#deploying-ascendant-dao-web--phone)) | SVG art pass, generated sound effects & guqin music, visual effects, phone layout. Live at <https://ascendant-dao.pages.dev> (Cloudflare Pages; Netlify retired 16 Sep 2026), and published on itch.io from a separate build (see [SPEC.md (itch.io)](#publishing-on-itchio)). Tauri/Steam dropped in favour of web + phone + itch. |


---

# Part 2 - Milestones, in the order they shipped

## M1 — The Difficult Road


Goal: cultivation becomes a deliberate, step-by-step discipline. Qi must be *circulated* through the body in cycles,
every level must be *stabilized* before the next, realm breakthroughs leave the base *unsettled*, and the heavens test
you with tribulations. Luck colours every roll. A living calendar frames the journey. Players sign in with cloud
accounts and install the game on their devices.

Numbers marked **[T]** are tunables.

---

### 1. Realm structure

| # | Realm | Stages |
|---|---|---|
| 0 | Body Tempering | Levels 1–9 |
| 1 | Qi Refining | Levels 1–9 |
| 2 | Foundation Establishment | Levels 1–9 |
| 3 | Core Formation | Early / Mid / Late / Peak |
| 4 | Nascent Soul | Early / Mid / Late / Peak |
| 5+ | Spirit Severing … | locked (future milestone) |

### 2. The step-by-step loop

Each stage moves through phases. Cycles only run while **meditating**. Outside meditation a 10% qi trickle remains, but
cycles, stability and purity do not progress.

```
 ┌── (new realm only) SETTLE: stability 0→100 at half gain; "Unsettled Realm" debuff
 │
 ├── ACCUMULATE: qi bar fills from completed cycles
 │
 ├── STABILIZE: qi bar is full; cycles now raise stability 0→100 (extra qi is wasted)
 │        └─ at 100 → advance to the next level automatically
 │        └─ or FORCE ADVANCE at ≥ 50 stability → +1 Foundation Flaw
 │
 └── last stage: BOTTLENECK — attempt breakthrough (requires stability 100)
```

- **Stability gain per cycle** `= 100 / (18 + 6·realm) × route.stability × pace.stability × (0.75 + daoHeart/200)` **[T]**
- **Unsettled Realm** (after a breakthrough, until settled): −40% cultivation, −15% attack and max vitality.
- **Foundation Flaws** (per realm, reset on breakthrough): each flaw −4% breakthrough chance, −5 Qi Purity cap, and
  worsens breakthrough quality. Forced advances are a deliberate trade: speed now, weakness later.

### 3. Qi Circulation Cycles

A pulse of qi travels a **route** of acupoints on a body map. One lap = one cycle.

| Route | Realm | Acupoints | Yield | Stability | Turbulence |
|---|---|---|---|---|---|
| Microcosmic Orbit (Small Heavenly Circuit) | Body Tempering | 8 | ×1.00 | ×1.00 | 1.0 |
| Twelve Primary Meridians | Qi Refining | 12 | ×1.35 | ×0.90 | 1.3 |
| Eight Extraordinary Vessels | Foundation | 16 | ×1.70 | ×0.85 | 1.6 |
| Macrocosmic Orbit (Grand Heavenly Circuit) | Core Formation | 24 | ×2.20 | ×0.80 | 2.0 |

**Acupoints must be opened.** A closed acupoint blocks the pulse: the partial lap yields
`openFraction × 0.5` and its qi hammers the blockage instead (opening progress). Opening cost grows per point and per
route **[T]**. Opened points persist.

**Cycle length** `= 4 s × √(points/8) / pace.speed`. **Qi per cycle** `= qiRate × baseLength × route.yield × resonance ×
openFactor`, so faster pace means more qi per second.

**Pace**

| Pace | Speed | Stability | Turbulence/cycle | Purity/cycle |
|---|---|---|---|---|
| Gentle | ×0.75 | ×1.3 | ×0.4 | +0.30 |
| Steady | ×1.00 | ×1.0 | ×1.0 | +0.10 |
| Forceful | ×1.50 | ×0.6 | ×3.0 | −0.40 |

**Turbulence** 0–100. It rises per cycle (`route.turbulence × pace`) and decays `0.35/s × (0.5 + daoHeart/100)`. At 100 it
triggers **Qi Deviation** (injury debuff, lose the current lap, turbulence resets to 40). Warning shown above 60.

**Active guidance: Resonance.** When the pulse reaches an acupoint, pressing **Guide** (button or Space) within the
timing window (±12% of the segment) resonates: +8% yield for this cycle (max +48%), −2 turbulence, +0.15 purity.
Pressing outside the window adds +3 turbulence. Offline and idle play run at base efficiency, never punished.

### 4. Qi Purity & breakthrough quality

- **Qi Purity** 0–100 (starts 50 each realm, capped at `100 − 5·flaws`). It changes per cycle with pace and resonance.
  Consuming a pill costs `toxicity × 0.15` purity (pill impurities).
- **Foundation grade** (entering Foundation) = `f(chance, luckyRoll, purity, flaws)`.
- **Golden Core grade** (entering Core Formation): score = `purity·0.5 + foundationScore + luckyRoll·15 − flaws·6`
  → 9th grade … 1st grade, **Flawless Core**. Grants cultivation % and max qi.
- **Nascent Soul strength** (entering Nascent Soul): from core grade, Dao Heart and purity → Frail / Stable / Radiant /
  Divine. Grants soul defense and max vitality.

### 5. Luck

- **Fortune** (innate) 1–100, rolled at creation (bell-curve around 50). Existing saves migrate to 50.
- **Daily Fortune** −15…+15, re-rolled each real-world day (almanac: Great Misfortune … Great Fortune).
- `effectiveLuck = fortune + dailyFortune + luck modifiers`.
- **Lucky rolls:** quality rolls take the best of `1 + ⌊(luck−50)/25⌋` draws above 50 luck, or the worst of
  `1 + ⌊(50−luck)/25⌋` draws below.
- **Opportunity luck checks** grow harder with the realm the opportunity was found in (`+0.02` difficulty per realm,
  at most `0.9`), and no luck makes one certain: above 50 luck the difficulty is at least `0.05^(1/draws)`, so a
  check always keeps a 5% chance to fail. (Players found that a lucky late-game cultivator never failed one.)
- Breakthrough chance `+ (luck−50) × 0.1%`; rare drop and rare gather chance `× (0.5 + luck/100)`; epiphany chance
  `× luck/50`; tribulation damage variance biased by luck.
- **Fortuitous encounters:** while meditating, fighting or gathering, `0.15%/min × luck/50` chance of a windfall (herbs,
  spirit stones, scrolls, a fragment of insight) logged in the chronicle.

### 6. Dao Comprehension

Eight Daos: Sword, Strength, Metal, Wood, Water, Fire, Earth, Lightning. Insight levels 0–9; insight needed for level
`n` is `120 × 3^(n−1)` **[T]**.

- **Contemplate** action (a new primary action) on a chosen Dao.
- **Passive insight** from related actions: sword kills → Sword; body kills → Strength; alchemy → Fire; herb
  gathering → Wood; mining → Earth & Metal; cycling → the manual's element.
- **Epiphany:** rare burst (×40 base insight), luck-scaled.
- **Bonuses per level:** Sword +2% attack · Strength +2% max vitality · Metal +1% crit · Wood +3% double gather ·
  Water +0.5 qi regen · Fire +2% preserve · Earth +2 physique · Lightning +4% tribulation resistance.
- **Gates:** Core Formation needs any Dao at 1; Nascent Soul needs any Dao at 3.

### 7. Tribulations

A breakthrough attempt first rolls success. Realms that demand a tribulation then run it before the realm is granted.

**Heavenly Lightning Tribulation** — Core Formation: 5 bolts. Nascent Soul: 9 bolts.
`bolt = power[r] × rootTribMult × (1 + 0.22·i) × luckVariance × (1 − resist)`, mitigated by 50% of physique and qi
shield DR. Between bolts the auto-heal pill is used and 3% vitality returns. Body path absorbs 15% of each bolt.
- **Resistance sources:** Lightning Dao, Thunder-Warding Pill (+25% for the tribulation), Thunderwood Charm, Lightning
  Warding Talismans (each absorbs one bolt's 40%, consumed).
- **Per bolt survived:** permanent +0.5% max vitality (Lightning Refinement).
- **Failure:** Grievous Injury (−60% cultivation, −30% attack, 2 h), lose 50% of the bar, stability 0, Dao Heart −5.
- **Preview:** 400-run Monte Carlo survival estimate before you commit.

**Heart Demon Tribulation** (Nascent Soul, after lightning):
`resolve = daoHeart·0.6 + purity·0.2 + luckyRoll·20` vs `demon = 35 + flaws·8 + deviationsThisLife·4 + roll·25`.
Failure: Heart Demon debuff (−25% cultivation until cleansed by Heart-Calming Pill), breakthrough lost.

### 8. Time

- **Calendar:** one in-game day = 4 real minutes **[T]**; 30 days/month; 12 months/year; year = 24 real hours. Offline
  time advances the calendar. Age follows the calendar.
- **Day/Night:** day 06:00–18:00. Yang manuals (Fire, Wood, Metal) +15% by day, −10% at night; Yin (Water) the reverse;
  Earth neutral. Frost Soul Orchid and Morning Dew Lotus gather better at night and dawn.
- **Seasons:** Spring (Wood herbs +20%), Summer (Fire +10% cultivation for Fire manuals, Flame Lily +20%),
  Autumn (Metal +10%, mining +10%), Winter (Water +10%, herb gathering −10%).
- **Daily reset** (local midnight): new Daily Fortune + 3 Daily Cultivation Tasks with claimable rewards.
- **Play time:** session, online, offline, and time spent per realm.

### 9. Accounts & cloud saves (Supabase)

- Email/password sign up, sign in, sign out, password reset.
- Table `saves(user_id, slot, data, save_version, realm, play_sec, updated_at)`, PK `(user_id, slot)`, RLS
  `auth.uid() = user_id`. `slot` reserves room for multiple characters/accounts later.
- Local cache per user; cloud push every 60 s when changed, on tab hide and before sign out.
- Every push is made over the cloud version the device last saw (`updated_at`, kept beside the save as
  `<key>:cloud`), so a device left open never writes over another's play. Refused, or on coming back
  into view with the cloud moved on: if nothing was played on this device since it last synced
  (no key or tap), the cloud copy loads in place; if both were played, the conflict dialog asks
  (`platform/syncRules.ts`).
- On sign in: the same rule when the device knows its version; otherwise newest save wins automatically when
  one side is clearly newer, else a conflict dialog shows both (realm, play time, last saved) and the player chooses.
- The existing anonymous save on a device can be claimed on first sign in.
- The game keeps running offline with a cached session and syncs when back online.

### 10. Installable app (PWA)

- Web app manifest, icons (192/512/maskable/apple-touch), standalone display, offline shell via service worker.
- In-app **Install** button (`beforeinstallprompt`), iOS "Add to Home Screen" hint, update-available prompt.
- Supabase requests are network-only (never cached).

### 11. Content added

New regions: **Scorched Ember Wastes** (Foundation), **Frostpeak Range** (Foundation–Core), **Leviathan Coast**
(Core–Nascent). Herbs, ores and alchemy recipes up to level 80; pills: Core Condensing Pill, Thunder-Warding Pill,
Heart-Calming Pill, Purity Refining Pill, Meridian Opening Pill; Lightning Warding Talisman and Thunderwood Charm drops.

### 12. Save migration v1 → v2

Foundation stages 4 → 9 (Early→1, Mid→3, Late→6, Peak→9 with proportional qi). New fields default. Luck 50.

## M1.5 — Meridians, Opportunities & Physiques


Numbers marked **[T]** are tunables.

---

### 1. Acupoints: Minor and Major

#### 1.1 Minor acupoints (the meridian points)

The 23 acupoints on the circulation routes are **minor acupoints**. Qihai (the lower dantian) starts open.

- Opened by circulating qi into the seal, as before, but **harder**. Cost is `0.6 × first-level requirement of the realm that
  introduces the point`, and it rises **+10% for every minor acupoint already opened** **[T]**.
- **Every minor acupoint gives a small permanent benefit**, by body region:

| Region | Points | Benefit each |
|---|---|---|
| Head | Baihui, Yintang | +2% Dao insight |
| Spine & gates | Huiyin, Mingmen, Jiaji, Dazhui | +2% stability gain |
| Chest & belly | Tiantu, Tanzhong, Zhongwan, Daimai ×2 | +1% cultivation speed |
| Arms | Jianjing ×2, Quchi ×2, Laogong ×2 | +1% attack |
| Legs | Huantiao ×2, Zusanli ×2, Yongquan ×2 | +1.5% max vitality |

#### 1.2 Major acupoints (the Eight Heavenly Gates)

Eight great acupoints drawn as gold rings on the body map. **Most cultivators never open one. Geniuses open several.**

| Gate | Realm | Requires (minor / major) | Benefit |
|---|---|---|---|
| Weilu Pass | Qi Refining | Huiyin, Mingmen | +15% stability gain, +10% turbulence decay |
| Shenque Gate | Qi Refining | Zhongwan, Daimai ×2 | +12% cultivation speed |
| Jiang Palace (middle dantian) | Foundation | Tanzhong, Tiantu | +10% max vitality, +150 max qi |
| Yuzhen Pass | Foundation | Dazhui, Jiaji | +30% turbulence decay, +5 purity cap |
| Heavenly Palm Gates | Foundation | Laogong ×2, Quchi ×2 | +12% attack, +6% attack speed |
| Rooted Spring Gates | Foundation | Yongquan ×2, Zusanli ×2, Huantiao ×2 | +12% max vitality, +15 physique |
| Niwan Palace (upper dantian) | Core Formation | Baihui, Yintang + Yuzhen Pass | +25% Dao insight, +15 heart demon resistance |
| Primordial Dantian Gate | Nascent Soul | All seven other gates | +30% cultivation, +5% breakthrough chance, +10 luck |

**Opening a gate: Acupoint Assault**
1. Choose a gate whose requirements are met. While meditating, **35% of every lap's qi** is diverted into *pressure*
   against it, so cultivation is slower.
2. Pressure needed = `gate.costMult × first-level requirement of the gate's realm` (×12 for the first gates, ×40 for the
   Primordial Gate) **[T]**.
3. At full pressure, attempt the **breach**:

```
talent  = rootMultiplier / 1.2 × (innate physique ? 1.25 : 1)
chance  = gate.baseChance × talent × (0.5 + purity/100)
        + (luck − 50) × 0.2%  + acupointChance% + Meridian Breaking Pill (+10%)
clamped to [1%, 60%]
```

With a base of 12% and average luck, a Heavenly Root at 100 purity has roughly a 45% chance, a Human Root at 50 purity about 9%, and a Pseudo Root about 4%. Each attempt needs the full pressure again.

- **Failure:** lose 60% of pressure, suffer a Meridian Injury, +40 turbulence.
- **Success:** the gate opens permanently and its benefit applies immediately.

### 2. Opportunities (机缘)

Fortune favours the diligent. While meditating, contemplating, gathering or fighting there is a chance of an
**Opportunity**:

`chance per minute = 1.2% × (luck / 50) × (1 + opportunityChance%)` **[T]**

- Opportunities wait in an **inbox** (max 5) and expire 24 real hours after appearing. Offline play can find them too.
- Each one is a short scene with **2–3 choices**. Choices may cost something (spirit stones, vitality, items) and may be
  **checks** (luck, Dao Heart, realm, Dao level, active path) with a success and a failure result.
- Each opportunity has a **source** (meditation / exploration / combat), a minimum realm, and a rarity weight.
- Rewards include **physique forging techniques** (the only source), Dao catalysts, Meridian Breaking Pills, manuals and
  technique scrolls, insight, purity, stability, spirit stones and rare materials. Failures bring injuries, lost
  vitality and qi deviation.

Launch content has 14 opportunities, including: Ruined Cave Abode, Dying Senior's Inheritance, Spirit Spring,
Beast-Guarded Herb, Lightning-Struck Tree, Wandering Alchemist, Illusion of the Heart, Sword Tomb, Beast Blood Pool,
Night of Falling Stars, Sealed Meridian Map, Ancient Dao Stele, Jade Marrow Vein, and a Thunder Pool.

### 3. Dao bottlenecks

Each Dao level is now a wall that must be broken.

- Insight fills the current level's bar and then **stops**. The Dao sits at a *bottleneck* until broken through.
- **Comprehension attempt:** `chance = base[level] + (luck−50)×0.2% + (daoHeart−50)×0.2% + catalysts`, clamped to 1–95%.

| Into level | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 |
|---|---|---|---|---|---|---|---|---|---|
| Base chance | 90% | 70% | 50% | 35% | 25% | 18% | 12% | 8% | 5% |
| Needs a push | | | ✔ | | | ✔ | | | ✔ |

- **Smooth** levels can be attempted as they are. **Dao Barrier** levels (3, 6, 9) *require at least one catalyst*.
- **Catalysts (the push):** Dao Enlightenment Tea (+15%, any Dao, Alchemy), Ancient Stele Rubbing (+30%, any Dao,
  opportunities), and element or path Dao Seeds (+40% for their Dao, opportunities and bosses).
- **Epiphany:** a random epiphany, or an opportunity, grants *Epiphany* on a Dao, which guarantees its next breakthrough.
- **Failure:** lose 25% of the level's insight and gain **Dao Confusion** (no contemplation or breakthrough on that Dao for
  10 minutes).

### 4. Physiques

#### 4.1 Innate physiques

- Innate physiques are rolled at birth (10%). They are **always at full power** and unique.
- They also count as **genius talent**: ×1.25 on every major acupoint breach.

#### 4.2 Acquired physiques

Acquired physiques are forged through years of torment. **Forging techniques come only from Opportunities.**

- You may bear **one acquired physique** (plus any innate one). Beginning a different forging abandons the old
  physique.
- **Three stages:** Initial Tempering (30% of the bonuses) → Minor Completion (60%) → Great Completion (100%).
- **Tempering** is a primary action. Each session (20 s **[T]**) consumes the physique's materials, drains 6% max vitality
  and adds progress. Progress per session scales with realm and Body path level. It stops if vitality falls below 30% or
  materials run out.
- At full progress a **Tempering Trial** decides the stage: `chance = [60%, 40%, 25%][stage] + (luck−50)×0.2% +
  (daoHeart−50)×0.2%`. Failure costs 50% of progress and gives **Tempering Backlash** (−25% max vitality, −20% attack,
  30 min).
- Each stage has a minimum realm.

| Acquired physique | Stages' realms | Materials per session | Full bonus |
|---|---|---|---|
| Iron Bone Body | QR / QR / FE | Iron-back Boar Tusk, Cold Iron Ore, Body Tempering Pill | +40 physique, +20% max vitality |
| Jade Meridian Body | QR / FE / FE | Spirit Jade, Frost Soul Orchid | +25% stability gain, +40% turbulence decay, +8% gate breach |
| Sword Marrow Body | FE / FE / CF | Black Meteoric Iron, Scorch Iron, Green Serpent Gall | +80% sword intent gain, +8% crit, +10% attack |
| Thunder-Tempered Body | FE / CF / CF | Thunder Crystal, Thunderwood Bark | +25% tribulation resistance, +15% max vitality |
| Golden Blood Body | CF / CF / NS | Dragon Blood Grass, Third-Tier Beast Core, Golden Essence Ore | +35% max vitality, +80% blood qi gain, +10 vitality/s |

### 5. Save migration v2 → v3

- Dao insight changes from a cumulative total to *level + progress in level*. Earned levels are kept.
- Adds major gates, opportunity inbox, acquired physique and new modifier keys.

## M2 — Artisans


The crafting professions. Every artisan skill feeds cultivation, combat or another craft, and quality now matters.
Numbers marked **[T]** are tunables.

### 1. New skills

| Skill | Kind | Feeds |
|---|---|---|
| **Spirit Woodcutting** | Gathering | Talisman paper, array flags, weapon hafts |
| **Artifact Forging** | Artisan (quality) | Weapons, robes, treasures, furnaces, hammers, refining stones |
| **Talisman Crafting** | Artisan | Combat talismans, meditation talismans, tribulation wards |
| **Formations** | Artisan | Formation discs installed in your cave abode |
| **Spirit Farming** | Passive | Herbs and spirit rice, grown in real time (offline too) |
| **Spirit Cuisine** | Artisan | Food: healing without pill toxicity, plus meal buffs |

Alchemy and Forging are **quality crafts**.

### 2. Craft quality

Every quality craft rolls a score:

```
score = 30
      + comprehension × 0.3
      + min(15, (skill level − recipe level) × 0.5)
      + tool quality (furnace for Alchemy, hammer for Forging)
      + flame quality
      + fire mode (Gentle +12 · Steady 0 · Fierce −12)
      + craft quality bonuses
      + (luckyRoll − 0.5) × 30
```

| Score | < 40 | 40–64 | 65–84 | 85+ |
|---|---|---|---|---|
| Pills | Low-Grade ×0.8, toxicity ×1.3 | Mid-Grade ×1.0 | High-Grade ×1.25, toxicity ×0.8 | Peak-Grade ×1.5, toxicity ×0.6 |
| Equipment | Common ×1.0 | Fine ×1.15 | Superior ×1.3 | Flawless ×1.5 |

- Every effect of a pill scales with its grade: healing, buffs, breakthrough and breach bonuses, purity, stability.
- Equipment grade scales its modifiers.
- **Fire mode:** Gentle takes ×1.35 time. Fierce takes ×0.7 time with a 15% chance of ruining the batch into **Pill Dregs**
  (still worth half XP; dregs fertilize farm plots).
- **Tools:** Bronze/Jade/Purple-Gold/Star-Iron Furnaces (+8/+15/+24/+32) and Iron/Jade/Scorch-Iron/Star Hammers
  (+8/+15/+24/+32) are forged.
- **Flames** are collected from the world: Earth Fire Seed (+10), Salamander Flame (+18), Cold Soul Flame (+22), Nine Nether
  Flame (+32). One flame serves both crafts.
- Monster drops and rewards remain Mid-Grade or Common.

### 3. Refinement runes

Each equipment slot (weapon, robe, treasure) can be refined **+1 to +9**, adding **+8% per level** to whatever item is
equipped there.

- **Cost:** `level+1` Refining Stones and `25 × (level+1)²` spirit stones.
- **Chance:** +1 95% · +2 90% · +3 80% · +4 70% · +5 55% · +6 40% · +7 30% · +8 20% · +9 12%, plus forging level/4 % and
  luck.
- **Failure** at +5 or higher drops the slot one level.

### 4. Talismans

- **Talisman belt:** 3 slots, used automatically in combat.
  - *Attack* talismans (Fireball, Thunder, Flame Dragon) fire whenever off cooldown for a multiple of your attack.
  - *Golden Shield* triggers below 60% vitality.
  - *Escape* talisman saves you from a lethal blow: you flee at 25% vitality with no defeat.
- **Qi Gathering Talisman:** use it for +15% cultivation for 15 minutes.
- **Lightning Warding Talismans** are now craftable.

### 5. Formations (Cave Abode)

- Formation discs are installed into **cave abode slots**: 1 slot at Formations level 1, 2 at 20, 3 at 40, 4 at 60.
- Each active formation burns **spirit stones per hour** of upkeep. If you can't pay, all formations go dark until you can.
- Removing a disc returns it.

| Formation | Level | Effect | Upkeep/h |
|---|---|---|---|
| Lesser Spirit Gathering Array | 3 | +6% cultivation | 20 |
| Herb Nurturing Array | 10 | +25% farm growth | 40 |
| Base Stabilizing Array | 15 | +10% stability, +15% turbulence decay | 60 |
| Mind Clearing Array | 25 | +12% Dao insight | 250 |
| Spirit Gathering Array | 30 | +12% cultivation | 200 |
| Five Elements Killing Array | 35 | +10% attack, +3% crit | 400 |
| Tribulation Warding Array | 45 | +15% tribulation resistance | 1,200 |
| Greater Spirit Gathering Array | 48 | +20% cultivation | 1,500 |
| Heaven's Favour Array | 60 | +8 luck, +20% opportunity chance | 8,000 |

### 6. Spirit Farming

- **Plots:** 2 at level 1, then 3/4/5/6 at levels 10/25/45/65.
- **Planting:** plant one herb as a seed. It grows in real time and harvests 3–6 (higher crops yield fewer).
- **Fertilizer:** Pill Dregs give +50% yield.
- **Auto mode:** harvests and replants when seeds are in storage, so farms keep going offline.
- **Crops:** Spirit Rice (farm-only) through Soul-Calming Orchid, 5 to 180 minutes, gated by level and realm. Jade
  Ginseng can yield a Hundred-Year Ginseng.

### 7. Spirit Cuisine

- **Food** heals with **no toxicity**. It can be used as the auto-heal item and during tribulations.
- **Meal buff:** one at a time. A new meal replaces the old one.
- **Beast Meat** now drops from beasts.

### 8. Save migration v3 → v4

New skills, crafting setup, refinement, talisman belt, formations and farm plots all default in.

## M3 — Combat Expansion


Numbers marked **[T]** are tunables.

### 1. Paths

A path is **awakened** once you comprehend any technique belonging to it. Sword and Body are known from the start. The
first techniques of the new paths come from early drops or, for Formation Combat, from the Formations skill.

| Path | Resource | Basic attacks | Signature |
|---|---|---|---|
| Sword | Sword Intent (10) | Physical, +1 intent | Finishers consume intent |
| Body | Blood Qi (100) | Physical, +5 blood qi | Gains blood qi when struck |
| **Soul** | Soul Energy (100), +5/s | **Soul** damage, +3 energy | Soul damage hits soul defense (half of physique). **Suppression** lowers enemy attack. Stuns. |
| **Five Elements Spellcraft** | Element Chain (5) | Qi damage in your manual's element | Every spell has an element. A spell whose element is **generated** by the previous one extends the chain (+25% damage per link). Otherwise the chain restarts. Cataclysm consumes the chain. |
| **Poison & Gu** | Venom on the enemy (20 stacks) | Qi damage, +1 venom stack | Venom deals `5% attack × stacks` per second, and half of it ignores defense. **Corrosion** strips defense. **Detonation** consumes all stacks. |
| **Formation Combat** | Array Charges (6), +1 per 4 s | Physical | Techniques spend charges **and array flags from storage**, laying damage-over-time arrays, binding (suppression + stun) and boss-slaying arrays. **Array Ambush:** each new enemy takes `100% attack × (1 + Formations level/50)` the moment it appears. |

The generating cycle is Wood → Fire → Earth → Metal → Water → Wood.

### 2. Technique mastery

Every cast counts toward a technique's mastery.

| Tier | Uses | Effect |
|---|---|---|
| Initial | 0 | — |
| Minor Success | 40 | +12% effect, −5% cooldown |
| Major Success | 150 | +24%, −10% |
| Perfection | 500 | +36%, −15% |
| Great Perfection | 1,500 | +48%, −20%, **half qi and resource cost** |

"Effect" covers damage, damage over time, venom stacks applied, healing, suppression and corrosion.

### 3. Enemy effects

- **Stun:** the enemy's attack timer pauses.
- **Suppression X% for N s:** the enemy's attack is reduced. The strongest suppression applies.
- **Corrosion X% for N s:** the enemy's defense is reduced.
- **Venom stacks:** damage over time.
- **Arrays:** damage over time as a fraction of your attack per second. Arrays stack.
- **Boss multiplier:** some techniques deal extra damage to bosses.

All enemy effects clear when a new enemy appears.

### 4. New regions

| Region | Band | Theme |
|---|---|---|
| Valley of Wailing Souls | Qi Refining – Foundation | Soul-damage ghosts; soul technique scrolls |
| Myriad Venom Jungle | Foundation – Core | Poison beasts and a venom sect; poison and spell scrolls |
| Battlefield of Fallen Gods | Core – Nascent Soul | Revenant armies and a god's corpse |

New materials: **Soul Essence** (Soul Nourishing Pill) and **Gu Venom** (Venom Essence Pill).

### 5. Dungeons

A dungeon is a fixed gauntlet of enemies that ends in a boss.

- **Entry:** pay spirit stones.
- **Between fights:** vitality carries over. Auto-heal and talismans work, and there is a 1 s gap between enemies.
- **Rewards:** enemies inside give path XP and insight but no loot. Clearing opens the **dungeon chest** (stones, a
  loot table, plus the boss's own drops) and a one-time **first-clear reward**.
- **Loop:** after a clear the dungeon restarts automatically while you can pay the entry.
- **Defeat or escape** ends the run.
- **Records:** clears and fastest time.

| Dungeon | Enemies | Entry | First clear |
|---|---|---|---|
| Wolf King's Den | 5 | 50 | Koi Scale Amulet |
| Blood Moon Outpost | 5 | 400 | Ancient Stele Rubbing |
| Tomb of the Ghost King | 6 | 600 | Dao Seed of Water |
| Salamander's Ember Tomb | 6 | 2,500 | Earth Fire Seed |
| Nest of the Venom Mother | 6 | 3,000 | Dao Seed of Wood |
| Tomb of the Fallen God | 6 | 60,000 | Heaven's Fortune Pendant |

Seven more past Nascent Soul: see "A third letter" (2026-10-09).

### 6. Save migration v4 → v5

Adds new path XP, technique mastery, dungeon records, and combat effect state.

## M4 — Sects & NPCs


Numbers marked **[T]** are tunables. Founding your own sect (Nascent Soul+) is deferred to a later milestone.

### 1. Karma & alignment

- Karma ranges from −100 to +100 and starts at 0.
- **Alignment:** Righteous (≥ 30) · Neutral · Demonic (≤ −30).
- **Sources:** opportunity choices (aiding, robbing, sparing, sabotaging), sect missions (Blood Moon missions −2,
  righteous sects +1), and leaving a sect (−10, betrayal).
- **Effects:**
  - Tribulation lightning power ×`(1 − karma/500)`, so ±20% at the extremes.
  - Heart demon strength `+ max(0, −karma)/5`.
  - Sect entry: righteous sects require karma ≥ −20; Blood Moon Palace requires karma ≤ 20.

### 2. Sects

Sects can be joined from **Qi Refining**. You may belong to one sect at a time. Leaving forfeits all contribution,
costs 10 karma, and that sect never takes you back.

| Sect | Alignment | Sect bonus (× rank multiplier) | Specialty |
|---|---|---|---|
| Azure Cloud Sword Sect | Righteous | +20% sword intent gain, +5% attack | Swords, sword techniques |
| Hundred Pills Valley | Neutral | +5 craft quality, +10 toxicity tolerance | Furnaces, flames, pills |
| Myriad Beast Mountain | Neutral | +10% loot chance, +5% max vitality | Beast cores, poison arts |
| Heavenly Thunder Monastery | Righteous | +8% tribulation resistance, +10 physique, +5 heart demon resistance | Body arts, thunder |
| Nine Star Formation Pavilion | Neutral | +8% Dao insight, +3 craft quality | Formations, array arts |
| Blood Moon Palace | Demonic | +8% attack, +3% lifesteal, +5% cultivation | Soul arts, blood |

**Entrance exam** (by spirit root): a Heavenly Root enters as an **Inner Disciple**; Variant, Earth and Human roots as
**Outer Disciples**; Mixed and Pseudo roots as **Servants**.

**Ranks**

| Rank | Promotion needs (total contribution · realm) | Bonus multiplier | Monthly stipend |
|---|---|---|---|
| Servant | — | ×1.0 | ×1 |
| Outer Disciple | 200 | ×1.4 | ×2 |
| Inner Disciple | 1,000 · Qi Refining | ×1.8 | ×3 |
| Core Disciple | 5,000 · Foundation | ×2.2 | ×4 |
| Elder | 25,000 · Core Formation | ×2.6 | ×5 |
| Grand Elder | 120,000 · Nascent Soul | ×3.0 | ×6 |

**Stipend:** every in-game month (2 real hours), paid in spirit stones: `20 × 4^realm × stipend multiplier`.

#### Missions

The mission board always holds 3 missions. They have no deadline, so offline play still counts toward them.

| Type | Goal |
|---|---|
| **Hunt** | Slay N of a monster suited to your realm (bosses excluded) |
| **Gather** | Gather N of an item from a gathering action you know |
| **Deliver** | Hand over N of an item. Any grade counts, and items are taken when you claim |
| **Cultivate** | Cultivate a set amount of qi |
| **Dungeon** | Clear a dungeon suited to your realm |

- **Reward:** contribution plus spirit stones, both scaling with realm.
- **Abandon:** replaces the mission with a new one for free.
- **Reroll:** replaces the whole board for 20 contribution.

#### Treasury & Scripture Pavilion

Both are paid for with contribution and gated by rank.

- **Treasury:** common sect goods (consolidation and mending pills, tea, purity pills, Thunder-Warding Pills, Meridian
  Breaking Pills, stele rubbings, core and soul pills) plus each sect's specialty goods.
- **Scripture Pavilion:** each sect's technique scrolls and cultivation manuals. This is a reliable, if expensive,
  alternative to hunting drops.

#### Inner-Sect Tournament

- Available **once per real day** to sect members.
- **Format:** three duels against the rivals closest to your realm. Duels are sparring: they are simulated with the
  combat formulas, and you take no lasting damage.
- **Reward per win:** `50 × (1 + realm)` contribution and spirit stones.
- **Three wins:** Champion bonus of 3× contribution plus a random treasury item at or below your rank.
- **Relationships:** beating a rival deepens their grudge (−5); losing earns respect (+2).

### 3. Rivals

Six named cultivators. Each has a root, a talent multiplier, a sect, an alignment, a combat path and a personality.

- **Growth:** rivals **keep pace with your own journey** rather than an absolute clock, so the game's difficulty never
  leaves them hopelessly ahead or behind: `progress = yours × (0.7 + 0.3 × talent) + (talent − 1) × 0.5 ± 0.15 realms`,
  reduced by sabotage setbacks. Prodigies (Lin Tian, Xue Wuhen) walk a step or two ahead; Bai Shou a step behind.
  *(An earlier draft used an absolute time curve; in playtesting it put rivals at Nascent Soul while a real player was
  still in Qi Refining.)*
- **Strength:** a rival's combat stats come from their realm and level × `(0.85 + 0.15 × talent)` × 1.3 for gear.
- **Relationship:** −100 (sworn enemy) to +100 (sworn friend).
- **Rival opportunities:** they turn up in Opportunities.
  - *Contested Treasure:* duel, share or yield.
  - *Ambush:* only from rivals at relation ≤ −30.
  - *Gift:* only from rivals at relation ≥ 30.
  - *Witnessed Breakthrough:* protect, observe or sabotage.
- **Duel checks** simulate a fight against that rival and show the estimated odds.
- **Duels are sparring bouts:** the first fighter driven below 50% vitality concedes, and each side's *form on the day*
  swings their strikes by ±25% (the player's form is biased by luck). Rival gear (×1.15) raises vitality, attack and
  defense but not accuracy or evasion, and rival crit is `5% × talent`. *(Playtesting showed fights to the death, with
  gear inflating every stat, made odds cliff from ~50% to ~1% across a single level of difference.)*

### 4. New karmic opportunities

- **Bandits and the Caravan:** defend it, rob it, or pass by.
- **A Captured Demonic Cultivator:** execute, free (gain a soul technique), or hand over for a bounty.
- **Plague Village:** give away pills, sell pills dearly, or leave.

Existing opportunities gain karma on moral choices, such as helping or abandoning the dying senior.

### 5. Save migration v5 → v6

Adds sect state (with an empty mission board), rival records and the rival id on opportunities. Karma already
exists.

## M5 — Secret Realms & World Events


Numbers marked **[T]** are tunables.

### 1. Secret Realms

Pocket worlds that tear open on a **real-time schedule**. Each realm has a **cultivation cap**: the space cannot hold
anyone stronger.

| Realm | Allowed realms | Opens every | Open for | Floors | Guardian |
|---|---|---|---|---|---|
| Withered Bone Realm | Body Tempering – Qi Refining | 6 h | 90 min | 9 | Moonshadow Wolf King |
| Crimson Flame Grotto | Qi Refining – Foundation | 8 h | 90 min | 12 | Blazing Salamander King |
| Frozen Sky Palace | Foundation – Core Formation | 12 h | 2 h | 15 | Frostpeak Wyrm |
| Ancient Immortal's Cave | Core Formation – Nascent Soul | 24 h | 3 h | 18 | Fallen Divine General |

- **Entry:** once per opening, with at least 50% vitality. You keep your own vitality for the whole run; it does not
  regenerate inside.
- **Supplies:** your auto-heal item (pill or food) can be used at most **5 times** per run, automatically between
  floors when below 50% vitality.
- **Floors:** each floor is an encounter with choices.

| Floor | Choices |
|---|---|
| **Beast Lair** | *Fight* (to the death; the monster scales +8% per floor) or *Sneak past* (luck check; failure forces the fight) |
| **Herb Garden** | *Gather* (luck check; failure costs 15% vitality) |
| **Treasure Chamber** | *Search* (harder luck check each floor; failure springs a trap for 25% vitality) or leave it |
| **Spirit Spring** | *Rest:* heal 40% vitality, +3 purity |
| **Rival** | A rival is also inside. *Duel* for their haul or *avoid* |
| **Inheritance Stele** | Floor 4 or deeper, at most once per run. Take the **inheritance trial** |
| **Guardian** | Final floor. Defeat it for the guardian's treasure and a full exit |

- **Loot** goes into your **bag**. Every **third floor is a safe point** where the bag is secured.
- **After each floor:** *push deeper* or *leave* with everything.
- **Defeat ejects you:** the unsecured bag is lost, secured loot is kept, and you suffer Expulsion Wounds.
- **Closing:** if the realm closes while you are inside, it spits you out with your whole bag.
- **Fights** are simulated with the combat formulas from your current vitality. Beasts gain +8% vitality and attack per
  floor; the guardian is a fixed ×1.5. Scaling never raises accuracy or evasion.
  - **Death** ejects you.
  - **Timeout** (180 s without a kill) means you withdraw: no loot, but no ejection.

  *(Playtesting found a double-scaled guardian, agility scaling and "timeout = death" made a 7×-strength cultivator
  lose the final floor.)*

### 2. Inheritance Trials

One of three trials, chosen at random.

| Trial | Test | Reward |
|---|---|---|
| **Trial of the Heart** | `Dao Heart + luckyRoll × 30 ≥ 75` | A legendary manual or physique method |
| **Trial of the Path** | Active path level ≥ `10 + 10 × realm` **and** defeat a guardian echo of yourself (×1.1 stats) | A legendary manual or physique method |
| **Trial of Talent** | `luckyRoll × talent ≥ 0.85` | **Awaken an innate physique** if you have none; otherwise a legendary manual |

**Heaven-grade manuals** are the new top tier, found only in inheritances and guardian treasures:

| Manual | Element | Cultivation | Bonuses |
|---|---|---|---|
| Primordial Chaos Scripture | — | ×2.0 | +10% cultivation, +5 luck |
| Sword Sovereign Canon | Metal | ×1.9 | +30% sword intent gain, +10% attack |
| Vermilion Bird Sutra | Fire | ×1.9 | +10% tribulation resistance, +10% max vitality |
| Black Tortoise Classic | Water | ×1.9 | +40 physique, +20% stability gain |
| Azure Dragon Art | Wood | ×1.9 | +8 vitality/s, +8% cultivation |
| Qilin Earth Mandate | Earth | ×1.9 | +15% max vitality, +15 heart demon resistance |

**Heaven-Defying Spirit Fruit:** a secret-realm treasure that permanently raises the purity of every spirit root by 8.

### 3. World Bosses

A colossal beast suited to your realm appears for everyone to fight.

- **Assaults:** **3 per real day**. Each assault is a 60 s fight that ends early if you fall. Damage comes off the
  boss's shared vitality pool, and the vitality you lose is real.
- **Other cultivators** wear the boss down by 3% of its vitality per hour.
- **When it falls:** claim rewards by your damage share.
  - Bronze (≥ 1%): stones.
  - Silver (≥ 6%): plus the silver table.
  - Gold (≥ 15%): plus the gold table.
- **Respawn:** a new boss appears 12 h after the reward is claimed.

| Boss | Realm |
|---|---|
| Ancient Earth Dragon-Turtle | Qi Refining |
| Nine-Headed Flame Serpent | Foundation |
| Frost Phoenix Wraith | Core Formation |
| Heaven-Devouring Kun | Nascent Soul |

### 4. Sect Wars

- **Matchup:** each week your sect is at war with a rival sect. Righteous sects fight Blood Moon Palace; the others
  rotate.
- **Battles:** **5 per real day**, as sparring duels against enemy disciples near your level. The fifth is against the
  enemy sect's champion (its rival, if it has one).
- **Victory:** merit, contribution and spirit stones. Champion wins count double. Karma shifts: +1 for righteous sect
  members fighting the demonic, −1 for demonic members fighting the righteous.
- **Defeat:** 20% vitality lost and a little merit.
- **War chest:** at the week's end, weekly merit ≥ 100 earns spirit stones plus a treasury item at or below your rank.

### 5. Save migration v6 → v7

Adds secret realm, world boss and sect war state.

## M6 — Cave Abode & Companions


Numbers marked **[T]** are tunables.

### 1. Cave Abode

#### 1.1 Location

Your abode's location sets its **qi density**, which multiplies your cultivation speed. Relocating costs spirit
stones and needs a realm. A better location also raises how far rooms can be upgraded.

| Location | Realm | Cost | Qi density | Room level cap |
|---|---|---|---|---|
| Mountain Hollow | — | free | ×1.00 | 2 |
| Spirit Spring Valley | Qi Refining | 5,000 | ×1.15 | 3 |
| Cloud-Piercing Peak | Foundation | 60,000 | ×1.30 | 4 |
| Dragon Vein Summit | Core Formation | 800,000 | ×1.50 | 5 |
| Void-Touched Grotto | Nascent Soul | 12,000,000 | ×1.75 | 5 |

The Spirit Vein's cap is double the room level cap.

#### 1.2 Rooms

Each level costs spirit stones (growing geometrically) and materials (growing with level).

| Room | Max | Per level |
|---|---|---|
| Spirit Vein | 10 | +3% cultivation |
| Meditation Chamber | 5 | +4% stability gain, +5% turbulence decay |
| Alchemy Room | 5 | +1.5 craft quality, +1% skill XP |
| Forge | 5 | +2% preserve materials |
| Herb Garden | 5 | +10% farm growth |
| Scripture Hall | 5 | +3% Dao insight |
| Beast Pen | 5 | +1 incubator per level; companion slots 1/2/3 at levels 1/3/5 |
| Puppet Workshop | 5 | Worker puppet slots 1/2/3 at levels 1/3/5; combat puppet slot at level 2; +15% worker speed at level 4 |
| Formation Core | 3 | +1 cave abode formation slot per level (beyond those from Formations skill) |

Materials come from a shared tier table (spirit wood and copper at level 1, up to golden essence ore and fourth-tier
beast cores at level 10), scaled per room. Spirit stones cost `base × growth^(level − 1)`.

### 2. Beast Taming (new skill, passive)

- **Eggs:** drop from beasts, secret realms and world bosses. Place one in a **Beast Pen** incubator (needs Beast Pen
  level 1) and it hatches after a real-time delay, including offline. Each species has a Beast Taming level
  requirement.
- **Levels:** beasts level from 1 to 50, capped by your Beast Taming level. XP to reach level L is `40 × L²`.
- **Feeding:** Beast Taming recipes make feed:

  | Feed | Level | Beast XP |
  |---|---|---|
  | Beast Feed | 1 | 30 |
  | Spirit Beast Feed | 20 | 160 |
  | Blood Marrow Feed | 40 | 900 |

  Food gives heal/10 XP. Beast cores give 60 / 250 / 1,000 / 4,000 XP by tier. Food is fed one at a time and refused
  once the beast reaches your Beast Taming level, so nothing is wasted. Feeding grants Beast Taming XP equal to half the
  beast XP.
- **Your first hatched beast** joins as a companion automatically.
- **Companions** (1 slot, 2 at Beast Pen level 3) grant their species' bonuses × level. Companions with combat power
  also **fight beside you**: an extra strike every 2.5 s for `attack × power × (0.5 + level/50)`. Active companions gain
  XP from kills.
- **Beast Taming XP** comes from hatching, feeding and companion kills.
- **Growth stages:** Hatchling (1), Juvenile (10), Mature (25), Sovereign (40).

| Species | Taming Lv | Hatch | Egg source | Per level | Combat |
|---|---|---|---|---|---|
| Jade Moon Rabbit | 1 | 10 min | Spirit Rabbit (2%) | +0.3% double gather, +1% farm growth | 0.1 |
| Nine-Tailed Cloud Fox | 8 | 30 min | Grey Foothill Wolf (1.2%) | +0.15 luck, +0.3% loot | 0.25 |
| Iron-Shell Tortoise | 15 | 60 min | Iron-back Boar (1.2%) | +1.5 physique, +0.4% max vitality | 0.15 |
| Frost Soul Serpent | 24 | 90 min | Blackwind Python (1%) | +1 soul defense, +0.05 qi regen | 0.35 |
| Gold-Thread Gu | 28 | 100 min | Gold-Thread Gu Centipede (1%) | +0.05% lifesteal, +0.2% attack | 0.4 |
| Thunder Roc Chick | 30 | 120 min | Thunder Roc (0.8%) | +0.12% crit, +0.3% attack | 0.5 |
| Ember Salamander | 36 | 150 min | Blazing Salamander King (4%) | +0.25% attack, +0.1 craft quality | 0.45 |
| Qilin Cub | 50 | 6 h | Frozen Sky / Immortal Cave guardians; Frost Phoenix / Kun gold shares | +0.3% cultivation, +0.1 luck | 0.6 |

Egg drop chances are further raised by loot bonuses and luck.

### 3. Puppetry (new skill, artisan)

Crafted puppets are installed in the Puppet Workshop.

- **Worker puppets** repeat a gathering action you know (herbs, mining, woodcutting, divination) **on their own**, at a
  fraction of the normal speed, even while you do something else. Their yield goes to storage, and your skill gains 25%
  of the normal XP.
- **Combat puppets** grant bonuses and strike beside you, like companions.

**Parts:**

| Part | Level |
|---|---|
| Puppet Joints | 1 |
| Spirit Thread | 4 |
| Puppet Jade Core | 24 |

| Puppet | Level | Kind | Effect |
|---|---|---|---|
| Wooden Gatherer | 6 | Worker | 50% speed · Herb Gathering, Woodcutting |
| Iron Miner | 12 | Worker | 50% speed · Mining |
| Bronze Guardian | 18 | Combat | +20 physique, +5% vitality · power 0.2 |
| Spirit Jade Worker | 30 | Worker | 75% speed · all gathering |
| Blade Puppet | 40 | Combat | +5% attack · power 0.5 |
| Star Iron Worker | 58 | Worker | 100% speed · all gathering |
| Heavenly General | 64 | Combat | +10% attack, +60 physique · power 0.9 |

### 4. Divination (new skill, gathering)

- **Reading the stars** (a gathering action) yields **Fate Threads**, with a rare **Star Fragment**.

| Constellation | Level | Threads | Star Fragment chance |
|---|---|---|---|
| Azure Dragon | 1 | 1 | — |
| Vermilion Bird | 20 | 2 | 1% |
| White Tiger | 40 | 3 | 2% |
| Black Tortoise | 60 | 5 | 4% |

- **Night and season:** reading the stars at night gives +25% chance of doubled yield, and each constellation gets +15%
  in its own season.
- **Star Mansions:** 16 mansions, 4 per constellation, unlocked by Divination level:

  | Constellation | Mansion unlock levels |
  |---|---|
  | Azure Dragon | 1, 5, 10, 15 |
  | Vermilion Bird | 20, 25, 30, 35 |
  | White Tiger | 40, 45, 50, 55 |
  | Black Tortoise | 60, 64, 68, 72 |

  Each can be **attuned** to rank 5 for a permanent bonus per rank. A rank costs `20 × 3^rank × (1 + constellation
  index)` Fate Threads. Ranks 4 and 5 also cost 1 and 3 Star Fragments.
- **Reroll Fate:** once per day, spend `25 × (1 + realm)` Fate Threads for a fresh luck-biased roll of the day's
  fortune. It can come out worse.

### 5. Allies in combat

- Active companions and the combat puppet strike on a shared 2.5 s timer.
- Each strike deals `attack × power × (1 − enemy damage reduction)` and never misses.

### 6. Save migration v7 → v8

- Adds abode, beasts, puppets and divination state, plus the three new skills.
- Formation slots grow from 4 to 7.
- Fixed-size slot arrays (formation slots, incubators, companions, workers, talisman belt) are topped up on every load,
  not only during migration, because `mergeDefaults` keeps saved arrays as they are.

## Dao Companions


A Dao companion (道侣) is a lifelong partner bound to you by a Dao vow. Together you cultivate faster, face heaven's
lightning, and fight side by side. The bond is kept tasteful: affection and devotion, nothing explicit.

Numbers marked **[T]** are tunables.

### 1. Candidates

- **The 6 rivals.** They are known from the start. You can court one once your rivalry has warmed to **Friendly
  (relationship 30+)**, and propose once it reaches **70**.
- **6 wandering cultivators.** You meet them only through Opportunities. Each has their own meeting scene.

| Name | Title | Path / element | Alignment | Talent |
|---|---|---|---|---|
| Yun Qingxuan | the Cloud Zither | Spellcraft / Water | Righteous | 1.15 |
| Hua Lian | the Wandering Herbalist | Poison / Wood | Neutral | 1.0 |
| Feng Xiao | the Laughing Blade | Sword / Metal | Neutral | 1.1 |
| Shen Yue | the Moon Oracle | Soul / Water | Neutral | 1.2 |
| Lan Ruoxi | the Beast Tamer | Body / Earth | Righteous | 1.05 |
| Hei Yao | the Night Lotus | Soul / Fire | Demonic | 1.25 |

Candidates grow alongside you, using the same talent-based pace as rivals.

### 2. Affinity (0–100)

| Affinity | Stage |
|---|---|
| 0–19 | Stranger |
| 20–39 | Acquainted |
| 40–59 | Close |
| 60–79 | Kindred Spirit |
| 80–100 | Devoted |

**Ways to raise affinity**

| Action | Limit | Effect |
|---|---|---|
| **Gift** | 1 per candidate per real day | `taste × (3 + 2·log10(1 + sell price))`, capped at 25 **[T]**. Taste is ×3 for a loved item, ×2 for a liked category, ×1 for neutral. A disliked category costs −3. A candidate's tastes are revealed at Acquainted. |
| **Spend time together** | 1 per candidate per day | +4 to +8 (luck-biased) and a little Dao insight. |
| **Courtship opportunities** | — | A stroll, a rescue from danger, a moonlit confession. |

Gifts to a rival also raise the rivalry relationship by +1.

### 3. The Dao vow

**Requirements to propose:**

1. Affinity **80+**.
2. No current partner.
3. You have never broken a bond with this candidate.
4. Their realm is within **1** realm of yours.
5. Their alignment accepts your karma. A righteous candidate refuses at karma ≤ −200; a demonic one refuses at karma
   ≥ 200.
6. Rivals only: relationship 70+.
7. Spirit stones: `300 × 4^realm` **[T]** for the ceremony.

Once sworn, the partner's rival relationship is locked at 100. There is one partner at a time.

### 4. Bond levels (1–10)

Bond needed for level L is `60 × (L − 1)²` **[T]**.

**Sources of bond**

| Source | Bond |
|---|---|
| Dual cultivation | +30 per hour |
| Gift | +5 × its affinity points |
| Time together | +30 |
| Surviving a tribulation together | +80 |
| Each kill together | +0.5 |
| Partner opportunities | varies |

**Perks**

| Perk | Level | Effect |
|---|---|---|
| **Dual Cultivation** | 1 | While meditating with the toggle on: **+(10 + 2L)% cultivation**, **+(5 + L)% stability gain**, +10% turbulence decay. **Elemental harmony** adds a further ±5% cultivation: + when either element generates the other, − when either overcomes the other. |
| **Stands in the Storm** | 1 | The partner takes **10% + 1.5% × L** of every tribulation bolt (up to 25%). |
| **Fights Beside You** | 1 | The partner strikes with your allies every 2.5 s, for `clamp(partner attack ÷ your attack, 0.3, 1.2) × (0.4 + 0.02 L)` of your attack. In world boss assaults they add 40% of their attack to yours. |
| **Heart-Linked** | 3 | +(4 + L) heart demon resistance. |
| **Soul Resonance** | 6 | +5 luck, +10% Dao insight. |
| **Eternal Vow** | 10 | When you reincarnate, your partner finds you again: they start already met, at affinity 80. You must still re-swear the vow. |

### 5. Partner events (Opportunities)

- **A Quiet Evening:** share tea or cultivate together.
- **A Partner's Breakthrough:** stand guard, or pour your own qi in to help (costs vitality).
- **Jealousy:** appears only when another candidate is at affinity 60+. Reassure your partner, distance yourself from
  the others, or dismiss their feelings.
- **A Knife in the Dark:** betrayal, only when your partner's alignment clashes with your karma and the bond is below
  level 5. Confront them (Dao Heart 60 check), strike first, or plead (luck check). Failing, or striking first,
  breaks the bond.

### 6. Breaking a bond

You can dissolve the vow from the companion page, and a betrayal can break it.

- Dao Heart −10.
- The former partner's affinity drops to 0 and they will never accept another vow.
- A rival's relationship falls by 40.

### 7. Save

- **Version 10** adds `companions` state and a companion id on opportunity instances.
- **Version 11** adds `player.gender`. It is `null` for older saves; the Character page asks you to choose.

### 8. Gender & portraits

- **Your cultivator:** chosen at character creation (male or female), and settable at any time from the Character page.
- **The cast:** every rival and wandering cultivator has a gender, 6 male and 6 female.

  | | Male | Female |
  |---|---|---|
  | Rivals | Lin Tian, Xue Wuhen, Gu Yan, Bai Shou | Su Meiyue, Mo Qingyu |
  | Wanderers | Feng Xiao, Shen Yue | Yun Qingxuan, Hua Lian, Lan Ruoxi, Hei Yao |

- **No restriction:** gender never limits who can become your Dao companion.
- **Pronouns:** event text uses `{c:they}` / `{c:their}` / `{c:them}` / `{c:theirs}` / `{c:themself}` for the companion
  and `{r:…}` for the rival. Capitalised forms like `{c:They}` also work.
  - Sentences are written so the verb agrees for he, she and they alike. Anywhere a verb would change, the name is
    used instead.
  - A test checks that no placeholder is left unfilled.
- **Portraits:** stylised SVG busts.
  - **Hair by gender:** a topknot with a gold crown, or a bun with a jade hairpin and long hair. A cultivator with no
    gender chosen yet gets neutral hair.
  - **Robe colour:** by element.
  - **Ring colour:** by alignment.
  - **Path mark:** a sword over the shoulder, a soul mark on the brow, and so on.
  - Details such as hair and skin tone vary by a stable hash of the name.
  - Portraits appear at creation and on the Character, Rivals and Dao Companion pages.

## M7 — Reincarnation & Balance


Numbers marked **[T]** are tunables.

### 1. Lifespan & death

- **Age** counts from the moment this life began: `16 + (worldSec − bornWorldSec) / YEAR_REAL_SEC`. One in-game year is
  24 real hours, and time keeps passing while you are offline.
- **Effective lifespan** = realm lifespan + years from longevity pills + the `lifespanFlat` modifier (Long Life perk).
- **Twilight:** past your lifespan, cultivation is halved. A warning is logged at 90% of your lifespan.
- **Death:** at `lifespan × 1.1` **[T]** the life ends. Simulation stops, including offline catch-up, and the rebirth
  screen appears.
- **Longevity pills:**

  | Pill | Years | Recipe |
  |---|---|---|
  | Longevity Pill | +10 | Alchemy 34, Qi Refining |
  | Black Tortoise Longevity Pill | +30 | Alchemy 56, Core Formation |

  Each further pill of the same kind works half as well (`0.5^uses`). Pill grade scales the years.

### 2. Reincarnation

- **Voluntary:** allowed from Foundation Establishment. Earns full imprints.
- **Death of old age:** earns ×0.8 **[T]**.
- **The wheel's turnings (2026-11-08):** a past life at Core Formation or above, and within one realm of the furthest before it, gives +4% cultivation and skill XP to every later life, up to ten lives **[T]**.
- **Echoes and Vows (2026-11-08):** from the third life an Echo (one of six branch gifts) is chosen at each birth; from the fifth a Vow (a hardship in a layer of its own, so it costs exactly what it says) pays +40% to +50% imprints if that life reaches the furthest realm of any before it **[T]**.
- **Harder ranks (2026-11-09):** tribulations carry a weight per realm (systems/tribulation.ts, STORM_WEIGHT) so full preparation clears about 90% falling to 70% from Void Refinement up; lords keep growing past Dao Ancestor at +5% a realm; each stage from Core Formation adds 15% turbulence a lap **[T]**.
- **Realm trials (2026-11-09):** data/trials.ts, three tasks a realm from Core Formation to Dao Ancestor, each passed worth +2% cultivation in its own bonus layer for that life and 6 imprints; Spirit Severing's and Earth Immortal's each open another natal treasure **[T]**.
- **Dao Imprints earned by a life:**

  | Source | Imprints |
  |---|---|
  | Highest realm reached | 0 / 3 / 12 / 40 / 110 / 280, by realm, cumulative |
  | Stage within that realm | + (stage + 1) / stages × half the gap to the next realm's value |
  | Foundation grade | + score / 5 |
  | Golden Core grade | + (grades below it) × 1.5 |
  | Nascent Soul strength | + (grades below it) × 2 |
  | Each Heavenly Gate opened | + 3 |
  | Dao levels | + sum × 0.5 |
  | Lightning Refinement | + stacks × 0.2 |
  | Minor acupoints | + opened × 0.1 |

  The total is floored, with a minimum of 1.
- **Achievements** grant imprints immediately when unlocked, once per save.
- **Perks** are bought at any time with imprints. Each rank costs `round(base × growth^rank)`.
  - **Passive perks** (modifiers) apply immediately.
  - **Birth perks** apply at the next character creation.

| Perk | Max | Base cost | Growth | Effect per rank |
|---|---|---|---|---|
| Tested Again | 5 | 3 | 1.6 | +1 spirit root reroll |
| Purified Roots | 5 | 5 | 1.6 | +5 minimum root purity |
| Fated | 5 | 4 | 1.5 | +3 innate luck |
| Blood of the Ancients | 4 | 8 | 1.7 | +5% special physique chance |
| Hidden Inheritance | 5 | 3 | 1.5 | +500 spirit stones at birth |
| Muscle Memory | 6 | 10 | 1.5 | Keep 5% of skill XP |
| Remembered Scriptures | 1 | 30 | — | Keep learned cultivation manuals |
| Remembered Arts | 1 | 40 | — | Keep learned techniques |
| Echoes of Cultivation | 10 | 6 | 1.35 | +5% cultivation speed |
| Craftsman's Soul | 5 | 5 | 1.4 | +4% skill XP |
| Dao Memory | 5 | 6 | 1.4 | +5% Dao insight |
| Long Life | 5 | 8 | 1.5 | +15 years lifespan |
| Heaven's Favour | 3 | 12 | 1.8 | +10% opportunity chance |
| Soul-Bound Abode | 1 | 60 | — | Keep cave abode location and rooms |

- **What carries over:** legacy (imprints, perks, achievements, past lives), codex, lifetime statistics, the calendar,
  play time, divination mansions (the soul's bond to the stars), the world boss, secret realm entry records, the daily
  almanac, and the chronicle.
- **What resets:** everything else. That includes realm, roots, items, spirit stones, sect, rivals' relations, cave
  abode (unless Soul-Bound Abode), beasts, puppets, skills (except Muscle Memory) and manuals/techniques (unless
  remembered).
- **Character creation** in a new life shows the life number and applies the birth perks.

### 3. Achievements

About 50 achievements across Cultivation, Dao, Combat, Artisan, Abode & Companions, Fortune & Karma, and Legacy.

- Each has progress, a target and an imprint reward of 1–15.
- They are checked on every UI update (100 ms) and after offline catch-up.
- Lifetime statistics persist across lives, so stat-based achievements accumulate over reincarnations.
- Realm achievements also count the highest realm reached in any life.
- A new stat, `killsAboveRealm`, counts kills of monsters above your realm.

### 4. Codex

- **Items:** every item that enters storage is recorded (grade variants count toward their base item). Completion
  counts base items only.
- **Monsters:** from lifetime `kill_*` statistics.
- **Techniques:** recorded when learned, and merged at rebirth.
- **Beasts:** recorded when hatched.
- **Migration:** v8 saves seed the codex from current storage, equipment and learned techniques.

### 5. Balance simulation

- **Bot:** `src/engine/balance/sim.ts` runs a headless bot with a human-grade root and no pills or crafting, which is the
  worst case. The bot:
  - meditates on the best route;
  - contemplates its strongest Dao when a realm needs Dao insight, and pushes Dao bottlenecks;
  - attempts breakthroughs when stabilized at the peak.
- **Report:** `npm run balance` writes `docs/BALANCE_REPORT.md`. It includes hours to reach each realm against the
  design targets, and win odds for an at-realm player against every monster.
- **Sanity test:** `src/engine/balance/pacing.test.ts` checks that the meditation bot reaches Qi Refining in under
  30 min and Foundation Establishment in 0.75–3 h.

### 6. Balance pass results (2026-09-15)

#### Bots

| Bot | Setup |
|---|---|
| **Meditation** | Starter gear, no pills. |
| **Prepared** | Realm gear, breakthrough pills, tribulation supplies and Dao catalysts, all given for free. |

Both bots move to Gentle pace above the turbulence warning. Full tables are in
[BALANCE_REPORT.md](BALANCE_REPORT.md).

#### Problems found and fixed

| Finding | Fix |
|---|---|
| **Qi Deviation death spiral.** Each failure cost Dao Heart, which slows turbulence decay. On the Eight Vessels (1.6 per lap) and Macrocosmic (2 per lap) routes, decay fell below the gain at about 30–35 Dao Heart, so deviations kept coming. Both bots ended with a permanent Qi Deviation and never reached Nascent Soul. | Dao Heart now mends by 6 per hour toward 50. It never decays from above 50. |
| **Unlimited tribulation heals.** Auto-healing pills fired between every bolt, so talismans and warding pills made no difference. | At most **3** heals per tribulation. |
| **Core tribulation too easy.** A fully prepared cultivator survived 100%. | Power 300 → **450**. Bare / geared: 0%. With warding pill + talismans: 100%. Supplies are now what decides it. |
| **Nascent tribulation lightning trivial.** Core-level gear shrugged off every bolt. | Power 480 → **700**. Geared only: 0%. Supplied or full: 55%, capped by the heart demon. |
| **Tutorial realm slow.** Qi Refining took 18–28 min against a 10 min target. | Body Tempering qi 40 → **28**. The bot now takes 16 min; it never uses active guiding. |

#### Resulting pacing

Time to reach each realm, median of 3 seeds:

| Realm | Target | Meditation bot | Prepared bot |
|---|---|---|---|
| Qi Refining | 10 min | 16 min | 16 min |
| Foundation Establishment | 1.7 h | 1.2 h | 1.2 h |
| Core Formation | 7.7 h | Never: tribulation needs supplies | 4.3 h |
| Nascent Soul | 27.7 h | — | 12.8 h |

The prepared bot beats the targets because its supplies are free. Real players spend that time gathering and crafting
talismans, pills and catalysts.

#### Combat check

Geared at a monster's own realm, a cultivator holds out against almost every monster for 15 minutes. Five of them
defeat a common-grade cultivator:

- Ashen Wanderer
- Soul-Eating Moth
- Blood Moon Elder
- God-Blood Wraith
- Corpse of a Fallen God

That is acceptable for the hard-hitting tail of each region; better grades and techniques are the counter.

## M8 — Release (Web + Phone)


The release target is the installable web app (PWA), hosted publicly so it installs on phones and PCs from a link.
Tauri/Steam stay out of scope unless requested later.

### 1. Phone & tablet layout

- **Up to 760 px wide** (phones):
  - The sidebar becomes a slide-out drawer, opened with the ☰ button in the top bar.
  - The top bar stacks name, vitals, time and current action.
  - A floating 📜 button opens the Chronicle as a bottom sheet.
- **761–1200 px** (tablets): sidebar and main area; the Chronicle opens as the same sheet.
- Safe-area insets are respected for notched phones. Touch targets are at least 40 px.

### 2. Art

All art is hand-built inline SVG (no image files), coloured from the theme tokens.

| Art | Where it appears |
|---|---|
| New seal logo and app icon | Replaces the yin-yang mark: jade Dao seal in a gold ring with cloud scrolls |
| **Realm emblems** (6) | Cultivation page and the rebirth screen |
| **Skill glyphs** (12) | Sidebar, skill pages |
| **Path glyphs** (6) | Sidebar, skill pages |
| **Ornaments** | Cloud-scroll divider under page headers; corner flourishes on the creation, rebirth and modal panels |

| Realm | Emblem |
|---|---|
| Body Tempering | Fist |
| Qi Refining | Swirl |
| Foundation Establishment | Pillar |
| Core Formation | Golden orb |
| Nascent Soul | Lotus child |
| Spirit Severing | Split blade |

### 3. Audio

Everything is synthesized with the Web Audio API at runtime, so there are no files to download. The audio context
unlocks on the first tap or click, as browsers require.

#### Sound effects

| Sound | Trigger |
|---|---|
| Gong | Realm breakthrough and other realm events |
| Thunder | Tribulation bolts, synced to the tribulation modal |
| Bell arpeggio | Skill, path and Dao level-ups, achievements |
| Chime | Rare loot |
| Soft success | Other successes |
| Low fall | Danger: failure, defeat, deviation |
| Click | UI buttons |

- **Source:** triggers come from new Chronicle entries (log kind and text), so every engine event is covered without
  touching the systems.
- **Rate limit:** each sound has its own, so offline catch-up or fast combat never floods.

#### Music

Generative ambient guqin music:

- **Base layer:** a drone (root and fifth), plucked notes walking a pentatonic scale in phrases with rests, and a
  generated reverb.
- **Day:** D major pentatonic, brighter and busier.
- **Night:** D minor pentatonic, an octave lower, sparser, with more reverb.
- **Tribulation:** the drone swells and plucks pause while the tribulation modal is open.

### 4. Visual effects

| Effect | Trigger |
|---|---|
| **Breakthrough** | Full-screen golden ripple with rising motes, and the realm name in calligraphy type |
| **Level-up / achievement** | Toast with a gold shimmer (top-right, or top-centre on phones) |
| **Tribulation** | White flash and a jagged lightning SVG on each bolt; a crimson tint if you fail |
| **Loot** | Short sparkle burst on the toast stack |
| **Body map** | Qi particles trail the pulse; opened acupoints glow softly |

Reduced motion (the OS setting or the in-game toggle) replaces all motion with brief fades.

### 5. Settings

Audio & effects settings are stored per device in localStorage, not in the save:

| Setting | Options |
|---|---|
| Master volume | Slider |
| Effects volume | Slider |
| Music volume | Slider |
| Mute | On/off |
| Visual effects | On/off |
| Reduced motion | On/off |

### 6. Hosting & release checklist

See [SPEC.md (Deploying)](#deploying-ascendant-dao-web--phone). The live host is Cloudflare Pages, configured by `public/_headers`,
`public/_redirects` and `public/404.html`; `vercel.json` is kept as a spare. Each provides:

- a missing file answered as missing (404), never with the home page (see "The game with no styling" under Deploying);
- `sw.js` never cached, so updates reach players;
- pictures, models, sounds and fonts kept for a year; stylesheets and scripts asked for every time.

**Release checklist:**

1. `npm run test`
2. `npm run build`
3. Deploy the `dist` folder.
4. Add the production URL to Supabase Auth → URL Configuration: Site URL plus redirect URLs.
5. Open the site on a phone and install it:
   - **Android:** Install app.
   - **iOS:** Share → Add to Home Screen.
6. Sign in and confirm the cloud save syncs.

## M9 — Heaven and Earth Treasures, and Founding a Sect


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

### Part 1: Heaven and Earth Treasures (天材地宝)

#### The Heavenly Treasure Ranking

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

#### Finding one

- **Opportunities**: the main route. A new `treasure` outcome field on an opportunity.
- **Secret realms**: deep floors can hold one.
- **World bosses**: a rare drop from the highest damage tiers.
- **Your own sect's spirit vein** (Part 2), once the vein is developed.

A found treasure goes to the Treasure Vault **unsubdued**. It does nothing until you subdue it.

#### Subduing (炼化)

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

#### Attuning

Subdued treasures sit in the Vault. Only attuned ones grant their modifiers.

| Realm | Attunement slots |
|---|---|
| Foundation Establishment | 1 |
| Core Formation | 2 |
| Nascent Soul | 3 |
| Spirit Severing | 4 |

#### Devouring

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

#### Making your own (weaker, on purpose)

Eight **Nascent Treasures**, one per element, refined by hand rather than found.

- Crafted at high Alchemy or Forging level from rare inputs plus spirit stones.
- **Unranked**: they hold no place on the Heavenly Ranking.
- Potency is roughly **55%** of a mid-rank true treasure.
- They occupy an attunement slot like any other, so they are a real bridge, not a trap.
- They can be devoured as fuel by a true treasure, which is their long-term use.

---

### Part 2: Founding a Sect

#### Requirements

- **Nascent Soul** realm (index 4) or higher. This is the gate the player asked for.
- Not currently a member of another sect. Joining one later is barred while yours stands.
- 50,000 spirit stones to raise the first hall.

#### Founding

You choose the name, the alignment (righteous, neutral or demonic) and a specialty, which grants a
sect-wide modifier to every disciple and to you.

#### Halls

Six halls, each upgradeable through five levels, paid in spirit stones and materials.

| Hall | What it does |
|---|---|
| Disciple Hall | Raises the disciple cap and recruitment rate |
| Scripture Pavilion | Disciples cultivate faster |
| Alchemy Hall | Produces pills each day |
| Treasure Vault | Produces spirit stones each day |
| Guardian Formation | Defends against raids |
| Spirit Vein | Raises your own cultivation rate, and can yield a treasure |

#### Disciples

Recruited over time, not bought. Each has a name, a realm, a root grade (talent) and loyalty.

- They cultivate on their own and rise through realms.
- Assign each to a duty: **Gathering** (materials), **Guarding** (defence), **Alchemy** (pills),
  or **Cultivating** (they grow faster, produce nothing).
- Loyalty drifts with your karma, your alignment and whether the sect is winning.
- A disciple with no loyalty leaves, and may take something with them.

#### Reputation

Grows from halls, disciples and their realms. Five tiers: Unknown, Minor, Notable, Great, Dominant.
Higher reputation attracts more and better disciples, and unlocks challenging the six old sects.

#### Raids

Rival sects resent a new power. Raids scale with your reputation and are resolved against
Guardian Formation level plus the strength of disciples on Guarding duty. Losing costs stones,
materials and disciples.

Raid power levels off (`raidPower`, a ceiling of 1,100 before the ±25% swing), and the formation
strengthens every guard by 15% a level (`gateStrength`). Before this, raids climbed with reputation
for ever and a full sect drew raids no gate could hold: a player with the formation at level 5 and
six Spirit Severing guards lost every one, and the loyalty each loss costs drained the sect. Now the
formation alone holds through Great Sect, and at its height with about a third of a full sect
guarding it holds any raid. A held raid gives every disciple 3 loyalty. The sect page shows the gate
against the raids' range and the days to the next one. A raid can also be met at the gate in person
(see "Your sect, in person: raids at the gate").

---

### Data and state

- `src/data/treasures.ts`: 24 ranked treasures, 8 Nascent recipes, rank and potency curves.
- `src/data/ownSect.ts`: halls, specialties, reputation tiers, disciple name pools.
- `src/engine/systems/treasures.ts`: subdue, attune, devour, and the daily vein roll.
- `src/engine/systems/ownSect.ts`: founding, halls, recruitment, duties, income, raids.
- State: `treasures: TreasureState`, `ownSect: OwnSectState`. Save version 12, with the usual
  `mergeDefaults` and `padSlotArrays` handling so old saves load untouched.

## M10 — The Auction House


Save version 13.

The auction hall is one of the oldest furniture pieces in the genre: a room full of cultivators with
more spirit stones than sense, a hidden reserve, and one thing on the block that somebody needs
badly. It is here because it does something no other system in this game does: **it asks you a
question you cannot answer with a number you already have.**

Everything else in Ascendant Dao resolves against a known threshold. You have the level or you do
not. Here you are guessing at another person's limit, and the only way to learn it is to pay.

### The schedule

- Opens every **7 in-game days**, stays open for **1 day**, then the doors shut.
- Miss it and you wait. That is the point: it is a reason to come back rather than a menu that is
  always there.
- The hall runs on the in-game calendar, so it opens while you are away and the board is waiting.
- Anything you left unsettled when the doors closed goes to whoever was standing highest.

### The board

Six lots, drawn without repeats from a pool filtered to your realm band. Items come from the game's
own catalogue, so anything added later can be listed without new systems. Roughly one lot in five is
a **Heaven and Earth Treasure**, which is what most people are actually there for.

Opening bids scale with realm, so the hall keeps pace with you rather than becoming a shop you have
outgrown.

### Bidding

Two to four bidders take an interest in each lot, drawn from a cast of eight. Each one arrives with:

- a **purse**, scaled to the realm band and rolled privately, and
- an **interest**, how stubbornly they will chase this particular lot.

Neither is shown to you. When you raise, the most interested bidder who can still afford it answers
immediately; one who has reached their limit drops out for good. So every raise buys information as
well as ground, and a rival who goes quiet is genuinely out.

A bidder's limit is what the lot is worth to them: `RIVAL_REACH` (2.2) times their interest, times
the lot's **opening bid**, or their whole purse if that is less (`rivalLimit`, `data/auction.ts`). No
bid moves it. It was once worked out from the standing bid, so every raise of yours raised their
limit with it, nobody dropped out until their purse was empty, and a lot that opened at 1,500 sold
for 200,000 (audit AD-0068). `npm run auction` plays sixty boards a realm and writes what a lot comes
to in `docs/AUCTION_REPORT.md`: against its opening bid, against a market and a merchant, and in
hours of hunting. The board keeps only the standing bid, so the opening bid is worked out again from
the lot's own entry (`lotOpeningBid`); break through while a board is open and its lots are priced
for the realm you have reached.

**You pay only when the hammer falls.** Being outbid costs nothing, which means the risk is never
that you lose stones by bidding, only that you spend more than the thing is worth to you.

### Renown

Winning a lot in a full room is remembered. Renown raises the chance that somebody follows you home,
which is the counterweight to simply buying everything: the more visibly rich you are, the more
attention you attract.

### Consignment

Hand the house your surplus and it sells at the next auction for **2.2×** a shop's price, minus a
**12%** fee. You wait a week for the stones. Four slots.

This gives the hall a second reason to exist for a player with no money: it is the best price in the
game for the things you have too many of, at the cost of patience.

### Why this and not something else

The design brief was a long game with a lot of interaction, not one you speed through. The auction
serves that in three ways:

1. **It is periodic, not idle.** It creates a specific moment worth returning for.
2. **It is a decision under uncertainty**, which is the one kind of interaction the rest of the game
   does not already have.
3. **It is a sink.** Spirit stones accumulate faster than they are spent in a long idle game, and an
   auction absorbs any amount without inflating power directly, because you are bidding against
   scaling opponents rather than a fixed price list.

### Files

- `src/data/auction.ts`: schedule, lot pool, bidders, pricing and fee curves.
- `src/engine/systems/auction.ts`: opening, bidding, settlement, consignment.
- `src/ui/pages/AuctionPage.tsx`: the board, one card per lot, and consignment.
- State: `auction: AuctionState`. Save version 13; older saves start the clock on first load rather
  than owing a backlog of auctions.

## M11 — Closed-Door Seclusion, Spiritual Sense, Master & Disciple


Save version **14**. The first three ideas from [SPEC.md (Ideas)](#ideas-from-the-genre), chosen because each one makes
waiting or existing systems *matter* rather than adding a new system beside them.

### §1 Closed-Door Seclusion (闭关)

Commit to 7, 30, 365 or 3650 in-game days behind a sealed door.

- Cultivation runs at ×1.25 to ×2 depending on the term, and turbulence drains while you sit.
- A term is sealed for **insight** (that speed, and the term's insight when it is served) or for
  **qi alone** (a quarter faster again, ×1.5 to ×2.25, and no insight). Players asked whether
  seclusion was only for insight; the choice is on the page, before the door is sealed.
- **You genuinely cannot act.** A private `sealedIn()` guard blocks meditate, contemplate, skill
  actions, combat, forging and tempering. This is the whole point: the cost is the opportunity,
  not a resource.
- It refuses a term longer than 60% of your remaining lifespan.
- Breaking out early keeps 25% of the insight and costs 8 Dao Heart.
- What you missed is recorded by `noteMissed()` from the auction and sect raids, and shown in an
  emerge summary when the door opens.

`src/data/seclusion.ts` · `src/engine/systems/seclusion.ts` · `src/ui/pages/SeclusionPage.tsx`

### §2 Spiritual Sense (神识)

A stat the genre leans on constantly, built from realm + soul strength + points you temper.

It grants soul defence, opportunity discovery, ambush awareness, and — the important one —
**treasure slots beyond what your realm gives**. `MAX_TREASURE_SLOTS` was raised to
`treasureSlots(5) + 2` so those extra slots are not silently wasted.

Tempering costs rise 14% each time and cap at `(realm + 1) * 12`, so it is a sink you can always
pour into but never finish. It lives on the Character page.

`src/data/sense.ts` · `src/engine/systems/sense.ts`

### §3 Master and Disciple (师徒)

- **Three masters**, takeable while your realm is at or below their `maxRealm`. A master gives a
  technique or manual (as an ordinary item id, so `readManual` handles it), guidance every 14 days
  for insight and calm, and **one favour, ever**.
- Leaving a master costs karma and bars you from returning.
- **Personal disciples** at Nascent Soul, maximum 3, distinct from the sect staff you employ.
  Teaching spends your own comprehension; a disciple's breakthrough repays more than a lesson cost.
- The lineage grants `insightPct` and `cultivationPct`.
- **Graduating into your own sect** (2026-10-03, from a player who asked what disciples were for
  once they caught up): a disciple who has broken through at least once under you can be sent to
  the sect you founded, if its Disciple Hall has room. They join as staff at their realm (up to the
  sect's cap) and root, with loyalty 90, and their place at your side opens for someone new
  (`graduateDisciple`, `src/engine/systems/ownSect.ts`).
- **Closeness** (2026-10-08, from a player who asked for disciples who fight beside you, bring you
  gifts, and have a story behind them, the way companions do). Each disciple has closeness 0–100
  in five steps: Newly taken in (0), Settling in (20), Trusted (45), Like family (70), Heir to your
  Dao (100). It grows by +4 a lesson, +8 a breakthrough under you, +4–8 for an afternoon together
  (once a real day, luck-rolled), and +0.004 for each enemy that falls while they fight beside you.
  - *Gifts* from Settling in: each real hour, `0.06 + 0.02 × step` chance per disciple of a common
    drop (chance ≥ 5%) from a non-boss beast of their realm, doubled from Like family. Offline, at
    most 12 hours are rolled.
  - *At your side* from Trusted: one disciple strikes with your allies for
    `(0.12 + 0.04 × (step − 2)) × min(1, (their realm + 1) / (your realm + 1))` of your attack.
  - *Heir*: their realms count 1.5× toward the lineage bonus.
  - *Their story*: each disciple is born with one of six backgrounds
    (`src/data/discipleStories.ts`). Chapters 1–3 open at steps 1–3 and are read in a window; the
    fourth opens at Heir and asks you to choose (karma, luck, Dao Heart, stones scaled ×4 per
    realm, or root purity). Read chapters can be read again on the card.
  - Saves before version 28 give disciples already taken in a background by their number.

`src/data/lineage.ts` · `src/data/discipleStories.ts` · `src/engine/systems/lineage.ts` · `src/ui/pages/LineagePage.tsx`

## M12 — Several cultivators on one account


Characters belong to the **email address**, not to the device.

### No database migration was needed

The `saves` table already had `slot` in its primary key alongside `user_id`, with
`character_name`, `realm`, `stage` and `play_sec` columns, and row-level security already keys on
`user_id`. Every slot was therefore already covered by the existing policy. Nothing in Supabase had
to change — the work was entirely client-side.

### How it fits together

- **`listCloudSaves()` is the authority on the roster.** Characters live in the cloud against the
  account; the device is a cache, not a source of truth.
- **`listLocalSlots()`** merges in whatever this device happens to hold, flagged `localOnly`, so a
  character is still playable when the cloud is unreachable.
- **`firstFreeSlot()`** picks the next empty one. `MAX_SLOTS` is 6.
- A new session status, **`roster`**, sits between signing in and playing.
- `playSlot` / `createCharacter` / `deleteCharacter` / `leaveCharacter` on the session.
- Storage keys are `ascendant-dao:<userId>:<slot>`.

### What existing players see

Nothing changes. An existing save is slot 0 and is left exactly where it is; the roster simply shows
one cultivator and five empty places. **Switch cultivator** lives on the Account & Saves page.

`src/platform/session.ts` · `src/engine/save.ts` · `src/ui/auth/CharacterSelect.tsx`

## M13 — Tier 2


Save version **15**. Five features from [SPEC.md (Ideas)](#ideas-from-the-genre), each contained enough to build
without disturbing what was already there.

### §1 Pill toxicity and resistance

Repeated use of the same pill raises a per-pill resistance that rides the existing efficacy
multiplier in `consumePill`. Resistance decays per in-game day. A marrow purge clears all of it at a
real cost.

The point: "always take the best pill" becomes a rotation you have to manage.

`src/data/resistance.ts` · `src/engine/systems/resistance.ts`

### §2 The Ranking Stele

The player and the six rivals, sorted by progress, on a list anyone can read.

Challenges **come to you** on a 10-day window, and refusing one costs karma. That is what turns the
rival system from a menu you visit into something that happens to you.

`src/data/stele.ts` · `src/engine/systems/stele.ts` · `src/ui/pages/StelePage.tsx`

### §3 Life-and-death duels

Three stakes: friendly, spirit stones, or a setback inflicted on the loser. The karma cost scales
with how much you demand — and **you can be the one who is broken**.

### §4 Heart demon trials

Run at every realm advance, inside `cultivation.ts`. The trial is summoned **by your own history**:
karma, a master you abandoned, a vow you broke, challenges you refused, rivals you ruined,
deviations you suffered. It is answered with Dao Heart, Dao level and `heartDemonResist`.

It never blocks the breakthrough. It marks you.

`src/data/heartDemon.ts` · `src/engine/systems/heartDemon.ts`

### §5 Spirit vein territory

Six veins, held at the start by the six old sects. Assaulting one weighs your sect's might —
formation strength, guarding disciples, and you — **minus whatever is already tied down garrisoning
what you hold**. Held veins pay daily, and the old sects try to reclaim them every 18 days.

`src/data/veins.ts` · `src/engine/systems/veins.ts`

## M14 — The Dao rework, and a pass of modifications


Save version **16**.

### §1 Dao comprehension is a percentage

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
  `TEACH_PERCENT_COST` comprehension; when a lesson brings the disciple through, it repays all the lessons
  spent plus `TEACH_PERCENT_GAIN`, never less than `TEACH_PERCENT_RETURN` (2026-12-21).

`src/data/daos.ts` · `src/engine/systems/dao.ts`

### §2 Dao companions are opposite-gender

The gate lives in `vowRequirements` **only**. It was briefly in `courtCheck`, which also governs
gifting and spending time — that wrongly blocked ordinary friendship with same-gender characters.
Rivals are unaffected and can be any gender.

### §3 Gifts take a quantity

`MAX_GIFT_QTY` is 20, and value scales as `1 + log2(n)` so generosity counts for something without
being linear. Ten of something is not ten times one of it.

### §4 Per-path technique loadouts

`player.loadouts` is keyed by `PathId`. Switching paths saves the belt you were using and restores
the one you last used on the path you moved to, so changing your mind is not a re-equipping chore.

### §5 Multi-element manuals

`CultivationManualDef.elements[]` requires **every** listed element and grants all their benefits,
but runs slower per extra element via `multiElementPenalty()`. Four new manuals, including a
five-element sutra only a Pseudo Root can use.

The trade is explicit: more elements, more benefits, slower.

### §6 Root awakenings

Surviving tribulation lightning can rarely awaken a root-matched innate physique —
`tryRootAwakening()` in `tribulation.ts`, capped at 15% even with maximum luck.

### §7 Spirit Severing and the realms above it

Spirit Severing was `locked: true`, so the real ceiling had been Nascent Soul. It is now open, and
above it sit **Void Refinement** (6) and **Immortal Ascension** (7, `ASCENSION_REALM`). Treasure
slots and the Dao realm ladder were extended to match.

## M15 — The Region Map and Gu Cultivation


Save version **17**. The last two ideas in [SPEC.md (Ideas)](#ideas-from-the-genre), and the two largest.

### §1 The region map

`src/data/map.ts` layers `neighbours`, `terrain`, `danger`, `realmReq`, `travelDays`, `heldBy`,
`weather`, `natives` and `atmosphere` onto the eight regions that already existed.

- **Travel costs real in-game days and supplies**, and you cannot act while walking — it reuses the
  same `sealedIn()` guard that seclusion uses. The road is a commitment.
- Roads are **one hop only**, so the far regions are a journey rather than a dropdown.
- **Roads shorten as you climb** (2026-10-03, from player feedback): each realm above Body Tempering
  takes 5% off every road, at most 40% (`roadDays`, `src/data/map.ts`). Supplies are paid per day
  or part of a day actually walked, and arrival is exact rather than rounded to the day.
- Each region has **natives**: herbs and ore found nowhere else. That is the reason to make a trip
  instead of staying somewhere safe.
- You can be **ambushed on the road**, and your spiritual sense — `awareness()` — is what lets you
  see it coming. Third system that stat ties together.

Two content tests keep it honest: **every road runs both ways**, and **every region is reachable
from `HOME_REGION`**, so no content is ever stranded.

`src/engine/systems/map.ts` · `src/ui/pages/MapPage.tsx`

### §2 Gu cultivation (蛊)

From *Reverend Insanity*: humans are the spirit of all living things, Gu are the essence of heaven
and earth. Deliberately the ugliest system in the game.

- **Eight Gu across ranks 1–5.** Each grants *exactly one* ability. You do not level a Gu.
- **Every one eats a specific item every single in-game day.** Unfed for `STARVE_DAYS` (3) it
  **dies**, and a starving Gu gives only `STARVING_POTENCY` (35%) of its ability first — so you get
  a warning you can still act on.
- **The aperture holds weight equal to rank**, so a rank 5 takes five times the room of a rank 1.
  Holding everything is never on the table. Capacity comes from realm *and* tempered spiritual
  sense.
- Unlocks at Beast Taming 5.

The daily bill and days-of-food are shown up front, so the cost is visible before it lands rather
than after.

`src/data/gu.ts` · `src/engine/systems/gu.ts` · `src/ui/pages/GuPage.tsx`

## M16 — Weapon Styles, and the cost of a ceiling


Save version **18**.

### 1. Capped skills bank at a tenth

A skill can only reach the level your realm allows. Until now it kept earning **at full rate** past
that ceiling and paid the whole stockpile out the moment a breakthrough raised it — which meant
hitting the cap cost nothing, and there was no reason to stop grinding and go break through.

`CAPPED_XP_RATE` is now **0.1**. A capped skill still earns, so time is never wasted outright, but
at a tenth. The ceiling is now a reason to leave.

One deliberate exception: the reduction applies only if you were **already** capped when the xp
arrived. A single grant that carries you from under the ceiling to over it counts in full, because
being taxed for crossing a line in the same breath you reach it reads as a bug rather than a rule.

`src/engine/systems/skills.ts` · `gainSkillXp`, `isSkillCapped`

### 2. Weapon styles

A cultivation **path** is what your qi does. A weapon **style** is what your hands do. They are
chosen separately and levelled separately, and the connective tissue between them is the weapon
slot — which, before this, was a stat stick holding a number.

#### The seven

| Style | English | Character |
| --- | --- | --- |
| Jiàn | Straight sword | Precision and crit. Strike once, correctly. |
| Dāo | Saber | Attack and lifesteal. Momentum; never stop. |
| Qiāng | Spear | Reach. Accuracy and evasion together. |
| Gùn | Staff | Vitality and qi shield. Very hard to get past. |
| Biān | Whip | Speed and crit. No line to block. |
| Shàn | Fan | Evasion and qi. The weapon you carry to a banquet. |
| Quán | Fist | Physique and vitality. Cannot be disarmed. |

Each grants small `perLevel` modifiers, so a style at level 40 is worth roughly forty times a style
at level 1 — the scaling lives in the level, not in tiers of unlock.

#### Affinity is the whole system

Every weapon item now carries a `weaponType`. If it is one your style knows, the style works in
full. If it is not:

- its modifiers are worth **`MISMATCH_POTENCY` (35%)**,
- its **arts will not come out at all**,
- and **practice does not count**, so the style cannot be levelled by carrying it as a second option.

An empty hand counts as a fist, which is why Quán is the one style that can never be caught holding
the wrong thing — and the reason it gives the least raw damage of the seven.

#### Switching

Free, and it clears the art belt. The cost is not a fee or a cooldown: each style keeps **its own
level**, so changing your mind means starting the new one where you left it, which is usually at
nothing. A style is a commitment made of hours, not of a confirmation dialog.

#### Arts

Three per style, unlocked at style level 5 / 20 / 40, carried two at a time on a belt separate from
the path technique belt. They fire in combat after path techniques.

A style art is deliberately simpler than a path technique: **qi and a cooldown, no path resource.**
That is exactly what lets any style sit under any path without the two having to know about each
other — a Jiàn art works the same whether you cultivate the sword or poison.

`src/data/weapons.ts` · `src/engine/systems/weaponStyle.ts` · `src/ui/pages/WeaponStylePage.tsx`

#### Twenty new weapons

The styles beyond sword and fist had nothing to hold, so the game now has saber, spear, staff, whip
and fan at all four tiers the sword already had, each forgeable from the same materials as the sword
of its tier. A spear cultivator no longer hits a wall at Nascent Soul because nobody made spears.

### 3. Fonts

`--font-display` is a new token, leading with Song-style CJK serifs (Noto Serif SC, Songti SC,
STSong, SimSun) and falling back to the previous serif stack. It is used by the wordmark, `h1` and
`h2`.

`h3` and body copy were deliberately **not** changed. A high-contrast or brush face at 14px is how
an interface stops being readable, and the contrast and axe gates would fail it.

No font file ships. `font-src 'self'` in the content security policy means a font CDN is blocked
rather than merely slow, so any face must be self-hosted. See [SPEC.md (Fonts)](#fonts) for adding one,
including the subsetting step that keeps a CJK face from being larger than the whole game.

### What is deliberately not here

- **No new resource for style arts.** Adding a second combat resource beside the path resources
  would have meant touching every path.
- **No style/path restrictions.** Any style works with any path. Making some combinations illegal
  would produce one correct answer per path and kill the choice.
- **Emoji are unchanged.** The plan for replacing the thirty that matter is in
  a prompt file since retired; item icons are still to come (see [`art/README.md`](../art/README.md)).

## M17 — The martial paths are the weapon styles


Save version **19**.

M16 put weapon styles *beside* the six cultivation paths: two axes, levelled separately. Playing it
showed the problem — the style was a second thing to manage rather than a thing to be. This merges
them. **Your path and your weapon are one choice, made at creation, kept for the life.**

### Eleven paths

The seven martial paths, each of which is a weapon style:

| Path | English | Resource | Dao it deepens |
| --- | --- | --- | --- |
| Jian | Straight sword | Sword Intent | Sword |
| Dao | Saber | Momentum | Sword |
| Qiang | Spear | Focus | Metal |
| Gun | Staff | Root | Earth |
| Bian | Whip | Coil | Whip (Water until stage 42) |
| Shan | Fan | Gathered Wind | Fan (Lightning until stage 42) |
| Quan | Fist | Blood Qi | Strength |

And the four that do not depend on what you are holding: **Soul**, **Five Elements Spellcraft**,
**Poison & Gu Arts**, **Formation Combat**. They are unchanged.

`sword` became `jian` and `body` became `quan`. Nothing was deleted: Jian inherited Sword
Cultivation's resource, techniques and feel; Quan inherited Body Cultivation's.

### Chosen at creation, and permanent

Character creation has a third required choice, **How You Fight**, beside the spirit root and the
manual. The screen says plainly that it cannot be changed — not at a breakthrough, not for spirit
stones, only by a new life.

There is deliberately **no setter**. `Game` exposes no `setPath` and no `setWeaponStyle`, and a test
asserts their absence, because a permanence enforced only by the interface is not permanence.

That is what makes rebirth mean something more than a number reset, and what makes a second
character a genuinely different playthrough rather than the same one with different scenery.

### A path teaches its own arts

The 21 weapon arts written for M16 are now **ordinary techniques** of their path, going through the
same casting, mastery, cooldown and belt machinery as everything else. The parallel style-art system
is gone, along with its second belt and its second xp ledger.

They are marked `innate`, which means **no scroll sells them**. You work them out by walking the
path: when the path levels, anything it has earned and not yet opened, opens. A technique you had to
buy would not be *your* path's art.

Every martial path opens with a technique at level 1, so no choice at creation can leave you with an
empty belt.

### The weapon in your hand is the whole rule

Every weapon item carries a `weaponType`. Hold something your path does not know and:

- its passive bonuses are worth **`MISMATCH_POTENCY` (35%)**, and the modifier list says
  *"(wrong weapon)"* so you can see exactly what it is costing you;
- **its techniques will not come out at all** — the affinity rule is not a damage penalty, it is
  your art refusing to happen.

An empty hand counts as a fist, which is why Quan can never be caught holding the wrong thing, and
why it gives the least raw damage of the seven. The four non-weapon paths are always at home: a soul
cultivator is not doing anything with their hands that a fan would interfere with.

### Migration 18 → 19

Existing characters keep everything. `sword` → `jian` and `body` → `quan`, carrying path level,
belt and learned techniques across unchanged: the path someone has walked for a hundred hours is the
same path under the name it should always have had.

A weapon style chosen under M16 is deliberately **not** honoured. Moving a sword cultivator onto the
spear because they had been practising it would leave them holding a path they have no techniques
for. The path is what was real, so the path is what survives.

`src/data/combat.ts` · `src/data/types.ts` · `src/engine/systems/weaponStyle.ts` · `src/ui/pages/CharacterCreation.tsx`

### Four bugs the review found afterwards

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

### A bug worth remembering

`TECHNIQUES`, the id lookup, was built from the array **before** the arts were pushed into it. Types
passed, tests passed, and the game rendered a blank screen the moment a character held one — because
the lookup silently omitted every weapon art. Two content tests now assert that the lookup contains
the whole list and that every technique sits on a path that exists.

## M18 — The front of the game, and two paths that were not working


Save version **20**.

Two fixes to how paths actually play, and a title screen, because the game opened on a login form.

### The arts were being learned and never used

Only a technique on the belt is ever cast (`src/engine/systems/combat.ts`, the loadout loop). An
innate weapon art is granted the moment its path level is reached, and nothing ever put it on the
belt. Five of the seven martial paths never noticed, by accident: their level-1 technique *is* an
art, so character creation puts one in slot 0 and they have been casting arts all along.

**Jian and Quan begin with an ordinary opener and do not meet an art until path level 5.** For those
two, the art was worked out, announced in the log, and then sat in the codex. Quan was the worse of
the pair — every art it learns out-hits the `ironFist` it kept swinging.

Measured by playing each path for a little over an hour of game time with no intervention:

| Path | Arts learned | Arts cast, before | after |
| --- | --- | --- | --- |
| Jian | 2 | **0** | 444 |
| Dao | 2 | 367 | 435 |
| Qiang | 2 | 396 | 458 |
| Gun | 2 | 336 | 424 |
| Bian | 2 | 395 | 506 |
| Shan | 2 | 445 | 546 |
| Quan | 2 | **0** | 536 |

A newly worked-out art now takes the first **empty** slot on the belt, and says so in the log. A
slot the player filled themselves is never touched. Migration 19 → 20 does the same for arts already
earned, so an existing cultivator does not have to wait for their next level-up.

### The wrong weapon was an off switch, and a silent one

Reported as *"the martial arts for quan cultivation aren't casting"*. It was worse than that: a
Quán cultivator at path level 44 had **every** technique on the belt skipped, including `ironFist`,
which costs no qi and has a five-second cooldown. Zero casts, ever, while basic attacks kept
landing and the combat screen reported all four slots as **"Ready"**.

The cause is the M17 migration, which is mine. `body` became `quan` and nothing looked at what was
in the player's hand. Under M16 a body cultivator could perfectly reasonably have been wielding a
sword, because path and weapon style were separate axes. After M17 they were one axis, and
`if (!weaponMatches(s)) continue;` in the loadout loop switched those characters off.

Two things were wrong, and both are fixed.

**The rule was too broad.** A weapon art is a form for one specific weapon and should not come out
with the wrong thing in hand. The path's *own* techniques are qi and will, not swordsmanship —
Bronze Skin Tempering hardens your skin whatever you happen to be holding. The gate is now
`if (t.innate && !weaponMatches(s))`. The penalty is still real: no arts at all, and everything the
path grants is still worth `MISMATCH_POTENCY` (0.35).

**The rule was invisible.** The only trace anywhere in the game was a modifier source reading
"(wrong weapon)" on a page most players never open. A rule the player cannot see is not a rule, it
is a bug. `weaponMismatch()` now describes the problem in words, and a banner appears on **Combat**,
**Techniques** and the **Storage Ring** — the last being where the weapon is actually changed. A
blocked art's cooldown bar reads **"Wrong weapon"** instead of "Ready", because a technique that
cannot fire must not claim it is about to.

No migration touches anybody's equipment. With the narrowed rule an affected cultivator starts
casting again on load, and the banner tells them what to pick up to get their arts back.

### Soul cultivation scaled nothing that wins a fight

`accuracyFlat 2` and `soulDefenseFlat 1` per level, and nothing else. All four Soul techniques deal
damage, and none of them got any larger from level 1 to level 60 while every other path multiplied.
Accuracy is not a substitute: it makes a miss less likely, not a hit larger.

Soul now carries `attackPct 0.8`, level with Poison and Formation. It keeps the advantage that
justified the low number in the first place — soul damage walks straight past physique.

Gun remains deliberately at zero attack scaling. That is a trade, not an oversight: it buys the
heaviest survival in the game. The guard test is therefore *"a path that buys no survival must at
least scale damage"*, which lets Gun through and would have caught Soul.

### The other four paths, measured

Soul was fixed above. Spell, Poison and Formation had never been measured at all. Two of the three
were fine; one was not, and the fault was the same shape as Quán's.

**Spell** and **Poison** are healthy and correctly shaped. Poison ramps on stacks, so it is
middling against things that die instantly and the strongest of the eleven against a boss — which
is the design working, not a problem.

**Formation** had two defects, both invisible.

Its two best arrays — Heaven-Locking at path level 22 and Myriad Killing at 34 — **never fired**.
Not rarely: never, in a four-minute boss fight with flags to spare. Charges came back at 0.25 a
second, 15 a minute; Trapping Array and Sword Qi Array, sitting in the earlier belt slots, drank
15.5 between them. There are exactly four arrays and exactly four belt slots, so the player cannot
leave the cheap ones off to save up. The capstone was unreachable by construction. Regen is now 0.4.

And the resource did not gather at all between fights, because the tick returns early during
respawn — before the line that regenerates it. For a path that banks a slow resource this meant it
never banked: trash dies faster than a charge arrives. Qi now gathers while you wait, which also
gave Soul back its finisher.

**Soul** had the same starvation. Needle, Mind Shatter and Ward together ask for ~483 energy a
minute and the path earned 375, so the pool sat near empty and Heavenly Soul Execution — which
wants half a full pool before it will consider firing — never fired at any level. Regen 5 → 8.

#### What the eleven paths now look like

Medians over twelve seeds. One seed is not a measurement: the same build swings about 15% between
them, and an earlier pass tuned a number up and down on differences that were entirely noise.

| | trash at realm, 10 min (kills) | boss, 4 min (damage) |
| --- | --- | --- |
| best | Spell 18, Poison 18 | Formation 16,463, Poison 16,055 |
| | Jian 15, Formation 15 | Spell 12,528, Jian 11,792 |
| | Bian 12, Dao 11, Qiang 11 | Qiang 9,305, Bian 8,556, Soul 7,939, Dao 7,872 |
| lowest | Soul 10, Shan 9, Quan 8, Gun 4 | Shan 6,773, Quan 5,504, Gun 3,023 |

**The trash benchmark was wrong the first time and it changed the conclusion.** Measuring against a
30 HP Spirit Rabbit, Formation came out first and every path landed within 19% of every other. But a
rabbit is one-shot by everyone, so that test measured who swings first and nothing else — and
Formation's free ambush IS a first swing. Against a Corpse Silk Spider, 2200 HP and 40 defence, at
the realm the cultivator is actually in, Formation is joint third and the real spread is four-fold.

**Formation's boss multipliers came down**, 1.5 → 1.3 and 2 → 1.7. It had been 11% clear of Poison,
whose entire identity is ramping up over a long fight. It is now level with it — 2.5%, inside the
seed spread — and pays for that tie with roughly eleven hundred array flags an hour, a resupply
treadmill no other path runs and one no damage figure captures.

`bossMult` was the right lever because it is the only one that touches bosses alone, which was the
only place Formation led. Charge regeneration is **non-monotonic** — 0.34 outscores 0.36, because
income races four cooldowns and a small change flips which array wins a charge — so tuning that
would have meant tuning to a step function.

#### Gate G28

Three separate bugs have now been found by counting what actually came out in a fight — Quán with a
sword in hand, Soul's execution, Formation's arrays — and in every one of them the types checked,
the tests passed, and the screen said "Ready". G28 plays every path for four minutes and asserts
that every damaging technique on the belt lands at least once.

### The title screen

The game opened on a sign-in form. It now opens on a title: the wordmark, one line, and a menu —
**Play / Continue**, **Settings**, **About**, install, and the policies.

It is a door, not a step in the session machine (`src/Root.tsx`). The session goes on resolving
behind it, so whatever is on the other side is usually ready by the time it is opened. Signing out
shuts the door again; a password-recovery link opens straight through it.

**It is shown once.** A title screen is right the first time and wrong the two hundredth: this is a
game people open for thirty seconds on a phone, and a menu between them and a save they already have
is friction with nothing on the other side of it. `hasEnteredBefore()` remembers, per device, that
the door has been walked through. Leaving the game — "Sign out", or "Leave game" without an account
— forgets it, because that is the one moment a player has said they want out rather than in.

On a build with no accounts, which is the itch build, remembering is not enough on its own:
skipping the title would only move the click, landing the player on the "play on this device" card
instead. So that build resumes the local save directly. It only does so when a cultivator actually
exists, or a player who walked through the door and never made one would be stranded on a screen
that assumes they have a save.

Settings before the game and settings inside the game are the same six controls
(`src/ui/DeviceSettingsFields.tsx`), so turning the music down at the title means it is still down
once you are in.

### The backdrop

`src/ui/auth/TitleBackdrop.tsx` draws peaks rising out of a sea of cloud, with the sun caught behind
the tallest. It is the seal from `public/icon.svg` opened out and set moving, and it sits behind the
title, the sign-in screen, the roster and the loading frame — four screens that used to be four
different empty rooms.

Drawn, not painted: a 1600-wide image would be the largest thing the game ships and would still go
soft on a tall phone. Two rules carried over from the seal, because both are what separate this from
clip art — the sun is **occluded**, and the cloud cuts **across** the peaks rather than sitting at
their feet. The lobes are elliptical and unevenly sized; a run of semicircles reads as bubbles.

Every motion has a period of a minute or more, and all of it stops under `prefers-reduced-motion` or
with visual effects switched off. Nothing here reports an event, so nothing here may catch the eye.

#### Text standing on a picture

Most text before the game sits on a card with its own background. The title lockup, its line and the
roster heading do not — they stand on the drawing, and the scrim alone does not promise them a
contrast ratio. Worked against the brightest things behind them (the sun at 0.43 relative luminance,
the lit peak tops at 0.26), `--text-dim` needs about 0.55 of black over it to clear 4.5:1, and the
scrim dips to 0.48 at mid-radius.

So the darkening that guarantees the text goes **where the text is** — `.backdrop-plate`, a soft
ellipse with no visible edge — instead of being pushed into the scrim everywhere and flattening the
whole picture to buy contrast for four lines of type.

### Choosing a cultivator

Every row was the same grey card, so six cultivators were six copies of one thing and the only way
to tell them apart was to read. A character is now told apart at a glance by the realm they reached:
the emblem, and the colour and travel of the rail under the name. All six slots are drawn, the empty
ones as dashed outlines, so an account with one cultivator looks like an invitation rather than a
bug.

The account only knows name, realm, stage, play time and last save — no path, no portrait. Nothing
here invents anything it does not have.

### Gates

- **G23** — `npx playwright test e2e/front.spec.ts`: the title exists, the backdrop is decoration
  and says so, settings and about open, the door leads to the game, and axe passes.
- **G24** — the two path rules above.
- **G25** — `npx playwright test e2e/weapon.spec.ts`: holding the wrong weapon is stated on every
  screen where it matters, and a blocked art never reports itself as Ready.

### The Techniques page

The belt is the only control on this page a player operates, and it sat below eleven path cards.
The page now opens on the path you are walking and the belt that runs it; the other ten paths and
the full art list fold away under `<details>`, which is keyboard-operable and findable by in-page
search without a line of state.

#### The belt says what it costs

Techniques cast in slot order, so slot 1 gets first call on the path's resource. That is the single
biggest decision on the page and it was completely invisible — one sentence mentioned the ordering
and nothing showed its consequence. It is how Formation's level-34 array and Soul's finisher both
spent the game unable to afford themselves while the combat screen reported them as "Ready", and
both took a fight simulation to find.

`loadoutEconomy()` in `src/engine/systems/loadout.ts` does the arithmetic a player would otherwise
have to do by hand: each slot's drain per minute against what the path earns, walked in slot order
so the slot that actually goes hungry is the one that gets marked. On a Formation belt it reads
**27 spent / 24 earned per minute**, and the fourth card carries *"Starved. The slots above spend
everything the path earns, so this one rarely fires. Move it up, or take one of them off."*

It is an estimate and says so on the card. Cooldowns interleave and fights end. It is right about
the thing that matters — whether the slots above a technique consume more than the path brings in —
and a technique that waits for a moment rather than a cooldown (a heal at full health, a detonation
with no stacks) is excluded from steady demand, or every Quán belt would wear a red warning it did
not deserve.

#### Reordering

Up and down buttons on each slot, not drag. Order is a real decision, so it has to be reachable
from a keyboard and by a screen reader; a drag handle is neither without building a parallel
keyboard path anyway. `moveLoadoutSlot` is one action rather than two edits through a broken
intermediate state. Techniques in the list below carry a **Belt it** button that fills the first
empty slot, so slotting something no longer means hunting through four dropdowns.

### The typecheck was not checking anything

Found while writing the above, and worth more than the feature.

`npx tsc --noEmit` — run all session, and the command behind **gate G2** — checks **zero files**.
The root `tsconfig.json` is a solution file: `"files": []` and nothing but references. That is the
Vite React template's default and it makes the most common typecheck command in the ecosystem a
silent no-op.

It was caught hiding a real error. A `this.player` written into `game.ts` — a property that does not
exist on `Game` — passed. So did a deliberately planted `const DELIBERATE: number = "not a number"`.
Build mode follows the references:

```
$ npx tsc --noEmit      → (nothing), exit 0
$ npx tsc -b --noEmit   → src/engine/game.ts(1094,20): error TS2339: Property 'player' does not
                          exist on type 'Game'.
```

G2 now runs `tsc -b --noEmit`, and `npm run typecheck` exists so the working command is the one
nearest to hand. `npm run verify` runs it too, which it never did before — it only ever got type
coverage as a side effect of `vite build`.

## M19 — Walking the world (third person)


> Status: **M19.1–M19.8 shipped** (walk every region; every town, sect and landmark built; every venue and sect hall entered from the street; the cast, keepers, townsfolk and disciples in their places, and talked to; gathering by hand, landmarks, secrets, the region's map, and the roads out; hunting grounds with the region's monsters, fought by hand; the hour's light, the region's weather, waterfalls and the ink pass, and a player model taken in when there is one; walking on a phone). All eight steps are done; what comes next is the owner's changes, and the player model when it is made.

### What it is

A third-person mode inside the same game: press **Walk** on the World page (or **Walk here** in the
town you are standing in) and the region you are in opens as a place you can walk around. Later,
its monsters roam it and you hunt them by hand. It is part of the idle game, not a second game:

- **One save.** Whatever you kill, pick or find in the 3D world goes through the same engine
  (`src/engine`) as idle play, so loot, experience, the codex and achievements are the same thing
  either way. Idle keeps running while you walk.
- **Optional, and paid for only by those who use it.** The 3D code is its own download (about
  250 KB compressed), fetched the first time somebody presses Walk, and kept out of the offline
  precache so installing the game does not fetch it either. Idle players never download it
  (e2e/walk.spec.ts and gate G90 check both).
- **Desktop first, phones too.** Keyboard and mouse in a computer's browser; a thumbstick and
  buttons on a phone (M19.8).

### Decisions

- **Engine:** Three.js through react-three-fiber (React 19, so fiber 9). It fits the code that is
  already here, runs in the browser the game already runs in, and needs no second toolchain.
  No physics engine yet: the ground is a height function, and walking on it needs nothing more.
- **Look:** the ink-wash look carried into 3D - flat, banded ("toon") shading, dark ink outlines on
  figures and trees, fog in the region's colour, and each region's palette taken from its painting.
  A simple model reads well in this style, which keeps the art cost down.
- **Monsters before models:** the painted monster portraits already on transparent ground stand in
  the world as flat cut-outs that turn to face the camera (as in many 2.5D games). Hunting can ship
  before a single 3D monster exists.
- **The land is generated, not modelled:** each region is a seeded height function with a
  palette, so all eight regions are walkable from the start and cost no art.

### Steps

In the order agreed on 2026-09-27: the places first, then what you do in them, then the people, then
hunting, then the look.

| Step | What ships | Art needed |
|---|---|---|
| **M19.1 Walk** (shipped) | Every region walkable: generated land in its palette, water or lava, trees and rocks. A stand-in cultivator moved with WASD, camera by mouse or Q/E, run, jump. Heads-up display and Leave. | None |
| **M19.2 Places** (shipped) | Every town built to its size (a village of huts, a walled town, a city with gatehouses), each venue its own building with its signboard, the region's sect on a plateau above the town with its own colours and its signature (the sword, the bell, the cauldron, the star array...), a road up to it, the harbour's docks, the battlefield's fallen god. Buildings are solid. | None |
| **M19.3 Doors** (shipped) | Walk up to a venue and open it: the market, the auction, the restaurant, the teahouse, the sect's hall - the same screens as on the map, entered from the street. | None |
| **M19.4 People** (shipped) | Townsfolk, shopkeepers and sect disciples standing and walking about; the cast (rivals, wanderers) met in the places they belong, and talked to. | Stand-ins first |
| **M19.5 Exploring** (shipped) | Gathering spots picked by hand, landmarks found by walking onto them, secrets searched out, the region's map, and a waystone at the end of a road out to each neighbouring region. | None |
| **M19.6 Hunt** (shipped) | Hunting grounds away from the towns, the region's monsters roaming them as painted cut-outs, fought in real time; a kill pays out as an idle kill does. | None |
| **M19.7 Look** (shipped) | Mist, waterfalls, time of day and weather from the game clock, a whole-frame ink pass, and the 3D player model. | The player model (below) |
| **M19.8 Phones** (shipped) | Touch joystick and camera, and a lighter quality setting. | None |

### Exploring (M19.5)

What is found by walking is data (`src/data/explore.ts`), paid by the engine
(`src/engine/systems/explore.ts`), and placed by the layout (`src/world3d/wilds.ts`):

- **Gathering spots.** Sixteen in each region, spread evenly over its wilds: a patch of herbs, an
  outcrop of ore, a spirit tree, each of what grows in that region (its natives always among them).
  F gathers for a moment; the spot pays its idle action's own completions, worth about twenty
  seconds of doing it idle, with the same experience, comprehension, doubles and rare finds. It
  grows back in three in-game days, and asks the skill level the plant asks. A mote of qi in its
  colour hangs over one that is ready, seen from far off.
- **Landmarks.** Three in each region, twenty-four in all, each a named place with a story: the
  sword-cut boulder, the patriarch's pine, the drowned shrine, the frozen sage, the great jaw, the
  circle that faces inward, the sword grave. Walking onto one finds it, reads out its story, and
  (the first time) teaches a tenth of a level of its Dao.
- **Secrets.** Three in each region: a cairn on the heights, an urn behind a landmark, a chest at
  the shore, remains at the far edge. Each has a hint (the map lists them, and the townsfolk repeat
  them), a faint glint seen only up close, and pays once in a lifetime.
- **The region's map** (M, or the Map button): the land from above, north at the top, with the
  town, the sect, the roads, the gathering spots, the landmarks (a question mark until found), the
  secrets found and you; and beside it, the same written out, with the hints.
- **Roads out.** A waystone at the edge of the region for each neighbouring region, on the bearing
  the world map gives, at the end of a graded road from the town. Reading it sets you on the road
  by the same rules as the map; the walk ends and the journey runs as before.
- **Achievements** for finding twelve and all twenty-four landmarks, six and all secrets, and fifty
  spots picked by hand. The World page's place sheet says how much of a region has been explored.

### Hunting (M19.6)

The grounds and the feel of the fight are data (`src/data/hunt.ts`); every blow is rolled and every
kill paid by the engine (`src/engine/systems/hunt.ts`); the herds move by pure rules
(`src/world3d/herd.ts`), and the scene draws them (`HuntScene.tsx`).

- **Two grounds in every region**, open ground well away from the town, the roads and the
  landmarks: a near one with the region's lesser creatures, and a far one with its stronger ones
  and its king, alone in its lair at the heart of it. Every monster that can be hunted idle in a
  region roams one of them. They are on the region's map, with what roams them.
- **The monsters are their portraits**, standing in the world as cut-outs that turn to face you,
  sized by their realm (a king half again as large). Something that hunts comes for you when you
  come near; something skittish (the rabbit, the toad, the moth, the frog) runs, until you hit it.
  Led too far from its ground, or left behind, a monster gives up, goes home and heals. Killed, it
  is gone for 25 seconds before something else wanders in; a king is gone for five minutes.
- **Monsters with models** (Roadmap stage 1, 2026-10-08). A monster whose model is in
  `art/models/monsters/<monsterId>.glb` is drawn from it instead of its card, stood at the card's
  height and inked like the rest of the world. A model without bones is moved by the game
  (`beastPose`, `src/world3d/beastMotion.ts`): it breathes; its stride bobs and rocks it; it rears
  back through the wind-up and lunges for 0.35 s as the blow comes down; it flashes red when struck
  and topples and fades when it dies. A rigged model (Idle, Walk, Run, Attack clips) plays its
  clips and takes only the lunge and the fall. A model that will not load falls back to the card.
  Creatures that float or fly (the wisp, the moth, the thunder eagle, the wraiths and ghosts) hover
  above the ground by a share of their height and drift up and down (`HOVER`, `hoverLift`).
  All 36 monsters of the walkable regions have models (2026-10-09), made with Meshy from their
  portraits in `art/monsters/`: smart topology at 10–12k faces, 2K textures. Ten that walk upright
  were rigged (walk, run, and a Stand made from the walk by `meshy_output/glbtools/stand.mjs`); the
  fallen general's armour and streamers would not rig cleanly, so he is a still model moved by the
  game like the beasts.
- **Who walks with you** (Roadmap stage 1, 2026-10-08; `src/world3d/followers.ts`,
  `FollowersScene.tsx`). Your Dao companion, the disciple at your side (Trusted and up) and the
  beasts you have out walk a few steps behind you, each in its own place in a loose group (slots
  1.6–5 m behind, to either side), at up to 1.15× your speed to catch up; further than 26 m behind
  (a ferry, a jump) they are simply there. Stopped, they turn to look where you look. Your
  companion is drawn from their model and is not also standing about the town that visit; the
  disciple is a drawn figure; a beast is drawn from `art/models/beasts/<species>.glb` or, until it
  has one, its icon on a card, at 0.6 of the height of the wild creature its egg came from.

### The world, rebuilt bigger (2026-10-09)

The owner's list, after walking it: gaps under buildings, sects too close and too low, buildings and
gates too small, nothing worth looking at beyond the hills, and a way to cross the map quickly.

- **Foundations.** After the land is shaped, every piece (bar piers, boats, bridges, posts, stairs
  and flat landmarks) measures the lowest ground under its footprint on a 5×5 grid
  (`lowestUnder`); where that is more than 0.15 m below its floor, `foot` is set and a stone
  foundation is drawn from the floor down past it (`foundation`, architecture.ts), whether the
  piece is shapes or a model. Before this, sect walls hung up to 5.7 m over the slope.
- **Bigger.** Towns and sects are laid out as before and built 1.15× (`BUILD_SCALE`): positions,
  footprints and places alike, so streets keep their width. Gates, gatehouses and their towers and
  the gaps in the walls are 1.35× again (`GATE_SCALE`); city walls stand 1.15× taller. Townsfolk
  lanes, the city's cross street, the sect's disciples and rivals scale with it; the gate guards
  stand just outside the gatehouse.
- **The land is larger.** `HALF` 185 m (from 160), `WALK_RADIUS` 155 (from 130); the land's mesh
  keeps about 1.45 m a square. The waterfall's path follows `WALK_RADIUS`.
- **Sects further and higher.** 34 m from the town's edge to the gate (from 24), 13 m above the town
  (from 8). Level ground covers the whole square compound: a pad its own size and one at each
  corner. The road climbs gently (at most 0.3) to the foot of **stone stairs**, 18 m long, which
  climb the last 72% of the rise to the gate: steps reaching down to the ground, low side walls and
  a lantern post either side of the foot (`stairs`, architecture.ts). The stairs' road is marked
  `stairs` and kept out of the bridges' regrading. The ground follows the nearest road rather than
  every road in turn, which raised a hump where two roads of different grades met.
- **Teleportation arrays.** One in every region, on level ground just outside the town's south gate
  (beside the shrine where there is no town). Standing on it offers it (F); the map's region sheet
  offers it beside the road. It reaches any region you have stood in, at once, for
  `max(2000, 150 × the average stones a kill pays at your realm × the roads it saves)`
  (`teleportCost`, systems/map.ts): dear at every realm. Walk mode is keyed by the region, so
  stepping off an array rebuilds it.
- **Something to look at** (`Vista.tsx`). The far mountains are three ranges (330, 370 and 405 m)
  with tall thin peaks among the ridges; a band of mist lies between them; two or three islands of
  rock float far off at cloud height, each with a five-storey pagoda and a thread of water falling
  from its lip; and a flock of birds crosses the sky by day. All of it is unlit and outside the ink
  pass, coloured by the hour's haze.
- **The fight.** J or a click strikes whatever is in reach; K bursts qi into a heavy blow (two and
  a half strikes, 15% of your qi, every five seconds). A strike comes every 0.6 seconds and carries
  that share of an idle strike, so hunting by hand is the idle fight's strength over a minute, not
  more. What it adds is dodging: a monster winds up for half a second before its blow lands, with a
  red ring filling under it, and a blow that comes down after you have stepped out of reach misses.
- **The same kill.** The engine rolls each blow by the idle fight's formula (hit chance, crits,
  elements, realm, armour) and pays each kill by the idle kill's reward (path experience and any
  art it opens, Dao insight, spirit stones, loot, the kill counts). Driven off at no health, you
  come to where you arrived, with one point of it, as an idle defeat leaves you; whatever you were
  doing idle carries on.
- **Achievements** for 25 monsters brought down by hand, a region's king, and all eight kings.

### The look (M19.7)

- **The hour.** The light is the game clock's (`src/world3d/sky.ts`): the sun rises at six and sets
  at six across the south, gold for the hour either side, with a long twilight; by night the moon
  lights the land blue, bright enough to walk by, the stars come out, and the lanterns glow. The
  hour (by its shichen) and the weather are written under the place's name.
- **The weather** is each region's own words made visible: mist until noon in the foothills, the
  marsh's still mist, falling ash on the wastes, snow on the peak (always in winter), storms and
  sea rain on the coast (the storm's lightning never flashes under reduced motion), warm rain or
  steam in the jungle, dust on the battlefield, and in the valley that has no weather, motes of qi
  drifting up. It changes day by day, the same for everybody on the same day.
- **Waterfalls** come down the mountains at the edge of six regions, each on a stretch of rim of
  its own; the wastes' runs with lava, and the valley's runs up.
- **The ink pass** (`InkPass.tsx`) draws brush lines where the land's silhouettes break, a faint
  paper grain and darker corners, over the finished frame, so no colour changes; the painted
  cut-outs and the weather are kept out of it.

### Phones (M19.8)

- **A thumbstick** at the bottom left walks the figure the way it is pushed, relative to the camera
  as the keys are, and runs when pushed to its edge; a small dead zone at its centre keeps a
  resting thumb from creeping. **Jump, Strike and Burst** are buttons at the bottom right, each
  over 56 px. Dragging the scene turns the camera, pinching it zooms, and a tap strikes, as a
  click does. The prompt for whatever is near (talk, enter, gather, search, read) was already a
  button, and is lifted clear of the thumbs.
- **The controls fold away** under the place's name, and the key hints (M, Esc, F, J) are hidden,
  since a thumb has no keys. The header keeps its name and buttons on one line, with health and qi
  full width below.
- **Lighter drawing** (a device setting, "Lighter walking mode", on by default where the pointer is
  a finger, and switched in the walk's controls too): no ink pass, fewer trees and rocks, half the
  weather, no antialiasing and one pixel per pixel.

### The art, when it is needed (M19.7)

The game takes the player model in when you make it; until then the stand-in figure walks, and
nothing else changes. As with the portraits, you make it and the game takes it in:

1. **The player model:** from `art/portraits/player-male.png` / `player-female.png`, an
   image-to-3D generator (Meshy or Tripo, for example) makes a textured model. Ask for a
   low-poly, stylised result in the same outfit.
2. **Rig and animate it:** Mixamo (free) rigs a humanoid automatically and gives the animations.
   Take an idle, a walk, a run and a strike (a sword slash or a punch). Put them in one file:
   Blender imports each, and exports them together as one GLB with each action named for what it
   is ("Idle", "Walk", "Run", "Attack"). The game finds each by the words in its name
   (`src/world3d/playerModel.ts`), and a model with a single clip still walks.
3. **Save as `art/models/player-male.glb`** (and `player-female.glb`), and `npm run art` ships it:
   it checks each file really is a binary glTF and is under 6 MB, and says what to do if not. The
   game scales the model to the figure's height, stands it on the ground, redraws it in the
   scene's banded light with an ink outline that bends with it, and plays its clips by how fast
   you move; a model that will not load falls back to the stand-in.
4. **The townsfolk (2026-10-09):** twelve models serve every region's ordinary people
   (`TOWNSFOLK_MODELS` in `src/world3d/people.ts`): a townsman and a townswoman, an old man and an
   old woman (the townsfolk whose names make them old), a porter (the men in straw hats), the
   four keepers (stallholder, auctioneer, restaurant host, tea master), a disciple of each sex and
   the gate guard. Each is `art/models/townsfolk/<id>.glb`, made from the owner's picture in
   `art/model-refs/townsfolk/` (prompts in `art/OTHER-ART-PROMPTS.txt`, the 3D model part), and drawn as soon as
   it ships; until then the drawn figure. The disciples' models are one plain training dress for
   every sect, so a sect's colours show on its buildings rather than its disciples.

### Rules the mode keeps

- **Accessible where it can be.** The scene is a dialog: Escape leaves, focus is trapped and
  handed back, the page behind is inert, the heads-up display is real text and buttons. The
  controls are listed on screen. Reduced motion stills the camera's sway and the figure's bob.
- **Never a trap.** Leave is always on screen. A browser without WebGL gets a sentence saying so and
  the Leave button, not a blank screen.
- **Measured.** The land's height function, the movement rules and the camera are pure functions
  with unit tests; e2e walks the figure with the keyboard and checks it moved, stayed on the
  ground, and could not leave the region.

## The redesign: a richer ink-wash game


> Status: the look is agreed on the World page mockup
> (https://claude.ai/artifact/2RvFUWzcGrjV7U4pfCWSgg). The owner has made the interface kit and
> all 36 headers, and the first rollout has shipped: the shared shell, every page's header, the
> World map, the title screen and the three small fixes (below). Still to come: the skill and
> technique icons as they arrive, the 3D models, and a page-by-page pass on each page's own panels.

### Why

The owner's words: the game "looks a bit basic and not enough detail", and generic. The aim is a
game that looks crafted and amazing, not a web page.

### The direction (agreed 2026-09-27 and 28)

- **References:** 鬼谷八荒 Tale of Immortal, Where Winds Meet, Naraka: Bladepoint, Path of Kung Fu.
- **The interface is a blend:**
  - **Tale of Immortal's materials:** dark lacquer panels with gold hairlines and cloud-scroll corners, aged parchment, silk brocade mounting, red cinnabar seals, brush titles.
  - **Where Winds Meet's elegance:** restraint, space, thin lines, ornament only at corners and ends.
- **Paintings, by place:**
  - **Ink-wash:** the interface and the world map.
  - **Cinematic, misty:** headers, scenes and the title screen, in the manner of Where Winds Meet and Naraka.
- **Kept:**
  - the painted art already made (portraits, monsters, regions, world map);
  - the dark-ink, gold and jade colours, with cinnabar red added for seals and highlights;
  - the layout.
- **Type:**
  - **Headings:** Cinzel, carved-stone capitals, chosen from three.
  - **Body:** Alegreya Sans.
  - **Chinese labels and seals:** Ma Shan Zheng.
- **The Chronicle** becomes a parchment hanging scroll with dark ink text.
- **Phones:**
  - no bottom tab bar;
  - the side menu stays, sliding out from a menu button.
- **Motion:** subtle life, such as mist drifting over the map or ink spreading as a panel opens. It is always still under Reduced motion.
- **Small fixes that ship with the rollout:**
  - The jungle camera no longer goes inside tree canopies.
  - Walk becomes a player setting, on by default.
  - No blue text selection on a held drag, and no right-click menu (text boxes still work).

### The art

The owner makes the art in ChatGPT, and the game takes it in with `npm run art`. The prompts are written from the game's data by `npm run prompts` (`scripts/design-prompts.test.ts`, with looks in `scripts/design-looks.ts`):

- `art/OTHER-ART-PROMPTS.txt`:
  - the interface kit (panel frame, corner ornament, plaque, buttons, brush stroke, divider, parchment, rice paper, silk, scroll roller, seal, medallion, bar frame, cloud motif, ink mountains);
  - a cinematic header for every page and every skill.
- `art/TECHNIQUE-PROMPTS.txt`: an icon for each technique, in the order a player meets them (the skill icons are a part of `art/OTHER-ART-PROMPTS.txt`).
- `art/OTHER-ART-PROMPTS.txt`:
  - reference pictures for 3D models: the player, the 28 cast, 20 buildings, and the 36 monsters of the walkable regions;
  - the steps from picture to model (Meshy or Tripo, then Mixamo, then Blender to one GLB).

Until a piece exists, the game draws its own stand-in, so the rollout does not wait on the art.

### What the rollout did (2026-09-29)

- **Faces** (src/fonts.css): Cinzel, Alegreya Sans and Ma Shan Zheng, all served from the game's
  own origin. The brush face is cut to the characters the source uses (`npm run fonts`,
  scripts/build-fonts.mjs, 196 characters, 80 KB as of 2026-09-30); scripts/build-fonts.test.ts fails if a
  character is added without re-cutting it. The Chinese labels all live in src/ui/han.ts.
- **The kit** (`npm run art` now builds art/ui, art/headers, art/skills, art/techniques): each
  piece is handed to the stylesheet as `--ui-<name>` on `<html>` (src/ui/art/gameArt.ts,
  `applyUiArt`), with a drawn stand-in underneath, so a missing piece costs looks and never breaks
  the build. Panels wear the frame, ordinary buttons the painted buttons, the current page the brush
  stroke, the Chronicle the parchment and roller, seals the blank seal.
- **Colours** (src/index.css): deeper ink grounds, the gold of text (`--gold`) and of lines
  (`--gold-line`), cinnabar for seals, parchment and ink for the Chronicle. All pass
  `npm run contrast`.
- **The shell**: the side menu with its brushed group headings, the roundel and the ink mountains;
  the top bar; the Chronicle as a hanging scroll (also the phone's bottom sheet, opened by a seal).
- **Every page's header** (components.tsx `PageHeader`): the page's painting across the top, the
  title laid over its darkened left, the page's seal in two brushed characters. Pages find their
  own painting and seal through `PageKeyContext` (src/ui/pageKey.ts).
- **The World map**, mounted as a handscroll: silk border, rollers, drifting mist, a seal.
- **The title screen**: the Cultivation painting under the drifting cloud, the roundel as the mark.
- **Small fixes**:
  - No blue text selection, no long-press copy menu, no tap flash (index.css), and no right-click
    menu (src/ui/noContextMenu.ts); text fields keep all of it.
  - Walking is a setting (`walking`, on by default): off, the Walk buttons go.
  - The camera and the trees: a tree between the camera and the figure, or round the camera,
    dissolves in an ink dither and comes back when the way is clear (src/world3d/clearView.ts,
    WalkScene's `Scattered`; e2e/look.spec.ts).


### The page-by-page pass (2026-09-29)

Every page photographed top to bottom on a desktop and a phone, then:

- **Figures** are lining (level with capitals) everywhere, and even-width in value columns: Alegreya's
  default old-style figures rose and fell like lower-case letters through every number.
- **Paper** (`.on-paper`, src/ui/layout.css): anything inside is written in dark ink on parchment,
  by redefining the colour tokens as inks; checked by `npm run contrast` ("on paper") against the
  darkest 1% of the parchment painting. Used for a town's shelves, menu and tea list, and for the
  full Chronicle in Settings.
- **A place's sheet** is the mockup's: the painting darkening from the left into the ink the sheet is
  written on, the town's name in a brushed seal, the region's name lettered over the painting
  (src/ui/han.ts `PLACE_SEAL`, `REGION_HAN`), and the venues as lit door tiles.
- **Tabs** are slim lacquer slips, the open one gold on a stroke of cinnabar, not a row of painted
  buttons. The painted button now goes on any ordinary button a styled one does not override.
- **Sects** lead with their crest, large, in a glow of the sect's alignment.
- **Foes** show their portrait at 76px beside the name, and every card's main button sits at its foot.
- **Character**'s bonuses are plain lines; **Legacy**'s panels fill the width; the storage ring's
  slots are one height; lifespans on the Path of Ascension read 33.6B, not 33600000000.
- **Creation, the roster and the loading screen** wear the 道 roundel (`BrandRoundel`), and creation
  opens under the Cultivation painting. The old green-mountain seal is gone from the game (it is
  still the browser tab's icon, public/icon.svg).
- **The walk's heads-up display** has the gold hairlines, and a found landmark the panel frame.
- **Motion**: a page's painting, and a place's, settles in from a soft ink blur (never the text).
- **A bug**: the Settings page's full Chronicle was written in the parchment's dark inks on a dark
  panel. The inks are now scoped to the parchment.

## Many bodies, and Facing the Wall (2026-09-29)


Two changes the owner asked for, with their answers to the questions that shaped them.

### Many forged bodies

Before: one acquired physique at a time, every method a scroll found in the world, and starting a
second abandoned the first.

Now (data/physiques.ts, engine/systems/physique.ts, ui/pages/PhysiquePage.tsx):

- **Several bodies at once.** A slot for every major realm: one at Qi Refining, two at Foundation,
  up to five at Spirit Severing (`bodySlots`). Tempering works on one at a time, the one in focus;
  each body keeps its own progress and its own trials. Abandoning one frees its slot.
- **Element bodies**, one per element, known without a scroll to anyone whose spirit root holds the
  element: Metal Essence, Evergreen Wood, Deep Water, Blazing Fire, Thick Earth, Thunder Vein,
  Glacial Ice, Gale Wind. Thunder, Ice and Wind are also open through their base element (Metal,
  Water, Wood) at 70% of their strength (`VARIANT_VIA_BASE`).
- **The found methods** (Iron Bone, Jade Meridian, Sword Marrow, Thunder-Tempered, Golden Blood) are
  unchanged: found through Opportunities, open to any root.
- **Never the equal of an innate body.** Each element body gives about half what the innate body of
  its element does (the Blazing Fire Body +10% vitality and +20% blood qi against the Nine Yang Divine
  Body's +25% and +50%); a test holds every element body below its innate counterpart.
- **Saves**: version 22 turns the one body being forged into the first of the list, and the one in
  focus.

Owner's answers: slots grow with realm; element bodies follow the root, with variants through their
base element; element methods come with the root.

### Facing the Wall (面壁思过)

A sealed term, like Seclusion, that returns karma to 0 from either side (data/seclusion.ts,
engine/systems/seclusion.ts, ui/pages/FacingWall.tsx):

- A day for every 5 points of karma, at least one: the worst ledger, 100 either way, is 20 days.
- Nothing else can be done meanwhile; the world moves on, and you are told what you missed.
- Served in full, karma is 0. Turned from early, only the share served is cleared, and it costs
  8 Dao Heart, as any broken term does.
- Offered on the Sects page (where karma is shown and where it closes gates) and on the Seclusion
  page. It needs no realm, so a cultivator shut out of a righteous sect early can still use it.

Owner's answer: a sealed term.

### And a fix

The account menu's Sync button fell under the Chronicle: the top bar had become a layer of its own
(the redesign's paper grain), and the Chronicle column, drawn after it, covered the menu. The top
bar now sits above the page (layout.css); e2e/dialogs.spec.ts checks every button in the menu is
the thing actually under its own centre, and fails with the old rule.


## Grades, unique Daos, and the price of help (2026-09-29)

**Grades.** The nine mortal realms are graded: Body Tempering is Grade 1, Qi Refining Grade 2, up to
Great Ascension at Grade 9, and everywhere a realm is shown it reads "Grade 3 · Foundation
Establishment" (`realmTitle`, src/data/realms.ts). The nine immortal ranks have no grade: their names
are titles (Earth Immortal, Dao Ancestor). The stages inside each realm are unchanged.

**Unique Daos.** Past Unity with the Dao, two Daos taken to level 9 fuse into one of your own
(`UNIQUE_DAOS`, src/data/daos.ts): twelve pairs, from the Dao of Ash and Rebirth (Fire and Wood) to
the Dao of the Heaven-Splitting Edge (the Sword and Lightning). You take one for the rest of the life,
and a new life chooses again. It climbs its own nine levels, three times the insight of an ordinary
level, each opening at a higher realm (Grade 7 to Immortal Venerate), and it is comprehended as an
action of its own. Every insight a mastered Dao can no longer hold flows into it, so seclusion and
the passive sources keep paying once the eight are done.

**What help is worth.** Working a skill by hand earns its full xp. A worker puppet earns a tenth of it
(it was a quarter), and a skill already at its realm's ceiling banks a hundredth (it was a tenth).

## Fused bodies, graded bodies, and profession titles (2026-09-29)

**Fused bodies** (`FUSED_BODIES`, src/data/physiques.ts). Two element bodies forged to Grade 3 fuse
into one rare body, one a life: the Phoenix Body (Fire and Wood), the Taiji Body (Water and Fire), the
Vajra Body (Metal and Earth), and six more. The two halves are gone and the fused body takes one slot,
so fusing also frees a slot. Each is worth a little more than its halves together, and is the one
forged body that stands level with an innate one. It takes the lower of its halves' affinity to your
root, so a Storm Body made through Metal and Wood is at 70%.

**Graded bodies.** A forged body's stages read Grade 1 to Grade 3 (they were Initial Tempering, Minor
Completion and Great Completion), to match the realms.

**Profession titles** (`skillTitle`, src/data/skills.ts). A title for every ten levels of a profession
and a last one at 99: Novice, Apprentice, Journeyman, Adept, Expert, Master, Grandmaster, Sage, Saint,
Immortal, Ancestral, then the profession's noun ("Sage Alchemist", "Grandmaster Puppeteer"). Shown on
the profession's page with the next one to come, and told in the Chronicle when earned.

## The pace of cultivation, and the Martial Stage fixed (2026-09-30)

**The pace of cultivation** (`PACE_STAGE_DAYS`, `PACE_REF_MULT`, src/data/realms.ts). The first two
realms still pass in minutes. After that an average stage takes, in game time (a game year is a real
day): Foundation Establishment 4 days, Core Formation a month, Nascent Soul four months, Spirit
Severing a year, Void Refinement two, then a year more for each realm to Great Ascension (four), and
five to sixteen years a stage through the immortal ranks. Each realm's requirement is computed from
that and from the qi multiplier a well-built cultivator has by then (5.6 measured on the test save
at Spirit Severing). Closed-door seclusion is worth at most double now (it was up to 3.4x, which made
a night sealed in a whole realm). Time away counts in full.

**Rivals on their own clock** (`npcProgress`, engine/systems/rivals.ts). Rivals and wanderers walk the
same road at the same pace, from the start of your life plus a head start of forty game days (times
their talent), at a speed set by their talent. They no longer copy your progress: you can pass a slow
one in a month, and a prodigy can stay ahead of you for years. A setback takes a share of their years.

**The stele is ordered by duels** (engine/systems/stele.ts). The slab starts ordered by combat power,
and from then on only duels move it: beat someone above you and you take their place; somebody below
who beats you takes yours; refusing a challenge gives them your place. The rivals fight each other
every ten days, so the order drifts toward who is actually strongest.

**Limits on every duel.** Each rival can be challenged once every ten days. A stone wager is the
wager of the lower of your two realms, paid from what they carry: a loss empties their purse and it
refills a tenth a day, so beating the same rival again pays little. Someone broken in a life-and-death
duel fights nobody for thirty days. Answering a challenge cut against you costs no karma.

**Combat power** (engine/systems/power.ts). One number for you, every rival and every monster:
the square root of damage a second times toughness, adjusted for accuracy and evasion. It is in the
top bar, on the Character page with what it is made of, on every rival and monster, coloured against
yours, with a fold comparing the stats side by side.

**A duel is shown head to head** (`matchupPower`, `matchupNotes`, engine/systems/power.ts). The owner
beat a rival with less combat power and lost: the general number knows nothing of elements, root
mastery or which guard a blow meets, and named the wrong favourite in about one duel in ten (a spear
at 772 had one chance in seven against a heavenly root at 771). Every duel on the Martial Stage now
shows both fighters' power against each other, the odds, and the two things that tilt it most ("their
Metal overcomes your Wood"). The higher of the two is the favourite for every path, realm and rival
(src/engine/martial.test.ts). Luck on the day still counts: within 10% it is close to a coin toss, a
10-20% edge wins about four duels in five, and past 35% it is all but certain. The top bar keeps the
general number.

**Loopholes closed** (src/engine/economy.test.ts holds the first three for good):
- Consignment paid 1.94x an item's worth, above a city's price of 1.9x: buying in a city and consigning
  was money for nothing. It pays 1.23x now, below every market and every lot's opening bid.
- The wandering alchemist sold Dao Enlightenment Tea at a third of what it fetched, and a Meridian
  Breaking Pill at two thirds. Both now cost more than they sell for.
- The same stone wager could be won from the same rival over and over, and the stele never moved.
- Rebirth paid in full for every climb, so many short lives to Foundation out-earned one long one.
  Ground an earlier life already walked now pays a quarter.


## Spirit roots: one road or many (2026-09-30)

**The pace is a single root's** (`rootPace`, `ROOT_GIFTS` and the rest in src/data/roots.ts). The
pace table above is what a well-built cultivator of one root (Heavenly or Variant) sees. Every root
beyond the first is one more stream to draw in and bind: each stage takes half as long again, so two
roots take 1.5 times as long, three twice, four 2.5 times and five three times. A three-root
cultivator spends two game years on a stage of Spirit Severing. Purity still moves the speed either
way. The old grade multipliers (3.0 down to 0.5) no longer set cultivation speed; they remain as the
talent the Heavenly Gates weigh.

**The first hours are sized for the typical newcomer.** Most players roll three roots or more, so the
first two realms (`EARLY_REALM_SCALE`) and Foundation (two days a level for one root, four for three)
are sized so a three-root newcomer's first hours play as before, with no quiet stretch over 45
minutes (docs/PACING_REPORT.md). A single root simply goes through them twice as fast.

**Many roots are a jack of all trades.** Every element held gives a gift (Edge of Metal, Growth of
Wood, Flow of Water, Heat of Fire, Weight of Earth, and one each for lightning, ice and wind). A
single root has its gift whole; with more roots each gift is spread thinner (count^-0.6: 0.66, 0.52,
0.44, 0.38), so five roots have five gifts, each well under half of a single root's, but more in all.
On top of that:
- **A deeper foundation:** +8% vitality and attack for each root beyond the first.
- **Element mastery:** blows of an element your root holds land up to 30% harder, and hurt you up to
  25% less, spread the same way. It counts a technique's own element, and a variant as its base.
- **Harder breakthroughs:** -4% breakthrough chance for each root beyond the first, which also lowers
  the foundation and core grades that come of it.
- Tribulations are unchanged: the heavens still send heavier lightning to the single roots they envy.

**Rivals and companions obey the same rule.** Their pace is their talent times the pace of their root,
and their stats get the same deeper foundation and mastery of their element.

**The sect war runs on its own clock** (src/data/sectWar.ts, `WAR_DISCIPLES`). The four disciples of a
day's war are cultivators on the world's clock like the rivals: an outer disciple of four roots walks
slowly, a core disciple of one root fast. They no longer copy your strength. A victory pays merit and
stones for the realm of whoever you beat, and the week's war chest for the strongest foe beaten, so a
cultivator far above the war earns what beating outer disciples is worth. The war panel shows each
opponent's realm and combat power, with the side-by-side comparison.

## Every profession to 99 (2026-09-30)

The owner found almost nothing in the professions past level 60: one herb and one ore between 61
and 80, nothing at all from 81 to 99, and Beast Taming stopping at 40. Every profession can reach
99 (the cap is 20, 35, 50, 65, 80, 90 and 99 for Grades 1 to 7), so the top third of every one was
empty. They asked for three to five things in every twenty levels, for Woodcutting to have sections
like Herb Gathering, and said to ask as many questions as needed. Their answers are below each part.

**What was added** (src/data/skills.ts, items.ts, farming.ts, formations.ts, puppets.ts, beasts.ts,
divination.ts):

- **37 gathered materials:** 10 herbs (Moonshadow Grass to the Immortal Peach Blossom), 12 ores
  (Spirit Cinnabar to the Sky-Mending Stone) and 15 woods (Peachwood to World Tree Heartwood).
- **16 divination readings:** the planets, the Northern Dipper, the three enclosures, a guest star,
  the broom star and the Face of Heaven, with two star materials (Starlight Essence, Star Marrow).
- **72 craft recipes** that use them: talismans (and three new papers and a cinnabar ink), six
  formation discs (Five Elements Harvest to the Zhou Tian Star Array), dishes, beast feeds, puppets
  and their parts, pills (a Spirit Severing Pill and a Void Crossing Pill for the two breakthroughs
  that had none), and refining stones from the new ores.
- **9 crops**, one for each new herb that can be planted. The longest takes ten and a half hours.
- Every profession now has three to five things in each of 1-20, 21-40, 41-60, 61-80 and 81-99
  (src/data/professions.test.ts holds it).

**How the numbers were set.** Interval, xp and worth follow the curves of the existing recipes and
continue them past 63; a craft's output is worth 1.25 times its inputs. Gathering pays a little
under hunting for its realm (about 136 stones a second at level 90 against hunting's 140). The
market wage test still passes. High recipes use only ingredients already off the shelves, because a
market hides anything the highest recipe using it needs: Dew Lotus in a level-90 dish would have
emptied every stall of it. Two old recipes asked for Qi Refining at level 36, a level Qi Refining
cannot reach (cap 35); they now ask for Foundation Establishment.

**Sections.** Every profession's recipes are in the same twenty-level folds, even short ones, and the
top fold reads 81-99. The farm's crop list is folded the same way. Owner's answer: level sections.

**Where it grows.** Gathering still works anywhere. The new materials also grow at the spots of
their regions in the walk, which now has 24 spots a region (it had 16, which could not hold them),
and a spot of the slowest plants pays once rather than twice so none is more than half a minute of
work. Owner's answer: anywhere, as now.

**What they are for.** Every new material feeds at least one new recipe; the old recipes kept their
costs. They also reach auctions (eight lots), companions' gifts (seven now love one), two secret
realms and the Heaven-Devouring Kun's hoard. Owner's answer: new recipes use them.

**Beasts to 99.** A beast grows as far as its tamer's Beast Taming level, to 99 (it stopped at 50),
through two new stages, Ancient at 60 and Divine at 80. A companion's strike grows half as fast above
50, so a level-99 beast hits about twice as hard as at 50. Four new species: the Three-Legged Moon
Toad (58), the Kun-Peng Hatchling (70), the Vermilion Phoenix Chick (82) and the Azure Dragon Whelp
(94), with eggs from high-realm monsters (the high-realm monsters now carry extra drops too).
Owner's answer: cap 99 and new beasts.

**The twenty-eight mansions.** The twelve missing lunar mansions, three to each quarter of the sky,
at levels 74 to 99. What attuning costs now comes from a mansion's level in twenties, which is
exactly what the sixteen old ones cost. Owner's answer: add the 12.

**Puppets.** No worker is faster than your own hands. The two new workers (73 and 90) also tend the
fields from their slot (+10% and +20% growth speed), and three new war puppets fight at 0.7, 1.2
and 1.6 of your attack. Owner's answer: 1x at most.

**Icons** are emoji like every other item. Owner's answer: emoji, item art later.

## Tribulations with odds (2026-09-30)

The balance report said every tribulation from Void Refinement up was 0% even when fully prepared.
Measured properly, that was two faults in the report and two in the game.

**The report** (src/engine/balance/sim.ts). Its prepared bot brought five warding talismans to every
storm, whatever the bolts (up to 83), and its healing ran out at Spirit Severing, so it went into
every later tribulation with none. Now it brings a talisman for every bolt, the realm's healing
(including the heals of the upper professions), the Thunder-Warding Pill, and what the realm can make
against the lightning (Heaven-Sheltering Talisman, Tribulation Lotus Pill) and the heart demon
(Heart-Calming Pill, Heart-Mirror Talisman). Fully prepared, every tribulation to Dao Ancestor is
97-100%.

**All or nothing.** Each bolt swung only 15% either way, and thirty-odd bolts averaged that away, so
every tribulation was 0% or 100% a few points of preparation either side of a cliff. Now each storm
rolls heaven's wrath once, 0.6 to 1.3 times its strength, tilted by luck (`WRATH_MIN`, `WRATH_MAX` in
engine/systems/tribulation.ts); the per-bolt swing is 5%. Clearing a storm's expected strength is
roughly a coin toss, clearing it by a fifth near certain. Owner's answer: real odds.

**The first wall.** Realm gear alone was 0% at Core Formation, and one Thunder-Warding Pill and five
talismans made it 100%. Gear alone is now 43% at Core Formation and 32% at Nascent Soul (its lightning
620, was 700), and preparation takes both close to certain. Owner's answer: some chance.

**Saying what is needed.** The later storms are passed by stacking tribulation resistance (about 35%
at Body Integration, 45% at Great Ascension, 55-65% above), and nothing said so. The breakthrough panel
now shows talismans against bolts ("18 of 18 bolts"), your resistance, and one sentence:
"About 45% tribulation resistance would make the lightning near certain. You have 12%" (`tribulationNeeds`),
or that resistance alone cannot carry it, or that you are ready. Its figures show from Standard detail
up (they were Everything only). Owner's answer: keep the demand, and say so.

Held by src/engine/tribulation.test.ts.

---

# Part 3 - Running the game

## The wiki (2026-10-03)

A guide outside the game, on its own pages at ascendantdao.com/wiki/, so it can be read, linked and
found by search without starting the game. The title screen's menu links to it ("Beginner's guide").
The same pages are also inside the game, on the **Guide** page (sidebar, between Settings and
Policies, open from the start; `src/ui/pages/GuidePage.tsx`), one tab each, so they can be read
offline and on itch. Both draw on `src/wiki/content.css`.
Five pages: the home, Getting started, Systems (every realm, paces, seclusion, Daos, professions,
sects), The world (each region with its town, sect, road, beasts, goods and landmarks) and The cast
(the rivals and wanderers, their tastes, and the game's own meeting hints; wanderers' homes and the
landmarks' stories are left for the player to find).

- **Written from the data.** The pages are React components (`src/wiki/pages.tsx`, `systems.tsx`,
  `world.tsx`, `cast.tsx`, listed in `src/wiki/wikiPages.ts`) that read the game's own tables: the spirit roots, the starting manuals,
  the martial paths, the paces, the mortal realms and the whole unlock table (`UNLOCKS`). `npm run
  wiki` renders them to static HTML in `wiki/`, which Vite builds as extra pages beside the game.
  `scripts/wiki.test.ts` renders them again in every test run and fails if the committed pages have
  fallen behind the data, so the guide cannot quietly drift from the game.
- **Web build only.** The itch build is the game alone (`vite.config.ts`). The service worker's
  navigation fallback skips `/wiki/`, or a returning player would be handed the game instead.
- **Looks like the game.** `src/wiki/wiki.css` uses the game's fonts and palette tokens; wide tables
  scroll inside focusable boxes on a phone. `e2e/wiki.spec.ts` audits every page against WCAG A
  and AA at 320px wide and follows the title-screen link.
- **Adding a page:** write it in its own file under `src/wiki/`, list it in `wikiPages.ts` and on the
  home page, add its HTML file to the
  inputs in `vite.config.ts`, and run `npm run wiki`.

## Techniques you can reach, and drops that fit (2026-10-05)

A player wrote that the game was full of techniques with no way to get them. They were right, three
ways over:

- **Arts arrived only on a path level-up.** An art belongs to a rank and a path level, and was
  checked only when the level went up. A path at its cap (99 from Void Refinement up) never levels
  again, so every art from Body Integration to Dao Ancestor never came. `learnReachedArts`
  (`src/engine/systems/combat.ts`) now also runs at every breakthrough, on switching path and when a
  save is opened, for each path the cultivator has walked.
- **Five weapon paths could not be awakened.** A path awakens when you learn one of its techniques,
  and saber, spear, staff, whip and fan teach every technique by walking them, so only a character
  who chose one at the start could ever use it. Taking up a weapon of a path now awakens it
  (`awakenByWeapon`); each path's starter weapon is forged at Forging 6.
- **Locked cards said scrolls drop from enemies**, including for the ~400 arts no scroll teaches.
  They now say how each one is learned, read from the tables (`src/data/techniqueSources.ts`).

Drops were made to fit the monster: weapons, robes, manuals and scrolls moved off beasts (a wolf
with an iron sword) onto the cultivators, ghosts and bosses who would carry them, and every scroll
technique has at least one monster source (the formation scrolls had only a sect's library). The
Thunder Eagle Feather, which nothing used, goes into the Frost Cloud Fan and Thunder Serpent Chain.

Every monster above Core Formation drops a part of its own (`src/data/monsterParts.ts`, 112 written
by hand; 40% a kill, a boss's every kill). The high forging recipes of each band ask for the parts of
the regions leading up to it (`partsForTier` in `highCrafting.ts`): ordinary parts across the
weapons, robe and pill, the bosses' parts in the charm. Tests hold that every part is wanted and that
no recipe waits on a monster more than one rank above it.

## A long player letter, answered (2026-10-05)

A player at Void Refinement wrote a long review. What changed because of it:

- **Teaching after Unity.** Teaching took its cost from your highest Dao, and a Dao at Unity holds
  no comprehension, so maxing one ended teaching for good. It now draws on your best Dao below Unity
  (`highestOpenDaoId`). Insight that reaches a Dao at Unity with no Dao of your own to carry it goes
  to that Dao too, instead of nowhere.
- **Opportunities favoured Lightning.** Twelve fed "your highest Dao" and four fed Lightning, so the
  Dao you led in took nearly all of it. Those not tied to a Dao now feed a `'fated'` one, picked by
  fortune and leaning toward the Daos you know least; a few got the Dao their story names (a dying
  body cultivator: Strength; a village saved: Wood). Lightning keeps its two lightning stories.
- **A second gate pill**, the Heaven-Gate Piercing Pill (+15%, stacks with the Meridian Breaking
  Pill): Alchemy 54 at Core Formation, or a sect treasury at rank 4.
- **Secret realms for every rank.** The four stopped at Nascent Soul and turn the stronger away, so a
  missed visit was gone for good. Four more carry the ladder to Dao Ancestor with no gap (Sunken
  Sutra Library 5-7, Furnace of the First Alchemist 8-10, Vault of the Jade Ledger 11-13, Tomb of a
  Venerate 14-17), filled from the high hunting grounds.
- **Earth-grade manuals.** There was one. Now one per element and a fire-earth dual, from the Core
  Formation grounds' cultivators and bosses and the new realms. The four multi-element manuals had
  no scroll at all; they have one now.
- **Seclusion for three months** (about six hours of play), between a month (two hours) and a year
  (a day).
- **Cultivating on the road.** Travel stopped everything, cultivation too. You now circulate qi as you
  walk; everything else still waits for the town.
- **The storage ring sorts** by kind, worth, realm needed, count or name (remembered per device), and
  marks a scroll whose teaching you already know.

### Friendships

Once you had a partner, getting on well with anyone else did nothing. Now (`src/data/friendship.ts`,
`src/engine/systems/friendship.ts`):

- At 40 affinity (the Close rung) someone is a **friend**, and trades once every 7 in-game days: the
  least dear thing they treasure for something from their own path, a technique scroll of their path
  you have not learned, a manual of their element you do not know, or failing those a seed of their
  Dao (two from a close friend). Trading adds 2 affinity. `companions.tradeDay` records the last
  trade; save version 24.
- At 60 (Kindred Spirit) a friend is **close** and lends a small percentage bonus of their path
  (`FRIEND_GIFT`). The three closest count. A partner's jealousy starts at the same line.
- The Companions page always hid cultivators of your own gender, since they cannot take the vow. They
  now have a Friends section of their own, with gifts and time as before.

### Rerolling by reloading

A character is not saved until it is born, so reloading the creation screen rolled a new spirit root
for free; the player did it twice. The roll, its generator and the tests used are now kept on the
device until the character is created (`src/ui/birthRoll.ts`, keyed by slot and life), so a reload
shows the same fate with the same tests left.

## The story begins, and the long game gets kinder (2026-10-06)

### The story: The Sealed Dao (prologue, origins, Act I)

The owner's outline (`../story/ascendant-dao-story-outline.md`, draft 1) is the source; the owner
asked for the system and Act I first, to read before the rest is written.

- **Beats are data** (`src/data/story.ts`): a chapter scene, a conversation, something written, a
  place, a choice, a Chronicle line or a trial, each with the moment it happens (a realm reached, a
  sect joined, the marsh visited, the first won duel, the first secret realm…), the beats it waits
  for, and its words. Names are the outline's placeholders.
- **Six origins**, one drawn at random when a cultivator is made (`rollOrigin`); each is five beats
  from the opening to its villain at Core Formation, where the Core Formation chapter follows it.
  Each origin's fourth beat is a choice with a small, remembered effect (karma, luck, Dao Heart, a
  little root purity, stones or pills).
- **The engine** (`src/engine/systems/story.ts`) queues what has come due every real-time tick; a
  Chronicle line goes straight to the log. **The window** (`src/ui/StoryWindow.tsx`) shows one beat
  at a time, after the opening walk and behind every other window (a tribulation is told before its
  chapter). A choice stays on screen until its result is read. The Codex has a **Story** tab to read
  everything again.
- **Saves before the story** (version 27) get an origin when they load, and every beat already
  behind them counted as seen, so nobody is handed old chapters; the realm they stand in still gets
  its chapter. A new life draws a new origin and starts at the prologue.
- Acts II to IV, the side moments and the epilogue are still to write.

### Secret realms announce themselves

The cultivation page says when your next secret realm opens, or that it is open now; the log warns
half an hour ahead and again as it opens; a notification goes out if they are switched on
(`nextRealmFor`, `announceRealms` in `systems/secretRealm.ts`). Nothing is saved for it.

### Junk

Mark items as junk in the storage ring; a market's Sell side sells all of them with one button.
Scrolls you already know count as junk without being marked. `state.junk`, save version 25.

### A second life

`npm run rebirth` writes `docs/REBIRTH_REPORT.md`: the same bot plays a first life and a second life
after a first that reached late Void Refinement, and compares them. Making it found two bugs:

- **Imprints stopped at Spirit Severing** (`REALM_IMPRINTS` had six rungs for an eighteen-rung
  ladder). It now climbs to Dao Ancestor, more slowly past the mortal world.
- **Carry-over perks could never carry a first life over.** They only work if owned when the old
  life is handed over, and a life's imprints arrived only afterwards. Imprints are now credited when
  a life ends, and the end-of-life screen has the perk shop (save version 26 credits a save waiting
  on that screen). With the fix, the bot's second life reaches Foundation in about half the time.

### Anonymous play statistics

Asked once in game, off until yes (the Policies page had promised exactly that). Once a day, one
row of realm, life and hours played, with no identifier of any kind (a lasting id kept on the device
for statistics would need an EU consent prompt). `src/platform/playStats.ts`,
`supabase/migrations/003_play_stats.sql` (the owner runs it in the Supabase SQL editor). Web only.

## The land, made more real (2026-10-07)

After seeing a 3D world built in one HTML file, the owner asked for four things from it in the walk
mode, in the game's own ink style rather than that one's pixel look.

- **Rivers and lakes** (`src/world3d/water.ts`). Each region has a river, laid after its roads: in
  through a gorge in the rim, winding across, clear of the town, the sect, the harbour and the
  waystones, crossing a road only squarely and never running along one. Most have a lake on it.
  They are channels cut below the water line (`wetness` in `terrain.ts`), so the region's water
  fills them. A road does not dam one: a stone **bridge** (`bridge` piece, a deck in `site.decks`)
  carries it over, with ramps graded like a road. The Ember Wastes would have a lava river, but none
  of the seeds it tries is crossed by a road, and a lava river nobody can cross would cut the land
  in two, so for now it has none.
- **Water that reflects** (`ReflectiveWater` in `Scenery.tsx`): the sky, hills and trees mirrored,
  rippling, with more sky in it the lower you look across it. It draws the scene a second time at
  half size, so the lighter setting (phones) keeps the flat water, and lava never reflects.
- **Better land.** The hills' noise is domain-warped, so ridges bend and valleys wander; roads out
  wind in a gentle S between town and waystone; and two ranges of far mountains stand beyond the rim
  on every side, hazed towards the sky's colour.
- **The sky**: clouds drift across it and take the hour's colour (white, gold and rose at dusk, a dim
  blue-grey at night), and a warm glow sits low on the horizon where the sun rises and sets.
- **Kept smooth** (`smooth.ts`, `KeepSmooth`). The owner found the walk laggy. People, beasts and
  every drop of weather now read the ground from a cached one-metre grid (`heightField` in
  `walker.ts`) instead of working it out exactly, a storm having asked 2,600 times a frame; the
  figure you steer still uses the exact ground. The mirror is drawn at a third of the screen's size,
  every other frame. And the walk watches its own frames: while they stay slower than about forty a
  second it gives up the extra sharpness, then the mirrored water, then switches to the lighter
  drawing and says so, once a visit, so a player who turns the full drawing back on keeps it.
- **A corner map**: the region's own map (it already existed, opened with M) now also sits small in
  the corner of the walk, with you and your heading on it; pressing it opens the full map. Rivers and
  lakes are on both, since both are painted from the land.

## Answers to a second letter (2026-10-07)

The same player came back with questions, and another asked how to get a Divine Nascent Soul.

- **Runes** were working (each adds 8% to everything the item in its slot gives, and stays with the
  slot) but nothing said so: the equipped item's numbers left them out. They are counted in now,
  and the rune control says what each rune adds and what the slot's total is.
- **Real time or game time.** A small clock (`RealClock`) marks the countdowns that run on the wall
  clock rather than the world's days: secret realms, the world boss, opportunities fading, the daily
  reset.
- **Gu** said it opened on "Find the Gu inheritance", which is nothing in the game. It opens at
  Beast Taming level 5, and now says so.
- **The Qilin Cub's egg** came only from the guardians of two secret realms sealed to anyone past
  Nascent Soul, so a player beyond them could never have it. The Sunken Sutra Library's guardian has
  it now, and so (rarely) does the Salt Qilin. The Codex says where every egg comes from
  (`sourcesOf`).
- **Breakthrough grades.** The breakthrough panel now shows, for Foundation, Golden Core and Nascent
  Soul, the grade you would likely get if you broke through now, the best with luck, and what decides
  it (`gradeOutlook`).

## A third letter: pills, karma, rivals, dungeons (2026-10-09)

The same player, on four things.

- **Breakthrough pills came too late.** Each realm's own pill sat at the very top of the Alchemy cap
  for the realm before it (Foundation at 35, the Qi Refining cap), so a player who brewed only what
  they needed reached the breakthrough first. Each is now about seven levels lower: Foundation 28,
  Golden Core 42, Soul Condensation 57, Spirit Severing 70, Void Crossing 82. While you hold none,
  the breakthrough panel names the pill, what it adds and the Alchemy level that brews it
  (`RealmPillHint`).
- **Karma.** It runs from −100 to +100, but Righteous Path and Demonic Path asked for ±500, which
  nothing could reach. They ask for ±100 now. Story choices added karma without the clamp; they go
  through `addKarma` now.
- **Rivals who all hate you.** Every win on the stele cost −8 relation, even a friendly bout, and
  gifts to a rival were only allowed once they were already Friendly. Now:
  - a friendly bout gives **+3** (`FRIENDLY_BOUT_RELATION`) whether you win or lose;
  - winning a stone wager **they** cut into the stele costs nothing (one you demand still costs −8);
  - any rival takes a **peace offering** once a day from their card on the Martial Stage: +3, +5 if
    they love it, nothing if they dislike it. It mends the rivalry and adds no affinity. Once they are
    Friendly, rivals you could court take gifts on the Companions page as before; the others keep
    taking them on the stage, where they count as affinity too (`giftOnStage`).
- **Dungeons ended at Nascent Soul.** Seven more, one every two realms, each in the region its
  monsters already walk. Entry is about seven of that realm's kills, the chest ten to seventeen. A
  dungeon whose boss is more than two realms above you stays off the list
  (`DUNGEON_SHOWN_AHEAD`), with a line saying more lie deeper.

| Dungeon | Region | Boss realm | Entry | First clear |
|---|---|---|---|---|
| Tower of the Last Bell | Sundered Monastery | Spirit Severing | 80,000 | Dao Seed of Sword |
| The Unwritten Library | Void Margin | Body Integration | 1.4 M | Dao Seed of Strength |
| Hall of the Fallen Ascenders | Ascension Gate | Earth Immortal | 20 M | Dao Seed of Fire |
| The Jade Tribunal | Jade Court | True Immortal | 300 M | Dao Seed of Earth |
| Arena of the Undefeated | Golden Wastes | Immortal Lord | 4.3 B | Dao Seed of Lightning |
| The Ageless Palace | Throne of Ages | Immortal Emperor | 62 B | Dao Seed of Metal |
| Beneath the World Tree | The Origin | Dao Ancestor | 1 T | 2 Heaven-Defying Spirit Fruit |

With the balance bot's kit (realm gear, no arts), each falls at the boss's own realm in 30 to 60
minutes and beats a player one realm below.

- **The stone counter** on the World page showed fractions while formations drew their upkeep, so it
  shook. Stones are whole numbers everywhere they are shown now, and the World page says what the
  formations cost an hour.

## A town keeps the day (2026-10-09)

Roadmap stage 1, "towns keep a day". Every person in `peopleFor` may carry `hours` (game hours,
from-to, past midnight allowed; `presentAt`), and `PeopleScene` follows the game clock:

- **Townsfolk:** the elders 7-19, the porters 5-20, the market's customers 8-18, the rest from about
  6:30 to between 20 and 22. In a town or a city the first walker is out all night.
- **The noon crowd:** one walker in a village, two in a town, four in a city, down the middle of the
  street (and across a city's), out 9:30/10 to 14:30/15:30. So the town is fullest at midday.
- **Disciples** drill 5-21; one keeps the night watch, standing (`drillsAt`).
- **Always there:** the cast, the keepers and the gate guards, so meeting, trading and the venues
  never depend on the hour.
- **Nobody vanishes in front of you:** a person comes out or goes home only while you are more than
  `OUT_OF_SIGHT` (22 m) away; on arrival the hour decides outright.
- **Doors before passers-by** (`talkFirst`): at a door, F goes in rather than greeting a townsperson
  who is only walking past. Anyone standing there (a keeper, the market's customers) still comes first.

The lanterns were already lit after dark (`sky.ts`). The beasts already roam their grounds
(`herd.ts`). The walking tests open at ten in the morning with no time away (`e2e/walking.ts`),
since the test save otherwise lands at midnight after its day of catch-up.

## Riding a tamed beast (2026-10-09)

Roadmap stage 1, the last of it. `src/world3d/riding.ts`, pure:

- **Which beasts:** the big ones (`BeastSpeciesDef.mount`): the qilin, the iron-shell tortoise, the
  thunder roc, the vermilion phoenix and the azure dragon. Each says how tall it is drawn while ridden
  and how far up that height you sit. The first such beast out with you is the one you ride
  (`mountFor`), and only once its model (`art/models/beasts/<species>.glb`) has shipped: a rider on a
  painted card would look like what it is. Until then R says why (`noMountReason`).
- **R** gets on and off (a Ride / Get down button on phones). In the saddle you go `RIDE_PACE` (1.8)
  times as fast, walking or running, and cannot jump. The camera rises with you.
- **A fight puts you down:** anything in the hunt chasing you, winding up or recovering beside you
  (`HuntField.threatened`), or a strike of your own. The walk says so.
- **Drawn:** the ridden beast goes under you at its riding size, moved by `beastPose` like the
  others; your model plays its idle with the legs posed astride in code (`ModelFigure`'s `seated`,
  on the Meshy rig's `LeftUpLeg`/`LeftLeg` bones), with the hips set on the seat. The drawn
  stand-in figure is only lifted.
- **The models** come from the owner's pictures (`art/model-refs/beasts/`, all twelve tamed beasts),
  made with Meshy and shipped without bones, as for the monsters: the beasts walking with you are
  models now, not cards. The qilin and the gold-thread gu came out facing sideways and were turned to
  face +z (`meshy_output/glbtools/turn.mjs`).
- **Sizes, against the walk's 2.35 m figure** (legs hanging about 0.8 m below the hips): the qilin
  3 m tall, seat at 0.55; the tortoise 1.8 m, on top of its shell; the roc 3.2 m, seat 0.62 (above
  its folded wings); the phoenix 3.2 m, seat 0.52; the dragon 2.8 m, seat 0.58. Each was checked
  with a rider from the side.
- **The world below's beasts and the Taotie** (2026-11-18, Meshy t2.5 + n1, 12,000 faces, from
  `art/model-refs/beasts/`): the nether hound, bone wyvern, blood jiao, bai ze, Taotie, lantern moth
  and yin-yang koi, each with its body plan (`bodyBend.ts`). The Taotie came out turned 45° and was
  turned back; it and the jiao (whose tail curls to one side) were moved so the rider sits on the
  back (`meshy_output/glbtools/shift.mjs`). Seats measured on the models: the hound 2 m tall, seat
  0.7 (it was 1.7 m at 0.95, which put you above its back); the wyvern 2.7 m, seat 0.72. The eight
  cast added with their portraits (Gu Wenshu to Lan Feiyu) are rigged models with Walk, Run and
  Stand, like the rest of the cast.

## The tribulation, in person (2026-10-09)

Roadmap stage 2. The breakthrough panel offers **⚡ Face it in person** beside the usual button when
the next realm has a tribulation, walking is on, the World page is open to you and you are not on
the road (`inPersonBlocker`). The breakthrough's own chance is rolled first, as ever; if it holds,
the storm gathers (`beginStorm`) and the walk opens under it. The idle way is unchanged.

The owner's three answers:

- **A graze, not a dodge.** Each bolt marks the ground first. Out from under the mark when it strikes,
  it is a graze, `GRAZE` (40%) weaker; under it, the same bolt as the idle storm (`boltDamage`,
  shared). Talismans burn and pills are swallowed as in the idle storm (at most three), one bolt at a
  time (`strikeStorm`).
- **Your companion takes one.** Their share of every bolt as before, and once a storm the bolt that
  would leave you below `COMPANION_SAVE_BELOW` (a quarter) of your vitality, whole.
- **No escaping heaven.** The storm is in the save (`GameState.storm`, version 29). Leave the walk
  (asked twice), close the game or reload, and the rest strikes in full (`finishStorm`): from Leave
  at once, or on the next load, with the verdict shown. The tribulation's scene replays only the
  bolts that struck after you left (`inPersonBolts`), then the heart demon and the verdict.

The marks (`src/world3d/storm.ts`, pure): the clouds gather for `GATHER_SEC`; a mark follows you, then
settles `settleFor(i)` before the strike, a little ahead of where you are going, so running straight
does not escape it and turning out of it does. Later bolts mark wider (`radiusFor`), warn shorter
(`warnFor`), settle later and rest less (`restFor`). Under the storm the walk shows the storm's own
vitality, has no doors or talk, and no riding; the sky turns to storm; the bolt and its light are
held to two flashes a second, and none with reduced motion.

Measured (realm gear and its healing, half the bolts' talismans, 200 storms each): Void Refinement
37% met head-on, 60% dodging every other bolt, 100% dodging all; Body Integration 0%, 0%, 20%. Skill
moves the middle of the odds; preparation still decides the later storms.

## Your sect, in person: the place (2026-10-10)

Roadmap stage 3, part one. The sect you founded is a place to walk: **🏯 Walk your sect** on the My
Sect page opens the walk on a mountain of its own (`OWN_SECT_REGION`, land `LAND.ownSect`), out of
the map: no roads out, nothing to hunt or gather, no teleportation array.

- **Built from its halls as they stand** (`ownSectSite` in `site.ts`, made fresh for each walk):
  the main hall at the back, bearing the sect's name, as does its gate; each hall on its plot
  (`HALL_PLOTS`): the Disciple and Alchemy Halls either side of the courtyard, the Scripture
  Pavilion's pagoda (a storey more for each level) and the Treasure Vault behind, the Guardian
  Formation's array inside the gate, the Spirit Vein's pool beside it. A hall not yet built is a
  marker stone with its name, and the place reads "(not yet built)"; one built says its level. The
  specialty stands in the middle (the sword, a cauldron, the bell, a stele, a shrine), and the
  colours are the sect's alignment's.
- **Its disciples at their duties** (`ownSectPeople` in `people.ts`): guards inside the gate,
  alchemists by the Alchemy Hall, gatherers walking the meadow before the gate, and those
  cultivating drilling in rows in the courtyard, each with a few lines for their sect master.
- **Through the main hall's door** is the sect's own page, which is where you came from.

To follow: the sect's disciples as people (stories and errands now; faces later, when the owner has
drawn them); then the players' sect ideas (named NPC elders, tournaments by rank, alliances and
wars) and the travelling merchants.

## Your sect, in person: raids at the gate (2026-10-10)

Roadmap stage 3, part two. A raid can be met at the gate in person (`systems/raid.ts`, the
raiders' movement `world3d/raiders.ts`, save version 31: `ownSect.raid`).

- **Seen on the road.** A raid that comes on the day it is now (not one caught up on after time
  away, and not while you are sealed in) is sighted rather than resolved: `IncomingRaid` holds who
  sent it (one of the six old sects), its strength (rolled then, swing included), how many come
  (`raidParty`: five against a Minor Sect, one more a tier, eight at most) and when it reaches the
  gate, a day later (four minutes). A banner on every page (`ui/RaidWarning.tsx`, only with walking
  on) says so, with the time left and the gate against the raid, and **Meet them at the gate**
  opens the walk of your sect. Unmet when it arrives, the gate meets it alone as before.
- **The fight.** Walking out to a sect with a raid on the road is meeting it: you come out of the
  gate facing down the road, the guards stand to arms, the gatherers come in behind them, and the
  party comes up the road two abreast, the elder leading it at the back. Near you, they turn on
  you, each to their own side, wind up and swing, and a swing you have stepped out of misses, as
  in the hunt. The rest reach the gate and fight the guards across it. The fight lasts at most
  `RAID_FIGHT_SEC` (five minutes).
- **Matched to you.** Raiders are measured against you as you stand (`raiderDef`): each takes
  about 15 seconds of your own strikes to cut down (the elder 35), and a blow that lands takes
  about 2.5% of your vitality (the elder's 5%). So the fight is a fight at every rank and for any
  build, a full party is two to four minutes of fighting, and several at once are worth stepping
  away from. What each carries is what a monster of your rank does: half of it for a disciple,
  twice it for the elder (experience and stones, no items).
- **You tip the balance.** Every raider cut down takes an equal share off the raid's strength
  (`raidLeft`). When the fight ends (all of them down, you driven off, you leave, or the time is
  up, even with the game closed) what is left meets the gate, which holds or breaks by the usual
  rule. All of them down always holds. Held with you there, every disciple gains 6 loyalty rather
  than 3, and the account says how many you cut down. Leaving mid-fight is asked once.

The target panel in every walk now sits under the corner map instead of beneath it, where the map
covered it.

## Your sect's disciples as people (2026-10-10)

Roadmap stage 3, part three, without the faces (those wait on the owner's portraits). The words are
`data/sectLife.ts`, the rules `systems/sectLife.ts`, run from the sect's day in `ownSect.ts`. Save
version 32: every sect disciple has `trait`, `story`, `away` and `bond`, and the sect a `request`.

- **A nature each** (`TRAITS`, eight), picked when they arrive (an old save's from their number):
  Diligent (cultivates a fifth faster), Brave, Steady-handed and Sharp-eyed (a quarter more on the
  gate, at the furnace, gathering), Shrewd (errands bring a quarter more), Cheerful (loyalty grows
  half again as fast), Proud (asks more, and minds the answer half again as much), Quiet (seldom
  asks). Shown on their card.
- **Their record** (`story`, the last six things): arriving, breakthroughs, raids (the guards who
  held the gate; everyone who saw you at it; everyone there the night it broke), a moment at their
  duty now and then (about one a disciple in fifty days), bonds, errands, what they asked and how
  you answered. On their card under "Their story", and in the walk: what happened in the last
  twelve days is what they tell you; otherwise their bond, their nature and their duty, one a day.
- **Bonds.** Now and then two disciples become sworn siblings or rivals; settling a quarrel in the
  yard makes rivals. Either way it is on both their cards and in what they say.
- **Requests.** About one every six days, when nobody is waiting on an answer, somebody asks
  something, shown at the top of the sect page (and a dot on My Sect):
  - a pill to break a bottleneck (once well into their realm; the pill for the realm they are
    breaking into): given, they break through at once (+15 loyalty);
  - beast cores of their tier for their duty: given, a third of a realm and +10;
  - a quarrel with another disciple: side with one (+10, the other -8), or settle it in the yard
    (+3 each, both a tenth of a realm along, and rivals);
  - leave to go home to a sick relative: granted, away four days and back with +15 and a few
    hundred stones of thanks; refused, -10.
  Refusing costs 5; left unanswered for eight days it is taken as no, costs 5 and is remembered.
- **Errands.** From their card, a disciple at the sect can be sent to hunt in any region you have
  been to that holds something they could face (four days: a few kills, more for a disciple worth
  more, rolled from those monsters' own drops), or to escort a caravan through a region with a town
  (three days, paid by their worth). What comes back waits with the sect's tribute. As many can be
  out at once as half the Disciple Hall's level, rounded up. Away, they are off their duty and off
  the gate, are not lost in a raid, and are not in the walk.

None of it is a better rate: an errand brings back about what the same disciple would at their
duty, and a request costs what it gives. It is there so a sect of thirty is thirty people.

## The old sects' heads and elders, and tournaments by rank (2026-10-10)

From the players' list, in Roadmap stage 3.

**Heads and elders** (`data/sectElders.ts`, `systems/elders.ts`). Each of the six old sects has a
head and two elders, eighteen people with names, titles, a line about each and their own things to
say. They stand against your own progress, as the rivals do: an elder half a realm ahead of you and
a head a realm ahead, never below a floor (Nascent Soul and Spirit Severing) and never above a
ceiling (Void Refinement and Great Ascension), so a young cultivator looks up at them and one who
keeps climbing passes them all. They are listed on each sect's card on the Sects page (folded under
"Its head and elders", with where each stands); they stand before their sect's main hall in the
walk from six in the morning to eight at night, to be talked to; every raid on your sect is led by
an elder of the sect that sent it, named in the warning and at the gate; and the Elder Tournament's
finalists are tested by one of their own sect's elders.

**Tournaments by rank** (`TOURNAMENTS` in `data/sects.ts`, `runTournament` in `systems/sect.ts`),
on the Martial Stage, replacing the one daily tournament:

| Tournament | Opens at | Held | Bouts | Each win pays |
| --- | --- | --- | --- | --- |
| Outer | any rank | every day (local date) | the 3 rivals nearest you | as before |
| Inner | Inner Disciple | every week (Monday) | the 4 nearest | twice that |
| Elder | Core Disciple | every month (the 1st) | the 4 nearest, then an elder of your sect | four times |

Winning every bout makes you champion: three times the contribution and a prize, from the treasury
at your rank (Outer), up to a rank above (Inner), or from the library, something you have not yet
learned, up to a rank above (Elder; the treasury if there is nothing left). Save version 32 adds
`sect.innerWeek` and `sect.elderMonth`.

## Alliances and wars (2026-10-10)

From the players' list, in Roadmap stage 3: your own sect's dealings with the six old sects
(`data/diplomacy.ts`, `systems/diplomacy.ts`, the **The Six Sects** tab on My Sect). Save version 33
adds `ownSect.relations`, one entry a sect, filled as needed.

- **Regard**, -100 to 100, from Sworn enemies through Hostile, Wary and Cordial to Friendly. It
  settles toward where the sects' natures put it (the same alignment as yours +20; righteous and
  demonic against each other -30; neutral 0; your karma a tenth, up to 20, liked by the righteous
  and disliked by the demonic) and drifts back there half a point a day, except in a war.
- **Moving it.** A gift, once a day to each sect, raises it 6 and costs 3,000 stones times the
  square of your sect's tier plus one. An envoy, a disciple's errand to a sect's own region (one you
  have walked), raises it 10 (a Shrewd disciple 12) after three days, and says which of its elders
  received them.
- **Alliance.** At 60 a sect will ally with you, two at most. An ally never raids you, and adds 15%
  of a raid's power to your gate against anyone else's. Below 30 it lapses; so an alliance across
  alignments, which drifts down of itself, has to be tended. Ending one costs 20 regard.
- **War**, one at a time, on anyone not allied: their regard drops at least to -40 and does not
  drift back; raids come a quarter oftener and six in ten are theirs. Every three days you can
  strike at them with your sect's might (as for veins) against a fortified sect's (a grade-4 vein's
  assault), odds between 10% and 85%: won, something from their treasury and ten times a raid's
  power in stones, to collect with the tribute; lost, every disciple -5 loyalty and the next raid
  two days sooner. Three wins and they sue for peace, paying thirty times a raid's power and left at
  -20. Or buy peace yourself (20,000 stones a tier), leaving them at -30.

## Travelling merchants (2026-10-10)

El's suggestion (`data/merchants.ts`, `systems/merchants.ts`, `ui/Merchants.tsx`). Three traders go
round the six towns: Old Hu's Menagerie Cart (beast eggs), Granny Shen the Pill Peddler (rare pills
and herbs, and the ascension pills of the high realms) and Master Lu's Array Wagon (formation discs,
forging tools and flames, Heaven's Mandate Talismans).

- **A timetable the world keeps.** Three days in a town, three on the road to the next on their
  round; each starts at a different point, so at any time about half of them are trading somewhere.
  Where they are comes from the world's clock alone. The World page's **Merchants** corner button
  lists each one: in which town and for how long, or where they are heading and when they arrive; a
  town's sheet says who is trading there.
- **Their goods.** Only things no market or sect sells (the test holds this). Each visit they lay
  out up to four lots from their goods that suit your realm (each good has a realm band), picked by
  the visit, so the same for the whole visit. Bought, a lot is gone until they come round again
  (save version 34 keeps `merchants`, what you bought on each one's current visit).
- **Buying** is in the town's market, while you stand in that town (the town sheet's Market, or the
  market's door in the walk). Prices are the auction's: worth times a markup (3 to 3.5) times 1.35 a
  realm, about what a lot closes at in the hall: the sure thing at the going rate, not a bargain.

## Combat moves (2026-10-10)

The owner's "3D moves for the world": the fight by hand in the walk and the hunt, with a body to it.

- **New moves on the player models.** Both player models carry seven fighting clips: Attack, Slash2
  and Slash3 (the three cuts of a combo: a right-hand slash, a left slash, a thrust), Heavy (a
  charged slash, for a burst), Cast (a charged spell cast, for an art), Dodge (a roll) and Flinch
  (a hit reaction). They were made once on Meshy (action ids 219, 97, 240, 242, 125, 158, 178, 21
  credits) on the disciple townsfolk rig, which shares the players' 24-bone skeleton, moved onto
  both models by bone name, trimmed to the busiest stretch of each move and kept in place (the walk
  moves the figure). Tools: `meshy_output/glbtools/trimmove.mjs`, `oneclip.mjs`, `addmoves.mjs`.
- **The moves** (`world3d/moves.ts`, kept by the walker): a strike within 1.2 seconds of the last
  is the next cut of the combo; K is the heavy blow; **L** (or **Roll** on a phone) is a roll of
  4.5 m the way you are pushing (or straight on), during which a blow lands on nothing, ready again
  after 1.1 s; a blow that lands makes you flinch, unless you are mid-roll or mid-heavy blow. Each
  move plays its clip once, fitted to its time (`playMove`); a model without the clips plays its
  one strike for all of them, and the stand-in figure swings its arm.
- **Arts by hand** (`castByHand` in `systems/hunt.ts`): **1 to 4** (or the column of buttons beside
  the others on a phone) cast the arts on your belt at what is in reach (a raider at your gate as
  well), or at nothing for an art that only heals or strengthens you. Qi, vitality and formation
  flags are paid as in the idle fight, mastery counts, its blows are rolled as the idle fight rolls
  them with the art's multiplier, hits, damage type and element, and a stunning art leaves its
  target dazed. The path's own resource (sword intent, blood qi, the element chain) is the idle
  fight's alone, so an art that spends it is cast for its plain multiplier. Each art waits its own
  cooldown (mastery counted). With heaven overhead, 1 and 2 are still the storm's.
- **The look** (`world3d/CombatFx.tsx`): a cut leaves an arc of qi ahead of you (the thrust a
  streak), a heavy blow an arc overhead and a ring along the ground, an art a column of light on
  its target and a ring at its feet, a blow that lands a burst of sparks, a roll a puff of dust; in
  your element's colour (the art's own, for an art), glowing and unlit. Nothing is drawn with
  reduced motion or effects off.

## Glow, and the sound of the walk (2026-10-10)

Step one of the owner's push for a better-looking, better-sounding game (the order: glow and fight
sounds; weather and the life of each region; grass and each region's own trees; monsters' moves;
then recorded ambience, which the owner approved alongside the first).

- **Glow** (`world3d/glow.ts`, drawn by `InkPass`): things that shine (the moves' arcs, rings,
  columns and sparks; the storm's bolts, marks and array; lanterns and lit windows; the motes over
  gathering spots and secrets) are drawn a second time, alone, into a half-size picture over the
  solid world's depth (so a lantern behind a hill stays behind it), blurred twice (a tight core and
  a wider halo) and added over the frame. Only what is marked shines, so the ink painting stays a
  painting. Off with the visual effects setting, and in the lighter drawing (which has no ink pass).
- **Fight sounds in the walk**: a cut (each of the combo's three at its own pitch), the heavy blow,
  a hit, a crit, a miss, a kill, an art (at its element's pitch, `ELEMENT_PITCH`), a roll, a blow
  taken.
- **Recorded sounds** (`audio/samples.ts`, files in `src/assets/sfx` with a `LICENSE.txt` naming
  each source, all CC0: Kenney's RPG Audio and Impact Sounds, eight loops from OpenGameArt): hits,
  heavy hits and blows taken are recordings; a blade's slice and a crit play a recording over the
  synthesised ring. Each plays one of its takes at random, a little higher or lower each time. A
  recording is fetched the first time it is wanted; until it arrives (or offline, since the service
  worker does not keep them), the synthesised sound plays. Ogg Vorbis, MP3 where the browser has
  no Ogg. These reach the battle screen as well, which plays the same sounds.
- **Footfalls** (`world3d/walkSound.ts`): every stride (1.7 m walking, 2.4 m running) on the
  ground underfoot: a pier's planks, a town's, a sect's or your own sect's paving, Frostpeak's snow,
  or grass. None in the saddle, in the air or mid-roll.
- **Ambience**: loops eased up and down as you move and as the day turns, under the sound effects'
  volume: open country (more by day), birdsong by day and crickets by night (not in the wastes,
  the battlefield, Soul Valley or the snow), wind (harder in Frostpeak, the wastes and the
  battlefield, and in a storm, snow or dust), rain in rain or a storm, a town's crowd louder toward
  its middle and thinner by night, water as you come within 40 m of it, and lava's crackle in the
  lava lands. They fade out when you leave the walk.

## The life of each region (2026-10-11)

Step two of the look: small living things round you as you walk (`world3d/life.ts` says which and
how many, `LifeScene.tsx` draws them in a box round the camera, as the weather is).

- **Fireflies** after dusk, thickening toward midnight, wandering low and pulsing slowly; more in
  the jungle. **Butterflies** on a fair day, flapping in lazy loops. **Blossom** drifting down in
  spring in the foothills and your own sect; **leaves** in autumn everywhere but the jungle.
  **Pollen** in the jungle by day. **Embers** rising wherever there is lava, day and night.
- Nothing that flies in rain or a storm (blossom and leaves still fall, thinner), and no butterflies
  in snow. The wastes, the battlefield, Soul Valley and Frostpeak have nothing but their own weather
  (and the wastes their embers).
- **Mist on the water**: soft patches lie over the open water nearest you, thickest between dusk and
  dawn and in a misty spell.
- Fireflies, embers and pollen shine (glow.ts); none of it is inked. Off with the visual effects
  setting; half as much in the lighter drawing (no water mist there); held still with reduced
  motion. Anything drifting within a few metres of the camera shrinks away so it never fills the
  screen.

## Each region's trees, and grass (2026-10-11)

Step three of the look. The owner approved about 135 credits of Meshy models (9 trees, smart
topology, 800 to 1,500 faces each; 140 spent, the willow made twice).

- **Trees** (`world3d/trees.ts`, models in `art/models/trees/`, shipped by `npm run art` with their
  paint at 512 px, about 1.1 MB for all nine): the foothills mix Huangshan pines, tall pines, plum
  blossom and a little bamboo; your sect the pines and the blossom; the coast the two pines; the
  marsh dead trees and weeping willows; Frostpeak snow-laden firs; Soul Valley dead trees; the jungle
  banyans and bamboo; the battlefield charred trunks and dead trees; and the Ember Wastes, which had
  no trees, a few charred trunks, never in the lava. Each tree is the same kind every visit (by where
  it stands). A model is stood on the middle of its foot, scaled to its height (`TREE_HEIGHT`), and
  its leaves drawn from both sides; the Huangshan pine's paint is warmed toward green (`TREE_TINT`).
  Crowned trees still dissolve out of the camera's way (the crown worked out from the model's size);
  bare wood never hides you. No hull of ink round a model (its leaves are thin): the ink pass
  outlines them. Until every model of a region has arrived, and in the lighter drawing, the trees
  are the shapes as before, in the same places. The frame time in the jungle with the models was
  within the machine's noise of the shapes'.
- **Grass** (`world3d/grass.ts`, `GrassScene.tsx`): tufts in a 52 m square that follows the figure,
  on a grid fixed to the world (a tuft leaving one side comes back on the other, so it never swims),
  shrinking away toward the edge, leaning in rolling gusts (harder in a storm, snow or dust). The
  colours come from the region's ground: darker at the root, lighter at the tip, golden-tipped in
  autumn, paler, thinner and shorter in winter. Thick and tall in the jungle, olive-and-tan reeds in
  the marsh (standing in the shallows), dry and sparse on the battlefield, thin in Soul Valley, none
  in Frostpeak or the wastes. Never on paving, planks, a road, in the water, on a gathering spot, a
  waystone or a landmark. Half as much in the lighter drawing; still under reduced motion; no ink.
- Jungle pollen thins in the rain.

## Page by page: titles, achievements and the guide (2026-10-12)

Roadmap stage 4 begins: titles (a player's suggestion), more achievements, and the guide arranged
by the game's pages; then each page in turn for its missing features and bugs.

- **Titles** (`data/titles.ts`): 47, each earned by an achievement (`TITLE_OF` in
  `data/achievements.ts`, one name or a man's and a woman's: Patriarch, Matriarch) and kept through
  rebirth with it. One is worn at a time (`player.title`, save version 36), chosen on the Character
  page; it shows under the name there, in a fight and on the Martial Stage's slab, and about one day
  in three someone in town who is not of the cast knows you by it (`titleLineFor` in
  `world3d/talk.ts`). The chronicle names the title an achievement earns. Honour only: no numbers.
- **Achievements**: 59 to 103. Every realm from Spirit Severing to Dao Ancestor (20 to 80 imprints,
  small beside a life's climb, `REALM_IMPRINTS`); a new category, Your Sect (founding, halls, a full
  hall, a disciple at Spirit Severing, reputation, raids held, raiders cut down, errands, two allies
  at once, a war won, disciples graduated, Grand Elder in an old sect); inner and elder tournament
  wins, duels, secret realms, hunts, arts by hand, bolts lived through in person, a Dao Heart settled
  to 95, heart demons overcome, merchants, and 60 achievements. Where the save holds it, what was
  already done counts; new counts begin now (`warsWon`, `alliancesSworn`, `merchantBuys`,
  `errandsDone`, `disciplesGraduated`).
- **The guide by page** (`src/wiki/byPage.tsx`): the wiki and the in-game Guide have a page for
  each group of the sidebar (Cultivation, Your Domain, Combat, Fortune, The World, Professions,
  Legacy) beside Getting started, Regions and the cast. Each page of the game has a section that
  opens with its own three lines from `data/unlocks.ts` (what it is, what opens it, what to do
  first), so they cannot fall behind, then how it works and its tables. Every page of the game
  has a Guide button in its header that opens its section (`OpenGuideContext`,
  `src/wiki/guideIndex.ts`). The Systems page is gone; `/wiki/systems/` redirects to Cultivation.
  Seclusion's section now has the third focus, settling the heart.

### The Cultivation page (2026-10-12)

The first page of the pass.

- **Time to the next level**: while meditating, a line under the base says about how long until the
  realm settles, the next level (its qi gathered and its base stabilised) or the breakthrough is
  ready, in whole laps at what a lap gives now (`timeToNext` in `systems/circulation.ts`); none while
  a blocked acupoint holds the route.
- **Use 5**: beside Consume for a pill held five or more; takes up to five in a row and stops before
  one would carry toxicity over its limit or once the body stops answering it (`usePills`).
- **Your Breakthroughs**: a fold with this life's last 12 attempts, newest first: the realm reached
  for, its chance, your age, how it went (through, failed at the threshold, struck down by heaven)
  and the grade it gave (`player.breakthroughLog`, save version 37).
- Fixes: the Guide Qi button answers a keyboard's Enter (it only heard a mouse press); a sealed
  realm says so instead of "a future milestone"; the lifespan warning is two sentences.

### Meridians, and auto-heal's toxicity (2026-10-12)

- **Auto-heal holds off over the toxicity limit** (a player found 1,600 pill toxicity "without
  using any pills": auto-heal took a healing pill every few blows, faster than toxicity falls, about
  72 an hour, and over the limit pills heal less, so it took more). Now, in a fight and in a secret
  realm, a pill that adds toxicity is held back while toxicity is over its limit, unless health is
  below 20% (`autoHealHolds`, `AUTO_HEAL_DESPERATE`), and the chronicle says so once a day
  (`autoHeal.heldDay`, save version 38). Food is never held. The Combat page's auto-heal says what
  each pill adds, and the Cultivation page says how toxicity falls and what adds to it.
- **Meridians**: each sealed minor acupoint says whether your route reaches it, offers to circulate a
  route you have that does, or names the first route that will and from which realm. An assault on
  a Heavenly Gate says how long its pressure takes to fill, meditating. Abandoning an assault asks
  first, since the pressure is lost.

### The eighty-two Daos (2026-10-12)

The owner's list replaced the eight Great Daos of the same day: 82 Daos in four kinds
(`data/daos.ts`, `DAO_CATEGORIES`).

- **Elemental** (18) and **Specialized** (24) open from the start and keep the first eight's bars
  and level gates. **Conceptual** (20) open at Spirit Severing, slower (60,000 insight for the first
  level, ×1.5 a level: about three hours at Spirit Severing). **Cosmological** (20) open at Earth
  Immortal, slowest (400,000, ×1.5). A kind not yet open takes no insight. The first eight keep their
  ids (Strength is now the Dao of Body Refinement); the day-old Dao of Life and Death became the Dao
  of Life (save version 40).
- **Fed by what they are about** (`feedDaos`, shared among those open): a kill feeds its path's
  weapon Dao (Jian the Sword, Dao the Saber, Qiang the Spear, Gun the Staff, Quan the Fist and Body
  Refinement, Soul, Poison and Gu, Formations) and Death; each profession its own craft's Dao and its
  elements; meditating feeds the manual's element, the region's (Frostpeak ice and snow, the wastes
  magma and sand, the marsh mist and rain, and so on, `REGION_DAOS`) and the hour's (day light, sun and
  yang; night darkness, moon and yin); deeds feed the rest (karma Karma, opportunities Fortune and
  Fate, star mansions the Stars and Constellations, seclusion Wisdom, a companion Emotion and Desire,
  heart demons Dreams, world bosses Destruction, perfect crafts Creation, Gu feeding Gu, tempering
  Body Refinement and Blood, sense the Soul, secret realms Origin and the Primordial, a breakthrough
  Heaven, travel Space and Freedom, bolts Heavenly Tribulation). Samsara comes a quarter faster to
  contemplation for every life lived. The rest grow by contemplation alone.
- **Any Dao counts** toward a realm's Dao requirement now, not only the eight.
- **Dao Mastery, gentler** (the steep formula gave +3,400% for all): from Earth Immortal, 1% for the
  first Dao at Unity, 0.05% more for each after (ten 12.3%, all 83 about 254%), and each kind mastered
  whole adds its own bonus (The Elements Answer You, The Concepts Laid Bare, Heaven and Earth in Your
  Palm, Ten Thousand Arts Mastered).
- **The page**: a tab per kind (begun / total, or sealed with what waits there), the begun Daos first.
  The fused Dao of water and fire is renamed the Dao of Water and Fire, beside the Cosmological Dao of
  Yin–Yang. All but the first eight wait on the owner's icons (`art/icons/dao-<id>.png`).

### The Dao page, and the Daos of the immortal realms (2026-10-12)

(The Great Daos and Mastery formula below were replaced the same day by the eighty-two Daos, above.)

The owner's design: "after hitting the immortal realms you must have comprehended your own Dao, and
after becoming an immortal the more Daos you master the stronger you are (3000 Daos)."

- **Your own Dao, asked by the immortal realms** (`ownDaoRequirement`): breaking into Earth
  Immortal needs your own Dao (one of the unique Daos, fused from two at Unity) at level 1, each realm
  after one level more, to level 9 for Dao Ancestor. Each level asked is already open in the realm
  below (`UNIQUE_LEVEL_REALM_REQ`). It stands in the breakthrough's requirements and on the Dao page.
- **The Great Daos** (`GREAT_DAO_ORDER`): eight more Daos (Space, Time, Karma, Life and Death, the
  Void, Illusion, Wind, Ice) open at Earth Immortal, each two bonuses a level. Contemplation alone
  feeds them (passive insight still goes to the eight), their levels open one realm at a time
  (`GREAT_LEVEL_REALM_REQ`, level 1 at Earth Immortal to level 9 at Dao Ancestor), and their bars are
  their own (`GREAT_BAR_BASE` 400,000 insight, ×1.5 a level): about half a day for the first level,
  a week for the ninth, three weeks for all nine at luck 50 before insight bonuses. Save version 39
  adds them to every save, not begun. Their icons are the owner's to paint
  (`art/icons/dao-<id>.png`); until then their emoji, and `artCoverage` lists them apart.
- **Dao Mastery** (`masteryModifierSource`): from Earth Immortal, every Dao at Unity (the eight, the
  Great Daos and your own) adds to attack, vitality and cultivation, each more than the last:
  n(n + 1)/2 %, so +1% for one, +6% for three, +153% for all seventeen. A panel on the Dao page.
- **The page**: contemplating a Dao that fills to its bottleneck, or clouds after a failed attempt,
  used to go on earning nothing until somebody noticed; now it returns to meditation, or moves on to
  the Dao chosen in "When the Dao you contemplate fills or clouds" (`daoNext`). The same for your
  own Dao. While contemplating, a card says how long until the bottleneck. The Dao your manual's
  element feeds as you meditate is marked. Dao Confusion reads as a time, not seconds.

### The Physique page: thirteen ranks of the body (2026-10-14)

- **The body that climbs** (the owner's list, `data/physiqueRanks.ts`, `systems/ascent.ts`): one
  physique, thirteen ranks: Mortal, Tempered, Spiritual, Earth, Heaven, King, Emperor, Saint,
  Immortal, Divine, Primordial, Chaos, Transcendent, four physiques to each (`player.physique`).
  Born Mortal, a quarter Tempered (`BORN_TEMPERED_CHANCE`); the old innate chance gives a Heaven
  body. The five innate bodies of `data/roots.ts` are the Heaven rank under their own ids and
  numbers (Nine Yang Divine Body is now the Nine Yang Physique, Frost Yin Body the Nine Yin
  Physique; Innate Sword Body, Myriad Poison Body and Spirit Pupil are heaven's only and never
  chosen). Rising a rank: choose one of its physiques that fits you (any one of its requirements:
  root, path, a Dao's level, a skill, tamed beasts, Daos at Unity, lives, or a body you have been;
  one of every rank needs nothing), temper your own body (`CORE_BODY` as the tempering focus;
  nothing spent, about 15 minutes for Tempered to 8 hours for Transcendent at the rank's realm),
  and pass the trial: the rank's realm (Qi Refining for Tempered up to Dao Ancestor), its chance
  (80% falling to 30%, with luck and Dao Heart) and its materials, spent either way. Failure keeps
  half the tempering and gives Tempering Backlash. Strength by rank against the Heaven rank
  (`mult`): ×0.1 to ×4, chances and speeds by its square root. A body born or awakened of heaven
  still counts as genius talent at the Heavenly Gates (`bornGenius`, from `ascent.history`). A
  tribulation's awakening and an inheritance's reshaping come only to a body below the Heaven rank.
- **Forged bodies past Grade 3**: Grades 4 to 6 (`HIGH_GRADE_REALMS`: Nascent Soul, Void Refinement,
  Earth Immortal), ×1.4, ×1.8, ×2.2 of full; twice the tempering each, twice the materials a
  session, and a trial that spends the later realms' materials. Fusing still asks Grade 3
  (`FUSE_GRADE`), and the fused body is as strong as the lesser half was graded (`fusedGrade`).
- **Time and supplies**: every body says about how long until its trial and how many sessions its
  materials cover, or what is missing.
- **Then temper** (`physique.next`): the body tempering moves on to when the one in hand is ready
  for its trial or out of materials.
- **The drain is real**: tempering no longer rests (resting outpaced the 6% a session, so "stops
  below 30%" never happened); below 30% it pauses, rests to 95% and goes on by itself
  (`action.resting`).
- **Awakening shown**: below the Heaven rank the page names the bodies your root could awaken at a
  tribulation, and the chance a bolt.
- **Achievements**: Heaven-Bodied, A Body Fit for a King, Immortal Flesh, Beyond the Body (the
  title Transcendent), Wholly Reforged (a forged body at Grade 6).
- **Catching up** (`CATCH_UP_SHARE`): a rank whose realm is already behind you takes a quarter of
  the tempering, spends no materials and cannot fail; you still choose its physique. A save from
  before the ranks, or a life that came to the body late, climbs back to its realm in an evening or
  two instead of being handed the ranks.
- **Save version 41**: the climb, the next body and the fused grade. Nobody is given ranks: an
  innate body stays (the Heaven rank), no body at all is a Mortal's, and catching up does the rest.

### The Cultivation page, again (2026-10-15)

- **Pills say what they do**: every pill on the page lists its qi, purity, stability, turbulence,
  healing, effect and how long, lifespan and cures, at your efficacy now, and its toxicity; a pill
  weakened by toxicity or resistance says how much (`ui/pillEffects.ts`). They were in a hover a
  phone never has. Breakthrough pills show the odds each adds.
- **Next breakthrough**: a fold before the last level with what the next realm asks (a Dao's level,
  your own Dao), its odds as things stand, the realm's pill and whether a storm waits.
- **The halo** (a player's ask): from Foundation a soft halo behind the meditating figure's head,
  brighter and wider each realm and with the body's rank, gold from the Heaven rank
  (`RisingHalo`); the immortal realms' crown of rings is unchanged.
- **Qi drawn in** while meditating: motes in the colours of your root's elements drift in to the
  dantian, more in the higher realms, quicker with a quicker lap (`QiMotes`). Off with visual
  effects off or motion reduced. Other activities get theirs on their own pages.
- **The cultivator's sheet moves to the Character page** (the owner's call): age and lifespan,
  Dao Heart, toxicity and its fall, and the time records (from the Almanac). The Cultivation page
  keeps only warnings: toxicity over its limit, a lifespan near its end. Active Effects shows only
  when something is active.
- **Fix**: screen effects drew over an open window (a burst's title across a dialog's text); they
  now sit under it.
- Kept, the owner's call: Levels 1-9 to Foundation, then Early to Peak.

### Seclusion (2026-10-16)

- **Insight is never lost** (`gainInsightSpilling`, systems/dao.ts): a term's insight went to your
  best Dao, usually the one full at its bottleneck, and insight a full Dao could not hold was lost
  outright, so a long term could pay nothing. Now it fills the chosen Dao and carries on to your
  best Dao that can still learn.
- **Choose the Dao** a term sealed for insight pays (`seclusion.daoId`), or leave it to your best.
- **What a term will give**: each term shows about how much qi its meditation brings at your rate
  now (`seclusionOutlook`), its insight, and the Dao Heart it settles to.
- **Seal again** (`seclusion.repeat`): the same term, focus and Dao sealed as soon as one ends, the
  report of the last still told.
- **Moments behind the door** (`MOMENTS`, data/seclusion.ts): one in a short term, up to four in ten
  years, spread through it. A vision (follow it: insight, 5% of a term's; let it pass: Dao Heart), a
  whisper (face it: Dao Heart and insight, or less Heart and turbulence, by how steady your heart is;
  keep breathing: nothing), a knock (open: two beast cores of your band; stay silent: calmer qi, a
  little Heart) and a tide of qi (draw it in: ten minutes' qi; let it steady you: stability).
  Unanswered by the next, or when the door opens, the safe choice is taken.
- The page no longer says cultivation "will never run faster" behind the door. Save version 45.

### What the finished pages ask for, checked (2026-10-16)

The owner asked for the pills for breaking meridians and the other resources of the finished pages to
be checked. An audit (`engine/resources.test.ts`, now a test) traced every material the body's ranks,
the forged bodies' grades, the abode's rooms and the Gu ask for to the first realm it can be hunted,
gathered, crafted, bought or bid for.

- **A gate pill for the Immortal Gates**: the Meridian Breaking (+10%) and Heaven-Gate Piercing (+15%)
  pills were all there were, both early. The Gate-Sundering Immortal Pill (+20%, stacks with both)
  is brewed at Alchemy 94 from Earth Immortal (bodhi leaf, tribulation lotus, immortal jade), and
  comes up at the auction from Earth Immortal.
- **The Immortal Gu** asked for beast cores a realm before any dropped (sixth-tier for True Immortal,
  seventh for Immortal Lord, eighth for Immortal Emperor) and Dao Fragments at Immortal Lord; they
  now eat and are refined from their own band's cores and Void Iron.
- **The Spirit Vein's levels 11 to 15** asked for Dao Fragments and eighth-tier cores at places that
  allow them realms earlier; each now asks what the place that first allows it can reach.
- Everything else from Nascent Soul up was in reach in time. Some early abode levels wait a realm for
  their materials, which is only a room built a little later. The new Daos still have no Dao fruit
  of their own (Max4); that waits for the Dao page's revisit.

### Gu Cultivation (2026-10-16)

Seven Gu in ranks 1 to 5, the last (the Fate Gu) around Nascent Soul; a Gu died twelve real minutes
after its food ran out, and nothing warned before.

- **Immortal Gu, ranks 6 to 9**, as in Reverend Insanity: the Blood Sea and Starfire (Earth
  Immortal), Wisdom and Spring Rebirth (True Immortal), Reverse Flow River and Thieving Heaven
  (Immortal Lord), Eternal Life and Primordial Aperture (Immortal Emperor); each asks its realm
  (`realmReq`) as well as Beast Taming, eats beast cores of its band, and costs a few hours of hunting.
  Shown from three realms before; their icons await the owner (`guAwaitingArt`).
- **Refining upward** (`refineUpward`, `GuInstance.grade`): a held Gu takes in its own stones (twice
  over) and materials again, up to twice; each time a rank heavier in the aperture, its ability half
  again as strong, one more eaten a day.
- **Killer moves** (`KILLER_MOVES`): nine sets of Gu held together and awake, each a named move on
  top of the Gu's own abilities; the page shows those within reach and which Gu each wants.
- **Dormant, not dead**: an unfed Gu gives nothing until fed and wakes when it is; it dies only after
  a whole real day unfed (`STARVE_DAYS` 360, `STARVING_POTENCY` 0). It used to die after three
  in-game days, twelve real minutes.
- **The food warning**: once a real hour or so, the chronicle says when any Gu has under an hour of
  food left; the page marks it. Food left is real time, and Gu sharing a food count it once
  (it was counted once for each, so two grass-eaters each showed three times their real time).
- Save version 44.

### Meridians, again (2026-10-16)

The page ended at Nascent Soul: four routes (the last at Core Formation), 24 acupoints all open by
then, and the eight gates. Thirteen realms had nothing to do here.

- **The Immortal Gates** (`IMMORTAL_GATES`, `tier: 'immortal'`): eight more, from Spirit Severing
  to Dao Ancestor (the Sea of Consciousness, the Void Pass, the Heaven-Pillar, the Immortal Bone, the
  Star-River Meridian, the Heavenly Eye, the Dao Heart Gate, the Gate of the Origin), each behind the
  one before and the first behind the Primordial Dantian Gate; pressure 20 to 32 times the realm's
  first level, chance 7% falling to 4% before talent. Shown from Nascent Soul.
- **Refining acupoints** (`REFINE_REALMS`, `gates.refined`, `gates.refining`): an open minor point
  refines through five ranks, opening at Spirit Severing, Void Refinement, Earth Immortal, Golden
  Immortal and Immortal Emperor. It takes 35% of each lap's qi while no gate is under assault, needs
  twice the opening realm's first level, never fails, and each rank adds the point's bonus again.
- **Three later routes**, which trade rather than outrun: the Heaven and Earth Circuit (Void
  Refinement), the Star River Orbit (Earth Immortal) and the Great Dao Circuit (Immortal Lord), qi
  ×2.35, ×2.45, ×2.6 against the Macrocosmic Orbit's ×2.2, steadier, calmer, and adding purity each
  lap (`RouteDef.purity`).
- **Tap the figure to guide qi** (LiamTromp: on a phone the button sat below the figure, so the pulse
  and the button could not be watched together), on the Cultivation and Meridians pages.
- Save version 43.

### The Foundation wall, and a stale bonus (2026-10-19)

The pacing guard ("never 45 minutes without something new") began failing when an unrelated change
cleared the modifier cache once a day. Two things were wrong.

- **Minor acupoints gave their bonus late** (systems/circulation.ts): opening one never cleared
  `Game.cache`, so its stability, insight and cultivation bonus waited for the next unrelated
  command. Now it clears at once. `modifierCache.test.ts` compares the cached totals with a fresh
  count every second of a new cultivator's first twenty minutes.
- **The Foundation wall was a slot machine.** With the bonus counted on time, the pacing bot (three
  roots, no pill) starts the Foundation breakthrough near 27%, and each failure cost 10 to 15
  minutes: the 20–50% of qi lost was rebuilt at half speed under a ten-minute Meridian Injury, which
  often outlasted the rebuild, so the next try lost 10% for injuries while the failure had added
  5%. Over thirty seeds, eleven went more than 45 minutes with nothing new, up to 109 minutes and
  ten tries. The report had passed on luck again (an Opportunity landing in the gap).
  - Foundation has its own steadying (`RealmDef.retry`): +25% a failed try, up to +75%, so the
    third or fourth try holds. Every other threshold keeps +5% to +25%.
  - The Foundation grade reads the chance without the earlier attempts
    (`BreakthroughPreview.steadied`), and so does the grade outlook on the Cultivation page:
    failing never buys a better foundation.
  - A failed breakthrough's Meridian Injury lasts five minutes (`BREAKTHROUGH_INJURY_SEC`), not
    ten. Later realms take hours a level, so this only matters at the early walls.
  - Over forty seeds, two still pass 45 minutes (46 and 53, three failures in a row); the median
    longest quiet stretch is 40 minutes. A Foundation pill still turns 27% into 57%.

### Getting around the game: the first three (2026-10-21)

The roadmap's list, in the owner's order. A shared way to open any page from anywhere
(`ui/go.ts`, `useGo`, provided by App) and where a thing comes from as a page (`sourcePageOf` in
systems/skills.ts: the profession that makes or gathers it, or Combat when a beast drops it).

- **Go there from a sect mission:** "Go to ..." on each unfinished mission on the Mission Board
  (Cultivation for cultivating, Combat for hunts and dungeons, where the item comes from for
  gathering and deliveries), only to a page you have opened.
- **Exact numbers:** a rounded number shows itself in full on hover (`ui/Num.tsx`) on the top bar's
  spirit stones, Storage Ring counts, market prices and what you own there, and mission rewards.
- **Missing materials:** try a recipe you are short for, and a button beside it goes straight to
  where the first missing material comes from ("Get Morning Dew Lotus: Herb Gathering"). Shown only
  after you try, not on every card you are short for, so a profession page stays readable.

### An easier Guide Qi on phones (2026-10-21)

The roadmap's phones item. Guiding qi is timed to the pulse reaching an acupoint, and on a phone:

- The button fired on a mouse event, which a tap only produces after its delay, so presses landed
  late: it now fires on the press itself (`onPointerDown`), as the figure already did.
- It sat below the route and pace controls, far from the figure: it is now first in its column, right
  under the figure, and the figure is held to under half the screen (`.bodymap` max-height 46vh
  below 640px), so the whole figure and the button are in view together.
- "Resonance!" or "Misstep" showed under the button, out of sight while tapping the figure: it now
  shows on the figure too (`.bodymap-feedback`).
- A tap reaches the game a beat later than a key: a touch has `TOUCH_GRACE` (0.05 of a step) more of
  the window either side of `RESONANCE_WINDOW` (0.12).
- "(Space)" is hidden on touch screens.

### Players' notes: insight that went nowhere, and a purse at the counter (2026-10-21)

- **Insight that went nowhere** (Max4: guidance and spars said they gave insight, and no Dao took
  it). Lessons fed your best Dao, and a Dao at Unity passed it to the best below Unity, which in the
  immortal realms is often full at a bottleneck its next realm has not opened: there it was dropped,
  while the message claimed it. Now `giveInsight` (guidance, spars, time with a companion, a meeting
  answered) spills to whatever Dao can still learn, then your own Dao, and when every Dao is full it
  says so ("break through on the Dao page") instead of naming insight it did not give.
- **A purse at the counter** (MJ58): the market, the kitchen, the teahouse and the travelling
  merchants show your purse and what you have spent there since you came in (`ui/Purse.tsx`). The
  auction already did; in the walk these open over the street, where the bar may not be in view.

### The Dao page, again: Dao Fruit and a queue (2026-10-20)

The owner's choices: three grades of Dao Fruit for any Dao, from secret realms, world bosses and
the auction; a queue of up to five Daos. Save version 62.

- **Dao Fruit** (`dao_fruit_lesser` +25%, `_greater` +45%, `_heavenly` +70%, any Dao). Tea and
  rubbings are sold only in the early realms and a Dao Seed knows one of eight Daos, so the later
  of eighty-two Daos ran short at their Dao Barriers. The grade by realm is `daoFruitFor` (Lesser to
  Spirit Severing, Greater from Void Refinement, Heavenly from Golden Immortal). Every secret realm from
  Core Formation's keeps one in its treasure chambers (weight 2), every world boss in its silver
  share and a grade higher in its gold (weight 1), and the auction lists each in its band.
- **A queue** (`daoQueue`, `DAO_QUEUE_MAX` 5, replacing the one `daoNext`): when the Dao you
  contemplate fills or clouds, the first in the queue that can still take insight begins
  (`nextInQueue`), so a night away contemplates several in turn. The old choice becomes the
  queue's first.

### Beast meat (2026-10-20)

A player asked whether combat was the only source of beast meat, and another's Gu nearly starved:
it was. Eleven beasts dropped it, no market stocked it (markets leave out what many recipes want,
and some twenty dishes and feeds use it), and nothing else made it. Now it is a staple on every
market's shelves (`STAPLES` in data/settlements.ts, at its plain price), and the Beast Garden's
herders bring it in beside the cores (`herding x (0.3 + 0.1 a level)` a day).

### Players' notes: treasures, masters and the Cosmological Daos (2026-10-20)

- **Attuned treasures are never food** (XjoeCZ fed his equipped treasure three times). The feed list
  leaves them out and says so, and `canDevour` refuses one: release it first. (The earlier fix
  marked the attuned copy and moved the eater into its slot; it was still one tap from the wrong one.)
- **Weak treasures feed a little** (XjoeCZ: low-ranked treasures had no use; the owner agreed). Food
  further beneath than `MAX_DEVOUR_RANK_GAP` is worth `WEAK_DEVOUR_WORTH` (0.1, any element) instead
  of being refused, up to the place just below the devour-only ones (`DEVOUR_ONLY_TOP`: the Heavenly
  Ranking's top four, the Immortal's top two). From rank 5 (Immortal rank 3) up, weak food is worth
  nothing (2026-12-21: rank 4 could be entered on scraps).
- **A master for every realm** (Max4 left his and found nobody would take him; nobody taught past
  Golden Immortal): the Sovereign of Cloud Crane Peak (Golden Immortal to Immortal King; a certain
  breakthrough, as the Mistress's) and the Ancestor Who Kept No Name (Immortal Emperor to Dao
  Ancestor; heaven's gentlest storm, as the One Who Came Back's). `FAVOUR_LIKE` in
  systems/favours.ts lets a favour work as an earlier master's does.
- **The Cosmological Daos reach Unity at Immortal Venerate** (Max4): their last two levels opened at
  Immortal Venerate and Dao Ancestor, so the set's +50% cultivation and +25% tribulation resistance
  arrived only after the last breakthrough. Now Immortal Emperor and Immortal Venerate.
- XjoeCZ also asked for a puppet that crafts talismans and formations: the Brush-Holding Puppet
  (Puppetry 44) already does, and the Myriad-Artisan (Puppetry 82) works every craft.

### Professions (2026-10-20)

The owner chose all four of the players' asks and one grade past Peak (and shared a brainstorm of
profession content from ChatGPT, kept as a reference; see the reply of that day for what the game
already has of it). Save version 61.

- **A grade past Peak** (the owner's promise): Heaven-Grade pills (x1.8, toxicity x0.45, sells for
  x5) and Mythic gear (x1.75, x6.5), at a quality score of 150 (`QUALITY_THRESHOLDS`). A crafter at
  the top (the best furnace or hammer and flame, a mastered recipe, the full level advantage) on a
  gentle fire reaches it about two times in three, on a steady fire one in three; with the
  tier below of tools, about one in six. Every pill and piece of graded gear has the variant, a
  pill cost can be paid with it (last), and five grades take five colours of the ramp. "Beyond
  Peak" (title Heaven-Handed) for the first one.
- **A bonus every level** (XjoeCZ; farming already did this, and keeps its own): crafting 0.2%
  faster a level, gathering 0.2% more chance a level of a double haul, alchemy and forging 0.05
  quality a level (`professionLevelBonus`); said under the level on each profession's page.
- **A quality cap** (Armyman654): "Make nothing better than" on the crafting setup
  (`crafting.qualityCap`, `cappedTier`), so what you make stacks.
- **Two at a time** (XjoeCZ: ways to work faster): a craft comprehended to 50 (about seven hours
  on that recipe) completes twice a cycle when there is enough for two (`madeTwoAtATime`).
  Comprehension 99 takes some nine hundred hours, so "fully comprehended" could never have been the
  mark. Gathering is not doubled this way; its level bonus is its own.

### The cast, and Master & Disciples (2026-10-19)

The owner's choices: a page for each person, their breakthroughs told; sparring with your master,
their tasks. Players asked for people who keep pace, break through on their own, a few geniuses
above their realm, and a page each with stats, beasts and gear; and (S3chultzz) for things to do
with a master that make the bond matter. Save version 60.

- **A page for each person** (`ui/PersonSheet.tsx`, "About ..." on companion, partner and rival
  cards): realm and stage, root, path, element, talent; what they carry (`systems/cast.ts`,
  `personGear`: the best shop or forged weapon of their path and robe at or below their realm,
  chosen by name so it does not change on a reload; never a sect's own gear) and a beast for the
  tamers and two in five of the rest (`personBeast`); the duel against you; affinity, relationship,
  duels won and lost, a vow or a broken one.
- **Breakthroughs told** (`tickCast`, once an in-game day): anyone you know who has reached a new
  realm since the last look is named in the chronicle. The first look is quiet.
- **Geniuses** (`data/cast.ts`): Lin Tian, Hei Yao and Yan Hongluan fight as if 0.4 of a realm past
  where they stand (`geniusEdge`, in `rivalStats` and `companionStats`), about three times the power
  of an ordinary cultivator as far along; near the top of a realm they can meet the next. Their place
  on the road is unchanged. (The slab's sorting test took 7 to 27 rounds over thirty seeds with them
  and 8 to 32 without; its twelve had passed on one seed's luck and is now thirty.)
- **Sparring** (`systems/masterBond.ts`): once an in-game day, a bout with your master, who fights
  as one 1.5 realms past the last realm they teach. Lost: a third of a piece of guidance in insight.
  Won: acknowledgement.
- **Tasks**: one in five days when none waits, eight days to do it: fetch six of a herb or ore of
  your band, put down eight of a beast of your realm or one below (kills after it was set), or go
  to a region you know. Done: favour, and guidance ready again at once. Left: taken back, no cost.
- **The trial**: five acknowledgements and three tasks, then a bout with nothing held back (a further
  0.4 realm). Won: you leave with their blessing, no karma or Dao Heart lost, and keep half of their
  bonus for this life (`lineage.lessons`, `partingLessonSources`), free to bow to a master for the
  road above. Leaving any other way still costs what it did.

### The Dao Companion (2026-10-19)

The owner's choices: their requests, and outings together. Once the vow was taken there was little
to do together but gifts, an afternoon a day and dual cultivation (El: "more to do with the people
you meet"). Save version 59. `data/companionAsks.ts`, `systems/companionAsks.ts`.

- **Requests.** About one in-game day in seven (`ASK_CHANCE_PER_DAY` 0.15), when nobody is already
  waiting, your Dao companion (twice as likely) or a close friend asks one of three things: a few of
  something they love, five of a beast of your realm or one below put down (only the kills after
  they asked count), or a meeting in a region you have been to. Six days to answer (`ASK_DAYS`):
  answered, +10 affinity (a rival's relationship mends with it) and, from your companion, bond; a
  meeting also gives insight. Refused or lapsed, -3 affinity.
- **Outings.** With a Dao companion, six in-game days in a region you have been to and can survive
  (`OUTING_DAYS`), then four at home before the next. You come home with the region's natives four
  times over, 220 bond, and four times in ten a moment told in the chronicle. Dual cultivation waits
  while you are away (`isDualCultivating`). The goods are small beside your own gathering; the bond
  is the point.

### A chance below nothing (2026-10-19)

The owner's screenshot: "Sneak past, -16%" on floor 21 of the Vault of the Jade Ledger. Sneaking
grew 3% harder a floor with no ceiling, past 100% on floor 20, so the deepest floors of the
longest realms could never be sneaked and the odds read negative. It now stops at 85%
(`sneakDifficulty`), and `luckCheckOdds` holds any difficulty between 0 and 1 so no luck check can
show a chance outside 0 to 100%. Every other chance in the engine was checked and already held
its bounds (`chances.test.ts`).

### Players' asks: banquets, disbanding, and the puppets in the ring (2026-10-19)

- **Banquets** (XjoeCZ: loyalty rose too slowly against a failed vein assault, "spending money
  for sect banquets"). Loyalty already drifts up 0.6 a day while the sect's name stands or your
  karma is good (`loyaltyRises`, now said on the Disciples tab), and down 0.4 otherwise. A banquet
  adds 10 to everyone at home, once in ten days, for two kills' worth at your realm per disciple,
  ten at the least (`holdBanquet`, `banquetCost`).
- **Disbanding** (El; the owner chose the price earlier: the halls lost and a season's wait). From
  the Halls tab, confirmed: what the sect has waiting is collected, the halls, grounds and
  disciples are lost, a held vein goes back to its sect, pacts and wars end but the old sects keep
  their regard, and `DISBAND_WAIT_DAYS` (90) must pass before founding again
  (`ownSect.disbandedDay`).
- **Puppets in the Storage Ring** (XjoeCZ could not find his). Puppets and eggs had no filter and
  showed only under All; both have one now. An installed puppet leaves the ring for the workshop.
- Save version 58.

### Peace terms, and the My Sect guide (2026-10-19)

- **Peace terms** (XjoeCZ asked to destroy a sect and absorb part of it; the owner chose terms).
  The six old sects are too much of the world to destroy. Beaten in a war (`WINS_FOR_PEACE`
  strikes), a sect sues for peace and waits on its card (`SectRelation.suing`) until you name the
  terms (`takeTerms`): their tribute in stones (what a won war paid before), two of their disciples
  (`TERMS_DISCIPLES`; trained in an old sect, at your realm less one within the sect's ceiling,
  loyalty 35 to 45, room in the Disciple Hall needed), or one spirit vein they hold
  (`veinOfferedBy`), yours to hold against reclamation like any other. No new war on them until
  the terms are named.
- **The My Sect guide** (XjoeCZ: "add informations on my sect in guide"). It now starts with
  getting started, a table of the duties, says plainly that your own crafting does not feed the
  sect, and covers the gate, promotion and peace terms.

### The Martial Stage (2026-10-19)

The owner's choices: standing pays, and a wider slab that opens in the Upper Lands. A place on the
slab earned nothing, there were no achievements for it, and a cultivator who had passed the six
rivals had nowhere left to climb. Save version 57.

- **Standing pays.** At the turn of each in-game month (thirty days, two real hours) your place
  pays a share of the duel wager at your realm (`wagerFor`, about seventy kills' worth): First
  Name half, Upper Cut a quarter, Middle Cut a tenth (`STELE_PURSE_SHARE`, `stelePurse`). How long
  you have held the First Name is kept (`stele.firstSince`, the stat `steleFirstDays`).
- **Achievements and titles**: First Name (stand first, title First Name), Unmoved (hold it a
  month, title Unmoved), One of the Ten and First Under Heaven (the Upper Slab, titles to match).
- **The Upper Slab** (`data/upperSlab.ts`, `systems/upperSlab.ts`, a tab on the Martial Stage
  from Spirit Severing). Thirty named cultivators of the immortal realms, each with a path, an
  element, a root and a talent, on the same road as the rivals (`referenceProgressAt`, and its
  reverse `referenceSecAt`): `ahead` is how far past Spirit Severing each stood the day the slab
  opened to you, from just below it to four and a half realms past, so the top names stay out of
  reach a long while and they keep climbing. Your name starts at the foot. Challenge any of the
  three names just above yours, three bouts a day, each name once; win and their place is yours.
  Every ten days the name below comes for your place, fought out whether you are there or not.
  Purses by band: First Under Heaven two wagers, the Ten one, the Twenty half, the rest a fifth.
- The Martial Stage remembers its tab, as the other pages do.

### Players' asks: toxicity, eating while tempering, and choosing what counts (2026-10-19)

- **The Body Cleansing Array** (XjoeCZ: toxicity over the limit took too long to fall, and Marrow
  Purge is rare). A formation at Formations 32 (jade flags, Morning Dew Lotus, Frost Orchid; 300
  stones an hour) with a new modifier, `toxicityDecayPct` +100: toxicity falls twice as fast
  (`toxicityDecayPerSec`). It takes a slot a gathering array would have, so it costs cultivation.
  The rate the Character and Cultivation pages quote follows it.
- **Eating while tempering** (XjoeCZ: clicking food every fifty seconds). The Physique page picks a
  food and a share of vitality (`physique.autoEat`); tempering eats one at the start of a session
  when below it, at most one a session. Food only, so a long tempering adds no toxicity; food too
  weak to keep up still ends in the usual rest.
- **Choosing which close friends count** (Aprix). Only three close friends' bonuses count. A friend
  card has "Count their bonus first" when you have more close friends than that
  (`companions.bonusPick`); the chosen count first, the closest fill any place left.
- **Choosing a domain's Dao** (Aprix). The Dao Domain took its shape from your best Dao. The
  Techniques page now picks any Dao at its first level or past it (`domainDao`); a lesser Dao
  makes a weaker domain, since it deepens with that Dao's level.
- Save version 56 adds the three choices, none made.

### Players' asks: a treasure eaten, a vow that would not move, the sect's gate (2026-10-19)

- **Devouring one of a pair** (XjoeCZ: "my treasure got devoured instead", twice, one kind). With
  two copies of a treasure the feed list named both alike, so the attuned copy could be fed to the
  other and its slot emptied. The feed list now says "the attuned one" and puts it last, and an
  eater that ate an attuned treasure takes its slot.
- **A rival companion's vow.** The vow asks a rival for relationship 70 as well as affinity, and
  only gifts and lost friendly bouts moved the relationship: a player at affinity 100 and
  relationship 34 found time together and an opportunity with her did nothing. Now every gain in a
  rival's affinity also mends the relationship by a third as much (`changeAffinity`, even when
  affinity is full; a gift keeps its own rule), and the vow line shows where it stands and what
  mends it.
- **The sect's gate** (deviantMAC). Newcomers can be refused: a gate on the Disciples tab
  (`ownSect.gateOpen`, save version 55). A newcomer sent home within seven in-game days
  (`NEWCOMER_DAYS`) costs nobody loyalty; expelling anyone longer settled still does.
- **Taking a sect disciple as your own** (deviantMAC). At loyalty 80 (`PROMOTE_LOYALTY`), at home,
  with room among your three and the realm to take disciples, a sect disciple leaves the register
  for your lineage with their name, talent and realm (below yours), a little closeness to start,
  and +2 loyalty to the rest.
- **Where an ingredient comes from** (Haru: how to get a Fireball Talisman, with every talisman
  marked "Missing Spirit Ink" and the ink's recipe two cards up). A missing ingredient that a
  recipe makes says so: "Make it first, on this page" or "It comes from Herb Gathering".
- **The way up** (El: where is the way to the upper realm). A realm before Spirit Severing, The
  World says a road climbs from the Fallen Battlefield to the Upper Lands, and when it opens.
- **The Moonshadow Wolf King** listed its beast core twice (an earlier fix for MJ58): one 40% drop.

### My Sect (2026-10-19)

The owner's choices: expand the grounds, disciples who keep up, and new halls that produce. A sect
stopped growing at five hall levels and Spirit Severing disciples, and its vault paid a mortal sum
to an immortal (Zacksterkills asked to expand it as the abode expands; XjoeCZ, for buildings that
produce). Save version 54 adds `ownSect.grounds`.

- **The grounds** (`MAX_GROUNDS` 5, `groundsCost`): stones only, 2,000 x 4^realm x 3^done, so it is
  a sink however late you come to it. Each expansion lets every hall rise a level higher
  (`hallCap`), houses two more disciples (`discipleCap`), and lets disciples climb a realm further
  (`discipleRealmCap`: Spirit Severing plus the grounds, never past you). Hall levels past five
  cost 4^(realm - 4) times more, as a mortal price for an immortal's hall was no price.
- **The sect's band** (`SECT_BANDS`, `sectRealm`): its strongest disciple's realm, no higher than
  yours, from 0, 4, 7, 10 and 13. Herbs, ores, a core, eggs and an Ascension Pill of the band;
  never the band's rare drop, which is hunted. The Alchemy Hall makes the band's pill (qi pills by
  the dozen when young; past that an Ascension Pill at most one day in five, since brewing one
  costs two hunted rare drops). The vault pays a third of a kill's worth of the sect's realm a level,
  a little more with each disciple to twenty, or the old sum when that is more.
- **Three new halls**, each worked by a duty: the Spirit Field (tending: herbs), the Beast Garden
  (herding: cores, and at most a 3% chance of an egg a day) and the Forge Hall (smithing: ore). A
  duty whose hall is not built says so in the picker.
- **Paced against your own hands.** You gather about 19 Purple Cloud Lingzhi in an in-game day. A
  middling sect (eight Void disciples tending, the field at level five) brings in about 5; a full
  sect on full grounds with every disciple tending, about 65. The first numbers tried gave the
  middling sect over 100 and would have made gathering, mining and the hunt for cores pointless. "The Mountain Complete" still counts the
  first six halls to level five (`FIRST_HALLS`).
- Disbanding the sect was offered and not picked (the owner's cost, if wanted: the halls are
  lost and a season's wait before founding again).

### The slab, the vault, and numbers that run on (2026-10-19)

The owner's screenshots: the Martial Stage's slab, a subdue failure, a devour line.

- **The slab keeps up** (systems/stele.ts): rivals fought only their direct neighbours and never
  across your name, two fights every ten days, so a Body Integration rival stood second above a Great
  Ascension player for good while Earth Immortals waited below. Now rivals next to each other fight
  across your name, about half the slab every ten days, and the two trade places: nobody else moves,
  so your place changes only through your own duels. Only a fight that crosses your place is told.
- **The vault, organised** (TreasuresPage): treasures waiting to be subdued first, as full cards;
  then the attuned, one line each with what they give and a Release; then the rest in closed folds
  by Ranking (Immortal, Heavenly, founders', refined), strongest first, each a line with Attune and
  its full card on request. The Attunement panel lists the slots with a Release each, in place of a
  picker per slot that listed every treasure held.
- **Numbers**: a failed subdue cost "222413.01864 vitality" (vitality regenerates in fractions);
  devour progress read "0.6000000000000001 / 3"; the manual's match read "×0.2393617021276596"; the
  Dao page's mastery step "5.099999999999994%". All rounded where shown. The console walk
  (e2e/clean.spec.ts) now also fails on any number shown with four or more decimals, on every page
  with every fold open.
- **Earlier attempts** (systems/cultivation.ts): a failed breakthrough adds 5% to the next try at
  the same threshold, to +25%, until it is passed (MJ58 at 28%; the pacing bot spent 77 minutes
  failing the Foundation threshold five times, and that report's 45-minute rule had been passing on
  a lucky encounter).

### Sects (2026-10-18)

The owner's choices: ranks past Nascent Soul, each sect's own gear as a set per band by rank, and the
sect's founding inheritance won through a trial like the Supreme Arts. Not this pass: a late
treasury of pills and materials. No save change.

- **Ranks** (data/sects.ts): Supreme Elder (Grade 8 · Body Integration, 350,000 total contribution),
  Sect Protector (Heaven Immortal, 750,000) and Sect Ancestor (Immortal Lord,
  realm 13, 1,300,000), with the sect bonus at ×3.4, ×3.8 and ×4.2 and stipends 7, 8 and 9. Each step
  asks about the effort the last did, since missions pay more the higher the realm. Achievements:
  Sect Ancestor, and Heir of the Founder.
- **Sect gear** (data/sectGear.ts): each sect's own set in four bands, Grand Elder's (realm 6),
  Supreme Elder's (9), Protector's (13) and Ancestor's (15), aligned with the forged tiers; a weapon
  in the sect's style (Azure Cloud sword, Hundred Pills fan, Myriad Beast whip, Heavenly Thunder
  staff, Nine Star spear, Blood Moon saber), a robe and a charm, at a Superior forging's strength
  with the sect's touch on every piece, and a set bonus in its specialty. 20K, 50K, 110K and 220K
  contribution a piece. No market, auction or forge carries it, and it is never graded. Worth what
  forged gear of its realm is at a counter, so contribution never becomes a fortune in stones. The
  robe and charm make the two-piece bonus on any path; the weapon completes the set. The treasury
  folds it by band under its own heading.
- **The founding inheritance** (data/supremeArts.ts, `sect`; data/treasures.ts, FOUNDER_TREASURES):
  one Immortal-grade art per sect, from Earth Immortal, open only to that sect's supreme elders and
  above. The usual trial (guardian, question, price), the price adding 150,000 contribution. Won, the
  art joins the Supreme slot and the founder's treasure comes with it, subdued and unranked, so
  neither Ranking moves. On the Sect page (The founder's inheritance) and on the Techniques page's
  Inheritances tab as a third group.

### A review pass with the tools (2026-10-18)

The owner asked for the code review, the security review, the ponytail audits and the design skills
to be run over the game.

- **Fixed (code review)**: a defence begun before closing the game was judged by the real clock on
  return, so the town fell though the fight would have held it; the catch-up now keeps a replayed
  clock (`Game.replayClock`) that invasions read. The leader's spoils roll through `rollLoot`, so luck
  and loot chance count. The World page turns to the map you arrive on. The gate road is drawn only
  once the Upper Lands are open. The auction says which hall holds the board before saying a town has
  none. The welcome-back card no longer claims a gate was held.
- **Fixed (found by the dead-code scan)**: `regionGatherBonus` was never called, so no region, mortal
  or upper, ever gave the native goods its card promised. Gathering now turns them up now and then.
- **Security**: no new surface; the saves' row level security, the timestamp trigger, the play stats
  grant, the keys and the import path were checked and need nothing.
- **Design (impeccable, redesign audit)**: the password meter grows by scale, the rare-drop burst
  eases out instead of bouncing, three raw colours became tokens, full-height screens use the
  dynamic viewport (`100dvh`) behind a `100vh` fallback, the page description lost its em dash, and
  links to the game carry a preview card (Open Graph).
- **Cleanup (ponytail-audit, safe-refactor)**: eighteen helpers nothing called were removed with
  their imports. Kept on purpose: the auctioneer's lines and the strangers' line (text, unwired),
  the art lookups (for art to come), unused tuning numbers, and `rollAuctionAmbush`, which shows the
  auction's "unwanted attention" is promised on the page but never happens. That needs a design.
- **ponytail-debt**: no `ponytail:` markers, and no TODO, FIXME or HACK anywhere.

### The World (2026-10-18)

The owner's choices: the Upper World on a second map by tab, invasions fought as waves on the Combat
page, and auction halls by place (XjoeCZ). Not this pass: El's curse from a higher realm. Save 53.

- **The Upper Lands** (data/upperMap.ts): the fourteen late regions, until now only Combat areas,
  on a map of their own, a tab on The World from Spirit Severing (or once you have stood up there).
  One road joins the maps, from the Fallen Battlefield to the Sundered Monastery, drawn running off
  each map's foot with a button onto the other. The road winds up the scroll realm by realm to the
  Unspoken Name, never crossing itself; each region asks for its band's first realm. Each yields one
  of its band's herbs or ores while you gather there, never the band's rare drop (a native turns up
  about once a minute, which would make a Dao Fragment worthless). Three towns: Gatewatch City at
  the Ascension Gate, the Jade Court Bazaar, and Kingsrest Lodge in the King's Hunting Ground, each
  with a market of the ordinary article and its region's herb, and an auction hall. A late kill pays
  far more than any band material's shelf price, so none is sold over a counter. Nobody walks the
  Upper Lands in 3D yet: Walk is off there, and a tribulation there is struck, not met in person.
  The travelling merchants keep to the mortal roads. Drawn in code until the owner paints a map.
- **Auction halls by place** (data/auction.ts, HOUSE_TASTES): the board opens in the hall you stand
  in, or the nearest by road, and is bid on there. Each hall draws what it favours four times as
  often: Cloudrest pills, herbs and teas; Cinderforge ore, materials and gear; Tidewatch treasures,
  eggs and rarities; Gatewatch breakthrough pills; the Jade Court robes, charms and arrays; Kingsrest
  eggs, beast cores and treasures. The page names the hall, its taste, and the hall the next board
  would open in.
- **Invasions** (data/invasions.ts, systems/invasion.ts): on real time, the first an hour or three
  after a player has been shown both the Combat page and The World, then one every eight to
  fourteen hours. A beast tide or a demon incursion comes to a town whose region is at or up to two
  realms below the highest you could reach. It stays three hours. On the Combat page a panel names
  the line (six of the region's creatures, weakest first, then its boss) and the leader's power
  against yours; "Go out to meet them" runs it as a dungeon, with no rest between. Held, the town
  pays three times what the line would drop in stones, and the leader's spoils twice over; lost,
  the town falls and its market, hall and every venue are shut for twelve hours. The World shows a
  banner and a red ring on the town; a fallen town is ringed too. A defeat at the gate does not lose
  the town while time is left. Achievements: Held the Gate (1) and Bulwark of the Towns (10).
- **Also**: the World page's and the auction hall's stones keep every digit below a trillion (a purchase
  must visibly change them) and take the short form above it, where a late purse ran off a phone.

### Players' asks: purity, the Daos, and the Foundation pill (2026-10-18)

- **Max purity, said** (Zacksterkills: "is there a different way to stack max purity early on?"):
  the purity bar reads "100.0 / 114 max", its fill is measured against the cap, and a line beneath
  names each part of the cap (the Yuzhen Pass +5, the Dao of Crystal +1 a level, a method such as
  the Jade River Circulation +3, less 5 a flaw) and what else could raise it.
- **Daos that keep their worth** (Zyrteq: the Dao of Earth's +2 Physique a level "is only effective
  at qi refining"): every Dao whose bonus is a flat combat stat (physique, qi shield, soul defence,
  evasion, accuracy, max vitality, max qi, qi regen, vitality regen) keeps its flat part, so nobody
  is weaker early, and gains a share of that stat a level (2% to 4%; vitality regen as 0.5% to
  0.75% of max vitality a minute), the unique Daos too. New modifier keys: physiquePct,
  qiShieldPct, soulDefensePct, accuracyPct, evasionPct, maxQiPct, qiRegenPct, hpRegenPct.
- **The Foundation pill's core** (MJ58, at the peak of Qi Refining with the herbs but no
  Second-Tier Beast Core, which only Foundation-realm beasts carried): the Moonshadow Wolf King
  (the Qi Refining boss) drops one 35% of the time and the Blackwind Python 6%. The breakthrough
  panel's pill line now lists what the brew asks for, what you still lack, and where each is found
  (the profession that gathers it, or what drops or sells it).

### Refining the Foundation and the Golden Core (2026-10-17)

The owner: "a method to upgrade the foundation and core grade. it should be hard to do though."
Chosen: refining then a trial; a failure costs the materials and a day's wait; both reach the top.
(data/dantianRefining.ts, systems/dantianRefining.ts, the Foundation and Core fold on the
Cultivation page; save 52.)

- **One grade at a time**: Foundation in four steps (Cracked to Heavenly Dao), Golden Core in nine
  (9th-Grade to Flawless). Each step asks for a realm (Foundation from Grade 3, Core from Core
  Formation, the last steps from Earth Immortal and True Immortal), hours of refining (1h to 16h
  for the Foundation, 1h to 24h for the Core), its band's materials (Earth Marrow for the
  Foundation, Golden Essence Ore for the Core, with the band's rare drop) and 300 × 5^realm stones.
- **Refining** takes the meditation slot (time off qi), keeps its progress when stopped, and is let
  go when the other part is chosen. Sealed in, it cannot be begun. It counts as meditating for
  encounters.
- **The trial**: the step's own odds (60% down to 12%), plus qi purity above 80 (0.4% a point),
  Dao Heart above 50 (0.3%), luck above 50 (0.2%), less 5% a flaw; capped per step (85% for the
  first, 50% and 45% for Heavenly and Flawless). Materials and stones are spent either way.
- **A failure**: the refining is lost, Dantian Backlash (−20% cultivation) for a day, and a day
  before either part can be refined again. The grade never drops.
- Refining the Foundation before the Core forms, or the Core before the Nascent Soul, raises what
  the next breakthrough is graded on.

### Soul cultivation and the body method (2026-10-17)

The plan below, built (data/soul.ts, systems/soul.ts, the **Soul** page; save 51). The owner kept
the nine names and chose the catalogue's Soul Arts as the soul methods.

- **The page**: under Cultivation after Seclusion, revealed at Nascent Soul. One page, the nine
  ranks beside the sense (they had a tab of their own, and Max4 found both halves empty).
- **Nurturing**: Wake the soul, then Nurture the soul, an action in the meditation slot (time on
  the soul is time off qi). Each rank has four stages; a stage of rank n needs 600·2^(n−1) soul
  force at 1 a second, times the strength's pace. At the peak the soul stops and meditation takes
  over. Seclusion has a soul focus once the soul has woken. It counts as meditating for encounters.
- **Strength sets pace and ceiling**: Frail ×0.6 to the fourth rank, Stable ×1 to the sixth,
  Radiant ×1.25 to the eighth, Divine ×1.5 to the Eternal Soul. **Mending** raises it one step
  (realms 5, 8 and 13 in `SOUL_MENDING`) for Soul Essence, other materials and stones.
- **Trials**: one before every rank past the first, a short scene with three answers that read Dao
  Heart, karma or luck, each showing whether you meet it. A rank needs the realm beside it. A fail
  shakes the soul for an hour (half pace, the trial waits), shorter than the plan's day so a
  wrong answer costs a sitting, not a day's play.
- **What it gives**: per rank, max vitality, heart demon and tribulation resistance; 30 spiritual
  sense a rank and 6 a stage; 4 Dao Imprints a rank at rebirth. A **soul method** (one of the ten
  Soul Arts once learned from its scroll) adds pace and a focus: war, craft, sight or the Dao.
- **The body method**: on the Physique page's Your body tab, one learned body refinement art (the
  ten `cat_quan_*` arts) held on any path, giving more as the body climbs its ranks and with the
  art's grade.
- **Spiritual sense moved to the Soul page** (the owner: "it should be the soul"): the panel (what
  it is made of, what it buys, tempering) left the Character page's Strength tab for Your soul.
- **The Almanac moved to the Character page** (the owner's call): a tab of its own (the calendar,
  today's fortune and luck, the daily tasks), and the sidebar dot for a task to claim moved from
  The World to Character. The map's corner keeps World Events, Merchants and Walk.
- **Qi regen** on the Strength tab read as a number of seconds ("2794005.0s"); it is qi a second.
- **Fix**: a Nascent Soul's strength added spiritual sense the wrong way round (a Frail soul four
  times a Divine one's). Divine now adds the most.
- **Not yet**: soul strikes in combat, soul herbs, soul jade and incense, and soul beasts. They wait
  for the pages they belong to.

### Players' asks: a lock, beast lore, and things that fit (2026-10-17)

- **A lock in the ring** (Aprix: similar names, and new scrolls, made it slow to be sure of not
  selling the wrong one; `state.locked`, save 50): Lock beside Mark as junk, by the plain id so every
  grade is held. A locked item is never junk (a known scroll included), the pedlar and the market's
  sell-all pass it by, the market's Sell is shut on it, and the auction will not take it. A 🔒 marks
  its slot.
- **Beast lore** (Aprix: fighting should teach as gathering does; data/beastLore.ts): from the kills
  of a kind the game has always counted, five steps from Familiar (10) to Its bane (5,000), taking
  4% to 20% off that beast's guard and 2% to 10% off its evasion, against you. Shown on its card with
  the kills to the next step.
- **Bars that fit** (El: "Health Bar and Qi, there's no fit the box"): a bar's numbers keep every
  digit below a million and take the short form above it (`fmtBar`): the top bar, the fight's bars,
  the tribulation and the world events. **Selects that fit**: a select never outgrows what holds it
  (a beast's food picker ran past its card). A scan of every page and tab at Golden Immortal
  numbers found nothing else that does.
- **A quieter Chronicle**: an art's own buff ending in a fight (the Dao Domain, a Supreme form, a
  stance) is no longer told; a pill's, a meal's and an injury's still are.
- **Fix**: a sect disciple without their story list (one built by hand, or carried from an older
  device) took the My Sect page down ("t.story is not iterable"); the load repair now gives every
  disciple their lists, and the page reads a missing one as empty.
- **Store screenshots** (`npm run shots`): eight new pictures; the script no longer deletes the itch
  theme and covers kept beside them, and the shared test save is written with its story read, so no
  scene opens over a test or a picture.

### Combat power that tells the truth, tabs, and nothing without a use (2026-10-16)

The owner's screenshot of the Martial Stage, and: "I have 2.3M against a 1.8M and I still lose."

- **Their power against you** (`powerAgainst`, systems/power.ts): your own row, the top bar and the
  monster cards showed your general combat power, but a rival's row showed the duel's own number
  (`matchupPower`), a different scale; and a monster card showed the monster's general number, which
  knows nothing of elements, realm pressure or a blow that goes round your guard. Every opponent is
  now shown as their power in this fight, on your scale: below yours, you are the favourite. Measured
  over 864 duels near your level, the general number put you 20% ahead in 11 you were losing (an
  element that overcomes yours, a soul or qi blow your guard does not meet); the duel number put you
  20% ahead in 417 and was wrong in none. Hunting is kinder than either, since your techniques and
  healing are not in them, so a monster card errs on the side of caution.
- **Buttons the width of their words**: a small button in a column card stretched to a thin bar
  across it ("Challenge", "Refine runes", "Unequip"); it is now as wide as its text.
- **Tabs, as the Treasures page has them** (`PageTabs`, `usePageTab`, remembered per page on the
  device): Character (You, Strength, Bonuses, Records), Techniques (Your belt, Inheritances, Paths
  and arts, Methods), Gu (What you hold, What you could refine), Physique (Your body, Forged bodies).
  The pages of the rest of the pass get theirs as they come.
- **Everything leads somewhere** (`resources.test.ts`): every material, herb, ore and wood that can
  be had is asked for by something. Marsh Toad Venom dropped and was sold all game and nothing used
  it; it now inks the Marsh Venom Needle Talisman (Talisman Crafting 12).

### Before The World: progress kept, and a calmer look (2026-10-16)

- **Progress kept** (`keepProgress.test.ts`): a well-advanced cultivator saved at version 45, before
  this session's lifespan, gear, encounter, treasure and inheritance changes, loads at 49 with every
  realm, stone, item, rune, Dao, technique, treasure, waiting encounter and achievement, plays an
  hour without error, and no long life wakes near the end of the new lifespans.
- **Calmer pages**: the Supreme slot and the Dao Domain share a row on Techniques, and the Domain's
  panel waits for Standard detail until you have a Dao to shape it; explanations on the newer panels
  moved to Standard (`detail-2`); bars carry short labels; the lifespan bar replaced the Character
  page's age row (a warning line appears near the end of a life); a set no longer repeats the realm
  its item already states; the Treasures page says one line instead of six empty slot pickers when
  nothing is subdued; em dashes left in older copy became commas and colons.
- **Numbers**: bonuses of 10,000 and more read in the game's short form (+285.0K Physique), and
  grown shield talismans round to whole numbers.
- **Fix**: an unfed Gu said it had gone dormant every in-game day, every four minutes for a real
  day, until the Chronicle held nothing else; it now says it once.

### Combat and Techniques (2026-10-16)

The owner's catalogue is in `docs/TECHNIQUES.md` with their decisions. Built from it, and from the
players' asks scheduled here:

- **One grade ladder** (data/grades.ts): Mortal, Spiritual, Earth, Heaven, King, Emperor, Saint,
  Immortal, Divine, Primordial, Chaos, Transcendent, for every technique and manual. Yellow became
  Mortal and Profound became Spiritual. Twelve grades share the palette's six rank colours in pairs,
  in order (palette.test.ts allows a ladder longer than the ramp to do that). The ladder's own arts
  take the grade of their rank. A sect's Scripture Pavilion shelves up to Heaven grade; above that,
  arts and methods are found.
- **Hand-written arts** (data/catalogueArts.ts): 119 of the catalogue's arts for all eleven paths
  (body refinement for the fist, soul arts for the soul, and the rest by name), Mortal to Primordial,
  each at its grade's realm with a path level well into that realm. Their numbers follow the
  ladder's curve ×1.15, and each does what its line says as near as a fight allows (a multi-strike,
  a cannot-miss, a stun, lifesteal, a stance, a guard, a heal, corrosion, suppression, a damage over
  time, venom, a detonation, an elemental chain). Scrolls fall from the bosses of their realm, a few
  to each boss at 6%.
- **Twelve cultivation methods** from the catalogue, mostly neutral (any root at ×1), from 1.4 at
  Mortal to 3.1 at Chaos, never past the Five Elements Primordial Sutra's 3.6: a choice of what to
  grow beside qi, not a way past the realm.
- **Supreme Inheritance Arts and the Nine Sages** (data/supremeArts.ts, systems/supreme.ts; save
  49): thirty supreme arts and nine Sage Arts (the owner kept all nine), each with a trial of three
  steps: **the guardian**, a duel against a projection of yourself as you would be on first reaching
  the art's realm, ×1.05 and longer-lived by potential (a real fight at the art's realm, about 80% at
  its peak stage, won a realm later; a loss waits an hour); **the question**, a Dao Heart or a Dao
  level by potential; **the price**, stones and beast cores of its realm. Held in their own slot, on
  any path. Stages (5 for Saint grade up to 9 for Chaos and Transcendent; the Sages 9) open from
  mastery, a foe felled while held (a boss ten), each also asking a realm spread from the art's own
  to Dao Ancestor. Shapes in a fight: **incarnation** (copies strike beside each swing: the Three
  Pure Ones from one fragile copy to two, three selves in all), **arms** (a technique comes twice),
  **dharma** (a vast form every 45s), **seal** (each foe weakened as it appears), **rebirth** (a
  fatal blow turned aside), or **passive**. Each also gives shares while held.
- **The Dao Domain** (systems/domain.ts; El's ask): from Spirit Severing, a domain of your best Dao
  unfolds when a foe appears, for 15s + 2 a Dao level: +5% + 2 a level attack and the Dao's own
  shares ×1.5 a level, the foe 10% + 3 a level weaker and 10% + 2 easier to wound; then it gathers
  for 60s. Flat bonuses are left out so it never falls behind.
- **World bosses to Dao Ancestor**: eight more (Taotie to the Lingering Will of Pangu), at Kun's
  share of their realm's stats, paying twelve times the realm's own bosses. The boss you meet is
  the strongest at or below your realm; it was clamped to Nascent Soul.
- **Talismans tab** on the Combat page (That Frozen Fire's ask): every talisman, its effect at your
  realm, how many you hold, which are belted, and what is working now with its time left.
- **Fixes**: shield talismans gave flat physique and shield, nothing by the late realms; they now
  grow from the realm they are made for (`statGrowth`, data/realms.ts, shared with treasures):
  Core Formation for the Golden Shield and the Peachwood Ward, Nascent Soul for the Tortoise-Shell,
  so the cheapest is never the best (measured from Body Tempering's base defence of 2, a +60 shield
  grew to sixty times a late realm's). The
  ladder's guard arts did the same, a few hundred physique at every rank against a Dao Ancestor's
  twenty billion defence; they are now a share of their rank's defence.
- **Not done**, as the owner decided: death in a fight (El), and the 49 unique and special arts,
  which wait for a Supporting Arts pass.

### Opportunities and Treasures (2026-10-16)

Both pages stopped near Nascent Soul: the newest encounter opened at Core Formation, the Ranking's
last treasures at Spirit Severing, flat treasure bonuses (+70 Qi shield) were worth nothing a few
realms on, uncapped soul defence made subduing a formality, and a late "random treasure" found
nothing once the Ranking was held. The owner chose all of the following.

- **Encounters for every realm** (data/lateOpportunities.ts): 21 new ones, Nascent Soul to Dao
  Ancestor, each band with its own (a night market of souls, a flying palace's wreck, a summons
  from the Heavenly Court, a king's folded domain, a thought the world never finished). Items are
  the band's own materials, never earlier than they can otherwise be had. The early encounters
  that are not about your rivals or companions step back to a tenth of their weight once you are
  more than four realms past them.
- **Encounters that come back** (`followUp`, `followUpOnly`, `opportunities.pending`): eight
  follow-ups, a day to three later, at the first encounter's realm, shaped by the choice: the
  senior you saved returns, the men who killed him come for his heir, the demon you freed, the
  village's shrine, the caravan's thanks or the bounty hunters, the palace's heir, the Court's
  displeasure. They wait for room in a full inbox. Fines never take more stones than you have.
- **The record** (`opportunities.record`): a Record tab with every encounter met, by the realm it
  opens at, and the choices made; the unmet are a count, and follow-ups show only once met.
- **The Immortal Ranking** (`tier: 'immortal'`, data/treasures.ts): sixteen treasures from Void
  Refinement to Dao Ancestor, every bonus a share; ranks 1 and 2 by devouring only. The two
  Rankings cannot devour each other. Finding favours treasures made for about your realm.
- **Treasures keep their worth** (`realmGrowth`): a treasure's flat combat bonuses grow with your
  realm by the stat they follow, keeping the share they were worth at their own realm.
- **Subduing stays an attempt** (`soulSubdueCap`): soul defence counts up to 150 + 25 a realm.
- **Slots**: a seventh at Earth Immortal, an eighth at Golden Immortal; the most a save can hold
  rose from 6 to 10, so spiritual sense's extra slots are no longer cut off at 6.
- **Treasure leads** (systems/treasureLeads.ts, `treasures.leads`): a rumour that a treasure lies
  in one of the three highest regions you can hunt; 60 kills there find it, wild. Some encounters
  give one; the Treasures page sells them (150 stones ×4 a realm). Three at once. Save 48.

### The Storage Ring (2026-10-16)

- **Equipment sets** (data/equipSets.ts, systems/equipSets.ts): every tier of gear is a set, a
  weapon of any of the seven styles, the robe and the charm of the same realm: Wandering Disciple,
  Azure Cloud, Ember and Thunder, Star and Sea, then one per forged tier (Soulforged to Origin).
  Two pieces give a bonus, all three a second on top; any grade counts. Bonuses are percentages,
  rising gently with the tier (max vitality, attack, and a theme: crit, speed, insight, lifespan).
  The realm-3 tier had no charm, so it gained the **Sea Sovereign Pearl** (forged at 62, or from the
  Abyssal Leviathan). Ember and Thunder carries no tribulation resistance: with it, Core Formation's
  tribulation on realm gear alone rose past the odds `tribulation.test.ts` holds.
- **Compare** (`compareEquip`): a selected piece shows what changes against what is worn, the
  slot's runes and sets counted, and whether it starts, completes or breaks a set.
- **Grades in one slot**: an item's grades share one slot in the ring, with a grade picker inside.
- **Gear per path** (`player.gearByPath`, save 47): equipping or unequipping remembers the gear for
  the active path; taking a path up again puts its gear back on, piece by piece, where it is still
  in the ring and the realm allows it.
- **Several at once**: pills whose effects add up (qi, purity, stability, lifespan, root purity)
  can be taken 5, 10, or as many as toxicity allows; food can be eaten until full. Healing pills and
  buffs are left out, since they stop at full or only refresh.
- **Fix**: the forged mortal tiers sold below the realm-3 gear (a Soulforged Robe for 70 stones);
  they now climb from 5,200 to realm 9's 20,000.

### Soul cultivation, the plan (approved 2026-10-16, built 2026-10-17)

The owner's plan from Discord, made concrete. Approved as written on 2026-10-16: strength sets
pace and ceiling, Soul Nurturing takes the action slot, ranks end in a played trial, sense comes
from soul rank, and the soul carries across lives. The owner kept the nine names.

- **What it is**: a third cultivation beside qi and the body, opening when the Nascent Soul forms.
  Its own page, **Soul**, under Cultivation after Seclusion (an `UNLOCKS` entry, revealed at Nascent
  Soul).
- **Talent decides how far, not whether** (El's point, softened): the Nascent Soul's strength
  (Frail, Stable, Radiant, Divine, already graded at that breakthrough) sets the soul's pace and how
  high it may climb before it must be mended. A Frail soul can still cultivate, slowly, and mending
  it is a long goal of its own (soul-nourishing herbs, a soul trial). Nobody is locked out of a
  page they reached.
- **Ranks like qi**: nine soul ranks, each with stages: Awakened Soul, Condensed Soul, Soul Lamp,
  Divine Soul, Primordial Spirit, Yang Spirit, Immortal Soul, Dao Soul, Eternal Soul. A rank needs
  the realm beside it (the soul cannot outrun the body by more than one realm).
- **How it is cultivated**: **Soul Nurturing**, an action like meditation that draws soul force
  instead of qi. It takes the action slot, so time spent on the soul is time not spent on qi: a
  choice, not a free second bar. Seclusion gets a soul focus beside qi and insight.
- **Soul trials, not rolls**: each rank ends in a trial in the Sea of Consciousness, a short
  played scene (a heart demon wearing someone you know, a memory to let go of, a voice to refuse)
  with choices that read your karma and Dao Heart. Lose and the soul is shaken for a day, nothing
  worse.
- **Soul techniques**: one soul manual at a time, found or bought like qi manuals, choosing what
  the soul is for: war (the Soul path's damage and suppression), craft (pill and forging quality,
  formation strength), sight (opportunities, treasure slots, ambush), or the Dao (insight). Each
  manual teaches arts as its ranks open: a few active (soul strikes for combat), most passive.
- **Spiritual Sense joins it** (LiamTromp: tempering with stones is "bland"): sense comes from soul
  rank first. Tempering stays as a small top-up, and every point already tempered is kept.
- **The soul outlives the body**: at rebirth a part of soul rank carries over as imprints, so the
  third cultivation is the one that reaches across lives.
- **Tied to the rest**: soul-nourishing herbs to grow, soul jade to mine, soul-calming incense to
  brew; soul beasts in the late regions that only soul damage hurts well.

### The Character page: lifespan and titles (2026-10-16)

- **Lifespans matter all game** (data/realms.ts): about a hundred years a realm, 80 at Qi
  Condensation to 1,900 at the last, not millions. You age a year a real day, so a realm's span is
  about three months of play. The big late lifespan bonuses (physiques, Gu, the Immortal Bone gate)
  were scaled to match, and physique lifespan grows by the square root of its rank. Save 46 tops a
  life up so nobody is left with fewer than thirty years when the new spans arrive.
- **Burning lifespan** (data/lifespan.ts, `burnLife` in systems/legacy.ts): spend 10 or 25 years
  for good on a burst: twice the cultivation for an hour, strength for half an hour, an easier
  breakthrough or tribulation for two hours. Burning again refreshes the burst; it never takes you
  within ten years of the end. The Character page shows a lifespan bar with the years left.
- **Title colours** (`titleTier`, data/titles.ts; ui/TitleTag.tsx): a title takes the colour of its
  rarity, by the imprints of its deed: plain, jade (6+), violet (10+), gold (15+). Gold glows slowly
  with a halo, never by changing the text colour, so contrast holds; reduced motion stops it.

### The Cave Abode (2026-10-15)

The abode ended at Nascent Soul: its last place was the Void-Touched Grotto, rooms stopped at level
5, and an immortal had nothing to build and nowhere to go.

- **Places to the end**: the Floating Spirit Isle (Void Refinement), the Immortal Cloud Palace
  (Earth Immortal), the Star River Hollow (Golden Immortal) and the Grotto of the First Qi
  (Immortal Emperor); qi ×1.9 to ×2.4, rooms to level 6, 7, 8 and 10. Each costs a few hours of hunting at
  its realm.
- **Rooms to level 10** (the Spirit Vein to 15). Past level 5 (10 for the Vein) each level costs six
  times the stones again (`HIGH_LEVEL_STONE_MULT`); the Vein's levels 11 to 15 ask the immortal
  materials.
- **Widen the grounds** (Zacksterkills: hundreds of millions of stones and nothing to spend them
  on): stones only, from a million, ten times more each time, five at most; each lets every room go
  a level past what the place allows, the Vein two (`expansionCost`, `abode.expansions`).
- **New rooms**: the Tempering Pool (+8% tempering a level, `temperingPct`), the Spirit Spring (+2%
  vitality, +4 regeneration a level) and the Guardian Array.
- **Raids** (S3chultzz): from Foundation Establishment, once you have left the first hollow, every
  five to nine hours raiders (rogue, beast or demonic cultivators) are sighted twenty minutes out.
  The door holds by chance: 20%, +7% a Guardian Array level, + up to 25% for a personal disciple
  on guard (less the further below your realm, nothing while at your side), 95% at most. Turned back,
  they leave beast cores of your band. Those who get in stay an hour; go home and face their leader
  once, by the duel's rules (rivals.ts, odds shown first); win and they leave more cores, lose or let
  them be and they take 3% of your stones and a tenth of two stacks of materials: never a room. A
  life carried over by Soul-Bound Abode keeps its places, rooms and grounds, not its raid or guard.
- **Crafting puppets**: the Furnace-Tending (alchemy, cuisine), Anvil-Striking (forging, puppetry),
  Brush-Holding (talismans, formations, beast feed) and Myriad-Artisan (every craft, faster) work a
  recipe from your storage ring, wait when it runs out, and always make the lowest grade.
- Save version 42.

### The auction house past Great Ascension (2026-10-15)

A player saw "the exact same 6 items" twenty auctions running: the lot list ended at Great
Ascension (2 lots there, 4 at Void Refinement, 8 at Spirit Severing, none at all from Earth
Immortal). Every realm now has twelve or more: the immortal materials and beast cores of each band,
each band's ascension pills, robes and charms, tribulation, longevity, insight and peach pills,
formation discs, the Azure Dragon egg, mid-ranked treasures carried later, a few early pills, and
each realm's own breakthrough pill at the realm that reaches for it (`economy.test.ts` holds the
count). An item lot's opening bid now climbs with how far into its own band you are, not with every
realm since the first, which priced a late band's goods at a hundred times their worth.

### Players' asks, by page (2026-10-14)

The schedule for the rest of the pass: what players asked for, under the page where it will be
done, in sidebar order. Each is weighed when its page comes up, not promised as written.

- **Character** (done 2026-10-16): a title with its own colour and a little motion (a player's list). Lifespan
  that matters (LiamTromp: 1,000 years is easy, so a year away is felt by nobody): age faster
  with more ways to lengthen a life, and **burning lifespan** for a burst of power or cultivation,
  to be used carefully; or a line at each realm saying how long it lets you live.
- **Cave Abode** (the owner has told players this is the next update): more to do once every room
  is built (S3chultzz, XjoeCZ, a player's list): more rooms and levels, kinds of abode; **the abode
  attacked**, defended by you and your disciples; a disciple set to guard it, and you called home if
  they fall; **crafting puppets** in the Puppet Workshop; **expanding the grounds** for stones, a
  cost that starts small and climbs into the millions, so every room can go a level higher
  (Zacksterkills: "sitting on hundreds of millions of spirit stones with not much to spend it on").
- **Storage Ring** (done 2026-10-16): equipment sets (a set's pieces worn together give more).
  Still to do, added 2026-10-16: **gear past +9 runes** (XjoeCZ: "you upgrade gear to +9 and then
  nothing more"), a new way to keep raising a piece; done with Artifact Forging under Professions
  unless the owner wants it sooner.
- **Combat** (done 2026-10-16, apart from death in a fight): **a talisman tab** (That Frozen Fire) showing every talisman's effect and the ones
  working for you now, in one place. **Death in a fight** (El): a fight lost to a beast could end a
  life, with a life-saving pill that works once every so many years and only up to its realm; to be
  weighed carefully, since an idle game runs fights while you are away.
- **Techniques** (done 2026-10-16): the owner's own plan: the Three Pure Ones' technique, the Eight Sages' and other
  unique ones. **A Domain** (El): a field you unfold that strengthens you and weakens the enemy.
- **The World**: monster and demon invasions, and enemies from the outer world. **Auction houses
  that differ by place** (XjoeCZ: every house sells the same lots): each town's house leans to its
  region's goods. **Trouble from a higher realm** (El): a curse that lowers stats, comprehension or
  cultivation speed, or takes a companion or disciple away, tied to a quest to lift it.
- **Sects**: gear only a sect's own shop sells; a sect's inheritance to be won.
  **My Sect**: disband your sect; expand the sect's grounds for stones so its halls go higher, as
  for the abode (Zacksterkills); **strategy** (XjoeCZ): buildings that produce resources, raising a
  force, and disciples sent on missions that bring resources home.
- **Dao Companion and the cast**: people who keep pace (a player's list): their strength not far
  behind yours, realms they break through themselves, constitutions, and a few geniuses above
  their realm; a page for each with full stats, their beasts and gear. More to do with the people
  you meet (El).
- **Master & Disciples**: more to do with your master and disciples than insight and a stat
  (S3chultzz): things to do together that make the bond matter.
- **Professions**: a setting to cap a pill's quality on purpose (Armyman654); ways to shorten
  crafting and gathering (XjoeCZ); **grades past Peak** for crafted and forged things (XjoeCZ, and
  the owner promised it); **a bonus for every level** of a profession, as farming's level and Herb
  Garden now give (XjoeCZ).
- **Legacy**: more to spend Dao Imprints on, now that there are 82 Daos (rockinroll39): past the
  insight cap, or more than one at once.
- **Supporting Arts** (the owner, 2026-10-16): the catalogue's 49 unique and special arts
  (docs/TECHNIQUES.md, section 13), a few held beside a cultivator's main arts, placed with the pages
  they touch (cooking, painting, travel, the soul).
- **Settings**: the version and an update log in the menu (XjoeCZ). **Music** (El): the owner's
  own, or made for the game; never generated.
- **A day's schedule** (El): a queue of activities by real time, such as cultivate eight hours,
  then mine eight, then gather herbs, and repeat. Weigh where it lives (the Cultivation page's
  action bar or Settings) and that it must not make the game play itself.
- **Back on the Dao page**: a queue of Daos to contemplate overnight, breakthroughs left for the
  morning (rockinroll39); Dao fruit for every Dao in two or three grades instead of one per Dao
  (Max4: the new Daos' breakthrough odds are low and have no fruit).
- **Back on the Cultivation page**: outfits for the meditating figure (art the owner draws; the
  halo is done). **On phones the Guide Qi button is hard to use** (LiamTromp): the button sits below
  the figure, so the pulse and the button cannot be seen together; tapping the figure itself should
  guide qi, or the button should stay in view.
- **Soul cultivation** (the owner's plan, said on Discord 2026-10-15): a third cultivation beside
  qi and the body, opening at Nascent Soul, cultivated like qi with ranks, choosing among soul
  techniques; combat much the same. LiamTromp finds soul cultivation today "a bit bland with just
  buying upgrades with spirit stones" (Spiritual Sense on the Character page). El suggests talent
  should decide who can open it, the soul being the hardest of the three.
- **After the page pass**: online multiplayer (the owner told players it comes once every page is
  done; the roadmap's Heavenly Ranking of real players). El's list for it: leaderboards by combat
  power, Daos completed and average profession level; an arena; team dungeons with bosses too hard
  alone; clans or alliances; room chat; bonds between players; an online auction for rare skills,
  gear and eggs.
- **Across the game** (a player's "technical points for each function ready to be improved"): read
  as a mark on a page when something on it can be improved right now; ask if that is not it.

### Players' asks before the Physique page (2026-10-14)

From the Discord, before the pass goes on:

- **Seclusion keeps you meditating** (a player "can't cultivate while in seclusion"): sealing in, or
  facing the wall, puts you into meditation with the term's multiplier, so a new realm settles and a
  full level steadies behind the door; it used to stop all action and leave the idle trickle.
- **Cloud saves are never written over by another device** (a player lost progress three times; a
  second said a device "thinks I have been mining for 15 hours"): see Accounts & cloud saves.
- **Ready Daos first**: on the Dao page a Dao at its bottleneck comes first in its kind, and the
  kind's tab says how many are ready.
- **The market in kinds**: Buy and Sell have the auction's kinds as tabs (`ui/itemGroups.ts`) and an
  order: price low to high (the default to buy), high to low, name, or for selling the worth of the
  stack.
- **A pedlar**: junk sells from the storage ring anywhere (not behind a sealed door) for half what a
  market pays (`PEDLAR_SHARE`, `sellJunkToPedlar`); the market still sells it all in full.
- **Farming**: every crop's harvest doubled (Flame Heart Lily gave 3 to 5 for half an hour; gathering
  it gives one every 5.5 s), and the Herb Garden adds +15% harvest per level (`farmingYieldPct`) as
  well as its speed.
- **For their pages** (the owner's call): more abode buildings and levels, crafting puppets, and
  ways to shorten crafting and gathering wait for the Cave Abode and the professions pages.

## A save that cannot be read is kept (2026-10-12)

A player on itch found their progress gone after an update. Saves from versions 23 to 27 still load
and migrate cleanly, so the likeliest cause is the browser losing the itch frame's storage. But the
game had a way to lose a save of its own: a save it could not read was treated as no save, a fresh
game began, and its first autosave wrote over the old one. Now `loadFromStorage` sets an unreadable
save aside first (`<key>:unreadable`, `unreadableKeyFor`), and Settings offers it for export so it
can be recovered. Settings also tells a player without an account plainly what starts a save over
(clearing browsing data, a private window, another browser) and to export now and then; it named
a developer document before.

## Monsters that move (2026-10-11)

Step four of the look. 14 Meshy credits (one rig, three moves); the rest is the game's own.

- **Seeing you** (`herd.ts`, `ALERT_SEC` 0.8): a creature that spots you stops, turns to face you
  and roars before it comes. One you strike first, or strike as it roars, comes at once. The roar is
  heard: a low synthesised growl, deeper for a bigger beast (`roar` in `audio/engine.ts`).
- **Monsters with bones**: nine of the ten rigged ones (the cultivators, the disciple, the elder,
  the shaman, the revenant, the hollow armour, the golem, the god's corpse) now strike with a real
  blow (a king with a heavy one, the shaman, the demonic elder and the ashen cultivator with an
  art), flinch when hit, roar with a shout, and fall by a death clip (one of two, by the creature),
  lying where they fell for a moment before they fade (`rigAct`, `strikeClip` in `beastMotion.ts`;
  `playOnce` in `riggedModel.ts`). The clips are the player's strikes and three new Meshy moves
  (a fall from a wound, a collapse, an angry shout), moved across by bone name. The yeti elder
  keeps the old topple: its rig rests hunched and crumpled under clips made on an upright one.
- **Beasts without bones** (`bodyBend.ts`): bent as they are drawn, by the kind of body: serpents,
  wyrms, the centipede, the leviathan and the dragon slither in a wave from head to tail; birds,
  the moth and the Kun Peng beat their wings; wolves, boars, toads, spiders, the scorpion, the
  rabbit, the qilin and the rest work their legs in a trot, diagonal pairs together; ghosts and the
  wisp ripple at the hem. More as they go faster, a little standing still; the ink bends with them.
  The same for the beasts you have tamed, walking with you. Beasts without bones still rear up to
  roar, rear back and lunge to strike, and topple when they die.

## Players' fixes (2026-10-11)

- **Secret realm guardians.** A fight in a secret realm ran three minutes at most, and a guardian
  with a deep well of vitality outlasted it: a guardian easily beaten on the Combat page showed 0%,
  because plain strikes took seven minutes to wear it down and every fight ran out of time. The limit
  is half an hour (`REALM_FIGHT_MAX_SEC`), and the quick fight (`systems/quickFight.ts`) goes from
  blow to blow rather than in tenths of a second, so a long one costs no more to work out.
- **Puppet finds.** A puppet's find is announced only when it comes less than one time in twenty;
  Starlight Essence at the higher star readings (up to 18%) filled the chronicle.
- **Consigning at the auction.** The list is grouped by kind (gear, pills, talismans and
  formations, scrolls, eggs, materials, herbs and food, tools), the most valuable first in each.
- **Settling the heart** (a player: "aside from opportunities, how do you increase dao heart?").
  Closed-door seclusion has a third focus beside insight and qi: no faster cultivation and no
  insight, but each in-game day sealed in closes 1% of the way from your Dao Heart to 100
  (`HEART_SETTLE_PER_DAY`, `heartAfter`): from 50, a season ends near 63, three months near 80, a
  year near 99. The term's card shows where it would leave you.
- **Spare beasts** (a player asked what more than one of a kind was for). A beast not at your side
  can be bound into another of its own kind (the one at your side first, the furthest along
  first): that one takes 60% of the spare's experience and is 6% stronger in everything it gives
  and strikes, for good, up to five spares (+30%); the spare is gone, and it pays some Beast Taming.
  Save version 35 adds `bound` to every beast.

## Formations and treasures raised against the sky (2026-10-10)

The rest of roadmap stage 2. Under a storm faced in person (`systems/tribulation.ts`, save version 30):

- **Plant your array** (1, or the storm panel's button): with a Tribulation Warding Array carried or
  set in the abode (`hasWardingArray`), once a storm, where you stand. Bolts that find you inside its
  `ARRAY_RADIUS` (6 m) are `ARRAY_CUT` (30%) weaker, on top of a graze. A mark is up to 3.8 m across,
  so dodging out of one can carry you out of your own array: it asks you to dodge within it.
- **Raise a treasure** (2, or the button): each attuned treasure once a storm, held up for the next
  bolt. It takes `TREASURE_TAKES` (half) of it; a treasure of lightning takes it whole.
- Drawn: the array as a ring of jade light with eight flags; a raised treasure as a light above your head.

Measured (realm gear and its healing, half the bolts' talismans, the array carried, 200 storms):

| | Met head-on | In the array | In it, every other bolt dodged | In it, every bolt dodged |
|---|---|---|---|---|
| Void Refinement | 37% | 83% | 100% | 100% |
| Body Integration | 0% | 4% | 29% | 64% |
| Great Ascension | 0% | 0% | 2% | 37% |

The array is preparation (made at Formations 45, or from a sect's treasury), and the later storms
still want everything. `ARRAY_CUT` is the number to turn if it proves too generous.

## A master's favour does something (2026-10-10)

A player called in Elder Ku's favour and was told the vault opened, and nothing else. Nothing else
happened: `callFavour` marked a favour as called and waiting (`favourArmed`), and no system ever
read it. None of the nine favours did anything. Each now does what it says (`systems/favours.ts`),
and the Master page states it plainly under the words (`favour.effect`):

| Master | Favour | What it does |
|---|---|---|
| The Hermit of Cold Pine Ridge | One cut | Every bolt of the next tribulation 40% weaker (`HERMIT_CUT`) |
| Grandmother Ye | Her own furnace | The next alchemy attempt cannot be ruined |
| The Monk Who Counts Stones | He stands with you | The next heart demon (the realm's trial, or a tribulation's) is passed |
| The Widow of the Ash Gate | She holds the line | The next fall in a fight or the hunt: you stand on half your vitality |
| Elder Ku | The vault opens | At once: up to three begun Daos comprehended to their breakthrough |
| The Butcher of Reedmoor | A name off his list | At once: the rival above you on the stele broken, below you, no karma |
| The Sky-Sealing Monk | He takes the bolt | The bolt that would leave you under a quarter of your vitality does nothing |
| The Mistress of the Falling Star | One certainty | The next breakthrough roll succeeds (a tribulation must still be survived) |
| The One Who Came Back | What is up there | The next tribulation at its gentlest wrath, its heart demon passed |

The tribulation ones count in the breakthrough panel's odds while they wait, in the idle storm and
the one faced in person alike. Leaving a master still loses a favour that is waiting.

## Teaching past Unity (2026-10-10)

A player who had brought every Dao to Unity could not teach again: a lesson spent comprehension from
the best Dao below Unity, and there was none, and their own Dao was never asked. A lesson now comes,
in order, from (`lessonSource` in `systems/lineage.ts`):

1. your best Dao below Unity, 6% comprehension, as before;
2. your own Dao, the same 6%, when the best of the rest has nothing to give and it has;
3. once every Dao you hold is at Unity, your own included, half your qi (`TEACH_QI_SHARE`): you teach
   from what you are. Qi refills, so lessons stay paced. A disciple's breakthrough then gives
   nothing back to you, and says so.

## Two players' notes (2026-10-10)

- **The teleportation array's price**, which a player called terrifying. It was 150 kills a road at
  your realm, meant as ten minutes' hunting on a guess of fifteen kills a minute; at the nearer three
  a minute a player manages at their own realm (docs/BALANCE_REPORT.md), that was the best part of an
  hour a road. It is 15 kills a road now (`TELEPORT_KILLS_PER_ROAD`), about five minutes' hunting,
  and the array says so beside the price (`teleportMinutes`, at `HUNT_KILLS_PER_MINUTE`). On the road
  you still meditate, so the array only ever saves time.

- **Back to meditation when a skill runs out.** Mining, brewing and the rest stopped with nothing to
  do when their materials ran out, leaving you at a tenth of your cultivation (`PASSIVE_CULTIVATION`)
  until you noticed. They return you to meditation now, and say so (`tickSkill`).
- **A disciple keeps the realm you taught them.** Sent to your sect, a personal disciple taught past
  Spirit Severing was cut down to it without a word. `DISCIPLE_MAX_REALM` is how far a sect disciple
  climbs on their own; it no longer cuts down one who arrives above it (`graduateDisciple`).

## The waiting ideas, all of them (2026-10-29)

The owner approved every idea that was waiting, and two fixes. Save version 70.

- **Rivals close the gap at a pace** (systems/rivals.ts, `CHASE_REALMS_PER_DAY` 0.5, `tickRivalChase`;
  `RivalState.chase`/`chaseAt`). A rival left behind no longer jumps to their place behind you
  (`rivalLag`) at once: they climb toward it half a realm a real day. Climb faster and you pull clear;
  more than a realm ahead (`CHALLENGER_REACH`), nobody comes to the stele (Mostnongenericname: three
  realms in two days, and never a quiet day to mine or explore).
- **Blood Burning multiplies** (`attackMorePct`, `maxHpMorePct` in engine/stats.ts), as Life Fire does
  for qi, and its years grow with the realm like Life Fire's (`burnYears`).
- **Titles give a bonus** (data/titles.ts, `titleBonus`): one that fits the deed, sized by rarity
  (plain 3, jade 5, violet 8, gold 12; luck 1, 2, 3, 5). Only the one worn counts.
- **A sound for each kind of event** (ui/fx/soundCues.ts; `DeviceSettings.sounds`): eight kinds, each
  any of the game's sounds or silent, under Settings, Audio.
- **Wagers on the rivals' bouts** (systems/stele.ts, `drawCard`, `placeBet`, `fightRound`;
  `SteleState.card`/`bet`): each round's bouts are drawn a round ahead; one stake a round, up to the
  realm's stone wager, paid at the odds with the keeper taking a tenth of the winnings (`BET_CUT`), a
  long shot at most ten times (`BET_MAX_RETURN`). Martial Stage, Wagers.
- **The Open Tournament** (systems/openTournament.ts): weekly, from Foundation, sect or none; a bracket
  of eight, you and the seven rivals nearest your strength, who come in tournament form (no more than
  `TOURNAMENT_FORM` 0.3 realm behind you; trailing, a fresh Nascent Soul won twenty in twenty). A
  prepared cultivator wins about one week in eight. Prizes in stone wagers: 0.5, 1, 2.5, 6.
- **Your sect's own tournament** (systems/sectTournament.ts; Dekar Light): monthly, four or more
  disciples at home, a purse of two banquets; the champion climbs 0.35 of a realm and gains loyalty,
  the finalist 0.15, everyone 0.05; each tournament held is reputation, to twenty.
- **The Gathering of Young Talents** (systems/discipleGathering.ts): monthly, your personal disciples
  against the old sects', up to three bouts each by root, closeness and progress; wins bring progress
  (never past the step you teach) and closeness, a clean sweep a stone wager of their realm.
- **Deeper bond perks** (data/companions.ts): something at every bond level, 2 Shared Craft, 4 Watches
  Your Back, 5 Their Own Gift (`ownGift`, each person's own), 7 One Breath, 8 Shield of the Bond, 9
  Two Daos, One Road.
- **The late sect treasury** (data/sects.ts, `COMMON_TREASURY` ranks 5 to 8): goods no market or
  travelling merchant carries.
- **The natal treasure** (systems/natal.ts; `GameState.natal`): bind one piece of gear; tempered a realm
  at a time (half a stone wager and Refining Stones), its flat numbers follow the realm as if forged
  there and its shares grow 8% a realm. Binding another lets the first go.
- **Lives of their own** (data/deeds.ts, systems/cast.ts `liveADeed`; `CastState.deeds`/`feats`/
  `nextDeed`): about once a month each person you know does something, kept on their page and told to
  you if they are your partner or a Kindred Spirit; each feat is 1.5% strength, to ten (the cast only;
  rivals keep the slab's numbers).
- **A curse from above** (data/curses.ts, systems/curse.ts; `GameState.curse`): from Spirit Severing,
  6% a month while none is on you; five curses (a share of cultivation, insight, or strength; or your
  partner or your disciples held away). Lifted in three steps on The World page: forty beasts felled,
  six beast cores of your realm burned, and the caster beaten (a rival's numbers a fifth of a realm past
  yours; about 45% a try, once a day).

## Festivals of the calendar (roadmap stage 10, 2026-10-30)

The owner chose a fuller calendar than the roadmap's four, so one comes round every month or two.
Save version 71 (`GameState.festivals`).

- **Nine festivals on their real dates** (data/festivals.ts): Spring Festival, Lantern, Qingming,
  Dragon Boat, Qixi, Ghost Festival, Mid-Autumn, Double Ninth, Winter Solstice. Each runs seven
  days in the player's own time zone: three either side of the date, and the Spring Festival from
  New Year's Eve to the fifth day. The lunar dates are a checked table (`FESTIVAL_DATES`, 2026 to
  2035), not the browser's Chinese calendar, which is a day out in 2027 and 2030; the test fails two
  years before the table runs out. No two festivals overlap.
- **A realm only then** (data/secretRealms.ts `FESTIVAL_REALMS`, `FESTIVAL_GUARDIANS`): one per
  festival for each band of the secret realms, so it is open to every realm, with the band's beasts,
  herbs and treasures plus the festival's dish, and a guardian of the festival's own (the Nian, the
  Lantern Thief, the River Jiao...) as strong as the band's. Once a day while the festival lasts,
  counted per festival, not per band (`entryKey`). Kept out of `SECRET_REALMS` and of `MONSTERS`, so
  no list of the realms on a clock, bestiary or boss pool finds them; the realm list shows the one
  for your band while it is on (`visibleRealms`).
- **A keepsake** (`festivalGuardianBeaten`): the first time you beat a festival's guardian, its
  keepsake goes into your haul, a piece of abode furniture with a small bonus (data/abodeRooms.ts,
  `source: 'festival'`, drawn in RoomMode.tsx). After that it can still drop from the guardian.
- **Its dish** (`festivalDish`): every restaurant serves it while the festival lasts, a buff of an
  hour; it is kept off the menu the rest of the year (`FESTIVAL_FOOD_IDS`).
- **A rite a day** (systems/festivals.ts): firecrackers and a red envelope (half a stone wager),
  sweeping the graves (Dao heart), three lantern riddles (a fifth of a wager each when right; thirty
  riddles, none repeated until all are read), the boat race (ten beats of a drum, pull while the mark
  is in the gold; three crews; the purse by place; "Row steadily" counts half the strokes, for anyone
  who would rather not row to a beat or has reduced motion on), the magpie bridge (bond with your
  partner, or a wish alone), river lanterns (karma), watching the moon, climbing the heights, and the
  solstice dumplings (a full heal). Most leave a buff of a few hours.
- **Where**: World Events, Festivals (open on that tab while one is on), the festival's icon in the
  time widget, and the Chronicle the day it begins. Achievements: Festival-Goer (three kept), First
  Across the River (win the race), Keeper of the Calendar (all nine keepsakes, a title worth luck).

## Clans, families and companies (roadmap stage 11, 2026-10-30)

deviantMAC asked for clans, families and trading companies, and for the sects' towns to be won. The
owner chose a bloodline. Save version 72 (`GameState.clan`). A new page, Clan (`UNLOCKS.clan`: a Dao
companion, or Core Formation), between Master & Disciples and the professions.

- **Children** (data/clan.ts, systems/clan.ts): with a Dao companion and bond level 3, the two of you
  decide to raise a child, who arrives ten months of the world later (a year of the world is a real
  day). Up to six, two years apart. The root is drawn from both parents' grades (their middle, now and
  then a step up or down with luck); a variant child is a mutated metal, water or wood. They take your
  family name and you give the rest. They cultivate from 6 (0.22 realms a year times the root's
  speed), faster for a lesson a day and half again as fast on the cultivating duty once grown, at 16;
  never past one realm below yours. An afternoon together and a lesson each raise closeness.
- **The clan**: founded with a child, a seat in any town and a stone wager. Prestige from children's
  realms (4 a realm), towns held (25 each) and caravans home (1 each, to 60) gives the head luck,
  gathering and, high up, cultivation (`CLAN_TIERS`).
- **The trading house**: caravans from the seat to another town's market, one at a time and one more
  per town held (to four). A quarter, half or whole wager of goods; 6% a road and 8% more into a
  city, 10% more through a town the clan holds; three days a road each way; bandits 5% a point of the
  destination's danger, cut by two thirds with a grown child riding along, take half.
- **Towns from the sects**: a town on ground a sect holds (data/map.ts `heldBy`) can be stormed while
  you are at war with that sect, through your own sect's war or your sect's war of the week: a gate
  guard 0.2 realms behind you, a captain level with you and a commander 0.25 past, measured on the
  slab's plain middle (Mo Qingyu), each grown child adding 5% to you. Alone, about one try in five; with
  three grown children, a little over half. Once a day each. A held town pays tribute daily (2 to 5% of
  a wager by size); each month its sect comes for it a quarter of the time, and it holds 40% plus 25%
  per child guarding it.
- **Achievements**: A Child of Your Own, Banners Over the Gate, A Clan of the Age (prestige 200; the
  title Clan Patriarch or Matriarch).
- **Not yet**: the children in the 3D abode and walk, the clan seat drawn on the map, and what a
  clan leaves to your next life.

## The world below and the races (roadmap stage 12, 2026-10-30)

Lady_Nix asked for a lower world and for more than one race. Save version 73 (`player.race`).

- **Races** (data/races.ts): human, demon, divine, fox spirit, chosen at creation and again at each
  rebirth; every life from before races is human. The human is the game as it was tuned, so its edge
  is the others' cost: each of the other three learns the professions and the Dao more slowly (-10%
  skill experience, -8% insight; a first version gave the human +10% and so sped up every save).
  Demon: +15% physique, +10% vitality, +25% blood qi, +15% cultivation at night, -10% tribulation
  resistance, karma starts at -30. Divine: +20% tribulation and soul resistance, +10 heart demon
  resistance, -15% physique, karma starts at +30. Fox spirit: +5 luck, +15% evasion, -10% vitality,
  half again the warmth from every kindness to a companion (`charm`, systems/companions.ts).
- **The world below** (data/worldBelow.ts): eight regions from Core Formation to realm 10, beside
  the Upper Lands, each two ranks with five creatures and a boss made by the high realms' rule
  (`monsterFor`). The way down is the Ghost Gate under the Blackwind Marsh: Core Formation, and
  the marsh visited once (systems/worldBelow.ts, `belowBlocker`). Until the owner paints its map
  (art/new-map/BELOW-MAP-PROMPT.txt) its regions are a row of their own on the Combat page.
  Every creature can drop Nether Essence (beast feed, 5,000 experience). Its creatures leave no
  monster parts; the forging of the high bands stays the Upper Lands'.
- **Its beasts**: six, their eggs only from its creatures. Three bond only with one kind
  (`bindableBy`): the Blood Jiao with a demonic cultivator (a demon, or karma -50 or lower), the
  Yin-Yang Koi with a heavenly root, the Moonlit Bai Ze with the divine. Four are mounts. The
  hall's trophy wall now holds forty, for the eight new bosses.

## The realms past Dao Ancestor (2026-10-30)

The owner's ladder: eighteen realms more, Dao Sovereign to Nameless One (src/data/realms.ts, BEYOND),
and something of its own for every realm (the plan of uniques, agreed 2026-10-30). Save version 77.

- **The realms**: their numbers carry on the immortal ladder's own steps from Dao Ancestor (qi to
  break through ×13 a realm, rate ×12, vitality ×4, attack and accuracy ×3.5, defence and qi ×3.8,
  lifespan +120 years, tribulation power ×3.4 with Dao Ancestor's 83 bolts). Each is `locked` until
  its release; `LAST_OPEN_REALM` is the top of what is open (Dao Supreme now). Tests that walk the
  whole ladder walk to it. They come after the story and tell none of it.
- **Through the universe**: a breakthrough past Dao Ancestor asks for epochs of your universe
  forged (data/universe.ts, `epochsToEnter`): one for Dao Sovereign and Dao Emperor, nine by the last.
- **The first three's content**: four hunting grounds (the Hall of Ruled Daos, the Throne Steps, the
  Emperor's Dao Court, the Summit Where Roads End; 28 creatures, each with a part of its own), a new
  rare drop (the Dao Seal), two gear tiers (Sovereign at 19, Supreme at 20, with set bonuses), a
  secret realm (Throne of Myriad Daos), two dungeons, an encounter for each realm, a master (the
  Sovereign of the Empty Throne), and an achievement for reaching each. The technique ladder names
  the arts past Dao Ancestor by realm and path, and its multipliers stop climbing at Dao Ancestor.
- **Their own things** (src/engine/systems/beyond.ts, on the Dao page): the Dao Throne at Dao
  Sovereign (three mastered Daos give twice, reseated once a day); suppression at Dao Emperor (1% off
  every enemy blow per mastered Dao, to 25%, in combat, the hunt and every duel, and in the matchup
  numbers); the Supreme Dao at Dao Supreme (one mastered Dao nine levels past the last, 2 + 2 × level
  Dao Seals each).
- **The database**: migration 007 widens both realm checks to 36 realms and makes power and wealth
  numeric, since past realm 21 they outgrow a bigint; the power ceiling is now three figures and a
  power of ten, written by `ceilingLiteral`, and a test checks the migration agrees.
- **Still to come**: the uniques of Void Refinement to Immortal Venerate, and the realms from
  Heavenly Transcendent up, three at a time.

## Realms 22 to 24, and lifespans that double (2026-10-31)

Save version 78.

- **Lifespan doubles every realm** (the owner's call, reversing 2026-10-16's hundred years a
  realm): 80 for Body Tempering, 160 at Qi Refining, then twice the last, so 1,280 at Nascent Soul,
  10.5 million at Dao Ancestor and 2.7 trillion for the Nameless One. Old age is a pressure of the
  first realms only. Every burn now scales with the lifespan (data/lifespan.ts), so it costs the same
  share of a life everywhere; flat bonuses (pills, perks, physiques) stay flat years, worth most
  where a life is short. The pages show long lifespans as 10.5M.
- **Heavenly Transcendent, Fate Severing, Eternal Sovereign open** (`BEYOND_OPEN` 6): four hunting
  grounds (the Breach in Heaven, the Sky of Broken Restrictions, the Loom of Fate, the River Outside
  Time; 28 creatures with parts), a new rare drop (the Severed Fate Thread, `severed_thread`; the
  divination `fate_thread` is another thing), two gear tiers (Fate-Severed at 22 and Timeless at 23,
  both level 95 so the charm stays at 99), a secret realm (Tapestry of Severed Fates), two dungeons,
  a master (the Weaver Who Cut Her Own Thread, whose favour works as the One Who Came Back's), an
  encounter and an achievement for each realm, and Heaven Defied. The trophy hall hangs twelve a
  wall now, forty-eight in all, which is as many as its walls hold.
- **Their own things** (systems/beyond.ts; ui/BeyondHeaven.tsx on the Cultivation page):
  - Defying heaven, from Heavenly Transcendent: a toggle. The storm opens 15% harder and every
    bolt answered takes 1% off every bolt after it, about a quarter less over a whole storm. Stood
    through, it leaves a Heaven-Defying Fruit. The chances on the breakthrough panel count it.
  - Rewriting fate, from Fate Severing: once a life, for 5 Severed Fate Threads, the race, the root
    (a grade better, letting its weakest element go; a heavenly or variant root has nowhere to go) or
    the physique.
  - Outside time, from Eternal Sovereign: no more ageing (systems/time.ts), and once a day two hours
    of cultivation, professions or combat at twice the pace.
- **Checked**: power climbs ×3.74 a realm past Dao Ancestor, finite throughout, a bare cultivator at
  about 0.4 of their realm's middling monster as at every realm before, and the ranking sends the
  same number the top bar shows. Every breakthrough to Eternal Sovereign can be met (a Dao at 9,
  your own at 9, two or three epochs), a test walks a Dao Supreme through the storm into Heavenly
  Transcendent, and the realm after Eternal Sovereign stays sealed. The ranking no longer caps
  wealth at nine quadrillion, now the column is numeric.

## Realms 25 to 27: before heaven, and chaos (2026-10-31)

Save version 79. `BEYOND_OPEN` 9: Primordial Monarch, Primordial Emperor and Chaos Sovereign open.

- **Their content**: four hunting grounds (the Primordial Expanse, the Clay of Unmade Realms, the
  Sea of Chaos, the Womb of Universes; 28 creatures with parts), a new rare drop (the Wisp of
  Primordial Qi, `primordial_qi`), two gear tiers (Primordial at 25 and Chaos-Born at 26, level 95),
  a secret realm (Furnace of Primordial Chaos), two dungeons, a master (the Keeper of the First
  Fire, whose favour works as the Falling Star Mistress's), an encounter and an achievement for each
  realm, and three more achievements for the three things below. A Taotie and a Hundun were world
  bosses already, so the sea holds their kin: a Brood of Taotie, and the Faceless Deep.
- **The trophy hall** hangs a row across the back wall too, above the shelves and the screen:
  thirteen more, sixty-one in all, for fifty-one bosses.
- **Their own things** (systems/beyond.ts; ui/BeyondHeaven.tsx on the Cultivation page):
  - Primordial qi, from Primordial Monarch: a wisp condenses every ten minutes of meditation (and
    falls as the rare drop). Each place you wear gear can be tempered in it nine times, 5% more of
    everything the piece gives each time, 3 + 3 × level wisps (135 a place). Like refining runes it
    stays with the place (systems/natal.ts, gearModifiers).
  - A realm of your own, from Primordial Emperor: 3 to 8 kinds of beast and a guardian, all slain,
    from the last six realms, and 12 to 36 floors, for 12 wisps a shaping. It yields its beasts'
    parts and the rare drops of their realms, opens all day among the secret realms (`own`, systems/
    secretRealm.ts, realmDef), and is entered once a local day, for two and a half hours.
  - The beasts of chaos, from Chaos Sovereign (data/beasts.ts, CHAOS_SPECIES): the Taotie Whelp,
    Qiongqi Cub, Taowu Calf and Hundun Hatchling, Beast Taming 95 to 99, each stronger in a fight
    than any beast before; three of them carry you. Their eggs fall in the Sea of Chaos, the
    Hundun's from the Faceless Deep and the Furnace's guardian.
- **Checked**: a bare cultivator meets each storm past Dao Ancestor with more to spare than at the
  last (the storm is 18 times their vitality at Dao Emperor, 9.6 at Eternal Sovereign, 5.9 at Chaos
  Sovereign), a test walks an Eternal Sovereign into Primordial Monarch, and the realm after Chaos
  Sovereign stays sealed.

## Realms 28 to 30: chaos given laws, and the origin (2026-10-31)

Save version 80. `BEYOND_OPEN` 12: Chaos Emperor, Chaos Supreme and Origin Lord open.

- **Their content**: four hunting grounds (the Lawgiver's Reach, the Edge of Chaos, Past the Edge,
  the Spring of Origin; 28 creatures with parts), a new rare drop (the Shard of Chaos Law,
  `law_shard`), two gear tiers (Law-Forged at 28 and Wellspring at 29; "Origin" was taken), a
  secret realm (Hall of Unwritten Laws), two dungeons, a master (the First Lawgiver, whose favour
  works as the One Who Came Back's), an encounter and an achievement for each realm, and three
  more for the three things below.
- **Their own things** (systems/beyondOrigin.ts; ui/BeyondHeaven.tsx on the Cultivation page):
  - Life in your universe, from Chaos Emperor: once a day its peoples send what you ask, with
    spirit stones: offerings of primordial qi (2 + epochs), relics (shards of chaos law and severed
    fate threads, by epochs), or a disciple with a heavenly root to your door.
  - The Chaos Tribulation, from Chaos Supreme: once a day, a boss of your own realm to fight (the
    secret realms' quick fight). Each win tempers you (+4% vitality, +3% attack, +2% tribulation
    resistance), nine times a life, and it comes back 12% stronger each time; a loss leaves you
    standing, hurt.
  - The Origin Well, from Origin Lord: fills a draw every eight hours, online and away, and holds
    three. A draw is 25 turns of each gathering profession's best work that needs nothing put in,
    with 2 wisps of primordial qi and a shard of chaos law.

## Realms 31 to 33: principles, a second universe, unmaking (2026-10-31)

Save version 81. `BEYOND_OPEN` 15: Origin Sovereign, Origin Emperor and Genesis Supreme open.

- **Their content**: four hunting grounds (the Library of First Principles, the Second Dawn, the
  Field of Unmaking, the Forge of Genesis; 28 creatures with parts), a new rare drop (the Spark of
  Genesis, `genesis_spark`), two gear tiers (First-Principle at 31, Worldmaker at 32), a secret
  realm (Archive of Unmade Worlds), two dungeons, a master (the Smith of Two Worlds, whose favour
  works as the Falling Star Mistress's), an encounter and an achievement for each realm, and three
  more (rewriting principles, the second universe whole, an epoch remade). The trophy hall has room
  for 61 and the bosses are 59: the next three realms need more wall.
- **Their own things**:
  - Rewriting principles, from Origin Sovereign (data/principles.ts, systems/beyondOrigin.ts; the
    Cultivation page): two of eight principles at a time, each a trade (Qi runs swift: +30%
    cultivation, -10% vitality), rewritten once a day. They count only while you are one.
  - A second universe, from Origin Emperor (data/universe.ts, SECOND_EPOCHS; `legacy.universe2`):
    six epochs of its own, begun with shards of chaos law (2 to 7), 48 to 88 hours each, shaped
    alongside the first. systems/universe.ts now takes which universe (`UNIVERSES`).
  - Unmaking and remaking, from Genesis Supreme (systems/universe.ts, remakeShape; the Universe
    page): an epoch already formed, in either universe, takes another of its shapes, once a day
    for 3 shards of chaos law.

## Realms 34 to 36: across universes, past lives, a name in the Dao (2026-10-31)

Save version 82. `BEYOND_OPEN` 18: Boundless Transcendent, Eternal Origin and the Nameless One open,
and the whole ladder with them. Migration 008 (the owner runs it) shares universes with friends.

- **Their content**: four hunting grounds (the Rooms Beyond Space, the Gap Between Universes, the
  Hall of Past Lives, the Unwritten Page; 28 creatures with parts), a new rare drop (the Mote of
  the Boundless, `boundless_mote`), two gear tiers (Worldwalker at 34, Unnamed at 35), a secret
  realm (Mirror of All Lives), two dungeons, a master (the One Who Forgot Their Name, whose favour
  works as the One Who Came Back's), an encounter and an achievement for each realm, and three more.
  The trophy hall gains a lower row across its back wall where no shelf stands: seventy in all, for
  sixty-three bosses.
- **Their own things**:
  - Across universes, from Boundless Transcendent (systems/beyondOrigin.ts, borrowShape): once a day
    into a friend's universe, bringing back one shape it took as a day's buff. Universes are shared
    after each cloud save (platform/friends.ts, keepUniverseShared) through `publish_universe`, and
    read only by friends through `friend_universe` (supabase/migrations/008_universes.sql); the
    game takes only shape ids it knows. Web only: the itch build says why it cannot.
  - Echoes of past lives, from Eternal Origin (systems/beyond.ts, pastLifeEchoes; systems/allies.ts):
    the three highest past lives strike beside you, 0.2 + 0.01 a realm they reached of your attack.
  - A name in the Dao, for the Nameless One (systems/beyond.ts, writeName; `legacy.nameInDao`): a
    name beside one Dao on the last page, once a life, and in every life after that Dao gives as if
    five levels more, from birth. A shut door past it stands for The Path Beyond the Dao, later.

## The immortal realms' own things, first three (2026-10-31)

The owner's plan of a unique for every realm reaches back into the immortal ladder. Save version 83
(`immortal` in the state; `ownSect.lectures`). systems/immortal.ts; ui/ImmortalPowers.tsx on the
Cultivation page, above the realms past Dao Ancestor's.

- **Void Rifts, from Void Refinement**: two a day in mortal regions you could reach, picked from the
  local date (`riftRegions`). Standing in one, step in once: five void beasts of your own realm in
  turn (the warden last, a boss), wounds carried between fights. Void Iron (otherwise only from
  Heaven Immortal up) and your band's rare material; a cultivator who cannot win is thrown out with
  what they had won.
- **An avatar, from Body Integration**: one gathering action at half your pace, alongside anything
  you do; plain outputs as a puppet's are, full experience per action.
- **Dao lectures, from Great Ascension**: once a day, on a Dao at level 3 or more; a tenth of a
  level of insight into it, donations by the size of the crowd (its level squared, the Daos you have
  mastered, your sect's renown), and 15 renown a lecture for a sect you lead, up to twenty lectures.

## The immortal realms' own things, the other eight (2026-10-31)

Two batches of four, the owner's order. Save versions 84 and 85 (`immortal` grows). All in
systems/immortal.ts and ui/ImmortalPowers.tsx; the plan of a unique for every realm is complete.

- **A cave heaven, Earth Immortal**: nine levels, one a day, for 3 + 2 × level Immortal Jade and
  20 million × (level + 1) stones; each makes the abode's qi 6% thicker (systems/abode.ts,
  qiDensity, so everything that cultivates on it).
- **Karmic threads, Heaven Immortal**: every rival felt at 10 or more either way shows as a gold or
  red thread. Once a day draw one tighter (15 further, and a day's buff: gold +6 luck and +6%
  insight, red +8% attack and +3% critical chance) or cut it (to 0; gold teaches karma and costs a
  little Dao Heart, red settles 8 of it).
- **Laws, True Immortal**: two mastered Daos fused for 6 Void Iron; both give again as if three
  levels more. One Law at True Immortal, two at Immortal Lord, three at Immortal Emperor; a Dao in
  one Law; a Law can be let go.
- **The golden body, Golden Immortal**: once a day a killing blow in a fight leaves you at 30%
  (systems/combat.ts, after the supreme arts' rebirth and before the favours).
- **A territory, Immortal Lord**: claim the Upper Lands region you stand in; tribute once a day
  from the next (its natives ×10, five times the realm's max qi in stones). On about one day in
  three (by date and region) other immortals come: the tribute waits until you meet them, a boss
  of your realm; lose and it is plundered for two days.
- **A retinue, Immortal King**: up to three guards for 3 + 2n Dao Fragments and 2e10 × (n + 1)
  stones; at your side each strikes for 30% of your attack (systems/allies.ts), or on an eight-hour
  campaign (game time) brings back 2 to 4 Dao Fragments and stones.
- **Edicts, Immortal Emperor**: once a day one of six, a day long: plenty, war, qi, craft, fortune,
  insight.
- **An art of your own, Immortal Venerate**: named, from three mastered Daos, each given again as
  if two levels more, for 5 Dao Fragments; rewritten at most once a week.

## The three world maps, painted again (2026-10-31)

The owner painted all three maps as one set from the rewritten prompts (art/new-map/), straight
into art/world/ at 1536 x 1024; `npm run art` ships them at 3072 wide.

- **Mortal and Upper Lands**: painted at the game's own spots, so most marks stayed put. Moved
  onto what they name: the Ember Wastes onto the black fortress, the Mirage Sands onto the oasis
  pagoda, four hunting-ground tags and two names on the mortal map; the Throne of Ages, Golden
  Wastes, Jade Court, Origin and Sundered Monastery and three names above. New fingerprints in
  worldMapChart.json and upperMapChart.json.
- **The world below gets its map** (data/belowMap.ts, belowMapChart.json): its eight regions are
  places now, as the Upper Lands' became when painted, joined to the mortal world by the Ghost Gate
  road from the Blackwind Marsh (`BELOW_GATE`, `neighboursOf`). A third tab on The World once the
  gate would let you through (Core Formation and the marsh found). Each region yields its herb and
  Nether Essence; nobody walks there in 3D yet (`mapLayerOf`). The mortal map has two gate roads now
  (`GATES` in WorldMap.tsx), and Reedmoor Landing's name hangs east so the Ghost Gate's tag fits
  beside it at every width.

## Deploying Ascendant Dao (web + phone)


The game is a static PWA: `npm run build` produces a `dist/` folder that any static host can serve.
It is hosted on **Cloudflare Pages**, which is free and does not charge per deploy. A Vercel config
(`vercel.json`) is kept as a spare.

**This page is about the web build only.** The build has three possible outputs, they look alike
from the outside, and only one of them belongs on Cloudflare:

| Folder | Built by | Goes to | Has cloud accounts |
| --- | --- | --- | --- |
| `dist` | `npm run build` | **Cloudflare Pages** | Yes |
| `dist-itch` | `npm run build:itch` | itch.io — see [SPEC.md (itch.io)](#publishing-on-itchio) | No, by design |
| `dist-a11y` | `npm run a11y` | nowhere; it is a test artifact | No |

Uploading the wrong one is the most expensive mistake available in this project, which is why each
build has a guard that refuses it rather than a note asking you to be careful.

> Your Supabase URL and **publishable** key are baked into the build from `.env.local`. That is expected — the
> publishable key is public and protected by row-level security. Never put the `sb_secret_…` key anywhere in the app.

**Netlify was retired on 16 September 2026.** Both sites read the same Supabase saves, and an older
build refuses a save written by a newer one, so a stale mirror is a broken game rather than a spare.

### The release, in order

```bash
npm run verify          # 1. lint, unit tests, contrast, BUILD, accessibility
npm run deploy          # 2. upload dist/ to Cloudflare Pages
npm run headers         # 3. did the deploy carry its security headers?
npm run itch-push       # 4. builds, proves the iframe build, pushes to itch
                        # 5. open BOTH pages and play each once
```

`npm run deploy` needs `npx wrangler login` once, by hand — it opens a browser and stores its own
credential, and no token is ever written into this repository. Without it the script says so and
tells you to drag the folder instead; dragging still works and is documented below.

It always deploys to the `main` branch, which is the live site, whatever git branch or worktree it
runs from. Before 2026-12-01 it took the current git branch, so a deploy from a worktree only made a
preview. To make a preview on purpose, set `CF_PAGES_BRANCH` (for example `CF_PAGES_BRANCH=test`).

Prefer the command when you can. Drag-and-drop is where this site once lost **every** security
header: the upload silently omitted `_headers` and `_redirects`, nothing said so, and the game ran
with no Content-Security-Policy and nothing stopping another site from framing it. `npm run headers`
exists because of that, and is worth running either way.

Three things about that order are easy to get wrong:

- **`verify` comes first, and it builds for you.** It runs `npm run build` on the way through, so
  when it finishes, `dist/` is the production folder ready to drag. There is no separate build step
  and running one afterwards only risks dragging a folder nothing checked.
- **`npm run headers` belongs immediately after the Cloudflare drag**, not at the end. It asks the
  live web site whether the deploy carried its headers, and it has nothing to do with itch. Checking
  it while the upload is fresh in mind is how the September 18th regression was caught; checking it
  last means finding out after you have moved on.
- **`itch-push` checks itself.** It runs the iframe harness before pushing, so a broken itch build
  never reaches the page.

Then open both. `npm run headers` proves the headers arrived, not that the game works, and the
harness reproduces itch's framing but is not itch. Two pages, thirty seconds.

Returning web players do not see the update immediately — the service worker offers them a "new
version available" toast, and they get it on their next visit or when they accept.

If the update is worth telling apart later, bump `version` in `package.json` first. It is what the
About panel on the title screen shows, and it is the difference between a bug report that names a
build and one that does not.

### Option A — Cloudflare Pages, drag and drop (no command line, no git)

1. Run a production build:

   ```bash
   npm run build
   ```

2. Open <https://dash.cloudflare.com> → **Workers & Pages** → your project → **Create deployment**.
3. Drag the `dist` folder onto the page.
   - The routing and caching rules ship inside `dist` as `_redirects`, `_headers` and `404.html`,
     copied from `public/` by the build. Cloudflare Pages reads all three from the uploaded folder.
   - Unlike Netlify, deploys are unmetered. Build and upload as often as you like.
4. **After every deploy, check the headers actually arrived:**

   ```bash
   npm run headers
   ```

   This asks the live site for its security headers. It is not a formality — on 18 September 2026
   the live site was found serving **none** of them, which means no Content-Security-Policy and
   nothing stopping another site from putting the game in an invisible iframe. The page looks
   completely normal in a browser either way, so this command is the only way to notice.

   If it reports headers missing, the upload did not include `dist/_headers`:
   - drag the **`dist` folder itself**, not the files inside it;
   - confirm `dist/_headers` exists before dragging (`ls dist/_headers`);
   - in the Pages project, check **Settings → Build** has no *Build output directory* pointing at a
     subfolder of what you uploaded.

5. **To update later:** run `npm run build` again and drag the new `dist` folder, then re-run
   `npm run headers`.

   Players see the "new version available" toast.

### Option B — Cloudflare Pages or Vercel from a Git repository

Use this if you want every push to deploy automatically.

1. Put the project in a GitHub repository.
   - `.env.local` is git-ignored, so the keys stay off GitHub.
2. Connect the repository in Cloudflare Pages (build command `npm run build`, output directory
   `dist`) or import it in Vercel, which reads `vercel.json`.
3. In the host's environment variables, add the same two values as `.env.local`:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Deploy.

### Required: tell Supabase about the new address

Sign-up confirmation and password-reset emails link back to the site. Supabase only allows addresses you list,
and an address left on that list is one more place an auth token can be sent. Keep it short and current.

1. In the Supabase dashboard, go to **Authentication → URL Configuration**.
2. Set **Site URL** to your production URL: `https://ascendantdao.com`.
3. Under **Redirect URLs**, keep only:
   - `https://ascendant-dao.pages.dev/**`
   - your custom domain, once it is live
   - `http://localhost:5173/**` (keeps local development working)
4. **Remove** any address you no longer deploy to, including the old `netlify.app` one.
5. Save.

### A custom domain

> **Done 2026-10-01: `ascendantdao.com`** (and `www.ascendantdao.com`), on Cloudflare DNS, both Active
> with every security header (`npm run headers` checks the domain by default now). Supabase's Site URL
> is the domain and both are in its Redirect URLs. `ascendant-dao.pages.dev` still serves the same
> build and stays: saves made there without an account live in that address's browser storage and do
> not follow the domain. The steps below are kept as the record of how it was done.

`ascendant-dao.pages.dev` works forever and costs nothing. A custom domain buys you a name that is
yours, that survives changing host, and that looks like a real game rather than a preview build.

#### Getting the name

**Cloudflare Registrar** sells domains at cost — Cloudflare adds no markup and no first-year discount
that doubles later, which most registrars do. A `.com` is roughly £9–11 a year, a `.net` or `.org`
similar, and the fancier endings (`.io`, `.gg`, `.game`) run considerably more. You must pay for it
yourself; nobody should ever be entering your card details on your behalf.

Dashboard → **Domain Registration → Register Domains** → search → buy. Because it is registered inside
Cloudflare, the DNS zone is created for you and step two below is already done.

**If you already own the domain elsewhere**, you have two ways in:

- *Move the DNS to Cloudflare* (recommended). Dashboard → **Add a site** → enter the domain →
  Cloudflare scans your existing records → it gives you two nameservers → set those at your current
  registrar. Propagation is usually under an hour. You keep the registration where it is; only DNS
  moves. This is free.
- *Leave DNS where it is* and add a `CNAME` record pointing at `ascendant-dao.pages.dev`. This works
  for a subdomain such as `play.yourdomain.com`, but most DNS providers cannot put a CNAME on the bare
  apex domain, so you would lose `yourdomain.com` itself. Prefer the first option.

#### Pointing it at the game

1. Cloudflare dashboard → **Workers & Pages** → your Pages project → **Custom domains** → **Set up a
   domain**.
2. Enter the apex, `yourdomain.com`. If the DNS zone is on Cloudflare, it creates the record itself
   (Cloudflare flattens a CNAME at the apex, which ordinary DNS cannot do).
3. Repeat for `www.yourdomain.com`.
4. Wait for the certificate. It normally takes a few minutes and the status goes to **Active**.

#### Harden it while you are there

These are only available on a custom domain, not on `pages.dev`:

- **SSL/TLS → Overview**: set the encryption mode to **Full (strict)**.
- **SSL/TLS → Edge Certificates**: turn on **Always Use HTTPS**, and turn on **HTTP Strict Transport
  Security (HSTS)**. Read the warning first — HSTS tells browsers to refuse plain HTTP for this
  domain for the max-age you set, and it cannot be taken back quickly. Start with six months.
- **Rules → Redirect Rules**: send `www` to the apex (or the other way) so the game has one canonical
  address instead of two that split the PWA install and the browser storage.

The content security policy needs no change. Every directive is `'self'` plus Supabase, and `'self'`
means whatever origin is serving the page, so it follows the domain automatically.

#### Then, and this is the step that breaks sign-in if skipped

1. Supabase → **Authentication → URL Configuration**.
2. **Site URL** → `https://yourdomain.com`.
3. **Redirect URLs** → add `https://yourdomain.com/**` and `https://www.yourdomain.com/**`.
4. Keep `https://ascendant-dao.pages.dev/**` only while you are still testing the move, then remove it.
5. Sign in on the new address and confirm your cultivator loads from the cloud.

Then update the repository so the checks point at the real address:

- `scripts/check-live-headers.mjs` — the default URL.
- `docs/SPEC.md ("Deploying")` and this file — the addresses in the examples.
- `npm run headers -- https://yourdomain.com` should come back `ALL_HEADERS_PRESENT`.

#### Two things that will surprise you

**Browser storage does not follow the domain.** Settings, audio preferences and the local save cache
are keyed to the origin, so on the new address the game starts as though it were a fresh browser.
Characters themselves are safe: they live in Supabase against your account, so they reappear the
moment you sign in. Tell anyone else playing to sign in rather than panic.

**An installed app keeps pointing at the old address.** A PWA installed from `pages.dev` stays a
`pages.dev` app forever. Once the domain is live, delete the installed icon and install again from the
new address, or it will quietly keep running the old origin.

### Installing on a phone

- **Android (Chrome):** open the site → menu ⋮ → **Install app**, or tap the in-game **Install** button under Account &
  Saves.
- **iPhone / iPad (Safari):** open the site → **Share** → **Add to Home Screen**.
- **Desktop (Chrome/Edge):** the install icon in the address bar, or the in-game **Install** button.

The installed app runs full-screen and offline. Cloud saves sync whenever you're online.

### Never deploy the accessibility build

`npm run a11y` also makes a production build, but with cloud accounts switched off, so the suite can get
past the sign-in screen. Deploying that build would take cloud saves away from every player without any
error to warn you.

Two things stop this. The accessibility build goes to `dist-a11y`, so it never touches `dist`. And
`npm run build` finishes by running `scripts/check-dist.mjs`, which refuses the build unless the bundle
actually contains your Supabase project and `_headers` and `_redirects` are in place. If you ever see
**check-dist FAILED**, do not upload `dist`; run `npm run build` again and read what it says.

### Two live sites share one set of saves

This applies to anywhere the game runs **with cloud accounts on** — so Cloudflare, and Vercel if you
ever use it. The itch build has accounts off and keeps its saves on the device, so it is outside
this problem entirely.

Every such deployment reads the same Supabase database, so a site left behind on an old build is not
harmless. A save written by a newer build is **refused** by an older one — `upgradeRaw` throws
"This save is from a newer version of the game." rather than loading it, which protects the save but
leaves that site broken for anyone who has it bookmarked.

So either keep every live address on the current build, or take the old ones down. Do not leave a
stale mirror running.

### Release checklist — web

Publishing to itch instead? Use the checklist in [SPEC.md (itch.io)](#publishing-on-itchio); this one is for Cloudflare.

- [ ] `npm run test` passes
- [ ] `npm run lint` is clean
- [ ] `npm run contrast` passes
- [ ] `npm run a11y` passes
- [ ] `npm run build` succeeds, ending with **check-dist: dist is deployable**
- [ ] Deployed and the URL loads
- [ ] `npm run headers` comes back **ALL_HEADERS_PRESENT**
- [ ] The live bundle hash matches `dist/index.html` (see below)
- [ ] Supabase Site URL + Redirect URLs updated
- [ ] Signed in on the deployed site; the cloud save appears
- [ ] Installed on a phone; the game plays in portrait
- [ ] Sound and music play after the first tap (Account & Saves → Audio & Effects)

### Checking the headers went live

Cloudflare Pages reads `public/_headers` from inside the uploaded folder, so the file has to be in
`dist` (the build copies it there, and `check-dist` verifies it). After deploying:

```bash
npm run headers
```

That checks all six headers on `https://ascendantdao.com`. Pass a URL to check somewhere else:

```bash
npm run headers -- https://your-domain.example
```

Six headers should come back: `Content-Security-Policy`, `X-Frame-Options`, `X-Content-Type-Options`,
`Referrer-Policy`, `Permissions-Policy` and `Cross-Origin-Opener-Policy`. If nothing comes back, the
upload was missing `_headers`.

`pages.dev` does **not** send `Strict-Transport-Security`, and you cannot add it there. You can on a
custom domain: Cloudflare dashboard → **SSL/TLS → Edge Certificates → HTTP Strict Transport Security**.

#### Checking the right build actually went live

A deploy that succeeds can still serve an older bundle if the wrong folder was dragged. Compare the
hashed bundle name on the live site with the one you just built:

```bash
curl -s https://ascendantdao.com/ | grep -o 'assets/index-[A-Za-z0-9_-]*\.js'
grep -o 'assets/index-[A-Za-z0-9_-]*\.js' dist/index.html
```

The two must match. On Windows use Git Bash for this — PowerShell's `curl` is an alias for
`Invoke-WebRequest`, not the real curl, and PowerShell has no `grep`. Copying a Linux one-liner into
PowerShell fails with "The term 'grep' is not recognized".

`npm run headers` now does this too: after the headers it waits until the live site serves the
offline worker in `dist/`, then asks for every file that worker lists, on both addresses.

### The game with no styling (2026-11-26)

**What players saw.** Two players reported "the web page is messed up" on every page: the whole
game on a white page with plain buttons. The page and its scripts ran; the stylesheet did not apply.

**Why.** Cloudflare Pages answers any address that is no file with the home page, as "200 OK",
unless the site has a top-level `404.html`. The site had none (and `_redirects` asked for the same
thing with `/*  /index.html  200`). So a stylesheet or script that was not there was answered with
a web page, and `_headers` told everybody to keep anything under `/assets/` for a year. A browser
refuses a web page as a stylesheet. The wrong answer could then sit in three places a reload does
not reach:

1. Cloudflare's own store for a region (the custom domain only);
2. the player's browser, for a year;
3. the offline worker's store, which never asks again for a file whose name has not changed.

How the real stylesheet's address got that answer was not proven. The likely way: a game left
open looks for a new version every hour, and a request for the new file reached a part of
Cloudflare a few seconds before the new deploy did. So the fix makes that harmless.

**What holds it now.**

- `public/404.html` exists, and `_redirects` has no catch-all. A missing file is answered "404",
  and Cloudflare sends that answer as `Cache-Control: no-store`: nobody keeps it. The offline worker
  refuses a 404 outright, so it cannot store one.
- `public/_headers` keeps only pictures, models, sounds and fonts for a year. Stylesheets and
  scripts have no rule, so Cloudflare sends its default (`public, max-age=0, must-revalidate`): ask
  every time. Returning players get those files from the offline worker's store anyway.
- The game checks at start-up that its stylesheet applied (`src/ui/pwa/styleMend.ts`). If not, it
  fetches it again under a fresh address, applies it, says one line, and puts the good copy back in
  the offline worker's store. It touches no save. If even the fresh copy is wrong, one plain line
  says so. It does nothing on the itch build.
- `scripts/check-dist.mjs` refuses a build without `404.html`, with the catch-all back, or with a
  lifetime on stylesheets or scripts.

**Checks.**

```bash
npm run notfound   # the built dist/ on Cloudflare's own local server: a made-up file is a 404 nobody keeps
npm run headers    # the live site, after a deploy: headers, then every file, then a made-up file
npx playwright test e2e/style-mend.spec.ts   # the game mends a wrong stylesheet, and the save is untouched
```

`npm run notfound` uses `npx wrangler`, as `npm run deploy` does. It needs no login.

**Clearing Cloudflare's store (the owner, in the dashboard).** This needs the Cloudflare account,
so no script does it. It is safe: it clears only Cloudflare's own copies of the site's files.
Saves live in the player's browser and in Supabase, and are not touched.

1. Open <https://dash.cloudflare.com> and choose the `ascendantdao.com` site.
2. **Caching → Configuration**.
3. **Purge Everything**, and confirm.
4. Run `npm run headers`. It ends with `LIVE_FILES_RIGHT` when every file comes back as itself.

Do it when `npm run headers` says a file came back as a web page, or a player reports the game
with no styling. `ascendant-dao.pages.dev` has no such store to clear.

**What to tell a player.** Never "clear your site data" or "clear cookies": a device-only save
lives there and would be deleted. Ctrl+Shift+R (or pulling down to refresh twice on a phone) is
safe. Once this release is live, opening the game is enough: it mends itself.

## Cloud accounts (Supabase)


Ascendant Dao uses [Supabase](https://supabase.com) for sign in / sign out and cloud saves. The free tier is plenty.
This takes about 10 minutes and only needs doing once.

### 1. Create the project

1. Sign up at <https://supabase.com> and click **New project**.
2. Pick a name (e.g. `ascendant-dao`), a strong database password (store it in your password manager), and the region
   closest to you.

### 2. Create the saves table

1. In the project, open **SQL Editor → New query**.
2. Paste the contents of [`supabase/migrations/001_saves.sql`](../supabase/migrations/001_saves.sql) and click **Run**.
3. Do the same with [`supabase/migrations/002_server_updated_at.sql`](../supabase/migrations/002_server_updated_at.sql).
   This makes the database, rather than the player's device, decide when a save was written — which
   is what settles a conflict between a phone and a desktop. A device with a wrong clock loses
   conflicts it should win without it.
4. Check **Table Editor**: a `saves` table exists and shows **RLS enabled**.

See [SECURITY.md](../SECURITY.md) for the dashboard settings that are worth turning on as well.

### 3. Configure sign-in

1. **Authentication → Sign In / Providers → Email**: make sure Email is enabled.
   - *Confirm email* on (recommended): new players must click a link before first sign-in.
2. **Authentication → URL Configuration**:
   - **Site URL**: where the game is hosted (`http://localhost:5173` while developing).
   - **Redirect URLs**: add `http://localhost:5173/**` and later your deployed URL, e.g. `https://your-domain/**`.

### 4. Connect the game

1. **Project Settings → API**. Copy the **Project URL** and the **anon / publishable** key.
2. In the `cultivation-idle` folder, copy `.env.example` to `.env.local` and paste the two values.
3. Restart the dev server (`npm run dev`).

> The anon key is designed to be public. Row Level Security ensures each player can only read and write their own
> saves. **Never** put the `service_role` key in the game or in `.env.local`.

### How saving works

- The game saves locally every 15 s and pushes to the cloud about once a minute when something changed, when you hide
  the tab, and before you sign out.
- On sign-in, the newer save is used automatically. If the device and cloud saves have both progressed, you choose which
  to keep.
- A cultivator created on this device before accounts existed can be claimed into your account on first sign-in.
- The game keeps running offline and syncs when the connection returns.
- `slot` in the table leaves room for multiple characters per account in a future update.

## Fonts


The game ships **no font files**. Everything is set in faces the player's machine already has, which
is why the build is 0.4 MB and why there is no third-party request on any page. Two rules keep it
that way.

**Nothing may come from a font CDN.** The content security policy sets `font-src 'self'`, so a
Google Fonts link is not slow, it is *blocked*. Any face the game uses must be served from the
game's own origin. This is deliberate: it is what makes the "no third parties" line in the Policies
page true rather than aspirational.

**Body text is never decorative.** A brush or high-contrast face at 14px is how an interface becomes
unreadable, and `npm run contrast` and `npm run a11y` will fail it. The split is:

| Token | Used for | What it is |
| --- | --- | --- |
| `--font-display` | The wordmark, `h1`, `h2` | Song-style CJK serif first: the xianxia voice |
| `--font-title` | `h3`, panel headings | A plain, readable serif |
| `--font-body` | Everything else | The system sans stack |

### What it looks like today

`--font-display` leads with **Noto Serif SC**, then Songti SC / STSong / SimSun. Those are the
standard Song-style serifs, and a machine with any of them already renders the titles with the right
voice — vertical stress, sharp triangular serifs, high contrast. Chinese systems have one of them by
default; recent macOS has Songti SC; Windows has SimSun.

A Windows or Linux machine with none installed falls back to Georgia, which is fine but ordinary.

### Before you self-host anything: check whether you need to

The stack already leads with the Song-style serifs that most machines have. Check what yours has:

```powershell
(New-Object -ComObject Shell.Application).Namespace(0x14).Items() | Where-Object { $_.Name -like '*SimSun*' -or $_.Name -like '*Songti*' -or $_.Name -like '*Noto Serif*' }
```

- **Windows** usually has SimSun (part of the Chinese supplemental fonts, present on most installs).
- **macOS** has Songti SC by default.
- **Linux and Android** usually have neither, and fall back to Georgia or a generic serif.

So self-hosting buys consistency for *other people*, not for you. While you are the only player it is
worth roughly nothing, and "not yet" is a sound answer.

### Adding a self-hosted face

#### 1. Install the tool

`pyftsubset` is not a program that exists by default. It ships inside `fonttools`, and `brotli` is
required separately for woff2 output:

```bash
pip install fonttools brotli
```

Without `brotli`, `--flavor=woff2` fails at the last step with an unhelpful error.

#### 2. Get the font

Nothing here downloads it for you. Pick an **OFL-licensed** face — the Open Font License permits
bundling and commercial use, which matters because you are publishing:

- **Noto Serif SC** — the safe choice, matches the stack above exactly.
- **ZCOOL XiaoWei** — lighter, more calligraphic, still readable at title sizes.
- **Ma Shan Zheng** — a genuine brush script. Display only, short strings only; it is unreadable as
  a UI face and must never touch `--font-title` or `--font-body`.

From <https://fonts.google.com>, "Get font" gives you a zip. Note what is actually inside it:
Google now ships these as **variable** fonts named like `NotoSerifSC[wght].ttf`, not
`NotoSerifSC.ttf`. There is usually a `static/` folder in the same zip with fixed weights, and
subsetting a static `NotoSerifSC-Regular.ttf` is simpler and smaller than carrying a weight axis you
will not use.

Put the file somewhere outside `public/` — `art/fonts/` is a reasonable home for the master, the
same way `art/` holds image masters.

#### 3. Subset it to Latin

This is not optional. Full Noto Serif SC is around 10 MB because it carries 20,000+ CJK glyphs; the
interface is in English and needs perhaps 200 of them. A Latin subset in woff2 is 30-60 KB.

```bash
pyftsubset "art/fonts/NotoSerifSC-Regular.ttf" --unicodes="U+0000-00FF,U+2000-206F,U+2190-21FF,U+2E00-2E7F" --flavor=woff2 --output-file=public/fonts/display.woff2
```

Quote the path: these filenames often contain brackets, and PowerShell treats `[` as a wildcard.

Add the CJK ranges back only if the interface starts showing Chinese characters, and then subset to
the exact characters used rather than to the whole language.

#### 4. Declare it

At the top of `src/index.css`, above `:root`:

```css
@font-face {
  font-family: 'Ascendant Display';
  src: url('/fonts/display.woff2') format('woff2');
  font-weight: 400 700;
  font-display: swap;
  /* swap, not block: the title appearing late is better than the page appearing late. */
}
```

#### 5. Put it at the front of the stack

Keep everything behind it as the fallback, so a failed load degrades instead of breaking:

```css
--font-display: 'Ascendant Display', 'Noto Serif SC', 'Songti SC', 'STSong', 'SimSun', ui-serif, Georgia, serif;
```

#### 6. Re-run the gates

Both care: a heavier or lighter face changes perceived contrast, and a display face with poor
hinting can fail at small sizes.

```bash
npm run contrast && npm run a11y
```

#### 7. Check it actually loaded

A woff2 that 404s falls back silently, which is the whole failure mode of self-hosted fonts. After
`npm run build`, confirm the file is in `dist/fonts/`, and on the live site check the network panel
shows it fetched rather than missing.

### What not to do

- **Do not** add a `<link>` to fonts.googleapis.com. The CSP blocks it, silently, and the page
  falls back with no error in most browsers.
- **Do not** ship an unsubsetted CJK font. It is larger than the entire rest of the game by an order
  of magnitude.
- **Do not** set body copy in a brush face, however good the screenshot looks.

## Compliance and accessibility record


What has been done, what is left, and what only you can do. This is a record of engineering work, not legal advice. If
real money, real advertising or an audience in a regulated market ever enters the picture, have a solicitor read the
policies.

Policies live in the app under **Policies** in the sidebar, and are reachable before sign-in from the auth screen.
Their content lives in `src/data/legal.ts` and `src/ui/pages/LegalPage.tsx`.

### Your checklist

| Item | Status | Where |
|---|---|---|
| Check colour contrast | Done. Every token pair passes WCAG AA, enforced by `npm run contrast` | `scripts/check-contrast.mjs` |
| Alt text on images | Done. The game ships no bitmaps in the UI. Meaningful SVGs carry `role="img"` and a label, decorative ones are `aria-hidden` | `src/ui/art/`, `components.tsx` |
| Refund policy | Done. Nothing is sold, so there is nothing to refund, and the page says exactly that | Policies, Payments and refunds |
| Privacy policy page | Done, and it lists the real storage, not boilerplate | Policies, Privacy |
| Fix accessibility | Done, and enforced by `npm run a11y` (axe, WCAG A and AA, desktop and phone): keyboard, focus rings, skip link, focus-trapped dialogs, labelled controls, progress bar semantics, reduced motion | `src/App.tsx`, `src/ui/components.tsx`, `src/index.css` |
| Remove fake reviews | Nothing to remove. The game has never claimed a review, rating or user count | audited |
| Check third-party embeds | Done. Google Fonts removed, so the only third parties left are Supabase (accounts) and Cloudflare (hosting). A content security policy now blocks every other origin at the browser, so an embed cannot creep back in unnoticed | `src/index.css`, `public/_headers` |
| Check copyright on images | Done. All art is original SVG written for this project. Emoji are Unicode characters drawn by the player's own system font, not bundled images | `src/ui/art/` |
| Cookies policy | Done. The game sets no cookies; the page explains the three local storage keys it does use | Policies, Cookies and storage |
| Form consent | Done. Sign-up requires an explicit tick, with the terms and privacy policy readable in place | `src/ui/auth/AuthScreen.tsx` |
| Clear button labels | Done. Audited: every button has visible text or an `aria-label` | audited |
| Check for cookie consent | Not required, and explained in the policy. Storage is strictly necessary or chosen by the player; the anonymous play statistics are asked for once in game and stay off until yes | Policies, Cookies and storage |
| Add real business details | Done. Operator: Kranerr, Canada, with a contact email. No postal address or company number, which is right for an individual rather than a registered business | `src/data/legal.ts` |
| Only collect necessary data | Done. Email, password hash, save, settings. No name, address, birth date, payment details, IP logging or profiling | `src/data/legal.ts` lists all of it |
| Keyboard friendly forms | Done. Labelled fields, real `<form>` submit, `autoComplete` on auth fields, Escape closes dialogs, drawer and chronicle | `AuthScreen.tsx`, `App.tsx` |
| Remove unsupported claims | Nothing to remove. Audited for "guaranteed", "100% safe", "trusted by", user counts and testimonials | audited |
| Terms and conditions page | Done | Policies, Terms |
| Check tracking | Done. No tag managers, pixels or session recording. The only statistics are an opt-in daily row of realm, life and hours, with no identifier (`src/platform/playStats.ts`, `supabase/migrations/003_play_stats.sql`), and `connect-src` permits only the game itself and Supabase | audited, `public/_headers` |
| Check local laws | Done for Canada. The policy follows PIPEDA: named organisation, purposes, consent, retention, access and correction, 30 day response, and the Office of the Privacy Commissioner as the complaint route. It also honours GDPR rights for UK and EU players, names cross-border storage, and states that only transactional email is sent (CASL) | Policies, Privacy |

### What only you can do

1. **Handle erasure requests.** Players delete their own cloud save in game. Deleting the account and its email needs
   you: Supabase dashboard, Authentication, Users, delete. The save row goes with it through the `on delete cascade`
   in `supabase/migrations/001_saves.sql`. PIPEDA expects an answer within 30 days, which the policy promises.
2. **Consider naming a province.** Governing law currently reads "Canada". A contract is usually clearer naming the
   province you live in, for example Ontario or British Columbia. Change `jurisdiction` in `src/data/legal.ts` if you
   want that.
3. **Revisit this if money ever changes hands.** Selling anything brings consumer law, refund rules and sales tax into
   scope, and the Payments page would need rewriting before the first sale.
4. **Keep the policy date current.** `lastUpdated` in `src/data/legal.ts` is shown to players.

### Data inventory

Nothing is collected that is not in this list. It is generated from the same file the privacy page reads, so the two
cannot drift apart.

| Data | Where it lives | Why | Deleted |
|---|---|---|---|
| Email address | Supabase auth | Sign-in and password reset | On account deletion |
| Password (hashed) | Supabase auth | Sign-in | On account deletion |
| Save: cultivator name, realm, stage, play time, full game state | Supabase `saves` row, and the player's browser | Cloud saves and offline play | Delete my cloud save, or account deletion |
| Session token | Player's browser, key `ascendant-dao-auth` | Staying signed in | Sign out, or clearing storage |
| Sound, music, motion settings | Player's browser only | Remembering preferences | Clearing storage |

### Re-running the checks

```bash
npm run contrast   # WCAG AA on every colour pair in the palette
npm run a11y       # axe against the running game, desktop and phone viewports
npm run test       # engine and pacing tests
npm run build      # type check and production build
```

### Security headers

Served on every response. `public/_headers` is the file that matters: Cloudflare Pages reads it out of
the uploaded folder, and the build copies it into `dist`. The same set is mirrored in `vercel.json` for
the spare host, and `scripts/check-dist.mjs` compares the two on every build so they cannot drift apart
unnoticed.

| Header | What it does here |
| --- | --- |
| `Content-Security-Policy` | Only the game's own origin may supply scripts, styles, images, fonts and workers. The single exception is `connect-src`, which also allows Supabase, because that is where saves live. `img-src` and `connect-src` also allow `blob:`, which only this page's own scripts can make: the 3D models' paint is packed in the .glb and handed to the browser that way, and without it every model on the live site was drawn white. `frame-src` and `object-src` are `none`, so nothing can be embedded in the page. |
| `frame-ancestors 'none'` and `X-Frame-Options` | Nobody can put the game in an iframe and pass it off as theirs, or clickjack the sign-in form. |
| `X-Content-Type-Options: nosniff` | A file is treated as the type it was served as, never guessed. |
| `Referrer-Policy: no-referrer` | Outbound links carry no record of where the player came from. |
| `Permissions-Policy` | Camera, microphone, geolocation, payment and the rest are switched off. The game needs none of them, so no script can ask. |
| `Cross-Origin-Opener-Policy: same-origin` | A window the game opens cannot reach back into it. |

`style-src` has to allow `'unsafe-inline'` because React writes inline `style` attributes. Scripts do not
get that exemption, which is the half that matters.

The policy was checked against a real build, served with these exact headers: the game loads, the service
worker registers, Supabase is reachable, and the browser reports no refusals.

### What the host adds, and what it does not

Cloudflare Pages serves the files and adds nothing to the HTML. Verified against the live site: the
page loads with **no console errors at all**, no injected script tags, and no meta tags that were not
in `dist`.

Two response headers do come from Cloudflare rather than from `public/_headers`:

- `Access-Control-Allow-Origin: *` — Pages sets this on static assets. Everything served here is
  public, there are no cookies, and the Supabase session lives in `localStorage`, which this header
  cannot expose. Nothing sensitive is reachable through it.
- `Report-To` / `NEL` — Cloudflare's own network-error reporting, which carries no player data.

`pages.dev` does not send `Strict-Transport-Security`, and it cannot be added there. On a custom
domain it can be switched on in the Cloudflare dashboard under **SSL/TLS → Edge Certificates**.

#### The previous host, for the record

Netlify, used until 16 September 2026, injected a toolbar script (`/.netlify/scripts/hud`) into the
served HTML at their edge. The content security policy blocked it, so it never executed, and the
decision then was to leave it blocked rather than whitelist a hash Netlify could change without
telling us. That decision is moot now: the site is no longer served from Netlify, and the current host
injects nothing.

The principle it rested on still stands. The privacy policy tells players no third-party scripts run
in the game, and the content security policy is what makes that true rather than merely promised.

## Publishing on itch.io



> **Status, 22 September 2026: PARKED. The live itch embed still does not load.**
>
> A real bug was found and fixed — the bundle shipped as an ES module, which is fetched in CORS mode
> by specification and is therefore refused from the opaque origin a sandboxed iframe can give it.
> That fix is verified locally against an opaque-origin frame (gate G29), and it is the cause of a
> blank embed that the itch desktop app would not show.
>
> **It has not been confirmed on the real page**, so it is not known whether it was the only cause.
> The fixed zip may never have been uploaded. Anyone picking this up should start by confirming
> which build is actually live, then read the browser console on the embed — no amount of local
> testing substitutes for that, and two rounds were already spent guessing without it.
>
> None of this blocks anything. The game is published and playable at ascendantdao.com; itch
> is a second shopfront, not the shop.

Kept separate from [SPEC.md (Deploying)](#deploying-ascendant-dao-web--phone) on purpose. The itch build and the web build have
**opposite** requirements, and there are now three output folders that look alike from the outside.
Uploading the wrong one is this project's most expensive recurring mistake — it once nearly wiped
every cloud save — so the two procedures do not share a page.

| Folder | Built by | Goes to | Has cloud accounts |
| --- | --- | --- | --- |
| `dist` | `npm run build` | Cloudflare Pages | **Yes** |
| `dist-itch` | `npm run build:itch` | itch.io | No, by design |
| `dist-a11y` | `npm run a11y` | **nowhere** — it is a test artifact | No |

### Why itch needs its own build

itch runs an HTML5 game in an iframe, served from a subdirectory of `html-classic.itch.zone`. Three
things about the ordinary web build are wrong there, and **each one produces the same symptom** — a
black rectangle where the game should be — so the symptom tells you nothing about the cause:

- **Absolute asset paths.** `/assets/index-x.js` resolves to the root of itch's own domain and
  404s. The itch build sets `base: './'`.
- **The service worker.** A worker scoped to `/` cannot control a page served from a subdirectory,
  and there is nothing to install inside an iframe. `VitePWA` is disabled for this mode.
- **Cloud accounts.** Sign-in redirects into a third-party iframe are awkward, and the browser may
  partition or evict the storage the session lives in. The itch build keeps saves on the device.

`scripts/check-itch.mjs` checks all three after every itch build, so the failure happens on your
machine with a sentence explaining it rather than on the page with a black rectangle.

### Build it

```bash
npm run build:itch
```

That writes `dist-itch/`, checks it, and packs `ascendant-dao-itch.zip` with `index.html` at the
**root of the zip**, which is what itch requires — a zip with the game one folder down is not
recognised as playable.

### Upload it

1. itch dashboard → your project → **Uploads** → upload `ascendant-dao-itch.zip`.
2. Tick **This file will be played in the browser**.
3. Kind of project: **HTML**.
4. Embed size around **1280 × 800**, with **fullscreen button** enabled. The game is responsive and
   works down to phone width, so a smaller frame is survivable, but it is a dense interface.
5. Set **Mobile friendly** on — the layout has a phone mode.

### Say what the itch build is

The local-saves split is deliberate, and it is worth one line on the page so nobody feels misled:

> Saves in the browser version here stay on your device. For cloud saves that follow you between
> machines, play at ascendantdao.com.

### Page art

```bash
npm run shots
```

Seeds a save, drives the real game with Playwright, and writes six screenshots plus an animated
630 × 500 cover into `screenshots/`. Re-run it whenever the interface changes and the page pictures
can never drift out of date with the build.

`npm run icons` additionally renders the title lockup to `screenshots/wordmark-1800x600.png`
(transparent) for laying over cover art.

For generated art, the prompts are in [`art/`](../art/README.md): MONSTER-, PORTRAIT- and
OTHER-ART-PROMPTS.txt, each written by `npm run prompts` with the filename every result must be saved
as. (The cover, background and header prompts lived in a file since retired; the finished images
are in art/.)

| Asset | Size |
| --- | --- |
| Cover | 630 × 500 (shown at 315 × 250) |
| Screenshots | any; 1440 × 900 here |
| Background | 1920 × 1080 or larger, kept very dark |

### AI disclosure

itch has an AI-disclosure setting on the project page. If any of the art is generated, say so. It
costs nothing, and misrepresenting it is the kind of thing that gets a page taken down.

### Release checklist

Everything a command can answer is now answered by a command. Run these two, then do the four
things below that only a person with the itch dashboard open can do.

```bash
npm run verify      # lint, 303 unit tests, contrast, build, 26 accessibility tests
npm run itch-check  # builds the zip, then plays it nested in a real iframe
```

- [x] `npm run verify` passes — lint, tests, contrast, build, a11y
- [x] `npm run build:itch` ends with **check-itch: dist-itch is ready to upload**
- [x] **Played nested and framed**, which is what itch actually does to it (gate G29): the game
      loads from a numbered subdirectory inside an iframe, a character can be made, no asset escapes
      the game folder and no service worker is registered
- [x] **Made a character, reloaded, and the save came back** — checked in the frame, where storage
      is most likely to be blocked
- [x] Cover and screenshots generated by `npm run shots` into `screenshots/`
- [ ] `ascendant-dao-itch.zip` uploaded and marked playable in the browser
- [ ] Cover, screenshots and description pasted into the page
- [ ] AI disclosure set honestly
- [ ] The page says saves are local, and links to `ascendantdao.com`
- [ ] Opened the **published** page and played it there — the harness reproduces itch's nesting and
      framing, but it is not itch, and only the real page proves the real page

### Updating the game later

**itch and Cloudflare are completely separate.** Nothing links itch to this repository or to
`ascendantdao.com`; itch hosts the zip that was uploaded to it and nothing else. Deploying
the web build does not touch the itch page, and updating the itch page does not touch the web build.
Every game update therefore needs the zip sent again.

Everything on the *page* is set once and stays set: the description, tags, cover, screenshots, embed
size, mobile-friendly and fullscreen flags, AI disclosure, pricing.

The exception, and the one that quietly publishes an unplayable game:

> **"This file will be played in the browser" belongs to the FILE, not to the page.**

Drag a new zip in and it arrives as a new upload with that box unticked, so visitors get a download
link for a zip they cannot run. It looks exactly like a successful update. If you upload by hand,
re-tick it every time and then load the page once to confirm the game appears rather than a
download button.

#### The whole release, as two commands

```bash
npm run verify     # lint, unit tests, contrast, build, accessibility
npm run itch-push  # builds, proves it works nested in an iframe, then pushes with butler
```

`itch-push` uses [butler](https://itch.io/docs/butler/installing.html), itch's own upload tool. It
pushes to a *channel* — the same slot every time — so the browser-playable tick and every other
setting survive the update. That is the real reason to use it rather than the bandwidth.

Butler needs installing once and `butler login` once; it stores its own credential and this
repository never sees a key. Until it is installed, `npm run itch-push` says so and tells you what
to do by hand instead.

#### What cannot go wrong

The itch build has no cloud accounts, so its saves live only in that browser, on that origin. It
cannot read, write or damage a save belonging to the web build, and the two can be different
versions indefinitely without either noticing. A stale itch build is merely old, not broken — which
is not true of two web deployments sharing one Supabase project, where an older build refuses a save
written by a newer one.

### What the frame harness covers

`npm run itch-check` stages `dist-itch` into `dist-itch-nest/html-classic/2847361/` and loads it in
an iframe that is **cross-origin** (the page on `localhost`, the game on `127.0.0.1` — same machine,
different origins, so the browser applies its third-party storage rules) and carries **itch's own
sandbox allow-list**. A same-origin plain iframe proves much less than it looks like it does.

It exists because all the ways this build can fail look identical from the outside — a black
rectangle — and none of them reproduce on a dev server at the root of localhost:

- an absolute asset path resolves against itch's domain instead of the game folder and 404s;
- a service worker scoped to `/` cannot control a page served from a subdirectory;
- anything waiting on a cloud sign-in never finishes, because this build has no accounts at all;
- storage is partitioned or refused outright for third-party frames, which is why every
  `localStorage` call in the game is wrapped in try/catch and none of them are load-bearing.

### Why the itch build is not an ES module

The web build ships a `<script type="module">`, which is what Vite emits and what every modern
tutorial assumes. The itch build ships a plain `<script defer>` instead, and both halves of that are
load-bearing.

**Not a module**, because a `type="module"` script is fetched in CORS mode *by specification*,
whatever attributes it carries. itch runs the game in a sandboxed iframe, and a sandbox without
`allow-same-origin` gives the document an **opaque origin** — at which point requests to its own
folder count as cross-origin and need `Access-Control-Allow-Origin` headers that a static host never
sends. The browser discards the bundle and leaves an empty `<div id="root">` on a transparent body,
which renders as the colour of itch's page. It looks exactly like a failed upload. Vite's
`crossorigin` attribute is stripped for the same reason; removing it fixes the stylesheet but not
the script, because the script's CORS mode comes from being a module, not from the attribute.

**`defer`**, because a module is deferred by the spec and a classic script is not: without it the
bundle runs in `<head>` before `<body>` exists, React dies with "target container is not a DOM
element", and the page is blank in every browser, sandbox or not. Swapping the type without adding
`defer` trades one blank page for another.

The build also inlines its CSS into that one bundle, which falls out of the IIFE output and is a
small bonus: one request fewer, and no stylesheet to be refused either.

This cost a published page that showed nothing while the same zip ran perfectly in the itch desktop
app — which has no sandbox, and so has none of this. Gate G29 now loads the bundle from an opaque
origin, which is the only configuration that catches it.

### When the frame is blank on the real page

The harness passing means the *build* is good, so a blank frame on itch is the page or the upload.
Right-click the black area → **This Frame → Open Frame in New Tab**. If the game runs there, the
build is fine and the problem is the embed. If it fails there too, open the console: the first red
line names it, and it is usually a 404 for an asset (wrong file uploaded) or a blocked request
(a privacy extension blocking `html-classic.itch.zone`, which is common and not your fault).


---

# Part 4 - Ideas not yet built

## Roadmap (2026-10-08)

The order the big pieces are built in, one at a time, each finished before the next starts. Bug
fixes and players' suggestions go into every update alongside whichever stage is underway. The
public version is a page the owner shares with players.

1. **A living world.** Real 3D models for townsfolk, cultivators, beasts and buildings, with walk
   and fight animations (Meshy, with the owner's go-ahead on credits; the loader has to learn more
   than the two player models first). Towns keep a day; beasts roam their grounds; your companion,
   disciple at your side and tamed beast walk with you; a tamed beast can be ridden.
2. **Tribulation, in person.** The tribulation as an event in the walk: bolts that can be seen and
   dodged, formations and treasures raised, a companion who takes a strike. The idle way stays.
3. **Your sect, in person.** The founded sect as a place to walk; raids met at the gate; sect
   disciples with names, faces and small stories.
4. **The story continues.** Acts II–IV, from the owner's outline (`../story/`), once it is ready.
5. **Hands-on crafting.** Optional skill play for alchemy, forging and talismans; idle unchanged.
6. **The Heavenly Ranking of real players.** Shared rankings, duels against other players' saved
   builds, gifts between friends (Supabase, with row level security).
7. **Festivals of the calendar.** Real-date festivals with their own secret realms and keepsakes.
8. **Beyond Dao Ancestor.** The Immortal Realm: a new map above the clouds, and a reason to ascend
   that carries into the next life.
9. **On Steam and on phones.** Desktop and phone releases on the same cloud save.

Stage 3's order from here (the owner, 2026-10-10): disciples' stories and errands (faces later),
then named NPC elders, tournaments by rank, alliances and wars, and the travelling merchants; then
"3D moves for the world". Built so far: the stories and errands, the elders, the tournaments, alliances and wars, and the travelling merchants.

Smaller pieces waiting for a step of their own (players' suggestions, 2026-10-10):

- **Travelling merchants.** Built (see "Travelling merchants").


## Ideas from the genre


**Tier 1, 2 and 3 are all built.** What follows is kept as the record of where each came from and
what it was meant to do. Anything still unbuilt is marked.

Researched from cultivation novels and from what the better cultivation games actually do well.
Ordered by how much each one serves the brief: **a long game with a lot of interaction, not one you
speed through.**

---

### Tier 1: strongest fit for the brief

#### 1. Closed-Door Seclusion (闭关) — BUILT (M11 §1)

The most canonical thing in the genre that this game does not have. You seal the cave and commit to
a fixed stretch of time. While seclused:

- Cultivation runs at a large bonus, and stability decays more slowly.
- You **cannot act**. Missions expire, the auction opens and closes without you, a rival overtakes
  you, a raid hits your sect and you hear about it afterwards.
- Coming out early forfeits most of the bonus and costs Dao Heart.

Why it fits: it is a **real trade-off with a real cost**, and it is the single best answer to "how do
I make waiting feel like a decision instead of an absence". It also makes the auction and world
events matter more, because now you are choosing to miss them.

#### 2. Spiritual Sense (神识) — BUILT (M11 §2)

A stat the genre leans on constantly and this game has no equivalent for. It would govern:

- How many treasures, puppets and formations you can run at once, replacing the flat slot counts.
- Opportunity discovery rate, and whether you spot an ambush before it lands.
- Soul-path attack and defence.
- Alchemy precision: sensing a pill about to fail while there is still time to correct it.

Why it fits: it **ties existing systems together** instead of adding a new one beside them. Slots
currently come from realm alone, which is a flat gate; making them come from a stat you can invest in
gives you another axis to build along.

#### 3. Master and Disciple (师徒) — BUILT (M11 §3)

Take a master, and much later take disciples of your own.

- A master gives a technique, a manual, occasional guidance at a bottleneck, and a favour you can
  call in once.
- Taking a disciple costs your time but gives you a second set of hands: they gather, they run
  missions, and eventually they can be sent where you cannot go.
- Your sect's disciples already have loyalty and talent, so much of the machinery exists.

Why it fits: it is the genre's core relationship, and it gives the late game something to do besides
accumulate.

---

### Tier 2: good, more contained

#### 4. Life-and-Death Duel (生死战) — BUILT (M13 §3)

A duel you cannot flee, staked on something real: a treasure, a technique, a rival's setback. Winner
takes the stake. Losing costs you the stake and a serious injury. Slots into the rival system.

#### 5. The Ranking Stele — BUILT (M13 §2)

A public list of the region's cultivators by strength, with you on it. Rivals rise and fall on it
over time. Climbing it draws challenges. A cheap, very genre-accurate way to make the rival system
visible and competitive rather than a menu.

#### 6. Spirit Vein Territory — BUILT (M13 §5)

Contest and hold spirit veins on a regional map. A held vein pays daily and raises your sect's
cultivation. Other sects want it. Extends the sect you now own into something with a frontier.

#### 7. Heart Demon Trials — BUILT (M13 §4)

At each major realm, a scripted inner trial where your past choices are quoted back at you: the
opportunity you took the selfish branch on, the companion you dissolved a vow with, the disciples you
expelled. Pass on Dao Heart and karma rather than combat power.

Why it fits: it makes karma and past decisions **consequential** instead of a number that adjusts a
multiplier.

#### 8. Pill Toxicity and Resistance — BUILT (M13 §1)

Pills already exist; the genre's rule is that leaning on them poisons you. Repeated use of the same
pill raises resistance and toxicity, forcing variety and eventually a purge. Turns "always take the
best pill" into a managed rotation.

---

### Tier 3: bigger, later

#### 9. Ascension and the realms above Spirit Severing — BUILT (M14)

Dao Severing, Immortal Ascension, and the tribulation that ends a mortal-world game. A natural cap
for a long game, and the obvious place for the rank 1 treasures to matter.

#### 10. A Region Map — BUILT (M15 §1)

Replace the abstract "explore" with places that have their own beasts, herbs, sects, weather and
danger. Travel costs days. Makes the world a place rather than a dropdown.

#### 11. Gu Cultivation (from *Reverend Insanity*) — BUILT (M15 §2)

A whole parallel path: refine and feed Gu worms, each granting exactly one ability, with upkeep that
never stops. Dark, resource-hungry, and genuinely different from the orthodox path. Large, but the
most distinctive thing on this list.

---

### Sources

- **Battle Through the Heavens** — the ranked Heavenly Flame list, and devouring to climb it. Already
  built as the Heavenly Treasure Ranking.
- **Reverend Insanity** — Gu as "the essence of heaven and earth", and treasures that must be refined
  and nurtured rather than picked up. Subduing came from this.
- **Coiling Dragon / Stellar Transformations** — elemental essences as rare world objects.
- **A Will Eternal / Renegade Immortal** — a sect as living people with their own talent and loyalty.
- **Amazing Cultivation Simulator** — sect management as a colony sim: feng shui, disciple
  assignment, invasions, subjugating monsters. The closest existing game to what this one is becoming.
- Auction halls, the ranking stele, closed-door seclusion, master-disciple bonds and life-and-death
  duels are common furniture across the genre rather than any one author's invention.

## The Path Beyond the Dao (2026-11-06)

Six more realms past the Nameless One, 36 to 41: Void Walker, Abyssal Origin, Unbound Existence, Beyond
Creation, The Unwritten, True Eternity. Six hunting grounds in three pairs (a realm needs two places), 36
creatures, the Abyssal Pearl and Unwritten Ink, four gear tiers, three dungeons, two secret realms, two
masters, six encounters. Powers in `src/engine/systems/beyondPath.ts`, numbers in `src/data/beyondPath.ts`:

- Void Walker: a daily walk through the gaps, each gap harder (×1.16) with a growing purse; home with it all, or half if a gap beats you.
- Abyssal Origin: one pact, one bonus given for another; a new one once a day, broken any time.
- Unbound Existence: one rule untied: a fifth belt slot, a treasure slot or a companion slot; a day to change.
- Beyond Creation: a being made once a life, an ally growing with five boss parts and ink.
- The Unwritten: once a life, undo the last failed breakthrough or tribulation, or lift a curse. Taking back a story choice was left out: the story's branches build on each choice.
- True Eternity: age stops mattering, and an endless ladder of fights adds attack and vitality up to +40%, with a board on the Heavenly Ranking.

Migration 011 widens the realm checks to 41, adds six power ceilings and the `eternity` column. It must run before the game update goes live.

## Dao abilities, Release 1 (2026-11-06)

The plan is `docs/DAO-ABILITY-IDEAS.md`. Numbers in `src/data/daoAbilities.ts`, which abilities are awake in
`src/engine/systems/daoAbilities.ts`, and what each does at its moment in `src/engine/systems/combat.ts`.

Daos are kept across lives: `legacy.remembered` holds the furthest level and progress, and `awakenDaos`
(`systems/memory.ts`) sets `state.daos` to what the realm can hold, at rebirth and at each new realm, so every
other reader of a Dao's level sees only what is awake. Dao Memory lost its catch-up, which had nothing left to
do, and keeps its insight bonus. Save version 97.

Kept levels wake a realm later than they could be learned (`DAO_WAKE_DELAY`), and a Dao still waking stands full,
takes no insight and pays only its woken level. `docs/SECOND_LIFE_REPORT.md` (`npm run pacing`) measures it.

## The own-Dao gate and the Three Thousand Daos (2026-11-06)

From O_foR_LiL_olD's idea. A realm's ask for your own Dao at level L can also be met by L + 2 Daos at Unity
(`unityInPlaceOfOwn`). The Universe page counts the Three Thousand: the 82 Daos, each once at Unity, and the owner's
2,918 small Daos (`src/data/smallDaos.ts`), which come at 100 per epoch formed, 30 per realm past Dao Ancestor, and
698 shared across the Daos at Unity, for +0.5% attack, vitality and cultivation per hundred. Worked out from the
legacy, not saved, and none until the first epoch has formed. They are names only: no abilities.

Next after Dao abilities Release 3: Enchanting (XjoeCZOP), approved by the owner, not built.

## Dao abilities, Release 2 (2026-11-06)

48 utility abilities in their own slots, the same count as the combat slots. Most changes are one line at the
place the number is used, each reading `abilityValue`; the plain bonuses are in `daoAbilitySources`. The Wheel and
Where Roads Begin work from birth through a remembered level (`abilityFromBirth`), because a new life's realm cannot
hold those Daos yet. Several ideas in `docs/DAO-ABILITY-IDEAS.md` needed things the game does not have (bag limits,
forge fuel, salvage, gear keeping temper) and were reshaped; the data file is what is built. Save version 98.

The balance bot used to take every breakthrough pill before each attempt and stalled on toxicity. It now takes the
one made for the realm and waits out toxicity.

## Dao abilities, Release 3 (2026-11-06)

Each of the 82 Daos gains one named effect at Unity while its ability is awake (`atUnity`), and each of the 12 fused
Daos holds both parents' abilities with no slot and adds one effect (`fusedIs`). The words are in
`src/data/daoUnity.ts`; each is worked at the moment it happens, in the system it belongs to. Save version 99.

## Small requests and the combat queue (2026-11-07)

The Character page says what each grade gives. The guide has a stats page (`src/wiki/stats.tsx`). Formations keep named
layouts (`formations.presets`, up to 6). The Combat page finds a beast by name and has a queue of so many kills of each
(`systems/combatQueue.ts`, up to 10 jobs). Save version 100.

High recipes' experience is capped at about what the best ordinary recipe pays for the same time (`HIGH_XP_PER_SEC`).
A profession 40 or more levels below its realm's ceiling learns ×2 faster (`realmInsightMult`; it was ×2/×3/×5, and a
new craft went from 1 to 33 in a minute for an immortal).

Past level 99 the XP curve doubles every 14 levels, not 7, so 99 to 120 costs about half what it did; up to 99 it is
unchanged, and it is the same table for professions and paths. A Treatise on the Crafts (one clear in ten, only in a dungeon whose lord
is within a realm of yours, `rollTreatise`) doubles profession XP for 30 minutes and never builds resistance (`PillEffect.book`). Sect missions pay 1.5× contribution.

## The immortal realms' challenge (2026-11-07)

Measured first: from Spirit Severing on, a cultivator in realm gear with no healing never fell below about 94% health,
even against region lords. Two causes: armour sat at the 75% cap (`damageReduction`'s yardstick grew by a little each
realm while defence grew a thousandfold), and a beast's blow fell from about a seventh of its realm's health at Core
Formation to under a hundredth at Dao Ancestor.

- A cultivator's own armour (`ward`) is weighed against `PLAYER_ARMOUR_SCALE` (4) times their realm's defence, so it
  never caps; monsters keep the old yardstick, so kill speed and what it pays are unchanged.
- From Nascent Soul each realm's beasts bite as hard, for their realm, as Core Formation's (`monsterThreat`, ×2.5 at
  Nascent Soul to ×9.5 at Dao Ancestor).
- From Earth Immortal a lord grows 25% a realm in attack and health, paying path XP and stones to match
  (`lordGrowth`, stopping at Dao Ancestor). Checked against the Heavenly Ranking: the typical player of each immortal
  realm stood 3 to 14 times the power of its strongest lord, and now stands 1 to 6 times.
- An immortal breakthrough (into Earth Immortal and every immortal realm after) asks for a lord of your own realm
  beaten in this life (`realmLords`, the `kill_<id>` stat).
- A defeat, away or not, already only ends the fight and sends you to meditate; nothing is lost.
- Comparing yourself with a beast (`powerAgainst(..., true)`) weighs your armour as the fight does.

## Enchanting (2026-11-07)

The thirteenth profession (XjoeCZOP's idea), opening at Core Formation beside Artifact Forging. It inscribes glyphs
(`data/enchanting.ts`, `GLYPH_ITEMS`, category `glyph`) from ore and herbs: 13 kinds in 8 grades, four to level 99 a
few levels apart and four past 99 with the immortal world's materials. Weapon kinds: attack, accuracy, critical
chance, attack speed, lifesteal. Robe: health, evasion, health regeneration, soul defence. Treasure: maximum qi, qi
regeneration, loot chance, profession speed.

A glyph is set into a socket of a gear slot on the Enchanting page (`systems/enchanting.ts`, `state.enchantments`,
save version 101). Like refinement it belongs to the slot, not the piece. Two sockets to a slot, a third at Enchanting
99 (`THIRD_SOCKET_LEVEL`); one of each kind to a slot; setting a glyph over another loses the old one. Glyph prices sit
under the market's wage ceiling. Gathering tools (axe, pickaxe, sickle) are the next release.

Gathering tools (Enchanting's second release): an axe, a pickaxe and a sickle (`data/gatheringTools.ts`) in eight grades
forged at the anvil, levels 8 to 119, set up in the tool rack (`crafting.axe/pickaxe/sickle`, save version 102) from a
Tool panel on Woodcutting, Mining and Herb Gathering. Each adds speed (+5% to +45%) and double-haul chance (+2% to +16%)
to its own craft alone (`gatherToolBonus`). Tools hold glyphs too: Swift Swing (speed) and Bountiful (double haul),
glyph slot `tool`, which help that tool's work and nothing else.

## The Supporter Pack (2026-11-07)

A one-time purchase (about $5) that sells no power. It opens room: 8 cultivators on an account instead of 6, and
twice the gear sets, formation layouts, work queue and combat queue (`engine/supporter.ts`, `roomFor`); the Plum
Blossom theme; a mark on the Heavenly Ranking and a name on the supporters list, each only if the supporter chooses.

Whether an account has it lives on the server, never in a save: `supporters` (migration 012), written only by the
payment webhook (`supabase/functions/supporter-webhook`, Stripe Managed Payments, `Stripe-Signature` checked with the
webhook secret; the Payment Link carries the account as `client_reference_id`)
with the service role key on the server. Only a checkout from the pack's own Payment Link opens it
(`SUPPORTER_PAYMENT_LINK`, the plink id; the webhook answers 500 without it so Stripe retries), a delayed payment
opens it when `checkout.session.async_payment_succeeded` arrives, and a whole refund or a lost dispute
(`charge.dispute.closed`) closes it (`decide.ts`, fair-play audit F4, 2026-12-07). Players read their own row and change only `show_mark` and `list_name`;
the functions `supporter_marks_among` and `supporter_names` (migration 014, which replaced two views
the Supabase advisor called critical) show everyone only what supporters chose. The game reads it at
sign-in (`platform/supporter.ts`) and keeps it on the device for offline play. Until `VITE_SUPPORTER_CHECKOUT_URL`
is set in the build, Settings says the pack is not on sale and the Payments policy keeps saying nothing is sold.
The itch build has no accounts, so no pack: a tip on the itch page instead.

Heaven measures the one who calls it (2026-11-07, XjoeCZ): a body past what its realm's gear gives
(`STORM_REFERENCE_HP`, 3.5 × the realm's health) draws a storm whose bolts grow with its health to the power
`STORM_GROWTH` (0.75): health ×100, bolts ×32 (`stormMeasure`, in `setup`, so the idle storm, the storm by hand and
the walk's storm alike). A cultivator in realm gear meets exactly the realm's own storm, so the tribulation report
does not move.

## Sect halls: sects players run together (2026-11-07, release 1)

From XjoeCZ's request, approved with an invite code and a public list, in the spirit of clan games. Release 1:
found a hall from your own sect (My Sect), up to 20 members founder included, one sect to an account; join by an
8-letter invite code (shown only to the founder, renewable) or from the list of open halls; leave, send a member
away, disband; the roster shows names and realms only. All through the database's own functions
(`supabase/migrations/013_sect_halls.sql`, `platform/sectHalls.ts`); nobody reads the tables directly. The owner's
`hidden` flag takes a hall off the list and stops joins. UI: the Sects tab of Fellow Daoists (`ui/SectHallPanel.tsx`).
Next: donations, sect levels and perks, and a weekly sect goal; then sect wars.

## Numbers you can trust, release 1 (2026-11-13, roadmap stage 36)

The outside review of 2026-11-12 (`docs/reviews/2026-11-12/`) found places where a page and the game
disagree. Each was reproduced in a test (`src/engine/numbersYouCanTrust.test.ts`) before it was fixed.
Save version 110.

- **Burning years (F37).** The years come off the bonus before the lifespan share is applied, so at
  +100% lifespan a 25-year burn cost 50. The bonus now loses `years / lifespanShare`, so the burn,
  its blocker and its question all agree.
- **The Vow of Few Years (F29).** `effectiveLifespan` clamped a negative share to zero, so the vow
  paid 40% more imprints for nothing. The share is now honest, with a floor of 25%
  (`LIFESPAN_SHARE_FLOOR`). A life already sworn to it when this shipped keeps its lifespan
  (`player.lifespanCutWaived`, set by the migration); the next one sworn pays in full.
- **Every life counts (F31).** `pastLives` keeps only the last 50. The wheel's turnings, the furthest
  realm and the best climb (for "ground an earlier life walked") are now kept in
  `legacy.lifetime`, updated as each life ends, and rebuilt from the lives on record for old saves.
- **World bosses (F36).** A boss returned only once the last was claimed, so a fall you had no share
  of held the next one back forever. It now returns on time; an unclaimed share is paid as it goes.
- **Secret realms (F35).** Entering one now breaks off a hunt, dungeon or invasion, and no fight
  starts (by hand, the queue, a trial or an invasion) while you are inside.
- **Seek the Dao (F47).** Insight a full Dao banks, and insight into your own Dao, now count toward
  the daily task, as much as was actually taken.
- **Saving (F51).** Save now, import and restore say whether this device really kept the save.
  The Settings subtitle reads the real intervals (15 seconds here, 5 minutes to the account).

## Numbers you can trust, release 2 (2026-11-13, roadmap stage 36)

Same save version (110); every new field is optional, so old saves need no migration.

- **Gu (F15).** A card's days of food counted its neighbours' bills without the Gu Dao's saving.
- **Cave abode (F20).** The page shows the density cultivation uses, cave heaven included
  (`caveHeavenDensity`), and room caps from `roomCapAt`, which stops at each room's own maximum.
- **Gear (F10).** The Storage Ring compares your final combat numbers before and after
  (`systems/gearCompare.ts`, through `playerStats`), with the items' own numbers folded beneath.
- **Dao ready (F09).** `isDaoReady` asks for a catalyst you hold at a Dao Barrier, unless an
  epiphany assures it, as the breakthrough itself does.
- **Bodies (F17, F18).** An awakened heaven body counts as genius at the Heavenly Gates
  (`physique.awakened`), as the rule always said. Fusing names the grade it is fixed at and what of
  the two bodies is lost. The catch-up rule (a passed rank at a quarter, certain) is as designed.
- **Treasures (F19).** Tempering stops below the ranks only devouring reaches (`devourOnlyRank`), and
  a tempering that climbs asks first, naming what the treasure becomes and any change of element.
  A treasure taking the next place's identity is the Ranking's design and is unchanged.
- **Travel (F13).** A journey keeps the length it began with (`map.departedOnDay`, `journeyDays`).
- **Sect missions (F22).** A perilous mission has no clock until accepted; its count starts then.
  Declining one not yet accepted is free; a new board keeps one accepted.
- **Clan births (F28).** A child is born of the companion recorded when it was conceived.
- **Seclusion (F32-F34).** A term counts from the second it was sealed (`startedWorldSec`), and the
  countdown includes the River's Bank. Terms keep the game's calendar: 361 days for "A year and a
  day", 3,600 for ten years, and the 30-day term is "A month sealed". The report says the insight
  taken in and where, and when Daos could take none; repeated terms ended unread add up, and when
  repeat has already sealed you in again the report says so and offers to stop after this term.

Left open from the review: the daily pill past realm 4 (F48) and the disciple ceiling (F23) are
balance questions, Codex (F41) and Guide targeting (F50) belong to stage 39.

## A front door, release 1: the main menu (2026-11-13, roadmap stage 37)

The game opens on the main menu every time (`ui/auth/TitleScreen.tsx`); it used to show once and
then step aside, so a returning player opened onto the sign-in form or the roster. The menu is
`session.menu`, and the session goes on resolving behind it.

- **Continue** (`continueTarget`) names the cultivator it opens: name, realm and stage, last played,
  and where it is kept. Signed in, it is the account's most recently played; signed out, the one
  on this device. With none it reads **Begin your journey**, which on the web plays on this device
  without an account. It is focused on arrival, so one key carries on.
- A device cultivator later signed into an empty account is offered to it (the claim screen, now
  for device saves as well as those from before accounts). Once claimed, the device remembers the
  account (`deviceClaimedBy`) and Continue asks for a sign-in rather than opening the stale copy.
- **New cultivator** and **Cultivators & saves** when signed in; **Account** opens the sign-in forms
  (now with "← Main menu" and "Play on this device without an account") or, signed in, the account
  and Sign out. **Guide** (web), **Settings**, **Updates** (the update log, marked New when unread),
  **About** (no longer says "nothing to buy"), the Discord and the legal links.
- **Main menu** in the game (Settings and the account chip) saves, pushes and puts the game down,
  still signed in (`session.returnToMenu`). "Leave game" is gone; Sign out stays for accounts.
- **Open straight into the game** (device setting `skipMenu`, off by default) skips the menu once per
  page load when there is a cultivator to continue.

## A front door, release 2: one place for saves (2026-11-13, roadmap stage 37)

The save tools are one set (`ui/saves/SaveTools.tsx`), used in Settings on the game being played and
from the main menu's **Cultivators & saves** on the device's own cultivator with no game open (for
a player without an account and on itch; signed in, that button opens the account's roster).

- **Your save** (Settings) says apart what is kept on this device (with the time of the last write,
  or that the device is refusing it) and what is in the account (up to date, syncs soon, offline,
  failed, and when it last synced).
- **Save as a file**, or as text to copy.
- **Earlier copies**: each one is looked at before it is restored.
- **Bring a save in** from a file or pasted text. It is read first (`platform/savePreview.ts`, through
  the same validation and migrations as loading), and shown as a card beside the cultivator it
  would replace: name, realm and stage, life, play time, when it was saved, and whether it was
  changed outside the game. A save the game cannot read, or one from a newer version, says so.
- Whatever an import or a restore replaces is kept as an earlier copy first, so it can be undone;
  the browser now keeps five copies (`BACKUPS_KEPT`) so these do not push out the hourly ones.

## A front door: the guest cultivator (2026-11-18, a player's idea on Discord)

Signed in, the main menu has **Guest cultivator**: one throwaway cultivator kept on this device only, to try a
path or a build without touching the account's own (`platform/session.ts`, `playGuest`, `GUEST_SAVE_KEY`).

- It has its own place on the device (`ascendant-dao:guest:0`), apart from the device's own cultivator, so it
  never overwrites that one and is never offered to an account to bring in.
- It is played in 'local' mode with the account still signed in: nothing syncs, and `session.account` is null,
  so the ranking, gifts, sect features and reminders leave it out. The Supporter Pack's room is not shown.
- Main menu goes back to the account's cultivators. **Start over** (with a question first) lets the guest and
  its earlier copies go, so the next one begins anew.
- Tests: `platform/sync.test.ts`, "a guest cultivator, signed in".
- A sandbox ("Ascendant Dao Lite": faster time, pages open, a chosen realm) is a bigger, later idea and is not
  part of this.

## A front door, release 3: the Cultivator Overview (2026-11-13, roadmap stage 37)

A page of its own (`ui/pages/OverviewPage.tsx`, `overview` in `UNLOCKS`, opening at Qi Refining,
Level 3, just after the World), at the top of the sidebar. It owns nothing: every line is read from
the system it describes, and every line leads to the page where it is done.

- **Who**: name, realm and stage, which life, and the years of this life left (with the lifespan
  warning the top bar gives).
- **Now**: what you are doing (`activityLabel`, shared with the sidebar), with a way to its page;
  behind a sealed door, when it opens; on the road, how far is left.
- **Next**: the same goal the top bar shows (`nextGoal`), and what it opens.
- **Waiting for you**: the sidebar's dots in words (`ui/attention.ts`, which both read): daily tasks
  to claim, a finished sect mission, the Martial Stage, a starving Gu, master and disciples, an
  opportunity, an unsubdued treasure, an egg and an empty incubator, your own sect, a besieged
  town, open secret realms and a fallen world boss. Only pages you have.
- **The queue**: the job under way, or that nothing can start; jobs stopped with their reasons; the
  queue panel itself.
- **Wearing off**: injuries, and pills with a quarter of an hour or less left.
- **Your goals**: the items you track, as in the sidebar.

## World events in Combat, release 1 (2026-11-14, roadmap stage 38)

The Combat page has four sections (`PageTabs`): **Hunting** (the hunting grounds, the world below and
the places above you, and the beast search), **Dungeons** (the dungeons and the Dao trials), **World
Events** and **Preparation** (talismans, auto-heal, the talisman belt and gear sets). What is under
way stays above the sections, whichever is open: the fight, a town at war, a note when you are
inside a secret realm, and the last defeat. A Go target names a section: `combat:dungeons`,
`combat:talismans`, `combat:events`, or one event tab, `combat:events-realms`, `-boss`,
`-invasions`, `-festivals`.

**World Events** (`ui/pages/WorldEventsPage.tsx`) moved here from the map's window, with tabs for
an **Overview**, Secret Realms, the World Boss, Invasions and Festivals. The Overview lists what is
under way (a realm run, the gate you hold), what is ready to claim (a fallen boss), what is open to
you now (a besieged town, realms you can enter, the boss and your assaults left, a festival), and
the next three realms that fit your realm, with when they open; each line opens its tab. The tab
carries a dot when something is waiting. The map's World Events button, the Overview page, the Codex
sources, the notifications and every line of text that named World Events now lead here.

One dangerous encounter at a time (stage 36): entering a secret realm breaks off a hunt, dungeon or
invasion; a world boss assault is resolved at once and leaves what you were doing running.

## World events in Combat, release 2: a look before you enter (2026-11-14, roadmap stage 38)

- **Secret realms**: each card has "Before you enter" (`RealmPreview`): the beasts, the strongest of
  them on the first floor and on the floor before the guardian (`MONSTER_SCALE_PER_FLOOR`), the
  guardian (`GUARDIAN_SCALE`), each as power against yours; your power and vitality now; the
  supplies (up to `SUPPLY_USES` of your healing pills, taken below half vitality); what the herbs,
  treasure chambers, guardian's hoard and inheritance stele can give; and the time. A scheduled
  opening's run lasts while the opening does; a seal's or your own realm's lasts its own length; when
  it ends you come out with your bag. Safe points every `SAFE_POINT_EVERY` floors.
- **The world boss**: its power against you; the background wear (`WORLD_DAMAGE_PCT_PER_HOUR`) and
  the assault's length (`WORLD_BOSS_ASSAULT_SEC`) from their constants; the damage still needed for
  the next tier, and about how many assaults like your last that is; and each tier's spoils by name:
  silver is one draw from its table, gold the silver draw and one more from its own.
- **Invasions**: "The whole line" lists every wave in order, each with its power against yours,
  marking the one being fought and those beaten. No rest between waves, so vitality carries over; a
  fall sends you back to recover with the town still holding, and going out again starts from the
  first wave. The panel is the same at the top of Combat and on the Invasions tab.

## World events in Combat, release 3: world bosses past Dao Ancestor (2026-11-14, roadmap stage 38)

The roster ended at the Lingering Will of Pangu (realm 17) for the twenty-four realms above it. Eight
more (`BEYOND` in `data/worldBosses.ts`), one every three realms, each with a habit, numbers by the
same rule as the bosses before them, and spoils of their band's high-grade pill (`hg_<realm>_pill`),
eighth-tier beast cores and the rare material its own beasts drop:

| Realm | Boss | Habit | Rare spoil |
| --- | --- | --- | --- |
| 19 | Qiongqi, the Winged Tiger | Last stand | Dao seal |
| 22 | Taowu, the Unteachable | Stone shell | Severed thread |
| 25 | Xiangliu, the Nine-Headed Flood | Venom tide | Primordial qi |
| 28 | Chiyou, Lord of War | Last stand | Law shard |
| 31 | Bashe, the Elephant-Swallower | Venom tide | Genesis spark |
| 34 | Jiuying, the Nine-Lived | Stone shell | Boundless mote |
| 37 | The Leviathan of the Abyssal Origin | Last stand | Abyss pearl |
| 40 | The Unwriting | Stone shell | Unwritten ink |

Assaults stay quick (the owner's choice, 2026-11-14): `simulateFight` takes a habit and plays it out
with the stage 35 constants. The venom tide drains between blows by its stacks; the stone shell cuts
your blows by their kind for the last `SHELL_SEC` of every `SHELL_EVERY_SEC`; the last stand quickens
the boss below `LAST_STAND_BELOW`. Soul backlash is left to full fights, since a quick one has no arts.
The boss panel names the habit and what answers it in an assault (`ASSAULT_HABIT`).

**World boss vitality, recalibrated (the owner's choice, 2026-11-14; review F02).** A cultivator of a
boss's own realm dealt 0.1% of it an assault at Spirit Severing, falling to 0.001% by the Path Beyond,
so three assaults a day never reached Bronze (1%) past the first bosses. Measured with the balance
sim's geared cultivator, the share falls about 14% a realm as the bosses' guard outgrows a
cultivator's attack; vitality now follows `worldBossVitality(realm) = 114 × 0.86^(realm − 6)` times
the realm's own, and the first four are set by hand (Flame Serpent 45K, Frost Phoenix 130K, Kun
900K; the Dragon-Turtle unchanged). That cultivator deals about 2% an assault at every realm
(`worldBossesBeyond.test.ts` holds each boss between 1% and 4%); the shot save, a real Spirit
Severing cultivator, deals 3.3% to its boss, Gold in about five assaults. A boss standing in a save
when this shipped is rescaled on load, its wounds and your share kept in proportion.

## Every page says what it means, release 1 (2026-11-14, roadmap stage 39)

Codex, Guide and Settings, from the outside review (F41, F42, F50; topics 32, 37 and 38).

**Codex.** A search showed the first 60 of its matches and no more, so with the whole catalogue
recorded most of the 85 pills could not be reached. It shows `CODEX_PAGE` (60) at a time, says
"N found · showing 60", and a Show more button brings the next page until every match is on screen.
Each item card names what you hold now, where it comes from and, new, what uses it (`itemUses`),
each line with a Go button. A profession source or use carries `focus: recipe:<action>`, so Go opens
that recipe's own card on the profession page; the ring's lists pass it too. In the Bestiary, Hunt it
opens the beast's own hunting ground with its card found (`combat:<region>` and `beast:<id>`), as
search already did. The tab you last opened is remembered on this device (`usePageTab`).

**Guide.** The Guide chose its tab only when it first opened, so a second request on an open Guide
scrolled inside the wrong tab. A request now switches the tab first and scrolls and focuses the
heading once that tab is showing; `asked` (a time stamp from App) makes the same request twice count
twice.

**Settings in groups.** Five tabs, the last open remembered: Appearance (theme, accent, text size,
compact headers), Sound and motion (volumes, mute, each event's sound, effects, reduced motion,
walking), Guidance (detail, page introductions, notifications, opening straight into the game),
Saves (your save, export, earlier copies, import, a save this browser could not read, the edited
mark, the Full Chronicle folded, hard reset last) and Account (account, Supporter Pack, your data
with the statistics switch, community, updates). Each section says where it is kept: This device,
This cultivator or Your account. The title screen still draws all the device fields from the same
`DeviceSettingsFields`, now split by `group`. A save the browser could not read marks the Saves tab
with ⚠ from any tab.

Checks: `codexSources.test.ts` (every profession link names a real recipe on its own page) and
`e2e/pages-say.spec.ts` (search reaches all, Hunt it lands on the beast, the Guide button from two
pages, the Settings groups and their scopes).

## Every page says what it means, release 2 (2026-11-14, roadmap stage 39)

Character, Legacy and the Imprint Tree, from the outside review (F30; topics 25, 27 and 30).

**A lifespan read one way.** `lifeStatus` (systems/legacy.ts) names where a life stands: healthy
(under 90% of the lifespan), late (the last tenth), exhausted (past it: cultivation at half until
death at `deathAge`) or ageless (True Eternity), with the years to exhaustion and to death. The
Character page's lifespan line and its new glance panel both read it, and the burn question says
"years before your lifespan runs out", which is what `yearsLeft` measures.

**Character at a glance.** The You tab opens on a panel with realm, path, manual, body, vitality,
qi and age, beside "Your condition now": the lifespan line, toxicity over its limit with the pill
efficacy it leaves, every injury and unsettled state with what it does and how long it lasts, and
the effects helping you folded. Strength groups the attributes into Offence, Defence and Recovery,
adds vitality regained and lifesteal (they were calculated but never shown), names physical defence
apart from the Physique system, says a lower attack interval is faster, and Combat Power's damage is
labelled an estimate of basic attacks. Records says it counts across every life, deviations this
life, and "Time cultivating" is "Time in the world". The biography saves after a pause in typing.

**Legacy bonuses multiplied, not added (F30).** The Imprint Tree's soul summed every legacy bonus,
so +50% from past lives and +4% from the wheel read +54% where the game gives ×1.50 × 1.04 = +56%.
`legacyTotals` (systems/legacyPlan.ts) adds within a layer and multiplies across layers for every
`LAYERED` key, as `computeTotals` does; the soul and the Legacy page show it, with a line naming the
layers where more than one meets.

**The Legacy planner.** The Reincarnate panel adds what reaching the next stage and the next realm
would make this life pay (`nextMilestones`, the game's own count with that realm, vow included), and
"When each part counts" says when soul perks, birth perks, imprints, a turn of the wheel, an Echo and
a Vow each take effect.

**The Imprint Tree route planner.** A node's sheet lists the way to its next rank (`imprintRoute`):
every rank-0 node it needs, the cheapest parent where any one will do and every parent where a
keystone needs all, nearest the soul first, each priced, with the total and how far short you are,
and what mastering the node costs. Show the way on the tree draws the route in dashed gold with a
Planned strip and Clear; nothing is engraved until you engrave it.

Checks: `legacyPlan.test.ts` (+56%, agreeing with the game's own totals; for every node, buying the
planned route in order works and costs exactly the plan; keystones plan both parents; the four life
stages) and `e2e/pages-say.spec.ts` (the glance panel and attribute groups; planning a keystone's
route buys nothing).

## Every page says what it means, release 3: creation in four steps (2026-11-14, roadmap stage 39)

From the outside review (F49, topic 36). Character creation was one long form, and only the fate
(root, body, fortune, tests left) survived a reload: name, gender, race, manual and path were lost.

**Four steps**, with a numbered step bar and Back and Next: Who you are (gender, name, race), Heaven's
gift (root, fortune and body, Test again, and in a later life the Imprint Tree, since birth perks
shape the next test), Your path (manual and martial path) and A last look. Any step can be opened
at any time and nothing is lost going back. The last look lists every choice with how long it lasts
(name and gender can be changed later, race is this life's and chosen again at rebirth, the manual
can be added to, the martial path is fixed for this life), a Change button to its step, and what is
still to choose; Begin cultivating waits until nothing is.

**The whole draft is kept.** `BirthRoll.draft` (ui/birthRoll.ts) holds the step and every choice
beside the roll, saved as they change and read back field by field (`readDraft`), so a reload opens
on the same step with everything as it was. It is cleared when the cultivator begins.

**Say what a test replaces.** Test again rolls the root, body and fortune together and lets go of
the chosen manual (the manuals that suit the root change with it); the step says so. The manual
that best matches the root is marked Recommended.

**The tour** shows the four steps, then the first step's choices, race included (the old tour skipped
it), and leaves the later steps to explain themselves.

Checks: `e2e/creation.ts` (`fillCreation`) makes a cultivator for every suite that needs one;
`e2e/pages-say.spec.ts` chooses on two steps, reloads, finds every choice and the step it was on,
and begins from the last look; `progression.spec.ts` walks the new tour.

## The things you asked for, release 1 (2026-11-14, roadmap stage 40)

From the Discord in November. Release 1 is the small page fixes.

**Big numbers easy to read** (Aaru, flawzz: "270000000000 in value is kinda hard to read"). The
short forms moved into `engine/numText.ts` (`shortNumber`, which `fmt` now calls, and `amount`: every
digit grouped below a million, the short form above), so the Chronicle and the pages say a number the
same way. Every Chronicle line that printed stones, imprints or contribution as raw digits uses
`amount`, and `numText.test.ts` fails if one comes back. On the pages, the ring's sell price and rune
cost, an encounter's cost, sect mission and Martial Stage contribution, achievement, past-life and
creation imprints are formatted.

**The set you are wearing** (Haru). `gearSetWorn` (systems/presets.ts) is true when every part a set
changes matches what you have on, read from what you wear, so changing a piece by hand unmarks it.
The card says Wearing now and its button Wearing it.

**Choose how many from a sect vault** (flawzz). `QtyBuy` (ui/QtyBuy.tsx): a count, a Take button
naming the total, and Most for as many as the purse allows. Your own sect's Treasure Vault and
Scripture Pavilion bought one at a time; the joined sect's shelves had ×1, ×10 and ×100. Both use it.

**Every inheritance's stats** (flawzz). Each inheritance card shows its effect and passive bonuses:
at your stage once it is yours, else at its first and last stage, so nothing has to be held in the
slot to be compared.

**Search treasures by their stats** (Haru). Past three treasures, the vault has a finder: a name
search and a bonus list holding only what your treasures give; a bonus lists every treasure that
gives it, strongest first, with its value as it is now.

**See what a Law gives before fusing** (Aaru). `lawModifiers` (systems/immortal.ts) is the Law's
bonus, the same keys from both Daos added together; the Law source and the Laws panel's preview both
read it, and the panel lists what each Law you hold gives.

Checks: `numText.test.ts`, `presets.test.ts` (the worn mark), `askedFor.test.ts` (the Law preview is
what the Law gives) and `e2e/asked-for.spec.ts`.

## The things you asked for, release 2 (2026-11-14, roadmap stage 40)

**Cultivation options in view** (Fish: "not a huge fan of having to click to view the cultivation
options"). Route and pace were folded behind a line after a design review found them filling a
phone's first screen. They now sit in one compact row under Guide Qi, always in view; only what the
route and pace do and the lap figures stay folded.

**Drop chances with the working** (Haru: "see the math behind the numbers"). `dropOdds`
(systems/combat.ts) is the real chance of a drop: the table's chance, times fortune on a rare drop
(`RARE_DROP`, 10% or less), times your loot chance bonus, capped at certain. `rollLoot` rolls with it,
so the working shown is the working done. A beast's Drops and a dungeon's chest show the real chance
with its working beside it (`ui/DropChance.tsx`).

**Consignments found like the market** (Haru). The consignment picker was one long drop-down. It now
has the market's Sell side: a name search, the kinds as tabs and an order (`Shelves`, exported from
SettlementPanel), and a list of what you carry with what you hold and each price; picking a row
brings up the amount and what you receive.

Checks: `askedFor.test.ts` (drop odds), `cultivation-page.spec.ts` (the pace from the turbulence
warning, now in view) and `e2e/asked-for.spec.ts`.

## The things you asked for, release 3 (2026-11-14, roadmap stage 40)

Save version 111 (migration key 110: `puppets.readTreatise` starts off; the rest is optional).

**Dungeon runs you can count, stop and come back to** (Haru: "an option to stop the dungeon when the
boss is dead or to select how many dungeon runs you want, cause I don't want to pay the entry fee and
not finish"; the owner's answer: stop at a level and come back later).
- `startDungeon(g, id, runs?)`: the card offers Keep going (as before: repeat while you can pay) or
  1 to 25 runs. The dungeon action carries `runs`, the runs still to go after this one; at 0 the run
  ends and no new entry is paid.
- Stop after this run sets `runs` to 0 (`stopAfterThisRun`).
- Leaving part-way keeps your place (`pauseDungeon`, called from the game's `stopCombat`, so any
  switch to another activity keeps it, not only the button): `DungeonRecord.paused` holds the floor,
  the time taken and the vitality you left with. Go back in (`resumeDungeon`) pays nothing, starts on
  that floor and caps your vitality at what you left with, so leaving is not a way to heal between
  floors; it finishes that run and stops. Entering afresh, or Let it go, drops a kept place.

**A Treatise kept open by itself** (flawzz: "a slot where you can add things like treatise on the
craft to auto use"). A switch in the Puppet Workshop, `puppets.readTreatise`. `tickTreatise`
(systems/puppets.ts) reads the next Treatise on the Crafts when the last one's half hour has run out,
only while you or a working puppet are on a profession (`professionWorked`), so none is spent on an
idle hour.

Avatars and sect and clan banners, the stage's last item, wait for the owner's art.

Checks: `engine.test.ts` (a set number of runs pays exactly that many entries; Stop after this run;
leaving keeps the floor and vitality and going back costs nothing), `askedFor.test.ts` (the Treatise
only while worked, one at a time; an older save starts with it off) and `e2e/asked-for.spec.ts`.

## Town doors that hold still, and the Imprint Tree review (2026-11-14)

**Town doors** (Fish, Jade Court Bazaar: the market, auction and teahouse "jump aside" as you click).
Every button gives way on press with `transform: scale(0.97)` (index.css); the painted town's
plaques were centred with `transform: translate(-50%, -50%)`, which the press replaced, so a plaque
jumped half its size under the cursor and the release landed beside it. They are centred with the
`translate` property now, which a press's scale stacks with. Their tab list holds only the plaques
(the painting sits beside it, not in it), which was the axe `aria-required-children` fault.
`world.spec.ts` checks each plaque stays within 3px while held and opens on a click.

**The Imprint Tree** (an outside review of the tree, 2026-11-14, 22/40):
- *The whole tree.* The zoom goes out past the one readable size to the whole tree (min 1); out
  there only, nodes and words shrink with it (`--shrink`). A See the whole tree button beside Back
  to the soul.
- *Branches gone to.* A branch button centres the board on that branch at the readable size, as well
  as dimming the others.
- *What is engraved, apart.* `legacyModifierSources` says each bonus's `kind` (engraved, wheel, echo,
  vow); the soul lists what is engraved, kept every life, apart from the wheel's turnings and this
  life's Echo and Vow, each with when it counts, then all of them together as the game layers them.
- *An inspector beside the board.* From 980px of the tree's own width the picked node is read in a
  panel beside the board; narrower, in the sheet as before. It adds what the purchase leaves you.
- *Upgrades you can afford, on the board.* An engraved node whose next rank you can afford wears a gold
  mark; its tooltip names the next rank's cost.
- *Only the way that is needed.* The picked node lights its cheapest route (`imprintRoute`), not every
  ancestor and descendant; another parent it could grow from instead is drawn dashed and faint.
- *Calm motion.* Engraved links are still (they flowed endlessly). Engraving traces its links once and
  impresses the node, and says what it gave ("Steady Base engraved, rank 2: +5% Cultivation speed").
  Both are off with reduced motion.
- *Touch and tooltips.* Nodes take taps 10px beyond their edge; a tooltip near the board's top hangs
  below the node, and near a side leans inward.
- *A drag let go outside the board* now ends (useMapZoom listens for any release).
Left for later: custom ink glyphs for the nodes (2D art, the owner's), and keystones that change how
something works, as Ageless does (a balance pass).

Checks: `legacyPlan.test.ts` (engraved apart from the wheel) and `imprints.spec.ts` (the whole tree
inside the board, a branch button moves the view, the affordable mark, an engraving's message).

## The things you asked for, release 4 (2026-11-14, roadmap stage 40)

Added to the stage by the owner after Haru asked (save version still 111: migration key 110 also
starts `favourites` empty).

**Favourites kept on top** (Haru: "favoriting item so it stay on top whether it be an item in the
inventory, food in a restaurant, goods in the market, pills in cultivation tab, pets, dao companion,
a crafting recipe"). `state.favourites` holds keys: `item:<base id>`, `recipe:<action>`,
`beast:<uid>`, `companion:<id>` (systems/presets.ts: `toggleFavourite`, `isFavourite`,
`favouritesFirst`, at most `FAVOURITES_MAX`). A star (`ui/FavStar.tsx`) marks one, and starred
things come first, the rest in the order they had: the Storage Ring (a gold star on the slot, and the
star beside the selected item's name), the market's Buy and Sell lists and the restaurant's menu (an
item is one favourite wherever it shows), Cultivation Pills, Your Beasts, the Dao Companion page's
kindred spirits and friends, and recipes: a star over each card's corner, a Favourites section at the
top of the profession, and first in the queue's recipe list.

**A sidebar you fold and arrange** (Haru: "move these around and rearrange it like with discord
servers or a drop down arrow like channels in a server"). Device settings `navOrder` and
`navFolded`. Every group heading folds its group; a folded group still shows the page you are on,
and a dot when something in it waits for you. Arrange the groups, at the foot of the sidebar, gives
each heading up and down arrows; Back to the usual order forgets the order. `ui/navOrder.ts`: groups
named in the order come first in it, any other keeps its own place after them. The fold button over
each heading is named Fold or Unfold with the group's title as its description, so it never shares a
name with the page of the same name (Combat, Legacy, The World).

Checks: `presets.test.ts` (favourites first, an older save starts with none), `navOrder.test.ts` and
`e2e/asked-for.spec.ts` (a starred item first in the ring; folding and moving groups).

## New paths, release 1: the bow (2026-11-15, roadmap stage 41)

From Adorian's idea of paths that fight with what they make. Save version 112 (migration key 111
adds `paths.gong` and an empty `loadouts.gong`; loading fills the rest from a fresh save).

The owner's decisions (2026-11-15): basic attacks are free and a path's arts spend what it makes,
as they spend qi; arrows at Artifact Forging, paper and ink at Talisman Crafting, no new profession;
one path a release (bow, puppeteer, painting, calligraphy), then a balance pass; the new paths are
for new lives only, at creation and rebirth.

**Gong Cultivation, the bow.** The eighth martial path (`MARTIAL_PATHS`, offered last at creation).
Weapon type `gong`; resource **Draw** (`drawnString`, 10, +1 a shot and 0.4 a second); per level
accuracy, crit chance and attack; physical damage; kills feed the Dao of the Bow. A new archer holds
a Bamboo Shortbow and 60 Bamboo Arrows (`STARTER_ARROWS`).
- Arts: the ladder (`techniqueLadder.ts`, volleys every third rank, signatures that pierce or are a
  full draw) and 21 named arts in `catalogueArts.ts`, from Willow Leaf Arrow to Eternal Last Arrow.
- **Arrows** (`data/arrows.ts`). Every bow art looses arrows (`TechniqueDef.arrows`: 1, 2 for an art
  that spends Draw, 3 for one that spends it all) and waits with too few, in the idle fight and the
  hunt on foot alike. The best held is loosed first: an arrow made for your realm adds 20% to the art,
  fading to nothing six realms behind (`arrowMight`). Four early grades and one for every forged tier
  (`HIGH_TIERS`), twenty to a craft at Artifact Forging from that realm's wood and ore or the tier's
  rare material and core. `engine/systems/arrows.ts`: `arrowsHeld`, `bestArrow`, `looseArrows`.
- Weapons: four early bows forged like the other paths' (realms 0 to 3), a Bow in every forged tier
  (`highCrafting.ts`), and a place in every equipment set.
- The world: two rivals who walk it, Lan Feiyu the Falling Feather (Myriad Beast) and Ye Lingxi the
  Moon Bow (Heavenly Thunder), with tastes, lines and portrait looks; the encounter "A Quiver in the
  Reeds" for archers only; a friend on the bow lends 4% accuracy.
- The Combat page shows the quiver under Draw (how many, which is loosed next and what it adds; a
  warning when empty), a belted art without arrows says "No arrows", and the Techniques page names
  each art's arrows.
- Its icon waits on the owner's brush (`art/icons/style-gong.png`; `PATHS_AWAITING_ART`) and shows 🏹
  until then. `npm run prompts` adds its 108 technique icons and both rivals' portraits.
- Balance: in the four-minute boss fight across twelve seeds (`paths.test.ts`) the bow ranks fifth
  of twelve, just behind the straight sword.

Checks: the path, arrow and set tests updated for twelve paths; `e2e/bow.spec.ts` (the bow offered
at creation; the quiver in a fight; arrows at the forge).

## New paths, release 2: the puppeteer (2026-11-15, roadmap stage 41)

Save version 113 (migration key 112 adds `paths.kuilei`, an empty `loadouts.kuilei` and
`puppets.extraCombat`).

The owner's decisions (2026-11-15): more puppets as the path climbs, stronger with the path and with
Puppetry; its arts spend spare parts made at Puppetry, as the bow's spend arrows; a martial path
holding spirit puppet threads, chosen at creation.

**Kuilei Cultivation, the puppeteer.** The ninth martial path. Weapon type `xian` (puppet threads);
resource **Strings** (`puppetStrings`, 12, +1 a blow and 0.3 a second); per level attack, physique
and accuracy; kills feed the Dao of Puppetry. A new puppeteer holds Hemp Puppet Threads with a Bronze
Guardian Puppet at its side and 60 Wooden Spare Parts.
- **Puppets.** The first combat puppet slot is a puppeteer's from the first day, workshop or none
  (`hasCombatPuppetSlot`); it fields one more at path levels 25, 50 and 80 (`PUPPETEER_SLOT_LEVELS`,
  `combatPuppetSlots`, `puppets.extraCombat`), four in all. Its puppets strike for their share of
  your attack times `puppetPowerMult`: 1% more for every path level and 0.5% for every Puppetry level.
  Only the first puppet lends its bonuses; the rest fight. The Puppetry page shows every slot, the
  locked ones with the level that opens them.
- **What the arts spend, for both paths** (`data/ammo.ts`, `engine/systems/ammo.ts`, which replaced
  the bow's own arrow modules: item and recipe ids unchanged). `AMMO` per path: the bow's arrows at
  Artifact Forging, the puppeteer's spare parts at Puppetry, four early grades and one per forged tier,
  twenty to a craft. `TechniqueDef.ammo` (was `arrows`). The Combat page's line under the resource
  names what is held and what is spent next, for either path.
- **From the first day.** Each path's craft opens for it at once, with Spirit Woodcutting: Artifact
  Forging for an archer, Puppetry for a puppeteer (both used to wait for Foundation Establishment or
  Core Formation, so an archer could not make arrows for hours). Bamboo Arrows and Wooden Spare Parts
  are staples on every market.
- Threads: four early ones made at Puppetry (realms 0 to 3), Threads in every forged tier and set.
- Arts: the ladder (blows that land twice every other rank; signatures that bind, guard or overrun)
  and 21 named arts from Hemp Thread Command to Eternal Last Command.
- The world: Luo Jiyuan the Hundred Hands (Nine Star Pavilion) and Qin Muyao the Lacquer Doll (Blood
  Moon Palace), with tastes, lines and portrait looks; a fourth standing place in a sect's courtyard;
  the encounter "A Puppet Left at the Table"; a friend on the path lends 4% skill speed.
- Its icon waits on the owner's brush (`art/icons/style-kuilei.png`), 🪆 until then.
- Balance: in the four-minute boss fight across twelve seeds it ranks seventh of thirteen with its
  starting puppet, ninth with none.

Checks: path, set and art counts for thirteen paths; `e2e/bow.spec.ts` (both paths offered; spare
parts in a fight; the puppets and their locked slots on the Puppetry page).

### Stage 41 release 3: the painter (2026-11-15)

Hua Cultivation (`hua`), the tenth martial path, offered at creation and rebirth only. The owner's
choices: what the painter paints steps off the paper and fights beside it for a few seconds, then
fades (unlike the puppeteer's puppets, which stay); its arts spend graded painting sheets made at
Talisman Crafting from the papers that craft already makes; it holds a painting brush, its own weapon
type (`huabi`). The calligrapher, next, spends ink and holds its own writing brush.

- **The path** (`data/combat.ts`). Resource **Wash** (`inkWash`, 10, +1 a blow and 0.35 a second);
  qi damage; per level attack, accuracy and evasion; kills feed the Dao of Painting. A new painter
  holds a Goat-Hair Painting Brush and 60 Xuan Painting Sheets.
- **Paintings** (`engine/systems/paintings.ts`). Every art that spends sheets paints a creature
  (`paintCreature`): each art always the same one of nine (Ink Sparrows, Tiger, Crane, Serpent,
  Warrior, Carp, Wolf, Dragon, Storm). It fights as an ally on the companions' timer for 10 seconds
  (`PAINT_SEC`), three at most on the field, the oldest fading first (`PAINT_MAX`). Each strike is
  6% of your attack plus 0.08% a path level (`PAINT_BASE`, `PAINT_PER_LEVEL`), times the sheet's
  freshness, half again for an art that spends all its Wash. Kept in `CombatState.painted`, so they
  go with the foe. The fight shows what is off the page and how long each has left. Hunts in the walk
  mode do not paint (the art still strikes).
- **Sheets** (`data/ammo.ts`, `AMMO.hua`): Xuan (talisman paper), Cloud Silk, Cinnabar-Washed,
  Parasol, then one per forged tier, twenty to a craft. Talisman Crafting and Spirit Woodcutting open
  for a painter from the first day; Xuan Painting Sheets are staples on every market.
- Brushes: four early ones made at Talisman Crafting, a Painting Brush in every forged tier and set.
- Arts: the ladder (blows that land twice every other rank; signatures that bind, screen or deluge)
  and 21 named arts from Ink Sparrow Sketch to Eternal Last Stroke.
- The world: Mei Qingshan the Living Landscape (Azure Cloud) and Bai Yunxiu the Crane Scroll (Hundred
  Pills), with tastes, lines and portrait looks; the encounter "An Unfinished Scroll"; a friend on the
  path lends 4% insight.
- Its icon waits on the owner's brush (`art/icons/style-hua.png`), 🎨 until then.
- Balance: fourth of fourteen in the four-minute boss fight across twelve seeds, level with the bow
  and the sword; its paintings are about a fifth of its damage (alone, its arts sit mid-table).
- Save version 114 (`paths.hua`, `loadouts.hua`).

Checks: path, set and art counts for fourteen paths; `e2e/bow.spec.ts` (the painter offered; sheets
and the paintings line in a fight; the sheet recipe at Talisman Crafting).

### Stage 41 release 4: the calligrapher (2026-11-15)

Shu Cultivation (`shu`), the eleventh martial path, offered at creation and rebirth only. The owner's
choice: words that build up. Each art writes a character on the foe that stays a while, three at most,
each wearing at it; the path's great arts read them all out for more damage and clear the page. It
spends ink (inksticks at Talisman Crafting) and holds a writing brush, its own weapon type (`maobi`).

- **The path** (`data/combat.ts`). Resource **Intent** (`brushIntent`, 12, +1 a blow and 0.3 a
  second); qi damage; per level attack, accuracy and critical chance; kills feed the Dao of
  Calligraphy. A new calligrapher holds a Bamboo Writing Brush and 60 Pine-Soot Inksticks.
- **Words** (`engine/systems/calligraphy.ts`, kept in `EnemyEffects.words`). An art of the path that
  does not spend all its Intent writes its character (each art always the same one of nine: Break,
  Bind, Still, Burn, Cut, Seal, Thunder, Halt, Slay) for 15 seconds (`WORD_SEC`), three at most, the
  oldest overwritten (`WORD_MAX`). Each word takes 5% off the foe's guard (`WORD_GUARD`) and 2% off its
  blows (`WORD_BLUNT`), for every hit on it, allies' included (`monsterCombatant`). An art that spends
  all its Intent reads every word out: +25% to it a word (`WORD_READ`), and the page is cleared. The
  fight shows the words on the foe and how long each has left.
- **Inksticks** (`data/ammo.ts`, `AMMO.shu`): Pine-Soot (spirit wood), Spirit, Cinnabar,
  Thunder-Ground, then one per forged tier, twenty to a craft. Talisman Crafting and Spirit Woodcutting
  open for a calligrapher from the first day; Pine-Soot Inksticks are staples on every market.
- Brushes: four early ones made at Talisman Crafting, a Writing Brush in every forged tier and set.
- Arts: the ladder (blows that land twice every other rank; signatures that bind, ward or read out)
  and 21 named arts from Single Stroke Character to Eternal Final Sentence.
- The world: Gu Wenshu the Iron Hand (Azure Cloud) and Xue Mochi the Red Decree (Heavenly Thunder),
  with tastes, lines and portrait looks; the encounter "A Stele in the Rain"; a friend on the path
  lends +2 craft quality. The brush face (`npm run fonts`) now holds the nine characters.
- Its icon waits on the owner's brush (`art/icons/style-shu.png`), ✒️ until then.
- Balance: fifth of fifteen in the four-minute boss fight across twelve seeds, among the painter, the
  bow and the sword. The Stele test now runs forty rounds, the slab being four rivals longer.
- Save version 115 (`paths.shu`, `loadouts.shu`).

Checks: path, set and art counts for fifteen paths; `e2e/bow.spec.ts` (the calligrapher offered;
inksticks and the words line in a fight; the inkstick recipe at Talisman Crafting).

### Stage 41 balance pass (2026-11-15)

Measured each martial path at realms 2, 5, 9 and 13 (median of five seeds, four minutes against the
strongest foe of the realm; the realm's best weapon of the path's type, the path at 60% of the realm's
cap, its last four arts, its ammunition stocked, and the one combat puppet a Puppet Workshop gives any
path). What changed:

- **The puppeteer.** With its realm's puppets in all four slots it dealt two to five times any other
  path from Nascent Soul on (the release's single test had given it one starting puppet). Now each
  path level adds 0.4% to its puppets (`PUPPET_PATH_STEP`, was 1%), each Puppetry level 0.2%
  (`PUPPET_PUPPETRY_STEP`, was 0.5%), and its second, third and fourth puppet strike at 30% of their
  power (`EXTRA_PUPPET_SHARE`); the Puppetry page says so on those slots. It now stands beside the best
  paths from realm 5 on, and in the middle at realm 2.
- **The bow** was at or near the top at every realm: its attack per level is 1% (was 1.1%). It still
  leads at Foundation Establishment, by about a sixth, where its fresh arrows count most.
- **Three first arts for each new path** (`art_*`, innate at path levels 1, 20 and 40, as every older
  path has): Quick Draw, Pinning Shot, Rain of Arrows; Puppet Lunge, Wooden Guard, Spare Hands;
  Three-Stroke Sparrow, Mist Wash, Painted Spring; The Character for One, Seal the Meridians, Running
  Script. They spend the path's ammunition like its other arts.
- The painter and the calligrapher sit in the middle of the martial paths at every realm, a little
  above it at realm 2. Left as they are.

Found, not changed: the fist and the staff are the two weakest martial paths at every realm measured
(about half and a third of the best). They are older paths; left for the owner to decide.

## Stage 42: the Three Thousand and their worlds

The owner's brief (2026-11-15): a living galaxy like a photograph of Andromeda, every one of the
three thousand Daos a world in it, zoomable from the whole galaxy to a region to a world, interactive
and of real quality. Their choices: it opens with the Dao page, not at Dao Ancestor; the small Daos
keep arriving as they do and then each lit world can be developed (release 3); a few active
sanctuaries rather than thousands of stacked bonuses (release 4); the Whip and the Fan become full
Daos of the game's own (release 2), the small Daos falling to 2,916 so the total stays 3,000.

### Release 1: the galaxy and the collection (2026-11-15)

- **The page** "The Three Thousand" (`galaxy`, `ui/pages/GalaxyPage.tsx`, lazy), beside Dao in the
  sidebar and opened with it (Body Tempering stage 3, `UNLOCKS`). The Universe page's Three Thousand
  panel links to it.
- **The worlds** (`world3d/galaxy/catalogue.ts`, loaded with the page): the game's 82 Daos, then the
  2,918 small Daos in the order they arrive, one world each, index fixed. Regions are the small Daos'
  thirty themes (`data/worlds.ts`, `WORLD_REGIONS`): fourteen along one arm and thirteen along the
  other, related themes neighbours (the fiery ones together, Life and Death at the same distance on
  opposite arms), Heaven and Creation in the core, the Forbidden scattered in the halo. Each of the
  game's Daos stands in the region of its theme (`MAIN_DAO_REGION`), larger and brighter. Places come
  from seeded randomness (`worldPositions`; by index then, by `worldSeed` since release 2), the same on every machine and every visit.
- **Lit** (`engine/systems/worlds.ts`): one of the game's Daos at Dao Seed (`WORLD_LIT_LEVEL`) in any
  life, by the remembered best (`legacy.remembered.daos`); a small Dao once it has arrived
  (`universe.ts`, `smallDaos`). Both only grow, so nothing is stored and no save changes.
- **The galaxy** (`world3d/galaxy/GalaxyScene.tsx`, react-three-fiber, drawn by the game itself): a
  golden heart, two winding arms of faint blue-white stars with brighter sparks, soft blue clouds and
  pink knots of new stars along them, dark dust along their inner edges, a disc between the arms, two
  small companion galaxies and the far stars all round. The worlds are lights of their region's
  colour, breathing once lit, faint grey until then, never smaller than a few pixels when lit so they
  show from across the galaxy. Turn, zoom and pan with the mouse or a finger; region names over the
  whole galaxy (nearest first, none on top of another) fly to their region; a light picked flies to
  its world, ringed in gold, the other regions dimmed. A breadcrumb (the galaxy › region › world)
  steps back. The galaxy turns slowly until touched; with reduced motion it holds still and views
  change without flight. The lighter drawing (Settings) draws about a third of the stars and no dust.
- **The cards**: a region's lit count and its great Daos; a world's state and what lights it (the
  Dao Seed in any life, or how many small Daos arrive before it), with a way to its Dao on the Dao page.
- **Every Dao**: all 3,000 in a list to search by name or region, filter (lit, great or small,
  region) and sort (galaxy order, name, region), sixty at a time; a row flies the galaxy to its world.
  It is the whole page for a screen reader or a browser without WebGL, and "List only" hides the
  galaxy. WebGL is asked about once (`view.ts`, `canDrawGalaxy`): asking on every render ran the
  browser out of contexts and lost the galaxy's own.
- The brush face (`npm run fonts`) holds 三 for the page's seal.

Checks: `world3d/galaxy/catalogue.test.ts` (3,000 worlds, regions are the themes, places fixed and
inside the galaxy, Life and Death across from each other), `engine/worlds.test.ts` (what lights a
world, kept across lives), `e2e/galaxy.spec.ts` (counts, search, a world's card, a region's card,
the lit filter). The fixture save was rebuilt for the new page.

### Release 2: the Dao of the Whip and the Dao of the Fan (2026-11-15)

The whip and the fan were the only weapon paths with no Dao of their own (Haru, on Discord, looked for
a Dao of the Fan): their kills fed Water and Lightning. They are now two of the game's own Daos,
Specialized, eighty-four in all (`data/daos.ts`).

| Dao | A level gives | Ability (combat) | At Unity |
| --- | --- | --- | --- |
| Whip | +1% attack speed, +0.5% crit chance | The Crack at the End: when a plain strike crits, the next comes 20/30/40% of its time sooner | No Line to Block: plain strikes cannot miss |
| Fan | +2 evasion, +1.5% evasion, +1.5% max qi | A Breath of Air: each blow that misses you gives back 2/3/4% of your qi | The Wind Sent Back: a blow that misses you returns half your attack to the foe |

- **Fed by** their paths: a kill on the Bian path feeds the Whip, on the Shan path the Fan
  (`systems/combat.ts`, `pathDaos`). Water and Lightning keep everything else that feeds them.
- **The Dao trials** name them where they help: the Fan's evasion for Stillness, the Whip's speed and
  crits for Swiftness (`data/daoTrials.ts`).
- **Icons**: they borrow the whip and fan paths' drawings (`ui/art/gameArt.ts`, `DAO_BORROWS`) until
  the owner paints `art/icons/dao-whip.png` and `dao-fan.png`.
- **The Three Thousand stays three thousand**: the small Daos fall to 2,916 (`SMALL_DAOS_TOTAL`). Two
  of the Forbidden (the Unmade Path and the Unknown Star) make way; the list still ends on the
  Unfathomed Deep, and no small Dao that has arrived for anyone changes.
- **The galaxy**: both stand in Sword & Martial Paths. A world's place now comes from a seed
  (`catalogue.ts`, `worldSeed`): the eighty-two and the small Daos keep the seeds they opened with,
  and the Whip and the Fan take seeds after the first three thousand, so no world already on the map
  moved.
- **Save 116** (migration key 115): both Daos, not yet begun. A player who held every Specialized Dao
  at Unity has two more to reach before "Ten Thousand Arts Mastered" holds again.

Checks: `engine/daoAbilities.test.ts` (84 Daos, 36 combat and 48 utility; the paths feed them; a
crit brings swings sooner; at Unity no plain strike misses; a miss gives back qi and, at Unity, strikes
back; an old save gains both), `engine/daoPage.test.ts` (26 Specialized), `catalogue.test.ts` (seeds
unique, the first small Dao's seed unchanged), `e2e/galaxy.spec.ts` (Sword & Martial Paths holds 110).

### Release 3: worlds up close (2026-11-15)

The owner's choices: worlds grow by **tending** (an activity, with an offering for each step), they
give **insight and keepsakes** (no new lasting bonuses, so nothing stacks across thousands of worlds),
and **four rule worlds now, six next**.

- **A planet for every lit world** (`world3d/galaxy/WorldPlanet.tsx`, lazy, on the world's card): one
  of twenty kinds (`data/worldGrowth.ts`, `WorldKind`): volcanic, ocean, blade mountains, broken rings,
  drifting islands, void fragments, frozen, storm, jungle, bare stone, crystal, banded, dark with burning
  veins, shining, crimson, mire, spirit, turning bands, starlit, cloud and gold. The kind comes from the
  words of its Dao's name, else its region (`planet.ts`, `worldKind`); colours lean toward the region's,
  shape and colour from the world's own seed. Drawn by the game: a displaced sphere with seas, ridges,
  glowing veins, night-side lights and starlight glitter in one shader, clouds, an atmosphere, rings,
  drifting shards and moons. It turns slowly in a fixed light; drag to turn it. Lighter drawing uses
  fewer faces, reduced motion holds it still.
- **Five steps**: Seed, Forming, Habitable, Flourishing, Sanctuary. A seed is a small bare stone with a
  warm heart; Forming is fire and half-made seas; Habitable fills out to its kind; Flourishing adds a
  moon and lights on the night side; a Sanctuary has a ring of golden lights round it.
- **Growing one** (`engine/systems/worldGrowth.ts`): make the step's offering (its region's gathered
  goods, `REGION_GOODS`, the best at or below gathering level 1/20/40/60, 20/40/60/80 of them, and
  200/3,000/40,000/400,000 spirit stones), then tend it, an activity (`tendWorld`) like contemplation:
  30 minutes, 2 hours, 6 hours, 16 hours. Habitable needs Core Formation, Flourishing Void Refinement,
  Sanctuary Earth Immortal. Each step gives insight worth 25/40/60/100% of the Dao's bar at its level
  (a small world's, halved, to its region's best great Dao; spilling on if that one is full); from
  Habitable a keepsake of the next goods up (15/30/45); at Sanctuary a Dao Fruit of your realm. Kept in
  `legacy.worlds` through every life; tended in one-minute pieces while away.
- **Four rule worlds** (`RULE_WORLDS`):
  - **Fire, redirect the eruptions**: three vents fill (2, 3.5, 5 a minute) while tending; sending one
    down a valley adds 6 seconds of tending for every point of its pressure; a full vent bursts and the
    pressure is lost. Idle is the plain pace; attention is faster.
  - **Sword, restore the sword monuments**: nine, each restored with a sword from your storage ring
    (the first any sword, each after a better one, up to a sword made for Great Ascension), each +10% tending
    pace on this world for good.
  - **Time, choose which lands move forward**: four lands (Dawn, Noon, Dusk, Midnight), each a quarter
    of the step; you tend one, and the currents (×0.6, ×0.9, ×1.3, ×1.8) shift among them every half
    hour of tending. A land that is done hands on to the next still behind.
  - **Water, store the tides**: the tide follows your clock (every six hours), tending at ×0.6 to ×1.4
    with it; at high water store a tide (once a tide, three at most) and let one out later to tend at
    double pace for twenty minutes.
- The header says "Tending a world" and the sidebar marks The Three Thousand while you do. The wiki has
  a section for the page now (it had none in release 1).
- **Save 117** (migration key 116): `legacy.worlds`, empty.

Checks: `engine/worldGrowth.test.ts` (offering, tending, realm gates, all the way to a sanctuary with
its keepsakes and fruit, small worlds, time away, the four rules, the migration),
`world3d/galaxy/planet.test.ts` (the rule worlds' kinds, all twenty kinds in use, how a world grows,
the same look every visit), `e2e/galaxy.spec.ts` (offer, tend and send a vent down a valley).

### Release 4: sanctuaries, stewards and expeditions (2026-11-15)

The owner's choices: a sanctuary gives **its Dao, stronger**; stewards **tend at part pace**;
expeditions **fetch and explore**.

- **Sanctuaries** (`engine/systems/sanctuaries.ts`): a world at Sanctuary can be made active. A great
  Dao's gives that Dao's per-level bonus times 3 (`SANCTUARY_LEVELS`); a small world's gives its
  region's first great Dao's times 1.5, or +2% cultivation in the Forbidden, which has none. Three
  active at first, five at Earth Immortal, seven at Dao Ancestor (`SANCTUARY_SLOTS`); changing them is
  free, so which worlds you raise is a build. Kept in `legacy.sanctuaries`; the collection bonus of the
  Three Thousand is unchanged.
- **Stewards** (`worldGrowth.ts`): one of your own disciples sent to a world tends it at 30% of your pace
  plus 4% for each realm they have reached, 70% at most, whatever you are doing; beside you on the world
  you tend, they add their share to yours. You still make every offering, and the rule worlds' choices
  stay yours (a vent can be sent down a valley while a steward tends). One world each; a disciple of a
  past life goes with it. Tending now ticks every second, not only as your activity.
- **Expeditions** (`engine/systems/expeditions.ts`): from a world at Habitable or past it, a ship to any
  other lit world (your great Daos' and your grown small worlds), 2 to 10 hours by real time by how far
  apart their regions are (`regionDistance` in `data/worlds.ts`), for 500 spirit stones an hour times
  one more than your realm. Two out at once, three at Earth Immortal, four at Dao Ancestor; one per
  home world. Home again it brings 10 + 5 for each step its home had grown of the far region's goods,
  insight worth 15% of the far Dao's bar (halved for a small world), and one time in ten a Dao
  Enlightenment Tea, or from Void Refinement an Ancient Stele Rubbing.
- **The galaxy**: grown worlds shine larger and wider, sanctuaries gold; ships are bright motes on
  arcs between their worlds, out and home by real time, their courses drawn faintly. The page has a
  "Your worlds" summary: grown, sanctuaries, ships and stewards.
- **Save 118** (migration key 117): `legacy.sanctuaries` and `legacy.expeditions`, empty.

Checks: `engine/worldGrowth.test.ts` (sanctuary slots and bonus, a small world's, a steward's share,
working beside you and leaving with its life, an expedition's blockers, time, cost and return, the
migration), `e2e/galaxy.spec.ts` (make a sanctuary active, send a ship).

### The six rule worlds that finish stage 42 (2026-11-15)

The owner's "four now, six next": ten rule worlds in all (`RULE_WORLDS`). Each rule starts afresh
each step, and none takes anything away from a world left alone, except the Void's drifting, which
slows it by a tenth a fragment, three at most.

- **Lightning, catch the bolts**: every 8 minutes of tending a bolt comes down; caught within 90
  seconds ("Catch the bolt") it is 6 minutes of tending. Uncaught, it grounds and is gone.
- **Life, plant the gardens**: up to five beds this step, each planted with 5 of the step's offering
  goods, each +8% tending pace until the world grows.
- **Death, lay the restless to rest**: a spirit rises every 6 minutes of tending, five waiting at most.
  Laid to rest, 5 minutes of tending now; bound to the world (five at most), +6% pace each for the
  whole of the next step.
- **Stars, read the sky**: an omen every 20 minutes of tending, the unread one replaced: a favour from
  heaven (15 minutes of tending), a clear sky (half again faster for 10 minutes of tending) or a
  wandering star (5 more of the region's goods when the world grows).
- **Dreams, wake the dreaming world**: with its offering made and no one tending it, it dreams at a
  quarter of your pace, two hours at most banked, game open or closed; "Wake the world" turns the
  dream into tending.
- **Void, pull the fragments back**: a fragment drifts off every 10 minutes of tending, three at most,
  each −10% pace; pulled back, it brings a minute of tending.

Their planets are a storm world, a jungle, a dark world with burning veins, a starlit world, drifting
islands and void fragments. Checks: `engine/worldRules.test.ts`, `planet.test.ts` (the ten kinds).
No save change: the rules' fields are optional on each world.

## Stage 43: combat that shows what happened

From the outside review (docs/reviews/2026-11-12, F03 and F04 for this release; F24 for release 3).
The owner's choices (2026-11-16): release 1 timing and lost hits, release 2 a look for every path,
release 3 duels you can Watch, Fast or Instant (Fast by default) and a motion pass over every page.

### Release 1: blows land on screen when they land (2026-11-16)

- **The wind-up comes first.** The fight sends a `windup` blow (`engine/state.ts`, `Blow`) a moment
  before each plain attack, yours and the foe's: 0.35 seconds, or 40% of a quicker fighter's time
  between blows (`WINDUP_SEC`, `WINDUP_SHARE` in `systems/combat.ts`), once, as its timer passes into
  that window. Before, the foe's lunge played on the blow that had already landed. It is only shown:
  the same fight with no one watching ends exactly the same (`engine/combatShows.test.ts`). Arts
  have no wind-up; they keep their brushed name.
- **On screen** (`CombatPage.tsx`, `layout.css`): the foe draws back and brightens on its wind-up,
  then lunges from that pose as the blow lands and recovers; you draw back before your strike, which
  starts from that pose. A wind-up shows only until the blow it promised.
- **Every hit seen.** Each blow that lands leaves its own mark for about half a second, up to four at
  once, set a little apart, in the colour of what struck; before, only the newest was drawn and hits
  landing together replaced one another.
- **The killing blow seen.** The battle no longer rebuilds itself when the foe falls: the marks and
  numbers of the last blows stay, and the foe dissolves a quarter of a second after the killing blow
  instead of in the same instant.
- The fight told in words under the battle skips wind-ups. Effects off and reduced motion hide all
  of it as before.

### Release 2: a look for every path (2026-11-16)

Each path's blow leaves its own mark on the foe and you move your own way to strike
(`PATH_LOOK` in `ui/pages/CombatPage.tsx`; `.look-*` and `.self-strike.*` in `ui/layout.css`), drawn
by the game in CSS, in the colour of what struck, gone within about half a second:

| Path | Mark on the foe | You |
| --- | --- | --- |
| Sword | a bright crescent cut | cut |
| Saber | one heavy stroke with its weight trailing | heave |
| Spear | a straight thrust and its point flashing through | long thrust |
| Staff | a ring swept round, flat as a swing | spin |
| Whip | a lash curling through | flick |
| Fan | three gusts fanning out | sweep up |
| Fist | a shockwave | drive in |
| Bow | an arrow streaking in | draw and loose |
| Puppeteer | threads dropping and a square blow | gesture |
| Painter | thrown ink spreading and splashing | brush flourish |
| Calligrapher | a word stamped like a seal: 破 break, 缚 bind, 封 seal, 断 sever | dip the brush |
| Soul | ripples, one after the other | qi rising |
| Spells | qi drawn into an orb in its element's colour, then let go | qi rising |
| Venom | bubbles rising where it bit | qi rising |
| Arrays | a glyph circle turning with its square inside | qi rising |

A companion's or a beast's blow keeps a plain stroke. A crit is wider and lit gold. On a narrow
screen the motions that cross toward the foe drop toward it instead. The brush font holds the four
words. Checks: `ui/pathLooks.test.ts` (every path a mark and a motion, each drawn; the weapon paths
all different), `e2e/combat-feel.spec.ts` (a mark appears, hidden from screen readers).

### Release 3: duels you can watch (2026-11-16)

From the outside review's F24: the Martial Stage showed a duel's odds and then only its result, and
said nothing of how a duel differs from a hunt.

- **The bout is recorded.** `simulateDuel` (`engine/systems/rivals.ts`) keeps every blow when asked
  (`record`): who struck, when, how hard, whether it was critical, and both sides' vitality after
  it (`DuelBlow`). Recording reads nothing extra from the dice, so a duel watched or not ends the
  same way (`engine/duelReplay.test.ts`). The Stele, a challenge you answer, and the Upper Slab
  record theirs; the odds still run unrecorded.
- **Watch, Fast or Instant** (`ui/DuelReplay.tsx`). Watch plays the bout in its own seconds, Fast
  four times as fast, Instant gives the result at once as before. Fast is the default. The choice
  is a device setting (`duelPlayback` in `platform/settings.ts`), not part of the save, and can be
  changed beside the stakes, on the Upper Slab, or while a duel plays. Skip to the end is always
  there. The result is said once the bout ends, not before.
- **What you watch:** both sides' vitality falling as each blow lands, the last five blows in
  words, and a brief red flash on whoever was struck (opacity only, so reduced motion keeps it).
- **The rules said** (`DuelRules`), beside the stakes, on the Upper Slab and in the replay: plain
  blows only, no arts, qi or healing; elements, crits and realm still count; the first below 50%
  concedes, or more vitality left after 90 seconds wins; form swings blows up to 25% and yours leans
  with luck; the odds are this same bout fought many times. The numbers come from the engine's
  constants, so the words cannot drift from the rules.
- **Motion.** The in-game Reduced motion switch already stills every animation and transition at
  once (`index.css`, `data-motion`), and its default follows the device. The duel's flash and the
  falling bars obey it like everything else.

## Quieter panels, release 1: Combat and the professions (2026-11-16, roadmap stage 34)

Stage 34's last open item, "quieter panels, one primary button each", done for the Cultivation page
on 2026-11-13 (7ed939f), carried to the other pages one at a time. The pattern each page follows:

- **Progress leads.** The page's own action sits in its header, and the first thing on the page says
  where you stand and how close the next step is.
- **One clear button per panel.** At most one gold (`primary`) button in a panel, or in each card of a
  grid of like cards (Fight on each beast). Peers of equal weight are plain; the rest are `small`.
- **Folded, never removed.** Explanations, figures and anything set once fold behind a summary
  (`<details>`), or show from the Standard (`detail-2`) or Full (`detail-3`) detail level up.
- **Colour for state only.** Gold, jade and the warnings mark something ready, met or dangerous;
  ordinary values and your own effects are plain.

**Combat.**
- The path level bar in the header is labelled with how far to the next level.
- A beast's card leads with its realm, its power against yours, a boss's habit, beast lore and the
  Fight button. Its vitality, attack, hit chance, damage modifier, slain count and description fold
  into "About it", beside Compare and Drops. The habit's answer and beast lore lose their colour.
- Hunting places more than one realm below you fold into "Places below you (N)", as the ones far
  above already did; the place you have open always stays in the row. The queue's settings (kills
  per +, healing items to keep) fold behind one line that says what they are set to.
- Dungeons whose boss is more than a realm below you fold into "Dungeons below you (N)"; one under
  way or with a kept place stays in view. "How dungeons work" folds. Entry and first-clear rewards
  are plain unless you are short of the entry.
- In a fight, your own effects (venom, suppression, corrosion, arrays, chain, the Domain, the Supreme
  art) are plain tags; the boss, its habit and a stunned foe keep their colour.
- Dao trial cards: the title and lasting bonus are plain.
- Preparation leads with the settings a fight reads (auto-heal, the talisman belt, gear sets), then
  the catalogue of talismans. The belt's and the sets' explanations show from Standard detail up.
  Gear sets' Wear button is small and plain, the same on the Character and Storage pages.
- World Events: "How secret realms work" folds. On a floor only the first way on is gold; the other
  choices and leaving are plain. The Secured heading is plain, the world boss's wear-down note shows
  from Standard detail up, and the last assault is plain unless it threw you out.

**Professions.** The level strip already led and the recipes were already folded by level band. Now:
the bands' "open to you" counts, an output's chance, a tool's worth, a fertilised plot, growth speed
and a crop's bonus are plain; Feed ×10 and a formation layout's Lay out are plain (×1 and each slot's
install stay gold); the crafting quality thresholds show from Standard detail up.

Checks: `npx tsc -b --noEmit`; `e2e/events.spec.ts`, `asked-for.spec.ts` (the Drops fold),
`bow.spec.ts`, `combat-feel.spec.ts`, `hunt.spec.ts`, `weapon.spec.ts`, `a11y.spec.ts`,
`professions.spec.ts`.

## Quieter panels, release 2: Storage Ring, Character and Techniques (2026-11-16, roadmap stage 34)

The same rules as release 1, on the next three pages players open most.

**Storage Ring.**
- Each gear slot leads with what you wear, its bonuses and Unequip, plus a plain "Natal treasure"
  line when it is bound. The runes (chance, cost, Refine runes), binding or tempering the natal
  treasure, the weapon's attack speed and the slot's glyphs fold into "Runes, natal and more" (an
  empty slot: "Runes"). The slot's rune level stays in its heading, now plain.
- Plain instead of gold or jade: the rune bonus, a complete rune slot, the natal line, a tool's
  quality, an item's sell price, the junk's market worth, a set's name and a worn set's bonus. A set's
  tiers stay jade once reached, since that is state.
- The "Sell at a market" note is smaller. Equip, Use and Comprehend stay the item's one gold button
  (an item is only ever one of them).

**Character.**
- Gender is a pair of toggles (`segmented`, `aria-pressed`), not a gold button marking the choice.
- On You, the root's cultivation multiple, the body, Fortune, the foundation, core and soul and
  Lightning Refinement are plain; the worn title's bonus is muted and the title's explanation shows
  from Standard detail up. "Effects helping you" on the glance panel is a muted fold.
- On Bonuses, a bonus is plain unless it is negative (red).

**Techniques.**
- The path's level bar says how far to the next level, as Combat's does; the path's description and
  the intros of What It Knows, Other Combat Paths and Every Martial Art show from Standard detail up.
- The belt's casting-order note is smaller. A belted art's description shows from Standard detail up;
  its effect lines and costs stay. The belt's cost ledger is plain unless it overspends, and its
  "every slot can pay its way" note shows from Standard detail up; the overspend warning always shows.
- A mastery tier and "On your belt" are plain.

Checks: `npx tsc -b --noEmit`; `e2e/loadout.spec.ts`, `weapon.spec.ts`, `highGear.spec.ts`,
`pages-say.spec.ts`, `world.spec.ts` (the ring still says where to sell), `detail.spec.ts`,
`asked-for.spec.ts`, `a11y.spec.ts`, `progression.spec.ts`; `npm run contrast`.

## Quieter panels, release 3: Martial Stage, Dao, Physique and Treasures (2026-11-16, roadmap stage 34)

**Martial Stage.**
- The duel rules fold under "How a duel works" beside the stakes and on the Upper Slab; the duel
  replay still says them in full. The stakes' explanation shows from Standard detail up.
- Challenge is each challengeable name's one gold button, on the Stele and the Upper Slab, as Fight is
  on a beast's card. Your own row is muted rather than jade.
- The Open Tournament's Enter is its panel's gold button; its intro shows from Standard detail up.
  The champion's prize and the stones won are plain.
- Wagers: the round's date stays; how backing works shows from Standard detail up. Stakes, payouts
  and odds are plain.
- Rivals: a rival's title is muted; their cultivation is red only when ahead of you. The note on
  winning a rival round shows from Standard detail up.
- Sect bouts: the three tournaments' Enter buttons are plain (three of a kind in one panel); the war
  battle stays the war panel's gold button. Both intros show from Standard detail up, and a won
  battle is muted.

**Dao.** The top panel leads with what the next realm asks of your Daos; the contemplation rate
follows, plain. How Dao levels work (bottlenecks, Dao Barriers, catalysts) folds, and the auto-break
note shows from Standard detail up. On a Dao's card the level name, "Fed as you meditate", the time
to the bottleneck, banked insight, the bonus now, the breakthrough heading and its chance are plain;
the description shows from Standard detail up. The gold Attempt button still appears only at a
bottleneck. Dao Mastery's count is plain.

**Physique.** Your body's rank, a chosen physique, catching up, a forged body's stage and both trial
chances are plain. Once a forged body's trial is open, Face the trial is the card's gold button and
Temper steps back to plain. The intros of Bodies You Carry, the element methods and fusion show from
Standard detail up.

**Treasures.** How devouring works folds (the failed-subdue count stays). Refining's intro shows from
Standard detail up. Attuned, held, a found bonus and the subdue chance are plain; the chance turns red
below 35%.

Checks: `npx tsc -b --noEmit`; `e2e/martial.spec.ts`, `duel-replay.spec.ts` (now opens the rules
fold first), `a11y.spec.ts`, `detail.spec.ts`, `asked-for.spec.ts`, `galaxy.spec.ts`,
`pages-say.spec.ts`; `npm test`; `npm run contrast`.

## Quieter panels, release 4: Sect, Own Sect, Master & Disciples, Clan and Companions (2026-11-16, roadmap stage 34)

One rule added here, as it came up on every one of these pages: **gold means it can be pressed now.**
A button that waits on something (a requirement, a blocker, a finished mission) is plain while it
waits, and turns gold when it is ready, so a page shows its gold only where there is something to do.

**Sect.** Take the entrance exam is gold only on a sect whose requirements you meet. On the Mission
Board, Claim turns gold when the mission is done. Request promotion turns gold when every requirement
is met. Prices on the shelves and in the Pavilion, the stipend and "Studied" are plain. The Upper
Lands intro, the missions note, the sect gear note and the founder's inheritance intro show from
Standard detail up.

**Own Sect.** Waiting tribute and the halls' per-level effects are plain; a held raid is muted. A
striking sect or a march on the lower realms is gold only when it can go. A disciple away and high
loyalty are plain (low loyalty stays red). Hall descriptions, the grounds' expansion note and the
disband warning show from Standard detail up.

**Master & Disciples.** Teach stays a disciple's gold button; "has something to tell you" is plain
beside it. The last chapter's choices are plain (no choice is the suggested one). Taking on someone
at your door is plain (several in one panel). Sparring is gold only when it can go. A master's gift
and the gathering's stones are plain.

**Clan.** Deciding on a child, founding the clan, sending a caravan and storming a town are gold only
when they can go. The clan's tier, the blood of a past life's clan and the prestige breakdown (from
Standard detail up) are quieter.

**Companions.** Answering an ask, the Dao vow and a gift are gold only when they can go. A companion's
title and the dual-cultivation bonus are plain.

Checks: `npx tsc -b --noEmit`; `e2e/sectLife.spec.ts`, `lineage.spec.ts`, `companions.spec.ts`,
`ownSect-walk.spec.ts`, `a11y.spec.ts`, `detail.spec.ts`, `asked-for.spec.ts`, `world.spec.ts`;
`npm run contrast`.

## Quieter panels, release 5: every other page (2026-11-16, roadmap stage 34)

The last pass, which finishes stage 34's "quieter panels, one clear button each": the rules of
releases 1-4 on every remaining page and panel.

- **Gold means it can be pressed now**, everywhere: moving or raising the cave abode's rooms,
  defending it, nurturing the soul, a meridian assault's push, a bid at the auction, an opportunity's
  choice, beginning an epoch, claiming a daily task, the Three Thousand's offerings, catching a bolt,
  reading an omen, waking a dream, your own Dao's breakthrough, engraving an imprint, claiming a realm
  trial and a Supreme Inheritance trial are plain while they wait and gold when ready.
- **Peers are plain.** The answers to a moment behind the seclusion door (none is the suggested one),
  the dishes and teas at a town (a list of them), and the land of the world you tend (now a pressed
  toggle, "Tending") no longer wear gold.
- **The Codex's tabs** are tabs (`.tabs`, `active`, `aria-pressed`), not gold buttons marking the one
  open.
- **Colour for state only**: seclusion's outlook figures, a Gu's cost, ability and count, auction
  prices, bids and payouts, an opportunity's chance, the abode's qi density and the soul sense's
  bonus are plain.
- **From Standard detail up**: the Gu weight rule, how the soul sense widens, the seclusion term's
  rules, the auction's notice of you and its consignment terms.

Stage 34 is complete: every page leads with what you are working toward, has one clear button per
panel (or per card in a grid of like cards), shows its gold only where something can be done, and
folds its explanations rather than removing them.

Checks: `npx tsc -b --noEmit`; `npm run lint`; `npm run verify`.

## Stage 44: online, together

From the plan of 2026-11-10 (old stage 36). The owner's choices (2026-11-16): four releases, each with
one SQL file the owner runs in Supabase. Release 1 rewards that can never go missing and a history;
release 2 sect expeditions with roles and sect goals the professions feed; release 3 a weekly world
boss every signed-in player fights together (the solo world bosses stay); release 4 opt-in push
reminders when the game is closed. Web only: the itch build has no server.

### Release 1: rewards that can never go missing, and a history (2026-11-16)

- **The problem.** A friend's gift, the sect hall's weekly goal and last week's sect war were marked
  claimed on the server first and put into the save after. A tab closed, a dropped connection or a
  save that failed in between lost the reward for good, since the server never gives one twice.
- **Receipts** (`supabase/migrations/019_reward_receipts.sql`). `claim_gift`, `claim_sect_goal_share`
  and `claim_sect_war_share` claim through the old rules and leave a receipt for the cultivator (save
  slot) that claimed. The game pays it into the save (`systems/receipts.ts`, `Game.payReceipts`),
  writes the save, and only then calls `settle_receipts`. `open_receipts` hands back any receipt left
  unsettled, and the game collects them as that cultivator opens (`platform/receipts.ts`
  `collectWaiting`, from `session.ready`). The save keeps the last 200 receipt ids it paid
  (`online.receipts`, save 119, carried through rebirth), so a receipt handed back twice is paid once.
  Gifts still follow the receiver's realm when paid.
- **Before 019 is run** every claim falls back to the old calls (`ReceiptsMissing`), and the old
  functions stay for a game still open from before the update.
- **History.** The Friends tab of Fellow Daoists ends with a folded History (`ui/OnlineHistory.tsx`,
  `online_history`): the last 90 days, newest first, 60 at most: gifts sent and whether they were
  opened, gifts and sect shares received and whether the save has them, and gifts to your sect hall
  (`sect_hall_gift_log`, written by `give_to_sect_hall`). Settled receipts and the log clear after 90 days.
- Tests: `engine/receipts.test.ts`.

### Release 2: sect expeditions and the weekly order (2026-11-16)

Both on the sect hall panel under the hall's standing (`ui/HallWork.tsx`), numbers in
`data/sectWork.ts` and `supabase/migrations/020_sect_expeditions_and_orders.sql` (change both together).

- **Expeditions.** Any member gathers a party for one of three places: the Near Ridges (4 hours), the
  Old Battlefield (8) or the Sunken Palace (16). The party has five places: alchemist (goes by
  Alchemy), formation master (Formations), scout (Divination) and two fighters (combat power). A
  member takes one place; the game sends their strength in it, 0 to 1 (`systems/sectWork.ts`
  `roleStrength`): a profession's level over how high it can climb at their realm, or a fighter's power
  over five times their realm's bare strength (a new cultivator about 0.3, the browser tests' mid-game
  save about 0.95). Five set out by themselves; any member of a party of two or more can send it off
  sooner, and nobody has to be online together. The party scores the sum of its strengths over five,
  so an empty place costs a fifth. One party at a time to a hall.
- **The share** (receipt `expedition`): each member who went claims it once the party is back, paid by
  their own realm: a quarter of a hall gift's price for every hour, rising to the whole price for a
  full, able party (`expeditionReward`). The same by the hour wherever it goes; a longer road only asks
  less often. The first claim raises the hall up to 2 experience an hour.
- **The weekly order.** Each week the hall is asked for one kind of crafted piece, in turn: pills,
  talismans, formation flags, dishes, or weapons and robes. Members hand in up to ten pieces a day
  from storage (taken only once the server counts them); ten for every member seen in the last
  fortnight fills it, as the gift goal. Everyone who handed in a piece claims a share that week or the
  next (receipt `sect_order`), the same as the gift goal's, and the first claim raises the hall 100.
- Until 020 is run the panel shows neither. The history lists both shares.
- Tests: `engine/sectWork.test.ts`.

### Release 3: Heaven's Calamity, a foe every player fights together (2026-11-16)

A tab of its own in World events (`ui/CalamityPanel.tsx`), apart from the world boss, whose other
cultivators are the game's own: the page says these are real players. Numbers in `data/heavenBoss.ts`
and `supabase/migrations/021_heaven_calamity.sql` (change both together).

- **One foe a week** (Monday to Sunday, UTC), one of six forms in turn, each with an element and a
  boss habit (venom tide, stone shell or last stand). One vitality for everyone: a pool of points.
- **A strike** (`systems/heavenBoss.ts`): up to three a day, from Qi Refining, at half vitality or
  more. The game fights it here for up to a minute against the form at your own realm (the world boss
  of that realm, in the form's element and habit, your Dao companion beside you) and sends the share
  of its vitality you took, in hundredths; the server counts at most 10 a strike. The browser tests'
  mid-game save deals about 3. So every realm counts the same. It costs vitality as an assault does.
- **The pool follows the players:** 600 the first week; half as much again after a week it fell; a
  tenth more than was dealt after a week it stood, never under 300.
- **Shares** (receipt `calamity`), claimed once it falls or the week ends, for two weeks: five hall
  gifts' price for turning up and one more a point (up to 30 counted), by the striker's realm; twice
  that and a Dao Fruit of the realm when it fell (`calamityReward`).
- **The list** of the ten who dealt most names only players on the Heavenly Ranking; the rest show as
  "A cultivator". Signed out or on itch the tab says it needs a cloud account; before 021 is run, that
  it has not come yet. The history lists the share.
- Tests: `engine/heavenBoss.test.ts`.

### Release 4: reminders when the game is closed (2026-11-16)

Off unless a player switches them on, in Settings, Notifications, below the notifications for an open
game (`ui/ReminderField.tsx`). One device at a time, signed in, web only.

- **What can come:** the queue done, a seclusion over, the base steady for the breakthrough (the last
  stage steadying while meditating), a gift waiting, the sect's expedition back, and a sect war with
  no strike made today (from 18:00 UTC, once a day). Each can be switched off.
- **How:** switching on asks the browser, subscribes this device to push with the game's VAPID public
  key, and stores the subscription and kinds (`save_push_subscription`, migration 022, at most five
  devices an account). As the game goes out of sight it works out the first three
  (`systems/reminders.ts`, `foreseeReminders`: a running queue whose every job has a time and nothing
  missing, the seclusion's real time left, the breakthrough's wait), up to a day ahead since the game
  catches up at most a day, and hands them over with a `keepalive` request (`platform/push.ts`,
  `ui/useReminderSchedule.ts`); coming back into sight clears them. The other three the server finds
  for itself. Every five minutes the Edge Function `send-reminders` takes what is due
  (`take_due_reminders`, which marks it sent) and pushes it; `public/push-sw.js`, loaded into the
  service worker, shows it and opens the game when tapped. Gone subscriptions are dropped.
- A push holds a title, a line and a tag: nothing about the account.
- Unset `VITE_PUSH_PUBLIC_KEY`, the setting is not shown. The itch build has none.

**Setting it up (the owner, once):**

1. Run `supabase/migrations/022_push_reminders.sql` (after 019 to 021).
2. Make a VAPID key pair: `npx web-push generate-vapid-keys`.
3. Put the keys into Supabase and deploy the function. `REMINDERS_SECRET` is any long random string;
   `VAPID_SUBJECT` is a `mailto:` address push services can reach you at:
   `supabase secrets set VAPID_PUBLIC_KEY=... VAPID_PRIVATE_KEY=... VAPID_SUBJECT=mailto:... REMINDERS_SECRET=...`
   then `supabase functions deploy send-reminders --no-verify-jwt`.
4. In the SQL editor, switch on the `pg_cron` and `pg_net` extensions and schedule it (put in your
   project ref and the same secret; do not commit them):

   ```sql
   create extension if not exists pg_cron;
   create extension if not exists pg_net;
   select cron.schedule('send-reminders', '*/5 * * * *', $$
     select net.http_post(
       url := 'https://<project-ref>.supabase.co/functions/v1/send-reminders',
       headers := jsonb_build_object('Content-Type', 'application/json', 'x-reminders-secret', '<REMINDERS_SECRET>'),
       body := '{}'::jsonb);
   $$);
   ```

5. Put the public key in `.env.local` as `VITE_PUSH_PUBLIC_KEY=...`, build and deploy. The private key
   never goes in the game.

- Tests: `engine/reminders.test.ts`.

## Stage 45: the story in the world

The owner's choices (2026-11-16): three releases. Release 1 the story remembered; release 2 choices in
play (story cast who travel with you for a stretch with one small help, and leave or stay by your
choices; a spared enemy or a debt that shows outside the story window); release 3 scenes you play (a
real fight or a short hand-craft test that changes the result line and never blocks the story),
story-only treasures, and replaying a chapter at a realm to read the other road, as a memory that
never changes this life's road or rewards.

### Release 1: the story remembered (2026-11-16)

- **Read or passed by.** `StoryState.passed` (save 120) holds the beats counted as seen without being
  shown: climbed past (`StoryBeat.before`) or behind a save from before the story. The Codex's Story
  tab lists them apart under Passed by, each with Read it; reading one (`Game.readPassedStory`,
  `markRead`) moves it to Told in this life. Chronicle lines are written into the log and never count.
- **Leads.** `storyLeads` (systems/story.ts) names the next scenes on this cultivator's road whose
  earlier scenes are told: who speaks first in the scene and when it comes (`triggerText`, "when you
  reach Core Formation"), never what happens. The Codex shows up to four, the Overview's Next panel
  the first. A scene put aside shows there with Open it.
- **What came of a choice.** `choiceRecords` lists every choice made in this life with the scenes
  already told that hang on it (`if`/`ifAny` naming that choice), and whether more is still to come
  on this road. A choice taken for a cultivator who had climbed past it says so.
- **Each life's story.** `endLife` keeps `PastLife.story` (`lifeStory`: origin, world, choices, scenes
  read and passed by). The Legacy page's Past Lives folds it open under each life. A life ended
  before this release has none.
- **The world remembers.** `worldRemembers` says how the last life ended and, when it ended the story,
  which way heaven went. A new life's Chronicle opens with it, and the Story tab shows it.

Tests: `src/engine/storyRemembered.test.ts`.

### Release 2: people who travel with you, and choices that stand (2026-11-16)

- **Travellers** (`data/travellers.ts`, `systems/travellers.ts`). Seven of the story's cast travel with
  you for a stretch of realms: Gu Yan (after meeting him on the Martial Stage, to Nascent Soul, +5%
  path XP), Jiang Wanyin (after her duel, to Void Refinement, +5% accuracy), Mo Qingyu (only if you
  kept the rings, to Great Ascension or until you owe her a favour, +3% keep ingredients), Xue Wuhen
  (from the foot of the stair on the spy or spared road, to Heaven Immortal, +3% crit), Xiao Linglong
  (if you trusted her, to Heaven Immortal or until you kneel, +5% evasion), Wen Lixue (from meeting
  her, to Immortal King, +5% insight) and Lin Tian (if spared, to Immortal Venerate, +3% attack).
  Every help is 5% or less: company, not a stat source (tested).
- `travelling(state)` is worked out from the story told, the choices made and the realm.
  `tickTravellers` (run at the end of `tickStory`) writes who joins and who leaves into the Chronicle,
  with a line of their own for leaving by your choice (`sentAway`), and every `TALK_EVERY_DAYS` (3)
  world days one of them says a line, never on the day someone joins. State: `story.company`,
  `story.parted`, `story.talks`, `story.talkDay` (save 121).
- **Part ways** (`Game.partWays`, confirmed) ends a traveller's road for the rest of the life.
- **Bonds and debts** (`BONDS`, `bonds`): each story choice that still stands, said as it stands now,
  with `until`/`then` for a debt called in or a spared enemy who paid it back.
- Both show in the Codex's Story tab under Travelling with you; the help shows among the Character
  page's bonuses as "<name>, travelling with you".

Tests: `src/engine/travellers.test.ts`.

### Release 3: scenes you play, keepsakes, and the other road (2026-11-16)

- **Scenes you play** (`data/storyPlay.ts`, `systems/storyPlay.ts`, `ui/StoryPlay.tsx`). A play sits
  inside a beat's lines (`at`): the lines stop there, the play is played, its result line follows
  (`good` or `poor`), and the rest of the lines and any choice go on as before.
  - Fights: Xue Wuhen at the front (`a2_war_front`, guard), Warden Jing at the Gate (both forcing
    scenes, feint), Lin Tian before the Azure Prodigy choice (`a4_lin_choice`, press). You pick a
    stance (press, guard, feint); the foe is you times the scene's strength (1.08 to 1.15), and the
    stance its lines hint at is worth `RIGHT_READ` (x1.2 attack and vitality). Odds on a new
    cultivator (tested): the right read wins about 70 to 76%, no read 27 to 38%. The bout is a recorded
    duel shown in the story's band at the duel playback speed (Watch, Fast, Instant).
  - Craft tests: the alchemy fire (world3d/handGames.ts, the same game as the abode cauldron) held in
    its band for eight seconds, at the Pill Fox's counter (`a1_pill_fox`) and for the dying sibling's
    antidote (`dyingSibling_5`). 60% of the time in the band is a good hand.
  - Never a wall: "Let it play out" fights with no stance or brews with no hand, and moving on
    (`Game.dismissStoryBeat`, `chooseStory`) plays out anything left (`autoPlay`). Replays and
    creation never play. `story.played` (save 122) holds each scene's result for the life.
- **Keepsakes** (`KEEPSAKES`): one per scene played well, and two given by a choice (paying the Pill
  Fox, trusting Xiao Linglong). Each is 3% or less. `keepsakes(state)` works them out from the story,
  so nothing is given twice; they count among the Character page's bonuses and show in the Codex.
  They belong to the life that earned them.
- **The other road** (`roadFrom`, `otherRoadOpen`). Once you have climbed past the realm a choice was
  made in, Your choices offers Walk the other road: the choice asked again, any answer, and up to
  three scenes that hang on that answer, read in the scene window. It is a memory: nothing in the
  life changes.

Tests: `src/engine/storyPlay.test.ts`.

## The 3D pass, part 1: lighter, faster models (2026-11-17)

The owner's choices: speed first, then a looks pass model by model in Blender; the players and the
buildings at 2048 px textures, everything else at 1024 (trees and undergrowth stay at 512). The buildings
turned out to need ordinary pictures (below), so they stay at 1024; the players have 2048.

- **`npm run art` compresses every model** (`scripts/compress-glb.mjs`). The buildings keep ordinary 1024 px
  pictures, because their paint is recoloured for each land from its pixels and a recoloured copy is full
  colour in video memory anyway. Every other model has its textures scaled to fit and
  stored as WebP (`EXT_texture_webp`; near-lossless where a picture has see-through parts); geometry
  welded, quantized and meshopt-compressed. (The first build stored KTX2 instead, and every model
  on the live site stopped loading: see "The models that never arrived" below.) Each
  result is cached by the master's fingerprint and the settings (`COMPRESS_VERSION`) in
  `node_modules/.cache/compressed-models`, so only new or changed models are encoded again.
- **Far copies.** The cast, townsfolk, monsters and tamed beasts carry a second mesh, `<mesh>_far`,
  simplified to about 30% (meshoptimizer, 1% shape error), sharing the material and, for a rigged
  figure, the skin. `world3d/gltf.ts`, `farSwitch`, puts each mesh and its outline hull with its far
  copy in a `THREE.LOD`, switched at `FAR_DISTANCE` (22 units). Buildings, furniture, trees and the
  players have none: they are instanced or seen close.
- **One loader** (`world3d/gltf.ts`, `loadGltf`) for every model, with three.js's meshopt decoder.
  A load that fails, or is still waiting after `MODEL_PATIENCE` (60 s), is written to the console as
  `[model] … could not be loaded` and counted in `modelLoads`; the caller then draws its own figure.
- **Security policy**: `script-src 'self' 'wasm-unsafe-eval'` and `worker-src 'self' blob:` (owner's
  approval, SECURITY.md, `scripts/headers.test.ts`). JavaScript `eval` stays blocked.

**The models that never arrived (fixed 2026-11-17, reported by a player on Discord).** After the
first build of this pass, the live site showed no models at all: the player and the townsfolk as the
stand-in figure, the beasts as a bare shadow, no companions, in every browser. three.js's Basis
transcoder (for the KTX2 textures) builds part of itself from text with `new Function` as it starts,
which the site's policy rightly forbids (`'unsafe-eval'` is not allowed). The failure happened
inside the transcoder's worker, where nothing reported it, so every textured model waited for an
answer that never came, and the game kept drawing its stand-ins. The dev server sends no policy, so
it worked there. The fix: WebP textures, which need no decoder of ours; the loader now fails out
loud and gives up after a minute; and the browser tests run the built game under the live policy
(`vite.config.ts`, `preview.headers`, read from `public/_headers`) and check that the walk's
models load (`e2e/models.spec.ts`). Allowing `'unsafe-eval'` was the other way out, and was not
taken: it would let any injected text run as code.

## The 3D pass, part 2: the models checked, and light with shadows (2026-11-17)

**The models.** Blender opened all 165 masters and checked each one: every model imports, and
Meshy's shells are open (most have over 1% of their edges bordering a single face), so the models
stay drawn from both sides. A bump map made from each model's paint was tried and rendered before
and after in Blender, and dropped: Meshy cuts its pictures into hundreds of small pieces, and the
bumps drew seams across roofs and patches on cloth. One model was fixed: the Yeti Elder came fully
metallic, which draws dark with no reflections to show (`scripts/compress-glb.mjs`, finishMaterials).

**Shadows.** The walk's sun casts real shadows in a square 80 across that moves with the player
(`src/world3d/sunShadows.ts`), held to whole shadow-map texels so their edges do not crawl. Solid,
lit shapes cast and take them; flat-painted things (sky, glow, cards), see-through things, the ink
outlines and fields of grass do not. The cave abode is lit from the window side with soft shadows on
a clear sheet over its painted floor, warm lamplight and a cool bounce from below. Lighter drawing
turns shadows off, and a browser drawing in software (no graphics card, as the test browsers do)
never has them. The canvas owns the setting (`shadows`): react-three-fiber sets it back on every render.

**The Three Thousand.** A world up close (`src/world3d/galaxy/WorldPlanet.tsx`) works out its
ground's slope at every pixel from the same heights its shape is made from, so hills and seas are
smooth where the mesh's faces used to show (a sea caught the sun as a flat white diamond), and day
fades into night over a narrow band. Lighter drawing keeps the old, cheaper shading. In the galaxy,
each star is a bright point in a soft glow that fades out before the edge of its square, and a lit
world's halo does the same.

## Fairer balance (roadmap stage 47, 2026-11-17)

Measure first, then fix what the owner picks. `npm run fairness` writes `docs/FAIRNESS_REPORT.md`
(about six minutes; `FAIR_ONLY=paths` or another comma list of roots, luck, prep, paths, arts, life,
content runs only those parts, into `FAIRNESS_REPORT.partial.md`). It plays every root grade, 40
seeds for bad luck, prepared against unprepared play, all 15 fighting paths (each with its own weapon,
ammunition and combat puppets, `gearUp(game, realm, path)` in `engine/balance/sim.ts`), arts in each
kind of fight, a second life after a short and a long first, and counts each realm's content.

What it found, and what changed:

- **Roots.** A rare root may be up to about twice as fast as a common one; none may be a wall. Each
  root past the first adds 0.4 of a stage's time (it was 0.5: five roots took 3 times as long, now
  2.6), and Human, Mixed and Pseudo Roots roll purity from 30 (it was 15; `COMMON_PURITY_FLOOR`).
- **Bad luck.** Already guarded: every failed try adds 5% to the next, up to 25% (the Foundation wall
  its own rule), and a success resets it. Over 40 seeds the unluckiest run took 1.2 to 1.6 times the
  median. Unchanged; the panel after a failure now says the rule in plain numbers.
- **Arts in every fight.** Hunts and dungeons cast them; the quick fights (world bosses, rivals,
  tournaments, sect wars and about twenty more) read only stats, and a secret realm's floor counted
  40% a filled slot whatever the art. Now each slotted art is worth `artWorth`: 40% for an art of
  middling strength (damage × hits ÷ cooldown = 0.35), from half that to double by its strength.
  A floor counts them whole (`artsForm`). Every other quick fight counts a fifth of them, measured
  from a full set of the arts a path teaches itself (`duelArts`, `TYPICAL_ARTS` 1.2): that fighter
  stands where it always did, one with none slotted at about four fifths, the strongest arts about a
  third ahead. Combat power counts them the same way (`power.ts`).
- **Paths.** Damage a minute against the middle path: Poison & Gu was 1.77, now about 1.4 (venom
  0.03 of attack a stack a second, was 0.05); staff 0.37 and fist 0.55, now about 0.65 and 0.7
  (attack 1.5% and 1.2% a level), still the two that die least. Formation then led every boss fight
  by a fifth: its charge is 0.37 a second (the least that still feeds all four arrays) and its attack
  0.75% a level, so it leads by under a tenth.
- **The daily pill** keeps changing: Bodhi Insight from Spirit Severing, Cloudsea Marrow from Great
  Ascension, Heavenly Dao from Golden Immortal (review F48). Never a breakthrough pill.
- **Disciples** climb to Spirit Severing plus one realm a grounds expansion, and past that to
  `DISCIPLE_LAG` (2) realms behind you, never past you (review F23).
- **Late content.** Realms with no new recipe sit between forged tiers made to last two realms
  (`data/highCrafting.ts`), and the three realms past the Dao with no boss have their own activity;
  neither is a gap. Generic high-grade breakthrough pills carry every realm past Void Refinement.

Release 2 measured three more things (report sections 8 to 10) and changed two:

- **Sect contribution.** Missions refill as soon as one is done, so a rank costs missions. Grand
  Elder to Sect Ancestor took 300 to 650 average missions each. A mission now pays
  `missionRealmScale` more, (1 + realm) / 3 from Core Formation up (×2.7 at Void Refinement,
  ×4.7 at Immortal Lord), so every late rank takes roughly 140 to 180.
- **Soul cultivation.** A rank's nurturing is 1 to 5% of the time spent in the realm it asks for,
  and it gave +2% vitality a rank. Vitality, heart-demon resistance and every method focus now give
  twice as much a rank; tribulation resistance is unchanged, since the late tribulations are tuned.
- **Later lives.** With imprints spent, a tenth life reaches Spirit Severing in about a third of a
  first life's hours (22.6 h against 67.5 h). Left as it is.

Release 3 filled the late game's gaps:

- **Beast cores** (`data/beastCores.ts`). A market's shelves stop at goods worth 3,000, so no core
  past the fourth tier could be bought. Every market now keeps the core one tier below your realm's
  at three times its worth (`stallsHere`), a dungeon's chest holds 1 to 2 of its lord's realm's core
  40% of the time, a secret realm's guardian leaves 1 to 3, and the sect treasury sells the sixth to
  eighth tiers at 40,000, 80,000 and 160,000 contribution.
- **A lord for every realm.** Past the Nameless One two hunting grounds share each pair of realms,
  and both bosses sat on the higher one, so Void Walker, Unbound Existence and The Unwritten had no
  lord. One boss of each pair now keeps the lower realm (`lower` on the denizen, `data/highRealms.ts`):
  the Keeper of the Last Gap, the Last Binding and the Last Correction, with the ordinary beasts
  leaning the other way so both realms keep six.
- **Late healing and pills** (`lateConsumablesFor`, `data/highCrafting.ts`). The best heal was the
  Primordial Feast's six trillion, under 3% of a Heavenly Transcendent's vitality, and past Dao
  Sovereign a cauldron made only breakthrough pills. Each forged tier from Dao Emperor makes a
  Mending Pill (40% of its realm's vitality, three a brew), a Qi-Gathering Pill (+60% cultivation,
  +20% insight for an hour) and a Banquet (25% of its realm's vitality, +45% attack and vitality,
  +25% cultivation for half an hour), from the tier's own materials.
- **The chart beyond the Dao** (`data/beyondMap.ts`). The 30 hunting grounds past Dao Ancestor were
  on no map. Each has a spot on a winding road up a 1000 × 667 chart, and `npm run prompts` asks the
  owner for the painting (art/world/beyond-map.png) with every place at its spot. The build ships it
  only once the spots are measured onto it (`beyondMapChart.json`, empty until then); until then the
  hunting grounds stay in Combat, and the chart is wired as the world below's map was.
- **The chart is painted and on the World page** (2026-11-18). The owner's painting followed the
  road exactly, with a blank plaque in front of each island; `BEYOND_POS` was measured onto the
  plaques (a shape match on the painting, checked by eye) and the fingerprint set. The 30 places are
  map regions now (`BEYOND_MAP`, layer `beyond`, tab "Beyond the Dao"): one road in climbing order,
  each with its own land, weather and arrival line, eight days a road, danger 5, open at its band's
  lowest realm. The road on leaves the Unspoken Name at the top of the Upper Lands ("The Road
  Beyond", at the top of that painting, `GATE_TAG.upperOn`) and comes back by "The Road Down" at the
  chart's foot. Gathering there turns up one of the highest herbs, ores or woods (Heavenly Dao
  Grass, Chaos Gold, Primordial Ginseng and the like), never a band's rare drop. Nobody walks there,
  so a storm cannot be met in person (`MAP_LAYER_NAME`). Tests in `engine/beyondWorld.test.ts`.

## Players' ideas waiting for a stage (2026-11-18)

Raised on Discord by Fordal while asking about forged bodies. Not built.

- **Quan hits harder with Physique** (the owner said yes to the idea, 2026-11-18). Quan is the body
  cultivator's path, yet its damage never reads the body: Physique feeds only physical defence and
  Max vitality only HP (`engine/stats.ts`), so the bodies a fist cultivator forges add nothing to
  their blows. The idea: Quan's attack takes a share of Physique, so tempering the body is also
  how a fist cultivator hits harder. Needs a balance pass (`npm run balance`) so Quan does not
  outpace the other paths, and a line on the path's card saying so.
- **Fusing found-method bodies** (raised, not yet decided). A rare scroll that lets two found-method
  bodies fuse, for example Golden Blood with Iron Bone. Still one fusion a life, so it is a choice
  against an element fusion, not an extra.
- **A body cultivator's capstone** (raised, not yet decided). Several Grade 6 bodies given up for one
  great body at the end of the Body path, with a trial of its own. A Grade 7 would apply to every
  body or none, so it belongs with a balance stage.


## The whole-game audit (2026-11-19)

The owner asked for the whole game to be gone through for bugs, fixes and things to remove or add.
Measured with a random-action stress test over three saves, a sweep of every page on a mid-game and
a maxed save, an economy loop check, a check that every counter an achievement, daily task or unlock
waits on is written somewhere, and a profile of the catch-up after time away.

Fixed:
- **Late numbers.** Chronicle lines, reasons on buttons and the away report wrote every digit, thirty
  of them late in the game. They use `amount` (engine/numText.ts) now, the short form from a million;
  `fmtInt` (ui/format.ts) takes the short form from a trillion, as the purse does.
- **The away report** says a repeated moment once, with how many times (`awayMoments` in game.ts).
- **The privacy page** (data/legal.ts) lists players' sects, Heaven's Calamity, reminders and reward
  receipts, which it had left out.
- **A fight that could not end.** An unknown Dao trial made every defeat throw before it finished, and
  the fight went on below zero vitality. Trials and paces the build does not know are refused or
  ended cleanly (systems/daoTrials.ts, systems/circulation.ts).
- **Catch-up.** Time away is stepped half a second at a time outside fights and storms
  (`OFFLINE_CALM_STEP_SEC`), a quarter in them, and the Dao ability and formation upkeep checks build
  no lists: a third faster to load. Fights keep the finer step because a foe that appears partway
  through a step is given all of it: three hours on the developer's save killed 6,369 ticking live,
  6,813 at a quarter second, 7,338 at a half and 5,538 at a whole one (what balance/sim.ts steps).
  Making fights step-true is left to a balance stage, since it moves every measured number.
- **itch.** The itch zip holds at most 1,000 files. Its build carries the hundred monster portraits a
  player meets first (scripts/itch-art.test.ts, run by `npm run build:itch`; vite.config.ts,
  `itchArtCap`), and scripts/pack-itch.mjs refuses a zip over the limit.

Trimmed, with the owner's yes:
- **The opening.** The creation screen's own tour is gone: the four steps name themselves. A chapter
  that waits on play is held until the opening tour is done or skipped (systems/story.ts, `due`), and
  Body Tempering waits for the first qi cycle, so the tour is never cut in half.
- **The ladder.** Path of Ascension stops at Dao Ancestor until a life has stood there
  (`legacy.highestRealm`): the prologue says there are eighteen rungs and nobody has seen the top.
- **The fortune sticks** show on Overview and Cultivation only, not above every page.
- **Story pictures** can come as `art/story/<beat>-male.png` and `<beat>-female.png` (ui/art/gameArt.ts,
  `storyArt`); the plain one stands in. The opening chapters are asked for in
  art/OTHER-ART-PROMPTS.txt, because the burned village's "Ash" showed a girl to a man.

## Stage 49: the Body Road, release 1 (2026-11-19)

The plan is docs/BODY-ROAD-PLAN.md. Release 1 opens the road to Marrow Washing with its first rewards.
Data in `data/bodyRoad.ts`, the engine in `engine/systems/bodyRoad.ts`, the page in
`ui/pages/BodyRoad.tsx` (a "Body Road" tab on Physique, shown from Qi Refining). Save 124.

- **The road.** Twelve body realms, each tied to a qi realm (Skin at Qi Refining up to Dao Body at Dao
  Ancestor). Seven are open: Skin, Flesh, Sinew, Bone Forging, Blood Refining, Organ Tempering and
  Marrow Washing. Golden Body onward is named and shut until release 4.
- **Tempering.** The same 20 s sessions as every body (`ROAD_BODY` as the tempering focus in
  systems/physique.ts), three stages to a realm, each about `minutes` of sessions at its qi realm.
  Each session spends the realm's bulk materials, moving to higher-tier ingredients each realm rather
  than more of them. A reserve the player keeps is never spent (`bodyRoad.keep`).
  Measured by `npm run bodyroad` (docs/BODY_ROAD_REPORT.md): from Blood Refining on, `minutes` is set
  so a realm (tempering, gathering its supplies and baths, and the injuries of failed trials) takes
  about 7% of its qi realm's time for a Human Root, the share the Soul Road aims at; the report fails
  outside 6-8%. The first four are left heavier (172%, 104%, 30%, 10%), as the first steps of a road.
  The owner's choice, 2026-11-20; before it the late realms took 1-3%.
- **Baths.** From Flesh Tempering on, every stage needs a medicinal bath, brewed at alchemy
  (`BATH_RECIPES`). It lasts the whole stage; the third stage's lasts through the trial and any
  failures, until the realm is won.
- **The rare material.** One per realm, held by a king (`rare.holder`): the Moonshadow Wolf King's hide
  for Skin, up to the Margin's marrow for Marrow Washing. The king leaves it only while it is the next
  realm's, and only once a life (`roadSpoils`, from `killSpoils`). Sells for nothing, sold nowhere. It
  is absorbed at the first attempt and stays for the rest of the life.
- **The endurance trial.** Six to ten impacts of a kind (crushing, a hail, a grind), rising in force as
  shares of Max vitality, rolled with the game's random when it begins. Played by hand (a windup bar;
  a guard pressed in the last 0.5 s turns some, in the last 0.2 s more) or run by the automatic
  strategy. The percentage is the automatic strategy's survival rate over 600 seeded runs
  (`forecastOf`), the same number every time it is drawn. Unprepared: about 40% at Skin falling to
  about 15% at Marrow; with the right stance, a body method and two pills, about 75% to 90%.
  Spirit stones per attempt (`TRIAL_STONES`). A heavy blow (15% of impacts, ×1.6) is shown coming.
- **Failure** keeps every stage, the bath and the material. It says what happened and what would
  have helped, and leaves an injury in real time (10 to 75 minutes): Max vitality −20%, tempering at
  half pace, no new attempt. Resting heals it twice as fast; a healing pill cuts it.
- **What each realm gives.** +5% Physique and +3% Max vitality a realm; Skin softens the first
  physical blow of each fight by half; Flesh +20% Max vitality; Sinew opens the stances; Bone Forging
  starts Body Might; Blood Refining chooses one of six bloodlines, the first of the owner's twenty-four (Iron-Shell Tortoise, Thunder Roc, Willowmere Reed, Red Dust Physician, Frost Soul Serpent, Blood Jiao), awakened in release 3; Organ Tempering
  heals injuries 1.5× faster and drains 35% less vitality a session; Marrow Washing tempers 25% faster.
  The body method grows by half a rank for each body realm.
- **Body Might.** Physique and Max vitality, each turned into Attack by how they compare at your qi
  realm, times a share (5% at Bone Forging, 11% at Marrow, 21% at the Dao Body), added to Attack once
  in `playerStats`, after every multiplier, so nothing reading Attack gets it twice. The fist path
  doubles it. Shown on the Character sheet. (Release 4 changed it from a plain share of Physique and
  vitality, which outgrew Attack late: see below.)
- **Stances.** Mountain (+12% Attack, −10% speed, 12% of plain strikes stagger), River (+4% Attack,
  +5% evasion, +6% vitality), Swallow (−8% Attack, +15% speed, +12% evasion). Changed outside a
  fight. In a trial each is strongest in the kind it suits: Mountain's guard against crushing blows,
  River's restoring guard in a grind, Swallow's slip in a hail (`stanceInTrial`).
- **Rebirth.** The road starts again with the body. `legacy.bodyRoad` keeps the highest realm (its
  stages retrain on half the tempering) and the realms whose material was won (their trials turn 8%).
- **Migration (save 124).** One body realm for every two ranks the body had, up to Bone Forging and
  never past what the qi realm opens.

Still for the owner: the realm and material names are working names, and the pacing targets for
each band of realms are measured in release 4.

From a review of release 1 (2026-11-19):
- **Skin Tempering on foot.** A hunt by hand softens the first physical blow from each foe too
  (systems/hunt.ts, `struck`, keyed by the foe; a foe met again after a minute's quiet is a new
  encounter), and shows "tempered skin absorbed N" over your head.
- **Food only for a session that runs.** Tempering checks that the session can run (materials, a
  bath), or turns to the body chosen to follow, before it eats (systems/physique.ts, `tickTempering`).
- **The Body Road tab** says when tempering is resting ("Resting · 33% → 95% vitality") instead of
  showing a still session bar, has Eat while tempering beside its button (ui/pages/TemperFood.tsx),
  shows the rest of the stage's materials as a farming goal, and shows a bath's alchemy level,
  ingredients and a link to the recipe, from the last stage of the realm before it.
- **The Physique page** says under its title what each tab is: the body you were born with, how
  deeply it is tempered, and the bodies carried beside it.


## Stage 49: the Body Road, releases 2 to 4 (2026-11-19)

The owner asked to finish the body cultivation and to go with the recommended answer to any question.
Save 124 still: release 1 had not shipped, so the new fields arrive as defaults.

**Release 2: mastery and inheritances.**
- **Stance mastery.** Each stance grows with use: a kill in it counts one, an impact guarded in it in a
  trial two (`MASTERY_XP`: 40, 150, 400, 1,000 and 2,500 for Practised to Perfected). Each level adds
  10% to the stance's own bonuses, 2% to its guard, half a percent to River's restore, 1% to
  Swallow's slip and Mountain's stagger. Kept from life to life (`legacy.bodyRoad.mastery`); a new
  level is said in the Chronicle.
- **Inheritances.** Eight body arts (`INHERITANCES`), each guarded by a king: a kill leaves it 4% of
  the time once the body realm can understand it. Each gives a body art (modifiers while practised)
  and a skill of its own in a trial: 15% less from heavy blows, 10% more vitality, 6% slip, 5% more
  to every guard, a second wind once a trial, 4% more from each pill, 30% less from the first two
  impacts, 20% less below 30% vitality. One practised at a time, two from Golden Body, three from the
  Saint Body. Found once, kept in every life (`legacy.bodyRoad.inheritances`, `practised`).

**Release 3: bloodlines.**
- **A Bloodlines tab** on the Physique page (`BloodlineTab`), from Bone Forging or once a bloodline is in
  you: the six, the one chosen and its awakening, a trait carried from birth, and the children who
  carry yours. More of the owner's twenty-four come in later updates.
- **The trait** is yours as soon as you choose at Blood Refining; **awakening** spends 20 Blood
  Essence, 3 Dragon Blood Grass and 2 Fourth-Tier Beast Cores, and is free in a later life for the
  bloodline a past life awakened (`legacy.bodyRoad.bloodline`). What each does, in a fight and a trial,
  is in `BLOODLINE_NUMBERS` and each bloodline's `traitGifts` and `awakenedGifts`:
  - Iron-Shell Tortoise: guarded heavy blows take 10% less; awakened, a blow of a fifth of your
    vitality taken in Mountain is stored, and the next strike lands half again as hard and staggers.
  - Thunder Roc: the first miss a fight makes the next strike a quarter harder; awakened, in Swallow,
    every miss charges the next strike 60% harder.
  - Willowmere Reed: a hit of a quarter of your vitality takes 10% less; awakened, in River, it opens a
    counter of Attack times one plus four times the share it took.
  - Red Dust Physician: injuries heal a quarter faster; awakened, a failure's injury lasts half as long.
  - Frost Soul Serpent: soul blows take 10% less; awakened, a soul blow frosts its attacker (20% weaker
    for 5 seconds).
  - Blood Jiao: below half vitality, a landed strike heals 1%; awakened, on the fist path, a strike
    below half spends 2% of what is left to land 30% harder and pierce a quarter of the armour.
- **Children.** A child born to a cultivator with a bloodline carries its trait 60% of the time, shown
  on their clan card. A life born into that clan carries the trait from birth (`legacy.bodyRoad.bornTrait`),
  so a family keeps its blood; a player without children regains their own at Blood Refining.

**Release 4: the late road.**
- **Golden Body to the Dao Body** are open, at Earth Immortal, True Immortal, Immortal Lord, Immortal
  Emperor and Dao Ancestor, with materials from the professions past 99, baths from Alchemy 100 to 116,
  and rare materials from the Thing That Waits Above, the Marshal of the Jade Court, the Undefeated,
  an Immortal King and a Dao Ancestor.
- **What they do.** Golden Body: physical blows pierce 15% of armour, 5% more each realm to 35%
  (every physical blow, by its damage type, rather than tagging arts one by one). Indestructible:
  once a fight, a killing blow leaves you on 1 vitality. Immortal: 30% of Max vitality back a minute.
  Saint: qi and soul blows take 15% less. Dao Body: no stance is off its kind in a trial, and the
  stance worn gives half again as much.
- **Trials** calibrated as before: unprepared about 14% at Golden Body falling to 9% at the Dao Body,
  prepared (stance, body method, two pills) 64% to 89% before inheritances, a bloodline and mastery.
  Each costs fifteen times the qi realm's Max qi in spirit stones (`trialStoneCost`).
- **Balance.** Body Might now measures your body against your qi realm, because late Physique and
  vitality outgrow Attack by orders of magnitude: measured on a bare cultivator, a plain share made a
  fist cultivator's Attack five times what it was at the Dao Body (+445%). Now it adds +27% at Bone
  Forging, rising to +141% at the Dao Body for the fist path and half that for the others, before gear
  and arts dilute it. Pacing over 30 to 40 seeds is not measured: the simulator does not walk the road.
- **Art.** `npm run prompts` writes a band for the road and a painting for each realm's trial
  (art/body-road/), shown behind the trial dialog and across the tab as soon as each is painted.

**The cultivator on the Body Road and Soul pages** (2026-11-19, `ui/CultivatorFigure.tsx`): the
owner's painted figure from the Cultivation page (art/scenes/meridians.png, or the drawn one until it is
there), with each road drawn over it on the acupoints' 200 × 360 body. The body: a sheen from Skin, the
torso warmed at Flesh, cords down the limbs at Sinew, the joints lit at Bone, a beating heart at Blood,
the organs at Organ, a line down the spine at Marrow, gold from Golden Body; the part being tempered
bright and breathing (8 s), steam from a bath, a mark for an injury. The soul: a pale second self
drifting out of the body on a 10 s breath while it is nurtured, ripples, the Soul Lamp's flame from the
third rank, standing further out from the fifth, a halo from the eighth. Reduced motion keeps every layer
and stills the movement.

## Stage 50: the Soul Road, releases 1 and 2 (2026-11-20)

The plan is docs/SOUL-ROAD-PLAN.md. Save 125.

**Release 1, the first road and the fixes.**
- **Twelve realms.** Three new ones share Core Formation's Early, Middle and Late stages: Soul
  Sensing, Spirit Gathering and Sea Opening (`SOUL_RANKS`, `stageReq`). They have no trial and go on
  by themselves once the qi stage allows; Awakened Soul (rank 4) forms at the Nascent Soul. The nine
  old realms are ranks 4 to 12, their trials renumbered by three. The Soul page opens at Core
  Formation (`SOUL_REALM` 3, `data/unlocks.ts`).
- **Counted by realm, not rank number.** Stage costs are a table (300, 450, 600, then 600 doubling to
  153,600 at the Eternal Soul, as before). The rank bonus and the manual's focus go by `soulDepth`
  (1 at Awakened Early, as the old rank 1 was; the front climbs from 0 to 0.75), Sense by `soulSense`
  (8 a front realm and 2 a stage, so Sea Opening's Peak meets Awakened Soul's Early at 30), Imprints by
  `soulImprints` (4 a realm from Awakened Soul). Talent ceilings move up three; Divine reaches 18.
- **Sitting.** Still Contemplation is free, 40% of the pace, restores Clarity 20 every 10 minutes,
  and works offline and in seclusion. Deep Contemplation is the full pace, spends Soul Essence
  (`essencePerStage`: 2 a front stage, 6 at Awakened Soul, ×1.5 a realm) a whole one at a time, and
  clouds Clarity 10 every 10 minutes. Nothing spends below the reserve (`soul.reserve`); without
  Essence above it the sitting is Still (`sitForce`, used by hand, by seclusion and by the Astral Dao).
- **Spirit Gathering** gives everyone Still Pond Meditation, held at once, and 6 Soul Essence.
  **Sea Opening** asks for one anchor memory (`SOUL_ANCHORS`) before Awakened Soul; a soul already
  awake chooses it the next time the page opens.
- **Trials.** An answer you do not meet cannot be chosen (`trialChance` 0); Luck shows its real
  chance (`luckChance`, from luckyRoll's best or worst of several draws). A trial asks for Clarity
  50. A failed chance keeps every stage, empties Clarity and says why (`soul.shaken`); Still
  Contemplation or a Soul Nourishing Pill (+25 Clarity) steadies it. The hour's lock and the false
  "half pace" are gone.
- **Eternal Memory.** Filling the Eternal Soul's last Peak earns it once (`legacy.soulMemory`); the
  player chooses one trial answer, which passes in every later life. A save already at a full Eternal
  Peak earns it in the migration.
- **Sense.** Buying Sense with stones is gone; Sense bought is kept as "Trained by hand" (it still
  widens the Gu aperture). Each completed stage feeds the Soul Dao what buying once did. Mending costs
  soul supplies and Soul Nourishing Pills, never stones. The Soul page shows what the next stage adds
  and the next tier.
- **The seated soul** ripples pale violet each time Sense grows (motion settings respected); the
  lamp, ripple and halo moved with the renumbering. Sea of Consciousness prompts are in PART 8 of the
  scene prompts.
- **Migration 124 -> 125:** a woken soul moves up three and keeps stage, force and manual; Clarity
  full; Still Pond Meditation learned; Eternal Memory for a full Eternal Peak.

**Release 2, soul combat** (tuned on the hit formula, `systems/combat.ts`, never the sim).
- **Soul-damage bonus by realm** (`soulDamageBonusPct`): +5% Awakened Soul, +15% Soul Lamp, rising to
  +27% at the Eternal Soul and +30% at its Peak, by realm and stage only. Multiplied once with the Soul
  Dao's, on soul blows only.
- **Spiritual weakness** (`soulWeak`, by name: golems, revenants, statues, sentinels and the like,
  30 of 447 foes): armour turns at most 70% of a soul blow instead of 75%, ×1.2 at the cap. Shown on
  the beast's card.
- **Soul Ward** turns 10% of soul blows for 8 s (it gave a flat soul defence worth nothing late).
  The soul path's guard arts (Seven Bells and the two later) give soul defence instead of a qi shield.
- **Soul Energy by hand** (`handSoulEnergy`): the hunt keeps it as the idle fight does (8 a second,
  3 a landed strike, 100 at most), shown under qi in the walk; arts spend it, Heavenly Soul Execution
  all of it from half, at the idle rule's damage.
- **Soul Guard** (`soulGuardHeld`): a War Soul Manual from Condensed Soul catches the first soul blow
  of each fight, and the Chronicle says what it absorbed.

## Stage 50: the Soul Road, releases 3 and 4 (2026-11-20)

**Forks in the secret realms** (the owner chose to build them). A new floor, `fork` (weight 1.2, never
on the first floor, the floor before the guardian, or straight after another fork): the way splits
into two passages, each hiding a different floor rolled when the fork is found (`routes`). Taking one
makes it the next floor (`run.next`). Nothing is known of either until seen into: the Soul Lamp (from
Soul Lamp) spends 20 Clarity to light one passage; a Sight Soul Manual (from Condensed Soul) reads one
echo free a fork; a Sense margin of 300 over the realm's beasts sees down both at once.

**Release 3, the middle road.**
- **Remnants.** From Condensed Soul each trial asks for its realm's remnant (`soul_remnant_<rank>`,
  sells for nothing), left once a life by a king: a hunting-ground boss of the two qi realms below the
  one the soul realm asks, one that strikes the soul if there is one (`remnantHolder`). Bound at the
  first attempt, kept through failures.
- **The personal answer.** The anchor placed at Sea Opening opens a fourth answer in every trial
  (`PERSONAL_ANSWERS`, drafts for the owner), passing on Clarity 70.
- **Incense** (alchemy, 2 Soul-Calming Orchid and 1 Soul-Nurturing Wood): lit once a stage, it burns
  the stage; Deep sitting no longer clouds the Sea, and the soul goes ×1.2.
- **Essence grades.** Deep sitting spends Soul Essence to the Soul Lamp, Refined Soul Essence (5 of
  it, alchemy 70) from the Divine Soul, Primordial Soul Dew (5 refined and a Dao Fragment, alchemy 100)
  from the Immortal Soul.
- **What each realm does:** Soul Lamp shows where each trial answer leads and lights fork passages;
  Divine Soul turns 15% of soul blows; Primordial Spirit's avatar makes the manual's focus ×1.25; Yang
  Spirit scouts a place you have been once a day for a beast's spoils; Immortal Soul's anchor holds
  once a fight against a soul blow that would end you; Dao Soul imprints a Dao that learns ×1.3; the
  Eternal Soul carries one learned art through rebirth (`legacy.soulKept`).
- **Focus abilities:** War, Soul Guard (release 2); Sight, Read the Echo at forks; Craft, Sense the
  Flaw (a quarter of a slip in hand crafting caught); Dao, Recognize the Illusion (each trial answered
  this life adds 4 to resolve against a heart demon).
- Not yet: the painted Sea of Consciousness at the page's centre waits for the owner's three
  paintings (PART 8 of the scene prompts).

**Release 4, past the Eternal Soul and the balance.**
- **Six realms after the Eternal Soul:** Soul Palace (Dao Sovereign), World Soul (Primordial
  Monarch), Chaos Soul (Chaos Sovereign), Origin Soul (Origin Lord), Unbound Soul (Boundless
  Transcendent), True Self (True Eternity), each with a trial, personal answers and a remnant (words
  for the owner to approve). 4 Imprints and +30 Sense a realm; soul damage holds at +30%.
- **Their powers:** a soul art placed at the palace's centre strikes ×1.25, ×1.875 with the Unbound
  Soul's echo, ×2.5 at the True Self (idle and by hand); the World Soul draws a chance encounter once a
  day; Chaos Soul turns another 10% of soul blows; Origin Soul turns 10% of a boss's blows.
- **The Sense margin** (`senseMargin`: Sense less 45 a realm of the foe): 150 sees a boss's blow
  coming (10% less), 300 sees behind both doors of a fork.
- **Every realm about 7% of its qi realm** (`npm run soulroad`, docs/SOUL_ROAD_REPORT.md, failing
  outside 6-8%): stage costs set per realm (4,100 at Awakened Soul to 196,900 at the Eternal Soul,
  200,000 to 900,000 after); the front three 9% of Core Formation. Rewards to match: the rank bonus
  and every manual focus half again (vitality 6, heart demon 9 a realm). Deep costs one Essence a 100
  force at Awakened Soul, each realm after a quarter cheaper per force, in its grade. The qi pacing is
  untouched: the simulator never sits with the soul.
