// The big test's own part: everything a land's places have to offer, done as a player does it (-savecheck lastlands -only everything -land <land>).
// It stands before each person and each thing, the use key opens the page, and every open button is clicked in the window, each once. A task that is taken up that way is
// played where it is asked for: they walk the last metres to each mark, use the key there, and press the page that follows. Round after round through the hours of the day,
// until a whole round has brought nothing new.
//
//   -land <land>          the land                         -places a,b      only these of it
//   -rounds <n>           at most so many (6)              -minutes <m>     begins nobody new after so long (80); the next start goes on
//   -clicked <file>       what was clicked before, and where this start writes down its own: with it a start goes on where the last one ended.
//                         A task is written there only once it is done; "~<task>" stands for a try that failed, and after three it is left alone
//   -answers <file>       guess-answers.json: a guess is made by the clue on its page, as a player makes it
//   -shots                a picture of each page on its first opening, and of the end of each task
//
// everything.jsonl, a line for each thing that was done: what (page, click, task, mark, miss, place, end), who, the button's own name, its words, what came up, what changed in the save.
// Nothing is asked of the engine in place of a click. Two things are asked of it beforehand: who is about at this hour, and on a later round whether a page has anything new.
// A check only: nothing of it is in a player's game.
using System;
using System.Collections;
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using System.Linq;
using System.Text;
using AscendantDao.Crossplay;
using UnityEngine;
using UnityEngine.InputSystem;
using UnityEngine.UI;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void EverythingPart() { if (Route.Arg("-land") != null) More["everything"] = t => t.EverythingRun(); }

        static readonly float[] AllHours = { 10f, 6.5f, 13f, 16f, 19f, 21.5f, 0.5f, 3.5f }, HoursBetween = { 4.5f, 7.5f, 17.5f, 20.5f, 22.5f };
        const int SameKind = 4; // of a long list of goods so many are pressed, not all ninety

        readonly HashSet<string> evClicked = new HashSet<string>(StringComparer.Ordinal), evSeen = new HashSet<string>(StringComparer.Ordinal), evOver = new HashSet<string>(StringComparer.Ordinal), evMissed = new HashSet<string>(StringComparer.Ordinal);
        readonly Dictionary<string, int> evTries = new Dictionary<string, int>(), evKinds = new Dictionary<string, int>(); Dictionary<string, string> evState; StreamWriter evOut, evKeep; JsonValue evAnswers; string evLand, evId; float evEnd; int evNew, evClicks, evDone, evNothing; string evTaskNow = ""; Vector3 evStand; float evYaw; bool evOpen, evCame, evPressed;
        readonly Dictionary<string, int> evTaskTries = new Dictionary<string, int>(); readonly Dictionary<string, string> evWhy = new Dictionary<string, string>(); School.Place evSpot; Underground evUnder; // where the one they stand before is, and under which ground

        static string EvText(string s)
        {
            var b = new StringBuilder("\""); foreach (char c in s ?? "") { if (c == '"' || c == '\\') b.Append('\\').Append(c); else if (c < ' ') b.Append(' '); else b.Append(c); } return b.Append('"').ToString();
        }
        /// <summary>One line of the record: pairs of a name and its words.</summary>
        void EvLine(string what, params string[] pairs)
        {
            var b = new StringBuilder("{\"what\":" + EvText(what) + ",\"hour\":" + k.clock.hour.ToString("0.0", CultureInfo.InvariantCulture)); for (int i = 0; i + 1 < pairs.Length; i += 2) b.Append(',').Append(EvText(pairs[i])).Append(':').Append(EvText(pairs[i + 1])); evOut.WriteLine(b.Append('}')); evOut.Flush();
        }
        static string EvShort(string s, int n) { s = (s ?? "").Replace('\n', ' '); return s.Length > n ? s.Substring(0, n) + "..." : s; }
        void EvMark(string key) { if (evClicked.Add(key)) evNew++; } // written down only after it: see EvLeads, and for a task's own buttons the end of EvTask
        readonly Dictionary<string, int> evTurns = new Dictionary<string, int>(); readonly HashSet<string> evLeads = new HashSet<string>(StringComparer.Ordinal);
        static readonly string[] EvWays = { "rows:", "ask:", "part:", "serve:", "work:", "keep:" };
        /// <summary>Whether this button led to a further page with something on it that was never clicked. Only ways are pressed twice, never a purchase or a deed: those have a ">" in their name, or stay on their page.</summary>
        bool EvFurther(string who, string name, HashSet<string> front)
        {
            if (!Folk.Here.PageOpen) return false; var now = EvButtons();
            if (now.Any(b => front.Contains(b.name) && b.name != "leave" && b.name != "home" && b.name != "back" && b.name != "hear" && !b.name.StartsWith("rows:", StringComparison.Ordinal) && !b.name.StartsWith("part:", StringComparison.Ordinal))) { front.UnionWith(now.Select(b => b.name)); return false; } // the first page again, perhaps with a new row
            if (name.IndexOf('>') >= 0 || !EvWays.Any(q => name.StartsWith(q, StringComparison.Ordinal)) || now.Any(b => b.name == name)) return false;
            return now.Any(b => b.interactable && !front.Contains(b.name) && !evClicked.Contains(who + " " + b.name) && EvWanted(who, b.name));
        }
        /// <summary>After a click the engine often shows the first page again. So a button whose page still had something not clicked is pressed again, and written down only when it has nothing new.</summary>
        void EvLeads(string key, bool more) { int n; evTurns.TryGetValue(key, out n); evTurns[key] = ++n; if (more && n < 25) { evLeads.Add(key); return; } evLeads.Remove(key); EvKept(key); }
        void EvKept(string line) { if (evKeep == null) return; evKeep.WriteLine(line); evKeep.Flush(); }
        string evNow = ""; readonly Dictionary<string, int> evBroke = new Dictionary<string, int>();
        void EvPress(string key) { EvLived(); evNow = key; EvKept("?" + key); }
        void EvLived() { if (evNow.Length > 0) EvKept("!" + evNow); evNow = ""; }
        void EvRead(string line)
        {
            if (line.Length < 2) return; string rest = line.Substring(1); int n; if (line[0] == '~') EvFailed(rest); else if (line[0] == '?') { evBroke.TryGetValue(rest, out n); evBroke[rest] = n + 1; } else if (line[0] == '!') evBroke.Remove(rest); else evClicked.Add(line);
        }
        void EvBroken()
        {
            foreach (var one in evBroke) { if (one.Value < 2) continue; int at = one.Key.IndexOf(" task:", StringComparison.Ordinal); if (at >= 0) evOver.Add(one.Key.Substring(at + 6).Split('>')[0]); else evClicked.Add(one.Key); EvLine("broke", "who", one.Key, "times", one.Value.ToString()); Say(false, "everything " + one.Key + ": the game ended twice while this was pressed, so it is left out"); }
        }
        bool EvFailed(string task) { int n; evTaskTries.TryGetValue(task, out n); evTaskTries[task] = ++n; if (n >= 3) evOver.Add(task); return n >= 3; }

        IEnumerator EverythingRun()
        {
            Keys(); if (Mouse.current == null) InputSystem.AddDevice<Mouse>(); evLand = Route.Arg("-land"); int rounds = (int)EvNumber("-rounds", 6f); evEnd = Time.realtimeSinceStartup + EvNumber("-minutes", 80f) * 60f; if (Weather.Here != null) Weather.Here.Hold("clear"); k.clock.running = false; k.clock.hour = 10f;
            evOut = new StreamWriter(Path.Combine(dir, "everything.jsonl"), true, new UTF8Encoding(false)); string keep = Route.Arg("-clicked"); if (keep != null) { if (File.Exists(keep)) foreach (string one in File.ReadAllLines(keep)) EvRead(one); evKeep = new StreamWriter(keep, true, new UTF8Encoding(false)); EvBroken(); }
            string sure = Route.Arg("-answers"); if (sure != null) { try { evAnswers = JsonValue.Parse(File.ReadAllText(sure)); } catch (Exception e) { Say(false, "everything: the answers cannot be read: " + e.Message); } }
            var gate = k.Spot(evLand, SaveKeeper.Arrival) ?? Array.Find(k.places, q => q.region == evLand); if (gate == null) { Say(false, "everything: no such land as " + evLand); yield break; }
            yield return Put(gate.at, gate.facing); yield return Until(() => Land.Of(evLand) != null && School.Here != null && School.Here.Land_ == evLand, 90f); if (Land.Of(evLand) == null) { Say(false, "everything: " + evLand + " did not come in"); yield break; }
            // Set down is not travelled: without the journey in the save everybody only greets them.
            k.Engine.TakeTravelled(); k.Engine.Travel(evLand, false); string why = null; yield return Until(() => (why = k.Engine.TakeTravelled()) != null, 15f); yield return new WaitForSeconds(1.5f); yield return Until(() => !MapScreen.Carried && !k.rig.Holding, 90f); w.enabled = true;
            EvLores();
            string only = Route.Arg("-places"); var asked = only != null ? new HashSet<string>(only.Split(',').Select(q => q.Trim())) : null; yield return RoomTour.StateOf(k, v => evState = v); bool whole = false; int turn = 0;
            for (; turn < rounds && !whole && Time.realtimeSinceStartup < evEnd; turn++)
            {
                int before = evNew;
                foreach (float h in turn % 2 == 0 ? AllHours : AllHours.Concat(HoursBetween).ToArray())
                {
                    if (Time.realtimeSinceStartup > evEnd) break; k.clock.hour = h; yield return null; JsonValue now = null; bool got = false; k.Engine.Spots(evLand, h, v => { now = v; got = true; }); yield return Until(() => got, 15f); if (now == null || now["places"] == null) { Say(false, "everything: the engine tells nothing of " + evLand + " at " + h.ToString(CultureInfo.InvariantCulture)); continue; }
                    var sites = new List<KeyValuePair<string, List<string>>>();
                    foreach (var p in now["places"].Items) { var ids = new List<string>(); foreach (var q in p["people"].Items) ids.Add(Hunts.S(q, "id")); foreach (var q in p["things"].Items) ids.Add(q.AsString()); sites.Add(new KeyValuePair<string, List<string>>(Hunts.S(p, "id"), ids)); }
                    foreach (var own in evLoreAt) { int i = sites.FindIndex(q => q.Key == own.Key); if (i < 0) { i = sites.Count; sites.Add(new KeyValuePair<string, List<string>>(own.Key, new List<string>())); } foreach (string id in own.Value) if (!sites[i].Value.Contains(id) && EvAbout(own.Key + "." + id, h)) sites[i].Value.Add(id); }
                    foreach (var site in sites)
                    {
                        string place = site.Key; var all = site.Value; if (asked != null && !asked.Contains(place) || Time.realtimeSinceStartup > evEnd) continue;
                        var todo = new List<string>(); foreach (string id in all) if (!string.IsNullOrEmpty(id)) { bool fresh = false; yield return EvAnythingNew(place + "." + id, v => fresh = v); if (fresh) todo.Add(id); } if (todo.Count == 0) continue;
                        yield return EvHome(gate); var spot = School.Named(place); if (spot == null) { if (evMissed.Add(place)) { EvLine("miss", "who", place, "why", "the land as built does not know this place"); Say(false, "everything " + place + ": the land does not know it"); } continue; }
                        yield return Put(spot.at + Vector3.up * 0.5f, 0f); if (evSeen.Add(place)) EvLine("place", "who", place, "people", all.Count.ToString());
                        foreach (string id in todo) { if (Time.realtimeSinceStartup > evEnd) break; k.clock.hour = h; yield return EvVisit(spot, place + "." + id, id); }
                    }
                }
                whole = evNew == before && Time.realtimeSinceStartup < evEnd;
            }
            bool more = !whole; whole |= turn >= rounds && Time.realtimeSinceStartup < evEnd; more &= whole; k.Save(); yield return new WaitForSeconds(1f); k.Session.Flush();
            if (whole) foreach (var one in evWhy) if (!evSeen.Contains(one.Key) && evMissed.Add(one.Key)) { EvLine("miss", "who", one.Key, "why", one.Value); said.Add("LOOK everything " + one.Key + ": not reached: " + one.Value); } // tried fewer than three times, and the rounds are over
            string sum = evClicks + " clicks, " + evDone + " tasks done, " + evNothing + " clicks of which nothing came, " + evMissed.Count + " not reached, " + turn + " rounds" + (more ? ", and the last of them still brought something new" : ""); EvLine("end", "whole", whole ? "yes" : "no", "sum", sum); evOut.Close(); if (evKeep != null) evKeep.Close();
            said.Add((whole ? "PASS" : "LOOK") + " everything " + evLand + (whole ? " to its end: " : " NOT to its end, start it again: ") + sum);
        }
        static float EvNumber(string name, float other) { float v; return float.TryParse(Route.Arg(name) ?? "", NumberStyles.Float, CultureInfo.InvariantCulture, out v) ? v : other; }

        /// <summary>A boat or a cart may have put them down over the border, where this land's places are not known.</summary>
        IEnumerator EvHome(NamedPlace gate)
        {
            if (Underground.Now != null) yield return Put(Underground.Now.Mouth, Underground.Now.MouthFacing);
            if (TileStreamer.HereId == evLand && School.Here != null && School.Here.Land_ == evLand) yield break; yield return Put(gate.at, gate.facing); yield return Until(() => School.Here != null && School.Here.Land_ == evLand, 60f);
        }

        /// <summary>Whether this page has a button that was not clicked yet. Read from the engine only to leave out a walk; what there is to click is clicked in the window.</summary>
        IEnumerator EvAnythingNew(string who, Action<bool> then)
        {
            if (!evSeen.Contains(who)) { int tries; evTries.TryGetValue(who, out tries); then(tries < 3); yield break; }
            JsonValue v = null; bool got = false; string lore; bool own = !evLore.TryGetValue(who, out lore); k.Engine.Speak(own ? "spot" : "lore", (own ? who : lore) + "@" + School.Hour, q => { v = q; got = true; }); yield return Until(() => got, 15f); var page = v == null ? null : v["page"]; if (page == null || !page.IsObject) { then(false); yield break; }
            then(page["buttons"].Items.Any(b => Hunts.B(b, "can") && EvWanted(who, Hunts.S(b, "id"))));
        }

        /// <summary>Of goods in a list only the first few: "buy:iron_ore:1" is one of the kind "buy". Tasks and questions are all pressed.</summary>
        static string EvKind(string id) { int a = id.IndexOf(':'); return a < 0 || id.IndexOf('>') < 0 && new[] { "rows:", "work:", "part:", "keep:", "serve:" }.Any(q => id.StartsWith(q, StringComparison.Ordinal)) || id.StartsWith("task:", StringComparison.Ordinal) || id.StartsWith("ask:", StringComparison.Ordinal) ? "" : id.Substring(0, a) + "/" + id.Count(c => c == ':' || c == '>'); }
        bool EvWanted(string who, string id)
        {
            if (string.IsNullOrEmpty(id) || id == "leave" || id == "back" || id == "home" || id == "rows:0" || id.EndsWith(">down", StringComparison.Ordinal)) return false;
            if (id.StartsWith("task:", StringComparison.Ordinal)) { string task = id.Substring(5).Split('>')[0]; if (evOver.Contains(task)) return false; if (id.IndexOf('>') > 0 && !id.EndsWith(">begin", StringComparison.Ordinal)) return false; }
            if (evClicked.Contains(who + " " + id)) return evLeads.Contains(who + " " + id); int n; string kind = EvKind(id); return kind.Length == 0 || !evKinds.TryGetValue(who + " " + kind, out n) || n < SameKind;
        }
        List<Button> EvButtons() { return k.Hud.Root.GetComponentsInChildren<Button>().Where(b => b.isActiveAndEnabled).ToList(); }

        IEnumerator EvInto(string place)
        {
            var u = Underground.All.FirstOrDefault(q => q.place == place && !q.second); if (u == null) yield break; yield return Put(u.Mouth, u.MouthFacing + 180f); yield return Until(() => u.Loaded, 15f); w.steerTo = u.transform.TransformPoint(u.entry.center); yield return Until(() => Underground.Now == u, 10f); w.steerTo = null; yield return new WaitForSeconds(1f);
        }

        /// <summary>Up to them from one side after another, until they are the one that answers the key; then the key.</summary>
        IEnumerator EvStand(School.Place spot, string who, string id)
        {
            evOpen = evPressed = false; Vector3 at = Vector3.zero; float yaw = 0f; bool thing = false, within = false, there = School.Stood(spot, id, w.transform.position.y, out at, out yaw, out thing, out within);
            if (!there && within && Underground.Now == null)
            {
                // Under the ground: in by its own mouth, on foot.
                yield return EvInto(spot.name);
            }
            else if (!within && Underground.Now != null) yield return Put(Underground.Now.Mouth, Underground.Now.MouthFacing);
            yield return Until(() => there = School.Stood(spot, id, w.transform.position.y, out at, out yaw, out thing, out within), 8f); if (!there) { EvMiss(who, within ? "it is in a room or under the ground, and is not to be seen there now" : "it stands nowhere at this hour"); yield break; }
            bool says = false; for (int i = 0; i < 24 && !says; i++)
            {
                var side = Quaternion.Euler(0f, yaw + (i + 1) / 2 * 45f * ((i & 1) == 0 ? 1f : -1f), 0f) * Vector3.forward; Vector3 floor, want = at + side * (i < 8 ? 1.3f : i < 16 ? 0.8f : 1.9f); if (!HandWork.Floor(want + Vector3.up * 0.4f, out floor) || Mathf.Abs(floor.y - at.y) > 1.2f) continue;
                evStand = floor + Vector3.up * 0.05f; evYaw = Turn_(at - floor); w.Teleport(evStand, evYaw); k.rig.follow.yaw = evYaw; yield return new WaitForSeconds(0.35f); yield return Until(() => Folk.Here.Says && EvNear(who), 1.5f); says = Folk.Here.Says && EvNear(who);
            }
            if (!says) { Snap("ev-silent-" + EvFile(who)); EvMiss(who, "nothing offers itself there; near is \"" + Folk.Here.Near_ + "\""); yield break; } evUnder = Underground.Now; yield return EvKey(who);
        }
        /// <summary>Whether the key is for them now. What is near is called "spot|land:place.who@13", with the hour behind it; whose words are not the place's own is called after those ("lore|order.ink@13").</summary>
        bool EvNear(string who)
        {
            string near = Folk.Here.Near_, lore; int hour = near.LastIndexOf('@'); if (hour >= 0) near = near.Substring(0, hour); return evLore.TryGetValue(who, out lore) ? near == "lore|" + lore : near.EndsWith("|" + who, StringComparison.Ordinal);
        }
        readonly Dictionary<string, string> evLore = new Dictionary<string, string>(); readonly Dictionary<string, List<string>> evLoreAt = new Dictionary<string, List<string>>();
        readonly Dictionary<string, List<Vector2>> evTurnsOf = new Dictionary<string, List<Vector2>>();
        /// <summary>Whether somebody with words of their own is up and about at this hour, by their plan; a turn may go over midnight. Who has no day is there always.</summary>
        bool EvAbout(string who, float h) { List<Vector2> turns; return !evTurnsOf.TryGetValue(who, out turns) || turns.Any(t => t.x == t.y || (t.x < t.y ? h >= t.x && h < t.y : h >= t.x || h < t.y)); }
        /// <summary>The people of the small orders and the Lamp sect's people and texts: the engine's list of who is about leaves them out.</summary>
        void EvLores()
        {
            foreach (var at in Land.Of(evLand).spots)
            {
                JsonValue run; try { run = JsonValue.Parse(at.run); } catch (Exception e) { Say(false, "everything: the plan of " + at.id + " cannot be read: " + e.Message); continue; }
                var ids = new List<string>(); Action<string, JsonValue> take = (id, j) => { string own = Hunts.S(j, "lore"); if (own.Length == 0 || string.IsNullOrEmpty(id)) return; ids.Add(id); evLore[at.id + "." + id] = own;
                    if (!j.Has("day")) return; var turns = evTurnsOf[at.id + "." + id] = new List<Vector2>(); foreach (var d in j["day"].Items) if (Hunts.S(d, "does") != "sleeps") turns.Add(d.Has("hours") ? new Vector2((float)(d["hours"].Items[0].AsNumber() ?? 0.0), (float)(d["hours"].Items[1].AsNumber() ?? 0.0)) : Vector2.zero); };
                if (run.Has("people")) foreach (var j in run["people"].Items) take(Hunts.S(j, "id"), j); if (run.Has("things")) foreach (string id in run["things"].Keys) take(id, run["things"][id]); if (ids.Count > 0) evLoreAt[at.id] = ids;
            }
        }
        void EvMiss(string who, string why)
        {
            if (evSeen.Contains(who)) return; evWhy[who] = why; int n; evTries.TryGetValue(who, out n); evTries[who] = ++n; if (n < 3) return; if (evMissed.Add(who)) { EvLine("miss", "who", who, "why", why); said.Add("LOOK everything " + who + ": not reached, three times tried: " + why); }
        }
        static string EvFile(string who) { return who.Substring(who.IndexOf(':') + 1).Replace(':', '-').Replace('.', '-').Replace('>', '-'); }
        IEnumerator EvKey(string who)
        {
            // What the one before said stays up for a while, and would count as theirs.
            bool first = !evSeen.Contains(who); if (first) yield return Until(() => Folk.Here.Spoke.Length == 0, 20f); evPressed = true;
            yield return Press(Key.E, 0.1f); yield return Until(() => Folk.Here.PageOpen || BoardTable.Up || first && Folk.Here.Spoke.Length > 0, 6f); if (!Folk.Here.PageOpen && !BoardTable.Up) yield return Until(() => Folk.Here.PageOpen || BoardTable.Up, 1.5f); yield return Until(() => Folk.Here.Listens || !Folk.Here.PageOpen, 4f); evOpen = Folk.Here.PageOpen; if (evOpen) yield break;
            if (BoardTable.Up) { if (evSeen.Add(who)) EvLine("page", "who", who, "text", "(a board to play on)"); k.Hud.CloseAll(); yield return new WaitForSeconds(1f); }
            else if (Folk.Here.Spoke.Length > 0 && evSeen.Add(who)) EvLine("page", "who", who, "text", Folk.Here.Spoke);
        }
        IEnumerator EvAgain(string who)
        {
            k.Hud.CloseAll(); yield return EvUp();
            if (Underground.Now != evUnder || EvFlat(w.transform.position, evStand) > 40f) { if (Underground.Now != null) yield return Put(Underground.Now.Mouth, Underground.Now.MouthFacing); if (evUnder == null) yield return Put(evStand, evYaw); yield return EvStand(evSpot, who, evId); yield break; } // a task ended far off, or under other ground
            w.Teleport(evStand, evYaw); w.enabled = true; w.frozen = false; yield return Until(() => Folk.Here.Says && EvNear(who), 5f); yield return EvKey(who);
        }
        IEnumerator EvUp() { if (!Rest.Seated && !Acts.Working) yield break; w.steerTo = w.transform.position - w.transform.forward * 4f; yield return Until(() => !Rest.Seated && !Acts.Working, 6f); w.steerTo = null; }

        IEnumerator EvVisit(School.Place spot, string who, string id)
        {
            evSpot = spot; evId = id; k.Hud.CloseAll(); yield return EvStand(spot, who, id); if (!evOpen) { if (evPressed) EvMiss(who, "the key is pressed, and no page opens"); yield break; } if (evSeen.Add(who)) { EvLine("page", "who", who, "text", EvShort(ErrandPage(), 1500)); Snap("ev-page-" + EvFile(who)); yield return new WaitForSeconds(0.3f); }
            // What changed on the walk here is not the doing of the first click.
            Dictionary<string, string> here = null; yield return RoomTour.StateOf(k, v => here = v); if (here != null && here.Count > 0) evState = here;
            bool again = false; var front = new HashSet<string>(EvButtons().Select(b => b.name), StringComparer.Ordinal); for (int n = 0; n < 200 && Time.realtimeSinceStartup < evEnd + 120f; n++)
            {
                if (!Folk.Here.PageOpen) { yield return EvAgain(who); if (!evOpen) { EvLine("miss", "who", who, "why", "after a click its page does not open again"); break; } again = true; front.UnionWith(EvButtons().Select(b => b.name)); }
                yield return Until(() => Folk.Here.Listens || !Folk.Here.PageOpen, 4f); var one = EvButtons().FirstOrDefault(b => b.interactable && EvWanted(who, b.name)); if (one == null) { if (again) break; k.Hud.CloseAll(); continue; } // from the first page once more, then it is through
                string name = one.name, kind = EvKind(name); again = false; bool first = !evClicked.Contains(who + " " + name); EvMark(who + " " + name); if (first && kind.Length > 0) { int c; evKinds.TryGetValue(who + " " + kind, out c); evKinds[who + " " + kind] = c + 1; }
                float hour = k.clock.hour; yield return EvClick(one, who); yield return EvAfter(spot, who);
                EvLived(); if (!name.StartsWith("task:", StringComparison.Ordinal)) { if (Folk.Here.PageOpen) yield return Until(() => Folk.Here.Listens || !Folk.Here.PageOpen, 4f); EvLeads(who + " " + name, EvFurther(who, name, front)); }
                // Begun just now, or still in hand from a start that broke off: then its row has no button to begin it.
                if (name.StartsWith("task:", StringComparison.Ordinal)) { string task = name.Substring(5).Split('>')[0]; if (name.EndsWith(">begin", StringComparison.Ordinal) || Errand.Here.Id == task) { evTaskNow = task; yield return EvTask(who, task); evTaskNow = ""; EvLived(); } }
                k.clock.hour = hour;
            }
            k.Hud.CloseAll(); yield return EvUp();
        }

        /// <summary>One click in the window, what comes up, and what is different in the save.</summary>
        IEnumerator EvClick(Button one, string who)
        {
            string name = one.name; yield return Until(() => Folk.Here.Listens || !Folk.Here.PageOpen, 4f); if (one == null) one = EvButtons().FirstOrDefault(b => b.interactable && b.name == name); if (one == null) { evCame = false; EvLine("gone", "who", who, "id", name); yield break; } // the page was drawn anew
            string label = EvShort(LentWords(one), 160), first = ErrandPage(), spoke = Folk.Here.Spoke; var from = w.transform.position; evClicks++; EvPress(who + " " + (evTaskNow.Length > 0 ? "task:" + evTaskNow + ">" + EvInner(name, evTaskNow) : name)); one.onClick.Invoke(); yield return new WaitForSeconds(0.1f);
            yield return Until(() => ErrandPage() != first || Folk.Here.Spoke != spoke || BoardTable.Up || Crossing.Out || FriendlyBout.On || Bed.Asleep, 6f); yield return new WaitForSeconds(0.2f); string page = ErrandPage(), says = Folk.Here.Spoke != spoke ? Folk.Here.Spoke : ""; evCame = page != first || says.Length > 0 || BoardTable.Up || Crossing.Out || FriendlyBout.On || Bed.Asleep;
            Dictionary<string, string> now = null; yield return RoomTour.StateOf(k, v => now = v); string diff = RoomTour.Changed(evState, now); if (now != null && now.Count > 0) evState = now; if (!evCame && diff.Length == 0) { evNothing++; Snap("ev-nothing-" + EvFile(who) + "-" + evClicks); Say(false, "everything " + who + ": clicked \"" + label + "\" [" + name + "]: nothing comes of it in six seconds"); } evCame |= diff.Length > 0;
            EvLine("click", "who", who, "id", name, "label", label, "came", evCame ? "yes" : "no", "says", EvShort(says, 400), "page", page == first ? "" : EvShort(page, 700), "save", EvShort(diff, 500), "stood", Vector3.Distance(from, evStand) < 6f ? "yes" : "no");
        }

        /// <summary>What a click may have begun: a crossing, a bout, a night, a game on a board, a thing made at a bench, a seat. Waited for, written down, and they are back where they stood.</summary>
        IEnumerator EvAfter(School.Place spot, string who)
        {
            string what = Crossing.Out ? "crossing" : FriendlyBout.On ? "bout" : Bed.Asleep ? "night" : BoardTable.Up ? "board" : "";
            if (what == "board") { EvLine("began", "who", who, "what it is", what); k.Hud.CloseAll(); yield return new WaitForSeconds(1f); yield break; }
            if (what == "bout") { float end = Time.realtimeSinceStartup + 75f; while (FriendlyBout.On && Time.realtimeSinceStartup < end) { if (!w.figure.Busy) InputSystem.QueueStateEvent(Mouse.current, new UnityEngine.InputSystem.LowLevel.MouseState().WithButton(UnityEngine.InputSystem.LowLevel.MouseButton.Left)); yield return new WaitForSeconds(0.08f); InputSystem.QueueStateEvent(Mouse.current, new UnityEngine.InputSystem.LowLevel.MouseState()); yield return new WaitForSeconds(0.3f); } }
            if (what == "crossing" || what == "night") { yield return Until(() => !Crossing.Out && !Bed.Asleep && !Curtain.Closing && !k.rig.Holding, 120f); yield return new WaitForSeconds(1f); }
            if (what.Length == 0 && !Folk.Here.PageOpen && Acts.Here != null) { yield return new WaitForSeconds(0.6f); if (k.Hud.MenuOpen && k.Engine.Panel != null && k.Engine.Panel["recipes"] != null) { what = "bench"; yield return LentChoose("ev-bench-" + EvFile(who)); if (lentChose.Length > 0) { yield return Until(() => Acts.Working, 8f); yield return new WaitForSeconds(20f); } what += lentChose.Length > 0 ? ", began " + lentChose : ", nothing there can be made"; } else if (Rest.Seated) what = "seat"; }
            if (what.Length == 0) yield break; var at = w.transform.position; Dictionary<string, string> now = null; yield return RoomTour.StateOf(k, v => now = v); string diff = RoomTour.Changed(evState, now); if (now != null && now.Count > 0) evState = now; bool hot; bool wet = Waters.Over(at, out hot) - at.y > 0.3f;
            EvLine("began", "who", who, "what it is", what, "save", EvShort(diff, 500), "at", (-at.x).ToString("0") + "/" + (-at.z).ToString("0"), "in water", wet ? "yes" : "no"); if (what == "crossing") Say(!wet, "everything " + who + ": set down at " + (-at.x).ToString("0") + "/" + (-at.z).ToString("0") + (wet ? ", in the water" : ""));
            k.Hud.CloseAll(); yield return EvUp(); if (evUnder == null && (Vector3.Distance(at, evStand) > 25f || TileStreamer.HereId != evLand)) yield return Put(evStand, evYaw);
        }

        // ---------------------------------------------------------------- a task, where it is asked for

        /// <summary>From the press of its beginning to its end: mark after mark on foot, and its pages in the window. What cannot be gone on with is put down in the window, and it is said why.</summary>
        IEnumerator EvTask(string who, string task)
        {
            var e = Errand.Here; float hour = k.clock.hour; yield return Until(() => e.Id == task, 5f); bool had = e.Id == task; string stuck = had ? "" : "it did not come into hand: " + EvShort(ErrandPage(), 300), lately = "", was_; int before = evState != null && evState.TryGetValue("known.steps." + task, out was_) ? EvInt(was_) : 0; int marks = 0, presses = 0, clues = 0, still = 0; float end = Time.realtimeSinceStartup + 300f; var tried = new HashSet<string>(); var right = new List<string>(); var wrong = new HashSet<string>(); int at = 0; string asks = null, was = "";
            while (e.Id == task && stuck.Length == 0)
            {
                if (Time.realtimeSinceStartup > end || marks + presses > 120) { stuck = "it goes on and on: five minutes"; break; }
                if (e.Open.Count > 0)
                {
                    k.Hud.CloseAll(); string left = e.Did + ":" + string.Join(",", e.Open); if (left == was) { if (++still > 3) { stuck = "none of its marks counts: " + string.Join(", ", e.Open); break; } } else { was = left; still = 0; tried.Clear(); }
                    string next = e.Open.FirstOrDefault(m => !tried.Contains(m)); if (next == null) { tried.Clear(); next = e.Open[0]; } tried.Add(next); var m_ = School.MarkOf(task, next); if (m_ == null) { stuck = "the mark " + next + " is not in the land"; break; }
                    yield return EvMarkOn(m_, task, next, left); marks++; continue;
                }
                // Its next part is on a page: where the last mark was done, or with who gave it.
                if (!Folk.Here.PageOpen)
                {
                    string here; if (Errand.PageHere(w.transform.position, out here)) { yield return Press(Key.E, 0.1f); yield return Until(() => Folk.Here.PageOpen, 6f); yield return Until(() => Folk.Here.Listens, 4f); }
                    if (!Folk.Here.PageOpen) { k.clock.hour = hour; yield return EvAgain(who); if (!evOpen) { stuck = "the page of who gave it does not open"; break; } }
                }
                yield return Until(() => Folk.Here.Listens || !Folk.Here.PageOpen, 4f); if (e.Id != task) break; var rows = EvRows(task); Func<Button, string> of = b => EvInner(b.name, task);
                if (rows.Count == 0) { var way = EvButtons().FirstOrDefault(b => b.interactable && b.name == "task:" + task); if (way != null && still++ < 6) { yield return EvClick(way, who); continue; } stuck = e.Open.Count > 0 ? "" : "its page has nothing to press"; if (stuck.Length == 0) continue; break; }
                string set = "," + string.Join(",", rows.Select(of)); if (set != asks) { asks = set; tried.Clear(); right.Clear(); wrong.Clear(); at = 0; still = 0; } bool turns = set.Contains(",turn:"); Button row = null;
                // The right turns in the right order: a wrong one starts it over, so what was right is pressed again and the next one tried behind it.
                if (turns) row = at < right.Count ? rows.FirstOrDefault(b => of(b) == right[at]) : rows.FirstOrDefault(b => b.interactable && !wrong.Contains(at + of(b)));
                else { string sure = set.Contains(",guess:") ? EvClue(task) : null; if (sure != null) { row = rows.FirstOrDefault(b => b.interactable && of(b) == "guess:" + sure); if (row != null) clues++; } if (row == null) row = rows.FirstOrDefault(b => b.interactable && !tried.Contains(of(b))); }
                if (row == null) { stuck = "it waits: " + EvShort(ErrandPage(), 300); break; } string pressed = lately = of(row); tried.Add(pressed); yield return EvClick(row, who); presses++; yield return new WaitForSeconds(0.9f); // the errand asks the engine anew every 0.7 s
                // Whether the turn was right the save says: a right one is written down behind the others, a wrong one wipes them all away.
                if (turns) { bool good = e.Id != task || !EvRows(task).Any(b => of(b).StartsWith("turn:", StringComparison.Ordinal)) || evState != null && evState.ContainsKey("known.doing.marks#" + at); if (good) { if (at >= right.Count) right.Add(pressed); at++; } else { if (at < right.Count) right.RemoveRange(at, right.Count - at); wrong.Add(at + pressed); at = 0; } }
            }
            yield return new WaitForSeconds(0.5f); Dictionary<string, string> state = null; yield return RoomTour.StateOf(k, v => state = v); if (state != null && state.Count > 0) evState = state; string step; if (!evState.TryGetValue("known.steps." + task, out step)) step = "0"; bool away = e.Id != task;
            k.clock.hour = hour; if (!away) yield return EvPutDown(who, task);
            // A task that may be done again has its full count from the time before: then it must also have run through without a stop, and not have ended on a guess.
            int parts = EvParts(task); int now = EvInt(step); bool done = had && away && parts > 0 && now >= parts && (before < parts || stuck.Length == 0 && !lately.StartsWith("guess:", StringComparison.Ordinal)), later = had && away && !done && now > before && now < parts; string row_ = who + " task:" + task;
            if (done) { evDone++; evOver.Add(task); evNew++; EvKept(row_); EvKept(row_ + ">begin"); }
            else if (later) { evOver.Add(task); stuck = "it goes on another day: " + now + " of " + parts + " parts are done"; } // no failed try: a later start takes it up
            else { if (!stuck.StartsWith("it waits", StringComparison.Ordinal)) EvKept("~" + task); if (!EvFailed(task)) { evClicked.Remove(row_ + ">begin"); evClicked.Remove(row_); } }
            EvLine("task", "who", who, "task", task, "done", done ? "yes" : "no", "before", before.ToString(), "steps", step, "parts", parts.ToString(), "marks", marks.ToString(), "presses", presses.ToString(), "by the clue", clues.ToString(), "why not", done ? "" : stuck.Length > 0 ? stuck : "out of hand, and the save does not count it as done"); Snap("ev-task-" + EvFile(task)); yield return new WaitForSeconds(0.3f);
        }
        /// <summary>A button of a task's page by its short name. On the page of who gave it: "task:&lt;task&gt;&gt;turn:left"; on the page at a mark only "turn:left".</summary>
        static string EvInner(string name, string task) { string head = "task:" + task + ">"; return name.StartsWith(head, StringComparison.Ordinal) ? name.Substring(head.Length) : name; }
        static readonly string[] EvParts_ = { "choose:", "turn:", "guess:", "give:" };
        List<Button> EvRows(string task)
        {
            var all = EvButtons(); string head = "task:" + task; bool own = Folk.Here.PageOf.StartsWith("task|" + task + "@", StringComparison.Ordinal) && !all.Any(b => b.name.StartsWith(head, StringComparison.Ordinal)); // somebody's own page can have a "give:" that is not the task's
            return all.Where(b => (own || b.name.StartsWith(head + ">", StringComparison.Ordinal)) && EvParts_.Any(q => EvInner(b.name, task).StartsWith(q, StringComparison.Ordinal))).ToList();
        }
        static int EvInt(string s) { double v; return double.TryParse(s, NumberStyles.Any, CultureInfo.InvariantCulture, out v) ? (int)v : 0; }

        /// <summary>How many parts a task has, as the report's list says it (-parts: a file of "task parts" lines). Without the file nothing counts as done: that is for the report to say.</summary>
        int EvParts(string task)
        {
            if (evPartsOf == null) { evPartsOf = new Dictionary<string, int>(); string f = Route.Arg("-parts"); if (f != null && File.Exists(f)) foreach (string l in File.ReadAllLines(f)) { int a = l.LastIndexOf(' '); if (a > 0) evPartsOf[l.Substring(0, a)] = EvInt(l.Substring(a + 1)); } } int n; return evPartsOf.TryGetValue(task, out n) ? n : 0;
        }
        Dictionary<string, int> evPartsOf;
        string EvClue(string task)
        {
            var of = evAnswers == null ? null : evAnswers[task]; if (of == null || !of.IsObject) return null; foreach (var t in k.Hud.Root.GetComponentsInChildren<Text>()) if (of.Has(t.text)) return Hunts.S(of, t.text); return null;
        }

        /// <summary>To one mark: set down a few metres off, the last of it on foot, the key where it asks for one, and a wait until it counts.</summary>
        IEnumerator EvMarkOn(School.Mark m, string task, string id, string left)
        {
            var e = Errand.Here; JsonValue hand = null; bool got = false; k.Engine.InHand(v => { hand = v; got = true; }); yield return Until(() => got, 10f); var opens = hand == null ? null : hand["opens"]; if (opens != null && opens.IsObject && opens.Has(id)) { foreach (var o in opens[id].Items) { k.clock.hour = Mathf.Repeat((float)(o.AsNumber() ?? 10.0) + 0.1f, 24f); break; } yield return null; }
            if (School.Away(m))
            {
                if (Underground.Now != null) yield return Put(Underground.Now.Mouth, Underground.Now.MouthFacing); if (m.inside.Length > 0) { yield return EvInto(m.inside); m = School.MarkOf(task, id) ?? m; } // from outside it stands at the way in; in there it has its own spot
            }
            float far = EvFlat(m.at, w.transform.position); string walked = far < 40f ? "on foot from the last" : "set down near it, the last metres on foot";
            if (far >= 40f)
            {
                Vector3 floor = m.at; bool found = false; for (int i = 0; i < 12 && !found; i++) { var p = m.at + Quaternion.Euler(0f, i * 30f, 0f) * Vector3.forward * (m.reach + 4f); found = HandWork.Floor(p + Vector3.up * 1f, out floor, 3f, 5f) && Mathf.Abs(floor.y - m.at.y) < 2.5f; } yield return Put((found ? floor : m.at) + Vector3.up * 0.2f, Turn_(m.at - (found ? floor : w.transform.position)));
            }
            string now = left; float end = Time.realtimeSinceStartup + 45f, slow = Time.realtimeSinceStartup; var last = w.transform.position; bool jumped = false; Func<bool> counted = () => e.Id != task || e.Did + ":" + string.Join(",", e.Open) != now;
            while (!counted() && Time.realtimeSinceStartup < end)
            {
                float d = EvFlat(m.at, w.transform.position); if (d > Mathf.Max(0.5f, m.reach * 0.5f) && !w.frozen) w.steerTo = m.at; else w.steerTo = null;
                if (Time.realtimeSinceStartup > slow + 4f) { if (d > m.reach && Vector3.Distance(last, w.transform.position) < 0.7f && !jumped) { jumped = true; walked = "the way on foot is shut, set down on it"; w.steerTo = null; w.Teleport(m.at + Vector3.up * (m.up + 0.15f), 0f); } last = w.transform.position; slow = Time.realtimeSinceStartup; }
                if (d <= m.reach && Errand.Says && !w.frozen) { yield return Press(Key.E, 0.3f); } yield return null;
            }
            w.steerTo = null; yield return Until(() => !Bed.Asleep && !Curtain.Closing && !k.rig.Holding, 60f); EvLine("mark", "task", task, "id", id, "counted", counted() ? "yes" : "no", "way", walked);
        }
        static float EvFlat(Vector3 a, Vector3 b) { a.y = b.y = 0f; return Vector3.Distance(a, b); }

        IEnumerator EvPutDown(string who, string task)
        {
            string here; k.Hud.CloseAll(); if (Errand.PageHere(w.transform.position, out here)) { yield return Press(Key.E, 0.1f); yield return Until(() => Folk.Here.PageOpen, 6f); yield return Until(() => Folk.Here.Listens || !Folk.Here.PageOpen, 4f); } if (!Folk.Here.PageOpen) yield return EvAgain(who);
            for (int i = 0; i < 2 && Folk.Here.PageOpen; i++) { var one = EvButtons().FirstOrDefault(b => b.interactable && (b.name == "task:" + task + ">down" || b.name == "down" && Folk.Here.PageOf.StartsWith("task|" + task + "@", StringComparison.Ordinal))) ?? EvButtons().FirstOrDefault(b => b.interactable && b.name == "task:" + task); if (one == null) break; bool last = EvInner(one.name, task) == "down"; yield return EvClick(one, who); if (last) break; }
            yield return Until(() => Errand.Here.Id != task, 4f); if (Errand.Here.Id != task) yield break; bool got = false; k.Engine.Reply("task", task + "@" + School.Hour, "down", v => got = true); yield return Until(() => got, 10f); Errand.Soon(); yield return new WaitForSeconds(1f); EvLine("put down", "task", task, "how", "by the engine: the window had no button for it"); k.Hud.CloseAll();
        }
    }
}
