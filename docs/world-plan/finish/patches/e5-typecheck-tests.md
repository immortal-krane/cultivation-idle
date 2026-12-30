# e5-typecheck-tests (prep-code, for World-e5)

Three test files that did not typecheck. Only tests change. Written on `79144d91`; goes on before or after the other e5 patches. **Neither compiled nor run yet.**

- `commission.test.ts`: it named `s().history`, which does not exist, and left the statistics out of the comparison. Now bank, stones and statistics must all be as before, what the ledger counts as spent must come to nothing, and nothing may count as earned. Stricter than before.
- `journeys.test.ts`: a beast's purity may be missing in the type. It must now be the 40 that was set, and must still rise with feeding.
- `more.test.ts`: the made-up texts had a shape no place has. They have the real one now, and the same words are expected in the same order.

To prove: `npm test -- src/engine/systems/world/commission.test.ts src/steam/checks/journeys.test.ts src/steam/spots/more.test.ts --maxWorkers=2`, then `npx tsc -b --noEmit` at the release.
