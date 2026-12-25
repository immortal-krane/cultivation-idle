// How each kind of beast fights, in the packaged game (HerdWays.cs):
//
//   AscendantDao.exe -savecheck fights -testcultivator -account <dir> -out <dir> [-land azureFoothills] [-shots]
//   the same with -oneway: every kind fights the old way. Then the lines marked (new) must say FAIL, or this check sees nothing.
//
// About six minutes. savecheck-fights.txt: PASS, FAIL or LOOK (it could not be tried here). They stand still among each ground's
// four and let them strike; no blow is passed on to the engine, so nobody is hurt. Held against: each kind draws back for its own
// time; strikes as often as the engine says, whatever its way; no more than two draw back at once; a circling one keeps moving
// within the blade's reach; and one step to the side of a lane is enough.
using System;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class FightTour : MonoBehaviour
    {
        sealed class Seen { public string id; public float every, drew, from; public bool drawing, lane, spoilt; public readonly List<float> winds = new List<float>(), falls = new List<float>(); public float went, reach; public Vector3 at; public int lanes; }
        SaveKeeper k; Walker w; Hunts h; string dir; bool shots, watching; readonly List<string> said = new List<string>(); readonly Dictionary<Quarry, Seen> seen = new Dictionary<Quarry, Seen>(); int most;

        void Say(bool good, string what) { said.Add((good ? "PASS " : "FAIL ") + what); }
        IEnumerator Until(Func<bool> so, float seconds) { float end = Time.realtimeSinceStartup + seconds; while (!so() && Time.realtimeSinceStartup < end) yield return null; }
        IEnumerator Shot(string what) { if (!shots) yield break; ScreenCapture.CaptureScreenshot(Path.Combine(dir, "fights-" + what + ".png")); yield return null; }
        static float Flat(Vector3 a, Vector3 b) { a.y = b.y = 0f; return Vector3.Distance(a, b); }
        void End(string file) { File.WriteAllText(file, string.Join("\n", said) + "\n"); Application.Quit(said.Exists(s => s.StartsWith("FAIL")) ? 1 : 0); }

        /// <summary>Every frame, after the herd has moved.</summary>
        void LateUpdate()
        {
            if (!watching || h.Herd == null) return; int n = 0; var you = w.transform.position;
            foreach (var q in h.Herd.all)
            {
                if (!q.Alive) continue; Seen s; if (!seen.TryGetValue(q, out s)) seen[q] = s = new Seen { id = q.breed.id, every = q.breed.every, at = q.At };
                bool draws = q.mode == Quarry.Mode.Wind; if (draws && !q.breed.king) n++;
                if (draws && !s.drawing) { s.from = Time.time; s.lane = q.lane; if (q.lane) s.lanes++; } if (!draws && s.drawing && q.mode == Quarry.Mode.Recover) s.winds.Add(Time.time - s.from); s.drawing = draws;
                if (q.mode == Quarry.Mode.Recover && !q.runs) { s.went += Flat(q.At, s.at); s.reach = Mathf.Max(s.reach, q.Edge(you)); }
                if (!q.Fights) s.spoilt = true; s.at = q.At; // gone home in between: its blows are not one run of them
            }
            most = Mathf.Max(most, n);
        }

        IEnumerator Put(Vector3 to, float yaw) { k.rig.ReturnNear(to, yaw); yield return null; yield return Until(() => !k.rig.Holding, 90f); w.enabled = true; k.rig.follow.yaw = yaw; yield return new WaitForSeconds(0.6f); }

        public IEnumerator Run(SaveKeeper keeper, string file)
        {
            k = keeper; w = k.rig.walker; h = Hunts.Here; dir = Path.GetDirectoryName(file); shots = Route.Flag("-shots"); yield return Until(() => k.Living && !k.rig.Holding, 120f);
            if (h == null || !k.Engine.Hunts) { Say(false, "no hunts in this build"); End(file); yield break; }
            k.Hud.CloseAll(); k.Engine.DismissAway(); k.clock.running = false; k.clock.hour = 12f; string region = Route.Arg("-land") ?? "azureFoothills"; var gate = k.Spot(region, SaveKeeper.Arrival);
            if (gate == null) { Say(false, "no land " + region + " in this build"); End(file); yield break; }
            yield return Put(gate.at, gate.facing); yield return Until(() => Land.Of(region) != null, 60f); yield return new WaitForSeconds(2f); var land = Land.Of(region); if (land == null || land.sites == null) { Say(false, region + " did not come in"); End(file); yield break; }

            foreach (var s in land.sites.sites.Where(s => s.kind == "hunt"))
            {
                yield return Put(s.stand, s.yaw); yield return Until(() => h.Herd != null && h.Herd.ground.id == s.id && h.Herd.all.Count(q => !q.breed.king) >= 4, 40f);
                if (h.Herd == null || h.Herd.ground.id != s.id) { Say(false, s.name + " did not wake"); continue; } if (h.Refused.Length > 0) { said.Add("LOOK " + s.name + ": " + h.Refused); continue; }
                var was = h.Herd.Blow; bool near = false; int fell = 0; Quarry whose = null; h.Herd.Blow = (q, n) => { Seen o; if (seen.TryGetValue(q, out o)) o.falls.Add(Time.time); near = n; whose = q; fell++; };
                foreach (var q in h.Herd.all) if (q.Alive) h.Herd.Wounded(q, 0f); // the shy ones too
                seen.Clear(); most = 0; watching = true; yield return Until(() => h.Herd == null || h.Herd.all.Exists(q => q.Fights), 30f); foreach (var o in seen.Values) o.spoilt = false; yield return new WaitForSeconds(20f); yield return Shot(s.id); yield return new WaitForSeconds(45f); watching = false;
                Judge(s.name);

                // Out of a lane by its side.
                if (h.Herd != null)
                {
                    Quarry one = null; yield return Until(() => (one = h.Herd?.all.Find(q => q.mode == Quarry.Mode.Wind && q.lane && q.timer > 0.4f)) != null, 20f);
                    if (one == null) { if (h.Herd != null && h.Herd.all.Exists(q => FightWays.Meant(q.breed.id).Lane)) Say(false, "(new) " + s.name + ": one of them comes along a lane: none did in 20 s"); else said.Add("LOOK " + s.name + ": none of the four is a kind that comes along a lane"); }
                    else
                    {
                        var side = new Vector3(one.laneWay.z, 0f, -one.laneWay.x); int had = fell; whose = null; yield return Shot(s.id + "-lane"); w.steerTo = w.transform.position + side * 3f; w.steerRun = true;
                        yield return Until(() => whose == one || !one.Alive, 4f); w.steerTo = null; w.steerRun = false; Say(whose == one && !near, "(new) " + s.name + ": three metres to the side, and the " + one.breed.id + "'s " + one.way.name + (whose == one ? near ? " still lands" : " goes by" : " never came"));
                    }
                }
                if (h.Herd != null) h.Herd.Blow = was;
            }
            End(file);
        }

        void Judge(string where)
        {
            var whole = seen.Values.Where(s => !s.spoilt && s.winds.Count > 2).ToList(); if (whole.Count == 0) { said.Add("LOOK " + where + ": none of them stayed at it"); return; }
            float Middle(List<float> l) { var o = l.OrderBy(x => x).ToList(); return o[o.Count / 2]; }
            var meant = whole.Select(s => FightWays.Meant(s.id)).ToList(); var told = string.Join(", ", whole.Select(s => s.id + " " + Middle(s.winds).ToString("0.00") + " s" + (s.lanes > 0 ? " (" + s.lanes + " lanes)" : "")));
            // One that is too near for its lane strikes the old way: those kinds may show either time.
            bool own = true; for (int i = 0; i < whole.Count; i++) { float m = Middle(whole[i].winds); own &= Mathf.Abs(m - meant[i].wind) < 0.1f || meant[i].Lane && whole[i].lanes > 0 && Mathf.Abs(m - 0.55f) < 0.1f; }
            if (meant.TrueForAll(m => Mathf.Abs(m.wind - 0.55f) < 0.1f)) said.Add("LOOK " + where + ": only kinds that draw back as they always did: " + told); else Say(own, "(new) " + where + ": each draws back for its own time: " + told);
            foreach (var s in whole.Where(s => s.falls.Count > 4)) { float each = (s.falls[s.falls.Count - 1] - s.falls[0]) / (s.falls.Count - 1); Say(Mathf.Abs(each - s.every) < s.every * 0.12f, where + ": a " + s.id + " strikes every " + each.ToString("0.00") + " s, and should every " + s.every.ToString("0.00")); }
            if (FightWays.OneWay) said.Add("LOOK " + where + ": " + most + " drew back at once"); else Say(most <= 2, where + ": never more than two draw back at once (" + most + ")");
            foreach (var s in whole.Where(s => FightWays.Meant(s.id).between == Between.Circles)) Say(s.went / s.winds.Count > 0.3f && s.reach < 2.2f, "(new) " + where + ": a " + s.id + " circles, " + (s.went / s.winds.Count).ToString("0.0") + " m between blows, never further than " + s.reach.ToString("0.0") + " m");
        }
    }
}
