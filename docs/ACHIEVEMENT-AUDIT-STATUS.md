# Achievement audit: what was built and what waits

The achievement audit of 2026-12-06 listed 64 candidates. 36 are built (224 achievements in all): 26 on
2026-12-06, ten more with stage 69 ("Lives and legacy") the same day.
The rest wait, each for the reason given: most need the game to start recording something it does
not keep today, which means a save change, or depend on work still in another worktree.

Ranking ceiling: migration 038 (188 to 224), not applied. 037 is the season's ranked marks, in another worktree.

## Built

Every one reads what a save already keeps, so an old save that did the deed is paid on its next check.

| # | Achievement | Rule | Imprints | Counts |
|---:|---|---|---:|---|
| 1 | Treasures Under Heaven | Hold all 24 Heavenly Ranking treasures at least once (title: Bearer of the Twenty-Four) | 25 | across lives |
| 2 | The Twenty Found | Hold all 20 findable ones, ranks 5 to 24 | 12 | across lives |
| 3 | First Beneath Heaven | Grow a treasure into the Void Devouring Flame | 15 | across lives |
| 11 | The Tempered Road | Reach the last Body Road realm | 15 | your best ever |
| 12 | The Whole Self | Raise the soul to Eternal Soul | 15 | this life |
| 16 | Weathered in Seclusion | Serve a seclusion to its end | 3 | across lives |
| 17 | Three Roads Walked | Finish all three Routes | 15 | across lives |
| 22 | A Dao Made Whole | Every idea of one Dao | 10 | across lives |
| 28 | Bells of the Gauntlet | All five Gauntlet bouts | 6 | this life |
| 29 | Bring Them Home | Win the Ward with the junior standing | 6 | this life |
| 37 | The First Masterpiece | Make a masterpiece | 6 | across lives |
| 38 | Thunder in the Furnace | A pill tribulation leaves more pills | 4 | across lives |
| 39 | The Union Seal | Pass a craft union exam | 4 | across lives |
| 40 | A Blank No Longer | Find a hidden recipe | 3 | across lives |
| 41 | An Invention of Your Own | Invent an elixir | 5 | across lives |
| 42 | River in the Palm | Catch a spirit fish | 3 | across lives |
| 44 | Beneath the Same Boughs | Spirit tree to the Spirit Tree of Ages | 8 | across lives |
| 46 | A Second Shape | Evolve a beast | 5 | across lives |
| 50 | A Face Beyond the Gate | Find one race in the world | 4 | across lives |
| 51 | Many Forms of Life | Find every race found in the world | 12 | across lives |
| 52 | A Terror Stilled | Slay a region's terror | 4 | across lives |
| 53 | The Town's Thanks | Finish a town request | 2 | across lives |
| 54 | What the Teahouse Heard | Follow a true rumour | 2 | across lives |
| 55 | An Ancient Hand | Open a past life's grave | 4 | across lives |
| 56 | A Bond Sworn | Swear kinship with a close friend | 3 | this life |
| 61 | Four Trials, One Name | Pass all four Dao Trials | 15 | across lives |

The Achievements page now says, beside each of these, what its count reaches over, and for the
collections (Heavenly 24 and 20, Routes, races, Dao Trials) names what is still missing.

### Built with stage 69

These count from now on: the game did not keep these records before, so a deed done before this build
is not paid, except the fish book and the reactions, which read records saves already had.

| # | Achievement | Rule | Imprints | Counts |
|---:|---|---|---:|---|
| 10 | Past the Peak | Find a realm's hidden tenth layer (`tenthLayersFound`) | 10 | across lives |
| 19 | What They Left Behind | Go back to the disciple left in a past life (`disciplesVisited`) | 8 | across lives |
| 21 | The Beast That Came Back | The kept beast settles in as an egg in the new life (`beastsReturned`) | 8 | across lives |
| 25 | Out and Home Again | Ten ships home from other worlds (`expeditionsHome`) | 8 | across lives |
| 26 | A Clash of Ideas | Win five Dao debates against a companion (`debatesWon`) | 8 | across lives |
| 31 | Elements in Conversation | Find every elemental reaction (the distinct ones found, kept over lives) | 10 | across lives |
| 33 | One Breath from Death | Kill a boss with 5% of your vitality or less (`bossNarrowWins`) | 8 | across lives |
| 35 | Skilled Restraint | Win 25 fights holding back (`heldBackWins`) | 8 | across lives |
| 43 | Keeper of the Fish Book | Catch every fish (`caught_<fish>`, or this life's fish book) | 10 | across lives |
| 45 | Two Bloods, One Egg | Hatch a crossbred beast (`crossesHatched`) | 8 | across lives |

None needs a realm or a life, so the ranking ceiling rises by ten at every realm and life.

## Built 2026-12-10: the last eight the game can count

Each is counted from the moment the game sees it happen (a counter in the stats, kept over every
life), so no save change: what happened before this build is not counted, except broken blows, which
the game already counted. Ceiling: migration 044 (226 to 234), not applied. #4 Crown of the Immortal
Treasury shipped earlier as Treasures Under Immortal (043).

| # | Achievement | Rule | Imprints | Counted where |
|---:|---|---|---:|---|
| 5 | Made from Mortal Hands | Refine a Nascent Treasure | 8 | `refineNascent`, `nascentRefined` |
| 18 | Harder by Choice | Keep the Vow of the Hunted Life to the end of its life (from life 5) | 10 | `endLife`, `huntedVowsKept` |
| 20 | Hands Still Remember | Begin a life with a kept craft ahead of where it would start (from life 2) | 6 | `applyHandsKept`, `handsCarried` |
| 30 | Word of the Ward | 50 finishers landed through a guard held open | 8 | combat, `openedFinishers` |
| 34 | With the Right Counter | 50 heavy blows broken in the wind-up | 8 | `breakBlow`, `blowsBroken` (already counted) |
| 36 | Duet of Blades | 100 combos landed | 8 | combat, `combosLanded` |
| 47 | A Worthy Companion | 1,000 foes with one beast at your side | 8 | `onCompanionKill`, `beastKills_<uid>` |
| 60 | Every Shore | Every map region, over any lives (last opens at Nascent Soul) | 10 | `map.visited` + `legacy.marks.regions` |

Tests: `src/engine/achievementsLastAudit.test.ts`.

## Built 2026-12-10, second batch: the recommended rules

The owner said build the ones recommended. Ceiling: migration 045 (234 to 241), not applied; apply
after 044. None holds back the ceiling by realm or life. Tests in `src/engine/achievementsLastAudit.test.ts`.

| # | Achievement | Rule | Imprints | Read from |
|---:|---|---|---:|---|
| 7 | Root Reborn | Find a named root | 6 | `legacy.rootsFound` (old saves paid) |
| 8 | Five Returned to One | Find the Chaos Root | 12 | `legacy.rootsFound` |
| 9 | An Atlas of Roots | Find all 21 named roots, any lives | 15 | `legacy.rootsFound` |
| 32 | A Form of Your Own | Learn a changed form of an art | 8 | `formsLearned` (new) or a form held now |
| 23 | Lamps in the Firmament | Light 8 worlds of the game's own Daos (Dao Seed) | 10 | `worldsLit().main` |
| 13 | Three Roads, One Life | In one life: Nascent Soul, Bone Forging, Awakened Soul | 10 | realm, body realm, soul rank |
| 62 | Three Ways to Get There | Clear one dungeon on three martial paths | 8 | `dungeonPath_<id>\|<path>` (new, from now on) |

Third batch, same day (migration 046, 241 to 244, apply after 045):

| # | Achievement | Rule | Imprints |
|---:|---|---|---:|
| 24 | Ground to Stand On | Grow a world of the Three Thousand to Habitable | 8 |
| 27 | A Universe of One's Own | Grow a world to Sanctuary | 15 |
| 6 | Treasures in Tune | Every attunement place, 3 or more, filled with treasures of one element | 10 |

Fourth batch, same day (migration 047, 244 to 247, apply after 046):

| # | Achievement | Rule | Imprints |
|---:|---|---|---:|
| 14 | A Worthy Deed | Break through five times with the peak's deed done (`deedBreakthroughs`, from now on) | 8 |
| 15 | Heaven Came Prepared | Live through a storm with wards at their full share, 45% (`wardedStorms`, from now on) | 8 |
| 49 | Craftsman's Estate | Alchemy Room, Forge, Herb Garden and Puppet Workshop at their top level, this life | 10 |

Fifth batch, 2026-12-22 (migration 049, 247 to 248, apply after 048):

| # | Achievement | Rule | Imprints |
|---:|---|---|---:|
| 48 | The Ring of Four Seasons | Harvest a field by hand in spring, summer, autumn and winter, over any lives (`handHarvest_<season>`, from now on). A field that harvests itself does not count | 8 |

Every Shore, An Atlas of Roots, Craftsman's Estate and The Ring of Four Seasons also have set rules (systems/setRule.ts).

Not built, and why: 57 to 59 (the story), 63 and 64 (online records the server must confirm).

## Waiting: needs a new record (a save change)

- 57 The One Who Returned, 58 One Story, Many Lives, 59 The Villages Remember: need the story outcomes named first.

## Waiting: other work first

- 63 What the Bell Called For, 64 A Season Recorded: online-only, need server-confirmed records.
