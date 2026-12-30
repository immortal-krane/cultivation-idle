// The home hall in the packaged game (AbodeHome.cs): going there, the ways out, what is refused, arranging, and its pictures.
//
//   AscendantDao.exe -savecheck home -account <dir> -out <dir> [-shots]
//
// home-save.cjs makes the save (the home open; two floor lanterns, a stone bed and a cushion in the ring). About ten minutes.
// savecheck-home.txt: PASS or FAIL for each thing a player would do; LOOK where a picture or the run could not judge; NOTE for
// what is not tried at all; TIME for the frames.
using System;
using System.Collections;
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using System.Linq;
using AscendantDao.Crossplay;
using UnityEngine;
using UnityEngine.InputSystem;
using UnityEngine.InputSystem.LowLevel;
using UnityEngine.UI;

namespace AscendantDao.Game
{
    public sealed class HomeTour : MonoBehaviour
    {
        const string Hills = "azureFoothills", Lantern = "lantern", Bed = "bed";
        SaveKeeper k; Walker w; string dir, last; bool shots, timed; float began; int shot; readonly List<string> said = new List<string>();

        static IEnumerator Tap(Key key, float after)
        {
            InputSystem.QueueStateEvent(Keyboard.current, new KeyboardState(key)); yield return new WaitForSeconds(0.08f);
            InputSystem.QueueStateEvent(Keyboard.current, new KeyboardState()); yield return new WaitForSeconds(after);
        }
        static IEnumerator Click()
        {
            InputSystem.QueueStateEvent(Mouse.current, new MouseState().WithButton(MouseButton.Left)); yield return new WaitForSeconds(0.06f);
            InputSystem.QueueStateEvent(Mouse.current, new MouseState()); yield return new WaitForSeconds(0.06f);
        }
        IEnumerator Until(Func<bool> so, float seconds) { float end = Time.realtimeSinceStartup + seconds; while (!so() && Time.realtimeSinceStartup < end) yield return null; }
        IEnumerator Shot(string what) { if (!shots) yield break; ScreenCapture.CaptureScreenshot(Path.Combine(dir, "home-" + (++shot).ToString("00") + "-" + what + ".png")); yield return new WaitForSeconds(0.5f); }
        void Say(bool good, string what) { Note((good ? "PASS " : "FAIL ") + what); }
        /// <summary>Written as it comes, so that a tour that stops short leaves what it had seen.</summary>
        void Note(string line) { said.Add(line); try { File.WriteAllLines(Path.Combine(dir, "savecheck-home-sofar.txt"), said); } catch (IOException) { /* somebody is reading it: the next line writes them all */ } }
        static string N(float x) { return x.ToString("0.00", CultureInfo.InvariantCulture); }
        static Vector3 Flat(Vector3 v) { v.y = 0f; return v; }
        static float Yaw(Vector3 d) { return Mathf.Atan2(d.x, d.z) * Mathf.Rad2Deg; }

        /// <summary>One part of the tour. An error thrown in it is a FAIL here, and the tour goes on with the next part (as DoorTour.cs).</summary>
        IEnumerator Part(string what, IEnumerator part)
        {
            var deep = new Stack<IEnumerator>(); deep.Push(part);
            while (deep.Count > 0)
            {
                object wait = null; bool more = false, broke = false;
                try { more = deep.Peek().MoveNext(); if (more) wait = deep.Peek().Current; }
                catch (Exception e) { broke = true; Debug.LogException(e); Say(false, what + " broke off: " + e.GetType().Name + ", " + e.Message); }
                if (broke) { w.steerTo = null; w.steerRun = false; k.clock.hour = 10f; Application.targetFrameRate = 60; k.rig.follow.enabled = true; k.Hud.CloseAll(); yield return new WaitForSeconds(0.5f); yield break; }
                if (!more) deep.Pop(); else if (wait is IEnumerator) deep.Push((IEnumerator)wait); else yield return wait;
            }
        }

        // ------------------------------------------------------------ the pages

        static List<Button> Buttons { get { return FindObjectsByType<Button>(FindObjectsSortMode.InstanceID).Where(b => b.isActiveAndEnabled).ToList(); } }
        static Button Find(string start) { return Buttons.FirstOrDefault(b => b.name == start) ?? Buttons.FirstOrDefault(b => b.name.StartsWith(start, StringComparison.Ordinal)); }
        static string Listed { get { return string.Join(", ", Buttons.Select(x => x.name)); } }
        /// <summary>By its words too: on another page the button would have another name.</summary>
        static bool Offered { get { return Buttons.Any(b => b.name == "home>go" || b.GetComponentsInChildren<Text>().Any(t => t.text == "Go home")); } }
        static bool Listens { get { return Folk.Here != null && Folk.Here.Listens; } }

        /// <summary>By Tab, "What is yours" and "Your people and your home": the list that "Your home" stands in.</summary>
        IEnumerator ToList()
        {
            k.Hud.CloseAll(); yield return new WaitForSeconds(0.3f); yield return Tap(Key.Tab, 0.8f);
            var yours = Find("What is yours"); if (yours == null) { Say(false, "Tab opens the Cultivation menu with \"What is yours\": " + Listed); yield break; }
            if (Offered) Say(false, "\"Go home\" does not stand on the Cultivation menu");
            yours.onClick.Invoke(); yield return Until(() => Find("part:house") != null && Listens, 8f);
            var house = Find("part:house"); if (house == null) { Say(false, "\"What is yours\" lists their people and their home: " + Listed); yield break; }
            house.onClick.Invoke(); yield return Until(() => Find("home") != null && Listens, 8f);
        }

        IEnumerator ToHomePage()
        {
            yield return ToList(); var home = Find("home"); if (home == null) { Say(false, "\"Your home\" is in the list: " + Listed); yield break; }
            home.onClick.Invoke(); yield return Until(() => Find("home>go") != null && Listens, 8f);
            if (Find("home>go") == null) Say(false, "the page \"Your home\" has \"Go home\": " + Listed);
        }

        // ------------------------------------------------------------ going and coming

        Underground Down { get { return Underground.Now; } }
        bool There { get { return AbodeHome.Inside && Down != null && !Down.Moving; } }
        Abode Room { get { return Down != null && Down.Plan != null ? Down.Plan.GetComponent<Abode>() : null; } }
        /// <summary>A web point on the hall's floor, as the engine counts it (AbodeHome.Web, turned about).</summary>
        Vector3 World(float x, float z, float up = 0f) { return Room.room.TransformPoint(new Vector3(-x, up, z)); }

        IEnumerator Put(Vector3 at, float yaw)
        {
            k.rig.ReturnNear(at, yaw); yield return null;
            yield return Until(() => !k.rig.Holding, 90f); k.rig.follow.yaw = yaw; if (!k.rig.Holding) w.enabled = true; yield return new WaitForSeconds(1.5f);
            float off = Flat(w.transform.position - at).magnitude; // set down elsewhere, what follows is not what its line says
            if (k.rig.Holding || k.rig.Astray || off > 6f) Say(false, "the check stands them where it meant to: " + (k.rig.Holding ? "the ground did not come in" : N(off) + " m off, at " + SaveCheck.At(w.transform.position)));
        }

        /// <summary>Within the hall: set on a web point, looking along a web direction.</summary>
        IEnumerator Set(Vector2 at, Vector2 look)
        {
            float yaw = Yaw(Flat(World(at.x + look.x, at.y + look.y) - World(at.x, at.y)));
            w.Teleport(World(at.x, at.y, 0.08f), yaw); k.rig.follow.yaw = yaw; yield return new WaitForSeconds(0.8f);
        }

        /// <summary>By the menu, all the way in. The longest frame on the way is timed once, the first time.</summary>
        IEnumerator GoHome(string from)
        {
            if (AbodeHome.Inside || Down != null) { Say(false, "\"Go home\" from " + from + ": they were under the ground already, so it was not tried"); yield break; }
            yield return ToHomePage(); var go = Find("home>go"); if (go == null) yield break;
            go.Select(); yield return null;
            float worst = 0f, end = Time.realtimeSinceStartup + 25f, settled = 0f; bool pressed = false;
            InputSystem.QueueStateEvent(Keyboard.current, new KeyboardState(Key.Enter));
            while (Time.realtimeSinceStartup < end)
            {
                yield return null; worst = Mathf.Max(worst, Time.unscaledDeltaTime * 1000f);
                if (!pressed) { pressed = true; InputSystem.QueueStateEvent(Keyboard.current, new KeyboardState()); }
                if (There) { if (settled == 0f) settled = Time.realtimeSinceStartup + 1.5f; else if (Time.realtimeSinceStartup > settled) break; }
            }
            Say(There && Room != null, "\"Go home\" from " + from + " brings them into the hall" + (There ? "" : ": the screen says \"" + k.Hud.Toasted + "\""));
            if (There && !timed) { timed = true; Note("TIME the longest frame as the hall comes in: " + N(worst) + " ms"); }
        }

        IEnumerator ByMenu()
        {
            yield return Tap(Key.E, 0.8f); var back = Find("Go back out"); if (back == null) { Say(false, "the use key at home opens a list with \"Go back out\": " + Listed); k.Hud.CloseAll(); yield break; }
            back.onClick.Invoke(); yield return Until(() => !AbodeHome.Inside && Down == null, 15f); yield return new WaitForSeconds(1.2f);
        }

        /// <summary>On their feet, to the inner door and out through the porch.</summary>
        IEnumerator ByDoor()
        {
            var plan = Down.Plan; var arrive = plan.places.First(p => p.act == "arrive"); var leave = plan.places.First(p => p.act == "leave");
            foreach (var to in new[] { plan.transform.TransformPoint(arrive.at), plan.transform.TransformPoint(leave.at + Vector3.forward * 1.5f) })
            {
                float end = Time.realtimeSinceStartup + 15f;
                while (AbodeHome.Inside && Down != null && !Down.Moving && Flat(to - w.transform.position).magnitude > 0.5f && Time.realtimeSinceStartup < end) { w.steerTo = to; k.rig.follow.yaw = Yaw(Flat(to - w.transform.position)); yield return null; }
            }
            w.steerTo = null; yield return Until(() => !AbodeHome.Inside && Down == null, 10f); yield return new WaitForSeconds(1.2f);
        }

        /// <summary>Left at home by a part that failed: out, so that the next begins out of doors.</summary>
        IEnumerator Abroad() { k.Hud.CloseAll(); if (w.Flying) yield return ComeDown(); yield return Until(() => AbodeHome.Inside ? Down != null && !Down.Moving : GameObject.Find("The way home") == null, 15f); if (AbodeHome.InHand) yield return Tap(Key.Escape, 0.5f); if (AbodeHome.Inside) yield return ByMenu(); }

        void Back(Vector3 from, string how, string where)
        {
            float off = Vector3.Distance(w.transform.position, from);
            Say(!AbodeHome.Inside && Down == null && off <= 0.5f, "out by " + how + " from " + where + ": " + (AbodeHome.Inside ? "still at home" : "back " + N(off) + " m from where they left"));
        }

        IEnumerator ThereAndBack(string where)
        {
            yield return Abroad(); yield return new WaitForSeconds(0.5f); var from = w.transform.position;
            yield return GoHome(where); if (!There) yield break; yield return ByDoor(); Back(from, "the door", where); yield return Abroad();
            from = w.transform.position;
            yield return GoHome(where); if (!There) yield break; yield return ByMenu(); Back(from, "the menu", where);
        }

        // ------------------------------------------------------------ the engine's own view

        IEnumerator Ask(Action<JsonValue> got)
        {
            bool came = false; k.Engine.Home("hall", v => { came = true; got(v); });
            yield return Until(() => { k.Engine.Answer(); return came; }, 8f); if (!came) Say(false, "the engine answers about the hall within 8 s");
        }

        static float F(JsonValue v, string key) { return (float)v[key].Number; }
        static int Of(JsonValue told, string kind, bool own) { var all = told["pieces"].Items; for (int i = 0; i < all.Count; i++) if (all[i]["kind"].AsString() == kind && all[i]["own"].Bool == own) return i; return -1; }
        static int Have(JsonValue told, string kind) { var r = told["ring"].Items.FirstOrDefault(x => x["kind"].AsString() == kind); return r == null ? 0 : (int)r["have"].Number; }
        static bool Flatly(string kind) { return kind == "rug" || kind == "cushion" || kind == "arrayDisc"; }
        static bool Clear(JsonValue told, Vector2 p, int but)
        {
            var all = told["pieces"].Items; if (Mathf.Abs(p.x) > 6.5f || Mathf.Abs(p.y) > 4.5f) return false;
            for (int i = 0; i < all.Count; i++) if (i != but && !Flatly(all[i]["kind"].AsString()) && Vector2.Distance(p, new Vector2(F(all[i], "x"), F(all[i], "z"))) < F(all[i], "half") + 0.4f) return false;
            return true;
        }

        /// <summary>Stand where the use key means this piece and no other (AbodeHome.Menu: the nearest by distance less half its width).</summary>
        IEnumerator By(JsonValue told, int index)
        {
            var all = told["pieces"].Items; var it = all[index]; var c = new Vector2(F(it, "x"), F(it, "z"));
            for (float r = F(it, "half") + 0.9f; r <= F(it, "half") + 2.1f; r += 0.2f) for (int a = 0; a < 16; a++)
            {
                var p = c + new Vector2(Mathf.Sin(a * Mathf.PI / 8f), Mathf.Cos(a * Mathf.PI / 8f)) * r; if (!Clear(told, p, -1)) continue;
                float mine = Vector2.Distance(p, c) - F(it, "half"); if (mine >= 2.2f) continue;
                if (all.Where((q, i) => i != index).Any(q => Vector2.Distance(p, new Vector2(F(q, "x"), F(q, "z"))) - F(q, "half") < mine + 0.15f)) continue;
                yield return Set(p, c - p); yield break;
            }
            Say(false, "the check finds somewhere to stand by the " + it["name"].AsString());
        }

        /// <summary>A spot the engine allows, ahead of them as they would face the back wall. `half` as AbodeHome.Aim uses it.</summary>
        IEnumerator Spot(JsonValue told, JsonValue what, float half, int turns, int moving, Action<Vector2, Vector2> found)
        {
            for (float z = 2.5f; z >= 0f; z -= 0.5f) for (float x = 1.5f; x <= 4f; x += 0.5f)
            {
                var target = new Vector2(x, z); var me = new Vector2(x, z - 0.9f - half); if (!Clear(told, me, moving) || moving >= 0 && Vector2.Distance(target, new Vector2(F(told["pieces"].Items[moving], "x"), F(told["pieces"].Items[moving], "z"))) < 0.5f) continue;
                what["x"] = JsonValue.Of((double)x); what["z"] = JsonValue.Of((double)z); what["turns"] = JsonValue.Of((double)turns);
                var m = JsonValue.NewObject(); m["x"] = JsonValue.Of((double)me.x); m["z"] = JsonValue.Of((double)me.y); what["me"] = m;
                bool came = false; string why = null; k.Engine.Arrange(what.Stringify(), false, v => { came = true; if (v != null) why = v["why"].AsString(); });
                yield return Until(() => { k.Engine.Answer(); return came; }, 8f);
                if (!came) { Say(false, "the engine answers whether a piece may stand, within 8 s"); yield break; }
                if (why == "") { found(target, me); yield break; }
            }
        }

        static JsonValue One(string act) { var o = JsonValue.NewObject(); o["room"] = JsonValue.Of("hall"); o["do"] = JsonValue.Of(act); return o; }

        /// <summary>The use key until the piece has left their hand; a press before the engine has answered does nothing.</summary>
        IEnumerator SetDown() { for (int i = 0; i < 5 && AbodeHome.InHand; i++) yield return Tap(Key.E, 1.2f); }

        // ------------------------------------------------------------ the tour

        public IEnumerator Run(SaveKeeper keeper, string file)
        {
            k = keeper; w = k.rig.walker; dir = Path.GetDirectoryName(file); last = file; began = Time.realtimeSinceStartup; yield return Part("the tour", Tour()); End();
        }

        void End()
        {
            began = 0f; for (int i = 0; i < 20; i++) try { File.WriteAllLines(last, said); break; } catch (IOException) { System.Threading.Thread.Sleep(100); /* somebody is reading it */ }
            Debug.Log("[Home] " + string.Join("\n", said)); Application.Quit(said.Exists(s => s.StartsWith("FAIL")) ? 1 : 0);
        }

        /// <summary>Every wait here has its own end. Should the tour stop all the same, this ends the game.</summary>
        void Update() { if (began > 0f && Time.realtimeSinceStartup > began + 2700f) { Say(false, "the tour is done within 45 minutes: it stopped after the line before this one"); End(); } }

        /// <summary>The save is the one home-save.cjs makes, in a folder named with -account and outside the game's own: anybody else's is not touched.</summary>
        public static bool Mine()
        {
            var at = Route.Arg("-account"); if (string.IsNullOrEmpty(at) || (Route.Arg("-slot") ?? "0") != "0") return false;
            if (Path.GetFullPath(at).StartsWith(Path.GetFullPath(Application.persistentDataPath), StringComparison.OrdinalIgnoreCase)) return false;
            try { return JsonValue.Parse(File.ReadAllText(Path.Combine(at, "slot0.json")))["data"]["player"]["name"].AsString() == "Check"; } catch (Exception) { return false; }
        }

        IEnumerator Tour()
        {
            shots = Array.IndexOf(Environment.GetCommandLineArgs(), "-shots") >= 0;
            InputSystem.settings.backgroundBehavior = InputSettings.BackgroundBehavior.IgnoreFocus;
            if (Keyboard.current == null) InputSystem.AddDevice<Keyboard>();
            if (Mouse.current == null) InputSystem.AddDevice<Mouse>();
            yield return Until(() => k.Living && !k.rig.Holding, 120f);
            if (!k.Living) { Note("FAIL the engine is not running: " + (k.Engine != null ? k.Engine.Failure : "none")); yield break; }
            QualitySettings.vSyncCount = 0; Application.targetFrameRate = 60;
            yield return new WaitForSeconds(1.5f); k.Hud.CloseAll(); k.Engine.DismissAway(); k.clock.running = false; k.clock.hour = 10f; if (Weather.Here != null) Weather.Here.Hold("clear");
            if (!k.Engine.Homes) { Note("FAIL this build's engine does not know the cave abode"); yield break; }
            var gate = k.Spot(Hills, SaveKeeper.Arrival); if (gate == null) { Note("FAIL the Foothills are not in this build"); yield break; }
            JsonValue told = null; yield return Ask(v => told = v);
            if (told == null || told["lock"].AsString() != "" || Have(told, Lantern) < 2) { Note("FAIL this is not the check's save: make it with home-save.cjs"); yield break; }
            yield return Put(gate.at, gate.facing);

            yield return Part("pressed twice quickly", TwiceQuick());
            yield return Part("from a town", ThereAndBack("a town"));
            yield return Part("at home", AtHome(gate.at));
            yield return Part("a slope", Slope(gate));
            yield return Part("a pier", Pier());
            yield return Part("arranging a lantern", Arranging(gate));
            yield return Part("walling in the door", Door(gate));
            yield return Part("the bed", BedInHand(gate));
            yield return Part("from the ring and back", Ring(gate));
            yield return Part("refused in the air", Aloft(gate));
            yield return Part("refused mounted", Mounted(gate));
            yield return Part("refused in a cave", Cave());
            yield return Part("refused at work", Work(gate));
            yield return Part("refused on a boat", Boat());
            yield return Part("refused in a fight", Fight(gate));

            Note("NOTE not tried: a controller. Every press here is a keyboard's, a mouse's or a button's own click");
            Note("NOTE not tried: quitting at home or with a piece in hand, and where the game opens after (one run cannot open twice)");
            Note("NOTE not tried: a fight, a flight or a mount begun while the hall is still coming in; only one begun on the same frame as the press");
            Note("NOTE not tried: \"Go home\" absent before the home is unlocked; this save has it unlocked");
            Note("NOTE not tried: several pieces in a row walling the door in; only one piece set in the doorway");
            Note("NOTE not tried: what is heard at home (cave drip, surf), and the website opening the save (npm run crossplay)");
        }

        IEnumerator TwiceQuick()
        {
            yield return ToList(); var home = Find("home"); if (home == null) { Say(false, "\"Your home\" is in the list: " + Listed); yield break; }
            Say(!Offered, "\"Go home\" does not stand on the list, only on \"Your home\"");
            var from = w.transform.position; home.Select(); yield return null; yield return Tap(Key.Enter, 0f); yield return Until(() => Find("home>go") != null, 8f);
            var go = Find("home>go"); if (go == null) { Say(false, "Enter on \"Your home\" opens its page: " + Listed); yield break; }
            float up = Time.unscaledTime; yield return Tap(Key.Enter, 0f); if (go != null) go.onClick.Invoke(); float took = Time.unscaledTime - up;
            yield return new WaitForSeconds(4f); bool stayed = !AbodeHome.Inside && Down == null && GameObject.Find("The way home") == null && Vector3.Distance(from, w.transform.position) < 0.5f && Find("home>go") != null;
            if (took >= 0.35f) Note("LOOK the second press came " + N(took) + " s after the page, too late to be a quick one: run it again with the PC at rest");
            else Say(stayed, "\"Your home\" pressed twice quickly takes nobody home, and the page stays");
            k.Hud.CloseAll();
        }

        IEnumerator AtHome(Vector3 gate)
        {
            yield return Abroad(); yield return Put(gate, 0f); yield return GoHome("a town"); if (!There) yield break;
            yield return Refused("at home", "You are at home.");
            yield return Part("the pictures", Pictures());
            k.rig.follow.enabled = true; yield return new WaitForSeconds(0.5f);
            Application.targetFrameRate = -1; var ms = new List<float>(); float end = Time.realtimeSinceStartup + 5f; while (Time.realtimeSinceStartup < end) { yield return null; ms.Add(Time.unscaledDeltaTime * 1000f); } Application.targetFrameRate = 60;
            ms.Sort(); Note("TIME the middle frame inside: " + N(ms[ms.Count / 2]) + " ms, the longest of them " + N(ms[ms.Count - 1]) + " ms");
            yield return Abroad();
        }

        /// <summary>The camera where the game has it: within the hall's walls, the doorway or the porch, under the rock. The sizes are abode.py's: the panelling
        /// stands at 7.01 and 5.01, the rock over it at 3.5 (4.7 over the middle), the doorway is 2 m wide, the porch 3.4 m, and its end lies 1.42 m past the way out.</summary>
        bool CameraInside(float porch)
        {
            var l = Room.room.InverseTransformPoint(Camera.main.transform.position); float x = Mathf.Abs(l.x), z = l.z, y = l.y; if (y <= 0f) return false;
            if (x <= 7.02f && Mathf.Abs(z) <= 5.02f) return y < (x < 5.9f && Mathf.Abs(z) < 4.1f ? 4.7f : 3.5f);
            if (z > -5.9f && z < -5f) return x < 1f && y < 2.6f;
            return z <= -5.9f && z > -porch - 1.42f && x < 1.7f && y < 3.1f;
        }

        /// <summary>Where the camera is, in the hall's own metres.</summary>
        string Eye { get { var l = Room.room.InverseTransformPoint(Camera.main.transform.position); return " (" + N(-l.x) + ", " + N(l.z) + ", " + N(l.y) + " up)"; } }

        IEnumerator Pictures()
        {
            float porch = Down.Plan.places.First(p => p.act == "leave").at.z;
            yield return Set(new Vector2(0f, -3.8f), Vector2.up); yield return new WaitForSeconds(0.8f); var bad = new List<string>(); if (!CameraInside(porch)) bad.Add("the doorway" + Eye); yield return Shot("doorway");
            yield return Set(new Vector2(0f, -4.4f), Vector2.down); yield return new WaitForSeconds(0.8f); if (!CameraInside(porch)) bad.Add("the doorway, looking out" + Eye);
            var names = new[] { "back-west", "back-east", "door-west", "door-east" }; var at = new[] { new Vector2(-6.3f, 4.3f), new Vector2(6.3f, 4.3f), new Vector2(-6.3f, -4.3f), new Vector2(6.3f, -4.3f) };
            for (int i = 0; i < 4; i++)
            {
                yield return Set(at[i], at[i]); yield return new WaitForSeconds(0.8f); if (!CameraInside(porch)) bad.Add(names[i] + ", facing the wall" + Eye);
                yield return Set(at[i], -at[i]); yield return new WaitForSeconds(0.8f); if (!CameraInside(porch)) bad.Add(names[i] + ", facing in" + Eye); yield return Shot("corner-" + names[i]);
            }
            Say(bad.Count == 0, "the camera stays inside the walls in the doorway and all four corners" + (bad.Count > 0 ? ": out at " + string.Join("; ", bad) : ""));

            yield return Set(new Vector2(0f, -3.8f), Vector2.up); var eye = Camera.main.transform; k.rig.follow.enabled = false;
            foreach (var hour in new[] { 10f, 23f })
            {
                k.clock.hour = hour; eye.position = World(0f, 1.5f, 1.5f); eye.rotation = Quaternion.LookRotation(World(0f, 6f, 1.4f) - eye.position);
                yield return new WaitForSeconds(2.5f); yield return Shot("window-" + (hour < 12f ? "day" : "night"));
            }
            // And out through its door, whose sky goes by the same hours (DoorSky.cs; -plaindoor: the bare sheet of daylight it hangs before).
            foreach (var hour in new[] { 10f, 18.5f, 23f })
            {
                k.clock.hour = hour; eye.position = World(0f, -1f, 1.6f); eye.rotation = Quaternion.LookRotation(World(0f, -8f, 1.5f) - eye.position);
                yield return new WaitForSeconds(2.5f); yield return Shot("door-" + (hour < 12f ? "day" : hour < 21f ? "dusk" : "night"));
            }
            k.clock.hour = 10f; if (shots) Note("LOOK the garden through the window, by day and by night: the two window pictures");
            yield return Kinds(eye); k.rig.follow.enabled = true;
        }

        /// <summary>Every kind the hall knows, once, in rows on its floor, as many floorfuls as it takes. The room's own pieces are put out meanwhile.</summary>
        IEnumerator Kinds(Transform eye)
        {
            var shared = JsonValue.Parse(File.ReadAllText(Path.Combine(Application.streamingAssetsPath, "shared", "layout", "abode.json")))["furniture"];
            var all = shared.Keys.ToList(); var room = Room; var hidden = new List<GameObject>();
            foreach (Transform c in room.room) if (c.gameObject.activeSelf && c.name != "Furniture") hidden.Add(c.gameObject);
            foreach (var g in hidden) g.SetActive(false);
            var wrong = new List<string>(); var row = new List<GameObject>(); float x = -6.6f, z = 4.6f, deep = 0f; int sheet = 0;
            foreach (var kind in all.OrderByDescending(n => F(shared[n], "d")))
            {
                float wide = F(shared[kind], "w"), d = F(shared[kind], "d");
                if (x + wide > 6.6f) { x = -6.6f; z -= deep + 0.25f; deep = 0f; }
                if (z - d < -4.6f) { yield return Floor(eye, ++sheet); foreach (var g in row) Destroy(g); row.Clear(); x = -6.6f; z = 4.6f; deep = 0f; }
                var go = room.Shape(kind); if (go == null) { wrong.Add(kind + " is not in the hall"); continue; }
                Abode.Put(go.transform, x + wide / 2f, z - d / 2f, 0, 0f); row.Add(go); x += wide + 0.25f; deep = Mathf.Max(deep, d);
                var drawn = go.GetComponentsInChildren<Renderer>(); if (drawn.Length == 0) { wrong.Add(kind + " draws nothing"); continue; }
                if (drawn.Any(Hollow)) wrong.Add(kind + " has a part with no shape or no material");
                if (go.GetComponentsInChildren<Transform>().Any(t => t.name == "No model yet")) wrong.Add(kind + " is a plain block");
                float low = drawn.Min(r => r.bounds.min.y) - room.room.position.y; if (Mathf.Abs(low) > 0.05f) wrong.Add(kind + (low > 0f ? " floats " : " is sunk ") + N(Mathf.Abs(low)) + " m");
            }
            yield return Floor(eye, ++sheet); foreach (var g in row) Destroy(g); foreach (var g in hidden) if (g != null) g.SetActive(true);
            Say(wrong.Count == 0 && all.Count > 0, "all " + all.Count + " furniture kinds have a model that stands on the floor" + (wrong.Count > 0 ? ": " + string.Join("; ", wrong) : ""));
            if (shots) Note("LOOK each kind right way round and sharp: the rows pictures (" + sheet + " floorfuls)");
        }

        static bool Hollow(Renderer r)
        {
            var f = r.GetComponent<MeshFilter>(); if (r is MeshRenderer && (f == null || f.sharedMesh == null)) return true;
            return r.sharedMaterials.Length == 0 || r.sharedMaterials.Any(m => m == null || m.shader == null || m.shader.name.Contains("InternalErrorShader"));
        }

        IEnumerator Floor(Transform eye, int sheet)
        {
            eye.position = World(0f, -4.9f, 3f); eye.rotation = Quaternion.LookRotation(World(0f, 0.8f, 0f) - eye.position); yield return new WaitForSeconds(0.8f); yield return Shot("rows-" + sheet);
            eye.position = World(-6.8f, 0f, 3f); eye.rotation = Quaternion.LookRotation(World(1f, 0f, 0f) - eye.position); yield return new WaitForSeconds(0.5f); yield return Shot("rows-" + sheet + "-side");
        }

        IEnumerator Slope(NamedPlace gate)
        {
            yield return Abroad(); yield return Put(gate.at, gate.facing); Vector3 spot = Vector3.zero; bool found = false; int solid = FollowCamera.Solid & ~(1 << 2);
            for (float r = 20f; r <= 420f && !found; r += 6f) for (int a = 0; a < 24 && !found; a++)
            {
                var p = gate.at + Quaternion.Euler(0, a * 15f, 0) * Vector3.forward * r; RaycastHit hit; bool hot;
                if (!Physics.Raycast(p + Vector3.up * 60f, Vector3.down, out hit, 120f, solid, QueryTriggerInteraction.Ignore) || !(hit.collider is TerrainCollider) || hit.normal.y < 0.8f || hit.normal.y > 0.94f) continue;
                if (Waters.Over(hit.point, out hot) > hit.point.y || Physics.CheckCapsule(hit.point + Vector3.up * 0.8f, hit.point + Vector3.up * 1.8f, 0.4f, solid, QueryTriggerInteraction.Ignore)) continue;
                spot = hit.point; found = true;
            }
            if (!found) { Say(false, "the check finds a slope near the town"); yield break; }
            yield return Put(spot, 0f);
            RaycastHit under; if (!Physics.Raycast(w.transform.position + Vector3.up, Vector3.down, out under, 3f, solid, QueryTriggerInteraction.Ignore) || under.normal.y > 0.95f) { Say(false, "the check stands them on the slope: the ground under them is flat"); yield break; }
            yield return ThereAndBack("a slope of " + Vector3.Angle(under.normal, Vector3.up).ToString("0") + " degrees");
        }

        /// <summary>The landing isleWest of the Thousand Isles (World/Regions/thousandIsles.json: east 9149.1, north -2155).</summary>
        static readonly Vector3 Landing = new Vector3(-9149.1f, 2f, 2155f);

        bool AtLanding { get { return Ferry.All.Any(f => Vector3.Distance(f.transform.position, w.transform.position) < 3f); } }

        IEnumerator Pier()
        {
            yield return Abroad(); yield return Put(Landing, 317f);
            if (!AtLanding) { Say(false, "the check stands them on the pier of Pearlhaven: no landing within 3 m of " + SaveCheck.At(w.transform.position)); yield break; }
            yield return ThereAndBack("a pier");
        }

        IEnumerator Arranging(NamedPlace gate)
        {
            yield return Abroad(); yield return Put(gate.at, gate.facing); var from = w.transform.position; yield return GoHome("a town"); if (!There) yield break;
            JsonValue told = null; yield return Ask(v => told = v); int i = Of(told, Lantern, false); if (i < 0) { Say(false, "the hall has a lantern of its own to move"); yield break; }
            var it = told["pieces"].Items[i]; float was = F(it, "rot"); var old = new Vector2(F(it, "x"), F(it, "z"));
            var what = One("move"); what["index"] = JsonValue.Of((double)i); what["kind"] = JsonValue.Of(Lantern);
            Vector2 to = Vector2.zero, me = Vector2.zero; bool found = false; yield return Spot(told, what, F(it, "half"), 1, i, (t, m) => { to = t; me = m; found = true; });
            if (!found) { Say(false, "the engine allows the lantern somewhere else"); yield break; }
            yield return By(told, i); yield return Tap(Key.E, 0.8f); var move = Find("Move the floor lantern");
            if (move == null) { Say(false, "beside a lantern the list offers to move it: " + Listed); k.Hud.CloseAll(); yield break; }
            move.onClick.Invoke(); yield return new WaitForSeconds(0.5f); Say(AbodeHome.InHand, "the lantern is picked up, and in hand"); if (!AbodeHome.InHand) yield break;
            yield return Set(me, Vector2.up); yield return Tap(Key.R, 0.8f); yield return Shot("lantern-in-hand"); yield return SetDown(); yield return new WaitForSeconds(1f);
            Say(!AbodeHome.InHand, "the use key sets it down" + (AbodeHome.InHand ? ": still in hand, the screen says \"" + k.Hud.Toasted + "\"" : ""));
            float want = Mathf.Repeat(was + Mathf.PI / 2f, Mathf.PI * 2f);
            yield return Ask(v => told = v); Say(Stands(told, to, want), "moved and turned, the lantern stands there in the engine's own view: " + to.x + ", " + to.y + " turned " + N(want));
            Say(Drawn(to, want) && !Drawn(old, was), "and in the hall it is drawn there, and no longer where it was");
            yield return new WaitForSeconds(1f); bool wrote = k.Save(); k.Session.Flush();
            var data = JsonValue.Parse(File.ReadAllText(Path.Combine(Route.Arg("-account"), "slot0.json")))["data"];
            var kept = data["abode"]?["placed"]?["hall"];
            Say(kept != null && kept.IsArray && kept.Items.Any(p => p["kind"].AsString() == Lantern && Mathf.Abs(F(p, "x") - to.x) < 0.01f && Mathf.Abs(F(p, "z") - to.y) < 0.01f), "and the save on disk has it there");
            var at = data["steam"]?["place"]; float off = at == null ? 999f : Vector3.Distance(from, new Vector3(-F(at, "x"), F(at, "y"), F(at, "z")));
            Say(wrote && kept != null && off <= 0.6f, "a save made at home is made where they left from: " + N(off) + " m from it");
            yield return ByMenu(); Back(from, "the menu, after arranging", "a town"); yield return GoHome("a town, again"); if (!There) yield break;
            yield return Ask(v => told = v); Say(Stands(told, to, want) && Drawn(to, want), "after leaving and coming home again it still stands there, in the engine's view and in the hall");
            yield return Abroad();
        }

        static bool Stands(JsonValue told, Vector2 at, float rot) { return told != null && told["pieces"].Items.Any(p => p["kind"].AsString() == Lantern && Mathf.Abs(F(p, "x") - at.x) < 0.01f && Mathf.Abs(F(p, "z") - at.y) < 0.01f && Mathf.Abs(Mathf.DeltaAngle(F(p, "rot") * Mathf.Rad2Deg, rot * Mathf.Rad2Deg)) < 1f); }
        bool Drawn(Vector2 at, float rot)
        {
            foreach (Transform c in Room.room) if (c.gameObject.activeSelf && c.name == Lantern && Vector3.Distance(c.localPosition, new Vector3(-at.x, 0f, at.y)) < 0.05f && Quaternion.Angle(c.localRotation, Quaternion.Euler(0, -rot * Mathf.Rad2Deg, 0)) < 2f) return true;
            return false;
        }

        IEnumerator Door(NamedPlace gate)
        {
            yield return Abroad(); yield return Put(gate.at, gate.facing); yield return GoHome("a town"); if (!There) yield break;
            JsonValue told = null; yield return Ask(v => told = v); int i = Of(told, Lantern, false); if (i < 0) { Say(false, "the hall has a lantern to set in the door"); yield break; }
            var it = told["pieces"].Items[i]; var before = new Vector2(F(it, "x"), F(it, "z")); float half = F(it, "half");
            yield return By(told, i); yield return Tap(Key.E, 0.8f); var move = Find("Move the floor lantern"); if (move == null) { Say(false, "beside a lantern the list offers to move it: " + Listed); k.Hud.CloseAll(); yield break; }
            move.onClick.Invoke(); yield return new WaitForSeconds(0.5f);
            // The way in is at z -3.8: they stand further in, facing the door, so that what is in hand lies on it.
            var door = new Vector2(0f, -3.75f); yield return Set(door + Vector2.up * (0.9f + half), Vector2.down); yield return new WaitForSeconds(1f);
            yield return Tap(Key.E, 0.3f); string why = k.Hud.Toasted; yield return new WaitForSeconds(1f); yield return Shot("door-refused");
            yield return Ask(v => told = v); var now = told["pieces"].Items[i];
            Say(AbodeHome.InHand && (why.Contains("doorway") || why.Contains("shut you in")) && Vector2.Distance(before, new Vector2(F(now, "x"), F(now, "z"))) < 0.01f, "a piece set in the door is refused with a reason, and nothing moves: \"" + why + "\"");
            yield return Tap(Key.Escape, 0.8f); Say(!AbodeHome.InHand && !k.Hud.MenuOpen, "Esc lets go of it and opens nothing");
            yield return Abroad();
        }

        IEnumerator BedInHand(NamedPlace gate)
        {
            yield return Abroad(); yield return Put(gate.at, gate.facing); var from = w.transform.position; yield return GoHome("a town"); if (!There) yield break;
            JsonValue told = null; yield return Ask(v => told = v); int i = Of(told, Bed, false); if (i < 0) { Say(false, "the hall has a bed"); yield break; }
            var at = new Vector2(F(told["pieces"].Items[i], "x"), F(told["pieces"].Items[i], "z"));
            yield return By(told, i); yield return Tap(Key.E, 0.8f); var move = Find("Move the stone bed"); if (move == null) { Say(false, "beside the bed the list offers to move it: " + Listed); k.Hud.CloseAll(); yield break; }
            move.onClick.Invoke(); yield return new WaitForSeconds(0.5f); bool held = AbodeHome.InHand; yield return Set(at, Vector2.right); yield return Tap(Key.Escape, 1f);
            bool within = Flat(w.transform.position - World(at.x, at.y)).magnitude < 0.4f;
            Say(held && within && !AbodeHome.InHand && !k.Hud.MenuOpen, (held ? "" : "(it was never in hand) ") + (within ? "" : "(they were not in its place) ") + "the bed picked up and let go with Esc while they stand in its place");
            // Out of the bed, along open floor, and out of the hall.
            foreach (var p in new[] { new Vector2(-2.6f, 0f), new Vector2(0f, -2.6f) })
            {
                var to = World(p.x, p.y); float end = Time.realtimeSinceStartup + 10f;
                while (Flat(to - w.transform.position).magnitude > 0.5f && Time.realtimeSinceStartup < end) { w.steerTo = to; k.rig.follow.yaw = Yaw(Flat(to - w.transform.position)); yield return null; }
                w.steerTo = null; Say(Flat(to - w.transform.position).magnitude <= 0.8f, "from inside the bed they walk on to " + p.x + ", " + p.y);
            }
            yield return ByDoor(); Back(from, "the door, out of the bed", "a town"); yield return Abroad();
        }

        IEnumerator Ring(NamedPlace gate)
        {
            yield return Abroad(); yield return Put(gate.at, gate.facing); yield return GoHome("a town"); if (!There) yield break;
            JsonValue told = null; yield return Ask(v => told = v); int have = Have(told, Lantern), own = (int)told["own"].Number, pieces = told["pieces"].Items.Count; if (have < 1) { Say(false, "a lantern lies in the ring"); yield break; }
            string item = told["ring"].Items.First(x => x["kind"].AsString() == Lantern)["item"].AsString(); float half = F(told["ring"].Items.First(x => x["kind"].AsString() == Lantern), "half"); var what = One("place"); what["item"] = JsonValue.Of(item);
            Vector2 to = Vector2.zero, me = Vector2.zero; bool found = false; yield return Spot(told, what, half, 0, -1, (t, m) => { to = t; me = m; found = true; });
            if (!found) { Say(false, "the engine allows a lantern of the ring somewhere"); yield break; }
            yield return Set(me, Vector2.up); yield return Tap(Key.E, 0.8f); var down = Find("Set down: Floor lantern");
            if (down == null) { Say(false, "the list offers to set down a lantern from the ring: " + Listed); k.Hud.CloseAll(); yield break; }
            down.onClick.Invoke(); yield return new WaitForSeconds(0.5f); yield return Set(me, Vector2.up); yield return SetDown(); yield return new WaitForSeconds(1f);
            yield return Ask(v => told = v); Say(Have(told, Lantern) == have - 1 && (int)told["own"].Number == own + 1 && told["pieces"].Items.Count == pieces + 1,
                "set down from the ring: " + have + " lanterns in it before and " + Have(told, Lantern) + " after, " + (int)told["own"].Number + " pieces of their own in the hall");
            int i = Of(told, Lantern, true); if (i < 0) { Say(false, "the lantern set down is one of their own"); yield break; }
            yield return By(told, i); yield return Tap(Key.E, 0.8f); var away = Find("Put away the floor lantern"); if (away == null) { Say(false, "beside it the list offers to put it away: " + Listed); k.Hud.CloseAll(); yield break; }
            away.onClick.Invoke(); yield return new WaitForSeconds(1.5f);
            yield return Ask(v => told = v); Say(Have(told, Lantern) == have && (int)told["own"].Number == own && told["pieces"].Items.Count == pieces, "put away, it is back: " + Have(told, Lantern) + " in the ring, " + (int)told["own"].Number + " of their own in the hall");
            yield return Abroad();
        }

        // ------------------------------------------------------------ refused

        /// <summary>"Go home" pressed by its button: the reason on the screen, and they stay where they are.</summary>
        IEnumerator Refused(string when, string reason)
        {
            yield return ToHomePage(); var go = Find("home>go"); if (go == null) yield break;
            var under = Down; go.onClick.Invoke(); string toast = k.Hud.Toasted; yield return new WaitForSeconds(3f);
            Say(toast == reason && Down == under, "refused " + when + ": \"" + toast + "\"" + (Down != under ? ", and they were taken" : "") + (toast == reason ? "" : ", where \"" + reason + "\" was due"));
            k.Hud.CloseAll();
        }

        /// <summary>Pressed, and on the same frame something that forbids it: they stay, and are told why.</summary>
        IEnumerator ThenAtOnce(string what, Func<bool> begin, string reason)
        {
            yield return ToHomePage(); var go = Find("home>go"); if (go == null) yield break;
            yield return Until(() => k.Hud.Toasted != reason, 8f); if (k.Hud.Toasted == reason || go == null || !Listens) { Note("LOOK the page or the words before it were in the way, so " + what + " at once after the press was not tried"); yield break; }
            go.onClick.Invoke(); if (!begin()) { Note("LOOK could not be " + what + " at once after the press, so that was not tried"); yield return new WaitForSeconds(1.5f); yield return Abroad(); yield break; } // the press stands: they are on their way home
            var seen = new List<string>(); float end = Time.realtimeSinceStartup + 8f; bool went = false;
            while (Time.realtimeSinceStartup < end) { if (!seen.Contains(k.Hud.Toasted)) seen.Add(k.Hud.Toasted); went |= AbodeHome.Inside || Down != null; yield return null; }
            Say(!went && seen.Contains(reason), "pressed and then " + what + " at once: " + (went ? "they were taken home" : "they stay") + (seen.Contains(reason) ? ", told \"" + reason + "\"" : ", told " + string.Join(" / ", seen)));
        }

        IEnumerator ComeDown() { if (w.Flying && !w.Landing) w.Fly(); yield return Until(() => !w.Flying, 30f); if (w.Flying) Say(false, "they come down again within 30 s"); yield return new WaitForSeconds(1f); }

        IEnumerator Aloft(NamedPlace gate)
        {
            yield return Abroad(); yield return Put(gate.at, gate.facing);
            if (!w.Fly()) { Say(false, "the check takes to the air"); yield break; }
            yield return new WaitForSeconds(1.5f); yield return Refused("flying", "Land first."); yield return ComeDown();
            yield return Put(gate.at, gate.facing); yield return ThenAtOnce("flying", () => w.Fly(), "Land first."); yield return ComeDown(); yield return Abroad();
        }

        bool Mount() { var m = k.rig.mount; return m != null && m.Beside(w.transform.position, w.transform.eulerAngles.y) && k.rig.ToggleMount() && w.riding != null; }

        IEnumerator Mounted(NamedPlace gate)
        {
            yield return Abroad(); yield return Put(gate.at, gate.facing);
            if (!Mount()) { Note("LOOK could not mount by the town gate (" + k.rig.note + "), so refusing while mounted was not tried"); yield break; }
            yield return new WaitForSeconds(1.5f); yield return Refused("mounted", "Get down first."); if (w.riding != null) w.riding.Leave(); yield return new WaitForSeconds(1.5f);
            yield return ThenAtOnce("mounted", Mount, "Get down first."); if (w.riding != null) w.riding.Leave(); yield return new WaitForSeconds(1.5f); yield return Abroad();
        }

        IEnumerator Cave()
        {
            yield return Abroad(); var p = k.places.FirstOrDefault(q => q.underground && q.region == Hills) ?? k.places.FirstOrDefault(q => q.underground);
            if (p == null) { Say(false, "the world has a cave"); yield break; }
            yield return Put(p.at, p.facing);
            var u = Underground.All.OrderBy(o => Vector3.Distance(o.transform.position, p.centre)).FirstOrDefault(); if (u == null) { Say(false, p.title + " has a way in"); yield break; }
            yield return Until(() => u.Loaded, 20f); w.Teleport(u.transform.TransformPoint(new Vector3(0, 0.3f, 7f)), u.transform.eulerAngles.y + 180f); yield return new WaitForSeconds(1.5f);
            w.steerTo = u.transform.TransformPoint(new Vector3(0, 0, Mathf.Min(-9f, u.entry.min.z))); yield return Until(() => Underground.Now == u, 60f); w.steerTo = null; yield return new WaitForSeconds(1.5f);
            if (Underground.Now != u) { Say(false, "the check walks into " + p.title); yield break; }
            yield return Refused("in a cave", "Come out from under the ground first.");
        }

        IEnumerator Work(NamedPlace gate)
        {
            yield return Abroad(); yield return Put(gate.at, gate.facing); var sites = Sites.Here; var herb = sites != null ? sites.Nearest("herb", w.transform.position, 600f) : null;
            if (herb == null) { Note("LOOK no herbs near the town, so refusing at work was not tried"); yield break; }
            yield return Put(herb.stand, herb.yaw); yield return Tap(Key.E, 1.5f);
            if (!Acts.Working) { Note("LOOK the use key at the herbs did not set them to work, so refusing at work was not tried"); yield break; }
            yield return Refused("at work", "Finish what you are at first.");
        }

        IEnumerator Boat()
        {
            yield return Abroad(); yield return Put(Landing, 317f); yield return Until(() => Ferry.Near != null, 10f);
            if (Ferry.Near == null) { Note("LOOK no boat to take from the pier, so refusing on a boat was not tried"); yield break; }
            Ferry.Board(); yield return null; bool sailing = Ferry.Sailing; string toast = ""; if (sailing) { AbodeHome.Go(); toast = k.Hud.Toasted; } // ashore it would take them home
            yield return Until(() => !Ferry.Sailing && !k.rig.Holding, 120f); yield return new WaitForSeconds(3f);
            // The one press here that is not by the button: the crossing is over before the pages could be gone through.
            if (!sailing) Note("LOOK the boat did not leave, so refusing on a boat was not tried");
            else Say(toast == "Not from a boat." && !AbodeHome.Inside && Down == null, "refused on a boat (asked of AbodeHome.Go itself): \"" + toast + "\"");
        }

        IEnumerator Fight(NamedPlace gate)
        {
            yield return Abroad(); yield return Put(gate.at, gate.facing); var sites = Sites.Here; var ground = sites != null ? sites.Nearest("hunt", w.transform.position, 3000f) : null;
            if (ground == null) { Note("LOOK no hunting ground found, so refusing in a fight was not tried"); yield break; }
            yield return Put(ground.stand, ground.yaw); yield return Until(() => Hunts.Here != null && Hunts.Here.Herd != null && Hunts.Here.Herd.all.Count > 0, 30f);
            var h = Hunts.Here; float end = Time.realtimeSinceStartup + 45f;
            while (h != null && h.Herd != null && !h.Threatened && Time.realtimeSinceStartup < end)
            {
                var q = h.Herd.Nearest(w.transform.position, 60f); if (q == null) { yield return null; continue; }
                w.steerTo = q.Edge(w.transform.position) > 1.4f ? q.At : (Vector3?)null; w.steerRun = true; k.rig.follow.yaw = Yaw(Flat(q.At - w.transform.position));
                if (q.Edge(w.transform.position) <= 2f) yield return Click(); else yield return null;
            }
            w.steerTo = null; w.steerRun = false;
            if (h == null || !h.Threatened) { Note("LOOK no beast came at them in 45 s, so refusing in a fight was not tried"); yield break; }
            k.Hud.CloseAll(); AbodeHome.Go(); string toast = k.Hud.Toasted;
            // Not by the button: under an open page neither side strikes, and the pages take longer than a small beast lasts.
            Say(toast == "Not in the middle of a fight." && !AbodeHome.Inside && Down == null, "refused in a fight (asked of AbodeHome.Go itself): \"" + toast + "\"");
            yield return Put(gate.at, gate.facing);
        }
    }
}
