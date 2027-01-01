# Immortal World field review

Open the [editable study](../../ImmortalRelief-Study.html) locally and select Field study to move between regions. Save copy writes another self-contained HTML file. Keep the [comparison viewer](Review.html) alongside its JPG sheets and the original gallery directory. Its measurements are a snapshot and do not follow later edits. The [original atlas](../../ImmortalRelief.html) remains the baseline. No game, save or Unity files were changed.

## Where to look

Start with the [locked comparison](fixed.jpg). Left is original, right is proposed. Both use identical world camera positions and targets, midday light, with labels, life and relic effects off. Rows run from Bellhaven and Chainwall through Glasswater, Deep Ferry, Jade Capital, Rainweir, Dawn of Brass, Ivory Hoof and Seed of Day. Look beneath the arch at Bellhaven, then at the weight carrying Chainwall's brake house. Compare the transverse water streets of Jade with the climb at Rainweir. The reflected crossing and the memory ferry still need a stronger distinction without effects.

The viewer matches each gallery plate by capital. The seven journeys cover Horizon, Flight, Ridge, Rooftop and Street. The 41 daylight pairs use the same approach preset. Ground-following presets can shift the eye as terrain changes. Only the nine locked pairs guarantee identical coordinates. The wider survey predates final batching and material adjustments.

The proposed set contains 445 preset views including 41 contextual relics, 205 street, detail, wilderness, entrance and return views and 123 sections through civic seats, clans and sects. The original set has 76 preset views. Camera coverage records attempts. Ivory Hoof and some rooftop and section views clip geometry. Wilderness framing and hardest-door choices still need individual review. The forbidden approaches lack a complete safe point, midpoint and discovery sequence.

## What is built

Seven land profiles shape ridges, channels, cliffs and basins. The study retains 54 links and 700 sites. It adds 41 distant skyline proxies, local street and parcel changes, 82 village loading connections with shelters, service bays and sectional rooms above work spaces. Individual landmark work includes the foundry, sail harbour and brass works. Occupants indicate scale. Shared shells, repeated fittings and three trail marker families remain visible. The regional briefs and freight and repair notes describe design intent beyond the geometry.

The register covers 7,313 existing addresses plus 1,722 calculated service layouts. Front, side, entry, roof and footprint diagrams compare layout parameters at common scale. No exact direct or reflected parameter matches were found. The diagrams are estimates, not mesh projections. Monuments, small props and every individual structural member have yet to be inventoried. Similar silhouettes remain possible. Review the nearest neighbours before approving a district.

The entrance probe checks ground 1.8 units out for a height difference over 2.1 or another centre within 2.4 times local scale. It flagged 1,968 of 7,313 existing entrances. Outbound and alternative return profiles sample 88 intervals each per region. Across 38 regions, 554 of 7,216 intervals exceed one unit of rise for two horizontal units. Inspect these against stairs, tunnels, suspended spans and lifts first. Ground samples can miss a deck or flag a deliberate cliff. No continuous collision or navigation test establishes walkability.

## Still conceptual or incomplete

- Watersheds spanning multiple territories, full erosion and tributary networks, source checks for impossible falls and simulation of prevailing winds.
- Working counterweight transport, ferry memory rules, crew operation, tidal schedules, freight economies and forbidden-side interactions. The routes are design studies.
- Individually furnished homes and functional shop interiors, bespoke repairs at every address, full back elevations and all gallery-scale engineering. White Jade remains the craft target.
- The offline renderer uses procedural sky and atmospheric cues, metallic fittings, veined marble and silk sheen. Full directional bronze reflections, measured material thickness and transmission, volumetric scattering, selective HDR bloom, fracture simulation and physically coupled foam, caustics and tide flow remain unverified or absent. No external HDRI or new art was imported.

## Performance

Chromium software WebGL at 1024 × 640 with Life off reached first render counters after 9.21 seconds. The study measured 72,064,104 bytes and the edited export 72,078,722 bytes. The timing column is the median of eight two-frame redraw samples under load. It includes browser scheduling and is unsuitable for estimating hardware FPS.

| View | Calls before → after batching | Triangles before → after | Redraw ms before → after |
|---|---:|---:|---:|
| World | 50 → 361 | 1,415,450 → 1,415,450 | 729 → 750 |
| Flight | 189 → 415 | 5,032,588 → 2,427,622 | 1,830 → 1,032 |
| Street | 65 → 192 | 3,929,016 → 2,149,340 | 1,517 → 953 |

Spatial instance groups enable frustum rejection. World pays for extra draws with no triangle savings. Prioritise coarser distant groups and lower street geometry before adding further ornament.

From the repository root, node immortal-relief/survey/check.cjs tested a building rename and Sandfall east 93, lift 12 through export and reopen. node immortal-relief/survey/verify.cjs checked the original embedded data, plates and kit byte for byte, decoded the 41 gallery references and sheets, and exercised the comparison controls.

## Design references

The screened Bronze Chime approach draws on [Wudang](https://whc.unesco.org/en/list/705/) and [Wuyi](https://whc.unesco.org/en/list/911/gallery/). Compare [Hani terraces](https://whc.unesco.org/en/list/1111/) with [Lijiang](https://whc.unesco.org/en/list/811/gallery/) for the choice between climbing water and following it laterally. [Persian caravanserais](https://whc.unesco.org/en/list/1668/) informed the sheltered arrival at White Mile.

The supplied chapter notes and available excerpts suggested questions for the approaches. How does [heat](https://www.divinedaolibrary.com/story/martial-peak/martial-peak-chapter-1426-quite-lively/) guide a traveller at Charport? Who [crews a crossing](https://www.wuxiaworld.com/novel/rmji/rmji-chapter-807)? Where do [rivals enter](https://www.wuxiaworld.com/novel/a-will-eternal/awe-chapter-296)? What [support travels with a party](https://www.wuxiaworld.com/novel/i-shall-seal-the-heavens/issth-book-4-chapter-455)? Which [ridge gives a bearing](https://www.wuxiaworld.com/novel/renegade-immortal/rge-chapter-568)? These are design interpretations. No external scenes or text are required to render the atlas.
