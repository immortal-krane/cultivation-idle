# More races: plan

Written 2026-12-03 from the owner's list of twelve. Nothing is built. Roadmap stage 63.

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

## Balance

Each race is weighed before it ships with the existing reports, over 30 to 40 seeds (one seed flips on
chance): `npm run balance`, `npm run fairness` and `npm run playedpacing`. The bar: no race faster to
Nascent Soul than the human by more than 5%, and no race whose strength removes a system's waiting
(the owner: a change that trivialises an hour of play is wrong). The four batch-1 races are the safest
and ship first.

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
