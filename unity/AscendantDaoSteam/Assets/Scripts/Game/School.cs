// A small school out in the world, such as Willow Staff Hall: the people of it by the hour, out of doors and in its houses, and
// the few things of it that can be used. Where everybody is comes from the land's plan ("run", docs/world-plan/build), which the
// land's build puts on the Land; what they say, teach and ask is the engine's (src/steam/doorSchool.ts), under the kind "school".
//
// Out of doors they are drawn here, by the same rules as anybody with a name (Folk.Draw). In a house they are of its household
// (Household.cs), which asks here who that is. Nobody is ever in two places: whoever is still seen in one is not yet in the other.
using System.Collections.Generic;
using System.Globalization;
using AscendantDao.Crossplay;
using UnityEngine;

namespace AscendantDao.Game
{
    [DefaultExecutionOrder(-54)] // before Folk (-53), which asks who is near
    public sealed class School : MonoBehaviour
    {
        public static School Here { get; private set; }
        public SaveKeeper keeper;

        /// <summary>One part of somebody's day: out of doors at a place or along a way, or in a room.</summary>
        sealed class Turn { public float from, until, up, yaw, length; public string does = "", room = ""; public Vector3 at; public Vector3[] walk; }
        sealed class One { public string id, look; public readonly List<Turn> day = new List<Turn>(); public Turn now; public Folk.Person body; public float slip, next; }
        sealed class Thing { public string id, room, spot; public Vector3 at; public float reach; }

        /// <summary>A place something in hand sends you to. `reach`: how near is there; `leave`: how far is away again, 0 when it does not matter; `up`: how high over the ground the top of it is.</summary>
        public sealed class Mark { public string id; public Vector3 at; public float reach, leave, up; internal bool finds; internal float tried; }

        /// <summary>What the rooms of a school are for (art/blender/steamkit/schoolrooms.py). Nobody else's house has one.</summary>
        static readonly HashSet<string> Uses = new HashSet<string> { "school", "bookroom", "schoolKitchen", "bathhouse", "pupils" };
        public static bool Keeps(string use) { return use != null && Uses.Contains(use); }

        const float Talks = 2.7f, Nears = 420f, HouseWide = 7f;
        const int Solid = FollowCamera.Solid & ~(1 << 2);

        Rig rig; Walker walker; string land = "", school = ""; Vector3 middle;
        readonly List<One> people = new List<One>(); readonly List<Thing> things = new List<Thing>();
        readonly Dictionary<string, Vector3> rooms = new Dictionary<string, Vector3>(); readonly Dictionary<string, Doorway> doors = new Dictionary<string, Doorway>();
        readonly Dictionary<string, Mark> marks = new Dictionary<string, Mark>();

        /// <summary>For the checks.</summary>
        public string Land_ { get { return land; } }
        public IEnumerable<Mark> AllMarks { get { return marks.Values; } }

        void Awake() { Here = this; }
        void OnDestroy() { if (Here == this) Here = null; Empty(); }

        void Empty()
        {
            foreach (var p in people) if (p.body != null) Folk.Away(p.body);
            people.Clear(); things.Clear(); rooms.Clear(); doors.Clear(); marks.Clear(); school = "";
        }

        static float Flat(Vector3 a, Vector3 b) { a.y = b.y = 0f; return Vector3.Distance(a, b); }
        /// <summary>East and north, as the plans have them. Unity's x runs west here and its z south.</summary>
        static Vector3 EN(JsonValue v) { return new Vector3(-(float)v.Items[0].Number, 0f, -(float)v.Items[1].Number); }

        // ------------------------------------------------------------ the plan

        void Read(JsonValue v)
        {
            school = Hunts.S(v, "school"); foreach (string k in v["rooms"].Keys) rooms[k] = EN(v["rooms"][k]);
            foreach (var j in v["people"].Items)
            {
                var one = new One { id = Hunts.S(j, "id"), look = Hunts.S(j, "look") };
                foreach (var d in j["day"].Items)
                {
                    var t = new Turn { from = (float)d["hours"].Items[0].Number, until = (float)d["hours"].Items[1].Number, up = Hunts.F(d, "up"), yaw = Hunts.F(d, "facing") + 180f, does = Hunts.S(d, "does"), room = Hunts.S(d, "room") };
                    if (d.Has("at")) t.at = EN(d["at"]);
                    if (d.Has("walk"))
                    {
                        t.walk = d["walk"].Items.ConvertAll(EN).ToArray(); t.at = t.walk[0];
                        for (int i = 1; i < t.walk.Length; i++) t.length += Vector3.Distance(t.walk[i - 1], t.walk[i]);
                    }
                    one.day.Add(t);
                }
                people.Add(one);
            }
            foreach (string k in v["things"].Keys) { var j = v["things"][k]; things.Add(new Thing { id = k, at = j.Has("at") ? EN(j["at"]) : Vector3.zero, room = Hunts.S(j, "room"), spot = Hunts.S(j, "spot"), reach = Hunts.F(j, "reach") }); }
            foreach (string k in v["marks"].Keys) { var j = v["marks"][k]; marks[k] = new Mark { id = k, at = EN(j["at"]), reach = Hunts.F(j, "reach"), leave = Hunts.F(j, "leave"), up = Hunts.F(j, "up"), finds = j.Has("find") }; }
            middle = Vector3.zero; foreach (var at in rooms.Values) middle += at / Mathf.Max(1, rooms.Count);
        }

        // ------------------------------------------------------------ who is where

        /// <summary>The hour as the engine is told it: by halves, so that what is said of somebody is not asked anew all the time.</summary>
        public static string Hour { get { float h = DayClock.Now != null ? DayClock.Now.hour : 10f; return (Mathf.Floor(h * 2f) * 0.5f).ToString("0.#", CultureInfo.InvariantCulture); } }

        void Update()
        {
            if (rig == null) { rig = keeper.rig; walker = rig.walker; }
            var here = keeper.Living && keeper.Engine.Folk && keeper.Engine.Hands ? Land.Now : null; string id = here != null && !string.IsNullOrEmpty(here.school) ? here.id : "";
            if (id != land)
            {
                Empty(); land = id;
                if (id.Length > 0) try { Read(JsonValue.Parse(here.school)); } catch (System.Exception e) { Debug.LogError("[School] the plan of " + id + " cannot be read: " + e.Message); Empty(); }
            }
            if (people.Count == 0 || Folk.Here == null) return;
            var you = walker.transform.position; float h = keeper.clock.hour; bool far = Flat(you, middle) > Nears;
            foreach (var p in people)
            {
                p.now = null; foreach (var d in p.day) if (DayClock.Within(h, d.from, d.until)) { p.now = d; break; }
                if (p.body == null)
                {
                    if (far || p.now == null || p.now.room.Length > 0 || Indoors(p) != null) continue;
                    p.slip = 0f; p.next = Time.time + 2f + (p.id[0] & 7);
                    var t = p.now; p.body = new Folk.Person { kind = "school", id = p.id, look = p.look, at = t.at, yaw = t.yaw, level = t.up, rest = Clip(t.does), still = t.walk != null || Clip(t.does) != null, turn = t };
                }
                p.body.leaving = far || p.body.turn != p.now;
                if (p.body.leaving && p.body.rest == "Walk") p.body.rest = null; // the way is done, and they stand there until nobody looks
                if (!p.body.leaving && p.now.walk != null) Along(p, h, you);
                Folk.Here.Draw(p.body, you);
                if (p.body.go == null) { if (p.body.leaving) p.body = null; continue; }
                if (!p.body.leaving) Busy(p, you);
            }
        }

        /// <summary>The looping clip of what they do, or null for one who stands about and turns to whoever comes up.</summary>
        static string Clip(string does) { return does == "sits" ? "Sit" : does == "kneels" ? "Crouch" : null; }

        /// <summary>Now and then a stroke of the work they are at.</summary>
        void Busy(One p, Vector3 you)
        {
            string does = p.now.does, clip = does == "lifts" ? "Lift" : does == "works" ? "Use" : does == "drills" ? p.body.figure != null && p.body.figure.Has("SwordCut1") ? "SwordCut1" : "Use" : null;
            if (clip == null || p.body.figure == null || Time.time < p.next || p.body.figure.Busy || Flat(p.body.at, you) < 4f) return; // they leave off when somebody comes to talk
            p.body.figure.Once(clip, 0.25f); p.next = Time.time + (does == "drills" ? 2.1f : does == "lifts" ? 9f : 4.5f);
        }

        /// <summary>Along their way by the clock, so they are where they should be whenever you come. They wait while you stand with them.</summary>
        void Along(One p, float h, Vector3 you)
        {
            var t = p.now; float all = Mathf.Repeat(t.until - t.from, 24f), done = Mathf.Repeat(h - t.from, 24f) / all * t.length, pace = t.length / (all * Mathf.Max(0.01f, keeper.clock.HourSeconds));
            bool waits = p.body.go != null && Flat(p.body.at, you) < 2.4f && walker.Speed < 1f; if (waits) p.slip += Time.deltaTime * pace * keeper.clock.Rate;
            float s = Mathf.Clamp(done - p.slip, 0f, t.length); int i = 1; while (i < t.walk.Length - 1 && s > Vector3.Distance(t.walk[i - 1], t.walk[i])) { s -= Vector3.Distance(t.walk[i - 1], t.walk[i]); i++; }
            var a = t.walk[i - 1]; var b = t.walk[i]; var at = Vector3.MoveTowards(a, b, s); Vector3 on;
            if (p.body.go == null) { p.body.at = at; return; } // the ground is looked for when they are drawn
            at.y = p.body.go.transform.position.y; if (Level(at, 0f, out on)) at.y = on.y; p.body.at = at; p.body.go.transform.position = at;
            p.body.rest = waits ? null : "Walk"; var d = waits ? you - at : b - a; p.body.yaw = Mathf.Atan2(d.x, d.z) * Mathf.Rad2Deg;
            if (!waits && p.body.figure != null && !p.body.figure.Busy) p.body.figure.Loop("Walk", 0.35f, Mathf.Clamp(pace / 1.25f, 0.6f, 1.6f));
        }

        // ------------------------------------------------------------ the floor

        static readonly RaycastHit[] hits = new RaycastHit[16];

        /// <summary>
        /// The floor at a place of the plan, which has no heights: the ground there, or what stands `up` over it (the drill's terrace). A bench,
        /// a roof's edge and a branch are passed over. False while the ground there is not in yet.
        /// </summary>
        internal static bool Level(Vector3 want, float up, out Vector3 at)
        {
            at = want; var h = Here; if (h == null || h.rig == null) return false;
            float top = (h.rig.streamer != null ? h.rig.streamer.CoarseHeight(want.x, want.z) : h.walker.transform.position.y) + 25f, ground = float.NaN, best = float.NaN;
            int n = Physics.RaycastNonAlloc(new Vector3(want.x, top, want.z), Vector3.down, hits, 50f, Solid, QueryTriggerInteraction.Ignore);
            for (int i = 0; i < n; i++) if (hits[i].collider is TerrainCollider) ground = hits[i].point.y;
            if (float.IsNaN(ground)) return false;
            for (int i = 0; i < n; i++) if (hits[i].normal.y > 0.7f && Mathf.Abs(hits[i].point.y - ground - up) < 0.45f && (float.IsNaN(best) || Mathf.Abs(hits[i].point.y - ground - up) < Mathf.Abs(best - ground - up))) best = hits[i].point.y;
            if (float.IsNaN(best)) return false; // the terrace has not come with its tile yet
            at.y = best; return true;
        }

        // ------------------------------------------------------------ the houses

        /// <summary>The door of one of its rooms, while its tile is in.</summary>
        Doorway DoorOf(string room)
        {
            Doorway d; Vector3 at; if (doors.TryGetValue(room, out d) && d != null) return d;
            if (!rooms.TryGetValue(room, out at)) return null;
            foreach (var q in Doorway.All) if (Keeps(q.use) && Flat(q.transform.position, at) < HouseWide) return doors[room] = q;
            return null;
        }

        /// <summary>Which of its rooms the house at a place has, or null.</summary>
        internal static string RoomAt(Vector3 house)
        {
            if (Here == null) return null; string best = null; float most = HouseWide;
            foreach (var r in Here.rooms) { float d = Flat(r.Value, house); if (d < most) { most = d; best = r.Key; } }
            return best;
        }

        /// <summary>Everybody who is in a room at some hour, and what each looks like.</summary>
        internal static IEnumerable<KeyValuePair<string, string>> Of(string room)
        {
            if (Here == null || room == null) yield break;
            foreach (var p in Here.people) if (p.day.Exists(t => t.room == room)) yield return new KeyValuePair<string, string>(p.id, p.look);
        }

        /// <summary>What somebody does in a room now ("sits", "stands", "rests", "sleeps"), or null: they are not in it, or still to be seen outside.</summary>
        internal static string Does(string id, string room)
        {
            if (Here == null) return null; var p = Here.people.Find(q => q.id == id);
            return p == null || p.now == null || p.now.room != room || p.body != null && p.body.go != null ? null : p.now.does;
        }

        /// <summary>Their body in whichever house it is still in, or null.</summary>
        Transform Indoors(One p)
        {
            foreach (var t in p.day) { if (t.room.Length == 0) continue; var d = DoorOf(t.room); var body = d != null ? d.Lodger(p.id) : null; if (body != null) return body; }
            return null;
        }

        // ------------------------------------------------------------ what is near

        /// <summary>Whoever or whatever of the school is before you: its id for the engine, and whose body speaks. Somebody first, then a thing.</summary>
        internal static bool Beside(Vector3 you, out string id, out Folk.Person who, out Transform body)
        {
            id = null; who = null; body = null; var h = Here; if (h == null || h.people.Count == 0 || Flat(you, h.middle) > Nears) return false;
            string near = null; float best = Talks;
            foreach (var p in h.people)
            {
                if (p.now == null || p.now.does == "sleeps") continue;
                var at = p.now.room.Length > 0 ? h.Indoors(p) : p.body != null && !p.body.leaving && p.body.go != null ? p.body.go.transform : null; if (at == null) continue;
                float d = Flat(at.position, you); if (d >= best || Mathf.Abs(at.position.y - you.y) > 1.6f) continue;
                best = d; near = p.id; who = p.now.room.Length > 0 ? null : p.body; body = at;
            }
            if (near == null)
            {
                best = 1f;
                foreach (var t in h.things)
                {
                    if (t.id == "posts" && Errand.AtPosts) continue; // the key is for the posts themselves now
                    Vector3 at; if (!h.Stands(t, you.y, out at) || Mathf.Abs(at.y - you.y) > 1.6f) continue; float d = Flat(at, you) / t.reach; if (d < best) { best = d; near = t.id; }
                }
            }
            if (near == null) return false;
            id = h.school + "." + near + "@" + Hour; return true;
        }

        bool Stands(Thing t, float high, out Vector3 at)
        {
            at = t.at; at.y = high; if (t.room.Length == 0) return true;
            var d = DoorOf(t.room); if (d == null || d.Plan == null || !d.Occupied) return false;
            foreach (var q in d.Plan.places) if (q.act == "use" && q.look == t.spot) { at = d.transform.TransformPoint(q.at); return true; }
            return false;
        }

        // ------------------------------------------------------------ the marks

        /// <summary>The place of a mark of a task ("willowmere:willowStaffHall.week"), or null when it is not here.</summary>
        internal static Mark MarkOf(string task, string mark)
        {
            Mark m; if (Here == null || Here.land.Length == 0 || !task.StartsWith(Here.land + ":" + Here.school + ".", System.StringComparison.Ordinal)) return null;
            if (!Here.marks.TryGetValue(mark, out m)) return null;
            if (m.finds && Flat(m.at, Here.walker.transform.position) < 60f) Bank(m);
            return m;
        }

        /// <summary>The nearest water to where the plan has it. The plan is drawn on paper, and the stream runs where the land's build put it.</summary>
        static void Bank(Mark m)
        {
            if (Time.time < m.tried) return; m.tried = Time.time + 3f;
            for (int ring = 0; ring <= 16; ring++)
                for (int k = 0; k < (ring == 0 ? 1 : 16); k++)
                {
                    float a = k * Mathf.PI / 8f; var p = m.at + new Vector3(Mathf.Sin(a), 0, Mathf.Cos(a)) * ring; Vector3 on; bool hot;
                    if (!Level(p, 0f, out on) || Waters.Over(on, out hot) - on.y < 0.05f || hot) continue;
                    m.at = on; m.finds = false; return;
                }
        }
    }
}
