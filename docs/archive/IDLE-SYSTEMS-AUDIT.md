# Idle audit, Phase 3: the system checks

Plan: `docs/IDLE-AUDIT-PLAN.md`, Phase 3. One scenario per system, run in the real engine on
2026-12-06 (commit `04bfb4d`, branch `claude/priceless-germain-7111eb`). Starting saves were the Phase 1
checkpoints (`scripts/.checkpoints/seed-1-realm-N.json` from worktree `treasures-under-heaven-01cb1b`)
or a new character. The probes were throwaway Vitest files and one Playwright spec, deleted after.
Nothing in the game was changed. Fixes are listed in the plan under Phase 5.

**Played** means the engine ran it. **Projected** means worked out from the game's data. **Player**
means from real saves (none were read for this phase).

Realm numbers below: 3 Core Formation, 5 Spirit Severing, 6 Void Refinement, 9 Earth Immortal.

## Worst first

1. **The breakthrough panel's Go sends you to a land that would kill you** (rows 4 and 10). From
   Spirit Severing, "Go for Starfall Core Iron" (for the Void Crossing Pill) opens The Void Margin,
   which needs Void Refinement. Gathering-land sources are judged usable without the realm check.
2. **Default tempering eats what a waiting craft needs** (row 2). A player loses the materials and
   finds the craft still blocked when the missing ingredient arrives.
3. **Daos are the whole build, and nothing says so where it matters** (row 3). Without them the
   Earth Immortal lord beats you 5 times in 5 and the realm's dungeon kills you in six minutes.
4. **The conflict screen hides which save holds a rebirth, and the copy you don't pick is gone**
   (row 9).
5. **The returned egg waits silently with no pen** (row 5).
6. **Missing manuals say only "drop from enemies and dungeons"** although the game knows each one's
   sources (row 8).
7. Smaller: daily tasks lost across midnight away, an away report gone on a reload, chance and sure
   supply labelled the wrong way round, Granny Shen called "he", a sect that remembers you not in the
   ledger, the Ward's default stance the losing one, the rank-up box silent on what it gives.

## 1. Offline and the Away report

**Run (played).** The same start (a new character) run 30 minutes online (the UI's 50 ms tick) and the
same 30 minutes away (`Game.fromState`, the real catch-up): idle meditation, manual herb gathering, a
queue (gather 3, then a brew short of herbs), death of old age during the absence, a reload a second
after returning, and an absence across midnight (left 23:00, back 02:00).

**Seen.**
- Exact counters agree in every case: qi, cycles, stage, skill XP, age (meditation 450 cycles both
  ways, gathering 3,350 XP both ways). Only luck rolls differ (1,068 against 1,088 Spirit Grass).
- The queue that ran short is told well: the report's first line is the queue's state ("short",
  19 Spirit Grass missing), above the story, with one button to the herb and the way back. The
  stretch list keeps the 30 minutes of waiting apart, with why ("Missing Spirit Grass. It comes from
  Herb Gathering"). The story line under it reads oddly: "You kept at spirit grass and have 3×
  Low-Grade Qi Gathering Pill" (it names the first activity and the last thing made).
- Death of old age mid-absence: online and offline end the same (died at the same age, same stage).
  The report is marked quiet, but the rebirth screen takes over, so the death is not missed.
- Reload right after returning: no second catch-up (good), but the away report is not saved, so a
  phone that drops the tab before the player reads it loses the report and its "why it stopped".
- **Midnight while away (loses a little).** The new day is dealt once, at return. Yesterday's tasks
  that the absence finished (60 cycles, 87 qi) were replaced unpaid, and today's tasks start counting
  from the return, so the two hours after midnight count for nothing. Online, the day turns at
  midnight and the work after it counts. Every daily reward is fixed, so paying finished tasks at the
  turn is safe.

**Verdict.** The catch-up is honest. Two small losses: finished daily tasks across midnight, and the
report on a quick reload.

## 2. Queue and shared stock

**Run (played and from the code).** Which consumers spend a material a queued craft needs, counted
from the data, then played: Spirit Severing checkpoint, a queued Bamboo Arrows ×20 (Cold Iron Ore and
Spirit Wood) waiting for Spirit Wood, with the default activity set to tempering the body road (Skin
Tempering: Cold Iron Ore and Boar Tusk), for an hour away.

**Seen.**
- From the data (projected): 26 of the body road's 37 materials and baths are also craft inputs
  (Cold Iron Ore in 41 recipes, Golden Essence Ore 65, Beast Meat 24, Dragon Blood Grass 28). 12 of the
  13 forged-body materials are too. Healing items are no recipe's input.
- Who respects what the queue will need (`setAside`, `safeToRemove`): only the projection (quiet
  realms), giving to the settlement, the gift picker, and the bank's sell warning. The body road keeps
  only its own reserve (`bodyRoad.keep`, empty unless set). Forged bodies keep none. The soul keeps its
  own Essence reserve. Auto-heal keeps only a fight job's own "keep". The standing order only adds
  stock (it spends stones, which nothing reserves). Puppets spend only puppet items.
- **Played:** while the craft waited for Spirit Wood, the default tempering spent all 20 Cold Iron Ore
  in the hour. The craft still says "Missing Spirit Wood"; when the wood comes, it will be short of
  ore instead. Neither the Body page nor the queue said the ore was set aside.
- Who gets stock first: the queue runs one job at a time, in order, so between queued jobs the first
  takes it. Between a waiting job and the default activity, the default activity takes it.

**Verdict.** A player loses materials and time: the queue waits, the default activity spends what it
waits with. The page does not say so.

## 3. Combat and builds

**Run (played).** Checkpoints at Core Formation, Void Refinement and Earth Immortal, raised to the
realm's last stage. Two builds: the bot as it arrives (realm gear, its own arts), and the same with
every Dao raised as far as the realm allows. Each against: 30 minutes hunting the realm's strongest
ordinary beast, its weakest lord (5 fights), the Arena Ward in both stances (5 tries each), and 30
minutes in the realm's dungeon. Auto-heal as the bot set it (20 pills).

| | Hunt, 30 min | Lord, 5 fights | Ward: press / guard | Dungeon, 30 min |
|---|---|---|---|---|
| Core Formation, bot (attack 231, 2.33 s, crit 10%) | died at 3.7 min, 0 kills, 20 pills spent | 5 won, 280-380 s | 2 / 5 won | 4 clears, 4 pills |
| Core Formation, Daos raised (283, 1.93 s, 23%) | 4 kills, no death | 5 won, 191-245 s | 5 / 5 | 6 clears, 0 pills |
| Void Refinement, bot (22.5 k, 1.99 s, 29%) | 26 kills | 5 won, 404-440 s | 1 / 5 | 27 clears |
| Void Refinement, Daos (30.3 k, 1.41 s, 55%) | 48 kills | 5 won, ~220 s | 5 / 5 | 42 clears |
| Earth Immortal, bot (1.65 M, 1.96 s, 48%) | 23 kills | **0 of 5**, lost at 83-137 s | 5 / 5 | **died at 6 min, 20 pills spent, 0 clears** |
| Earth Immortal, Daos (3.15 M, 1.24 s, 83%) | 61 kills | 5 won, ~225 s | 5 / 5 | 5 clears, 0 pills |

**Seen.**
- The Dao levels are worth as much as everything else in the build: about 1.4 to 1.9 times the
  damage, faster blows and much more crit. At Earth Immortal they turn the lord (The Thing That Waits
  Above) from 0 of 5 into 5 of 5 and the dungeon from death into 5 clears. This is Phase 1's finding at
  the Warden, seen again at three realms. The bot is the weak player here; real players do raise their
  Daos. But a player who does not is never told that this is why they lose.
- The Ward: guarding the junior won 30 of 30 tries across every build; pressing (the default) lost 7
  of 10 for the bot as it arrives at Core Formation and Void Refinement, always because the junior fell. The page shows the
  numbers (45% against 15% of blows, 75% strength), but the default is the stance that loses, and
  guard never loses, so it is no real choice.
- Not done: a second weapon path. The checkpoints carry sword gear and arts only, and swapping a
  path without its gear measures nothing. A strong path and a neglected one need a save built for
  each; left for Phase 5 with the builds.

**Verdict.** Players lose time: a fight lost to a missing Dao looks like a fight lost to gear. The
Ward's default costs the run.

## 4. Crafting and materials

**Run (played, read from the engine's own source list).** For the Lightning Warding Talisman, the
Void Crossing Pill, a soul remnant (Condensed Soul), the Fifth-Tier Beast Core and the last craft in
the game (Everlasting Charm, Artifact Forging 99, realm 41): every recipe, every input, and every
source as `usableSources` judges it from the Spirit Severing and Earth Immortal checkpoints.

**Seen.**
- Every target has a source the page can name, and every input of every recipe too. The remnant has
  exactly one ("won from the Corpse of a Fallen God, once a life, when your soul is ready"). The
  Fifth-Tier Beast Core has thirteen.
- Low-realm work still needed late: the warding talisman (Talisman Crafting 44) takes Spirit Ink
  (level 2) and Cloud Talisman Paper (level 22), only made, never sold. The bot at Earth Immortal had
  neither level, which is why Phase 1 counted 317 talismans to make.
- **Chance and sure supply are labelled the wrong way round in three places.**
  - "Turns up while gathering in Cloudpiercer Peaks" is shown as sure, but a region's own herb comes
    on 12% of gathering actions, split among that region's herbs (`regionGatherBonus`).
  - "Now and then at the auction house" is shown as sure, but a lot is drawn from a pool.
  - A travelling merchant ("Granny Shen ... carries it on his rounds") is shown as chance, but his
    rounds are a timetable: the engine itself says "He next brings one to Cloudsaddle Monastery, in
    7.6 days".
- Granny Shen is called "he" and "his" in every merchant line (`codex.ts` uses one pronoun for all
  merchants).
- Prices (projected): the Void Crossing Pill sells for 20,600 and the merchant asks 3 times that
  (markup 3); its four inputs come from gathering at Herb Gathering 83-87 and Mining 86, a dungeon chest
  (the Severed Spirit Shard, sure every clear of the Tower of the Last Bell), or the auction.

- **A source above your realm is judged usable.** "Turns up while gathering in The Void Margin" and
  "in The Ashen Meridian" counted as usable now for Starfall Core Iron from Spirit Severing; both lands
  ask a later realm (row 10 shows where this leads).

**Verdict.** Nothing is missing, but a player planning around "sure" supply is misled: they wait on a
12% roll or an auction that may never offer it, and skip a merchant whose visit is certain.

## 5. Beasts and treasures

**Run.** A Jade Moon Rabbit egg (the first kind) hatched and fed to Sovereign in a new life at Spirit
Severing (played), then a rebirth with The Beast That Waits and the rabbit chosen (played). The cost of
evolving the first, a middle and the last kind (projected). A treasure's climb (projected from
`temperCost`, `DEVOURS_PER_RANK`).

**Seen.**
- Hatch 12 minutes (played; the data says 0.2 h); the middle kind 9 h, the last 36 h (projected).
- To Sovereign (level 40): 60,840 beast XP, 68 Blood Marrow Feed or 2,028 Beast Feed (projected).
- Evolution asks blood purity 60. A wild egg hatches at 20 to 50 (this one 35, and the egg that waits
  always 35). From 35, the rabbit's own core tier raises purity 0.05 a core: **500 First-Tier Beast
  Cores**, or 50 Fourth-Tier ones (projected). The beast page shows the purity each food gives and
  the four needs (level, purity, realm, cores), so this is visible, but it is the longest step and
  the needs list does not say what raises purity.
- The rebirth: the collection reads right (the Codex keeps "Jade Moon Rabbit, hatched 1×"), the
  rabbit is gone and one egg waits. **But the new life has no beast pen, and the waiting egg is shown
  nowhere** (`legacy.waitingBeast` is read by no page). An hour on, it was still waiting, and nothing
  in the Chronicle or on a page said so. It arrives with a line only once a pen has a free
  incubator.
- A treasure climbs by tempering once a game day (half a step; three steps a rank, so six tempers a
  rank: 30 cores of its realm and 300 × 4^realm stones), or by devouring. Tempering stops at rank 4
  (rank 2 for immortal treasures); the blocker says so in words.

**Verdict.** The egg that waits misleads a player into thinking the perk did nothing. The rest is
visible.

## 6. Sects, clans, companions, disciples

**Run (played).** Spirit Severing checkpoint: join the first sect that takes you (Azure Cloud Sword
Sect), take its perilous mission, be away 30 hours, rise through the ranks, take a disciple, end the
life and begin a new one. Then check the rebirth ledger against what the new life holds.

**Seen.**
- The perilous mission (24 hours) ran out while away; the report and the Chronicle said so ("lose 0
  contribution and come back hurt"), and a new mission took its place.
- Ranks: Outer Disciple to Grand Elder in a row once the contribution was there; Supreme Elder was
  held, correctly, by the realm (Body Integration). The promotion box lists only the requirements. It
  does not say what the next rank gives (stipend 6 to 7, the sect bonus ×3 to ×3.4); the treasury
  shelves do say which rank opens them.
- The ledger matched the new life: sect standing, disciples and companions gone; Daos, codex and
  achievements kept.
- **Not in the ledger:** a sect you rose in (Elder and up) remembers you. Joining it again gives back
  20% of the contribution you gave (`sectRemembers`). The ledger only says "Sect standing" is lost.
- On return the next step was clear: "Meditate to reach Body Tempering, Level 2", with the next page
  to open named.

**Verdict.** No time lost. Two things unsaid: what the next rank gives, and the sect that remembers.

## 7. Story, opportunities, Codex

**Run (played).** The journal's leads at Core Formation, Void Refinement and Earth Immortal; an
encounter whose choice brings a follow-up (The Dying Senior, heal), with the inbox full when the
follow-up came due; the five in the inbox left past their day.

**Seen.**
- The journal's leads say who and when, and each is reachable: join a sect, win a duel, enter a secret
  realm, take up Alchemy, find a landmark in the Foothills (where you stand). None points somewhere
  closed.
- The follow-up waited while the inbox was full (it did not vanish), arrived once there was room, and
  the Opportunities page says someone from an earlier encounter is on the way back.
- Left 24 real hours, the inbox emptied with a count only ("5 opportunity(s) slipped away while you
  hesitated"): no names, so a player cannot tell whether one that would have opened a follow-up was
  among them.
- A replay from the Codex shows the choice as made and passes no handler for a choice, fight or
  craft, so it pays nothing twice.
- Help that returns you: the breakthrough panel, the queue and the away report set the way back.
  The item card's "Go" (`ItemConnections`, used by the Codex and the bank) does not, so a player who
  looks an ingredient up there and goes for it has no way back to the craft they left.

**Verdict.** Mostly sound. The item card's Go loses the player's place.

## 8. Collections

**Run (read from the pages, with one engine count).** Each collection against the three questions the
achievements answer (what is missing, can I still get it, where do I go). The achievements list the
names still missing, say whether a deed counts this life or across lives, and have a Go button.

| Collection | What is missing | Can I still get it | Where do I go |
|---|---|---|---|
| Festival keepsakes | Yes: every festival listed, "kept" marked | Yes: the real dates | Yes: the festival itself |
| Named roots | Yes: ??? with the deed | Yes: the Character page shows only those your root could wake | The deed, no Go |
| Beasts (Codex) | Yes: ??? with taming level | Not judged | Egg sources in words, no Go |
| Races | Yes: folded list with a hint | Not said | The hint, no Go |
| Manuals | ??? | Not said | **"Manual scrolls drop from enemies and dungeons" on every one** |

- The engine knows where 53 of the 54 manuals come from (played count over `itemSources` of each
  manual's scroll: on average 2.9 sources each, such as "Found in the Frozen Sky Palace" or a sect's
  Scripture Pavilion at a named rank and price). The Techniques page shows none of it, only for the
  routes' manuals.

**Verdict.** A player hunting a manual is misled into farming anything. The others answer two of the
three questions; none but the achievements has a Go button.

## 9. Saves and the cloud

**Run (played, and the existing focused tests).** The phone fixture save (version 148) loaded,
caught up, saved and loaded again. The old-save, sync, sync rules, save preview and backup tests
(`oldSaveCompat`, `sync`, `syncRules`, `savePreview`, `backups`: 26 cases, all pass). Then the conflict
screen read against what the plan asks it to show.

**Seen.**
- Version 148 upgrades to 164, reloads identically, and nothing in the Chronicle says a part failed.
- A cancelled restore replaces nothing (the preview reads without loading, and a restore keeps a copy
  of the current save first). A save with no cloud keeps hourly copies on the device. Opening on two
  devices still asks when both changed, and never merges (`resolveOpening`).
- **The conflict screen shows name, realm and stage, play time and when saved.** It does not show
  which life each copy is in, nor named roots, races, carried perks or collections. A copy that was
  reborn (life 2, lower realm, its imprints spent) beside one that was not (life 1, higher realm) reads
  as "keep the higher realm", which throws the rebirth away.
- **The copy not chosen is not kept.** Neither side is backed up before it is replaced; the device's
  last hourly copy may be up to an hour old, and a cloud copy overwritten from this device is gone.

**Verdict.** A player can be misled into losing a life's progress at the conflict screen.

## 10. Phones

**Run (played, Playwright).** The production build at 375 × 812 (a Pixel 7 narrowed to 375 px), on
the phone fixture save (Spirit Severing). Four flows of my own, plus the existing cases that already
cover two of them (`interaction.spec.ts` "a brew that ran short ... Find goes to the herb with the way
back", `imprints.spec.ts` "what you carry forward is chosen and taken up on a phone-sized page too").
No real iPhone was to hand.

**Seen.**
- **A blocked breakthrough to its source and back.** The breakthrough panel lists the missing
  Starfall Core Iron with a Go button. **Go opens The Void Margin, which the same window says "would
  kill you until you reach Void Refinement"**: the realm this pill is for. The engine judges "turns
  up while gathering in <land>" usable without asking whether the land is open to your realm (row 4
  counted three such "usable now" sources for this iron from Spirit Severing). The land's window
  covers the "Back to your plan" bar until it is closed. Back then returns to the panel with "You
  still need" in view, but the focus lands on the page, not on the panel or its Go button.
- **Typing a quantity.** 250 typed into the queue's "How many times" kept its value and the focus
  through two seconds of game ticks, and queued 250.
- **Moving a queued job.** Refine your dantian moved up one place; the focus stayed on its own
  "Move earlier" button.
- **A carry-forward choice, and the away report's Find and back:** both existing cases pass at 375 px.
- The page is 375 px wide on every flow: nothing runs off the side.

**Verdict.** The phone itself holds state and focus well. The breakthrough's Go sends a Spirit
Severing player to a land above them for the pill that would take them out of it.
