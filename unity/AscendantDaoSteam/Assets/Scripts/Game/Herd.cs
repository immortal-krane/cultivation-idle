// The animals of one hunting ground, moving. The rules are the website's (src/world3d/herd.ts, its numbers from the engine):
// roam, see you, stand a moment, come, draw back and strike; too far from its ground, or left behind, it goes home and heals;
// fallen, another comes after a while, and a king after a longer one. What is added is what a real country asks: ground to
// stand on, water to keep out of or swim in, trees and walls to go round, and each kind its own way of passing the time (Herd.Life.cs).
//
// It says where they are and when a blow comes down. Whether it lands, what it takes and what is left of anyone is the
// engine's (Hunts.cs).
using System;
using System.Collections.Generic;
using UnityEngine;

namespace AscendantDao.Game
{
    /// <summary>What lives at a ground, as the engine told it (src/steam/hunts.ts, huntGround).</summary>
    public sealed class Breed { public string id, name, rank, strength, leaves; public bool king, shy; public int danger, realm; public float every; public ResourceRequest coming; public Beast Made { get { return coming != null && coming.isDone && coming.asset != null ? ((GameObject)coming.asset).GetComponent<Beast>() : null; } } }

    /// <summary>The website's numbers for a hunt on foot (src/data/hunt.ts), from the engine.</summary>
    public struct Rules { public float strike, burst, reach, foeReach, windup, aggro, radius, herdBack, kingBack; public int herd; }

    /// <summary>One of them.</summary>
    public sealed class Quarry
    {
        public enum Mode { Roam, Chase, Wind, Recover, Flee, Home, Dead }
        public string uid; public Breed breed; public Beast beast; public Mode mode; public float timer, part = 1f;
        public bool provoked; internal Vector3 goal, home; internal float room, yaw, until; internal bool feeds;
        /// <summary>For how many seconds it has had no way to whoever it hunts, and whether it gave up on them and lets them be until it has one (Herd.NoWay).</summary>
        public float Baffled { get { return lost; } }
        public bool LetsBe { get { return wary; } }
        internal float lost, since, nearest = float.MaxValue; internal List<Vector3> road; internal int along; internal float roadAt, stuck; internal int side; internal bool wary, barred; internal Vector3 was, gaveAt;
        internal Herd.Doing doing; internal Quarry after; internal Vector3 from; internal int bank; internal float felt, calmTill, givesTill, givesNext; // what it is at while nobody hunts it (Herd.Life.cs)
        /// <summary>The blow it told last (HerdWays.cs): how, how long it draws back, how far it lands, and its lane if it has one.</summary>
        public FightWay way; public float winds = 0.55f, lands; public bool lane; public Vector3 laneFrom, laneWay; public float laneLong, laneHalf; public int blows;
        /// <summary>On its way along that lane now.</summary>
        public bool runs; internal bool told, stunned, thin; internal float ran, spent, owed, lookAt; internal int turns;
        /// <summary>How many times as fast it strikes as its kind does: a terror's last stand.</summary>
        public float hastes = 1f;
        /// <summary>Asleep, or creeping up on something: it has nothing to say (SoundBeasts.cs).</summary>
        public bool Hushed { get { return mode == Mode.Roam && (doing == Herd.Doing.Sleeps || doing == Herd.Doing.Creeps); } }
        public Vector3 At { get { return beast.transform.position; } }
        public bool Alive { get { return beast != null && mode != Mode.Dead; } }
        public bool Fights { get { return Alive && (mode == Mode.Chase || mode == Mode.Wind || mode == Mode.Recover); } }

        /// <summary>From its side, or its nose, to a point: a great beast is not only where its middle is.</summary>
        public float Edge(Vector3 p)
        {
            var t = beast.transform; var d = p - t.position; d.y = 0f; var along = t.forward; along.y = 0f; along.Normalize(); float spine = Mathf.Max(0f, beast.deep * 0.5f - beast.half);
            d -= along * Mathf.Clamp(Vector3.Dot(d, along), -spine, spine); return d.magnitude - beast.half;
        }
    }

    public sealed partial class Herd
    {
        public readonly List<Quarry> all = new List<Quarry>();
        public readonly Sites.Site ground, lair; // the lair: the king's, or null
        public Rules rules;
        public List<Breed> breeds = new List<Breed>();
        /// <summary>A blow has come down: whose, and whether they were still near enough for it.</summary>
        public Action<Quarry, bool> Blow;
        /// <summary>It has gone home and is whole again.</summary>
        public Action<Quarry> Healed;
        /// <summary>It could not get to them: it has given up and gone home.</summary>
        public Action<Quarry> GaveUp;
        static int next = 1;
        /// <summary>When the next comes in place of one that fell; the king's is the engine's to say.</summary>
        readonly List<float> due = new List<float>();
        float kingAt, kingTried, kingSaid; float look; Transform root; Camera cam;

        // herd.ts: its own, which the data file does not hold.
        const float Alert = 0.8f, Roam = 1.4f, Chase = 3.9f, Flee = 4.6f, KingPace = 0.85f, LoseSight = 26f, GiveUp = 25f, Beyond = 18f;
        /// <summary>The website measures from middle to middle, between two bodies of about half a metre. Here it is from side to skin.</summary>
        public const float Bodies = 1f;
        /// <summary>A little further than it begins a blow from: one hardly gets away from it by leaning back.</summary>
        const float Slack = 0.4f;
        /// <summary>How far from its side to the middle of whoever it strikes a blow lands: what the ring on the ground shows (BlowRings.cs).</summary>
        public float Lands { get { return rules.foeReach + Slack - Bodies; } }
        /// <summary>Further off than this a beast is too small to be seen arriving; nearer than Close, it does not appear even behind their back.</summary>
        const float Notice = 140f, Close = 20f, Behind = 8f; // Behind: how near it may stand at its place, unseen, once no way in has been found for 20 s
        static readonly bool NoRoad = Route.Flag("-noroad"); // for the checks: as if there were no way in anywhere

        public Herd(Sites.Site ground, Sites.Site lair, Rules rules, List<Breed> breeds, float kingIn)
        {
            this.ground = ground; this.lair = lair; this.rules = rules; this.breeds = breeds; under = ground.kind == Den;
            root = new GameObject("Hunting ground " + ground.id).transform; for (int i = 0; i < rules.herd; i++) due.Add(0f);
            kingAt = Time.time + kingIn;
            foreach (var b in breeds) b.coming = Resources.LoadAsync<GameObject>("Monsters/" + b.id);
        }

        public void Leave() { foreach (var q in all) if (q.beast != null) Breeze.Leaves(q.beast.transform); Lose(); all.Clear(); if (root != null) UnityEngine.Object.Destroy(root.gameObject); root = null; }

        static float Flat(Vector3 a, Vector3 b) { a.y = b.y = 0f; return Vector3.Distance(a, b); }
        static float Yaw(Vector3 d) { return Mathf.Atan2(d.x, d.z) * Mathf.Rad2Deg; }

        // ------------------------------------------------------------ the ground under them

        const int Solid = FollowCamera.Solid & ~(1 << 2);
        static readonly RaycastHit[] hits = new RaycastHit[8];

        /// <summary>Where it would stand at this place, or false where it would not go: too steep, too deep, into molten rock or onto a roof.</summary>
        static bool Stand(Beast b, ref Vector3 p, out Vector3 up)
        {
            if (under) return Rock(ref p, out up); up = Vector3.up; RaycastHit hit;
            if (!Physics.Raycast(new Vector3(p.x, p.y + 4f, p.z), Vector3.down, out hit, 12f, Solid, QueryTriggerInteraction.Ignore) || !(hit.collider is TerrainCollider) || hit.normal.y < 0.74f) return false;
            bool hot; float deep = Waters.Over(hit.point, out hot) - hit.point.y; if (hot && deep > -0.1f) return false;
            p = hit.point; up = hit.normal;
            if (b.way == Beast.Way.Swims) { float swims = b.tall * 0.4f; if (deep > swims) { p.y += deep - swims; up = Vector3.up; } return true; }
            return deep < (b.hover > 0f ? 20f : Mathf.Min(0.45f, b.tall * 0.35f));
        }

        /// <summary>Something standing in the way: a tree, a wall, a rock that is not the ground itself.</summary>
        static bool Wall(Beast b, Vector3 from, Vector3 way, float step)
        {
            float r = Mathf.Min(b.half, 0.6f); int n = Physics.SphereCastNonAlloc(from + Vector3.up * Mathf.Max(0.8f, r + 0.35f), r * 0.8f, way, hits, step + b.half, Solid, QueryTriggerInteraction.Ignore);
            for (int i = 0; i < n; i++) if (!(hits[i].collider is TerrainCollider) && !Floored(hits[i])) return true;
            return false;
        }

        static readonly float[] Round = { 0f, 35f, -35f, 70f, -70f };
        /// <summary>Round a wall by one side only: turning to either, it would go back and forth before it for good.</summary>
        static readonly float[] Right = { 0f, 35f, 70f, 105f }, Left = { 0f, -35f, -70f, -105f };
        static float[] Turns(int side) { return side > 0 ? Right : side < 0 ? Left : Round; }

        /// <summary>A step towards a place, round what is in the way. How far is left, or 0 when there is no way on.</summary>
        float Step(Quarry q, Vector3 to, float speed, float dt)
        {
            var at = q.At; var d = to - at; d.y = 0f; float far = d.magnitude; if (far < 0.01f) return 0f;
            float step = Mathf.Min(far, speed * dt), facing = Yaw(d);
            foreach (var turn in Turns(q.side))
            {
                var way = Quaternion.Euler(0, facing + turn, 0) * Vector3.forward; var p = at + way * step; Vector3 up;
                if (!Stand(q.beast, ref p, out up) || Wall(q.beast, at, way, step)) continue;
                Put(q, p, facing + turn, up, dt); q.beast.Travel(speed, false);
                return Flat(p, to);
            }
            q.beast.Travel(0f, false); return 0f;
        }

        /// <summary>Whether it could get from one place to within `within` of another on its own feet, by the steps it takes (Step), as the ground lies now.</summary>
        static bool Way(Beast b, Vector3 from, Vector3 to, float within, int side = 0, int steps = 200, List<Vector3> by = null)
        {
            var at = from;
            for (int i = 0; i < steps; i++)
            {
                var d = to - at; d.y = 0f; if (d.magnitude < within) return true;
                float facing = Yaw(d); bool went = false;
                foreach (var turn in Turns(side))
                {
                    var way = Quaternion.Euler(0, facing + turn, 0) * Vector3.forward; var p = at + way; Vector3 up;
                    if (!Stand(b, ref p, out up) || Wall(b, at, way, 1f)) continue;
                    at = p; went = true; by?.Add(p); break;
                }
                if (!went) return false;
            }
            return false;
        }

        /// <summary>A road it could walk, metre by metre, straight on or keeping to one side of what is in the way; null when there is none.</summary>
        static List<Vector3> Road(Beast b, Vector3 from, Vector3 to, float within)
        {
            foreach (var side in new[] { 0, 1, -1 }) { var by = new List<Vector3>(); if (Way(b, from, to, within, side, 200, by)) return by; }
            return null;
        }

        /// <summary>
        /// A step of its walk home, along a road that has been tried from end to end (Way). Finding its way step by step it stopped
        /// among trees that road went round: a stride of a metre and one of a few centimetres do not turn at the same place.
        /// Where it comes no further for a second it looks for a road again, from where it is and as the ground lies by then.
        /// True when it moved.
        /// </summary>
        bool Homewards(Quarry q, float speed, float dt)
        {
            if ((q.road == null || q.stuck > 1f) && Time.time >= q.roadAt)
            {
                q.roadAt = Time.time + 1f; q.stuck = 0f; q.road = null; q.along = 0;
                q.road = Road(q.beast, q.At, q.home, 2f + q.room * 0.4f);
            }
            var was = q.At;
            while (q.road != null && q.along < q.road.Count && Flat(q.At, q.road[q.along]) < 0.05f) q.along++;
            Step(q, q.road != null && q.along < q.road.Count ? q.road[q.along] : q.home, speed, dt);
            bool moved = Flat(was, q.At) > 0.2f * speed * dt; q.stuck = moved ? 0f : q.stuck + dt; return moved;
        }

        // ------------------------------------------------------------ somebody it cannot get to

        /// <summary>
        /// How long it goes on without a way to them before it gives up, how often it looks for one, and how many metres of
        /// a way it looks along. On a rock, a bridge or a roof one could cast at a beast for ever and never be struck.
        /// </summary>
        const float Patience = 3f, Look = 0.5f; const int Along = 60;

        /// <summary>Whether it could walk to where its blow would reach them: straight, or round by one side, which it then keeps to.</summary>
        bool CanReach(Quarry q, Vector3 you)
        {
            var b = q.beast; float within = rules.foeReach - 0.3f - Bodies + b.half + Mathf.Max(0f, b.deep * 0.5f - b.half); int first = q.side != 0 ? q.side : 1;
            foreach (var side in new[] { 0, first, -first }) if (Way(b, q.At, you, within, side, Along)) { q.side = side; return true; }
            return false;
        }

        /// <summary>It is at them, or has begun afresh: nothing is held against them.</summary>
        static void Fresh(Quarry q) { q.barred = false; q.lost = q.since = 0f; q.nearest = float.MaxValue; q.was = q.At; }

        /// <summary>
        /// Looked at while it runs at them, and at no other time (not while it strikes, is stunned, or a page is open). True
        /// once for three seconds together it has had no way to them and come no nearer, or has a way and cannot move along
        /// it. Whoever steps round it, circles it or stands where it can walk to starts the count again.
        /// </summary>
        bool NoWay(Quarry q, Vector3 you, float toYou, float dt)
        {
            if ((q.since += dt) < Look) return false;
            bool moved = Flat(q.At, q.was) > 0.25f, nearer = toYou < q.nearest - 0.5f, way = CanReach(q, you); q.was = q.At; q.barred = !way;
            if (way && moved || nearer) { q.lost = 0f; q.nearest = way ? float.MaxValue : toYou; } else q.lost += q.since;
            q.since = 0f; return q.lost >= Patience;
        }

        /// <summary>Home, and whole, as when it is outrun; and it lets them be for as long as they stay where it cannot come.</summary>
        void LetBe(Quarry q, Vector3 you) { q.wary = true; q.gaveAt = you; Homeward(q); GaveUp?.Invoke(q); }

        /// <summary>One that gave up: whether they have moved to where it could get to them, or gone.</summary>
        void Reconsider(Quarry q, Vector3 you, float toYou, float dt)
        {
            if ((q.since += dt) < Look) return; q.since = 0f;
            if (toYou > LoseSight || Vector3.Distance(you, q.gaveAt) > 1.5f && CanReach(q, you)) q.wary = false;
            q.side = 0; // that was only a look: it goes about its own ground as ever
        }

        static void Put(Quarry q, Vector3 p, float yaw, Vector3 up, float dt)
        {
            float quick = 420f / q.beast.Weight; q.yaw = Mathf.MoveTowardsAngle(q.yaw, yaw, quick * dt);
            bool level = q.beast.plan == Beast.Plan.Bones || q.beast.hover > 0f;
            var want = Quaternion.FromToRotation(Vector3.up, level ? Vector3.up : Vector3.Slerp(Vector3.up, up, 0.75f)) * Quaternion.Euler(0, q.yaw, 0); var t = q.beast.transform;
            // Eased over the small steps of the ground, never over a fall.
            float y = Mathf.Abs(p.y - t.position.y) > 2f ? p.y : Mathf.Lerp(t.position.y, p.y, 1f - Mathf.Exp(-12f * dt));
            t.SetPositionAndRotation(new Vector3(p.x, y, p.z), Quaternion.Slerp(t.rotation, want, 1f - Mathf.Exp(-9f * dt)));
        }

        void Face(Quarry q, Vector3 to, float dt) { Put(q, q.At, Yaw(to - q.At), Vector3.Slerp(Vector3.up, q.beast.transform.up, 0.9f), dt); q.beast.Travel(0f, false); }

        bool Within(Beast b, Vector3 middle, float r, out Vector3 at, out Vector3 up, float wet = 0f)
        {
            for (int i = 0; i < 12; i++)
            {
                var c = UnityEngine.Random.insideUnitCircle * r; at = middle + new Vector3(c.x, 0, c.y);
                // The ground may rise or fall some way across a ground: looked for from well above.
                RaycastHit hit; if (!Physics.Raycast(at + Vector3.up * (under ? Overhead : 30f), Vector3.down, out hit, under ? Overhead + 3f : 70f, Solid, QueryTriggerInteraction.Ignore)) continue;
                at.y = hit.point.y; float deep; if (wet > 0f) { var bed = at; if (!Bed(ref bed, out deep) || deep < wet) continue; }
                if (Stand(b, ref at, out up) && !Physics.CheckSphere(at + Vector3.up * (b.half + 1.1f), b.half, Solid, QueryTriggerInteraction.Ignore)) return true;
            }
            at = middle; up = Vector3.up; return false;
        }

        /// <summary>What has no business on dry land: a ground's middle lies 12 m or more from any water (FoothillsSites.Hunts), and there they hung in the air over sand and grass.</summary>
        static readonly HashSet<string> Fish = new HashSet<string> { "reefShark", "goldenCarpKing", "abyssalLeviathan" };
        static readonly bool Anywhere = Route.Flag("-dryfish");
        /// <summary>One place's search: the ring it has come to and the best so far. Kept for good, for the ground does not change and a herd is made anew each time it wakes.</summary>
        sealed class Search { public float r = 6f, best; public Vector3? kept; public bool done; }
        static readonly Dictionary<Vector3, Search> seas = new Dictionary<Vector3, Search>(); static readonly HashSet<Vector3> pools = new HashSet<Vector3>();
        enum Sea { None, Wait, Looking, Here }

        /// <summary>The least water it lies in: its belly is covered.</summary>
        static float Least(Beast b) { return Mathf.Min(0.5f, b.tall * 0.2f); }

        /// <summary>How much water it keeps under it about its home: 0 for all others, and for one of these whose home is dry.</summary>
        float Wet(Breed b, Vector3 home) { return pools.Contains(home) && Fish.Contains(b.id) ? Least(b.Made) : 0f; }

        /// <summary>The land's own ground at a place, level enough to stand on, and how much water lies over it (below nought: dry). False on anything else, and by molten rock.</summary>
        static bool Bed(ref Vector3 p, out float deep)
        {
            deep = 0f; RaycastHit hit; if (!Physics.Raycast(p + Vector3.up * 30f, Vector3.down, out hit, 70f, Solid, QueryTriggerInteraction.Ignore) || !(hit.collider is TerrainCollider) || hit.normal.y < 0.74f) return false;
            bool hot; p.y = hit.point.y; deep = Waters.Over(hit.point, out hot) - hit.point.y; return !hot;
        }

        /// <summary>
        /// The nearest water to a place that one of these can lie in and somebody on foot can come to, looked for once: the first deep enough to swim in, or else the deepest that covers its belly.
        /// Six metres from its side there is ground under a metre of water at the most: from there it notices them and they reach it (they wade to 1.15 m, and nobody fights in the air). Round it, 5 m out, most is water: a pond smaller than that is none.
        /// Wait: its land is not in yet, so nothing can be said. Looking: one ring is looked at a call, for all at once is some thousands of rays; asked again, it goes on. None: it stays where it was.
        /// </summary>
        Sea Water(Beast b, Vector3 middle, float reach, out Vector3 at)
        {
            at = middle; if (Anywhere) return Sea.None; Search s; float swims = b.tall * 0.4f, least = Least(b);
            if (!seas.TryGetValue(middle, out s)) seas[middle] = s = new Search { best = least };
            if (!s.done)
            {
                var world = TileStreamer.World; if (world != null && !world.ReadyRound(middle, reach + 10f)) return Sea.Wait;
                for (int i = 0; i < 16 && s.best < swims; i++)
                {
                    var p = middle + Quaternion.Euler(0f, i * 22.5f, 0f) * Vector3.forward * s.r; float deep; if (!Bed(ref p, out deep) || deep <= s.best) continue;
                    if (Around(p, b.half + 6f, -999f, 1f) == 0 || Around(p, 5f, least, 999f) < 5) continue;
                    Vector3 up; if (!Stand(b, ref p, out up)) continue; s.best = deep; s.kept = p;
                }
                s.r += 3f; if (s.r <= reach && s.best < swims) return Sea.Looking;
                s.done = true; if (s.kept.HasValue) pools.Add(s.kept.Value); Debug.Log("[Hunts] water for a " + b.name + " by " + middle.ToString("0") + ": " + (s.kept.HasValue ? Flat(s.kept.Value, middle).ToString("0") + " m off, " + s.best.ToString("0.0") + " m deep" : "none that one can come to within " + reach.ToString("0") + " m"));
            }
            if (!s.kept.HasValue) return Sea.None; at = s.kept.Value; return Sea.Here;
        }

        /// <summary>At how many of eight places round one there is ground with that much water over it.</summary>
        static int Around(Vector3 middle, float r, float least, float most)
        {
            int n = 0; for (int i = 0; i < 8; i++) { var p = middle + Quaternion.Euler(0f, i * 45f, 0f) * Vector3.forward * r; float deep; if (Bed(ref p, out deep) && deep >= least && deep <= most) n++; } return n;
        }

        // ------------------------------------------------------------ coming and going

        Quarry Come(Breed b, Vector3 middle, float room, Vector3? you)
        {
            var made = b.Made; if (made == null) return null; Vector3 at, up;
            Vector3 sea; if (room > 0f && !b.king && Fish.Contains(b.id)) { var water = Water(made, middle, rules.radius, out sea); if (water == Sea.Wait || water == Sea.Looking) return null; if (water == Sea.Here) { middle = sea; room = Mathf.Min(room, 7f); } }
            if (room <= 0f) at = middle; // the spot itself, already tried
            else if (!Within(made, middle, b.king ? 3f : room * 0.8f, out at, out up, Wet(b, middle))) return null;
            // One that comes to fill a gap is never seen to appear.
            if (you.HasValue && Flat(at, you.Value) < 45f)
            {
                if (cam == null) cam = Camera.main;
                if (Flat(at, you.Value) < 12f) return null;
                if (cam != null) { var v = cam.WorldToViewportPoint(at + Vector3.up); if (v.z > 0f && v.x > -0.1f && v.x < 1.1f && v.y > -0.1f && v.y < 1.1f) return null; }
            }
            var q = new Quarry { uid = (next++).ToString(), breed = b, home = middle, room = room, yaw = UnityEngine.Random.value * 360f, goal = at, timer = UnityEngine.Random.value * 2f };
            q.beast = UnityEngine.Object.Instantiate(made, at, Quaternion.Euler(0, q.yaw, 0), root); if (q.beast.hover <= 0f) Breeze.Walks(q.beast.transform, q.beast.half + 0.3f);
            all.Add(q); Bear(q); Greatest(q); return q;
        }

        /// <summary>Whether something that size at a place would be seen by them now: before the lens, near enough to notice, and nothing solid between.</summary>
        bool Seen(Vector3 at, float tall) { return InView(at + Vector3.up * Mathf.Max(0.6f, tall * 0.6f)); }

        bool InView(Vector3 p)
        {
            if (cam == null) cam = Camera.main; if (cam == null) return false;
            var from = cam.transform.position; if (Flat(p, from) > Notice) return false;
            var v = cam.WorldToViewportPoint(p); if (v.z <= 0f || v.x < -0.1f || v.x > 1.1f || v.y < -0.1f || v.y > 1.1f) return false;
            return !Physics.Linecast(from, p, Solid, QueryTriggerInteraction.Ignore);
        }

        /// <summary>How far any of it may lie from its middle, whichever way it is turned: its half and deep are less than the body is.</summary>
        static float Reach(Beast b) { return Mathf.Max(b.half * 1.6f, b.deep * 0.6f, b.tall * 0.5f); }

        DayLight day;
        /// <summary>Whether any of it, or of its shadow, would be seen there, not only its middle: close by, a tail or a wing comes into the picture first.</summary>
        bool Glimpsed(Vector3 at, Beast b)
        {
            float r = Reach(b);
            for (int i = 0; i < 9; i++) for (int j = 0; j < 3; j++) if (InView(at + (i == 0 ? Vector3.zero : Quaternion.Euler(0, i * 45f, 0) * Vector3.forward * r) + Vector3.up * (0.2f + j * 0.5f * b.tall))) return true;
            // Its shadow: of its top, of the middle of it, and of both its sides.
            if (day == null) day = UnityEngine.Object.FindAnyObjectByType<DayLight>(); var light = day != null ? day.sun : null; if (light == null || !light.isActiveAndEnabled || light.intensity < 0.02f || light.shadowStrength < 0.02f) return false;
            var ray = light.transform.forward; if (ray.y > -0.01f) return false; var side = Vector3.Cross(Vector3.up, ray).normalized * r;
            for (int i = 0; i < 5; i++)
            {
                RaycastHit hit; var p = at + Vector3.up * (b.tall * (i == 1 ? 0.66f : i == 2 ? 0.33f : 1f)) + (i == 3 ? side : i == 4 ? -side : Vector3.zero);
                if (Physics.Raycast(p, ray, out hit, 200f, Solid & ~(1 << 2), QueryTriggerInteraction.Ignore) && InView(hit.point + hit.normal * 0.1f)) return true;
            }
            return false;
        }

        /// <summary>Whether any of them, or one lying where it fell, is in their sight now: then the herd is not let go for another.</summary>
        public bool InSight() { foreach (var q in all) if (q.beast != null && !q.beast.Gone && Glimpsed(q.At, q.beast)) return true; return false; }

        // Why it has not come yet, counted since it was first due: of the places it might have come from, and of its own place.
        const int NoGround = 0, TooNear = 1, Watched = 2, NoFooting = 3, Roadless = 4, HereBare = 5, HereNear = 6, HereSeen = 7; readonly int[] no = new int[8];
        /// <summary>For the log and the checks.</summary>
        public string Sought { get { return "places to come from: " + no[NoGround] + " without ground, " + no[TooNear] + " too near them, " + no[Watched] + " in their sight, " + no[NoFooting] + " where it cannot stand, " + no[Roadless] + " with no way on foot to its lair; its own place: " + no[HereBare] + " times nowhere to stand, " + no[HereNear] + " times they were within " + Behind.ToString("0") + " m, " + no[HereSeen] + " times in their sight"; } }
        void Came() { kingTried = 0f; Array.Clear(no, 0, no.Length); }

        /// <summary>
        /// The king, or a lair's terror, is never seen to appear. It is at its place when that cannot be seen from where
        /// they stand: behind a ridge, behind them, or too far off to make out. If they are watching the place, or standing
        /// in it, it comes home to it on its own feet from somewhere out of their sight. Where no way in is found for
        /// 20 s, it is at its place as soon as none of that can be seen and they are 8 m off: behind their back, then.
        /// </summary>
        void King(Breed k, Vector3 you)
        {
            var made = k.Made; Vector3 den = lair.at, sea;
            if (made != null && Fish.Contains(k.id))
            {
                var water = Water(made, lair.at, 60f, out sea); if (water == Sea.Here) den = sea;
                if (water == Sea.Wait) { if (Time.time > kingSaid) { kingSaid = Time.time + 30f; Debug.Log("[Hunts] " + k.name + " waits: the land within 60 m of its place is not in yet"); } return; }
                if (water == Sea.Looking) return;
            }
            if (kingTried == 0f) kingTried = Time.time;
            if (made == null) { if (Time.time - kingTried > 20f && Time.time > kingSaid) { kingSaid = Time.time + 30f; Debug.Log("[Hunts] " + k.name + " has no body to come in (Monsters/" + k.id + ")"); } return; }
            float room = Mathf.Clamp(lair.room, 8f, rules.radius);
            if (Flat(den, you) >= Close && !Seen(den, made.tall))
            {
                if (Come(k, den, room, null) != null) { Came(); Debug.Log("[Hunts] " + k.name + " is at its place, " + Flat(den, you).ToString("0") + " m from them and not in their sight"); }
                else if (Time.time - kingTried > 20f && Time.time > kingSaid) { kingSaid = Time.time + 30f; Debug.Log("[Hunts] no ground at its place for " + k.name + " to stand on, at " + den.ToString("0")); }
                return;
            }
            if (Time.time - kingTried > 20f)
            {
                Vector3 spot, lie; if (cam == null) cam = Camera.main;
                if (!Within(made, den, 3f, out spot, out lie, Wet(k, den))) no[HereBare]++;
                else if (Flat(spot, you) < Behind + Reach(made) || cam != null && Flat(spot, cam.transform.position) < 2f + Reach(made)) no[HereNear]++;
                else if (Glimpsed(spot, made)) no[HereSeen]++;
                else
                {
                    var there = Come(k, spot, 0f, null);
                    if (there != null) { there.room = room; there.home = den; Debug.Log("[Hunts] " + k.name + " is at its place, " + Flat(spot, you).ToString("0") + " m from them and not in their sight, for no way in was found; " + Sought); Came(); return; }
                }
            }
            float out_ = Time.time - kingTried > 8f ? 95f : 60f; // nowhere near to come from: from further off
            for (int i = 0; i < 8 && !NoRoad; i++)
            {
                var from = den + Quaternion.Euler(0, UnityEngine.Random.value * 360f, 0) * Vector3.forward * UnityEngine.Random.Range(28f, out_); RaycastHit hit;
                if (!Physics.Raycast(from + Vector3.up * 30f, Vector3.down, out hit, 70f, Solid, QueryTriggerInteraction.Ignore)) { no[NoGround]++; continue; }
                from.y = hit.point.y; if (Flat(from, you) < 30f) { no[TooNear]++; continue; } if (Seen(from, made.tall)) { no[Watched]++; continue; }
                // Only from where it can walk the whole way: one set down behind a cliff stood there for good, 36 m short of its lair.
                // And from the very spot it is set down on: up to 3 m beside the one tried, it stood in a pocket behind its own cave.
                Vector3 foot, slope; if (!Within(made, from, 3f, out foot, out slope)) { no[NoFooting]++; continue; } var road = Road(made, foot, den, 2f + room * 0.4f); if (road == null) { no[Roadless]++; continue; }
                var q = Come(k, foot, 0f, null); if (q == null) continue; q.room = room;
                q.home = den; q.mode = Quarry.Mode.Home; q.timer = 0f; q.road = road; q.along = 0; Came();
                Debug.Log("[Hunts] " + k.name + " comes home to its place from out of their sight, " + Flat(q.At, you).ToString("0") + " m from them"); return;
            }
            if (Time.time - kingTried > 20f && Time.time > kingSaid) { kingSaid = Time.time + 30f; Debug.Log("[Hunts] nowhere out of sight yet for " + k.name + " to come from: they are " + Flat(den, you).ToString("0") + " m from its place; " + Sought); }
        }

        /// <summary>The first of a ground's creatures are the commonest, the king apart: 3, 2, 1.</summary>
        Breed Pick()
        {
            int n = 0, sum = 0; foreach (var b in breeds) if (!b.king) n++;
            for (int i = 1; i <= n; i++) sum += i;
            float pick = UnityEngine.Random.value * sum; int w = n; foreach (var b in breeds) { if (b.king) continue; if ((pick -= w--) < 0f) return b; }
            return breeds[0];
        }

        public void Fell(Quarry q)
        {
            Startle(q); Rouse(q); Breaks(q); q.mode = Quarry.Mode.Dead; q.part = 0f; q.beast.Die(); Breeze.Leaves(q.beast.transform);
            if (q.breed.king) kingAt = Time.time + rules.kingBack; else if (under) Emptied(q); else due.Add(Time.time + rules.herdBack);
        }

        /// <summary>
        /// As it was, to compare (-hitsrenew): every hit began the three seconds of NoWay again, so from a rock one could cut a beast down that
        /// could not come, for as long as one kept hitting. Now a hit leaves the count alone while its last look found no way to them.
        /// Where it has a way a hit clears the count as ever, so nothing changes in a fight it can come to, at any range.
        /// </summary>
        public static bool HitsRenew = Route.Flag("-hitsrenew");

        /// <summary>Struck and still standing: it knows where you are now.</summary>
        public void Wounded(Quarry q, float stunned)
        {
            q.beast.Flinch(); if (q.part < q.felt) { q.felt = q.part; Startle(q); } // Hunts says so of a miss too: nobody starts at that
            // Struck at from where it still cannot come: no wound given from there lasts, or a perch would pay after all.
            if (q.wary && last.HasValue && !CanReach(q, last.Value)) { LetBe(q, last.Value); return; }
            q.wary = false; q.provoked = true;
            // Already after them, or stunned on its way: its looks for a way go on in their own time, or quick blows would keep it from ever looking.
            if (HitsRenew || q.mode != Quarry.Mode.Chase && q.mode != Quarry.Mode.Recover) Fresh(q); else if (!q.barred) q.lost = 0f;
            if (stunned > 0f) { Breaks(q); q.stunned = true; q.mode = Quarry.Mode.Recover; q.timer = stunned; q.beast.Still(); }
            else if (q.mode == Quarry.Mode.Roam || q.mode == Quarry.Mode.Flee || q.mode == Quarry.Mode.Home) { q.mode = Quarry.Mode.Chase; q.timer = 0f; }
            else if (q.mode == Quarry.Mode.Chase) q.timer = Mathf.Min(q.timer, 0f);
        }

        /// <summary>Everything goes home and heals: you were driven off, or left.</summary>
        public void Calm() { foreach (var q in all) if (q.Alive && (q.Fights || q.part < 1f)) Homeward(q); }
        void Homeward(Quarry q) { Breaks(q); q.blows = 0; q.hastes = 1f; q.mode = Quarry.Mode.Home; q.timer = 0f; q.provoked = false; q.part = 1f; q.side = 0; q.road = null; q.roadAt = q.stuck = 0f; Fresh(q); q.beast.Still(); Healed?.Invoke(q); }

        // ------------------------------------------------------------ a moment of it

        /// <param name="you">Where you stand, or null when you are not there to be hunted: in a menu, in the air, or not let hunt here.</param>
        /// <summary>A page is open over the fight: what fights stands and waits, neither struck wide nor gone home.</summary>
        public bool held;
        Vector3? last; // where they last stood to be hunted
        public void Tick(float dt, Vector3? you, Vector3 eye)
        {
            if (you.HasValue) last = you;
            if (Time.time >= look)
            {
                look = Time.time + 0.2f; LookForWater(); // one at a time, so a whole ground never wakes in one frame
                int live = 0; foreach (var q in all) if (!q.breed.king && q.mode != Quarry.Mode.Dead) live++;
                if (under) Nests(eye); else for (int i = 0; i < due.Count && live < rules.herd; i++) if (Time.time >= due[i]) { if (Come(Pick(), ground.at, ground.room > 4f ? Mathf.Min(ground.room, rules.radius) : rules.radius, due[i] > 0f ? (Vector3?)eye : null) != null) due.RemoveAt(i); break; }
                if (lair != null && Time.time >= kingAt && !all.Exists(q => q.breed.king))
                { var k = breeds.Find(b => b.king); if (k != null) King(k, eye); }
            }
            for (int i = all.Count - 1; i >= 0; i--)
            {
                var q = all[i];
                if (q.mode == Quarry.Mode.Dead) { if (q.beast.Gone) { UnityEngine.Object.Destroy(q.beast.gameObject); all.RemoveAt(i); } continue; }
                if (held && (q.mode == Quarry.Mode.Chase || q.mode == Quarry.Mode.Wind || q.mode == Quarry.Mode.Recover))
                {
                    // Its blow waits where it was, drawn back, and is not begun again: opening a page at every blow would keep it from ever landing.
                    // What is left of it is long enough to be seen coming when the page shuts.
                    if (q.mode == Quarry.Mode.Wind) q.timer = Mathf.Max(q.timer, 0.3f);
                    q.beast.Travel(0f, false); continue;
                }
                One(q, dt, you);
            }
            if (!held) Apart(dt, you);
            if (!held) Follow(dt, you); else if (young != null && young.beast != null) young.beast.Travel(0f, false);
        }

        void One(Quarry q, float dt, Vector3? you)
        {
            float pace = q.breed.king ? KingPace : 1f, toYou = you.HasValue ? q.Edge(you.Value) + Bodies : 9999f; var yours = you ?? Vector3.zero;
            if (you.HasValue && Mathf.Abs(yours.y - q.At.y) > 6f + q.beast.tall) toYou = 9999f;
            bool hunts = !q.breed.shy || q.provoked; float leash = rules.radius + Beyond; q.timer -= dt; if (q.part > q.felt) q.felt = q.part;
            if (q.wary && you.HasValue) Reconsider(q, yours, toYou, dt);
            if (q.mode != Quarry.Mode.Roam && q.doing != Doing.Nothing) Rouse(q);
            if (q.thin && !q.runs && toYou > 1.4f) Body(q, true);
            switch (q.mode)
            {
                case Quarry.Mode.Roam:
                    if (hunts && !q.wary && toYou < rules.aggro && Flat(yours, q.home) < rules.radius + 12f) { q.mode = Quarry.Mode.Chase; Fresh(q); q.timer = Alert; q.beast.Alert(); break; }
                    if (!hunts && toYou < 7f) { q.mode = Quarry.Mode.Flee; break; }
                    if (you.HasValue && Minded(q, yours, toYou, dt)) break;
                    if (q.doing != Doing.Nothing && Lives(q, dt)) break;
                    if (q.timer > 0f) { q.beast.Travel(0f, q.feeds); break; }
                    // There, or no way there, or long enough about it.
                    if (Step(q, q.goal, Roam * pace * Amble(q.beast), dt) < 0.3f || q.timer < -GiveUp)
                    {
                        Vector3 at, up; if (Within(q.beast, q.home, q.breed.king ? Mathf.Min(6f, q.room) : q.room * 0.85f, out at, out up, Wet(q.breed, q.home))) q.goal = at;
                        Rest(q); Begins(q);
                    }
                    break;
                case Quarry.Mode.Flee:
                    if (toYou > 12f || q.provoked) { q.mode = q.provoked ? Quarry.Mode.Chase : Quarry.Mode.Roam; q.timer = 0f; q.goal = q.At; break; }
                    var off = q.At - yours; off.y = 0f; var to = q.At + off.normalized * 3f; var out_ = to - q.home; out_.y = 0f; float far = out_.magnitude, most = rules.radius + 6f;
                    if (far > most) to = q.home + out_ * (most / far); to.y = q.At.y;
                    Step(q, to, Flee, dt); break;
                case Quarry.Mode.Chase:
                    if (toYou > LoseSight || Flat(q.At, q.home) > leash) { Homeward(q); break; }
                    if (q.timer > 0f) { Face(q, yours, dt); break; }
                    if (you.HasValue && Draws(q, yours, toYou, dt)) break;
                    if (Step(q, yours, Chase * pace, dt) <= 0f) Face(q, yours, dt);
                    if (NoWay(q, yours, toYou, dt)) LetBe(q, yours);
                    break;
                case Quarry.Mode.Wind:
                    if (q.lane) Face(q, q.laneFrom + q.laneWay * 20f, dt); else q.beast.Travel(0f, false);
                    if (q.timer <= 0f) Falls(q, you);
                    break;
                case Quarry.Mode.Recover:
                    if (q.runs) { Runs(q, dt, you); break; }
                    Waits(q, dt, you, toYou);
                    if (q.timer <= 0f) { q.stunned = false; q.mode = Quarry.Mode.Chase; }
                    break;
                case Quarry.Mode.Home:
                    bool on = Homewards(q, Chase * pace, dt); float left = on ? Flat(q.At, q.home) : 0f, there = 3f + q.room * 0.4f;
                    if (on && q.road != null) q.timer = Mathf.Max(q.timer, -1f); // on a road that leads there: however long, it is not lost
                    if (left <= 0f && Flat(q.At, q.home) > there && q.timer >= -GiveUp)
                    {
                        // No way on from here. It waits; and once neither it nor its place can be seen, it is at its place.
                        Vector3 at, up; if (q.timer < -6f && !Seen(q.At, q.beast.tall) && !Seen(q.home, q.beast.tall) && Within(q.beast, q.home, Mathf.Min(3f, q.room), out at, out up, Wet(q.breed, q.home))) { q.beast.transform.position = at; left = 0f; }
                        else break;
                    }
                    if (left < there || q.timer < -GiveUp) { q.mode = Quarry.Mode.Roam; q.goal = q.At; q.timer = 1f; q.feeds = false; }
                    break;
            }
        }

        static float Amble(Beast b) { return b.way == Beast.Way.Grazes ? 0.6f : b.way == Beast.Way.Keeps ? 0.75f : 1f; }

        /// <summary>What it does between one walk and the next: a grazer feeds a long while, a hunter hardly stops, a watcher stands.</summary>
        static void Rest(Quarry q)
        {
            float r = UnityEngine.Random.value; q.feeds = false;
            switch (q.beast.way)
            {
                case Beast.Way.Grazes: q.timer = 5f + r * 9f; q.feeds = r > 0.2f; break;
                case Beast.Way.Keeps: q.timer = 6f + r * 10f; break;
                case Beast.Way.Swims: q.timer = 2f + r * 6f; break;
                default: q.timer = 1f + r * 3f; break;
            }
        }

        /// <summary>The nearest of them alive, by its side; `ahead` asks that it be roughly the way one faces.</summary>
        public Quarry Nearest(Vector3 p, float within, Vector3? ahead = null)
        {
            Quarry best = null; float most = within;
            foreach (var q in all)
            {
                if (!q.Alive || Mathf.Abs(q.At.y - p.y) > 3f + q.beast.tall) continue;
                float d = q.Edge(p);
                if (ahead.HasValue && d > 0.4f) { var to = q.At - p; to.y = 0f; if (Vector3.Dot(to.normalized, ahead.Value) < 0.1f) d += 2.5f; }
                if (d < most) { most = d; best = q; }
            }
            return best;
        }
    }
}
