# Playing the Steam game with friends: the plan

Written 2026-12-23. On paper only: nothing here is built, and nothing has been installed. Work on it
starts after the world overhaul.

## For the owner, in plain words

**What it is.** You invite Steam friends into your world. One player's PC hosts; there is no server to
rent. You see each other walk, ride and fly, then fight beasts together, then bosses.

**What stays yours.** Your cultivation, save, stories, finds and time away. Your own game goes on working
out every reward you get. A friend's PC can never send you an item, a level or a save, so it has no way
to reset or damage yours. A cheating friend could make your fights easier, harder or
pointless while you are together. Leave the visit and it stops.

**What is shared.** Where everyone stands, the time of day, the weather, and the beasts you fight together.

**Talking.** You hear friends by how near they are: clear beside you, fading as they walk away. The microphone is off
until you turn it on, and then only while you hold a key. Nothing is ever recorded.

**If the host leaves,** the visit ends gently. Everyone stays where they stand and carries on alone.

**What it needs.** A free networking tool called FishNet, joined to Steam's own connections. No monthly
cost. Steam must approve your developer account before friends can join through Steam, but the first
proof does not need Steam at all.

**The order.**

1. *A private proof:* two copies of the game on this PC, two players who see each other walk and fly.
2. *Walk together:* up to 4 players, emotes, one sky, and voices heard by nearness.
3. *Fight together:* the hunting grounds.
4. *Bosses, friendly duels, and up to 8 players.*
5. *Sect halls and gifts,* then *bigger servers,* each with its own plan later.

**The biggest risks.** The laptop has never been measured in the new world, so I can't yet promise it can
draw 8 players. The fights were built for one player and are the largest piece of work; I expect the walking
part to be much easier. And flying today is only a tool for looking round while the world is built.

**What I need from you:** five answers, in part 10. None is urgent before the overhaul ends.

---

*How to read the rest.* `Game/` means `unity/AscendantDaoSteam/Assets/Scripts/Game/`. Line numbers are
from 2026-12-23 and will move, because the overhaul is still editing these files. **(guess)** marks a
number or size nobody has measured.

## 1. What today's game assumes about one player

There is no networking in the project today (`unity/AscendantDaoSteam/Packages/manifest.json` has no
such package). The world is loaded in pieces around one player, and about twenty systems keep a single
"the one here" that everything else asks.

### Easy to share

| System | What it assumes now | What sharing takes |
| --- | --- | --- |
| Walking | One `Walker` reads this PC's keys (`Game/Walker.cs:244-251`). It picks its own animation from its own speed (`:268-284`) | Send position, facing, speed and the name of the animation. The friend is a plain figure that follows those, **not** a second `Walker` |
| Riding and flying | Both are states, not animations: the figure plays "Idle" (`Walker.cs:225, :271`) while other code poses it (`Game/Mount.cs:83-135`, `Game/SwordFlight.cs:62-91`). Both pieces need a real `Walker` | Send "riding" or "flying" and the speed. Teach both pieces to pose a friend's plain figure too. A little more work than walking |
| Time of day | One clock, 24 real minutes a day (`Game/DayClock.cs:20`) | The host sends the hour now and then; guests ease to it |
| Weather | Worked out from land, day, hour and season by one fixed rule (`src/world3d/sky.ts:132`, asked in `src/steam/engine.ts:325-330`). The day and season come from **your own save**, so two friends have different weather today | The host sends its day and season; each PC works out the same weather from them. The engine's `sky` takes only land and hour today, so it needs a small addition |
| Friendly duels | A practice bout with 100 health each, no engine and no loot (`Game/Sparring.cs:1-2, :23`). Only the automatic character check starts it (`Game/CharacterCheck.Combat.cs:56`); players have no such bout | A good pattern to copy |

### Hard to share

| System | Why |
| --- | --- |
| Beasts | The herd's thinking runs in Unity and knows one "you" (`Game/Herd.cs:336, :362`). Beasts appear at random places (`:231, :253`) and are numbered by a local counter (`:253`), so two PCs would have two different herds. One herd is out at a time (`Game/Hunts.cs:31`) |
| Beasts' health | The engine keeps each wound in memory and counts **only this player's** blows (`src/steam/hunts.ts:32, :118-132`) |
| Hunting where a friend is | The engine refuses a hunt in a land your own cultivator has not travelled to (`src/steam/hunts.ts:51-61`) |
| Terrors (the land bosses) | Fought once a life, and whether one is there depends on your own save (`src/steam/terror.ts:32-33, :95-119`). A friend may have killed it already, or not have found its lair, which takes 40 kills in that land (`src/data/terrors.ts:24`) |
| Pausing | Opening a page holds the whole herd still (`Hunts.cs:70`). One friend's menu must not freeze everybody's fight |
| The ground itself | Only the land near **one** focus is loaded, about 770 m (`Game/TileStreamer.cs:41, :44`). The host has no ground where a friend in another land stands, so the host cannot move beasts there |
| Caves | Each cave is built far below its mouth and one is lit at a time (`Game/Underground.cs:18, :62-77`). A friend inside must be hidden from everyone outside it |
| Rooms | Rooms load near this player and doors open for this player (`Game/Doorway.cs:127-134` for great buildings, `:178-193` for the rest). A friend can seem to walk through a shut door |

### Should stay each player's own

| System | Why |
| --- | --- |
| Cultivation, bag, stones, levels | The engine runs on each PC (`Game/EngineHost.cs:142`), and it is the only thing that writes progress (`docs/CROSSPLAY-DESIGN.md:11`) |
| Stories and talk | Nothing is stored or paid by the story sights, and what is done is asked of your own engine (`Game/Stories.cs:7-10, :144-151`). Some show only at a certain hour or weather (`:168-169, :189-193`), so the host's sky decides which of yours can show during a visit |
| Finds and landmarks | Your own engine opens them (`Game/Folk.cs:242-257`, `Game/SecretFind.cs`) |
| Gathering and work | Your own engine, and plants grow back by your own save (`Game/Acts.cs`, `Game/GatherNode.cs`) |
| Travel by map | Changes your own save's land (`Game/MapScreen.cs:436-450`) |
| Townsfolk, birds, small animals, wonders | Townsfolk follow the hour from a written list (`Game/Crowd.cs:1-5`), so friends sharing an hour should mostly see the same people without anything being sent. Birds and small animals come partly by chance and will differ. That is fine, and much cheaper |

### Small things that will bite

- **T hurries the clock 60 times for any player** (`DayClock.cs:46-49`). With friends, it must be off.
- **Grass bends for 8 "feet" only**, the first to register, not the nearest (`Game/Breeze.cs:11, :41`). Eight players with mounts and beasts go past that. Sort by distance.
- **The background slow-down** (5 frames a second when minimised) belongs to the old test town
  (`Game/Route.cs:171, :354-373`); nothing in the streamed world calls it. If it is added there, a
  minimised host must keep its beasts moving.
- **Sudden jumps.** Map travel, ferries, caves and being driven off all move a player at once. The message must say
  "jumped", or a friend's figure will streak across the land.
- **Flying is not a player's power yet.** The code calls it a way to look round while the world is built, free and
  asking no realm, "kept apart from the flight a player will earn" (`Walker.cs:170-174`). See part 10.
- **One-player shortcuts** (`Here`, `Now`) sit in `Acts`, `Folk`, `Hunts`, `Stories`, `Ferry`, `Underground`,
  `Weather`, `DayClock`, `TileStreamer` and more. They can stay, because they mean "the player at this PC".
  Friends are a new, separate list. That avoids rewriting twenty systems.

## 2. Who decides what

**The rule: your PC judges what happens to you. The host judges what everyone shares.**

| Thing | Who decides |
| --- | --- |
| Where a player is | That player's PC |
| Who may join, the hour, the day, the season | The host |
| How beasts move, whom they chase, when they swing | One PC "keeps" each hunting ground: the first player there who may hunt it. If they leave, the next such player takes over |
| Your blow: hit, miss, how hard | Your own engine, as now (`Hunts.cs:327`) |
| A beast's health | The keeper adds up the blows everyone reports and says what is left. Each beast's full health is the same number on every PC (`m.hp`, `src/steam/hunts.ts:120`), so a share of it means the same to all. One exception: a terror you have studied has a fifth less (`src/steam/terror.ts:133-136`). In company everyone uses the full number |
| Whether a beast's blow hits you | Your own PC: you dodge what you see (`Hunts.cs:349-364`). A slow line never cheats you of a dodge |
| Loot, stones, experience | Your own engine only |
| Stories, finds, gathering | Your own engine only |
| Weather | Worked out on each PC from the host's day, hour and season |

**Why a keeper and not simply the host?** The host's PC does not have the ground loaded in another land.
With a keeper, friends can hunt in Azure while the host walks in Frostpeak.

**Rewards in a shared fight.** This is the most important rule in the plan.

- *Ordinary beasts:* when a beast falls, the part **you** took off it goes onto your tally for that kind. A full tally pays
  one ordinary kill. A beast that goes home and heals first pays nobody. Nobody can be carried.
- *Never more beasts than alone:* at most four paid kills in any 25 seconds, which is what one ground gives alone
  (`src/data/hunt.ts:71-73`). It is one allowance for each player, over all grounds, and your own PC keeps it. A kill over it waits its turn.
- *Your part is counted twice over:* the keeper says how much of each blow it accepted, and your PC counts the smaller
  number. Your part of one beast can never pass its full health.
- *Friends share the herd.* With four strong players on four beasts, each would earn **less** than alone. So a
  ground needs more beasts, or quicker ones, when more people are there. How many must be tuned by measuring.
- *Ground lords and terrors:* waiting for a full tally would feel bad, so everyone who did a fair part is paid once, in
  full. Fair part: one eighth **(guess, to be tuned)**. The number is fixed in the game, never worked out from how many
  players another PC says there are. Below it you are paid nothing, and the game says so.
- *A lord pays no more often than its own return time* on your PC (as alone, restarting the game clears that wait). *A terror
  pays once a life,* which the save itself remembers.
- *Already paid, or not allowed yet:* a lord you were paid for a moment ago, a terror you have slain, or one whose lair you
  have not found. You may help, and are paid nothing, and the screen says so. Today's engine refuses such blows outright
  (`src/steam/hunts.ts:113`, `src/steam/terror.ts:106, :124-130`), so this is new work.
- *Studying a terror* makes it weaker alone, but not in company, so that work is worth nothing with friends. If the others leave
  in the middle, the fight goes on at the number it has.

This makes bosses easier to earn in company than alone: an eighth of the work for the whole reward. That is a choice, and it is
question 2 in part 10.

Tallies are kept in memory, as wounds are today. Quitting loses at most part of one beast of each kind, and your part in a boss.

**When things go wrong.**

| Case | What happens |
| --- | --- |
| The host leaves or crashes | The visit ends with a line on screen. Everyone keeps standing where they are, alone, with everything earned. Beasts go home whole. Passing the host's place to another player can come later |
| The keeper of a ground leaves | The next player there takes over; the beasts carry on from where they were last seen |
| A slow connection | Friends are drawn about a fifth of a second late and smoothed **(guess)**. After about 2 s of silence the figure stands still; after about 15 s it fades and that player has left **(guess)** |
| Players in different lands | No figure is drawn, only a name and land in the list and a dot on the map. Few messages are sent. Fights are separate |
| Very different power | Nothing is scaled. A strong friend ends a beast quickly and earns their own share; a weak one earns what their own blows did, and nothing from a boss if they fell short of a fair part. The engine's own rule about lands still decides where each may hunt |
| A weak friend in a deadly land | They may walk and watch if they got there themselves. Their engine refuses the hunt, as now |
| Someone opens a page in a fight | The fight goes on, for them too: beasts keep after them and blows can land. Otherwise any menu key would be a free escape, which the solo game closed on purpose (`Herd.cs:349-356`, `Hunts.cs:257-262`). The herd must still be told where they stand; today a page hides it (`Hunts.cs:69-71`). Someone alone at a ground keeps the solo pause |
| Someone falls | They are driven off to where they came in, as now (`Hunts.cs:367-378`). The fight goes on, and their part still counts if the beast falls without healing. Today a fall heals the whole herd (`Hunts.cs:369`, `Herd.cs:327-328`), wipes every wound (`src/steam/hunts.ts:176`), ends a terror's fight (`src/steam/terror.ts:250-253`), and walking 215 m off wipes it all again (`Hunts.cs:22`). All of these must change |

## 3. Saves

**No change to the save's shape. `SAVE_VERSION` stays 170** (`src/engine/state.ts:31`).

**What travels between PCs is a short, fixed list:** hello and game version, name and look, position and
animation (or "jumped"), emote, hour/day/season, "this beast is here, doing this, after this player", "I took this share
off it and stunned it this long", "this much is left", "it fell", "you keep this ground now", "you are removed", a scrap of
voice, a short typed line, and later the blows of a friendly duel. There is **no message** for an item, a reward, a save, a level or a piece of code. A
message of any other kind, too long, too frequent or out of range is dropped, and a player who keeps
sending them is removed.

**What a friend with a cheating PC could still do.** They could lie about where they stand, or say a boss
is nearly dead or never dies. What that could do to you:

*In your favour:*

- on ordinary beasts, tame ones that never run short. You would still be paid for no more **beasts** than one ground gives
  alone, but they could all be the best kind. On the grounds worked out so far that is up to about twice the usual stones and experience, and more of that kind's own drops;
- on a lord, a quicker kill, no more often than its return time;
- on a terror, an easier kill, once a life.

*Against you:*

- claiming every wound as their own, so you earn nothing;
- making a beast swing without rest until you are driven off. Your PC must refuse blows that come faster than that beast's own
  pace; today only the herd keeps that pace, not the engine (`src/engine/systems/hunt.ts:111-142`).

Neither can touch what you already have, beyond what losing a fight costs today. Leaving the visit ends it.

They can cheat on their **own** PC and save, exactly as today. This plan makes that neither better nor worse.

**Where you stand and the hour.** The game saves both (`Game/SaveKeeper.cs:274-280`). A guest is living in
the host's hour, so the guest's own hour must be kept running to one side and saved instead; today the live clock is
written (`SaveKeeper.cs:280`). The save
can already say "stands in one land, counts in another" (`SaveKeeper.cs:271-276`), which is just what a
visit needs.

**The website's shared account and ranking checks.** The website limits how fast a realm, power or fortune
may grow (`supabase/migrations/017_ranking_speed_limits.sql`), caps kills against time played (`025`), caps
wealth by realm (`023`) and keeps edited saves off the boards (`027`). Ordinary beasts pay
for no more kills than one ground gives alone. Bosses come easier, but only at their own return time or once a life. I expect none
of these checks to need changing **(guess)**; bosses also count toward the "most feared" board
(`src/engine/systems/heavenlyRanking.ts:84`), so the pacing reports must confirm it before release 2. One rule to add:

- **Season cultivators (Ranked Ascent) cannot join.** The season pays by hand-kill time
  (`src/engine/systems/hunt.ts:173-182`) and is replayed by the server; it is not in the first Steam release
  anyway (`docs/STEAM-UNITY-PLAN.md:443`).

**Why not reuse the season's pace guard** (`hunt.ts:173-182`)? It asks for time to fight the foe's *whole* health, so it
could sometimes refuse, without a word, someone who fairly did an eighth of a boss. It also writes into the save. The limits in part 2
do the job in memory instead.

**The engine needs additions** in `src/steam/`: tell it what share of a beast is left, let it count your own part, pay by
the rules above, let someone help with a boss they cannot be paid for, refuse blows that come too fast, and take the host's day and season for the
weather. That is new code with its own tests, and nothing new in the save.
Any bonus your cultivation takes from the weather stays with your own save's weather, so during a visit it may not match
the sky you see.

## 4. Which networking tool

**My pick: FishNet, with its Steam add-on (FishySteamworks) and Steamworks.NET.** All free.

| | FishNet | Unity Netcode for GameObjects | Mirror | Photon Fusion 2 | PurrNet |
| --- | --- | --- | --- | --- | --- |
| Newest | 4.7.5, 8 Dec 2026 [1] | 2.14.0, listed as **pre-release** for 6000.6 [2] | 96.11.6, 18 Nov 2026 [3] | current | active this week, no numbered releases listed [4] |
| Unity 6000.6 | Release notes say it compiles clean on 6.6 [1]; its compatibility page does not list 6.6 yet [5] | Yes, as pre-release. Version 3 asks for Unity 6000.7 [6] | Not named. Names up to 6000.1 [3] | Not checked | Says Unity 2022 and newer [4] |
| Steam connections | Add-on by the same author, last changed 2 Dec 2026 [7] | Only a community add-on, made for Unity 2020.3, "not an official Unity product" [8] | Community add-on, last changed 17 Nov 2026 [9] | Uses Photon's own cloud, not Steam [10] | Included [4] |
| 4 to 8 players, one hosts | Yes | Yes | Yes | Yes | Yes |
| Rented server later | Yes, with a guide [11] | Yes [12] | Yes | Yes | Not checked |
| Price | Free. A paid Pro version exists; we need nothing in it [13] | Free | Free | Free to 100 players at once, then $8 a month to 200 and $125 a month to 500 [14] | Free |
| Licence | Apache 2.0 | Unity Companion: only for use with Unity | MIT | Commercial | MIT |

**Why FishNet.** It is the only one of the free, established ones whose own notes name Unity 6.6 as working.
It can send plain messages without putting network parts on objects in the scene [15]. That matters here,
because the world is loaded and thrown away in pieces. It has a built-in "pretend the line is bad" test [16],
and an ordinary connection for testing two copies on one PC without Steam.

**Second choice:** Unity's own Netcode, if FishNet disappoints. It is safe as a company product, but its Steam
part is old and its next version wants a newer Unity than ours. **Not Photon:** it brings a monthly bill and
another company's servers.

**Guard against a wrong choice.** The game talks to one small file of our own ("send this", "this came"). Only
that file knows FishNet. Changing tools would then mean rewriting one file, not the game.

**Steam's own part.** Steam can pass all traffic through its relays so players never learn each other's
addresses [17]. But Steam may also make a direct connection [18], and a setting controls that [19]. The Steam
add-on leaves the setting alone (it connects with an empty options list [20]), so **we must turn direct
connections off ourselves** on both sides, and test it. Steam also gives private, invitation-only
rooms [21] and proof of who someone is [22].

**Could not be confirmed.**

- FishNet on exactly 6000.6.7f1. "6.6" is named; our exact build is not. The first proof will show it.
- What Steam charges for relayed traffic. Its pages do not say. I found no mention of a fee.
- Whether two Steam accounts can run on one PC. Mirror's Steam add-on says you need two PCs and two accounts [23].
  So the Steam test will use this PC and the laptop.
- Whether we may test with Valve's example app before ours is approved. I would wait for our own.
- What becomes of Unity's Netcode after 6.7.

## 5. Drawing eight players

**What one player costs,** counted from the model files in `art/models/`:

| Part | Triangles |
| --- | --- |
| Player body (67 bones, 1 material) | 40,000 |
| Sword and scabbard (7 materials) | 1,100 |
| Mount (the stand-in used today) | 9,905 |
| **One rider** | **about 51,000** |
| **Eight riders** | **about 408,000** |

Shadows draw many of these again: up to four more times on High, once on Lighter
(`Assets/Editor/ProjectSetup.cs:19-20`).

**Against the budget.** The masterplan allows about 3 million triangles and 2,000 draw calls
(`docs/STEAM-WORLD-MASTERPLAN.md:64-69`). Eight riders side by side are about 14% of the triangles before
shadows, and at nine materials each about 72 draw calls, or up to about 360 with High's shadows. That is a lot for
eight figures, but not hopeless.

**The time we have.** On this PC the views measured on 18 December take 2.0 to 5.6 ms a frame, against a limit of 8 ms
(`unity/out/handover/world-overhaul/PERFORMANCE.md`). That leaves room. Those are standing views, not walking
or flying.

**The laptop is the real question.** Its limit is 16.7 ms a frame (60 a second). It **has not been measured** in
the new world; the same file says so. The old test town took 9.1 to 11.1 ms there on the fuller setting
(`docs/UNITY-PROTOTYPE-REPORT.md`), and the new world is larger. So nobody can honestly promise 8 on the laptop yet.

**What to do, in order.**

1. Measure the laptop alone, in the finished world, on High and on Lighter. This comes before anything else.
2. Make lighter copies of the two player bodies: about 12,000 triangles from 15 m and 3,000 from 40 m
   **(guess)**. Today the player has one weight only (`Assets/Editor/FoothillsBuilder.cs:220-221`), while
   townsfolk already have a near and a far one (`Assets/Editor/FoothillsPeople.cs:162-164`).
3. Far friends: fewer animation steps, no shadow, sword and scabbard as one piece.
4. Take one or two townsfolk away for each friend in sight. A town already draws up to 90 people, 40 on Lighter
   (`Game/Crowd.cs:47`).
5. Beyond about 300 m: only a small name mark **(guess)**.

**Pass mark:** on the laptop on Lighter, eight riders in the busiest market keep under 16.7 ms. If not, the cap on
players stays at 4.

## 6. The smallest first step

**Two copies of the packaged game on this PC. Two players in Azure Foothills who see each other walk, run, ride
and fly.** No Steam, no fights, no menus, not for players.

- Each copy starts with its own throwaway save folder and a test cultivator (`-account` and `-testcultivator`,
  `Game/SaveKeeper.cs:78-81`) under `unity/out/`. The two get **different** days and seasons, or "same weather" would prove nothing.
- One starts with a new launch word that means "host", the other with "join this PC". The project already allows
  two copies at once and keeps running in the background (`ProjectSettings/ProjectSettings.asset:90, :102`).
- The players are steered by a script (`Walker.steerTo`, `Walker.cs:38, :233`), with a small scripted climb added,
  because that steering cannot rise in the air today. No real keys are used.
- `Reference/Mistakes.md` says never to run two game windows at once in checks; doing so once gave 32 false
  failures. This test needs two, so it is a deliberate exception. No frame times are taken from it.

**It works when all of these are true:**

1. Each sees the other within 5 seconds of joining, and gone within 20 seconds of leaving.
2. For 10 minutes, the friend's figure is within half a metre of the true place while walking and 3 m while
   flying fast, once the drawing delay is taken off **(guess at the limits)**.
3. The right animation plays: stand, walk, run, ride, fly, land. No sliding feet, no figure under the ground.
4. The same holds with a pretended bad line: 150 ms delay, 2 in 100 messages lost.
5. Both copies show the same hour and the same weather.
6. Both saves open cleanly afterwards, and match a control run played alone for the same time. This needs a small check of
   its own: `npm run crossplay` reads fixed folders, skips missing ones, and does not look for extra things in a save.
7. When the host is closed abruptly, the guest plays on alone and saves.

**So the solo game is not disturbed:**

- Without the launch word, no network code starts and no connection opens.
- Work happens in a separate copy of the project and a separate build folder, after the overhaul lets go of
  Unity. Only one session uses Unity at a time.
- The usual solo checks (`unity/tools/save-check.py`, the people and hunt checks, the views) are run before and
  after and must match, frame times included.

**Second half of the proof,** once Steam has approved the account: the same test over Steam between this PC and the
laptop with two Steam accounts, and a check that neither PC learns the other's address.

## 7. The releases

Sizes are **guesses** in weeks of work at the overhaul's pace, with nothing else going on.

| | What the player gets | Main risks | Size (guess) |
| --- | --- | --- | --- |
| **0. The proof** (not released) | Nothing yet | FishNet and our Unity disagree | 1 week |
| **1. Walk together** | Up to 4 players, the host included. Walk, ride and fly together, names over heads, six or so emotes, one sky and one hour, friends on the map, voices by nearness, a short typed line | Steam approval. The laptop's speed. Figures in caves and doorways. Voice arriving late or echoing | 4 to 6 weeks, voice being 1 to 2 of them |
| **2. Hunt together** | The hunting grounds with friends: one herd, shared wounds, your own spoils | The biggest change: beasts that know several players, handing over a ground, fair pay | 4 to 6 weeks |
| **3. Bosses and duels, up to 8** | Ground lords and terrors together. Friendly duels with nothing at stake. 8 players if the laptop passes | Terrors differ by save. Balance: bosses may fall too fast | 3 to 4 weeks |
| **4. Sect halls and gifts** | Meet in your sect's hall; hand a friend the daily gift face to face | Needs real accounts in the Steam game first | Own plan |
| **5. Bigger servers** | More than friends | Rent, rule-breaking, moderation | Own plan |

Each stands by itself: release 1 is already a reason to invite a friend, even if release 2 is late.

**About trading.** I advise against handing items from one player to another directly. A save lives on its own PC,
so someone could give an item away, put back an older copy of their save, and have it twice. The website avoids this
on purpose: a gift travels only as a kind of gift, and "nothing of value travels between accounts"
(`supabase/migrations/006_friends_gifts.sql:6-8`). Release 4 should use those gifts. Real trading would need a
server that both players trust.

**About bigger servers.** Two things here help later: messages that do not depend on who hosts, and "keepers", which
let a rented server pass messages and settle quarrels without loading the world. But a server where strangers meet
must judge fights itself. That needs the ground and the beasts running on it, and is a large job of its own.

**What must be true first.**

1. The world overhaul is finished, so nobody edits the same files.
2. The laptop has been measured.
3. For release 1: the Steam account approved, the Steam app made, and the Steamworks step of the Steam plan
   (`docs/STEAM-UNITY-PLAN.md:109`). Website sign-in is **not** needed until release 4.
4. For flying together: your answer to question 5.

## 8. Safety and privacy

- **Who can join:** Steam friends, by invitation only. No public list, no codes to pass round, no strangers.
- **Friends of friends:** the host invites. A guest's friends can only come if the host asks them.
- **Leaving and removing:** the host can remove anyone, and they cannot return to that visit. Anyone can leave at any moment.
- **Blocked people:** someone you have blocked on Steam cannot join you. If they are already in a friend's visit, the
  game says so before you go in.
- **Names:** the Steam name, passed through Steam's own word filter [24], cut to a fixed length and shown as plain
  text. The cultivator's name may stand beneath it, treated the same way.
- **Talk:** voices by nearness and short typed lines, between friends in the visit only. The microphone is off until you turn it on. See part 9.
- **Addresses:** all traffic through Steam's relays, direct connections turned off (part 4). The game never shows,
  stores or logs an address.
- **What friends can see:** your name, look, mount, realm and where you stand. Not your bag, stones, story, account or email.
- **Proof of who is who:** Steam's own tickets [22], checked by the host.
- **Same version only:** a friend on another version of the game is told to update, and does not join.
- **Nothing kept:** no record of visits is sent to us.

## 9. Voices heard by nearness

Added 2026-12-23, when the owner asked for it. For friends in a visit only.

### Which tool

**My pick: Steam's own voice recording,** sent over the connection we already have. The game asks Steam for the
packed sound, sends it, and the friend's game asks Steam to unpack it [25]. Steam does not send it for us [25].

| | Steam Voice | MetaVoiceChat | Dissonance | Vivox (Unity) |
| --- | --- | --- | --- | --- |
| Price | No price stated; part of the Steam tools we need anyway | Free | $60, shown as half of $120 [28] | Free to 5,000 players at once, then $2,000 for each 5,000 [29] |
| Licence | Steam's own terms | MIT [27] | Unity Asset Store [28] | Not found |
| Newest | Not stated | Last change 28 Aug 2026 [27] | 9.0.9, 27 Apr 2026 [28] | 16.13.0, date not shown [30] |
| Works with FishNet | We send it ourselves, about one file | Yes, built in [27] | Through a community add-on, last changed 30 Apr 2026 [31] | Has its own service |
| Heard by nearness | We place the sound on the friend's figure | Yes [27] | Yes | Yes [30] |
| Needs another company's service | No, only Steam | No [27] | No | Yes, a Unity account and service |
| Works without Steam running | No | Yes | Yes | Yes |

**Why Steam.** Nothing to buy and no new account. It respects Steam's own punishments: someone who is chat
restricted gets the answer "The user is chat restricted" instead of sound [26]. It keeps recording briefly after the
key is let go, so last words are not cut off [32].

**Second choice: MetaVoiceChat,** if Steam's sound is poor or too late. It is free, made for exactly this, and FishNet's
own list names it [33]. It would also let the two-copies test on one PC include voice. Its page says about a fifth of a
second of delay and no echo removal [27]. **Not Vivox:** a second company's service is not worth it for eight friends.

### What the player hears

All distances are **(guesses)**, to be tuned by ear.

| | Clear within | Silent beyond |
| --- | --- | --- |
| On foot | 5 m | 40 m |
| Either one riding | 8 m | 60 m |
| Both flying | 15 m | 120 m |

- **Measure from the player, not the camera.** The game's ears sit on the camera, up to 12 m behind
  (`Game/FollowCamera.cs:24`), so loudness must be worked out from the two figures.
- **Walls:** cheap, because the game does it already. Sounds in another building are dulled and cut to about a third
  (`Game/SoundBook.cs:137-148`). Voices should use the same rule.
- **Caves:** two friends in the same cave hear each other with a light echo. One inside and one outside hear nothing. Great
  halls can have the echo too. The game has no echo today, so this is new but small. It is the first thing to drop.
- **Different lands:** silence. The host does not pass the sound on at all.
- **A channel for the whole party?** I would leave it out at first. Steam friends can already call each other through
  Steam at any distance, and hearing everyone everywhere would spoil the nearness. It is easy to add later.

### Controls

- **Off until turned on.** The first time, one plain page says who will hear you and that nothing is kept.
- **Hold to talk** by default, on V, which nothing uses today (`Game/Controls.cs`). The key can be changed. An open
  microphone is a choice in Settings, never the default.
- **A mark** over the head of whoever is speaking, and beside their name in the list. Your own mark shows when you are sending.
- **For each friend:** a volume slider and a mute. Mutes are remembered on this PC only.
- **"Do not hear voices"** is one switch, separate from your microphone. Someone who only wants to listen simply never
  turns the microphone on.
- **Its own volume.** Today "Effects volume" turns down everything the game plays (`Game/Settings.cs:41`,
  `Game/Menus.cs:55`). Voices must be set apart from it, or turning down effects would silence friends.
- **A page or a fight does not cut you off.** Hold to talk works while a page is open, except while typing.

**A typed line for people without a microphone.** Press Enter, type up to about 100 letters **(guess)**; it shows over your
head for a few seconds and in a short list, to friends as near as a voice would carry. It passes Steam's word filter [24],
is shown as plain text, and is gone when the visit ends. It is small, and it also helps people who cannot hear or speak. I would include it.

### Safety

- **Never recorded, never stored, by us or by the game.** No sound is written to disk.
- **It never passes through a server of ours.** It goes through Steam's relays to the host's PC, which passes it on to those near
  enough. So **the host's PC receives every voice**, even one the host is too far away to hear. A cheating host could
  listen, and any friend could record with other software. The first-time page should say so honestly.
- **Mute** is by the player's own PC and works at once. Removing someone from the visit ends their voice too.
- **Limits:** voice is held to a fair amount each second, like every other message, so nobody can flood the others.
- **The privacy text** on the website (`src/ui/pages/LegalPage.tsx`) needs a new paragraph before release: voice and typed lines go to the
  friends in your visit, through Steam, are not kept, and the microphone is off until turned on.
- **The store page** should say: online co-op for friends, voice chat by nearness, a microphone is optional, and what
  friends say is not moderated. That is my advice; I found no Steam rule with this wording.

**Steam's rules, as they stand today.**

- A Content Survey must be filled in before review. It has three parts, general, mature and AI content, and makes the age ratings [34].
  Its public page does not mention voice or text chat. The real questions are only seen once our app exists; answer
  them then with voice in mind. A few answers cannot be changed after approval without asking Steam [34].
- Nobody under 13 may have a Steam account [35], and players agree not to harass, threaten or use abusive language [36].
- I found no Steam page that demands our own reporting tool or a privacy text for voice. That is not proof that no
  rule exists: the full agreement you sign with Steam was not read.

**Before strangers may speak to each other** on bigger servers, all of this must exist: a way to report someone with a person
who answers, blocking that lasts, removal and bans, an age check or voice off for the young, voice off by default toward
strangers, and advice from someone who knows the law on children's safety online. Until then, **big servers have no
voice between strangers.** That belongs in their own plan.

### When, and how big

**In "Walk together", after the private proof,** as its last piece. Being heard is half the joy of walking together, and it needs
only what that release already has: a connection, friends' figures and their places. If it is late, the release can go out without it.
Size: about **1 to 2 weeks (guess)**, typed line included.

It works when, between this PC and the laptop: words are clear at 5 m and gone at 40 m; the delay feels natural, under about a third of a
second **(guess)**; walls dull it; mute is instant; nothing is sent while the key is up; and the frame time does not change
noticeably with everyone talking. Steam's recorder needs Steam running, so this waits for the second half of the proof.

**Could not be confirmed:** how much data Steam's voice uses (I expect a few kilobytes a second for each speaker, a guess); whether it removes
echo or noise; whether Steam charges for it; whether Dissonance's FishNet add-on works with today's versions.

## 10. Questions for the owner

1. **When the host leaves, may the visit simply end, with everyone carrying on alone?**
   *I recommend yes.* Passing the visit to another player is a lot of work for a small gain. It can come later.
2. **Should friends earn together about what they would earn alone?**
   *I recommend about the same on ordinary beasts, and one full reward each for bosses, for everyone who did a fair
   part.* Bosses would then be easier to earn with friends than alone. A lord also leaves things you need for the next
   body or soul realm, so friends could speed that up. The strict choice is to split a boss's reward, but that
   feels mean.
3. **May a friend join you in a land their own cultivator has not reached?**
   *I recommend: yes if they walk or fly there, but no jumping straight to you, and no hunting there until they
   have made the journey.* That keeps your road worth walking.
4. **Paid lands: must every friend own the land you visit?**
   *I recommend yes, each needs their own copy.* Azure Foothills is free, so any friend can always play with you there.
5. **May everyone fly when friends play together?** Flying today is a free tool for looking round, not the flight a
   player will earn.
   *I recommend that flying follows whatever rule the solo game has on that day.* If you want earned flight, settle
   that before release 1, so friends never lose something they had.

I have settled one thing without asking: 4 players first, and 8 only once the laptop passes. A smooth four is better
than a stuttering eight.

## Sources

All read on 2026-12-23.

1. FishNet releases: <https://github.com/FirstGearGames/FishNet/releases>
2. Unity 6000.6 manual, Netcode page: <https://docs.unity.com/en-us/engine/6000.6/manual/packages-list/packages-all/pack-preview/com-unity-netcode-gameobjects>
3. Mirror: <https://github.com/MirrorNetworking/Mirror>
4. PurrNet: <https://github.com/PurrNet/PurrNet>
5. FishNet, Unity compatibility: <https://fish-networking.gitbook.io/docs/overview/readme/features/unity-compatibility>
6. Netcode 3 package file, seen in a third-party copy, not on Unity's own site: <https://github.com/needle-mirror/com.unity.netcode.gameobjects>
7. FishySteamworks: <https://github.com/FirstGearGames/FishySteamworks>. It needs Steamworks.NET (MIT, newest 30 Oct 2026): <https://github.com/rlabrecque/Steamworks.NET/releases>
8. Unity community add-ons: <https://github.com/Unity-Technologies/multiplayer-community-contributions>
9. FizzySteamworks: <https://github.com/Chykary/FizzySteamworks>
10. Photon Fusion network types: <https://doc.photonengine.com/fusion/current/manual/network-topologies>
11. FishNet documentation, "Building a dedicated server": <https://fish-networking.gitbook.io/docs>
12. Unity Netcode, client and server: <https://docs.unity3d.com/Packages/com.unity.netcode.gameobjects@2.14/manual/terms-concepts/client-server.html>
13. FishNet Pro: <https://fish-networking.gitbook.io/docs/overview/readme/pro-projects-and-support>
14. Photon prices: <https://ai.photonengine.com/pricing.md>.
15. FishNet documentation, "Broadcasts": <https://fish-networking.gitbook.io/docs>
16. FishNet documentation, "TransportManager": <https://fish-networking.gitbook.io/docs>
17. Steam Datagram Relay: <https://partner.steamgames.com/doc/features/multiplayer/steamdatagramrelay>
18. Steam networking: <https://partner.steamgames.com/doc/features/multiplayer/networking>
19. The setting `P2P_Transport_ICE_Enable`: <https://github.com/ValveSoftware/GameNetworkingSockets/blob/master/include/steam/steamnetworkingtypes.h>
20. FishySteamworks, `Core/ClientSocket.cs`, lines 96 to 99, in the repository at 7.
21. Steam lobbies: <https://partner.steamgames.com/doc/api/ISteamMatchmaking>
22. Steam session tickets: <https://partner.steamgames.com/doc/features/auth>
23. Mirror's Steam add-on page: <https://mirror-networking.gitbook.io/docs/manual/transports/fizzysteamworks-transport>
24. Steam text filter: <https://partner.steamgames.com/doc/api/ISteamUtils>
25. Steam Voice: <https://partner.steamgames.com/doc/features/voice>
26. Steam's voice answers (`EVoiceResult`): <https://partner.steamgames.com/doc/api/steam_api>
27. MetaVoiceChat: <https://github.com/Metater/MetaVoiceChat>
28. Dissonance: <https://assetstore.unity.com/packages/tools/audio/dissonance-voice-chat-70078>
29. Unity's prices for Vivox: <https://unity.com/products/gaming-services/pricing>
30. Vivox: <https://docs.unity.com/en-us/vivox-unity/release-notes> and <https://docs.unity.com/en-us/vivox-unity/developer-guide/channels/positional-channels>
31. Dissonance for FishNet: <https://github.com/LambdaTheDev/DissonanceVoiceForFishNet>
32. Steam's voice functions: <https://partner.steamgames.com/doc/api/ISteamUser>
33. FishNet's list of add-ons: <https://fish-networking.gitbook.io/docs/overview/asset-integrations>
34. Steam Content Survey: <https://partner.steamgames.com/doc/gettingstarted/contentsurvey>
35. Steam Subscriber Agreement: <https://store.steampowered.com/subscriber_agreement/english/>
36. Steam Online Conduct: <https://store.steampowered.com/online_conduct/>
