// What the player does where they stand: settle at a quiet seat, gather, mine, cut wood, fish, work at a furnace, a forge, a
// stove or a writing desk, read the stars and see to the beasts. Come near, read what it is, press the use key, and the website's own activity starts; walk away and it waits.
//
// This finds the place, walks the body to it and shows what came of it; the work itself, stroke by stroke, is HandWork.cs. What opens it, how long it takes, what it gives and
// when it fails is the engine's (src/steam/places.ts, asked through EngineHost); nothing here knows a rule of the game.
// The prompt at the foot of the screen is the only sign of a place: nothing floats over the world.
using System;
using System.Collections.Generic;
using AscendantDao.Crossplay;
using UnityEngine;

namespace AscendantDao.Game
{
    [DefaultExecutionOrder(-55)] // before Rig (-50), which asks it first what the use key is for
    public sealed class Acts : MonoBehaviour
    {
        public static Acts Here { get; private set; }

        /// <summary>How far one may wander from the spot before the work is laid down, and how near one must be to be asked.</summary>
        const float Away = 1.1f, Near = 2.2f, BenchNear = 3.2f, Level = 2.6f;
        /// <summary>The last steps to the spot: how fast, and how far at the most (into the forge from its door). From further off they work where they are.</summary>
        const float Stepping = 2.4f, Furthest = 9f, Turning = 0.3f;

        public SaveKeeper keeper;
        Rig rig;
        Walker walker;
        Sites.Site near, at;
        HandWork hands; Fields fields; float over;
        Vector3 anchor, from, corner;
        float look, settle = -1f, fromYaw, toYaw;
        bool said;
        readonly Dictionary<Doorway, Sites.Site> rooms = new Dictionary<Doorway, Sites.Site>();
        static readonly HashSet<string> bare = new HashSet<string>();

        /// <summary>The place they are at work in, or null (for the checks).</summary>
        public Sites.Site At { get { return at; } }
        /// <summary>Where they stand to work.</summary>
        public Vector3 Spot { get { return anchor; } }
        public Sites.Site Beside { get { return near; } }
        /// <summary>The foot of the screen is this one's to write.</summary>
        public bool Says { get { return said; } }

        /// <summary>A gathering spot picked by hand and not yet grown back: spot_region_number.</summary>
        public static bool Bare(string spot) { return Here != null && Here.at != null && Here.at.id == spot ? Here.wasBare : bare.Contains(spot); } // while they work there it stays as it was: it looks picked when they go
        bool wasBare;

        /// <summary>They are at work somewhere, or on the last step to it: the keys are the work's.</summary>
        public static bool Working { get { return Here != null && Here.at != null; } }
        public HandWork Hands { get { return hands; } }

        void Awake() { Here = this; hands = gameObject.AddComponent<HandWork>(); fields = gameObject.AddComponent<Fields>(); }
        void OnDestroy() { if (Here == this) Here = null; bare.Clear(); stationsOf = null; stationSites = new Sites.Site[0]; }

        static string S(JsonValue v, string key) { return v?[key]?.AsString() ?? ""; }
        static bool B(JsonValue v, string key) { var x = v?[key]; return x != null && x.Kind == JsonKind.Bool && x.Bool; }

        EngineHost Engine { get { return keeper.Engine; } }

        bool Able { get { return keeper.Living && Engine.Places && !rig.Holding && !Ferry.Sailing && walker.enabled && !walker.Flying && walker.riding == null; } }

        void Update()
        {
            if (rig == null) { rig = keeper.rig; walker = rig.walker; }
            if (!keeper.Living) { if (at != null) Rise(); Hush(); return; }
            Bares(); fields.Tell(Engine.View?["place"]?["fields"], walker.transform.position, at, hands);
            var word = Engine.TakeWord(); if (word != null) keeper.Hud.Toast(word, 8f); // what was laid down, or why it would not begin
            bool able = Able;
            if (!able) { if (at != null) Leave(); near = null; Engine.By(null, null, null); Hush(); return; }
            if (settle >= 0f) Settle();
            else if (at != null) Stay();
            if (at != null && rig.controls.World.enabled && rig.controls.Draw.WasPressedThisFrame()) Other();
            if (at == null && Time.unscaledTime >= look) { look = Time.unscaledTime + 0.15f; near = Find(walker.transform.position); }
            if (lent != null && at == null && (Flat(lentFrom, walker.transform.position) > 2.6f && Flat(lent.stand, walker.transform.position) > 2.6f || Mathf.Abs(lentFrom.y - walker.transform.position.y) > Level)) lent = null; if (lent != null && at == null) near = lent;
            var by = at ?? near;
            if (by != null) Engine.By(by.id, by.kind, by.look); else Engine.By(null, null, null);
            Tell(by);
            if (lent == null || lentUntil < 0f || keeper.Hud.MenuOpen) return;
            var t = Told(lent);
            if (t != null && !Engine.Waiting && LentWork.Is(lent))
            {
                // The land's own veins and trees, one after the other, until there is one they may work at. What the nearest asks for is said if there is none.
                if (!B(t, "open")) { if (lentNeeds.Length == 0) lentNeeds = S(t, "needs"); if (more.Count > 0) { lent = near = more.Dequeue(); lentUntil = Time.unscaledTime + 3f; return; } lentUntil = -1f; if (lentNeeds.Length > 0) keeper.Hud.Toast("Not yet. " + lentNeeds); return; }
                if (S(t, "page").Length == 0) { lentUntil = -1f; if (settle < 0f && !walker.frozen) Begin(""); return; }
            }
            if (t != null && !Engine.Waiting) { lentUntil = -1f; if (B(t, "open") && S(t, "page").Length > 0) keeper.Cultivation.OpenPage(S(t, "page"), lent.name); else if (S(t, "needs").Length > 0) keeper.Hud.Toast("Not yet. " + S(t, "needs")); } else if (Time.unscaledTime > lentUntil) lentUntil = -1f;
        }

        Sites.Site lent; float lentUntil = -1f; Vector3 lentFrom; string lentNeeds = ""; readonly Queue<Sites.Site> more = new Queue<Sites.Site>();
        /// <summary>The bench they were given last, while they are by it (for the checks).</summary>
        internal static Sites.Site Lent { get { return Here != null ? Here.lent : null; } }
        /// <summary>A stove, an anvil or a desk of an ordinary room (Folk.cs): the page of its craft opens, and while they stand there it is a bench like any other.</summary>
        internal static void Bench(Sites.Site s)
        {
            var h = Here; if (h == null || h.at != null || !h.Able) return; h.more.Clear(); h.lentNeeds = "";
            if (LentWork.KindOf(s.look).Length > 0) { foreach (var q in LentWork.For(h.keeper, s)) h.more.Enqueue(q); if (h.more.Count == 0) { h.lent = null; return; } h.lentFrom = s.stand; s = h.more.Dequeue(); } // no page of its own: the land's own vein, tree or bank, or their own field
            else if (!Known(s)) return; else h.lentFrom = s.stand;
            h.lent = s; h.lentUntil = Time.unscaledTime + 3f;
        }

        // ------------------------------------------------------------ finding it

        static float Flat(Vector3 a, Vector3 b) { a.y = b.y = 0f; return Vector3.Distance(a, b); }

        /// <summary>The crafts that have a page (places.ts, BENCHES). Farming is done at the player's own beds (Fields.cs).</summary>
        static readonly string[] Crafts = { "alchemy", "forging", "cuisine", "talismans", "formations", "enchanting", "puppetry", "beastTaming", "divination" };

        static bool Known(Sites.Site s)
        {
            switch (s.kind)
            {
                case "seat": case "herb": case "ore": case "wood": case "fish": return true;
                case "bench": return Array.IndexOf(Crafts, s.look) >= 0;
            }
            return false;
        }

        /// <summary>How near they are to using it, under 1 when near enough: from where one stands for it, or from the thing itself on its other sides.</summary>
        static float Reach(Sites.Site s, Vector3 p)
        {
            if (Mathf.Abs(s.stand.y - p.y) > Level && Mathf.Abs(s.at.y - p.y) > Level) return 9f;
            float to = Flat(s.stand, p) / (s.kind == "bench" && s.room > 2f ? BenchNear : Near);
            if (s.kind == "herb" || s.kind == "ore" || s.kind == "wood") to = Mathf.Min(to, Flat(s.at, p) / (Mathf.Min(s.room, 1.6f) + 1.1f));
            return to;
        }

        Sites.Site Find(Vector3 p)
        {
            Sites.Site best = null; float most = 1f;
            var here = Sites.Here;
            if (here != null) foreach (var s in here.sites)
                {
                    if (!Known(s)) continue;
                    float r = Reach(s, p); if (r < most) { most = r; best = s; }
                }
            if (Underground.Now == null) { var shore = LentWork.ShoreBy(p); if (shore != null) { float r = Reach(shore, p); if (r < most) { most = r; best = shore; } } } // the water they were led down to
            var beds = Fields.Sites; for (int i = 0; i < beds.Count; i++) { float r = Reach(beds[i], p); if (r < most) { most = r; best = beds[i]; } }
            if (Underground.Now != null) { foreach (var s in Below(Underground.Now)) { float r = Reach(s, p); if (r < most) { most = r; best = s; } } return best; } // the land's own places are far overhead
            foreach (var s in Stations(keeper, TileStreamer.HereId)) { float r = Reach(s, p); if (r < most && !Someone(p, Flat(s.stand, p))) { most = r; best = s; } }
            // Indoors: the stove of a teahouse or an inn, and in the sect's halls what nobody sits at.
            foreach (var d in Doorway.All)
            {
                if (!d.Occupied || d.Plan == null) continue;
                var s = Indoors(d); if (s == null) continue;
                float r = Reach(s, p); if (r < most && !RoomThings.Nearer(keeper, d, p, Flat(s.stand, p), s.look)) { most = r; best = s; }
            }
            return best;
        }

        /// <summary>Whether somebody one can speak to is nearer than that. Gao Bai stands 2.4 m before the Hundred Pills' furnace, and its line hid them.</summary>
        static bool Someone(Vector3 p, float than)
        {
            var f = Folk.Here; if (f == null) return false; than = Mathf.Min(than, 2.7f);
            for (int i = 0; i < f.People.Count; i++) if (f.People[i].go != null && Flat(f.People[i].at, p) < than) return true;
            return false;
        }

        Underground belowOf; readonly List<Sites.Site> below_ = new List<Sites.Site>();
        /// <summary>What is done in a cave: sitting down, on the mat or the stone by the pool (caverns.py, "meditate"), and in a land's mine its seams.</summary>
        List<Sites.Site> Below(Underground u)
        {
            if (u == belowOf || u.Plan == null) { if (u != belowOf) below_.Clear(); return below_; } belowOf = u; below_.Clear();
            foreach (var q in u.Plan.places)
            {
                if (q.act == "ore") { var vein = Seam(u, q); if (vein != null) below_.Add(vein); continue; }
                if (q.act != "meditate" || !string.IsNullOrEmpty(q.look) || below_.Exists(o => o.kind == "seat")) continue;
                var stand = u.Plan.transform.TransformPoint(q.at); var face = u.Plan.transform.TransformDirection(q.facing);
                below_.Add(new Sites.Site { id = "seat_" + u.room.Substring(u.room.LastIndexOf('/') + 1), kind = "seat", look = "", name = u.title, stand = stand, at = stand, yaw = Mathf.Atan2(face.x, face.z) * Mathf.Rad2Deg, room = 1f, way = new Vector3[0] });
            }
            // The round room under the Circle has no mat, for a mat would bring what is said of a hermit's cave: one sits in the gap of its ring of stones, facing the pool (cellars.py, circle_room).
            if (u.Room == "cavernCircle")
            {
                var gap = u.Plan.transform.TransformPoint(new Vector3(0f, -0.8f, -11.7f)); var pool = u.Plan.transform.TransformDirection(Vector3.back);
                below_.Add(new Sites.Site { id = "seat_cavernCircle", kind = "seat", look = "", name = u.title, stand = gap, at = gap, yaw = Mathf.Atan2(pool.x, pool.z) * Mathf.Rad2Deg, room = 1f, way = new Vector3[0] });
            }
            return below_;
        }

        static Sites.Site VeinOf(Underground u, RoomPlan.Place q, Sites land)
        {
            string ore = u.Ore(q); if (ore == null || land == null || Array.Exists(u.Plan.places, o => o.look == "miner" && Flat(o.at, q.at) < 0.9f)) return null;
            return Array.Find(land.sites, s => s.kind == "ore" && s.look == ore);
        }
        /// <summary>The id of the vein a seam of a mine goes by, wherever the player is (SeamNode.cs); null where Seam gives none, or while the land's kept places are not in.</summary>
        internal static string Vein(Underground u, RoomPlan.Place q) { var land = Land.At(u.transform.position); var vein = land != null ? VeinOf(u, q, land.sites) : null; return vein != null ? vein.id : null; }

        /// <summary>
        /// A seam in the wall of a mine. It is no vein of its own: it is one of the land's own veins of that ore come up to from below, and goes by that one's id. So the
        /// engine counts the two as one: the same level, time and yield, and what comes away in the hand first is had once in three days, up there or down here.
        /// Every seam of one ore is the same vein. Null where the land has no such vein, where the mine is no land's mine, or where a miner stands at it.
        /// </summary>
        static Sites.Site Seam(Underground u, RoomPlan.Place q)
        {
            string ore = u.Ore(q); var vein = VeinOf(u, q, Sites.Here); if (vein == null) return null;
            var stand = u.Plan.transform.TransformPoint(q.at); var face = u.Plan.transform.TransformDirection(q.facing); face.y = 0f; face.Normalize(); RaycastHit wall;
            if (!Physics.Raycast(stand + Vector3.up * 1.1f, face, out wall, 3f, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore)) return null;
            var from = wall.point - face; from.y = stand.y; // a pick's length from the rock
            return new Sites.Site { id = vein.id, kind = "ore", look = ore, name = u.title, stand = from, at = wall.point, yaw = Mathf.Atan2(face.x, face.z) * Mathf.Rad2Deg, room = 1f, way = new Vector3[0] };
        }

        /// <summary>Named places of the lands beyond the Foothills that are a craft's own ground, or one's to sit on: the craft, and where one stands for it from the
        /// middle of the place: metres out front, metres to the side (its own right as it looks out), metres up. The Foothills' own are kept places (FoothillsSites.cs, Benches).</summary>
        struct Station { public string land, place, craft; public float ahead, side, up; public Station(string land, string place, string craft, float ahead, float side = 0f, float up = 0f) { this.land = land; this.place = place; this.craft = craft; this.ahead = ahead; this.side = side; this.up = up; } }
        static readonly Station[] stations =
        {
            new Station("emberWastes", "hpFurnace", "alchemy", 8f), // before the great furnace of the Hundred Pills, as before the Foothills' own
            new Station("emberWastes", "smelterSlagfoot", "forging", 7.2f, -4.6f), // beside the runs of slag, on the side away from the still
            new Station("venomJungle", "mbYard", "beastTaming", 8f), // before the gateway of the kennels
            new Station("soulValley", "nsTerrace", "divination", 4.4f, 0f, 1.4f), // up on the terrace, before the bronze sphere
            new Station("frostpeak", "frozenSage", Seat, Route.Flag("-nosageseat") ? -999f : 4.7f), // on the swept ground before the Sage's step, face to face with him: no craft, a quiet seat like the land's own
            new Station("frostpeak", "westTerrace", "divination", 4.4f, 0f, 1.4f), new Station("frostpeak", "eastTerrace", "divination", 4.4f, 0f, 1.4f)
        };
        const string Seat = "seat";
        static string stationsOf; static Sites.Site[] stationSites = new Sites.Site[0];

        /// <summary>The stations of one land, from where its named places stand.</summary>
        public static Sites.Site[] Stations(SaveKeeper keeper, string land)
        {
            if (land == stationsOf) return stationSites;
            var list = new List<Sites.Site>();
            foreach (var q in stations)
            {
                if (q.land != land || q.ahead < -900f) continue; var p = keeper.Spot(q.land, q.place); if (p == null) continue;
                var front = p.at - p.centre; front.y = 0f; front.Normalize(); var stand = p.centre + front * q.ahead + Vector3.Cross(Vector3.up, front) * q.side + Vector3.up * q.up;
                if (q.craft == Seat) { list.Add(new Sites.Site { id = "seat_" + q.place, kind = "seat", look = "", name = p.title, stand = stand, at = stand, yaw = Mathf.Atan2(-front.x, -front.z) * Mathf.Rad2Deg, room = 1f, way = new Vector3[0] }); continue; }
                list.Add(new Sites.Site { id = "bench_" + q.craft + "_" + q.place, kind = "bench", look = q.craft, name = p.title, stand = stand, at = stand, yaw = Mathf.Atan2(-front.x, -front.z) * Mathf.Rad2Deg, room = 3f, way = new Vector3[0] });
            }
            stationsOf = land; return stationSites = list.ToArray();
        }

        /// <summary>The place to work in a room, or null. Its people keep theirs, so it is worked out from where they are (sectrooms.py): a desk
        /// is written at from its other side, where no stool is in the way.</summary>
        public static Sites.Site Workplace(Doorway d)
        {
            string craft = null, name = ""; var at = Vector3.zero; var facing = Vector3.forward;
            foreach (var q in d.Plan.places)
            {
                if (d.kind == Doorway.Kind.Teahouse || d.kind == Doorway.Kind.Inn || d.use == "schoolKitchen")
                { if (q.act == "stand" && string.IsNullOrEmpty(q.look)) { craft = "cuisine"; name = "the stove"; at = q.at; facing = q.facing; } } // only a range is stood at by nobody in particular (furniture.py)
                else if (d.use == "refectory") // of the two ranges at the end, the one its cook leaves free, 2.5 m nearer the door
                { if (q.act == "stand" && q.look == "disciple") { craft = "cuisine"; name = "the dining hall's stove"; at = q.at + Vector3.forward * 2.5f; facing = q.facing; } }
                else if (d.use == "talismans") // four desks: the one across the room from the elder's is nobody's
                { if (q.act == "sit" && q.look == "elder") { craft = "talismans"; name = "the talisman desk"; at = new Vector3(-q.at.x, q.at.y, q.at.z) + q.facing * 1.3f; facing = -q.facing; } }
                else if (d.use == "study") // across the desk from the elder who knows arrays
                { if (q.act == "sit" && q.look == "elder") { craft = "formations"; name = "the array desk"; at = q.at + q.facing * 1.3f; facing = -q.facing; } }
                else if (d.use == "armoury") // across the table the blades are laid out on
                { if (q.act == "stand" && q.look == "sword") { craft = "enchanting"; name = "the glyph table"; at = q.at + q.facing * 1.5f; facing = -q.facing; } }
                else if (d.use == "starHall") // the Nine Star hall's map table: its disciple reads at one end, the other is free
                { if (q.act == "stand" && q.look == "disciple") { craft = "formations"; name = "the star map's table"; at = new Vector3(-q.at.x, q.at.y, q.at.z); facing = -q.facing; } }
                if (craft != null) break;
            }
            if (craft == null) return null;
            var stand = d.transform.TransformPoint(at); // a mirrored house mirrors this with it
            var face = d.transform.TransformDirection(Vector3.Scale(facing, new Vector3(Mathf.Sign(d.transform.lossyScale.x), 1, 1)));
            return new Sites.Site { id = (craft == "cuisine" ? "stove_" : "desk_" + craft + "_") + Mathf.RoundToInt(stand.x) + "_" + Mathf.RoundToInt(stand.z), kind = "bench", look = craft, name = name, stand = stand, at = stand, yaw = Mathf.Atan2(face.x, face.z) * Mathf.Rad2Deg, room = 1f, way = new Vector3[0] };
        }

        Sites.Site Indoors(Doorway d) { Sites.Site s; if (rooms.TryGetValue(d, out s)) return s; foreach (var k in new List<Doorway>(rooms.Keys)) if (k == null) rooms.Remove(k); return rooms[d] = Workplace(d); }

        // ------------------------------------------------------------ the use key

        /// <summary>The use key, pressed in the world. True when a place here took it.</summary>
        public static bool Press() { return Here != null && Here.Use(); }

        /// <summary>What the engine says of this place, or null until it has.</summary>
        JsonValue Told(Sites.Site s) { var p = Engine.Place; return s != null && p != null && S(p, "id") == s.id ? p : null; }

        bool Use()
        {
            if (!Able || settle >= 0f || Engine.Waiting) return at != null || near != null && settle >= 0f;
            var by = at ?? near; var t = Told(by);
            if (t == null || !B(t, "open")) return at != null;
            if (at != null) return true; // the key is the hands' (HandWork.cs)
            if (S(t, "page").Length > 0) { keeper.Cultivation.OpenPage(S(t, "page"), by.name); return true; }
            Begin("");
            return true;
        }

        /// <summary>At work, the sword's key opens the place's page instead: something else to make, or another bait.</summary>
        void Other() { var t = Told(at); if (t != null && S(t, "page").Length > 0) keeper.Cultivation.OpenPage(S(t, "page"), at.name); }

        /// <summary>The recipe or the cast chosen on the place's page.</summary>
        public static void Choose(string recipe) { if (Here != null && Here.Able && (Here.at ?? Here.near) != null) Here.Begin(recipe); }

        /// <summary>Sit down at a seat that is not one of the land's own: a bench or a mat of a new place, whose page has the button for it (Folk.Answer).</summary>
        internal static void Sit(Sites.Site seat) { var h = Here; if (h == null || seat == null || h.at != null || h.settle >= 0f || !h.Able || h.walker.frozen) return; h.near = seat; h.Begin(""); }

        void Begin(string choice)
        {
            bool fresh = at == null; if (fresh) wasBare = bare.Contains(near.id);
            at = at ?? near;
            Engine.Work(at.id, at.kind, at.look, choice);
            if (!fresh) return;
            from = walker.transform.position; fromYaw = walker.transform.eulerAngles.y;
            if (at.kind == "seat") { anchor = Ground(at.stand); toYaw = at.yaw; } else HandSpots.Plan(at, from, out anchor, out toYaw);
            if (Flat(anchor, from) > Furthest) { anchor = from; var d = at.at - from; toYaw = Mathf.Atan2(d.x, d.z) * Mathf.Rad2Deg; }
            corner = at.kind == "ore" || at.kind == "wood" ? HandSpots.Corner(from, anchor, at.at, 0.9f) : anchor;
            settle = 0f; over = 0f; walker.handsFull = true;
            if (walker.Drawn) walker.ToggleSword();
        }

        static Vector3 Ground(Vector3 p)
        {
            RaycastHit hit;
            return Physics.Raycast(p + Vector3.up * 1.2f, Vector3.down, out hit, 3f, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore) ? hit.point + Vector3.up * 0.03f : p;
        }

        bool Moves { get { return walker.steerTo.HasValue || rig.controls != null && rig.controls.World.enabled && rig.controls.Move.ReadValue<Vector2>().sqrMagnitude > 0.1f; } }

        /// <summary>The last steps to the spot, at a walk, and round to face it.</summary>
        void Settle()
        {
            settle += Time.deltaTime; float first = Flat(from, corner), all = first + Flat(corner, anchor), gone = settle * Stepping; bool walks = gone < all && all > 0.25f;
            if (walks)
            {
                bool one = gone < first; Vector3 a = one ? from : corner, b = one ? corner : anchor; var p = Vector3.Lerp(a, b, one ? gone / Mathf.Max(0.01f, first) : (gone - first) / Mathf.Max(0.01f, all - first));
                Vector3 floor; if (HandWork.Floor(p, out floor)) p.y = floor.y + 0.03f;
                float way = Mathf.Atan2(b.x - a.x, b.z - a.z) * Mathf.Rad2Deg; walker.Teleport(p, Mathf.MoveTowardsAngle(walker.transform.eulerAngles.y, way, 540f * Time.deltaTime)); walker.pose = "Walk"; fromYaw = walker.transform.eulerAngles.y; return;
            }
            float since = settle - (all > 0.25f ? all / Stepping : 0f), t = Mathf.SmoothStep(0f, 1f, since / Turning); walker.pose = at.kind == "seat" ? "Kneel" : null;
            walker.Teleport(anchor + Vector3.up * 0.02f, Mathf.LerpAngle(fromYaw, toYaw, t));
            if (walker.Drawn) walker.ToggleSword(); // it could not be while a blow was still being dealt
            if (since < Turning || walker.Drawn && since < 3f) return;
            settle = -1f; if (at.kind != "seat") { LentWork.Began(at); hands.Begin(rig, at); }
        }

        // ------------------------------------------------------------ being at work there

        void Stay()
        {
            var t = Told(at);
            if (Flat(walker.transform.position, anchor) > (at.look == "forging" ? Away + 0.9f : Away) || // the smith steps between the fire and the anvil
                 Mathf.Abs(walker.transform.position.y - anchor.y) > 1.5f) { Leave(); return; }
            if (at.look == "farming" && hands.LetGo > 0 && (over += Time.deltaTime) > 2f) { Leave(); return; } // a bed is done once, and they get up
            // Up at once when they mean to go, not after a step on the knees.
            bool moves = Moves; if (moves) walker.pose = null; else if (at.kind == "seat") walker.pose = "Kneel";
            if (at.kind != "seat") { if (t != null && B(t, "busy")) hands.Told(t); hands.Work(moves); }
            if (t == null || Engine.Waiting) return;
            if (!B(t, "busy"))
            {
                // It ended by itself (run out), would not begin, or other work was chosen in the menu.
                var why = S(Engine.View?["place"], "ended");
                if (why.Length > 0) keeper.Hud.Toast("The work here has stopped. " + why, 8f);
                Rise(); Engine.Leave();
            }
        }

        void Rise() { at = null; settle = -1f; walker.pose = null; walker.handsFull = false; look = 0f; hands.End(); LentWork.Ended(); }

        void Leave() { Rise(); Engine.Leave(); }

        // ------------------------------------------------------------ what is read

        string wasGot, wasNote, wasKey, below = ""; bool wasHeld;

        Sites.Site grounded; string groundSays = ""; float groundNext;
        /// <summary>What ground a seat stands on, in words: the same that the motes show once one sits (QiSigns.cs). It says nothing of what that is worth, for a sitting is worth the same anywhere.</summary>
        string GroundOf(Sites.Site s)
        {
            if (s == grounded && Time.time < groundNext) return groundSays; grounded = s; groundNext = Time.time + 3f; // the land round it may still be on its way
            switch (QiSigns.Ground(s.stand))
            {
                case "fire": groundSays = "Fire runs under this ground"; break;
                case "snow": groundSays = "The cold comes down here from above"; break;
                case "spirits": groundSays = "The dead are not far from here"; break;
                case "water": groundSays = "Water lies close by"; break;
                case "height": groundSays = "Nothing stands between here and the wind"; break;
                case "stone": groundSays = "Deep stone, and no wind at all"; break;
                default: groundSays = ""; break;
            }
            return groundSays;
        }

        void Tell(Sites.Site by)
        {
            var t = Told(by);
            if (t == null || Ferry.Near != null && at == null || keeper.Hud.MenuOpen) { Hush(); return; }
            var title = S(t, "title"); string line, under; bool key = false;
            if (!B(t, "open"))
            {
                if (S(t, "needs").Length == 0) { Hush(); return; } // nothing is done here yet
                line = by.kind == "fish" ? Cultivation.Heading(title, by.name) : title; under = "Not yet. " + S(t, "needs");
            }
            else if (at != null)
            {
                // What the next press does; what has come of it, as far as the hands have let it fall.
                bool own = hands.On && !Settings.WorkByItself; key = own && hands.Asks; line = own && hands.Word.Length > 0 ? hands.Word : title; under = hands.On ? hands.Got : S(t, "got"); var lv = S(t, "note");
                // Put together again only when something in it is new, not every frame.
                var other = S(t, "page").Length > 0 ? rig.controls.Label(rig.controls.Draw) : "";
                bool holds = key && hands.Line == null;
                if (under != wasGot || lv != wasNote || other != wasKey || holds != wasHeld)
                {
                    wasGot = under; wasNote = lv; wasKey = other; wasHeld = holds; below = under.Length > 0 && lv.Length > 0 ? under + "\n" + lv : under + lv;
                    if (holds || other.Length > 0) below += "\n" + (holds ? "Hold " + rig.controls.Label(rig.controls.Interact) + " to keep going" : "") + (holds && other.Length > 0 ? "      " : "") + (other.Length > 0 ? other + "   Choose something else" : "");
                }
                under = at.kind == "seat" ? "Walk away and it pauses" : below;
            }
            else { key = true; line = S(t, "press"); under = S(t, "note"); if (by != null && by.kind == "seat" && under.Length == 0) under = GroundOf(by); }
            said = true;
            keeper.Hud.Say(line, under, key);
        }

        void Hush() { if (!said) return; said = false; keeper.Hud.Say(null, null, false); }

        // ------------------------------------------------------------ what is picked looks picked

        float counted;
        void Bares()
        {
            if (Time.unscaledTime < counted) return; counted = Time.unscaledTime + 0.5f;
            var list = Engine.View?["place"]?["bare"]; bare.Clear();
            if (list == null || !list.IsArray) return;
            foreach (var x in list.Items) bare.Add("spot_" + x.AsString().Replace(':', '_'));
        }
    }
}
