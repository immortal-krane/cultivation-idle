# Dao abilities: the plan

Decided by the owner on 2026-11-06. All numbers are starting guesses, to be tested so that no ability
trivialises an hour of play. The working numbers are in `src/data/daoAbilities.ts`, so this file stops being
the source for whatever has been built.

## Releases

1. **Slots, kept Daos and the combat abilities** (released 2026-11-06), with Seed, Intent and Domain numbers.
2. **Utility abilities and the utility slots** (committed). Samsara changes here (below).
3. **Fused Daos and the 82 Unity effects** (built). The words are in `src/data/daoUnity.ts`.

## How it works

- **When it opens.** A Dao gives its ability at Dao Seed (level 6). This already takes a catalyst to reach.
- **Two kinds of slot.** Combat slots and utility slots are separate, so nobody takes off the Sword to brew
  a pill. One of each at first, two of each at Earth Immortal, three of each at Dao Ancestor. Daos on a Dao
  Sovereign's throne work on top of these.
- **Changing them.** Swap freely, outside a fight. The choices are kept from life to life.
- **Across lives.** Dao levels and how far into them you were are kept. They wake as the realm rises, each
  level one realm later than it could first be learned, but never too late for the realm that asks for it. Fused Daos are still chosen again each life, as before. Imprints pay in full only for levels a life
  added, and a quarter for levels it kept. Past lives count: existing saves get back the highest they reached.
- **Growth.** The numbers grow at Dao Intent (7) and Dao Domain (8). At Unity (9) a Dao gains one new named
  effect, which must be a new mechanic and not a bigger number.

### Example: the Dao of the Sword

| Level | What it does |
| --- | --- |
| Dao Seed | One Edge: sword intent starts at 25%. |
| Dao Intent | Starts at 40%. |
| Dao Domain | Starts at 60%. |
| Unity | One Sword Breaks All Laws: at full intent, your next sword technique partly ignores defences. |

### Samsara, in Release 2

Kept Daos make "The Wheel" below redundant, so it becomes: each reincarnation adds a small lasting Samsara
Insight bonus to cultivation speed, with diminishing returns so that it cannot grow forever.

## Elemental

| Dao | Slot | Ability | What it does |
| --- | --- | --- | --- |
| Fire | Combat | Lingering Burn | Your strikes set a burn: a share of the hit again over 6 seconds. |
| Water | Combat | Flow Around | **(changed)** The first big hit in a fight is reduced by a third, and you take less damage for a few seconds after it. |
| Earth | Combat | Rooted | Standing still in a fight for 10 seconds adds defence, until you are knocked below half health. |
| Wood | Utility | Regrowth | Herbs in your garden sometimes grow back when harvested. |
| Metal | Combat | Severing Edge | Strikes ignore a share of the enemy's defence. |
| Wind | Utility | Tailwind | Travel between towns takes a fifth less time. |
| Lightning | Combat | Forked Strike | Crits jump for half damage again. Lightning bolts in your tribulation hit softer. |
| Ice | Combat | Slowing Cold | Each hit slows the enemy's next attack, stacking a few times. |
| Snow | Utility | Covered Tracks | Ambushes on the road and at the auction come far less often. |
| Mist | Combat | Half-There | A small chance that any hit misses you, even a sure one. |
| Clouds | Utility | Carry the Sky | Your bag holds more of everything: each stack limit is raised. |
| Rain | Utility | What Falls Gives | Your garden waters itself: crops grow faster with no tending. |
| Stone | Utility | A Thousand Years | **(changed)** Offline time counts a little more towards seclusion, and leaving a term early keeps some of its insight. |
| Sand | Utility | Every Grain | Gathering sometimes yields one extra of the rarest thing at that spot. |
| Crystal | Combat | See Through | **(changed)** Shows which element an enemy is weak to, and hits on that weakness do a little more. |
| Magma | Utility | The Earth's Blood | Forging needs less fuel, and your forged gear keeps a share of its temper when reforged. |
| Light | Utility | What Shows | Treasure leads and hidden spots on the map are shown a realm early. |
| Darkness | Combat | Before It Was Shown | **(changed)** The first strike of every fight does 50% more damage. |

## Conceptual

| Dao | Slot | Ability | What it does |
| --- | --- | --- | --- |
| Life | Combat | The Door Held Open | **(changed)** Once per 30 minutes of fighting, a fatal blow leaves you at 10% health instead. |
| Death | Combat | The Other Door | Each kill adds a little damage until the end of the fight chain, or of the dungeon. |
| Creation | Utility | Something New | A craft sometimes comes out one quality higher. |
| Destruction | Utility | To Unmake | Breaking down gear gives back much more than usual. |
| Karma | Combat | The Thread Pulled | When an enemy cultivator strikes you, a share returns to them. |
| Fate | Utility | Knotted Thread | Once a day, re-roll one failed encounter check. |
| Fortune | Utility | Ready for It | Opportunities come more often, and with one more choice sometimes. |
| Balance | Combat | Neither Side | Your lowest stat is pulled up towards your average. |
| Order | Utility | A Place for Everything | Queued actions in your skills run without any gap between them. |
| Chaos | Combat | Before the Places | **(changed)** Each fight, one effect from a set list of six, all strong and none game-breaking. |
| Truth | Utility | What Is So | Illusions and traps in secret realms are shown to you. |
| Illusion | Combat | Be Believed | **(changed)** An image takes the first hit for you, then needs a minute to form again. |
| Dreams | Utility | The Other Life | Offline hours give a share of Dao insight as well as qi. |
| Wisdom | Utility | Knowing What to Do | Teaching a disciple costs less, and they keep more of it. |
| Emotion | Utility | What Moves the Heart | Bond with your Dao companion and friends grows faster. |
| Desire | Utility | What Wanting Makes | Auction bids need less to win: rivals give up sooner. |
| Freedom | Utility | No Master | **(changed)** A second activity runs alongside what you are doing, at a quarter of its speed. Hardest to build, so it comes last. |
| Oblivion | Utility | Cannot Be Hurt | Heart demons and curses wear off faster. |
| Eternity | Utility | What Does Not End | Buffs from pills and readings last half as long again. |
| Samsara | Utility | The Wheel | A share of this life's Dao levels carry into the next as a head start. |

## Cosmological

| Dao | Slot | Ability | What it does |
| --- | --- | --- | --- |
| Heaven | Utility | The Law Above | Your tribulation has one bolt fewer. |
| Primordial | Combat | Before Told Apart | Your two highest elements both count in fights, not just your manual's. |
| Origin | Utility | Where Roads Begin | **(changed)** A new life starts with some cultivation progress already made, more the higher this Dao was. |
| **Time** | Utility | **The River's Bank** | **(changed)** **The game's waits run 5% to 15% faster: crafting timers, incubators, seclusion, sect returns (Durendal's idea).** |
| Space | Utility | Distance Is a Habit | Teleporting costs half as much. |
| Spacetime | Utility | River and Banks | Once a day, finish one wait at once, up to an hour's worth. |
| Void | Utility | Not Nothing | Void Rifts and Rift loot come a little more often, and you may enter one more a day. |
| Infinity | Combat | More, Always | Stacks of any kind (burn, poison, sword intent) have a higher limit. |
| Yin | Utility | The Receiving | Qi regenerates faster while you are not fighting. |
| Yang | Combat | The Giving | Your techniques cost less qi. |
| Yin-Yang | Combat | Each the Other's Root | With both Yin and Yang above level 6, your qi and health refill each other a little. |
| Sun | Utility | Lights Every Other | From morning to noon by your real clock, a bonus to everything. |
| Moon | Utility | Rules the Tides | From dusk to midnight by your real clock, a bonus to cultivation. Full moon nights are stronger. |
| Stars | Utility | Ten Thousand Lamps | Star Fragments drop more often. |
| Constellations | Utility | What They Mean | A reading of the stars costs one thread less, and each mansion gives a little more. |
| Gravity | Combat | Holds Everything | Enemies cannot flee, and bosses lose some of their evasion. |
| Celestial Cycle | Utility | The Wheel of Heaven | Festivals and seasons give half as much again. |
| World | Utility | Held Whole | Your universe forges a little faster. |
| Astral | Utility | Between the Stars | Your soul's journeys go further and come back with more. |
| Heavenly Tribulation | Combat | Taken In | Each bolt you survive adds to your attack until the next storm. |

## Specialized

| Dao | Slot | Ability | What it does |
| --- | --- | --- | --- |
| Sword | Combat | One Edge | Sword intent starts each fight half full. |
| Saber | Combat | All the Weight | The first strike after a pause hits much harder. |
| Spear | Combat | The Straightest Line | Strikes pass through a shield or a guard to some extent. |
| Bow | Combat | The Only Moment | **(changed)** Your first strike in a fight has +40% crit chance and +25% crit damage. |
| Staff | Combat | A Firm Stand | When hit, a chance to answer at once. |
| Fist | Combat | Nothing Between | Fighting with no weapon gives a large bonus, so a fist needs no gear there. |
| Palm | Combat | Strikes Inward | A share of each hit ignores armour and goes to the soul. |
| Shield | Combat | So Others Need Not | Your allies take less, and your beasts last longer. |
| Alchemy | Utility | True to All of Them | A pill sometimes comes out as two. |
| Forging | Utility | Beaten Into One | Tempering fails less, and failure breaks less. |
| Formations | Utility | Arranged | A formation's array charges faster, and your sect's gate is stronger. |
| Talismans | Utility | Holds a Storm | A talisman sometimes is not used up. |
| Medicine | Utility | How Much | Pills give less toxicity. |
| Poison | Combat | How Little | Poison stacks on enemies last longer, and poison from them does less. |
| Beast Taming | Utility | Two Minds | Your bound beasts gain experience faster. |
| Puppetry | Utility | A Borrowed Will | One more puppet at work. |
| Gu | Utility | Kept and Fed | Gu worms need feeding less often. |
| Soul | Combat | What Looks Out | Soul damage against you is reduced, and your soul techniques hit harder. |
| Blood | Combat | The River Inside | Lifesteal also heals at a small rate when you are not hitting. |
| Body Refinement | Utility | The Vessel | Tempering your physique goes further. |
| Music | Combat | A Note Held True | Your allies strike a little faster while you fight. |
| Painting | Combat | The Mountain Moves | Once a day, paint a beast you have killed: it fights for you for one fight. |
| Calligraphy | Utility | Means What It Says | Written scrolls and scripts teach faster. |
| Cooking | Utility | The Right Moment | Food lasts longer, and a meal sometimes gives two dishes. |

## Fused Daos

**(changed)** You take one fused Dao a life, late on, after both its parents reach Unity. So it gets a slot
of its own on top of the others. It holds both parents' abilities, plus a third effect of its own. The game
has 12:

| Fused Dao | Parents | Its own effect |
| --- | --- | --- |
| Heaven-Splitting Edge | Sword, Lightning | A crit with full sword intent splits the air: a second, larger strike. |
| Myriad Blades Returning | Sword, Metal | Every few strikes, a volley of blades falls on the enemy. |
| Immovable Mountain | Body Refinement, Earth | While Rooted, hits above a set size are cut down to that size. |
| Burning Blood | Body Refinement, Fire | The lower your health, the stronger your burn. |
| Endless Spring | Wood, Water | Healing above your full health becomes a small shield. |
| Ash and Rebirth | Fire, Wood | Once a fight, a fatal blow burns you to ash and you rise at a quarter health. |
| Water and Fire | Water, Fire | Burning enemies hit you softer. |
| Cold Moon | Metal, Water | A crit lowers the enemy's defence for a few seconds. |
| Gold and Stone | Earth, Metal | Ore you gather sometimes comes out already refined. |
| Heavenly Tribulation Fire | Lightning, Fire | Each bolt survived in a storm also sets your next fight's enemies burning. |
| Boundless Sea | Water, Earth | Qi over your limit is held as a small reserve. |
| Myriad Growth | Wood, Earth | A harvest sometimes plants the next crop by itself. |

## Later, not in the first build

Abilities you press during a fight, such as Space stepping behind the enemy, could join the strikes you
already make by hand. Add them after the passive abilities have settled, because the game has to stay fine
when nobody is watching.
