# Animation reference across the reviewed pages

## Shared contract
Gameplay decides the result once; presentation explains it. Use authoritative state changes or recorded combat events. Never tie resource consumption, RNG, rewards, deadlines, or queue progression to animation completion.

Suggested durations: 100–150 ms controls; 150–220 ms panels; 300–600 ms routine rewards; 1–2 s significant milestones. Aggregate repeated/offline events. These are guidelines, not forced delays.

Use opacity and transforms where practical. Preserve keyboard focus, text selection where appropriate, scroll, and stable list identity. Reduced motion replaces movement with a gentle state change; effects off removes ambient and combat decoration consistently. Pause expensive ambient effects when hidden.

## Page and event mapping
| Page/system | Ambient identity | Meaningful action feedback | Important constraint |
|---|---|---|---|
| Monsters | Quiet breathing/presence | Wind-up, impact, recovery, death | Tell matches actual attack |
| Combat | Contained arena atmosphere | Distinct path attacks, technique casts, shields/heals | Independent hit/effect IDs |
| Dungeons | Encounter environment | Wave changes, guardian entry, chest | Preserve final-hit effects |
| Professions | Quiet workstation | Gathering, hammer, furnace, brush, array, cooking, assembly | No long effect per batch |
| Cultivation | Dantian pulse | Qi route, acupoint resonance, lap, stage, breakthrough | Shared visual/input clock |
| Dao | Restrained glyph/ink | Bottleneck, catalysts, Seed/Intent/Domain/Unity | Show real unlock/equipped state |
| Storage Ring | Mostly still | Equip, consume, sell, stack change | No live resort under pointer |
| World map | Mist and regional atmosphere | Route, progress, arrival, teleport, ascent/descent | Preserve map position |
| Meridians | Body outline | Prerequisite thread, pressure, node/gate opening | Sealed does not look active |
| Gu | Aperture movement | Feeding, cocoon, refinement, dormancy | Match food/state outcome |
| Soul | Soul figure/perception | Training pulse, sense expansion, trial/rank | Milestone distinct from routine |
| Physique | Body-layer motif | Tempering, awakening, fusion | Preserve actual identity |
| Opportunities | Scene/card presence | Choice, consequence, reward | Costs visible before commit |
| Treasures | Treasure-specific aura | Discovery, attunement, temper/devour | Ordinary upgrade keeps motif |
| Cave Abode | Lanterns/quiet qi | Room construction, array/guardian, raid | Low persistent cost |
| Sects | Sect insignia | Joining, promotion, mission completion | No blocking per payment |
| My Sect | Hall/banner presence | Upgrades, guardian, raid, diplomacy | Totals remain readable |
| Martial Stage | Arena | Watch/Fast/Instant duel playback | Actual simulation event stream |
| Fellow Daoists | Minimal online chrome | Loading, refresh, gifts, challenge result | Success only after confirmation |
| Dao Companion | Shared scene | Gift, affinity, bond, outing | Routine interactions stay short |
| Master/Disciples | Teaching space | Qi threads, breakthrough, graduation | Accepted progress only |
| Clan | Family/settlement scene | Birth, family milestone, caravan, banner | Stored identities persist |
| Universe | Subtle cosmic motion | One world's awakening, selected-world focus | No 3,000 expensive loops |
| 3,000-Dao collection | Mostly still | Discovery, attainment, mastery stamp | Batch migration discoveries |
| Legacy | Soul/wheel motif | Imprint stream and life archive | Show real benefit timing |
| Reincarnation | Wheel transition | Archive → new life | Skippable, applies once |
| Imprint Tree | Still nodes | Prerequisite tracing, engraving, keystone | Keyboard/list alternative |
| Seclusion | Sealed cave | Focus-specific symbols, qi, soul, wall marks | Shared actual timer |
| World Events | Event identity | Opening seal, supplies/safe point, contribution, waves | No separate fake timeline |
| Character | Quiet portrait aura | Title, changed stat, recovery, realm | Stable live numbers |
| Specialized | Discipline-specific glyph | Slash, line, ward, furnace, brush, music, painted beast | Use on milestones/details |
| Codex | Collection stillness | First discovery, completion stamp | No repeated first-discovery reward |
| Story | Painted scene | Short fade, speaker emphasis, optional text reveal | Read all/skip and large text |
| Achievements | Mostly still | Seal stamp and grouped unlocks | Automatic rewards once |
| Almanac | Quiet calendar | Existing fortune-stick draw, season change | Drawing is not rerolling |
| Creation | Portrait/root composition | Root/fate reveal, step crossfade | Fast repetition and draft safety |
| Guide | Reading surface | Short panel/fold transitions | Preserve focus and reading position |
| Settings | Live preview | Immediate control feedback | Obey the setting being previewed |
| Saves | Clear status | Pending/saving/success/error | Text truth, not decorative success |
| Account | Stable form | Loading, validation, confirmation | No success before response |
| Main menu | Painted mist/light | Menu fade and real loading | Immediate input, no artificial delay |
| Overview | Calm identity/cards | Ready-state changes and current work | Bounded motion, no alert wall |

## Combat implementation guidance
Record who acted, target, action/technique, time, damage/healing, status changes, and terminal outcome when a replay requires them. Final totals can support a result reveal, not an invented accurate sequence. Keep anticipation/impact/recovery aligned with the actual action model. Accelerating presentation must preserve event ordering.

Floating numbers need unique stable identities and a layer independent of the current enemy component. Allow simultaneous events rather than replacing a single effect slot. Hold death/last-hit presentation after target cleanup; prevent it attaching to the next target.

Support skills require visible healing, shielding, and buff feedback. Readiness visuals must reflect cooldown, resources, automation, and restrictions. Boss tell/area effects must correspond to real mechanics.

## Performance and acceptance
Profile developed saves, full combat builds, frequent queue completions, weak devices, and a 3,000-world scene. Use pooled effects or visible-only rendering when measurement supports it. Avoid permanent high-cost particles behind every panel.

Verify effects off, reduced motion, muted audio, hidden tab, rapid navigation, repeated actions, multiple simultaneous hits, killing blows, bulk offline unlocks, and reload mid-presentation. No duplicated spending/rewards or lost keyboard focus.
