# The Soul Road: the soul as a third full cultivation (plan, 2026-11-19)

**Status, checked 2026-12-22:** built and live, all four releases.

Built 2026-11-20 (releases 1 to 4, uncommitted; see docs/SPEC.md "Stage 50"). Roadmap stage 50, after the Body Road (stage 49). First draft. It takes in design notes
from an outside review that the owner asked to have "put all into the plan", and every claim in
those notes about today's game was checked against the code first (see "What was checked").

## In short

- **The road.** Soul cultivation becomes a road as full as qi and the Body Road: twelve soul realms
  up to the Eternal Soul, then six more past it, each of four stages.
- **Its own manual and its own supplies.** A Soul Manual slot beside the Qi Manual and Body Method.
  Sitting is paid for with Soul Essence and other soul materials, never spirit stones.
- **Spiritual Sense is its reward.** Sense joins the soul road. Buying Sense with stones goes away.
  New uses of Sense past 700 come only from the soul road.
- **Soul damage matters again.** A permanent soul-damage bonus by realm, a spiritual weakness on
  heavily armoured foes, and the soul arts that do too little are fixed.
- **No dead ends.** A failed trial keeps your progress, says what unsettled the soul, and offers
  something to do. The last bar of the Eternal Soul pays a named reward.
- **A seated figure.** A cross-legged cultivator for the Soul and Body pages, painted by the owner.

## What the owner asked for

In the owner's words:
- "i want to have the soul cultivation like qi cultivation and the upcoming body cultivation"
- "check out the damage and other numbers for the soul"
- "integrating the spiritual sense into the soul cultivation and getting rid of using spirit stones.
  also adding more ranks after eternal. also using a cultivation manual for the soul like qi
  cultivation and body cultivation. also cultivation the soul should consume soul type resources,
  the same as body cultivation uses body type resources. also i want to create something like a
  character cultivating, sitting in a meditation pose for the soul and body cultivation."

## What was checked (2026-11-19)

Each claim from the review was checked against the code or measured with a scratch script.

| Claim | Held? | What the code says |
| --- | --- | --- |
| A failed trial leaves nothing to do | **Held, with a correction** | A fail locks the trial for one real hour (`SOUL_SHAKEN_MS`) and the bar stays full. The "half pace" penalty can never apply: a trial is only taken with a full bar, and a full bar cannot be nurtured at all. So the message "it nurtures at half its pace" describes something that never happens. The real cost is an hour with nothing to do for the soul |
| Unwinnable answers can be clicked | **Held** | Answers are disabled only by the lock, not by "not met". Luck shows "a chance" |
| The real Luck chance can be shown | **Held** | Luck takes the best (or worst) of several draws. Against difficulty 0.45: 55% at 50 Luck, 80% at 75, 91% at 100, 30% at 25. It changes only every 25 Luck |
| The last bar pays nothing | **Held** | Bonuses use realm and stage. Rebirth pays 4 Imprints per rank. Filling the Eternal Peak bar takes 153,600 Soul Force (about 43 hours at an ordinary pace) and changes nothing |
| The damage table | **Held exactly** | 850/850, 750/797, 510/638, 213/213, 213/213. Soul defence is half of physical, qi 0.8 |
| 341 of 341 monsters from Void Refinement reach the 75% cap for soul | **Held** | And for physical and qi too. None before Void Refinement. 128 of 447 monsters strike the soul |
| Soul Ward is worth about 3.4% at Nascent Soul, 0.04% at Body Integration | **Mostly** | Measured 3.1% at Nascent Soul (a Stable soul, stage 1), 1% at Spirit Severing, 0.15% at Void Refinement, 0.04% at Body Integration, nothing from Heaven Immortal |
| Heavenly Soul Execution is 100% in a manual hunt | **Held** | The idle fight fires it only at 50 energy or more (400% to 700%). A hunt by hand casts it at its plain 100% and does not track Soul Energy at all |
| Seven Bells gives no soul defence | **Held, and wider** | +66 physique, +110 qi shield for 15 s. Two later soul guard arts share the flaw: Venerable Mind Palace Canon and Boundless Soul Sky |
| Soul Energy 100, 8 a second, 3 a strike | **Held** | |
| Rank rewards and war methods | **Held exactly** | +4% vitality, +6, +2%, +30 Sense at Awakened Early; +39%, +58.5, +19.5%, +288 at Eternal Peak. Soul Needle Scripture +14.7% Attack and +4.7 crit at Soul Lamp, Ancestral Soul Bell +68.3% and +21.8 at Eternal Peak. No stat for soul damage exists today besides the Soul Dao (15/25/35% dealt, 10/15/20% less taken) |
| Stage costs double, Divine caps at rank 9 | **Held** | 600 at Awakened to 153,600 at Eternal. Doubling on to rank 15 would be 9,830,400 |
| Sense numbers and caps | **Held** | Opportunity bonus caps at 480, ambush awareness at 675, the last named tier is 700, a treasure slot every 250. +30 a rank, +6 a stage; 3 Sense for 600 stones rising 14% each time; mending costs 204,800, 19.7 million and 26.8 billion stones |
| The Sense panel is hidden until Nascent Soul | **Held** | Bare Sense is already 135 at Core Formation. Only a workshop hint shows it |
| Soul materials | **Held, but more exist** | Besides Wailing Ghosts, Soul-Eating Moths and the Ghost King, Essence also drops from Fen Lights, the Pale Bride, the Lantern Keeper, Failed Ascendants and a dungeon chest (5 to 8), and the sect shop sells it. 40 minutes of nurturing fills Awakened Soul |

Found while checking, not in the review:
- **Realm alone maxes every Sense reward.** The opportunity cap (480) comes by about Heaven Immortal
  and the ambush cap (675) by about Immortal King from qi realm alone. Bare Sense at Dao Ancestor
  is 815. So today the soul's Sense adds nothing late.
- **Bought Sense also widens the Gu aperture** (`systems/gu.ts`), so it must be kept when buying goes.
- **Any soul damage tuning must not use the balance sim's 1-second steps.** The audit (05c18d4)
  found kills depend on the step size (6,369 live, 5,538 in the sim over 3 hours). The soul numbers
  below are tuned on the hit formula itself and checked at the live step.

## The road

Twelve realms like the Body Road, the first three new. Each has four stages. The realm names are
working names for the owner to change.

| # | Realm | Qi realm it asks | What it gives you |
| --- | --- | --- | --- |
| 1 | **Soul Sensing** | Core Formation, Early | You feel a second pulse. Cultivate Soul opens |
| 2 | **Spirit Gathering** | Core Formation, Middle | A free starting manual for everyone (Still Pond Meditation) |
| 3 | **Sea Opening** | Core Formation, Late | You enter the Sea of Consciousness and place one memory as an anchor: your master's words, someone you protected, or your own name |
| 4 | **Awakened Soul** | Nascent Soul | Formed at the Nascent Soul breakthrough. The first three realms' preparation now adds to the soul's quality. Mending stays |
| 5 | **Condensed Soul** | Spirit Severing | Soul Guard catches one hostile soul art and shows what it absorbed |
| 6 | **Soul Lamp** | Body Integration | At a secret-realm fork, spend light for a clue about one route. The lamp also shows the next trial's preparation clue |
| 7 | **Divine Soul** | Great Ascension | Read an enemy's soul art before it lands |
| 8 | **Primordial Spirit** | Heaven Immortal | A soul avatar whose ability comes from your equipped manual |
| 9 | **Yang Spirit** | Golden Immortal | Leave the body and scout a known region for something you can act on |
| 10 | **Immortal Soul** | Immortal King | An anchor that survives one decisive soul defeat |
| 11 | **Dao Soul** | Immortal Emperor | Imprint one Dao on the avatar |
| 12 | **Eternal Soul** | Dao Ancestor | Carry one chosen inheritance through rebirth |

Then six realms past the Eternal Soul, each with a qi gate:

| # | Realm | Qi realm it asks | What it gives you |
| --- | --- | --- | --- |
| 13 | **Soul Palace** | Dao Sovereign | Place one soul art at the palace centre to strengthen it |
| 14 | **World Soul** | Primordial Monarch | Project your sense into a region and reveal one opportunity |
| 15 | **Chaos Soul** | Chaos Sovereign | Absorb a hostile remnant as protection |
| 16 | **Origin Soul** | Origin Lord | A warning before a boss's strongest art |
| 17 | **Unbound Soul** | Boundless Transcendent | The avatar echoes one soul art |
| 18 | **True Self** | True Eternity | Evolve one signature soul art |

The Soul page opens at Core Formation, not Nascent Soul (`data/unlocks.ts`). Divine soul talent now
reaches the True Self, and the other strengths' ceilings move up three to match their realm names.

## The numbers

**Stage costs are set per realm, not doubled.** Adding three realms at the front by rank number
would make every named realm cost 8 times as much. The nine existing realms keep today's costs, so
no save moves.

| Realm | Soul Force a stage | Hours for the realm at an ordinary pace | Share of its qi realm |
| --- | --- | --- | --- |
| Soul Sensing | 300 | 0.3 h | about 9% of Core Formation, the first three together |
| Spirit Gathering | 450 | 0.5 h | |
| Sea Opening | 600 | 0.7 h | |
| Awakened Soul to Eternal Soul | 600 to 153,600 (as today) | 0.7 h to 171 h | 1% to 5% today. Release 4 raises these toward 6 to 8% |
| Soul Palace | 200,000 | 222 h | 6% |
| World Soul | 300,000 | 333 h | 6% |
| Chaos Soul | 400,000 | 444 h | 7% |
| Origin Soul | 520,000 | 578 h | 7% |
| Unbound Soul | 680,000 | 756 h | 8% |
| True Self | 900,000 | 1,000 h | 8% |

"An ordinary pace" is a Stable soul with no manual. A Divine soul with the best manual is 2.25 times
faster. The qi realm hours are the fairness report's (Human Root).

**What each realm gives, set per realm.** Today's bonus (vitality, heart-demon resistance,
tribulation resistance) is counted by rank number. It becomes a table by realm name with today's
values at the nine existing realms. The first three give a small bonus of their own. The six after
Eternal go on at the same step.

**A permanent soul-damage bonus,** on soul-type hits only, counted once and shown on the Soul page:

| Realm | Soul damage |
| --- | --- |
| Awakened Soul | +5% |
| Soul Lamp | +15% |
| Eternal Soul, Peak | +30% |
| After Eternal | stays at +30% until the balance pass measures it |

With the top Soul Dao ability that is 1.30 × 1.35 = +75.5%. It is tested before going higher. It
never grows with unspent Soul Force, so a breakthrough never weakens the next hit.

**Spiritual weakness.** Selected heavily armoured foes (armoured, undead and construct kinds, a
list in the data) cap soul damage reduction at 70% instead of 75%: 20% more soul damage. Their
description says so.

**Sense, by realm.** +10 for each of the first three realms (and +2 a stage), +30 and +6 as now for
the nine, and +30 and +6 for each realm after Eternal.

## Spiritual Sense joins the road

- **No more stones.** The "Temper the sense" button goes. Mending costs soul materials and a crafted
  mending pill instead of stones.
- **Nothing is lost.** Sense you already bought stays as permanent "trained Sense" (it still widens
  the Gu aperture). The Soul Dao progress that buying gave now comes from each completed soul stage.
- **Shown early.** From Core Formation the Soul page shows your Sense, what the next stage adds, and
  the next threshold.
- **New uses past 700.** Qi realm alone passes any fixed number late, so the new uses compare your
  Sense with the foe's: your **margin** is your Sense minus what a cultivator of that foe's realm has
  from realm alone (45 a realm). Only the soul road builds a margin.
  - Margin 150: you see a boss's next attack coming.
  - Margin 300: you sense what lies behind a door (secret realms, sealed rooms).
  - Higher margins are what the late realms' abilities ask (World Soul's projection, Origin Soul's
    warning).
  - For scale: an Eternal Peak soul at Dao Ancestor has a margin of about 338 against a Dao
    Ancestor foe. With no soul road it is 50.

## The Soul Manual

A Soul Manual slot sits beside the Qi Manual and the Body Method on the cultivation pages. Today's
21 soul methods (War, Craft, Sight and Dao, pace ×1.05 to ×1.50) become its manuals, still learned
from the same scroll as their art. Still Pond Meditation is given to everyone at Spirit Gathering.

- The card shows the manual's pace, its focus, and its effect.
- Scrolls change decisions, not just numbers. For example, Spirit Lantern Visualization reveals a
  clue in a trial, and Seven Bells softens one trial mistake.
- One deliberate ability per focus:
  - **War:** Soul Guard (from Condensed Soul).
  - **Sight:** Read the Echo, at a secret-realm fork.
  - **Craft:** Sense the Flaw, which corrects one mistake in hand crafting.
  - **Dao:** Recognize the Illusion, a heart-demon clue tied to your past choices.

## The loop: Soul Force and Clarity

**Soul Force** fills the stages. **Clarity** (0 to 100) is how steady the self is under pressure.

- **Still Contemplation:** idle and slow (40% of the full pace). It costs nothing, works offline and
  in seclusion, and restores Clarity (about 20 every 10 minutes).
- **Deep Contemplation:** full pace, paid with Soul Essence, but it clouds the Sea (about 10 Clarity
  every 10 minutes).
- **Enter the Sea:** short active choices that improve a session or prepare the next trial.

Every realm stays reachable idle through Still Contemplation. Qi, body and soul share the one main
activity slot, so specialising has a cost.

## Soul supplies

They follow the Body Road's rhythm, one clear purpose for each:

| When | What | Notes |
| --- | --- | --- |
| Every Deep sit | Soul Essence, later higher grades (refined essence, then primordial soul dew) | The panel shows how much time your supplies fund. A sit can pause and resume. One Essence funds about 100 Soul Force at Awakened Soul |
| Once per stage | Soul-calming incense, crafted | Lasts the whole stage, through pauses and failures |
| Once per realm | A named soul remnant, from a boss or a secret realm | It stays bound after failures |
| Mending | A targeted mending recipe | Replaces the stones |

- **Tuned on real drop rates.** About 0.9 Essence a kill from the valley's ghosts. A starter
  offering of 6 Essence is about 7 kills.
- **The first sit is free.** The awakening gift (with Still Pond Meditation at Spirit Gathering)
  includes enough Essence for it.
- **A reserve is never spent.** Nurturing, Soul Seclusion and the Astral Dao's passive only spend
  above a reserve you set, so time away never empties your ring. Below it they fall back to Still
  Contemplation.

## Trials

- **Personal.** Built on the first trial, "The face in the water". The anchor placed at Sea Opening
  opens a fourth, personal answer in each trial.
- **Preparation helps.** Clarity, your manual, the chosen memory, incense or a ward can reveal what
  an answer leads to, or absorb one mistake.
- **No unwinnable clicks.** An answer you cannot pass shows its exact condition and what failing
  costs before you choose. Luck answers show the real chance.
- **No first-three trials.** The first three realms teach the loop and have no failing trial.
  The Nascent Soul breakthrough is Awakened Soul's gate.

### Failure: Steady the Soul

- Stage progress is kept.
- The page says what unsettled the soul (for example "Your Dao Heart was 52 of 55").
- Failing empties Clarity. The trial waits until Clarity is back to 50.
- **Steady the Soul** is that wait made active: resting lets it fill (about 25 minutes of Still
  Contemplation); a Soul Nourishing Pill or incense shortens it.
- The fixed one-hour lock and the "half pace" message go.

## Eternal Memory

Filling the Eternal Soul's last Peak bar earns **Eternal Memory**, once: carry one completed trial's
answer into the next life, so that trial passes on that answer. It is shown before the final stage.
It is retroactive: anyone already at a full Eternal Peak gets it.

## Soul arts

| Art | Today | Change |
| --- | --- | --- |
| Soul Needle | 160%, 20 energy, 5 s, −15% enemy Attack for 4 s | Keep |
| Mind Shatter | 240%, 40 energy, 14 s, 1.5 s stun | Keep |
| Soul Ward | +60 soul defence and +60 evasion for 8 s | Test 10% less incoming soul damage for 8 s instead of the flat defence |
| Heavenly Soul Execution | 400% at 50 energy, 700% at 100, idle only | Manual hunts get the same visible Soul Energy meter and spending rule |
| Seven Bells Soul Guard (and the two later soul guards) | Physique and qi shield | Their main protection moves to soul defence |

Soul Energy stays at 100, 8 a second, 3 a strike.

## The seated figure (Soul and Body pages)

The owner paints all 2D art, so the plan only asks for the pictures. Prompts are added the usual way
through `npm run prompts` only if the owner agrees. Until the paintings arrive, the game draws a
simple figure of its own.

- One cross-legged seated figure matching the player's look, separate from the standing meridian
  chart (`ui/bodyArt.ts`). The same figure serves both pages.
- **Soul:** hands together, incense smoke drifting toward the brow, a flame above the head from Soul
  Lamp, a translucent second self in the avatar realms, a pale violet ripple when Sense grows, and
  incense burning down to show the time prepared.
- **Body:** palms on knees, a breathing chest, a warm pulse through the part being tempered (skin,
  sinew, bone, marrow), steam from a prepared bath.
- Below each figure: the manual or method, what is prepared, the time supplied, and the main button.
- **The Soul page centre becomes the painted Sea of Consciousness:**
  - Awakened Soul: one reflection on dark water.
  - Soul Lamp: a light shows what is beneath.
  - Yang Spirit: the reflection steps onto the shore.

  Beside it: the current focus, the next trial, and what preparation changes. The full realm list
  stays available for planning.

## Fit with the Body Road

- **Order.** The Body Road is stage 49. The Soul Road is stage 50, after it.
- **Same rules.** The soul realm is tied to the qi realm, there is no main-road choice, and the
  activity slot is shared by all three roads.
- **Shared work, built once in whichever ships first:**
  - the seated figure and its panel below;
  - the manual row (Qi Manual, Body Method, Soul Manual) on the cultivation pages;
  - the supplies panel that shows funded time and a reserve that is never spent;
  - the failure report that says exactly what went wrong.
- **Different feel.** The Body Road is extremely hard, with trials that fail often and leave an
  injury. The Soul Road fails less but asks for preparation and steadiness (Clarity), and its trials
  are choices rather than endurance.

## Rebirth and existing saves

- **Rebirth.** The Imprint payout stays (4 for each realm from Awakened Soul, nothing for the first
  three). Active Soul Force resets. Legacy remembers the highest completed trial and realm, so
  retraining is faster. Eternal Memory works as above.
- **Migration, by realm name.** A Soul Lamp player stays at Soul Lamp: the old rank number moves up
  three. Stage, Soul Force, manual and mended soul quality are kept. The bonus, Sense and Imprint
  tables are by name, so nothing jumps.
  - The three new front realms count as complete for anyone already Awakened.
  - Players already Awakened choose their anchor memory once, the next time they open the page.
  - Bought Sense becomes trained Sense.
  - Anyone at a full Eternal Peak gets Eternal Memory.
- Bumps `SAVE_VERSION` with a migration in `engine/save.ts`.

## Releases

1. **The first road and the fixes.** Soul Sensing to Awakened Soul.
   - The three new realms, the Soul Manual slot with Still Pond Meditation, Still and Deep
     Contemplation, Clarity, Soul Essence sits and the reserve.
   - Sense on the page from Core Formation; stones removed from Sense and mending.
   - The fixes: no unwinnable clicks, the real Luck chance, Steady the Soul, the false "half pace"
     message, Eternal Memory (retroactive).
   - The seated soul figure (the game's own drawing until painted) with its ripple.
   - The migration.
   - One complete session: equip Still Pond Meditation, prepare 6 Soul Essence, the figure breathes,
     a stage completes, the ripple spreads, Sense rises, and the page says what improved. The payoff
     is the Nascent Soul breakthrough: entering the Sea opened earlier and seeing the placed memory
     as the spirit takes the cultivator's shape.
2. **Soul combat.** The soul-damage bonus by realm, spiritual weakness, Soul Ward and the guards,
   the Execution meter in hunts, Soul Guard (War). Tuned on the hit formula and checked at the live
   step, never on the balance sim's 1-second step.
3. **The middle road.** Condensed Soul to Eternal Soul's own abilities, the other three focus
   abilities, personal trial answers, incense, remnants, higher Essence grades, and the painted Sea
   of Consciousness.
4. **Past the Eternal Soul and balance.** The six new realms and their trials, the Sense margin uses,
   the share-of-realm targets, pacing over 30 to 40 seeds, and the art prompts.

## Tests to write

- Migration: every old rank maps to the same realm name; stage, force, manual and soul strength are
  kept; bonuses, Sense and Imprints are the same before and after; bought Sense is kept and still
  feeds the Gu aperture.
- Eternal Memory is granted to a save at a full Eternal Peak.
- No answer that cannot pass is clickable; the Luck chance shown matches the roll over many seeds.
- A failed trial keeps stage progress and opens Steady the Soul; no fixed one-hour lock remains.
- Stage costs follow the table, not a doubling; Divine reaches the True Self.
- Nothing spends spirit stones on the soul road.
- Nurturing, seclusion and the Astral passive never spend below the reserve; offline time with no
  Essence still advances at Still pace.
- The soul-damage bonus applies once, to soul hits only, and never falls after a breakthrough.
- Spiritual weakness gives exactly ×1.2 against capped foes and nothing to others.
- Heavenly Soul Execution by hand matches the idle rule at the same energy.
- The Sense margin rules at given realms.
- Each realm's effect fires once it is reached (a test per realm, like the Body Road's).

## The owner's answers (2026-11-19)

The owner approved the recommended answers:

1. **The road begins at Core Formation.** The three new realms sit at its Early, Middle and Late
   stages, and the Soul page opens there.
2. **The soul takes more time.** The balance release raises the nine existing realms toward 6 to 8%
   of their qi realm's time, with rewards to match.
3. **After Eternal,** each realm pays 4 Imprints, and the soul-damage bonus stays at +30% until it
   is measured.
4. **The working realm names stand.** The six new trials and the personal answers are drafted while
   building, and the owner approves the words before they ship.
5. **The paintings are asked for.** The prompts for the seated figure (soul and body) and the three
   Sea of Consciousness scenes go into the art files through `npm run prompts` when release 1 is
   built. The game draws its own figure until they are painted.
