# More races: plan

**Status, checked 2026-12-22:** built and live (stage 63).

Written 2026-12-03 from the owner's list of twelve. Roadmap stage 63.

**Batch 1 built 2026-12-05 (uncommitted, worktree `ascendant-races-systems-51e2f7`, save 159).** Code in
`src/data/races.ts` (RACE_NUMBERS) and `src/engine/systems/races.ts`; server migration
`supabase/migrations/035_more_races.sql` must be applied before the build goes live. Choices made
where the plan left room:
- Ghost: 0.25 Sense per soul art landed, 3 a day (local date), at most 10 per realm reached; healing pills 85% (was 75%, softened after the race report).
- Phoenixkin: stands on 30% vitality; feathers regrow in 86,400 world seconds or for 100 x 4^realm stones,
  never while out. Hunts, dungeons, invasions and Secret Realm fights; not traps, storms, duels, the stage.
- Moon Hare: three doses at 40% heal, each half the whole pill's toxicity and a whole step of resistance on
  the whole pill. Healing pills only. Found by the Jade Rabbit keepsake or Alchemy 60 (this life or remembered).
- Beastkin: bond steps at 25, 100, 300 foes slain together; a move every 10 s at twice the first strength (stun length unchanged); found by ten hatched (the
  Southern Wilds taming route was not built). Moves by kind in PACK_MOVES; any kind not named bleeds.
- Weighed 2026-12-05 with `npm run races` (docs/RACE_REPORT.md, 30 seeds): to Nascent Soul every found race is
  5.4% slower than the human (the learning cost), so none breaks the 5% bar. In fights, a Ghost at its Sense
  ceiling fell to the Foundation foe in all 6 runs where the human never did (pills heal 25% less); the
  Beastkin's packmate move changed kills by about 2% either way; feathers never burned. The Core and
  Nascent foes gave no kills to anyone in the bot, so those rows say nothing. Owner chose to tune both: rerun after (pills 85%, move every 10 s, doubled): Ghost still falls once in each
  Tomb Guardian run. A probe showed that foe is a knife edge (a human without a beast falls in 1 of 2 runs; a Ghost
  with full healing fights exactly as the human), so any healing cost tips it there; elsewhere no change. Beastkin
  with a Thunder Roc (stun): +2.5%, +0.8%, -2.4%, still within noise for a stunning beast.
  By kind (report section 3, after doubling): bleed (Ember Salamander) +23% to +32% foes a minute, too much;
  mend (Jade Rabbit) same speed but Tomb Guardian falls 6 -> 0; shield, stun and shred within about 4%.
  Evened (owner, 2026-12-05): bleed back to 30% a step, stun 2 to 3.5 s, armour-break 30% to 50%. Rerun:
  bleed +13% to +15%, armour-break +3% to +13%, mend still 6 -> 0 falls, shield and stun within about 4% (the stun
  barely tells against these foes).

## Where races stand today

Four races, chosen when a life begins (creation or rebirth), in `src/data/races.ts`: Human, Demon,
Divine and Fox Spirit (roadmap stage 12). Each has a strength and a cost. Every race but the human
learns the professions and the Dao more slowly (`OTHERS_LEARN_SLOWER`: skill XP −10%, insight −8%),
which keeps the human the fastest learner without the whole game getting faster. A save from before
races is human.

The twelve below join them. Unlike the four flat races, each new one **changes how one system is
played** (the owner's list gives each a mechanic, not only a number), so each is a small feature of
its own and they ship in batches.

## The rules every new race keeps

- **The same cost as the other three.** Every new race also pays `OTHERS_LEARN_SLOWER`. The human
  stays the fastest learner.
- **Found, not given.** The four races stay open at creation. Each new race is opened by a deed in its
  own land, kept for every later life and then chosen at the next rebirth, like the eighteen found
  bloodlines. A first life sees them on the creation card as "Not yet found" with a hint. This gives
  the long game more to chase without crowding the first ten minutes.
- **One mechanic, said plainly.** The card names the strength and the drawback in one line each, and
  the page the mechanic lives on says it once where it applies.
- **No save break.** A race is a field already in the save (`player.race`). New per-race state (the
  dragon pearl, the rehearsal, the ember feathers and so on) is optional and starts empty, or the save
  version is bumped with a migration if a shape changes.
- **No new art required to ship.** The card uses the race's character (han) and icon as the four do.
  A seated painting for each race is listed with the art (roadmap stage 40 already holds "your seated
  cultivator painted for each race").
- **No story.** Origins are one line of flavour on the card. Nothing from the story outline is used.

## The twelve

Each entry: the owner's line, how it plays in the game as it is, where it hooks in, and how it is
found (recommended).

### Batch 1: the races that only need numbers and one hook

**Ghost Cultivator (鬼)**, a soul that crossed the Yellow Springs and returned in human shape.
- Strength: Soul techniques build Soul Sense as you fight, a reason for soul-focused players to use
  them early.
- Drawback: healing pills restore less vitality to a spirit body.
- In the game: each soul-damage art cast in a fight adds a small share toward Spiritual Sense (the Soul
  Road's own stat, which today grows only with the soul). Capped per day so a hunt cannot replace
  contemplation. Healing pills heal 25% less (recommended).
- Hooks: `systems/combat.ts` (art cast, soul damage type), `systems/soul.ts` (Spiritual Sense), pill
  healing in `systems/inventory.ts` / consumables.
- Found by: crossing the Yellow Springs ferry in the World Below.

**Phoenixkin (凰)**, an ember-feathered people whose ancestral flame survives the body.
- Strength: once per expedition, survive a fatal combat hit by burning your ember feathers.
- Drawback: regrowing the feathers costs cultivation resources; the revival works in combat only, never
  in a tribulation.
- In the game: "once per expedition" means once per hunt, dungeon run or secret realm entry. The
  feathers regrow by spending spirit stones or a fire-attuned material at the Body Road page, or slowly
  by themselves over a day (recommended: both). Never in tribulations, duels or the Martial Stage.
- Hooks: the existing "stands once a fight on its last breath" Body Road gift is the model
  (`systems/bodyRoad.ts` + `systems/combat.ts` death check).
- Found by: hatching a Vermilion Phoenix Chick (the same deed as the Vermilion Phoenix bloodline, so
  the two pair naturally).

**Moon Hare Spirit (兔)**, lunar hare clans who tend medicine gardens and pound pills in jade mortars.
- Strength: split an alchemy batch into several smaller doses.
- Drawback: each dose is weaker, which matters where an encounter limits how many pills you take.
- In the game: at Alchemy, a finished healing or restoring pill can be split into three doses at 40%
  strength each (120% in total, but each dose counts as one pill against the breakthrough's pill limit
  and the toxicity limit). Breakthrough pills cannot be split.
- Hooks: `systems/alchemy` crafting output, consumable items with a strength field.
- Found by: tending the Moon Hare's mortar in the abode at the Mid-Autumn festival (the festival
  already has a moon hare), or reaching Alchemy 60 (recommended: the festival, with Alchemy 60 as a
  second way for players who miss it).

**Spirit Beastkin (獸)**, descendants of awakened beasts from the Southern Wilds, with ears, claws,
antlers or markings.
- Strength: choose one bonded beast as your packmate; fighting together develops a coordinated move
  for that beast's kind.
- Drawback: one packmate at a time; switching starts the bond again.
- In the game: the packmate's bond fills with fights fought together (like an art's mastery), in three
  steps; at each step its coordinated move is stronger. The move is one per beast kind, written as
  data (a stun, a heal, a bleed, a shield and so on, from the kind's element and role).
- Hooks: `systems/beasts.ts` (companion fighting), `systems/combat.ts`. The beast's feeling toward you
  (stage 56) caps the bond: a Resentful beast will not bond.
- Found by: hatching ten beasts (shared with the Southern Wilds Beastcaller bloodline), or taming one
  in the Southern Wilds (recommended: either).

### Batch 2: races that join two systems

**Verdant Spirit (木)**, an ancient willow, ginseng root or flowering tree that awakened and walked.
- Strength: take root in one abode plot while cultivating; the herb planted there grows alongside you.
- Drawback: taking root holds you to that plot. Travelling ends the growing session.
- In the game: while meditating in the cave abode, one chosen field grows at double pace and its
  harvest is one grade finer at the end of a full session. Leaving for a hunt, travel or a secret realm
  ends the session (the herb keeps what it grew). Meditation itself is not slowed.
- Hooks: `systems/garden.ts` (fields), meditation in `systems/cultivation.ts`, travel.
- Found by: growing the spirit tree in the Herb Garden to its fourth stage (it grows across lives,
  stage 58).

**Stoneborn (石)**, mountain spirits from Kunlun whose bodies show veins of jade, iron or gold as they
temper.
- Strength: absorb a chosen ore during Body tempering; it becomes a refined material you draw out later
  for forging.
- Drawback: the ore is held until the tempering cycle (the stage) finishes, so the body and the next
  forge job compete for it.
- In the game: at the Body Road, set an ore in the tempering slot. When the stage completes, it comes
  out as that ore's refined ingot (stage 58 material) at a better grade, with a small tempering
  bonus while it is held. The ore cannot be used elsewhere until then.
- Hooks: `systems/bodyRoad.ts` stage progress, refined materials (stage 58), Artifact Forging.
- Found by: the Kunlun region lord (a kill), or fifty temperings (recommended: the Kunlun lord, so
  the Nine Kiln bloodline keeps its own deed).

**Jiaoren Pearlfolk (珠)**, an aquatic people of the Thousand Isles whose tears form spirit pearls.
- Strength: weave a pearl into a talisman to store a second effect that fires when the first ward
  breaks.
- Drawback: each pearl takes time to form, and the talisman spends it.
- In the game: one pearl forms every 8 hours of play time (held up to 3). At Talisman Crafting, a
  ward talisman with a pearl carries a second, smaller ward (recommended: half strength) that rises the
  moment the first breaks. In tribulations too, which makes it the storm race; capped at one pearled
  talisman per storm.
- Hooks: talisman crafting, wards in `systems/tribulation.ts` and combat shields.
- Found by: clearing the Thousand Isles hunting ground's lord, or catching a spirit fish there
  (Fishing, stage 58) (recommended: the fish).

**Gu Spirit (蛊)**, a colony of spirit insects from the Myriad Venom Jungle sharing one mind and one
human form.
- Strength: send part of your swarm to tend a Gu, scout a hunting ground, or fight beside you.
- Drawback: maximum vitality falls while part of the swarm is away.
- In the game: up to three swarm shares. Each one sent costs 10% maximum vitality while away.
  Tending: a Gu is fed and grows as if attended. Scouting: a hunting ground's rare drop chance and
  elite timing are shown before you enter, and its first fight starts with the foe marked. Fighting:
  a small ally strikes beside you (like a painted creature, stage 41).
- Hooks: `systems/gu.ts`, combat allies, the hunting ground page.
- Found by: raising a Gu to its final stage, or clearing the Myriad Venom Jungle dungeon (recommended:
  the Gu, since Gu Cultivation is its home).

#### Batch 2 as built (2026-12-05)

Where the code did not fit the plan, the nearest honest version, for the owner to confirm:
- **Verdant Spirit**: found when the spirit tree reaches the Shade Tree (fourth stage, kept across lives).
  Rooted beside one field (Character page), that field grows 2× while you meditate, nurture the soul,
  refine the dantian or contemplate. Herbs have no grades, so "one grade finer" became **half again the
  harvest** for a crop grown wholly while rooted (sown or regrown from nothing). A hunt, a dungeon, a
  journey or a secret realm pulls the roots up; the crop keeps what it grew.
- **Stoneborn**: found by defeating the Broken Sword Patriarch (Kunlun's lord). Up to 10 smelts of an ore the
  smith smelts (copper, iron, black iron, frost jade; not silk) go into the body for the Body Road stage
  under way. Tempering is 10% faster while held; when the stage ends it comes out as 1.5× the smith's
  ingots, with no Forging experience. Refined materials have no grades either, so "a better grade"
  became more ingots. The ore cannot come back out early.
- **Jiaoren Pearlfolk**: the Thousand Isles has no fishing water, so it is found by the Isles' lord (the
  Turtle Who Carries an Isle), the plan's other choice. A pearl forms every 8 hours of play, up to 3.
  No crafting step: a pearl is woven into a shield talisman when it is raised, and when that shield ends
  it rises again at half strength (the pearl is spent then). In a tribulation, once the last warding
  talisman is spent, a pearl takes half a talisman's share (20%) of one more bolt, once a storm. A
  setting keeps the pearls for storms only.
- **Gu Spirit**: found by refining a Gu upward as far as it goes. Three shares, each −10% maximum
  vitality: **tend** (that Gu eats nothing of yours), **scout** (in that hunting ground every foe starts
  its fight with 20% torn from its defence for 10 s), **fight** (a swarm ally at 10% of your attack a
  strike). Showing a ground's rare-drop chance and elite timing before entering was left out for now.
- Measured (RACE_REPORT, 2026-12-05): all four at +5.4% to Nascent Soul, the cost every found race pays.
  Gu Spirit with fight and scout out (-20% vitality): +7.0% / +2.4% / 0% foes a minute, but 5 of 6 falls to
  the Tomb Guardian where the human falls 0. The other three have no fight mechanic to measure.

### Batch 3: races that change how a fight or a session is planned

**Dragonkin (龍)**, descendants of flood dragons from the Leviathan Coast, horned and river-scaled.
- Strength: a share of the qi spent on arts is stored in a dragon pearl; release it to power an art
  you choose.
- Drawback: the pearl holds back part of your maximum qi, so releasing it at the wrong moment leaves
  you short.
- In the game: 15% of qi spent goes into the pearl, which can hold up to 20% of maximum qi; while it
  holds qi, your maximum is lower by that much. Releasing it (a belt condition like the art rules of
  stage 35, or by hand) makes the next art stronger by the qi it held. Lost at the end of a fight.
- Hooks: `systems/combat.ts` art casting and qi, the art rules on the belt.
- Found by: slaying the Leviathan Coast's lord, or hatching an Azure Dragon Whelp (recommended: the
  lord; the whelp already opens the Azure Dragon bloodline).

**Dreamborn (夢)**, formed in the shared dreams of cultivators in the Valley of Wailing Souls.
- Strength: rehearse one equipped art during seclusion; its first use after you come out gains a
  benefit of its own.
- Drawback: one rehearsal at a time; changing that art discards it.
- In the game: a seclusion term with a rehearsed art leaves it "rehearsed" (shown on the belt). Its
  first cast after the seclusion is stronger by a set amount for its role: an attack art crits, a
  control art cannot be resisted, a heal heals double, a ward lasts twice as long. Swapping that art off
  the belt ends the rehearsal.
- Hooks: `systems/seclusion.ts`, the belt, art roles (stage 61 gave arts jobs).
- Found by: finishing five seclusions, or clearing the Valley of Wailing Souls dungeon (recommended:
  the dungeon; the Dream Butterfly bloodline already uses five seclusions).

**Paper Spirit (紙)**, a funerary effigy from the Ghost Gate Hollow that woke carrying a stranger's last
wish.
- Strength: inscribe a talisman onto your own body and choose what sets it off.
- Drawback: it burns away when it fires, and inscribing another uses up a real talisman.
- In the game: one inscription slot. Put any talisman you hold into it with a trigger from the art
  rules list (below a vitality, at a boss, when struck by a soul blow, at a storm's first bolt). It
  fires by itself once, then the slot is empty. It does not take a talisman belt slot.
- Hooks: the talisman belt and art rules (stage 35), `systems/tribulation.ts` for the storm trigger.
- Found by: walking the Ghost Gate Hollow in the World Below, or opening a past life's grave
  (recommended: the Hollow; the grave already opens the Ferryman bloodline).

**Awakened Artifact (器)**, a sword, bell, mirror or cauldron that grew a soul over centuries.
- Strength: choose your original vessel; reforging it develops a racial ability for its purpose, such
  as a bell interrupting a hostile art.
- Drawback: the vessel fills one treasure slot for the whole life.
- In the game: four vessels at creation. Sword: crit and pierce. Bell: interrupts a foe's charged art
  once a fight. Mirror: turns a share of soul damage back. Cauldron: pills made are a grade finer.
  The vessel is a natal treasure that cannot be unbound; reforging it at the Forge (with the
  vessel's own materials) raises its ability in five steps across the life. It returns at the next
  rebirth only if the race is chosen again.
- Hooks: natal treasures, the Forge, `systems/combat.ts` for the bell and mirror.
- Found by: a weapon earning a name (stage 46) and carrying it past Nascent Soul (recommended), or
  forging a masterpiece (stage 58).

#### Batch 3 as built (2026-12-05, kept by the owner)

- **Dragonkin**: found by slaying the Abyssal Leviathan (the Leviathan Coast's lord). 15% of qi paid for
  arts goes into the pearl, up to 20% of maximum qi; while it holds qi, qi is held below the maximum by
  as much. Release has no belt rule yet: a full pearl breaks into the next attack art (×1.5 when full),
  or, with "keep for a boss" ticked, waits for a boss. Lost when the fight ends.
- **Dreamborn**: found by clearing the Tomb of the Ghost King (the dungeon under the Valley). Rehearse an
  art on the belt (Character page); a seclusion served to its end (not broken) readies it. First cast:
  attack arts crit, control / weaken / affliction arts ignore a boss's learned guard, heals ×2, stances
  and guards last ×2. Off the belt, the rehearsal is gone.
- **Paper Spirit**: found by walking the Ghost Gate Hollow. One inscription, spending a held talisman:
  shield, attack or coating talismans fire below 35% vitality, as a boss appears, or on a soul blow; a
  Lightning Warding Talisman can be set for a storm, where it takes 40% off the first bolt on top of any
  other talisman. Inscribing over one burns the old one.
- **Awakened Artifact**: found by a masterpiece, or a weapon earning its name past Nascent Soul. The
  vessel is chosen on the Character page once a life (not at creation), and fills one treasure slot.
  Five reforgings, each asking a realm (0, 2, 4, 6, 8), spirit stones (500 ×6 each step) and the smith's
  metal (copper, iron, black iron, frost jade): sword +3% crit and +2% attack a step; bell breaks one
  wind-up a fight and stuns 0.3 s a step; mirror returns 6% of each soul blow a step; cauldron 15% a step
  for a pill a grade finer. "Pierce" for the sword became attack. The vessel's own materials became one
  ladder of metals for all four.
- Measured (RACE_REPORT, 2026-12-05): all four at +5.4% to Nascent Soul. Dragonkin in fights +1.5% / +0.8% / 0%
  foes a minute, no falls: the pearl fills slowly in short fights against ordinary foes. Its weight is in long
  boss fights, which the report does not run.

## Balance

Each race is weighed before it ships with the existing reports, over 30 to 40 seeds (one seed flips on
chance): `npm run balance`, `npm run fairness` and `npm run playedpacing`. The bar: no race faster to
Nascent Soul than the human by more than 5%, and no race whose strength removes a system's waiting
(the owner: a change that trivialises an hour of play is wrong). The four batch-1 races are the safest
and ship first.

Run 2026-12-05 on the races branch (these three play a human only; the races are in RACE_REPORT):
- Played pacing (2400 h, seeds 1-3): every realm reached at exactly the hour of the committed report.
- Fairness (8 seeds): Spirit Severing 2-10% slower per root than the committed copy, which used 30 seeds.
- Balance (3 seeds): prepared Nascent Soul median 22.9 h against a 27.7 h target.
- Fairness and balance rerun on the last release (812bf65) came out identical, line for line: the races
  branch changes nothing for a human. The differences from the committed copies are older (the 12-03/12-04
  releases, and fairness now running 8 seeds where its copy ran 30).

## Questions, with the recommended answer

| Question | Recommended |
| --- | --- |
| Open at creation, or found? | Found, kept for every life, chosen at the next rebirth. The four old races stay open. |
| Do the new races pay `OTHERS_LEARN_SLOWER`? | Yes, all of them. |
| A race for a first life? | Only the four. A first life is already busy. |
| Can a race change mid-life? | No, as now. |
| One stage or several? | One stage, three releases, in the batch order above. |
| Seated paintings for each race | With the art, not required to ship. |
| Do the new races appear in the walk? | Not in this stage. Stage 62 would give the 3D cultivator its race features (horns, ears, feathers) later. |

## Tests to write as each ships

- Found and chosen: a race is hidden until its deed, then choosable at rebirth, never mid-life.
- Each mechanic: one focused case (Phoenixkin survives one fatal hit per run and not in a storm; the
  Moon Hare's doses count against the pill limit; the Gu swarm lowers vitality while away; the dragon
  pearl lowers maximum qi while full; and so on).
- A save from before keeps its race.
