// Goes down every mine and cave in the packaged game and comes up again (docs/STEAM-BUILDING-KITS.md, "Underground"):
//
//   AscendantDao.exe -savecheck under -account <dir> -out <dir> [-shots]
//
// -only mirageSands:yongsha,mirageSands:coolCellar: those new places' own insides instead, and no mines (CavernTour.Below.cs).
// savecheck-under.txt has a PASS or FAIL for each: walked in at the mouth, stood by every place below, the light and the
// people there, a save made below kept at the mouth, and walked out again.
using System.Collections;
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class CavernTour : MonoBehaviour
    {
        static string N(float v) { return v.ToString("0.0", CultureInfo.InvariantCulture); }

        IEnumerator Until(System.Func<bool> so, float seconds) { float end = Time.realtimeSinceStartup + seconds; while (!so() && Time.realtimeSinceStartup < end) yield return null; }

        /// <summary>Every thing there is to look at (Stories.Below.cs): from somewhere one can stand beside it, it is asked, and the use key gives its words, once.</summary>
        IEnumerator Reads(SaveKeeper k, Underground u, string shot, System.Action<string> wrong)
        {
            var st = Stories.Here; Stories.Beat[] things; if (st == null || !Stories.Sights(u, out things) || things.Length < 3) { wrong(" fewer than three things to look at in " + u.Room + ";"); yield break; }
            var w = k.rig.walker; w.enabled = true;
            foreach (var b in things)
            {
                if (b.seat.Length > 0) continue; // told to who sits, not asked
                var thing = u.Plan.transform.TransformPoint(b.cave); bool asked = false; int tried = 0;
                for (int i = 0; i < 36 && !asked && tried < 6; i++)
                {
                    var way = Quaternion.Euler(0f, i % 12 * 30f, 0f) * Vector3.forward; var from = thing + way * b.within * (0.9f - 0.2f * (i / 12)) + Vector3.up * 1.3f; RaycastHit h;
                    if (!Physics.Raycast(from, Vector3.down, out h, 2.6f, FollowCamera.Solid, QueryTriggerInteraction.Ignore) || h.normal.y < 0.7f || Mathf.Abs(h.point.y - thing.y) > 1.2f) continue;
                    if (Physics.CheckCapsule(h.point + Vector3.up * 0.5f, h.point + Vector3.up * 1.4f, 0.3f, FollowCamera.Solid, QueryTriggerInteraction.Ignore)) continue;
                    tried++; var face = Quaternion.LookRotation(-way).eulerAngles.y; w.Teleport(h.point + Vector3.up * 0.1f, face); k.rig.follow.yaw = face;
                    yield return Until(() => st.Asking_ == b.key, 1.2f); asked = st.Asking_ == b.key;
                }
                if (!CaveLamps.Seen(u.Plan, u.Room, b.cave)) wrong(" the " + b.name + " stands in the dark, no lamp within " + CaveLamps.Near + " m of it;");
                if (!asked) { wrong(" one is not asked to look at the " + b.name + " (" + tried + " places tried, asked " + (st.Asking_ == "" ? "nothing" : st.Asking_) + ");"); continue; }
                Stories.Before(); yield return Until(() => st.Telling_ == b.key, 2f); if (st.Telling_ != b.key) wrong(" the " + b.name + " says nothing;");
                if (shot != null) k.rig.follow.yaw += 40f; /* from the side: from behind, the cultivator hides what they look at */ yield return new WaitForSeconds(0.8f); if (st.Asking_ == b.key) wrong(" the " + b.name + " is asked again at once;");
                if (shot != null) { ScreenCapture.CaptureScreenshot(shot + b.name + ".png"); yield return new WaitForSeconds(0.4f); }
                yield return Until(() => !st.Busy_, 14f);
            }
        }

        static bool BeastAt(Underground u) { foreach (var b in Object.FindObjectsByType<Beast>()) if (Vector3.Distance(b.transform.position, u.transform.position) < 5f) return true; return false; }

        public IEnumerator Run(SaveKeeper k, string file)
        {
            string dir = Path.GetDirectoryName(file); bool shots = System.Array.IndexOf(System.Environment.GetCommandLineArgs(), "-shots") >= 0; var said = new List<string>(); int bad = 0, tried = 0;
            k.Hud.CloseAll(); QualitySettings.vSyncCount = 0; Application.targetFrameRate = -1; k.clock.running = false; k.clock.hour = 10f; var w = k.rig.walker;
            var round = System.Array.FindAll(k.places, q => q.underground); string only = Route.Arg("-only"); if (only != null) { var below = new List<NamedPlace>(); yield return Below(k, only.Split(','), below, said); bad += said.Count; round = below.ToArray(); }
            foreach (var p in round)
            {
                tried++;
                k.rig.Return(new List<Rig.Footing> { new Rig.Footing { at = p.at, facing = p.facing } }); yield return null;
                yield return Until(() => !k.rig.Holding, 60f); yield return new WaitForSeconds(1f); w.enabled = true;
                Underground u = null; foreach (var o in Underground.All) if (u == null || Vector3.Distance(o.transform.position, p.centre) < Vector3.Distance(u.transform.position, p.centre)) u = o;
                if (u == null || Vector3.Distance(u.transform.position, p.centre) > 40f) { bad++; said.Add("FAIL " + p.title + ": no way in"); continue; }
                yield return Until(() => u.Loaded, 20f); var inside = u.Came; float took = u.Took;
                string rock = p.region == "azureFoothills" ? "" : p.region;
                if (u.Mine && u.RockOf != rock) { bad++; said.Add("FAIL " + p.title + " (" + inside + "): in the rock of " + (u.RockOf == "" ? "the Foothills" : u.RockOf) + ", and it lies in " + p.region); }
                if (u.OreAmiss) { bad++; said.Add("FAIL " + p.title + " (" + inside + "): its seams are not its land's own ore"); }
                if (u.WaterAmiss) { bad++; said.Add("FAIL " + p.title + " (" + inside + "): its water mirrors the day's sky"); }
                w.Teleport(u.transform.TransformPoint(new Vector3(0, 0.3f, MouthGround.Before(u, 7f))), u.transform.eulerAngles.y + 180f); k.rig.follow.yaw = u.transform.eulerAngles.y + 180f; yield return new WaitForSeconds(1.5f);
                if (shots) { ScreenCapture.CaptureScreenshot(Path.Combine(dir, "under-" + p.id.Replace(":", "-") + "-mouth.png")); yield return new WaitForSeconds(0.5f); }
                w.steerTo = u.transform.TransformPoint(new Vector3(0, 0, Mathf.Min(-9f, u.entry.min.z))); yield return Until(() => Underground.Now == u, 60f);
                for (int later = 0; later < 8 && Underground.Now != u && (later > 0 || BeastAt(u)); later++) { k.clock.hour += 0.8f; yield return Until(() => Underground.Now == u, 8f); if (Underground.Now == u) said.Add("LOOK " + p.title + ": lets one in at " + k.clock.hour.ToString("0.0") + ", and not at 10: a beast lay before it"); } // only then: it moves on by the clock. Any other mouth that is shut at 10 is at fault
                w.steerTo = null; k.clock.hour = 10f; yield return new WaitForSeconds(1.5f);
                if (Underground.Now != u) { bad++; said.Add("FAIL " + p.title + ": walked to " + u.transform.InverseTransformPoint(w.transform.position).ToString("0.0") + " of its mouth and was not taken in"); continue; }
                var fault = ""; if (!k.rig.follow.indoors) fault += " the camera does not know it is underground;"; if (w.Fly()) { fault += " could fly;"; w.Teleport(w.transform.position, 0f); }
                float least = 99f, most = 0f, narrow = 99f, broad = 0f; int n = 0; var ms = new List<float>();
                foreach (var place in u.Plan.places)
                {
                    if (place.act == "leave") continue;
                    var at = u.Plan.transform.TransformPoint(place.at); var face = Quaternion.LookRotation(u.Plan.transform.TransformDirection(place.facing)).eulerAngles.y;
                    if (place.look == "miner" || u.room.EndsWith("cavernCourt") && !string.IsNullOrEmpty(place.look)) at = Beside(at, u.Plan.transform.TransformDirection(place.facing)); // not on top of somebody
                    w.Teleport(at + Vector3.up * 0.2f, face); k.rig.follow.yaw = face; yield return new WaitForSeconds(1.2f);
                    if (Mathf.Abs(w.transform.position.y - at.y) > 0.7f) fault += " no floor at " + place.act + " " + place.look + " (" + N(w.transform.position.y - at.y) + " m);";
                    if (place.act == "meditate" && k.Living && string.IsNullOrEmpty(place.look) && (Acts.Here == null || Acts.Here.Beside == null || Acts.Here.Beside.kind != "seat")) fault += " one is not asked to sit there;";
                    if (k.Living && place.act == "ore") yield return Dig(k, u, place, dir, shots ? "under-" + p.id.Replace(":", "-") + "-" + n + "-dig" : null, f => fault += f);
                    float end = Time.realtimeSinceStartup + 1f; while (Time.realtimeSinceStartup < end) { yield return null; ms.Add(Time.unscaledDeltaTime * 1000f); }
                    if (shots) { ScreenCapture.CaptureScreenshot(Path.Combine(dir, "under-" + p.id.Replace(":", "-") + "-" + n + "-" + place.act + ".png")); yield return new WaitForSeconds(0.4f); }
                    var rings = Echoes.Here; if (rings == null || rings.Rings < 0.2f) { if (!fault.Contains("echo")) fault += " no echo at " + place.act + ";"; } else { least = Mathf.Min(least, rings.Seconds); most = Mathf.Max(most, rings.Seconds); narrow = Mathf.Min(narrow, rings.Width); broad = Mathf.Max(broad, rings.Width); }
                    n++;
                }
                if (k.Living && u.place.Length == 0) yield return Reads(k, u, shots ? Path.Combine(dir, "under-" + p.id.Replace(":", "-") + "-read-") : null, f => fault += f);
                yield return new WaitForSeconds(0.6f); var line = k.Where; if (Vector3.Distance(line, u.Mouth) > 1f) fault += " a save here would stand " + N(Vector3.Distance(line, u.Mouth)) + " m from the mouth;";
                RoomPlan.Place inn = default(RoomPlan.Place), outt = default(RoomPlan.Place); foreach (var place in u.Plan.places) { if (place.act == "arrive") inn = place; if (place.act == "leave") outt = place; }
                w.Teleport(u.Plan.transform.TransformPoint(inn.at) + Vector3.up * 0.2f, 0f); yield return new WaitForSeconds(0.6f);
                w.steerTo = u.Plan.transform.TransformPoint(outt.at + Vector3.forward * 1.2f); yield return Until(() => Underground.Now == null, 40f); w.steerTo = null; yield return new WaitForSeconds(1.2f);
                if (Underground.Now != null) fault += " could not walk out;"; else if (Vector3.Distance(w.transform.position, u.Mouth) > 2.5f) fault += " came out " + N(Vector3.Distance(w.transform.position, u.Mouth)) + " m from the mouth;";
                yield return new WaitForSeconds(0.6f); if (Underground.Now != null) fault += " was taken in again;"; if (Echoes.Here != null) { yield return Until(() => Echoes.Here.Rings <= 0f, 4f); if (Echoes.Here.Rings > 0f) fault += " it still echoes out of doors;"; }
                ms.Sort(); if (fault != "") bad++;
                said.Add((fault == "" ? "PASS " : "FAIL ") + p.title + " (" + inside + "):" + (fault == "" ? " in, past " + n + " places, and out" : fault) + "; a frame below " + N(ms[ms.Count / 2]) + " ms, longest " + N(ms[ms.Count - 1]) + "; set up in " + N(took) + " ms; it rings " + N(least) + " to " + N(most) + " s, " + N(narrow) + " to " + N(broad) + " m to the walls");
                File.WriteAllLines(Path.Combine(dir, "savecheck-under-sofar.txt"), said);
            }
            if (only == null) yield return Root(k, dir, shots, (fine, line) => { if (!fine) bad++; said.Add((fine ? "PASS " : "FAIL ") + line); });
            if (tried == 0) { bad++; said.Add("FAIL no place under the ground is in this build"); }
            File.WriteAllText(file, bad + " wrong, " + tried + " places tried\n" + string.Join("\n", said) + "\n"); Application.Quit();
        }

        /// <summary>The hollow root under the Mother Tree is one of the things about her and no place of its own, so the round above never comes to it: it is shut until its find has been met, open from then on, and open still
        /// when one comes back from another land. A second run on the same account finds it met already, and shows that it is open after loading.</summary>
        IEnumerator Root(SaveKeeper k, string dir, bool shots, System.Action<bool, string> say)
        {
            const string land = "venomJungle", id = "jungleHollow", what = "the hollow root: "; var w = k.rig.walker; Underground u = null;
            System.Action find = () => { u = null; foreach (var o in Underground.All) if (o != null && o.room.EndsWith("cavernMother")) u = o; };
            var to = System.Array.Find(k.places, q => q.region == land); var off = System.Array.Find(k.places, q => q.region == "azureFoothills" && !q.underground);
            if (to == null || off == null) { say(false, what + "no way into " + (to == null ? land : "the Foothills")); yield break; }
            yield return Put(k, to.at, to.facing); yield return Until(() => { var l = Land.Of(land); return l != null && l.sites != null; }, 30f);
            var here = Land.Of(land); var s = here != null && here.sites != null ? here.sites.Find(id) : null; if (s == null) { say(false, what + "its find has no place"); yield break; }
            find(); if (u == null) { say(false, what + "it does not stand in " + land); yield break; }
            bool back = false, met = false; string why = ""; System.Action ask = () => { back = false; k.Engine.Beside("secret", id, v => { back = true; met = v != null && Hunts.B(v, "done"); why = v != null && v["under"] != null ? v["under"].AsString() : ""; }); };
            ask(); yield return Until(() => back, 10f); if (!back) { say(false, what + "the engine says nothing of its find"); yield break; }
            yield return Put(k, u.transform.TransformPoint(new Vector3(0, 0.3f, 5f)), u.transform.eulerAngles.y + 180f); yield return Until(() => u.Loaded, 20f); yield return new WaitForSeconds(1.5f);
            if (u.closed == null) { say(false, what + "nothing hangs over it"); yield break; }
            if (met) { yield return Until(() => !u.closed.activeSelf, 10f); /* SecretFind asks the engine first */ say(!u.closed.activeSelf, what + "found on an earlier day, " + (u.closed.activeSelf ? "and shut after loading" : "it is open after loading")); }
            else
            {
                if (shots) { ScreenCapture.CaptureScreenshot(Path.Combine(dir, "under-root-shut.png")); yield return new WaitForSeconds(0.5f); }
                yield return Toward(w, u, 6f); say(u.closed.activeSelf && Underground.Now == null, what + "before its find " + (Underground.Now != null ? "one is let in" : u.closed.activeSelf ? "it is shut" : "it is open")); if (Underground.Now != null) yield break;
                yield return Put(k, s.stand, s.yaw);
                for (int i = 0; i < 4 && !met; i++) { yield return Until(() => Folk.Here.Says && Folk.Here.Near_ == "secret|" + id, 4f); if (Folk.Here.Near_ == "secret|" + id && !Stories.Before()) Folk.Press(); yield return new WaitForSeconds(1.5f); ask(); yield return Until(() => back, 5f); }
                if (!met) { say(false, what + "its find cannot be met (asked: " + (Folk.Here.Near_ == "" ? "nothing" : Folk.Here.Near_) + (why == "" ? "" : "; the engine: " + why) + ")"); yield break; } k.Hud.CloseAll();
                yield return Until(() => !u.closed.activeSelf, 5f); say(!u.closed.activeSelf, what + (u.closed.activeSelf ? "shut although its find is met" : "open once its find is met")); k.Save();
                yield return Put(k, off.at, off.facing); yield return Until(() => { find(); return u == null; }, 30f); if (u != null) { say(false, what + "it still stands while one is in the Foothills, so coming back proves nothing"); yield break; }
                yield return Put(k, to.at, to.facing); yield return Until(() => { find(); return u != null; }, 30f); find(); if (u == null) { say(false, what + "gone after one was away"); yield break; }
                yield return Put(k, u.transform.TransformPoint(new Vector3(0, 0.3f, 5f)), u.transform.eulerAngles.y + 180f); yield return Until(() => u.Loaded && (u.closed == null || !u.closed.activeSelf), 20f); say(u.closed != null && !u.closed.activeSelf, what + (u.closed != null && !u.closed.activeSelf ? "still open" : "not open") + " when one comes back from another land");
            }
            if (shots) { ScreenCapture.CaptureScreenshot(Path.Combine(dir, "under-root-open.png")); yield return new WaitForSeconds(0.5f); }
            yield return Toward(w, u, 40f); if (Underground.Now != u) { say(false, what + "walked to " + u.transform.InverseTransformPoint(w.transform.position).ToString("0.0") + " of it and was not taken in"); yield break; }
            yield return new WaitForSeconds(1.5f); if (shots) { ScreenCapture.CaptureScreenshot(Path.Combine(dir, "under-root-below.png")); yield return new WaitForSeconds(0.5f); }
            RoomPlan.Place outt = default(RoomPlan.Place); foreach (var place in u.Plan.places) if (place.act == "leave") outt = place;
            w.steerTo = u.Plan.transform.TransformPoint(outt.at + Vector3.forward * 1.2f); yield return Until(() => Underground.Now == null, 40f); w.steerTo = null; yield return new WaitForSeconds(1.2f);
            float from = Vector3.Distance(w.transform.position, u.Mouth); say(Underground.Now == null && from < 2.5f, what + (Underground.Now != null ? "could not walk out" : "in, and out again " + N(from) + " m from its mouth"));
        }

        IEnumerator Put(SaveKeeper k, Vector3 at, float yaw) { k.rig.ReturnNear(at, yaw); yield return null; yield return Until(() => !k.rig.Holding, 90f); k.rig.walker.enabled = true; k.rig.follow.yaw = yaw; yield return new WaitForSeconds(1f); }

        IEnumerator Toward(Walker w, Underground u, float seconds) { w.steerTo = u.transform.TransformPoint(new Vector3(0, 0, Mathf.Min(-9f, u.entry.min.z))); yield return Until(() => Underground.Now == u, seconds); w.steerTo = null; }

        /// <summary>A seam of a land's mine is worked like the vein of the same ore above, and is the same one to the engine (Acts.Seam): asked for, begun under that vein's id, and laid down again.</summary>
        IEnumerator Dig(SaveKeeper k, Underground u, RoomPlan.Place place, string dir, string shot, System.Action<string> wrong)
        {
            var acts = Acts.Here; string ore = u.Ore(place), what = " " + place.look + " seam:"; var by = acts != null ? acts.Beside : null; bool asked = by != null && by.kind == "ore";
            if (ore == null) { if (asked) wrong(what + " is no ore, and one is asked to mine it;"); yield break; }
            if (System.Array.Exists(u.Plan.places, o => o.look == "miner" && Vector3.Distance(o.at, place.at) < 0.9f)) yield break; // a miner's own
            if (!asked || by.look != ore) { wrong(what + " one is not asked to mine it;"); yield break; }
            var vein = Sites.Here != null ? Sites.Here.Find(by.id) : null; if (vein == null || vein.look != ore) { wrong(what + " goes by " + by.id + ", which is no vein of it above;"); yield break; }
            yield return Until(() => k.Engine.Place != null && k.Engine.Place["id"].AsString() == by.id, 4f); var told = k.Engine.Place; if (told == null) { wrong(what + " the engine says nothing of it;"); yield break; }
            if (!told["open"].Bool) yield break; // not yet at the level it asks, as above
            Acts.Press(); yield return Until(() => acts.At != null && acts.Hands.On, 6f); if (acts.At == null || !acts.Hands.On) { wrong(what + " was not begun;"); yield break; }
            yield return new WaitForSeconds(2f); if (Vector3.Distance(k.rig.walker.transform.position, by.at) > 2f) wrong(what + " they stand " + N(Vector3.Distance(k.rig.walker.transform.position, by.at)) + " m from it;");
            if (shot != null) { ScreenCapture.CaptureScreenshot(Path.Combine(dir, shot + ".png")); yield return new WaitForSeconds(0.4f); yield return StrokeShot.Take(k.rig, acts.Hands, Path.Combine(dir, shot + "-stroke.png")); }
            k.rig.walker.Teleport(k.rig.walker.transform.position - u.Plan.transform.TransformDirection(place.facing) * 1.6f + Vector3.up * 0.1f, k.rig.walker.transform.eulerAngles.y); yield return Until(() => acts.At == null, 3f); if (acts.At != null) wrong(what + " is not laid down on walking away;");
            k.rig.walker.Teleport(u.Plan.transform.TransformPoint(place.at) + Vector3.up * 0.2f, k.rig.walker.transform.eulerAngles.y); yield return new WaitForSeconds(0.4f); // back for the picture of the place
        }

        /// <summary>A few steps from somebody, on whichever side has floor and no wall between: a clerk sits with his back to one.</summary>
        static Vector3 Beside(Vector3 at, Vector3 facing)
        {
            foreach (float turn in new[] { 180f, 0f, 90f, 270f })
            {
                var way = Quaternion.Euler(0f, turn, 0f) * facing; RaycastHit h;
                if (Physics.Raycast(at + Vector3.up * 1.4f, way, 2.8f, FollowCamera.Solid, QueryTriggerInteraction.Ignore)) continue;
                if (Physics.Raycast(at + way * 2.4f + Vector3.up * 1.4f, Vector3.down, out h, 2f, FollowCamera.Solid, QueryTriggerInteraction.Ignore) && Mathf.Abs(h.point.y - at.y) < 0.3f) return at + way * 2.4f;
            }
            return at;
        }
    }
}
