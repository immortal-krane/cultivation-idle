// Opens the map in the packaged game, moves it, and travels once, by key presses:
//
//   AscendantDao.exe -savecheck map -account <dir> -out <dir> [-shots]
//
// The save must be home in the Foothills with stones to spend (unity/out/handover/map/map-check.py makes one and reads what
// this writes). savecheck-map.txt: PASS or FAIL for each thing. With -twins or -twins-again it looks only at the places whose
// ids two lands share (map-check.py -twins runs both): an old save's finds, a new find on foot, and all of it opened again.
// With -pad (and -shots) it opens the map as with a gamepad, and looks only at the filter buttons, at the usual and the largest letters.
using System;
using System.Collections;
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using System.Linq;
using Unity.Profiling;
using UnityEngine;
using UnityEngine.InputSystem;
using UnityEngine.InputSystem.LowLevel;

namespace AscendantDao.Game
{
    public sealed class MapTour : MonoBehaviour
    {
        SaveKeeper k; MapScreen map; string dir; bool shots; readonly List<string> said = new List<string>();

        static void Hold(params Key[] keys) { InputSystem.QueueStateEvent(Keyboard.current, new KeyboardState(keys)); }
        static IEnumerator Tap(Key key) { Hold(key); yield return new WaitForSecondsRealtime(0.1f); Hold(); yield return new WaitForSecondsRealtime(0.5f); }
        static IEnumerator Until(Func<bool> so, float seconds) { float end = Time.realtimeSinceStartup + seconds; while (!so() && Time.realtimeSinceStartup < end) yield return null; }
        IEnumerator Shot(string what) { if (!shots) yield break; ScreenCapture.CaptureScreenshot(Path.Combine(dir, "map-" + what + ".png")); yield return new WaitForSecondsRealtime(0.5f); }
        static string N(double v, string f = "0.0") { return v.ToString(f, CultureInfo.InvariantCulture); }
        void Say(bool good, string what) { said.Add((good ? "PASS " : "FAIL ") + what); }

        /// <summary>The middle and the worst of a second's frames, and what each left for the collector.</summary>
        IEnumerator Frames(string what)
        {
            var ms = new List<float>(); long left = 0; int n = 0;
            using (var rec = ProfilerRecorder.StartNew(ProfilerCategory.Memory, "GC Allocated In Frame", 1))
            {
                float end = Time.realtimeSinceStartup + 1.5f; yield return null;
                while (Time.realtimeSinceStartup < end) { ms.Add(Time.unscaledDeltaTime * 1000f); if (rec.Valid) { left += rec.LastValue; n++; } yield return null; }
            }
            ms.Sort(); said.Add("NOTE " + what + ": " + N(ms[ms.Count / 2]) + " ms a frame, worst " + N(ms[ms.Count - 1]) + (n > 0 ? ", " + left / n + " bytes a frame left for the collector (the whole game's)" : ""));
        }

        IEnumerator Choose(string region, string id)
        {
            var m = map.Find(region, id); if (m == null) { Say(false, region + ":" + id + " is not on the map"); yield break; }
            map.To(m); yield return new WaitForSecondsRealtime(1.2f);
        }

        public IEnumerator Run(SaveKeeper keeper, string file)
        {
            k = keeper; dir = Path.GetDirectoryName(file); shots = Array.IndexOf(Environment.GetCommandLineArgs(), "-shots") >= 0; map = k.GetComponent<MapScreen>();
            QualitySettings.vSyncCount = 0; Application.targetFrameRate = 120; InputSystem.settings.backgroundBehavior = InputSettings.BackgroundBehavior.IgnoreFocus;
            if (Keyboard.current == null) InputSystem.AddDevice<Keyboard>();
            yield return Until(() => k.Living && !k.rig.Holding, 120f);
            if (!k.Living) { Done(file, "FAIL the engine is not running: " + (k.Engine != null ? k.Engine.Failure : "none")); yield break; }
            yield return new WaitForSecondsRealtime(2f); k.Hud.CloseAll(); k.Engine.DismissAway(); yield return new WaitForSecondsRealtime(0.5f);
            bool again = Array.IndexOf(Environment.GetCommandLineArgs(), "-twins-again") >= 0;
            if (again || Array.IndexOf(Environment.GetCommandLineArgs(), "-twins") >= 0) { yield return Twins(again); k.Save(); yield return new WaitForSecondsRealtime(1f); k.Session.Flush(); Done(file, null); yield break; }
            if (Array.IndexOf(Environment.GetCommandLineArgs(), "-pad") >= 0) { yield return Pad(); Done(file, null); yield break; }
            Say(k.Engine.Maps, "this build's engine knows the map (applymapengine.py was run before it was packed)");
            yield return Shot("compass"); yield return Frames("closed");

            Hold(Key.M); float asked = Time.realtimeSinceStartup; yield return Until(() => map.Showing, 15f); float took = Time.realtimeSinceStartup - asked; Hold();
            if (!map.Showing) { Done(file, "FAIL the map does not open" + (k.Hud.MenuOpen ? "" : " (no map in this build?)")); yield break; }
            Say(took < 1f, "the map opens in " + N(took, "0.00") + " s"); yield return new WaitForSecondsRealtime(0.8f);
            Say(map.Shown > 3, map.Shown + " marks shown round them"); yield return Shot("open"); yield return Frames("open and still");
            { var been = new System.Collections.Generic.HashSet<string> { TileStreamer.HereId }; foreach (var p in k.places) if (k.Found(p)) been.Add(p.region); int dark = 0, pale = 0; string wrong = ""; foreach (var p in k.places) { float f = map.Faded(p.region); if (f < 0f || p.id != SaveKeeper.Arrival) continue; bool walked = been.Contains(p.region); if (walked) dark++; else pale++; if (walked != (f == 0f)) wrong += " " + p.region; } if (pale == 0) said.Add("LOOK this save has walked every land: nothing pale to see"); Say(wrong == "" && dark > 0, "(new) lands never walked are paler: " + dark + " walked, " + pale + " not" + (wrong == "" ? "" : ", wrong:" + wrong)); }

            float was = map.Scale; Hold(Key.Equals); yield return new WaitForSecondsRealtime(0.8f); Hold(); yield return new WaitForSecondsRealtime(0.6f); Say(map.Scale < was * 0.8f, "closer: " + N(was, "0.00") + " to " + N(map.Scale, "0.00") + " m a dot"); Clear("near"); yield return Shot("near");
            Hold(Key.Minus); yield return Frames("zooming"); yield return new WaitForSecondsRealtime(1.5f); Hold(); yield return new WaitForSecondsRealtime(0.6f); Say(map.Scale > 7f, "the whole world: " + N(map.Scale, "0.00") + " m a dot"); Clear("the whole world"); yield return Shot("world"); Say(map.Depth == 0 && map.Clashes == 0, "names over something at the world's depth: " + map.Clashes);
            Say(map.OffMiddle < 0.03f, "(new) seen whole, the map lies in the middle: " + N(map.OffMiddle * 100f) + " % off"); yield return Shot("whole");
            var rim = map.Find("cloudpiercer", "skyHall"); if (rim == null) said.Add("LOOK no place by the map's side to go to"); else { map.To(rim); yield return new WaitForSecondsRealtime(2.5f); Say(Mathf.Abs(map.East - rim.east) + Mathf.Abs(map.North - rim.north) < 12f, "(new) from the whole map to a place by its side: " + N(Mathf.Abs(map.East - rim.east) + Mathf.Abs(map.North - rim.north), "0") + " m off"); yield return Tap(Key.Escape); Hold(Key.Minus); yield return new WaitForSecondsRealtime(2f); Hold(); yield return new WaitForSecondsRealtime(0.8f); }
            Say(map.Guided, "this build's engine sends the map its guide (mapMarks.ts)");
            // The four depths over the town they stand in, and the filters, which come back as they were left.
            yield return Tap(Key.C); int deepest = 0, bad = 0, most = 0; Hold(Key.Equals); for (float end = Time.realtimeSinceStartup + 4f; Time.realtimeSinceStartup < end;) { deepest = Mathf.Max(deepest, map.Depth); bad += map.Clashes; most = Mathf.Max(most, map.Shown); yield return null; } Hold(); yield return new WaitForSecondsRealtime(0.5f);
            Say(deepest == 3, "down to the streets: " + N(map.Scale, "0.00") + " m a dot"); Say(bad == 0, "names over something on the way down: " + bad); Say(most <= 60, "never more than " + most + " marks at once"); yield return Shot("streets"); yield return Frames("the streets, still");
            int filtersWere = map.FilterBits; yield return Tap(Key.Digit1); Say(map.FilterBits != filtersWere, "a filter is pressed"); yield return Shot("filter"); int now1 = map.FilterBits; yield return Tap(Key.M); yield return Until(() => !map.Loaded, 5f); yield return Tap(Key.M); yield return Until(() => map.Showing, 15f); yield return new WaitForSecondsRealtime(0.8f);
            Say(map.FilterBits == now1, "and is still on when the map is opened again"); yield return Tap(Key.Digit1); Say(map.FilterBits == filtersWere, "and off again");
            if (map.GoalIs != null) said.Add("NOTE the thing in hand leads to " + map.GoalIs.title); Hold(Key.Minus); yield return new WaitForSecondsRealtime(3f); Hold(); yield return new WaitForSecondsRealtime(0.6f);
            was = map.East; Hold(Key.D); yield return new WaitForSecondsRealtime(0.5f); Hold(); yield return new WaitForSecondsRealtime(0.2f); Say(map.East > was + 500f, "moves east by " + N(map.East - was, "0") + " m");
            yield return Tap(Key.C); yield return Tap(Key.E); yield return new WaitForSecondsRealtime(0.8f); Say(map.CardUp && map.Chosen != null, "the next place: " + (map.Chosen != null ? map.Chosen.title : "none")); Clear("a place chosen"); yield return Shot("place");
            yield return Tap(Key.Escape); Say(map.Showing && !map.CardUp, "Esc puts the card away and leaves the map");

            yield return Choose("redDust", SaveKeeper.Arrival); bool built = k.Spot("redDust", SaveKeeper.Arrival) != null; Say(built || !map.Offers, "a land that is not built is not offered: " + map.Words); yield return Shot("unbuilt");
            yield return Choose("soulValley", SaveKeeper.Arrival); said.Add("NOTE the Valley of Wailing Souls: " + map.Words); yield return Shot("valley");

            var before = k.Engine.View["map"]["here"].AsString(); yield return Choose("willowmere", SaveKeeper.Arrival); yield return Until(() => map.Offers, 5f); yield return Shot("go"); said.Add("NOTE " + map.Words); yield return Goal(); yield return Marks();
            if (!map.Offers) { Done(file, "FAIL there is no way to Willowmere: " + map.Words); yield break; }
            yield return Tap(Key.Enter); yield return Until(() => !map.Showing && !MapScreen.Carried && !k.rig.Holding, 90f); yield return new WaitForSecondsRealtime(2f);
            var to = k.Spot("willowmere", SaveKeeper.Arrival); var at = k.rig.walker.transform.position; var now = k.Engine.View["map"]["here"].AsString();
            Say(now == "willowmere" && TileStreamer.HereId == "willowmere", "from " + before + " to " + now + ", and stands in " + TileStreamer.HereId);
            Say(Vector3.Distance(at, to.at) < 12f && k.rig.walker.GetComponent<CharacterController>().isGrounded && !k.rig.walker.frozen, "stands " + N(Vector3.Distance(at, to.at)) + " m from where one arrives"); yield return Shot("there");
            var eye = Camera.main; Say(eye != null && eye.cullingMask != 0, "the world is drawn again"); Say(!map.Loaded && !k.Hud.MenuOpen && k.Found(to), "the map is put away and the town is found");
            k.Save(); yield return new WaitForSecondsRealtime(1f); k.Session.Flush(); Done(file, null);
        }

        /// <summary>
        /// The map as one with a gamepad sees it, on a PC that has none: a pretended one opens it with its View button, and the filter
        /// buttons have its longer names on them. The letters are made larger on the page alone: the setting is kept on this PC for whoever plays here.
        /// </summary>
        IEnumerator Pad()
        {
            var pad = InputSystem.AddDevice<Gamepad>(); InputSystem.QueueStateEvent(pad, new GamepadState().WithButton(GamepadButton.Select)); yield return Until(() => map.Showing, 15f); InputSystem.QueueStateEvent(pad, new GamepadState());
            Say(map.Showing, "(new) a gamepad's View button opens the map"); if (!map.Showing) { InputSystem.RemoveDevice(pad); yield break; }
            GameObject row = null; yield return Until(() => (row = GameObject.Find("Filters")) != null && row.GetComponentInChildren<UnityEngine.UI.Button>() != null, 10f);
            var page = row != null ? row.GetComponentInParent<UnityEngine.UI.CanvasScaler>() : null; if (page == null) { Say(false, "(new) there are no filter buttons to look at"); InputSystem.RemoveDevice(pad); yield break; }
            var was = page.referenceResolution;
            foreach (float size in new[] { 1f, 1.6f })
            {
                page.referenceResolution = new Vector2(1920, 1080) / size; yield return new WaitForSecondsRealtime(1.2f); string at = size > 1f ? "largest" : "usual", wrong = "", words = ""; var seen = new List<Rect>(); var corner = new Vector3[4];
                foreach (var b in row.GetComponentsInChildren<UnityEngine.UI.Button>())
                {
                    var t = b.GetComponentInChildren<UnityEngine.UI.Text>(); ((RectTransform)b.transform).GetWorldCorners(corner); var r = Rect.MinMaxRect(corner[0].x, corner[0].y, corner[2].x, corner[2].y); words += (words == "" ? "" : ", ") + t.text;
                    if (t.cachedTextGenerator.lineCount != 1 || t.preferredWidth > ((RectTransform)b.transform).rect.width) wrong += "; \"" + t.text + "\" does not fit on one line";
                    if (r.xMin < 0f || r.yMin < 0f || r.xMax > Screen.width || r.yMax > Screen.height) wrong += "; \"" + t.text + "\" runs off the screen";
                    foreach (var o in seen) if (o.Overlaps(r)) wrong += "; \"" + t.text + "\" lies over another"; seen.Add(r);
                }
                Say(Controls.UsingGamepad && words.Contains("D-pad"), "(new) the " + at + " letters: the filter buttons name a gamepad's buttons: " + words);
                Say(seen.Count == 5 && wrong == "", "(new) the " + at + " letters: " + seen.Count + " filter buttons, each on one line, on the screen and clear of the others" + wrong); yield return Shot("pad-" + at);
            }
            // The card at its longest, whole on the screen: at the usual letters, at the largest, and at the largest on a very wide screen, which has less height.
            yield return Choose("willowmere", SaveKeeper.Arrival); yield return Until(() => map.Offers, 5f);
            foreach (var size in new[] { 1f, 1.6f, 1.86f })
            {
                page.referenceResolution = new Vector2(1920, 1080) / size; yield return new WaitForSecondsRealtime(0.6f); string at = size > 1.7f ? "wide" : size > 1f ? "largest" : "usual";
                Say(map.CardUp && map.CardOff < 1f, "(new) the " + at + " letters: the card is whole on the screen, " + N(map.CardOff) + " dots over, drawn at " + N(map.CardDrawn * 100f, "0") + "%"); yield return Shot("card-" + at);
            }
            page.referenceResolution = was; InputSystem.RemoveDevice(pad);
        }

        void Clear(string when) { Say(map.Hidden == 0, "(new) " + when + ": " + map.Hidden + " marks and names under the heading, the help or the filters"); }

        /// <summary>A place set on the compass is there again after a start, and one taken off is not.</summary>
        IEnumerator Goal()
        {
            var dial = map.compass; var was = map.Chosen; yield return Tap(Key.F); bool set = dial.Goal != null; dial.Anew(); yield return new WaitForSecondsRealtime(0.3f);
            var g = dial.Goal; Say(set && g != null && was != null && g.id == was.id && g.region == was.region && Mathf.Abs(g.east - was.east) + Mathf.Abs(g.north - was.north) < 25f, "(new) the place on the compass is kept: " + (g != null ? g.title : "none"));
            yield return Tap(Key.F); bool off = dial.Goal == null; dial.Anew(); yield return new WaitForSecondsRealtime(0.3f); Say(off && dial.Goal == null, "(new) and taken off it stays off");
        }

        /// <summary>One place of each kind, the one whose middle lies farthest from where one is set down there: after a start its mark is where it was.</summary>
        IEnumerator Marks()
        {
            var dial = map.compass; var before = dial.Goal; var far = new Dictionary<MarkKind, NamedPlace>(); Func<NamedPlace, float> off = p => Vector2.Distance(new Vector2(p.at.x, p.at.z), new Vector2(p.centre.x, p.centre.z));
            foreach (var p in k.places) { var m = map.Find(p.region, p.id); NamedPlace had; if (m != null && (!far.TryGetValue(m.kind, out had) || off(p) > off(had))) far[m.kind] = p; }
            foreach (var one in far)
            {
                var m = map.Find(one.Value.region, one.Value.id); dial.Mark(m); dial.Anew(); yield return new WaitForSecondsRealtime(0.2f); var g = dial.Goal; float moved = g == null ? 9999f : Mathf.Abs(g.east - m.east) + Mathf.Abs(g.north - m.north);
                Say(moved < 1f, "(new) after a start the mark of a " + one.Key + " is where it was: " + m.title + ", moved " + N(moved, "0.0") + " m (one is set down " + N(off(one.Value), "0") + " m from its middle)");
            }
            Say(far.Count > 2, "(new) marks of " + far.Count + " kinds were tried"); dial.Mark(before);
        }

        void Twin(string region, string id, bool want)
        {
            var p = k.Spot(region, id); Say(p != null && k.Found(p) == want, region + "'s " + id + (p == null ? " is not in this build" : want ? " is found" : " is not found"));
        }

        /// <summary>The save says cliffPavilion and ridgePagoda with no land, a journey to Kunlun, and none to the lands that have a ridgePagoda.</summary>
        IEnumerator Twins(bool again)
        {
            Twin("kunlun", "cliffPavilion", true); Twin("leviathanCoast", "cliffPavilion", false);
            Twin("leviathanCoast", "ridgePagoda", true); Twin("mirageSands", "ridgePagoda", true);
            Twin("soulValley", "gorgePavilion", again); Twin("southernWilds", "gorgePavilion", false);
            if (again) yield break;
            var p = k.Spot("soulValley", "gorgePavilion"); if (p == null) yield break;
            k.rig.ReturnNear(p.at, p.facing); yield return null; yield return Until(() => !k.rig.Holding, 90f); yield return Until(() => k.Found(p), 15f);
            Twin("soulValley", "gorgePavilion", true); Twin("southernWilds", "gorgePavilion", false); yield return Shot("twin");
        }

        void Done(string file, string fault)
        {
            if (fault != null) said.Add(fault);
            File.WriteAllText(file, said.Count(x => x.StartsWith("FAIL")) + " wrong of " + said.Count(x => !x.StartsWith("NOTE")) + "\n" + string.Join("\n", said) + "\n"); Application.Quit();
        }
    }
}
