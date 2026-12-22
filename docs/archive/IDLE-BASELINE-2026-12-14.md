# Idle baseline before 3D cultivators and replacement icons

14 December 2026 · Local working tree at a7e5b08 with uncommitted changes

## Follow-up — both findings resolved locally

The story now fades in only its illustration. The reading surface stays opaque. Desktop and phone Chrome checks passed at 40, 120 and 450 ms, including the original save-controls test.

Frame-by-frame sampling reproduced the 16 px overflow on a 390 to 1280 px resize. Reduced motion applied a tiny transition to every property, leaving the old 12 px pane padding beside the new 28 px header margins. The pane and its headers now share an inset, and reduced motion disables transitions. The same resize sweep found zero overflowing frames in 1,374 samples after the fix.

The preview build, static contrast check and all 10 focused browser cases passed. Regression coverage lives in e2e/idle-visual-regressions.spec.ts. The original pre-fix measurements follow.

## Original decision

Keep the illustrated view as the reference for the pilots. Resolve the story entrance contrast before treating the accessibility suite as stable. Monitor the isolated viewport anomaly. No gameplay or styling changes were made as part of this test run.

## Results

| Check | Result |
| --- | --- |
| Vite accessibility-mode preview | Built with cloud accounts disabled |
| Focused Vitest checks | 236 + 111 passed across 35 files |
| Playwright gameplay and accessibility | 93 passed, 2 platform skips, 1 failed on first run. Failed case passed separately. |
| Playwright Imprint tests | 18 passed |
| Static colour pairs | scripts/check-contrast.mjs passed |
| Additional local reload and switch probes | 4 passed across desktop and phone emulation |
| Larger text, compact header and reduced motion | 135 page samples. One transient width reading described below. |

The 114 repository browser cases therefore had 111 initial passes, two deliberate skips and one retry pass. The phone-only item sheet was skipped on desktop. The desktop menu keyboard-focus case was skipped on phone. Both ran on their intended platforms.

## Confirmed finding — story entrance

The desktop case at e2e/a11y.spec.ts line 222 failed during character creation, before the save controls it was intended to check. The save controls passed on a separate run. Both full sidebar accessibility walks passed.

To reproduce, create a local character and pause the origin scene's story-enter animation on .story-stage at 40 ms of 450 ms. At opacity 0.359, axe measured a 15 px paragraph at 2.81:1 against a required 4.5:1 on desktop. At 120, 450 and 800 ms, the same probe found no contrast violation. Phone emulation did not flag this paragraph. The static palette check does not cover this transient state.

Recommended change in src/ui/story.css around lines 45–48: keep the text and its backdrop opaque from the first frame. Animate the illustration or use a small translation instead. Preserve reduced motion. Repeat the timed checks and the save-controls case without delaying the assertion.

## Responsive checks

Each width used a 900 px viewport height. Nine screens were sampled at each width using the advanced test fixture with tutorial unlocks announced. Screens were Qi, Body Road, Soul, Storage Ring, Combat, Dao, Spirit Woodcutting, Legacy and Settings. The recorded widths were for the main pane, document and heading. The reduced-motion setting kept the cultivation canvas layers absent.

| Theme | Widths in CSS pixels |
| --- | --- |
| High Contrast | 320, 768, 1440 |
| Jade Mist | 360, 820, 1920 |
| Moonlit Indigo | 375, 1024, 2560 |
| Cinnabar Hall | 390, 1280, 3440 |
| Lacquer and Jade | 412, 430, 1366 |

At 1280 px in Cinnabar, the Qi pane measured 16 px wider than its content area once. The document and heading fit. Rechecking both Cinnabar and Lacquer at seven widths from 1240 to 1366 px found no overflow. Three repeats from Settings at 390 px to Qi at 1280 px also fit at the initial and settled readings. No persistent defect was established.

## Gameplay and performance

Focused checks covered cultivation, Body Road trials, Soul, rebirth, Imprints, save hardening, offline progress, inventory, economy, breakthroughs, tribulations and Universe growth. Browser cases exercised creation, the tour, keyboard shortcuts, accessible controls, queue editing, missing ingredients, inventory and legacy choices. Separate local reloads retained name, realm, stage, active meditation, bank and lifetime count in both profiles.

After four warm-up switches, cycle Body Road, Soul, Body Road and Qi five times. Both profiles retained two mounted effect canvases. Four-second Qi samples before and after the 20 switches measured the following post-GC JavaScript heap and requestAnimationFrame callback intervals.

| Chrome profile | Heap before | Heap after | p95 interval before / after | Intervals over 50 ms |
| --- | ---: | ---: | ---: | ---: |
| Desktop | 21.11 MiB | 21.82 MiB | 7 / 7 ms | 0 |
| Pixel 7 emulation | 20.88 MiB | 21.55 MiB | 7 / 7 ms | 0 |

These are callback intervals in headless Chrome, not rendered model FPS. The samples do not measure memory held by the GPU or prove long-term leak freedom. Repeat on physical hardware after the pilots.

## Scope

Isolated local Chrome contexts and disposable saves only. The preview used a temporary loopback server and the repository's desktop and Pixel 7 profiles with installed Chrome. No cloud sync, real device Safari, supporter theme, complete theme-by-width cross product, long-duration soak, full /ship-game verification or deployment. This baseline covers the current illustrations and icons. Future 3D models and replacement art require separate checks after integration.
