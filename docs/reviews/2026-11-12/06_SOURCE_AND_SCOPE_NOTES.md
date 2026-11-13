# Source and scope notes

## Nature of this package
This is a consolidated design/implementation reference drawn from the conversation. It is not a verbatim export, a fresh exhaustive audit, a patched checkout, or a claim that every proposed feature already exists.

Earlier reviews are represented by retained/recovered review summaries; later reviews are available in greater detail. Concrete older findings are explicitly marked for revalidation. Controlled checks described in topic documents were performed in memory during the review, not on a live player save.

## Portable source map
Paths below are relative to the connected game repository. Source can change; search current definitions and follow dependencies.

| Area | Starting points |
|---|---|
| Entry/routing | src/Root.tsx; src/App.tsx; src/platform/session.ts |
| Main menu/account | src/ui/auth/TitleScreen.tsx; AuthScreen.tsx; CharacterSelect.tsx |
| Creation | src/ui/pages/CharacterCreation.tsx; src/ui/birthRoll.ts; src/engine/systems/character.ts |
| Character/stats | src/ui/pages/CharacterPage.tsx; src/engine/stats.ts; src/engine/modifiers.ts |
| Combat/monsters | src/ui/pages/CombatPage.tsx; src/data/combat.ts; src/engine/systems/combat.ts |
| Events | src/ui/pages/WorldEventsPage.tsx; src/engine/systems/secretRealm.ts; worldBoss.ts; invasion.ts |
| Professions | src/ui/pages/SkillPage.tsx; ArtisanPanels.tsx; M6Panels.tsx; src/engine/systems/skills.ts |
| Cultivation | src/ui/pages/CultivationPage.tsx; src/engine/systems/cultivation.ts; circulation.ts |
| Dao | src/ui/pages/DaoPage.tsx; DaoAbilities.tsx; UniqueDao.tsx; src/data/daos.ts; daoAbilities.ts; daoUnity.ts |
| Universe | src/ui/pages/UniversePage.tsx; src/engine/systems/universe.ts |
| Meridians/Gu/Soul/Physique | matching page files and engine systems circulation/gates/gu/soul/sense/physique/ascent |
| Inventory/treasures/abode | BankPage.tsx; TreasuresPage.tsx; AbodePage.tsx; matching engine systems |
| Social | SectPage.tsx; OwnSectPage.tsx; MartialStagePage.tsx; DaoistsPage.tsx; CompanionsPage.tsx; LineagePage.tsx; ClanPage.tsx |
| Legacy/tree/seclusion | LegacyPage.tsx; RebirthLedger.tsx; RebirthScreen.tsx; ImprintTree.tsx; SeclusionPage.tsx; matching engine systems |
| Codex/story | CodexPage.tsx; StoryWindow.tsx; src/data/story.ts; src/engine/systems/story.ts; codex.ts |
| Achievements/daily | AchievementsPage.tsx; AlmanacPage.tsx; DailyFortune.tsx; src/data/daily.ts; achievements.ts; src/engine/systems/time.ts |
| Guide | GuidePage.tsx; src/wiki/guideIndex.ts; wikiPages.ts; byPage.tsx |
| Saves/settings | SettingsPage.tsx; src/platform/settings.ts; cloudSaves.ts; syncRules.ts; backups.ts; src/engine/save.ts |
| Cross-system polish | ActivityQueue.tsx; NextGoal.tsx; Goals.tsx; QuickSearch.tsx; NotifyField.tsx; src/ui/pwa/UpdateToast.tsx |

## Exclusions
The earlier techniques-ranking review and pre-Monsters generated reference ZIP/images are outside this requested span. No art assets, source checkout, saves, account records, API keys, environment files, or private credentials are packaged.

The separate existing 3,000-name catalog is not reproduced here. This package specifies its discussed architecture, integration, preservation, and world mapping; it does not invent a replacement list.

## Latest decisions take precedence
Permanent world discovery/awakening is distinct from current-life attainment. Earlier unrelated proposals about unconditional Dao retention do not override the review's explicit separation. Optional pages and future mechanics remain optional.
