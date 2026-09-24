# Ascendant Dao — Game Design Document

> Working title. A xianxia cultivation idle/incremental game in the spirit of Melvor Idle.
> Platform: Web (TypeScript + React + Vite), desktop wrapper (Tauri) later.
> Status: Living document. Numbers marked **[T]** are tunables that the balancing sim will adjust.

---

## 1. Vision & Pillars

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

## 2. Core Loop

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

## 3. Character

### 3.1 Spirit Roots

Rolled at character creation (limited rerolls; more via reincarnation perks).

| Grade | Roots | Base cultivation mult **[T]** | Tribulation strength mult |
|---|---|---|---|
| Heavenly Root | 1 element | ×3.0 | ×1.5 |
| Variant Root | 1 variant (Lightning / Ice / Wind) | ×2.6 | ×1.4 |
| Earth Root | 2 elements | ×1.8 | ×1.2 |
| Human Root | 3 elements | ×1.2 | ×1.0 |
| Mixed Root | 4 elements | ×0.8 | ×0.9 |
| Pseudo Root | 5 elements | ×0.5 | ×0.8 |
| Chaos Root (secret) | all, perfectly balanced | ×2.2, no element penalties | ×2.0 |

- Each root has **purity 1–100**; effective mult = `gradeMult × (0.5 + avgPurity/100)`.
- **Elements:** Metal, Wood, Water, Fire, Earth; variants Lightning (Metal+Wood… flavour), Ice (Water), Wind (Wood).
- Manual compatibility: a cultivation manual of a root element gives **+50%**; an element your root *overcomes* the
  manual's gives no penalty; one that *overcomes your root* gives **−30%**.
- Roots can be improved later: Root-Washing Pill (purity), Heaven-Reversing Marrow (add/remove a root), bloodline
  awakening.

"Heaven envies talent": better roots cultivate faster but draw stronger tribulations. Pseudo roots are slow early
but have unique late-game catch-up (the *Five Elements in Harmony* manual line).

### 3.2 Special Physiques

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

### 3.3 Core Attributes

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

## 4. Cultivation Realms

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

### 4.1 Cultivation Rate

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

### 4.2 Minor Stages & Bottlenecks

- Filling the bar advances a minor stage automatically.
- The **Peak** stage of each realm is a **bottleneck**: the bar fills to 100% but the breakthrough must be
  *attempted*. Bottlenecks can require items (Foundation Establishment Pill), Dao comprehension levels, or a
  completed trial.

### 4.3 Major Breakthroughs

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

**Failure:** lose 20–50% of peak progress, gain *Meridian Injury* (−50% cultivation, decays), and roll
`qiDeviationChance = 10% × (1 − daoHeart/100) + toxicity/200`. **Qi Deviation** is a longer debuff that can also
reduce Dao Heart; cured by specific pills or a Buddhist sect elder.

### 4.4 Breakthrough Quality (signature system)

Surplus success chance and preparation are converted into a permanent quality grade:

- **Foundation grade** — Cracked / Flawed / Standard / Perfect / Heavenly Dao Foundation.
  Determined by `margin = successChance − roll` and pills used. Mult on all later cultivation (×0.8 … ×1.5).
- **Golden Core grade** — 9th grade (worst) → 1st grade → *Flawless Core*. Determined by accumulated **qi purity**
  (earned by using higher-grade pills, cultivating in dense qi, and not rushing). Affects max qi and spell power.
- **Nascent Soul strength** — Determined by divine sense and Dao Heart; affects soul path and heart demon resistance.

Players can deliberately *delay* breakthroughs to improve quality — a meaningful idle trade-off.

### 4.5 Tribulations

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

### 4.6 Pill Toxicity

Each pill adds toxicity (0–100+). Efficacy = `1 − max(0, toxicity − threshold)/100`. Toxicity decays over time;
alchemy can refine *Detox Pills*; Myriad Poison Body doubles the threshold. Prevents chain-popping pills and makes
*high-grade* pills (less toxic per effect) matter.

---

## 5. Non-Combat Skills

All skills level 1–120 (capped by realm), using the Melvor/RuneScape XP curve:
`xpForLevel(L) = floor( Σ_{n=1}^{L−1} floor(n + 300 · 2^(n/7)) / 4 )`.

Each recipe/node has **Comprehension** (per-action mastery, 1–99): higher comprehension = faster actions, better
quality rolls, chance to preserve materials. Total comprehension per skill unlocks skill-wide bonuses at thresholds.

### 5.1 Gathering

| Skill | Produces | Notes |
|---|---|---|
| **Herb Gathering** | Spirit herbs, roots, fungi | Region-bound nodes; rare "hundred-year" / "thousand-year" variants |
| **Mining** | Ores, jade, spirit stones | Spirit veins deplete and regenerate; divine sense finds rich veins |
| **Spirit Woodcutting** | Spirit wood, resin | Talisman paper, array flags, furnace fuel |
| **Spirit Fishing** | Spirit fish, pearls | Lakes and seas; beast-core fish are rare |
| **Beast Harvesting** | Hides, bones, blood, cores | Processes combat corpses into materials (preserves chance) |

### 5.2 Artisan

| Skill | Produces | Depth hooks |
|---|---|---|
| **Alchemy** | Pills, elixirs, detox pills | **Furnaces** (tiers) + **Flames** (mundane, Earth Fire, Beast Flame, Heavenly Flames — collectible, each with passives). **Fire control mode:** Gentle (slow, +quality) / Steady / Fierce (fast, −quality, dregs risk). **Pill grades:** Low / Mid / High / Peak; rare **Pill Patterns**. Failures yield Pill Dregs (fertilizer). |
| **Artifact Forging** | Weapons, robes, treasures | Grades Mortal → Spirit → Treasure → Earth → Heaven. **Spirit imprints** (random affixes). **Refinement +1…+9** with rising risk. **Natal Treasure** grows with you. |
| **Formations** | Array flags, array plates, formation discs | Categories: Gathering (qi density), Defense (tribulations), Killing (combat traps), Illusion, Concealment (secret realms). Installed in cave abode slots or carried into combat. |
| **Talisman Crafting** | Talismans | Paper (woodcutting) + ink (beast blood). Combat consumables: Fireball, Thunder, Escape, Golden Shield. |
| **Spirit Farming** | Herbs grown in the cave abode | Timed plots; pill dregs as fertilizer; spirit vein boosts yield |
| **Spirit Cuisine** | Food | In-combat healing + short buffs |
| **Puppetry** | Combat puppets, gathering puppets | Late unlock; automated helpers |

### 5.3 Insight Skills

| Skill | Purpose |
|---|---|
| **Dao Comprehension** | Meditate on a Dao (Sword, Blade, Fire, Water, Earth, Metal, Wood, Lightning, Wind, Space, Time, Life, Death, Karma, Slaughter). Dao levels grant passives and gate breakthroughs. Epiphanies: rare random insight bursts while fighting with a matching path. |
| **Divination** | Read fate (Melvor Astrology analogue): reroll-able passive "constellations of fate"; forecast secret realm openings and events. |
| **Beast Taming** | Hatch and raise spirit beasts from eggs; beasts fight beside you or boost gathering. |

---

## 6. Combat

### 6.1 Model

Real-time auto-battler on the 50 ms game tick (like Melvor), with extra depth:

- **Three damage types:** Physical · Qi (elemental) · Soul. Each has a matching defense: Physique · Qi Shield ·
  Soul Defense.
- **Resources:** Qi (most techniques), Blood Qi (body path), Soul Energy (soul path).
- **Loadout:** 1 primary Combat Path, up to 4 **technique slots** (auto-cast in priority order when ready and
  affordable), 1 movement technique, weapon, robe, 2 treasures, natal treasure, talisman belt (auto-use rules),
  pill pouch (auto-consume thresholds), spirit beast companion.

### 6.2 Formulas **[T]**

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

### 6.3 Combat Paths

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

### 6.4 Techniques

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

### 6.5 Monsters & Regions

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

## 7. Sects & NPCs

### 7.1 Sects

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

### 7.2 NPCs

- **Rivals:** ~6 named cultivators simulated on their own growth curves. They appear in tournaments, compete for
  secret realm treasures, and remember how you treated them (friend / grudge / sworn enemy / dao companion).
- **Masters:** assign a master in your sect for a path bonus and questline.
- **Merchants & wandering cultivators:** rotating stock, rare manuals.

### 7.3 Karma, Alignment & Dao Heart

- **Karma** changes from event choices (sparing, killing, stealing, aiding). High karma: weaker tribulations,
  righteous access, Buddhist bonuses. Low karma: stronger heart demons, demonic access, blood arts power.
- **Dao Heart** grows from overcoming tribulations and keeping to your chosen alignment; drops from qi deviation and
  betraying your own path.

### 7.4 Events

Random encounters while doing actions ("A wounded senior offers you a storage ring…"). Events **queue** in an
inbox rather than blocking idle play; unresolved events auto-resolve with a safe default after a timeout.

---

## 8. Secret Realms, Dungeons & Bosses

- **Secret Realms:** open on a real-time schedule (e.g. every 8 h), with a **realm cap** (e.g. "Foundation and
  below" — the space can't hold stronger cultivators). Limited supplies allowed in. Multi-floor runs with a choice
  per floor: fight, gather, search (divine sense), or push deeper. Death or retreat ejects you with what you've
  secured.
- **Inheritance Trials:** Dao Heart / path trials that grant legendary manuals, physiques or flames.
- **Dungeons:** fixed monster gauntlets per region (Melvor-style), with unique drops.
- **World Bosses:** timed events at Mahayana tier; contribution-based rewards.
- **Sect Wars:** seasonal PvE sect vs. sect battles with rival NPCs.

---

## 9. Cave Abode

The player base. Location determines base qi density.

- **Spirit Vein** (upgradeable): passive qi density.
- **Rooms:** Meditation Chamber, Alchemy Room (furnace slot), Forge, Herb Garden (farming plots), Beast Pen,
  Formation Core (slots for Gathering / Defense / Concealment arrays).
- **Upgrades** cost spirit stones + materials across many skills (the Melvor "Township" style sink).

---

## 10. Items & Economy

- **Currencies:** Spirit Stones (Low / Mid / High / Supreme, 100:1), Sect Contribution, Merit (sect founding),
  Dao Imprints (reincarnation).
- **Item categories:** herbs, ores, woods, fish, beast materials, pills, weapons, robes, treasures, flames,
  furnaces, array flags/plates, talismans, manuals, eggs, keys/tokens, quest items.
- **Bank:** tabs, search, sort, lock, bulk sell, item info with "used in / obtained from" cross-references.
- **Sinks:** cave abode, refinement, pill toxicity, sect treasury, tribulation consumables, reincarnation.

---

## 11. Reincarnation (Prestige)

- Lifespan passes with real play time at a readable rate **[T]**. Realms extend it; longevity pills add more.
- When lifespan runs out — or voluntarily at Nascent Soul+ — you reincarnate.
- Earn **Dao Imprints** based on highest realm, breakthrough qualities, Dao levels and achievements.
- Spend on permanent perks: extra root rerolls, starting purity, remembered manuals, skill XP retention %, chance of
  special physique, Chaos Root unlock.
- Lifespan is tuned so a player who keeps progressing rarely runs out before choosing to reincarnate.

---

## 12. Quality-of-Life & Meta

- Full **offline progress** (default cap 24 h, extendable) with a "while you were away" summary.
- Autosave + manual save, cloud-ready export/import strings, versioned saves with migrations.
- Notifications, statistics, completion log (**Cultivation Codex**: items, monsters, techniques, pets).
- Achievements ("Fought three realms above yourself", "Flawless Core").
- Keyboard shortcuts, accessible colours, number formatting options.
- No pay-to-win.

---

## 13. Technical Architecture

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

## 14. Roadmap

| Milestone | Scope |
|---|---|
| **M0 — Core Engine** ✅ | Tick loop, modifiers, seeded RNG, saves & offline; character creation (spirit roots, physiques); meditation, minor stages, major breakthroughs with quality, Mortal → Foundation; Herb Gathering, Mining, Alchemy; bank & equipment; auto-combat with Sword & Body paths, techniques, one region; realm-capped skill levels |
| **M1 — The Difficult Road** ✅ | Qi circulation cycles (routes, acupoints, pace, turbulence, resonance), per-level stabilization, Foundation Flaws, Qi Purity, realm settling; Levels 1–9 through Foundation, Early→Peak from Core Formation; Core Formation & Nascent Soul with lightning and heart demon tribulations; Golden Core grades & Nascent Soul strength; luck (innate, daily, lucky rolls); Dao Comprehension; calendar, day/night, seasons, daily tasks, play-time records; Supabase accounts & cloud saves; installable PWA. See [M1_SPEC.md](M1_SPEC.md) |
| **M1.5 — Meridians, Opportunities & Physiques** ✅ | Minor acupoint benefits with escalating cost; the Eight Heavenly Gates (talent-gated breaching); Opportunities with choices and checks; Dao bottlenecks, barriers, catalysts and epiphanies; acquired physique forging (stages, tempering, trials). See [M1_5_SPEC.md](M1_5_SPEC.md) |
| **M2 — Artisans** ✅ (see [M2_SPEC.md](M2_SPEC.md)) | Forging (imprints, refinement), Formations, Talismans, Spirit Farming, Cuisine, flames & furnaces |
| **M3 — Combat Expansion** ✅ (see [M3_SPEC.md](M3_SPEC.md)) | Soul, Spellcraft, Poison, Formation paths; technique mastery tiers; 3 more regions; dungeons |
| **M4 — Sects & NPCs** ✅ (see [M4_SPEC.md](M4_SPEC.md); founding your own sect deferred) | Sects, ranks, missions, library; rivals; karma & events inbox |
| **M5 — Secret Realms** ✅ (see [M5_SPEC.md](M5_SPEC.md)) | Scheduled realms, inheritance trials, world bosses, sect wars |
| **M6 — Abode & Companions** ✅ (see [M6_SPEC.md](M6_SPEC.md)) | Cave abode, Beast Taming, Puppetry, Divination |
| **M7 — Reincarnation & Balance** ✅ (see [M7_SPEC.md](M7_SPEC.md), [BALANCE_REPORT.md](BALANCE_REPORT.md)) | Lifespan/death, Dao Imprints, balance sim pass, achievements, codex |
| **Post-release — Dao Companions** ✅ (see [COMPANIONS_SPEC.md](COMPANIONS_SPEC.md)) | Court rivals or wandering cultivators, swear the Dao vow, dual cultivation, tribulation & combat support, bond levels and partner events |
| **M8 — Release** ✅ (see [M8_SPEC.md](M8_SPEC.md), [DEPLOY.md](DEPLOY.md)) | SVG art pass, generated sound effects & guqin music, visual effects, phone layout. Live at <https://ascendant-dao.pages.dev> (Cloudflare Pages; Netlify retired 16 Sep 2026), and published on itch.io from a separate build (see [ITCH.md](ITCH.md)). Tauri/Steam dropped in favour of web + phone + itch. |
