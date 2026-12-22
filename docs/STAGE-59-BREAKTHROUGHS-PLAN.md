# Stage 59: Breakthroughs you play (plan)

**Status, checked 2026-12-22:** built and live (2026-12-01). The text below is the plan as it was written.

Written 2026-11-30 from the ten items on the roadmap page's stage 59. Our own names, words and
numbers. The aim: the breakthrough, the moment players care about most, becomes something you take
part in, with more to reach for at each realm's peak. "Let it play by itself" always gives a normal
result, so an idle player loses nothing they have today. Nothing here may shorten the climb by
more than a few percent: the extras are small, lasting and earned, never a skip.

## What the game has today

- **The climb** (`systems/circulation.ts`): each stage fills (accumulate), then steadies
  (stabilize, to 100 Stability). At the last stage's full Stability you are at the bottleneck and
  may try. Three realms have nine Levels (Body Tempering, Qi Refining, Foundation); the rest have
  four stages, Early to Peak.
- **The attempt** (`systems/cultivation.ts`, `breakthroughChance`, `attemptBreakthrough`): a base
  chance per realm, plus pills (finest grade of each), bonuses, Dao Heart, luck, earlier failed tries
  (to a cap), minus extra roots, flaws, toxicity and injuries; capped at 95%. Requirements: a full
  base, a Dao level, your own Dao, a lord beaten, epochs. One press, one roll.
- **Grades** exist only for three breakthroughs: Foundation (Cracked to Heavenly), Golden Core and
  Nascent Soul strength. `gradeOutlook` shows worst, likely and best. Every other breakthrough has
  no grade.
- **Tribulations** (`systems/tribulation.ts`) already play: in the walk, by hand on the Cultivation
  page, or by themselves. Heaven's disfavour and fetters (stage 53) name what made it hard.
- **Failure** costs 20-50% of the realm's qi, a 5-minute Meridian Injury, sometimes a Qi Deviation.
  Tearing a flawed path down is once a life.
- **Epiphany** is a flag on each Dao that guarantees its next level. There is no enlightenment you
  hold and spend, and nothing sudden.
- **Warnings ahead** (`systems/ahead.ts`) say things in the Chronicle before they happen; nothing
  lists what is not ready before you press a breakthrough or seal a seclusion.
- **Friends** (`systems/friendship.ts`) and **your own sect's disciples** (`systems/ownSect.ts`)
  exist, but take no part in anyone's breakthrough.

## The stage in four releases

### Release 1: the peak and the grade (items 3, 6, 10)

- **A deed at the peak**: from Qi Refining on, every realm names one deed once you reach its Peak
  stage, drawn from a short list that suits it: stand at death's door (win a fight below 10%
  vitality), defeat an equal (a rival, a lord or a Martial Stage foe of your realm), travel to a far
  land (a region you have not set foot in this life), brew your own breakthrough pill, sit through a
  storm night, and so on. Done, it adds to the chance and to the grade (below). Never required.
- **A grade for every breakthrough**: each breakthrough comes out Ordinary, Fine, Perfect or
  Heavenly. The three graded realms keep their own names (Heavenly Foundation, the Golden Core
  grades, the soul strengths) and simply get the same clear goal. The panel says what the next grade
  asks for, in a short list you can tick: the deed done, no flaws, purity above a mark, the push
  (Release 2) taken far enough. Heavenly gives a small lasting extra for that realm's stats; the
  grade shows in the record of attempts and on the Legacy page.
- **Before a step you cannot take back**: one short list, shown before you press. For a
  breakthrough: pills you hold but did not tick, a deed not done, a grade within reach if you wait,
  injuries still healing, toxicity over the line. For a seclusion: the queue it stops, a world boss
  or festival it will miss. For leaving a realm or layer of the map: work left there. Each line says
  what it costs to go anyway. One press past it, and a setting to skip it.

### Release 2: a scene for each breakthrough (items 1, 2)

- **The scene**: pressing Break through opens a short scene of its own, drawn from the realm's
  meaning: opening the meridians one by one (Qi Refining), raising the pillars of the foundation
  (Foundation), packing the core under pressure (Core Formation), gathering the scattered soul into
  one (Nascent Soul), severing a thread (Spirit Severing), and a family of scenes for the later
  realms. Each is a few presses of timing or choice, like the hand games of the cave abode, and adds
  a little to the chance and the grade. **Let it play** gives exactly today's result, and stays the
  default for anyone who never opens a scene.
- **Push past the goal**: at the end of a scene, or with Stability past 100 at the bottleneck, you
  can keep pressing on. Each push adds a small lasting extra to the realm you are entering (to a
  cap), and takes longer than the last. Stop whenever you like; nothing is lost by stopping.

### Release 3: past the peak and enlightenment (items 4, 5, 8)

- **A hidden tenth layer**: the three nine-Level realms keep a tenth, found only by pushing past
  Level 9. It cultivates far slower than Level 9 and gives a lasting extra when reached. The four-stage
  realms get a **Great Perfection** past Peak: pressed on toward slowly instead of breaking through,
  with its own lasting extra and a better grade. Both are always a choice: the breakthrough stays
  open the whole time.
- **Enlightenment you hold**: an insight comes to you and is held for a while before it fades.
  Spend it on your qi (a share of the stage at once), on one Dao (insight toward its next level), or
  on a craft's limit (its level cap raised by a little for this life).
- **Sudden enlightenment**: now and then, wherever you are and whatever you are doing (gathering,
  in a fight, on the road, in seclusion), an insight comes unbidden, with a line on what brought it.
  Rarer when you are idle than when you are doing something.

### Release 4: realms that change least, and others at your side (items 7, 9)

- **A choice of its own in three quiet realms**, felt there and still paying later:
  - how long to steady your core before forming it: wait longer for a finer core;
  - a **soul projection** that tends one job while you fight: herbs or a pill batch, never spending
    what another job has set aside;
  - a **disciple** set to guard a mountain ward (a rival's raid fails) or to gather before a rival
    comes (stocks a breakthrough pill's herbs).
- **A master who prepares a disciple's breakthrough**: your own sect's disciples can be helped
  through theirs, for a finer result and a better disciple; your own master does the same for you
  once a life.
- **Standing guard over a friend's breakthrough**: a friend or Dao companion at their bottleneck asks
  you to stand guard; doing it raises their odds and their bond with you, and they return the favour.

## Save shape

Releases 1, 3 and 4 add state (the deed of the current peak, grades per realm, enlightenment held,
the tenth layer or Great Perfection reached, realm choices, guard favours), so each bumps
`SAVE_VERSION` with a migration. Release 2's scenes keep only what the result needs. A save made
before the stage gives every past breakthrough no grade, never a worse one.

## Status

The owner took all six suggested answers (2026-11-30). Release 1 built (save 149): `systems/peak.ts`
(the deed, the grade), `systems/beforeYouGo.ts` (the lists), the Cultivation panel, the seclusion door,
the secret realm's Leave, and a switch in Settings, Guidance. Also: the queue no longer starts a craft
or a fight behind a sealed seclusion door.

Release 2 built (same save, 149): a scene for each breakthrough (`data/breakthroughScenes.ts`,
`ui/BreakthroughScene.tsx`): five timed beats, played once a try, up to +5% chance and a finer result
(a clean scene, 4 of 5 or better, makes up for one missed check of the grade; for Foundation, Golden
Core and Nascent Soul a whole scene counts like the deed). Attempt without it is the usual try. Pushing
past the goal: stability past a full peak goes into three steps of 300, 600 and 900 (about half an hour
at Qi Refining's peak, an hour at Spirit Severing's, two and a half at Dao Ancestor's, at base speed),
each +1% to the new realm's base stats; a failed try keeps the push. The push is its own extra, not a
check of the grade (a change from the first draft, so the grade stays four plain checks).

Release 3 built (same save, 149). Past a full peak, the qi you go on gathering (wasted until now) goes
toward the hidden tenth level of a nine-level realm (shown once you have pressed past the goal there)
or the Great Perfection of a four-stage realm: half the peak's qi at half pace, so about as long again
as the peak. Reached, it adds 5% to the next realm's base stats and makes the breakthrough finer (a
grade step, or a deed's worth for Foundation, Golden Core and Nascent Soul). Enlightenment
(`systems/enlightenment.ts`, `ui/Enlightenment.tsx`): about once in six hours of play, half as often
with nothing under way, never during the catch-up on time away; held an hour of real time; spent on
qi (a quarter of the stage, or toward the step past the peak, or the push), on one Dao (a quarter of a
level) or on a craft's ceiling (+2 levels this life, up to +6). Shown on the Overview and the
Cultivation page while held.

Release 4 built (same save, 149). `systems/quietRealms.ts`: at Foundation's peak, steady the core 1 or
4 hours of meditation for +6 or +15 to the Golden Core's score (the try waits until done); from Spirit
Severing, a soul projection tends one herb gathering or alchemy job at a quarter pace while you fight,
never spending what the queue's craft jobs still need or keep; from Void Refinement, one disciple of
your lineage guards your sect's ward (gate +15%) or gathers three hauls of the finest herbs you could
gather, each day. `systems/breakthroughCircle.ts`: your master prepares one breakthrough a life (+8%
and a finer result); you prepare a disciple's (stones; they land finer, closer, and grow 10% faster
each time, to five); about one day in twelve a Dao companion or close friend at their threshold asks
you to stand guard (30 minutes of meditation within three days; bond or affinity, and they stand guard
at your next try for +5%). The friend's ask is decided by the seed and the day, never the shared dice.
Guarding an online friend is left for later, as the owner chose.

## Questions for the owner (answered: the suggestions)

1. **How large are the lasting extras?** Suggested: Heavenly grade +5% to that realm's base
   stats, the push up to +3% more, the tenth layer or Great Perfection +5%. All small next to a
   realm, never enough to skip one.
2. **How hard is Heavenly?** Suggested: about one breakthrough in five for a careful player
   (deed done, no flaws, purity 80+, a push taken), never by luck alone.
3. **Which three realms get a choice of their own?** Suggested: Core Formation (steadying the
   core), Spirit Severing (the soul projection, which fits its name), Void Refinement (the disciple
   and the ward).
4. **Whose breakthrough do you stand guard over?** Suggested: the game's own friends and Dao
   companions first. Guarding an online friend needs both players' saves and could come later.
5. **Sudden enlightenment: how often, and how long is it held?** Suggested: about once in six
   hours of play, held for one hour of real time (still held offline), at most one at a time.
6. **Order**: suggested as above, the peak and the grade first, since the scenes and the push
   feed the grade.
