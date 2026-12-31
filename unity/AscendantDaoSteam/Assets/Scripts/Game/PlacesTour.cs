// The new places in the packaged game, one after another: each work's button is pressed once, and what came of it is written down.
//
//   AscendantDao.exe -places -account <dir> -out <dir> [-only azureFoothills:crookedPine,azureFoothills:quietCourt] [-land azureFoothills,willowmere] [-pages] [-shots]
//                      [-play] [-hour 21] [-rounds 6] [-use] [-answers docs/world-plan/finish/guess-answers.json]
// -use: at the end of each land every work is used as well, not only opened (PlacesTour.Uses.cs).
// -rounds: with -play, and after the first look round. It goes round the land again and again through the hours, for what opens only when something else is done, until a whole
// round has brought nothing new, or that many rounds are over.
//
// -play takes up every task that is offered as well, and plays it to its end by the engine's own answers: a mark has to be in the land, a page has to
// answer. It does not walk to the marks. What wants goods, a certain day or a right guess is a LOOK. -hour is the hour of the day it all happens at (10).
//
// -answers: with -play, a guess is made as a player makes it, by the clue its page shows today: the file says which choice each clue means. Without it, or where
// no clue is found, it is a try. With -play a kept thing is shown or used wherever it is asked for, for some doors and tasks open only by that.
//
// It runs on a save of its own, never on a player's: without -account it does nothing. It starts itself (Boots), so that nothing else has to know of it;
// with a line in SaveCheck.cs like the others' it runs as "-savecheck places" as well.
//
// places-tour.txt: PASS or FAIL for what the program can judge; LOOK for what somebody has to read or see. Every place is walked into the way a ferry sets
// people down (School.WaysInto), so that this is tried with it. A page is opened by the engine's own answer, not by walking up to everybody: whether
// one can walk up to them is the folk check's matter.
//
// It runs in the editor too (first on 25 December 2026): start Unity with the same words behind its own, and press play in the joined world.
using System;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using AscendantDao.Crossplay;
using UnityEngine;
using UnityEngine.InputSystem;

namespace AscendantDao.Game
{
    public sealed partial class PlacesTour : MonoBehaviour
    {
        SaveKeeper k; Walker w; string dir; bool shots, pages, play, quiet; float hour = 10f; int rounds; readonly HashSet<string> over = new HashSet<string>(), pressed = new HashSet<string>(); readonly Dictionary<string, string> why = new Dictionary<string, string>(); readonly Dictionary<string, int> stuckAt = new Dictionary<string, int>(); int ended, kept; JsonValue answers; readonly List<string> said = new List<string>(); string file_;

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        static void Boots()
        {
            var args = Environment.GetCommandLineArgs(); if (Array.IndexOf(args, "-places") < 0 || Array.IndexOf(args, "-savecheck") >= 0) return;
            string to = Route.Arg("-out"); if (Route.Arg("-account") == null || to == null) { Debug.LogError("[PlacesTour] it wants -account and -out: it plays, and never on a player's own save"); return; }
            var go = new GameObject("Places tour"); DontDestroyOnLoad(go); go.AddComponent<PlacesTour>().StartCoroutine(Begin(go.GetComponent<PlacesTour>(), Path.Combine(to, "places-tour.txt")));
        }
        static IEnumerator Begin(PlacesTour t, string file)
        {
            float end = Time.realtimeSinceStartup + 60f; SaveKeeper keeper = null; while (keeper == null && Time.realtimeSinceStartup < end) { keeper = FindAnyObjectByType<SaveKeeper>(); yield return null; }
            if (keeper == null) { File.WriteAllText(file, "FAIL no save keeper in this scene\n"); Application.Quit(1); yield break; } yield return t.Run(keeper, file);
        }

        IEnumerator Until(Func<bool> so, float seconds) { float end = Time.realtimeSinceStartup + seconds; while (!so() && Time.realtimeSinceStartup < end) yield return null; }
        IEnumerator Shot(string what) { if (!shots) yield break; ScreenCapture.CaptureScreenshot(Path.Combine(dir, "places-" + what.Replace(':', '-') + ".png")); yield return new WaitForSeconds(0.5f); }
        void Say(bool good, string what) { said.Add((good ? "PASS " : "FAIL ") + what); File.WriteAllLines(file_, said); } // written as it goes: what was found is kept if the game stops
        void Look(string what) { if (quiet) return; said.Add("LOOK " + what); File.WriteAllLines(file_, said); }
        static string Short(string s) { s = (s ?? "").Replace("\n", " / "); return s.Length > 220 ? s.Substring(0, 217) + "..." : s; }

        public IEnumerator Run(SaveKeeper keeper, string file)
        {
            k = keeper; w = k.rig.walker; file_ = file; dir = Path.GetDirectoryName(file); var args = Environment.GetCommandLineArgs(); shots = Array.IndexOf(args, "-shots") >= 0; pages = Array.IndexOf(args, "-pages") >= 0; play = Array.IndexOf(args, "-play") >= 0; float at_; int.TryParse(Route.Arg("-rounds") ?? "", out rounds); if (float.TryParse(Route.Arg("-hour") ?? "", System.Globalization.NumberStyles.Float, System.Globalization.CultureInfo.InvariantCulture, out at_) && at_ >= 0f && at_ < 24f) hour = at_; if (k.rig.follow != null) k.rig.follow.handsOff = true;
            InputSystem.settings.backgroundBehavior = InputSettings.BackgroundBehavior.IgnoreFocus; yield return Until(() => k.Living && !k.rig.Holding, 180f);
            if (!k.Living) { Say(false, "the engine is not running: " + (k.Engine != null ? k.Engine.Failure : "none")); Done(); yield break; }
            yield return new WaitForSeconds(1.5f); k.Hud.CloseAll(); k.Engine.DismissAway(); k.clock.running = false; k.clock.hour = hour;
            string sure = Route.Arg("-answers"); if (sure != null) { try { answers = JsonValue.Parse(File.ReadAllText(sure)); } catch (Exception e) { Say(false, "the answers cannot be read, " + sure + ": " + e.Message); } }
            var only = Route.Arg("-only"); var asked = only != null ? only.Split(',').Select(s => s.Trim()).Where(s => s.Length > 0).ToList() : null; var lands = asked != null ? asked.Select(s => s.Split(':')[0]).Distinct().ToList() : (Route.Arg("-land") ?? TileStreamer.HereId).Split(',').ToList();
            foreach (string id in lands)
            {
                var gate = Array.Find(k.places, q => q.region == id && q.id == SaveKeeper.Arrival); if (gate == null) { Say(false, id + " has no way in: is it in this build?"); continue; }
                if (TileStreamer.HereId != id || Land.Of(id) == null) { k.rig.Return(new List<Rig.Footing> { new Rig.Footing { at = gate.at, facing = gate.facing } }); yield return Until(() => !k.rig.Holding && TileStreamer.HereId == id && Land.Of(id) != null, 180f); w.enabled = true; }
                yield return Until(() => School.Here != null && School.Here.Land_ == id, 30f); var land = Land.Of(id); if (land == null || School.Here == null || School.Here.Land_ != id) { Say(false, id + " did not come in"); continue; }
                // Set down is not travelled: the game itself has to know that they made the journey, or everybody only greets them. By array, because the road takes hours.
                k.Engine.TakeTravelled(); k.Engine.Travel(id, false); string why = null; yield return Until(() => (why = k.Engine.TakeTravelled()) != null, 15f); if (!string.IsNullOrEmpty(why)) Look(id + ": the journey there by array: " + Short(why));
                // The map screen sees that the journey is over a moment later, and carries them to the land's own town if they already stand elsewhere (MapScreen.Watch). Let it see that first.
                yield return new WaitForSeconds(1.5f); yield return Until(() => !MapScreen.Carried && !k.rig.Holding, 90f); w.enabled = true;
                foreach (var s in land.spots) if (asked == null || asked.Contains(s.id)) { yield return Home(id, gate); yield return Visit(s.id); }
                if (play && rounds > 0) yield return Rounds(id, gate, land.spots.Where(s => asked == null || asked.Contains(s.id)).Select(s => s.id).ToList());
                if (Array.IndexOf(args, "-use") >= 0) yield return Uses(id, gate, land.spots.Where(s => asked == null || asked.Contains(s.id)).Select(s => s.id).ToList());
                if (asked != null) foreach (string a in asked) if (a.StartsWith(id + ":", StringComparison.Ordinal) && !land.spots.Any(s => s.id == a)) Say(false, a + " is not in this build of " + id);
            }
            Done();
        }

        /// <summary>Back into the land, if the last place put them down on the neighbour's side of the border: a land's places are known only while one stands in it.</summary>
        IEnumerator Home(string id, NamedPlace gate)
        {
            if (TileStreamer.HereId == id && School.Here != null && School.Here.Land_ == id) yield break;
            k.rig.Return(new List<Rig.Footing> { new Rig.Footing { at = gate.at, facing = gate.facing } }); yield return Until(() => !k.rig.Holding && TileStreamer.HereId == id && School.Here != null && School.Here.Land_ == id, 60f); w.enabled = true;
        }

        static readonly float[] Hours = { 6.5f, 9.5f, 12.5f, 15.5f, 18.5f, 21.5f, 0.5f, 3.5f };
        /// <summary>And these on every other round: some are only there, or open, for an hour or two between the others.</summary>
        static readonly float[] Between = { 4.5f, 7.5f, 17.5f, 20.5f, 22.5f };
        /// <summary>Round the land through the hours, for the tasks that open only when others are done. Nobody is set down and nothing is told twice; what never came to its end is told once, with why.</summary>
        IEnumerator Rounds(string land, NamedPlace gate, List<string> places)
        {
            yield return Home(land, gate); float was = hour, begun = Time.realtimeSinceStartup; quiet = true; int turn = 0;
            for (; turn < rounds; turn++)
            {
                int before = ended + kept;
                foreach (float h in turn % 2 == 0 ? Hours.Concat(Between) : Hours)
                {
                    hour = k.clock.hour = h; yield return null; JsonValue now = null; bool got = false; k.Engine.Spots(land, hour, v => { now = v; got = true; }); yield return Until(() => got, 15f); if (now == null) continue;
                    foreach (var p in now["places"].Items)
                    {
                        string id = Hunts.S(p, "id"); if (!places.Contains(id)) continue; var all = new List<string>(); foreach (var q in p["people"].Items) all.Add(Hunts.S(q, "id")); foreach (var q in p["things"].Items) all.Add(q.AsString());
                        for (int again = 0, had = -1; again < 6 && had != ended + kept; again++) // one thing done may open the next at once
                        {
                            had = ended + kept;
                            foreach (string who in all.Where(q => !string.IsNullOrEmpty(q)))
                            {
                                if (TileStreamer.HereId != land) yield return Home(land, gate); JsonValue page = null; got = false; k.Engine.Speak("spot", id + "." + who + "@" + School.Hour, v => { page = v != null && v["page"] != null && v["page"].IsObject ? v["page"] : null; got = true; }); yield return Until(() => got, 15f);
                                if (page != null) yield return Press(id, id + "." + who, page, 0);
                            }
                        }
                    }
                }
                if (ended + kept == before) break;
            }
            quiet = false; hour = k.clock.hour = was; foreach (var w_ in why) if (w_.Key.StartsWith(land + ":", StringComparison.Ordinal)) Look("never to its end [" + w_.Key + "]: " + w_.Value); why.Clear();
            Look(land + ": " + ended + " tasks played to their end so far, after " + Mathf.Min(turn + 1, rounds) + " rounds and " + ((Time.realtimeSinceStartup - begun) / 60f).ToString("0") + " minutes");
        }

        IEnumerator Visit(string id)
        {
            var ways = School.WaysInto(id); if (ways == null) { Say(false, id + ": there is no way into it"); yield break; }
            k.rig.Return(ways); yield return null; yield return Until(() => !k.rig.Holding, 120f); w.enabled = true; w.frozen = false; yield return new WaitForSeconds(1f); bool hot;
            Say(!School.Off(id, w.transform.position), id + ": set down there: " + k.rig.Landed + (School.Off(id, w.transform.position) ? ", but they stand at " + (-w.transform.position.x).ToString("0") + "/" + (-w.transform.position.z).ToString("0") + ", " + w.transform.position.y.ToString("0") + " m up, in " + (TileStreamer.World != null ? TileStreamer.World.LandAt(w.transform.position) : "?") + (Curtain.Closing ? ", the curtain down" : "") : "")); Say(Waters.Over(w.transform.position, out hot) - w.transform.position.y < 0.3f, id + ": on dry ground"); yield return Shot(id);
            JsonValue now = null; bool got = false; k.Engine.Spots(id.Split(':')[0], hour, v => { now = v; got = true; }); yield return Until(() => got, 15f); if (now == null) { Say(false, id + ": the engine told nothing of this land"); yield break; }
            JsonValue here = null; foreach (var p in now["places"].Items) if (Hunts.S(p, "id") == id) here = p; if (here == null) { Look(id + ": the land knows it, the engine does not"); yield break; }
            var all = new List<string>(); foreach (var p in here["people"].Items) all.Add(Hunts.S(p, "id")); foreach (var t in here["things"].Items) all.Add(t.AsString()); var place = School.Named(id); if (place == null) { Say(false, id + ": they were set down in " + TileStreamer.HereId + ", where nobody knows of it"); yield break; }
            foreach (string who in all.Where(q => !string.IsNullOrEmpty(q)))
            {
                Vector3 at; float yaw; bool thing, within; if (!School.Stood(place, who, w.transform.position.y, out at, out yaw, out thing, out within) && !within) Look(id + "." + who + ": the engine has it, and it has no spot to stand at that is in sight");
                JsonValue page = null; got = false; k.Engine.Speak("spot", id + "." + who + "@" + School.Hour, v => { page = v != null && v["page"] != null && v["page"].IsObject ? v["page"] : null; if (v != null && page == null) said.Add("LOOK " + id + "." + who + " only says: " + Short(Hunts.S(v, "says") + Hunts.S(v, "toast"))); got = true; }); yield return Until(() => got, 15f);
                if (!got) { Say(false, id + "." + who + ": no answer"); continue; } if (page == null) continue;
                yield return Press(id, id + "." + who, page, 0);
            }
            k.Hud.CloseAll(); yield return null;
        }

        /// <summary>Each work on a page once, and the works behind "What else is there?" too.</summary>
        IEnumerator Press(string place, string who, JsonValue page, int deep)
        {
            int letters = 0; foreach (var l in page["text"].Items) letters += (l.AsString() ?? "").Length; if (page["buttons"].Items.Count > 9 || letters > 3600) Look(who + ": a full page, " + page["buttons"].Items.Count + " rows and " + letters + " letters: is it still easy to read?");
            foreach (var b in page["buttons"].Items)
            {
                string id = Hunts.S(b, "id"), label = Hunts.S(b, "label"); bool more = id.StartsWith("rows:", StringComparison.Ordinal) && id != "rows:0"; /* that one leads back */ if (play && id.StartsWith("task:", StringComparison.Ordinal) && id.IndexOf('>') < 0) { if (rounds <= 0 || !over.Contains(id.Substring(5))) yield return Play(who, id, label); continue; } if (play && id.StartsWith("keep:", StringComparison.Ordinal)) { if (Hunts.B(b, "can")) yield return Keep(who, id, label, Hunts.S(b, "under")); continue; } if (!id.StartsWith("work:", StringComparison.Ordinal) && !more) continue;
                if (quiet && !more && pressed.Contains(who + id)) continue; if (quiet && !Hunts.B(b, "can")) continue; if (!more) pressed.Add(who + id);
                if (!Hunts.B(b, "can")) { pressed.Remove(who + id); string under = Hunts.S(b, "under"); if (under.Length > 0) Look(who + " > " + label + ": not now: " + Short(under)); else Say(false, who + " > " + label + ": refused without a word"); continue; }
                JsonValue came = null; bool got = false; var stood = w.transform.position; k.Engine.Reply("spot", who + "@" + School.Hour, id, v => { came = v; got = true; }); yield return Until(() => got, 15f); if (came == null) { Say(false, who + " > " + label + ": nothing came of it"); continue; }
                var next = came["page"]; var goes = came["goes"]; string words = Short(Hunts.S(came, "toast") + Hunts.S(came, "says"));
                if (more) { if (deep < 4 && next != null && next.IsObject) yield return Press(place, who, next, deep + 1); continue; }
                if (goes != null && goes.IsObject)
                {
                    // Taken along, really: it is the one thing here that can put somebody in a river.
                    string to = Hunts.S(goes, "to"); bool left = Crossing.Go(k, to, Hunts.S(goes, "by"), words); yield return Until(() => !Crossing.Out, 120f); yield return new WaitForSeconds(1f); bool hot;
                    Say(left && !School.Off(to, w.transform.position) && Waters.Over(w.transform.position, out hot) - w.transform.position.y < 0.3f, who + " > " + label + ": taken to " + to + ": " + k.rig.Landed); yield return Shot("to-" + to);
                    k.rig.Return(new List<Rig.Footing> { new Rig.Footing { at = stood, facing = 0f } }); yield return null; yield return Until(() => !k.rig.Holding, 60f); w.enabled = true; continue;
                }
                bool any = next != null && next.IsObject || words.Length > 0 || came.Has("wakes") || came.Has("bench") || Hunts.B(came, "sits"); Say(any, who + " > " + label + (any ? ": " + (next != null && next.IsObject ? "opens \"" + Hunts.S(next, "title") + "\" with " + next["buttons"].Items.Count + " rows" : came.Has("bench") ? "a bench, " + Hunts.S(came, "bench") : came.Has("wakes") ? "a night, until " + Hunts.F(came, "wakes") : Hunts.B(came, "sits") ? "sits down" : "") + (words.Length > 0 ? ": " + words : "") : ": an empty answer"));
                if (pages && next != null && next.IsObject) foreach (var n in next["text"].Items) said.Add("       " + Short(n.AsString()));
            }
        }

        /// <summary>One answer of the engine to a button of somebody's page, or null.</summary>
        IEnumerator Ask(string who, string button, Action<JsonValue> then) { JsonValue v = null; bool got = false; k.Engine.Reply("spot", who + "@" + School.Hour, button, q => { v = q; got = true; }); yield return Until(() => got, 15f); then(v); }
        static List<JsonValue> Rows(JsonValue page) { return page == null || !page.IsObject ? new List<JsonValue>() : page["buttons"].Items.ToList(); }

        /// <summary>What they kept, shown to whoever asks for it or used where it opens something (-play). It counts as something new, for a task may open by it.</summary>
        IEnumerator Keep(string who, string id, string label, string thing)
        {
            JsonValue came = null; yield return Ask(who, id, v => came = v); var page = came == null ? null : came["page"]; string name = who + " > " + label + ": " + thing + " [" + id.Substring(5) + "]"; if (page == null || !page.IsObject) { Say(false, name + ": nothing came of it"); yield break; }
            if (Rows(page).Any(q => Hunts.S(q, "id") == id)) { Say(false, name + ": it was shown, and is asked for again"); yield break; }
            kept++; string says = ""; foreach (var n in page["text"].Items) says += n.AsString() + " "; Say(true, name + ": " + Short(says));
        }

        /// <summary>The choice that the clue on this page means, or null: no answers were given, or none of them stands here.</summary>
        string Clue(string task, JsonValue page)
        {
            var of = answers == null ? null : answers[task]; if (of == null || !of.IsObject || page == null || !page.IsObject) return null;
            foreach (var n in page["text"].Items) { string c = n.AsString(); if (c != null && of.Has(c)) return Hunts.S(of, c); } return null;
        }

        /// <summary>A task taken up and played to its end by the engine's own answers (-play).</summary>
        IEnumerator Play(string who, string id, string label)
        {
            string task = id.Substring(5), name = who + " > " + label + " [" + task + "]", words = ""; JsonValue came = null; yield return Ask(who, id, v => came = v); var page = came == null ? null : came["page"];
            if (page == null || !page.IsObject) { Say(false, name + ": the task has no page"); yield break; }
            if (pages) foreach (var n in page["text"].Items) said.Add("       " + Short(n.AsString()));
            if (!Rows(page).Any(q => Hunts.S(q, "id") == id + ">begin")) { var no = new List<string>(); foreach (var n in page["notes"].Items) no.Add(n.AsString()); why[task] = "not now: " + Short(string.Join(" ", no)); Look(name + ": not now: " + Short(string.Join(" ", no))); yield break; }
            bool errands = Errand.Here != null && Errand.Here.enabled; if (errands) Errand.Here.enabled = false; // it would tell of the same marks
            yield return Ask(who, id + ">begin", v => came = v); int marks = 0, presses = 0; string stuck = null; var tried = new HashSet<string>(); string before = null; float hourWas = k.clock.hour; var right = new List<string>(); var wrong = new HashSet<string>(); int at = 0, clues = 0; string asks = null; // the turns that were right so far, and those that were not, each with its place
            while (stuck == null)
            {
                JsonValue hand = null; bool got = false; k.Engine.InHand(v => { hand = v; got = true; }); yield return Until(() => got, 15f); if (!got) { stuck = "FAIL the engine does not say what is in hand"; break; }
                if (hand == null || !hand.IsObject || Hunts.S(hand, "id") != task) break; // done, or let go
                if (marks + presses > (rounds > 0 ? 400 : 120)) { stuck = "LOOK it goes on and on"; break; }
                if (Hunts.F(hand, "of") > 0f)
                {
                    var left = new List<string>(); foreach (var m in hand["left"].Items) left.Add(m.AsString()); string now = string.Join(",", left); if (now != before) { tried.Clear(); before = now; }
                    string next = left.FirstOrDefault(m => !tried.Contains(m)); if (next == null) { stuck = "LOOK none of its marks counts now (" + now + "): " + words; break; } tried.Add(next);
                    if (School.MarkOf(task, next) == null) { stuck = "FAIL the mark " + next + " is not in the land"; break; }
                    // A mark may have hours of its own, or want some seconds to go by first (a cup drunk), or be a round by hand that takes its time.
                    if (rounds > 0) { var opens = hand["opens"]; if (opens != null && opens.IsObject && opens.Has(next)) { int n_ = 0; foreach (var o in opens[next].Items) if (n_++ == 0) { hour = k.clock.hour = Mathf.Repeat((float)(o.AsNumber() ?? 10.0) + 0.1f, 24f); } yield return null; } }
                    JsonValue told = null; float wait = Time.realtimeSinceStartup + (rounds > 0 ? 100f : 0f), soon = Time.realtimeSinceStartup + 4f; for (;;)
                    {
                        told = null; got = false; k.Engine.Reply("task", task + "@" + School.Hour, "did:" + next, v => { told = v; got = true; }); yield return Until(() => got, 15f);
                        if (told == null || rounds <= 0) break; string t_ = Hunts.S(told, "toast"); if (!(t_ == "Not yet." && Time.realtimeSinceStartup < wait || t_.Length == 0 && Time.realtimeSinceStartup < soon)) break; yield return new WaitForSeconds(1f);
                    }
 if (told == null) { stuck = "FAIL no answer at the mark " + next; break; }
                    marks++; string says = Short(Hunts.S(told, "toast")); if (says.Length > 0) words = says; continue;
                }
                yield return Ask(who, id, v => came = v); page = came == null ? null : came["page"]; string state = ""; if (page != null && page.IsObject) foreach (var n in page["notes"].Items) state += n.AsString() + " "; if (state != before) { tried.Clear(); before = state; }
                var rows = Rows(page).Where(q => { string b = Hunts.S(q, "id"); return b.StartsWith(id + ">", StringComparison.Ordinal) && !b.EndsWith(">down", StringComparison.Ordinal) && !b.EndsWith(">begin", StringComparison.Ordinal); }).ToList();
                if (rows.Count == 0) { stuck = "FAIL its page has nothing to press"; break; }
                string set = string.Join(",", rows.Select(q => Hunts.S(q, "id"))); if (set != asks) { asks = set; right.Clear(); wrong.Clear(); at = 0; } bool turns = rounds > 0 && set.Contains(">turn:"); JsonValue row = null;
                // The right turns in the right order: a wrong one starts it over, so what was right is pressed again and the next one tried behind it.
                if (turns) row = at < right.Count ? rows.FirstOrDefault(q => Hunts.S(q, "id") == right[at]) : rows.FirstOrDefault(q => Hunts.B(q, "can") && !wrong.Contains(at + Hunts.S(q, "id")));
                else { var open = rows.Where(q => Hunts.B(q, "can") && !tried.Contains(Hunts.S(q, "id"))).ToList(); bool guess = open.Count > 0 && Hunts.S(open[0], "id").Contains(">guess:"); string sure = guess ? Clue(task, page) : null; if (sure != null) row = open.FirstOrDefault(q => Hunts.S(q, "id").EndsWith(">guess:" + sure, StringComparison.Ordinal));
                    if (row != null) clues++; else if (sure != null) Say(false, name + ": its clue means " + sure + ", and that is refused or not among the choices"); if (row == null && open.Count > 0) row = guess && rounds > 0 ? open[UnityEngine.Random.Range(0, open.Count)] : open[0]; } if (row == null) { stuck = "LOOK it waits: " + Short(string.Join(", ", rows.Select(q => Hunts.S(q, "label") + " (" + Hunts.S(q, "under") + ")"))); break; }
                tried.Add(Hunts.S(row, "id")); yield return Ask(who, Hunts.S(row, "id"), v => came = v); presses++; if (came == null) { stuck = "FAIL no answer to " + Hunts.S(row, "label"); break; }
                string told_ = Short(Hunts.S(came, "toast")); var after = came["page"]; if (told_.Length == 0 && after != null && after.IsObject && Rows(after).Count <= 1) foreach (var n in after["text"].Items) told_ = Short(n.AsString()); if (told_.Length > 0) words = told_;
                if (turns) { string b_ = Hunts.S(row, "id"); if (Hunts.S(came, "toast").Length == 0) { if (at >= right.Count) right.Add(b_); at++; } else { wrong.Add(at + b_); at = 0; tried.Clear(); } }
            }
            if (errands) Errand.Here.enabled = true; hour = k.clock.hour = hourWas;
            if (stuck != null) { yield return Ask(who, id + ">down", v => { }); why[task] = stuck.Substring(5); int times; stuckAt.TryGetValue(task, out times); stuckAt[task] = ++times; if (times >= 3 || stuck.StartsWith("FAIL", StringComparison.Ordinal)) over.Add(task); string rest = name + ": after " + marks + " marks and " + presses + " presses: " + stuck.Substring(5); if (stuck.StartsWith("FAIL", StringComparison.Ordinal)) Say(false, rest); else Look(rest); yield break; }
            // Out of hand is not yet done: what was failed is let go as well. Its button or its own page says which.
            // What can be done again tomorrow says no "Done."; half done it says "Begun."
            bool done = false, begun = false; yield return Ask(who, "home", v => came = v); foreach (var q in Rows(came == null ? null : came["page"])) if (Hunts.S(q, "id") == id) { done = Hunts.S(q, "under") == "Done."; begun = Hunts.S(q, "under") == "Begun."; }
            if (!done) { yield return Ask(who, id, v => came = v); page = came == null ? null : came["page"]; if (page != null && page.IsObject) foreach (var n in page["notes"].Items) { string n_ = n.AsString() ?? ""; if (n_.IndexOf("done this before", StringComparison.Ordinal) >= 0 || !begun && n_.IndexOf("enough for today", StringComparison.Ordinal) >= 0) done = true; } }
            string end = name + ": " + marks + " marks and " + presses + " presses" + (clues > 0 ? ", " + clues + " by the clue" : "") + ": " + words; if (done) { ended++; over.Add(task); why.Remove(task); } else { why[task] = "let go undone: " + words; int times; stuckAt.TryGetValue(task, out times); stuckAt[task] = ++times; if (times >= 3) over.Add(task); } if (done) Say(true, end.Insert(name.Length + 2, "played to its end, ")); else Look(end.Insert(name.Length + 2, "out of hand again, and it does not say that it is done, "));
        }

        void Done()
        {
            int bad = said.Count(s => s.StartsWith("FAIL", StringComparison.Ordinal)); said.Add((bad == 0 ? "ALL PASS" : bad + " FAILED") + ", " + said.Count(s => s.StartsWith("PASS", StringComparison.Ordinal)) + " passed, " + said.Count(s => s.StartsWith("LOOK", StringComparison.Ordinal)) + " to look at"); File.WriteAllLines(file_, said); Application.Quit(bad == 0 ? 0 : 1);
        }
    }
}
