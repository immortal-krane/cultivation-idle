# Milestone 4 — Sects & NPCs

Numbers marked **[T]** are tunables. Founding your own sect (Nascent Soul+) is deferred to a later milestone.

## 1. Karma & alignment

- Karma ranges from −100 to +100 and starts at 0.
- **Alignment:** Righteous (≥ 30) · Neutral · Demonic (≤ −30).
- **Sources:** opportunity choices (aiding, robbing, sparing, sabotaging), sect missions (Blood Moon missions −2,
  righteous sects +1), and leaving a sect (−10, betrayal).
- **Effects:**
  - Tribulation lightning power ×`(1 − karma/500)`, so ±20% at the extremes.
  - Heart demon strength `+ max(0, −karma)/5`.
  - Sect entry: righteous sects require karma ≥ −20; Blood Moon Palace requires karma ≤ 20.

## 2. Sects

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

### Missions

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

### Treasury & Scripture Pavilion

Both are paid for with contribution and gated by rank.

- **Treasury:** common sect goods (consolidation and mending pills, tea, purity pills, Thunder-Warding Pills, Meridian
  Breaking Pills, stele rubbings, core and soul pills) plus each sect's specialty goods.
- **Scripture Pavilion:** each sect's technique scrolls and cultivation manuals. This is a reliable, if expensive,
  alternative to hunting drops.

### Inner-Sect Tournament

- Available **once per real day** to sect members.
- **Format:** three duels against the rivals closest to your realm. Duels are sparring: they are simulated with the
  combat formulas, and you take no lasting damage.
- **Reward per win:** `50 × (1 + realm)` contribution and spirit stones.
- **Three wins:** Champion bonus of 3× contribution plus a random treasury item at or below your rank.
- **Relationships:** beating a rival deepens their grudge (−5); losing earns respect (+2).

## 3. Rivals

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

## 4. New karmic opportunities

- **Bandits and the Caravan:** defend it, rob it, or pass by.
- **A Captured Demonic Cultivator:** execute, free (gain a soul technique), or hand over for a bounty.
- **Plague Village:** give away pills, sell pills dearly, or leave.

Existing opportunities gain karma on moral choices, such as helping or abandoning the dying senior.

## 5. Save migration v5 → v6

Adds sect state (with an empty mission board), rival records and the rival id on opportunities. Karma already
exists.
