// The three mines with a shape of their own (Kunlun's quarry, the Battlefield's trenches, the Gorgehead workings), walked: from the road in, all the way
// round and out, every seam worked, and come back to (docs/world-plan/finish/PROOF-mines.md, card c69).
//
//   -only mines          the first visit: the route, the ore, then off the path; at the end saved before the mouth
//   -only mines-again    a second start on that save the same day: the seams must be told as taken, and look it
//   -only mines-later    a third, three days on (docs/world-plan/finish/mines-account.mjs): they must have grown back
//
// The mine is that of the land the save counts them in, so it is one account for each. Nothing here is passed over in silence: a seam that was not worked, for
// whatever reason, and a mine with no seam at all, are each a FAIL. Points are the kit's own: to the side, ahead from the mouth, height over its floor.
using System;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void MinesPart() { More["mines"] = t => t.MinesRun(0); More["mines-again"] = t => t.MinesRun(1); More["mines-later"] = t => t.MinesRun(2); }

        /// <summary>Off the path: where they try to go, and the way home from there. `barred`: a rail stands before the last point, and must hold.</summary>
        sealed class Stray { public string what; public bool barred; public Vector3[] to, home; }
        sealed class MineWay { public Vector3 road; public Vector3[] way; /* how many of them lead in; the rest lead back */ public int inward; public Stray[] strays; }
        static Vector3 V(float x, float y, float z) { return new Vector3(x, y, z); }

        static readonly Dictionary<string, MineWay> mineWays = new Dictionary<string, MineWay>
        {
            { "kunlun", new MineWay { road = EN(7224.8f, 0f, 934.2f), inward = 7,
                way = new[] { V(0, 14, 0), V(9.5f, 20, 0), V(8.8f, 24.6f, 0), V(9.5f, 28, 0), V(9.5f, 36, -3), V(6.5f, 45, -3), V(-3.5f, 45.2f, -3),
                    V(-4.6f, 50, -3), V(-9.5f, 50.1f, -3), V(-9.5f, 34, 2.4f), V(-14.6f, 34.6f, 2.4f), V(-18.1f, 33.4f, 2.4f), V(-18.1f, 30.7f, 2.4f), V(-23.5f, 30.8f, 2.4f), V(-18.1f, 30.7f, 2.4f), V(-17.7f, 21, 2.4f), V(-17.7f, 17, 2.4f), V(-18.6f, 13.9f, 2.4f), V(-14, 13.9f, 1.2f), V(-10, 13.9f, 0), V(0, 13, 0) },
                strays = new[] {
                    new Stray { what = "down over the edges of both benches", to = new[] { V(0, 14, 0), V(-10, 13.9f, 0), V(-14, 13.9f, 1.2f), V(-18.6f, 13.9f, 2.4f), V(-17.7f, 23, 2.4f), V(-13.9f, 23, 1.2f), V(-9.5f, 22, 0) }, home = new[] { V(-7, 15, 0), V(0, 13, 0) } },
                    new Stray { what = "up on the lower hall's bench and down over its edge", to = new[] { V(0, 14, 0), V(9.5f, 20, 0), V(8.8f, 24.6f, 0), V(9.5f, 28, 0), V(9.5f, 36, -3), V(11.2f, 37.5f, -3), V(14.2f, 37.5f, -1.8f), V(14, 44.6f, -1.8f), V(10.6f, 44.8f, -3) }, home = new[] { V(7.4f, 42.4f, -3), V(9.5f, 36, -3), V(9.5f, 28, 0), V(8.8f, 24.6f, 0), V(9.5f, 20, 0), V(0, 13, 0) } } } } },
            { "fallenBattlefield", new MineWay { road = EN(658.8f, 0f, -3404.7f), inward = 13,
                way = new[] { V(1.2f, 7.5f, -0.2f), V(-1.2f, 14, -0.6f), V(0, 19.6f, -1), V(3.3f, 20.5f, -1), V(6.5f, 23.5f, -1.2f), V(9.4f, 31.6f, -1.8f), V(9.9f, 33.3f, -1.8f), V(10.8f, 34.6f, -1.9f), V(9.8f, 37, -2.05f), V(9, 39.5f, -2.2f), V(5.2f, 41.3f, -2.4f), V(2.6f, 42, -2.4f), V(0, 41.5f, -2.4f),
                    V(0.4f, 39, -2.3f), V(0, 36.6f, -2.2f), V(0.4f, 39, -2.3f), V(0, 41.5f, -2.4f), V(-2.6f, 42, -2.4f), V(-5.2f, 41.2f, -2.4f), V(-8, 38.5f, -2.6f), V(-10.2f, 30.8f, -2.2f), V(-7, 23, -1.4f), V(0, 19.6f, -1), V(-1.2f, 14, -0.6f), V(1.2f, 7.5f, -0.2f) },
                strays = new[] {
                    new Stray { what = "to the fall from the fork", to = new[] { V(1.2f, 7.5f, -0.2f), V(-1.2f, 14, -0.6f), V(0, 19.6f, -1), V(0, 25, -1.2f) }, home = new[] { V(0, 19.6f, -1), V(-1.2f, 14, -0.6f), V(1.2f, 7.5f, -0.2f) } },
                    new Stray { what = "to the fall from behind the bunks", to = new[] { V(1.2f, 7.5f, -0.2f), V(-1.2f, 14, -0.6f), V(0, 19.6f, -1), V(-7, 23, -1.4f), V(-10.2f, 30.8f, -2.2f), V(-8, 38.5f, -2.6f), V(-5.2f, 41.2f, -2.4f), V(-2.6f, 42, -2.4f), V(0, 41.5f, -2.4f), V(0.4f, 39, -2.3f), V(1.3f, 35.6f, -2.2f), V(1.2f, 33.8f, -2.2f), V(0, 33.4f, -2.2f) },
                        home = new[] { V(1.2f, 33.8f, -2.2f), V(1.3f, 35.6f, -2.2f), V(0.4f, 39, -2.3f), V(0, 41.5f, -2.4f), V(-2.6f, 42, -2.4f), V(-5.2f, 41.2f, -2.4f), V(-8, 38.5f, -2.6f), V(-10.2f, 30.8f, -2.2f), V(-7, 23, -1.4f), V(0, 19.6f, -1), V(-1.2f, 14, -0.6f), V(1.2f, 7.5f, -0.2f) } } } } },
            { "soulValley", new MineWay { road = EN(-1515.6f, 0f, 2189.7f), inward = 8,
                way = new[] { V(0, 12, 0), V(-1.8f, 15.6f, 0), V(-1.9f, 20, 0), V(-1.9f, 24, 0), V(-0.9f, 30, -0.5f), V(-1.6f, 38, -1.5f), V(-0.4f, 43.4f, -2), V(1.5f, 45.6f, -2),
                    V(4.6f, 44.6f, -1.9f), V(9, 43, -1.7f), V(12.3f, 36.3f, -1), V(11.7f, 33.8f, -0.8f), V(11.8f, 31.6f, -0.65f), V(12.8f, 27.3f, -0.25f), V(12.2f, 25, -0.1f), V(10.9f, 21.5f, 0), V(7.6f, 14.6f, 0), V(5, 12.4f, 0), V(0, 8.6f, 0) },
                strays = new[] {
                    new Stray { what = "against the rail of the path", barred = true, to = new[] { V(0, 12, 0), V(-1.8f, 15.6f, 0), V(-1.9f, 24, 0), V(-0.9f, 30, -0.5f), V(2.6f, 30, -3.6f) }, home = new[] { V(-0.9f, 30, -0.5f), V(-1.9f, 24, 0), V(-1.8f, 15.6f, 0), V(0, 12, 0) } },
                    new Stray { what = "against the rail of the opening", barred = true, to = new[] { V(0, 8.6f, 0), V(5, 12.4f, 0), V(7.6f, 14.6f, 0), V(10.9f, 21.5f, 0), V(12.2f, 25, -0.1f), V(12.8f, 27.3f, -0.25f), V(11.6f, 30.3f, -0.55f), V(6.2f, 30.4f, -0.55f), V(2.6f, 30.4f, -3.6f) }, home = new[] { V(6.2f, 30.4f, -0.55f), V(11.6f, 30.3f, -0.55f), V(12.8f, 27.3f, -0.25f), V(12.2f, 25, -0.1f), V(10.9f, 21.5f, 0), V(7.6f, 14.6f, 0), V(5, 12.4f, 0), V(0, 8.6f, 0) } },
                    new Stray { what = "down the stream's bed and out at its head", to = new[] { V(0, 12, 0), V(-1.8f, 15.6f, 0), V(-1.9f, 24, 0), V(-0.9f, 30, -0.5f), V(-1.6f, 38, -1.5f), V(-0.4f, 43.4f, -2), V(1.6f, 43.6f, -2), V(1.8f, 41, -2.3f), V(1.6f, 38, -3), V(2.4f, 32, -3.6f), V(2.2f, 26, -3.6f), V(1.3f, 20, -3.6f) }, home = new[] { V(2.2f, 26, -3.6f), V(2.4f, 32, -3.6f), V(1.6f, 38, -3), V(1.8f, 41, -2.3f), V(1.6f, 43.6f, -2), V(-0.4f, 43.4f, -2), V(-1.6f, 38, -1.5f), V(-0.9f, 30, -0.5f), V(-1.9f, 24, 0), V(-1.8f, 15.6f, 0), V(0, 12, 0) } } } } }
        };

        const float Steep = 1.5f; // a drop on the path that is no stair
        static string Num(float v) { return v.ToString("0.0", System.Globalization.CultureInfo.InvariantCulture); }
        static Vector3 Below(Underground u, Vector3 kit) { return u.Plan.transform.TransformPoint(new Vector3(-kit.x, kit.z, -kit.y)); }
        /// <summary>Where they are, as a point of the kit's.</summary>
        string Kit(Underground u) { if (Underground.Now != u || u.Plan == null) return Num(-w.transform.position.x) + " E, " + Num(-w.transform.position.z) + " N"; var p = u.Plan.transform.InverseTransformPoint(w.transform.position); return "(" + Num(-p.x) + ", " + Num(-p.z) + ", " + Num(p.y) + ")"; }

        // What the last walk came to.
        bool legThere; string legWrong; int legRound; float legDrop, legBare;
        /// <summary>
        /// On foot to a point, by what a hand on the keys could do. Held up for four seconds they try a step to either side, as one would round a cart or a miner, three times
        /// at the most (legRound); after that they are stuck. `level`: they must also come to its height. It never moves them any other way.
        /// </summary>
        IEnumerator Leg(Vector3 to, float near, bool level, Func<bool> done = null)
        {
            legThere = false; legWrong = null; legRound = 0; legDrop = 0f; legBare = 0f; float end = Time.realtimeSinceStartup + 20f + Vector3.Distance(w.transform.position, to), stood = Time.realtimeSinceStartup, last = w.transform.position.y, off = 0f; var was = w.transform.position; w.steerRun = false;
            while (true)
            {
                var p = w.transform.position; var d = to - p; d.y = 0f; if (done != null && done()) { legThere = true; break; }
                if (done == null && d.magnitude < near) { if (level && Mathf.Abs(to.y - p.y) > 1f) legWrong = "came to it " + Num(p.y - to.y) + " m too high"; else legThere = true; break; }
                if (Time.realtimeSinceStartup > end) { legWrong = "took too long"; break; }
                if (Floor() || w.Swimming) { legDrop = Mathf.Max(legDrop, last - p.y); last = p.y; off = 0f; } else { off += Time.unscaledDeltaTime; legBare = Mathf.Max(legBare, off); if (off > 3f) { legWrong = "has had no floor for three seconds"; break; } }
                var moved = p - was; moved.y = 0f; if (moved.magnitude > 0.6f) { was = p; stood = Time.realtimeSinceStartup; }
                if (Time.realtimeSinceStartup - stood > 4f)
                {
                    if (legRound >= 3) { legWrong = "stuck"; break; } legRound++; var side = Vector3.Cross(Vector3.up, d.normalized) * (legRound % 2 == 1 ? 1.6f : -1.6f) - d.normalized * 0.5f; float till = Time.realtimeSinceStartup + 1.4f;
                    while (Time.realtimeSinceStartup < till) { w.steerTo = p + side; yield return null; } was = w.transform.position; stood = Time.realtimeSinceStartup; continue;
                }
                w.steerTo = new Vector3(to.x, p.y, to.z); if (d.sqrMagnitude > 0.04f) k.rig.follow.yaw = Mathf.MoveTowardsAngle(k.rig.follow.yaw, Quaternion.LookRotation(d).eulerAngles.y, 240f * Time.unscaledDeltaTime); yield return null;
            }
            w.steerTo = null;
        }

        /// <summary>A point of the way. Where they cannot get to it that is said, and they are set down there by hand, so that the rest is still tried.</summary>
        IEnumerator OnWay(Underground u, string land, string part, int n, Vector3 kit, List<string> wrong)
        {
            var from = Kit(u); yield return Leg(Below(u, kit), 0.8f, true); string to = "(" + Num(kit.x) + ", " + Num(kit.y) + ", " + Num(kit.z) + ")";
            if (legRound > 0) said.Add("LOOK mines: " + land + ", " + part + " " + n + ": held up and went round something " + legRound + " times, from " + from + " to " + to);
            if (legDrop > Steep) wrong.Add("a drop of " + Num(legDrop) + " m before " + to);
            if (legThere) yield break; wrong.Add(legWrong + " at " + Kit(u) + " on the way from " + from + " to " + to);
            if (Underground.Now == u) { w.Teleport(Below(u, kit) + Vector3.up * 0.2f, w.transform.eulerAngles.y); yield return new WaitForSeconds(0.8f); }
        }

        IEnumerator Into(Underground u, string land, string how)
        {
            w.steerRun = false; w.steerTo = u.transform.TransformPoint(new Vector3(0f, 0f, Mathf.Min(-9f, u.entry.min.z))); yield return Until(() => Underground.Now == u, 30f); w.steerTo = null; yield return Until(() => !u.Moving, 3f); yield return new WaitForSeconds(0.8f);
            if (Underground.Now != u) Say(false, "mines: " + land + how + ": they were not taken in on foot");
        }
        /// <summary>From where they stand by the way in to daylight, on foot.</summary>
        IEnumerator Out(Underground u, string land, string how)
        {
            RoomPlan.Place leave = default(RoomPlan.Place); foreach (var q in u.Plan.places) if (q.act == "leave") leave = q;
            yield return Leg(u.Plan.transform.TransformPoint(leave.at + Vector3.forward * 1.6f), 0.5f, false, () => Underground.Now == null); w.steerTo = null; string why = legWrong; yield return Until(() => !u.Moving, 3f); yield return new WaitForSeconds(1.2f);
            float off = Vector3.Distance(w.transform.position, u.Mouth); bool good = Underground.Now == null && off < 3f && Floor(); Say(good, "mines: " + land + how + (good ? ": out in the daylight on foot, " + Num(off) + " m from where one comes out" : ": not out in the daylight: " + (Underground.Now != null ? "still below, " + (why ?? "at " + Kit(u)) : Num(off) + " m from where one comes out" + (Floor() ? "" : ", with no ground underfoot"))));
        }

        /// <summary>How far a seam's lumps stand back in the rock now (SeamNode.cs), or -1 where it has none of its own.</summary>
        static float Sunk(Underground u, int seam) { foreach (Transform t in u.Plan.transform) if (t.name.StartsWith("Ore ") && t.name.EndsWith(" " + seam)) return t.localPosition.magnitude; return -1f; }

        string Told(string key) { var p = k.Engine.Place; var v = p != null ? p[key] : null; return v != null ? v.AsString() ?? "" : ""; }
        bool ToldSo(string key) { var p = k.Engine.Place; var v = p != null ? p[key] : null; return v != null && v.Kind == AscendantDao.Crossplay.JsonKind.Bool && v.Bool; }
        string Bagged() { var v = k.Engine.View?["place"]?["got"]; return v != null ? v.AsString() ?? "" : ""; }

        readonly HashSet<string> veinsDone = new HashSet<string>(); int seamsTaken;
        /// <summary>Beside a seam: what is said of it, what it gives, and how it looks after. `visit`: 0 the first, 1 the same day again, 2 three days on.</summary>
        IEnumerator Seam(Underground u, string land, int visit, int i)
        {
            var q = u.Plan.places[i]; string ore = u.Ore(q), name = "mines: " + land + ", seam " + i + " (" + ore.Substring(5).Replace('_', ' ') + ")", shot = "mines-" + land + "-" + visit + "-seam" + i; var acts = Acts.Here; var stand = u.Plan.transform.TransformPoint(q.at); var face = u.Plan.transform.TransformDirection(q.facing); face.y = 0f; face.Normalize();
            yield return Leg(stand, 0.7f, true); if (!legThere) { Say(false, name + ": NO ORE TAKEN: they cannot walk up to it: " + legWrong + " at " + Kit(u)); yield break; }
            k.rig.follow.yaw = Quaternion.LookRotation(face).eulerAngles.y; yield return Until(() => acts != null && acts.Beside != null && acts.Beside.kind == "ore" && acts.Beside.look == ore, 5f);
            var by = acts != null ? acts.Beside : null; if (by == null || by.kind != "ore" || by.look != ore) { Say(false, name + ": NO ORE TAKEN: one is not asked to mine it"); yield break; }
            yield return Until(() => Told("id") == by.id, 5f); yield return new WaitForSeconds(0.8f); if (Told("id") != by.id) { Say(false, name + ": NO ORE TAKEN: the engine says nothing of " + by.id); yield break; }
            yield return Shot(shot + "-before"); if (!ToldSo("open")) { Say(false, name + ": NO ORE TAKEN: not yet, it needs " + Told("needs")); yield break; }

            // What is told before the pick is lifted: whole, or taken already.
            bool first = veinsDone.Add(by.id), picked = ToldSo("bare"), should = !first || visit == 1; float sunk = Sunk(u, i); string note = Told("note");
            Say(picked == should, name + (picked ? " is told as taken: " : " is told as whole: ") + note + (picked == should ? !first ? " (it goes by the same vein as one worked just before)" : "" : should ? ", and it was worked before" : visit == 2 ? ", and three days have gone by" : ", and nobody has worked it"));
            Looks(name, sunk, picked, "before they begin");

            // Worked until something is in the bag.
            Acts.Press(); yield return Until(() => acts.At != null && acts.Hands.On, 8f); if (acts.At == null || !acts.Hands.On) { Say(false, name + ": NO ORE TAKEN: the work was not begun"); yield break; }
            float began = Time.realtimeSinceStartup; yield return Until(() => Bagged().Length > 0 || acts.At == null, 60f); string got = Bagged(); if (shots && acts.At != null) yield return StrokeShot.Take(k.rig, acts.Hands, Path.Combine(dir, "lastlands-" + shot + "-stroke.png")); if (acts.At != null && Bagged().Length > 0) got = Bagged();
            if (got.Length > 0) seamsTaken++; Say(got.Length > 0, name + (got.Length > 0 ? ": taken: " + got + ", in " + Num(Time.realtimeSinceStartup - began) + " s" + (picked ? ", from what is left of it" : "") : ": NO ORE TAKEN: nothing was in the bag after " + Num(Time.realtimeSinceStartup - began) + " s of work"));
            yield return Leg(w.transform.position - face * 1.8f, 0.5f, false); yield return Until(() => acts.At == null, 4f); if (acts.At != null) Say(false, name + ": the work is not laid down on walking away");

            // And once more, from where one stood.
            yield return Leg(stand - face * 0.5f, 0.7f, false); k.rig.follow.yaw = Quaternion.LookRotation(face).eulerAngles.y; yield return Until(() => Told("id") == by.id && ToldSo("bare"), 5f); yield return new WaitForSeconds(2f);
            Say(Told("id") == by.id && ToldSo("bare"), name + ": asked once more: " + (Told("id") == by.id ? Told("press") + ": " + Told("note") : "nothing is said of it")); Looks(name, Sunk(u, i), true, "after"); yield return Shot(shot + "-after");
        }
        void Looks(string name, float sunk, bool taken, string when)
        {
            if (Route.Flag("-fullseams")) { said.Add("LOOK " + name + ": the seams are kept full (-fullseams)"); return; }
            if (sunk < 0f) Say(false, name + " has no lumps of its own, so it cannot look taken"); else Say(taken ? sunk > 0.1f : sunk < 0.01f, name + " " + when + " looks " + (sunk > 0.1f ? "taken, its lumps " + sunk.ToString("0.00") + " m back in the rock" : sunk < 0.01f ? "whole" : "half taken") + (taken ? sunk > 0.1f ? "" : ", and it was taken" : sunk < 0.01f ? "" : ", and it is whole"));
        }

        IEnumerator MinesRun(int visit)
        {
            string part = visit == 0 ? "mines" : visit == 1 ? "mines-again" : "mines-later", land = k.Engine.View?["map"]?["here"]?.AsString() ?? "";
            if (Route.Arg("-only") == null) { said.Add("LOOK " + part + ": not run; it wants an account of its own and is asked for by name (-only " + part + ")"); yield break; }
            MineWay m; if (!mineWays.TryGetValue(land, out m)) { Say(false, part + ": NO ORE TAKEN: the save counts them in " + (land == "" ? "no land" : land) + ", which has none of the three mines"); yield break; }
            var at = Array.Find(k.places, q => q.underground && q.region == land && q.id == land + ":mine") ?? Array.Find(k.places, q => q.underground && q.region == land && q.id.EndsWith("mine")); if (at == null) { Say(false, part + ": NO ORE TAKEN: no mine is a named place of " + land); yield break; }
            Keys(); k.clock.hour = 10f; if (Weather.Here != null) Weather.Here.Hold("clear"); veinsDone.Clear(); seamsTaken = 0; var opened = w.transform.position; bool wasBelow = Underground.Now != null, ground = Floor();
            yield return Put(at.at, at.facing); var u = Nearest(at.centre); if (u == null) { Say(false, part + ": NO ORE TAKEN: " + at.title + " has no way in"); yield break; }
            if (visit > 0) { float off = Vector3.Distance(opened, u.Mouth); Say(off < 3f && !wasBelow && ground, part + ": opened again they stand " + Num(off) + " m from the mouth of " + at.title + (ground ? "" : ", with no ground underfoot")); }

            // From the road to the mouth.
            var before = u.transform.TransformPoint(new Vector3(0f, 0.3f, 7f)); var wrong = new List<string>();
            if (visit == 0)
            {
                var road = m.road; road.y = w.world != null ? w.world.CoarseHeight(road.x, road.z) + 1f : at.at.y; yield return Put(road, Quaternion.LookRotation(new Vector3(before.x - road.x, 0f, before.z - road.z)).eulerAngles.y); float far = Vector3.Distance(w.transform.position, before); yield return Shot("mines-" + land + "-road");
                if (Vector3.Distance(road, at.at) > 12f && Vector3.Distance(at.at, u.Mouth) > 9f) { yield return Leg(at.at, 2f, false); if (legRound > 0) said.Add("LOOK mines: " + land + ": went round something " + legRound + " times on the way from the road"); if (!legThere) wrong.Add(legWrong + " at " + Kit(u) + " before where the way to it ends"); if (legDrop > Steep) wrong.Add("a drop of " + Num(legDrop) + " m"); }
                yield return Leg(before, 1.5f, false); if (legRound > 0) said.Add("LOOK mines: " + land + ": went round something " + legRound + " times on the way to the mouth"); if (!legThere) wrong.Add(legWrong + " at " + Kit(u) + " before the mouth"); if (legDrop > Steep) wrong.Add("a drop of " + Num(legDrop) + " m");
                Say(wrong.Count == 0, "mines: " + land + ": " + Num(far) + " m on foot from the road to the mouth" + (wrong.Count == 0 ? "" : ": " + string.Join("; ", wrong.ToArray())));
            }
            yield return Before(u); if (u == null || !u.Loaded || u.Plan == null) { Say(false, part + ": NO ORE TAKEN: " + at.title + " did not come in"); yield break; }
            said.Add("LOOK " + part + ": " + land + ", " + at.title + ", " + u.Came); yield return Shot("mines-" + land + "-" + visit + "-mouth"); yield return Into(u, land, ""); if (Underground.Now != u) { said.Add("FAIL " + part + ": NO ORE TAKEN: they never came in"); yield break; } yield return Shot("mines-" + land + "-" + visit + "-in");

            // Its seams, each at the point of the way it lies nearest to.
            var places = u.Plan.places; var mine = new List<int>(); int stone = 0, miners = 0;
            for (int i = 0; i < places.Length; i++) { if (places[i].act != "ore") continue; if (u.Ore(places[i]) == null) stone++; else if (Array.Exists(places, o => o.look == "miner" && Vector2.Distance(new Vector2(o.at.x, o.at.z), new Vector2(places[i].at.x, places[i].at.z)) < 0.9f)) miners++; else mine.Add(i); }
            string held = mine.Count + " seams to work, " + miners + " a miner's own, " + stone + " of stone that is no ore"; if (mine.Count == 0) Say(false, part + ": " + land + ": NO ORE TAKEN: there is none to take: " + held); else said.Add("LOOK " + part + ": " + land + ": " + held);
            var when = new Dictionary<int, List<int>>(); foreach (int i in mine) { int best = 0; float least = float.MaxValue; for (int n = 0; n < m.way.Length; n++) { float d = Vector3.Distance(Below(u, m.way[n]), u.Plan.transform.TransformPoint(places[i].at)); if (d < least) { least = d; best = n; } } List<int> l; if (!when.TryGetValue(best, out l)) when[best] = l = new List<int>(); l.Add(i); }

            // All the way round.
            wrong.Clear(); float walked = Time.realtimeSinceStartup; bool halfway = false;
            for (int n = 0; n < m.way.Length && Underground.Now == u; n++)
            {
                if (n == m.inward) { halfway = true; Say(wrong.Count == 0, part + ": " + land + ": walked in to the far end, " + m.inward + " points" + (wrong.Count == 0 ? "" : ": " + string.Join("; ", wrong.ToArray()))); wrong.Clear(); }
                yield return OnWay(u, land, halfway ? "back" : "in", n, m.way[n], wrong); if (Underground.Now != u) break;
                if (visit == 0) { var next = n + 1 < m.way.Length ? Below(u, m.way[n + 1]) : u.Plan.transform.position; var d = next - w.transform.position; d.y = 0f; if (d.sqrMagnitude > 0.1f) k.rig.follow.yaw = Quaternion.LookRotation(d).eulerAngles.y; if (shots) { yield return new WaitForSeconds(0.5f); yield return Shot("mines-" + land + "-way" + n.ToString("00")); } }
                List<int> here; if (!when.TryGetValue(n, out here)) continue; foreach (int i in here) { yield return Seam(u, land, visit, i); if (Underground.Now != u) break; yield return OnWay(u, land, "from seam " + i + " back to", n, m.way[n], wrong); }
            }
            if (Underground.Now != u) { Say(false, part + ": " + land + ": they were out of the mine before the way was walked"); yield break; }
            Say(wrong.Count == 0, part + ": " + land + ": and back to the way in, " + (m.way.Length - m.inward) + " points, " + Num(Time.realtimeSinceStartup - walked) + " s with the work" + (wrong.Count == 0 ? "" : ": " + string.Join("; ", wrong.ToArray())));
            Say(seamsTaken > 0 && seamsTaken == mine.Count, part + ": " + land + ": ore taken at " + seamsTaken + " of " + mine.Count + " seams" + (seamsTaken == 0 ? ": NO ORE TAKEN" : "")); yield return Out(u, land, "");

            // Off the path: nobody is shut in, wherever they go.
            if (visit == 0) foreach (var s in m.strays)
            {
                if (Underground.Now != null) break; yield return Before(u); yield return Into(u, land, ", " + s.what); if (Underground.Now != u) break; wrong.Clear(); string where = "";
                for (int n = 0; n < s.to.Length; n++)
                {
                    bool last = n == s.to.Length - 1; yield return Leg(Below(u, s.to[n]), 0.8f, false); if (last) where = Kit(u); if (legThere) { if (last && s.barred) wrong.Add("they got past the rail, to " + where); continue; }
                    if (!last) { wrong.Add(legWrong + " at " + Kit(u) + " before they were off the path"); break; } if (!s.barred) said.Add("LOOK mines: " + land + ", " + s.what + ": they came as far as " + where + " (" + legWrong + ")");
                }
                yield return Shot("mines-" + land + "-off-" + Array.IndexOf(m.strays, s)); bool home = true;
                foreach (var p in s.home) { yield return Leg(Below(u, p), 0.9f, false); if (legThere) continue; home = false; wrong.Add("SHUT IN: " + legWrong + " at " + Kit(u) + " on the way home"); break; }
                Say(wrong.Count == 0, "mines: " + land + ", " + s.what + ": " + (wrong.Count == 0 ? "to " + where + " and home again on foot" : string.Join("; ", wrong.ToArray())));
                if (!home) { yield return Put(u.Mouth, u.MouthFacing); yield return Until(() => Underground.Now == null, 5f); continue; } yield return Out(u, land, ", " + s.what);
            }

            // Saved before the mouth, for the next start.
            if (Underground.Now != null) { Say(false, part + ": " + land + ": not saved, for they are still below"); yield break; }
            yield return Put(u.Mouth, u.MouthFacing); yield return new WaitForSeconds(1.5f); bool kept = k.Save(); yield return new WaitForSeconds(1f); k.Session.Flush(); Say(kept, part + ": " + land + ": saved before the mouth");
        }
    }
}
