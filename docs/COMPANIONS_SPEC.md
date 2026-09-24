# Dao Companions

A Dao companion (道侣) is a lifelong partner bound to you by a Dao vow. Together you cultivate faster, face heaven's
lightning, and fight side by side. The bond is kept tasteful: affection and devotion, nothing explicit.

Numbers marked **[T]** are tunables.

## 1. Candidates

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

## 2. Affinity (0–100)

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

## 3. The Dao vow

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

## 4. Bond levels (1–10)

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

## 5. Partner events (Opportunities)

- **A Quiet Evening:** share tea or cultivate together.
- **A Partner's Breakthrough:** stand guard, or pour your own qi in to help (costs vitality).
- **Jealousy:** appears only when another candidate is at affinity 60+. Reassure your partner, distance yourself from
  the others, or dismiss their feelings.
- **A Knife in the Dark:** betrayal, only when your partner's alignment clashes with your karma and the bond is below
  level 5. Confront them (Dao Heart 60 check), strike first, or plead (luck check). Failing, or striking first,
  breaks the bond.

## 6. Breaking a bond

You can dissolve the vow from the companion page, and a betrayal can break it.

- Dao Heart −10.
- The former partner's affinity drops to 0 and they will never accept another vow.
- A rival's relationship falls by 40.

## 7. Save

- **Version 10** adds `companions` state and a companion id on opportunity instances.
- **Version 11** adds `player.gender`. It is `null` for older saves; the Character page asks you to choose.

## 8. Gender & portraits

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
