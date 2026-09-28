# M16 — Weapon Styles, and the cost of a ceiling

Save version **18**.

## 1. Capped skills bank at a tenth

A skill can only reach the level your realm allows. Until now it kept earning **at full rate** past
that ceiling and paid the whole stockpile out the moment a breakthrough raised it — which meant
hitting the cap cost nothing, and there was no reason to stop grinding and go break through.

`CAPPED_XP_RATE` is now **0.1**. A capped skill still earns, so time is never wasted outright, but
at a tenth. The ceiling is now a reason to leave.

One deliberate exception: the reduction applies only if you were **already** capped when the xp
arrived. A single grant that carries you from under the ceiling to over it counts in full, because
being taxed for crossing a line in the same breath you reach it reads as a bug rather than a rule.

`src/engine/systems/skills.ts` · `gainSkillXp`, `isSkillCapped`

## 2. Weapon styles

A cultivation **path** is what your qi does. A weapon **style** is what your hands do. They are
chosen separately and levelled separately, and the connective tissue between them is the weapon
slot — which, before this, was a stat stick holding a number.

### The seven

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

### Affinity is the whole system

Every weapon item now carries a `weaponType`. If it is one your style knows, the style works in
full. If it is not:

- its modifiers are worth **`MISMATCH_POTENCY` (35%)**,
- its **arts will not come out at all**,
- and **practice does not count**, so the style cannot be levelled by carrying it as a second option.

An empty hand counts as a fist, which is why Quán is the one style that can never be caught holding
the wrong thing — and the reason it gives the least raw damage of the seven.

### Switching

Free, and it clears the art belt. The cost is not a fee or a cooldown: each style keeps **its own
level**, so changing your mind means starting the new one where you left it, which is usually at
nothing. A style is a commitment made of hours, not of a confirmation dialog.

### Arts

Three per style, unlocked at style level 5 / 20 / 40, carried two at a time on a belt separate from
the path technique belt. They fire in combat after path techniques.

A style art is deliberately simpler than a path technique: **qi and a cooldown, no path resource.**
That is exactly what lets any style sit under any path without the two having to know about each
other — a Jiàn art works the same whether you cultivate the sword or poison.

`src/data/weapons.ts` · `src/engine/systems/weaponStyle.ts` · `src/ui/pages/WeaponStylePage.tsx`

### Twenty new weapons

The styles beyond sword and fist had nothing to hold, so the game now has saber, spear, staff, whip
and fan at all four tiers the sword already had, each forgeable from the same materials as the sword
of its tier. A spear cultivator no longer hits a wall at Nascent Soul because nobody made spears.

## 3. Fonts

`--font-display` is a new token, leading with Song-style CJK serifs (Noto Serif SC, Songti SC,
STSong, SimSun) and falling back to the previous serif stack. It is used by the wordmark, `h1` and
`h2`.

`h3` and body copy were deliberately **not** changed. A high-contrast or brush face at 14px is how
an interface stops being readable, and the contrast and axe gates would fail it.

No font file ships. `font-src 'self'` in the content security policy means a font CDN is blocked
rather than merely slow, so any face must be self-hosted. See [FONTS.md](FONTS.md) for adding one,
including the subsetting step that keeps a CJK face from being larger than the whole game.

## What is deliberately not here

- **No new resource for style arts.** Adding a second combat resource beside the path resources
  would have meant touching every path.
- **No style/path restrictions.** Any style works with any path. Making some combinations illegal
  would produce one correct answer per path and kill the choice.
- **Emoji are unchanged.** The plan for replacing the thirty that matter is in
  a prompt file since retired; item icons are still to come (see [`art/README.md`](../art/README.md)).
