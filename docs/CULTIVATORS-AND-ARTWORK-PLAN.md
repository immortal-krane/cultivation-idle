# Ascendant Dao | Idle UI, character animation and artwork production plan

14 December 2026 · Website and Unity Steam prototype

## Start here

**First milestone:** follow the [modular character plan](MODULAR-CHARACTERS.md) to validate interchangeable heads, hair and outfits on both bodies. Then see the same cultivator complete a natural seated breath in Blender, the website Qi panel and a local Cloudrest preview. At the same time, compare 12 replacement icons in the live inventory and recipe layouts. Review both pilots before committing to the full catalogue.

Keep the current Qi, Body Road and Soul layouts and their familiar poses. The character should communicate what is being trained, where progress is blocked and when a breakthrough occurs. The same object should be recognizable in storage, a recipe, a shop and a reward.

### Current position

| Area | Status | What remains |
| --- | --- | --- |
| Idle interface | Local shared design and secondary page pass complete. The [UI review](archive/IDLE-UI-REVIEW.md) covered 45 destinations at four widths. | Preserve the tested layout as the visual reference. Recheck changed pages with new assets. |
| Baseline testing | [Baseline and fixes](archive/IDLE-BASELINE-2026-12-14.md) records 347 focused unit passes, the story contrast and resize fixes, and 10 passing follow-up browser cases. | Repeat measurements with the new art and real geometry. Physical devices and full release verification remain open. |
| Seated characters | Illustrated figures with projected particles and gameplay overlays. Both master player GLBs have 42 clips including Kneel, with no dedicated seated loop. | Build and validate the new clips, rig attachments and effects. |
| Artwork | The Storage Ring still uses emoji in several views. Existing icons and illustrations are available for reuse. | Reconcile actual usages and files before counting new assets. |
| Steam | Cloudrest is a separate prototype. Its local route does not yet run the idle simulation. | Preview animation with local test states until the shared engine is connected. |

### Who works where

| Workstream | Primary workspace | Output |
| --- | --- | --- |
| Character production | Main PC with Blender and Unity, RX 9060 XT 16 GB and 32 GB RAM | Editable rigs, animation clips, master exports, Unity previews and profiling |
| Website and artwork | Current cultivation-idle checkout with Codex | Asset inventory, sample art, web derivatives, Three.js chamber, browser testing and fallback controls |
| Independent review | Claude on a fixed revision or separate worktree | Reproduction steps and review of save, animation and rendering risks |
| Art direction and release | Project owner | Review the two pilot captures, motion comfort, legibility and release readiness |

Use the same Git base on both machines. The local UI changes and new files must be included in the handoff before judging the main-PC preview against them. Keep one editor per asset or source file. Record the revision, model hash, clip names and import settings with each pilot. Do not copy live saves, credentials, local caches or Unity Library folders between machines.

## Delivery sequence

| Phase | Main PC and Unity | Website and artwork | Exit check |
| --- | --- | --- | --- |
| 0 · Prepare | Verify the checkout, rig versions and existing Cloudrest import. Capture the standing player. | Preserve current illustrated screenshots and baseline. Inventory placeholders. | Both sides agree on asset IDs, revision and test saves. |
| 1 · Pilot | Validate the modular fits, then animate one breath in a disposable Cloudrest scene. | Build the Qi viewer behind an opt-in setting and test 12 icons. | Compare the same loop at actual panel size and full screen. Test fallback before expanding. |
| 2 · Produce | Extend the approved rigs to Body and Soul. Add optional hair and cloth dynamics. | Add gameplay-driven effects and approved icon batches. | Both rigs pass all three roads. Each art batch passes its consumer checks. |
| 3 · Integrate | Connect shared state when the Steam engine milestone permits. Profile a packaged build. | Measure loading, input, memory and visual consistency with both tracks enabled. | Each edition can fall back independently. Old saves and action timing are unchanged. |
| 4 · Release | Validate the Windows package against the relevant Steam milestone. | Run targeted checks after changes. Reserve full verification for an explicit /ship-game request. | Review failures and rollback options before publishing either edition. |

## Shared production pipeline

1. **Blender source.** Keep editable male and female masters, a shared bone naming convention and a common action library. Preserve the current scale, bind pose, socket names and existing clips. Export a separate cultivation variant until it passes inspection. Never overwrite the working movement set during a pilot.
2. **Master handoff.** Use the tracked, uncompressed GLBs under art/models as the common interchange format. Record clip duration, loop boundaries, intended root motion, skeleton version and attachment names. Keep seated loops in place. Confirm both feet, hands, mat and clothing align after export.
3. **Website.** Produce an optimized GLB with only the required assets. Start with 1K–2K textures, baked secondary motion and lightweight particles. Lazy-load from the active road. Keep the current artwork available before loading and on unsupported devices.
4. **Unity.** The checkout specifies Unity 6000.6.7f1, URP 17.6.0, glTFast 6.21.0 and Animation Rigging 1.4.1. Follow the [Unity setup](../unity/README.md) and its sync-models.mjs workflow. Register the pilot in the sync inputs if necessary. Generate glTF, binary buffers and textures from masters. Keep compressed web copies out of Unity. Run the import with graphics enabled and inspect materials in URP. Try FBX only if a documented rig or clip limitation warrants a separate comparison.
5. **Unity detail.** Start at 2K textures. Compare 4K only for close-ups where detail survives at display size. Start with URP Particle System effects. Consider VFX Graph only after profiling and confirming project support. Use baked movement as the common base and layer optional runtime motion on top without doubling it. Aim for sustained 60 fps on the main PC, then measure on lower-end hardware.

### Cloudrest integration

Follow the existing [Steam plan](STEAM-UNITY-PLAN.md) and [crossplay design](CROSSPLAY-DESIGN.md). The animation pilot can proceed independently of save integration.

- **Preview now.** Use a separate test scene or reproducible scene builder. Preview rest, practice, interruption and breakthrough from fixtures. Check that scene regeneration preserves the setup. Verify the character can return to normal movement and the existing walk still works.
- **Phase 2A.** Round-trip a disposable current website save through the Windows client's Cloudrest discovery and back. Compare earlier values. Renderer quality and animation time remain local.
- **Phase 2B.** Drive animation from the shared TypeScript engine. Check actual practice, offline catch-up and old-save migration. The renderer never grants progress, spends resources or repeats a reward.
- **Phase 3.** Use a test backend and two devices. Resume the same character across editions and check that old events do not replay. Never hold the website art release for an unrelated Steam milestone.

## Track A — Animated cultivators

### A1. Establish the seated pose

Use the Qi painting as the front-camera reference. Match the silhouette, crossed legs, hand placement around the Dantian, head angle and mat contact. Check front, side, back and three-quarter views in Blender. Inspect wrists, fingertips, knees, crossed ankles, collar, robe panels and cuffs at the limits of each movement. Keep unrelated equipment out of the seated export.

Start with one rig. If the robe collapses or the knees break through, correct skin weights or author a seated garment before retargeting. Export a dedicated lightweight GLB with only the needed clips and textures. Test the second rig independently. Use the character's existing appearance choice and retain the illustrated view when no suitable model is available.

### A2. Animation list and gameplay cues

The names and timings below are production suggestions. The engine controls the action, even if an animation is interrupted.

| Clip or effect | Trigger | Visual direction |
| --- | --- | --- |
| Enter and exit meditation | Start or stop practice | Settle the hands and shoulders smoothly. Blend to rest immediately if cancelled. |
| Meditation loop | Active Qi | A seamless 5–7 second breath. Subtle ribs, shoulders, hair tips and sleeves. Keep hands and seat stable. |
| Guide Qi | Actual guide result | A short pulse follows the current meridian route. Highlight the struck point on resonance and turn back at a blockage. |
| Body tempering | Working session | Controlled tension and release. Localize warmth to the current tissue or body region. Show earned stance and bloodline cues. |
| Bath, rest and injury | Bath active, resting or hurt | Steam gathers at the base. Tension eases during rest. Preserve the injury marker and written status. |
| Soul nurturing | Still or Deep sitting | Lift the spirit gently above the seated body. Deep practice intensifies the flow only while actually funded. |
| Soul separation | Soul rank and Clarity | Animate a translucent second figure independently. Rank strengthens its outline. Low Clarity softens it. Spiritual Sense sends a ripple. |
| Breakthrough and recovery | Confirmed success or failure | Success expands the aura, then settles into the new state. Failure disperses it. Avoid flashes and repeated playback on reload. |

### A3. Progression and interaction

- Qi uses jade with root-based highlights. Follow the existing Dantian stages from warmth, mist and pool through core, Nascent Soul, later halos and Dao manifestations. Preserve grade differences and dual cultivation.
- Body uses crimson and gold. Keep innate physique rank separate from Body Road progress. Show only earned refinements, bath effects and awakenings.
- Soul uses violet and celestial blue. Distinguish the Soul Road manifestation from the Qi Nascent Soul. Preserve locked states, reserve limits and recovery.
- Bind effects to existing state selectors. Cap overlapping effects so the active cue stays legible. Do not invent new unlocks or progression requirements.
- Anchor the crown, heart, hands and Dantian to model bones and project into screen coordinates. Keep existing Guide Qi timing, button, Space shortcut and tap targets. Start with a fixed camera. Offer limited rotation, zoom and reset only after alignment works throughout the allowed range. Keep phone scrolling usable.

### A4. Performance and fallback

Render one visible chamber at a time. Lazy-load the selected model, show the painting while loading and stop animation when hidden. Release unused meshes, textures, listeners and animation loops. Prefer authored secondary motion over continuous cloth simulation.

| Proposed setting | Behaviour |
| --- | --- |
| Illustrated | Current paintings and existing feedback, no character WebGL requirement |
| Light | Target 24 fps, low particle count, simple lighting |
| Standard | Target 30 fps, animated hair and fabric, full practice cues |
| High | Optional 60 fps where sustained, enhanced lighting and effects |

Respect reduced motion and visual-effects settings independently. Preserve still markers and text. Fall back on WebGL failure, lost context or asset errors without stopping cultivation. Measure frame time, memory, download size and input response before selecting defaults. Targets are provisional until measured.

**Acceptance:** Both rigs work on all three roads. No visible clipping or snapping during loops and transitions. Guide Qi remains aligned. Switching roads 20 times does not accumulate canvases or steadily increase retained resources. Fallback, reduced motion and keyboard-only use all work.

## Track B — Replacement artwork

### B1. Inventory and pilot

Build a manifest with stable game ID, category, current source, screens, existing artwork, target path, fallback, status and review notes. Mark each entry reuse, remap, create or intentionally retain. Count unique objects separately from their screen appearances. Check for duplicate filenames, case differences, missing imports, orphan files and generic emoji. Track technique illustrations separately from item icons.

Choose 12 real IDs from the inventory for the pilot. Aim for two herbs, two ores, two pills, one beast material, one currency, one manual, one talisman, one equipment piece and one food. Include visually similar objects to test recognition. Approve the sample in grid, list, detail and recipe views before producing the remaining batches.

### B2. Art direction and rollout

Use hand-painted Xianxia objects with clear silhouettes, restrained jade, aged gold and mineral colours, consistent upper-left lighting and transparent edges. Keep a comfortable margin. No baked lettering, quantities, quality frames or scenery. Keep the silhouette identifiable at 24, 32, 48 and 64 CSS pixels.

| Order | Scope | Review in game |
| --- | --- | --- |
| 1 | Herbs, ores, spirit wood, pills, beast materials, stones and currencies | Storage Ring, gathering, shops, rewards and alchemy |
| 2 | Equipment, manuals, scrolls, talismans, formation diagrams, farming and cuisine | Equipped slots, crafting, recipes and comparison panels |
| 3 | Status effects, buffs, debuffs, resources and achievement emblems | Combat, top bar, breakthrough preparation and achievements |
| 4 | Remaining navigation gaps and uncommon items | Sidebar, compact menus, late-game pages and older saves |

Keep approved 1024 × 1024 transparent masters under art. Extend scripts/build-art.mjs for optimized 128 px and 256 px WebP derivatives as needed. Review compressed edges on every theme. Use stable IDs for lookups and CSS for quality, selection, quantity and lock indicators.

Extend src/ui/art/GameIcon.tsx or add a shared item wrapper. Migrate grid, list, detail and equipment first, then recipes, costs, shops, rewards and logs. Reserve dimensions before loading and avoid fetching the entire catalogue at startup. Retain names and accessible labels. Keep a fallback for missing assets and check the smaller itch build separately.

**Acceptance:** Every manifest entry has an approved asset or documented fallback. No broken requests, duplicate accessible names, covered quantities or layout jumps. The same item uses the same image wherever it appears. Verify every quality tier and missing-image fallback.

## Verification and ownership

Codex owns the baseline, focused checks, screenshots and regression report. Claude can independently review high-risk changes and reproduce issues from a fixed commit or snapshot. Keep one editor per file and use separate worktrees for parallel fixes. The owner approves art direction, motion comfort and release.

- Before changes, reuse docs/archive/IDLE-UI-REVIEW.md as the layout baseline. Capture new, mid-game, late-game and reborn test characters without touching real saves.
- After a character change, run cultivation-page, cultivation-keys, soul-practice and soul-essence-source checks as relevant. Add coverage for Body Road, projection accuracy, animation interruption and WebGL failure.
- After an icon batch, verify the manifest, image decoding, ring-sheet, recipe search, equipment, sales and keyboard focus. Compare the same IDs across screens.
- For integration, repeat the 320, 390, 1024 and 1440 px layout checks. Add tablet, ultrawide, larger text, alternate themes, compact mode, reduced motion and touch. Test real mobile Safari and desktop Chrome where available. Freeze animation time for screenshot comparisons and separately watch live loops.
- Record each issue with build, save fixture, viewport, expected result, actual result, screenshot and retest status. Treat lost input, save changes or unreadable gameplay cues as release blockers. Keep fallback switches until the new modes are stable.

## Pilot review and rollback

Capture a short front and side loop from Blender, the same figure in a 390 px phone layout and desktop browser, and a packaged Unity preview. Include one interruption, a failed load and one normal return to walking. Supply an icon sheet at actual item sizes plus screenshots of a recipe, a grid and a selected item. Compare the same save and camera at each revision.

| Finding | Response |
| --- | --- |
| Clipping or misaligned meridians | Correct the pose or bone anchors and repeat the pilot before authoring more clips. |
| Web input slows or memory keeps growing | Restore illustrated mode, isolate the renderer and retest resource disposal. |
| Unity materials fail or old movement clips disappear | Revert only the pilot import to the last verified master and rerun the Cloudrest smoke test. |
| Icons are ambiguous or missing | Roll back the affected manifest batch, keep the labels and fallback, then retest each consumer. |
| Save data or rewards differ across editions | Stop integration and reproduce with a disposable save before release. |

### Completion checklist

- [ ] Both rigs and all three roads pass pose, interaction, progression and interruption checks.
- [ ] Web and Unity consume the same approved master revision. Existing movement clips still work.
- [ ] Every icon ID is mapped or has a recorded fallback. Web, itch and applicable Unity consumers display the intended art.
- [ ] Frame time, memory, load time, input response and download size are recorded against the baseline on named devices.
- [ ] Reduced motion, keyboard, touch, illustrated mode and old saves pass. No unresolved gameplay or accessibility blockers remain.
- [ ] Independent review findings are resolved or documented. Release verification and publication are recorded separately for each edition.
