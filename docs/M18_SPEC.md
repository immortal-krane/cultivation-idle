# M18 — The front of the game, and two paths that were not working

Save version **20**.

Two fixes to how paths actually play, and a title screen, because the game opened on a login form.

## The arts were being learned and never used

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

## The wrong weapon was an off switch, and a silent one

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

## Soul cultivation scaled nothing that wins a fight

`accuracyFlat 2` and `soulDefenseFlat 1` per level, and nothing else. All four Soul techniques deal
damage, and none of them got any larger from level 1 to level 60 while every other path multiplied.
Accuracy is not a substitute: it makes a miss less likely, not a hit larger.

Soul now carries `attackPct 0.8`, level with Poison and Formation. It keeps the advantage that
justified the low number in the first place — soul damage walks straight past physique.

Gun remains deliberately at zero attack scaling. That is a trade, not an oversight: it buys the
heaviest survival in the game. The guard test is therefore *"a path that buys no survival must at
least scale damage"*, which lets Gun through and would have caught Soul.

## The other four paths, measured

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

### What the eleven paths now look like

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

### Gate G28

Three separate bugs have now been found by counting what actually came out in a fight — Quán with a
sword in hand, Soul's execution, Formation's arrays — and in every one of them the types checked,
the tests passed, and the screen said "Ready". G28 plays every path for four minutes and asserts
that every damaging technique on the belt lands at least once.

## The title screen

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

## The backdrop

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

### Text standing on a picture

Most text before the game sits on a card with its own background. The title lockup, its line and the
roster heading do not — they stand on the drawing, and the scrim alone does not promise them a
contrast ratio. Worked against the brightest things behind them (the sun at 0.43 relative luminance,
the lit peak tops at 0.26), `--text-dim` needs about 0.55 of black over it to clear 4.5:1, and the
scrim dips to 0.48 at mid-radius.

So the darkening that guarantees the text goes **where the text is** — `.backdrop-plate`, a soft
ellipse with no visible edge — instead of being pushed into the scrim everywhere and flattening the
whole picture to buy contrast for four lines of type.

## Choosing a cultivator

Every row was the same grey card, so six cultivators were six copies of one thing and the only way
to tell them apart was to read. A character is now told apart at a glance by the realm they reached:
the emblem, and the colour and travel of the rail under the name. All six slots are drawn, the empty
ones as dashed outlines, so an account with one cultivator looks like an invitation rather than a
bug.

The account only knows name, realm, stage, play time and last save — no path, no portrait. Nothing
here invents anything it does not have.

## Gates

- **G23** — `npx playwright test e2e/front.spec.ts`: the title exists, the backdrop is decoration
  and says so, settings and about open, the door leads to the game, and axe passes.
- **G24** — the two path rules above.
- **G25** — `npx playwright test e2e/weapon.spec.ts`: holding the wrong weapon is stated on every
  screen where it matters, and a blocked art never reports itself as Ready.

## The Techniques page

The belt is the only control on this page a player operates, and it sat below eleven path cards.
The page now opens on the path you are walking and the belt that runs it; the other ten paths and
the full art list fold away under `<details>`, which is keyboard-operable and findable by in-page
search without a line of state.

### The belt says what it costs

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

### Reordering

Up and down buttons on each slot, not drag. Order is a real decision, so it has to be reachable
from a keyboard and by a screen reader; a drag handle is neither without building a parallel
keyboard path anyway. `moveLoadoutSlot` is one action rather than two edits through a broken
intermediate state. Techniques in the list below carry a **Belt it** button that fills the first
empty slot, so slotting something no longer means hunting through four dropdowns.

## The typecheck was not checking anything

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
