// Whether the people on the road wait out a storm in the roadside shelters, in the packaged game (Crowd.Road.cs):
//
//   AscendantDao.exe -savecheck shelter -testcultivator -account <dir> -out <dir> [-land frostpeak] [-shots]
//   the same with -stayout: nobody minds the rain on the road. Then the lines marked (new) must say FAIL, or this check sees nothing.
//
// Six to ten minutes. savecheck-shelter.txt: PASS, FAIL, LOOK (a picture or a person has to judge) or TIME for each: every shelter of the land has a way in,
// in a downpour they run there and wait under the roof, nobody jumps, vanishes in view or stands in somebody else, they
// can be spoken to, they walk on when it has passed, and who comes into rain finds them there already.
using System;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class ShelterTour : MonoBehaviour
    {
        SaveKeeper k; Walker w; Crowd crowd; string dir; bool shots, watching; readonly List<string> said = new List<string>(); readonly List<int> mine = new List<int>();
        readonly Dictionary<int, Vector3> last = new Dictionary<int, Vector3>(); readonly List<float> frames = new List<float>(); int jumps, gone, sunk; float fastest; string worst = "";

        void Say(bool good, string what) { said.Add((good ? "PASS " : "FAIL ") + what); }
        IEnumerator Until(Func<bool> so, float seconds) { float end = Time.realtimeSinceStartup + seconds; while (!so() && Time.realtimeSinceStartup < end) yield return null; }
        IEnumerator Shot(string what) { if (!shots) yield break; ScreenCapture.CaptureScreenshot(Path.Combine(dir, "shelter-" + what + ".png")); yield return new WaitForSeconds(0.4f); }
        static float Flat(Vector3 a, Vector3 b) { a.y = b.y = 0f; return Vector3.Distance(a, b); }
        void End(string file) { File.WriteAllText(file, string.Join("\n", said) + "\n"); Application.Quit(said.Exists(s => s.StartsWith("FAIL")) ? 1 : 0); }
        bool All(string where) { return mine.Count > 0 && mine.TrueForAll(i => crowd.OnRoad(i) == where); }
        int Drawn() { int n = 0; foreach (int i in mine) if (crowd.Shown(i) != null) n++; return n; }

        /// <summary>Every frame, after the crowd has moved.</summary>
        void LateUpdate()
        {
            if (!watching) return; frames.Add(Time.unscaledDeltaTime * 1000f); var eye = Camera.main;
            foreach (int i in mine)
            {
                var t = crowd.Shown(i); Vector3 was; bool known = last.TryGetValue(i, out was);
                if (t == null)
                {
                    if (!known) continue; last.Remove(i); var v = eye.WorldToViewportPoint(was + Vector3.up);
                    if (Flat(was, w.transform.position) < 40f && v.z > 0f && v.x > 0f && v.x < 1f && v.y > 0f && v.y < 1f) { gone++; worst = "person " + i + " gone at " + SaveCheck.At(was); }
                    continue;
                }
                var at = t.position; float dt = Mathf.Clamp(Time.deltaTime, 0.001f, 0.1f);
                if (known) { float by = Flat(at, was); if (by > 0.2f + 6f * dt) { jumps++; worst = "person " + i + " by " + by.ToString("0.0") + " m at " + SaveCheck.At(at); } if (Time.deltaTime < 0.1f && crowd.Runs(i)) fastest = Mathf.Max(fastest, by / dt); }
                last[i] = at;
                // On the ground, or on the shelter's floor: the ray starts under the roof. At the bench the floor's own height counts, for somebody getting up is still inside the solid seat.
                if (Time.frameCount % 10 != i % 10) continue; RaycastHit hit; float ground; bool seat = crowd.AtSeat(i, at, out ground);
                if (!seat) { if (!Physics.Raycast(at + Vector3.up * 1.2f, Vector3.down, out hit, 3f, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore)) continue; ground = hit.point.y; }
                if (Mathf.Abs(ground - at.y) > 0.25f) { sunk++; worst = "person " + i + " " + (at.y - ground).ToString("0.00") + " m over the " + (seat ? "floor by the bench" : "ground") + " at " + SaveCheck.At(at); }
            }
        }
        void Watch() { last.Clear(); frames.Clear(); jumps = gone = sunk = 0; fastest = 0f; worst = ""; watching = true; }
        void Told(string when)
        {
            watching = false; frames.Sort(); Say(jumps == 0 && gone == 0 && sunk == 0, when + ": " + jumps + " jumped, " + gone + " vanished in view, " + sunk + " times off the ground" + (worst != "" ? ", the last " + worst : ""));
            said.Add("TIME " + when + ": middle frame " + (frames.Count > 0 ? frames[frames.Count / 2] : 0f).ToString("0.0") + " ms, slowest " + (frames.Count > 0 ? frames[frames.Count - 1] : 0f).ToString("0.0"));
        }

        IEnumerator Stand(Sites.Site s, float off)
        {
            var front = Vector3.ProjectOnPlane(s.stand - s.at, Vector3.up); front = front.sqrMagnitude < 0.01f ? Quaternion.Euler(0, s.yaw + 180f, 0) * Vector3.forward : front.normalized; var side = new Vector3(front.z, 0f, -front.x);
            k.rig.ReturnNear(s.at + front * off + side * 5f + Vector3.up * 0.2f, 0f); yield return null; yield return Until(() => !k.rig.Holding, 90f); w.enabled = true; yield return new WaitForSeconds(1f);
            var to = s.at - w.transform.position; to.y = 0f; if (to.sqrMagnitude > 0.1f) k.rig.follow.yaw = Quaternion.LookRotation(to).eulerAngles.y; k.rig.follow.pitch = 12f;
        }

        public IEnumerator Run(SaveKeeper keeper, string file)
        {
            k = keeper; w = k.rig.walker; dir = Path.GetDirectoryName(file); shots = Route.Flag("-shots"); yield return Until(() => k.Living && !k.rig.Holding, 120f);
            k.Hud.CloseAll(); k.Engine.DismissAway(); k.clock.running = false; k.clock.hour = 10f; var sky = Weather.Here; if (sky == null) { Say(false, "no weather in this world"); End(file); yield break; } sky.Hold("clear");
            string there = Route.Arg("-land"); if (there != null) { var spot = k.Spot(there, SaveKeeper.Arrival); if (spot == null) { Say(false, "no land " + there + " in this build"); End(file); yield break; } k.rig.ReturnNear(spot.at, spot.facing); yield return null; yield return Until(() => !k.rig.Holding, 90f); yield return Until(() => Land.Of(there) != null, 60f); yield return new WaitForSeconds(2f); }
            var land = Land.At(w.transform.position); crowd = land != null ? land.crowd : null; if (crowd == null) { Say(false, "no crowd where the save stands"); End(file); yield break; }
            yield return new WaitForSeconds(1f); int all = 0; foreach (var s in land.sites.sites) if (s.kind == "shelter") all++;
            Say(all > 0 && crowd.Roofs == all, land.title + " has " + all + " shelters, and the list of roads knows " + crowd.Roofs + " of them"); if (crowd.Roofs == 0) { End(file); yield break; }

            // Every one of them: is the road by it walkable, and does a way lead in under the roof?
            int good = 0, best = -1, most = 0; var not = new List<string>();
            for (int r = 0; r < crowd.Roofs; r++)
            {
                yield return Stand(crowd.ShelterAt(r), 9f); yield return Until(() => crowd.ShelterState(r) > 1, 20f); int n = 0;
                if (crowd.ShelterState(r) != 2) { not.Add(crowd.ShelterAt(r).id + " at " + SaveCheck.At(crowd.ShelterAt(r).at)); continue; }
                good++; for (int i = 0; i < crowd.people.Length; i++) if (crowd.ShelterOf(i) == r) n++; if (n > most) { most = n; best = r; }
            }
            Say(good >= crowd.Roofs * 0.75f, good + " of " + crowd.Roofs + " have a way in" + (not.Count > 0 ? "; not " + string.Join(", ", not) : "")); if (best < 0) { End(file); yield break; }

            // In the dry they are on the road.
            var at = crowd.ShelterAt(best); for (int i = 0; i < crowd.people.Length; i++) if (crowd.ShelterOf(i) == best) mine.Add(i);
            yield return Stand(at, 11f); crowd.SettleAll(); yield return new WaitForSeconds(6f); said.Add("LOOK watching " + at.id + " from " + SaveCheck.At(w.transform.position) + ", " + mine.Count + " walk there");
            Watch(); yield return new WaitForSeconds(10f); Say(All("Road"), "in the dry nobody is under the roof"); yield return Shot("1-dry"); Told("in the dry");

            // It pours: they run for it, and are under the roof before long.
            Watch(); sky.Hold("violent:rain"); float began = Time.time; bool ran = false, taken = false; float end = Time.time + 120f;
            while (Time.time < end && !All("There")) { foreach (int i in mine) if (crowd.Runs(i)) { ran = true; if (!taken && Flat(crowd.Where(i), at.at) < 14f) { taken = true; yield return Shot("2-running"); break; } } yield return null; }
            Say(All("There") && ran, "(new) in a downpour " + mine.FindAll(i => crowd.OnRoad(i) == "There").Count + " of " + mine.Count + " are under the roof after " + (Time.time - began).ToString("0") + " s" + (ran ? ", at a run" : ", but nobody was seen to run")); Told("the run for it");
            if (fastest > 0f) Say(fastest < 6.5f, "the fastest of them " + fastest.ToString("0.0") + " m a second in one frame");
            yield return new WaitForSeconds(4f); int dry = 0, close = 0; bool sits = false; foreach (int i in mine) { var t = crowd.Shown(i); if (t == null) continue; if (Flat(t.position, at.at) < 2.2f && sky.Sheltered(t.position)) dry++; sits |= crowd.OnBench(i); foreach (int j in mine) if (j > i && crowd.Shown(j) != null && Flat(t.position, crowd.Shown(j).position) < 0.6f) close++; }
            Say(mine.Count > 0 && Drawn() == mine.Count && dry == mine.Count && close == 0, "(new) " + dry + " of " + mine.Count + " stand where no rain falls, " + close + " in each other" + (sits ? ", one on the bench" : "")); yield return Shot("3-under-the-roof");
            int one = mine.Find(i => !crowd.OnBench(i) && crowd.Beside(crowd.Where(i), 0.5f) == i); Say(one > 0, "(new) one on their feet has time for a word");
            Watch(); yield return new WaitForSeconds(15f); Say(All("There"), "(new) they stay while it lasts"); Told("the wait");

            // It passes: out, at a walk, and on their way.
            Watch(); sky.Hold("clear"); began = Time.time; yield return Until(() => mine.Exists(i => crowd.OnRoad(i) == "Out"), 20f); yield return new WaitForSeconds(2f); yield return Shot("4-on-their-way"); yield return Until(() => All("Road"), 60f);
            Say(All("Road"), "when it has passed they are on the road again after " + (Time.time - began).ToString("0") + " s"); var from = new Dictionary<int, Vector3>(); foreach (int i in mine) from[i] = crowd.Where(i); yield return new WaitForSeconds(20f);
            int on = 0; foreach (int i in mine) if (Flat(crowd.Where(i), from[i]) > 5f) on++; Say(on > 0, on + " of " + mine.Count + " have walked on 20 s later (the rest may have stopped for a moment)"); Told("walking on");

            // Come by an array into the rain, or woken in it: they are there already.
            sky.Hold("violent:rain"); crowd.SettleAll(); yield return null; Say(All("There"), "(new) come into the rain, one finds them under the roof already"); yield return new WaitForSeconds(4f); yield return Shot("5-found-there");
            sky.Hold("clear"); End(file);
        }
    }
}
