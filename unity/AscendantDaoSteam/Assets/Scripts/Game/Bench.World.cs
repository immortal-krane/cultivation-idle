// The Steam world's foundations, measured (docs/STEAM-WORLD-MASTERPLAN.md, section 2):
//
//   AscendantDao.exe -bench testtile -out <dir>
//     Walks the test tile's course on foot (both doors in and out, up the stair, down the ramp, the
//     alley, both bridges), then mounted (the cart bridge, the footbridge, up the ramp, then at a door,
//     where the rider must be set down), and writes which ways passed with the frame times.
//
//   AscendantDao.exe -bench foothills -out <dir>
//     Opens the streamed Foothills: how long until the ground under the cultivator is in, a run from
//     the plaza, then a flight at 30 m/s over the sect and back, with every tile load's time, the most
//     tiles in at once, draw calls and triangles where the build can count them, and memory.
using System.Collections;
using System.Collections.Generic;
using System.Globalization;
using Unity.Profiling;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class Bench
    {
        Rig rig;
        readonly List<string> results = new List<string>();
        readonly HashSet<string> checkedMotions = new HashSet<string>();

        void CheckMotion(string expected)
        {
            if (!checkedMotions.Add(expected)) return;
            var actual = rig.walker.figure?.TargetClip;
            results.Add((actual == expected ? "PASS " : "FAIL ") + "player animation: expected " + expected + ", got " + (actual ?? "none"));
            var w = rig.walker;
            bool seated = w.sword && w.scabbard && w.sword.parent == w.scabbard.parent
                && Vector3.Distance(w.sword.position, w.scabbard.position) < 0.001f
                && Quaternion.Angle(w.sword.rotation, w.scabbard.rotation) < 0.1f
                && Vector3.Dot(-w.scabbard.forward, w.scabbard.parent.up) > 0.999f
                && Vector3.Dot(w.scabbard.forward, w.transform.forward) > 0.85f;
            results.Add((seated ? "PASS " : "FAIL ") + expected + " sword and scabbard together at the belt");
        }

        IEnumerator FindRig()
        {
            float giveUp = Time.realtimeSinceStartup + 30;
            while (rig == null && Time.realtimeSinceStartup < giveUp) { rig = FindAnyObjectByType<Rig>(); yield return null; }
            if (rig == null) Note("FAILED: no rig in the scene");
        }

        /// <summary>Steer the cultivator to a point; true if they got within reach of it in time.</summary>
        IEnumerator Go(Vector3 to, bool run, float timeout, System.Action<bool> done)
        {
            var w = rig.walker;
            w.steerTo = to; w.steerRun = run;
            float until = Time.time + timeout;
            while (Time.time < until && Flat(w.transform.position - to) > 0.6f) yield return null;
            if (w.riding == null) CheckMotion(run ? "Run" : "Walk");
            w.steerTo = null;
            done(Flat(w.transform.position - to) <= 0.6f);
            yield return null;
        }

        IEnumerator Leg(string name, Vector3[] path, bool run, float timeout, bool expectPass = true)
        {
            section = name;
            bool ok = true;
            foreach (var p in path)
            {
                bool got = false;
                yield return Go(p, run, timeout, r => got = r);
                if (!got) { ok = false; break; }
                if (name.StartsWith("mounted") && rig.walker.riding == null) { ok = false; break; } // set down on the way
            }
            var at = rig.walker.transform.position;
            string line = (ok == expectPass ? "PASS " : "FAIL ") + name + ": " + (ok ? "got through" : "stopped") + " at " + at.x.ToString("0.0") + ", " + at.y.ToString("0.00") + ", " + at.z.ToString("0.0") + (rig.note.Length > 0 ? " (" + rig.note + ")" : "");
            results.Add(line);
            Note(line);
        }

        IEnumerator TestTileRun()
        {
            yield return FindRig();
            if (rig == null) yield break;
            section = "test tile first seconds";
            yield return new WaitForSeconds(1.5f);
            var skin = rig.walker.figure.GetComponentInChildren<SkinnedMeshRenderer>();
            var cloth = skin != null ? skin.sharedMaterial : null;
            bool matte = cloth != null && cloth.HasProperty("metallicFactor") && cloth.GetFloat("metallicFactor") == 0;
            results.Add((matte ? "PASS " : "FAIL ") + "player skin and robe are nonmetallic");
            results.Add((QualitySettings.skinWeights == SkinWeights.FourBones ? "PASS " : "FAIL ") + "player robe uses four bone weights");
            yield return Shot("tt-01-start");
            var cam = rig.follow;
            // On foot.
            yield return Leg("on foot: through the house's single door (1.1 x 2.3 m)", new[] { new Vector3(-10.4f, 0, -1.6f), new Vector3(-10.4f, 0, 3.6f) }, false, 25);
            yield return new WaitForSeconds(0.8f);
            CheckMotion("Idle");
            yield return Shot("tt-02-inside-house");
            Note("inside the house the camera is " + (cam.indoors ? "indoors (close, under the ceiling)" : "NOT indoors (wrong)") + ", " + Vector3.Distance(cam.transform.position, rig.walker.transform.position).ToString("0.0") + " m from the cultivator, at " + cam.transform.position.y.ToString("0.00") + " m");
            yield return Leg("on foot: out of the house", new[] { new Vector3(-10.4f, 0, -1.6f), new Vector3(-10.4f, 0, -4f) }, false, 25);
            yield return Leg("on foot: through the hall's double door (2.2 x 3 m)", new[] { new Vector3(7.4f, 0, -1.6f), new Vector3(7.4f, 0, 3.6f) }, false, 25);
            yield return new WaitForSeconds(0.8f);
            yield return Shot("tt-03-inside-hall");
            yield return Leg("on foot: out of the hall", new[] { new Vector3(7.4f, 0, -1.6f), new Vector3(7.4f, 0, -4f) }, false, 25);
            yield return Leg("on foot: up the stair (16 cm by 32 cm)", new[] { new Vector3(21f, 0, -5f), new Vector3(21f, 1.6f, 2f) }, false, 25);
            yield return Shot("tt-04-top-of-stair");
            results.Add("     standing " + rig.walker.transform.position.y.ToString("0.00") + " m up at the head of the stair (the terrace is 1.6 m)");
            yield return Leg("on foot: down the ramp (1 in 6)", new[] { new Vector3(21.2f, 1.6f, 9.5f), new Vector3(21.2f, 0, 21f) }, true, 25);
            yield return Leg("on foot: through the 2 m alley", new[] { new Vector3(-21f, 0, 7f), new Vector3(-21f, 0, 25f) }, true, 30);
            yield return Shot("tt-05-alley-end");
            yield return Leg("on foot: over the footbridge (2.5 m)", new[] { new Vector3(-10f, 0, 34f), new Vector3(-10f, 0, 54f) }, true, 30);
            yield return Leg("on foot: back over the cart bridge (4 m)", new[] { new Vector3(10f, 0, 54f), new Vector3(10f, 0, 34f) }, true, 30);

            // Mounted.
            section = "fetching the mount";
            rig.mount.transform.position = rig.walker.transform.position + rig.walker.transform.right * 1.5f;
            yield return null;
            bool on = rig.ToggleMount();
            results.Add((on ? "PASS " : "FAIL ") + "mounting in the open: " + rig.note);
            yield return new WaitForSeconds(0.5f);
            yield return Shot("tt-06-mounted");
            yield return Leg("mounted: over the cart bridge (4 m)", new[] { new Vector3(10f, 0, 31f), new Vector3(10f, 0, 56f) }, true, 30);
            yield return Leg("mounted: back over the footbridge (2.5 m)", new[] { new Vector3(-10f, 0, 56f), new Vector3(-10f, 0, 31f) }, true, 30);
            yield return Shot("tt-07-mounted-footbridge");
            yield return Leg("mounted: up the ramp (1 in 6)", new[] { new Vector3(21.2f, 0, 23f), new Vector3(21.2f, 1.6f, 11f) }, true, 30);
            yield return Leg("mounted: back down", new[] { new Vector3(21.2f, 0, 23f) }, true, 30);
            // At a door: the rider should be set down before it.
            section = "mounted: to the house door";
            rig.note = "";
            bool reached = false;
            // Round the hall and the house, not through them.
            yield return Go(new Vector3(0f, 0, 20f), true, 30, r => reached = r);
            yield return Go(new Vector3(0f, 0, -6f), true, 30, r => reached = r);
            yield return Go(new Vector3(-10.4f, 0, -6f), true, 30, r => reached = r);
            // On toward the door, stopping the moment the rider is set down.
            rig.walker.steerTo = new Vector3(-10.4f, 0, 3f); rig.walker.steerRun = false;
            float stopBy = Time.time + 8;
            while (Time.time < stopBy && rig.walker.riding != null) yield return null;
            rig.walker.steerTo = null;
            yield return new WaitForSeconds(0.3f);
            bool off = rig.walker.riding == null;
            results.Add((off ? "PASS " : "FAIL ") + "mounted at the house door: " + (off ? "set down (" + rig.note + ")" : "still mounted"));
            yield return Shot("tt-08-set-down-at-door");
            bool refused = !rig.ToggleMount();
            results.Add((refused ? "PASS " : "FAIL ") + "mounting again in front of the door: " + rig.note);
            section = "test tile camera turn";
            rig.follow.autoTurn = 90;
            yield return new WaitForSeconds(4f);
            rig.follow.autoTurn = 0;
            Note("RESULTS\n" + string.Join("\n", results));
        }

        /// <summary>Down a market aisle among the people, then up to a keeper, who should turn to face the cultivator.</summary>
        IEnumerator MarketWalk(System.Action sample)
        {
            var crowd = FindAnyObjectByType<Crowd>();
            if (crowd == null) yield break;
            section = "foothills: walking the market";
            var home = rig.walker.transform.position;
            var body = rig.walker.GetComponent<CharacterController>();
            System.Action<Vector3> put = at => { body.enabled = false; rig.walker.transform.position = at; body.enabled = true; Physics.SyncTransforms(); };
            put(new Vector3(11f, rig.streamer.CoarseHeight(11f, 18.4f) + 4f, 18.4f));
            rig.follow.handsOff = true; rig.follow.yaw = 90; rig.follow.pitch = 12;
            yield return new WaitForSeconds(4f);
            yield return Shot("fh-market-1");
            // Once all the way round: every view over the market counts towards the most drawn.
            section = "foothills: a full turn in the market";
            for (float turned = 0f; turned < 360f;) { float by = 45f * Time.deltaTime; rig.follow.yaw += by; turned += by; sample(); yield return null; }
            rig.follow.yaw = 90; section = "foothills: walking the market";
            float until = Time.time + 14f; int shots = 2; float next = Time.time + 5f;
            while (Time.time < until)
            {
                rig.walker.steerTo = new Vector3(70f, 0, 18.4f); rig.walker.steerRun = false;
                sample();
                if (Time.time > next) { next += 5f; yield return Shot("fh-market-" + shots++); }
                yield return null;
            }
            rig.walker.steerTo = null;
            Note("walked " + Flat(rig.walker.transform.position - new Vector3(11f, 0, 18.4f)).ToString("0") + " m of the market aisle in 14 s; " + crowd.LiveCount + " people drawn");

            // The nearest keeper: stand in front of the counter and see that they turn.
            int who = -1; float best = float.MaxValue; var me = rig.walker.transform.position;
            for (int i = 0; i < crowd.people.Length; i++)
            {
                if (crowd.people[i].act != Crowd.Act.Keep || crowd.Shown(i) == null) continue;
                float d = Flat(crowd.people[i].path[0] - me); if (d < best) { best = d; who = i; }
            }
            if (who >= 0)
            {
                var p = crowd.people[who]; var f = Quaternion.Euler(0, p.yaw + 25f, 0) * Vector3.forward;
                put(p.path[0] + f * 2.2f + Vector3.up * 0.6f);
                rig.follow.yaw = p.yaw + 180f + 60f;
                yield return new WaitForSeconds(2.5f);
                var t = crowd.Shown(who); var to = rig.walker.transform.position - p.path[0]; to.y = 0;
                float off = t == null ? 180f : Vector3.Angle(t.forward, to);
                Note((off < 15f ? "PASS " : "FAIL ") + "a keeper turns to the cultivator at the counter: " + off.ToString("0") + " degrees off, " + to.magnitude.ToString("0.0") + " m away");
                yield return Shot("fh-market-keeper");
            }
            // The end of a keeper's day: their hours pass, and they come out from behind the counter and make for home.
            var clock = DayClock.Now;
            if (clock != null && who >= 0)
            {
                section = "foothills: the market shutting";
                float was = clock.hour; int one = -1; best = float.MaxValue; me = rig.walker.transform.position;
                for (int i = 0; i < crowd.people.Length; i++)
                {
                    var p = crowd.people[i];
                    if (p.act != Crowd.Act.Keep || crowd.Shown(i) == null || p.home.Length < 2) continue;
                    float d = Flat(p.path[0] - me); if (d < best) { best = d; one = i; }
                }
                if (one >= 0)
                {
                    var p = crowd.people[one];
                    clock.hour = p.until + 0.05f; // as if the afternoon had gone by
                    float till = Time.time + 9f; while (Time.time < till) { sample(); yield return null; }
                    float gone = Flat(crowd.Where(one) - p.path[0]);
                    Note((crowd.Doing(one) == "Back" && gone > 4f || crowd.Doing(one) == "Home" ? "PASS " : "FAIL ") + "a keeper leaves for home at the end of their hours: " + gone.ToString("0.0") + " m on the way after 9 s, " + crowd.Doing(one));
                    yield return Shot("fh-market-closing");
                }
                // A whole day hurried through: who is out at each hour, and nobody lost on the way.
                section = "foothills: a day hurried through";
                clock.hour = 4f; crowd.SettleAll(); yield return null;
                var counts = new List<string>(); int leastAtNight = int.MaxValue, mostByDay = 0;
                clock.running = true; clock.hurry = 12f;
                int lastHour = 4; float day = Time.time + clock.daySeconds / clock.hurry;
                while (Time.time < day)
                {
                    sample();
                    int h = (int)clock.hour;
                    if (h != lastHour)
                    {
                        lastHour = h; int atWork = crowd.Count("Work"), walking = crowd.Count("Out") + crowd.Count("Back");
                        if (h < 5) leastAtNight = Mathf.Min(leastAtNight, atWork); mostByDay = Mathf.Max(mostByDay, atWork);
                        if (h % 3 == 0) counts.Add(h + ":00 " + atWork + " about, " + walking + " going to or from home");
                        if (h == 7 || h == 21 || h == 23) yield return Shot("fh-hour-" + h);
                    }
                    yield return null;
                }
                Note("the town through a day: " + string.Join("; ", counts));
                Note((mostByDay > 500 && leastAtNight < 120 ? "PASS " : "FAIL ") + "the town fills by day and goes home at night: at most " + mostByDay + " about, at least " + leastAtNight);
                clock.running = false; clock.hurry = 1f; clock.hour = was; crowd.SettleAll();
                yield return new WaitForSeconds(2f);
            }
            put(home + Vector3.up * 0.3f);
            rig.follow.yaw = -90; rig.follow.pitch = 16;
            yield return new WaitForSeconds(2f);
        }

        /// <summary>The way through the sect (metres east and north): the mountain gate, the five climbs, the trial, beast and sword peaks, the summit.</summary>
        static readonly float[] SectWay =
        {
            624.0f, 640.0f, 627.3f, 680.8f, 630.0f, 715.0f, 654.1f, 734.7f, 677.0f, 753.4f, 712.0f, 782.0f, 709.0f, 804.4f, 705.1f, 833.7f, 700.0f, 872.0f, 721.4f, 889.1f,
            764.5f, 923.6f, 800.0f, 952.0f, 817.5f, 979.5f, 841.9f, 1017.7f, 860.0f, 1046.0f, 910.3f, 1026.4f, 1005.5f, 989.4f, 1022.7f, 963.7f, 1034.0f, 953.0f, 1046.8f, 951.0f,
            1059.6f, 970.1f, 1134.2f, 1013.5f, 1153.1f, 1028.7f, 1142.9f, 1035.8f, 1147.7f, 1072.9f, 1132.2f, 1297.8f, 1102.8f, 1316.3f, 1095.3f, 1291.3f, 970.9f, 1213.4f,
            947.9f, 1192.4f, 925.4f, 1201.4f,
        };

        /// <summary>Runs the whole way up the sect on foot, as a player would, and turns once round before the Supreme Hall.</summary>
        IEnumerator SectClimb(System.Action sample)
        {
            section = "sect: arriving";
            var st = rig.streamer; var body = rig.walker.GetComponent<CharacterController>();
            var at = new Vector3(-SectWay[0], 0, -SectWay[1]); at.y = st.CoarseHeight(at.x, at.z) + 40f;
            rig.walker.enabled = false; body.enabled = false; rig.walker.transform.position = at;
            float until = Time.realtimeSinceStartup + 30f; yield return null; yield return null;
            while (st.Busy && Time.realtimeSinceStartup < until) yield return null;
            RaycastHit hit; if (Physics.Raycast(at + Vector3.up * 40f, Vector3.down, out hit, 200f, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore)) at = hit.point + Vector3.up * 0.1f;
            rig.walker.transform.position = at; body.enabled = true; rig.walker.enabled = true;
            section = "sect: climbing to the summit";
            float began = Time.time, far = 0; bool through = true; int shot = 0;
            for (int k = 2; k < SectWay.Length && through; k += 2)
            {
                var to = new Vector3(-SectWay[k], 0, -SectWay[k + 1]); var from = rig.walker.transform.position; float leg = Flat(to - from), give = Time.time + 6f + leg / 2f; far += leg;
                var dir = to - from; rig.follow.yaw = Mathf.Atan2(dir.x, dir.z) * Mathf.Rad2Deg; rig.follow.pitch = 12;
                bool half = false;
                while (Flat(rig.walker.transform.position - to) > 0.9f)
                {
                    if (Time.time > give) { through = false; break; }
                    var goal = to; goal.y = rig.walker.transform.position.y; rig.walker.steerTo = goal; rig.walker.steerRun = true; sample();
                    if (!half && leg > 35f && Flat(rig.walker.transform.position - to) < leg * 0.5f) { half = true; yield return Shot("fh-sect-" + (shot++).ToString("00")); }
                    yield return null;
                }
            }
            rig.walker.steerTo = null;
            var end = rig.walker.transform.position;
            Note((through ? "PASS" : "FAIL") + " the sect on foot from its gate to the summit: " + far.ToString("0") + " m in " + (Time.time - began).ToString("0") + " s, " + (through ? "standing" : "stopped") + " at " + (-end.x).ToString("0") + " east " + (-end.z).ToString("0") + " north, " + end.y.ToString("0") + " m up");
            section = "sect: a full turn at the summit";
            rig.follow.pitch = 8; float yaw = rig.follow.yaw;
            for (float t = 0; t < 8f; t += Time.deltaTime) { rig.follow.yaw = yaw + t * 45f; sample(); yield return null; }
            rig.follow.yaw = 180f; yield return new WaitForSeconds(1f);
            yield return Shot("fh-sect-summit");
            yield return SectPractice(sample);
        }

        /// <summary>Stands by a sword class and then by the bout on the trial ring, and watches that every blade is moving.</summary>
        IEnumerator SectPractice(System.Action sample)
        {
            var crowd = FindAnyObjectByType<Crowd>(); if (crowd == null) yield break;
            var clock = DayClock.Now; float was = clock != null ? clock.hour : 10f; if (clock != null) { clock.hour = 10f; crowd.SettleAll(); }
            var st = rig.streamer; var body = rig.walker.GetComponent<CharacterController>();
            foreach (var act in new[] { Crowd.Act.Drill, Crowd.Act.Spar })
            {
                section = "sect: watching the " + (act == Crowd.Act.Drill ? "sword class" : "bout");
                int first = -1; for (int i = 0; i < crowd.people.Length; i++) { var q = crowd.people[i]; if (q.act == act && DayClock.Within(10f, q.from, q.until)) first = i; } // the last: the class at the sword peak
                if (first < 0) { Note("FAIL nobody in the sect at the " + act); continue; }
                var p = crowd.people[first]; var f = Quaternion.Euler(0, p.yaw, 0);
                var at = p.path[0] + (act == Crowd.Act.Drill ? f * new Vector3(1.5f, 0.4f, 5.5f) : f * new Vector3(4f, 0.4f, 1f));
                rig.walker.enabled = false; body.enabled = false; rig.walker.transform.position = at; yield return null; yield return null;
                float until = Time.realtimeSinceStartup + 30f; while (st.Busy && Time.realtimeSinceStartup < until) yield return null;
                body.enabled = true; rig.walker.enabled = true;
                var to = p.path[0] - at; rig.follow.yaw = Mathf.Atan2(to.x, to.z) * Mathf.Rad2Deg; rig.follow.pitch = 12;
                crowd.SettleAll(); // as if they had been there when the cultivator came: nobody appears in plain view otherwise
                float till = Time.time + 5f; while (Time.time < till) { sample(); yield return null; }
                var hands = new List<Transform>(); var last = new List<Vector3>(); var went = new List<float>(); int due = 0;
                for (int i = 0; i < crowd.people.Length; i++)
                {
                    var q = crowd.people[i]; if (q.act != act || (q.path[0] - p.path[0]).magnitude > 14f || !DayClock.Within(10f, q.from, q.until)) continue;
                    due++; var t = crowd.Shown(i); var h = t == null ? null : Figure.Find(t, "SwordHand"); if (h == null) continue;
                    hands.Add(h); last.Add(h.position); went.Add(0);
                }
                till = Time.time + 8f; float next = Time.time + 0.6f; int shots = 0;
                while (Time.time < till)
                {
                    for (int i = 0; i < hands.Count; i++) if (hands[i] != null) { went[i] += (hands[i].position - last[i]).magnitude; last[i] = hands[i].position; }
                    sample(); if (Time.time > next && shots < 3) { next += 1.3f; yield return Shot("fh-sect-" + act.ToString().ToLower() + "-" + shots++); }
                    yield return null;
                }
                int moving = 0; float least = float.MaxValue; foreach (float w in went) { if (w > 2f) moving++; least = Mathf.Min(least, w); }
                Note((due > 0 && moving == due ? "PASS " : "FAIL ") + moving + " of " + due + " swords moving at the " + (act == Crowd.Act.Drill ? "sword class" : "bout") + ", the stillest hand " + (went.Count > 0 ? least.ToString("0.0") : "none") + " m in 8 s; " + crowd.LiveCount + " people drawn");
            }
            if (clock != null) { clock.hour = was; crowd.SettleAll(); }
        }

        IEnumerator FoothillsRun()
        {
            yield return FindRig();
            if (rig == null) yield break;
            var st = rig.streamer;
            var draws = ProfilerRecorder.StartNew(ProfilerCategory.Render, "Draw Calls Count");
            var tris = ProfilerRecorder.StartNew(ProfilerCategory.Render, "Triangles Count");
            var mem = ProfilerRecorder.StartNew(ProfilerCategory.Memory, "System Used Memory");
            long mostDraws = 0, mostTris = 0, mostMem = 0;
            System.Action sample = () =>
            {
                if (draws.Valid) mostDraws = System.Math.Max(mostDraws, draws.LastValue);
                if (tris.Valid) mostTris = System.Math.Max(mostTris, tris.LastValue);
                if (mem.Valid) mostMem = System.Math.Max(mostMem, mem.LastValue);
            };

            section = "foothills: waiting for the ground";
            float t0 = Time.realtimeSinceStartup;
            while (rig.Holding && Time.realtimeSinceStartup - t0 < 30) yield return null;
            Note("ground under the cultivator in after " + ((Time.realtimeSinceStartup - t0) * 1000).ToString("0") + " ms (" + st.loadSeconds.Count + " tiles loaded)");
            section = "foothills: the ring filling";
            while (st.Busy && Time.realtimeSinceStartup - t0 < 120) { sample(); yield return null; }
            Note("the 770 m ring filled after " + (Time.realtimeSinceStartup - t0).ToString("0.0") + " s: " + st.InCount + " tiles in");
            yield return new WaitForSeconds(1f);
            yield return Shot("fh-01-plaza");

            yield return MarketWalk(sample);

            section = "foothills: running east along the avenue";
            var start = rig.walker.transform.position;
            float runFor = Time.time + 20;
            while (Time.time < runFor)
            {
                rig.walker.steerTo = rig.walker.transform.position + new Vector3(-1f, 0, 0) * 10f; // east down the avenue
                rig.walker.steerRun = true;
                sample();
                yield return null;
            }
            rig.walker.steerTo = null;
            Note("ran " + Flat(rig.walker.transform.position - start).ToString("0") + " m in 20 s");
            yield return Shot("fh-02-after-the-run");

            // Flight: the cultivator carried along a line at 30 m/s, 60 m over the coarse ground.
            section = "foothills: flying at 30 m/s";
            rig.walker.enabled = false;
            var body = rig.walker.GetComponent<CharacterController>();
            body.enabled = false;
            var path = new[] { rig.walker.transform.position, new Vector3(-620, 0, -640), new Vector3(-920, 0, -1220), new Vector3(400, 0, -1400), new Vector3(0, 0, 0) };
            int shot = 3;
            for (int k = 0; k < path.Length - 1; k++)
            {
                var a = path[k]; var b = path[k + 1];
                float len = Flat(b - a), done = 0;
                var dir = new Vector3(b.x - a.x, 0, b.z - a.z).normalized;
                rig.follow.yaw = Mathf.Atan2(dir.x, dir.z) * Mathf.Rad2Deg;
                rig.follow.pitch = 22;
                while (done < len)
                {
                    done = Mathf.Min(len, done + 30f * Time.deltaTime);
                    var p = a + dir * done;
                    p.y = st.CoarseHeight(p.x, p.z) + 60f;
                    rig.walker.transform.SetPositionAndRotation(p, Quaternion.LookRotation(dir));
                    sample();
                    yield return null;
                }
                yield return Shot("fh-0" + shot++ + "-flight");
            }
            body.enabled = true;
            // -brief: the plaza, the market, the run and the flight, about five minutes; all of it takes twenty.
            if (!Route.Flag("-brief"))
            {
                yield return SectClimb(sample);
                yield return VillagesRun();
                yield return WildsRun(); yield return HorizonRun();
            }

            section = "foothills: standing";
            yield return new WaitForSeconds(3f);
            var ls = new List<float>(st.loadSeconds);
            ls.Sort();
            Note(string.Format(CultureInfo.InvariantCulture, "tile loads: {0}, median {1:0.00} s, slowest {2:0.00} s (target under 4 s); unloads {3}; most tiles in at once {4}",
                ls.Count, ls.Count > 0 ? ls[ls.Count / 2] : 0, ls.Count > 0 ? ls[ls.Count - 1] : 0, st.Unloads, st.MostIn));
            Note("draw calls at most: " + (draws.Valid ? mostDraws.ToString() : "not counted in this build") + "; triangles at most: " + (tris.Valid ? mostTris.ToString("N0") : "not counted in this build") + "; memory at most: " + (mem.Valid ? (mostMem / 1048576) + " MB" : "not counted"));
            var crowd = FindAnyObjectByType<Crowd>();
            if (crowd != null) Note("people: " + crowd.people.Length + " in the town, at most " + crowd.MostLive + " drawn at once");
            draws.Dispose(); tris.Dispose(); mem.Dispose();
        }
    }
}
