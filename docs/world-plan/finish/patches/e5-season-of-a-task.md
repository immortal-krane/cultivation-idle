# e5-season-of-a-task (prep-code, for World-e5)

**Fault, found by the typecheck:** "The top row" (loadTheCart, c51) has the owner's yes for the autumn. An activity could not ask for a season: `when.season` was read by nobody, so the harvest cart would have been offered all year.

**Now** an activity can have a season. Out of it the page says "Not today. Come in 12 days.", the words the game already has for such days; nothing new to read. Nothing changes for any other activity. Nothing saved.

`types.ts`, `run.ts`, `playing.ts` (the tests' own player goes on to that season), new `season.test.ts`. Run on 29 December: passes. Not seen in the game. Again: `npm test -- src/steam/tasks/season.test.ts src/steam/spots/more/waiting --maxWorkers=2`.
