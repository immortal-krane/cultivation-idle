# Stage 57: A world that changes (plan)

**Status, checked 2026-12-22:** built and live, but for the ancient seal, which waits for the story.

Written 2026-11-30 from the sixteen items on the roadmap page's stage 57. Our own names, words and
numbers. The aim: a world with moods and dangers of its own over a long game, where looking at the
calendar and the sky is worth it, without a new chore to keep up with.

## What the game has today

- **A calendar** (`data/time.ts`, `systems/time.ts`): a game year is one real day, four seasons of six
  real hours. Seasons give a little: +10% cultivation for a manual of the season's element, and
  gathering bonuses on some actions. Nothing in a season costs anything.
- **Weather exists only in the walk** (`world3d/sky.ts`, `weatherAt`): each land has its own (mist
  until noon in the Foothills, storms on the coast, ash on the wastes), the same for a land, day and
  hour. The game itself never reads it.
- **Eras** (`data/eras.ts`): eras of a few years that change qi and gathering. A first form of golden
  ages and decline.
- **Heaven's tides** (stage 53), **invasions**, **wandering merchants**, **travel with ambushes**
  (`systems/map.ts`), **hermits and hidden places** (stage 46), **festivals**.

## The stage in four releases

### Release 1: seasons and weather that count (items 3 and 4)

- **One weather at a time, where you are**, the walk's own weather for the land you stand in, so the
  walk and the game always agree. Shown in one place: beside the date in the top bar, with what it
  does in its tooltip, and on the Almanac.
- What each weather does:
  - **Rain**: fields grow a quarter faster.
  - **Storm**: a lightning manual cultivates 10% faster, and tribulations are 5% easier.
  - **Mist and fog**: half the chance of an ambush on the road.
  - **Snow**: an ice or water manual cultivates 10% faster.
  - **Falling ash**: a fire manual cultivates 10% faster.
  - **Motes of qi** (Soul Valley): 5% more Dao insight.
  - Clear skies, dust and the rest: nothing, and it says so.
- **Seasons you prepare for**: the days left in the season in the top bar's tooltip and on the
  Almanac, and a line in the Chronicle the day before a season turns, saying what it brings.
- **Winter's cost**: fields stop growing in winter unless your Cave Abode has a Herb Garden to
  shelter them. The warning comes the day before, and the Farming page says why a field is still.

### Release 2: a world that moves (items 1, 6, 7, 9)

- Beast tides, invasions and merchants that move across the map a road a day, and an Almanac line
  for what is heading toward the land you are in.
- A named terror in each land: heard of in town, tracked over a few hunts to its lair, studied for a
  weakness that a pill, array or art answers.
- Teahouse rumours, some false, each checkable by going there.
- A request board in every town: deliveries, culls and grudges, three at a time, refreshed weekly.

### Release 3: things to find (items 8, 10, 11, 15, 16)

- Stone gambling at the markets, with a look inside first for a keen enough Spiritual Sense.
- Hidden masters in the deep wilds: wait on one for years of game time, or challenge them.
- Graves that keep what a life left for a later life, and an inheritance sealed for your bloodline.
- Reasons to go down to the World Below: wandering vendors, an arena, auctions with teeth.
- More that one life hands the next: crafts learned, a path's arts mastered, old sects' inheritances.

### Release 4: the long arcs (items 2, 5, 12, 13, 14)

- Golden ages and ages of decline grown out of the eras, with more turning demonic in decline.
- The ancient seal wearing thin over the centuries, with omens in the annals and fragments in ruins.
- Mortal kingdoms with a throne to hold, and a town of your own by your abode that pays taxes.
- An inner world, very late in the climb: lands of your own with the five phases flowing between.
- A harder life by choice on the Wheel, an experiment tested over many rebirths before it goes live.

## Questions for the owner

1. **Season costs**: decided 2026-11-30, all four (see Built so far).
2. **Shelter**: decided 2026-11-30, the Herb Garden room shelters every field.
3. **Release 4's harder life**: its numbers are yours to set; it stays unbuilt until you say.
4. **Order**: Release 2 built next, as planned (2026-11-30).
5. **The ancient seal** (Release 4): it is the Sealed Dao of the story, so omens in the annals and
   fragments in ruins would be new story. Write them from your outline when it is ready, or should the
   game build something plainer?

## Built so far

- **Release 1** (no save change): see above.
- **Season costs** (no save change; numbers in `data/weather.ts`):
  - **Spring floods**: a road into or out of Willowmere, Blackwind Marsh, the Ghostlight Fens or the
    Myriad Venom Jungle takes a day longer (and costs a day more in supplies). The place sheet says so.
  - **Summer heat**: every pill leaves a fifth more toxicity, everywhere toxicity is added.
  - **Autumn storms**: half again the chance of an ambush on the road.
  - **Winter**: fields stop without a Herb Garden.
  - Each is said the day before its season, on the Almanac and in the date's tooltip.
- **Release 2** (save 145; `data/terrors.ts`, `data/wilds.ts`, `systems/wilds.ts`, `ui/Wilds.tsx`):
  - **Invasions seen coming**: two hours before one strikes, the Chronicle says it is gathering in a
    land a road from the town it marches on, and the Almanac's "On the roads" counts it down. Merchants
    on the road to your town show there too.
  - **A named terror in each of the 16 mortal lands**, grown from the land's lord (4x vitality, 1.5x
    attack, 1.3x defence, 8x spirit stones). Each kill in the land is a track: at 15 its trail and its
    habit, at 40 its lair (fight it from the place sheet), at 60 studied (it meets you with a fifth less
    vitality). Once a life; its death pays the town's bounty (40 kills of its realm), rolls its spoils
    again and halves ambushes on roads into the land for the rest of the life.
  - **Teahouse rumours**: listen once a day in each town's teahouse; three held at most; about a land
    one or two roads away; true 60% (luck tips it); found out by arriving there. A buried purse (15 of
    the land's kills), a bloom (three times the land's own herbs) or a sighting of its terror (12
    tracks). Stale after 30 days.
  - **Request board in every town**: a delivery, a cull and a grudge each week (7 game days), from the
    town's land and the lands a road away you could survive; three held at most. Paid in the land's
    own money: a delivery its goods' worth three times or a kill each, a cull twice the beast's stones
    each, a grudge 25 of the land's kills. Culls and grudges pay wherever you are once done; a delivery
    is handed over in its town.
- **Release 3** (save 146; `data/finds.ts`, `systems/finds.ts`, `ui/Finds.tsx`):
  - **Stone gambling**: three rough stones a day on every market's table, priced 8, 16 or 32 of the
    land's kills, cut on the spot. Blind, a stone pays back 0.97 of its price (dull 45%, chips 30% at
    0.6x, jade 17% at 1.8x, fine 6% at 4x, a stone heart 2% at 12x). A spiritual sense of a realm of
    the land's plus 60 sees inside first.
  - **Hidden masters** in six deep lands (Leviathan Coast, Venom Jungle, Fallen Battlefield, Thousand
    Isles, Cloudpiercer, Southern Wilds): wait on one a game year (a real day) without leaving the land,
    or challenge them now. Either way they teach the art your path keeps for later (the hermits' gift).
    A challenger fights a mirror of themself at 1.3x: about 10-17% for a geared cultivator (balance bot,
    realms 3-12). Beaten, they refuse you for a season. The odds are shown before you fight.
  - **Graves**: every life leaves one where it ended, keeping a tenth of its spirit stones and a
    quarter of its two most valuable stacks; a later life opens it in that land on reaching the realm
    the grave's life reached. Ten kept.
  - **A bloodline's seal**: a clan seals up to half of what you hold, once a life, in its hall; the
    next of the blood opens it on reaching the realm it was sealed in (Clan page).
  - **The World Below**: the Ghost Market (four lots a day of what drops below, the last half price
    and contested by a rival who duels you for it, a mirror at 1.05x) and the Arena of the Drowned
    (once a week, five rounds against mirrors at 0.8x to 1.2x, paid 10 of the land's kills times the
    round). Stand in any land below.
  - **More one life hands the next**: the lost recipes found are known again from birth, and a sect
    you reached rank 2 in remembers you when you join it again (a fifth of what you gave it, as
    contribution). Arts mastered already come back through the life echoes (stage 46).
- **Release 4** (save 147; `data/arcs.ts`, `systems/arcs.ts`, `ui/Arcs.tsx`), three of its five:
  - **Ages** over the eras, four eras (12 real days) each, in turn: a Golden Age (+5% cultivation,
    invasions half again as far apart, 30% demons, taxes x1.25, pretenders rarer), the Age Waning, an
    Age of Decline (-5%, invasions at 0.7x the gap, 75% demons, taxes x0.75, pretenders twice as often)
    and the Age Recovering (+2%). On the Almanac under the era, and in the cultivation breakdown.
  - **Mortal kingdoms**: Qinghe (capital Red Dust), the Northern Yan (Kunlun), the Southern Ling
    (Thousand Isles) and the Western Sands (Mirage Sands), each wanting a realm (3 to 5). Take a throne
    in its capital: a crown of 100 kills of your realm, then its guard (you at 1.1x, odds shown). One
    throne at a time; it pays 8 of the capital's kills a day. A pretender rises every 30-60 days (by
    the age) and must be answered within 15 days (you at 1.15x), or the throne is lost.
  - **A town of your own** below the Cave Abode: founded and grown to level 10, each level 30 kills of
    your realm times the level squared; taxes of half a kill a level a day, gathered while away (up to
    90 days), times the age's tax.
  - **The inner world** from True Immortal (realm 11), on the Cave Abode page: five phase lands to
    level 10 (40 kills of your realm times the next level squared). Wood: gathering; fire: attack;
    earth: vitality (2% a level each); metal: attack speed (1%); water: cultivation (2%). Each counts
    half the level of the land that generates it; all five within a level of each other is harmony,
    2% Dao insight per level of the lowest.
  - **Not built, waiting on the owner**: the ancient seal wearing thin (it is the story's own seal,
    `data/story.ts`, so its omens and fragments are story) and the harder life (question 3).
