// Proves the save in the packaged game, by itself:
//
//   AscendantDao.exe -savecheck walk -to <east,north,height> -account <dir> -out <dir>
//     opens the save, sets the cultivator down there, walks them ten steps on, and quits as a player would
//   AscendantDao.exe -savecheck look -account <dir> -out <dir>
//     opens it again and only looks
//
//   AscendantDao.exe -savecheck new -account <an empty dir> -out <dir>
//     makes a cultivator through the creation screens, turns three cycles, chooses to gather, and quits
//   AscendantDao.exe -savecheck frames -account <dir> -out <dir>
//     the longest frames with no saving, then with a save every second and a half
//
// Each writes savecheck-<name>.txt (what it opened with, where they ended, what the screen says) and a picture.
using System.Collections;
using System.Globalization;
using System.IO;
using AscendantDao.Crossplay;
using UnityEngine;
using UnityEngine.InputSystem;
using UnityEngine.InputSystem.LowLevel;

namespace AscendantDao.Game
{
    public sealed class SaveCheck : MonoBehaviour
    {
        /// <summary>`-lighter` and `-calm`: any check with the lighter drawing, or the calm camera, and the player's own choice left as it is.</summary>
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)]
        static void Chosen() { if (Route.Arg("-savecheck") == null) return; if (Route.Flag("-lighter")) Settings.PresetForTest(1); if (Route.Flag("-calm")) Settings.CalmForTest(); Debug.Log("[Settings] for this check: drawing " + QualitySettings.names[QualitySettings.GetQualityLevel()] + ", calm camera " + (Settings.CalmCamera ? "on" : "off")); }

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        static void Boot() { if (Route.Arg("-savecheck") != null) new GameObject("Save check").AddComponent<SaveCheck>(); }

        new string name;

        IEnumerator Shot(string what) { ScreenCapture.CaptureScreenshot(name + "-" + what + ".png"); yield return new WaitForSeconds(0.6f); }

        static string Life(SaveKeeper k)
        {
            var v = k.Engine != null ? k.Engine.View : null;
            if (v == null) return "";
            return "life " + v["name"].AsString() + ", " + v["stage"].AsString() + ", " + v["doing"].AsString() + ", " + v["cycles"].Number + " cycles, " + v["ring"].Items[0]["have"].Number + " Spirit Grass, herbs level " + v["herbs"]["level"].Number
                + "\naway " + (v["away"].IsObject ? v["away"]["time"].AsString() + ": " + string.Join(" ", v["away"]["story"].Items.ConvertAll(x => Cultivation.Plain(x.AsString()))) : "no") + "\n";
        }

        IEnumerator New(SaveKeeper k, string file)
        {
            float until = Time.realtimeSinceStartup + 60f;
            while ((k.Engine == null || k.Engine.State != EngineState.Birth || k.Cultivation == null || k.Cultivation.Showing == "nothing" || k.rig.Holding) && Time.realtimeSinceStartup < until) yield return null;
            if (k.Engine == null || k.Engine.State != EngineState.Birth) { File.WriteAllText(file, "FAIL no creation: " + (k.Engine == null ? "no engine" : k.Engine.State + " " + k.Engine.Failure) + "\n"); Application.Quit(1); yield break; }
            yield return new WaitForSeconds(2f);
            yield return Shot("1");
            k.Cultivation.ChooseForTest("Wei Lan", "female");
            for (int i = 0; i < 5; i++) { k.Cultivation.Show(i); yield return new WaitForSeconds(0.3f); yield return Shot((i + 1) + "b"); }
            k.Cultivation.BeginForTest();
            while (!k.Living && Time.realtimeSinceStartup < until) yield return null;
            float began = Time.realtimeSinceStartup;
            yield return new WaitForSeconds(1.5f);
            var text = "figure " + k.rig.walker.figure.transform.parent.name + "\n" + Life(k);
            yield return Shot("walk");
            until = Time.realtimeSinceStartup + 60f;
            while (k.Cultivation.Showing != "cultivation" && Time.realtimeSinceStartup < until) yield return null;
            text += "choice after " + (Time.realtimeSinceStartup - began).ToString("0", CultureInfo.InvariantCulture) + " s\n";
            yield return new WaitForSeconds(0.5f);
            yield return Shot("choice");
            k.Engine.Gather();
            yield return new WaitForSeconds(15f);
            yield return Shot("gathering");
            k.Hud.CloseAll();
            yield return new WaitForSeconds(0.6f);
            yield return Shot("card");
            text += "then " + Life(k) + "says " + k.Line() + "\n";
            File.WriteAllText(file, text);
            Application.Quit();
        }

        /// <summary>Creation by a real keyboard: unity/tools/keys-check.ps1 presses, this only says what came of it.</summary>
        IEnumerator Keys(SaveKeeper k, string dir, string file)
        {
            float until = Time.realtimeSinceStartup + 60f;
            while ((k.Cultivation == null || k.Cultivation.Showing == "nothing" || k.rig.Holding) && Time.realtimeSinceStartup < until) yield return null;
            yield return new WaitForSeconds(1f);
            File.WriteAllText(Path.Combine(dir, "ready"), "");
            until = Time.realtimeSinceStartup + 22f;
            while (!k.Living && Time.realtimeSinceStartup < until) yield return null;
            yield return new WaitForSeconds(1.5f);
            yield return Shot("end");
            var v = k.Engine.View;
            File.WriteAllText(file, (k.Living && v != null ? "made " + v["name"].AsString() + ", " + k.Cultivation.Gender + ", " + v["doing"].AsString() : "stuck at " + k.Cultivation.Showing) + "\n");
            Application.Quit();
        }

        static void Press(params Key[] keys) { InputSystem.QueueStateEvent(Keyboard.current, new KeyboardState(keys)); }

        /// <summary>The fly key, by a keyboard of its own making (so it can run with no window): up, fast over the town, a menu opened in the air, and down.</summary>
        IEnumerator Aloft(SaveKeeper k, string dir, string file)
        {
            k.Hud.CloseAll();
            QualitySettings.vSyncCount = 0; Application.targetFrameRate = 60; // with no window it runs at thousands, and no player does
            InputSystem.settings.backgroundBehavior = InputSettings.BackgroundBehavior.IgnoreFocus;
            if (Keyboard.current == null) InputSystem.AddDevice<Keyboard>();
            yield return new WaitForSeconds(2f);
            var w = k.rig.walker; var from = w.transform.position;
            System.Func<float> over = () => w.transform.position.y - k.rig.streamer.CoarseHeight(w.transform.position.x, w.transform.position.z);
            Press(Key.F); yield return new WaitForSeconds(0.2f); Press(); yield return new WaitForSeconds(0.5f);
            var text = "flew " + w.Flying + "\n";
            Press(Key.Space, Key.LeftShift); yield return new WaitForSeconds(9f); Press(); yield return new WaitForSeconds(1.5f);
            float high = over();
            yield return new WaitForSeconds(2f);
            text += "high " + high.ToString("0.0", CultureInfo.InvariantCulture) + "\nhovers " + (over() - high).ToString("0.00", CultureInfo.InvariantCulture) + "\n";
            Press(Key.W, Key.LeftShift); yield return new WaitForSeconds(15f);
            yield return Shot("aloft");
            Press(Key.Tab); yield return new WaitForSeconds(0.2f); Press(Key.W); yield return new WaitForSeconds(1.5f);
            var still = w.transform.position; bool open = k.Hud.MenuOpen; yield return new WaitForSeconds(1f);
            text += "menu " + open + ", moved " + Vector3.Distance(still, w.transform.position).ToString("0.00", CultureInfo.InvariantCulture) + " behind it\n";
            Press(); yield return null; Press(Key.Tab); yield return new WaitForSeconds(0.2f); Press(); yield return new WaitForSeconds(0.5f);
            Press(Key.F); yield return new WaitForSeconds(0.2f); Press();
            float until = Time.realtimeSinceStartup + 60f, began = Time.realtimeSinceStartup;
            while (w.Flying && Time.realtimeSinceStartup < until) yield return null;
            text += "down " + (Time.realtimeSinceStartup - began).ToString("0.0", CultureInfo.InvariantCulture) + "\n";
            yield return new WaitForSeconds(2f);
            yield return Shot("down");
            var p = w.transform.position;
            k.Save(); k.Session.Flush();
            var at = k.Session.Data["steam"]["place"];
            text += string.Format(CultureInfo.InvariantCulture, "far {0:0}\nstands {1}, {4:0.00} over the floor\nbeast {2:0.0}\nsaved {3:0.00}\n", Flat(p - from), !w.Flying && w.GetComponent<CharacterController>().isGrounded,
                Vector3.Distance(p, k.rig.mount.transform.position), Vector3.Distance(p, new Vector3((float)-at["x"].Number, (float)at["y"].Number, (float)at["z"].Number)),
                Physics.Raycast(p + Vector3.up * 0.4f, Vector3.down, out RaycastHit floor, 50f, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore) ? floor.distance - 0.4f : 99f);
            Press(Key.E); yield return new WaitForSeconds(0.2f); Press(); yield return new WaitForSeconds(0.3f);
            text += "rides " + (w.riding != null) + "\n";
            File.WriteAllText(file, text);
            Application.Quit();
        }

        /// <summary>Tab, the breakthrough, Enter, by a keyboard of its own making: one attempt, whatever comes of it.</summary>
        IEnumerator Through(SaveKeeper k, string file)
        {
            k.Hud.CloseAll();
            QualitySettings.vSyncCount = 0; Application.targetFrameRate = 60;
            InputSystem.settings.backgroundBehavior = InputSettings.BackgroundBehavior.IgnoreFocus;
            if (Keyboard.current == null) InputSystem.AddDevice<Keyboard>();
            yield return new WaitForSeconds(1f);
            var text = "from " + k.Engine.View["stage"].AsString() + "\n";
            yield return Shot("card");
            yield return Tap(Key.Tab); text += "menu " + k.Cultivation.Showing + "\n"; yield return Shot("menu");
            yield return Tap(Key.Enter); text += "page " + k.Cultivation.Showing + "\n"; text += "tall" + "1" + " " + k.Hud.MenuSize + "\n"; yield return Shot("page");
            yield return Tap(Key.Enter); text += "parts " + k.Cultivation.Showing + "\n"; text += "tall" + "2" + " " + k.Hud.MenuSize + "\n"; yield return Shot("parts"); yield return Tap(Key.UpArrow);
            yield return Tap(Key.Enter);
            if (k.Cultivation.Showing == "before") { text += "before asked\n"; yield return Shot("before"); yield return Tap(Key.DownArrow); yield return Tap(Key.Enter); }
            for (float end = Time.realtimeSinceStartup + 20f; k.Cultivation.Storming && Time.realtimeSinceStartup < end;) yield return null; yield return new WaitForSeconds(0.3f); // heaven's storm comes before its page
            text += "came " + k.Cultivation.Showing + "\n"; text += "tall" + "3" + " " + k.Hud.MenuSize + "\n"; yield return Shot("came");
            yield return Tap(Key.Enter); text += "then " + k.Cultivation.Showing + "\n";
            yield return new WaitForSeconds(2f);
            k.Session.Flush();
            var p = JsonValue.Parse(File.ReadAllText(Path.Combine(Route.Arg("-account"), "slot0.json")))["data"]["player"];
            text += "to " + k.Engine.View["stage"].AsString() + "\nsaved realm " + p["realm"].Number + "\n";
            File.WriteAllText(file, text);
            Application.Quit();
        }

        /// <summary>From the breakthrough that asks for a Dao to the first Dao of the list, contemplated until full and broken through, by keys.</summary>
        IEnumerator Dao(SaveKeeper k, string file)
        {
            k.Hud.CloseAll();
            QualitySettings.vSyncCount = 0; Application.targetFrameRate = 60;
            InputSystem.settings.backgroundBehavior = InputSettings.BackgroundBehavior.IgnoreFocus;
            if (Keyboard.current == null) InputSystem.AddDevice<Keyboard>();
            yield return new WaitForSeconds(1f);
            var c = k.Cultivation;
            yield return Tap(Key.Tab); var text = "menu " + c.Showing + " " + k.Hud.MenuSize + "\n"; yield return Shot("menu");
            yield return Tap(Key.Enter); text += "asks " + c.Showing + "\n"; yield return Shot("asks");
            yield return Tap(Key.Enter); text += "list " + c.Showing + " " + k.Hud.MenuSize + "\n"; yield return Shot("list");
            yield return Tap(Key.RightArrow); yield return Tap(Key.RightArrow); yield return Tap(Key.RightArrow); yield return Tap(Key.Enter);
            text += "other " + c.Showing + " " + k.Hud.MenuSize + "\n"; yield return Shot("other");
            yield return Tap(Key.LeftArrow); yield return Tap(Key.LeftArrow); yield return Tap(Key.LeftArrow); yield return Tap(Key.Enter);
            yield return Tap(Key.DownArrow); yield return Tap(Key.Enter); text += "one " + c.Showing + "\n"; yield return Shot("one");
            yield return Tap(Key.Enter); text += "doing " + c.CardLine().Replace("\n", ", ") + "\n"; yield return Shot("sitting");
            float until = Time.time + 120;
            while (k.Engine.View["dao"]["ready"].Items.Count == 0 && Time.time < until) yield return null;
            yield return new WaitForSeconds(1f);
            text += "full " + k.Engine.View["dao"]["ready"].Items.Count + " " + k.Hud.MenuSize + "\nthen " + c.CardLine().Replace("\n", ", ") + "\n"; yield return Shot("full");
            yield return Tap(Key.UpArrow); yield return Tap(Key.Enter); text += "came " + c.Showing + "\n"; yield return Shot("came");
            yield return Tap(Key.Enter); text += "back " + c.Showing + "\n"; yield return Shot("back");
            yield return Tap(Key.Tab); text += "closed " + c.Showing + "\n";
            yield return new WaitForSeconds(1f);
            k.Session.Flush();
            var d = JsonValue.Parse(File.ReadAllText(Path.Combine(Route.Arg("-account"), "slot0.json")))["data"]["daos"]["fire"];
            text += "saved level " + d["level"].Number + "\n";
            File.WriteAllText(file, text);
            Application.Quit();
        }

        static IEnumerator Tap(Key key) { Press(key); yield return new WaitForSeconds(0.1f); Press(); yield return new WaitForSeconds(0.7f); }

        static float Flat(Vector3 v) { v.y = 0; return v.magnitude; }

        IEnumerator Frames(SaveKeeper k, string file)
        {
            k.Hud.CloseAll();
            yield return new WaitForSeconds(8f);
            var text = "";
            foreach (var saving in new[] { false, true, false, true })
            {
                var ms = new System.Collections.Generic.List<float>();
                float end = Time.realtimeSinceStartup + 12f, next = 0;
                int saves = 0;
                while (Time.realtimeSinceStartup < end)
                {
                    if (saving && Time.realtimeSinceStartup > next && k.Session.State != SyncState.Saving) { next = Time.realtimeSinceStartup + 1.5f; if (k.Save()) saves++; }
                    yield return null;
                    ms.Add(Time.unscaledDeltaTime * 1000f);
                }
                ms.Sort();
                text += (saving ? "saving" : "quiet") + string.Format(CultureInfo.InvariantCulture, " {0} saves, {1} frames, middle {2:0.0} ms, 99th {3:0.0} ms, longest {4:0.0} {5:0.0} {6:0.0} ms\n", saves, ms.Count, ms[ms.Count / 2], ms[ms.Count * 99 / 100], ms[ms.Count - 1], ms[ms.Count - 2], ms[ms.Count - 3]);
            }
            File.WriteAllText(file, text);
            Application.Quit();
        }

        public static string At(Vector3 p) { return string.Format(CultureInfo.InvariantCulture, "{0:0.00} E, {1:0.00} N, {2:0.00} m", -p.x, -p.z, p.y); }

        IEnumerator Start()
        {
            string mode = Route.Arg("-savecheck"), dir = Route.Arg("-out") ?? Application.persistentDataPath;
            Directory.CreateDirectory(dir);
            var file = Path.Combine(dir, "savecheck-" + (Route.Arg("-name") ?? mode) + ".txt");
            var k = FindAnyObjectByType<SaveKeeper>();
            if (mode == "proof" && !ProofTour.Fresh()) { if (k != null) k.enabled = false; File.WriteAllText(file, "failed  it runs only on a new folder made by proof/proof-check.py\n"); Application.Quit(1); yield break; }
            if (mode == "home" && !HomeTour.Mine()) { if (k != null) k.enabled = false; File.WriteAllText(file, "FAIL it runs only on the save home-save.cjs makes, in a folder named with -account\n"); Application.Quit(1); yield break; }
            if (mode == "noshared") { yield return gameObject.AddComponent<NoSharedTour>().Run(k, file); yield break; } // before the next line: there is no save on purpose
            if (k == null || k.Session == null) { File.WriteAllText(file, "no save keeper in this scene\n"); Application.Quit(1); yield break; }
            // A check steers the camera itself: a mouse moved in another window must not turn what the pictures show.
            if (k.rig.follow != null) k.rig.follow.handsOff = true;
            var w = k.rig.walker;
            float until = Time.realtimeSinceStartup + 60f;
            name = Path.Combine(dir, "savecheck-" + (Route.Arg("-name") ?? mode));
            if (mode == "new") { yield return New(k, file); yield break; }
            if (mode == "keys") { yield return Keys(k, dir, file); yield break; }
            while (k.rig.Holding && Time.realtimeSinceStartup < until) yield return null;
            yield return new WaitForSeconds(1.5f);
            until = Time.realtimeSinceStartup + 120f;
            while (k.Engine != null && k.Engine.State != EngineState.Ready && k.Engine.State != EngineState.Failed && Time.realtimeSinceStartup < until) yield return null;
            yield return new WaitForSeconds(0.5f);
            if (mode == "fly") { yield return Aloft(k, dir, file); yield break; }
            if (mode == "keep") { yield return gameObject.AddComponent<KeepTour>().Run(k, file); yield break; }
            if (mode == "home") { yield return gameObject.AddComponent<HomeTour>().Run(k, file); yield break; }
            if (mode == "rooms") { yield return gameObject.AddComponent<RoomTour>().Run(k, file); yield break; }
            if (mode == "weather") { yield return gameObject.AddComponent<WeatherTour>().Run(k, file); yield break; }
            if (mode == "life") { yield return gameObject.AddComponent<LifeTour>().Run(k, file); yield break; }
            if (mode == "folk") { yield return gameObject.AddComponent<FolkTour>().Run(k, file); yield break; }
            if (mode == "wonders") { yield return gameObject.AddComponent<WonderTour>().Run(k, file); yield break; }
            if (mode == "doors") { yield return gameObject.AddComponent<DoorTour>().Run(k, file); yield break; }
            if (mode == "faults") { yield return gameObject.AddComponent<FaultTour>().Run(k, file); yield break; }
            if (mode == "hunts") { yield return gameObject.AddComponent<HuntsTour>().Run(k, file); yield break; }
            if (mode == "prints") { yield return gameObject.AddComponent<PrintsTour>().Run(k, file); yield break; }
            if (mode == "acts") { yield return gameObject.AddComponent<ActsTour>().Run(k, file); yield break; }
            if (mode == "proof") { yield return gameObject.AddComponent<ProofTour>().Run(k, file); yield break; }
            if (mode == "herdlife") { yield return gameObject.AddComponent<HerdLifeTour>().Run(k, file); yield break; }
            if (mode == "fights") { yield return gameObject.AddComponent<FightTour>().Run(k, file); yield break; }
            if (mode == "birds") { yield return gameObject.AddComponent<BirdTour>().Run(k, file); yield break; }
            if (mode == "heat") { yield return gameObject.AddComponent<HeatTour>().Run(k, file); yield break; }
            if (mode == "map") { yield return gameObject.AddComponent<MapTour>().Run(k, file); yield break; }
            if (mode == "journey") { yield return gameObject.AddComponent<JourneyTour>().Run(k, file); yield break; }
            if (mode == "sites") { yield return gameObject.AddComponent<SiteTour>().Run(k, file); yield break; }
            if (mode == "road") { yield return gameObject.AddComponent<RoadTour>().Run(k, file); yield break; }
            if (mode == "stir") { yield return gameObject.AddComponent<StirTour>().Run(k, file); yield break; }
            if (mode == "views") { yield return gameObject.AddComponent<ViewTour>().Run(k, file); yield break; }
            if (mode == "under") { yield return gameObject.AddComponent<CavernTour>().Run(k, file); yield break; }
            if (mode == "lairs") { yield return gameObject.AddComponent<CavernTour>().RunLairs(k, file); yield break; }
            if (mode == "stories") { yield return gameObject.AddComponent<StoryTour>().Run(k, file); yield break; }
            if (mode == "lastlands") { yield return gameObject.AddComponent<LastLandsTour>().Run(k, file); yield break; }
            if (mode == "smalllife") { yield return gameObject.AddComponent<SmallLifeTour>().Run(k, file); yield break; }
            if (mode == "dao") { yield return Dao(k, file); yield break; }
            if (mode == "long") { yield return gameObject.AddComponent<LongTour>().Run(k, file); yield break; }
            if (mode == "through") { yield return Through(k, file); yield break; }
            if (mode == "frames") { yield return Frames(k, file); yield break; }
            if (mode == "sway") { yield return gameObject.AddComponent<SwayTour>().Run(k, file); yield break; }
            if (mode == "moves") { yield return gameObject.AddComponent<MoveTour>().Run(k, file); yield break; }
            if (mode == "shelter") { yield return gameObject.AddComponent<ShelterTour>().Run(k, file); yield break; }
            if (mode == "gaits") { yield return gameObject.AddComponent<GaitTour>().Run(k, file); yield break; }
            var text = "engine " + (k.Engine == null ? "none" : k.Engine.State.ToString()) + "\nshowing " + (k.Cultivation == null ? "nothing" : k.Cultivation.Showing) + "\n" + Life(k);
            if (k.Hud.MenuOpen) { yield return Shot("away"); k.Engine.DismissAway(); k.Hud.CloseAll(); }
            text += "state " + k.Session.State + "\nopened " + At(w.transform.position) + ", facing " + w.transform.eulerAngles.y.ToString("0", CultureInfo.InvariantCulture)
                + ", hour " + k.clock.hour.ToString("0.00", CultureInfo.InvariantCulture) + "\nfooting " + k.rig.Landed + "\ntold " + (k.Told ?? "nothing") + "\nfigure " + w.figure.transform.parent.name + "\n";
            foreach (var d in Doorway.All) if (d.Inside(w.transform.position)) text += "inside " + d.title + ", its room " + (d.Loaded ? "in" : "not in") + "\n";
            var to = Route.Arg("-to");
            if (to != null)
            {
                var n = to.Split(',');
                var p = new Vector3(-float.Parse(n[0], CultureInfo.InvariantCulture), float.Parse(n[2], CultureInfo.InvariantCulture), -float.Parse(n[1], CultureInfo.InvariantCulture));
                k.rig.Return(new System.Collections.Generic.List<Rig.Footing> { new Rig.Footing { at = p, facing = 180f } });
                until = Time.realtimeSinceStartup + 60f;
                yield return null;
                while (k.rig.Holding && Time.realtimeSinceStartup < until) yield return null;
                text += "set down " + At(w.transform.position) + ", " + k.rig.Landed + "\n";
                w.steerTo = w.transform.position + w.transform.forward * 3f;
                yield return new WaitForSeconds(2.5f);
                w.steerTo = null;
            }
            // Where they are when they leave, once they have stood still: what the next opening must give back.
            yield return new WaitForSeconds(1.5f);
            var shot = Path.Combine(dir, "savecheck-" + (Route.Arg("-name") ?? mode) + ".png");
            ScreenCapture.CaptureScreenshot(shot);
            yield return new WaitForSeconds(1f);
            text += "left " + At(w.transform.position) + "\nsays " + k.Line() + "\nfound " + string.Join(",", k.Session.FoundInSave()) + "\n";
            File.WriteAllText(file, text);
            Application.Quit();
        }
    }
}
