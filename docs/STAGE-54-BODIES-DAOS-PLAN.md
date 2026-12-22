# Stage 54: Bodies and Daos with depth (plan)

**Status, checked 2026-12-22:** built and live, all four releases. The text below is the plan as it was written.

Written 2026-11-23 from `ASCENSION-SANDBOX-PLAN.txt` ideas 3.1 to 3.4, 4.11, 4.12 and 4.14 (that
file's ideas were folded into the roadmap page and the file removed on 2026-11-28), and
the poll (the most-wanted stage, 24 votes). Mechanics only: our own names, words and numbers.
Nothing was built when this was written.

The aim, from the roadmap: a roll at birth that is interesting, not only good or bad, and Daos
you come to understand piece by piece.

## What the game has today

- **Innate physiques** (`data/roots.ts`, `PHYSIQUES`): six, all good, a 10% chance at birth
  (`PHYSIQUE_CHANCE`, plus a Legacy perk). They are the Heaven rank of the body's climb.
- **The body's ranks** (`data/physiqueRanks.ts`): thirteen ranks, Mortal to Transcendent, four
  physiques each. You choose one of the next rank's bodies, temper toward it and pass a trial.
  Climbing past Heaven replaces the body you were born with.
- **Forged bodies** (`data/physiques.ts`): 22 methods and element bodies carried beside it, and
  fused bodies.
- **Awakening** (`systems/ascent.ts`, `awakenInnate`): heaven can already give a body below the
  Heaven rank an innate one, at a tribulation or an inheritance.
- **Bloodlines** (`data/bodyRoad.ts`): six, chosen at Blood Refining, awakened once a life, a
  trait children carry 60% of the time. No purity, and none you can found.
- **The Daos** (`data/daos.ts`): 84 in four categories, nine levels each (Glimpse to Unity),
  insight by contemplation and by doing, barriers at 3, 6 and 9, an ability at Dao Seed and a new
  effect at Unity, your own Dao in the immortal realms, Dao Mastery for every Dao at Unity.
- **Contemplation** is a rate with random epiphanies. Nothing to do but wait.
- **Foundation flaws** (`circulation.flaws`): each forced advance adds one; they lower the purity
  cap, breakthrough chance and the grade of the foundation, core and soul. They clear only at the
  next realm.

## The stage in four releases

### Release 1: bodies with a price, and bodies asleep (ideas 3.2 and 4.11)

- **Six new born bodies, each a trade.** They sit in the Heaven rank beside today's six, so the
  body's climb and its trials work as they do. Our names, first numbers to test:
  - **Candlewick Body**: cultivation 60% faster, a quarter less lifespan.
  - **Hairline-Jade Meridians**: cultivation 50% faster; a failed breakthrough also leaves an
    injury that slows cultivation for a while (never a lost realm).
  - **Dry Riverbed Meridians**: cultivation 40% slower, insight 60% faster, a steadier Dao Heart.
  - **Open-Pore Body**: cultivation 25% faster, poison and cold wounds bite twice as hard.
  - **Ill-Starred**: worse luck in drops and events, better comprehension and breakthrough chance.
  - **Tyrant's Frame**: the Body Road much faster, the Soul Road closed for this life.
- At Heaven's Gift a priced body shows its gift and its price side by side, in one line each.
- **Bodies asleep in the blood**: about one life in sixteen carries a body it does not know. The
  wanderer can sense "something sleeping" without naming it. It may wake at death's door in a
  fight, in a tribulation you survive, or at a major breakthrough (Foundation, Core, Nascent Soul).
  Waking gives one of the Heaven-rank bodies, through `awakenInnate`, so a body already past the
  Heaven rank is never stepped down.
- Balance: `npm run pacing` over 30-40 seeds for each priced body, so none is simply better or
  simply worse than a plain birth.

### Release 2: secret bodies and bloodlines that deepen (ideas 3.1 and 4.12)

- **Secret bodies nobody is born with**, eight to begin with, each earned once by a great deed and
  then open to every later life (kept in Legacy, chosen at birth in place of the roll). Deeds of
  the kind: ten masterpieces at one craft, a thousand beasts of one kind, every tournament won in
  one life, a tribulation survived on the soul alone, three rebirths past Nascent Soul.
- One or two need **upkeep**: a righteous body earned by breaking demonic sects turns "fallen"
  (weaker, with a cost) while your karma is dark, and comes back when you clean it.
- **Bloodline purity**, 0 to 100. It rises with the bloodline's own deeds and baths; gifts wake
  at 30, 60 and 90. A child carries the bloodline at a share of the parent's purity.
- **Found a bloodline of your own** late in the Body Road: named after you, its trait built from
  your strongest stance and body, carried by your children and your clan in later lives.

### Release 3: every Dao made of five ideas (idea 3.3)

- Each Dao gets **five ideas** (Fire: Kindling, Burning, Consuming, Heat, Ash). 84 x 5 = 420
  names, written in the game's voice.
- An idea is understood once, each with a small power of its own, and your realm decides how many
  can be open (one at Foundation, all five as an immortal).
- **A whole Dao** (all five understood) gives a once-a-fight power at a price: qi, years of life
  or a wound.
- How it sits with the nine levels is the main question below. My recommendation: ideas are a
  layer over the levels you already have, so nobody's Dao goes down and abilities, Unity and Dao
  Mastery stay as they are.

### Release 4: contemplation you can play, debates, and starting a path again (ideas 3.4 and 4.14)

- **Contemplation as a short puzzle**, optional: find a Dao's five hidden phenomena from a set of
  tiles, each guess marked as right, in the Dao but misplaced, or not in it. Solving it moves an
  idea forward. Idle contemplation is unchanged, so nobody has to play it.
- **Dao debates**: the same puzzle against someone who shares your Dao (your master, companion,
  rivals and the cast), once a game year with each. A win gives insight and a little regard.
- **Tear down a flawed path**: once a life, go back to the start of your current realm with every
  foundation flaw and failed-breakthrough mark gone, so a bad base can be rebuilt clean.

## Save shape

Each release bumps `SAVE_VERSION` with a migration:

- R1: a sleeping body on the player (none for existing lives).
- R2: secret bodies earned (Legacy), and purity on the bloodline (existing bloodlines start at a
  purity that matches what they already give).
- R3: understood ideas per Dao, filled from each Dao's current level so nothing is lost.
- R4: the once-a-life teardown, and the last debate year per person.

## What stays as it is

The odds of today's six innate bodies, the reroll allowance, the body's ranks and trials, the
Body and Soul Roads' pacing, and every Dao level, ability and Unity effect a player already has.

## The owner's choices (2026-11-23)

1. Priced bodies **share today's 10%** of births with the six gifted ones (half of heaven's
   bodies are a trade); no extra rolls. Heaven's awakenings and inheritances still give only the
   gifted ones.
2. **The price goes with the body**: climbing past the Heaven rank replaces it, gift and price
   together.
3. The five ideas are **a layer on top** of today's levels.
4. Tearing down a path goes back to **the start of the current realm**.
5. "Begin stage 54": Release 1 first.

## Release 1 built (2026-11-23, uncommitted, save 133)

- Six priced bodies in `data/roots.ts` (`price` on `PhysiqueDef`), at the Heaven rank and born-only in
  `data/physiqueRanks.ts`. They share heaven's 10% one to one with the six gifted bodies
  (`GIFT_PHYSIQUES` is what awakenings and inheritances pick from).
- Final numbers after pacing (prepared bot, 40 seeds, hours to Nascent Soul, median; plain 25.6,
  Nine Yin 23.8): Candlewick +50% cultivation, -25% lifespan (21.1); Hairline-Jade +45%, injury x3
  (21.9); Dry Riverbed -20% cultivation, +80% insight (26.9, 23/40 reach it in 30 h against 35/40:
  a slower qi road, its insight not measured by the bot); Open-Pore +30%, toxicity limit -20 (22.8);
  Ill-Starred +25% insight, +6% breakthrough, -15 luck (25.8); Tyrant's Frame +80% tempering, tougher,
  Soul Road closed (26.0; the meditation-only bot survives storms with it far more often).
- The prices: `failBreakthrough` (injury x3), `soulOpen` / `soulClosedReason` (Tyrant's Frame), and
  plain modifiers for the rest. Each goes with the body once it climbs past the Heaven rank.
- Bodies asleep in the blood: `player.sleepingBody` (save 133), rolled in `createCharacter` (1 in 16,
  below the Heaven rank only); `stirSleepingBody` wakes it at a major breakthrough or a tribulation
  survived (1 in 3) or a fight won under a tenth of vitality (1 in 4). The Physique page says
  "Something sleeps in your blood".
- The price shows at Heaven's Gift, on the Physique page and the Character page.
- Tests: `src/engine/stage54r1.test.ts`.
- Not yet: the wanderer naming a sleeping body at creation (it is rolled at birth, after the reveal);
  stage 55 (the first ten minutes) redesigns Heaven's Gift and can carry it.

## Release 2 built (2026-11-23, uncommitted, save 134)

- **Secret bodies** (`data/secretBodies.ts`, `engine/systems/secretBodies.ts`): eight, at the Heaven
  rank, never rolled. Deeds read the all-life counts in `state.stats`: 20,000 kills (Hundred-Battle
  Body), 300 bolts (Thunder-Tempered Body), 100 finest-grade crafts (Master Artisan's Hands), three
  rebirths with a life at Nascent Soul (Wheel-Worn Soul), 10 tournaments (Champion's Frame), heaven's
  hunters beaten 5 times (Heaven-Defying Bones, heaven-jealous), 20 invasions repelled at karma 80+
  (Upright Jade Body, which falls below karma 0), 12 hidden places (Wayfarer's Body).
  `noteSecretBodies` runs each tick beside achievements; a save that already did a deed earns the body
  on load. Earned bodies are in `legacy.secretBodies`, offered at Heaven's Gift ("Or be born with a
  body you earned"), and listed with their progress on the Physique page from a second life on.
- **Purity** (`bodyRoad.purity`, 0-100): +20 awakened, +2 per bathed stage, +4 per body trial won.
  Gifts at 30/60/90 (Stirring, Surging, Ancestral Blood), one set per bloodline. The purest each life
  reaches is kept (`legacy.bodyRoad.purity`); a later life starts at half, a child carries half.
  Existing saves: awakened 30, chosen 10.
- **A bloodline of your own**: from Golden Body (body realm 8), awakened, purity 90, 60 Blood Essence,
  10 Dragon Blood Grass, 3 fifth-tier beast cores. Named for your family, its trial gifts from your
  most-mastered stance, a fifth of your body's bonuses for every carrier; it replaces the line you
  carry and can be chosen at Blood Refining in later lives (`bloodlineDef`, `FOUNDED_ID`).
- The Bloodlines tab shows the purity bar, the three gifts, how purity grows, and founding.
- Tests: `src/engine/stage54r2.test.ts`.

## Release 3 built (2026-11-23, uncommitted, save 135)

- **Five ideas for each of the 84 Daos** (`data/daoIdeas.ts`), each named in the game's voice with a
  small bonus of its own (about one Dao level's worth of a stat that fits it).
- **Understood in the order you choose**, one opening at each of Dao levels 2, 4, 6, 8 and 9
  (`IDEA_LEVELS`), and your realm holds one at Foundation, two at Core, three at Nascent Soul, four at
  Spirit Severing, all five from Earth Immortal (`IDEA_REALMS`). Kept in every life
  (`legacy.daoIdeas`); a new life counts the first ones understood as far as its level and realm allow.
  Nothing is handed out on load: the choice is the player's.
- **A whole Dao answers** once a fight, when a blow leaves you below a third of your vitality: blows
  10% harder per whole Dao (at most 50%) for 30 seconds, for a third of your qi
  (`wholeDaoAnswers`, the "The Dao Answers" buff).
- The levels, abilities, Unity effects and Dao Mastery are unchanged.
- Dao page: each card has a folded "Five ideas" with how many are understood, a gold note when one can
  be understood, and an Understand button per idea when there is room.
- Tests: `src/engine/stage54r3.test.ts`. Pacing is unaffected: the bots never understand ideas, and the
  bonuses are small and late.

## Release 4 built (2026-11-23, uncommitted, save 136)

- **A Riddle of the Dao** (`engine/systems/daoRiddle.ts`, `ui/pages/DaoRiddle.tsx`, a fold on the Dao
  page): twelve tiles, five of them the Dao's own ideas, the other seven ideas of Daos of the same kind.
  Set the five in their hidden order; each guess marks every place ● in place, ◐ of this Dao elsewhere,
  ○ not of this Dao (signs and words, not colour alone). Six guesses. Once a real day, for any glimpsed
  Dao: solved on guess 1-6 gives 50/40/30/25/20/15% of the Dao's next level in insight, a failure 5%.
  The day's riddle for a Dao is fixed by the date (its own seed, not the game's shared one).
- **Dao debates**: the same riddle against a companion or rival you have met whose element or path
  feeds the Dao, once a day each. They need 3 to 5 guesses by talent; beat it for 25% of a level and
  +5 regard, match it for 10% and +2, else 5%.
- **Tear down a flawed path**: once a life, with at least one foundation flaw, from the Cultivation page
  (asks first): back to the realm's first stage, cultivation of the realm lost, every flaw gone, the
  Meridian Injury and Qi Deviation lifted. The record of tries, which steadies the next attempt, is kept.
- Tests: `src/engine/stage54r4.test.ts`.
