# Validation scenarios

These are acceptance scenarios for later authorized development. The compilation itself did not run a build or alter a save.

| Area | Meaningful scenario | Expected result |
|---|---|---|
| Entry | Brand-new visitor | Main menu → creation without an unexplained account wall |
| Continue | Returning local/cloud player | Correct remembered character and normal resolution |
| Authentication | Expired session | Explain sign-in need and retain intended destination |
| Recovery | Password-reset link | Direct recovery screen; main menu does not obscure it |
| Slots | Remembered character deleted | Safe roster fallback, no overwrite |
| Cloud | Device and remote both changed | Reviewable conflict, export both, no silent loss |
| Local save | Storage write fails | No false Saved message; recovery/export visible |
| Import | Import valid or newer/broken file | Preview and recovery; honest refusal if unreadable |
| Backups | Restore older copy | Explain lost interval and preserve recoverability |
| Tabs | Open same character twice | One owner; no two ticking writers |
| Update | Reload when update ready | Save result respected before refresh |
| Creation | Refresh and go backward | Fate/tests and draft choices survive |
| Creation | Reroll root | Root/physique/luck replacement clearly explained |
| Cultivation | Switch accumulation/stabilization | Meter, actions, preview, ETA match phase |
| Guide Qi | Vary frame rate/input | Visual and accepted timing agree |
| Combat | Simultaneous and killing hits | All events shown once; effects survive cleanup |
| Combat | Resource shortage or mismatch | Technique readiness is truthful |
| Encounters | Enter realm while hunting | Defined single encounter transition and HP ownership |
| Invasion | Full gauntlet | Preview explains waves, health carryover, supplies |
| Boss | Dead boss with unclaimed/empty reward | Next spawn independent of claim |
| Realm | Enter near scheduled closing | Run deadline clearly stated |
| Realm | Expiry, defeat, manual exit | Secured/at-risk outcomes match real rules |
| Professions | Feeding/farming/capped quality | No bypass; previews and caps agree |
| Storage | Graded equip/consume/sell | Exact selection and protection scope honored |
| Travel | Speed changes mid-route | Completed progress remains coherent |
| Access | Map/teleport/combat Ghost Gate | One authoritative requirement set |
| Gu | Consumption-reduction ability | Card and total shortage time agree |
| Physique | Normal versus offline upgrade | Same intended costs/odds and eligibility |
| Treasure | Temper existing named treasure | Identity/element preserved unless explicit transformation |
| Social | Change partner before pending birth | Recorded parent resolves the event |
| Legacy | Negative lifespan Vow | Actual cost and reward both apply |
| Lifespan | Burn with +100% lifespan | Cost, blocker, preview, actual remainder agree |
| History | More than 50 lives | Permanent best/wheel unaffected by list truncation |
| Tree | Any/all prerequisite routes | Planner cost and eligibility match purchase |
| Seclusion | Start near world-day boundary | Advertised elapsed duration is respected |
| Seclusion | Time modifier changes | Timer, bar, completion use defined shared calculation |
| Seclusion | All eligible Daos full | Report accepted zero or valid destination; no fake reward |
| Seclusion | Repeat and dismiss report | Dismiss/stop/break are separate; report not lost |
| Story | Replay after rename/sect/partner change | Historical context and chosen result preserved |
| Story | Migrate late pre-story save | Coherent branch; inferred scenes marked |
| Rebirth | Archive story and worlds | Past life accessible; worlds remain awakened |
| Dao | Seed without slot; Unity without activation | Accurate inactive-state labels |
| Fist | Iron Knuckles versus empty slot | Requirement intentional and visible |
| Catalog | 3,000 IDs and reordered/filter list | Unique stable identity; no duplicate world |
| Awakening | Reload/rebirth/offline/migration | First attainment lights once, no duplicate reward |
| Codex | More than 60 search matches | Every advertised result reachable |
| Guide | Change requested section while mounted | Correct category opens then heading receives focus |
| Daily | Insight banks at bottleneck | Counter matches the declared task meaning |
| Almanac | World time versus midnight | Separate clocks and reset rules explained |
| Mobile | Large text, keyboard, touch tooltips | No lost controls or inaccessible information |
| Accessibility | Keyboard/reduced motion/effects off | Equivalent information and usable actions |
| Performance | Developed save, 3,000 worlds, combat | Measured responsiveness and bounded resource use |

## Controlled checks already described during the review
- Unclaimed dead World Boss after 13 hours remained; claiming zero contribution allowed respawn.
- Secret Realm entry succeeded while a hunting action remained.
- Lifespan burn with +100% lifespan: 40 left, advertised cost 25, preview 15 left, actual −10.
- Late older-save migration recorded both ending branches and opposite Xue Wuhen outcomes.
- Rebirth reset current story seen/choices.
- Banked Dao insight increased next-level bank while insightGained remained zero.
These are snapshot observations and must be rerun against the current checkout before fixes.
