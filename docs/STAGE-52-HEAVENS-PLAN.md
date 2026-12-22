# Stage 52: The heavens take notice (plan)

**Status, checked 2026-12-22:** built and live (2026-11-22). The text below is the plan as it was written.

Written 2026-11-21 from `ASCENSION-SANDBOX-PLAN.txt` part 1 and idea 2.4 (that file's ideas were
folded into the roadmap page and the file removed on 2026-11-28). Mechanics only: our own
names, words and numbers. Nothing was built when this was written.

## What the game has today

- **Karma** runs -100 to +100. It quietly makes the storm 20% weaker or stronger
  (`karmaTribulationMult`) and feeds heart demons. The player never sees either number.
- **Roots** make lightning heavier: Heavenly Root x1.5, Variant x1.4 (`ROOT_GRADES.tribulationMult`).
  Also hidden.
- **Heart demons** come only at some realms (`tribulation.heartDemon` in `realms.ts`).
- **Eras** (`data/eras.ts`): four, three years each (three real days), the same for everyone,
  read from the world clock. A Heaven's Will tide must not feel like a fifth era.
- **Divination** has daily readings (`data/divination.ts`); none of them tells you about the world.
- **Defying heaven** (Heavenly Transcendent, realm 21) and **rewriting fate** (realm 22) exist.
- A game year is one real day.

## The stage in three releases

### Release 1: Heaven's Will (ideas 1.1 and 2.4)

- At most **two** tides at once (the plan said three; two keeps it readable).
- A tide leans on one thing: a Dao family (insight), a path (cultivation speed), sects, clans,
  the righteous or the demonic, or cultivating beasts. Three strengths: **Stirring, Turning,
  Sweeping** (for example cultivation 4% / 8% / 12% faster or slower on that path).
- A tide lasts **5 to 9 game years** (5 to 9 real days), so it outlasts an era and is felt as
  a mood, not weather.
- Some tides are only chance. A new Divination reading, **Heaven's Calendar**, says which tides are
  heaven's will, how strong, and when they end. Heaven's will tides are steadier and a little
  stronger; chance tides can end early.
- The **map** takes a slow wash of the tide's colour (from `palette.ts`), and a seal stamps in with
  "The Heavens Turn" when one begins. Off under Reduced motion; no opacity on text.
- One line on the top bar and the Character page: what heaven favours now. Nothing more.

### Release 2: The heavens' disfavour (ideas 1.2 and 1.5)

- Up to **four named steps** of disfavour, shown before every storm with the reason for each:
  - karma at -50, and again at -90 (our karma scale is -100 to +100)
  - a talent beyond the common lot (Heavenly or Variant Root, or a heaven-jealous body), and again
    one that affronts heaven (two of those together)
- Each step: **two more bolts**. From step two, a heart demon comes even at a realm that has none.
  Steps three and four make it stronger.
- The hidden root and karma multipliers become these steps, so the storm is no harder overall
  for most players, only **readable**. (Balance check with `npm run pacing` over 30-40 seeds.)
- Breaking through despite disfavour: **"You broke through with heaven set against you."** A permanent
  Dao Heart gain for each step you overcame, once per realm.
- A **heaven-jealous** tag on the rarest bodies (our Chaos and Transcendent rank physiques and a
  few named innate ones) and one new body, the **Heaven-Speaking Body**: much better comprehension
  and breakthrough chance, but it counts as one step of disfavour.

### Release 3: Heaven's jealousy and its fetters (ideas 1.3 and 1.4)

- From **Earth Immortal** (realm 9). Each breakthrough taken with disfavour, or a storm defied,
  raises **Heaven's Jealousy** one pip (five pips).
- From pip 2, **heaven's hunters** come: immortals in the Heavenly Sovereign's service, fought
  through the existing combat. More often at each pip. Beating a party gives good loot and raises
  jealousy again; long quiet years and seclusion lower it (never below 1).
- **Breaking heaven's fetters**: a short scene on the last breakthrough before Dao Ancestor (and
  each Beyond realm after). Heaven lays fetters; you strike them apart one at a time, each strike
  raising jealousy toward 100. Stop whenever you like and keep what you broke (small permanent
  extras). At 100, heaven's hand closes: you are bound again and shaken. **"Let it play itself"**
  gives a normal result for idle players.

## Moved out of this stage

- **1.6 Heavenly as the top breakthrough grade** needs the Dao concepts of stage 54 (idea 3.3).
  It moves to stage 53 (breakthroughs you play).

## Save shape

Each release adds state (`heaven.tides`, `heaven.disfavourOvercome`, `heaven.jealousy`), so each
bumps `SAVE_VERSION` with a migration.

## Questions for the owner

See the chat on 2026-11-21. Answers go here when given.

**Answers (2026-11-21):** tides are the same for everyone (world clock, like eras); disfavour steps
replace the hidden root and karma storm numbers at about the same difficulty; a lost fight with
heaven's hunters wounds you for a while (slower cultivation), nothing is taken; build Release 1 first.

## Release 1 built (2026-11-21, uncommitted, save 129)

- `src/data/heavensWill.ts` (numbers), `src/engine/systems/heavensWill.ts` (schedule, effects, tick,
  Heaven's Calendar), `src/ui/HeavensWill.tsx` (Almanac line, clock mark, map wash and seal).
- Two lanes of 12-day cycles from 2026-11-01 (local dates): lane one a path or a Dao, lane two the
  righteous/demonic, the sects or the beasts. Roughly half the days have one tide, about a sixth two.
- Hooks: cultivation (path, alignment, shown in the breakdown), `gainInsight` (Dao), `addContribution`
  (sects; the mission card shows the changed reward), beast feeding and hatching.
- Tests: `src/engine/heavensWill.test.ts`.

## Release 2 built (2026-11-22, uncommitted, still save 129)

- `src/engine/systems/disfavour.ts`: steps from karma (-50, -90), a Heavenly or Variant Root, and a
  heaven-jealous body (two talents make a second step). Four at most.
- Each step: a tenth more bolts (at least one) and every bolt 15% stronger, about x1.35 to x1.5 on the
  whole storm at every realm (the old hidden root numbers were x1.5 and x1.4). From step two a heart
  demon comes where the realm has none (only Core Formation); steps three and four feed it +12 each.
- Karma +50 and +90 make every bolt 10% / 20% weaker (the old hidden x0.9 / x0.82).
- The old hidden numbers are gone: Heavenly and Variant Root `tribulationMult` is 1, and
  `karmaTribulationMult` is removed. Earth, Mixed and Pseudo Roots keep theirs.
- Heaven-jealous: every Chaos and Transcendent rank body, and the new innate **Heaven-Speaking Body**
  (+30% insight, +5 breakthrough chance). Body cards say so.
- Standing through a storm with steps: +2 Dao Heart a step, once a realm (`heaven.overcome`).
- Harder than before: very wicked cultivators (karma -90: two steps, about x1.8, where it was x1.18),
  and Chaos or Transcendent bodies, which had no storm cost before.
- Tests: `src/engine/disfavour.test.ts`.

## Release 3 built (2026-11-22, uncommitted, still save 129)

- `src/engine/systems/jealousy.ts`: Heaven's Jealousy, five pips, from Earth Immortal. A breakthrough
  with disfavour steps, or a defied storm, raises a pip; beating hunters raises one; heaven's hand
  closing on the fetters raises one. Three quiet world-years cool a pip (seclusion counts double),
  never below one.
- Hunters from pip 2, every 8 / 6 / 4 / 3 hours of world time by pip; they wait 2 hours, then fight on
  their own. They are measured against you (as storms are): odds about 88% / 69% / 50% / 30% at
  pips 2-5, the same at every realm (checked with the balance bot, realms 9-23). Win: spirit stones and
  Dao of Heaven insight. Lose: Heaven's Wound, -30% cultivation for 2 hours, nothing taken. None come
  in seclusion. Fought with the duel replay (Watch / Fast / Instant), with its own rules line.
- `src/engine/systems/fetters.ts`: nine fetters before Dao Ancestor and each open realm after. Strike
  (+8-14 notice, +3 per hide), hide (-25, the rest tighten), stand unfettered, or let it play itself
  (stops at 55). At 100 heaven's hand closes: that realm's fetters lost, shaken (-20% cultivation an
  hour), a pip of jealousy. Each fetter kept: +0.5% cultivation and +0.5% insight this life.
- UI: `src/ui/HeavensJealousy.tsx` on the Cultivation page (pips and hunters under the realm notice;
  fetters inside the breakthrough panel). Tests: `src/engine/jealousy.test.ts`.
