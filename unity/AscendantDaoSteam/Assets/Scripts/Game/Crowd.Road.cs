// People on the open road, and the roadside shelters they wait out a storm in.
//
// By each shelter one to three people go up and down the road by day. When it pours they run for the shelter, turning
// round for it if it lies behind them, wait under its roof on their feet or on the bench, and go on when it has passed.
// Where the shelters stand is the land's own (Sites). The road by each is a list made from the build's notes by
// unity/tools/shelter-roads.mjs, and it is tried on the real ground, step by step, before anybody is seen on it: where
// something stands in the way the walk ends short of it, and where no way leads in under the roof nobody turns aside.
//
// They are part of the crowd: drawn from the same pool, under the same cap, and gone when nobody sees.
using System;
using System.Collections.Generic;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class Crowd
    {
        /// <summary>A shelter, the road by it, and those who walk there.</summary>
        sealed class Refuge
        {
            public Sites.Site site; public Vector3[] middle; public Vector3[][] lanes; // the road's middle about every 2 m, and four lines along it
            public int near, low, high, state, first, count; public bool up, down, walked; public float again; // state: 0 not tried yet, 1 being tried, 2 ready, 3 no way in
            public Vector3 front, floor;
        }

        enum Part : byte { Road, In, There, Out }
        struct Shed { public Part part; public float gone, until; public bool back; }

        const int Ways = FollowCamera.Solid & ~(1 << 2), AtOnce = 24; // what one walks on and into, people left out; points of road tried in one look round
        static readonly float[] Lane = { 0.7f, 1.45f, -0.7f, -1.45f };
        const int Bench = 2;
        static readonly string[] Alone = { "townsman", "townswoman" }, Pairs = { "porter", "farmer", "townsman", "townswoman", "youthMale" };
        // Under the roof, from its middle: to the side, and out towards the road. Two on their feet, one on the bench behind. And where each steps in: not under the lantern in the middle.
        static readonly Vector2[] Places = { new Vector2(-0.95f, 0.35f), new Vector2(0.95f, 0.25f), new Vector2(0.15f, -1.13f) }, Steps = { new Vector2(-0.7f, 1.25f), new Vector2(0.7f, 1.25f), new Vector2(0.5f, 1.25f) };

        readonly List<Refuge> refuges = new List<Refuge>();
        int[] refuge = new int[0];     // which shelter each person walks by, or -1
        int[] spot = new int[0];       // which of its places is theirs
        Shed[] shed = new Shed[0];
        Vector3[][][] aside = new Vector3[0][][]; // from the road to their place, from either side of the road
        static bool asked, stayOut;

        /// <summary>For the check, to see that it can fail: nobody minds the rain on the road (`-stayout`).</summary>
        static bool StayOut { get { if (!asked) { asked = true; stayOut = Route.Flag("-stayout"); } return stayOut; } }

        // What the check asks.
        public int Roofs { get { return refuges.Count; } }
        public Sites.Site ShelterAt(int r) { return refuges[r].site; }
        /// <summary>0 not tried yet, 1 being tried, 2 ready, 3 no way in.</summary>
        public int ShelterState(int r) { return refuges[r].state; }
        public int ShelterOf(int i) { return refuge[i]; }
        /// <summary>Road, In, There or Out.</summary>
        public string OnRoad(int i) { return shed[i].part.ToString(); }
        public bool OnBench(int i) { return refuge[i] >= 0 && spot[i] == Bench && shed[i].part == Part.There; }
        /// <summary>For the check: at their own seat, sitting down, seated or getting up, and how high the shelter's floor is there. The bench is solid, so a ray from above would meet it and not the floor.</summary>
        public bool AtSeat(int i, Vector3 at, out float floor) { int r = refuge[i]; floor = 0f; if (r < 0 || spot[i] != Bench || refuges[r].state != 2 || Flat(at - Under(refuges[r], Places[Bench])) > 0.5f) return false; floor = refuges[r].floor.y; return true; }

        /// <summary>Adds those who walk by the shelters to the land's people, after all the others: everybody keeps their number.</summary>
        void Wayfarers()
        {
            int was = people.Length; var all = new List<Person>(people); var of = new List<int>(); var at = new List<int>(); refuges.Clear();
            var land = GetComponentInParent<Land>(true); var text = land != null && land.sites != null ? Resources.Load<TextAsset>("ShelterRoads") : null;
            if (text != null) foreach (var line in text.text.Split('\n'))
                {
                    var part = line.Trim().Split('|'); if (part.Length < 3) continue; var site = land.sites.Find(part[0]); if (site == null || site.kind != "shelter") continue;
                    var f = new Refuge { site = site, first = all.Count }; if (!Middle(f, part[1], part[2])) continue;
                    f.front = Vector3.ProjectOnPlane(site.stand - site.at, Vector3.up); if (f.front.sqrMagnitude < 0.01f) f.front = Quaternion.Euler(0, site.yaw + 180f, 0) * Vector3.forward; f.front.Normalize();
                    int own = Mathf.Abs(Mathf.RoundToInt(site.at.x * 3f + site.at.z * 7f)); float many = Chance(own, 17); bool pair = many > 0.4f; f.count = many > 0.8f ? 3 : pair ? 2 : 1;
                    float from = 5.5f + 2f * Chance(own, 23), until = 19f + 2f * Chance(own, 29), phase = Chance(own, 31);
                    for (int k = 0; k < f.count; k++)
                    {
                        bool two = pair && k < 2; var may = two ? Pairs : Alone; string who = may[(int)(Chance(own, 41 + k) * may.Length) % may.Length]; int look = Array.FindIndex(looks, l => l.name == who); if (look < 0) look = 0;
                        all.Add(new Person { look = look, coat = (own + k) % 3, scale = 0.97f + 0.06f * Chance(own, 53 + k), phase = two ? phase : Mathf.Repeat(phase + 0.37f, 1f), act = Act.Walk, from = from, until = until, with = -1, path = f.middle, home = new Vector3[0] });
                        of.Add(refuges.Count); at.Add(two ? k : pair || Chance(own, 61) < 0.6f ? Bench : 0);
                    }
                    refuges.Add(f);
                }
            people = all.ToArray(); int n = people.Length; refuge = new int[n]; spot = new int[n]; shed = new Shed[n]; aside = new Vector3[n][][];
            for (int i = 0; i < n; i++) { refuge[i] = i < was ? -1 : of[i - was]; spot[i] = i < was ? 0 : at[i - was]; }
        }

        /// <summary>The road's middle from the list, about every 2 m. False: this is not the road by that shelter, the list is of another build.</summary>
        static bool Middle(Refuge f, string near, string points)
        {
            var c = System.Globalization.CultureInfo.InvariantCulture; var told = points.Split(' '); int at; if (!int.TryParse(near, out at) || at < 0 || at >= told.Length || told.Length < 4) return false; var o = new List<Vector3>();
            for (int k = 0; k < told.Length; k++)
            {
                var en = told[k].Split(','); float e, n; if (en.Length != 2 || !float.TryParse(en[0], System.Globalization.NumberStyles.Float, c, out e) || !float.TryParse(en[1], System.Globalization.NumberStyles.Float, c, out n)) return false;
                var p = new Vector3(-e, f.site.at.y, -n); if (o.Count > 0) o.Add((o[o.Count - 1] + p) * 0.5f); o.Add(p);
            }
            f.middle = o.ToArray(); f.near = at * 2; float off = Flat(f.middle[f.near] - f.site.at); return off > 3f && off < 18f;
        }

        // ------------------------------------------------------------------ the road, tried on the ground

        /// <summary>The next shelter you come near that has not been tried yet; a stretch of its road at each look round.</summary>
        void LayRoads()
        {
            Refuge next = null; float best = 170f;
            foreach (var f in refuges) { if (f.state > 1 || Time.time < f.again) continue; float d = Flat(f.site.at - me) - (f.state == 1 ? 60f : 0f); if (d < best) { best = d; next = f; } }
            if (next != null) Lay(next);
        }

        void Lay(Refuge f)
        {
            if (f.state == 0)
            {
                var world = TileStreamer.World; if (world != null && !world.ReadyRound(f.site.at, 130f)) { f.again = Time.time + 1f; return; }
                f.lanes = new Vector3[Lane.Length][]; for (int k = 0; k < Lane.Length; k++) f.lanes[k] = new Vector3[f.middle.Length];
                f.low = f.high = f.near; f.up = f.down = true; if (!Try(f, f.near, f.site.at.y, 3f)) { None(f); return; } f.state = 1;
            }
            for (int left = AtOnce; left > 0 && (f.up || f.down); left -= 2)
            {
                if (f.up) { if (f.high + 1 < f.middle.Length && Try(f, f.high + 1, f.middle[f.high].y, 1f)) f.high++; else f.up = false; }
                if (f.down) { if (f.low > 0 && Try(f, f.low - 1, f.middle[f.low].y, 1f)) f.low--; else f.down = false; }
            }
            if (!f.up && !f.down) Ready(f);
        }

        static bool Ground(Vector3 p, float reach, out Vector3 at)
        {
            RaycastHit hit; at = p; if (!Physics.Raycast(p + Vector3.up * 2.2f, Vector3.down, out hit, 2.2f + reach, Ways, QueryTriggerInteraction.Ignore) || Mathf.Abs(hit.point.y - p.y) > reach || hit.normal.y < 0.7f) return false;
            at = hit.point; return true;
        }
        static bool Clear(Vector3 p) { return !Physics.CheckCapsule(p + Vector3.up * 0.6f, p + Vector3.up * 1.5f, 0.28f, Ways, QueryTriggerInteraction.Ignore); }

        /// <summary>One point of the road: on the ground, dry, no higher or lower than a stride from the last. Where something stands at its side one walks in the middle.</summary>
        static bool Try(Refuge f, int k, float near, float reach)
        {
            var p = f.middle[k]; p.y = near; bool hot; if (!Ground(p, reach, out p) || Waters.Over(p, out hot) > p.y + 0.05f) return false; f.middle[k] = p;
            var along = f.middle[Mathf.Min(k + 1, f.middle.Length - 1)] - f.middle[Mathf.Max(0, k - 1)]; along.y = 0f; along.Normalize(); var side = new Vector3(-along.z, 0f, along.x); bool open = Clear(p);
            for (int l = 0; l < Lane.Length; l++) { Vector3 q; if (Ground(p + side * Lane[l], 0.6f, out q) && Clear(q)) f.lanes[l][k] = q; else if (open) f.lanes[l][k] = p; else return false; }
            return true;
        }

        void None(Refuge f) { f.state = 3; for (int i = f.first; i < f.first + f.count; i++) shed[i] = default(Shed); }

        /// <summary>The whole stretch is known: the way in under the roof, and everybody's own round and place.</summary>
        void Ready(Refuge f)
        {
            int m = f.high - f.low + 1; if (m < 16) { None(f); return; }
            // Its floor lies a hand over the ground it stands on. Lower than that, and there is no shelter here.
            RaycastHit hit; var at = f.site.at; bool floor = Physics.Raycast(at + Vector3.up * 2f, Vector3.down, out hit, 2.6f, Ways, QueryTriggerInteraction.Ignore) && hit.point.y > at.y + 0.06f; f.floor = floor ? new Vector3(at.x, hit.point.y, at.z) : at;
            List<Vector3> leads = null; int turn = f.near;
            for (int k = 0; floor && k < 17 && leads == null; k++) { turn = f.near + (k % 2 == 0 ? 1 : -1) * ((k + 1) / 2); if (turn >= f.low && turn <= f.high) leads = Leads(f, turn); }
            f.near = turn - f.low; f.walked = true; f.state = leads == null ? 3 : 2;
            for (int j = 0; j < f.count; j++)
            {
                int i = f.first + j, lane = j == 1 ? 1 : 0; var path = new Vector3[m * 2]; for (int k = 0; k < m; k++) { path[k] = f.lanes[lane][f.low + k]; path[m * 2 - 1 - k] = f.lanes[lane + 2][f.low + k]; }
                people[i].path = path; if (way[i].stage == Stage.Work) way[i] = new Way { stage = Stage.Work, leg = (int)(people[i].phase * path.Length) % path.Length };
                if (leads == null) { shed[i] = default(Shed); continue; }
                aside[i] = new[] { Aside(f, leads, path[f.near], spot[i]), Aside(f, leads, path[m * 2 - 1 - f.near], spot[i]) };
            }
            f.lanes = null;
        }

        /// <summary>From the middle of the road to just before the open side of the shelter, a step at a time, or null where something is in the way.</summary>
        static List<Vector3> Leads(Refuge f, int turn)
        {
            var from = f.middle[turn]; var to = f.site.at + f.front * 3.2f; var o = new List<Vector3> { from }; int n = Mathf.Max(1, Mathf.CeilToInt(Flat(to - from)));
            for (int k = 1; k <= n; k++) { var p = Vector3.Lerp(from, to, k / (float)n); p.y = o[k - 1].y; if (!Ground(p, 0.6f, out p) || !Clear(p)) return null; o.Add(p); }
            return o;
        }

        static Vector3 Under(Refuge f, Vector2 p) { return f.floor + new Vector3(f.front.z, 0f, -f.front.x) * p.x + f.front * p.y; }

        /// <summary>From somebody's own side of the road to their place under the roof.</summary>
        static Vector3[] Aside(Refuge f, List<Vector3> leads, Vector3 from, int place)
        {
            var o = new List<Vector3> { from }; float off = Vector3.Dot(from - leads[0], (leads[leads.Count - 1] - leads[0]).normalized); // on the near side one is past the first of it already
            for (int k = 0; k < leads.Count; k++) if (k == leads.Count - 1 || Flat(leads[k] - leads[0]) > off + 0.4f) o.Add(leads[k]);
            o.Add(Under(f, Steps[place])); var to = Under(f, Places[place]); if (place == Bench) to.y -= 0.04f; o.Add(to); return o.ToArray(); // the bench is a little lower than a stone one, which the sitting was made for
        }

        // ------------------------------------------------------------------ the rain

        /// <summary>Walks by a shelter, and the road there is known: before that nobody can be seen on it.</summary>
        bool Laid(int i) { return refuge[i] < 0 || refuges[refuge[i]].walked; }
        /// <summary>Off the road: on the way in under the roof, there, or on the way out.</summary>
        bool Off(int i) { return shed[i].part != Part.Road; }

        /// <summary>It pours, for these; the two of a pair think alike.</summary>
        bool Pours(int r) { var sky = Weather.Here; return sky != null && !StayOut && sky.Soaking > 0.25f + 0.3f * Chance(refuges[r].first, 811); }
        static bool Passed { get { var sky = Weather.Here; return sky == null || sky.Soaking < 0.12f; } }

        /// <summary>Running for the shelter. The last few metres are walked.</summary>
        bool Rushing(int i)
        {
            int r = refuge[i]; if (r < 0 || way[i].stage != Stage.Work || refuges[r].state != 2) return false;
            return shed[i].part == Part.Road ? Pours(r) : shed[i].part == Part.In && Length(i) - shed[i].gone > 3.5f;
        }

        /// <summary>What somebody on the road makes of the sky, drawn or not.</summary>
        void Weigh(int i)
        {
            int r = refuge[i]; if (r < 0 || way[i].stage != Stage.Work) return; var f = refuges[r]; if (f.state == 3) return;
            if (f.state != 2) { if (Pours(r)) shed[i].part = Part.There; else if (Passed) shed[i] = default(Shed); return; } // too far off for anybody to see how they came there
            switch (shed[i].part)
            {
                case Part.Road:
                    if (!Pours(r)) return; int n = people[i].path.Length, leg = way[i].leg, back = (2 * n - 2 - leg) % n;
                    if (leg == f.near || leg == n - 1 - f.near) shed[i] = new Shed { part = Part.In, back = leg != f.near };
                    else if (Ahead(back, f.near, n) + 3 < Ahead(leg, f.near, n)) { float len = Vector3.Distance(Point(i, leg), Point(i, leg + 1)); way[i].leg = back; way[i].along = Mathf.Max(0f, len - way[i].along); if (liveOf[i] != null) { liveOf[i].side = 0f; liveOf[i].paused = false; } } // it lies behind them
                    break;
                case Part.There:
                    if (!Passed) { shed[i].until = 0f; break; }
                    if (shed[i].until == 0f) shed[i].until = Time.time + 2f + 10f * Chance(f.first, Mathf.FloorToInt(Time.time)) + 1.2f * spot[i]; else if (Time.time > shed[i].until) { shed[i].part = Part.Out; shed[i].gone = 0f; }
                    break;
            }
        }

        /// <summary>How many points on the nearer of the two turnings off is, one on each side of the road.</summary>
        static int Ahead(int leg, int near, int n) { return Mathf.Min((near - leg + n) % n, (n - 1 - near - leg + n) % n); }

        Vector3[] Aside(int i) { return aside[i] == null ? null : aside[i][shed[i].back ? 1 : 0]; }
        float Length(int i) { var a = Aside(i); float m = 0f; if (a != null) for (int k = 1; k < a.Length; k++) m += Vector3.Distance(a[k - 1], a[k]); return m; }

        /// <summary>Where they are between the road and their place, and which way they go there.</summary>
        Vector3 OffRoad(int i, out Vector3 way_)
        {
            var a = Aside(i); way_ = Vector3.forward; if (a == null) return refuges[refuge[i]].site.at; var s = shed[i]; bool out_ = s.part == Part.Out;
            float at = s.part == Part.There ? float.MaxValue : out_ ? Length(i) - s.gone : s.gone; int k = 1;
            for (; k < a.Length - 1; k++) { float len = Vector3.Distance(a[k - 1], a[k]); if (at < len) break; at -= len; }
            way_ = (a[k] - a[k - 1]) * (out_ ? -1f : 1f); way_.y = 0f; way_.Normalize(); return Vector3.MoveTowards(a[k - 1], a[k], Mathf.Max(0f, at));
        }

        /// <summary>So much further in or out. At the end of it they are at their place, or on the road again.</summary>
        void Pass(int i, float by)
        {
            if (shed[i].part == Part.There || shed[i].part == Part.Road) return; shed[i].gone += by; if (shed[i].gone < Length(i)) return;
            if (shed[i].part == Part.In) { shed[i].part = Part.There; shed[i].until = 0f; return; }
            int n = people[i].path.Length, near = refuges[refuge[i]].near; way[i].leg = shed[i].back ? n - 1 - near : near; way[i].along = 0f; shed[i] = default(Shed);
        }

        /// <summary>Come by an array or a ferry into the rain, or woken in it: they have been under the roof for a while.</summary>
        void AllUnder() { for (int i = 0; i < people.Length; i++) { if (refuge[i] < 0 || way[i].stage != Stage.Work || refuges[refuge[i]].state == 3 || !Pours(refuge[i])) continue; if (liveOf[i] != null) Away(liveOf[i]); shed[i] = new Shed { part = Part.There }; } }

        string RestingOff(int i) { return shed[i].part != Part.There ? Rushing(i) ? "Run" : "Walk" : spot[i] == Bench ? "Sit" : "Wait"; }

        /// <summary>One of those who are drawn, off the road.</summary>
        void MoveOff(Live l, Person p, Transform t, Vector3 toMe, float near, float dt)
        {
            int i = l.id; Vector3 along; var to = OffRoad(i, out along); float want;
            if (shed[i].part == Part.There)
            {
                var f = refuges[refuge[i]]; l.side = 0f; want = Mathf.Atan2(f.front.x, f.front.z) * Mathf.Rad2Deg; bool sits = spot[i] == Bench; int mate = f.first + 1 - spot[i];
                if (sits) Do(l, "Sit", 0.5f);
                else if (near < 2.2f && Mathf.Abs(toMe.y) < 1.5f || Heeding(l)) { want = Mathf.Atan2(toMe.x, toMe.z) * Mathf.Rad2Deg; Do(l, Heeding(l) ? "Stand" : "Wait"); }
                else if (f.count > 1 && shed[mate].part == Part.There)
                {
                    // Two of them pass the time: one speaks, the other listens, and between whiles both look out at the rain.
                    int turn = Mathf.FloorToInt(Time.time / 5.5f + Chance(f.first, 3)); bool quiet = Chance(f.first, turn) < 0.4f; if (!quiet) want += spot[i] == 0 ? 62f : -62f;
                    Do(l, !quiet && turn % 2 == spot[i] ? "Talk" : "Wait", 0.5f);
                }
                else Do(l, "Wait", 0.5f);
                t.position = Vector3.MoveTowards(t.position, to, dt); l.yaw = Mathf.LerpAngle(l.yaw, want, 1f - Mathf.Exp(-4f * dt)); t.rotation = Quaternion.Euler(0, l.yaw, 0); return;
            }
            // Nobody walks through you: they wait a moment, or go by a little to the side while there is room.
            bool quick = Rushing(i), room = shed[i].part == Part.In ? Length(i) - shed[i].gone > 4f : shed[i].gone > 4f; var right = new Vector3(along.z, 0, -along.x);
            float ahead = Vector3.Dot(toMe, along), lane = Vector3.Dot(toMe, right) + l.side; bool blocked = ahead > 0f && near < 2.5f && Mathf.Abs(lane) < 0.8f && Mathf.Abs(toMe.y) < 1.5f;
            l.side = Mathf.MoveTowards(l.side, blocked && room ? lane > 0f ? lane - 0.9f : lane + 0.9f : 0f, 1.6f * dt); bool held = blocked && !room && near < 0.9f;
            if (!held) Pass(i, Speed(i) * dt); if (!Off(i)) return; // on the road again
            if (held) Do(l, "Wait", 0.25f); else if (quick) Do(l, "Run", 0.25f, Speed(i) / stride[p.look]); else Do(l, "Walk", 0.25f);
            to = OffRoad(i, out along) + right * l.side + Vector3.down * Lift(l); l.yaw = Mathf.LerpAngle(l.yaw, Mathf.Atan2(along.x, along.z) * Mathf.Rad2Deg, 1f - Mathf.Exp(-6f * dt));
            t.SetPositionAndRotation(Vector3.MoveTowards(t.position, to, (Speed(i) + 2.2f) * dt), Quaternion.Euler(0, l.yaw, 0));
        }
    }
}
