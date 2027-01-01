# after-e9-try-recipes

Tested on 1 January: `npx vitest run src/steam/hiddenRecipes.test.ts --maxWorkers=2`, 3 of 3 passed. Not seen in the game.

G35, L2899. Furnaces and stoves get a last list, "Experiment": what one holds of herbs, ores, wood and materials. One of it goes in and is spent, and the
page says what came of it. All words are the website's (SkillPage.tsx, ExperimentPanel) and the rule is the engine's. Nothing new in the save. Three files in `src/steam`, no C#.

Test: `npm test -- src/steam/hiddenRecipes.test.ts` (one new case, "are found at the bench by trying one of what is held").
