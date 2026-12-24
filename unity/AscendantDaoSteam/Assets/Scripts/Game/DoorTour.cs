// The doors in the packaged game, by key presses: a stall, a shop's counter indoors, the teahouse, the guard who holds the
// request board, the head of the Azure Cloud Sect, and the cultivator's own pages.
//
//   AscendantDao.exe -savecheck doors -account <dir> -out <dir> [-shots]
//
// unity/out/handover/doors/doors-check.py makes the save and reads the file this writes, then the save itself.
// savecheck-doors.txt: PASS or FAIL for each thing a player would do; LOOK where nobody was there to do it with.
using System;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using UnityEngine;
using UnityEngine.InputSystem;
using UnityEngine.InputSystem.LowLevel;
using UnityEngine.UI;

namespace AscendantDao.Game
{
    public sealed class DoorTour : MonoBehaviour
    {
        const string Home = "azureFoothills";
        SaveKeeper k; Walker w; Folk f; string dir; bool shots; int shot; readonly List<string> said = new List<string>();

        static IEnumerator Tap(Key key, float after)
        {
            InputSystem.QueueStateEvent(Keyboard.current, new KeyboardState(key)); yield return new WaitForSeconds(0.08f);
            InputSystem.QueueStateEvent(Keyboard.current, new KeyboardState()); yield return new WaitForSeconds(after);
        }
        IEnumerator Until(Func<bool> so, float seconds) { float end = Time.realtimeSinceStartup + seconds; while (!so() && Time.realtimeSinceStartup < end) yield return null; }
        IEnumerator Shot(string what) { if (!shots) yield break; ScreenCapture.CaptureScreenshot(Path.Combine(dir, "doors-" + (++shot).ToString("00") + "-" + what + ".png")); yield return new WaitForSeconds(0.5f); }
        void Say(bool good, string what) { said.Add((good ? "PASS " : "FAIL ") + what); }
        static Vector3 Flat(Vector3 v) { v.y = 0f; return v; }
        static float Yaw(Vector3 d) { return Mathf.Atan2(d.x, d.z) * Mathf.Rad2Deg; }

        IEnumerator Put(Vector3 at, float yaw)
        {
            k.rig.Return(new List<Rig.Footing> { new Rig.Footing { at = at, facing = yaw } }); yield return null;
            yield return Until(() => !k.rig.Holding, 90f); w.enabled = true; k.rig.follow.yaw = yaw; yield return new WaitForSeconds(0.6f);
        }

        /// <summary>On their own feet up to a point.</summary>
        IEnumerator Up(Func<Vector3> to, float gap, float seconds)
        {
            float end = Time.realtimeSinceStartup + seconds;
            while (Flat(to() - w.transform.position).magnitude > gap && Time.realtimeSinceStartup < end) { w.steerTo = to(); k.rig.follow.yaw = Yaw(Flat(to() - w.transform.position)); yield return null; }
            w.steerTo = null; yield return new WaitForSeconds(1.4f);
        }

        static List<Button> Buttons { get { return FindObjectsByType<Button>(FindObjectsSortMode.InstanceID).Where(b => b.isActiveAndEnabled).ToList(); } }
        static Button Find(string start) { return Buttons.FirstOrDefault(b => b.name == start) ?? Buttons.FirstOrDefault(b => b.name.StartsWith(start, StringComparison.Ordinal)); }

        /// <summary>Press what begins with this; false, and a FAIL, when it is not there or cannot be pressed.</summary>
        IEnumerator Press(string start)
        {
            var b = Find(start); if (b != null && b.interactable) b.onClick.Invoke(); else Say(false, "there is a button " + start + " to press, among " + string.Join(", ", Buttons.Select(x => x.name + (x.interactable ? "" : " (shut)"))));
            yield return new WaitForSeconds(1f);
        }

        /// <summary>The open page is on the screen whole, and its letters are drawn at a size that can be read.</summary>
        void Fits(string what)
        {
            if (!f.PageOpen) { Say(false, what + ": a page is open"); return; }
            var c = new Vector3[4]; float low = 1f, high = 0f, small = 100f;
            foreach (var t in FindObjectsByType<Text>(FindObjectsSortMode.None))
            {
                if (!t.isActiveAndEnabled || t.GetComponentInParent<Button>() == null && t.transform.parent != null && t.transform.parent.GetComponentInChildren<Button>() == null) continue;
                t.rectTransform.GetWorldCorners(c); low = Mathf.Min(low, c[0].y / Screen.height); high = Mathf.Max(high, c[1].y / Screen.height); small = Mathf.Min(small, t.fontSize * t.rectTransform.lossyScale.y * 1080f / Screen.height);
            }
            Say(low >= 0f && high <= 1f && small >= 13f, what + ": the page is whole on the screen, its smallest letters " + small.ToString("0") + " px of 1080");
        }

        IEnumerator Speak(string what, string line)
        {
            Say(f.Line == line, what + ": the foot of the screen says \"" + f.Line + "\" (" + f.Near_ + ")");
            yield return Tap(Key.E, 1.4f); Fits(what); yield return Shot(what.Replace(' ', '-'));
        }

        /// <summary>Up to whoever of the crowd this is true of and is nearest to a place.</summary>
        IEnumerator ToOne(Vector3 from, Func<Crowd, int, bool> of, Action<bool> found)
        {
            var crowd = Land.Of(Home).crowd; int by = -1; float most = 1e9f;
            for (int i = 0; i < crowd.people.Length; i++) if (of(crowd, i) && crowd.Free(i)) { float d = Flat(crowd.Where(i) - from).sqrMagnitude; if (d < most) { most = d; by = i; } }
            if (by < 0) { found(false); yield break; }
            var p = crowd.people[by]; var front = Quaternion.Euler(0, p.yaw, 0) * Vector3.forward;
            yield return Put(crowd.Where(by) + front * 3.2f, p.yaw + 180f); yield return Until(() => crowd.Shown(by) != null, 20f); yield return Up(() => crowd.Where(by), 1.7f, 12f);
            found(crowd.Shown(by) != null && f.Near_.StartsWith("towns|", StringComparison.Ordinal));
        }

        /// <summary>Into the nearest house of a kind that has somebody at its counter, and up to it.</summary>
        IEnumerator Counter(Vector3 from, Doorway.Kind kind, Func<bool> right, Action<bool> found)
        {
            foreach (var d in Doorway.All.Where(d => d.kind == kind).OrderBy(d => (d.transform.position - from).sqrMagnitude).Take(4).ToArray())
            {
                yield return Put(d.DoorAt + d.Outward * 1.5f, Yaw(-d.Outward)); yield return Until(() => d == null || d.Loaded, 20f); if (d == null || !d.Loaded) continue;
                int i = Array.FindIndex(d.Plan.places, p => p.act == "keep"); if (i < 0) continue;
                var place = d.Plan.places[i]; var fwd = Flat(d.transform.TransformDirection(place.facing)).normalized;
                yield return Put(d.transform.TransformPoint(place.at) + fwd * 1.8f, Yaw(-fwd)); yield return new WaitForSeconds(3f);
                if (right()) { found(true); yield break; }
                said.Add("LOOK nobody to trade with at the counter of " + d.name + ": " + f.Near_);
            }
            found(false);
        }

        public IEnumerator Run(SaveKeeper keeper, string file)
        {
            k = keeper; w = k.rig.walker; dir = Path.GetDirectoryName(file); shots = Array.IndexOf(Environment.GetCommandLineArgs(), "-shots") >= 0;
            InputSystem.settings.backgroundBehavior = InputSettings.BackgroundBehavior.IgnoreFocus;
            if (Keyboard.current == null) InputSystem.AddDevice<Keyboard>();
            yield return Until(() => k.Living && !k.rig.Holding, 120f);
            if (!k.Living) { Done(file, "FAIL the engine is not running: " + (k.Engine != null ? k.Engine.Failure : "none")); yield break; }
            yield return new WaitForSeconds(1.5f); k.Hud.CloseAll(); k.Engine.DismissAway(); k.clock.running = false; k.clock.hour = 10f; f = Folk.Here;
            if (f == null || !k.Engine.Folk) { Done(file, "FAIL this build's engine does not know the folk"); yield break; }
            var gate = Array.Find(k.places, q => q.region == Home && q.id == SaveKeeper.Arrival);
            yield return Put(gate.at, gate.facing); yield return Until(() => Land.Of(Home) != null && f.Land_ == Home && f.People.Count > 0, 90f);
            if (Land.Of(Home) == null || Land.Of(Home).crowd == null) { Done(file, "FAIL the Foothills are not in this build"); yield break; }
            bool there = false;

            // A stall in the street: buy one thing, and see it in the ring.
            yield return ToOne(gate.at, (c, i) => c.people[i].act == Crowd.Act.Keep && c.looks[c.people[i].look].name != "teaMaster", x => there = x);
            if (!there) Say(false, "somebody keeps a stall by the gate");
            else
            {
                yield return Speak("a stall", "Trade with them"); yield return Press("buy"); Fits("what is on the shelves"); yield return Press("buy:"); Fits("a shelf"); yield return Shot("shelf"); yield return Press("goods:"); yield return Shot("goods"); yield return Press("take:1:");
                Fits("bought"); yield return Shot("bought"); yield return Press("leave"); Say(!k.Hud.MenuOpen, "and the page closes");
            }

            // A shop, indoors.
            yield return Counter(gate.at, Doorway.Kind.Shop, () => f.Line == "Trade with them", x => there = x);
            if (!there) Say(false, "a shop's counter indoors has somebody to trade with");
            else { yield return Speak("a shop indoors", "Trade with them"); yield return Press("sell"); Fits("what they would take"); if (Find("sell:") != null) yield return Press("sell:"); yield return Press("mine:"); yield return Press("part:1:"); Fits("sold"); yield return Shot("sold"); k.Hud.CloseAll(); }

            // The teahouse.
            yield return Counter(gate.at, Doorway.Kind.Teahouse, () => f.Line == "Sit down for tea", x => there = x);
            if (!there) Say(false, "the teahouse has its master at the counter");
            else { yield return Speak("the teahouse", "Sit down for tea"); yield return Press("listen"); Fits("a rumour"); yield return Shot("rumour"); k.Hud.CloseAll(); }

            // The guard, and the town's request board.
            yield return ToOne(gate.at, (c, i) => c.looks[c.people[i].look].name == "guard" && c.people[i].act < Crowd.Act.Drill, x => there = x);
            if (!there) Say(false, "a guard stands in the town");
            else { yield return Speak("the request board", "Ask what the town wants done"); yield return Press("accept:"); Fits("a request taken"); yield return Shot("request-taken"); k.Hud.CloseAll(); }

            // The sect: asked, joined, and its board.
            var head = f.People.FirstOrDefault(p => p.id == "luChangfeng");
            if (head == null) Say(false, "the head of the Azure Cloud Sect is known");
            else
            {
                yield return Put(head.at + Quaternion.Euler(0, head.yaw, 0) * Vector3.forward * 4f, head.yaw + 180f); yield return Until(() => head.go != null, 30f); yield return Up(() => head.at, 1.7f, 10f);
                Say(f.Near_ == "elder|luChangfeng", "before the head of the sect: " + f.Line); yield return Tap(Key.E, 1.4f); Fits("the head of the sect"); yield return Shot("sect");
                yield return Press("ask"); Fits("what the sect asks"); yield return Press("exam"); Fits("the exam"); yield return Press("join"); Fits("a disciple"); yield return Shot("joined");
                yield return Press("missions"); Fits("the mission board"); yield return Shot("missions"); yield return Press("mission:"); Fits("one mission"); yield return Shot("mission"); yield return Press("missions"); yield return Press("home");
                yield return Press("treasury"); Fits("the treasury"); yield return Shot("treasury"); k.Hud.CloseAll();
            }

            // Their own pages, from the Cultivation menu.
            foreach (string both in new[] { "self:bag", "self:arts", "self:treasure", "self:read", "house:home", "house:gu", "house:clan", "house:ownSect", "road:delve", "road:boss", "road:hidden" })
            {
                string part = "part:" + both.Split(':')[0], name = both.Split(':')[1];
                yield return Tap(Key.Tab, 1f); var things = Buttons.FirstOrDefault(b => { var t = b.GetComponentInChildren<Text>(); return t != null && t.text == "What is yours"; });
                if (things == null) { Say(false, "the Cultivation menu has \"What is yours\""); k.Hud.CloseAll(); continue; }
                things.onClick.Invoke(); yield return new WaitForSeconds(0.6f); if (!Buttons.Any(b => b.name == part)) { said.Add("own page \"" + name + "\": its part is not open to this cultivator yet"); k.Hud.CloseAll(); continue; }
                yield return Press(part); Fits("the list \"" + part + "\""); if (!Buttons.Any(b => b.name == name)) { said.Add("own page \"" + name + "\": not open to this cultivator yet"); k.Hud.CloseAll(); continue; }
                yield return Press(name); Fits("your own page \"" + name + "\""); yield return Shot("own-" + name);
                var on = Buttons.FirstOrDefault(b => b.interactable && b.name != "leave"); if (on != null) { on.onClick.Invoke(); yield return new WaitForSeconds(1f); Fits("and one press deeper (" + on.name + ")"); yield return Shot("own-" + name + "-deeper"); }
                k.Hud.CloseAll(); yield return new WaitForSeconds(0.5f);
            }
            yield return new WaitForSeconds(3f); Done(file, null);
        }

        void Done(string file, string instead) { if (instead != null) said.Add(instead); File.WriteAllLines(file, said); Debug.Log("[Doors] " + string.Join("\n", said)); Application.Quit(); }
    }
}
