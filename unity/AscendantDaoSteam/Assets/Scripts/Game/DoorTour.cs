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
        void Say(bool good, string what) { Note((good ? "PASS " : "FAIL ") + what); }
        /// <summary>Written as it comes, so that a tour that stops short leaves what it had seen.</summary>
        void Note(string line) { said.Add(line); try { File.WriteAllLines(Path.Combine(dir, "savecheck-doors-sofar.txt"), said); } catch (IOException) { /* somebody is reading it: the next line writes them all */ } }

        /// <summary>
        /// One part of the tour. An error thrown in it is a FAIL here and a line in the log, and the tour goes on with the next part;
        /// thrown out of a coroutine it would end the tour without an answer. So the parts inside it are stepped from here too.
        /// </summary>
        IEnumerator Part(string what, IEnumerator part)
        {
            var deep = new Stack<IEnumerator>(); deep.Push(part);
            while (deep.Count > 0)
            {
                object wait = null; bool more = false, broke = false;
                try { more = deep.Peek().MoveNext(); if (more) wait = deep.Peek().Current; }
                catch (Exception e) { broke = true; Debug.LogException(e); Say(false, what + " broke off: " + e.GetType().Name + ", " + e.Message); }
                if (broke) { if (w != null) w.steerTo = null; if (k.Hud != null) k.Hud.CloseAll(); yield return new WaitForSeconds(0.5f); yield break; }
                if (!more) deep.Pop(); else if (wait is IEnumerator) deep.Push((IEnumerator)wait); else yield return wait;
            }
        }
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

        /// <summary>A page takes no answer in its first moment (Folk.cs, Listens): wait it out.</summary>
        IEnumerator Read() { return Until(() => f.Listens, 3f); }

        /// <summary>Press what begins with this; false, and a FAIL, when it is not there or cannot be pressed.</summary>
        IEnumerator Press(string start)
        {
            yield return Read();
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

        /// <summary>
        /// "Give up a request" pressed twice in a row, the second press as soon as the page it opens is up, where the first button
        /// gives the request up for good: by the key, and as the mouse would. The request has to be there still. Then the page is
        /// closed in its first moment, which is heard at once, and one closed right after a press, which stays closed.
        /// </summary>
        IEnumerator TwiceTooQuick()
        {
            yield return Read(); var ask = Find("giveUp"); if (ask == null || !ask.interactable) { Say(false, "the board offers to give up the request just taken"); yield break; }
            ask.Select(); yield return null; yield return Tap(Key.Enter, 0f); yield return Until(() => Find("drop:") != null, 5f);
            var drop = Find("drop:"); if (drop == null) { Say(false, "Enter on \"Give up a request\" asks which one"); yield break; }
            float up = Time.unscaledTime; yield return Tap(Key.Enter, 0f); if (drop != null) drop.onClick.Invoke(); float took = Time.unscaledTime - up;
            if (took >= 0.35f) Note("LOOK the second press came " + took.ToString("0.00") + " s after the page, too late to be a quick one: run it again with the PC at rest");
            yield return new WaitForSeconds(1.2f); Say(Find("drop:") != null, "a quick second press does not give the request up unread"); yield return Press("home"); Say(Find("giveUp") != null, "and the request is still held");
            if (Find("giveUp") == null) yield break;
            yield return Read(); ask = Find("giveUp"); if (ask == null) { Say(false, "the board still offers to give up a request"); yield break; }
            ask.onClick.Invoke(); yield return Until(() => Find("drop:") != null, 5f); var close = Find("leave"); if (close != null) close.onClick.Invoke(); yield return null; yield return null;
            Say(!f.PageOpen && !k.Hud.MenuOpen, "a page closes at once, in its first moment too");
            yield return Until(() => f.Line.Length > 0, 5f); yield return new WaitForSeconds(0.3f); yield return Tap(Key.E, 1.4f); yield return Read(); var again = Find("giveUp"); if (again == null) { Say(false, "the board opens again"); yield break; }
            again.onClick.Invoke(); k.Hud.CloseAll(); yield return new WaitForSeconds(1.2f); Say(!f.PageOpen && !k.Hud.MenuOpen, "a page closed right after a press does not open again by itself");
        }

        IEnumerator Speak(string what, string line)
        {
            Say(f.Line == line, what + ": the foot of the screen says \"" + f.Line + "\" (" + f.Near_ + ")");
            yield return Tap(Key.E, 1.4f); Fits(what); yield return Shot(what.Replace(' ', '-'));
        }

        /// <summary>Up to whoever of the crowd this is true of and is nearest to a place.</summary>
        IEnumerator ToOne(Vector3 from, Func<Crowd, int, bool> of, Action<bool> found)
        {
            var land = Land.Of(Home); var crowd = land != null ? land.crowd : null; if (crowd == null) { found(false); yield break; }
            int by = -1; float most = 1e9f;
            for (int i = 0; i < crowd.people.Length; i++) if (of(crowd, i) && crowd.Free(i)) { float d = Flat(crowd.Where(i) - from).sqrMagnitude; if (d < most) { most = d; by = i; } }
            if (by < 0) { found(false); yield break; }
            var p = crowd.people[by]; var front = Quaternion.Euler(0, p.yaw, 0) * Vector3.forward;
            // First further off, with their back to them: the crowd brings nobody in where one is looking (Crowd.cs, Bring), so whoever stares at the empty place waits for good.
            if (crowd.Shown(by) == null) { yield return Put(crowd.Where(by) + front * 9f, p.yaw); yield return Until(() => crowd.Shown(by) != null, 20f); }
            yield return Put(crowd.Where(by) + front * 3.2f, p.yaw + 180f); yield return Until(() => crowd.Shown(by) != null, 20f); yield return Up(() => crowd.Where(by), 1.7f, 12f);
            found(crowd.Shown(by) != null && f.Near_.StartsWith("towns|", StringComparison.Ordinal));
        }

        /// <summary>Into the nearest house of a kind that has somebody at its counter, and up to it.</summary>
        IEnumerator Counter(Vector3 from, Doorway.Kind kind, Func<bool> right, Action<bool> found)
        {
            foreach (var d in Doorway.All.Where(d => d.kind == kind).OrderBy(d => (d.transform.position - from).sqrMagnitude).Take(4).ToArray())
            {
                if (d == null) continue; string called = d.name;
                yield return Put(d.DoorAt + d.Outward * 1.5f, Yaw(-d.Outward)); yield return Until(() => d == null || d.Loaded, 20f); if (d == null || !d.Loaded) continue;
                int i = Array.FindIndex(d.Plan.places, p => p.act == "keep"); if (i < 0) continue;
                var place = d.Plan.places[i]; var fwd = Flat(d.transform.TransformDirection(place.facing)).normalized;
                yield return Put(d.transform.TransformPoint(place.at) + fwd * 1.8f, Yaw(-fwd)); yield return new WaitForSeconds(3f);
                if (right()) { found(true); yield break; }
                Note("LOOK nobody to trade with at the counter of " + called + ": " + f.Near_);
            }
            found(false);
        }

        public IEnumerator Run(SaveKeeper keeper, string file)
        {
            k = keeper; w = k.rig.walker; dir = Path.GetDirectoryName(file); yield return Part("the tour", Tour());
            File.WriteAllLines(file, said); Debug.Log("[Doors] " + string.Join("\n", said)); Application.Quit();
        }

        IEnumerator Tour()
        {
            shots = Array.IndexOf(Environment.GetCommandLineArgs(), "-shots") >= 0;
            InputSystem.settings.backgroundBehavior = InputSettings.BackgroundBehavior.IgnoreFocus;
            if (Keyboard.current == null) InputSystem.AddDevice<Keyboard>();
            yield return Until(() => k.Living && !k.rig.Holding, 120f);
            if (!k.Living) { Note("FAIL the engine is not running: " + (k.Engine != null ? k.Engine.Failure : "none")); yield break; }
            yield return new WaitForSeconds(1.5f); k.Hud.CloseAll(); k.Engine.DismissAway(); k.clock.running = false; k.clock.hour = 10f; f = Folk.Here;
            if (f == null || !k.Engine.Folk) { Note("FAIL this build's engine does not know the folk"); yield break; }
            var gate = Array.Find(k.places, q => q.region == Home && q.id == SaveKeeper.Arrival);
            yield return Put(gate.at, gate.facing); yield return Until(() => Land.Of(Home) != null && f.Land_ == Home && f.People.Count > 0, 90f);
            if (Land.Of(Home) == null || Land.Of(Home).crowd == null) { Note("FAIL the Foothills are not in this build"); yield break; }
            yield return Part("a stall in the street", Stall(gate.at));
            yield return Part("a shop indoors", Shop(gate.at));
            yield return Part("the teahouse", Teahouse(gate.at));
            yield return Part("the request board", Board(gate.at));
            yield return Part("the sect", Sect());

            // Their own pages, from the Cultivation menu.
            foreach (string both in new[] { "self:bag", "self:arts", "self:treasure", "self:read", "house:home", "house:gu", "house:clan", "house:ownSect", "road:delve", "road:boss", "road:hidden" })
                yield return Part("your own page \"" + both + "\"", Own(both));
            yield return new WaitForSeconds(3f);
        }

        /// <summary>A stall in the street: buy one thing, and see it in the ring.</summary>
        IEnumerator Stall(Vector3 gate)
        {
            bool there = false;
            yield return ToOne(gate, (c, i) => c.people[i].act == Crowd.Act.Keep && c.looks[c.people[i].look].name != "teaMaster", x => there = x);
            if (!there) Say(false, "somebody keeps a stall by the gate");
            else
            {
                yield return Speak("a stall", "Trade with them"); yield return Press("buy"); Fits("what is on the shelves"); yield return Press("buy:"); Fits("a shelf"); yield return Shot("shelf"); yield return Press("goods:"); yield return Shot("goods"); yield return Press("take:1:");
                Fits("bought"); yield return Shot("bought"); yield return Press("leave"); Say(!k.Hud.MenuOpen, "and the page closes");
            }
        }

        /// <summary>A shop, indoors.</summary>
        IEnumerator Shop(Vector3 gate)
        {
            bool there = false;
            yield return Counter(gate, Doorway.Kind.Shop, () => f.Line == "Trade with them", x => there = x);
            if (!there) Say(false, "a shop's counter indoors has somebody to trade with");
            else { yield return Speak("a shop indoors", "Trade with them"); yield return Press("sell"); Fits("what they would take"); if (Find("sell:") != null) yield return Press("sell:"); yield return Press("mine:"); yield return Press("part:1:"); Fits("sold"); yield return Shot("sold"); k.Hud.CloseAll(); }
        }

        /// <summary>The teahouse.</summary>
        IEnumerator Teahouse(Vector3 gate)
        {
            bool there = false;
            yield return Counter(gate, Doorway.Kind.Teahouse, () => f.Line == "Sit down for tea", x => there = x);
            if (!there) Say(false, "the teahouse has its master at the counter");
            else { yield return Speak("the teahouse", "Sit down for tea"); yield return Press("listen"); Fits("a rumour"); yield return Shot("rumour"); k.Hud.CloseAll(); }
        }

        /// <summary>The guard, and the town's request board.</summary>
        IEnumerator Board(Vector3 gate)
        {
            bool there = false;
            yield return ToOne(gate, (c, i) => c.looks[c.people[i].look].name == "guard" && c.people[i].act < Crowd.Act.Drill, x => there = x);
            if (!there) Say(false, "a guard stands in the town");
            else { yield return Speak("the request board", "Ask what the town wants done"); yield return Press("accept:"); Fits("a request taken"); yield return Shot("request-taken"); yield return TwiceTooQuick(); k.Hud.CloseAll(); }
        }

        /// <summary>The sect: asked, joined, and its board.</summary>
        IEnumerator Sect()
        {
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
        }

        /// <summary>One of their own pages, "part:page", and one press deeper into it.</summary>
        IEnumerator Own(string both)
        {
            string part = "part:" + both.Split(':')[0], name = both.Split(':')[1];
            yield return Tap(Key.Tab, 1f); var things = Buttons.FirstOrDefault(b => { var t = b.GetComponentInChildren<Text>(); return t != null && t.text == "What is yours"; });
            if (things == null) { Say(false, "the Cultivation menu has \"What is yours\""); k.Hud.CloseAll(); yield break; }
            things.onClick.Invoke(); yield return new WaitForSeconds(0.6f); if (!Buttons.Any(b => b.name == part)) { Note("own page \"" + name + "\": its part is not open to this cultivator yet"); k.Hud.CloseAll(); yield break; }
            yield return Press(part); Fits("the list \"" + part + "\""); if (!Buttons.Any(b => b.name == name)) { Note("own page \"" + name + "\": not open to this cultivator yet"); k.Hud.CloseAll(); yield break; }
            yield return Press(name); Fits("your own page \"" + name + "\""); yield return Shot("own-" + name);
            // Not "Go home": the home has its own checks.
            yield return Read(); var on = Buttons.FirstOrDefault(b => b.interactable && b.name != "leave" && b.name != "home>go");
            if (on != null) { string deep = on.name; on.onClick.Invoke(); yield return new WaitForSeconds(1f); Fits("and one press deeper (" + deep + ")"); yield return Shot("own-" + name + "-deeper"); }
            k.Hud.CloseAll(); yield return new WaitForSeconds(0.5f);
        }
    }
}
