# Ascendant Dao: the Steam prototype (Unity)

The first playable route for a Steam edition built in Unity, kept apart from the website. Nothing here
changes the web build: Vite ignores this folder, Vitest skips it (`vite.config.ts`), and the website keeps
running as it is. The plan it belongs to is `docs/STEAM-UNITY-PLAN.md`; how one cultivator crosses
between the two editions is `docs/CROSSPLAY-DESIGN.md`; what was measured is
`docs/UNITY-PROTOTYPE-REPORT.md`.

**It is a prototype.** It plays one route against a test account folder on this PC, not against the
real account server, and it does not run the idle simulation (see "What it is not" below).

## What you can do in it

Cloudrest Town, laid out from the web walk's own data, with the same models. Walk the street, go into
the restaurant and the teahouse and back out, take the Red Dust road down the slope (Steam only) to a
waystation and tea garden, do the keeper's weekly errand, walk on to the road's end at Red Dust
Crossroads' South Gate, then fast travel back from the map.

| Key / mouse | Controller | Does |
| --- | --- | --- |
| W A S D or the arrow keys | left stick | walk |
| Shift (hold) | left stick click | run |
| mouse | right stick | look |
| mouse wheel | RB in, LB out | camera in and out |
| E | south button (A / Cross) | go in, come out, talk |
| Q | north button (Y / Triangle) | draw or sheathe the sword |
| left mouse | right trigger | strike (sword drawn) |
| Tab | Start | the cultivation card |
| M | Select / View | the map and fast travel |
| F10 | d-pad up | settings |
| Esc | east button (B / Circle) | back, close |

Menus take the arrow keys, Enter and the d-pad as well as the mouse; the first button has focus
when a menu opens and focus comes back to the game when it closes. Settings: text size, look
sensitivity, invert look, music and effects volume, windowed or fullscreen, fuller or lighter drawing,
and **Keys**: click an action and press its new key (Esc cancels); reset puts them all back. Changes
are kept between runs. The prompts name whichever device was touched last ("E" or "A").

## Versions

| | |
| --- | --- |
| Unity | 6000.6.7f1 (Unity 6.6), Windows build support (Mono). IL2CPP is not installed. |
| Render pipeline | URP 17.6.0, two drawing levels: High (shadows 90 m, 4 cascades, MSAA 4) and Lighter (45 m, 1 cascade, no MSAA, 80% scale) |
| Packages | Input System 1.20.2, glTFast (`com.unity.cloud.gltfast`) 6.21.0, uGUI 2.6.0, Test Framework 1.8.0 |
| Graphics API | Direct3D 11 |
| Font | Unity's built-in LegacyRuntime (Arial-like) |
| Core tests | .NET 9 SDK (`unity/Core.Tests`), no NuGet packages |

## Folders

```
unity/
  AscendantDaoSteam/            the Unity project
    Assets/Scripts/Core/        save rules in plain C#: numbers, JSON, checksum, hand-off, place, sync (no Unity)
    Assets/Scripts/Game/        the route: walker, camera, spots, HUD, menus, account folder, autotest
    Assets/Editor/              ProjectSetup, SceneBuilder, BuildPlayer, PackageSetup (batch mode)
    Assets/Models/              copied masters, ignored (tools/sync-models.mjs)
    Assets/StreamingAssets/shared/  copied shared data, ignored (tools/sync-shared.mjs)
    Assets/StreamingAssets/engine/  the website's engine in one script, ignored (src/steam/, packed by the same tool)
    Assets/Plugins/ClearScript/     V8, which runs it
  Core.Tests/                   the C# core against the shared test vectors
  tools/                        sync-models.mjs, sync-shared.mjs
  Builds/, out/                 the Windows player and test output, ignored
```

## Building it

From the repository root:

```powershell
WALK_SRC=<path to the web walk's src/world3d> npm run shared
```

(`WALK_SRC` is only needed while the walk changes that the layout comes from are in another worktree.)
Then, from `unity/`:

```powershell
node tools/sync-shared.mjs          # --fresh writes shared/ again first; both pack the website's engine
```

```powershell
node tools/sync-models.mjs
```

```powershell
dotnet run --project Core.Tests -- ../shared
```

```powershell
& "C:\Program Files\Unity\Hub\Editor\6000.6.7f1\Editor\Unity.exe" -batchmode -quit -projectPath AscendantDaoSteam -executeMethod AscendantDao.EditorTools.ProjectSetup.Run -logFile setup.log
```

```powershell
& "C:\Program Files\Unity\Hub\Editor\6000.6.7f1\Editor\Unity.exe" -batchmode -quit -projectPath AscendantDaoSteam -executeMethod AscendantDao.EditorTools.BuildPlayer.Windows -logFile build.log
```

Run both **without** `-nographics`: with no graphics device, glTFast imports the models with the built-in pipeline's shaders, which URP does not draw (only their shadows appear). ProjectSetup runs once (URP assets, quality levels, linear colour, D3D11, model reimport).
BuildPlayer rebuilds both scenes from the shared data and writes `Builds/Windows/AscendantDao.exe`.
`sync-models.mjs` reads `art/models` (the masters, tracked in git) or `ART_MODELS=<folder>`: the web
copies in `src/assets/models` are meshopt and WebP compressed, which glTFast cannot read. It writes each
master as a `.gltf` with its `.bin` and pictures beside it, so Unity compresses the pictures (BC7, set by
`Editor/ModelTextures.cs`); a model is only rewritten when its master is newer.

## Launching it

```powershell
.\Builds\Windows\AscendantDao.exe
```

It opens the cultivator in slot 0 of a test account folder at
`%USERPROFILE%\AppData\LocalLow\Ascendant Dao\Ascendant Dao (Steam prototype)\test-account`, made from
`shared/fixtures/late-game-two-lives.json` the first time. Options:

| Option | Does |
| --- | --- |
| `-account <folder>` | another test account folder |
| `-slot <n>` | another slot |
| `-shared <folder>` | another copy of the shared data |
| `-autotest -out <folder>` | plays the whole route by itself, writes screenshots and frame times, quits |
| `-dropreply` | the first errand claim loses its answer, as a dropped connection would |
| `-lighter` | the lighter drawing level |
| `-bench marsh -out <folder>` | the Blackwind Marsh performance area |

To hand the cultivator back to the website's code afterwards:

```powershell
$env:UNITY_ACCOUNT="unity/out/full/account"; npm run crossplay
```

## What it is not

- **No real accounts.** The account is a folder on this PC that keeps the real server's rules (stamps,
  conditional writes, receipts claimed once). Signing in, Steam and Supabase are not wired. Migration
  `034_commission_receipts.sql` is a proposal and is not applied.
- **No idle simulation.** The cultivation card shows what the save says. The engine is TypeScript and
  runs on the website; embedding it in this client is the first task of the next phase.
- **Proposals.** The waystation, its keeper, the errand and the road past Cloudrest are new and wait for
  the owner's yes. The Red Dust gate is a blockout, not the city.
- **Look.** Unity's lit shading, not the web walk's ink outlines and toon light; plain colours on the
  ground; no music or sound.

## Saves and the engine in the streamed Foothills

A save is a folder on this PC until signing in is built (phase 3):
`%USERPROFILE%\AppData\LocalLow\Ascendant Dao\Ascendant Dao (Steam prototype)\cultivators`. `slot0.json` is the
save, `.bak` the one before, `.damaged` one that could not be read. Delete or move the folder to begin again;
`-account <folder>` uses another, `-testcultivator` begins from the test cultivator.

F flies, for looking round while the world is built (`Walker.Fly`): Space up, C down, Shift faster, F again to land.
It is not the game's own flight: it asks no realm, and nothing is found or saved in the air. Take it out before release.

```
node unity/tools/engine-check.mjs     the engine with no page and no Unity: seconds
python unity/tools/save-check.py      the packaged game: creation, the loop, time away, saves (about ten minutes)
powershell -ExecutionPolicy Bypass -File unity/tools/keys-check.ps1   creation by real key presses: hands off for a minute
npm run crossplay                     the website opens what that wrote
```

`Core.Tests` targets .NET 9. With only a newer SDK, run it from a copy of the project file set to that version.
