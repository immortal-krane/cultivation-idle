# Azure Cloud Foothills and Willowmere: the revised design

*Reviewed by the owner on 2026-12-24, who took all six recommendations of section 2. The rules of Willow Staff Hall are written in code since then (WILLOW-STAFF-HALL-TO-READ.md). When this was reviewed nothing in it was built, and the 51 drafted activities have not been moved into the Steam game. No other land has been started.*

Sections 1 to 5 take about five minutes and hold everything you need to decide. The rest is there to look things up in.

## 1. In short

- **All 51 drafted activities stay.** This plan adds 126 more at the 23 places. 80 of the total can be done again and again.
- **Every keepsake now does something** (section 7), and every promise in the drafts has a real answer (section 8).
- **Seven crafts, each with a teacher:** clay, bees, brewing, bamboo, boats, beasts, the staff. They feed each other. Clay from the pits becomes a jar at the kiln, honey wax seals it, and your wine ages in it at the Tipsy Heron.
- **Buildings answer you.** 17 kinds of building are worked out, and the 14 towns and villages that already stand get a life of their own.
- **Old places open again later.** Most have something that only shows itself at Foundation Establishment, Core Formation or Nascent Soul.
- **Eighteen shared systems carry all of it**, and they then serve the other fourteen lands too.

Three threads tie the places together, and none of them is your main story:

- **How the lake came:** the Camphor, the Roofs Below, Low Water, the Sluice, the Clay Pits.
- **The peak that is gone:** the Eighth Peak's Footing, the sect's scripture tower, the master of Willow Staff Hall.
- **The five tunes:** Whistling Canes, the Crossing, Rain Cup Spring, the drover, the Heron.

## 2. What I need you to decide

**Answered 2026-12-24: all six as recommended.**

1. **Small lasting gains.** You decided earlier that the website and Steam give the same progress. Here, somebody on Steam could earn 14 one-time insights (a tenth of a Dao level each) and a short body lesson each day, and the website could not. *I recommend allowing it, because it is small, and leaving it out of anything ranked.*
2. **Crafts.** Ranks earned from a teacher, or full new professions with levels like Forging? *I recommend ranks. Players have told you there is already too much to keep track of.*
3. **One more save change**, for hives, jars, kilns and the bamboo house. *I recommend one change for all of them, on the website first, after save 171.*
4. **Jade at Cold Pine Hollow.** You asked for jade mining here. You also decided that a land with a mine gets no second one, and Azure has one. *I recommend a jade seam in the open rock of the pool: the same work and the same jade, with no tunnel.*
5. **Your own boat.** *I recommend that it first takes you to any landing, and that rowing and sailing it yourself follows as its own piece. That is the largest single job in this plan.*
6. **What to build first.** *I recommend Willow Staff Hall, finished completely and played by you, before anything else is started. Its buildings exist, and it tests six of the systems at once.*

## 3. Where I did not simply say yes

- **A chest for storage.** Your ring has no limit, so the chest protects things instead.
- **The Camphor and time.** The Dao of Time opens at Earth Immortal. The tree teaches wood until then, and time when you return.
- **Sound as a way to fight.** The flute plays, opens and teaches a little of the Dao of Music. A whole fighting path should be its own decision.
- **Low Water keeps no spiritual secret.** You warned against making everything magical, and this place is strongest as it is. It gets a house rebuilt, karma and people who come back.
- **Withered Bone Gate and Nine Paddle Landing teach no cultivation.** One leads into a realm that does. The other is a place of work.
- **No betting on the boat race.** Betting with Spirit Stones is still undecided.
- **A new bloodline from the lake** is only named as a possibility at the Shrine of the Whisker. It would touch balance, so it waits for you.
- **Four people are more than they seem:** the staff master, the drover, one beggar and one guest at the Kettle. Old Yu, the potter and the jar woman are ordinary, and that is on purpose.

## 4. What is real today

| Label | What it means | How much |
| --- | --- | --- |
| **Works** | You can use it in the Steam game now | Seats, gathering, mining, fishing, ferries, hunts, craft benches, stoves |
| **Written** | Its page is finished and tested in code. Nobody has tried it in the packed game | Markets, doctor, meals, tea and rumours, requests, joining a sect, missions, scriptures, auctions, unions, 35 books, your home as a page |
| **Drafted** | Its words and rules are written for you to read. Not in the game | The 51 activities |
| **Promised** | The drafts say it, and nothing stands behind it | The 14 promises in section 8 |
| **New** | Proposed here for the first time | Point 3 of each place, sections 9 to 11, and most of points 4 to 14 |
| **System** | Shared work that several places need | S1 to S18 in section 6 |

None of the 23 places stands in the world yet. The towns, villages and the sect do.

## 5. What keeps it fair

- **Once a day means a real day** for anything that makes you stronger. For small pay it is the game's walking day of 24 minutes, as in the drafts.
- **One body lesson a day, wherever you take it.** The posts, the cold pool and the washing are three ways to the same lesson, so there is no round to run.
- **One blessing and one meal at a time.** A new one replaces the old.
- **Deliveries use the town board's limit of three a week.** More places to work do not mean more pay.
- **First times are remembered for good.** Insight and scrolls are given once.
- **What you make is worth its materials and a little more.** Pots, honey and wine are for using, giving and showing. None may beat Alchemy or Forging as a way to earn, and I will measure that before anything ships.
- **Nothing is lost by staying away.** Hives fill and wait. Wine gets older. Nobody is angry.

## 6. The shared systems

Everything below is made from these. Each is built once and then used in all sixteen lands. "Game rules" is work I can do and test without Unity. "Unity" is work in the world itself.

|  | System | What exists today | What it needs | Game rules | Unity | Changes the save? |
| --- | --- | --- | --- | --- | --- | --- |
| S1 | Activities that give something real | Activities can pay stones or one ingredient, and leave a name. | One "gives" field: Dao insight, body training, craft experience, karma, a scroll, a recipe, an item, a blessing. The functions for all of these exist in the engine already, and only an activity cannot call them yet. | Small | None | No |
| S2 | Things you can use inside a room | Rooms are furnished, but the furniture is one solid piece. Only stoves and a few desks answer. | Named points in a room: bed, shelf, counter, stove, board, vat, wheel, posts, chest. Each says "I am the shelf at Willow Staff Hall" and the engine answers with a page. | Small | Medium | No |
| S3 | Standing with a village and its people | Fame is counted for a whole land. Nothing is counted for a village. The game can count the days you have spoken with somebody. | Five words and no bar: Stranger, Known face, Welcome, Trusted, One of us. Each step needs different things done, never the same thing many times. | Small | None | No |
| S4 | Learning a craft from somebody | Fourteen professions with levels. No pottery, brewing, bees or bamboo. | Seven teachers. Four ranks: Helper, Apprentice, Hand, Trusted Hand. A rank is three different pieces made, not a number of hours. | Small | Small | No |
| S5 | New goods and recipes | Items, recipes, furniture and food are lists that can grow without new code. | About 30 small goods: clay, jars, bowls, honey, wax, low wine, an antidote, bamboo pieces, furniture. The website must have them first, because it opens the same save. | Small | Small | No, but website first |
| S6 | One blessing at a time | Meals and tea share one place, so they cannot pile up. | A second place of the same kind, for blessings. A new one replaces the old one. All blessings are small and narrow. | Small | None | No |
| S7 | Things left to ripen | The fish pond, the fields and three ageing places at home do this. | One shared "left there" list for hives, jars, kilns and crab pots. A thing fills or ripens, then waits. It never spoils and never asks you to come at a certain time. | Medium | Small | **Yes** |
| S8 | Boats | Ferries that fade from pier to pier. No boat can be steered, and none can be owned. | First: ferries between the lake's landings (that part exists). Then: a small boat to row or sail yourself. | Small | **Large** | No |
| S9 | A bed for the night and a house of your own | A home with 13 rooms exists in the engine and on a Steam page, but does not stand in the world. No bed can be used. | Beds in inns. Your home standing in the world, with furniture you place. One small second house at Whistling Canes. | Medium | **Large** | No for beds, **yes** for the house |
| S10 | Friendly bouts and examinations | Bouts without death exist against rivals and in tournaments. They are told, not played. | One way to start a bout with any person at a set strength. Told at first, fought by hand later. | Small | Later: medium | No |
| S11 | Under the ground and under the water | Four caverns in Azure, none in Willowmere. You can wade to the chest and no deeper. | Small places of three to six rooms with something to work out. "Diving" is a held breath on a stair or a rope, not free swimming. | Small | **Large** | No |
| S12 | What only a trained sense sees | Spiritual sense is a number that grows with your realm and soul. No place asks for it. | A place can ask for it. Below that, you are told something is there and nothing more. That is what makes an old place new at a higher realm. | Small | Small | No |
| S13 | Work from place to place | Town boards post three requests a week. Activities can ask you to carry something. | Deliveries and orders between named places. They use the same weekly limit as the town board, so nothing is paid twice. | Medium | Small | No |
| S14 | Places that change and remember | The save keeps your choices, but nothing in the world looks at them. One script can already swap a closed chest for an open one for good. | Any object can be there or not there by what you did. People have lines that know what you chose. | Small | Medium | No |
| S15 | People who come and go | Three travelling merchants, six kinds of traveller on the road, and a crowd with working hours. | A visitor list for a place: who sits at the inn tonight, who came with the boats. Worked out from the day, so nothing needs saving. | Small | Medium | No |
| S16 | Going unseen | Beasts notice you. People do not. | A few people with eyes, a direction and a lantern. One place needs it here, ten in the whole world. | Small | Medium | No |
| S17 | Playing a tune | Putting things in the right order exists as an activity. A guqin exists as furniture. | Five notes on five keys, on your own flute, anywhere. The world answers in a few places. | Small | Small | No |
| S18 | A beast of your own beside you | One borrowed mount that everybody has. Your own beasts live on a page. | Your own buffalo at the stud, following you and ridden. Later any beast that can carry you. | Small | Medium | No |

## 7. The keepsakes, and what each one does

| Keepsake | What it does from now on | Needs | Kind |
| --- | --- | --- | --- |
| A blue bowl (cracked, thumbprinted or whole) | A piece of furniture for your home, in the look you earned. A meal eaten from it at your own table lasts a little longer. All three are equally good. | S5, S9 | Useful |
| A pot of Old Yu's honey | A real ingredient. Cooked into honeyed rice, or ground into a salve that heals. After that you keep a hive and make your own. | S5, S7 | Renewable |
| A blessing cord | Tie it on before a journey: spring floods do not slow that one road. Then it comes off in the water. Ask for another when you pass. | S6 | Used up, free again |
| A boat at Heronwatch with your name on it | Your own boat on the lake. Until boats can be steered it takes you to any landing, for nothing. | S8 | Permanent |
| One page about water | The first of seven leaves. Each can be read. With all seven you can learn the Flowing River Sutra, a water manual the game already has. | S1, S11 | Knowledge |
| A bamboo flute you made yourself | Play it anywhere. Five tunes are known in the two lands, and each has a place that answers. | S17 | Permanent |
| A basket that came over the wall | Furniture. It holds what you gather: by the door at home it shows the last herbs or fish you brought in. For looks only. | S9 | Decoration |
| A camphor chest | Furniture you can open. What you put in it cannot be sold or thrown out by mistake. See the note below. | S2, S9 | Useful |
| The herbalist's note on antidotes | Teaches a recipe: a cheap antidote that clears poison and nothing else. The Body Tempering Pill, which does it today, stays better. | S1, S5 | Recipe |
| A jar in the Heron's cellar | It ages in the game's own seasons, one season to thirty years. Drink it, or leave it. See The Tipsy Heron. | S7 | Renewable |
| A plain willow staff | A weapon you can hold, no stronger than the plain wooden ones. You need it for the drills, the bouts and the staff forms of the hall. | S5, S10 | Useful |
| A stone cup with no chain | Fill it at any spring you have found. Outside a fight, a drink gives back some of your health. One cup at a time. It cures no wound, so the doctor and the antidote keep their use. | S5 | Useful |
| A goose feather | It turns by itself when somebody is near who is not quite there. It is how you find the other night people of both lands. | S14, S15 | Opens encounters |

**About the chest.** Your Storage Ring has no limit, so a chest that only stores would do nothing. This one protects: what lies in it cannot be sold or thrown out by mistake. The game already has a lock like this for things in the ring, so the save does not change.

## 8. Everything the drafts promised

| Promise | What you really get | Needs |
| --- | --- | --- |
| Insight at the Eighth Peak | A tenth of a Dao level, once, as a landmark gives. Earth or cloud, by the story you believed. | S1 |
| Fewer bee stings | Your first ten stings are counted. After ten the bees know you, and a sting no longer slows your hands. | S1 |
| Blessing for fishing | One hour in which a spirit fish is a quarter more likely: 7.5 in a hundred, not 6. | S6 |
| The lower door and what is behind it | Four rooms under the lake, from Foundation Establishment. See The Roofs Below. | S11, S1 |
| Beast care experience | Work at the stud trains Beast Taming once that profession is open to you. Before that it teaches you the animals, and that is written down. | S1, S4 |
| Body refining experience | The posts, the cold pool and the herb bath. One lesson each real day, wherever you take it. | S1 |
| The staff form | The hall teaches Traveling Monk's Staff, then Bamboo in the Wind. Both arts are in the game already and are hard to find today. | S1, S10 |
| Karma at Low Water | Two points when the marks are home, three more when a house stands again. Once each. | S1 |
| Living at Whistling Canes | A small bamboo house, by the vote of the village. | S9, S3 |
| Borrowing or owning a boat | Borrow at Known face. Own one when you have built it. | S8, S3 |
| Wine that ages | Five ages, from a season to thirty years. | S7 |
| Lasting relationships | Five steps with each village and with about 20 people, kept in the save. | S3, S14 |
| Village reputation | The same five steps. People say it. No number is shown. | S3 |
| Uses for what you make | See the table of keepsakes and the crafts. | S4, S5 |

## 9. The crafts of the two lands

Learned from a person, in four ranks: Helper, Apprentice, Hand, Trusted Hand. **A rank is three different pieces, never thirty of the same.** Each counts for a profession the game already has, so no new bars appear.

| Craft | Teacher | You work with | You can make or do | Counts for |
| --- | --- | --- | --- | --- |
| Clay | The potter and her husband, Blue Bowl Kiln | Clay from the pits, ash, fire | Bowls and cups for a home, medicine jars, wine jars, roof tiles | Forging |
| Bees | Old Yu, Yu's Bee Cliff | Hives, and flowers you choose | Three honeys, wax, salve, seals for jars | Spirit Cuisine |
| Brewing | The brewer, The Tipsy Heron | Rice, water, honey, plums, a jar | Low wines that age, vinegar for cooking | Spirit Cuisine |
| Bamboo | The flute maker and the weavers, Whistling Canes | Canes, reed, thread | Flute, mats, screens, baskets, a bamboo bed | Woodcutting |
| Boats and nets | The boat builder and the net mender, Heronwatch | Planks, rope, pitch | Your boat and its three changes, nets, crab pots | Fishing |
| Beasts in the hand | The breeder, Hoofmarsh Stud | Feed, time, patience | A buffalo that is yours, calmer beasts | Beast Taming |
| The staff | The master, Willow Staff Hall | The posts | Two staff arts, six ranks, pupils of your own | Body training |

## 10. What each kind of building lets you do

This answers your nine questions for every kind of building that stands in either land. I read the build lists of both lands (1,470 buildings you can enter). I did not walk through them.

### Herb shop and pharmacy

- **Where:** Herb shops and herb stalls in Cloudrest, Merchant town and Willowmere town.
- **Who is there:** The keeper, and a helper in the larger ones.
- **With them:** Buy and sell herbs and pills. Have wounds, poison or a fever seen to. Ask what a leaf is and where it grows. Hand in a leaf she is short of.
- **By yourself:** Look through the drawers. From Trusted: use the small furnace in the back for your own remedies.
- **Things to use:** Counter, drawers, scales, back-room furnace.
- **To learn or discover:** What grows in which land, from the game's own data, so the answer is never wrong. The antidote, if you bring the herbalist's note.
- **Why come back:** Different herbs run short each week. The furnace is there when you travel.
- **Today:** Buying, selling, the doctor and asking are written. The room exists. Drawers and furnace are new.

### Shop: cloth, pots, mixed goods

- **Where:** About 250 in Cloudrest, some in Merchant town and Willowmere town.
- **Who is there:** One keeper each.
- **With them:** Buy, sell, order one thing to be ready next week.
- **By yourself:** Browse the shelves: what is on them is what is for sale.
- **Things to use:** Counter, shelves, back room.
- **To learn or discover:** What the town pays more for this week, and why.
- **Why come back:** The shelf changes weekly. A pot with your mark may be standing on it.
- **Today:** The market is written. All shops of one town must be shelves of one market, or prices could be played against each other.

### Market stall

- **Where:** 199 in Cloudrest, about 32 in Willowmere town, a few in larger villages.
- **Who is there:** One keeper each.
- **With them:** Buy, sell, ask, haggle never: prices are the game's.
- **By yourself:** Look.
- **Things to use:** The goods.
- **To learn or discover:** One stall in ten has a story for its keeper.
- **Why come back:** Morning and evening stalls differ.
- **Today:** Written. Twelve trades already look different.

### Smithy and workshop

- **Where:** 94 craft plots in Cloudrest, workshops in Azure Cloud Sect.
- **Who is there:** Smith, dyer, joiner, lantern maker, paper maker.
- **With them:** Buy and sell gear. Watch, and be told what ore it was. Joiner: furniture for your home.
- **By yourself:** Forge at the anvil, for the same materials as anywhere.
- **Things to use:** Anvil, bench, dye vats, glue pot.
- **To learn or discover:** Which ore lies in which land.
- **Why come back:** Your own work, in a place with other people working beside you.
- **Today:** Forging works outdoors at the sect. An anvil inside a town smithy is new.

### Inn

- **Where:** 13 in Cloudrest counting the teahouse, the Halfway Kettle, Two Lantern Crossing, the Tipsy Heron.
- **Who is there:** Keeper, cook, tonight's guests.
- **With them:** A meal, a room, news, a seat beside a stranger.
- **By yourself:** Cook at the stove (works today), sleep, wash, read the guest book.
- **Things to use:** Bed, stove, tables, guest book.
- **To learn or discover:** True news about the land you are in. Guests who turn up again elsewhere.
- **Why come back:** Other guests each evening. Your things are where you left them.
- **Today:** The stove works. Meals are written for restaurants. Beds and guests are new.

### Teahouse

- **Where:** One, in Cloudrest.
- **Who is there:** Tea master, storyteller, regulars.
- **With them:** Tea before you sit to cultivate. One rumour a day. Talk of ghosts and hidden markets.
- **By yourself:** Sit upstairs. Play a tune if you have a flute.
- **Things to use:** Tea table, stage.
- **To learn or discover:** Rumours point to real places on your map.
- **Why come back:** A new rumour each day. The regulars argue on.
- **Today:** Written, with rumours. Willowmere has none, so its rumours are told at the Heron and the Crossing.

### Auction house

- **Where:** One, in Cloudrest.
- **Who is there:** Auctioneer, porters, bidders.
- **With them:** Bid, sell, ask about a lot.
- **By yourself:** Walk the viewing room before the sale. Sit in the gallery.
- **Things to use:** Rostrum, catalogue, boxes.
- **To learn or discover:** Who else wants the thing, by how they sit.
- **Why come back:** New lots on the hall's day.
- **Today:** Bidding is written. The catalogue on its table is new.

### Government hall and barracks

- **Where:** 10 plots of office and 18 of the watch in Cloudrest.
- **Who is there:** Clerk, magistrate, captain.
- **With them:** Three requests a week. The town's danger, its beasts, your name in this land. Stand with the watch in a siege.
- **By yourself:** Read the board. Look up old notices in the record room.
- **Things to use:** Board, map table, record shelves.
- **To learn or discover:** Old notices tell of things that are now ruins you can visit.
- **Why come back:** New requests each week.
- **Today:** Requests and the watch are written, asked from a guard. The board itself has no prompt yet.

### Cultivators' halls

- **Where:** 9 in Cloudrest.
- **Who is there:** Union clerks, elders, students of six crafts.
- **With them:** Join a craft union, sit its examination, buy from its shelf.
- **By yourself:** Work at the hall's benches. Watch an examination.
- **Things to use:** Benches, examination table, shelf.
- **To learn or discover:** What each craft is good for, before you spend anything on it.
- **Why come back:** Examinations each year. The shelf changes with your rank.
- **Today:** Written, asked from a scholar. The benches are new.

### Halls called arenas

- **Where:** 10 in Cloudrest.
- **Who is there:** A herald, fighters.
- **With them:** A friendly bout. Watch two others, and see what each used.
- **By yourself:** Strike the posts.
- **Things to use:** Ring, posts, ranking board.
- **To learn or discover:** Learn a style by watching it before you meet it.
- **Why come back:** Different fighters each week.
- **Today:** Nothing works there today. It needs the bouts (S10).

### Shrine and temple

- **Where:** A wayside shrine in most villages, the pagoda on the lake.
- **Who is there:** A monk or an old woman with a key.
- **With them:** Festival rites on their days. A blessing before a journey, one at a time.
- **By yourself:** Light incense, sit, read the wall.
- **Things to use:** Bowl, bell, cushion, desk.
- **To learn or discover:** Who the shrine is for. In five villages it is somebody you can find out more about.
- **Why come back:** Festival days. A blessing when you set out.
- **Today:** Rites are written. Blessings are new (S6).

### Library and scripture tower

- **Where:** Two towers in Azure Cloud Sect, the book room at Willow Staff Hall.
- **Who is there:** Keeper of the books.
- **With them:** Ask for a book on a matter. Ask to go up a floor. Bring back what others kept too long.
- **By yourself:** Browse, take down, read, and mark a page. Study a technique at a desk. Copy an art you have perfected into a slip.
- **Things to use:** Shelves, desks, stairs with a rope across.
- **To learn or discover:** 35 books are written. The sect's 140 scriptures open floor by floor, by rank.
- **Why come back:** A higher rank, a new floor. Books that mention places you have since been to.
- **Today:** Books are read from a menu today. Taking them from the shelf that holds them is new (S2).

### Sect halls

- **Where:** 82 buildings of Azure Cloud Sect: 41 dormitories, missions, treasury, lectures, infirmary, armoury, talismans, pills, refectory, study.
- **Who is there:** Elders, disciples, a cook, a physician.
- **With them:** Missions, rank, stipend, treasury, wounds, advice, bouts between disciples.
- **By yourself:** Craft at every bench, eat, sleep in a bed that is yours, sit in the meditation halls.
- **Things to use:** Bench, bed, bowl, stove, mission board, weapon rack.
- **To learn or discover:** A lecture each real day: a page read aloud, no gain. Who sleeps in the next bed.
- **Why come back:** Weekly missions, and a room-mate with a life of their own.
- **Today:** Missions, rank, treasury, scriptures and tournaments are written. Benches work outside. Your own bed is new.

### Private home

- **Where:** About 131 homes and 80 noble courts in Cloudrest, and most of every village.
- **Who is there:** A family. They have hours: out by day, at supper, asleep..
- **With them:** Knock. A stranger gets a sentence at the door. A known face is asked in. Welcome, you are given tea. Trusted, a bed.
- **By yourself:** Nothing in a stranger's house. No taking things: a chest in a home is shut, and says so.
- **Things to use:** Table, stove, altar, loom, bed, by leave.
- **To learn or discover:** One home in twelve has a small story. The rest have a family, a supper and something they are worried about this season.
- **Why come back:** The family changes: a child grows, a wall is painted, a grandmother is gone.
- **Today:** You can walk in today and nobody says a word. Talking indoors is new (S3, S14).

### Farmhouse, yard and field

- **Where:** All villages, 23 farmsteads, 77 fields and orchards in Azure.
- **Who is there:** A farmer and family.
- **With them:** Buy seed. Ask what does well here. Lend a hand at sowing and harvest, for a meal.
- **By yourself:** Feed hens, draw water, sit on the wall.
- **Things to use:** Gate, well, trough, scarecrow.
- **To learn or discover:** What grows best in which season.
- **Why come back:** Seasons: four jobs a year, each a few minutes.
- **Today:** Fields are scenery but for your own beds. Seed and talk are new.

### Barn, shed, mill, granary

- **Where:** Barns and sheds in all villages, ten granaries in Azure, the mills in Willowmere.
- **Who is there:** A hand at work, a miller.
- **With them:** Carry sacks. The miller grinds rice to flour for your cooking.
- **By yourself:** Look. Climb to the loft.
- **Things to use:** Millstone, sacks, ladder.
- **To learn or discover:** Wild bees in one. A boat under straw in another. A cat in most.
- **Why come back:** Flour, and the cat.
- **Today:** Mills open. Barns and sheds have no inside in the kit, and need one.

### Caverns

- **Where:** Spring Cave, Wolf's Den, Hermit's Cave and the mine, all in Azure.
- **Who is there:** The hermit, if he is in.
- **With them:** Talk with the hermit about the mat. Ask the miners what they heard.
- **By yourself:** Sit and cultivate, hunt, mine.
- **Things to use:** The mat, the spring, ore.
- **To learn or discover:** With a trained sense: the spring goes further back than the cave does (S12).
- **Why come back:** Ore and hunts as today.
- **Today:** Seats, ore and hunts work.

**Houses in numbers.** In a village of 20 houses, about three families are people you get to know, four houses hold a trade, and one has a small secret. The rest are homes with somebody in them. I would not go further: a village where every door hides something stops being a village.

## 11. The settlements that already stand

None of these have activities of their own yet. Services marked "written" elsewhere in this plan reach the towns through the people who stand there. All of the rest is **new**.

### Cloudrest City

*Azure Cloud Foothills. 642 buildings, 641 you can enter.* The large one: every service of the land is here, and it can already hold most of what a new player needs.

- **First time:** Five short walks, one for each trade quarter, given by people and not by a list. The city from above: ask a watchman for the tower.
- **Again and again:** Weekly requests, auction days, union examinations, the teahouse's rumour, an evening market with other stalls than the morning.
- **By yourself:** Forge, cook, brew medicine, read notices, strike posts, sit in the gardens.
- **People:** About 12 to know by name: herbalist, smith, joiner, clerk, captain, tea master, storyteller, auctioneer, a union elder, a beggar who used to be a cultivator, two children. Standing is kept for each of the four quarters, not for the city.
- **Growing:** The six unions. The first orders for your pots, wine and furniture come from here.
- **At a higher realm:** Foundation Establishment: one of the ten arches over the city streets is older than the city, and hums. Core Formation: the beggar asks you what it was like. Not every beggar. This one.
- **Yours for good:** The herbalist's furnace, a table of your own at the teahouse, a shelf for your goods at the joiner's.

### Azure Cloud Sect

*Azure Cloud Foothills. 82 buildings, all of which you can enter.* The one full sect. Joining, missions, rank, treasury, scriptures and tournaments have pages.

- **First time:** Being shown your bed. The bell and what each stroke means. The door you may not open yet.
- **Again and again:** Missions, bouts, tournaments, a chore with your room-mate.
- **By yourself:** All benches, the scripture tower, the meditation halls, the kitchen, your own bed.
- **People:** Your room-mate, one rival, the cook, the sweeper, the librarian, one elder for each hall.
- **Growing:** The nine ranks as they are. At each rank one more door in the sect opens, and you see it open.
- **At a higher realm:** The torn roll of the eighth peak. From Core Formation: the old spur at night. The sect does not talk about it.
- **Yours for good:** Rank, your bed, floors of the tower.

### Riverside town

*Azure Cloud Foothills. 42 buildings.* Fishing, a landing and five boats.

- **First time:** The smoke house. The boat that has not moved in years.
- **Again and again:** Fish market at dawn. Salt fish carried to the Kettle.
- **By yourself:** Fish the Azure River, smoke your catch, mend a net.
- **People:** A fishwife who weighs honestly and says so, the man of the unmoved boat, a boy who wants to go to Heronwatch.
- **Growing:** The first place that teaches fishing: what bites when. Nets to Heronwatch's rank of Helper.
- **At a higher realm:** Core Formation: the river sounds hollow under the old boat.
- **Yours for good:** The boy goes to Heronwatch if you take him, and lives there from then on.

### Merchant town

*Azure Cloud Foothills. 39 buildings.* The crossroads between city, mountain and Red Dust.

- **First time:** The weighing house, and why it has two sets of weights.
- **Again and again:** Caravans: a different one each week. Deliveries to five places.
- **By yourself:** The delivery board, the stables, a cook fire.
- **People:** A caravan master who has been everywhere, his guard who has not enjoyed it, the weigher.
- **Growing:** A good name as a carrier. It opens better freight, never more of it.
- **At a higher realm:** Foundation Establishment: a crate for the Withered Bone Gate, thirty years late.
- **Yours for good:** A place on any caravan as a passenger.

### Farming village

*Azure Cloud Foothills. 28 buildings.* Fields, a bridge and a shrine at its heart.

- **First time:** The shrine is for an ox. It was a very good ox.
- **Again and again:** Sowing, watering, harvest, threshing: one job in each season.
- **By yourself:** Field work, the well, the shrine.
- **People:** The headwoman, two families who share a wall and a quarrel, an old man who tells the weather by his knee.
- **Growing:** The first lessons for Farming before it opens at Foundation Establishment.
- **At a higher realm:** Nothing hidden. A good village.
- **Yours for good:** Seed at a neighbour's price. A place at the harvest table.

### Hunter village

*Azure Cloud Foothills. 22 buildings.* At the edge of the spire forest.

- **First time:** The wall of skulls, and the one hung lower than the others.
- **Again and again:** A track to read each day: what passed, how long ago, was it hurt. Follow it, or leave it.
- **By yourself:** Read tracks, set out at dusk, cure hides on the racks.
- **People:** The best hunter, who is losing her sight, her daughter, and a man with one story.
- **Growing:** Reading tracks: with each of six beasts you learn, you see it before it sees you, in these two lands.
- **At a higher realm:** Core Formation: a track that starts in the middle of a clearing.
- **Yours for good:** The six tracks.

### Mountain village

*Azure Cloud Foothills. 22 buildings, an earth wall with three gatehouses.* At the foot of the sect's road. Every disciple comes through.

- **First time:** The inn wall, where disciples who failed the entry wrote their names. Two are elders today.
- **Again and again:** Carry supplies up. Talk to whoever is going up for the first time.
- **By yourself:** Gate watch at night, the bell, the stove.
- **People:** A girl who has failed the entry twice, her father who hopes she fails again, the gate sergeant.
- **Growing:** Your word on how to breathe on the climb. In a year she tries again, and it matters what you said.
- **At a higher realm:** Foundation Establishment: the wall was built to keep something in the mountain, not out of the village. It has long gone.
- **Yours for good:** She is in the sect, or runs the inn. Both are good lives.

### Mining hamlet

*Azure Cloud Foothills. 13 buildings, beside the land's mine.* Miners, ore and dust.

- **First time:** The canary cage with a spirit moth in it.
- **Again and again:** A shift with the crew: listen for the wall that sounds wrong.
- **By yourself:** Mining, as today.
- **People:** The foreman, a cook, twins who disagree about luck.
- **Growing:** Mining. What each ore sounds like.
- **At a higher realm:** Core Formation: the deepest wall, which has been warm since last winter.
- **Yours for good:** Your own lamp on the hook.

### Willowmere town

*Willowmere. 281 buildings, about 32 stalls.* Canals and bridges, a market, no inn, no teahouse and no restaurant. **The largest gap in either land.**

- **First time:** The town by water: three canals and a lock. Which bridge is haunted (none, but it squeaks).
- **Again and again:** Weekly requests, a market that floats on the seventh day, orders for tiles, mats and jars from five villages.
- **By yourself:** Fish the canals, the reading room of the elders' hall, a public kitchen.
- **People:** Eight by name: two elders, tile maker, boat woman, lock keeper, herbalist, a teacher, the bun seller.
- **Growing:** What you make in the lake villages is sold and seen here.
- **At a higher realm:** Foundation Establishment: the elders' hall holds the other half of the dyke's papers.
- **Yours for good:** The boat woman takes you anywhere. How the elders treat you after the log.

### Reed Landing

*Willowmere. 34 buildings, 5 boats.* The fishing village on the shore, facing the Roofs Below.

- **First time:** Why every window on the lake side has a lamp.
- **Again and again:** Reed cutting in autumn, eel traps, ferry to the landings.
- **By yourself:** Fish, cut reed for mats, light a window lamp.
- **People:** The granddaughter who lights the lamp, one family of Low Water, an eel woman.
- **Growing:** Reed for the weavers. A second place to learn nets.
- **At a higher realm:** As the Roofs Below.
- **Yours for good:** A lamp in a window that is yours to light.

### Paddyford

*Willowmere. 31 buildings.* Rice country, a ford, a shrine.

- **First time:** Ploughing: you, a buffalo, and a line that will not be straight.
- **Again and again:** Planting and harvest. Night watch with the pupils of Willow Staff Hall.
- **By yourself:** The ford, the paddies, the shrine.
- **People:** The three children who ride the shy buffalo, one family of Low Water, a healer.
- **Growing:** Farming's first lessons in water fields.
- **At a higher realm:** Nothing hidden.
- **Yours for good:** Your straight furrow. They show it to visitors.

### Dyke End

*Willowmere. 22 buildings.* Below the old dyke, on the road to Soul Valley.

- **First time:** Everybody here knows exactly how high the water stands.
- **Again and again:** Mend a stretch of dyke after rain. Rice carried to the Heron.
- **By yourself:** Walk the dyke, read the water marks.
- **People:** The warden's sister, the family with the bride's other shoe, a tight-lipped old man.
- **Growing:** The dyke's upkeep, a few minutes in spring.
- **At a higher realm:** What the old man says after the log is read.
- **Yours for good:** A spade with your name.

### Millrace

*Willowmere. 20 buildings and the mills.* Where the river drops seven metres.

- **First time:** Start a mill: gate, wheel, stone, in that order.
- **Again and again:** Grind rice to flour. Unblock the race after a storm.
- **By yourself:** The mill, once the miller trusts you with it.
- **People:** The miller, who is deaf from it, and his wife, who does the talking.
- **Growing:** Flour for cooking. Bamboo pipes from Whistling Canes.
- **At a higher realm:** Wild bees in the third mill.
- **Yours for good:** The key.

### Goosewater

*Willowmere. 20 buildings.* Goose and duck country, with a shrine.

- **First time:** Being bitten by the sixtieth goose.
- **Again and again:** Bring the flock in at evening.
- **By yourself:** Feathers, eggs, a wall to sit on.
- **People:** The drover's daughter, one family of Low Water, a boy who names each goose.
- **Growing:** The first lesson in moving animals without shouting.
- **At a higher realm:** The gate at night.
- **Yours for good:** What you said there.

**While you are away:** fields, hives, jars, kilns and pots go on by themselves in all of these. Nothing spoils, and nothing scolds you for being late.

## 12. The 23 new places

The same 15 points for each. **Drafted** means its words are written and it can be tested in code, not in the game. Everything under point 3 is **new**.

## Azure Cloud Foothills

### 1. The Eighth Peak's Footing

1. **Buildings.** Planned: 12 × stone posts, guard hut, stump of a stair. The guard hut opens and has one room. Nothing of it stands in the game yet.
2. **Existing activities (drafted).**
   - *Three stories of the eighth peak* (once)
   - *The stairs that are not there* (once)
3. **More to do (new).**
   - **The cut line** (once): In the sect's scripture tower, ask for the roll with the missing line. Rub charcoal over the page beneath and the pressed letters come up: half a sentence, "given to the keeping of".
   - **Which posts are awake** (once): With a trained sense, three of the twelve posts hum and nine are only posts. Mark the three. (S12, Foundation Establishment)
   - **Turn the ring** (once): The posts are formation flags. Turn the three in the order the three stories give. While you hold it, the outline of a mountain stands in the air. (S12, Core Formation)
   - **Ten minutes inside** (over several visits): Three rooms that last as long as you hold the ring: a hall with the lamps just out, a kitchen still warm, a wall of names with one space left empty. (S11)
   - **The night guard's version** (repeatable): He tells your own story back to you, a little changed each time. After four visits he has made it better than yours. (S14)
4. **People.** Two guards and a night guard. At Trusted (S3) the night guard says what he has been paid not to say: nobody ever told him either. The sweeper, librarian and cook in the sect each get two more answers after you have turned the ring.
5. **By yourself.** Climb the stair stumps, sit on the last one, walk the ring, read the twelve posts.
6. **Things to use.** The posts, the stump stairs, the guard's stove (sit and warm your hands), the roll in the scripture tower (S2).
7. **Cultivation.** Once: a tenth of a Dao level, earth or cloud, by the story you told (S1). The last step is a seat for ordinary cultivation.
8. **Professions.** Formations: anyone who can lay an array sees in the ring how a very old one was made, and that is written in "What you know". No recipe.
9. **Repeatable.** The night guard's version.
10. **Rewards and what they do.** Inside the ring: one scroll of your choice from the lowest shelf of the sect's own library, the shelf any new disciple may use. So it saves time and is not a new power (S1).
11. **For good.** The ring stays readable to you. Your name stands in the empty space on the wall, in this life and the next.
12. **Why come back.** Two realms' worth of secrets, and a guard who improves your story. Two or three visits in a life, not a daily one.
13. **At a higher realm.** Nascent Soul: the ring can be held long enough to see the view from the peak's top. It is not the view from here. The place never says why the peak went. I do not know your main story, so that stays yours.
14. **Connected to.** The sect's scripture tower and old spur. The master of Willow Staff Hall once stood guard here, and lost his place over it.
15. **Systems needed.** S1 activities that give something real; S2 things you can use inside a room; S3 standing with a village and its people; S11 under the ground and under the water; S12 what only a trained sense sees; S14 places that change and remember.

### 2. Cold Pine Hollow

1. **Buildings.** Planned: small farmhouse, shed, watch tower. The vein-keeper's hut has rooms. The sorting shed gets a bench by its open side. Nothing of it stands in the game yet.
2. **Existing activities (drafted).**
   - *Clear the cold pool* (repeatable; one Spirit Jade)
   - Planned here, and working elsewhere in the game: a seat to cultivate, gathering.
   - Planned here, page written but not tried in the game: the spirit vein page.
3. **More to do (new).**
   - **Jade from the seam** (goes on by itself): Where the green line shows in the pool's stone wall you can cut Spirit Jade. It is the game's own work at its own level (Mining 16), at one more spot. No tunnel, no new mine.
   - **The sorter's tray** (repeatable): Ten pieces held up to the light, three of them flawed. The signs change. After ten trays you see a flaw at once, and that helps when you buy rough stones at a market.
   - **Three cuts** (over several visits): The sorter teaches a bead, a plate and a pendant, one a visit. The third is yours to give to somebody: people you befriend like jade.
   - **Stand in the cold** (repeatable): To the ankle, the waist, the neck. Count your breath and step out before your hands stop closing. The day's body lesson. (S1)
   - **Follow the green line** (over several visits): The vein comes up in two other places: a frozen well by the Willowmere road and the roots of the oldest pine. Find both. (S12, Foundation Establishment)
4. **People.** Three disciples on watch, who are bored and honest about it. The sorter, who can be befriended. The cook, who trades hot soup for pine nuts.
5. **By yourself.** Rake the pool, cut jade, stand in the water, sit by the vein.
6. **Things to use.** Rake, tray, cutting bench, the pool's three steps, the watch platform and its bell (S2).
7. **Cultivation.** The cold pool trains the body, within the one lesson a day. First time to the neck: a tenth of a level in stone. A quiet seat, no better than others until the vein is yours.
8. **Professions.** Mining for the seam. Jade cutting feeds Forging. The sorter buys jade at the market's price and sells plates cut to size.
9. **Repeatable.** Clear the cold pool, Jade from the seam, The sorter's tray, Stand in the cold.
10. **Rewards and what they do.** Spirit Jade as today. A jade pendant is a gift that anybody who likes jade is glad of. Beads go into bamboo and thread work.
11. **For good.** You know good jade from bad. The keepers let you in at night.
12. **Why come back.** Jade when you need it, the pool when you want the day's lesson in the cold.
13. **At a higher realm.** The game already lets your own sect take this vein. That stays on its page for now. Later the assault happens here, and if you hold it, your colours hang on the huts (S14).
14. **Connected to.** Jade plates go to the Halfway Kettle's traders. The well by the road shares its water with Rain Cup Spring's story.
15. **Systems needed.** S1 activities that give something real; S2 things you can use inside a room; S12 what only a trained sense sees; S14 places that change and remember.

### 3. The Halfway Kettle

1. **Buildings.** Planned: inn (a long farmhouse), barn, shed, notice board, 9 × traders' tents, 2 × outdoor stove. The inn opens (two layouts exist). It needs a guest wing for the 14 rooms the words promise. The barn becomes a stable you can walk into. Nothing of it stands in the game yet.
2. **Existing activities (drafted).**
   - *A parcel for the road* (repeatable; 8 stones)
   - *A bed at the Kettle* (repeatable)
   - Planned here, and working elsewhere in the game: cooking at the stove.
   - Planned here, page written but not tried in the game: meals, market, a travelling merchant, requests.
3. **More to do (new).**
   - **A room of your own** (repeatable): The drafted bed becomes a real room. You wake in the morning with your wounds as healed as that time heals them. One room at the back has a door that shuts, for cultivating without being spoken to. (S9)
   - **The board in the yard** (repeatable): Three pieces of road work a week: a jar to Yu, a letter to the farming village, nails to the first arch of Red Dust. (S13)
   - **Nine tents** (repeatable): The traders' ring is a different nine each week. Usually cloth, pans and salt. Sometimes one tent worth walking for: cut jade, a caged spirit bee queen, a book with its cover missing. (S15)
   - **The long table** (repeatable): In the evening, choose whom to sit beside: one of three travellers. One has a true piece of news about these two lands, one wants something, one wants a bout. (S15, S10)
   - **The night she was ill** (over several visits): Keep the inn for one evening. Six guests, four beds, one goat. Who sleeps where? They come back later, and they remember.
   - **The kettle** (over several visits): Three carters tell why the innkeeper is angry about a kettle. The three stories fit together. Her eldest son is in Red Dust and has it.
4. **People.** The innkeeper, two of her three sons, the porters, and each week's guests. Known face: she keeps your bowl. Trusted: a room is always free. One of us: you may pour your own.
5. **By yourself.** Cook at the yard stoves, read the board, stable a mount, sit by the fire, wash at the wash house.
6. **Things to use.** Beds, stoves (these work today), the board, the counter, the stable, the guest book, where you find names from other places (S2).
7. **Cultivation.** A cultivation room, with no bonus. Now and then a wandering cultivator passes who will talk about the road, or trade one blow.
8. **Professions.** Cooking at the stove. Her recipe for road rice, once you have cooked for the house (S5).
9. **Repeatable.** A parcel for the road, A bed at the Kettle, A room of your own, The board in the yard, Nine tents, The long table.
10. **Rewards and what they do.** Meals as in the restaurants. Road rice is a cheap meal that lasts longer than others and does nothing more.
11. **For good.** A free room at Trusted. Her road rice. The way her son went is marked on your map.
12. **Why come back.** Other guests, other tents and other road work each week. It is on the way to everything.
13. **At a higher realm.** Core Formation: a guest who does not eat, drink or sleep, and pays every time with the same coin. Nascent Soul: he asks you why you still take a room.
14. **Connected to.** Yu's honey, the kiln's bowls, the hollow's jade and Red Dust all pass here. It is the crossroads of the first land.
15. **Systems needed.** S2 things you can use inside a room; S5 new goods and recipes; S9 a bed for the night and a house of your own; S10 friendly bouts and examinations; S13 work from place to place; S15 people who come and go.

### 4. The Blue Bowl Kiln

1. **Buildings.** Planned: house, 2 × shed, cart of pots. Needs the climbing kiln (a new model). The house opens. The two throwing sheds get a wheel and a glazing bench under their roofs. Nothing of it stands in the game yet.
2. **Existing activities (drafted).**
   - *A bowl of your own* (once; keepsake: a blue bowl, by how it was fired)
   - Planned here, and working elsewhere in the game: a seat to cultivate.
3. **More to do (new).**
   - **Throw, glaze, fire** (left to ripen): Your own work at any time: choose clay, a shape and a glaze, and stack it. The kiln burns and cools on its own and then waits for you. You choose again when to open. (S7, S4)
   - **Glazing without looking** (repeatable): Her husband puts a bowl in your hands with the light out. Feel which of four glazes is on it. He is never wrong. You will be.
   - **An order for three** (repeatable): Somebody wants cups: a teahouse in Cloudrest, the Heron, a monk. Each says what they want badly, and you work out what they mean. (S13)
   - **The shelf of spoiled things** (once): Forty years of accidents, and each has a story. One was not made by her: a shard blue all the way through.
   - **Clay that is awake** (over several visits): The blue shard is spirit clay. It comes from the deepest layer at the pits. It can be fired only through a whole night with your own qi in the fire. (S12, Core Formation)
   - **The apprentice** (over several visits): He is not lazy. He is afraid of the fire, and has told nobody. Sit up with him.
4. **People.** The potter, her husband, the apprentice. The craft's four ranks are hers to give. She has no idea that some of her clay is spirit clay.
5. **By yourself.** Use the wheel, the glazing bench and one chamber of the kiln, from Apprentice on.
6. **Things to use.** Wheel, treading pit, glaze jars, kiln door, the spoiled shelf (S2).
7. **Cultivation.** The first whole night with the fire: a tenth of a level in fire. Later, holding the fire steady with your own qi is a small test of control, with no gain beyond the pot.
8. **Professions.** The home of the clay craft. Pieces: bowl, cup, medicine jar, wine jar, tile, vase. Trains Forging once that is open.
9. **Repeatable.** Throw, glaze, fire, Glazing without looking, An order for three.
10. **Rewards and what they do.** Bowls, cups and vases are furniture. A medicine jar is needed for salve and antidote. A wine jar holds what you brew. Extra pieces sell for a few stones.
11. **For good.** Your mark, pressed into every pot you make. Your own chamber in the kiln.
12. **Why come back.** A firing that is done, an order that came in, a shape you have not tried.
13. **At a higher realm.** Core Formation: spirit clay. A jar made of it keeps wine better, so it reaches each age in half the time. One jar for each firing, and the clay is rare.
14. **Connected to.** Clay from the Goose-Blue Pits. Jars to the Tipsy Heron and to Yu. Cups on the tables of Cloudrest's teahouse, with your mark on them.
15. **Systems needed.** S2 things you can use inside a room; S4 learning a craft from somebody; S7 things left to ripen; S12 what only a trained sense sees; S13 work from place to place. To make: a climbing kiln, 30 m.

### 5. The Withered Bone Gate

1. **Buildings.** Planned: gate of ribs, blank stone, tent. Enough as planned: rib, stone, tent. A second tent for the hour before it opens. Nothing of it stands in the game yet.
2. **Existing activities (drafted).**
   - Nothing is drafted here.
   - Planned here, page written but not tried in the game: the secret realm page.
3. **More to do (new).**
   - **Who else is going** (repeatable): In the hour before it opens, three beginners wait. Give one of them your advice. Afterwards that one tells you whether it was any good. (S15)
   - **The tent that sells what you forgot** (repeatable): Healing pills, a torch, and a rope that nobody has ever needed. The market's prices, one hour out of six. (S15)
   - **Compare notes** (repeatable): After a run, tell the list-keepers what you met. The stone keeps the count: what waits inside, and how often each thing was seen, by you and the others.
   - **Names on the rib** (once): Everybody who came out has cut a name. Find the oldest, the smallest, and the one that was cut from the inside.
4. **People.** Two disciples with a list and strong feelings about the list. The beginners change. A pupil from Willow Staff Hall is often among them.
5. **By yourself.** Read the seal, read the counts, cut your name after your first run, wait on the bench.
6. **Things to use.** Seal stone, name rib, the list, both tents (S2).
7. **Cultivation.** Only the secret realm's own. Its rules, floors and rewards do not change.
8. **Professions.** None here, on purpose.
9. **Repeatable.** Who else is going, The tent that sells what you forgot, Compare notes.
10. **Rewards and what they do.** What the realm gives today. The counts are knowledge that helps you choose what to bring.
11. **For good.** Your name on the rib, with the date and the floor you reached.
12. **Why come back.** The secret realm, as often as it opens and you still fit through the seal.
13. **At a higher realm.** The seal turns stronger people away, and that stays. From Foundation Establishment you may be asked to keep the list for an opening: choose which of three may go in first, and see what comes of it.
14. **Connected to.** Willow Staff Hall trains for it. Pills from Cloudrest. The entrance today is a page in your own menu, and it will also open here.
15. **Systems needed.** S2 things you can use inside a room; S15 people who come and go.

### 6. Yu's Bee Cliff

1. **Buildings.** Planned: house, shed. Hives on the bank can use the website's hives. Hives in the rock face are a new model. The honey shed gets a press and a shelf. Nothing of it stands in the game yet.
2. **Existing activities (drafted).**
   - *Smoke the hives* (once)
   - *Follow the scout* (once; keepsake: a pot of Old Yu’s honey)
   - Planned here, and working elsewhere in the game: gathering.
3. **More to do (new).**
   - **A hive of your own** (left to ripen): After the queen is home, one hive is yours. It fills in about six hours, and then waits. (S7)
   - **Which flowers** (repeatable): Move your hive: by the grass it makes pale honey, by the lotus clear honey, under the pines dark honey. Three honeys, three uses. (S4)
   - **Press, strain, seal** (repeatable): Work the press by hand. Wax comes off too, and becomes seals for jars, polish, or candles.
   - **Wild colonies** (over several visits): Four wild swarms live in the two lands: in a mill, in a bell, in a skull on the marsh road, and under the eaves of somebody who has not noticed. Find them by watching which way a loaded bee flies.
   - **The bees that fly at night** (over several visits): One of the four is not quite an ordinary swarm. It flies only in the dark, and what it gathers is not from flowers. (S12, Core Formation)
   - **The boy in the shed** (over several visits): His grandson is afraid of bees and has drawn every one of them. The drawings are better than anything Old Yu knows.
4. **People.** Old Yu, who is exactly what he seems: a man who has kept bees for forty years. His grandson. The Kettle's porter who buys the honey.
5. **By yourself.** Your hive, the press, the shelf, watching bees.
6. **Things to use.** Smoker, hives, press, wax pan, the grandson's wall of drawings (S2).
7. **Cultivation.** None from Yu. A seat above the cliff in the afternoon hum gives wind as ordinary cultivation there does.
8. **Professions.** The home of the bee craft. Honeyed rice and honey cakes in cooking. Salve at the alchemy furnace: honey, a herb and a medicine jar.
9. **Repeatable.** A hive of your own, Which flowers, Press, strain, seal.
10. **Rewards and what they do.** Pale honey for cooking. Clear honey for salve, which heals. Dark honey is a feed that beasts like. Wax seals the jars at the Heron.
11. **For good.** The bees know you: after ten stings a sting no longer slows your hands. One hive, two at the last rank, and never more, so that it cannot become a business.
12. **Why come back.** A full hive, and flowers that change with the season.
13. **At a higher realm.** Core Formation: a queen of the night swarm in your second hive. Her honey is rare, a cup in a week, and spirit beasts will do a great deal for it.
14. **Connected to.** Flowers from both lands, jars from the kiln, wax to the Heron, dark honey to the stud, honey to the Kettle.
15. **Systems needed.** S2 things you can use inside a room; S4 learning a craft from somebody; S7 things left to ripen; S12 what only a trained sense sees. To make: beehives in a rock face (the website's hives can serve on the bank).

## Willowmere

### 7. Shrine of the Joining Waters

1. **Buildings.** Planned: shrine, monks' hall, house, shed, bell, 6 × small farmhouse, ferry boat, landing. Hall, guest house and six fishers' homes open. The ferry shed gets a shelf wall for the lost things. Nothing of it stands in the game yet.
2. **Existing activities (drafted).**
   - *Lost things in the pool* (repeatable; 5 stones)
   - *Ring for somebody on the road* (repeatable; keepsake: a blessing cord)
   - Planned here, and working elsewhere in the game: ferry, fishing, a seat to cultivate, gathering.
   - Planned here, page written but not tried in the game: festival rites.
3. **More to do (new).**
   - **A cord for the road** (repeatable): Tie the cord yourself: three knots, and say where you are going. It works on that one journey. (S6)
   - **The washing** (repeatable): On every ninth day the monks pour water of both rivers over your hands. It clears a little of what pills leave in the body, a quarter of what a cup of Spirit Spring Water does. It is that day's lesson. (S1)
   - **The letter in oiled cloth** (over several visits): One letter from the pool can still be delivered. The ink has run, and three people think it is theirs.
   - **Eleven left shoes** (over several visits): They are children's shoes, sixty years old, and there are eleven doors at Low Water. Take them home. (S14)
   - **Copy a page** (repeatable): The eldest monk's eyes are going. Copy a page of the river book for him, stroke by stroke. When all nine are done he gives you your own copy to read at home.
4. **People.** Three monks: one who remembers, one who fishes, one who is new and hungry. The ferrywoman. Pilgrims on market days, each with one question for the monks that you overhear. (S15)
5. **By yourself.** Fish the pool from the bank, ring the bell, sit where the waters meet, read at the desk, light incense.
6. **Things to use.** The bell, the shelf of lost things, the offering bowl, the writing desk, a guest bed (S2).
7. **Cultivation.** A seat with the brown and the clear water on either side of you. Once: a tenth of a level in water. A monk's short talk each season, which is words and no gain.
8. **Professions.** Fishing at the meeting of the waters.
9. **Repeatable.** Lost things in the pool, Ring for somebody on the road, A cord for the road, The washing, Copy a page.
10. **Rewards and what they do.** Five stones a day as now. The cord is used up and free again. The nine pages are a book.
11. **For good.** The shelf empties as you find owners. It stays emptied.
12. **Why come back.** A cord before a journey, the washing on the ninth day, a page to copy.
13. **At a higher realm.** Core Formation: at the bottom of the pool lies something the river has never let go of. It is the shrine's first bell. The monks ask you to leave it, and are right to.
14. **Connected to.** Ferry to Paddyford and Millrace. Shoes to Low Water. The clay goose can end up on this shelf.
15. **Systems needed.** S1 activities that give something real; S2 things you can use inside a room; S6 one blessing at a time; S14 places that change and remember; S15 people who come and go.

### 8. The Two Lantern Crossing

1. **Buildings.** Planned: ferry boat, 2 × landing, inn (long house), ferry hall, barn, 2 × shed, 2 × house, shrine, outdoor stove. Inn, ferry house and both homes open. The one place of the 23 that today's kit and systems cover completely. Nothing of it stands in the game yet.
2. **Existing activities (drafted).**
   - *Light both lanterns* (repeatable; a bowl of Spirit Rice)
   - Planned here, and working elsewhere in the game: ferry, fishing, cooking at the stove.
   - Planned here, page written but not tried in the game: meals.
3. **More to do (new).**
   - **Cross by day, cross by night** (repeatable): The rope ferry takes you over. By day he talks. By night she does not, unless you hold the lantern. (S8)
   - **The night passenger** (repeatable): Some nights somebody else is in the boat. Seven people over the seasons. One of them gets off before the bank. (S15)
   - **The rope** (over several visits): Brother and sister agree on nothing except that the rope will hold. It will not. Splice it with them, both at once, for the first time in years.
   - **The singer who is stuck** (over several visits): She will not cross until she has finished a song. It lacks one line. The line is sung in the bamboo wood. (S17)
   - **The carters' table** (repeatable): Sit down, listen, and learn one thing about the road ahead that is true: weather, prices or a beast. (S15)
4. **People.** Ferryman, sister, singer, carters. At Trusted she lets you pole the night boat yourself.
5. **By yourself.** Light the lanterns, cook at the stove, fish from either landing, sleep at the inn.
6. **Things to use.** Both lanterns, the pole, the rope wheel, stove, beds, the river temple's bowl (S2).
7. **Cultivation.** None. It is a place on the way.
8. **Professions.** Fishing from the landings, cooking at the stove.
9. **Repeatable.** Light both lanterns, Cross by day, cross by night, The night passenger, The carters' table.
10. **Rewards and what they do.** A bowl of rice for the lanterns, as now. The singer's song is the second of the five tunes.
11. **For good.** The new rope, which you can see. A free crossing for life.
12. **Why come back.** Who is in the boat tonight.
13. **At a higher realm.** With the goose feather (from The Goose Drover) you see the seventh passenger's face. From Nascent Soul you can ask her where she wants to go, and take her there.
14. **Connected to.** Road to Soul Valley, boats to the lake villages, Whistling Canes for the missing line.
15. **Systems needed.** S2 things you can use inside a room; S8 boats; S15 people who come and go; S17 playing a tune.

### 9. Heronwatch

1. **Buildings.** Planned: 11 × small stilt house, 12 × large stilt house, board house, 2 × shed, shrine, fish pens, 3 × landing, 5 × net rack, outdoor stove. All 23 stilt houses open, one common room each. Three of them belong to families you can know, and the others get a lamp, a stove, a net and somebody at home. Net house and boat shed need a workbench. Nothing of it stands in the game yet.
2. **Existing activities (drafted).**
   - *Out before dawn* (repeatable; one Willow Perch)
   - *Mend the nets* (repeatable; 4 stones)
   - *Help to build a boat* (once; keepsake: a boat at Heronwatch with your name on it)
   - Planned here, and working elsewhere in the game: fishing, a seat to cultivate, gathering, cooking at the stove.
   - Planned here, page written but not tried in the game: meals, market.
3. **More to do (new).**
   - **Your own boat** (over several visits): When the building is done she is yours. First she takes you to any landing on the lake. When boats can be steered, you row or sail her. (S8)
   - **Three changes** (over several visits): A sail, a tank that keeps a catch alive, and a lantern for the bow. Each is made with the boat builder, from things of both lands. The sail is quicker, the tank holds a live fish for your pond, the lantern finds places at night. (S4)
   - **Crab pots** (left to ripen): Sink three pots and mark them with your colour. Lift them when you next come by. (S7)
   - **Six places on the water** (over several visits): A reed island, a drowned road, a post with a bell, a still circle, a raft with a garden, and a boat nobody is in. Found only by boat, one small discovery each. (S8)
   - **Learn to hold your breath** (over several visits): The children teach you. They are eight years old, and strict. You need it for the stair at the Roofs Below. (S11)
   - **Supper** (repeatable): Three families will feed you once you are Welcome. Bring a fish. What they talk about changes with what you have done on the lake. (S3, S14)
4. **People.** About 70. By name: the net mender, the boat builder, the head of the boats, a diving girl, and the old man who no longer goes out and knows why. Known face lets you borrow a boat.
5. **By yourself.** Fish from three jetties, mend a net at the racks, lift pots, smoke your catch, sit at the end of the long jetty.
6. **Things to use.** Net racks, smoke house, slipway, fish scales, stove, jetty bell (S2).
7. **Cultivation.** The long jetty before sunrise: a tenth of a level in water the first time, then an ordinary seat.
8. **Professions.** The home of the boat and net craft. Fishing the lake wants Fishing 15 in the game. Going out with a boat crew lets a beginner fish it from a borrowed net, for the kitchen only.
9. **Repeatable.** Out before dawn, Mend the nets, Crab pots, Supper.
10. **Rewards and what they do.** Fish, crabs, live fish for the pond. A smoked fish is a meal for the road. A pot gives a few crabs a day at most.
11. **For good.** The boat with its name and changes. Your own mooring post. A place at three tables.
12. **Why come back.** Your boat lies here. Pots to lift, supper, six places on the lake.
13. **At a higher realm.** Foundation Establishment: the still circle on the lake, where the bottom cannot be found. Core Formation: with trained sense you see the street of six roofs run on under the mud. (S12)
14. **Connected to.** The Roofs Below, the Whisker, Nine Paddle Landing and Reed Landing, all by boat.
15. **Systems needed.** S2 things you can use inside a room; S3 standing with a village and its people; S4 learning a craft from somebody; S7 things left to ripen; S8 boats; S11 under the ground and under the water; S12 what only a trained sense sees; S14 places that change and remember.

### 10. Shrine of the Whisker

1. **Buildings.** Planned: pagoda hall, reed cottage, beacon. Needs the whisker in its case. The hall and the boatman's cell open. Nothing of it stands in the game yet.
2. **Existing activities (drafted).**
   - *Light the beacon* (repeatable; some Spirit Worms)
   - *A still night on the point* (once)
   - Planned here, and working elsewhere in the game: a seat to cultivate.
   - Planned here, page written but not tried in the game: festival rites.
3. **More to do (new).**
   - **An offering on the water** (repeatable): Set a paper boat with rice on the lake. If it drifts out, the next hour's fishing is blessed. If it comes back, you may eat the rice. (S6)
   - **The priest's proofs** (over several visits): He has eleven proofs that it is a carp's whisker. Help him with the twelfth, and one by one watch them fail. He does not mind as much as you would think.
   - **The one nobody has landed** (over several visits): Fish the point on a clear, still night after a blessing. Something takes the line. You will not land it. It tows your boat across the lake and lets go at a place you would not have found. Five times in all, a season apart. (S8, S15)
   - **Sit out the storm** (once): When a storm comes in, stay on the point with the beacon until it is over. (S12)
   - **The groove** (once): Below the point stands a ring of stones, and one is worn by something that has scratched there for a very long time. (S11, Core Formation)
4. **People.** One priest, who is happier with his question than he would be with the answer. Boat crews who touch the case for luck.
5. **By yourself.** Light the beacon, set an offering, fish the point, sit in rain or storm, look at the whisker, which is not always lying the same way.
6. **Things to use.** The case, the beacon, offering bowls, the tide marks on the steps (S2).
7. **Cultivation.** Rain, once, from the storm: a tenth of a level. A good seat in any bad weather.
8. **Professions.** Fishing: a blessed hour, and the one place where the old fish bites.
9. **Repeatable.** Light the beacon, An offering on the water.
10. **Rewards and what they do.** The blessing (7.5 spirit fish in a hundred instead of 6). From the fifth tow a single scale: furniture that is wet on mornings when it is going to rain.
11. **For good.** The beacon keeper's key. Five places on the lake that you could not reach otherwise.
12. **Why come back.** A blessing before fishing. One season in four, the old one bites.
13. **At a higher realm.** The groove at Core Formation. At Blood Refining, the body realm where the game lets you choose a bloodline, the scale could open one more to choose from. That would be new, so it waits for your word.
14. **Connected to.** It is not Old Whiskers of the Willow Weir, who can be fought. It is what he is afraid of. The Roofs Below lie in sight.
15. **Systems needed.** S2 things you can use inside a room; S6 one blessing at a time; S8 boats; S11 under the ground and under the water; S12 what only a trained sense sees; S15 people who come and go. To make: one enormous whisker in a glass case.

### 11. The Roofs Below

1. **Buildings.** None planned. All to be made: roof ridges, one dry floor, the second floor, four rooms under water. It also needs the lake bed raised beneath it. Nothing of it stands in the game yet.
2. **Existing activities (drafted).**
   - *From roof to roof* (once)
   - *The writing on the second floor* (once; keepsake: one page about water)
   - *The stair into green water* (once)
   - Planned here, and working elsewhere in the game: a seat to cultivate, gathering.
3. **More to do (new).**
   - **Seven leaves** (over several visits): The owner wrote about water for years. One leaf is in the dry room, one on the second floor, one behind the lower door, and four were carried off: to the joining waters, the pagoda on the lake, a jar at the Heron and the clerk's office. Each can be read on its own.
   - **The rhythm of the water** (repeatable): Sit by the window that is a wall of water and breathe with it: a hand up, a hand down. Be right for sixty breaths and you hear it change.
   - **The lower door** (over several visits): Four rooms: a shop, a school, a kitchen, and a room that is dry. Move from air to air. In the school a sum is still on the wall, and it is the depth of the lake. (S11, Foundation Establishment)
   - **The second chair** (repeatable): The table is set for one, the other chair is pulled out. Sit down. Next time something on the table has moved. (S14)
   - **Who lights the lamp** (over several visits): Watch a whole night. Blow it out. Come back. Bring oil. There are four things to try, and the answer is not a ghost.
4. **People.** Nobody, and then somebody: the writer's granddaughter from Reed Landing, who rows out to light it and has never told anyone. She can be befriended.
5. **By yourself.** Everything here is done alone.
6. **Things to use.** The lamp, the bed, the kettle, the wall of writing, the water window, the table (S2).
7. **Cultivation.** Water, once: a tenth of a level at the window. With all seven leaves you can learn the Flowing River Sutra, a beginner's water manual that the game already has.
8. **Professions.** Old copper roof fittings can be picked up, as Spirit Copper, a few in all.
9. **Repeatable.** The rhythm of the water, The second chair.
10. **Rewards and what they do.** Seven readable leaves, a manual for those who want a second one, and behind the lower door the shopkeeper's strongbox: about what the land's other secret chests hold, once.
11. **For good.** You may use the dry room as your own place to rest on the lake.
12. **Why come back.** New rooms at three realms, and seven leaves to bring together.
13. **At a higher realm.** Core Formation: the dry room under the lake is dry because something breathes in the wall. A small, very old water formation still runs. Learn how it was drawn. Nascent Soul: it stops when you ask it to, for as long as you can hold the lake up yourself.
14. **Connected to.** It is the street of the camphor's fourth scene. The street was flooded long before the dyke was opened, so it is a different loss from Low Water's.
15. **Systems needed.** S2 things you can use inside a room; S11 under the ground and under the water; S14 places that change and remember. To make: a lake bed raised under six roofs; roof ridges and one dry upper floor.

### 12. Nine Paddle Landing

1. **Buildings.** Planned: 2 × pier, hall, 2 × barn, 2 × board house, 6 × loft house, 7 × reed cottage, 2 × shop, outdoor stove. All 18 houses, halls and shops open. The two barns become warehouses you can walk through. Nothing of it stands in the game yet.
2. **Existing activities (drafted).**
   - *Load before the bell* (repeatable; 6 stones)
   - *One paper is lying* (repeatable; 5 stones)
   - *The nine-paddle race* (repeatable)
   - Planned here, and working elsewhere in the game: ferry, fishing, cooking at the stove.
   - Planned here, page written but not tried in the game: meals, market, requests.
3. **More to do (new).**
   - **A porter's week** (repeatable): Contracts on the harbour board: so many crates to Heronwatch, Reed Landing or the marsh road. Take one, carry it, get it signed. (S13)
   - **Passengers** (repeatable): With your own boat, take somebody across. Each tells you why they are going. (S8, S15)
   - **The marsh boat** (repeatable): Once a week traders from Blackwind bring what this land does not have. Four things, at a fair price, gone by evening. (S15)
   - **A seat in the race** (repeatable): On market day, take the ninth paddle in the boat that is always one short. Keep the stroke. They have not won in eleven years. The second time you may steer.
   - **The back room** (over several visits): What is in the crates with lying papers: thornapple, and beasts' tags from the stud. Tell the clerk, tell the breeder, or tell the traders you have seen nothing. (S14)
   - **The rope walk** (repeatable): Twist rope the length of the building, walking backwards. Good rope goes to the ferry, the boats and the race. (S4)
4. **People.** The toll clerk, the head of the porters, the eating house cook, a rope maker, and marsh traders whose faces you never see. Being Trusted by the porters and Trusted by the clerk takes some tact, and both are possible.
5. **By yourself.** Read the harbour board, walk the quays, fish, cook at the stove, watch loading, weigh your own goods.
6. **Things to use.** The great scales, the bell, the board, the crane, warehouse racks, the rope walk (S2).
7. **Cultivation.** None, on purpose. This is a place of work.
8. **Professions.** Rope for boats and nets. Fishing from the quay.
9. **Repeatable.** Load before the bell, One paper is lying, The nine-paddle race, A porter's week, Passengers, The marsh boat, A seat in the race, The rope walk.
10. **Rewards and what they do.** Contract pay within the board's weekly limit. For winning the race, a pennant for your home, once. No betting on the race.
11. **For good.** Free passage on any boat. Your name on the race board, if you earn it.
12. **Why come back.** Work each week, the marsh boat, race day.
13. **At a higher realm.** Foundation Establishment: one crate in a year is meant for a cultivator, and the clerk would rather you signed for it than he did. Each one leads to a different land.
14. **Connected to.** Blackwind Marsh's poison trade, Hoofmarsh Stud's missing calves, Heronwatch's boats.
15. **Systems needed.** S2 things you can use inside a room; S4 learning a craft from somebody; S8 boats; S13 work from place to place; S14 places that change and remember; S15 people who come and go.

### 13. Whistling Canes

1. **Buildings.** Planned: hall, shop, 30 × bamboo fence. Needs woven bamboo houses, which do not exist: today's plan can place 2 of its 14 buildings. One of the houses is kept empty, for you. Nothing of it stands in the game yet.
2. **Existing activities (drafted).**
   - *The way in by sound* (once)
   - *Make a flute* (once; keepsake: a bamboo flute you made yourself)
   - *Whether to build a road* (once; keepsake: a basket that came over the wall)
   - Planned here, and working elsewhere in the game: a seat to cultivate, gathering.
3. **More to do (new).**
   - **The five tunes** (over several visits): Your flute can play what you have heard. One tune is here, the others at the crossing, Rain Cup Spring, the Heron and the meadow at night. Each opens or wakes something. (S17)
   - **Weave with them** (repeatable): Mat, screen, basket, blind. You weave a pattern by choosing which strand goes over, and it is your pattern from then on. (S4)
   - **Ask to stay** (over several visits): You can ask for a house when you are Trusted. They vote, with beans, and you have to leave the room. (S9, S3)
   - **What the road did** (over several visits): A year after the vote the wood has changed. White: a lantern path and one stall, and two families who are uneasy. Black: a new row of canes, and one young man gone. Both beans: a gate, with a rota for who opens it. (S14)
   - **The way through the marsh side** (once): Behind the last house the canes whistle a different way out, to the Quiet Loom House.
   - **Sit in the grove** (repeatable): Listen until you can tell one cane from the wood. The first time you can, it answers.
4. **People.** About 40. The elder, the flute maker, three weavers, the old man who wants to see a street, the child who asks what one is. You can take him to Willowmere town and back. It is the best walk in either land.
5. **By yourself.** Cut bamboo, use the loom, play, cook in your own house, sit in the grove.
6. **Things to use.** Loom, drying fire, tuning post, the jar of beans, your own door (S2).
7. **Cultivation.** Wood or wind, once, in the grove: a tenth of a level. The Dao of Music opens early in the game and hardly anything teaches it: the five tunes do, a little each.
8. **Professions.** The home of the bamboo craft. Purple Bamboo is already cut in this land from Woodcutting 15. Thin cane for beginners is new.
9. **Repeatable.** Weave with them, Sit in the grove.
10. **Rewards and what they do.** Bamboo furniture in your own pattern. The flute. No instrument as a weapon: that would be a whole new fighting path, and it should not come in by a side door.
11. **For good.** A house with one room and a garden bed. The village, changed by your bean.
12. **Why come back.** You live here, if they said yes. The village goes on changing for a year.
13. **At a higher realm.** Core Formation: played well, the first tune turns other people round too, and the village asks whether you would teach it to nobody. (S12)
14. **Connected to.** Nine Paddle Landing, if there is a road. The Quiet Loom House of the marsh. The singer at the crossing.
15. **Systems needed.** S2 things you can use inside a room; S3 standing with a village and its people; S4 learning a craft from somebody; S9 a bed for the night and a house of your own; S12 what only a trained sense sees; S14 places that change and remember; S17 playing a tune. To make: woven bamboo houses on short legs.

### 14. The Camphor That Remembers

1. **Buildings.** None planned. Needs the tree, 60 m across. Nothing of it stands in the game yet.
2. **Existing activities (drafted).**
   - *The first scene* (once)
   - *The second scene* (once)
   - *The third scene* (once)
   - *The fourth scene* (once)
   - *The fifth scene* (once)
   - *The sixth scene* (once)
   - *The seventh scene* (once; keepsake: a camphor chest)
   - Planned here, and working elsewhere in the game: a seat to cultivate, gathering.
3. **More to do (new).**
   - **Where it happened** (over several visits): Each scene leaves a mark at the place it showed: an army's pot, a bride's shoe, a chimney. Seven things to find in the land with what the tree told you. (S14)
   - **The other shoe** (over several visits): The bride's shoes were never fetched. One is still up there. Her family live in Dyke End and have the other.
   - **Wood after the storm** (repeatable): After a storm, branches lie beneath it. Take what has fallen. Cutting it is not offered.
   - **The painter** (repeatable): She comes when the light is right and has never got it. Stand where she tells you. In a year there is a picture, and you are in it, small. (S15)
   - **Tell it something** (once): After the seventh scene, choose one thing you have done for it to keep. **In your next life, lay your hand on the bark, and it shows you that.** (S14)
4. **People.** The painter, now and then. Couples in summer.
5. **By yourself.** All of it.
6. **Things to use.** The worn place in the bark, the root steps, the shoe (S2).
7. **Cultivation.** Wood, once, when all seven scenes are seen: a tenth of a level. The Dao of Time cannot be learned before Earth Immortal in this game, so the tree cannot teach it early.
8. **Professions.** Camphor wood for the chest, carved with your seven scenes in the order you saw them.
9. **Repeatable.** Wood after the storm, The painter.
10. **Rewards and what they do.** The camphor chest, which keeps what you put in it from being sold by mistake.
11. **For good.** The seven scenes. The deed you gave it, through every life.
12. **Why come back.** Seven scenes at seven hours, then once in every life.
13. **At a higher realm.** Foundation Establishment: with trained sense you see who the man planting the stick was looking back at. Earth Immortal: come back, and it teaches time.
14. **Connected to.** The Roofs Below in the fourth scene, Low Water in the sixth. It is the key to how the lake came.
15. **Systems needed.** S2 things you can use inside a room; S14 places that change and remember; S15 people who come and go. To make: a camphor with a crown 60 m across.

### 15. Hoofmarsh Stud

1. **Buildings.** Planned: 2 × barn, beast yard, pen, 2 × loft house, board house, 3 × hitching rail, 3 × trough. Three houses open. The two barns become long stalls you can walk through. Nothing of it stands in the game yet.
2. **Existing activities (drafted).**
   - *The morning’s work* (repeatable; beast feed)
   - *Sit up with the mother* (once)
   - *The calf that knows you* (once)
   - *A rider for the shy one* (once)
   - Planned here, and working elsewhere in the game: the beast bench.
   - Planned here, page written but not tried in the game: the beast page.
3. **More to do (new).**
   - **A calf of your own** (over several visits): When it is grown, the calf that knows you is yours, and the breeder will not take money. It lives here or in your Beast Pen. It cannot die and does not fight. (S18)
   - **Ride** (repeatable): Your buffalo is slower than a horse, wades deeper than any of them and cannot be frightened. Good for the paddies and for people who like the view. (S18)
   - **Bring a stray home** (repeatable): The wild buffalo of the Flooded Paddies are this stud's lost ones. Lead one back in place of fighting it. (S3)
   - **Which two** (over several visits): The breeder asks you to choose the pair. You see what each was like, and what came of it, over four generations. It is the same way of thinking the game's own breeding asks for later.
   - **Why the grey one shakes** (over several visits): It is not a dream. She hears the far end of the dyke tunnels. Take her there once.
   - **The buyer** (repeatable): Once a year somebody from the Myriad Beast sect comes to buy. Say which animal should go, or stand in the gate. (S15)
4. **People.** The breeder and her five hands. Three children from Paddyford. The buyer.
5. **By yourself.** Feed, wash, brush, mend fences, collect dung for your fields, sleep in the hay.
6. **Things to use.** Trough, brush, feed kitchen, stalls, the wallow, the stud book, in which your calf's line is written (S2).
7. **Cultivation.** Calming a frightened animal by your own breath teaches the Dao of Beast Taming a little: a tenth of a level, once.
8. **Professions.** The home of beast care. The work counts for Beast Taming when that opens at Core Formation. The feeding, nests and breeding you know from "Your beasts" can also be done here, at a second yard.
9. **Repeatable.** The morning’s work, Ride, Bring a stray home, The buyer.
10. **Rewards and what they do.** Beast feed as now. A friend with horns. What your buffalo gives is company, a ride and deep water.
11. **For good.** The calf. Your choices in the stud book. The rider and the shy one, together, grown up.
12. **Why come back.** Your buffalo is here, and is pleased about it.
13. **At a higher realm.** Core Formation: with Beast Taming, a buffalo of this line can be raised as a true spirit beast. This needs one new kind of beast, whose shape already stands in the game as a wild one.
14. **Connected to.** Paddyford's ploughs, dark honey from Yu, the calves at Thornapple, the paddies' strays.
15. **Systems needed.** S2 things you can use inside a room; S3 standing with a village and its people; S15 people who come and go; S18 a beast of your own beside you.

### 16. Thornapple Hideout

1. **Buildings.** Planned: 5 × reed cottage, shed, 24 × stake wall, watch tower. All five huts open. The old lime kiln is a plain shed in today's data, and should look like a kiln. Nothing of it stands in the game yet.
2. **Existing activities (drafted).**
   - *Where the calves went* (once)
   - *Open the pens* (once)
   - *The man in the kiln* (once; keepsake: the herbalist’s note on antidotes)
   - Planned here, and working elsewhere in the game: a hunt, gathering.
3. **More to do (new).**
   - **Another way in** (once): Three ways: past the lookout at night, through the drain at low water, or in at the front with your weapon drawn. All three end with the pens open. (S16, S10)
   - **The tall one** (over several visits): Their leader has a fever that will not break. Fight him, wait for him to be well, or treat him. It decides what becomes of the eight. (S14)
   - **What they left** (once): Under the floor of the second hut: a ledger, and jars that should not be opened together.
   - **The herbalist sets up shop** (repeatable): Free, he settles where you left matters best: at the stud, in Paddyford, or here, with the thorns still up because he likes them. He sells three remedies and buys herbs. (S3, S14)
   - **One of the eight** (over several visits): He turns up at the stud and asks for work. The breeder asks you.
   - **Which leaf** (repeatable): The herbalist lays out five leaves. Two will kill you. By the fourth lesson you can tell them apart in any land.
4. **People.** Eight poachers, at first without names and later with them. The herbalist.
5. **By yourself.** Track, watch the camp from the alder, gather thornapple and bloodvine, use the old lime kiln.
6. **Things to use.** The lock on the kiln, the pens, the lookout's seat, the drain, the ledger (S2).
7. **Cultivation.** None. The herbalist tells you that qi does not make you good at anything but qi.
8. **Professions.** Alchemy: the antidote, and how to handle poisonous plants without a loss.
9. **Repeatable.** The herbalist sets up shop, Which leaf.
10. **Rewards and what they do.** The antidote recipe. His shelf: antidote, fever draught, salve, at the market's price or a little under for a friend.
11. **For good.** The camp stays empty, or becomes a herb garden. The eight go eight different ways, and you meet four of them again.
12. **Why come back.** The herbalist's shelf and lessons, wherever he settled.
13. **At a higher realm.** Foundation Establishment: the ledger names a buyer at the Eel Lantern Market in the marsh. What was sold there was not only cattle.
14. **Connected to.** Hoofmarsh Stud, Nine Paddle's back room, the Eel Lantern Market in Blackwind.
15. **Systems needed.** S2 things you can use inside a room; S3 standing with a village and its people; S10 friendly bouts and examinations; S14 places that change and remember; S16 going unseen.

### 17. The Tipsy Heron

1. **Buildings.** Planned: board house, hall, barn, 2 × shed, 20 × stack of jars, outdoor stove. The tap room and the inn open. Needs the cellars: 40 m, cut into the ground. Nothing of it stands in the game yet.
2. **Existing activities (drafted).**
   - *Your name on a jar* (once; keepsake: a jar in the Heron’s cellar with your name on it)
   - *Guess the year* (repeatable)
   - *A bed at the Heron* (repeatable)
   - Planned here, and working elsewhere in the game: a seat to cultivate, cooking at the stove.
   - Planned here, page written but not tried in the game: meals, a craft union.
3. **More to do (new).**
   - **Brew your own** (left to ripen): Rice, water from one of four springs, and one thing more: plum, honey, lotus or pine. Choose when to strain. The jar goes into the cellar and ages. (S7, S4)
   - **Open it, or wait** (left to ripen): One season (six hours), one year (a day), three years, ten years, thirty years (a month). It gets better up to the third year. After that only the story of it does.
   - **Thirty stories** (repeatable): One each night. He never reaches the end. The thirtieth is the end, and it is about this inn. Between two of them he hums the fifth of the five tunes.
   - **The evening trade** (repeatable): Carry jugs for an hour. Remember who ordered what. The tips are other people's secrets. (S15)
   - **A lost barrel** (over several visits): The brewer's mother made one wine that nobody has managed since. The recipe is on the labels of nine old jars, one word on each.
   - **The wall that is cool on the wrong side** (over several visits): At the very back of the cellar. Behind it is a much older cellar, and three jars. (S11, S12, Core Formation)
4. **People.** The brewer, three daughters who would each run it differently, the storyteller, whoever is drinking. At One of us, you may name a wine.
5. **By yourself.** Brew, look after your jars, sit in the cool, sleep, read labels, cook at the stove.
6. **Things to use.** Vat, press, your shelf in the cellar, beds, the stage, the wall of labels (S2).
7. **Cultivation.** A quiet seat in the cool. Wine and cultivation: a cup before you sit counts as your one meal, like the teahouse's tea.
8. **Professions.** The home of the brewing craft. Trains Spirit Cuisine once that is open. Vinegar, the famous mistake, is a real ingredient.
9. **Repeatable.** Guess the year, A bed at the Heron, Brew your own, Open it, or wait, Thirty stories, The evening trade.
10. **Rewards and what they do.** Low wines give a small meal effect: a little warmth against wounds or a little calm. They are weaker than Moonshadow Rice Wine, which stays the first great wine of the game.
11. **For good.** Six places on your own shelf. A wine with your name. The thirtieth story.
12. **Why come back.** Jars that have got older, story number twelve, tonight's table.
13. **At a higher realm.** Core Formation: the three old jars. Each cup is somebody's last evening before the lake came. Drink one, or leave them all where they are.
14. **Connected to.** Jars from the Blue Bowl Kiln, honey and wax from Yu, rice from Dyke End, water from Rain Cup.
15. **Systems needed.** S2 things you can use inside a room; S4 learning a craft from somebody; S7 things left to ripen; S11 under the ground and under the water; S12 what only a trained sense sees; S15 people who come and go. To make: cellars going back 40 m.

### 18. Low Water

1. **Buildings.** Planned: 11 × ruined house, well. Enough as planned. One of the eleven walls becomes a whole house again if you help, so that house is needed in two states. Nothing of it stands in the game yet.
2. **Existing activities (drafted).**
   - *The marks on the doors* (once)
   - Planned here, and working elsewhere in the game: a seat to cultivate.
3. **More to do (new).**
   - **Raise one roof** (over several visits): Three families, one house, four visits: clear the mud, set the posts, lift the beam with everybody pulling, hang the door. (S14)
   - **The ninth day** (repeatable): Come when the widow comes. More people are there each time. By the end it is a meal at a long table standing in the water.
   - **The clerk's count** (once): If you have read the log from the sluice, you know who was counted on the bank, and that nobody was left behind. Say so, or do not.
   - **The well with the lid** (once): It is only a well. The water is good. That is the whole of it, and people cry.
4. **People.** The widow. The three families in Goosewater, Paddyford and Reed Landing, and the man who wants his door left alone.
5. **By yourself.** Read the doors, sit on the old dyke, prop up what has fallen.
6. **Things to use.** Doors, the well, the posts and the beam, the long table (S2).
7. **Cultivation.** None. **There is no secret here, on purpose.** Not every place should turn out to be magic, and this one is stronger without it.
8. **Professions.** None. The carpentry is part of the story.
9. **Repeatable.** The ninth day.
10. **Rewards and what they do.** Karma: two points when the marks are home, three when the roof is up. A place at three tables.
11. **For good.** A house with a lit window, seen from the road at night.
12. **Why come back.** Every ninth day, until the roof is up. After that, when you feel like it.
13. **At a higher realm.** One line changes. After Core Formation the widow asks how old you are, and laughs, and then does not.
14. **Connected to.** The Sluice for the truth, the Camphor for the night, the Joining Waters for the shoes.
15. **Systems needed.** S2 things you can use inside a room; S14 places that change and remember.

### 19. Willow Staff Hall

1. **Buildings.** Planned: hall, drill terrace, 2 × board house, 2 × loft house, 2 × shed, stone house. All six halls and houses open. The book room is the small stone house. Posts in the yard are new, and simple. Nothing of it stands in the game yet.
2. **Existing activities (drafted).**
   - *Ask to join for a season* (once; keepsake: a plain willow staff)
   - *Morning drill* (repeatable; spirit rice)
   - Planned here, and working elsewhere in the game: a seat to cultivate, cooking at the stove.
   - Planned here, page written but not tried in the game: the body page, books, the martial page.
3. **More to do (new).**
   - **Six ranks** (over several visits): Sweeper, Pupil, Post Striker, Second Hand, Night Watch, Instructor. Each has an examination, and each examination is different: patience, order, balance, a bout, a night, and a lesson you give yourself. (S4)
   - **The posts** (repeatable): Practise alone at any hour. Eight posts, five patterns, faster as you rise. The first practice each day is the day's body lesson. (S1)
   - **A bout** (repeatable): With a pupil, a helper, or the master holding back exactly as much as you need him to. Nobody is hurt. A loss tells you what you did. (S10)
   - **The staff form** (over several visits): Pupil: Traveling Monk's Staff. Second Hand, from Qi Refining: Bamboo in the Wind. Learned by doing it slowly with him, move by move, and then it is an art you can use in any fight. (S1)
   - **Teach** (repeatable): As Instructor you have three pupils. One is strong, one is clever, one is afraid. Choose what each practises. Their yearly bout shows whether you were right. (S15)
   - **The book room** (repeatable): Twelve thin books on a shelf, taken down one by one: stances, breath, bruises, feet, and one about the garden. (S2)
   - **The day of the five villages** (repeatable): Once a year. Each village sends its best. Take part, or bring a pupil. (S10)
   - **Why he left** (over several visits): He was on the inner path of the Azure Cloud sect. He stood guard at a mound one night and saw something, and reported it.
4. **People.** The master, two helpers, 25 pupils of whom you know five. He is the one hidden master in these two lands, and he hides nothing: nobody has asked. Standing with him, the helpers and the pupils is kept one by one. (S3)
5. **By yourself.** The posts, the book room, the herb bath, sweeping, the night watch.
6. **Things to use.** Posts, staff rack, bookshelf, bath, kitchen, the board of names (S2).
7. **Cultivation.** The day's body lesson, worth about ten minutes of ordinary tempering at your own level. The staff Dao, once: a tenth of a level. The game's medicinal baths can be taken in the bath house.
8. **Professions.** The staff craft is a road of its own, for any weapon path. The bath house keeper mixes herbs and lets you help.
9. **Repeatable.** Morning drill, The posts, A bout, Teach, The book room, The day of the five villages.
10. **Rewards and what they do.** A willow staff, two arts, and body training. The arts are of the two lowest grades, and you still have to use them to master them.
11. **For good.** Your rank on the board. The arts. Pupils who grow up.
12. **Why come back.** The day's lesson, the next rank, pupils who need you, and the village bout once a year.
13. **At a higher realm.** Foundation Establishment: fight the master when he does not hold back. Core Formation: he asks you to hold back, and to teach him. Your pupil may ask to join your own sect or household when you have one.
14. **Connected to.** The Eighth Peak's Footing, where he stood guard. The Withered Bone Gate, for which his pupils train. Night watch in Paddyford and Millrace.
15. **Systems needed.** S1 activities that give something real; S2 things you can use inside a room; S3 standing with a village and its people; S4 learning a craft from somebody; S10 friendly bouts and examinations; S15 people who come and go.

### 20. Rain Cup Spring

1. **Buildings.** Planned: pool, shelter, stone seat. Every building here can be stood up with today's kit. The digging, carrying and clearing come with the systems below. Nothing of it stands in the game yet.
2. **Existing activities (drafted).**
   - *One cup a day* (repeatable)
   - *Clear the outlet* (once; keepsake: a stone cup with no chain)
   - Planned here, and working elsewhere in the game: a seat to cultivate, gathering.
3. **More to do (new).**
   - **Fill your cup** (repeatable): With the cup you found you may drink here or carry it away. One cup at a time. (S5)
   - **Jars for the pagoda** (repeatable): The woman carries six jars across the water every third day. Carry two of them. She talks on the way, but only about jars. (S13)
   - **Taste four springs** (over several visits): There are four springs in the two lands with water worth tasting. Learn to tell them apart blind. The brewer will want to know.
   - **Listen to it rain** (repeatable): In rain the pool rings. Sit until you hear the order in it: the third of the five tunes, if you have a flute. (S17)
   - **The thread under the pool** (over several visits): A spirit vein, thin as a thread. Follow it by feel to where it goes under a stone. Then decide who should know: the pagoda, the sect, or no one. (S12, Core Formation)
4. **People.** The jar woman, who is as ordinary as she looks and has carried water past a spirit vein for thirty years without a cough.
5. **By yourself.** Drink, fill, clear reeds, sit in the rain.
6. **Things to use.** The cup, the chain, the outlet, the leaning roof (S2).
7. **Cultivation.** The best seat of the land for sitting in rain. Once: a tenth of a level in rain. Outside a fight, a drink gives back some of your health.
8. **Professions.** Water for brewing and for salve.
9. **Repeatable.** One cup a day, Fill your cup, Jars for the pagoda, Listen to it rain.
10. **Rewards and what they do.** The same sip as always. Water in your cup is for you. It cannot be sold.
11. **For good.** The pool sings. If you told nobody, the seat stays yours alone. If you told the sect, two disciples stand here and are polite about it. (S14)
12. **Why come back.** Water, and rain.
13. **At a higher realm.** The thread, as above. It is far too thin to be fought over, and that is why it is still here.
14. **Connected to.** The lake pagoda. The Heron's brewing. The Rain-Calling Stele, which shows the cup.
15. **Systems needed.** S2 things you can use inside a room; S5 new goods and recipes; S12 what only a trained sense sees; S13 work from place to place; S14 places that change and remember; S17 playing a tune.

### 21. The Sluice Under the Dyke

1. **Buildings.** Planned: reed cottage, cave mouth. Needs 180 m of brick tunnel with three gates and a drowned office. Nothing of it stands in the game yet.
2. **Existing activities (drafted).**
   - *Three gates* (once; 12 stones)
   - Planned here, and working elsewhere in the game: a hunt, gathering.
3. **More to do (new).**
   - **The tunnels, properly** (repeatable): Four stretches that fill or empty by how the gates stand. Three settings, three different ways through. Paddy Crabs grown as large as tables. (S11)
   - **Old bronze** (repeatable): The crabs collect metal. A little Spirit Copper after each clearing.
   - **The night of the high water** (repeatable): Once each spring. The warden and you, two gates, and a lake that will not wait. Nobody can drown. The paddies can get wet, and Dyke End will mention it. (S15)
   - **The second book** (over several visits): The clerk kept two. The second is behind the middle gate and names the four who turned the wheel. Two have grandchildren in Willowmere town.
   - **Marks on the lake gate** (over several visits): Under the slime there are formation lines. The gate was never only wood. Clean them, and see which one is broken. (S12, Foundation Establishment)
4. **People.** The dyke warden. Willowmere's elders. The grandchildren. After the log, people on the dyke greet you differently, by what you did. (S14)
5. **By yourself.** Turn the gates, hunt crabs, read what is left of the office.
6. **Things to use.** Three wheels, the drawer, the desk, the water marks on the wall, the inner gate (S2).
7. **Cultivation.** None from the tunnels. Mending the broken line, at Core Formation, is a lesson in formations: a tenth of a level, once.
8. **Professions.** Formations: the lake gate's lines are the oldest still working in the two lands.
9. **Repeatable.** The tunnels, properly, Old bronze, The night of the high water.
10. **Rewards and what they do.** Twelve stones, once, as now. Crab meat, a little copper.
11. **For good.** Three carts on the road to Low Water, or a widow who knows, or a silence. The log's choice stays.
12. **Why come back.** Crabs and copper, and one bad night every spring.
13. **At a higher realm.** Core Formation: mend the line, and the lake stops rising and falling at the Roofs Below. **Or leave it, because then that street stays under for good.** It is the hardest choice in the two lands. It is made once, and there is no wrong answer.
14. **Connected to.** Low Water, the Roofs Below, the grey buffalo at the stud, Willowmere town.
15. **Systems needed.** S2 things you can use inside a room; S11 under the ground and under the water; S12 what only a trained sense sees; S14 places that change and remember; S15 people who come and go. To make: 180 m of brick tunnels with three gates.

### 22. The Goose Drover at Night

1. **Buildings.** None planned. No buildings. He needs a cart. Nothing of it stands in the game yet.
2. **Existing activities (drafted).**
   - *One goose short* (once; keepsake: a goose feather)
3. **More to do (new).**
   - **Five more nights** (over several visits): Each walk goes to a different village, and each time he knows a little more and says a little less. (S15)
   - **A ride on the cart** (repeatable): On a clear night, if you find him, he takes you to any village in the land. You arrive before you left, or it feels so.
   - **The others** (over several visits): The feather turns near four more people who are not quite there: at the crossing, by the drill yard, on the old dyke, and one who sells you a bun in Willowmere town in broad daylight. None is dangerous. Each wants one small thing done. (S14)
   - **The sixtieth goose** (over several visits): She is alive. She is in Goosewater, very old, and bites everybody.
   - **Tell him, or walk on** (once): At the last gate you can say it. If you do, he thanks you and goes in. If you do not, you can walk with him on any clear night for as long as you play. (S14)
4. **People.** The drover, whom I would not make explain himself. His daughter in Goosewater. The four others.
5. **By yourself.** Meet him. You cannot call him.
6. **Things to use.** The cart, the geese, the gate at Goosewater (S2).
7. **Cultivation.** None that he knows of. Your soul notices him before your eyes do: with a trained sense you hear the geese from farther away. (S12)
8. **Professions.** None.
9. **Repeatable.** A ride on the cart.
10. **Rewards and what they do.** The feather. The fourth of the five tunes is his whistle.
11. **For good.** What you said at the gate.
12. **Why come back.** On a clear night he might be on the road, and might not.
13. **At a higher realm.** Nascent Soul: you can see the road he sees. It has more people on it than you would think, and they all nod.
14. **Connected to.** Goosewater, the crossing, the drill hall, Low Water's dyke. For later: the Valley of Wailing Souls, where his kind of walking is understood.
15. **Systems needed.** S2 things you can use inside a room; S12 what only a trained sense sees; S14 places that change and remember; S15 people who come and go.

### 23. The Goose-Blue Clay Pits

1. **Buildings.** Planned: 4 × shed, trough, cart. Every building here can be stood up with today's kit. The digging, carrying and clearing come with the systems below. Nothing of it stands in the game yet.
2. **Existing activities (drafted).**
   - *Dig and wash clay* (repeatable; 5 stones)
   - *Something small in the clay* (once)
   - Planned here, and working elsewhere in the game: gathering.
3. **More to do (new).**
   - **Dig for yourself** (goes on by itself): Blue clay, at your own pace, as other gathering goes. It needs a new kind of digging spot and no level. (S5)
   - **The wall of the old pit** (over several visits): Layer under layer: this year's mud, a black line from a fire, river sand with shells in it, a road. You read the history of the land from the top down, and it agrees with the camphor.
   - **Twelve lost things** (repeatable): Now and then the spade finds something: a spoon, a buckle, half a comb. Twelve in all, on a shelf in the shed. Somebody in the two lands knows each of them. (S15)
   - **The potter's five** (over several visits): The clay goose was one of a set. An ox, a dog, a carp, a boat. Whoever made them had a child and a good thumb.
   - **Clay to the kiln** (repeatable): Take the cart up to the Blue Bowl Kiln: two hours for a cart man, a pleasant walk for you. (S13)
   - **The blue that is blue all through** (over several visits): At the very bottom. It is cold in summer and hums faintly in the hand. The diggers call it bad clay and throw it back. (S12, Core Formation)
4. **People.** Five diggers, the cart man and his daughter. The tile makers from town, who complain about the price.
5. **By yourself.** Dig, wash, read the wall, sit in the shed out of the rain.
6. **Things to use.** Spade, trough, cart, the shelf of lost things, the old wall (S2).
7. **Cultivation.** Earth, once, when you have read the whole wall: a tenth of a level.
8. **Professions.** Feeds the clay craft. Spirit Copper turns up now and then.
9. **Repeatable.** Dig and wash clay, Dig for yourself, Twelve lost things, Clay to the kiln.
10. **Rewards and what they do.** Clay for your own pots. Five stones for a day's digging, as now. The set of five toys is furniture for your home.
11. **For good.** The shelf, filled. What became of the goose.
12. **Why come back.** Clay for the next firing, and nine more lost things.
13. **At a higher realm.** Spirit clay, a handful in a day at most. It makes the one jar that ages wine twice as quickly.
14. **Connected to.** The Blue Bowl Kiln, Willowmere's tile makers, the Joining Waters, the Camphor.
15. **Systems needed.** S2 things you can use inside a room; S5 new goods and recipes; S12 what only a trained sense sees; S13 work from place to place; S15 people who come and go.

## 13. The order I would build it in

Each step ends with you playing it. The next begins only on your yes.

| Step | What | Why here |
| --- | --- | --- |
| 1 | Game rules for S1, S3, S4, S5, S6 and S12, with tests | No Unity needed. The new goods go to the website first |
| 2 | **Willow Staff Hall, complete** | Its buildings exist. It tries usable rooms, ranks, bouts, body training, a teacher and people who remember. This is the benchmark for the rest |
| 3 | Rain Cup Spring, Two Lantern Crossing, the Clay Pits, Low Water, the Goose Drover | Little or nothing to model. They show whether the quiet places work |
| 4 | The Halfway Kettle, Nine Paddle Landing, the Joining Waters, Hoofmarsh Stud, Thornapple, Cold Pine, the Bone Gate, the Eighth Peak | Beds, visitors, deliveries, a beast of your own, going unseen |
| 5 | Save change, then the Kiln, the Bee Cliff, the Tipsy Heron, Whistling Canes | The things that ripen, and four sets of new models |
| 6 | Heronwatch, the Whisker, the Roofs Below, the Sluice, the Camphor | Boats, water and what is under it: the hardest part, last |
| Beside 2 to 6 | The towns and villages, one with each step | Willowmere town first: it has 281 buildings and the least to do |

I give no dates. The first finished place will show how long one really takes.

## 14. What I could not check

- Nothing here has been seen in the running game. The counts of buildings come from the build lists of 23 December.
- Whether a lake bed can be raised under the Roofs Below without spoiling the shore. That needs Unity.
- How heavy 25 pupils or 70 villagers are on the laptop.
- Every new name, line and book will need your reading before it ships, as with the drafts.
- Prices, chances and times in this plan are starting values. They have not been measured in play.

