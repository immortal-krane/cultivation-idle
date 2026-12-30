// The people of a streamed town (docs/STEAM-BUILDING-KITS.md, "People"). The world builder writes down
// everybody: who they are, where they stand or walk and what they do there, the hours they keep, and the way
// home to their own door. When their hours end they walk home and go in; in the morning they come out again.
// Only the nearest are drawn, from a pool; the rest just keep their place along their way. Nobody comes or
// goes in front of you, except through a door.
//
// They mind what happens round them: caught in the rain they run for home, a fight sends whoever has a door of their own
// behind it for a minute while guards and keepers stand and watch, and heads turn for somebody who lands or draws a sword.
//
// Those who walk the open road by a roadside shelter wait out a storm in it (Crowd.Road.cs). Meals at home, days off and evenings
// out are Crowd.Day.cs; whom they greet is Crowd.Regard.cs.
//
// They are ordinary townsfolk with no names and nothing to say yet: those are for the shared engine later.
using System;
using System.Collections.Generic;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class Crowd : MonoBehaviour
    {
        public enum Act { Walk, Stroll, Play, Chat, Keep, Wait, Sit, SitTalk, Guard, Crouch, Lift, Drill, Spar, Meditate }
        enum Stage : byte { Home, Out, Work, Back, Trip, Visit, Return } // the last three: out at a place that is not their own

        [Serializable]
        public struct Person
        {
            public int look, coat;
            public float scale, yaw, phase;
            public Act act;
            public bool browses, slow;
            /// <summary>The hours they are at it; the same hour twice means all day and night.</summary>
            public float from, until;
            /// <summary>Who they are talking to, serving or fighting (their number in `people`), or the first of their class; or -1.</summary>
            public int with;
            /// <summary>What they work at, out of doors (Editor/OutdoorPosts.cs); None in a land built before it was told.</summary>
            public PostKind post;
            /// <summary>Where they stand, or the closed round they walk (a point about every 2 m).</summary>
            public Vector3[] path;
            /// <summary>From path[0] to inside their door. Empty: nowhere to go, they leave when nobody sees.</summary>
            public Vector3[] home;
        }

        [Serializable]
        public struct Look { public string name; public GameObject prefab; public Material[] coats; public float[] lift, strollLift; }

        public Look[] looks;
        public Person[] people;
        public DayClock clock;
        public Transform focus;
        public float show = 70f, hide = 80f, inSight = 45f;
        public int most = 90, mostLighter = 40;
        /// <summary>How many fewer are drawn just now, because others stand there in their stead (Bystanders.cs).</summary>
        public static int Lent;

        public int LiveCount { get { return live.Count; } }
        public int MostLive { get; private set; }
        /// <summary>The figure drawn for a person, or null while they are too far off to be drawn (the autotest asks).</summary>
        public Transform Shown(int i) { return liveOf == null || liveOf[i] == null ? null : liveOf[i].body.go.transform; }
        /// <summary>Home, Out, Work or Back, or Trip, Visit or Return (the autotest asks).</summary>
        public string Doing(int i) { return way[i].stage.ToString(); }
        public Vector3 Where(int i) { return Place(i); }
        /// <summary>At their place this hour with time for a word, drawn or not (the autotest asks): what `Beside` would find once they are drawn.</summary>
        public bool Free(int i) { var p = people[i]; return way[i].stage == Stage.Work && !Moving(i) && Laid(i) && p.act < Act.Drill && !looks[p.look].name.StartsWith("child"); }
        /// <summary>Kept indoors by a fright, or on the way there; running; standing to watch (the check asks).</summary>
        public bool Frightened(int i) { return fright != null && Time.time < fright[i]; }
        public bool Runs(int i) { return liveOf[i] != null && liveOf[i].clip == "Run" && Hurried(i); }
        public int Watching { get { int n = 0; foreach (var l in live) if (Heeding(l)) n++; return n; } }
        public int Count(string stage) { int n = 0; for (int i = 0; i < way.Length; i++) if (Doing(i) == stage) n++; return n; }

        /// <summary>Whoever stands or sits nearest to a point and has time for a word (Folk.cs), or -1: not a child, nor anybody walking, at drill or in meditation.</summary>
        public int Beside(Vector3 at, float within)
        {
            int best = -1; float most = within * within;
            foreach (var l in live)
            {
                var p = people[l.id]; if (Moving(l.id) || Acting(l.id) >= Act.Drill || looks[p.look].name.StartsWith("child")) continue;
                var d = l.body.go.transform.position - at; if (Mathf.Abs(d.y) > 1.5f) continue; d.y = 0f; if (d.sqrMagnitude < most) { most = d.sqrMagnitude; best = l.id; }
            }
            return best;
        }

        /// <summary>Whether anybody drawn is that near, sitting or on their feet (Rest.cs).</summary>
        public bool Anyone(Vector3 at, float within)
        {
            foreach (var l in live) { var d = l.body.go.transform.position - at; if (Mathf.Abs(d.y) > 1.5f) continue; d.y = 0f; if (d.sqrMagnitude < within * within) return true; }
            return false;
        }

        /// <summary>Whoever stands behind a counter within reach, or -1: they are never the nearest while somebody is buying (Folk.cs).</summary>
        public int Keeping(Vector3 at, float within)
        {
            int best = -1; float most = within * within;
            foreach (var l in live)
            {
                if (people[l.id].act != Act.Keep || Moving(l.id)) continue;
                var d = l.body.go.transform.position - at; if (Mathf.Abs(d.y) > 1.5f) continue; d.y = 0f; if (d.sqrMagnitude < most) { most = d.sqrMagnitude; best = l.id; }
            }
            return best;
        }

        /// <summary>Those to be seen inside their own house just now (Household.cs): they go out to work only when they have walked to its door.</summary>
        [NonSerialized] public readonly HashSet<int> kept = new HashSet<int>();
        /// <summary>It is time for somebody at home to set out.</summary>
        public bool Called(int i) { return way[i].stage == Stage.Home && !Unsafe(i) && (Due(i) || outing[i] != null && outing[i].laid && Goes(i)); }
        /// <summary>Whether anybody drawn is walking by within `r` of a place: their door opens for them.</summary>
        public bool AnyoneAt(Vector3 at, float r)
        {
            foreach (var l in live) if (Moving(l.id) && way[l.id].stage != Stage.Work) if ((l.body.go.transform.position - at).sqrMagnitude < r * r) return true;
            foreach (var t in callers) if (t != null && (t.position - at).sqrMagnitude < r * r) return true;
            return false;
        }

        sealed class Body { public GameObject go; public Figure figure; public Renderer[] skins, all; public CapsuleCollider solid; }
        sealed class Live { public int id, turn = -1; public Body body; public float yaw, side, until; public bool paused, talking, unseen, asked; public string clip; public float rate = 1f, heedFrom, heed, speaks, owed; public bool glides; /* before a stall, or behind it (Crowd.Stall.cs) */ public float deal, lasts, serves; public Bargain.Ends ends; public Live keeper; public bool paid, answers; public Transform served; public Vector3 from, to; public Quaternion fromTurn, toTurn; public int round; public Vector3 right; /* the side by which they go round the mount, 0 none; and which way was right a moment ago */ }
        struct Way { public int leg; public float along; public Stage stage; }

        readonly List<Live> live = new List<Live>();
        Live[] liveOf;
        Way[] way;
        Stack<Body>[] pool;
        float[] far;  // squared distance of each person from the player, as of the last look round
        float[] lead; // hours of the day their walk to work takes
        float[] fright; // until when each keeps indoors, or 0
        float[] stride; // metres a second each look's running clip covers at its own speed
        bool[] stout;   // looks that stand their ground
        Walker walker; bool aloft, drawn; float alarm, alarmReach; // until when there is danger by you, and how far it is felt
        readonly List<int> wanted = new List<int>(128);
        Comparison<int> byDistance;
        float nextLook, began, lastLook; int settled = -1;
        Camera eye;
        Vector3 me;

        float Hour { get { return clock != null ? clock.hour : 10f; } }

        void Start()
        {
            Wayfarers();
            int n = people.Length;
            way = new Way[n]; liveOf = new Live[n]; far = new float[n]; lead = new float[n]; fright = new float[n];
            stride = Array.ConvertAll(looks, l => Stride(l.name)); stout = Array.ConvertAll(looks, l => Stout(l.name));
            byDistance = (a, b) => far[a].CompareTo(far[b]);
            pool = new Stack<Body>[looks.Length];
            for (int i = 0; i < pool.Length; i++) pool[i] = new Stack<Body>();
            for (int i = 0; i < n; i++)
            {
                Led(i);
            }
            Days(); for (int i = 0; i < n; i++) Settle(i);
            meWas = focus != null ? focus.position : Vector3.zero; began = lastLook = Time.time;
        }

        /// <summary>Everybody where the hour has them, with nobody on the road (the start, or a jump of the clock).</summary>
        public void SettleAll() { if (way == null) return; for (int k = live.Count - 1; k >= 0; k--) Away(live[k]); if (focus != null) me = meWas = focus.position; walked = 0f; for (int i = 0; i < people.Length; i++) { Drop(i); made[i] = 0; Settle(i); shed[i] = default(Shed); near[i] = false; near[i] = Close(i); } AllUnder(); Array.Clear(fright, 0, fright.Length); alarm = 0f; nextLook = 0; began = Time.time; }

        void Settle(int i)
        {
            var p = people[i]; Planned(i);
            way[i] = new Way { stage = Works(i, Hour) ? Stage.Work : Stage.Home };
            if (way[i].stage != Stage.Work || !Rounds(p)) return;
            float at = p.phase;
            if (Journey(p))
            {
                // A journey that fills their day: as far along it as the hour says, so they are home again by the end.
                float m = 0; for (int k = 0; k < p.path.Length; k++) m += Vector3.Distance(p.path[k], p.path[(k + 1) % p.path.Length]);
                float hours = m / (Pace(p, Stage.Work) * 0.85f) / (clock != null ? clock.HourSeconds : 60f);
                if (hours > 8f) at = Mathf.Min(0.999f, Mathf.Repeat(Hour - p.from, 24f) / hours);
            }
            way[i].leg = Mathf.FloorToInt(at * p.path.Length) % p.path.Length;
        }

        static bool Rounds(Person p) { return p.act <= Act.Play && p.path.Length > 1; }
        bool Moving(int i) { var s = way[i].stage; if (shed[i].part == Part.There) return false; return s == Stage.Work ? Rounds(people[i]) : s != Stage.Home && s != Stage.Visit; }
        static float Pace(Person p, Stage s) { return s == Stage.Work && p.act == Act.Play ? 2.7f : p.slow ? 0.75f : 1.25f; }
        /// <summary>Time to be at it, counting the walk there.</summary>
        bool Due(int i) { return !Frightened(i) && !RainedOff(i) && !Besieged(i) && OnHours(i); }

        // Measured on the clips' own feet (toes on the ground): the men's run is long, the robed and the old take shorter steps.
        static float Stride(string look)
        {
            switch (look)
            {
                case "childBoy": case "childGirl": return 2.7f;
                case "merchant": return 3.4f;
                case "youthMale": case "youthFemale": return 4f;
                case "oldMan": case "oldWoman": case "scholar": case "sectElder": case "stallholder": case "teaMaster": case "townswoman": return 4.2f;
                default: return 5.3f;
            }
        }
        static bool Stout(string look) { return look == "guard" || look == "host" || look == "teaMaster" || look == "sectElder" || look == "monk" || look.StartsWith("disciple") || look.StartsWith("drill") || look.StartsWith("sword"); }

        /// <summary>Whether a fright sends them indoors: not those at a stall, on guard or at practice, and nobody on a long road or with no door of their own.</summary>
        public bool Shelters(int i)
        {
            var p = people[i];
            return p.home.Length > 1 && p.path.Length <= 150 && !stout[p.look] && p.act != Act.Keep && p.act != Act.Guard && p.act < Act.Drill;
        }

        /// <summary>Making for home out of the rain or from a fight. The last few metres are walked: a door takes a moment to open.</summary>
        bool Hurried(int i)
        {
            if (Rushing(i)) return true;
            var s = way[i].stage; var p = people[i]; if (s != Stage.Back && s != Stage.Return && (s != Stage.Work || !Rounds(p)) || !Frightened(i) && !RainedOff(i)) return false;
            return s == Stage.Work || (Place(i) - p.home[p.home.Length - 1]).sqrMagnitude > 25f;
        }

        float Speed(int i)
        {
            var p = people[i]; if (!Hurried(i)) return Pace(p, way[i].stage);
            return p.slow ? 1.25f : Mathf.Min(3.4f, stride[p.look]);
        }

        /// <summary>Those out for pleasure with a home to go to leave off when it pours, each at their own moment. Work, guards and drill go on.</summary>
        bool RainedOff(int i)
        {
            if (Weather.Here == null || Weather.Here.Soaking < 0.25f) return false;
            var p = people[i]; if (p.home.Length < 2 || p.path.Length > 150) return false;
            bool idle = Out(way[i].stage) || p.act == Act.Stroll || p.act == Act.Play || p.act == Act.Chat || p.act == Act.SitTalk || p.act == Act.Sit;
            return idle && Weather.Here.Soaking > 0.25f + 0.3f * Chance(i, 811);
        }

        /// <summary>Who comes by an array or a ferry into rain finds those it drives in already gone, not just setting off for home.</summary>
        void Indoors()
        {
            var sky = Weather.Here; if (sky == null || sky.Settled == settled) return; settled = sky.Settled;
            for (int i = 0; i < people.Length; i++) { if (way[i].stage == Stage.Home || !RainedOff(i)) continue; if (liveOf[i] != null) Away(liveOf[i]); Stay(i); }
            AllUnder();
        }

        /// <summary>How many are out and about anywhere now, for the checks.</summary>
        public int Abroad { get { int n = 0; foreach (var w in way) if (w.stage != Stage.Home) n++; return n; } }

        bool OnHours(int i) { Planned(i); return Works(i, Hour) || Works(i, Hour + lead[i]); }

        void Update()
        {
            if (focus == null) return;
            if (eye == null) eye = Camera.main;
            me = focus.position;
            if (Time.time >= nextLook) { nextLook = Time.time + 0.25f; Indoors(); Notice(); LayRoads(); LookRound(); Change(); }
            Bring(Time.time - began < 4f ? 6 : 1);
            float dt = Mathf.Min(Time.deltaTime, 0.1f);
            for (int i = live.Count - 1; i >= 0; i--) Step(live[i], dt);
        }

        /// <summary>The near ones in every frame. Those farther off are moved eight times a second (Care), and glide between where they were and where they are to be.</summary>
        void Step(Live l, float dt)
        {
            float step; var act = Acting(l.id); if (far[l.id] <= Care.Full * Care.Full || act == Act.Drill || act == Act.Spar || l.clip == "Run") { l.glides = false; l.owed = 0f; Move(l, dt); return; }
            var t = l.body.go.transform; if (!Care.Now(ref l.owed, dt, far[l.id], false, out step)) { if (l.glides) { float k = l.owed / Care.Beat; t.SetPositionAndRotation(Vector3.Lerp(l.from, l.to, k), Quaternion.Slerp(l.fromTurn, l.toTurn, k)); } return; }
            if (l.glides) t.SetPositionAndRotation(l.to, l.toTurn); l.from = t.position; l.fromTurn = t.rotation; Move(l, step); l.to = t.position; l.toTurn = t.rotation;
            l.glides = (l.to - l.from).sqrMagnitude > 1e-6f || Quaternion.Dot(l.fromTurn, l.toTurn) < 0.99999f; if (l.glides) t.SetPositionAndRotation(l.from, l.fromTurn);
        }

        // ------------------------------------------------------------------ what they notice

        static bool Heeding(Live l) { return Time.time >= l.heedFrom && Time.time < l.heed; }
        bool Turns(int i) { var a = Acting(i); return people[i].path.Length <= 150 && a != Act.Sit && a != Act.SitTalk && a < Act.Drill; } // travellers keep step with each other

        /// <summary>Four times a second: a fight by you, a cut in the street, a sword drawn, a flyer setting off or coming down.</summary>
        void Notice()
        {
            bool fresh = walker == null || walker.transform != focus; if (fresh) walker = focus.GetComponent<Walker>(); if (walker == null) return;
            bool up = walker.Flying, sword = walker.Drawn;
            if (!fresh && Time.time - began > 4f)
            {
                if (up != aloft) Stare(18f); else if (sword && !drawn) Stare(12f);
                if (Hunts.Here != null && Hunts.Here.Threatened) Scare(24f);
                else if (sword && walker.figure != null && walker.figure.Busy && Cuts(walker.figure.TargetClip)) Scare(9f);
            }
            aloft = up; drawn = sword;
        }

        static bool Cuts(string clip) { return clip != null && (clip.StartsWith("SwordCut") || clip == "SwordThrust" || clip == "Heavy" || clip == "Attack"); }

        bool Within(Live l, float reach) { var d = l.body.go.transform.position - me; if (Mathf.Abs(d.y) > 8f) return false; d.y = 0f; return d.sqrMagnitude < reach * reach; }

        /// <summary>Most of those near stop and look, each a moment after the other.</summary>
        void Stare(float reach)
        {
            foreach (var l in live)
            {
                if (!AtPlace(l.id) || Time.time < l.heed || !Turns(l.id) || !Within(l, reach) || Chance(l.id, Mathf.FloorToInt(Time.time)) > 0.8f) continue;
                l.heedFrom = Time.time + 0.1f + 0.7f * Chance(l.id, 401); l.heed = l.heedFrom + 2.5f + 2.5f * Chance(l.id, 577);
            }
        }

        /// <summary>A start, and then home for a minute or so; those who stay turn to it for as long as it lasts.</summary>
        void Scare(float reach)
        {
            alarm = Time.time + 3f; alarmReach = reach;
            foreach (var l in live)
            {
                int i = l.id; if (!Within(l, reach)) continue;
                bool goes = Shelters(i); if ((way[i].stage == Stage.Out || way[i].stage == Stage.Trip) && goes) Back(i);
                var s = way[i].stage; if (!AtPlace(i) && s != Stage.Back && s != Stage.Return) continue;
                if (goes)
                {
                    if (AtPlace(i) && !Frightened(i)) { l.heedFrom = Time.time + 0.4f * Chance(i, 401); l.heed = l.heedFrom + 0.3f + 0.9f * Chance(i, 577); }
                    fright[i] = Time.time + 45f + 45f * Chance(i, 977);
                }
                else if (AtPlace(i) && Turns(i)) { if (Time.time >= l.heed) l.heedFrom = Time.time + 0.6f * Chance(i, 401); l.heed = Mathf.Max(l.heed, Time.time + 3f + 2f * Chance(i, 577)); }
            }
        }

        /// <summary>On the way to work: round on their heel and home again, from the very spot.</summary>
        void Back(int i)
        {
            int n = Legs(i), leg = n - 2 - way[i].leg; if (leg < 0) return;
            float len = Vector3.Distance(Point(i, way[i].leg), Point(i, way[i].leg + 1));
            way[i] = new Way { stage = way[i].stage == Stage.Trip ? Stage.Return : Stage.Back, leg = leg, along = Mathf.Max(0f, len - way[i].along) }; var l = liveOf[i]; if (l == null) return; l.side = -l.side; l.paused = false;
        }

        static float Flat(Vector3 d) { d.y = 0f; return d.magnitude; }

        /// <summary>Danger where they would come out, or where they are bound for: nobody sets out into it.</summary>
        bool Unsafe(int i)
        {
            if (Time.time >= alarm) return false; var p = people[i]; float r = alarmReach + 4f;
            return Flat(p.path[0] - me) < r || p.home.Length > 0 && Flat(p.home[p.home.Length - 1] - me) < r;
        }

        /// <summary>In a fright, with the danger still there and their way leading close by it (the check asks): they stand and wait.</summary>
        public bool Held(int i)
        {
            if (Time.time >= alarm || !Frightened(i) || !Moving(i) || way[i].stage == Stage.Out || way[i].stage == Stage.Trip) return false;
            var from = Place(i); float now = Flat(from - me), gone = 0f; if (now > alarmReach + 4f) return false;
            int last = way[i].stage != Stage.Work ? Legs(i) - 1 : int.MaxValue;
            for (int k = way[i].leg + 1; k <= last && k < way[i].leg + 13 && gone < 16f; k++)
            {
                var to = Point(i, k); var d = to - from; d.y = 0f; var o = me - from; o.y = 0f;
                float at = d.sqrMagnitude < 1e-4f ? 0f : Mathf.Clamp01(Vector3.Dot(o, d) / d.sqrMagnitude), near = (o - d * at).magnitude;
                if (near < 4f && near < now - 0.3f) return true;
                gone += d.magnitude; from = to;
            }
            return false;
        }

        // ------------------------------------------------------------------ the day

        /// <summary>Leave home, or leave off work, when it is time. `loose`: nobody can see them, so it may be at once.</summary>
        void Turn(int i, bool loose)
        {
            if (Off(i)) return; // nobody goes home out of a shelter before it has passed
            var p = people[i];
            switch (way[i].stage)
            {
                case Stage.Home:
                    if (Due(i) && !Unsafe(i) && !kept.Contains(i) && (p.home.Length > 1 || loose)) { Drop(i); way[i] = new Way { stage = p.home.Length > 1 ? Stage.Out : Stage.Work }; }
                    else if (!Due(i)) { Plan(i); if (outing[i] != null && outing[i].laid && !Unsafe(i) && !kept.Contains(i)) way[i] = new Way { stage = Stage.Trip }; }
                    break;
                case Stage.Work:
                    if (Due(i)) break;
                    if (p.home.Length < 2) { if (loose) way[i] = new Way { stage = Stage.Home }; }
                    else if (loose || !Rounds(p) || way[i].leg == 0 && way[i].along < 0.4f) way[i] = new Way { stage = Stage.Back }; // a walker turns off where the way home begins
                    break;
                case Stage.Trip: if (Goes(i)) break; if (loose && way[i].leg < 2) Stay(i); else Back(i); break;
                case Stage.Visit:
                    // Until their evening is over, it rains, or the one whose place it is comes back.
                    if (Goes(i) && !Comes(outing[i].post)) break;
                    if (outing[i].laid || Time.time >= rested[i] && LayWay(i)) way[i] = new Way { stage = Stage.Return }; else if (loose) Stay(i);
                    break;
            }
        }

        bool Comes(int k) { var s = way[k].stage; return s == Stage.Work || s == Stage.Out; }

        void Arrive(int i)
        {
            var s = way[i].stage; if (s == Stage.Return) Drop(i);
            way[i] = new Way { stage = s == Stage.Out ? Stage.Work : s == Stage.Trip ? Stage.Visit : Stage.Home };
        }

        // ------------------------------------------------------------------ who is drawn

        void LookRound()
        {
            float real = Time.time - lastLook, since = real * (clock != null ? clock.Rate : 1f); lastLook = Time.time; Dawn(since); Regards(real); meWas = me;
            int cap = (Settings.Preset == 0 ? most : mostLighter) - Lent;
            wanted.Clear();
            for (int i = 0; i < people.Length; i++)
            {
                var l = liveOf[i]; bool alone = l == null && refuge[i] < 0 && !near[i] && !kept.Contains(i);
                if (alone) { if (!afresh && i % Care.Shares != share) continue; ByClock(i); }
                else if (l == null)
                {
                    Weigh(i); Turn(i, true);
                    if (Off(i)) Pass(i, Speed(i) * since);
                    else if (Moving(i)) { bool ended; Advance(i, Speed(i) * since * (way[i].stage == Stage.Work ? 0.85f : 1f), out ended); if (ended) Arrive(i); } // a round has its rests too
                }
                far[i] = (Place(i) - me).sqrMagnitude; near[i] = l != null || Close(i); if (near[i]) House(i);
                if (l != null)
                {
                    if (people[i].home.Length < 2 || way[i].stage == Stage.Visit) Turn(i, OutOfSight(i));
                    if (far[i] > hide * hide || way[i].stage == Stage.Home) Away(l);
                }
                else if (way[i].stage != Stage.Home && far[i] < show * show && Laid(i)) wanted.Add(i);
            }
            afresh = false;
            // The nearest first, as many as there is room for.
            wanted.Sort(byDistance);
            int room = Mathf.Max(0, cap - live.Count);
            // Somebody much nearer takes the place of whoever is furthest off.
            for (int more = 0; more < 4 && room < wanted.Count; more++)
            {
                Live last = null;
                foreach (var l in live) if (last == null || far[l.id] > far[last.id]) last = l;
                if (last == null || far[last.id] < far[wanted[room]] * 1.7f || !OutOfSight(last.id)) break;
                Away(last); room++;
            }
            if (wanted.Count > room) wanted.RemoveRange(room, wanted.Count - room);
        }

        bool OutOfSight(int i)
        {
            if (far[i] > inSight * inSight || eye == null) return true;
            var v = eye.WorldToViewportPoint(Place(i) + Vector3.up);
            return v.z < -1f || v.x < -0.15f || v.x > 1.15f || v.y < -0.2f || v.y > 1.2f;
        }

        void Bring(int atOnce)
        {
            for (int k = 0; k < wanted.Count && atOnce > 0; k++)
            {
                int i = wanted[k];
                bool atDoor = (way[i].stage == Stage.Out || way[i].stage == Stage.Trip) && way[i].leg == 0 && way[i].along < 1f;
                if (liveOf[i] != null || Time.time - began > 4f && !atDoor && !OutOfSight(i)) continue;
                wanted.RemoveAt(k--); atOnce--;
                var p = people[i];
                var b = pool[p.look].Count > 0 ? pool[p.look].Pop() : Make(p.look);
                var l = new Live { id = i, body = b, yaw = Faces(i), owed = Care.Beat * Chance(i, 71) };
                var coats = looks[p.look].coats;
                if (coats.Length > 0) foreach (var r in b.skins) r.sharedMaterial = coats[p.coat % coats.Length];
                b.go.transform.localScale = Vector3.one * p.scale;
                if (Off(i)) { Vector3 along; OffRoad(i, out along); if (shed[i].part == Part.There) along = refuges[refuge[i]].front; l.yaw = Mathf.Atan2(along.x, along.z) * Mathf.Rad2Deg; }
                else if (Moving(i)) l.yaw = YawTo(Point(i, way[i].leg), Point(i, way[i].leg + 1), p.yaw);
                b.go.transform.SetPositionAndRotation(Place(i), Quaternion.Euler(0, l.yaw, 0));
                b.go.SetActive(true);
                live.Add(l); liveOf[i] = l;
                MostLive = Mathf.Max(MostLive, live.Count);
                l.clip = Available(b.figure, Resting(i));
                b.figure.BeginLoop(l.clip, p.phase);
            }
        }

        Body Make(int look)
        {
            var go = Instantiate(looks[look].prefab, transform);
            var coats = looks[look].coats; // what is not cloth (the boy's hair) keeps its own colour
            var all = go.GetComponentsInChildren<Renderer>(true);
            return new Body { go = go, figure = go.GetComponentInChildren<Figure>(), all = all, skins = Array.FindAll(all, r => coats.Length > 0 && r.sharedMaterial == coats[0]), solid = go.GetComponent<CapsuleCollider>() };
        }

        void Away(Live l)
        {
            See(l, true); PutDown(l);
            l.body.go.SetActive(false);
            pool[people[l.id].look].Push(l.body);
            liveOf[l.id] = null;
            live.Remove(l);
        }

        static void See(Live l, bool on)
        {
            if (l.unseen == !on) return;
            l.unseen = !on;
            foreach (var r in l.body.all) r.forceRenderingOff = !on;
        }

        // ------------------------------------------------------------------ where they are

        /// <summary>How many points the way home or to a place has.</summary>
        int Legs(int i) { return Out(way[i].stage) ? outing[i].way.Count : people[i].home.Length; }

        /// <summary>A point of the way they are on: their round at work (closed), or the way home or to a place, there or back.</summary>
        Vector3 Point(int i, int k)
        {
            var p = people[i];
            if (way[i].stage == Stage.Work) return p.path[k % p.path.Length];
            if (Out(way[i].stage)) { var o = outing[i].way; int m = o.Count; return o[way[i].stage == Stage.Return ? Mathf.Max(0, m - 1 - k) : Mathf.Min(m - 1, k)]; }
            int n = p.home.Length;
            return p.home[way[i].stage == Stage.Out ? Mathf.Max(0, n - 1 - k) : Mathf.Min(n - 1, k)];
        }

        Vector3 Place(int i)
        {
            Vector3 along; if (Off(i)) return OffRoad(i, out along);
            if (!Moving(i)) return Spot(i);
            return Vector3.MoveTowards(Point(i, way[i].leg), Point(i, way[i].leg + 1), way[i].along);
        }

        /// <summary>On along the way; true when a point of it was passed. `ended` when that was the last of a way home or to work.</summary>
        bool Advance(int i, float by, out bool ended)
        {
            bool closed = way[i].stage == Stage.Work, passed = false; ended = false;
            int n = closed ? people[i].path.Length : Legs(i);
            way[i].along += by;
            for (int guard = 0; guard < n; guard++)
            {
                if (!closed && way[i].leg >= n - 1) { ended = true; break; }
                float len = Vector3.Distance(Point(i, way[i].leg), Point(i, way[i].leg + 1));
                if (way[i].along < len) break;
                way[i].along -= len; passed = true;
                way[i].leg = closed ? (way[i].leg + 1) % n : way[i].leg + 1;
            }
            return passed;
        }

        static float YawTo(Vector3 a, Vector3 b, float still)
        {
            var d = b - a; d.y = 0;
            return d.sqrMagnitude < 1e-4f ? still : Mathf.Atan2(d.x, d.z) * Mathf.Rad2Deg;
        }

        static float Chance(int id, int salt) { return Mathf.Repeat(Mathf.Sin(id * 12.9898f + (salt & 1023) * 78.233f) * 43758.547f, 1f); }

        // ------------------------------------------------------------------ what they do

        string Resting(int i)
        {
            var p = people[i]; if (Off(i)) return RestingOff(i);
            if (Hurried(i)) return p.slow ? "Walk" : "Run";
            if (!AtPlace(i)) return p.slow ? "Stroll" : "Walk";
            switch (Acting(i))
            {
                case Act.Walk: return "Walk";
                case Act.Stroll: return "Stroll";
                case Act.Play: return "Run";
                case Act.Sit: return "Sit";
                case Act.SitTalk: return "SitTalk";
                case Act.Crouch: return "Crouch";
                case Act.Guard: return "Stand";
                case Act.Drill: case Act.Spar: return "SwordReady";
                case Act.Meditate: return "Meditate";
                default: return "Wait";
            }
        }

        static string Available(Figure f, string clip)
        {
            if (f.Has(clip)) return clip;
            return (clip == "Stroll" || clip == "Run") && f.Has("Walk") ? "Walk" : "Stand";
        }

        static void Do(Live l, string clip, float blend = 0.35f, float rate = 1f)
        {
            clip = Available(l.body.figure, clip);
            if (l.clip == clip && l.rate == rate) return;
            l.clip = clip; l.rate = rate;
            l.body.figure.Loop(clip, blend, rate);
        }

        void Move(Live l, float dt)
        {
            int i = l.id; Weigh(i);
            if (Time.time >= l.heed || !Heeding(l) && Moving(i)) Turn(i, false); // first the start, then away
            if (way[i].stage == Stage.Home) return; // the next look round takes them away
            var p = people[i]; var t = l.body.go.transform;
            bool moving = Moving(i);
            bool marching = Marches(i) && !moving, passes = moving || marching && !Waits(l, Flat(me - t.position)); if (l.body.solid.enabled == passes) l.body.solid.enabled = !passes; // you walk round those who stand; those who walk step round you
            if (eye != null) See(l, (eye.transform.position - t.position - Vector3.up * 1.2f).sqrMagnitude > 0.9f); // never the inside of a head
            var at = t.position; var toMe = me - at; toMe.y = 0; float near = toMe.magnitude;
            if (Off(i)) { toMe.y = me.y - at.y; MoveOff(l, p, t, toMe, near, dt); return; }
            if (moving) { PutDown(l); Walk(l, p, t, toMe, near, dt); return; }

            l.side = 0f; if (marching) { March(l, t, near, dt); return; }
            var act = Acting(i); int partner = Partner(i);
            t.position = Vector3.MoveTowards(at, Spot(i), dt);
            float want = Faces(i);
            if (Heeding(l)) { want = YawTo(at, me, l.yaw); Do(l, Time.time < l.speaks ? "Talk" : "Stand"); }
            // Whoever minds a stall or a door turns to you when you come up.
            else if ((act == Act.Keep || act == Act.Wait) && near < 2.6f && Mathf.Abs(me.y - at.y) < 1.5f) { l.talking = true; want = Mathf.Atan2(toMe.x, toMe.z) * Mathf.Rad2Deg; Do(l, "Talk"); }
            else if (act == Act.Keep && l.serves > 0f && Serves(l, at, ref want)) { }
            else
            {
                if (l.talking) { l.talking = false; l.until = Time.time + 3f; }
                if (act == Act.Drill || act == Act.Spar) Practise(l, p);
                else if (partner >= 0) Together(l, act, partner);
                else if (!Busy(l, p, ref want))
                {
                    Do(l, act == Act.SitTalk ? "Sit" : Resting(i));
                    if ((act == Act.Keep || act == Act.Lift) && Time.time > l.until)
                    {
                        var at_ = Posted(i); if (l.until > 0f && l.body.figure.Once(act == Act.Lift ? "Lift" : "Use", 0.25f) && at_ != PostKind.None) WorkPost.Strike(t, at_);
                        float beat = Posts.Beat(at_); l.until = Time.time + beat + (beat + 1f) * Chance(i, Mathf.FloorToInt(Time.time));
                    }
                }
            }
            l.yaw = Mathf.LerpAngle(l.yaw, want, 1f - Mathf.Exp(-4f * dt));
            t.rotation = Quaternion.Euler(0, l.yaw, 0);
        }

        static bool Meal { get { var c = DayClock.Now; return c != null && (DayClock.Within(c.hour, 11.5f, 13.5f) || DayClock.Within(c.hour, 17.5f, 19.5f)); } }

        /// <summary>Two people talk by turns: one speaks while the other listens, and a keeper now and then sees to the goods.</summary>
        void Together(Live l, Act act, int with)
        {
            int low = Mathf.Min(l.id, with);
            int turn = Mathf.FloorToInt(Time.time / (4.5f + 3f * Chance(low, 3)) + low * 0.37f);
            bool speaks = turn % 2 == 0 == (l.id == low), sits = act == Act.SitTalk || act == Act.Sit;
            bool eats = sits && !speaks && act == Act.SitTalk && Meal && Beings.OwnClip(l.body.figure, "Eat"); // whoever listens at a table eats, once there is a clip of it
            Do(l, eats ? "Eat" : sits ? (speaks ? "SitTalk" : "Sit") : speaks ? "Talk" : "Wait", 0.5f);
            if (turn == l.turn) return;
            if (l.turn >= 0 && act == Act.Keep && !speaks && Chance(low, turn) < 0.45f) l.body.figure.Once("Use", 0.25f);
            l.turn = turn;
        }

        static readonly string[] Form = { "SwordCut1", "SwordCut2", "SwordCut3", "SwordCut4", "SwordThrust", "SwordCut1", "SwordCut3", null };
        static readonly string[] Recover = { "SwordRecover1", "SwordRecover2", "SwordRecover3", "SwordRecover4", null, "SwordRecover1", "SwordRecover3", null };

        /// <summary>How far the one who learns in every class has come, 0 to 1: with the hours that have been played, twenty of them for all of it.</summary>
        public static float Learned { get; private set; }
        float learnedAt = -99f; SaveKeeper keeper;
        const float Hours = 20f;

        void Learn()
        {
            if (Time.unscaledTime < learnedAt + 30f) return; learnedAt = Time.unscaledTime; if (keeper == null) keeper = FindAnyObjectByType<SaveKeeper>();
            var h = keeper != null && keeper.Session != null ? keeper.Session.Hero : null; if (h != null) Learned = Mathf.Clamp01((float)(h.PlaySec / 3600.0) / Hours);
        }

        /// <summary>The third of a class is the one who learns.</summary>
        public static bool Learns(Person p, int id) { return p.act == Act.Drill && p.with >= 0 && id == p.with + 2; }
        /// <summary>At one beat of theirs: 0 done right, 1 the wrong cut, 2 they lose count and stand. How often goes down with what they have learned, to nothing. They lose count at the fourth cut of the form or not at all: three cuts lie between that and the breath at its end, so they never look frozen.</summary>
        public static int Slip(int beat, float learned) { float by = Mathf.Repeat(Mathf.Sin(beat * 12.9898f) * 43758.55f, 1f), bad = 1f - learned; return beat % Form.Length == 3 && by < 0.5f * bad ? 2 : by < 0.5f * bad ? 1 : 0; }
        /// <summary>Whether that beat of the form is the breath at its end.</summary>
        public static bool Breath(int beat) { return Form[beat % Form.Length] == null; }
        /// <summary>And how long behind the others, seconds.</summary>
        public static float Behind(float learned) { return 0.55f * (1f - learned); }

        /// <summary>A class goes through its form on one count, a cut a beat and a breath at the end; two in a bout cut and parry by turns.</summary>
        void Practise(Live l, Person p)
        {
            Do(l, "SwordReady", 0.2f);
            bool bout = Acting(l.id) == Act.Spar; int first = p.with < 0 ? l.id : bout ? Mathf.Min(l.id, p.with) : p.with;
            float beat = bout ? 1.7f : 2.1f, time = (Time.time + 9f * Chance(first, 5)) / beat - (bout ? 0f : p.phase * 0.05f); bool learns = Learns(p, l.id); if (learns) { Learn(); time -= Behind(Learned) / beat; } int n = Mathf.FloorToInt(time); if (n < 0) return; float into = (time - n) * beat;
            bool strikes = !bout || n / 2 % 2 == 0 == (l.id == first), alone = bout && way[p.with].stage != Stage.Work; int k = bout ? (n % 7 == 6 ? 7 : (n * 3 + n / 4) % 4) : n % Form.Length;
            if (learns && Form[k] != null) { int slip = Slip(n, Learned); if (slip == 2) return; if (slip == 1) k = (k + 1) % 5; }
            if (Form[k] == null || alone) return;
            int part = into < (strikes ? 0.02f : 0.12f) ? 0 : strikes && Recover[k] != null && into > 0.52f ? 2 : 1, turn = n * 3 + part;
            if (part == 0 || turn == l.turn) return;
            bool late = l.turn < 0 || l.turn / 3 != n && part == 2; l.turn = turn; // just come into sight, half way through a beat: wait for the next
            if (late) return;
            if (!strikes) l.body.figure.Once("SwordParry", 0.1f, 0.75f);
            else if (part == 1) l.body.figure.Once(Form[k], 0.1f, Form[k] == "SwordThrust" ? 0.9f : 0.75f);
            else l.body.figure.Once(Recover[k], 0.08f, 0.6f);
        }

        /// <summary>The walking clips were made for nobody in particular and leave some of them treading air: this is how much.</summary>
        float Lift(Live l)
        {
            var person = people[l.id];
            var look = looks[person.look];
            var lift = l.clip == "Stroll" && look.strollLift?.Length > 0 ? look.strollLift : look.lift;
            if (lift == null || lift.Length == 0 || l.clip != "Walk" && l.clip != "Stroll") return 0f;
            float k = l.body.figure.Through(l.clip) * lift.Length; int a = (int)k % lift.Length;
            return person.scale * Mathf.Lerp(lift[a], lift[(a + 1) % lift.Length], k - (int)k);
        }

        /// <summary>
        /// The waiting mount in their way: round it, by the side they are on already, else by the one they turn to next, or the other if a wall is
        /// there. The side is kept until they are past: chosen anew each moment it went to and fro when the beast stood right on their line, and
        /// they walked through it. `line`: where their round has them now; `you`: how far ahead the cultivator is, who comes first if nearer.
        /// </summary>
        float RoundBeast(Live l, Vector3 at, Vector3 line, Vector3 fwd, Vector3 right, float aside, float you)
        {
            int was = l.round; bool corner = Vector3.Dot(l.right, right) < 0.7f; l.round = 0; l.right = right;
            var beast = Mount.Here; if (beast == null || beast.Ridden) return aside;
            var d = beast.transform.position - at; if (Mathf.Abs(d.y) > 1.5f || d.sqrMagnitude > 36f) return aside;
            float ahead = Vector3.Dot(d, fwd), turned = Mathf.Abs(Vector3.Dot(beast.transform.forward, fwd)), across = Mathf.Abs(Vector3.Dot(beast.transform.forward, right));
            float deep = 1.3f * turned + 0.9f * across, broad = 1.3f * across + 0.9f * turned + 0.35f; // it is 2.6 m long, and near 2 over the wings
            if (ahead < -deep - 0.3f || ahead > deep + 3f || aside != 0f && you > 0f && you < ahead) return aside;
            float lane = Vector3.Dot(beast.transform.position - line, right); if (Mathf.Abs(lane) >= broad) return aside;
            float mine = -Vector3.Dot(d, right), turn = 0f; // how far to the right of it they are, and to which side they turn at the next corner
            if (was == 0) for (int k = 1; k < 5 && Mathf.Abs(turn) <= 0.3f; k++) { var leg = Point(l.id, way[l.id].leg + k + 1) - Point(l.id, way[l.id].leg + k); leg.y = 0f; turn = Vector3.Dot(leg.normalized, right); }
            int by = Mathf.Abs(mine) > 0.4f ? (mine < 0f ? -1 : 1) : was != 0 ? was : Mathf.Abs(turn) > 0.3f ? (turn < 0f ? -1 : 1) : mine < 0f ? -1 : 1;
            var middle = line + Vector3.up;
            if (Walled(middle, right, lane + by * broad)) { if (Walled(middle, right, lane - by * broad)) return aside; by = -by; }
            l.round = by; if (corner && was != 0 && by * l.side < 0f) l.side = -l.side; // turned about beside it: what was their right is their left now
            return lane + by * broad;
        }

        static bool Walled(Vector3 from, Vector3 right, float to) { RaycastHit hit; return Physics.Raycast(from, right * Mathf.Sign(to), out hit, Mathf.Abs(to) + 0.35f, Ways, QueryTriggerInteraction.Ignore) && (Mount.Here == null || !hit.transform.IsChildOf(Mount.Here.transform)); }

        void Walk(Live l, Person p, Transform t, Vector3 toMe, float near, float dt)
        {
            int i = l.id; bool working = way[i].stage == Stage.Work, quick = Hurried(i);
            var a = Point(i, way[i].leg); var b = Point(i, way[i].leg + 1);
            var fwd = b - a; fwd.y = 0; fwd.Normalize();
            var right = new Vector3(fwd.z, 0, -fwd.x);
            // Looking at what is going on; and nobody runs close by it, though their round or their way home would take them there.
            if (working && Heeding(l) || Held(i))
            {
                Do(l, Time.time < l.speaks ? "Talk" : "Stand", 0.25f); l.yaw = Mathf.LerpAngle(l.yaw, YawTo(t.position, me, l.yaw), 1f - Mathf.Exp(-5f * dt));
                t.SetPositionAndRotation(Vector3.MoveTowards(t.position, Place(i) + right * l.side, 3f * dt), Quaternion.Euler(0, l.yaw, 0)); return;
            }
            if (p.act == Act.Play && working && !quick)
            {
                // The children of one round run together and stop together, out of breath, round its middle.
                float beat = Mathf.Repeat(Time.time + Mathf.Abs(p.path[0].x * 7.3f + p.path[0].z * 3.1f), 26f);
                if (beat > 18f)
                {
                    var mid = (p.path[0] + p.path[p.path.Length / 2]) * 0.5f;
                    l.yaw = Mathf.LerpAngle(l.yaw, YawTo(t.position, mid, l.yaw), 1f - Mathf.Exp(-5f * dt));
                    t.rotation = Quaternion.Euler(0, l.yaw, 0); Do(l, "Stand", 0.3f);
                    return;
                }
            }
            if (l.paused && Time.time < l.until && !quick)
            {
                if (!p.browses || !working) return;
                // Looking at a stall: up to it and facing it. Their round goes up one side of the aisle and down the other,
                // so the stalls are on the side away from where they will come back.
                var back = p.path[(p.path.Length - 1 - way[i].leg + p.path.Length) % p.path.Length];
                float out_ = Vector3.Dot(a - back, right) > 0 ? 1f : -1f;
                bool there = Mathf.Approximately(l.side, out_ * 0.75f), stays = true; if (there && !l.asked) { l.asked = true; Asks(l, t.position + right * out_ * 0.6f); } if (l.deal > 0f) stays = Haggles(l, there);
                l.side = Mathf.MoveTowards(l.side, stays ? out_ * 0.75f : 0f, dt * 0.8f);
                if (l.deal <= 0f || !there) Do(l, there ? "Wait" : "Stroll", 0.3f);
                l.yaw = Mathf.LerpAngle(l.yaw, stays ? Mathf.Atan2(right.x * out_, right.z * out_) * Mathf.Rad2Deg : YawTo(a, b, l.yaw), 1f - Mathf.Exp(-4f * dt));
                t.SetPositionAndRotation(Place(i) + right * l.side + Vector3.down * Lift(l), Quaternion.Euler(0, l.yaw, 0));
                return;
            }
            l.paused = l.asked = false; l.deal = 0f;
            // Step aside for you; wait for somebody slower right in front.
            float aside = 0f, room = rushing ? 1.35f : 0.95f; bool held = false; // sooner and wider for one who runs
            if (near < (rushing ? 7f : 3f) && Vector3.Dot(toMe, fwd) > -0.4f)
            {
                float lane = Vector3.Dot(toMe, right) + l.side;
                if (Mathf.Abs(lane) < room) aside = lane > 0 ? lane - room : lane + room;
            }
            var line = Place(i);
            aside = RoundBeast(l, t.position, line, fwd, right, aside, Vector3.Dot(toMe, fwd));
            for (int k = 0; k < live.Count && !held; k++)
            {
                var o = live[k]; if (o == l) continue;
                var ot = o.body.go.transform; var d = ot.position - t.position;
                if (d.sqrMagnitude > (quick ? 4f : 1f)) continue;
                float ahead = Vector3.Dot(d, fwd);
                if (ahead > 0.25f && Mathf.Abs(Vector3.Dot(d, right)) < 0.4f && Moving(o.id) && !o.paused && Vector3.Dot(ot.forward, fwd) > 0.4f)
                {
                    if (!quick) held = true; // one in a hurry goes round them instead
                    else if (!Hurried(o.id)) { aside = 0.7f; break; }
                }
            }
            l.side = Mathf.MoveTowards(l.side, aside, dt * (quick || rushing && aside != 0f ? 2.2f : 1.1f));
            bool ended = false;
            // Round a corner with the beast in it they finish stepping round before they go on.
            var lag = line + right * l.side - t.position; lag.y = 0f; bool behind = l.round != 0 && lag.sqrMagnitude > 0.16f;
            bool passed = !held && !behind && Advance(i, Speed(i) * dt, out ended);
            if (ended) { Arrive(i); return; }
            if (quick && !p.slow) Do(l, "Run", 0.25f, Speed(i) / stride[p.look]); else Do(l, held ? "Wait" : Resting(i), 0.25f);
            if (passed && working && !quick && p.act != Act.Play && (Point(i, way[i].leg + 1) - Point(i, way[i].leg)).sqrMagnitude > 0.5f) // not on a stair or halfway round a post
            {
                // A rest now and then; those who look at the stalls stop often.
                float c = Chance(i, way[i].leg + Mathf.FloorToInt(Time.time));
                if (c < (p.browses ? 0.22f : 0.012f)) { l.paused = true; l.until = Time.time + 2.5f + 14f * c; Do(l, "Wait"); }
            }
            l.yaw = Mathf.LerpAngle(l.yaw, YawTo(a, b, l.yaw), 1f - Mathf.Exp(-5f * dt));
            var to = Place(i) + right * l.side + Vector3.down * Lift(l);
            to = Vector3.MoveTowards(t.position, to, (Speed(i) + 2.2f) * dt); // round a sharp corner, having stepped aside, in a stride and not in a jump
            t.SetPositionAndRotation(to, Quaternion.Euler(0, l.yaw, 0));
        }
    }
}
