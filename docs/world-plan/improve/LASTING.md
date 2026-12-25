# The twelve lasting changes that nobody can see yet

The engine knows of all twelve: each has its `changed` in the place's file (`src/steam/spots/lands/`). In the game nothing shows, for
the thing that goes away, moves or is mended has no piece of its own (`docs/world-plan/night/UNITY.md`, "Not shown, 12 things").

No condition of ours can say "until", so nothing can be hidden by a deed. Each piece below does it the other way round: it puts
something where the change was, and gives it a thing to look at or somebody to speak to. That much works with what the engine has.
What would still have to be moved or hidden is said under each, for the client.

- Each piece goes into the row of that place in `src/steam/spots/more/<land>.ts`, beside what is there. The ids are new at their places.
- Ids are written out whole, so the pieces can be pasted into any of the files.
- They are drafts, like everything in that layer, and wait for the same yes (`APPROVED_MORE`).
- Every new id wants a spot in the layout. `by` says beside whom or what.
- Read by a script on 24 December: each piece laid over its place makes no fault of its own in `spots/faults.ts`. Not seen in Unity.

Models: `goodsMat`, `bannerBlue`, `noticeBoard`, `potClay`, `potBlue`, `woodPile`, `teaTable` are in the kit. Three are missing and are
small jobs in Blender: `gongStand` (a gong as wide as a tray in a wooden frame), `serpentSkinSmall` (one shed skin, as long as a rowing
boat, thin, open along the belly) and `clayHands` (two flat hands side by side, a drawn one and a print, in white and red clay, two
fingers thick at most, to lie on a wall).

## The Ember Vents, `boothFourEmpty` (Ember Wastes)

When Wen Huaijin was told to go and see his teacher. A board stands at the fourth booth, and one can look in.

```ts
{
  id: 'emberWastes:emberVents',
  newThings: [{
    id: 'boothFour', by: 'wen', name: 'Booth four, to let', use: 'Look over the half door', hidden: { until: [{ chose: 'emberWastes:emberVents.booth4', as: 'go' }] },
    text: [
      { says: ['“TO LET,” it says on the board, in Hou’s hand. “Clean. One owner. Has never been used.”', 'On the bench lie eight little heaps, in order, quite grey. Everybody who has looked at the booth has asked whether those go with it.'] },
      { says: ['The board has been turned round. On the back of it Hou has written: “Not this week.” It has said so for some time. He goes in there in the evening and sits down, and he does not tiptoe.'], when: [{ chose: 'emberWastes:emberVents.booth4', as: 'go' }, { met: 'hou', days: 5 }] },
    ],
  }],
  changed: [{ id: 'boothFourBoard', when: [{ chose: 'emberWastes:emberVents.booth4', as: 'go' }], model: 'noticeBoard', by: 'wen' }],
}
```

Still to hide: the lamp and the bedding in booth four, if the layout gives it any. Wen himself says that he came back only for his hat, so he
may stand outside the booth and not in it.

## The Ashen Wanderers’ Fire, `maskGone` (Ember Wastes)

When the hunter was told that the one in that mask is dead. Mei burnt it, and turned what was left with its face down.

```ts
{
  id: 'emberWastes:ashenWanderersFire',
  newThings: [{
    id: 'burntMask', by: 'fire', name: 'Something black, at the edge of the fire', use: 'Look, and let it lie', hidden: { until: [{ chose: 'emberWastes:ashenWanderersFire.hunter', as: 'gone' }] },
    text: [
      { says: ['It lies with its face to the ground. The crack goes the whole way through now. Somebody has put a bowl upside down over it, so that the wind should not turn it round.'] },
    ],
  }],
  changed: [{ id: 'maskBowl', when: [{ chose: 'emberWastes:ashenWanderersFire.hunter', as: 'gone' }], model: 'potClay', by: 'fire' }],
}
```

Still to hide: the last mask on the string, if the masks are laid out one by one. The words at the string speak of a gap already.

## The False Light Shore, `emptyStore` (Ember Wastes)

When Xu Pan and the boy have got away. What was in the store went the same night, whichever way was chosen, or stands there for whoever has a name to it.

```ts
{
  id: 'emberWastes:falseLightShore',
  newThings: [{
    id: 'openStore', by: 'heads', name: 'The wreckers’ store', use: 'Look in at the door', hidden: { until: [{ did: 'emberWastes:falseLightShore.two' }] },
    text: [
      { says: ['The door stands open. There are sixty clean places on the floor, in rows, each as large as a bale, and sand has begun to blow into the first of them.'] },
      { says: ['The door stands open, with a stone against it. There are sixty clean places on the floor. On the wall hangs a letter, from a bride. Nobody on this beach has said who put it up, and nobody has taken it down.'], when: [{ chose: 'emberWastes:falseLightShore.two', as: 'return' }] },
      { says: ['There are fifty-nine clean places on the floor, and one that somebody has slept in. The boots beside it have been turned towards the road.'], when: [{ chose: 'emberWastes:falseLightShore.two', as: 'leave' }] },
    ],
  }],
  changed: [{ id: 'storeShelves', when: [{ did: 'emberWastes:falseLightShore.two' }], model: 'woodPile', by: 'heads' }],
}
```

The pile is the store’s own shelves, broken up for the winter. Still to hide: bales and crates in the store, and the shirts on the figureheads.

## The Shed Skins, `outerEmpty` (Leviathan Coast)

When the small one has got out of its skin. The pool has no body of its own to take away: what was in it is on the Tide Flats.

```ts
{
  id: 'leviathanCoast:shedSkins',
  newThings: [{
    id: 'smallSkin', by: 'outer', name: 'A very small skin', use: 'Hold it up to the light', hidden: { until: [{ did: 'leviathanCoast:shedSkins.guard' }] },
    text: [
      { says: ['It is as long as a rowing boat, and weighs as much as a letter. It has come off in one piece, all but the tip of the tail, where one can see that somebody lost patience. The crabs have not touched it. They go round it in a wide curve.'] },
    ],
  }],
  changed: [{ id: 'smallestSkin', when: [{ did: 'leviathanCoast:shedSkins.guard' }], model: 'serpentSkinSmall', by: 'outer' }],
}
```

Still to hide: the small serpent in the outermost pool, if one is ever put there.

## The Green Ear, `jarTaken` (Venom Jungle)

When what was in the last jar has been asked, and has come along. This is under the ground: the spot has to be `inside`, on the floor before him.

```ts
{
  id: 'venomJungle:greenEar',
  newThings: [{
    id: 'emptyJar', by: 'innerDoor', name: 'The sixtieth jar, washed', use: 'Look into it', hidden: { until: [{ chose: 'venomJungle:greenEar.lastJar', as: 'feed' }] },
    text: [
      { says: ['You washed it, as he would have done, and set it down in front of him with the mouth towards the door. There is a leaf in it already. It must have blown in, although there is no wind in here.'] },
    ],
  }],
  changed: [{ id: 'jarOnFloor', when: [{ chose: 'venomJungle:greenEar.lastJar', as: 'feed' }], model: 'potBlue', by: 'innerDoor' }],
}
```

Still to do: the layout of this cavern has nobody and nothing `inside` yet. The jar between his hands is to be hidden by the old
`jarTaken`, once the figure and the jar are two objects.

## The Dogs of the Left Wing, `dogsAtEase`, `dogsOnWatch`, `dogsByYou` (Fallen Battlefield)

Three ends of one choice, so one thing with three texts, and one object for each.

```ts
{
  id: 'fallenBattlefield:dogsOfTheLeftWing',
  newThings: [{
    id: 'pack', by: 'kennel', name: 'The pack, off the line', use: 'Stand still and look', hidden: { until: [{ did: 'fallenBattlefield:dogsOfTheLeftWing.order' }] },
    text: [
      { says: ['You count nineteen. When you count again it is twenty, and one of them is behind you.'] },
      { says: ['They lie about in the sun, anyhow, on a mat that they have fetched from somewhere. One has a stick. Two are pulling at the ends of it, and stop when they see you, and look as recruits look. The grey one shuts her eyes again.'], when: [{ chose: 'fallenBattlefield:dogsOfTheLeftWing.order', as: 'down' }] },
      { says: ['There are ten at the wall and ten out on the line, and when the ten come in the other ten get up. Nobody barks. Over the stone with the paw somebody has set up a pole with a blue rag on it. It has tooth marks all the way down.'], when: [{ chose: 'fallenBattlefield:dogsOfTheLeftWing.order', as: 'on' }] },
      { says: ['They let you come in as far as the wall. In the fourth row there is a twenty-first hollow, not a deep one, with a mat in it. It is about as long as you are.'], when: [{ chose: 'fallenBattlefield:dogsOfTheLeftWing.order', as: 'sit' }] },
    ],
  }],
  changed: [
    { id: 'matInSun', when: [{ chose: 'fallenBattlefield:dogsOfTheLeftWing.order', as: 'down' }], model: 'goodsMat', by: 'mouth' },
    { id: 'watchPole', when: [{ chose: 'fallenBattlefield:dogsOfTheLeftWing.order', as: 'on' }], model: 'bannerBlue', by: 'paw' },
    { id: 'matForYou', when: [{ chose: 'fallenBattlefield:dogsOfTheLeftWing.order', as: 'sit' }], model: 'goodsMat', by: 'kennel' },
  ],
}
```

Still to do, and it is the heart of it: the dogs themselves. The client can put up a kept animal (`beasts`, `CLIENT.md`), and the grey one is
one. The three old ids can say how the others are: `dogsAtEase` lying about by `mouth`, `dogsOnWatch` standing in a row by `paw`,
`dogsByYou` lying round `kennel`. Six or seven are enough, the rest are behind a rock.

## The Rain Cup Spring, `politeDisciples` (Willowmere)

When the Azure Cloud Sect was told of the thread. Two people, who are there from then on.

```ts
{
  id: 'willowmere:rainCupSpring',
  newPeople: [
    { id: 'politeLeft', by: 'outlet', name: 'The disciple on the left', who: 'He has been told to be polite.', look: 'youthMale', seen: [{ chose: 'willowmere:rainCupSpring.thread', as: 'sect' }], lines: [
      { says: 'Good morning. Please do not mind us. If we are standing in the way, we should be very glad to stand somewhere else.' },
      { says: 'Good morning. We have been here for some time now, and have not been in anybody’s way. We have written that in the report. It was a short report.', when: [{ met: 'politeLeft', days: 3 }] },
    ] },
    { id: 'politeRight', by: 'roof', name: 'The disciple on the right', who: 'She has been told to be polite as well.', look: 'discipleFemale', seen: [{ chose: 'willowmere:rainCupSpring.thread', as: 'sect' }], lines: [
      { says: 'Good morning. He has said it already? Then I shall say it to the frog.' },
      { says: 'Ning Sao gave me a jar to hold, and went off, and came back, and did not say anything. I believe that we have been accepted. I still have the jar.', when: [{ met: 'politeRight', days: 3 }] },
    ] },
  ],
  changed: [{ id: 'politeTable', when: [{ chose: 'willowmere:rainCupSpring.thread', as: 'sect' }], model: 'teaTable', by: 'roof' }],
}
```

The task says that they bring a small table, and that they stand one on each side of the pool. Nothing is left to hide.

## Stubborn Hollow, `roofMended` (Blackwind Marsh)

When Uncle Bing’s roof has stopped talking. The bucket that stood under the hole is out in front of the door, the right way up.

```ts
{
  id: 'blackwindMarsh:stubbornHollow',
  newThings: [{
    id: 'dripPot', by: 'bing', name: 'The pot that stood under the drip', use: 'Look into it', hidden: { until: [{ did: 'blackwindMarsh:stubbornHollow.roof' }] },
    text: [
      { says: ['For nine years it caught what came through the roof, and now it is out here by the door with a leek in it. Up in the thatch, where it is still yellow, there is a small round hole, neatly edged. Somebody looks out of it, and goes in again.'] },
      { says: ['There are three leeks in it. Uncle Bing waters them when it rains. “IT IS USED TO IT,” he says.'], when: [{ did: 'blackwindMarsh:stubbornHollow.roof' }, { met: 'bing', days: 4 }] },
    ],
  }],
  changed: [{ id: 'leekPot', when: [{ did: 'blackwindMarsh:stubbornHollow.roof' }], model: 'potClay', by: 'bing' }],
}
```

Still to do: the roof. The kit has no house in two states. Simplest is a patch of new reed, a flat piece as large as a table and a shade
lighter, laid on Bing’s roof by `roofMended`. `roofNew` in this land’s new file wants the same piece on the house that they mend later.

## The Lotus Steps, `gongMoved` (Frostpeak)

When a flower has answered Novice Xin. The gong hangs outside Brother An’s door from the next day on.

```ts
{
  id: 'frostpeak:lotusSteps',
  newThings: [{
    id: 'gong', by: 'an', name: 'The gong, outside Brother An’s door', use: 'Read the slip on it', hidden: { until: [{ chose: 'frostpeak:lotusSteps.novice', as: 'answer' }] },
    text: [
      { says: ['It is no larger than a tray, and at four in the morning it is as large as the mountain. A slip of paper is stuck to it: “This gong has been moved by nobody. Signed: the third bed from the left.” The writing is a novice’s. The drawing of a flower beside it is really rather good.'] },
      { says: ['Under the slip there is a second one now, in an old man’s hand. “To the third bed. Thank you. I had been sleeping through it for thirty years. An.”'], when: [{ chose: 'frostpeak:lotusSteps.novice', as: 'answer' }, { met: 'an', days: 4 }] },
    ],
  }],
  changed: [{ id: 'gongAtDoor', when: [{ chose: 'frostpeak:lotusSteps.novice', as: 'answer' }], model: 'gongStand', by: 'an' }],
}
```

Still to do: no gong is laid out beside the loft, so there is none to take away. If one is put there, `gongMoved` is to hide it.

## The Gallery of Hands, `handOnWall` (Southern Wilds)

When they have put their own hand beside the painter’s. Under the ground, so the spot has to be `inside`, low on the wall by the fawn.

```ts
{
  id: 'southernWilds:galleryOfHands',
  newThings: [{
    id: 'secondHand', by: 'fawn', name: 'Two hands, side by side', use: 'Hold yours up to it', hidden: { until: [{ chose: 'southernWilds:galleryOfHands.fawn', as: 'hand' }] },
    text: [
      { says: ['Four thousand years lie between the one and the other, and about as much room as one would leave on a bench. Yours is dry by now. It fits. You had not expected to be so relieved.'] },
    ],
  }],
  changed: [{ id: 'handsOnWall', when: [{ chose: 'southernWilds:galleryOfHands.fawn', as: 'hand' }], model: 'clayHands', by: 'fawn' }],
}
```

Still to do: the first hand belongs to the wall of the cavern, and so `clayHands` has to lie over it. `grassOnWall`, the other answer, is the same
kind of thing and is not on the list of twelve: seven strokes of red, for the same spot.

## What the client can do now, and the rows for it

Written on 24 December, compiled and not seen. A `changed` id may be turned round (`not:x`: there until x) and joined with `+`. People's turns, things and beasts take `after` and `before`. New kinds that
need no model: `thatch`, `roof`, `gong`, `hand`, `grass`, `mask`, `shirt`. The client has everything these ten need. **None of them shows until its rows are in the layout** (`scripts/spots-layout/<land>.json`, order 13):

| Place | Rows |
| --- | --- |
| Ember Vents | `changed`: `{"id":"not:boothFourEmpty","kind":"light","at":[5085.44,-192.16],"up":1.6}`. Wen's turns as they are with `"before":"boothFourEmpty"`; then the same hours again with `"after":"boothFourEmpty"` and a spot outside the booth's door |
| Ashen Wanderers' Fire | `changed`: `{"id":"not:maskGone","kind":"mask","at":[4231.03,431.03],"up":1.7}` |
| False Light Shore | `changed`: `{"id":"not:emptyStore","model":"goodsCrates","at":[7593.92,-1440.4]}` in the store; `{"id":"not:emptyStore","kind":"shirt","at":[7590.17,-1464.58],"up":1.3}` on the figurehead: both are gone with the bales |
| Shed Skins | `beasts`: `{"id":"small","beast":"greenSerpent","long":2.6,"at":[9808.55,1264.44],"does":"lies","before":"outerEmpty"}` |
| Green Ear | `changed`: `{"id":"not:jarTaken","model":"potBlue","inside":"...","by":"innerDoor"}` with the inside's own name |
| Dogs of the Left Wing | `beasts`, all `greyWolf`, `"long":1.15,"n":[6,7]`: `{"id":"ease","after":"dogsAtEase","how":"about","at":[3478.3,-2730.14],"does":"lies"}`, `{"id":"watch","after":"dogsOnWatch","how":"row","at":[3472.98,-2746.62],"facing":301,"does":"stands"}`, `{"id":"you","after":"dogsByYou","how":"ring","at":[3481.73,-2747.43],"does":"lies"}` |
| Rain Cup Spring | nothing: its two disciples stand there already |
| Stubborn Hollow | nothing: the `roofMended` row that is there has `kind: "roof"`, and the client looks for the nearest roof by itself, up to 9 m off. `roofNew` wants `"kind":"roof"` instead of `small` |
| Lotus Steps | `changed`: `{"id":"not:gongMoved","kind":"gong","at":[4641.87,2536.24]}`; `gongAtDoor`: `"kind":"gong"` instead of `door` |
| Gallery of Hands | `changed`: `handOnWall` gets `"kind":"hand"`, `grassOnWall` `"kind":"grass"`; both are `inside` (order 9) |

## Ten more that have no place to stand

They are not among the twelve. Their model is there, and the layout gives them neither `at` nor `inside`, so they are not put down
(`UNITY.md`): `bell` and `saucepan` (ropewater), `jarTaken` (greenEar), `leftShoes`, `newRope`, `villageGate`, `emptyBranch`,
`raisedHouse`, `politeDisciples` and `bootsOnStep` (Willowmere). Each only needs its spot.
