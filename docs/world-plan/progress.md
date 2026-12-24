# World expansion: where each piece stands

The plan is [STEAM-WORLD-EXPANSION-PLAN.html](../STEAM-WORLD-EXPANSION-PLAN.html). The owner approved Phase 1, "Doors first", on 2026-12-24: connect what already stands, no new buildings.

A piece is **done** only when it was used in the packed game and its save opened on the website. "Engine" means the page exists and its tests pass. "Unity" means the client can reach it, compiled but not yet played.

| Door | Reached by | Engine | Unity | Used in the packed game |
| --- | --- | --- | --- | --- |
| Market | Whoever keeps a stall, or a shop's counter indoors | Yes | Yes | No |
| Town doctor | The market's page, when wounded | Yes | Yes | No |
| Restaurant | The host at the door or the counter | Yes | Yes | No |
| Teahouse and rumours | The tea master | Yes | Yes | No |
| Town request board | A guard. The boards themselves have no prompt yet | Yes | Yes | No |
| Joining a sect, missions, rank, treasury, leaving | An elder of the sect | Yes | Yes | No |
| Scripture Pavilion, tournaments | An elder of your sect | Yes | Yes | No |
| Storage ring, gear, scrolls | Cultivation menu, "What is yours" | Yes | Yes | No |
| Manual and arts | The same | Yes | Yes | No |
| Home, Beast Pen | The same | Yes | Yes | No |
| 35 books on five shelves, six of them the owner's approved new ones | The same | Yes | Yes | No |
| Craft unions | A scholar in a town | Yes | Yes | No |
| Travelling merchants | A merchant in a town | Yes | Yes | No |
| Festivals | A monk in a town | Yes | Yes | No |
| Auction | The auctioneer in the hall (they never answered before) | Yes | Yes | No |
| Ask where something is found | The market's page | Yes | Yes | No |
| Town watch: sieges, terrors, fame, the town, thrones | A guard, from the board's page | Yes | Yes | No |
| Journal, "What you have begun" | Cultivation menu, "What is yours" | Yes | Yes | No |
| Body, soul, seclusion and meridians | The same | Yes | Yes | No |
| Martial stage, gear sets | The same | Yes | Yes | No |
| Companions, masters and disciples, beasts | The same | Yes | Yes | No |
| Treasures: subduing, attuning, feeding, tempering, leads, Nascent Treasures | The same, under "You" | Yes | Yes | No |
| Gu: food, killer moves, refining | The same, under "Your people and your home" | Yes | Yes | No |
| Clan: family, standing, trading house, towns, the inheritance seal | The same | Yes | Yes | No |
| A sect of one's own, spirit veins, the lower realms | The same | Yes | Yes | No |
| Dungeons, secret realms, the realm trial | The same, under "Out in the world" | Yes | Yes | No |
| The world boss | The same | Yes | Yes | No |
| Hidden masters, graves, rough stones, the Ghost Market, the Arena of the Drowned | The same, and the tea master | Yes | Yes | No |
| Map: what a place offers, five filters | The map | Yes | Yes | No |

The check for the packed game is `unity/out/handover/doors/doors-check.py` (`-savecheck doors`, `DoorTour.cs`).

## Left out for now

- A prompt at the notice boards: their places are not known to the running game, so the lands must be built again for it.
- An inn's keeper only talks.
- A fifth art slot shows on the arts page, but the hand fight has four.
- Books on shelves in rooms: today they are read from the menu.
- Anything that wants typing: names for beasts and gear sets, an own bid at an auction. One small text box in the client answers all of it.
- Played by hand: body trials (they run by themselves), the festival's drum race, bouts on the stage (they are told).
- "What is yours" now opens on three parts, because nineteen pages do not fit one menu.
- A sect of one's own takes its specialty's name and a clan its family's, for good: both pages say so before founding. The text box above would let the player choose.
- Meeting a raid on one's own sect in person, the dungeon queue, stopping a run at a healing reserve, and reminders.
- Needs the server: Heaven's Calamity, the heavenly ranking, player duels, online sect wars, gifts.

## Missing in the built world

- Eleven lands have a teahouse or a restaurant on the website, and nobody stands there to serve. Only Cloudrest and Cinderforge have them.
- No guard stands in Blackwind Marsh or Ghostlight Fens, so neither the request board nor the watch can be reached there.
- The towns of the Valley of Wailing Souls and the Fallen Battlefield trade with nobody: the website has no settlement there.
- The map does not tell of auction houses yet (`mapWords.ts`, KITCHENS): add them once an auctioneer has been spoken to in the packed game.

## The owner's answers, 2026-12-24

- **Lore:** every entry of [LORE-TO-READ.md](LORE-TO-READ.md) may go in the game. The old soul sect stays nameless, and nothing hints at who killed it.
- **Soul sect:** visit it first, join it later.
- **Save change:** yes, once. It is built on the branch `world-save` (`src/engine/systems/known.ts`, save 171) and must be live on the website before any Steam build writes it.
- **Caves and mines:** natural caves yes, a new mine only in a land that has none.
- **Sieges:** for somebody born on Steam they start once a guard has been asked what threatens the town.

Still open: when building may start in Unity, new figures and their cost, exclusive progress in paid lands, a travel journal, the Soul Valley's realm.

## The soul sect and the orders (branch `steam-lore`, on top of `world-save`)

`src/steam/doorLore.ts`, kind `lore`, ids as in LORE-TO-READ.md. The Lamp's eleven people, its Stele, lamps, texts and welcome, and all 18 orders have their pages. Nobody stands in the world yet.

- **Errands that work:** seven of the Lamp's eight, and a thing to bring for eleven orders. They pay nothing.
- **Orders that only talk:** Straw Raft, Two Scales, Plain Cloud, Broken Oar, Red Ladle, Nightwater, Paper Knife.
- **What Unity has to tell later**, as `answer('lore', id, ...)`; none of these does anything yet: `lamp.lampwright` `shelf:first|second|third`; `lamp.bell` `rang`; `lamp.incense` `night`, then `smell:0-3`; `lamp.boy` `walked`; `order.<id>` `did:<deed>` for the ox, rope, kite, reed, winter, barley, cloud and oar.
- **Words written, waiting for the owner:** the four answers to He Anran's question about the smell, and what Luan Shuigen says of how the bed is doing (end of [LORE-TO-READ.md](LORE-TO-READ.md)); and the 258 new places ([PLACES-TO-READ.md](PLACES-TO-READ.md)).

- **Things to do** (kind `task`, `src/steam/doorTask.ts`, `src/steam/tasks/`): seventeen, all from the approved words: thirteen of the orders' people have one, and two of the Lamp's do. They pay nothing. Each is a list of parts of five kinds: marks to reach, a choice, a puzzle, a guess, something given. Any of them can ask for hours, weather, a time limit, another day or an earlier task. The new places' activities use the same parts once their words are read.
- **What Unity has to tell for them:** `answer('task', '<task>@<hour>', 'did:<mark>')` at each mark of `tasks/list.ts`, and the spoilt word (`did:down`, `did:left`, `did:spoke`) when it happens. `inHand()` gives what to light and what they hold.

- **Buildings:** eight buildings, two bridges, twelve lamps and small things and seven rooms are written in Blender code and drawn once ([lampsect-kit.md](lampsect-kit.md)). The owner said on 2026-12-24 to keep this look. They wait for the kit build, then Unity.

## New places

258 of the planned places are data that a checker holds to the game's own lists: `shared/world/places.json`, `node scripts/check-world.mjs`, and what each waits for in [places-to-build.md](places-to-build.md). Their words are drafts the owner has not read, so none may ship yet.

**Azure Cloud Foothills and Willowmere first.** What is done at their 23 places is drafted: 49 activities (51 before Willow Staff Hall's two went in) in `src/steam/tasks/drafts.ts` (branch `steam-lore`), each played from start to end by `drafts.test.ts`, which also holds them out of the game. The owner reads them with their places in [TWO-LANDS-TO-READ.md](TWO-LANDS-TO-READ.md), written by `node scripts/tasks-to-read.mjs`. A place with a yes: move its tasks to `tasks/list.ts`. The owner chose small rewards on 2026-12-24: work gives a few spirit stones or one ingredient, once a day at most, and each keepsake once. `payForWork` (`knownGive.ts`) holds the day and the most it may be worth; keepsakes are only names, shown under "What you have begun". What the places promise beyond that is not built, and the page lists it.

## Willow Staff Hall, the first place to be finished (branch `steam-lore`)

The owner took all six recommendations of [TWO-LANDS-PLAN.md](TWO-LANDS-PLAN.md) on 2026-12-24 and asked for the hall's rules in code, without Unity. **They said yes to all its words the same day ([WILLOW-STAFF-HALL-TO-READ.md](WILLOW-STAFF-HALL-TO-READ.md)), and it is in the Steam code on this branch: `schools/list.ts` and `tasks/list.ts`. Nothing of it stands in the world, and no packed game has it.** A changed word needs a new yes; a test holds the code to that page.

- **Engine** (`src/engine/systems/knownGain.ts`): one body lesson on a real day wherever it is taken, insight and a plain thing once ever at a place, arts of the two lowest realms, and a bout that hurts nobody and pays nothing. The limits are held there. A Ranked Ascent cultivator gets none of it. The save does not change shape.
- **An activity can give these** (`gives` in `tasks/types.ts`), beside its small pay.
- **A school** (`src/steam/schools/`, pages in `doorSchool.ts`): ranks, standing in five words, bouts met one of three ways, a shelf, the head's story, the yearly day and pupils. All of it is data, so another teacher needs only words.
- **New item:** the Plain Willow Staff. It is given only in the Steam world, no market sells it, and the website's codex does not count it as missing. **The website must have it first:** it goes live with save 171.
- **Tried in the packed engine** (built to a scratch folder and run with no page around it, as Unity runs it): every person and thing answers, and a season can be joined. No draft is in it.
- **Not part of that yes:** the hall's own short entry in PLACES-TO-READ.md, and the headings and button labels written in code. Nothing shows the entry yet.
- **Left before it can be played:** save 171 live on the website, this branch merged into the Steam one, a fresh `engine.js`, then the hall itself in Unity: its nine buildings, its eight people, the four things to press and the marks of its 14 tasks.
- **What Unity has to ask:** kind `school`, `willowStaffHall.<who or what>@<hour>`: the people `qiu dou sang niu ji cui meng mo`, and the things `board shelf posts rack`. A task taken up there is told its marks as every task is: `answer('task', '<task>@<hour>', 'did:<mark>')`.
- **Planned and not written:** a pupil who asks to join your own sect or household. Bouts are told, not fought by hand. The time limits at the posts (60 to 44 seconds) are guesses until somebody has run them in the world.

## Willow Staff Hall: the build sheet (2026-12-24, on paper)

- **[WILLOW-STAFF-HALL-BUILD.md](WILLOW-STAFF-HALL-BUILD.md)** says where every building, person, post and mark stands, what Blender and the code still have to make, the order of work and what proves it. The drawing, the plan entries and the script that makes and checks both are in `build/`.
- **Nothing is applied.** Unity was not opened, and `willowmere.json` is as it was.
- Checked by the script: 0 faults, and every mark the rules name has a place. Not checked: anything in Unity.
- **Found:** the middle has to move 10 m south, out of the border strip (`places.json` is corrected when it is built); the clocks at the posts are two to six times longer than a run needs; the young figures can only stand, walk and run; Unity does not ask the engine what is in hand yet.
- **Waits for:** the owner's word to build, then save 171 live on the website.

## Willow Staff Hall: the models and the code (2026-12-24)

- **Models:** the posts, the hedge, the gate bell and the five rooms are built in Blender and were looked at in pictures (`0b846573`).
- **Code:** `School.cs`, `Errand.cs` and `HallPosts.cs` are new, with small hooks in fourteen files. All three assemblies compile outside Unity, against the main folder's own libraries.
- **Read cold by a second reader** before it was saved: nine faults found and mended, among them one in the engine (what comes of a choice, as on the night at the gate, was never said).
- **Not done:** Unity was not opened. Nothing has been seen moving, no task has been played, and no test covers the C#. `willowmere.json` is as it was.
- **Look at first in Unity:** a sword stroke made with a staff; the leap from top to top; the bank of the stream, which the game finds for itself; whether the yoke sits on the shoulders.
- **Waits for:** save 171 live on the website, then the merge with the overhaul session's work and the editor being free.

## Faults of the engine, found on the way and not changed

They are in the website as well. The Steam pages refuse the press where it matters.

- `unions.ts` `sitExam` takes locked items and the last copy of a bonded treasure. `joinBlocker` does not ask whether the craft is open.
- `imprintExtras.ts` a held cart item can also be bought from the cart: two for one.
- `standingOrder.ts` resuming an order that cannot be paid deletes it, and placing one overwrites the last.
- `merchants.ts` sells in a fallen town. `auction.ts` a pass does not ask whether the hall is open, and only the last board's town takes consignments.
- `stele.ts`, `companions.ts` accept rivals the story has ended. `challenges.ts` has no top realm. `game.ts` lets a masked face fight on the stage, though the mask's own text forbids it.
- `giveToLineageDisciple` ignores ring locks. `takeDisciple` ignores the realm.
- `setTemperFood`, `setImprint`, `beginSeclusion`, `setPace`, `setDistance`, `setDualCultivation` and `pickBonusFriend` accept anything they are given. `setRoute` with the same route starts the lap again.
- `data/lateOpportunities.ts`, the saber in the ice: two answers share the id `leave`, so the last one does what the one before it does.
- `invasionBlocker`, `throneBlocker` and `answerBlocker` do not ask whether the player is sealed in seclusion.
- `quietRealms.ts` says "Gather herb gathering before anyone else".
- `secretRealm.ts` any unknown choice walks past a beast free. A dungeon started while a place is kept throws the place away. A chaos run that is resumed becomes an ordinary one. A refused start still logs that you step out and drops technique buffs.
- `worldBoss.ts` neither assault nor claim asks the realm, and a refused assault wipes the last one's result.
- `finds.ts` `sealInheritance`: sealing again stops what an earlier seal still pays out in this life, and the website does not say so.
- `treasures.ts` a founder's treasure that eats is told it is near climbing; it has no rank.
- `clan.ts` `childGiftBlocker` and `ownSect.ts` `giveToDisciple` take locked items; `dutyBlocker` and `setHerdCore` accept anything they are given.
- `veins.ts` a failed assault can kill a guard who is away, and a bond can go on pointing at a disciple who is gone.

## The places layer: how words get in, and what the client asks (2026-12-24)

- **Drafts never ship by themselves.** The game reads only `src/steam/spots/shipped.ts`. When the owner says yes to a place: add its id to `APPROVED` in `src/steam/spots/list.ts`, run `node scripts/ship-spots.mjs`, then `npm test -- src/steam/spots/gate.test.ts`. Its activities and its tune go with it. A word changed after the yes fails that test and wants a new yes.
- **Checking a land:** `npm test -- src/steam/spots/lands.test.ts -t redDust`. **The pages to read:** `node scripts/spots-to-read.mjs [land]` writes `read/<land>.md` and leaves a page with answers alone.
- **The client asks** `near/speak/answer` with kind `spot` and id `<place>.<person or thing>@<hour>`; kind `flute` and id `<place>@<hour>`, or empty away from any place.
- **`changed(land, hour)`** gives, for each place that has shipped: `people` here now (`id`, `name`, `look`), `things`, `hints`, and the objects `there` and `gone`. Ask on coming in, at each hour, and after an answered page.
- **Sit** answers with no page and the seat's words as the toast; the engine already meditates. **A bed** answers with `wakes`: the hour to set the client's clock to.
- **Also in `changed`:** `marked` (places a keepsake put on the map), `feather` (they carry the goose feather and somebody faint is there), `faint` on a person, and `places`. **In hand:** `spoils` (the words that spoil the open part) and `opens` (a mark's hours, `[from, until]`).
- **Kind `own`:** ids `boat` and `beast`, answered like a person. No key and no line when they have none.
- **Keepsakes** have a page each, under deeds and on the shelf at home. `node scripts/keeps-to-use.mjs [land]` lists those without a `use`. Fields for crafts, sects and keepsakes: `night/CRAFTS-FIELDS.md`.

## The night of 24 December: everything that needs no Unity

- **Begin with [night/MORNING.md](night/MORNING.md)**: what there is, what the owner reads first, what comes after. Decisions: [night/FOR-THE-OWNER.md](night/FOR-THE-OWNER.md).
- **Checked:** 56 test files of the Steam code and its systems, 2,004 cases, all pass; the whole typecheck is clean; the C# compiles outside Unity. `check-world` shows one fault on purpose (Willow Staff Hall's short description is not marked as read).
- **Not checked:** anything in Unity. No new place is done by this page's own rule.
- **Before a merge:** saves 171 and 172 live on the website, the overhaul's pack agreed, then the whole kit built once, `engine.js` built again, and the ten steps in [night/UNITY.md](night/UNITY.md).
