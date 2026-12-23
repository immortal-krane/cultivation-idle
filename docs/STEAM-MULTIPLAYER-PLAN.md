# Playing the Steam game with friends: the plan

Written 2026-12-23. On paper only: nothing here is built, and nothing has been installed. Work on it
starts after the world overhaul.

## For the owner, in plain words

**What it is.** You invite Steam friends into your world. One player's PC hosts; there is no server to
rent. You see each other walk, ride and fly, then fight beasts together, then bosses.

**What stays yours.** Your cultivation, save, stories, finds and time away. Your own game goes on working
out every reward you get. A friend's PC can never send you an item, a level or a save, so it has no way
to reset or damage yours. A cheating friend could at most make your fights easier.

**What is shared.** Where everyone stands, the time of day, the weather, and the beasts you fight together.

**If the host leaves,** the visit ends gently. Everyone stays where they stand and carries on alone.

**What it needs.** A free networking tool called FishNet, joined to Steam's own connections. No monthly
cost. Steam must approve your developer account before friends can join through Steam, but the first
proof does not need Steam at all.

**The order.**

1. *A private proof:* two copies of the game on this PC, two players who see each other walk and fly.
2. *Walk together:* up to 4 players, emotes, one sky.
3. *Fight together:* the hunting grounds.
4. *Bosses, friendly duels, and up to 8 players.*
5. *Sect halls and gifts,* then *bigger servers,* each with its own plan later.

**The biggest risks.** The laptop has never been measured in the new world, so I can't yet promise it can
draw 8 players. The fights were built for one player and are the largest piece of work; I expect the walking
part to be much easier. And flying today is only a tool for looking round while the world is built.

**What I need from you:** five answers, in part 9. None is urgent before the overhaul ends.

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
  asking no realm, "kept apart from the flight a player will earn" (`Walker.cs:170-174`). See part 9.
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

- *Ordinary beasts:* your engine adds up the health **you** took off. Each time that makes one whole beast
  of a kind, you are paid one ordinary kill. Nobody can be carried.
- *Three limits make that safe,* all kept by your own PC. A blow counts for no more than the health the beast had left.
  A part you earned on a beast is lost if it goes home and heals, as when alone. And you are paid for no more beasts than one
  ground could give you alone: four, each back after 25 s (`src/data/hunt.ts:71-73`).
- *Friends share the herd.* With four strong players on four beasts, each would earn **less** than alone. So a
  ground needs more beasts, or quicker ones, when more people are there. How many must be tuned by measuring.
- *Ground lords and terrors:* waiting for "a whole one" would feel bad, so everyone who did a fair part is
  paid once. Fair part: at least half of an equal share, so an eighth with four players, a sixteenth with eight **(guess, to be
  tuned)**. A lord still pays no more often than its own return time on your PC. A terror still pays once a life.
  This does make bosses easier to earn in company than alone. That is a choice, and it is question 2 in part 9.
- *You have already slain that terror, or have not found its lair:* you may help, and are paid nothing. Today's
  engine refuses such a player outright (`src/steam/terror.ts:106, :124-130`), so this is new work.

The part-kills are kept in memory, as wounds are today, so quitting loses at most part of one beast.

**When things go wrong.**

| Case | What happens |
| --- | --- |
| The host leaves or crashes | The visit ends with a line on screen. Everyone keeps standing where they are, alone, with everything earned. Beasts go home whole. Passing the host's place to another player can come later |
| The keeper of a ground leaves | The next player there takes over; the beasts carry on from where they were last seen |
| A slow connection | Friends are drawn about a fifth of a second late and smoothed **(guess)**. After about 2 s of silence the figure stands still; after about 15 s it fades and that player has left **(guess)** |
| Players in different lands | No figure is drawn, only a name and land in the list and a dot on the map. Few messages are sent. Fights are separate |
| Very different power | Nothing is scaled. A strong friend ends a beast quickly and earns their own share; a weak one earns what their own blows did. The engine's own rule about lands still decides where each may hunt |
| A weak friend in a deadly land | They may walk and watch if they got there themselves. Their engine refuses the hunt, as now |
| Someone opens a page in a fight | The fight goes on, for them too: beasts keep after them and blows can land. Otherwise any menu key would be a free escape, which the solo game closed on purpose (`Herd.cs:349-356`, `Hunts.cs:257-262`) |
| Someone falls | They are driven off to where they came in, as now (`Hunts.cs:367-378`). The fight goes on. Today that also calms the whole herd (`Hunts.cs:369`) and wipes every wound in the engine (`src/steam/hunts.ts:176`). Both must change |

## 3. Saves

**No change to the save's shape. `SAVE_VERSION` stays 170** (`src/engine/state.ts:31`).

**What travels between PCs is a short, fixed list:** hello and game version, name and look, position and
animation (or "jumped"), emote, hour/day/season, "this beast is here, doing this, after this player", "I took this share
off it and stunned it this long", "this much is left", "it fell", "you keep this ground now", "you are removed", and later the
blows of a friendly duel. There is **no message** for an item, a reward, a save, a level or a piece of code. A
message of any other kind, too long, too frequent or out of range is dropped, and a player who keeps
sending them is removed.

**What a friend with a cheating PC could still do.** They could lie about where they stand, or say a boss
is nearly dead or never dies. The worst that gives you:

- on ordinary beasts, tame ones that never fight back and never run short. You would earn at the best speed one ground
  allows alone, without the danger;
- on a lord, a quicker kill, no more often than its return time, and only after your own fair part;
- on a terror, an easier kill, once a life.

They can cheat on their **own** PC and save, exactly as today. This plan makes that neither better nor worse.

**Where you stand and the hour.** The game saves both (`Game/SaveKeeper.cs:274-280`). A guest is living in
the host's hour, so the guest's own hour must be kept running to one side and saved instead; today the live clock is
written (`SaveKeeper.cs:280`). The save
can already say "stands in one land, counts in another" (`SaveKeeper.cs:271-276`), which is just what a
visit needs.

**The website's shared account and ranking checks.** The website limits how fast a realm, power or fortune
may grow (`supabase/migrations/017_ranking_speed_limits.sql`), caps kills against time played (`025`), caps
wealth by realm (`023`) and keeps edited saves off the boards (`027`). Ordinary beasts give no new way to earn beyond the
best solo pace. Bosses come easier, but only at their own return time or once a life. I expect none of these checks to need
changing; the pacing reports should confirm it before release 2. One rule to add:

- **Season cultivators (Ranked Ascent) cannot join.** The season pays by hand-kill time
  (`src/engine/systems/hunt.ts:173-182`) and is replayed by the server; it is not in the first Steam release
  anyway (`docs/STEAM-UNITY-PLAN.md:443`).

**Why not reuse the season's pace guard** (`hunt.ts:173-182`)? It asks for time to fight the foe's *whole* health, so it
would silently refuse someone who fairly did an eighth of a boss. It also writes into the save. The limits in part 2
do the job in memory instead.

**The engine needs additions** in `src/steam/`: tell it what share of a beast is left, let it count your own part, pay by
the rules above, let someone help with a terror they cannot be paid for, and take the host's day and season for the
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
| **1. Walk together** | Up to 4 players, the host included. Walk, ride and fly together, names over heads, six or so emotes, one sky and one hour, friends on the map | Steam approval. The laptop's speed. Figures in caves and doorways | 3 to 4 weeks |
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
- **Talk:** no text or voice chat of ours. Emotes from a fixed list only. Friends can already talk through Steam.
- **Addresses:** all traffic through Steam's relays, direct connections turned off (part 4). The game never shows,
  stores or logs an address.
- **What friends can see:** your name, look, mount, realm and where you stand. Not your bag, stones, story, account or email.
- **Proof of who is who:** Steam's own tickets [22], checked by the host.
- **Same version only:** a friend on another version of the game is told to update, and does not join.
- **Nothing kept:** no record of visits is sent to us.

## 9. Questions for the owner

1. **When the host leaves, may the visit simply end, with everyone carrying on alone?**
   *I recommend yes.* Passing the visit to another player is a lot of work for a small gain. It can come later.
2. **Should friends earn together about what they would earn alone?**
   *I recommend about the same on ordinary beasts, and one full reward each for bosses, for everyone who did a fair
   part.* Bosses would then be easier to earn with friends than alone. The strict choice is to split a boss's reward, but that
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
