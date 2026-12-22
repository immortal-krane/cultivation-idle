# Stage 60: People with a nature (plan)

**Status, checked 2026-12-22:** built and live. The owner's answers are at the end.

Written 2026-12-02 from the thirteen items on the roadmap page's stage 60. Our own names, words and
numbers. The aim: the people around you stop being bonus sources with a bar. Each wants something,
answers what you do, and has a life you hear about. Nothing here shortens the climb: what people
give is small, earned and personal, and an idle player loses nothing they have today. Nothing is
built until the owner has answered the open questions at the end.

## What the game has today

- **Disciples of your own sect** (`systems/sectLife.ts`, `data/sectLife.ts`) already have a nature:
  eight traits (Diligent, Brave, Proud, Quiet...), a story, asks, loyalty, and sworn siblings or
  rivals *among themselves*. This is the model the rest of stage 60 follows.
- **Dao companions and friends** (`systems/companions.ts`, `friendship.ts`, `companionAsks.ts`):
  affinity, a daily gift and time together, trades, asks and outings. Each has a `personality`
  line in `data/companions.ts`, but it is only words: nothing reads it.
- **Rivals** (`systems/rivals.ts`): relation, grudge, chase and surge, challenges. Their
  `personality` line is also words only.
- **Karma** (`systems/karma.ts`) moves with a reason and shows on the Character page.
  **Recognition** (`systems/recognition.ts`) gives a title and courtesy prices by realm.
  There is **no fame or infamy**: the world knows your realm, not your deeds.
- **Masters' favours** (`systems/favours.ts`) are called in once each. Nothing is owed between you
  and a friend at a full bond.
- **Children** grow with closeness; **beasts** feel something about you (stage 56).
- Bulk orders (all disciples to a duty, feed all beasts, gifts to all) reach everyone, with no way
  to keep one back.

## The stage in three releases

### Release 1: a nature for everyone (items 1, 2, 10, 11, 12)

- **Natures**: every companion, friend and rival gets two traits from one shared list of about
  sixteen, read from their existing personality line (Lin Tian: Proud, Ambitious; Su Meiyue: Just,
  Cold; Mo Qingyu: Mercenary, Curious...). Disciples keep their eight and join the same list. Each
  trait names what pleases and what offends it: a Just friend minds you robbing a traveller, a
  Mercenary one likes a good trade, a Proud rival minds being spared.
- **Choices that show it**: where an encounter, a story choice or a rival bout goes against
  someone's nature, the choice says so before you press ("Su Meiyue will hear of this"), and their
  card keeps a line of what moved them and why, like karma does.
- **Your own nature**: two traits of your own (see question 1). Acting against them shakes your
  Dao Heart a little for a day; acting with them steadies it. Small, and said before you choose.
- **A heart won wholly**: doing what a person's nature asks, again and again, fills a second mark
  past full affinity. Won wholly, they give a gift of their nature once (a Mercenary friend's
  ledger of prices, a Just one standing with you in a heart-demon trial).
- **Favours owed**: at a full bond, the gifts and time you go on giving bank as favours. Spend one
  to ask for a gift, some insight in their Dao, or help in a fight or a breakthrough. Kept on their
  card; at most three owed at once.
- **Your sect's own teachings**: as a disciple of a sect, its own manuals cost less there than the
  same book off a market shelf, and its breakthrough pills are sold to you while you still need them.
- **Hold back**: a pin on a disciple, companion or beast keeps them out of any order given to
  everyone, shown as one small mark on their card.

**Built 2026-12-02 (save 150, `systems/natures.ts`, `data/natures.ts`, tests in `engine/natures.test.ts`):**

- Eighteen natures (fifteen you can take). Twelve kinds of deed people hear: a kindness or a cruel
  deed (an encounter, story or disciple choice by its karma, a lantern, a seized vein), a foe spared
  or broken, a challenge answered or let stand (Martial Stage), a breakthrough, a trade with a
  friend, a new land walked, a seclusion sealed, fine work made (an omen), a bond broken (leaving a
  sect or master, turning a disciple away). Sect missions and sect-war fights do not count.
- A person reacts to one kind of deed at most once in 10 in-game days: +2 or -3 affinity (and a
  rival's relation, or a disciple's loyalty). The person a deed is done to answers it by that deed's
  own rule only, so the Refuse button's cost stays true.
- Your nature: -3 Dao Heart against it, +2 with it, same 10-day limit; 10 deeds against a trait and
  it gives way to the trait your deeds show most. Chosen in step 1 of creation (optional) or once
  on the Character page.
- Won wholly: 10 pleasing deeds at 100 affinity. The gift is the first trait's small lasting bonus
  (+2-5% of one stat), while they are known to you.
- Favours: every 3 gifts or times together at 100 affinity, at most 3 owed. A gift of stones
  (100 x 4^realm, an encounter's haul), insight (150 x 3^realm in their element's Dao), or help
  (+3% at the next breakthrough, spent on that try).
- Sect: library books at 70% of their contribution price; the treasury pill for your next
  breakthrough asks two ranks fewer.
- Hold back: own-sect disciples and personal disciples. It covers the Gathering of Young Talents
  and the new "Tick everyone not held back" on the group errand. Beasts and companions have no
  order given to everyone yet, so they have no pin.
- Notes before you choose: encounter choices, story choices, the Martial Stage answers and stake,
  and leaving a sect.

### Release 2: your circle has a life (items 3, 4, 8, 13)

- **Friends who come to you**: now and then a friend turns up: a jar of wine (a small rest), a spar
  (a short bout, a little Combat experience), help on the road (one fight fought beside you), or a
  loan (spirit stones when you are short, repaid when you can, and minded by their nature if not).
  Each says who and why in the Chronicle; one at a time, never while a queue job needs you.
- **Sworn siblings**: with a friend at a full bond, swear brotherhood or sisterhood at a teahouse.
  A sworn sibling fights beside you (like a Dao companion in `allies.ts`, a little weaker), comes
  when you are in danger, and minds it when you fail them. At most three.
- **News of your circle**: friends, rivals, sworn siblings and disciples break through, marry, have
  children and, at the ends of their lives, die. One line each in the Chronicle under "Your circle",
  and on the person's card. See question 3 on who may die.
- **For the fun of it**: a handful of things with a companion or a tamed beast that give nothing:
  watch the clouds, play go, race the beast to the ridge, feed the koi. A line of what they say and
  how they feel; no reward, no daily count, no reminder, so they never become a chore.

**Built 2026-12-02 (save 151, `systems/circle.ts`, `data/circle.ts`, tests in `engine/circle.test.ts`):**

- Rolls never draw from the game's random stream: each day's roll is a hash of the day, the life and
  what is rolled, so pacing and every later roll of a life stay as they were.
- Visits: about one in two weeks (7% a day) from a close friend. Wine: +3 Dao Heart. Spar: 30 x 3^realm
  insight in their Dao. Road: they fight beside you until tomorrow. Loan, only when you hold under
  40 x 4^realm: 100 x 4^realm stones, paid back by itself once you hold twice that; after 20 days they
  mind it every 10 (-3 affinity, -6 for a Mercenary or Shrewd friend). Passive: nothing to answer.
- Sworn kin: a close friend at 100 affinity, at most 3. The first fights beside you at 0.3 of what they
  could do (your Dao companion is 0.4 and grows). A bond broken costs each of them 5 affinity, whatever
  their nature. "Comes when you are in danger" is not built: the ally covers it.
- News: about one in ten days (10%) from a friend: a breakthrough, a wedding (once a life), a child (two
  at most, after a wedding), or a far person's death (grandparents, an old master, an aunt...; never a
  friend, kin, companion or beast). A loss opens "Send words of comfort" for 10 days (+4 affinity,
  once). The Chronicle line starts "Your circle:"; each card keeps the last 4. No Chronicle filter yet.
  Disciples dying at the end of their years is not built.
- For the fun of it: four pastimes with your Dao companion or a close friend, three with a tamed beast,
  each a line plus how their nature takes it. No reward, count, limit or reminder.

### Release 3: your name in the world (items 5, 6, 7, 9)

- **Fame and infamy**: two new numbers, by deeds and not by realm. Fame from great wins, a finer
  breakthrough, the ranking, tournaments, saving a town; infamy from robbery, slaughter, betrayal,
  demonic arts. Each region keeps its own, spreading slowly to its neighbours.
- **Towns that answer**: famous, a town greets you, gives better prices and offers requests it
  keeps for heroes. Infamous, some doors bar themselves and a market goes quiet, while the Ghost
  Market and the black stalls open wider. Both roads give and take (question 4).
- **Rumours by a rival**: a rival with a grudge spreads a story about you in a town; your fame there
  drops until a deed answers it, and the rumour says which deeds would.
- **Nemeses**: rob someone, spare a proud foe or kill a named person's kin, and now and then that
  person swears to surpass you. They vanish to train, the Chronicle hears of them now and then, and
  they come back a realm stronger, at a time they choose. See question 2.
- **Masks and false names**: from Foundation, wear a mask under a name you choose. Deeds done in it
  go to the mask's fame and infamy, not yours, until someone sees through it.

**Built 2026-12-02 (save 152, `systems/renown.ts`, `data/renown.ts`, tests in `engine/renown.test.ts`, page parts in `ui/Renown.tsx`):**

- Rolls are hashes, never the game's random stream (as in Release 2).
- Fame and infamy per land, 0-100, from the deeds people already hear (natures `witness`): a kindness +3
  fame, a foe spared +3, a challenge answered +4, a breakthrough +5, fine work +2; a cruel deed +5
  infamy, a foe broken +3, a bond broken +6. Each day a land's neighbours move a tenth of the way toward
  half of what it holds.
- Fame: Known at 30 (5% off a market), Famed at 60 (10% off, and a hero's request: 15 of a local beast for
  3 kills' worth each of that land's beasts, +6 fame). The larger of fame's price and the realm's
  courtesy price counts, never both. Not on gear, as before.
- Infamy: Feared at 30 (a market charges 10% more where you are more feared than famed); Notorious at 60
  (the teahouse and restaurant shut to you where infamy is above fame; a black stall of 3 raw-goods lots
  a day at 1.5x worth; in the World Below the Ghost Market sets out one lot more, 15% cheaper).
- Rumours: 4% a day, a known rival with a grudge takes up to 15 fame from your most famous land, and names
  two deeds that answer it; either, done anywhere, gives it back.
- Nemeses: a cruel deed 10%, a Proud foe spared 50%; one at a time. Away 20-40 days (heard of once), back
  matched at 0.95 of you, waits 2 hours then strikes on their own. Win: +8 fame. Lose: -30% cultivation
  for 2 hours, nothing taken. Then they are done with you.
- Masks: from Foundation Establishment. Deeds in a mask go to its own fame and infamy; each deed has a 4%
  chance of being seen through, and then half its infamy comes to you and the mask is spent.
- Pages: "Your name in the world" on the Character page (lands, rumour, nemesis fight, mask); "Here you
  are ..." in a town (hero's request, black stall).
- Not built: fame from the ranking, tournaments or saving a town; infamy from demonic arts; a nemesis from
  killing a named person's kin.

## What changes in the save

New: `natures` (traits for each companion, friend and rival, picked once from their data), your own
traits, a won-wholly mark and favours owed per person, hold-back pins, sworn siblings, a circle news
log, fame and infamy per region, rumours, nemeses, masks. One `SAVE_VERSION` bump per release, with
a migration that gives existing people their natures and everyone zero fame.

## Checks

- Unit tests per system, as in stages 58 and 59; pacing over 30-40 seeds after Release 1 (Dao Heart)
  and Release 3 (prices); a Playwright pass on the cards and the Chronicle; the fixture save rebuilt.
- Words checked with the copy check; one palette, no new colours.

## Owner's answers (2026-12-02)

1. Your nature: **picked at creation, then drifts** with your choices over a life.
2. Nemeses: **a fight only**. Losing wounds you for a while, as heaven's hunters do; nothing taken.
3. Deaths: **far people only** (friends' kin, old masters, disciples at the end of their years).
   Never friends, sworn siblings, your Dao companion or beasts.
4. Infamy: **an even trade**. It bars some doors and opens the Ghost Market and black stalls wider.

## Questions as asked

1. **Your own nature**: picked at character creation, or grown from your choices in the first life,
   or both (picked, then drifts)?
2. **Nemeses**: how hard should one hit? A foe who comes back for a fight you can win or lose
   (losing wounds you, as heaven's hunters do), or one who can also take something (stones, a
   disciple's loyalty)?
3. **Deaths in your circle**: who may die of old age or in a fight? Only far people (friends' kin,
   old masters, disciples at the end of their years), or friends and sworn siblings too? Never your
   Dao companion or a beast unless you say.
4. **Infamy**: should the demonic road get as much from infamy as the righteous road gets from fame,
   or should infamy stay mostly a cost?
