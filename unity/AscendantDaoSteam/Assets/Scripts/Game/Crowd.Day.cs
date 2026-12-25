// What the people of a town do besides their work: each has a day of their own (Core/DayPlan.cs), and by it goes home to eat, has a
// day off, and of an evening goes out to sit or talk where somebody sat by day who is home by then. So nobody stands in a place that the
// world builder has not tried. They go there by the ways everybody walks already (Core/WayNet.cs), out at their own door and
// in at it again; and whoever was given no way home is found one to the nearest door.
//
// How much is done for each is Core/Care.cs: the nearest every frame, the drawn ones farther off eight times a second, and the
// rest have a place by the clock, so that whoever comes back finds them where the hour says.
//
// Compiled, and its sums tested, outside Unity; not seen there yet. What to look at: docs/world-plan/improve/PEOPLE.md.
using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class Crowd
    {
        // What the engine tells of the towns (TownNews.cs): a festival today; an enemy before this land's settlement, or in it.
        bool feast, struck; int toldDay = -1; string[] town;
        /// <summary>"land/town", the town or village somebody lives in: by their door, or where they stand.</summary>
        string Town(int i) { if (town == null) town = new string[people.Length]; if (string.IsNullOrEmpty(town[i])) { var p = people[i]; town[i] = TownNews.TownOf(p.home.Length > 0 ? p.home[p.home.Length - 1] : p.path[0]); } return town[i]; }
        /// <summary>Kept behind their door by an enemy: whoever has one while it stands before the town, and once the town has fallen the stallkeepers too.</summary>
        bool Besieged(int i) { return struck && (Shelters(i) || people[i].act == Act.Keep && people[i].home.Length > 1 && TownNews.Fallen) && TownNews.Under(Town(i)); }
        /// <summary>Others who go in at a door of this land (School.Home.cs): it opens for them as well.</summary>
        internal readonly HashSet<Transform> callers = new HashSet<Transform>();

        sealed class Outing { public readonly List<Vector3> way = new List<Vector3>(96); public int post = -1; public bool laid; }

        const float Farthest = 110f, Longest = 220f; // metres to a place, straight and on foot
        readonly Stack<Outing> spare = new Stack<Outing>();
        Outing[] outing; int[] guest;       // where each is out to; who has each one's place while they are away, or -1
        DayTurn[] turns; byte[] many; int[] made; // everybody's day, and which day it is
        Trade[] trade; float[] round, rested; byte[] tries; bool[] near, homeless; int[] stands;
        int today, dayKey = 1, share, routes; float hourWas = -1f, walked; SectRule rule = SectDay.Rule(""); int[] duties; Vector3 meWas; bool afresh, laying;
        Task<WayNet> building; WayNet net; readonly List<int> steps = new List<int>(256); readonly List<Vector3> found = new List<Vector3>(256);

        /// <summary>What they do at this hour by their own day, whatever the weather.</summary>
        public Does Does(int i) { if (turns == null) return Game.Does.Home; Planned(i); return DayPlan.At(turns, i * DayPlan.Most, many[i], Hour); }
        public Trade TradeOf(int i) { return DayPlan.TradeOf(looks[people[i].look].name, people[i].act == Act.Keep); }
        /// <summary>Another number for each new day, and for a festival; and whether there is one.</summary>
        public int Today { get { return dayKey; } }
        /// <summary>What the sect of this land asks of its disciples (Household.cs, for those of its halls).</summary>
        public SectRule Rule { get { return rule; } }
        public bool Feasts { get { return feast; } }
        /// <summary>What they are doing where they stand now: somebody out for the evening on another's bench sits, whatever their work is.</summary>
        public Act Acting(int i) { return way[i].stage == Stage.Visit ? people[outing[i].post].act : people[i].act; }
        /// <summary>How many are out at a place that is not their own, or on the way (the check asks).</summary>
        public int Visiting { get { int n = 0; foreach (var w in way) if (Out(w.stage)) n++; return n; } }

        static bool Out(Stage s) { return s == Stage.Trip || s == Stage.Visit || s == Stage.Return; }
        bool AtPlace(int i) { return way[i].stage == Stage.Work || way[i].stage == Stage.Visit; }
        Vector3 Spot(int i) { return people[way[i].stage == Stage.Visit ? outing[i].post : PostOf(i)].path[0]; }
        float Faces(int i) { return people[way[i].stage == Stage.Visit ? outing[i].post : PostOf(i)].yaw; }
        bool Child(int i) { return trade[i] == Trade.Child; }

        /// <summary>Whoever stands where the one they are talking to belongs, or -1.</summary>
        int Partner(int i)
        {
            int m = people[way[i].stage == Stage.Visit ? outing[i].post : i].with; if (m < 0 || Rounds(people[m])) return -1;
            if (way[m].stage == Stage.Work) return m; int g = guest[m]; return g >= 0 && g != i && way[g].stage == Stage.Visit ? g : -1;
        }

        void Days()
        {
            int n = people.Length; outing = new Outing[n]; guest = new int[n]; turns = new DayTurn[n * DayPlan.Most]; many = new byte[n]; made = new int[n]; trade = new Trade[n]; round = new float[n]; rested = new float[n]; tries = new byte[n]; near = new bool[n]; homeless = new bool[n];
            foreach (var l in Land.All) if (l.crowd == this) rule = SectDay.Rule(SectDay.Of(l.id));
            var places = new List<int>(); var works = new List<int>(); int own = 0;
            for (int i = 0; i < n; i++)
            {
                var p = people[i]; guest[i] = -1; trade[i] = DayPlan.TradeOf(looks[p.look].name, p.act == Act.Keep); if (refuge[i] >= 0) continue; own = i + 1;
                if (Rounds(p)) for (int k = 0; k < p.path.Length; k++) round[i] += Vector3.Distance(p.path[k], p.path[(k + 1) % p.path.Length]);
                else if (p.act == Act.Chat || p.act == Act.Wait || p.act == Act.Sit || p.act == Act.SitTalk) if (p.from != p.until && !Child(i)) places.Add(i);
                if (p.path.Length == 1 && p.from != p.until && (OfTheSect(i) && (p.act == Act.Drill || p.act == Act.Meditate || p.act >= Act.Crouch && p.act <= Act.Lift || p.act == Act.Keep) || Posts.Household(p.post))) works.Add(i);
            }
            stands = places.ToArray(); duties = works.ToArray(); afresh = true; Calendar();
            // The ways, on another thread: a big town has tens of thousands of points.
            var paths = new Vector3[own][]; var homes = new Vector3[own][]; for (int i = 0; i < own; i++) { paths[i] = people[i].path; homes[i] = people[i].home; }
            building = Task.Run(() => Weave(paths, homes));
        }

        static WayNet Weave(Vector3[][] paths, Vector3[][] homes)
        {
            var o = new WayNet();
            foreach (var way in paths) { if (way.Length < 2) continue; o.Begin(); foreach (var p in way) o.Point(p.x, p.y, p.z); o.Point(way[0].x, way[0].y, way[0].z); }
            foreach (var way in homes)
            {
                if (way.Length < 2) continue; o.Begin(); var door = way[way.Length - 1]; // but not in at the door: one house is no way to another
                for (int k = 0; k < way.Length; k++) { float x = way[k].x - door.x, z = way[k].z - door.z; if (k > 0 && x * x + z * z < 9f) break; o.Point(way[k].x, way[k].y, way[k].z); }
            }
            o.Join(); return o;
        }

        // ------------------------------------------------------------------ the day

        void Calendar()
        {
            bool told = !Game.Bench.Active && TownNews.Land.Length > 0; feast = told && TownNews.Feast.Length > 0; toldDay = told ? TownNews.Day : -1; struck = told && (TownNews.Siege || TownNews.Fallen);
            float h = Hour; if (hourWas >= 0f && h < hourWas - 12f) today++; hourWas = h;
            dayKey = 1 + (Game.Bench.Active ? 0 : 2 + 2 * (toldDay >= 0 ? toldDay : today)) + (feast ? 1 : 0);
        }

        /// <summary>A new day begins for each when they are next at home: nobody's plan changes under them at midnight.</summary>
        void Planned(int i)
        {
            if (made[i] == dayKey || made[i] != 0 && way[i].stage != Stage.Home) return; made[i] = dayKey; var p = people[i]; uint seed = Seed(i);
            // Whoever works with their hands has a day off and goes home at noon. Counters, watches and practice are kept, and for the others being out is no work.
            bool labour = refuge[i] < 0 && p.home.Length > 1 && p.path.Length <= 150 && p.with < 0 && (p.act == Act.Crouch || p.act == Act.Lift || p.act == Act.Walk && !p.browses); int day = Game.Bench.Active ? -1 : toldDay >= 0 ? toldDay : today;
            bool sect = trade[i] == Trade.Disciple, rounds = sect && Rounds(p) && !Game.Bench.Active; var asks = sect ? rule : default(SectRule); if (rounds) asks.rounds = 0.8f; // those who walk about the sect go on doing so for nearly half of their time
            var kind = feast ? DayKind.Festival : labour && DayPlan.RestsOn(seed, day, trade[i], false) ? DayKind.Rest : DayKind.Ordinary;
            many[i] = (byte)DayPlan.Make(new DayOf { trade = trade[i], seed = seed, from = p.from, until = p.until, keeps = !labour, plain = !rounds, rule = asks, counts = p.act == Act.Drill || p.act == Act.Spar ? Game.Does.Train : p.act == Act.Meditate ? Game.Does.Sit : p.act == Act.Keep || p.act == Act.Crouch || p.act == Act.Lift ? Game.Does.Chores : Game.Does.Work, lunches = labour && lead[i] < 0.75f, cooks = p.home.Length > 1 && !Child(i) && DayPlan.Dice(seed, 41) < 0.4f }, kind, turns, i * DayPlan.Most);
        }
        static uint Seed(int i) { return unchecked((uint)(i + 1) * 2654435761u); }
        bool Works(int i, float hour) { return DayPlan.At(turns, i * DayPlan.Most, many[i], hour) == Game.Does.Work; }

        /// <summary>By their day, and with nothing against it, they would be out among people now.</summary>
        bool Goes(int i)
        {
            if (refuge[i] >= 0 || people[i].home.Length < 2 || people[i].path.Length > 150 || Child(i) || Frightened(i) || struck && TownNews.Under(Town(i))) return false;
            var does = Does(i); if (!DayPlan.Abroad(does) && !SectDay.Duty(does) || does == Game.Does.Study || Wet(i)) return false; return outing[i] == null || Suits(i, outing[i].post, does);
        }
        bool OfTheSect(int i) { return trade[i] == Trade.Disciple || trade[i] == Trade.Elder; }
        /// <summary>Whether somebody's place is one for what another has to do now. A disciple practises where a class does, if they have a sword or a staff in hand, sits where others
        /// meditate, and helps at the furnaces and in the yards; reading is for indoors. Townspeople go to the well, the garden and the quern.</summary>
        bool Suits(int i, int k, Does does)
        {
            var act = people[k].act; string look = looks[people[i].look].name; bool sect = trade[i] == Trade.Disciple, armed = look.StartsWith("drill", StringComparison.Ordinal) || look.StartsWith("staff", StringComparison.Ordinal);
            switch (does)
            {
                case Game.Does.Train: return armed && act == Act.Drill && OfTheSect(k);
                case Game.Does.Chores: if (act != Act.Keep && act != Act.Crouch && act != Act.Lift || armed || !Can(i, act == Act.Crouch ? "Crouch" : act == Act.Lift ? "Lift" : "Use")) return false; return sect ? OfTheSect(k) : !OfTheSect(k) && Posts.Household(people[k].post);
                case Game.Does.Study: return false;
                case Game.Does.Sit: if (act == Act.Meditate) return sect && !armed && OfTheSect(k) && Can(i, "Meditate"); break;
            }
            return act == Act.Chat || act == Act.Wait || act == Act.Sit || act == Act.SitTalk;
        }
        /// <summary>Whether their figure has a movement.</summary>
        bool Can(int i, string clip)
        {
            var key = people[i].look + clip; bool yes; if (can.TryGetValue(key, out yes)) return yes; var f = looks[people[i].look].prefab != null ? looks[people[i].look].prefab.GetComponentInChildren<Figure>(true) : null;
            if (f != null && f.clips != null) foreach (var c in f.clips) yes |= c != null && c.name == clip; return can[key] = yes;
        }
        readonly Dictionary<string, bool> can = new Dictionary<string, bool>();
        /// <summary>What they stand at where they are now.</summary>
        PostKind Posted(int i) { return people[way[i].stage == Stage.Visit ? outing[i].post : i].post; }
        bool Wet(int i) { return Weather.Here != null && Weather.Here.Soaking > 0.25f + 0.3f * Chance(i, 811); }

        // ------------------------------------------------------------------ a place to go to

        bool Vacant(int k)
        {
            var s = way[k].stage; if (guest[k] >= 0 || s == Stage.Work || s == Stage.Out) return false; Planned(k); float h = Hour; return !Works(k, h) && !Works(k, h + 0.5f) && !Works(k, h + 1f);
        }

        /// <summary>A place nobody has just now, not far from their door: rather by somebody who sits there already. -1: none, they stay at home.</summary>
        int Choose(int i)
        {
            var home = people[i].home; var door = home[home.Length - 1]; bool young = looks[people[i].look].name.StartsWith("youth", StringComparison.Ordinal); int best = -1; float least = float.MaxValue; var does = Does(i); bool duty = does == Game.Does.Train || does == Game.Does.Chores || does == Game.Does.Sit && trade[i] == Trade.Disciple;
            foreach (int k in duty ? duties : stands)
            {
                if (k == i || guest[k] >= 0 || !Suits(i, k, does)) continue; var p = people[k]; if (young && (p.act == Act.Sit || p.act == Act.SitTalk)) continue; // the young have no way of sitting down yet
                var d = p.path[0] - door; if (Mathf.Abs(d.y) > 12f) continue; d.y = 0f; float m = d.sqrMagnitude; if (m > Farthest * Farthest) continue;
                m = (Mathf.Sqrt(m) + 8f) * (0.5f + Chance(i, k * 13 + tries[i] * 7)); if (p.with >= 0 && (guest[p.with] >= 0 || way[p.with].stage == Stage.Work)) m *= 0.35f;
                if (m < least && Vacant(k)) { least = m; best = k; }
            }
            return best;
        }

        void Take(int i, int post) { var o = spare.Count > 0 ? spare.Pop() : new Outing(); o.post = post; o.laid = false; o.way.Clear(); outing[i] = o; guest[post] = i; }
        void Drop(int i) { var o = outing[i]; if (o == null) return; if (guest[o.post] == i) guest[o.post] = -1; outing[i] = null; spare.Push(o); }
        void Stay(int i) { Drop(i); way[i] = new Way { stage = Stage.Home }; }

        /// <summary>At home, and near enough to be met: finds a place and the way there, one way in a look round. They set out when that is known.</summary>
        void Plan(int i)
        {
            if (!Goes(i)) { if (outing[i] != null) Drop(i); tries[i] = 0; return; }
            if (outing[i] != null && outing[i].laid || Time.time < rested[i] || tries[i] > 4 || net == null || routes > 0) return;
            if (outing[i] == null) { int k = Choose(i); if (k < 0) { rested[i] = Time.time + 20f; return; } Take(i, k); }
            LayWay(i);
        }

        /// <summary>The way from their door to where they are bound for, or are. False: not yet, or none, and then they have no place any more unless they are at it.</summary>
        bool LayWay(int i)
        {
            if (net == null || routes > 0) return false; routes++; var o = outing[i]; var home = people[i].home; var post = At(o); int to = net.Near(post.x, post.y, post.z, 1.2f), last = home.Length - 1, h = last, from = -1;
            for (; h >= 0; h--) { from = net.Near(home[h].x, home[h].y, home[h].z, 0.3f); if (from >= 0) break; }
            bool wait = false; if (from >= 0 && to >= 0 && Walkable(from, to, out wait))
            {
                o.way.Clear(); for (int k = last; k >= h; k--) o.way.Add(home[k]); for (int k = 1; k < steps.Count; k++) o.way.Add(new Vector3(net.X(steps[k]), net.Y(steps[k]), net.Z(steps[k]))); o.way.Add(post);
                float m = 0f; for (int k = 1; k < o.way.Count; k++) m += Vector3.Distance(o.way[k - 1], o.way[k]); if (m < Longest) { o.laid = true; return true; }
            }
            else if (from >= 0 && to >= 0 && wait) { rested[i] = Time.time + 0.5f; return false; }
            tries[i]++; rested[i] = Time.time + 4f * tries[i]; if (way[i].stage == Stage.Home) Drop(i); return false;
        }
        Vector3 At(Outing o) { return people[o.post].path[0]; }

        /// <summary>A way through the net into `steps`. Where it has a step nobody ever took, the ground there is looked at first; `wait`: something stood there and another is looked for next time, or the ground is not in yet.</summary>
        bool Walkable(int from, int to, out bool wait)
        {
            wait = false; if (!net.Route(from, to, steps)) return false; var world = TileStreamer.World;
            for (int k = 1; k < steps.Count; k++)
            {
                int a = steps[k - 1], b = steps[k]; if (!net.Asks(a, b)) continue; var p = new Vector3(net.X(a), net.Y(a), net.Z(a)); var q = new Vector3(net.X(b), net.Y(b), net.Z(b));
                if (world != null && !world.ReadyRound(p, 4f)) { wait = true; return false; } var d = q - p; float m = d.magnitude; Vector3 mid;
                bool open = m < 0.05f || !Physics.CapsuleCast(p + Vector3.up * 0.6f, p + Vector3.up * 1.5f, 0.28f, d / m, m, Ways, QueryTriggerInteraction.Ignore) && Ground((p + q) * 0.5f, 0.35f, out mid) && !Physics.CheckCapsule(mid + Vector3.up * 0.6f, mid + Vector3.up * 1.5f, 0.25f, Ways, QueryTriggerInteraction.Ignore);
                if (open) net.Trust(a, b); else { net.Cut(a, b); wait = true; return false; }
            }
            return true;
        }

        /// <summary>
        /// The way on foot from a place in the town to the inside of the nearest door, for whoever has none told: into `into`, its first point where they
        /// stand. False: not known yet (ask again in a second), or there is none. One such question is answered in a look round.
        /// </summary>
        public bool WayHome(Vector3 from, List<Vector3> into)
        {
            into.Clear(); if (net == null || routes > 0) return false; int start = net.Near(from.x, from.y, from.z, 1.7f); if (start < 0) return false; int best = -1; float least = 70f * 70f;
            for (int i = 0; i < people.Length; i++) { var home = people[i].home; if (home.Length < 2 || refuge[i] >= 0) continue; var d = home[home.Length - 1] - from; if (Mathf.Abs(d.y) > 10f) continue; d.y = 0f; if (d.sqrMagnitude < least) { least = d.sqrMagnitude; best = i; } }
            if (best < 0) return false; routes++; var door = people[best].home; int to = -1, h = door.Length - 1; for (; h >= 0; h--) { to = net.Near(door[h].x, door[h].y, door[h].z, 0.3f); if (to >= 0) break; }
            bool wait; if (to < 0 || !Walkable(start, to, out wait)) return false;
            into.Add(from); foreach (int s in steps) into.Add(new Vector3(net.X(s), net.Y(s), net.Z(s))); for (int k = h + 1; k < door.Length; k++) into.Add(door[k]); return true;
        }

        /// <summary>Somebody with hours and no home (those added after the land was built): the nearest door is theirs from now on.</summary>
        void House(int i)
        {
            if (homeless[i] || people[i].home.Length > 0 || refuge[i] >= 0 || people[i].from == people[i].until || people[i].path.Length > 150 || net == null || routes > 0 || Time.time < rested[i]) return;
            rested[i] = Time.time + 1f; bool got = WayHome(people[i].path[0], found);
            if (!got) { if (++tries[i] > 6) { homeless[i] = true; tries[i] = 0; } return; }
            tries[i] = 0; people[i].home = found.ToArray(); Led(i);
        }

        void Led(int i) { var p = people[i]; float m = 0; for (int k = 1; k < p.home.Length; k++) m += Vector3.Distance(p.home[k - 1], p.home[k]); lead[i] = m / Pace(p, Stage.Out) / (clock != null ? clock.HourSeconds : 60f); }

        // ------------------------------------------------------------------ by the clock

        /// <summary>Near enough to be followed step by step: where they are, or the door they come out of.</summary>
        bool Close(int i)
        {
            float r = near[i] ? Care.Lose : Care.Follow; if ((Place(i) - me).sqrMagnitude < r * r) return true;
            if (way[i].stage != Stage.Home) return false; var home = people[i].home; return home.Length > 1 && (home[home.Length - 1] - me).sqrMagnitude < r * r;
        }

        /// <summary>Somebody nobody follows: where the hour has them.</summary>
        void ByClock(int i)
        {
            Planned(i); var p = people[i]; int at = i * DayPlan.Most; if (Frightened(i) || Besieged(i) || RainedOff(i)) { Stay(i); return; }
            float h = Hour, through; var part = Care.Where(DayPlan.Till(turns, at, many[i], h, Game.Does.Work), DayPlan.Since(turns, at, many[i], h, Game.Does.Work), p.home.Length > 1 ? lead[i] : 0f, out through);
            if (part == Care.Part.Home)
            {
                if (!Goes(i)) { Stay(i); return; } if (way[i].stage == Stage.Visit) return; Drop(i); int k = Choose(i); if (k < 0) { Stay(i); return; }
                Take(i, k); way[i] = new Way { stage = Stage.Visit }; return;
            }
            Drop(i); if (part == Care.Part.Work) { Settle(i); if (Rounds(p) && !Journey(p)) way[i].leg = Care.Round(p.phase, walked, Pace(p, Stage.Work) * 0.85f, round[i], p.path.Length); return; }
            way[i] = new Way { stage = part == Care.Part.Out ? Stage.Out : Stage.Back }; bool ended; float gone = through * lead[i] * Pace(p, Stage.Out) * (clock != null ? clock.HourSeconds : 60f); Advance(i, gone, out ended); if (ended) Arrive(i);
        }
        static bool Journey(Person p) { return p.from != p.until && p.path.Length > 150; }

        /// <summary>At each look round, before anybody is seen to.</summary>
        void Dawn(float since)
        {
            Calendar(); walked += since; routes = 0; share = (share + 1) % Care.Shares;
            if (building != null && building.IsCompleted) { if (building.Status == TaskStatus.RanToCompletion) { net = building.Result; Debug.Log("[Crowd] the ways of " + people.Length + " people: " + net.Nodes + " points, " + net.Links + " steps, " + stands.Length + " places to go to of an evening"); } else Debug.LogWarning("Crowd: no net of ways, nobody goes out of an evening. " + building.Exception); building = null; }
            if (Flat(me - meWas) > Care.Jump) afresh = true;
        }
    }
}
