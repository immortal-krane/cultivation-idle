// Every kind of use, once in every land (-only uses [-land azureFoothills,willowmere] [-journey]): stand where the line is shown, press the use
// key as a player does, and say what came of it: a page, words, the body, the save, another scene, or NOTHING. A line that offers the key and
// leads to nothing fails, and so does a page with no words and no button but the way out. A kind a land has not got is no failure.
// No button of any page is pressed: a page is only opened and closed. The use key itself does change the save (sitting, gathering, speaking,
// finding, sailing): play it on a throwaway one. -journey: the journey to each land is made first by the engine (it costs that save spirit
// stones), so that they are counted there as PlacesTour does it; without it most lines of another land offer no key and only that is told.
// Not tried: hunting grounds, lairs, caves and mines, inside the houses and their own home, and sounds (nothing counts what was played).
using System;
using System.Collections;
using System.Collections.Generic;
using System.Linq;
using AscendantDao.Crossplay;
using UnityEngine;
using UnityEngine.InputSystem;
using UnityEngine.UI;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void UsesPart() { More["uses"] = t => t.UsesRun(); }

        /// <summary>One thing to go to: its kind, where one stands, which way one faces, how many of the kind are wanted. `find`: where it is once the ground is in, when that cannot be known before.</summary>
        sealed class Spot_ { public string kind; public Vector3 at; public float yaw; public Func<Vector3?> find; public Vector3 near; }
        sealed class Tally_ { public readonly HashSet<string> lands = new HashSet<string>(), dead = new HashSet<string>(); public int used, nothing, keyless; }
        readonly SortedDictionary<string, Tally_> tallies_ = new SortedDictionary<string, Tally_>(StringComparer.Ordinal); int emptyPages_;

        string Line_()
        {
            foreach (Transform c in k.Hud.Root) { var t = c.GetComponent<Text>(); var r = (RectTransform)c; if (t != null && c.GetComponent<BackdropFollow>() != null && r.anchorMin == new Vector2(0.5f, 0f)) return c.gameObject.activeInHierarchy ? t.text : ""; }
            return "";
        }
        static string Bare_(string s) { return System.Text.RegularExpressions.Regex.Replace(s ?? "", "<[^>]*>", "").Replace("\n", " / "); }

        // ------------------------------------------------------------ the save's row, before and after

        /// <summary>The row as the engine would keep it, every value by its path. Empty when the engine did not give it.</summary>
        IEnumerator RowNow_(Dictionary<string, string> into)
        {
            string row = null; var t = new System.Threading.Thread(() => { try { row = k.Engine.Row(""); } catch (Exception) { row = null; } }) { IsBackground = true }; t.Start();
            yield return Until(() => !t.IsAlive, 25f); into.Clear(); if (row != null && !t.IsAlive) Flat_(JsonValue.Parse(row), "", into);
        }
        static void Flat_(JsonValue v, string path, Dictionary<string, string> into)
        {
            if (v.IsObject) { foreach (var key in v.Keys) if (path.Length > 0 || key != "csum" && key != "sum" && key != "steam" && key != "log" && key != "lastUpdate") Flat_(v[key], path + "." + key, into); }
            else if (v.IsArray) { for (int i = 0; i < v.Items.Count; i++) Flat_(v.Items[i], path + "[" + i + "]", into); }
            else into[path] = v.Stringify();
        }
        static HashSet<string> Differs_(Dictionary<string, string> a, Dictionary<string, string> b)
        {
            var d = new HashSet<string>(); foreach (var p in a) { string other; if (!b.TryGetValue(p.Key, out other) || other != p.Value) d.Add(p.Key); } foreach (var key in b.Keys) if (!a.ContainsKey(key)) d.Add(key); return d;
        }

        // ------------------------------------------------------------ what there is in a land

        static Vector3 Ahead_(float yaw, float far) { return Quaternion.Euler(0f, yaw, 0f) * Vector3.forward * far; }

        List<Spot_> Kinds_(string id, NamedPlace gate)
        {
            var all = new List<Spot_>(); var land = Land.Of(id);
            Action<string, Vector3, float> add = (kind, at, yaw) => all.Add(new Spot_ { kind = kind, at = at, yaw = yaw, near = at });
            if (land != null && land.sites != null)
                foreach (var s in land.sites.sites.OrderBy(q => Level_(q.stand, gate.at)))
                    if (s.kind != "hunt" && s.kind != "king" && s.kind != "lair" && s.kind != "land") add("site " + s.kind + (s.kind == "bench" ? " " + s.look : ""), s.stand, s.yaw);
            foreach (var s in Acts.Stations(k, id)) add("station " + s.kind + (s.kind == "bench" ? " " + s.look : ""), s.stand, s.yaw);
            foreach (var p in Folk.Places(id)) add("named person", p.Value + Ahead_(0f, 1.4f) + Vector3.up * 0.3f, 180f);
            if (land != null && land.crowd != null && land.crowd.people != null)
            {
                var crowd = land.crowd;
                for (int i = 0; i < crowd.people.Length; i++)
                {
                    int n = i; var kind = crowd.people[i].act == Crowd.Act.Keep ? "keeper of the crowd" : "one of the crowd";
                    all.Add(new Spot_ { kind = kind, near = crowd.Where(i), find = () => crowd.Shown(n) == null ? (Vector3?)null : crowd.Shown(n).position + crowd.Shown(n).forward * 1.3f });
                }
            }
            if (School.Here != null)
                foreach (var place in School.Here.All)
                {
                    var q = place; if (q.middle == Vector3.zero) continue;
                    foreach (var t in q.things) { var one = t; if (one.room.Length > 0 || one.inside.Length > 0 || one.shut) continue; all.Add(new Spot_ { kind = q.kind + " thing", near = q.middle, find = () => Stood_(q, one.id) }); }
                    foreach (var p in q.people) { var one = p; all.Add(new Spot_ { kind = q.kind + " person", near = q.middle, find = () => Stood_(q, one.id) }); }
                    foreach (var r in q.rides) { var ride = r; all.Add(new Spot_ { kind = "ride " + ride.kind, near = q.middle, find = () => ride.laid ? (Vector3?)ride.line[0] : null }); }
                }
            foreach (var st in StreetThings.All) if (st != null) foreach (var one in st.things) add("street " + one.words.Split(' ')[0] + " " + one.thing, one.at - Ahead_(one.yaw, one.half.y + 0.5f), one.yaw);
            foreach (var d in Doorway.All) if (d != null && d.kind == Doorway.Kind.Home && !d.Great && d.use.Length == 0) { var out_ = d.DoorAt - d.transform.position; out_.y = 0f; out_.Normalize(); add("house door", d.DoorAt + out_ * 0.9f, YawTo(d.DoorAt + out_, d.DoorAt)); }
            foreach (var f in Ferry.All) add("ferry", f.transform.position, f.transform.eulerAngles.y);
            foreach (var kind in new[] { "stool", "tea", "bench", "stone", "shelter" })
            {
                Rest.Seat seat; if (!Rest.Near(gate.at, 80f, out seat, kind)) continue; var foot = seat.at; foot.y = seat.floor; add("sit: " + kind, foot + seat.face * 0.45f, YawTo(Vector3.zero, seat.face));
            }
            if (Peek.Here != null) { int which; var jar = Peek.Here.Nearest(gate.at, 80f, out which); if (jar != null) { var on = jar.ClosestPoint(gate.at); var back = gate.at - on; back.y = 0f; add("jar, barrel or basket", on + back.normalized * 0.5f, YawTo(back, Vector3.zero)); } }
            if (id == "thousandIsles") add("bell by hand", new Vector3(-9288f, 4.3f, 2265f) + Vector3.forward * 1.5f, 180f);
            if (id == "frostpeak") add("bell by hand", new Vector3(4150.3f * -1f, 186f, 2959.9f) + Vector3.forward * 1.8f, 180f);
            return all;
        }

        Vector3? Stood_(School.Place q, string who)
        {
            Vector3 at; float yaw; bool thing, within; if (!School.Stood(q, who, w.transform.position.y, out at, out yaw, out thing, out within) || within) return null;
            return at + Ahead_(yaw, thing ? 0f : 1.3f);
        }

        // ------------------------------------------------------------ one use

        /// <summary>The open page's words beside its buttons, and its buttons. `bad`: what is wrong with it, or "".</summary>
        string Page_(out string bad)
        {
            bad = ""; Transform page = null; for (int i = k.Hud.Root.childCount - 1; i >= 0 && page == null; i--) { var c = k.Hud.Root.GetChild(i); if (c.gameObject.activeInHierarchy && c.name == k.Hud.Page) page = c; }
            if (page == null) return "\"" + k.Hud.Page + "\"";
            var buttons = page.GetComponentsInChildren<Selectable>().Select(b => b.name).ToList(); var ways = new[] { "Close", "Back", "Leave", "leave", "Not now", "Done" };
            int words = page.GetComponentsInChildren<Text>().Count(t => t.text.Length > 0 && t.text != page.name && t.GetComponentInParent<Selectable>() == null);
            if (words == 0 && buttons.All(n => ways.Any(x => n.EndsWith(x, StringComparison.Ordinal)))) bad = "no words, and no button but the way out";
            return "\"" + page.name + "\" (" + buttons.Count + " buttons, " + words + " lines)";
        }

        /// <summary>The body and the scene as they are now.</summary>
        string Body_() { return (w.pose ?? "") + "|" + (w.riding != null) + "|" + Rest.Seated + "|" + Acts.Working + "|" + (w.figure != null && w.figure.Busy) + "|" + (w.figure != null && w.figure.TargetClip == "Talk"); }
        string Scene_() { return TileStreamer.HereId + "|" + Ferry.Sailing + "|" + (Underground.Now != null) + "|" + AbodeHome.Inside + "|" + Curtain.Closing; }

        /// <summary>Put back as one who walks on: the page closed, up from the seat, off the beast, ashore.</summary>
        IEnumerator LetGo_(NamedPlace gate, string land)
        {
            k.Hud.CloseAll(); yield return null; yield return Until(() => !Ferry.Sailing && !Curtain.Closing, 150f);
            if (Rest.Seated || Acts.Working) { w.steerTo = w.transform.position - w.transform.forward * 4f; yield return Until(() => !Rest.Seated && !Acts.Working, 6f); w.steerTo = null; }
            if (w.riding != null) { w.riding.Leave(); yield return new WaitForSeconds(0.5f); }
            k.Hud.CloseAll();
            if (TileStreamer.HereId != land || Underground.Now != null || AbodeHome.Inside) yield return Put(gate.at, gate.facing);
        }

        /// <summary>The line is shown: the use key, and what came of it.</summary>
        IEnumerator Use_(string land, string kind, int nth)
        {
            var tally = tallies_[kind]; bool mounts = kind == "mount"; string line = mounts ? k.Hud.Helped : Line_(), prompt = mounts ? "(line of keys) ride" : Bare_(line);
            if (!mounts && !line.StartsWith("<b>" + k.rig.controls.Label(k.rig.controls.Interact) + " ", StringComparison.Ordinal)) { tally.keyless++; said.Add("USE " + land + " " + kind + " \"" + prompt + "\": no key offered"); yield break; }
            yield return Until(() => k.Hud.Toasted.Length == 0, 20f); // a message already there would be taken for the answer
            var before = new Dictionary<string, string>(); var still = new Dictionary<string, string>(); var after = new Dictionary<string, string>();
            yield return RowNow_(before); yield return new WaitForSeconds(4f); yield return RowNow_(still); var by_itself = Differs_(before, still); // what changes without any press is not counted
            var m = k.rig.mount; string body = Body_(), scene = Scene_(), toast = k.Hud.Toasted; int found = k.Hud.Discoveries; bool called = m != null && m.Coming;
            // Whoever it was may have walked off while the row was read: then nothing is pressed, or the key would call the beast and be blamed.
            if (!mounts) { line = Line_(); if (!line.StartsWith("<b>" + k.rig.controls.Label(k.rig.controls.Interact) + " ", StringComparison.Ordinal)) { said.Add("LOOK uses: " + land + " " + kind + " \"" + prompt + "\": the line was gone before the key could be pressed, so it was not tried"); yield break; } prompt = Bare_(line); }
            int rung = Wonders.Here != null ? Wonders.Here.Strikes : 0; bool drawn = w.Drawn, struck = false, sword = false;
            bool page = false, words = false, pose = false, moved = false, whistled = false; string saidThat = "", pageIs = "", pageBad = "";
            yield return Press(Key.E, 0.05f); float till = Time.realtimeSinceStartup + 4f;
            while (Time.realtimeSinceStartup < till)
            {
                if (k.Hud.MenuOpen) page = true;
                var on = k.Hud.Toasted; var spoke = Folk.Here != null ? Folk.Here.Spoke : ""; if (on.Length > 0 && on != toast) { words = true; saidThat = on; } if (spoke.Length > 0) { words = true; saidThat = spoke; } if (k.Hud.Discoveries > found) words = true;
                if (Wonders.Here != null && Wonders.Here.Strikes > rung) struck = true; if (w.Drawn != drawn) sword = true; if (Body_() != body) pose = true; if (Scene_() != scene) moved = true; if (!called && m != null && m.Coming) whistled = true;
                yield return null;
            }
            if (k.Hud.MenuOpen) pageIs = Page_(out pageBad);
            yield return RowNow_(after); var changed = Differs_(still, after); changed.ExceptWith(by_itself); bool state = still.Count > 0 && after.Count > 0 && changed.Count > 0;
            var came = new List<string>(); if (page) came.Add("page " + pageIs); if (words) came.Add("words \"" + Bare_(saidThat.Length > 160 ? saidThat.Substring(0, 157) + "..." : saidThat) + "\""); if (pose) came.Add("pose"); if (struck) came.Add("struck"); if (sword) came.Add("the sword"); if (moved) came.Add("scene"); if (state) came.Add("state " + changed.First());
            bool nothing = came.Count == 0 || whistled && !mounts; tally.used++; if (nothing) { tally.nothing++; tally.dead.Add(land); }
            string told = "USE " + land + " " + kind + " \"" + prompt + "\": " + (nothing ? "NOTHING" + (whistled ? " (the mount was called instead)" : "") : string.Join(" | ", came)); said.Add(told);
            if (nothing) Say(false, "uses: " + told.Substring(4)); else if (pageBad.Length > 0) { emptyPages_++; Say(false, "uses: " + land + " " + kind + " \"" + prompt + "\" opens an empty page: " + pageBad); }
            else if (came.Count == 1 && state) said.Add("LOOK uses: " + land + " " + kind + " \"" + prompt + "\": only the save changed (" + changed.First() + "), and nothing was seen");
            if (nothing || pageBad.Length > 0) yield return Shot("uses-" + land + "-" + kind.Replace(' ', '-').Replace(':', '-') + "-" + nth);
        }

        // ------------------------------------------------------------ round the lands

        IEnumerator UsesRun()
        {
            Keys(); k.Hud.CloseAll(); float hourWas = k.clock.hour; k.clock.hour = 10f; var mount = k.rig.mount; bool journey = Array.IndexOf(Environment.GetCommandLineArgs(), "-journey") >= 0; tallies_.Clear(); emptyPages_ = 0;
            var lands = (Route.Arg("-land") != null ? Route.Arg("-land").Split(',').ToList() : k.places.Select(p => p.region).Distinct().ToList());
            foreach (var id in lands)
            {
                var gate = k.Spot(id, SaveKeeper.Arrival); if (gate == null) { said.Add("LOOK uses: " + id + " has no way in in this build, so nothing was tried there"); continue; }
                k.clock.hour = 10f; yield return Put(gate.at, gate.facing); yield return Until(() => TileStreamer.HereId == id && Land.Of(id) != null && School.Here != null && School.Here.Land_ == id, 90f);
                if (TileStreamer.HereId != id || Land.Of(id) == null) { Say(false, "uses: " + id + " did not come in"); continue; }
                if (journey) { k.Engine.TakeTravelled(); k.Engine.Travel(id, false); string why = null; yield return Until(() => (why = k.Engine.TakeTravelled()) != null, 15f); if (!string.IsNullOrEmpty(why)) said.Add("LOOK uses: " + id + ": the journey there was refused: " + why); }
                yield return new WaitForSeconds(3f); Counted(id, "uses in " + id);
                var all = Kinds_(id, gate);
                foreach (var group in all.GroupBy(s => s.kind).ToList())
                {
                    Tally_ tally; if (!tallies_.TryGetValue(group.Key, out tally)) tallies_[group.Key] = tally = new Tally_();
                    int got = 0, tried = 0;
                    foreach (var s in group.OrderBy(q => Level_(q.near, gate.at)))
                    {
                        if (got >= (group.Key.EndsWith(" thing") || group.Key.EndsWith(" person") ? 2 : 1) || tried >= 4) break; tried++;
                        yield return LetGo_(gate, id);
                        Vector3 at = s.at; float yaw = s.yaw;
                        if (s.find != null)
                        {
                            // Near first, so that whoever or whatever it is is there to be stood before.
                            yield return StandBy_(s.near + new Vector3(0f, 0.5f, 0f), 0f); Vector3? there = null; yield return Until(() => (there = s.find()) != null, 8f); if (there == null) continue;
                            at = there.Value; yaw = YawTo(at, s.near);
                        }
                        yield return StandBy_(at, yaw);
                        if (s.find != null) { var there = s.find(); if (there != null) { yaw = YawTo(there.Value, w.transform.position) + 180f; yield return StandBy_(there.Value, yaw); } }
                        yield return Until(() => Line_().Length > 0, 4f); if (Line_().Length == 0) continue;
                        got++; tally.lands.Add(id); yield return Use_(id, group.Key, got);
                    }
                }
                // The beast: nothing is written at the foot for it, only in the line of keys.
                if (mount != null)
                {
                    yield return LetGo_(gate, id); yield return StandBy_(gate.at, gate.facing); mount.ReturnTo(w.transform.position + w.transform.right * 2.2f, w.transform.rotation); yield return new WaitForSeconds(1.5f);
                    Tally_ tally; if (!tallies_.TryGetValue("mount", out tally)) tallies_["mount"] = tally = new Tally_();
                    if (Line_().Length == 0 && k.Hud.Helped.Contains(" ride ")) { tally.lands.Add(id); yield return Use_(id, "mount", 1); }
                }
                yield return LetGo_(gate, id);
                System.IO.File.WriteAllText(System.IO.Path.Combine(dir, "savecheck-uses.sofar"), string.Join("\n", said) + "\n");
            }
            said.Add("LOOK uses: by kind: lands it was used in, uses, uses that did nothing, lines that offered no key");
            foreach (var t in tallies_) said.Add("LOOK uses:   " + t.Key + ": " + t.Value.lands.Count + " of " + lands.Count + " lands, " + t.Value.used + " used, " + t.Value.nothing + " nothing" + (t.Value.dead.Count > 0 ? " (" + string.Join(", ", t.Value.dead) + ")" : "") + ", " + t.Value.keyless + " without a key");
            int used = tallies_.Values.Sum(t => t.used), dead = tallies_.Values.Sum(t => t.nothing);
            if (used == 0) Say(false, "uses: not one use was tried"); else if (dead == 0 && emptyPages_ == 0) Say(true, "uses: " + used + " uses of " + tallies_.Values.Count(t => t.used > 0) + " kinds in " + lands.Count + " lands each led to something");
            k.clock.hour = hourWas;
        }
    }
}
