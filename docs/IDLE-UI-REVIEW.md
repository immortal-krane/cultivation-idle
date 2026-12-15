# Ascendant Dao idle interface review

14 December 2026 · Local Chrome preview · Default theme

## Results

All 45 sidebar destinations rendered at 320, 390, 1024 and 1440 CSS pixels wide, with a viewport height of 900 pixels. The main pane stayed within its available width before and after opening native disclosure elements. No uncaught page errors were recorded. At 320 and 1440 pixels, 67 enabled tab selections per width also retained a heading and fit the viewport.

## Changes and evidence

- Mobile banner headings now have a wider text column. Where a profession carries both a seal and an illustration, the illustration stays. In the initial 390 px capture, Spirit Woodcutting exceeded its heading box by 48 px, Dao Comprehension by 13 px, Divination by 4 px and Formations by 14 px. Those overruns cleared.
- Profession tiers have quieter frames and a jade marker on the current tier. A compiled CSS shorthand lost its value in the first build. The final build uses border-image-source and the revised rows were confirmed on screen.
- Social and sect cards separate identity from requirements. Dao and abode cards distinguish active choices. Legacy pairs deeds with their totals in two groups on wide displays and one on narrow displays. Secondary reference, settings and progression screens use consistent spacing and line heights.
- Touch favourite stars extend their hit area by 6 px on purpose. This was the remaining control-width flag on Qi, Dao and Dao Companion. The page itself stays within the viewport.

## Coverage

The test used a copy of e2e/.shot-save.json with every tutorial unlock announced and no active job. Automated checks used the built game, navigated the sidebar, checked headings and page widths, and looked for broken loaded images. Desktop and phone captures were sampled visually, including professions, Dao, sects, companions and Legacy. The tab counts cover enabled ARIA tabs reached from each landing page. The same totals were observed at both tested tab widths.

| Sidebar destination | Widths passed | Tab selections at 320 px |
| --- | ---: | ---: |
| Overview | 4/4 | 0 |
| Qi Cultivation | 4/4 | 0 |
| Body · Physique | 4/4 | 3 |
| Soul Cultivation | 4/4 | 0 |
| Meridians | 4/4 | 0 |
| Dao | 4/4 | 4 |
| The Three Thousand | 4/4 | 0 |
| Gu Cultivation | 4/4 | 2 |
| Seclusion | 4/4 | 0 |
| Character | 4/4 | 6 |
| Cave Abode | 4/4 | 0 |
| Storage Ring | 4/4 | 0 |
| Combat | 4/4 | 4 |
| Techniques | 4/4 | 4 |
| Opportunities | 4/4 | 2 |
| Treasures | 4/4 | 4 |
| The World | 4/4 | 3 |
| Sects | 4/4 | 0 |
| My Sect | 4/4 | 0 |
| Martial Stage | 4/4 | 7 |
| Fellow Daoists | 4/4 | 3 |
| Dao Companion | 4/4 | 0 |
| Master & Disciples | 4/4 | 0 |
| Clan | 4/4 | 0 |
| Universe | 4/4 | 0 |
| Herb Gathering | 4/4 | 0 |
| Mining | 4/4 | 0 |
| Spirit Woodcutting | 4/4 | 0 |
| Divination | 4/4 | 0 |
| Fishing | 4/4 | 0 |
| Spirit Farming | 4/4 | 0 |
| Beast Taming | 4/4 | 0 |
| Alchemy | 4/4 | 0 |
| Artifact Forging | 4/4 | 0 |
| Talisman Crafting | 4/4 | 0 |
| Formations | 4/4 | 0 |
| Spirit Cuisine | 4/4 | 0 |
| Puppetry | 4/4 | 0 |
| Enchanting | 4/4 | 0 |
| Legacy | 4/4 | 3 |
| Achievements | 4/4 | 0 |
| Codex | 4/4 | 0 |
| Settings | 4/4 | 5 |
| Guide | 4/4 | 12 |
| Policies | 4/4 | 5 |

## Limits

This run covers the test character and the visible controls. It does not certify every combination of progression, inventory, modal, alternate theme, assistive technology or device. Screenshots were sampled rather than individually signed off. No production save was used. No deployment was performed.

The preview build and 22 focused tests passed across artFraming, bodyArt, folds, navOrder and recipeFind.
