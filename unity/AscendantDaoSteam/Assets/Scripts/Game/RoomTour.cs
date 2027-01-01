// Goes through every open building in the packaged game, as a player would (docs/STEAM-BUILDING-KITS.md, "Insides"):
//
//   AscendantDao.exe -savecheck rooms -account <dir> -out <dir> [-shots] [-pages] [-from <east,north>] [-only <names, comma between>]
//     up to each door, in, to a seat or the counter, up the stair where there is one, and out again; then a ride at a
//     door, one door at night from both sides, and last it saves upstairs in the teahouse and quits
//     -pages: E is pressed before every thing of the house, too; its page has to open, with words on every button.
//     -press, with -pages: and every open button of that page is clicked in the window, once for a kind of house, each on a page opened anew. What is cheap is
//     carried through (a night, a purchase, an order, a thing made at a bench). savecheck-rooms-press.txt: PRESSED, DONE, READ, BEGUN, SHUT, LEFT or NOTHING,
//     what came up, and after || what is different in the save; with pictures. NOTHING is a FAIL. It does what a player's click does, so only ever on a throwaway account
//     They make the journey to the land first, for without it a thing only says so; an account that may not go there says why in a LOOK
//
//   -lookcost: nothing of the round. In the nearest of those houses they stand in the doorway between its side rooms, the view goes round them, and one
//     TIME line says what the frames take with the view looking for room at every picture, each 0.06 s, and at every picture again. Not with -lateview or -straight
//
//   -burst: with -only. On the way in, at every turn of 30 degrees and more, a row of pictures 1/12 s apart, from 0.3 s before the turn to 0.9 s after it:
//     room-<house>-<number>-turn<turn>-<picture>.png, and for each a line in savecheck-rooms-burst.txt: how near the camera is, and whether they are drawn.
//     One house alone: -only "resRichC at 2533 E"
//
// A name after -only that no door of the loaded land has is a FAIL, and the first line says how many doors were tried.
// savecheck-rooms.txt has a PASS or FAIL for each; `-savecheck look` afterwards says where the save opens.
using System.Collections;
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using System.Linq;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class RoomTour : MonoBehaviour
    {
        SaveKeeper k; Walker w; readonly List<string> said = new List<string>(); string dir; bool shots, there; float nearest, blocked, looked, hid, leafed; int bad; readonly List<string> against = new List<string>();

        void Say(bool ok, string what) { if (!ok) bad++; said.Add((ok ? "PASS " : "FAIL ") + what); File.WriteAllText(Path.Combine(dir, "savecheck-rooms-sofar.txt"), string.Join("\n", said)); }
        static string N(float v) { return v.ToString("0.0", CultureInfo.InvariantCulture); }
        static float Flat(Vector3 v) { v.y = 0; return v.magnitude; }

        float bent; // how far the view had come down while it was too near, degrees

        /// <summary>How close the camera came to the cultivator, and how long something solid stood between them.</summary>
        void LateUpdate()
        {
            if (w == null || Camera.main == null) return;
            var eye = Camera.main.transform.position; var head = w.transform.position + Vector3.up * 1.5f;
            nearest = Mathf.Min(nearest, Vector3.Distance(eye, head)); if (Vector3.Distance(eye, head) < 0.9f)
            {
                hid += Time.deltaTime; bent = Mathf.Max(bent, k.rig.follow.Stooped);
                foreach (var c in Physics.OverlapSphere(eye, 0.45f, ~(1 << 2), QueryTriggerInteraction.Ignore)) if (!c.transform.IsChildOf(w.transform)) { string by = (c.transform.parent ? c.transform.parent.name + "/" : "") + c.name; if (!against.Contains(by)) against.Add(by); }
            } looked += Time.deltaTime;
            RaycastHit h; if (Physics.Linecast(head, eye, out h, FollowCamera.Solid, QueryTriggerInteraction.Ignore) && h.collider.gameObject != w.gameObject) blocked += Time.deltaTime;
            if (DoorLeaves.Hides(eye, w.transform.position)) leafed += Time.deltaTime; // the camera's own look is this frame's or the last one's
        }

        IEnumerator Go(Vector3 to, float wait = 12f)
        {
            // The steering stops 0.4 m short, so it is given a point that much further on; the view turns the way one walks.
            float until = Time.time + wait; var from = w.transform.position; var way = to - from; way.y = 0; way.Normalize(); w.steerRun = false;
            while (Time.time < until && Flat(w.transform.position - to) > 0.15f)
            {
                var d = to - w.transform.position; d.y = 0; if (Vector3.Dot(d, way) < 0f && d.magnitude < 0.3f) break;
                w.steerTo = w.transform.position + d.normalized * (d.magnitude + 0.45f);
                if (d.magnitude > 0.5f) k.rig.follow.yaw = Mathf.MoveTowardsAngle(k.rig.follow.yaw, Quaternion.LookRotation(d).eulerAngles.y, 160f * Time.deltaTime);
                yield return null;
            }
            there = Flat(w.transform.position - to) <= 0.35f; w.steerTo = null; yield return null;
        }

        /// <summary>What keeps a rider standing: whether they are still led, and what the beast's body meets on its way to the door, on every layer.</summary>
        string Held(Doorway d)
        {
            var b = w.GetComponent<CharacterController>(); var way = d.DoorAt - w.transform.position; way.y = 0f; var foot = w.transform.position + b.center - Vector3.up * Mathf.Max(0f, b.height / 2f - b.radius);
            string s = "; led " + w.steerTo.HasValue + ", frozen " + w.frozen + ", body " + b.radius.ToString("0.00") + " by " + b.height.ToString("0.00") + ", touches " + b.collisionFlags + ", step " + b.stepOffset.ToString("0.00") + ", slope " + b.slopeLimit.ToString("0") + "; ahead:";
            foreach (var h in Physics.CapsuleCastAll(foot + Vector3.up * 0.05f, foot + Vector3.up * (0.05f + Mathf.Max(0f, b.height - 2f * b.radius)), b.radius, way.normalized, 2f, ~0, QueryTriggerInteraction.Ignore))
                if (!h.transform.IsChildOf(w.transform)) s += " " + (h.transform.parent ? h.transform.parent.name + "/" : "") + h.collider.name + " (layer " + h.collider.gameObject.layer + ", " + h.distance.ToString("0.00") + " m, normal up " + h.normal.y.ToString("0.00") + ")";
            return s;
        }

        string Near()
        {
            var names = new List<string>();
            var b = w.GetComponent<CharacterController>(); float r = (b != null ? b.radius : 0.33f) + 0.12f; // a mount is wider than who rides it
            foreach (var c in Physics.OverlapCapsule(w.transform.position + Vector3.up * (r + 0.1f), w.transform.position + Vector3.up * Mathf.Max(1.4f, r + 0.1f), r, FollowCamera.Solid, QueryTriggerInteraction.Ignore)) if (c.gameObject != w.gameObject) names.Add((c.transform.parent ? c.transform.parent.name + "/" : "") + c.name);
            return string.Join(", ", names);
        }

        string journeyed = "";
        /// <summary>Set down is not travelled: until the game knows they made the journey to this land, every thing answers with those words and no page (page.ts, refused). By array, as in PlacesTour.</summary>
        IEnumerator Journey()
        {
            string id = TileStreamer.HereId; if (id == journeyed) yield break; journeyed = id; var map = k.Engine.View != null ? k.Engine.View["map"] : null; if (map != null && map["here"] != null && map["here"].AsString() == id) yield break;
            k.Engine.TakeTravelled(); k.Engine.Travel(id, false); string why = null; float end = Time.realtimeSinceStartup + 15f; while ((why = k.Engine.TakeTravelled()) == null && Time.realtimeSinceStartup < end) yield return null;
            if (why == null || why.Length > 0) said.Add("LOOK " + id + ": the journey there by array: " + (why ?? "no answer in 15 s"));
            // The map screen looks for a journey's end twice a second. They stand in that land already, so it leaves them where they are.
            yield return new WaitForSeconds(1.5f); end = Time.realtimeSinceStartup + 90f; while ((MapScreen.Carried || k.rig.Holding) && Time.realtimeSinceStartup < end) yield return null; w.enabled = true;
        }

        /// <summary>E before every thing of the house that has a page, as a player presses it. Stood there without walking: the ways are tried by the rest of this tour.</summary>
        IEnumerator Pages(Doorway d, int at)
        {
            UnityEngine.InputSystem.InputSystem.settings.backgroundBehavior = UnityEngine.InputSystem.InputSettings.BackgroundBehavior.IgnoreFocus; if (UnityEngine.InputSystem.Keyboard.current == null) UnityEngine.InputSystem.InputSystem.AddDevice<UnityEngine.InputSystem.Keyboard>(); // the window lies behind the owner's own
            yield return Journey(); if (d == null || d.Plan == null) { Say(false, "(new) the house was gone after the journey"); yield break; }
            bool sure = false; string word = null; float end = Time.realtimeSinceStartup + 12f; while (word == null && !sure && Time.realtimeSinceStartup < end) { word = RoomThings.Word(k, d, out sure); yield return null; }
            if (word == null) { said.Add("LOOK " + d.title + ": no thing in it has a page"); yield break; }
            var stood = w.transform.position; float yaw = k.rig.follow.yaw; var seen = new HashSet<string>(); int n = 0;
            foreach (var t in RoomThings.Things(d, d.Plan, word, d.within))
            {
                if (!seen.Add(t.thing)) continue; string id = null; Vector3 there; float turn = 0f; bool by = false; string work = "";
                foreach (var side in new[] { new Vector3(0, 0, 1), new Vector3(0, 0, -1), new Vector3(1, 0, 0), new Vector3(-1, 0, 0) })
                {
                    w.Teleport(d.Plan.transform.TransformPoint(new Vector3(t.x + side.x * (t.hx + 0.5f), t.y + 0.1f, t.z + side.z * (t.hz + 0.5f))), yaw); yield return new WaitForSeconds(0.3f);
                    if (d.Occupied && RoomThings.Beside(k, w.transform.position, out id, out there, out turn) && id.Contains("/" + t.thing + "@")) { if (Acts.Here != null && Acts.Here.Beside != null) { work = Acts.Here.Beside.id; continue; } by = true; break; } // where the room's own place to work is nearer, the key is that one's: another side is tried
                }
                if (!by && work.Length > 0) { Say(false, "(new) " + d.title + ", " + t.thing + ": " + work + " has the key on every side of it"); continue; }
                if (!by) { said.Add("LOOK " + d.title + ", " + t.thing + ": no side of it to stand at"); continue; }
                if (RoomThings.Seat(id)) { said.Add("LOOK " + d.title + ", " + t.thing + ": a seat, one sits down there"); continue; }
                w.Teleport(w.transform.position, turn); yield return new WaitForSeconds(0.4f);
                // The key is pressed when the line of this very thing is on the screen, as a player would. Whoever of the house stands nearer has the key: that is no fault of the thing.
                string mine = "/" + t.thing + "@"; end = Time.realtimeSinceStartup + 4f; while (Folk.Here != null && !(Folk.Here.Says && Folk.Here.Near_.Contains(mine)) && Time.realtimeSinceStartup < end) yield return null;
                if (Folk.Here != null && !(Folk.Here.Says && Folk.Here.Near_.Contains(mine))) { string other = Folk.Here.Near_; if (other.Length > 0 && !other.Contains(mine)) said.Add("LOOK " + d.title + ", " + t.thing + ": the key is another's there: " + other); else Say(false, "(new) " + d.title + ", " + t.thing + ": no line comes up before it" + (Acts.Here != null && Acts.Here.Says ? ", the key is " + (Acts.Here.Beside != null ? Acts.Here.Beside.id : "somebody at work") + "'s" : other.Length > 0 ? ", though it is the nearest" : ", nothing is near")); continue; }
                UnityEngine.InputSystem.InputSystem.QueueStateEvent(UnityEngine.InputSystem.Keyboard.current, new UnityEngine.InputSystem.LowLevel.KeyboardState(UnityEngine.InputSystem.Key.E)); yield return new WaitForSeconds(0.08f);
                UnityEngine.InputSystem.InputSystem.QueueStateEvent(UnityEngine.InputSystem.Keyboard.current, new UnityEngine.InputSystem.LowLevel.KeyboardState()); end = Time.realtimeSinceStartup + 6f;
                while (!k.Hud.MenuOpen && Time.realtimeSinceStartup < end) yield return null;
                yield return new WaitForSeconds(0.3f); if (!k.Hud.MenuOpen) { Say(false, "(new) " + d.title + ", " + t.thing + ": E opens no page" + (Folk.Here != null && Folk.Here.Spoke.Length > 0 ? "; it says: " + Folk.Here.Spoke : "")); continue; }
                int all = 0, bare = 0; foreach (var b in FindObjectsByType<UnityEngine.UI.Button>(FindObjectsSortMode.None)) { bool words = false; foreach (var s in b.GetComponentsInChildren<UnityEngine.UI.Text>()) words |= s.text.Trim().Length > 0; all++; if (!words) bare++; }
                Say(bare == 0, "(new) " + d.title + ", " + t.thing + ": its page opens, " + all + " buttons" + (bare > 0 ? ", " + bare + " WITHOUT A WORD" : "")); if (++n <= 6) yield return Shot(d.title.Split(' ')[0] + "-" + at + "-page-" + t.thing);
                if (presses) yield return Press(d, at, word, t.thing, mine, w.transform.position, turn);
                k.Hud.CloseAll(); yield return new WaitForSeconds(0.2f);
            }
            w.Teleport(stood, yaw); yield return new WaitForSeconds(0.5f);
        }

        // ---- -press: every open button of a page, clicked in the window

        static readonly bool presses = System.Array.IndexOf(System.Environment.GetCommandLineArgs(), "-press") >= 0; readonly List<string> pressed = new List<string>(); readonly HashSet<string> shown = Before(); readonly List<string> through = new List<string>();
        // -pressafter <file>: what an earlier round has clicked and carried through is not clicked again, so that a second round has room for the orders left over.
        static HashSet<string> Before() { var args = System.Environment.GetCommandLineArgs(); int i = System.Array.IndexOf(args, "-pressafter"); return i >= 0 && i + 1 < args.Length ? new HashSet<string>(File.ReadAllLines(args[i + 1])) : new HashSet<string>(); }

        static string Words(UnityEngine.UI.Button b) { var all = new List<string>(); foreach (var s in b.GetComponentsInChildren<UnityEngine.UI.Text>()) if (s.text.Trim().Length > 0) all.Add(s.text.Trim()); return string.Join(" ", all).Replace('\n', ' '); }
        List<UnityEngine.UI.Button> Buttons() { var all = new List<UnityEngine.UI.Button>(); foreach (var b in k.Hud.Root.GetComponentsInChildren<UnityEngine.UI.Button>()) if (Words(b).Length > 0) all.Add(b); return all; }
        /// <summary>What stands on the page that is open: its words, then its buttons in brackets. Those of the screen behind it are left out.</summary>
        string Page()
        {
            var all = Buttons(); if (all.Count == 0) return ""; var top = all[all.Count - 1].transform; while (top.parent != null && top.parent != k.Hud.Root.transform) top = top.parent;
            var words = new List<string>(); foreach (var s in top.GetComponentsInChildren<UnityEngine.UI.Text>()) if (s.text.Trim().Length > 0 && s.GetComponentInParent<UnityEngine.UI.Button>() == null) words.Add(s.text.Trim().Replace('\n', ' '));
            var on = new List<string>(); foreach (var b in all) on.Add(Words(b) + (b.interactable ? "" : " -")); return string.Join(" | ", words) + " [" + string.Join("; ", on) + "]";
        }

        /// <summary>Up again from a seat that a button sat them down on, as one who walks on.</summary>
        IEnumerator Up() { if (!Rest.Seated && !Acts.Working) yield break; w.steerTo = w.transform.position - w.transform.forward * 4f; float end = Time.realtimeSinceStartup + 6f; while ((Rest.Seated || Acts.Working) && Time.realtimeSinceStartup < end) yield return null; w.steerTo = null; }

        /// <summary>A deed that is cheap to carry through: how the first button begins, then the words the next ones begin with; "*" is the first open one that does not lead back.</summary>
        static readonly string[][] deeds =
        {
            new[] { "Ask for a bed", "Sleep here" }, new[] { "Buy herbs", "*", "Buy 1 for" }, new[] { "Buy pills", "*", "Buy 1 for" }, new[] { "Sell herbs", "*", "Sell 1 for" }, new[] { "See the tools", "*", "Buy 1 for" }, new[] { "See what hangs on the wall", "*", "Buy 1 for" },
            new[] { "Ask what is for sale", "See what is on the shelves", "*", "Buy 1 for" }, new[] { "Trade with them", "See what is on the shelves", "*", "Buy 1 for" }, new[] { "Have medicine made up", "*", "Order" }, new[] { "Have something", "*", "Order" }, new[] { "Have a ", "*", "Order" }, new[] { "Have ink", "*", "Order" },
            new[] { "Have your own leaves", "*", "Order" }, new[] { "Have pills", "*", "Order" }, new[] { "Have feed", "*", "Order" }, new[] { "Have paper", "*", "Order" }, new[] { "Give the smith an order", "*", "Order" }, new[] { "Ask for something from the vats", "*", "Order" },
            new[] { "Bring ", "Hand it over" }, new[] { "Fill the bins", "Hand it over" }, new[] { "Ask what there is", "*" }, new[] { "Ask what the kitchen has", "*", "*" }, new[] { "Hire the furnace", "Hire it" }, new[] { "Ask for a permit", "*", "Borrow it" }, new[] { "Put something in the sale", "*", "*" },
            new[] { "Ask about a room", "*", "*" }, new[] { "Ask what the town wants done", "*", "Take" }, new[] { "Weigh out the day", "*" }, new[] { "Lend a hand", "*" }, new[] { "Count them with the guard", "*" }, new[] { "Work the bellows", "*" }, new[] { "Ask what they would lend you", "*", "Borrow it" }, new[] { "Borrow ", "*", "Borrow it" },
            new[] { "The shelf of", "*", "*" }, new[] { "Take one down", "*", "*", "*" }, new[] { "Look what may be read", "*", "*" }, new[] { "Go along the three floors", "*", "*", "*" }, new[] { "Look up ", "*" }, new[] { "The cat of the barn", "*" }, new[] { "Draw a slip" }, new[] { "Try a practice paper", "*" }, new[] { "Ask about the craft unions", "*", "*" }, new[] { "Ask for a blessing", "Ask for it" },
        };
        static bool Leads(string q) { return !(q == "Close" || q == "Walk on" || q.StartsWith("Back", System.StringComparison.Ordinal) || q.StartsWith("More (", System.StringComparison.Ordinal) || q.StartsWith("Other goods", System.StringComparison.Ordinal) || q.StartsWith("See the rest", System.StringComparison.Ordinal)); }

        // What a click can change in the save: stones, goods, the body, who is known, what is ordered, lent and read. Asked for off the main thread, for the engine may be at work.
        IEnumerator State(System.Action<Dictionary<string, string>> then) { return StateOf(k, then); }
        internal static IEnumerator StateOf(SaveKeeper k, System.Action<Dictionary<string, string>> then)
        {
            var ask = System.Threading.Tasks.Task.Run(() => AscendantDao.Crossplay.JsonValue.Parse(k.Engine.Row(""))); float end = Time.realtimeSinceStartup + 30f; while (!ask.IsCompleted && Time.realtimeSinceStartup < end) yield return null;
            var all = new Dictionary<string, string>(); if (ask.Status == System.Threading.Tasks.TaskStatus.RanToCompletion)
            {
                var s = ask.Result; Flatten(all, "stones", s["spiritStones"]); Flatten(all, "bag", s["bank"]); Flatten(all, "known", s["known"]); Flatten(all, "buffs", s["buffs"]); Flatten(all, "kept", s["kept"]);
                if (s["player"] != null) Flatten(all, "karma", s["player"]["karma"]); var sec = s["time"] != null && s["time"]["worldSec"] != null ? s["time"]["worldSec"].AsNumber() : null; if (sec != null) all["hours of the world"] = System.Math.Floor(sec.Value / 3600.0).ToString(CultureInfo.InvariantCulture);
            }
            then(all);
        }
        static void Flatten(Dictionary<string, string> all, string head, AscendantDao.Crossplay.JsonValue v)
        {
            if (v == null) return; if (v.IsObject) { foreach (string one in v.Keys) Flatten(all, head + "." + one, v[one]); return; }
            if (v.IsArray) { int i = 0; foreach (var one in v.Items) Flatten(all, head + "#" + i++, one); return; }
            all[head] = v.AsNumber() != null ? v.AsNumber().Value.ToString("0.##", CultureInfo.InvariantCulture) : v.AsString() ?? "yes";
        }
        /// <summary>What is different, in words, or "". The hours go by of themselves, so one of them is nothing.</summary>
        internal static string Changed(Dictionary<string, string> a, Dictionary<string, string> b)
        {
            if (a.Count == 0 || b.Count == 0) return ""; var said = new List<string>(); var names = new SortedSet<string>(a.Keys, System.StringComparer.Ordinal); names.UnionWith(b.Keys);
            foreach (string one in names)
            {
                string was, now; if (!a.TryGetValue(one, out was)) was = "nothing"; if (!b.TryGetValue(one, out now)) now = "nothing"; if (was == now) continue;
                if (one == "hours of the world") { double x, y; if (double.TryParse(was, NumberStyles.Any, CultureInfo.InvariantCulture, out x) && double.TryParse(now, NumberStyles.Any, CultureInfo.InvariantCulture, out y) && y - x < 2) continue; }
                said.Add(one + " " + was + " to " + now);
            }
            return said.Count <= 10 ? string.Join(", ", said) : string.Join(", ", said.GetRange(0, 10)) + " and " + (said.Count - 10) + " more";
        }

        string spokenNow = ""; bool cameNow;
        /// <summary>One click in the window, once the page takes one (Folk.Listens), and a wait for what comes of it: another page, a line, or the page gone.</summary>
        IEnumerator Click(UnityEngine.UI.Button one)
        {
            float end = Time.realtimeSinceStartup + 4f; while (Folk.Here != null && !Folk.Here.Listens && Time.realtimeSinceStartup < end) yield return null;
            string first = Page(), spoke = Folk.Here != null ? Folk.Here.Spoke : ""; one.onClick.Invoke(); end = Time.realtimeSinceStartup + 6f; yield return new WaitForSeconds(0.2f);
            while (k.Hud.MenuOpen && Page() == first && (Folk.Here == null || Folk.Here.Spoke == spoke) && Time.realtimeSinceStartup < end) yield return null; yield return new WaitForSeconds(0.4f);
            string now = k.Hud.MenuOpen ? Page() : "", line = Folk.Here != null && Folk.Here.Spoke != spoke ? Folk.Here.Spoke : ""; cameNow = now != first || line.Length > 0;
            spokenNow = (now.Length == 0 ? "no page" : now == first ? "the same page" : now) + (line.Length > 0 ? "; it says: " + line : "");
        }

        /// <summary>At a bench: the first thing that can be made there is begun, and waited for a minute.</summary>
        IEnumerator Craft(string head)
        {
            var list = k.Engine.Panel; if (!k.Hud.MenuOpen || list == null || list["recipes"] == null || !list["recipes"].IsArray) yield break; string recipe = null; var live = list["live"];
            foreach (var r in list["recipes"].Items) { string can = Hunts.S(live, Hunts.S(r, "id")); if (Hunts.B(r, "open") && (can.StartsWith("Enough for", System.StringComparison.Ordinal) || can.StartsWith("One every", System.StringComparison.Ordinal))) { recipe = Hunts.S(r, "id"); break; } }
            UnityEngine.UI.Button row = null, go = null; if (recipe != null) foreach (var b in k.Hud.Root.GetComponentsInChildren<UnityEngine.UI.Button>()) if (b.name == recipe && b.interactable) row = b;
            if (row == null) { pressed.Add("LEFT " + head + " > the bench: nothing there can be made with what they carry"); yield break; }
            Dictionary<string, string> was = null, now = null; yield return State(v => was = v); row.onClick.Invoke(); float end = Time.realtimeSinceStartup + 6f;
            while (go == null && Time.realtimeSinceStartup < end) { foreach (var b in k.Hud.Root.GetComponentsInChildren<UnityEngine.UI.Button>()) if (b.name == "go" && b.interactable) go = b; yield return null; }
            if (go == null) { pressed.Add("LEFT " + head + " > " + recipe + ": no button to begin"); yield break; }
            yield return new WaitForSeconds(0.5f); go.onClick.Invoke(); end = Time.realtimeSinceStartup + 60f; string diff = ""; bool worked = false;
            while (diff.Length == 0 && Time.realtimeSinceStartup < end) { yield return new WaitForSeconds(3f); worked |= Acts.Working; yield return State(v => now = v); diff = Changed(was, now); }
            pressed.Add((diff.Length > 0 ? "DONE " : worked ? "BEGUN " : "NOTHING ") + head + " > " + recipe + " > begin: " + (diff.Length > 0 ? diff : worked ? "at work for a minute, nothing finished in it" : "no work and nothing changed in a minute"));
            if (diff.Length == 0 && !worked) Say(false, "(new) " + head + ": the bench does not begin");
        }

        IEnumerator Press(Doorway d, int at, string word, string thing, string mine, Vector3 stand, float turn)
        {
            var names = new List<string>(); foreach (var b in Buttons())
            {
                string q = Words(b); if (!Leads(q)) continue; if (!b.interactable) { if (shown.Add(word + "/" + thing + "/shut/" + q)) pressed.Add("SHUT " + d.title + ", " + thing + " [" + q + "]"); continue; }
                if (!names.Contains(q) && shown.Add(word + "/" + thing + "/" + q.Split('(')[0])) names.Add(q); // once for a kind of house
            }
            bool fresh = true; int n = 0;
            foreach (string name in names)
            {
                string head = d.title + ", " + thing + " [" + name + "]"; n++; int before = pressed.Count;
                if (!fresh)
                {
                    // Opened anew for each, by the key, where it was opened the first time.
                    k.Hud.CloseAll(); yield return new WaitForSeconds(0.2f); yield return Up(); w.Teleport(stand, turn); w.enabled = true; float until = Time.realtimeSinceStartup + 6f;
                    while (!(Folk.Here != null && Folk.Here.Says && Folk.Here.Near_.Contains(mine)) && Time.realtimeSinceStartup < until) yield return null;
                    UnityEngine.InputSystem.InputSystem.QueueStateEvent(UnityEngine.InputSystem.Keyboard.current, new UnityEngine.InputSystem.LowLevel.KeyboardState(UnityEngine.InputSystem.Key.E)); yield return new WaitForSeconds(0.08f);
                    UnityEngine.InputSystem.InputSystem.QueueStateEvent(UnityEngine.InputSystem.Keyboard.current, new UnityEngine.InputSystem.LowLevel.KeyboardState()); until = Time.realtimeSinceStartup + 6f; while (!k.Hud.MenuOpen && Time.realtimeSinceStartup < until) yield return null;
                    yield return new WaitForSeconds(0.3f); if (!k.Hud.MenuOpen) { Say(false, "(new) " + head + ": the page does not open again"); pressed.Add("LEFT " + head + ": the page does not open again"); continue; }
                }
                // What stands in brackets under a button may change by what was clicked before it (how many are left for today), so it is found by the words before them too.
                UnityEngine.UI.Button one = null; foreach (var b in Buttons()) if (b.interactable && Words(b).Split('(')[0] == name.Split('(')[0]) { one = b; if (Words(b) == name) break; }
                if (one == null) { pressed.Add("LEFT " + head + ": not there, or shut, after the ones before it"); fresh = false; continue; }
                fresh = false; Dictionary<string, string> was = null, now = null; yield return State(v => was = v); yield return Click(one);
                pressed.Add((cameNow ? "PRESSED " : "NOTHING ") + head + ": " + spokenNow); if (!cameNow) Say(false, "(new) " + head + ": nothing comes of the click in six seconds");
                yield return Shot(d.title.Split(' ')[0] + "-" + at + "-press-" + thing + "-" + n); yield return Craft(head);
                string[] deed = null; foreach (var x in deeds) if (deed == null && name.StartsWith(x[0], System.StringComparison.Ordinal)) deed = x; string way = head, stop = "";
                for (int i = 1; deed != null && i < deed.Length && cameNow; i++)
                {
                    UnityEngine.UI.Button next = null; string shut = ""; foreach (var b in Buttons()) { string q = Words(b); if (next != null || !Leads(q) || deed[i] != "*" && !q.StartsWith(deed[i], System.StringComparison.Ordinal)) continue; if (b.interactable) next = b; else if (shut.Length == 0) shut = q; }
                    if (next == null) { stop = deed[i] + (shut.Length > 0 ? " is shut: " + shut : " is not on the page"); break; }
                    way += " > " + Words(next); yield return Click(next); if (!cameNow) { stop = "nothing comes of the last click"; Say(false, "(new) " + way + ": nothing comes of the click in six seconds"); }
                }
                if (deed != null || k.Hud.MenuOpen == false) { yield return new WaitForSeconds(1.5f); float slept = Time.realtimeSinceStartup + 60f; while ((Curtain.Closing || k.rig.Holding) && Time.realtimeSinceStartup < slept) yield return null; yield return State(v => now = v); string diff = Changed(was, now); pressed.Add((stop.Length > 0 ? "LEFT " : diff.Length > 0 ? "DONE " : "READ ") + way + ": " + (stop.Length > 0 ? stop + "; " : "") + spokenNow + " || " + (diff.Length > 0 ? diff : "nothing in the save changed")); if (deed != null && deed.Length > 1) yield return Shot(d.title.Split(' ')[0] + "-" + at + "-deed-" + thing + "-" + n); }
                if (!pressed.Skip(before).Any(x => x.StartsWith("LEFT", System.StringComparison.Ordinal) || x.StartsWith("NOTHING", System.StringComparison.Ordinal)) && cameNow) through.Add(word + "/" + thing + "/" + name.Split('(')[0]);
                File.WriteAllLines(Path.Combine(dir, "savecheck-rooms-press.txt"), pressed); File.WriteAllLines(Path.Combine(dir, "savecheck-rooms-press-through.txt"), through);
            }
            k.Hud.CloseAll(); yield return Up(); w.enabled = true;
        }

        readonly List<string> frames = new List<string>(); int turnsMet, taken;

        /// <summary>Whether the way bends by 30 degrees or more at that point of it. Ways have points twice and points close together: those are passed over.</summary>
        static bool Bends(Vector3[] way, int i)
        {
            int a = i - 1, b = i + 1; while (a >= 0 && Flat(way[a] - way[i]) < 0.3f) a--; while (b < way.Length && Flat(way[b] - way[i]) < 0.3f) b++; if (a < 0 || b >= way.Length) return false;
            Vector3 into = way[i] - way[a], on = way[b] - way[i]; into.y = on.y = 0f; return Vector3.Angle(into, on) >= 30f && (i == 0 || Flat(way[i] - way[i - 1]) >= 0.3f);
        }

        /// <summary>
        /// `-burst`: the pictures at the turns of the way in. Every frame counts as 1/60 s however long its picture took to write, so the walk and the view go as they do without.
        /// What is written down is read at the end of the very frame that is in the picture.
        /// </summary>
        IEnumerator Burst(string name, Vector3[] way)
        {
            var end = new WaitForEndOfFrame(); var skins = w.GetComponentsInChildren<SkinnedMeshRenderer>(); int next = 0, wait = 0, n = 0; float turn = -1f;
            while (true)
            {
                yield return null;
                if (next < way.Length)
                {
                    float eta = (Flat(w.transform.position - way[next]) - 0.15f) / w.walkSpeed; // Go counts it as reached 0.15 m before it
                    if (!Bends(way, next)) next++; else if (eta <= 0.3f) { next++; turn = Time.time + Mathf.Max(0f, eta); turnsMet++; n = wait = 0; }
                }
                if (turn < 0f || Time.time > turn + 0.9f || wait-- > 0) continue;
                wait = 4; float at = Time.time - turn; string file = "room-" + name + "-turn" + turnsMet + "-" + (n++).ToString("00") + ".png"; ScreenCapture.CaptureScreenshot(Path.Combine(dir, file)); taken++;
                yield return end;
                var f = k.rig.follow; bool drawn = false; foreach (var s in skins) drawn |= s != null && s.enabled && s.gameObject.activeInHierarchy && !s.forceRenderingOff;
                frames.Add(file + "  " + at.ToString("+0.00;-0.00", CultureInfo.InvariantCulture) + " s from the turn, camera " + Vector3.Distance(f.transform.position, w.transform.position + Vector3.up * 1.5f).ToString("0.00", CultureInfo.InvariantCulture) + " m from the head, "
                    + (drawn ? "drawn" : "NOT DRAWN") + ", looks past a jamb by " + N(f.Rounded) + " and down by " + N(f.Stooped) + " degrees, they stand at " + Within(w.transform.position));
            }
        }

        Doorway burstIn; string Within(Vector3 at) { return burstIn != null ? burstIn.transform.InverseTransformPoint(at).ToString("0.00") : at.ToString("0.0"); }

        IEnumerator Shot(string name) { if (shots) { yield return new WaitForSeconds(0.8f); ScreenCapture.CaptureScreenshot(Path.Combine(dir, "room-" + name + ".png")); yield return new WaitForSeconds(0.4f); } }

        Vector3 Street(Doorway d, float out_)
        {
            var p = d.DoorAt + d.Outward * out_; RaycastHit h;
            return Physics.Raycast(p + Vector3.up * 1.6f, Vector3.down, out h, 5f, FollowCamera.Solid, QueryTriggerInteraction.Ignore) ? h.point + Vector3.up * 0.06f : p;
        }

        float Out(Doorway d) { return d.Great ? d.Front.ways[0].step : d.kind == Doorway.Kind.Shop ? 2.2f : d.kind == Doorway.Kind.Teahouse || d.kind == Doorway.Kind.Inn ? (d.kind == Doorway.Kind.Inn ? 5.6f : 3.2f) * d.transform.localScale.z : 1.9f; }

        /// <summary>How far before a door a ride straight to it begins: 5.5 m, or nearer where a yard wall stands between, for nobody rides through that. The beast starts there and its rider 1.5 m beside it.</summary>
        float Ridden(Doorway d)
        {
            foreach (float far in new[] { 5.5f, 4.5f, 3.5f })
            {
                var from = Street(d, far) + Vector3.up * 1.3f; var beside = from + d.transform.right * 1.5f; var to = d.DoorAt + d.Outward * 1.2f; to.y = from.y;
                if (!Physics.CheckSphere(from, 0.75f, FollowCamera.Solid, QueryTriggerInteraction.Ignore) && !Physics.CheckSphere(beside, 0.75f, FollowCamera.Solid, QueryTriggerInteraction.Ignore) && !Barred(from, to) && !Barred(beside, to)) return far;
            }
            return 5.5f; // nowhere clear: tried as before, and it says what it meets
        }
        static bool Barred(Vector3 a, Vector3 b) { return Physics.SphereCast(a, 0.7f, (b - a).normalized, out _, Vector3.Distance(a, b), FollowCamera.Solid, QueryTriggerInteraction.Ignore); }

        /// <summary>A building of the round: its tile goes when one is far off, and its door with it.</summary>
        sealed class Stop { public string title, room; public bool great; public Doorway.Kind kind; public Vector3 at; public float yaw; }
        static Stop StopOf(Doorway d) { return new Stop { title = d.title, room = d.room, great = d.Great, kind = d.kind, at = d.DoorAt + d.Outward * 4f, yaw = Quaternion.LookRotation(-d.Outward).eulerAngles.y }; }
        static Doorway Find(Stop s) { return Doorway.All.Find(d => d != null && d.title == s.title); }

        /// <summary>The door of a building, its tile brought in first where one has come from far off; null when it never came.</summary>
        IEnumerator To(Stop s, System.Action<Doorway> found)
        {
            if (Find(s) == null || Flat(w.transform.position - s.at) > 250f)
            {
                k.rig.Return(new List<Rig.Footing> { new Rig.Footing { at = s.at, facing = s.yaw } });
                yield return null; float until = Time.realtimeSinceStartup + 60f; while ((k.rig.Holding || Find(s) == null) && Time.realtimeSinceStartup < until) yield return null;
                yield return new WaitForSeconds(1f); w.enabled = true;
            }
            var d = Find(s); found(d); if (d != null) yield return Up(d);
        }

        /// <summary>Every flight of stairs inside a great building, in all its wings, walked up and down again. One is set down at each flight's
        /// foot: that the rooms between them can be walked through is for "Check the insides".</summary>
        IEnumerator Flights(Doorway d, System.Action<int, string> done)
        {
            int walked = 0; string wrong = null;
            foreach (var c in d.transform.parent.GetComponentsInChildren<MeshCollider>())
            {
                if (wrong != null) break; if (!c.name.Contains("_RAMP") || !d.Under(c.bounds.center)) continue;
                // Which way it climbs: its height near each end, both ways across it.
                var b = c.sharedMesh.bounds; var t = c.transform; Vector3 foot = Vector3.zero, head = Vector3.zero; float most = 0.2f;
                foreach (var along in new[] { new Vector3(b.extents.x - 0.05f, 0, 0), new Vector3(0, 0, b.extents.z - 0.05f) })
                {
                    Vector3 p = t.TransformPoint(b.center + along), q = t.TransformPoint(b.center - along); RaycastHit hp, hq; float over = c.bounds.max.y + 1f;
                    if (!c.Raycast(new Ray(new Vector3(p.x, over, p.z), Vector3.down), out hp, 60f) || !c.Raycast(new Ray(new Vector3(q.x, over, q.z), Vector3.down), out hq, 60f)) continue;
                    float rise = Mathf.Abs(hp.point.y - hq.point.y); if (rise <= most) continue; most = rise; bool up = hp.point.y > hq.point.y; foot = up ? hq.point : hp.point; head = up ? hp.point : hq.point;
                }
                if (most <= 0.2f) { wrong = "a slope at " + d.transform.InverseTransformPoint(c.bounds.center).ToString("0.0") + " climbs nowhere"; break; }
                var on = head - foot; on.y = 0; on = on.normalized * 0.4f; string name = "the flight at " + d.transform.InverseTransformPoint(foot).ToString("0.0");
                w.Teleport(foot - on + Vector3.up * 0.1f, Quaternion.LookRotation(on).eulerAngles.y); k.rig.follow.yaw = Quaternion.LookRotation(on).eulerAngles.y; yield return new WaitForSeconds(0.5f);
                float tight = hid; int lost = k.rig.follow.Vanished; bool above = false; if (Route.Flag("-stairshots")) StartCoroutine(OnStairs("stair" + walked + "-up", () => above));
                yield return Go(head + on, 20f); above = true; string told = "up " + N(hid - tight) + " s too near, gone " + (k.rig.follow.Vanished - lost) + " times"; tight = hid; lost = k.rig.follow.Vanished; if (w.transform.position.y < head.y - 0.4f) { wrong = "did not get up " + name + " (" + N(w.transform.position.y - foot.y) + " of " + N(most) + " m), against " + Near(); break; }
                bool below = false; if (Route.Flag("-stairshots")) StartCoroutine(OnStairs("stair" + walked + "-down", () => below));
                yield return Go(foot - on, 20f); below = true; if (Route.Flag("-stairshots")) said.Add("LOOK stairs: " + d.title + ", " + name + ", " + N(most) + " m high: " + told + "; down " + N(hid - tight) + " s, gone " + (k.rig.follow.Vanished - lost)); if (w.transform.position.y > foot.y + 0.5f) { wrong = "did not get down " + name + ", against " + Near(); break; }
                walked++;
            }
            done(walked, wrong);
        }

        /// <summary>`-stairshots`: two pictures a second while a flight is walked, and for each how near the camera is to their head.</summary>
        IEnumerator OnStairs(string name, System.Func<bool> over)
        {
            for (int i = 0; !over() && i < 24; i++) { var f = k.rig.follow; said.Add("LOOK " + name + "-" + i.ToString("00") + ": camera " + Vector3.Distance(f.transform.position, w.transform.position + Vector3.up * 1.6f).ToString("0.00") + " m, " + N(w.transform.position.y) + " m high"); ScreenCapture.CaptureScreenshot(Path.Combine(dir, "room-" + name + "-" + i.ToString("00") + ".png")); yield return new WaitForSeconds(0.5f); }
        }

        IEnumerator Up(Doorway d)
        {
            k.rig.follow.yaw = Quaternion.LookRotation(-d.Outward).eulerAngles.y; w.Teleport(Street(d, Out(d)), k.rig.follow.yaw);
            float until = Time.time + 15f; while (!d.Ready && Time.time < until) yield return null;
            yield return new WaitForSeconds(1.2f);
        }

        /// <summary>The side of a street with the most doors along 80 m of it, from one end to the other.</summary>
        static List<Doorway> Row(List<Doorway> all)
        {
            var row = new List<Doorway>();
            foreach (var d in all)
            {
                var beside = all.FindAll(o => Vector3.Dot(o.transform.forward, d.transform.forward) > 0.99f && Mathf.Abs(Vector3.Dot(o.DoorAt - d.DoorAt, d.transform.forward)) < 1.5f && Flat(o.DoorAt - d.DoorAt) < 40f);
                if (beside.Count > row.Count) row = beside;
            }
            var along = row[0].transform.right; row.Sort((a, b) => Vector3.Dot(a.DoorAt, along).CompareTo(Vector3.Dot(b.DoorAt, along)));
            return row;
        }

        /// <summary>`-past`: along a row of shops close before their fronts, under one awning after another, there and back: how often the view comes down. To be read beside the same with `-lateview`.</summary>
        IEnumerator Past(List<Doorway> all)
        {
            var row = Row(all); var f = k.rig.follow; w.Teleport(Street(row[0], 1f), 0f); yield return new WaitForSeconds(6f); w.steerRun = false; nearest = 99f; hid = looked = 0f; int gone = f.Vanished;
            for (int leg = 0; leg < 2; leg++)
            {
                int dips = 0; float most = 0f; bool down = false; string stuck = "";
                for (int n = 0; n < row.Count; n++)
                {
                    var to = Street(row[leg == 0 ? n : row.Count - 1 - n], 1f); float until = Time.time + 15f;
                    while (Time.time < until && Flat(w.transform.position - to) > 0.6f)
                    {
                        var d = to - w.transform.position; d.y = 0f; w.steerTo = w.transform.position + d.normalized * (d.magnitude + 0.45f); f.yaw = Mathf.MoveTowardsAngle(f.yaw, Quaternion.LookRotation(d).eulerAngles.y, 160f * Time.deltaTime);
                        yield return null; float low = f.Stooped; most = Mathf.Max(most, low); if (!down && low > 2f) { down = true; dips++; } else if (low < 0.5f) down = false;
                    }
                    if (Flat(w.transform.position - to) > 0.6f) { stuck += " " + row[leg == 0 ? n : row.Count - 1 - n].title + ";"; w.Teleport(to, f.yaw); yield return new WaitForSeconds(0.5f); }
                }
                said.Add("LOOK " + (leg == 0 ? "past " : "and back past ") + row.Count + " shops, " + row[0].title + " to " + row[row.Count - 1].title + ": the view came down " + dips + " times, " + N(most) + " degrees at the most" + (stuck == "" ? "" : "; something stood in the way before" + stuck));
            }
            w.steerTo = null; said.Add("LOOK both ways: nearest " + N(nearest) + " m, too near for " + N(hid) + " of " + N(looked) + " s, gone from the picture " + (f.Vanished - gone) + " times"); if (row.Count < 3) Say(false, "a row of " + row.Count + " is no row");
        }

        /// <summary>
        /// `-lookcost`: what it costs that the view looks for room at every picture in a house (FollowCamera.Round). Only that one thing is switched (`seldom`), and the first way is
        /// measured again, for the machine's own drift. A frame that waits for the graphics card hides what the processor does, so one look is timed by itself as well.
        /// </summary>
        IEnumerator LookCost(List<Doorway> all)
        {
            var f = k.rig.follow; var here = w.transform.position; var homes = all.FindAll(o => !o.Great); homes.Sort((a, b) => Flat(a.DoorAt - here).CompareTo(Flat(b.DoorAt - here)));
            if (homes.Count == 0) { Say(false, "lookcost: no such house came in"); yield break; }
            Doorway d = null; yield return To(StopOf(homes[0]), o => d = o); if (d == null || !d.Ready) { Say(false, "lookcost: " + homes[0].title + ": its room never came"); yield break; }
            // The longest way in, as on the round: in a house with side rooms its last two points lie before and behind the doorway between them.
            Vector3[] way = null; foreach (var p in d.Plan.places) if (p.at.y < d.door.y + 1f && p.act != "sleep" && p.way.Length > 1 && (way == null || p.way.Length > way.Length)) way = p.way;
            if (way == null) { Say(false, "lookcost: " + d.title + ": no way in"); yield break; }
            for (int i = 0; i < way.Length; i++)
            {
                yield return Go(d.transform.TransformPoint(i < way.Length - 1 ? way[i] : (way[i - 1] + way[i]) * 0.5f));
                if (!there) { Say(false, "lookcost: " + d.title + ": stopped on the way in, against " + Near()); yield break; }
            }
            yield return new WaitForSeconds(1.5f); if (!d.Occupied || !f.indoors) { Say(false, "lookcost: " + d.title + ": the camera does not know it is indoors"); yield break; }
            bool calm = f.calm, hands = f.handsOff; int cap = Application.targetFrameRate, sync = QualitySettings.vSyncCount; f.calm = false; f.handsOff = true; f.autoTurn = 72f; // round in five seconds
            Application.targetFrameRate = -1; QualitySettings.vSyncCount = 0; enabled = false; // this check's own looks (LateUpdate) are not to be measured
            float[] middle = new float[3], average = new float[3], late = new float[3]; var ms = new List<float>(60000);
            for (int i = 0; i < 3; i++)
            {
                f.seldom = i == 1; ms.Clear(); System.GC.Collect(); yield return new WaitForSeconds(2f);
                float end = Time.realtimeSinceStartup + 20f, sum = 0f; while (Time.realtimeSinceStartup < end) { yield return null; float m = Time.unscaledDeltaTime * 1000f; ms.Add(m); sum += m; }
                average[i] = sum / ms.Count; ms.Sort(); middle[i] = ms[ms.Count / 2]; late[i] = ms[ms.Count * 99 / 100];
            }
            f.seldom = false; var roomy = new List<float>(20000); var tight = new List<float>(20000); float until = Time.realtimeSinceStartup + 10f;
            while (Time.realtimeSinceStartup < until) { yield return null; bool near; float m = OneLook(f, out near); (near ? tight : roomy).Add(m); }
            f.autoTurn = 0f; f.calm = calm; f.handsOff = hands; Application.targetFrameRate = cap; QualitySettings.vSyncCount = sync; enabled = true; roomy.Sort(); tight.Sort();
            said.Add("TIME " + d.title + ", " + Mathf.Abs(d.transform.lossyScale.x).ToString("0.00", CultureInfo.InvariantCulture) + " as wide as drawn, standing at " + d.transform.InverseTransformPoint(w.transform.position).ToString("0.00") + " and turning: "
                + string.Format(CultureInfo.InvariantCulture, "middle frame {0:0.000} ms with a look at every picture, {1:0.000} ms with one each 0.06 s, {2:0.000} ms at every picture again; average {3:0.000}, {4:0.000}, {5:0.000}; 99th {6:0.00}, {7:0.00}, {8:0.00}", middle[0], middle[1], middle[2], average[0], average[1], average[2], late[0], late[1], late[2])
                + string.Format(CultureInfo.InvariantCulture, "; so it costs {0:0.000} ms by the middle and {1:0.000} by the average, and the same way twice differs by {2:0.000} and {3:0.000}", (middle[0] + middle[2]) / 2f - middle[1], (average[0] + average[2]) / 2f - average[1], Mathf.Abs(middle[0] - middle[2]), Mathf.Abs(average[0] - average[2]))
                + string.Format(CultureInfo.InvariantCulture, "; one look by itself: {0} ms with room behind, {1} ms where it is tight (in {2} of 100 pictures)", Usual(roomy), Usual(tight), 100 * tight.Count / Mathf.Max(1, tight.Count + roomy.Count)));
            if (tight.Count == 0) said.Add("LOOK lookcost: the view was never tight there, so the dear part of a look was not in those frames");
            if (Route.Flag("-lateview") || Route.Flag("-straight")) Say(false, "lookcost: with -lateview or -straight all three are the same way");
        }

        static string Usual(List<float> sorted) { return sorted.Count == 0 ? "none" : string.Format(CultureInfo.InvariantCulture, "{0:0.0000} (99th {1:0.0000})", sorted[sorted.Count / 2], sorted[sorted.Count * 99 / 100]); }

        /// <summary>The look of FollowCamera.Round, step for step, from where the view is now: how long it takes, ms, and whether it was tight and had to try the sides.</summary>
        float OneLook(FollowCamera f, out bool near)
        {
            const float TooNear = 1.3f; var at = w.transform; var focus = at.position + Vector3.up * f.height; float tilt = Mathf.DeltaAngle(0f, f.transform.eulerAngles.x), dist = Mathf.Min(f.distance, 3.4f);
            long began = System.Diagnostics.Stopwatch.GetTimestamp(); near = Doorway.By(at.position, true) && FollowCamera.Clear(focus, Quaternion.Euler(tilt, f.yaw, 0f) * Vector3.back, dist, at) < TooNear;
            if (near)
            {
                FollowCamera.Clear(focus, Quaternion.Euler(tilt, f.yaw, 0f) * Vector3.back, dist, at); float best = 0f; // it asks this twice
                for (int i = 1; i <= 3 && best < TooNear; i++) for (int s = -1; s <= 1; s += 2) best = Mathf.Max(best, FollowCamera.Clear(focus, Quaternion.Euler(tilt, f.yaw + s * i * 14f, 0f) * Vector3.back, dist, at));
            }
            return (float)((System.Diagnostics.Stopwatch.GetTimestamp() - began) * 1000.0 / System.Diagnostics.Stopwatch.Frequency);
        }

        /// <summary>Up and down the row of homes at a walk, looking along it and in at the doors: without rooms, as played, and with every door open.</summary>
        IEnumerator Speed(List<Doorway> all)
        {
            Application.targetFrameRate = -1; var row = Row(all);
            said.Add("along " + row.Count + " doors from " + row[0].title + " to " + row[row.Count - 1].title);
            var draws = Unity.Profiling.ProfilerRecorder.StartNew(Unity.Profiling.ProfilerCategory.Render, "Draw Calls Count"); var tris = Unity.Profiling.ProfilerRecorder.StartNew(Unity.Profiling.ProfilerCategory.Render, "Triangles Count");
            float evening = Route.Arg("-hour") != null ? float.Parse(Route.Arg("-hour"), CultureInfo.InvariantCulture) : 10f; k.clock.hour = evening;
            foreach (int force in new[] { -1, 0, 1, -1, 0, 1 })
            {
                Doorway.Force = force;
                w.Teleport(Street(row[0], 4f), 0f); yield return new WaitForSeconds(6f);
                var ms = new List<float>(); long most = 0, mostTris = 0; int open = 0, rooms = 0;
                for (int leg = 0; leg < 2; leg++)
                {
                    var to = Street(leg == 0 ? row[row.Count - 1] : row[0], 4f); float until = Time.time + 25f;
                    while (Time.time < until && Flat(w.transform.position - to) > 0.6f)
                    {
                        w.steerTo = to; k.rig.follow.yaw = Quaternion.LookRotation(to - w.transform.position).eulerAngles.y + (leg == 0 ? -1 : 1) * 40f;
                        yield return null; ms.Add(Time.unscaledDeltaTime * 1000f);
                        if (draws.Valid) most = System.Math.Max(most, draws.LastValue); if (tris.Valid) mostTris = System.Math.Max(mostTris, tris.LastValue);
                        int o = 0, n = 0; foreach (var d in Doorway.All) { if (d.Loaded) n++; if (d.Ajar > 0.5f) o++; } open = Mathf.Max(open, o); rooms = Mathf.Max(rooms, n);
                    }
                }
                w.steerTo = null; ms.Sort(); float sum = 0; foreach (var m in ms) sum += m;
                said.Add((force < 0 ? "no rooms    " : force == 0 ? "as played   " : "all open    ") + string.Format(CultureInfo.InvariantCulture, "{0} frames, average {1:0.00} ms, middle {2:0.00}, 99th {3:0.0}, longest {4:0.0} {5:0.0} ms; most {6} draws, {7:0.00} M triangles; {8} rooms in, {9} doors open", ms.Count, sum / ms.Count, ms[ms.Count / 2], ms[ms.Count * 99 / 100], ms[ms.Count - 1], ms[ms.Count - 2], most, mostTris / 1e6, rooms, open));
            }
            Doorway.Force = 0;
        }

        /// <summary>A check that tried nothing has proven nothing: every name asked for that no door has is said, and fails.</summary>
        void Unmet(string[] names, List<string> open, List<string> wings)
        {
            string land = Land.Now != null ? Land.Now.id : "no land";
            foreach (var n in names) if (!open.Exists(t => t.StartsWith(n, System.StringComparison.Ordinal))) Say(false, n + ": no door of that name came in, in " + land + (wings.Exists(t => t.StartsWith(n, System.StringComparison.Ordinal)) ? "; it is a wing of a great building: \"Check the insides\" walks those" : "; -from <east,north> starts the round elsewhere"));
            if (names.Length == 0 && open.Count == 0) Say(false, "no door at all came in, in " + land);
        }

        public IEnumerator Run(SaveKeeper keeper, string file)
        {
            k = keeper; dir = Path.GetDirectoryName(file); shots = System.Array.IndexOf(System.Environment.GetCommandLineArgs(), "-shots") >= 0;
            k.Hud.CloseAll(); QualitySettings.vSyncCount = 0; Application.targetFrameRate = 60; k.clock.running = false; k.clock.hour = 10f;
            float deck = float.NaN; /* a third number: how high, for a deck over water */ var first = new Vector2(60f, 30f); if (Route.Arg("-from") != null) { var n = Route.Arg("-from").Split(','); if (n.Length > 2) deck = float.Parse(n[2], CultureInfo.InvariantCulture); first = -new Vector2(float.Parse(n[0], CultureInfo.InvariantCulture), float.Parse(n[1], CultureInfo.InvariantCulture)); }
            k.rig.Return(new List<Rig.Footing> { new Rig.Footing { at = new Vector3(first.x, float.IsNaN(deck) ? k.rig.streamer.CoarseHeight(first.x, first.y) + 1f : deck, first.y), facing = 180f } });
            yield return null; float give = Time.realtimeSinceStartup + 60f; while (k.rig.Holding && Time.realtimeSinceStartup < give) yield return null;
            yield return new WaitForSeconds(3f);
            w = k.rig.walker; w.enabled = true;
            bool each = System.Array.IndexOf(System.Environment.GetCommandLineArgs(), "-each") >= 0;
            var all = new List<Doorway>(Doorway.All); all.Sort((a, b) => string.CompareOrdinal(a.title, b.title));
            said.Add(all.Count + " doors in"); var names = Route.Names("-only"); System.Predicate<Doorway> wanted = d => names.Length == 0 || System.Array.Exists(names, n => d.title.StartsWith(n, System.StringComparison.Ordinal)); all.RemoveAll(d => !wanted(d));
            var joined = all.FindAll(d => d.joined).ConvertAll(d => d.title); int wings = all.RemoveAll(d => d.joined); if (wings > 0) said.Add(wings + " wings of great buildings have no door of their own: \"Check the insides\" walks those");
            var open = all.ConvertAll(d => d.title); int tried = 0; // open: every door asked for that came in, with -each also those left out
            if (each) { var had = new HashSet<string>(); all.RemoveAll(d => !had.Add(d.room)); said.Add(all.Count + " kinds of room, one door of each"); }
            if (Route.Flag("-past"))
            {
                Unmet(names, open, joined); if (all.Count > 0) yield return Past(all);
                File.WriteAllText(file, string.Join("\n", said) + "\n"); Application.Quit(); yield break;
            }
            if (Route.Flag("-lookcost"))
            {
                Unmet(names, open, joined); if (all.Count > 0) yield return LookCost(all);
                File.WriteAllText(file, string.Join("\n", said) + "\n"); Application.Quit(); yield break;
            }
            if (Route.Arg("-speed") != null)
            {
                Unmet(names, open, joined); if (all.Count > 0) yield return Speed(all);
                File.WriteAllText(file, string.Join("\n", said) + "\n"); Application.Quit(); yield break;
            }
            Stop teahouse = null, house = null; var round = all.ConvertAll(StopOf); var met = new HashSet<string>(); var rooms = new HashSet<string>();
            foreach (var d in Doorway.All) met.Add(d.title); foreach (var s in round) rooms.Add(s.room);
            DayLight day = null; int moved = 0;
            for (int at = 0; at < round.Count; at++)
            {
                var stop = round[at]; if (stop.kind == Doorway.Kind.Teahouse) teahouse = stop; else if (stop.kind == Doorway.Kind.Home && !stop.great && house == null) house = stop;
                k.clock.hour = 10f; Doorway d = null; yield return To(stop, o => d = o);
                if (d == null) { Say(false, stop.title + ": its tile never came in"); continue; }
                foreach (var o in Doorway.All) if (o.joined) { if (!joined.Contains(o.title)) joined.Add(o.title); } else if (met.Add(o.title) && wanted(o)) { open.Add(o.title); if (rooms.Add(o.room) || !each) round.Add(StopOf(o)); } // of tiles that were not in at the start
                if (!d.Ready) { Say(false, d.title + ": its room never came"); continue; }
                tried++;
                string people = d.People.ToString(); k.clock.hour = 18f; yield return new WaitForSeconds(1.2f); people += ", " + d.People; k.clock.hour = 22.5f; yield return new WaitForSeconds(1.2f); people += ", " + d.People; k.clock.hour = 10f; yield return new WaitForSeconds(1.5f);
                var to = default(RoomPlan.Place); foreach (var p in d.Plan.places) if (p.at.y < d.door.y + 1f && p.way.Length > (d.Great ? 0 : 1) && p.act != "sleep" && (to.way == null || p.way.Length > to.way.Length)) to = p;
                if (to.way == null) { Say(false, d.title + ": nobody has a place there with a way to it from the door"); continue; }
                nearest = 99f; blocked = looked = hid = leafed = bent = 0f; against.Clear(); string fault = null; int blinks = k.rig.follow.Vanished;
                Coroutine burst = null; int bends = 0, before = taken;
                if (Route.Flag("-burst") && names.Length > 0)
                {
                    var way = System.Array.ConvertAll(to.way, q => d.transform.TransformPoint(q)); for (int i = 0; i < way.Length; i++) if (Bends(way, i)) bends++;
                    turnsMet = 0; burstIn = d; frames.Add(d.title); Time.captureDeltaTime = 1f / 60f; burst = StartCoroutine(Burst(d.title.Split(' ')[0] + "-" + at, way));
                }
                foreach (var q in to.way) if (fault == null) { yield return Go(d.transform.TransformPoint(q)); if (!there) { fault = "stopped on the way in, " + N(Flat(w.transform.position - d.transform.TransformPoint(q))) + " m short, at " + d.transform.InverseTransformPoint(w.transform.position).ToString("0.00") + " for " + q.ToString("0.00") + ", against " + Near(); yield return Shot(d.title.Split(' ')[0] + "-" + at + "-stopped"); } }
                yield return new WaitForSeconds(0.6f);
                if (burst != null)
                {
                    StopCoroutine(burst); Time.captureDeltaTime = 0f; File.WriteAllText(Path.Combine(dir, "savecheck-rooms-burst.txt"), string.Join("\n", frames) + "\n");
                    if (bends == 0) said.Add("LOOK burst: " + d.title + ": its way in has no turn, no pictures"); else Say(turnsMet == bends && taken > before, "burst: " + d.title + ": " + (taken - before) + " pictures at " + turnsMet + " of " + bends + " turns");
                }
                if (fault == null && !d.Occupied) fault = "not counted as inside";
                if (fault == null && Doorway.Hall != null) { float heard = Time.time + 2f; while (Time.time < heard && (Echoes.Here == null || Echoes.Here.Rings <= 0.05f)) yield return null; if (Echoes.Here == null || Echoes.Here.Rings <= 0.05f) fault = "a great hall with no echo"; }
                if (fault == null && !d.Great && Echoes.Here != null && Echoes.Here.Rings > 0.05f) fault = "it echoes in a small house";
                if (fault == null && !k.rig.follow.indoors) fault = "the camera does not know it is indoors";
                string eye = "camera nearest " + N(nearest) + " m (too near to show the cultivator for " + N(hid) + " s, gone from the picture " + (k.rig.follow.Vanished - blinks) + " times" + (against.Count > 0 ? ", against " + string.Join(", ", against) : "") + (hid > 0f ? "; the view was then down by " + N(bent) + " degrees" : "") + "), something between for " + N(blocked) + " of " + N(looked) + " s, a door leaf for " + N(leafed) + " s"; if (fault == null && leafed > 0.5f) fault = "an open door leaf hides the cultivator for " + N(leafed) + " s"; if (fault == null && hid > 0.15f) fault = "the camera is too near to show the cultivator for " + N(hid) + " s, against " + string.Join(", ", against);
                yield return Shot(d.title.Split(' ')[0] + "-" + at + "-in");
                if ((fault == null || fault.StartsWith("the camera is too near", System.StringComparison.Ordinal) || fault.StartsWith("an open door leaf", System.StringComparison.Ordinal)) && System.Array.IndexOf(System.Environment.GetCommandLineArgs(), "-pages") >= 0) yield return Pages(d, at); // what the view did on the way in says nothing of the things
                Household.Waited = 0f;
                if (shots) { k.clock.hour = 20f; yield return new WaitForSeconds(1.5f); yield return Shot(d.title.Split(' ')[0] + "-" + at + "-in-dusk"); k.clock.hour = 10f; yield return new WaitForSeconds(0.5f); }
                Collider ramp = null; foreach (var c in d.GetComponentsInChildren<MeshCollider>()) if (c.name.Contains("_RAMP") && d.Inside(c.bounds.center) && (ramp == null || c.bounds.min.y < ramp.bounds.min.y)) ramp = c; // the first stair up
                string up = "";
                if (fault == null && (shots || at < 12))
                {
                    // Evening while one stands there: nobody walks into the cultivator, nor two of them into each other.
                    // The clock's jump sends everybody at once, past whoever stands there: that is the check's doing. Let them settle, a minute at most, and then let the evening come by itself.
                    k.clock.hour = 19.7f; float near = 99f, pair = 99f, since = Time.time, still = Time.time; yield return null;
                    while (Time.time < since + 60f && Time.time < still + 4f) { yield return null; float a = 99f, c = 99f; d.Closest(w.transform.position, 1f, ref a, ref c); if (a < 99f) still = Time.time; }
                    Household.Waited = 0f; since = Time.time; k.clock.running = true; while (Time.time < since + 20f) { yield return null; d.Closest(w.transform.position, Time.time - since, ref near, ref pair); }
                    k.clock.running = false;
                    if (near < 99f || pair < 99f) Say(near > 0.8f && pair > 0.4f, "(new) " + d.title + " at 20:00: " + (near < 99f ? "the nearest came " + N(near) + " m from the cultivator" : "nobody came nearer") + (pair < 99f ? ", two on foot " + N(pair) + " m from each other" : "")); else said.Add("LOOK " + d.title + " at 20:00: nobody moved");
                    Say(Household.Waited < 1f, "(new) " + d.title + " at 20:00: nobody stands on their own seat and waits (" + N(Household.Waited) + " s)");
                    // And no lantern by the door burns its wall white.
                    var light = FindAnyObjectByType<DayLight>(); float glare = light != null ? light.Glare(d.DoorAt) : 0f; if (glare > 0f) Say(glare < 9f, "(new) " + d.title + " at 20:00: a wall gets " + N(glare) + " from a lantern, 9 is the most" + (glare < 9f ? "" : ": " + light.GlareBy));
                    k.clock.hour = 10f; yield return new WaitForSeconds(0.5f);
                }
                float early = hid; int gone = k.rig.follow.Vanished;
                if (fault == null && ramp != null)
                {
                    foreach (var p in d.Plan.places) if (p.at.y > d.door.y + 2f) { to = p; break; } // its way leads to the stair's foot
                    var b = ((MeshCollider)ramp).sharedMesh.bounds; // the model's front is +z, and stairs climb away from it
                    Vector3 foot = d.transform.TransformPoint(new Vector3(b.center.x, b.min.y, b.max.z)), head = d.transform.TransformPoint(new Vector3(b.center.x, b.max.y, b.min.z - 0.35f));
                    if (b.size.x > b.size.z) { foot = d.transform.TransformPoint(new Vector3(b.max.x + 0.3f, b.min.y, b.center.z)); head = d.transform.TransformPoint(new Vector3(b.min.x - 0.45f, b.max.y, b.center.z)); } // the inn's runs along its back wall
                    for (int i = 0; i < to.way.Length; i++) yield return Go(d.transform.TransformPoint(to.way[i]), 8f);
                    yield return Go(foot, 8f); yield return Go(head, 14f);
                    bool high = w.transform.position.y > d.DoorAt.y + 2.6f; up = high ? ", up the stair" : "";
                    if (!high) fault = "did not get up the stair (" + N(w.transform.position.y - d.DoorAt.y) + " m up)";
                    yield return Shot(d.title.Split(' ')[0] + "-" + at + "-up");
                    if (shots) { k.clock.hour = 22.5f; yield return new WaitForSeconds(0.5f); k.rig.follow.yaw += 180f; yield return new WaitForSeconds(1.5f); yield return Shot(d.title.Split(' ')[0] + "-" + at + "-up-night"); k.clock.hour = 10f; yield return new WaitForSeconds(0.5f); }
                    if (fault == null) { yield return Go(foot, 14f); if (w.transform.position.y > d.DoorAt.y + 0.6f) fault = "did not get down again"; }
                    for (int i = to.way.Length - 1; i >= 0; i--) yield return Go(d.transform.TransformPoint(to.way[i]), 8f);
                }
                else if (fault == null && d.Great)
                {
                    int flights = 0; yield return Flights(d, (n, wrong) => { flights = n; fault = wrong; }); up = flights > 0 ? ", up and down " + flights + " flights of stairs" : ", no stairs in it";
                    w.Teleport(d.transform.TransformPoint(to.way[to.way.Length - 1]) + Vector3.up * 0.1f, k.rig.follow.yaw); yield return new WaitForSeconds(0.5f);
                    for (int i = to.way.Length - 1; i >= 0; i--) yield return Go(d.transform.TransformPoint(to.way[i]));
                }
                else for (int i = to.way.Length - 1; i >= 0; i--) yield return Go(d.transform.TransformPoint(to.way[i]));
                yield return Go(Street(d, Out(d)));
                yield return new WaitForSeconds(0.4f);
                if (fault == null && d.Occupied) fault = "could not get out again, at " + d.transform.InverseTransformPoint(w.transform.position).ToString("0.00") + ", the door " + N(d.Ajar) + " open, against " + Near();
                if (hid - early > 0.15f) said.Add("LOOK " + d.title + ": after the way in, on the stairs and the way out, too near for " + N(hid - early) + " s more, gone from the picture " + (k.rig.follow.Vanished - gone) + " times");
                Say(fault == null, d.title + ": " + (fault ?? "in" + up + " and out") + "; at home at 10, 18 and 22:30: " + people + "; " + eye);
                if (day == null) day = FindAnyObjectByType<DayLight>(); if (day != null && day.Replaced > moved) { said.Add("LOOK " + d.title + ": lanterns' lights put elsewhere while there: " + (day.Replaced - moved)); moved = day.Replaced; }
            }
            if (day != null) said.Add("LOOK asking a lantern's light for its place took " + day.AskedMs.ToString("0.000") + " ms at the most; put elsewhere in all: " + day.Replaced);
            Doorway home = null, tea = null; if (house != null) yield return To(house, o => home = o);
            if (home != null)
            {
                var m = k.rig.mount; float back = Ridden(home); if (back < 5.5f) said.Add("LOOK riding at " + home.title + ": a yard wall or the like stands right before the door; begun " + N(back) + " m from it"); m.transform.position = Street(home, back); w.Teleport(m.transform.position + home.transform.right * 1.5f, Quaternion.LookRotation(-home.transform.forward).eulerAngles.y);
                yield return new WaitForSeconds(0.5f); bool on = k.rig.ToggleMount(); w.steerTo = home.DoorAt - home.transform.forward * 2f; var rode = w.transform.position;
                float until = Time.time + 12f; while (Time.time < until && w.riding != null) yield return null; string held = w.riding != null ? Held(home) : ""; w.steerTo = null;
                if (w.riding != null) yield return Shot("rider-stands");
                Say(on && w.riding == null && !home.Inside(m.transform.position), "riding at " + home.title + ": " + (on ? w.riding == null ? "set down before the door" : "still riding, " + N(Flat(w.transform.position - home.DoorAt)) + " m from the door, came " + N(Flat(w.transform.position - rode)) + " m, against " + Near() + held : "could not mount (" + k.rig.note + ")"));

                yield return Up(home); yield return Go(home.DoorAt - home.transform.forward * 1.6f); bool went = home.Occupied;
                k.clock.hour = 23f; yield return Go(home.DoorAt - home.transform.forward * 1.2f); yield return new WaitForSeconds(1f);
                yield return Go(Street(home, 1.9f)); bool left = there && !home.Occupied;
                yield return new WaitForSeconds(2.5f); bool closed = home.shut.enabled;
                yield return Go(home.DoorAt - home.transform.forward * 1.6f, 4f);
                Say(went && left && closed && !there, "at 23:00 at " + home.title + ": out from inside " + left + ", shut behind " + closed + ", kept out " + !there);
                // Its people come home late: the door opens for them, and for nobody else.
                yield return Go(Street(home, 1.9f)); home.Expect(9f); float wide = 0f; yield return new WaitForSeconds(1.5f); wide = home.Ajar;
                yield return Go(home.DoorAt - home.transform.forward * 1.6f, 4f); bool slipped = there || home.Occupied;
                Say(wide > 0.9f && !slipped, "(new) and nobody slips in behind its people: the door " + N(wide) + " open for them, one gets in " + slipped);
                k.clock.hour = 10f;
            }
            if (teahouse != null) yield return To(teahouse, o => tea = o);
            if (tea != null)
            {
                Vector3 up = default(Vector3); foreach (var p in tea.Plan.places) if (p.at.y > tea.door.y + 2f) up = tea.transform.TransformPoint(p.at + p.facing * -0.9f);
                w.Teleport(up + Vector3.up * 0.1f, 180f); yield return new WaitForSeconds(2f);
                k.Save(); k.Session.Flush(); yield return new WaitForSeconds(1f);
                said.Add("left " + SaveCheck.At(w.transform.position) + ", inside the teahouse " + tea.Occupied);
            }
            if (Route.Flag("-burst") && names.Length == 0) Say(false, "burst: only with -only: no pictures were taken");
            Unmet(names, open, joined); File.WriteAllText(file, bad + " wrong, " + tried + " doors tried\n" + string.Join("\n", said) + "\n");
            Application.Quit();
        }
    }
}
