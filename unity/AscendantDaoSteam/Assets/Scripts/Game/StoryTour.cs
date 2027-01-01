// Plays each side story's beats in the packaged game, as a player would meet them: goes to the place, sets the hour and the
// sky the beat asks for, sits, talks or presses, and says which beats showed. Start it with -stories so seat waits are short.
//
//   AscendantDao.exe -savecheck stories -stories -account <dir> -out <dir> [-only <part of a story id>] [-shots]
//   ... -turns: only this, with lines as long as in play: two tales that speak in the same moment each have their turn.
//
//   ... -other: where a story lets one choose, the other way.
//
// WAITS: a small thing the build has not got yet, or the owner has something to decide; it is no fault.
// savecheck-stories.txt: PASS when the beat showed ([Stories] beat line), FAIL when it did not, LOOK when the tour could not
// set the beat up (nobody of the town close by, a person not at their place). It never shows a beat itself.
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
    public sealed class StoryTour : MonoBehaviour
    {
        SaveKeeper k; Walker w; Folk f; string dir; bool shots; readonly List<string> said = new List<string>();

        static IEnumerator Tap(Key key, float after = 0.6f)
        {
            InputSystem.QueueStateEvent(Keyboard.current, new KeyboardState(key)); yield return new WaitForSeconds(0.08f);
            InputSystem.QueueStateEvent(Keyboard.current, new KeyboardState()); yield return new WaitForSeconds(after);
        }

        IEnumerator Until(Func<bool> so, float seconds) { float end = Time.realtimeSinceStartup + seconds; while (!so() && Time.realtimeSinceStartup < end) yield return null; }
        static Vector3 Flat(Vector3 v) { v.y = 0f; return v; }
        static float Yaw(Vector3 d) { return Mathf.Atan2(d.x, d.z) * Mathf.Rad2Deg; }

        IEnumerator Put(Vector3 at, float yaw)
        {
            k.rig.Return(new List<Rig.Footing> { new Rig.Footing { at = at, facing = yaw } }); yield return null;
            yield return Until(() => !k.rig.Holding, 90f); w.enabled = true; k.rig.follow.yaw = yaw; yield return new WaitForSeconds(0.8f);
        }

        /// <summary>A spot from the book has no height (0): it is looked for round the ground there. The rig only tries 12.6 m up and down, and high land lies far above that;
        /// it then set the walker back where they had last stood, and whatever was asked for was put away again.</summary>
        IEnumerator Near(Vector3 at, float yaw)
        {
            if (Mathf.Abs(at.y) < 0.01f && k.rig.streamer != null) at.y = k.rig.streamer.CoarseHeight(at.x, at.z);
            k.rig.ReturnNear(at, yaw); yield return null;
            yield return Until(() => !k.rig.Holding, 90f); w.enabled = true; yield return new WaitForSeconds(0.8f);
            if (k.rig.Astray) said.Add("LOOK (could not set up) nowhere to stand near " + (-at.x).ToString("0") + " E, " + (-at.z).ToString("0") + " N, " + at.y.ToString("0") + " m up: " + k.rig.Landed);
        }

        /// <summary>Why nobody was beside the walker at the press: how far the person is, whether drawn, what they are doing, and whether the walker is abroad.</summary>
        string Why(Crowd crowd, int by)
        {
            var me = w.transform.position; var t = crowd.Shown(by); var at = t != null ? t.position : crowd.Where(by);
            return "; person " + by + " " + Flat(at - me).magnitude.ToString("0.0") + " m off, " + (at.y - me.y).ToString("0.0") + " m up, drawn " + (t != null) + ", " + crowd.Doing(by) + ", free " + crowd.Free(by) + ", beside " + crowd.Beside(me, 2.2f) + ", holding " + k.rig.Holding + ", walker on " + w.enabled + ", flying " + w.Flying + ", under " + (Underground.Now != null) + ", riding " + (w.riding != null) + ", hour " + k.clock.hour.ToString("0.0");
        }

        IEnumerator Up(Func<Vector3> to, float gap, float seconds)
        {
            float end = Time.realtimeSinceStartup + seconds;
            while (Flat(to() - w.transform.position).magnitude > gap && Time.realtimeSinceStartup < end) { w.steerTo = to(); k.rig.follow.yaw = Yaw(Flat(to() - w.transform.position)); yield return null; }
            w.steerTo = null; yield return new WaitForSeconds(1f);
        }

        IEnumerator Shot(string what) { if (!shots) yield break; ScreenCapture.CaptureScreenshot(Path.Combine(dir, "story-" + what + ".png")); yield return new WaitForSeconds(0.5f); }

        public IEnumerator Run(SaveKeeper keeper, string file)
        {
            k = keeper; w = k.rig.walker; dir = Path.GetDirectoryName(file); shots = Array.IndexOf(Environment.GetCommandLineArgs(), "-shots") >= 0;
            InputSystem.settings.backgroundBehavior = InputSettings.BackgroundBehavior.IgnoreFocus;
            if (Keyboard.current == null) InputSystem.AddDevice<Keyboard>();
            yield return Until(() => k.Living && !k.rig.Holding, 120f);
            yield return new WaitForSeconds(1.5f); k.Hud.CloseAll(); k.Engine.DismissAway(); k.clock.running = false; k.clock.hour = 10f; f = Folk.Here;
            var st = Stories.Here; string only = Route.Arg("-only"), onLand = Route.Flag("-chain") ? null : Route.Arg("-land"); // -chain: a story that goes on in another land is followed there; -only takes several, with commas
            if (f == null || st == null || !k.Engine.Folk) { Done(file, "FAIL no folk or no stories in this build"); yield break; }
            said.Add((Stories.Loud ? "PASS" : "FAIL") + " started with -stories");
            if (Route.Flag("-turns")) { yield return Turns(st); Done(file, null); yield break; }
            int tried = 0;
            foreach (var story in Stories.Book)
            {
                if (only != null && !only.Split(',').Any(o => story.id.Contains(o)) || onLand != null && story.land != onLand) continue;
                if (Land.Now == null || Land.Now.id != story.land)
                {
                    var gate = Array.Find(k.places, q => q.region == story.land && q.id == SaveKeeper.Arrival); if (gate == null) { said.Add("LOOK " + story.id + ": nowhere to arrive in " + story.land); continue; }
                    yield return Put(gate.at, gate.facing); yield return Until(() => Land.Of(story.land) != null && f.Land_ == story.land, 90f);
                }
                var land = Land.Of(story.land); if (land == null) { said.Add("LOOK " + story.id + ": " + story.land + " is not in this build"); continue; }
                tried++; Stories.Alone = story.beats.Length > 0 && story.beats[0].small ? story.id : ""; yield return Until(() => !st.Loading_, 20f);
                foreach (var b in story.beats) yield return Beat(story, b, land, st);
                Stories.Alone = "";
                Weather.Here?.Hold("clear"); k.clock.hour = 10f;
            }
            if (tried == 0) said.Add("FAIL no story was tried" + (only != null ? ", asked for \"" + only + "\"" : "") + (onLand != null ? ", asked for the land " + onLand : "")); // a LOOK above says so where its land is not in this build
            yield return InTurn(st);
            if (Route.Flag("-pages"))
            {
                if (elders > 0) said.Add((elderPages > 0 ? "PASS " : "FAIL ") + "with a cultivator in Qi Refining, an elder opened a page " + elderPages + " times of " + elders);
                if (towns > 0) said.Add("LOOK somebody of the town opened a page " + townPages + " times of " + towns + " (a farmer and the like never have one)");
            }
            k.Save(); yield return new WaitForSeconds(1f); k.Session.Flush(); Done(file, null);
        }

        static readonly Dictionary<string, float[]> Looks = new Dictionary<string, float[]> { { "firstBowl/dawn", new[] { 6.5f, 12f } }, { "venomGoes/dusk", new[] { 19f } }, { "venomGoes/dawn", new[] { 6f } } };

        bool Showed(Stories st, Stories.Beat b) { return st.Shown_.Contains(b.story + "/" + b.name); }

        IEnumerator Beat(Stories.Story story, Stories.Beat b, Land land, Stories st)
        {
            string key = story.id + "/" + b.name, how = "";
            if (b.small)
            {
                string lacks = st.Lacks_(b); if (b.waits) { said.Add("WAITS " + key + ": for the owner"); yield break; } if (lacks.Length > 0) { said.Add("WAITS " + key + ": the kit has no " + lacks); yield break; }
                var barred = b.bars.FirstOrDefault(q => st.Shown_.Contains(q)); if (barred != null && b.barNights == 0 && b.barNoons == 0) { said.Add("SHUT " + key + ": " + barred + " was chosen (play it with " + (Route.Flag("-other") ? "no " : "") + "-other)"); yield break; }
                if (Route.Flag("-other") && b.bars.Any(q => { var o = story.beats.FirstOrDefault(x => x.key == q); return o != null && Array.IndexOf(story.beats, o) > Array.IndexOf(story.beats, b) && o.bars.Contains(b.key); })) { said.Add("SHUT " + key + ": left alone, for the other way"); yield break; }
                var first = b.afters.FirstOrDefault(q => !st.Shown_.Contains(q)); if (first != null && (b.least == 0 || b.afters.Count(q => st.Shown_.Contains(q)) < b.least)) { said.Add((first.StartsWith(story.id + "/") ? "SHUT " : "LOOK (could not set up) ") + key + ": it comes after " + first + ", which was not shown"); yield break; }
                bool? past = null; if (b.unless.Length > 0) { int cut = b.unless.IndexOf('|'); k.Engine.Beside(b.unless.Substring(0, cut), b.unless.Substring(cut + 1), v => past = v != null && Hunts.B(v, "done")); yield return Until(() => past.HasValue, 5f); }
                if (past == true) { said.Add("SHUT " + key + ": " + b.unless + " is done in this save (play it with one where it is not)"); yield break; }
                if (b.beaten.Length > 0) { st.Fell_(b.beaten); how = "told that a " + b.beaten + " fell; "; }
                for (int i = 0; i < b.nights; i++) yield return Pass(23.8f, 0.2f); for (int i = 0; i < b.noons; i++) yield return Pass(11.8f, 12.2f);
            }
            if (b.needs.Length > 0) { yield return Make(b.needs, land); var back = Land.Of(story.land); if (back != null) land = back; } // a need in another land goes there and comes home
            Weather.Here?.Hold(b.sky == "wet" ? "rain" : "clear");
            k.clock.hour = b.from >= 0f ? Mathf.Repeat(b.from + 0.2f, 24f) : 10f;
            if (b.found.Length > 0)
            {
                var s = land.sites.Find(b.found); if (s == null) { said.Add("FAIL " + key + ": no place " + b.found); yield break; }
                if (b.found == f.Found || Done(b.found)) { yield return Put(s.stand, s.yaw); how = "found on the way here"; } // found in this very run, by a beat before: its line has to come like any other
                else { yield return Put(s.stand, s.yaw); if (s.kind == "secret") { yield return Until(() => f.Says && f.Near_ == "secret|" + s.id, 4f); yield return Uncover("secret|" + s.id); yield return Tap(Key.E, 1.2f); } how = "came to " + s.id; }
            }
            else if (b.hold > 0)
            {
                var s = land.sites.Find(b.site); if (s == null) { said.Add("FAIL " + key + ": no place " + b.site); yield break; }
                yield return Put(s.stand, s.yaw); yield return new WaitForSeconds(1f); int was = Discovered();
                for (int i = 0; i < b.hold; i++) { yield return Tap(Key.E, 1.2f); said.Add((Discovered() == was ? "PASS " : "FAIL ") + key + ": press " + (i + 1) + " held, not searched (" + f.Near_ + ")"); }
                yield return Tap(Key.E, 1.5f); said.Add((Discovered() == was + 1 ? "PASS " : "FAIL ") + key + ": press " + (b.hold + 1) + " searches it"); yield break;
            }
            else if (b.seat.Length > 0)
            {
                var s = land.sites.sites.FirstOrDefault(q => q.kind == "seat" && string.Equals(q.name, b.seat, StringComparison.OrdinalIgnoreCase)); if (s == null) { said.Add("FAIL " + key + ": no seat " + b.seat); yield break; }
                var face = Quaternion.Euler(0, s.yaw, 0) * Vector3.forward; yield return Put(s.stand - face * 1.4f, s.yaw); yield return Up(() => s.stand, 0.6f, 4f);
                yield return Until(() => Acts.Here != null && Acts.Here.Says, 4f); for (int n = 0; n < 6 && Stories.KeyIsIts; n++) yield return Tap(Key.E, 1f); // what there is to look at is asked first, and answered
                yield return Tap(Key.E, 2.5f); how = "sat at " + s.name + " (" + (Acts.Here != null && Acts.Here.At != null ? Acts.Here.At.name : "not sitting") + ")";
            }
            else if (b.prop.Length > 0 || b.body.Length > 0 || b.room.Length > 0) { var met = new string[1]; yield return Beside(story, b, land, st, met); how += met[0]; }
            else if (b.spoke.StartsWith("spot|")) { var met = new string[1]; yield return Host(b.spoke, met); how += met[0]; }
            else if (b.spoke.Length > 0) { var talked = new string[1];
                for (int go = 0; go < 3; go++) // a tale's own line goes before a small story's, and of the small ones there is one at a talk: where another had this talk, they are spoken to again, as a player would
                {
                    int had = st.Shown_.Count(); talked[0] = ""; yield return Talk(b.spoke, land, talked, b.point ? new Vector3(-b.en.x, 0f, -b.en.y) : (Vector3?)null);
                    if (!b.small || b.spoke != "towns") break; yield return Until(() => Showed(st, b), 20f); if (Showed(st, b) || st.Shown_.Count() == had) break;
                    if (go < 2) { how += "another tale had the talk; "; yield return Until(() => f.Spoke.Length == 0 && !f.PageOpen, 20f); }
                }
                how += talked[0]; }
            else if (b.cast.Length > 0) { var p = Folk.Places(story.land).FirstOrDefault(q => q.Key == b.cast); yield return Near(p.Value, 0f); how = "stood by " + b.cast; }
            else if (b.point)
            {
                float up; High.TryGetValue(key, out up); yield return Near(new Vector3(-b.en.x, up, -b.en.y), 0f); how = "stood at " + b.en;
                if (b.verb.Length > 0) { yield return Until(() => Stories.Speaking, 4f); how += Stories.Speaking ? ", asked to " + b.verb + " and pressed" : ", NOT asked to " + b.verb; yield return Tap(Key.E, 1f); }
            }
            else if (b.site.Length > 0)
            {
                var s = land.sites.Find(b.site); if (s == null) { said.Add("FAIL " + key + ": no place " + b.site); yield break; }
                yield return Put(s.stand, s.yaw); how = "stood at " + s.id; Vector2 onto;
                if (Onto.TryGetValue(key, out onto)) { yield return Near(new Vector3(-onto.x, 1.35f, -onto.y), s.yaw); how += ", went out by its boards from " + onto; }
                if (b.dry) // first out into the water, where it must not be asked; then back to the stand on the shore, where it must
                {
                    yield return Up(() => s.at, 1.2f, 9f); var wet = w.transform.position; float deep = Waters.Over(wet, out _) - wet.y;
                    said.Add((deep <= 0.1f ? "LOOK (could not set up) " : Stories.Speaking ? "FAIL " : "PASS ") + key + ": not asked while standing in " + deep.ToString("0.0") + " m of water");
                    yield return Put(s.stand, s.yaw);
                }
                if (b.verb.Length > 0) { if (!b.dry && !b.way) yield return Up(() => s.at, 1.2f, 9f); yield return Until(() => Stories.Speaking, 3f); bool asked = Stories.Speaking;
                    if (!asked && ByAir.Contains(key)) { w.Teleport(s.at + Vector3.up * 12f, s.yaw); w.Fly(); yield return Until(() => Stories.Speaking, 4f); asked = Stories.Speaking; how += ", flown over it"; }
                    yield return Tap(Key.E, 1f); how += asked ? ", asked to " + b.verb + " and pressed" : ", NOT asked to " + b.verb; }
            }
            yield return Until(() => Showed(st, b), 30f); // the engine's own words are read first
            bool ok = Showed(st, b), unset = b.spoke.Length > 0 && how.Contains("nobody of the") || how.StartsWith("cannot") || b.spoke == "towns" && how.EndsWith(": "); said.Add((ok ? "PASS " : unset ? "LOOK (could not set up) " : "FAIL ") + key + ": " + how + " at " + k.clock.hour.ToString("0.0") + (b.sky.Length > 0 ? ", sky " + b.sky : ""));
            if (ok && (b.verb.Length > 0 || b.seat.Length > 0 || b.note.Length > 0)) yield return Shot(story.id + "-" + b.name);
            // Things a story sets out at an hour (the rice bowl, the idol's bowl): with -shots, a picture from the stand and one close, at each hour asked.
            float[] hours; if (shots && b.site.Length > 0 && b.verb.Length == 0 && Looks.TryGetValue(key, out hours))
            {
                var s = land.sites.Find(b.site);
                foreach (var h in hours) { k.clock.hour = h; yield return Put(s.stand, s.yaw); yield return new WaitForSeconds(1.5f); string at = ((int)h).ToString("00") + ((int)(h * 60f) % 60).ToString("00");
                    yield return Shot(story.id + "-" + b.name + "-" + at + "-stand"); yield return Up(() => s.at, 4f, 6f); k.rig.follow.yaw = Yaw(Flat(s.at - w.transform.position)); yield return new WaitForSeconds(1f); yield return Shot(story.id + "-" + b.name + "-" + at + "-near"); }
            }
            if (Acts.Here != null && Acts.Here.At != null) { yield return Tap(Key.E, 1f); } k.Hud.CloseAll(); yield return new WaitForSeconds(0.5f);
        }

        /// <summary>A midnight or a noon goes by, by the clock.</summary>
        IEnumerator Pass(float from, float to) { k.clock.hour = from; yield return new WaitForSeconds(0.3f); k.clock.hour = to; yield return new WaitForSeconds(0.3f); }

        /// <summary>Up to a small thing, to somebody set down for a story, or down to a point of a cavern; and there the key.</summary>
        IEnumerator Beside(Stories.Story story, Stories.Beat b, Land land, Stories st, string[] how)
        {
            Vector3 at = Vector3.zero; string what = b.prop + b.body + b.room, room = b.room; var prop = Stories.Props_.FirstOrDefault(p => p.id == b.prop); if (prop != null && prop.room.Length > 0) room = prop.room;
            if (room.Length > 0)
            {
                if (Underground.Now == null || Underground.Now.Room != room)
                {
                    var hidden = land.sites.sites.Where(q => q.kind == "hidden" || q.kind == "secret").OrderBy(q => Underground.All.Where(u => u.room != null && u.room.EndsWith(room)).Select(u => Flat(u.transform.position - q.at).magnitude).DefaultIfEmpty(9e9f).Min()).FirstOrDefault();
                    Underground way = null; foreach (var s in land.sites.sites.Where(q => q.kind == "hidden")) { if (way != null) break; if (!s.id.Contains("Cave") && s != hidden) continue; yield return Put(s.stand, s.yaw); yield return new WaitForSeconds(1.5f); way = Underground.All.FirstOrDefault(u => u.room != null && u.room.EndsWith(room)); }
                    if (way == null) { how[0] = "cannot find the way into " + room; yield break; }
                    w.enabled = true; w.Teleport(way.transform.TransformPoint(new Vector3(0f, 0.3f, 5f)), way.transform.eulerAngles.y + 180f); yield return new WaitForSeconds(1f);
                    w.steerTo = way.transform.TransformPoint(way.entry.center); yield return Until(() => Underground.Now == way && way.Loaded, 30f); w.steerTo = null; yield return new WaitForSeconds(1.5f);
                    if (Underground.Now != way) { how[0] = "cannot get into " + room; yield break; }
                }
                if (b.room.Length > 0) at = Underground.Now.Plan.transform.TransformPoint(b.cave); else yield return Until(() => st.Stands_(b.prop, out at), 8f);
            }
            else
            {
                var body = Stories.Bodies_.FirstOrDefault(p => p.id == b.body); var spot = prop != null ? new Vector3(-prop.en.x, float.IsNaN(prop.high) ? 0f : prop.high, -prop.en.y) : new Vector3(-body.en.x, 0f, -body.en.y);
                if (body != null && body.site.Length > 0) { var s = land.sites.Find(body.site); if (s == null) { how[0] = "no place " + body.site; yield break; } spot = s.stand; }
                if (prop != null && !float.IsNaN(prop.high)) yield return Put(spot + Vector3.up * 0.3f + Quaternion.Euler(0f, prop.face + 180f, 0f) * Vector3.forward * 1.4f, prop.face); else yield return Near(spot + Vector3.right * 1.6f, 270f);
                yield return Until(() => b.prop.Length > 0 ? st.Stands_(b.prop, out at) : st.Present_(b.body, out at), 25f);
            }
            if (at == Vector3.zero) { how[0] = what + " does not stand there"; yield break; }
            for (int side = 0; side < 8 && (side == 0 || b.verb.Length > 0 && st.Asking_ != b.key); side++)
            {
                var off = Quaternion.Euler(0f, side * 45f, 0f) * Vector3.forward * Mathf.Min(1.5f, b.within * 0.75f); RaycastHit h; var from = at + off + Vector3.up * 1.6f;
                if (!Physics.Raycast(from, Vector3.down, out h, 3.2f, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore) || h.normal.y < 0.6f) continue;
                w.enabled = true; float yaw = Yaw(-off); w.Teleport(h.point + Vector3.up * 0.1f, yaw); k.rig.follow.yaw = yaw; yield return new WaitForSeconds(0.6f); if (b.verb.Length > 0) yield return Until(() => st.Asking_ == b.key, 1.5f);
            }
            how[0] = "at " + what + ", " + Flat(w.transform.position - at).magnitude.ToString("0.0") + " m from it"; if (b.verb.Length == 0) yield break;
            bool asked = st.Asking_ == b.key; how[0] += asked ? ", asked \"" + b.ask + "\" and pressed" : ", NOT asked (" + st.Asking_ + ")"; if (asked) { yield return Shot(story.id + "-" + b.name + "-before"); yield return Tap(Key.E, 1f); }
        }

        /// <summary>Somebody of a new place: "spot|land:place.person".</summary>
        IEnumerator Host(string who, string[] how)
        {
            string of = who.Substring(5), id = of.Substring(of.LastIndexOf('.') + 1), name = of.Substring(0, of.LastIndexOf('.')); var school = School.Here; School.Place place = null;
            var spot = Array.Find(k.places, q => q.id == name || q.id == name.Substring(name.IndexOf(':') + 1)); if (spot != null) yield return Put(spot.at, spot.facing);
            yield return Until(() => (place = school != null ? school.All.Find(p => p.name == name) : null) != null, 10f); if (place == null) { how[0] = "cannot find " + name; yield break; }
            if (spot == null) yield return Near(place.middle, 0f);
            var one = place.people.Find(p => p.id == id); yield return Until(() => one != null && one.body != null && one.body.go != null, 25f);
            if (one == null || one.body == null || one.body.go == null) { how[0] = "cannot find " + id + " out of doors at " + name + " at this hour"; yield break; }
            yield return Near(one.body.go.transform.position + Vector3.right * 1.8f, 270f); yield return Up(() => one.body.go != null ? one.body.go.transform.position : w.transform.position, 1.7f, 10f); yield return Until(() => f.Says, 3f); yield return Tap(Key.E, 1.5f); how[0] = "spoke with " + id + " (" + f.Near_ + "): " + f.Spoke; k.Hud.CloseAll();
        }

        /// <summary>Once nothing waits any more: every line that began was told to its end, none twice, and each could be seen as long as it asked.</summary>
        IEnumerator InTurn(Stories st)
        {
            yield return Until(() => !st.Busy_, 60f); said.Add(st.Busy_ ? "FAIL lines still wait after a minute, now at " + st.Telling_ : "PASS no line waits any more");
            var lost = Stories.Book.SelectMany(s => s.beats).Where(b => b.line.Length > 0 && Showed(st, b) && !st.Told_.Any(t => t.key == b.story + "/" + b.name)).Select(b => b.story + "/" + b.name).ToArray();
            said.Add(lost.Length == 0 ? "PASS every line that began was told to its end" : "FAIL begun and never told to the end: " + string.Join(", ", lost));
            var twice = st.Told_.GroupBy(t => t.key).Where(g => g.Count() > 1).Select(g => g.Key).ToArray(); var brief = st.Told_.Where(t => t.had < t.asked - 1.1f).Select(t => t.key + " " + t.had.ToString("0.0") + " of " + t.asked.ToString("0.0") + " s").ToArray();
            said.Add((st.Told_.Count > 0 && twice.Length == 0 ? "PASS " : "FAIL ") + st.Told_.Count + " lines told, none twice" + (twice.Length > 0 ? ", BUT " + string.Join(", ", twice) : ""));
            said.Add((brief.Length == 0 ? "PASS " : "FAIL ") + "each could be read to its end" + (brief.Length > 0 ? ", BUT " + string.Join(", ", brief) : ""));
        }

        /// <summary>
        /// Wei Zhaoyan has two things to say at once to who has met them and laid the Hollow Swordsman down (the save of `story-check.py <name> turns`): the end of
        /// that tale first, then the unrusted sword. The first is covered by another word, and the listener goes to another land meanwhile.
        /// </summary>
        IEnumerator Turns(Stories st)
        {
            const string id = "fallenBattlefield", first = "generalStands/laid", second = "unrustedSword/wei", away = "southernWilds"; if (Land.Now == null || Land.Now.id != id) yield return Arrive(id);
            var land = Land.Of(id); if (land == null) { said.Add("FAIL " + id + " is not there"); yield break; }
            yield return new WaitForSeconds(6f); var how = new string[1]; yield return Talk("cast|weiZhaoyan", land, how);
            yield return Until(() => st.Telling_.Length > 0, 20f); said.Add((st.Telling_ == first ? "PASS " : "FAIL ") + "the end of a tale speaks first: " + st.Telling_ + " (" + how[0] + ")");
            yield return Until(() => st.Waits_(second), 3f); said.Add((st.Waits_(second) ? "PASS " : "FAIL ") + "and the other line waits"); yield return Shot("turns-1");
            const string other = "A word of the game's own."; k.Hud.Toast(other, 2f); yield return new WaitForSeconds(0.5f); said.Add((k.Hud.Toasted == other ? "PASS " : "FAIL ") + "the game's own word may cover it");
            yield return Until(() => k.Hud.Toasted.Contains("You laid him down"), 6f); said.Add((k.Hud.Toasted.Contains("You laid him down") ? "PASS " : "FAIL ") + "and then the line comes back"); yield return Shot("turns-2");
            yield return Arrive(away); yield return Until(() => st.Told_.Any(t => t.key == second), 60f);
            int a = st.Told_.FindIndex(t => t.key == first), b = st.Told_.FindIndex(t => t.key == second);
            said.Add((a >= 0 && b > a && st.Told_[b].began >= st.Told_[a].ended ? "PASS " : "FAIL ") + "the second is told after the first has ended, though the listener has walked on: " + string.Join(", ", st.Told_.Select(t => t.key + " in " + t.land)));
            said.Add((b >= 0 && st.Told_[b].land == away ? "PASS " : "FAIL ") + "and over the border, in " + (b >= 0 ? st.Told_[b].land : "no land")); yield return InTurn(st);
        }

        int Discovered() { return k.Hud.Discoveries; }
        readonly Dictionary<string, bool> known = new Dictionary<string, bool>();
        bool Done(string id) { bool d; return known.TryGetValue(id, out d) && d; }

        /// <summary>Come to only by flying (owner, 2026-12-22: no boardwalk to the wreck). Everything else has to be reached on foot, or it fails.</summary>
        static readonly HashSet<string> ByAir = new HashSet<string> { "touchNose/night" };
        /// <summary>
        /// Where a player steps onto a place that stands in the water, east and north. The check walks in a straight line, and from Pearl Quay's stand on the
        /// shore (3.6 m beside the boards) that line goes into the harbour; the boards begin at 9205 E, -2115 N, 1.3 m up (from 0 the game would look for ground under them).
        /// </summary>
        static readonly Dictionary<string, Vector2> Onto = new Dictionary<string, Vector2> { { "unpaintedBoards/bare", new Vector2(9205f, -2119f) } };
        /// <summary>What a beat needs that lies in another land, and which.</summary>
        static readonly Dictionary<string, string> Abroad = new Dictionary<string, string> { { "secret|wildsChest", "southernWilds" }, { "secret|fieldSword", "fallenBattlefield" }, { "hidden|hpHermitsCave", "azureFoothills" } };
        // Points that lie on a stair, a floor or a height, in metres over the sea: the walker is set down from there.
        static readonly Dictionary<string, float> High = new Dictionary<string, float> { { "tenGrooves/edge", 231f }, { "blueThread/umbrellas", 263f }, { "outOfHabit/plank", 261f }, { "fiveShovels/tomb", 37.5f }, { "isItDead/hand", 2.5f }, { "countAgain/ranks", 60.8f }, { "countAgain/back", 60.8f }, { "countAgain/muster", 59.8f }, { "firstSentence/seal", 59.8f }, { "firstSentence/judgement", 59.8f }, { "threePlants/bark", 63.3f }, { "rollsIt/rice", 110.3f }, { "rollsIt/wind", 110.3f } };

        IEnumerator Arrive(string id)
        {
            var gate = Array.Find(k.places, q => q.region == id && q.id == SaveKeeper.Arrival); if (gate == null) yield break;
            yield return Put(gate.at, gate.facing); yield return Until(() => Land.Of(id) != null && f.Land_ == id, 90f);
        }

        IEnumerator Elsewhere(string what, string id, string home)
        {
            string there; if (!Abroad.TryGetValue(what, out there)) { said.Add("LOOK (could not set up) needs " + what + ", which is not in " + home); yield break; }
            yield return Arrive(there); var other = Land.Of(there); var s = other != null && other.sites != null ? other.sites.Find(id) : null;
            if (s == null) said.Add("LOOK (could not set up) " + what + " was not found in " + there);
            else
            {
                yield return Put(s.stand, s.yaw); yield return Until(() => f.Says && f.Near_ == what, 4f); yield return Uncover(what); yield return Tap(Key.E, 1.5f); bool? done = null;
                for (float end = Time.realtimeSinceStartup + 15f; Time.realtimeSinceStartup < end && done != true;) { done = null; k.Engine.Beside(what.Substring(0, what.IndexOf('|')), id, v => done = v != null && Hunts.B(v, "done")); yield return Until(() => done.HasValue, 3f); if (done != true) yield return new WaitForSeconds(1f); }
                said.Add((done == true ? "PASS " : "LOOK (could not set up) ") + what + " searched in " + there);
            }
            yield return Arrive(home); yield return new WaitForSeconds(6f); // Stories asks the engine again every 5 s
        }

        /// <summary>What a secret asks for before it can be searched (SecondAct.cs), where it asks for anything.</summary>
        IEnumerator Uncover(string what)
        {
            if (SecondAct.Line(what).Length == 0) yield break; yield return Tap(Key.E, 1f); yield return Until(() => SecondAct.Line(what).Length == 0, 7f);
        }

        /// <summary>Brings about what a beat needs, as a player would: walks up to a place, searches a secret, meets a person.</summary>
        IEnumerator Make(string what, Land land)
        {
            int bar = what.IndexOf('|'); string kind = what.Substring(0, bar), id = what.Substring(bar + 1);
            bool? done = null; k.Engine.Beside(kind, id, v => done = v != null && Hunts.B(v, "done")); yield return Until(() => done.HasValue, 5f);
            if (done == true) yield break;
            if (kind == "cast") { var t = new string[1]; yield return Talk("cast|" + id, land, t); }
            else { var s = land.sites.Find(id); if (s == null) { yield return Elsewhere(what, id, land.id); yield break; } yield return Put(s.stand, s.yaw); if (kind == "secret") { yield return Until(() => f.Says && f.Near_ == what, 4f); yield return Uncover(what); yield return Tap(Key.E, 1.5f); } }
            for (float end = Time.realtimeSinceStartup + 15f; Time.realtimeSinceStartup < end && done != true;) { done = null; k.Engine.Beside(kind, id, v => done = v != null && Hunts.B(v, "done")); yield return Until(() => done.HasValue, 3f); if (done != true) yield return new WaitForSeconds(1f); }
            if (done != true) said.Add("LOOK could not bring about " + what + " (" + f.Near_ + ")");
            known[id] = true; k.Hud.CloseAll(); yield return new WaitForSeconds(5.5f); // the stories ask the engine every five seconds
        }

        int elders, elderPages, towns, townPages; // how often each was spoken to, and how often a page was the answer
        IEnumerator Talk(string who, Land land, string[] how, Vector3? about = null)
        {
            if (who == "towns")
            {
                // The hour was just jumped, so the crowd is still walking to where that hour puts them: settle them first (as ViewTour does), then go to
                // whoever stands nearest; somebody may set off as you come, so try the next one, up to four.
                var crowd = land.crowd; crowd.SettleAll(); yield return new WaitForSeconds(2f); var tried = new HashSet<int>();
                // Whoever is free for a word this hour may stand far from where the last beat left the walker, out of drawing range: go to the nearest first.
                int free = 0, near0 = -1; float best0 = float.MaxValue;
                for (int i = 0; i < crowd.people.Length; i++) { if (!crowd.Free(i)) continue; free++; float d = Flat(crowd.Where(i) - (about ?? w.transform.position)).magnitude; if (d < best0) { best0 = d; near0 = i; } }
                how[0] = "nobody of the town stood still near by (" + free + " of " + crowd.people.Length + " free this hour)";
                if (near0 >= 0 && (best0 > 30f || about.HasValue)) // a beat that asks for one village is told there, not wherever the last one ended
                    { yield return Near(crowd.Where(near0), 0f); yield return new WaitForSeconds(2f); }
                for (int go = 0; go < 4; go++)
                {
                    int by = -1; float most = 3600f;
                    for (int i = 0; i < crowd.people.Length; i++) { if (tried.Contains(i) || crowd.Shown(i) == null || crowd.Beside(crowd.Where(i), 0.5f) != i) continue; float d = Flat(crowd.Where(i) - w.transform.position).magnitude; if (d < most) { most = d; by = i; } }
                    if (by < 0) yield break; tried.Add(by);
                    yield return Up(() => crowd.Where(by), 1.6f, 40f);
                    // The walker goes in a straight line, so a fence or a canal can stop it short (firstBowl: 11.4 m off): set it down beside them and step up again.
                    if (Flat(crowd.Where(by) - w.transform.position).magnitude > 2.2f) { yield return Near(crowd.Where(by) + Vector3.right * 1.4f, 0f); yield return Up(() => crowd.Where(by), 1.6f, 15f); }
                    yield return Until(() => f.Says && f.Near_.StartsWith("towns|"), 3f); bool near = f.Near_.StartsWith("towns|"); float asked = Time.unscaledTime; yield return Tap(Key.E, 1f);
                    yield return Until(() => f.Spoke.Length > 0 || f.PageOpen, 4f); if (near) towns++; if (near && f.PageOpen) { townPages++; yield return new WaitForSeconds(1f); how[0] = "spoke with somebody of the town, who opened a page"; k.Hud.CloseAll(); yield return new WaitForSeconds(0.5f); yield break; } // the land's first talk can wait on the engine: give the words time, and say how long they took
                    how[0] = "spoke with somebody of the town" + (f.Spoke.Length > 0 ? " (words after " + (Time.unscaledTime - asked).ToString("0.0") + " s)" : " (no words: near " + f.Near_ + ", says " + f.Says + ", an act speaking " + (Acts.Here != null && Acts.Here.Says) + ", a hunt speaking " + (Hunts.Here != null && Hunts.Here.Says) + ", menu " + k.Hud.MenuOpen + Why(crowd, by) + ")") + ": " + f.Spoke; if (near && f.Spoke.Length > 0) yield break; k.Hud.CloseAll(); yield return new WaitForSeconds(0.5f);
                }
                yield break;
            }
            string id = who.Substring(who.IndexOf('|') + 1); var stand = Folk.Places(land.id).FirstOrDefault(q => q.Key == id);
            if (stand.Key == null) { how[0] = id + " has no place in " + land.id; yield break; }
            for (int side = 0; side < 4; side++) // one side of them may be a wall (as FolkTour comes at them)
            { var off0 = Quaternion.Euler(0, side * 90f, 0) * new Vector3(2.2f, 0.3f, 2.2f); yield return Put(stand.Value + off0, 225f + side * 90f); if (Flat(w.transform.position - stand.Value).magnitude < 12f) break; }
            yield return Until(() => f.People.Any(q => q.id == id && q.go != null), 30f);
            var p = f.People.FirstOrDefault(q => q.id == id); if (p == null) { how[0] = id + " is not at their place"; yield break; }
            yield return Up(() => p.at, 1.7f, 8f);
            for (int side = 1; side < 8 && Flat(p.at - w.transform.position).magnitude > 2.5f; side++) // a rail or a tree between: come from another side
            { var from = Quaternion.Euler(0, side * 45f, 0) * new Vector3(2.2f, 0.3f, 2.2f); yield return Put(p.at + from, Yaw(-from)); if (Flat(w.transform.position - p.at).magnitude > 12f) continue; yield return Up(() => p.at, 1.7f, 8f); }
            yield return Tap(Key.E, 1.5f); bool elder = who.StartsWith("elder|"), paged = elder && f.PageOf == who; if (elder) elders++; if (paged) elderPages++;
            var intro = FindObjectsByType<Button>(FindObjectsSortMode.None).FirstOrDefault(x => x.name == "introduce"); if (intro != null && intro.interactable) { intro.onClick.Invoke(); yield return new WaitForSeconds(1.2f); }
            k.Hud.CloseAll(); yield return new WaitForSeconds(1f);
            if (f.Spoke.Length == 0 && !paged) { yield return Tap(Key.E, 1.2f); k.Hud.CloseAll(); }
            how[0] = "spoke with " + id + (paged ? ", who opened a page" : ": " + f.Spoke);
        }

        void Done(string file, string why)
        {
            if (why != null) said.Add(why); int bad = said.Count(s => s.StartsWith("FAIL"));
            File.WriteAllText(file, bad + " wrong of " + said.Count + "\n" + string.Join("\n", said) + "\n"); Application.Quit();
        }
    }
}
