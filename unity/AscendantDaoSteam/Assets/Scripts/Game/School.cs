// The places out in the world that have people of their own: a small school, such as Willow Staff Hall, and every new place that is
// switched on (docs/world-plan/night/UNITY.md): who of them is where by the hour, out of doors and in the houses, and the things
// of theirs that can be used. Where everybody is comes from the land's plan ("run", docs/world-plan/build, and
// shared/world/spots), which the land's build puts on the Land; what they say, teach and ask is the engine's, under the kind
// "school" (src/steam/doorSchool.ts) or "spot" (src/steam/doorSpot.ts).
//
// Out of doors they are drawn here, by the same rules as anybody with a name (Folk.Draw). In a house they are of its household
// (Household.cs), which asks here who that is. Nobody is ever in two places: whoever is still seen in one is not yet in the other.
//
// A land may have thirty such places. Only those near the cultivator are awake; a plan is read when its place is first come near,
// or when something in hand is done there, and is kept from then on.
using System.Collections.Generic;
using System.Globalization;
using AscendantDao.Crossplay;
using UnityEngine;

namespace AscendantDao.Game
{
    [DefaultExecutionOrder(-54)] // before Folk (-53), which asks who is near
    public sealed partial class School : MonoBehaviour
    {
        public static School Here { get; private set; }
        public SaveKeeper keeper;

        /// <summary>One part of somebody's day: out of doors at a place or along a way, or in a room. `sees`: how far a watcher sees, metres, and `wide` how wide, degrees.</summary>
        internal sealed class Turn { public float from, until, up, yaw, length, sees, wide; public string does = "", room = "", inside = ""; public Vector3 at; public Vector3[] walk; public bool lamp;
            /// <summary>Only after a lasting change has come true, or only until then. Of a beast (School.Beasts.cs): `looks`, how far to the right of its nose the middle of its sight lies; `pace`, to and fro on its way, metres a second; `doors`, where it lies in turn, each `stays` hours, coming from `behind` metres within.</summary>
            public string after = "", before = ""; public float looks, pace, stays, behind; public Vector3[] doors; public float[] faces; }
        /// <summary>`absent`: not here today, as far as the engine has said (only at the new places: a school's people are always there).</summary>
        internal sealed class One { public string id, look, lore = ""; /* one of the small orders, whose words are not the place's but their own (src/steam/doorLore.ts): "order.reed" */ public readonly List<string> offers = new List<string>(); /* errands of theirs that are not called after them */ public readonly List<Turn> day = new List<Turn>(); public Turn now; public Folk.Person body; public float slip, next; public bool absent; public GameObject lit; /* nobody in particular, in an inside: where they stand there */ public string spot = ""; /* one of a crowd that has come for the day (School.Beasts.cs) */ public bool guest, stood; public int tries; }
        /// <summary>`shut`: nothing is to be seen of it yet. `yaw`: the way one faces who sits down there.</summary>
        internal sealed class Thing { public string id, room, spot, lore = "", inside = "", after = "", before = ""; public Vector3 at; public float reach, up, yaw; public bool shut, found; }
        /// <summary>A room of a place, by the house it is in.</summary>
        internal sealed class Room { public string id; public Vector3 at; public Place of; internal Doorway door; internal float tried; }

        /// <summary>
        /// A place something in hand sends you to. `reach`: how near is there; `leave`: how far is away again, 0 when it does not matter; `up`: how high over
        /// the ground the top of it is. At the new places also: `ring`, a hoop to go through; `wrong`, the word for having taken this one, which is none of the
        /// right ones; `zone`, wrong as soon as it is come to; `wait`, the hour one can sleep or sit until here, or -1, and `waits` until when it can be done then.
        /// </summary>
        public sealed class Mark { public string id; public Vector3 at; public float reach, leave, up, wait = -1f, waits = -1f, yaw = float.NaN; public string wrong = ""; public bool ring, zone; /* one that fell is set down here again */ public bool flag; /* how much of one's strength the way to here takes, 0 to 1 */ public float heavy; internal bool finds, floor, within; internal float tried; /* the new place whose inside it is in (School.Inside.cs), or "" */ internal string inside = ""; }

        /// <summary>One place with people of its own.</summary>
        public sealed class Place
        {
            /// <summary>"school" or "spot"; its name to the engine; how the ids of its tasks begin.</summary>
            public string kind = "", name = "", task = ""; public bool Spot { get { return kind == "spot"; } }
            /// <summary>Its middle, and how near is near enough for its people to be about.</summary>
            public Vector3 middle, at; public float nears = Nears, wide, reach;
            /// <summary>Where one finds oneself after being seen or going astray there, by the word for it ("" for any); empty: where one stands.</summary>
            internal readonly Dictionary<string, Vector3> outs = new Dictionary<string, Vector3>();
            /* "did:pole10": which marks were done here, until one has gone away or does them anew */ internal readonly HashSet<string> did = new HashSet<string>(); internal string run; internal bool awake; internal JsonValue told; internal readonly HashSet<string> there = new HashSet<string>(), gone = new HashSet<string>();
            internal readonly List<One> people = new List<One>(); internal readonly List<Thing> things = new List<Thing>(); internal readonly List<Room> rooms = new List<Room>(); internal readonly List<Wild> wilds = new List<Wild>(); internal readonly List<Post> posts = new List<Post>(); internal readonly List<Drift> drifts = new List<Drift>(); internal readonly List<Own> skies = new List<Own>(); internal readonly List<Moting> motes = new List<Moting>(); internal readonly List<Pool> pools = new List<Pool>(); internal readonly List<Stirred> stirs = new List<Stirred>(); internal readonly List<Voice> voices = new List<Voice>(); /* by whom or what somebody, something or a mark of it stands */ internal readonly Dictionary<string, string> by = new Dictionary<string, string>();
            internal readonly Dictionary<string, Mark> marks = new Dictionary<string, Mark>(); internal readonly List<Ride> rides = new List<Ride>();
            /// <summary>Of a place that moves (School.Roams.cs): which stop it is set up at, which it should be at, and what its plan has of them.</summary>
            internal string stop = "", want = "", text; internal Vector3 pivot, laidMiddle, laidAt; internal readonly Dictionary<string, Stop> stops = new Dictionary<string, Stop>(); internal readonly List<Rig.Footing> ways = new List<Rig.Footing>();
            /// <summary>What the layout has to say of beds, animals and finished orders (Kept.cs), and the engine's last word on who is here.</summary>
            internal readonly Dictionary<string, JsonValue> kept = new Dictionary<string, JsonValue>(); internal JsonValue last;
            public IEnumerable<Mark> Marks { get { return marks.Values; } }
        }

        /// <summary>What the rooms of a school are for (art/blender/steamkit/schoolrooms.py). Nobody else's house has one.</summary>
        static readonly HashSet<string> Uses = new HashSet<string> { "school", "bookroom", "schoolKitchen", "bathhouse", "pupils" };
        public static bool Keeps(string use) { return use != null && Uses.Contains(use); }

        const float Talks = 2.7f, Nears = 420f, HouseWide = 7f;
        const int Solid = FollowCamera.Solid & ~(1 << 2);

        Rig rig; Walker walker; string land = "";
        static readonly List<Place> none = new List<Place>(); List<Place> places = none;
        /// <summary>Every land's places once they have been told of, so that coming back costs nothing, and a house whose people were at home still knows them.</summary>
        readonly Dictionary<string, List<Place>> kept = new Dictionary<string, List<Place>>();

        /// <summary>For the checks.</summary>
        public string Land_ { get { return land; } }
        public IReadOnlyList<Place> Places { get { return places; } }
        /// <summary>The same for what looks through them every picture.</summary>
        internal List<Place> All { get { return places; } }
        public IEnumerable<Mark> AllMarks { get { foreach (var p in places) { Open(p); foreach (var m in p.marks.Values) yield return m; } } }

        void Awake() { Here = this; gameObject.AddComponent<Kept>(); }
        void OnDestroy() { if (Here == this) Here = null; Rest(); }

        /// <summary>Out of the land: whoever was drawn goes, and what is known of the places stays.</summary>
        void Rest()
        {
            foreach (var p in places) { foreach (var q in p.people) { if (q.body != null) Folk.Away(q.body); q.body = null; q.now = null; } foreach (var w in p.wilds) Gone(w); Clear(p); Unshow(p); foreach (var o in p.voices) Hush(o); p.awake = false; } seer = null; heed = 0f;
            places = none;
        }

        static float Flat(Vector3 a, Vector3 b) { a.y = b.y = 0f; return Vector3.Distance(a, b); }
        /// <summary>East and north, as the plans have them. Unity's x runs west here and its z south.</summary>
        static Vector3 EN(JsonValue v) { return new Vector3(-(float)v.Items[0].Number, 0f, -(float)v.Items[1].Number); }

        // ------------------------------------------------------------ the plan

        /// <summary>The places of a land, not yet read: only where they are.</summary>
        List<Place> Of(Land l)
        {
            List<Place> all; if (kept.TryGetValue(l.id, out all)) return all; all = new List<Place>();
            if (l.school.Length > 0) { var p = new Place { run = l.school, kind = "school" }; all.Add(p); Open(p); }
            foreach (var s in l.spots) all.Add(new Place { run = s.run, kind = "spot", name = s.id, task = s.id + ".", middle = s.at, nears = s.nears, wide = s.wide, at = s.reach > 0f ? s.stands : s.at, reach = s.reach });
            return kept[l.id] = all;
        }

        /// <summary>Its plan, read once. One that cannot be read has nobody in it, and says so.</summary>
        static void Open(Place p)
        {
            if (p.run == null) return; var run = p.run; p.run = null;
            try { var v = JsonValue.Parse(run); Read(p, v); Roaming(p, v, run); }
            catch (System.Exception e) { Debug.LogError("[School] the plan of " + (p.name.Length > 0 ? p.name : "a school") + " cannot be read: " + e.Message); p.people.Clear(); p.things.Clear(); p.rooms.Clear(); p.marks.Clear(); p.rides.Clear(); p.wilds.Clear(); }
            Tell(p);
        }

        static float F(JsonValue v, string key, float without) { return v.Has(key) ? Hunts.F(v, key) : without; }

        static void Read(Place p, JsonValue v)
        {
            if (Hunts.B(v, "sea")) AtSea[p.name] = new Vector3(p.at.x, p.reach, p.at.z);
            if (p.kind == "school") { p.name = Hunts.S(v, "school"); p.task = Hunts.S(v, "land") + ":" + p.name + "."; }
            foreach (string what in ByName) if (v.Has(what)) foreach (string k in v[what].Keys) { string b = Hunts.S(v[what][k], "by"); if (b.Length > 0) p.by[k] = b; } if (v.Has("people")) foreach (var j in v["people"].Items) { string b = Hunts.S(j, "by"), who = Hunts.S(j, "id"); if (b.Length > 0 && who.Length > 0) p.by[who] = b; }
            if (v.Has("rooms")) foreach (string k in v["rooms"].Keys) { var r = v["rooms"][k]; p.rooms.Add(new Room { id = k, of = p, at = EN(r.IsArray ? r : r["at"]) }); }
            if (v.Has("people")) foreach (var j in v["people"].Items)
            {
                var one = new One { id = Hunts.S(j, "id"), look = Hunts.S(j, "look"), lore = Hunts.S(j, "lore") }; if (j.Has("offers")) foreach (var o in j["offers"].Items) one.offers.Add(o.AsString()); one.absent = p.Spot && one.lore.Length == 0;
                if (j.Has("day")) foreach (var d in j["day"].Items) one.day.Add(TurnOf(d)); else if (j.Has("at") || j.Has("room") || j.Has("walk") || j.Has("inside")) one.day.Add(TurnOf(j)); // all day long the same
                foreach (var t in one.day) t.inside = Whole(p, t.inside); if (one.id.Length == 0) { one.absent = false; one.spot = Hunts.S(j, "spot"); }
                Mend(p, one); p.people.Add(one);
            }
            if (v.Has("things")) foreach (string k in v["things"].Keys)
            {
                var j = v["things"][k];
                p.things.Add(new Thing { id = k, at = j.Has("at") ? EN(j["at"]) : Vector3.zero, room = Hunts.S(j, "room"), spot = Hunts.S(j, "spot"), inside = Whole(p, Hunts.S(j, "inside")), reach = F(j, "reach", 2.2f), up = Hunts.F(j, "up"), yaw = j.Has("facing") ? Hunts.F(j, "facing") + 180f : float.NaN, after = Hunts.S(j, "after"), before = Hunts.S(j, "before"), lore = Hunts.S(j, "lore"), shut = p.Spot && Hunts.S(j, "lore").Length == 0 });
            }
            if (v.Has("marks")) foreach (string k in v["marks"].Keys)
            {
                var j = v["marks"][k];
                p.marks[k] = new Mark { id = k, inside = Whole(p, Hunts.S(j, "inside")), at = j.Has("at") ? EN(j["at"]) : p.middle, reach = F(j, "reach", p.Spot ? 2f : 0f), leave = Hunts.F(j, "leave"), up = Hunts.F(j, "up"), finds = j.Has("find"), floor = p.Spot, ring = Hunts.B(j, "ring"), zone = Hunts.B(j, "zone"), wrong = Hunts.S(j, "wrong"), flag = Hunts.B(j, "flag"), heavy = Hunts.F(j, "heavy"), wait = F(j, "wait", -1f), yaw = j.Has("facing") ? Hunts.F(j, "facing") + 180f : float.NaN };
            }
            if (v.Has("rides")) foreach (var j in v["rides"].Items) p.rides.Add(Ride.Of(j, p));
            if (v.Has("out")) { var o = v["out"]; if (o.IsArray) p.outs[""] = EN(o); else foreach (string k in o.Keys) p.outs[k] = EN(o[k]); }
            if (p.Spot) { Creatures(p, v); Adrift(p, v); Pools(p, v); Motions(p, v); Moted(p, v); Voices(p, v); } float wide; if (!p.Spot) p.middle = Middle(v, out wide);
        }

        static readonly string[] ByName = { "marks", "things" }; // a thing's word is the later one, where a mark has its name

        static Turn TurnOf(JsonValue d)
        {
            var t = new Turn { from = d.Has("hours") ? (float)d["hours"].Items[0].Number : 0f, until = d.Has("hours") ? (float)d["hours"].Items[1].Number : 0f, up = Hunts.F(d, "up"), yaw = Hunts.F(d, "facing") + 180f, does = Hunts.S(d, "does"), room = Hunts.S(d, "room"), inside = Hunts.S(d, "inside"), sees = F(d, "sees", 15f), wide = F(d, "wide", 100f), lamp = Hunts.B(d, "lantern"), after = Hunts.S(d, "after"), before = Hunts.S(d, "before"), looks = Hunts.F(d, "looks"), pace = Hunts.F(d, "pace"), stays = F(d, "stays", 0.75f), behind = F(d, "behind", 4f) };
            if (d.Has("doors")) { var all = d["doors"].Items; t.doors = new Vector3[all.Count]; t.faces = new float[all.Count]; for (int i = 0; i < all.Count; i++) { t.doors[i] = EN(all[i]["at"]); t.faces[i] = Hunts.F(all[i], "facing") + 180f; } if (all.Count == 0) t.doors = null; else t.at = t.doors[0]; }
            if (d.Has("at")) t.at = EN(d["at"]);
            if (d.Has("walk"))
            {
                t.walk = d["walk"].Items.ConvertAll(EN).ToArray(); t.at = t.walk[0];
                for (int i = 1; i < t.walk.Length; i++) t.length += Vector3.Distance(t.walk[i - 1], t.walk[i]);
            }
            return t;
        }

        /// <summary>
        /// The middle of a place, and how far out it goes: of its houses for a school, and for a new place of everybody and everything in it. The land's
        /// build writes it on the Land (Editor/LandSpots.cs), so that a plan is not read before anybody comes near.
        /// </summary>
        public static Vector3 Middle(JsonValue run, out float wide)
        {
            var all = new List<Vector3>(); wide = 0f;
            if (run.Has("rooms")) foreach (string k in run["rooms"].Keys) { var r = run["rooms"][k]; all.Add(EN(r.IsArray ? r : r["at"])); }
            if (!run.Has("school"))
            {
                if (run.Has("people")) foreach (var j in run["people"].Items) { Spots(j, all); if (j.Has("day")) foreach (var d in j["day"].Items) Spots(d, all); }
                if (run.Has("things")) foreach (string k in run["things"].Keys) Spots(run["things"][k], all);
                if (run.Has("rides")) foreach (var j in run["rides"].Items) if (j.Has("line")) foreach (var q in j["line"].Items) all.Add(EN(q));
                if (all.Count == 0 && run.Has("marks")) foreach (string k in run["marks"].Keys) Spots(run["marks"][k], all);
            }
            var middle = Vector3.zero; foreach (var at in all) middle += at / all.Count; foreach (var at in all) wide = Mathf.Max(wide, Flat(at, middle)); return middle;
        }
        static void Spots(JsonValue j, List<Vector3> into) { if (j.Has("at")) into.Add(EN(j["at"])); if (j.Has("walk")) foreach (var q in j["walk"].Items) into.Add(EN(q)); }

        // ------------------------------------------------------------ who is where

        /// <summary>The hour as the engine is told it: by halves, so that what is said of somebody is not asked anew all the time.</summary>
        public static string Hour { get { int h = Mathf.FloorToInt((DayClock.Now != null ? DayClock.Now.hour : 10f) * 2f); if (h != hourOf) { hourOf = h; hourAs = (h * 0.5f).ToString("0.#", CultureInfo.InvariantCulture); } return hourAs; } }
        static int hourOf = -1; static string hourAs = "";

        void Update()
        {
            if (rig == null) { rig = keeper.rig; walker = rig.walker; } Listen();
            var here = keeper.Living && keeper.Engine.Folk && keeper.Engine.Hands ? StillHere() ?? Land.Now : null; string id = here != null && here.HasPlaces ? here.id : "";
            if (id != land) { Rest(); skyNow = null; SkyClouds.Lift(); Dry(); land = id; if (id.Length > 0) places = Of(here); }
            Carts(); LayBoards(walker.transform.position);
            if (places.Count == 0 || Folk.Here == null) return;
            Ask(); var you = walker.transform.position; float h = keeper.clock.hour;
            for (int i = 0; i < places.Count; i++)
            {
                var place = places[i]; bool near = !Going(place) && Close(place, you); if (!near && !place.awake) continue;
                if (near) Open(place);
                bool any = false; foreach (var p in place.people) { Live(place, p, you, h, !near); any |= p.body != null; }
                if (place.wilds.Count > 0) any |= Wilds(place, you, h, !near); if (place.posts.Count + place.drifts.Count > 0) Adrift(place, you, h, !near); if (place.stirs.Count > 0) Stir(place, you, h, !near); if (place.motes.Count > 0) Flit(place, you, h, !near); if (place.voices.Count > 0) Sound(place, you, h, !near);
                Present(place, you, h, !near);
                place.awake = near || any; if (!place.awake) place.did.Clear();
            }
            Skies(you, h); Wet(you, h); Eyes(you); Arrivals(you);
        }

        void Live(Place place, One p, Vector3 you, float h, bool far)
        {
            p.now = null; foreach (var d in p.day) if (DayClock.Within(h, d.from, d.until) && (d.after.Length + d.before.Length == 0 || Holds(place, d.after, d.before))) { p.now = d; break; }
            if (p.now != null && p.now.inside.Length > 0 || p.body != null && p.body.exact) { Within(place, p); return; }
            if (p.body == null)
            {
                if (far || p.absent || p.now == null || p.now.room.Length > 0 || Indoors(place, p) != null || p.guest && !FindsRoom(p, you)) return;
                p.slip = 0f; p.next = Time.time + 2f + (p.id.Length > 0 ? p.id[0] & 7 : 3);
                var t = p.now; p.body = new Folk.Person { kind = place.kind, id = p.id, look = p.look, at = t.at, yaw = t.yaw, level = t.up, rest = Clip(t.does), still = t.walk != null || Clip(t.does) != null || t.does == Watching, turn = t };
            }
            p.body.leaving = far || p.absent || p.body.turn != p.now;
            if (p.body.leaving && p.body.rest == "Walk") p.body.rest = null; // the way is done, and they stand there until nobody looks
            if (Home(p, p.body.leaving && !far && !p.absent)) { p.body = null; return; } // or home, whoever has nowhere to be now (School.Home.cs)
            if (!p.body.leaving && p.now.walk != null) Along(p, h, you);
            Folk.Here.Draw(p.body, you);
            if (p.body.go == null) { if (p.body.leaving) p.body = null; return; }
            if (p.lit != p.body.go) { p.lit = p.body.go; if (p.now.lamp || p.now.does == Watching) WatchLamp.Give(p.body.go); }
            if (!p.body.leaving) Busy(p, you);
        }

        // ------------------------------------------------------------ who is here today, and what is to be seen (the new places)

        const float Again = 60f; static bool soon; float ask; string askedAt = "", askedIn = "";
        /// <summary>Something was done that may have changed who or what is here: ask at once.</summary>
        internal static void Soon() { soon = true; }

        /// <summary>
        /// Visitors come some days, hidden things show once they are found, and some objects are there or gone by what was done. The engine is asked for the whole
        /// land in one go (doorSpot.ts, spotsNow): on coming into it, when the half hour turns, after a page was answered, and once a minute, for a day may have gone by.
        /// </summary>
        void Ask()
        {
            float now = Time.unscaledTime; if (!soon && now < ask && askedAt == Hour && askedIn == land) return;
            bool any = false; foreach (var p in places) any |= p.Spot; soon = false; ask = now + Again; askedAt = Hour; askedIn = land; if (any) Ask(land);
        }
        void Ask(string of) // by itself: what it keeps for the answer would else be made anew in every picture
        {
            keeper.Engine.Spots(of, (float)hourOf * 0.5f, v =>
            {
                if (v == null || of != land || !v.Has("places")) return; Roams(v); Kept.Told(of, v);
                foreach (var j in v["places"].Items) foreach (var p in places) if (p.Spot && p.name == Hunts.S(j, "id")) { p.told = j; if (p.run == null) Tell(p); }
            });
        }

        /// <summary>What the engine said last of a place, laid over its people and things. Whoever it does not name is not here.</summary>
        static void Tell(Place p)
        {
            var j = p.told ?? p.last; if (j == null) return; p.told = null; p.last = j;
            foreach (var one in p.people) { if (one.id.Length == 0 || one.lore.Length > 0) continue; one.absent = true; foreach (var q in j["people"].Items) if (Hunts.S(q, "id") == one.id) { one.absent = false; if (one.look.Length == 0) one.look = Hunts.S(q, "look"); } }
            p.there.Clear(); p.gone.Clear(); if (j.Has("there")) foreach (var q in j["there"].Items) p.there.Add(q.AsString()); if (j.Has("gone")) foreach (var q in j["gone"].Items) p.gone.Add(q.AsString());
            foreach (var t in p.things) t.shut = t.lore.Length == 0 && !Names(j, "things", t.id) && !Names(j, "hints", t.id) || !Holds(p, t.after, t.before);
        }
        static bool Names(JsonValue j, string list, string id) { if (j.Has(list)) foreach (var q in j[list].Items) if (q.AsString() == id) return true; return false; }

        /// <summary>Whether an object that is there or not by what they did is there now: 1 there, 0 not, -1 nobody has said yet (Changed.cs).</summary>
        public static int Shows(string place, string id)
        {
            if (id.StartsWith(Always, System.StringComparison.Ordinal)) return 1; // a piece that is only there to move (School.Moves.cs)
            if (Here != null) foreach (var p in Here.places) if (p.name == place) { if (p.run != null && p.told != null) { Open(p); } if (id.StartsWith("stop:", System.StringComparison.Ordinal)) return AtStop(p, id); if (id.StartsWith("kept.", System.StringComparison.Ordinal)) return Kept.Shows(place, id); if (id.StartsWith("did:", System.StringComparison.Ordinal)) return p.did.Contains(id) ? 1 : 0; return p.there.Contains(id) ? 1 : p.gone.Contains(id) ? 0 : -1; }
            return -1;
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

        /// <summary>Whether they go and stand by turns without being asked to: true once a pack has proven it. -turns puts it on, -noturns off: then a way of a few metres is spread over the whole day, with feet that walk on the spot.</summary>
        const bool TurnsByItself = false;
        internal static bool Turns = Route.Flag("-turns") || TurnsByItself && !Route.Flag("-noturns"); const float Looks = 7f; // seconds they look one way

        /// <summary>Along their way by the clock, so they are where they should be whenever you come: a few metres at a walk, and then they stand and look about (Watch.ByTurns). They wait while you stand with them.</summary>
        void Along(One p, float h, Vector3 you)
        {
            var t = p.now; float all = Mathf.Repeat(t.until - t.from, 24f), done = Mathf.Repeat(h - t.from, 24f) / all * t.length, pace = t.length / (all * Mathf.Max(0.01f, keeper.clock.HourSeconds));
            bool waits = p.body.go != null && Flat(p.body.at, you) < 2.4f && walker.Speed < 1f; if (waits && keeper.clock.running) p.slip += Time.deltaTime * pace * keeper.clock.Rate;
            bool goes = true, turns = Turns && !p.guest; float s = Mathf.Clamp(done - p.slip, 0f, t.length); if (turns) s = Watch.ByTurns(s, t.length, pace, out goes, Watch.Goes(p.look)); int i = 1; while (i < t.walk.Length - 1 && s > Vector3.Distance(t.walk[i - 1], t.walk[i])) { s -= Vector3.Distance(t.walk[i - 1], t.walk[i]); i++; }
            var a = t.walk[i - 1]; var b = t.walk[i]; var at = Vector3.MoveTowards(a, b, s); Vector3 on;
            if (p.body.go == null) { p.body.at = at; return; } // the ground is looked for when they are drawn
            at.y = p.body.go.transform.position.y; if (UnderFoot(at, out on)) at.y = Tread(at.y, on.y); p.body.at = at; p.body.go.transform.position = at;
            p.body.rest = waits || !goes ? null : "Walk"; var d = waits ? you - at : b - a; p.body.yaw = Mathf.Atan2(d.x, d.z) * Mathf.Rad2Deg;
            if (!waits && !goes && t.does != Watching) { uint own = p.id.Length > 0 ? (uint)(p.id[0] * 31 + p.id.Length) : 7u; p.body.yaw += Watch.About((int)(Time.time / Looks + own % 7u), own); } // who keeps a watch goes on looking along their round
            if (!waits && goes && p.body.figure != null && !p.body.figure.Busy) p.body.figure.Loop("Walk", 0.35f, turns && pace < Watch.Least ? Watch.Goes(p.look) / Watch.Feet(p.look) : Mathf.Clamp(pace / 1.25f, 0.6f, 1.6f));
        }

        // ------------------------------------------------------------ the floor

        static readonly RaycastHit[] hits = new RaycastHit[16];

        /// <summary>
        /// The floor at a place of the plan, which has no heights: the ground there, or what stands `up` over it (the drill's terrace). A bench,
        /// a roof's edge and a branch are passed over. False while the ground there is not in yet.
        /// </summary>
        internal static bool Level(Vector3 want, float up, out Vector3 at) { return Level(want, up, 0.45f, out at); }

        /// <summary>The same for a place whose height the plan has only about right: whatever level thing lies nearest to it, and the ground if nothing does.</summary>
        internal static bool About(Vector3 want, float up, out Vector3 at) { return Level(want, up, 0.45f, out at) || up > 0.3f && Level(want, up, 5f, out at) || Level(want, 0f, 0.45f, out at) || Beside(want, out at); }

        /// <summary>The plan put them on paper; where the ground there has become a bank too steep to stand on, they stand on the level floor beside it, the upper one where
        /// there are two (the bank is a yard's edge), or else at the nearest spot that holds, at most 4 m off. Before, nobody came there at all.</summary>
        static bool Beside(Vector3 want, out Vector3 at)
        {
            at = want; var h = Here; if (h == null || h.rig == null || h.rig.streamer == null || !h.rig.streamer.ReadyRound(want, 12f)) return false; // a terrace may still be on its way
            float top = float.MinValue;
            for (float r = 0.75f; r <= 3f; r += 0.75f) for (int i = 0; i < 12; i++)
                {
                    var d = Quaternion.Euler(0, 30f * i, 0) * Vector3.forward; Vector3 on, far, side; var q = want + d * r; var across = new Vector3(d.z, 0, -d.x) * 0.5f;
                    if (Level(q, 0f, 0.45f, out on) && on.y > top + 0.2f && Level(q + d * 0.5f, 0f, 0.45f, out far) && Mathf.Abs(far.y - on.y) < 0.12f && Level(q + across, 0f, 0.45f, out side) && Mathf.Abs(side.y - on.y) < 0.12f) { top = on.y; at = on; }
                }
            if (top > float.MinValue) return true;
            for (float r = 0.75f; r <= 4f; r += 0.75f)
            {
                float best = float.MaxValue; for (int i = 0; i < 12; i++) { var q = want + Quaternion.Euler(0, 30f * i, 0) * Vector3.forward * r; Vector3 on; if (!Level(q, 0f, 0.45f, out on)) continue; float off = Mathf.Abs(on.y - h.rig.streamer.CoarseHeight(want.x, want.z)); if (off < best) { best = off; at = on; } }
                if (best < float.MaxValue) return true;
            }
            return false;
        }

        /// <summary>The places that stand in the water on a rock of their own ("sea" in their plan), and how far each goes: middle in x and z, reach in y. Their heights are over the sea, not over its bed.</summary>
        static readonly Dictionary<string, Vector3> AtSea = new Dictionary<string, Vector3>(); const float Head = 1.6f;
        static bool OverSea(Vector3 want) { foreach (var s in AtSea.Values) { float x = want.x - s.x, z = want.z - s.z; if (x * x + z * z < s.y * s.y) return true; } return false; }

        static bool Level(Vector3 want, float up, float off, out Vector3 at)
        {
            at = want; var h = Here; if (h == null || h.rig == null) return false;
            float top = (h.rig.streamer != null ? h.rig.streamer.CoarseHeight(want.x, want.z) : h.walker.transform.position.y) + Mathf.Max(25f, up + 8f), ground = float.NaN, best = float.NaN;
            bool sea = OverSea(want); if (sea) top = up + Head; // from just over their heads: what lies higher on the same rock, or the roof they stand under, is not their floor
            int n = Physics.RaycastNonAlloc(new Vector3(want.x, top, want.z), Vector3.down, hits, 25f + Mathf.Max(25f, up + 8f), Solid, QueryTriggerInteraction.Ignore);
            for (int i = 0; i < n; i++) if (hits[i].collider is TerrainCollider) ground = hits[i].point.y;
            if (float.IsNaN(ground)) return false; if (sea) ground = 0f; else up = Boarded(want, ground, up);
            for (int i = 0; i < n; i++) if (hits[i].normal.y > 0.7f && Mathf.Abs(hits[i].point.y - ground - up) < off && (float.IsNaN(best) || Mathf.Abs(hits[i].point.y - ground - up) < Mathf.Abs(best - ground - up))) best = hits[i].point.y;
            if (float.IsNaN(best)) return false; // the terrace has not come with its tile yet
            at.y = best; return true;
        }

        // ------------------------------------------------------------ the houses

        /// <summary>The door of a room, while its tile is in: the nearest there, and in a school only one of the school's own houses.</summary>
        static Doorway DoorOf(Room r)
        {
            if (r.door != null) return r.door; if (Time.time < r.tried) return null; r.tried = Time.time + 0.25f; float most = HouseWide;
            foreach (var q in Doorway.All) { if (Keeps(q.use) == r.of.Spot) continue; float d = Flat(q.transform.position, r.at); if (d < most) { most = d; r.door = q; } }
            return r.door;
        }

        /// <summary>Which of the places' rooms the house has that stands there and is for this, or null.</summary>
        internal static Room RoomAt(Vector3 house, string use)
        {
            if (Here == null) return null; Room best = null; float most = HouseWide; bool school = Keeps(use);
            foreach (var p in Here.places)
            {
                if (p.Spot == school || p.Spot && Flat(p.middle, house) > p.nears) continue; Open(p);
                foreach (var r in p.rooms) { float d = Flat(r.at, house); if (d < most) { most = d; best = r; } }
            }
            return best;
        }

        /// <summary>Everybody who is in a room at some hour, and what each looks like.</summary>
        internal static IEnumerable<KeyValuePair<string, string>> Of(Room room)
        {
            if (room == null) yield break;
            foreach (var p in room.of.people) if (p.day.Exists(t => t.room == room.id)) yield return new KeyValuePair<string, string>(p.id, p.look);
        }

        /// <summary>What somebody does in a room now ("sits", "stands", "rests", "sleeps"), or null: they are not in it, or still to be seen outside.</summary>
        internal static string Does(string id, Room room)
        {
            if (Here == null || room == null) return null;
            foreach (var p in room.of.people) if (p.id == id) return p.absent || p.now == null || p.now.room != room.id || p.body != null && p.body.go != null ? null : p.now.does;
            return null;
        }

        /// <summary>Their body in whichever house it is still in, or null.</summary>
        static Transform Indoors(Place place, One p)
        {
            foreach (var t in p.day)
            {
                if (t.room.Length == 0) continue;
                foreach (var r in place.rooms) { if (r.id != t.room) continue; var d = DoorOf(r); var body = d != null ? d.Lodger(p.id) : null; if (body != null) return body; }
            }
            return null;
        }

        // ------------------------------------------------------------ what is near

        /// <summary>Whoever or whatever of these places is before you: the kind and the id for the engine, and whose body speaks. Somebody first, then a thing.</summary>
        internal static bool Beside(Vector3 you, out string kind, out string id, out Folk.Person who, out Transform body)
        {
            kind = id = null; who = null; body = null; var h = Here; if (h == null) return false;
            Place of = null; string near = null, lore = ""; float best = Talks;
            foreach (var place in h.places)
            {
                if (!place.awake || !h.Close(place, you)) continue;
                foreach (var p in place.people)
                {
                    if (p.absent || p.now == null || p.now.does == "sleeps" || p.id.Length == 0) continue;
                    var at = p.now.room.Length > 0 ? Indoors(place, p) : p.body != null && !p.body.leaving && p.body.go != null ? p.body.go.transform : null; if (at == null) continue;
                    float d = Flat(at.position, you); if (d >= best || Mathf.Abs(at.position.y - you.y) > 1.6f) continue;
                    best = d; near = p.id; lore = p.lore; of = place; who = p.now.room.Length > 0 ? null : p.body; body = at;
                }
            }
            if (near == null)
            {
                best = 1f;
                foreach (var place in h.places)
                {
                    if (!place.awake || !h.Close(place, you)) continue;
                    foreach (var t in place.things)
                    {
                        if (t.shut || !place.Spot && t.id == "posts" && Errand.AtPosts) continue; // the key is for the posts themselves now
                        Vector3 at; if (!Stands(place, t, you.y, out at) || Mathf.Abs(at.y - you.y) > 1.6f) continue; float d = Flat(at, you) / t.reach; if (d < best) { best = d; near = t.id; lore = t.lore; of = place; }
                    }
                }
            }
            if (near == null) return false;
            if (lore.Length > 0) { kind = "lore"; id = lore + "@" + Hour; return true; }
            kind = of.kind; id = of.name + "." + near + "@" + Hour; return true;
        }

        /// <summary>The new place they stand in, or null: the nearest whose people and things reach as far as this.</summary>
        internal static Place PlaceAt(Vector3 you)
        {
            Place best = null; float most = float.MaxValue; if (Here != null && Under.Length > 0) foreach (var p in Here.places) if (Below(p)) return p; if (Here != null) foreach (var p in Here.places) { float d = Flat(p.middle, you); if (p.Spot && d <= p.wide + 8f && d < most) { most = d; best = p; } }
            return best;
        }

        static bool Stands(Place place, Thing t, float high, out Vector3 at)
        {
            at = t.at; if (t.inside.Length > 0 ? Under != t.inside : Underground.Now != null) return false;
            if (t.inside.Length > 0) { float yaw; string act; if (!Spot(t.spot.Length > 0 ? t.spot : t.id, out at, out yaw, out act)) return false; if (float.IsNaN(t.yaw)) t.yaw = yaw; return true; }
            if (t.room.Length == 0) { if (!place.Spot || !t.found && !(t.found = Found(t))) at.y = high; else at = t.at; return true; }
            foreach (var r in place.rooms)
            {
                if (r.id != t.room) continue; var d = DoorOf(r); if (d == null || d.Plan == null || !d.Occupied) return false;
                foreach (var q in d.Plan.places) if (q.act == "use" && q.look == (t.spot.Length > 0 ? t.spot : t.id)) { at = d.transform.TransformPoint(q.at); return true; }
                if (!place.Spot) return false; at = r.at; at.y = high; if (t.at != Vector3.zero) { at = t.at; at.y = high; } return true; // an ordinary house has no spots with names: anywhere in the room will do, or where the plan has it
            }
            return false;
        }
        static bool Found(Thing t) { Vector3 on; if (!About(t.at, t.up, out on)) return false; t.at = on; return true; }

        /// <summary>Where one sits down and cultivates at a thing of the new places, as Acts has its quiet seats. Its page has the button for it (doorSpot.ts, "sit"), and `id` is that page's.</summary>
        internal static Sites.Site SeatAt(string id, Vector3 you)
        {
            var h = Here; if (h == null) return null; int end = id.IndexOf('@'); if (end >= 0) id = id.Substring(0, end);
            foreach (var place in h.places)
            {
                if (!place.Spot || !id.StartsWith(place.task, System.StringComparison.Ordinal)) continue;
                foreach (var t in place.things)
                {
                    if (place.task.Length + t.id.Length != id.Length || !id.EndsWith(t.id, System.StringComparison.Ordinal)) continue; Vector3 at; if (!Stands(place, t, you.y, out at)) return null;
                    return new Sites.Site { id = "seat_" + place.name.Replace(':', '_') + "_" + t.id, kind = "seat", look = "", name = "", at = at, stand = at, yaw = float.IsNaN(t.yaw) ? Mathf.Atan2(place.middle.x - at.x, place.middle.z - at.z) * Mathf.Rad2Deg : t.yaw, room = 1f, way = new Vector3[0] };
                }
            }
            return null;
        }

        // ------------------------------------------------------------ the marks

        /// <summary>The place a task of this land belongs to ("willowmere:willowStaffHall.week"), or null when it is not here.</summary>
        internal static Place PlaceOf(string task)
        {
            if (Here == null || Here.land.Length == 0 || task.Length == 0) return null;
            string order = OrderOf(task); if (order.Length > 0) { foreach (var p in Here.places) if (HasOrder(p, order, task)) { Open(p); return p; } return null; }
            foreach (var p in Here.places) if (task.StartsWith(p.task, System.StringComparison.Ordinal)) { Open(p); return p; }
            return null;
        }

        /// <summary>Whose task it is, when it is no place's own: "order.reed" of "order.reed.night"; or nothing.</summary>
        static string OrderOf(string task) { if (task.IndexOf(':') >= 0) return ""; int a = task.IndexOf('.'), b = a < 0 ? -1 : task.IndexOf('.', a + 1); return b < 0 ? "" : task.Substring(0, b); }
        /// <summary>Whether they live at this place, also while its plan has not been read yet.</summary>
        static bool HasOrder(Place p, string order, string task) { return p.run != null ? p.run.IndexOf("\"" + order + "\"", System.StringComparison.Ordinal) >= 0 || p.run.IndexOf("\"" + task + "\"", System.StringComparison.Ordinal) >= 0 : p.people.Exists(o => o.lore == order || o.offers.Contains(task)); }

        /// <summary>The place of a mark of a task, or null when it is not here.</summary>
        internal static Mark MarkOf(string task, string mark)
        {
            Mark m; var p = PlaceOf(task); if (p == null || !p.marks.TryGetValue(mark, out m)) return null; Within(m);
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
