// One journey through every land there is, by the map and the keys, in the packaged game, and how long each wait on it is:
//
//   AscendantDao.exe -savecheck journey -account <dir> -out <dir> [-shots]
//
// unity/out/handover/journey/journey-check.py makes the save (home in the Foothills, with stones to spend) and reads what this
// writes. From the Foothills to the nearest land not yet seen, until all are, and home. In each: they stand where one arrives, the
// ground is solid, the land's own people and places are in, nothing holds them, their feet carry them, and the array was paid once.
// savecheck-journey.txt: PASS, FAIL or LOOK for each thing; TIME for each wait; WAITS, the longest and the middle of them.
using System;
using System.Collections;
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using System.Linq;
using AscendantDao.Crossplay;
using Unity.Profiling;
using UnityEngine;
using UnityEngine.InputSystem;
using UnityEngine.InputSystem.LowLevel;

namespace AscendantDao.Game
{
    public sealed partial class JourneyTour : MonoBehaviour
    {
        const string Home = "azureFoothills";
        SaveKeeper k; Walker w; MapScreen map; string file, dir; bool shots; readonly List<string> said = new List<string>(); int thrown; string firstThrown = "";

        // ------------------------------------------------------------ from the start of the program to their own feet

        /// <summary>Seconds since the program was started, read off the clock of the computer: Unity's own begins later.</summary>
        static float SinceStart() { return (float)(DateTime.Now - System.Diagnostics.Process.GetCurrentProcess().StartTime).TotalSeconds; }
        static float scene = -1f, feet = -1f, living = -1f;

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        static void Boot() { if (Route.Arg("-savecheck") == "journey") { scene = SinceStart(); new GameObject("Journey watch").AddComponent<Watch>(); } }

        sealed class Watch : MonoBehaviour
        {
            SaveKeeper k;
            void Update()
            {
                if (k == null) k = FindAnyObjectByType<SaveKeeper>(); if (k == null || k.rig == null) return;
                if (feet < 0f && !k.rig.Holding) feet = SinceStart(); if (living < 0f && k.Living) living = SinceStart(); if (feet >= 0f && living >= 0f) Destroy(gameObject);
            }
        }

        // ------------------------------------------------------------ hands

        static string N(double v, string f = "0.0") { return v.ToString(f, CultureInfo.InvariantCulture); }
        static Vector3 Flat(Vector3 v) { v.y = 0f; return v; }
        static void Hold(params Key[] keys) { InputSystem.QueueStateEvent(Keyboard.current, new KeyboardState(keys)); }
        static IEnumerator Tap(Key key) { Hold(key); yield return new WaitForSecondsRealtime(0.1f); Hold(); yield return new WaitForSecondsRealtime(0.4f); }
        static IEnumerator Until(Func<bool> so, float seconds) { float end = Time.realtimeSinceStartup + seconds; while (!so() && Time.realtimeSinceStartup < end) yield return null; }
        // Written as it goes: what was found stays if the rest never comes.
        void Note(string line) { said.Add(line); File.WriteAllText(file, string.Join("\n", said) + "\n"); }
        void Say(bool good, string what) { Note((good ? "PASS " : "FAIL ") + what); }
        void Heard(string text, string stack, LogType type) { if (type != LogType.Exception && type != LogType.Assert) return; thrown++; if (firstThrown == "") firstThrown = text.Split('\n')[0]; }

        /// <summary>The stones as the save on the disk has them, written this moment.</summary>
        double Stones()
        {
            k.Save(); k.Session.Flush(); var slot = Path.Combine(Route.Arg("-account") ?? "", "slot0.json");
            return File.Exists(slot) ? JsonValue.Parse(File.ReadAllText(slot))["data"]["spiritStones"].Number : -1;
        }

        /// <summary>The price as the card has it ("1,250", "3.4K", "2.1 million"), or below 0 when it cannot be read.</summary>
        static double Price(string s)
        {
            int i = 0; while (i < s.Length && (char.IsDigit(s[i]) || s[i] == '.' || s[i] == ',')) i++;
            double v; if (!double.TryParse(s.Substring(0, i).Replace(",", ""), NumberStyles.Float, CultureInfo.InvariantCulture, out v)) return -1;
            var unit = s.Substring(i).Trim().ToLowerInvariant(); if (unit == "") return v; if (unit.StartsWith("k") || unit.StartsWith("th")) return v * 1e3; if (unit.StartsWith("m")) return v * 1e6; if (unit.StartsWith("b")) return v * 1e9; if (unit.StartsWith("t")) return v * 1e12; return -1;
        }

        public IEnumerator Run(SaveKeeper keeper, string to)
        {
            k = keeper; w = k.rig.walker; file = to; dir = Path.GetDirectoryName(to); shots = Route.Flag("-shots"); map = k.GetComponent<MapScreen>(); Application.logMessageReceived += Heard;
            QualitySettings.vSyncCount = 0; Application.targetFrameRate = 120; InputSystem.settings.backgroundBehavior = InputSettings.BackgroundBehavior.IgnoreFocus; if (Keyboard.current == null) InputSystem.AddDevice<Keyboard>();
            yield return Until(() => k.Living && !k.rig.Holding, 120f); if (!k.Living) { Note("FAIL the engine is not running: " + (k.Engine != null ? k.Engine.Failure : "none")); Application.Quit(); yield break; }
            Note("TIME from the start of the program: the world's scene " + N(scene) + " s, their own feet " + N(feet) + " s, their life " + N(living) + " s");
            yield return new WaitForSecondsRealtime(2f); k.Hud.CloseAll(); k.Engine.DismissAway(); yield return new WaitForSecondsRealtime(0.5f);

            if (Keeps) { yield return Keep(); Say(thrown == 0, "nothing was thrown" + (thrown == 0 ? "" : ": " + thrown + ", first " + firstThrown)); k.Save(); k.Session.Flush(); Note("end"); Application.Quit(); yield break; } // JourneyTour.Keep.cs
            if (Route.Flag("-cases")) { yield return Cases(); Say(thrown == 0, "nothing was thrown" + (thrown == 0 ? "" : ": " + thrown + ", first " + firstThrown)); k.Save(); k.Session.Flush(); Note("end"); Application.Quit(); yield break; }
            var left = k.places.Where(p => p.id == SaveKeeper.Arrival && p.region != Home).ToList(); var home = k.Spot(Home, SaveKeeper.Arrival); int all = left.Count, came = 0; var at = home.at; var waits = new List<float>(); double had = Stones();
            Say(all == 15, all + " lands to go to beside the Foothills");
            using (var memory = ProfilerRecorder.StartNew(ProfilerCategory.Memory, "System Used Memory"))
            {
                while (left.Count > 0)
                {
                    var next = left.OrderBy(p => Flat(p.at - at).sqrMagnitude).First(); left.Remove(next); at = next.at; int before = said.Count(x => x.StartsWith("FAIL"));
                    yield return Go(next, had, waits); had = Stones(); if (said.Count(x => x.StartsWith("FAIL")) == before) came++;
                    if (memory.Valid) Note("NOTE " + next.region + ": the game holds " + memory.LastValue / 1048576 + " MB");
                }
                yield return Go(home, had, waits);
            }
            Say(came == all, came + " of " + all + " lands with nothing amiss, and home again");
            waits.Sort(); if (waits.Count > 0) Note("WAITS " + waits.Count + " journeys: the middle one " + N(waits[waits.Count / 2]) + " s, the longest " + N(waits[waits.Count - 1]) + " s, from the key to their own feet");
            Say(thrown == 0, "nothing was thrown on the way" + (thrown == 0 ? "" : ": " + thrown + ", first " + firstThrown));
            k.Save(); k.Session.Flush(); Note("end"); Application.Quit();
        }

        IEnumerator Go(NamedPlace to, double had, List<float> waits)
        {
            string land = to.region; yield return Tap(Key.M); yield return Until(() => map.Showing, 15f); if (!map.Showing) { Say(false, land + ": the map does not open"); yield break; }
            var mark = map.Find(land, to.id); if (mark == null) { Say(false, land + ": its town is not on the map"); yield return Shut(); yield break; }
            map.To(mark); yield return Until(() => map.Offers && k.Engine.LandPage != null && Hunts.S(k.Engine.LandPage, "id") == land, 8f); var array = k.Engine.LandPage?["array"]; bool can = Hunts.B(array, "can"); double price = can ? Price(Hunts.S(array, "cost")) : -1; var words = map.Words;
            if (!map.Offers || !can) { Say(false, land + ": no array goes there: " + words); yield return Shut(); yield break; }
            yield return new WaitForSecondsRealtime(0.6f); float pressed = Time.realtimeSinceStartup; Hold(Key.Enter); yield return new WaitForSecondsRealtime(0.1f); Hold();
            yield return Until(() => MapScreen.Carried, 10f); yield return Until(() => !MapScreen.Carried && !k.rig.Holding, 120f); float wait = Time.realtimeSinceStartup - pressed;
            if (MapScreen.Carried || k.rig.Holding) { Say(false, land + ": after two minutes they are not there yet"); yield break; }
            waits.Add(wait); yield return Until(() => Land.Of(land) != null, 30f); float people = Time.realtimeSinceStartup - pressed; yield return Until(() => !k.rig.streamer.Busy, 90f); float settled = Time.realtimeSinceStartup - pressed;
            Note("TIME " + land + ": on their feet after " + N(wait) + " s, its people and places in after " + N(people) + " s, all the ground round them after " + N(settled) + " s"); yield return new WaitForSecondsRealtime(1.5f); k.Hud.CloseAll();

            var p = w.transform.position; var counts = k.Engine.View?["map"]?["here"]?.AsString(); var bad = "";
            if (TileStreamer.HereId != land) bad += " they stand in " + TileStreamer.HereId + ";"; if (counts != land) bad += " the engine counts them in " + counts + ";"; if (Vector3.Distance(p, to.at) > 12f) bad += " " + N(Vector3.Distance(p, to.at)) + " m from where one arrives;";
            var own = Land.Of(land); if (own == null || own.sites == null || own.crowd == null) bad += " its people or places are not in;"; if (!Physics.Raycast(p + Vector3.up * 0.4f, Vector3.down, 3f, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore)) bad += " nothing solid under them;";
            if (w.frozen || !w.enabled) bad += " something holds them;"; if (!k.rig.controls.World.enabled) bad += " the keys are off;"; if (k.Hud.MenuOpen) bad += " a page is open;"; if (!k.Found(to)) bad += " its town does not count as found;"; var eye = Camera.main; if (eye == null || eye.cullingMask == 0) bad += " nothing is drawn;";
            float most = 0f; foreach (var key in new[] { Key.W, Key.S, Key.A, Key.D }) { var from = w.transform.position; Hold(key); yield return new WaitForSecondsRealtime(1f); Hold(); yield return null; most = Mathf.Max(most, Flat(w.transform.position - from).magnitude); if (most > 1f) break; }
            if (most <= 1f) bad += " the keys do not move them;"; Say(bad == "", land + (bad == "" ? ": they stand there free, and the land is whole" : ":" + bad));
            if (shots) { ScreenCapture.CaptureScreenshot(Path.Combine(dir, "journey-" + land + ".png")); yield return new WaitForSecondsRealtime(0.5f); }

            // The price is a rounded word on the card, so it is held to within a twentieth: paying twice is twice as much.
            double now = Stones(), paid = had - now; if (price <= 0) Note("LOOK " + land + ": the price \"" + Hunts.S(array, "cost") + "\" could not be read; " + N(paid, "#,0") + " stones went"); else Say(Math.Abs(paid - price) <= price * 0.05 + 1, land + ": the array was paid once: " + N(paid, "#,0") + " stones for a price of " + Hunts.S(array, "cost"));
        }

        IEnumerator Shut() { for (int i = 0; i < 4 && map.Showing; i++) yield return Tap(Key.Escape); k.Hud.CloseAll(); yield return new WaitForSecondsRealtime(0.5f); }

        void OnDestroy() { Application.logMessageReceived -= Heard; }
    }
}
