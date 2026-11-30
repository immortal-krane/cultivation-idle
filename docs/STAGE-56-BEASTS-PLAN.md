# Stage 56: Beasts that breed and evolve

Written 2026-11-30 from the seven items on the roadmap page's stage 56. Mechanics only: our own
names, words and numbers.

## Decided (2026-11-30, the owner: "go with what you recommend")

1. **Breeding pace**: one egg per pair per game year (one real day).
2. **Crosses**: same-kind breeding only for now. Crosses wait until there is art for them.
3. **Evolution art**: evolve with the old portrait in a marked frame until the new ones are painted.
4. **Resentful beasts**: they give less, and never refuse to strike.
5. **Order**: the balance pass first (no save change), then Release 1, 2 and 3.

## Built so far

- **Balance pass** (`src/data/beastWorth.ts`, `beastWorth.test.ts`, a beast table in
  `npm run balance`): each beast's per-level bonus on one points scale against a target that rises
  with its taming level. Fifteen beasts under 85% of the target were raised to about 90%; none was
  lowered. The Lantern Moth now gives about a fifth more per level than the cloud fox.
- **Release 1** (save 142): blood purity on every beast (wild 20 to 50, owned before 35, up to a
  fifth more of everything at 100), four small gifts, and the Breeding section of the Beast Pen:
  two Mature beasts of one kind, one egg a real day into a free incubator.
- **Release 2** (save 143): every kind has an evolved form with its own name and line
  (`EVOLUTIONS` in `data/beasts.ts`), met at level 40, purity 60, a realm by its taming level (Core
  Formation for the earliest) and ten beast cores of its tier: 30% more of what it gives, 25% harder
  strikes, the old icon in a gold frame until a portrait is painted, and a short scene with Skip.
  Beast cores fed now raise purity (feeding stops at 75; breeding goes past). How a beast feels, in
  five words from Devoted (+10%) to Resentful (-15%, still strikes): up at your side, with feeding and
  wins; down in the pen (never under Wary), hungry at your side for a week, or after a lost fight.
  Each card says the word and why.
- **Release 3** (save 144): hatching and feeding give half as much Beast Taming again (25 to 40 per
  taming level, half to three quarters of the food's worth), and a laid egg pays its own. **The
  leash**, a fourth tool forged at the anvil in the eight grades of the axe, set up on the Beast
  Taming page: its speed is more Beast Taming, its haul more growth from food, and it takes the tool
  glyphs. **Each kind likes one dish** (`LIKED_DISH`): half as much growth again and five times the
  warmth; it is first in the feed list, starred. **In the fight**, every ally's strike carries its
  name and icon in the floats and the tale, and a "Beside you" line names who fights with you.
  **Three whip arts**: Lash of Sending (realm 3, each beast strikes twice at once), Calling the Beast
  Home (realm 4, heals 6% for each beast when you are hurt), Two Strikes, One Breath (realm 5, a 1.5x
  lash and each beast lands three times as hard). Each waits for a beast at your side.
- **Not built**: cores of a beast's own line raising purity faster (needs new core items); beasts
  drawn on the fight screen as figures of their own (they are named lines and floats, not pictures).

The aim: a beast you raise, pair and watch change, worth tending between fights, without making the
beasts a second idle game that outpaces the rest.

## What the game has today

- **Twenty-two kinds** (`data/beasts.ts`, `BEAST_SPECIES`): twelve of the mortal world from the
  Jade Moon Rabbit (taming 1) to the Azure Dragon Whelp (94), six of the World Below
  (`data/worldBelow.ts`, the Lantern Moth among them) and four beasts of chaos. Each has a
  bonus per level, a strike in combat (`combatPower`), an egg from one monster or the market, and a
  hatching time from 10 minutes to 36 hours.
- **A tamed beast** (`state.ts`, `BeastInstance`) is a uid, a kind, its xp and how many spares are
  bound into it. Levels 1 to 130, named growth stages (Hatchling to Divine) that are only names.
- **Incubators**: up to five, eggs hatch in real time.
- **Companions**: up to four beasts at your side give their bonus and strike every 2.5 seconds for a
  share of your attack. Mounts can be ridden in the walk.
- **Feeding**: feed, cores and fifteen cooked dishes give beast xp, and Beast Taming xp at half.
  Killing beside you gives both. There is no tool for Beast Taming.
- **Binding**: a spare of the same kind bound in gives 6% more, up to five.
- **Bloodlines and purity exist for the cultivator** (stage 54, `data/bodyRoad.ts`), not for beasts.

## The stage in three releases

### Release 1: pairs, eggs and young (items 1 and 2)

- **Pairing.** A new Beast Pen tab: put two beasts of Mature growth (level 25) in the pen. Each
  turn of the year (one real day: a year is 24 hours, `data/time.ts`) a pair lays one egg, which
  goes to an incubator as eggs do now.
- **Same kind**: the egg is that kind. **Two kinds**: one cross per pair of neighbouring kinds
  (for example rabbit and fox), a named beast of its own with a little of both bonuses; a cross
  between kinds far apart can fail into a weaker "Mongrel" egg of the lower parent.
- **Blood.** A beast now carries a blood purity, 1 to 100: a wild or bought egg rolls 20 to 50, a
  bred one the parents' average and a small roll either way. Purity raises its per-level bonus by
  up to a fifth at 100.
- **A gift of its own**, sometimes: about one young in ten hatches with one small trait from a
  short list (Keen Nose: more gathering finds; Thick Hide: more armour; Quick: strikes sooner),
  carried to its own young half the time.
- The pair is out of your companion slots while it breeds, so breeding has a cost.

### Release 2: evolution and how a beast feels (items 3 and 4)

- **Evolution lines.** Each kind gets one evolved form, met at a set realm of yours and a purity
  of its blood (for example the Cloud Fox at Core Formation and purity 60 becomes a Cloud Fox of Five Tails
  Cloud Fox: a stronger bonus and strike, a new portrait to paint later). Cores of its own line
  (a fox core from fox-kind beasts) raise purity faster than plain cores.
- **The moment**: a short scene where the beast sheds its old form, with "let it play" and a skip.
- **How a beast feels about you**, from Devoted to Resentful in five steps. It rises with
  feeding the food it likes, time at your side and winning together; it falls when it is left in
  the pen for long, starved past a week or loses often. Devoted gives a little more; Resentful
  gives less and may refuse to strike. Said in one word on its card, and why.

### Release 3: the pass over every beast, Beast Taming, and beasts in the fight (items 5 to 7)

- **A pass over every beast** with `npm run balance`: what each gives against how long its egg
  takes, starting with the Lantern Moth's insight against the fox's luck, as the roadmap says.
- **Beast Taming from tending.** Feeding, pairing, hatching and evolving give more Beast Taming xp
  than now, so it grows from the pen and not only from fights. **A leash** as its tool, forged like
  the axes and sickles, that speeds taming xp and takes glyphs.
- **Beast food worth cooking**: each kind likes one dish (shown on its card), which gives more xp
  and raises its feeling.
- **Beasts that strike beside you like puppets**: a beast at your side shows on the fight screen
  with its own strike, as the puppeteer's puppets do, instead of a hidden share of your attack.
- **More beast arts on the whip**: three whip arts that call or drive your beast (a lash that
  sends it in, one that heals it, one that strikes with it at once).

## Save shape

- `BeastInstance` gains `purity`, `trait?`, `form` (0 base, 1 evolved), `feeling` and `penSince`.
- `BeastsState` gains `pen: { a: number; b: number; nextEggYear: number } | null`.
- One save version for each release that changes the shape, with a migration that gives every
  beast already owned a purity of 35, feeling Content and its base form.

## What stays as it is

- Every beast you own keeps its level, xp, bound spares and slot. Eggs and incubators work as now.
- Companions keep their bonuses; a beast only gets stronger by breeding, purity or evolving.
- Nothing needs a beast to progress the main climb.

## Questions for the owner

1. **Breeding pace**: one egg per pair per game year (one real day) to start. Faster or slower?
2. **Crosses**: named crosses between neighbouring kinds (about a dozen new beasts, each needing a
   portrait in time), or same-kind breeding only for now?
3. **Evolution art**: an evolved form wants a new portrait for each of twenty-two kinds. Build the
   evolution with the old portrait and a marked frame until you paint them, or wait for the art?
4. **Resentful beasts refusing to strike**: keep it (it makes the feeling matter), or only lower
   their bonus?
5. **Order**: build the three releases in this order, or the balance pass first (Release 3's first
   item), since it changes no save?
