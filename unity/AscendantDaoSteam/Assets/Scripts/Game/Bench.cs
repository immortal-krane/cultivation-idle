// Frame times and the autotest (the brief, parts 4 and 7).
//
//   AscendantDao.exe -autotest -account <dir> -out <dir> [-dropreply] [-lighter]
//
// Walks the whole route by itself: the restaurant, in and out; the teahouse, in and out; the road down
// to the waystation and its errand; on to the road's end at the Red Dust gate; fast travel back to
// Cloudrest; a slow camera turn; the first sword strike. It writes screenshots and frame times
// (typical, 95th and 99th percentile, frames over 50 ms) to the -out folder, then quits.
//
//   AscendantDao.exe -bench marsh -out <dir>
//
// Opens the Blackwind Marsh test area (water, foliage, companions, a combat effect) and times it.
using System;
using System.Collections;
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using System.Runtime.InteropServices;
using System.Text;
using UnityEngine;
using UnityEngine.InputSystem;
using UnityEngine.SceneManagement;

namespace AscendantDao.Game
{
    public sealed partial class Bench : MonoBehaviour
    {
        public static bool Active;
        /// <summary>-asplayed: the whole screen and the screen's own frame rate, as a player has it.</summary>
        public static bool AsPlayed;
        static float effectAt = -1;
        readonly List<float> frames = new List<float>();
        string section = "start";
        readonly Dictionary<string, List<float>> bySection = new Dictionary<string, List<float>>();
        readonly StringBuilder log = new StringBuilder();
        string outDir;
        float firstFrameMs = -1;
        float firstEffectMs = -1;

        public static void MarkEffect() { if (effectAt < 0) effectAt = Time.realtimeSinceStartup; }

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)]
        static void Boot()
        {
            if (!Route.Flag("-autotest") && Route.Arg("-bench") == null) return;
            Active = true;
            AsPlayed = Route.Flag("-asplayed");
            Settings.PresetForTest(Route.Flag("-lighter") ? 1 : 0); // first: a quality level brings its own vsync
            ApplyTry();
            QualitySettings.vSyncCount = AsPlayed ? 1 : 0;
            if (AsPlayed) Screen.SetResolution(Display.main.systemWidth, Display.main.systemHeight, FullScreenMode.FullScreenWindow);
            Application.targetFrameRate = -1;
            var go = new GameObject("Bench");
            DontDestroyOnLoad(go);
            go.AddComponent<Bench>();
        }

        void Awake()
        {
            outDir = Route.Arg("-out") ?? Path.Combine(Application.persistentDataPath, "bench");
            Directory.CreateDirectory(outDir);
            WatchSlow();
            Application.logMessageReceived += (msg, trace, type) => { if (type == LogType.Exception || type == LogType.Error) log.AppendLine(type + ": " + msg); };
        }

        IEnumerator Start()
        {
            float bootMs = Time.realtimeSinceStartup * 1000f;
            var bench = Route.Arg("-bench");
            string want = bench == "marsh" ? "BlackwindBench" : bench == "testtile" ? "TestTile" : bench == "foothills" || bench == "stream" || bench == "soak" || bench == "wilds" || bench == "horizon" ? "World" : bench == "kitstreet" ? "KitStreet" : null;
            if (want != null && SceneManager.GetActiveScene().name != want)
            {
                var load = SceneManager.LoadSceneAsync(want);
                while (!load.isDone) yield return null;
            }
            yield return null;
            firstFrameMs = Time.realtimeSinceStartup * 1000f;
            Note("cold entry: first frame " + firstFrameMs.ToString("0") + " ms after start (" + bootMs.ToString("0") + " ms before scripts)");
            if (bench == "marsh") yield return Marsh();
            else if (bench == "testtile") yield return TestTileRun();
            else if (bench == "foothills") yield return FoothillsRun();
            else if (bench == "stream") yield return StreamRun();
            else if (bench == "soak") yield return Soak();
            else if (bench == "wilds") { yield return FindRig(); if (rig != null) yield return WildsRun(); }
            else if (bench == "horizon") { yield return FindRig(); if (rig != null) yield return HorizonRun(); }
            else if (bench == "kitstreet") yield return KitStreetRun();
            else yield return Walk();
            Write();
            Application.Quit(streamFailed ? 1 : 0);
        }

        void Update()
        {
            SlowFrame();
            ReadGpu();
            float ms = Time.unscaledDeltaTime * 1000f;
            if (Time.frameCount < 3) return;
            frames.Add(ms);
            List<float> l;
            if (!bySection.TryGetValue(section, out l)) bySection[section] = l = new List<float>();
            l.Add(ms);
            if (effectAt > 0 && firstEffectMs < 0 && Time.realtimeSinceStartup > effectAt) firstEffectMs = ms;
        }

        void Note(string s) { log.AppendLine(s); Debug.Log("[Bench] " + s); }

        IEnumerator Shot(string name)
        {
            yield return new WaitForEndOfFrame();
            ScreenCapture.CaptureScreenshot(Path.Combine(outDir, name + ".png"));
            yield return null;
        }

        IEnumerator WalkTo(Route r, string spotId, bool run = true, float timeout = 60)
        {
            Spot s;
            if (!r.spots.TryGetValue(spotId, out s)) { Note("no spot " + spotId); yield break; }
            r.walker.steerTo = s.transform.position;
            r.walker.steerRun = run;
            float until = Time.time + timeout;
            while (Time.time < until && (Flat(r.walker.transform.position - s.transform.position)) > Mathf.Max(0.8f, s.reach * 0.6f)) yield return null;
            r.walker.steerTo = null;
            if (Time.time >= until) Note("did not reach " + spotId + " in " + timeout + " s; standing there instead");
            if (Time.time >= until) r.StandAt(s);
            yield return null;
        }

        static float Flat(Vector3 v) { v.y = 0; return v.magnitude; }

        IEnumerator Walk()
        {
            Route r = null;
            float giveUp = Time.realtimeSinceStartup + 60;
            while ((r == null || !r.Ready) && Time.realtimeSinceStartup < giveUp) { if (r == null) r = FindAnyObjectByType<Route>(); yield return null; }
            if (r == null || !r.Ready) { Note("FAILED: the route never became ready (see the errors below)"); yield break; }
            section = "first seconds";
            yield return new WaitForSeconds(1.5f);
            yield return Shot("01-first-frame");
            Note("cultivator: " + r.session.Hero.Name + ", " + r.content.Realm(r.session.Hero) + ", " + r.content.Activity(r.session.Hero) + ", sync " + r.SyncText());
            // Let the far scenery come in.
            section = "scenery coming in";
            yield return new WaitForSeconds(3f);
            yield return Shot("02-cloudrest-street");

            section = "street to restaurant";
            yield return WalkTo(r, "restaurant:door", false);
            r.walker.transform.rotation = Quaternion.Euler(0, r.spots["restaurant:door"].facing + 180, 0);
            r.followCamera.yaw = r.spots["restaurant:door"].facing + 180;
            yield return new WaitForSeconds(1f);
            yield return Shot("03-restaurant-door");
            r.Use(r.spots["restaurant:door"]);
            section = "restaurant inside";
            yield return new WaitForSeconds(1.5f);
            yield return Shot("04-restaurant-inside");
            r.Use(r.spots["restaurant:exit"]);
            section = "street to teahouse";
            yield return WalkTo(r, "teahouse:door", false);
            r.followCamera.yaw = r.spots["teahouse:door"].facing + 180;
            yield return new WaitForSeconds(1f);
            yield return Shot("05-teahouse-door");
            r.Use(r.spots["teahouse:door"]);
            section = "teahouse inside";
            yield return new WaitForSeconds(1.5f);
            yield return Shot("06-teahouse-inside");
            r.Use(r.spots["teahouse:exit"]);
            yield return new WaitForSeconds(0.5f);

            section = "camera turn";
            r.followCamera.autoTurn = 90;
            yield return new WaitForSeconds(4f);
            r.followCamera.autoTurn = 0;

            section = "first combat effect";
            r.walker.ToggleSword();
            yield return new WaitForSeconds(0.8f);
            r.Strike();
            yield return new WaitForSeconds(0.3f);
            yield return Shot("07-first-strike");
            yield return new WaitForSeconds(1f);
            r.walker.ToggleSword();

            section = "road to the waystation";
            yield return WalkTo(r, "road:redDustWaystone", true, 90);
            yield return WalkTo(r, "waystation:yard", true, 120);
            yield return Shot("08-waystation");
            // The errand, with the first reply lost if asked (-dropreply), then sent again.
            Spot keeper = r.spots["waystation:keeper"];
            var week = SaveSession.WeekOf(DateTime.UtcNow);
            var first = r.session.Claim(keeper.commission, week);
            Note("commission claim: " + (first == null ? "reply lost (" + r.session.Note + ")" : "receipt " + first["id"].Number));
            if (first == null) { int sent = r.session.RetryOutbox(); Note("commission retried: " + sent + " answered, " + r.session.Waiting + " still waiting"); }
            var again = r.session.Claim(keeper.commission, week);
            Note("commission claimed again: receipt " + (again == null ? "none" : again["id"].Number.ToString(CultureInfo.InvariantCulture)));
            r.Leave(keeper);

            section = "road to Red Dust";
            yield return WalkTo(r, "road:redDustGate", true, 120);
            // Look at the gate, as a player arriving would.
            var gate = r.spots["road:redDustGate"];
            r.walker.transform.rotation = Quaternion.Euler(0, gate.facing, 0);
            r.followCamera.yaw = gate.facing;
            r.followCamera.pitch = 8;
            yield return new WaitForSeconds(4f);
            yield return Shot("09-red-dust-gate");
            r.followCamera.pitch = 16;

            section = "fast travel";
            float t0 = Time.realtimeSinceStartup;
            r.Travel(r.spots["arrival"]);
            yield return null;
            yield return null;
            Note("fast travel to Cloudrest: " + ((Time.realtimeSinceStartup - t0) * 1000).ToString("0") + " ms to the second frame");
            yield return new WaitForSeconds(1.5f);
            yield return Shot("10-back-in-cloudrest");

            section = "menus";
            Menus.Idle(r);
            yield return new WaitForSeconds(0.5f);
            Note("idle menu open: world input " + (r.controls.World.enabled ? "ON (wrong)" : "off") + ", selected " + (UnityEngine.EventSystems.EventSystem.current.currentSelectedGameObject ? UnityEngine.EventSystems.EventSystem.current.currentSelectedGameObject.name : "nothing"));
            yield return Shot("11-idle-menu");
            r.hud.Close();
            Note("menu closed: world input " + (r.controls.World.enabled ? "on" : "OFF (wrong)"));
            // A changed key is kept: save it, read it back as a fresh start would, then put it back.
            int bi = -1;
            for (int i = 0; i < r.controls.Interact.bindings.Count; i++) if (r.controls.Interact.bindings[i].effectivePath == "<Keyboard>/e") bi = i;
            if (bi >= 0)
            {
                r.controls.Interact.ApplyBindingOverride(bi, "<Keyboard>/f");
                r.controls.SaveKeys();
                var fresh = new Controls();
                Note("key change kept after a restart: use is " + fresh.Label(fresh.Interact) + (fresh.Label(fresh.Interact) == "F" ? "" : " (wrong, expected F)"));
                r.controls.ResetKeys();
                Note("keys put back: use is " + new Controls().Label(r.controls.Interact));
            }
            Note("prompt names: " + r.controls.Label(r.controls.Interact) + " use, " + r.controls.Label(r.controls.Strike) + " strike, " + r.controls.Label(r.controls.IdleMenu) + " card");
            Menus.Map(r);
            yield return new WaitForSeconds(0.5f);
            yield return Shot("12-map");
            r.hud.Close();

            section = "standing";
            yield return new WaitForSeconds(3f);
            // End somewhere only Steam has: the website must keep this place and send the cultivator back to it.
            r.Travel(r.spots["waystation:yard"]);
            yield return new WaitForSeconds(1.5f);
            yield return Shot("13-left-at-the-waystation");
            r.session.Flush();
            Note("found places in the save: " + string.Join(", ", r.session.FoundInSave()));
            Note("left at " + (r.Here != null ? r.Here.id : "nowhere") + ", sync: " + r.SyncText() + ", stamp " + r.session.Stamp);
            yield return Away(r);
        }

#if UNITY_STANDALONE_WIN && !UNITY_EDITOR
        [DllImport("user32.dll")] static extern bool ShowWindow(IntPtr hWnd, int cmd);
        [DllImport("user32.dll")] static extern IntPtr GetShellWindow();
        [DllImport("user32.dll")] static extern bool SetForegroundWindow(IntPtr hWnd);
#endif

        /// <summary>
        /// What the game does while you are away (the brief, part 6): five seconds minimised, five behind
        /// another window, then in front again, each timed as the game's own power rules run it.
        /// </summary>
        IEnumerator Away(Route r)
        {
#if UNITY_STANDALONE_WIN && !UNITY_EDITOR
            var me = Power.Window;
            if (me == IntPtr.Zero) { Note("away: no window handle, not measured"); yield break; }
            Active = false;
            var cam = r.followCamera.GetComponent<Camera>();
            section = "minimised";
            ShowWindow(me, 6); // SW_MINIMIZE
            yield return new WaitForSecondsRealtime(5f);
            Note("minimised: camera " + (cam.enabled ? "ON (wrong)" : "off") + ", frame cap " + Application.targetFrameRate + ", state " + Power.StateName);
            ShowWindow(me, 9); // SW_RESTORE
            yield return new WaitForSecondsRealtime(1f);
            section = "behind another window";
            SetForegroundWindow(GetShellWindow());
            yield return new WaitForSecondsRealtime(5f);
            Note("behind another window: focused " + Application.isFocused + ", frame cap " + Application.targetFrameRate + ", state " + Power.StateName);
            SetForegroundWindow(me);
            yield return new WaitForSecondsRealtime(1f);
            section = "in front again";
            yield return new WaitForSecondsRealtime(3f);
            Note("in front again: state " + Power.StateName + ", camera " + (cam.enabled ? "on" : "OFF (wrong)"));
            Active = true;
            QualitySettings.vSyncCount = 0;
            Application.targetFrameRate = -1;
#else
            Note("away: measured only in the Windows build");
            yield break;
#endif
        }

        IEnumerator Marsh()
        {
            section = "marsh first seconds";
            yield return new WaitForSeconds(2f);
            yield return Shot("marsh-01");
            var cam = Camera.main.transform;
            var orbit = FindAnyObjectByType<BenchOrbit>();
            section = "marsh walk";
            yield return new WaitForSeconds(8f);
            section = "marsh camera turn";
            if (orbit) orbit.speed = 90;
            yield return new WaitForSeconds(4f);
            if (orbit) orbit.speed = 20;
            section = "marsh first combat effect";
            var fx = FindAnyObjectByType<ParticleSystem>();
            if (fx) { MarkEffect(); fx.Play(true); }
            yield return new WaitForSeconds(0.4f);
            yield return Shot("marsh-02-strike");
            section = "marsh typical";
            yield return new WaitForSeconds(8f);
            void_(cam);
        }

        static void void_(object o) { }

        static string Stats(List<float> l)
        {
            if (l == null || l.Count == 0) return "no frames";
            var s = new List<float>(l);
            s.Sort();
            Func<float, float> at = q => s[Mathf.Clamp(Mathf.CeilToInt(q * s.Count) - 1, 0, s.Count - 1)];
            int over50 = 0;
            float sum = 0;
            foreach (var f in s) { if (f > 50) over50++; sum += f; }
            return string.Format(CultureInfo.InvariantCulture, "{0} frames, median {1:0.0} ms, p95 {2:0.0}, p99 {3:0.0}, worst {4:0.0}, over 50 ms {5}, average {6:0} fps",
                s.Count, at(0.5f), at(0.95f), at(0.99f), s[s.Count - 1], over50, 1000f * s.Count / sum);
        }

        void Write()
        {
            var sb = new StringBuilder();
            sb.AppendLine("# Unity prototype frame times");
            sb.AppendLine();
            sb.AppendLine("- When: " + DateTime.Now.ToString("yyyy-MM-dd HH:mm", CultureInfo.InvariantCulture));
            sb.AppendLine("- Card: " + SystemInfo.graphicsDeviceName + " (" + SystemInfo.graphicsDeviceType + ", " + SystemInfo.graphicsMemorySize + " MB)");
            sb.AppendLine("- CPU: " + SystemInfo.processorType + ", " + SystemInfo.systemMemorySize + " MB");
            sb.AppendLine("- Window: " + Screen.width + "x" + Screen.height + ", preset " + QualitySettings.names[QualitySettings.GetQualityLevel()] + ", " + Screen.fullScreenMode + (AsPlayed ? ", at the screen's own rate (" + Screen.currentResolution.refreshRateRatio.value.ToString("0", CultureInfo.InvariantCulture) + " Hz)" : ", vsync off, no frame cap"));
            sb.AppendLine("- First use of the combat effect: " + (firstEffectMs < 0 ? "not seen" : firstEffectMs.ToString("0.0") + " ms frame"));
            WriteTry(sb);
            sb.AppendLine();
            sb.AppendLine("| Part | Frames |");
            sb.AppendLine("| --- | --- |");
            sb.AppendLine("| All | " + Stats(frames) + " |");
            sb.AppendLine("| All, the game's own work (not waiting for Windows to show the last picture) | " + Stats(ownWork) + " |");
            foreach (var kv in bySection) sb.AppendLine("| " + kv.Key + " | " + Stats(kv.Value) + " |");
            sb.AppendLine();
            sb.AppendLine("## Log");
            sb.AppendLine();
            sb.AppendLine("```");
            sb.Append(log);
            sb.AppendLine();
            if (slowCount == 0) sb.AppendLine("No frame over " + SlowMs + " ms."); else sb.Append(slow);
            sb.AppendLine("```");
            File.WriteAllText(Path.Combine(outDir, "frametimes.md"), sb.ToString());
            var raw = new StringBuilder();
            foreach (var f in frames) raw.AppendLine(f.ToString("0.00", CultureInfo.InvariantCulture));
            File.WriteAllText(Path.Combine(outDir, "frames.txt"), raw.ToString());
        }
    }
}
