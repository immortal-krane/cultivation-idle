# Story authoring (the story rework, 2026-12-07)

The working sheet for the story in `src/data/story.ts`. The choice table and the missing-art list are
generated from the beat data, so the IDs are the real ones. Everything here is for authors: the player's
journal (Codex, Story tab) shows only what a cultivator has been told.

## How a decision is kept

| Field | What it does |
| --- | --- |
| `pivotal` (allegiance, fate, gate, ending) | Never answered for the player. However far they climb before it is asked (offline, a realm jump, Later, a reload), it waits on screen. |
| `hold` | A scene that is told even if climbed past, because a decision needs it. The `after`/`afterAny` of every pivotal beat is held the same way. |
| scenes that hang on an answered pivotal choice | Held too, so the road a player chose is told in full. |
| a decision written into a stretch an older save had already gone past | Left behind like any scene (a later decision of the story is already told), so it is never asked out of order. |
| `before` | An incidental scene climbed past is passed by and kept in the journal to read. An incidental choice climbed past takes its `default` and says so ("taken for you"). |
| `unless` | The other telling of the same clue (the alternative witness). |
| `StoryLine.when`, `StoryChoice.needs`, `StoryChoice.ways` | One scene, read differently by origin, affiliation (none, sect, Blood Moon Palace) and earlier answers. A way changes the words, never the road. |
| `learned` | The journal note written once the payoff scene is told, never before. |

Old saves: the journal tells apart **chosen** (the player answered), **taken for you** (seen with no
recorded answer), **passed by** (kept to read), and **waiting**. Nothing is paid again. Save version 165
adds `story.at`: the name, sect and companion at the moment each scene was told, so replays read as they
happened. Past lives keep the same, plus what they saw and how each scene's play went.

## The Blood Moon, three intents (the pattern for the other arcs)

Every road crosses the same five moments, each changed by what was done before it:

| Moment | Help him from inside (`help`) | Take it to the coalition (`sect`) | Warn the Palace Master (`warn`) |
| --- | --- | --- | --- |
| Who asks | Xue Wuhen at your window. A Palace disciple hears it as a fellow disciple; the unaffiliated through Gu Yan and Jiang Wanyin. | Same | Same; a Palace disciple reports to their own master. |
| Before the war | `a2_spy_palace`: the room he kneels in | `a2_war_council` (evidence and vouching lines from Act I) | `a2_warn_palace`: the order-house, the Red Tower, Jiang Wanyin's letter |
| The convoy at Willow Ford (`a2_convoy`) | hold the ford (`wounded`: Tang Wei lives) or take the courier's case (`courier`: the nine-ring order) | same | same, from the Palace side |
| The war | `a2_spy_letters`, `a2_blood_moon` | `a2_war_front` (a fight), `a2_wuhen_fate`: spare or strike; spare is offered with the order or the scribe's memory | `a2_warn_war`: climb the Red Tower to free him, or stay at his father's side; `a2_blood_moon_warned` |
| After (`a2_reckoning`) | Wuhen opens the archive himself | the coalition reads it; Tang Wei names the families, or the seal of nine hands is read | the coalition remembers whose side you stood on |
| Later | `a3_wuhen_spy`, stair line | `a3_wuhen_spared` / none if struck, `ep_wuhen_gone` | `a3_wuhen_freed` / `ep_wuhen_apart` |

Each payoff shows three times: the reaction in the scene's result, a later change the player can act on
(an answer offered or worded differently), and a journal note once the payoff is told.

## Choices and what reads them

`*` marks the default (only ever used for incidental choices, or for an older save). "road" opens a
scene, "line" changes words in one, "answer" offers an answer, "way" rewords an answer, "journal" is a
`learned` note.

| Beat | Act | Kind | Comes when | Answers (needs) | Read later by | Next life |
| --- | --- | --- | --- | --- | --- | --- |
| burnedVillage_4 | 1 | incidental | realm 2; after burnedVillage_3; origin burnedVillage | spare [karma 10]; revenge* [karma -10] | burnedVillage_5: road(revenge)<br>burnedVillage_5b: road(spare)<br>a4_mirror: answer mercy(spare), way of mercy(spare) | kept in Earlier lives |
| debt_4 | 1 | incidental | realm 2; after any debt_3 / debt_3b; origin debt | buyOne [stones -3000, karma 3]; wait* | debt_5: road(wait)<br>debt_5b: road(buyOne) | kept in Earlier lives |
| lostMaster_4 | 1 | incidental | realm 2; after any lostMaster_3 / lostMaster_3b; origin lostMaster | show; keep* | lostMaster_5: road(keep)<br>lostMaster_5b: road(show) | kept in Earlier lives |
| prophecy_4 | 1 | incidental | realm 2; after prophecy_3; origin prophecy | hide [luck -4, daoHeart 5]; refuse* | prophecy_5: road(refuse)<br>prophecy_5b: road(hide) | kept in Earlier lives |
| dyingSibling_4 | 1 | incidental | realm 2; after any dyingSibling_3 / dyingSibling_3b; origin dyingSibling | pills [healingPills 5, karma 5]; truth* | dyingSibling_5: road(truth)<br>dyingSibling_5b: road(pills) | kept in Earlier lives |
| stolenRoot_4 | 1 | incidental | realm 2; after stolenRoot_3; origin stolenRoot | heal [rootPurity -5, daoHeart 8]; keep* | stolenRoot_5: road(keep)<br>stolenRoot_5b: road(heal) | kept in Earlier lives |
| a1_who_to_tell | 1 | allegiance | any; after a1_core | tell +2 ways; keep* | a1_sect_wing: road(tell)<br>a1_pill_fox: road(keep)<br>a2_war_council: line(tell), line(keep), journal<br>a2_fox_friend: road(keep)<br>a2_fox_price: road(tell)<br>a3_fox_favour: road(keep) | kept in Earlier lives |
| a2_wuhen_choice | 2 | allegiance | realm 4.2; after a2_xue_wuhen | help; sect* +2 ways; warn +1 ways [karma -6] | a2_spy_palace: road(help)<br>a2_war_council: road(sect)<br>a2_warn_palace: road(warn)<br>a2_convoy: line(help), line(sect), line(warn), way of wounded(warn), way of courier(warn)<br>a2_spy_letters: road(help)<br>a2_war_front: road(sect)<br>a2_wuhen_fate: road(sect)<br>a2_warn_war: road(warn)<br>a2_blood_moon: road(help)<br>a2_blood_moon_spared: road(sect)<br>a2_blood_moon_struck: road(sect)<br>a2_blood_moon_warned: road(warn)<br>a2_reckoning: line(help), line(warn), line(sect), journal<br>a3_wuhen_spy: road(help)<br>a3_wuhen_freed: road(warn)<br>a3_wuhen_spared: road(sect)<br>a3_gathering: line(warn) | kept in Earlier lives |
| a2_convoy | 2 | fate | realm 4.3; after any a2_spy_palace / a2_war_council / a2_warn_palace | wounded* +1 ways; courier +1 ways | a2_spy_letters: line(courier), line(wounded)<br>a2_wuhen_fate: line(courier), line(wounded), way of spare(courier), way of spare(wounded)<br>a2_warn_war: line(wounded)<br>a2_blood_moon: line(courier)<br>a2_blood_moon_spared: line(courier), line(wounded)<br>a2_reckoning: line(wounded), line(courier), journal<br>a3_gathering: line(wounded), line(courier)<br>a3_bargain: line(courier)<br>ep_tang: road(wounded) | kept in Earlier lives |
| a2_wuhen_fate | 2 | fate | realm 5.1; after a2_war_front; if a2_wuhen_choice=sect | spare* +2 ways [karma 8]; strike [karma -8] | a2_blood_moon_spared: road(spare)<br>a2_blood_moon_struck: road(strike)<br>a3_wuhen_spared: road(spare)<br>a4_mirror: answer mercy(spare), way of mercy(spare)<br>ep_wuhen_gone: road(strike) | kept in Earlier lives |
| a2_warn_war | 2 | fate | realm 5.1; after a2_severing; if a2_wuhen_choice=warn | free*; stay | a2_blood_moon_warned: line(free), line(stay)<br>a2_reckoning: line(free), line(stay)<br>a3_wuhen_freed: road(free)<br>a3_gathering: line(stay)<br>a4_mirror: answer mercy(free), way of mercy(free)<br>ep_wuhen_apart: road(stay) | kept in Earlier lives |
| a2_fox_price | 2 | incidental | realm 5.2; after a2_severing; if a1_who_to_tell=tell | pay [stones -50000]; owe* | a3_fox_favour: road(owe) | kept in Earlier lives |
| a3_linglong_choice | 3 | gate | realm 7.3; after a3_linglong | trust*; deceive | a3_force_trusted: road(trust)<br>a3_force_deceived: road(deceive)<br>a3_knelt: line(trust), line(deceive)<br>ep_linglong: road(trust)<br>ep_linglong_sold: road(deceive) | kept in Earlier lives |
| a3_gate_choice | 3 | gate | realm 8.3; after a3_bargain | refuse*; kneel [daoHeart -10] | a3_force_trusted: road(refuse)<br>a3_force_deceived: road(refuse)<br>a3_knelt: road(kneel)<br>a3_heard_refused: road(refuse)<br>a3_heard_knelt: road(kneel)<br>a4_earth: road(refuse)<br>a4_earth_court: road(kneel)<br>a4_wen: road(refuse)<br>a4_wen_court: road(kneel)<br>a4_anchor_one: road(refuse)<br>a4_anchor_one_court: road(kneel)<br>a4_lin_sent: road(refuse)<br>a4_lin_found: road(kneel)<br>a4_mirror: answer refusal(refuse), answer inside(kneel) | kept in Earlier lives |
| a4_lin_choice | 4 | fate | realm 11.1; after any a4_lin_sent / a4_lin_found | spare* [karma 8]; strike [karma -8] | a4_mirror: answer mercy(spare), way of mercy(spare)<br>ep_lin: road(spare)<br>ep_lin_gone: road(strike) | kept in Earlier lives |
| a4_dragon | 4 | ending | realm 14.2; after a4_king | refuse*; accept | a4_emperor: road(refuse)<br>a4_emperor_seat: road(accept)<br>a4_mirror: line(accept)<br>a4_gates: line(accept), line(refuse)<br>a4_ninth: line(accept), line(refuse) | kept in Earlier lives |
| a4_mirror | 4 | held (`hold`) | realm 15.2; after any a4_emperor / a4_emperor_seat | mercy (needs) +4 ways; refusal (needs); inside (needs); company* | a4_sovereign: line(mercy), line(refusal), line(inside), line(company) | kept in Earlier lives |
| a4_ending | 4 | ending | realm 17; after a4_ninth | open* [seal open, daoHeart 10]; throne [seal throne] | a4_end_open: road(open)<br>a4_end_throne: road(throne) | the world (seal) |

## Scenes without a painting

These show the region's painting (or the cultivation scene) in the frame until the owner paints them.
Older beats not listed already have art; chronicle lines need none.

| Beat | Title | Kind |
| --- | --- | --- |
| debt_3b | The ledger clerk | talk |
| lostMaster_3b | Elder Fang | talk |
| dyingSibling_3b | The apothecary’s book | writing |
| a2_warn_palace | The Palace Master’s gratitude | scene |
| a2_convoy | The convoy at Willow Ford | choice |
| a2_warn_war | The Red Tower | choice |
| a2_blood_moon_warned | The Blood Moon war | scene |
| a2_reckoning | The archive after the war | talk |
| a3_wuhen_freed | Xue Wuhen | talk |
| ep_wuhen_apart | The Red Tower | scene |
| ep_tang | The scribe | scene |
| w_open_rival | Someone else climbing | talk |
| w_throne_warden | The sovereign’s warden | talk |

## Findings

Fixed (reproduced first in `src/engine/storyRework.test.ts`, then corrected):

- A pivotal decision outrun offline was answered silently with its default (the Wuhen choice took the
  war road). Decisions are now held across offline jumps, Later and reloads.
- The Core Formation clue needed an auction win (debt), a sect (lostMaster) or Alchemy XP
  (dyingSibling). Each now has a second witness: `debt_3b`, `lostMaster_3b`, `dyingSibling_3b`.
- Lan's pills could be chosen with none held. The choice now states the count, counts the bank the way
  it is spent, rechecks on confirming, and charges once; "Go after the truth first" stays open.
- A cultivator who knelt was told they "forced the Gate" (`ep_linglong_sold`).
- `a1_who_to_tell` defaulted for anyone without a sect, and carried a Burned Village line and Hei Yan
  into every origin. It is now asked at Core Formation for everyone, with lines per origin and affiliation.
- Warden Jing's repeated prose in the force scenes; the repetitive epilogue frame; Dao Ancestor was
  "the top"; now it is the top of the sealed world's order, and the nine rings are the seal's anchors.
- Found by playing the warn road: the convoy and the Pill Fox's price spoke as if you were with the coalition; Xue Wuhen thanked a cultivator who had sold him; the heart demon could be passed by and answered for you; the open ending walked out of the palace twice. All fixed.
- The reader: the scene's text block shared a class with the answer buttons. Answers stand inert for
  600 ms, take focus as a group, and ignore Enter, number keys held or pressed early, and Escape.
- A scene an old save climbed past unread (no answer of its own) is never recalled: not in later
  lines, the journal, answer labels or companion bonds. Reading it later brings it back.
- An answer taken for an old save replays in its plain words ("taken for you" in the Codex).
- Companion bonds now cover the warn road, the convoy answers and freeing Xue Wuhen; the "tell" bond
  no longer says "your sect". Jiang Wanyin leaves you on the warn road; Xue Wuhen travels with you
  once freed from the Red Tower.
- Routes A and C read through: the Pill Fox's "your sect" for a sectless player, the Willow Ford order
  kept in hand, Wuhen's answer to the mark, and the Dragon King's anchor in both endings.

Still to write or paint:

- Paintings for the scenes listed above.
- Nine Anchors: the heart demon now answers with the cultivator's own deeds (`a4_mirror`) and the
  seventh anchor is paid off in `a4_gates` and `a4_ninth`; more anchors could read earlier deeds.
- Nine Rings: the confidant choice is `a1_who_to_tell`; a second confidant (Mo Qingyu or Gu Yan) as its
  own answer is not written yet.

## A route to play (light on spoilers)

1. Start a Debt or Burned Village life and join no sect. At Core Formation you are asked who to tell.
2. When the Palace Master's son comes to your window, warn his father.
3. At the ford, hold it for the wounded.
4. On the night of the war, climb the tower.
5. At the Gate, trust the mercenary and refuse to kneel.
6. Above the clouds, refuse the Dragon King, spare your rival, and at the end leave heaven open.
7. Begin a new life and climb past Nascent Soul to meet the world you left.

Then play it again with a sect, helping him from inside, taking the courier's case, and kneeling: the
same people meet you in different places, and the journal says why.
