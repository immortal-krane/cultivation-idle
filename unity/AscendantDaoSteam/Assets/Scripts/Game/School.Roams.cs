// New places that move: a market of boats, a caravan's camp, a tinker's cart. The engine says at which stop one stands today
// (src/steam/living/roam.ts), and the place's plan says where that is ("stops", docs/world-plan/improve/CLIENT.md). Everybody and
// everything of it that can be used or come to goes there together, turned as one. Nobody is seen to go: whoever is still in sight stays
// until the cultivator looks away, and only then is the place set up at the next stop. Its houses stand where they were built.
//
// Here too: where one comes into a place, for whoever is brought there (Crossing.cs), and where a thing or a person of it is, for what
// stands beside them (Kept.cs).
using System.Collections.Generic;
using AscendantDao.Crossplay;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class School
    {
        /// <summary>One stop: where the middle of the place comes to lie, and how far it is turned.</summary>
        internal struct Stop { public Vector3 at; public float turn; }

        /// <summary>What the plan has for a place that moves, and for coming into it. `text`: its plan, kept only when it moves.</summary>
        static void Roaming(Place p, JsonValue v, string text)
        {
            if (!p.Spot) return; if (v.Has("wayIn")) foreach (var w in v["wayIn"].Items) { var q = EN(w); q.y = (float)w.Items[2].Number; p.ways.Add(new Rig.Footing { at = q, facing = (float)w.Items[3].Number }); }
            if (v.Has("kept")) foreach (string k in v["kept"].Keys) p.kept[k] = v["kept"][k];
            if (!v.Has("stops")) return; p.text = text; p.pivot = v.Has("pivot") ? EN(v["pivot"]) : p.at; p.laidMiddle = p.middle; p.laidAt = p.at;
            foreach (string k in v["stops"].Keys) { var s = v["stops"][k]; if (s.Has("at")) p.stops[k] = new Stop { at = EN(s["at"]), turn = Hunts.F(s, "turn") }; }
            if (p.stop.Length > 0) Shift(p);
        }

        /// <summary>The engine's word on every moving place of the land.</summary>
        void Roams(JsonValue v)
        {
            if (v.Has("roams")) foreach (var j in v["roams"].Items) foreach (var p in places) if (p.Spot && p.name == Hunts.S(j, "place")) { p.want = StopOf(p, Hunts.S(j, "stop")); Open(p); }
        }

        /// <summary>It should be somewhere else than it is. True until nobody of it is to be seen any more, and then it is there.</summary>
        static bool Going(Place p)
        {
            if (p.want == p.stop) return false; foreach (var q in p.people) if (q.body != null) return true; foreach (var w in p.wilds) if (w.go != null) { Gone(w); w.now = null; } Clear(p);
            p.stop = p.want; if (p.text == null) return false;
            p.people.Clear(); p.things.Clear(); p.rooms.Clear(); p.marks.Clear(); p.rides.Clear(); p.outs.Clear(); p.wilds.Clear(); p.posts.Clear(); p.drifts.Clear(); p.motes.Clear(); p.skies.Clear(); foreach (var w in p.pools) Dry(w); p.pools.Clear(); p.stirs.Clear();
            try { Read(p, JsonValue.Parse(p.text)); Shift(p); } catch (System.Exception e) { Debug.LogError("[School] " + p.name + " cannot be set up at " + p.stop + ": " + e.Message); }
            Tell(p); return false;
        }

        static Vector3 To(Place p, Stop s, Vector3 v) { return s.at + Quaternion.Euler(0, s.turn, 0) * new Vector3(v.x - p.pivot.x, 0f, v.z - p.pivot.z) + Vector3.up * v.y; }

        /// <summary>Everything just read is put where the stop has it. A stop the plan does not know leaves it as it was laid out.</summary>
        static void Shift(Place p)
        {
            Stop s; p.middle = p.laidMiddle; p.at = p.laidAt; if (!p.stops.TryGetValue(p.stop, out s)) return;
            p.middle = To(p, s, p.laidMiddle); p.at = To(p, s, p.laidAt); p.at.y = p.laidAt.y;
            foreach (var one in p.people) foreach (var t in one.day) Shift(p, s, t); foreach (var w in p.wilds) foreach (var t in w.day) Shift(p, s, t); foreach (var q in p.posts) q.at = To(p, s, q.at); foreach (var d in p.drifts) for (int i = 0; i < d.line.Length; i++) d.line[i] = To(p, s, d.line[i]);
            foreach (var t in p.things) if (t.room.Length == 0 && t.inside.Length == 0) { t.at = To(p, s, t.at); t.yaw += s.turn; } // a facing that is not given is NaN, and stays so
            foreach (var m in p.marks.Values) if (m.inside.Length == 0) { m.at = To(p, s, m.at); m.yaw += s.turn; }
            foreach (var r in p.rides) for (int i = 0; i < r.line.Length; i++) r.line[i] = To(p, s, r.line[i]);
            foreach (string k in new List<string>(p.outs.Keys)) p.outs[k] = To(p, s, p.outs[k]);
        }

        static void Shift(Place p, Stop s, Turn t)
        {
            if (t.room.Length > 0 || t.inside.Length > 0) return; t.yaw += s.turn; if (t.doors != null) for (int i = 0; i < t.doors.Length; i++) { t.doors[i] = To(p, s, t.doors[i]); t.faces[i] += s.turn; }
            if (t.walk == null) { t.at = To(p, s, t.at); return; } for (int i = 0; i < t.walk.Length; i++) t.walk[i] = To(p, s, t.walk[i]); t.at = t.walk[0];
        }

        /// <summary>Whether what stands at a stop is there now ("stop:ford"): 1, 0, or -1 while nobody has said (Changed.cs).</summary>
        static int AtStop(Place p, string id) { return p.stop.Length == 0 ? -1 : id.Length == p.stop.Length + 5 && string.CompareOrdinal(id, 5, p.stop, 0, p.stop.Length) == 0 ? 1 : 0; }

        // ------------------------------------------------------------ coming into a place

        static readonly float[] Heights = { 0f, 2f, -2f, 4f, -4f };

        /// <summary>
        /// Where one may be set down on coming into a place, the best first; null when this land has no such place. The land's build has looked for dry,
        /// level, open ground (Editor/LandSpots.cs, "wayIn"); what it did not look at is tried at several heights. Rig.Return refuses walls, deep water and the air.
        /// </summary>
        internal static List<Rig.Footing> WaysInto(string place)
        {
            if (Here == null) return null; Place p = null; foreach (var q in Here.places) if (q.Spot && q.name == place) p = q; if (p == null) return null; Open(p); if (p.want != p.stop) Going(p);
            var all = new List<Rig.Footing>(); Stop s; bool moved = p.stops.TryGetValue(p.stop, out s); var boarded = OnBoards(p); if (boarded.HasValue) all.Add(boarded.Value);
            foreach (var w in p.ways) if (!moved) all.Add(new Rig.Footing { at = w.at + Vector3.up * 0.05f, facing = w.facing }); else Guess(all, To(p, s, w.at), w.facing + s.turn);
            if (all.Count > 0) { if (!moved) Guess(all, p.at, 0f); return Ours(all); } float far = Mathf.Clamp(p.reach * 0.7f, 6f, 40f);
            if (!moved) Aboard(all, p);
            for (int ring = 0; ring < 2; ring++) for (int k = 0; k < 4; k++) { float a = (k * 90f + ring * 45f) * Mathf.Deg2Rad; Guess(all, p.at + new Vector3(Mathf.Sin(a), 0, Mathf.Cos(a)) * far, a * Mathf.Rad2Deg + 180f); }
            Guess(all, p.at, 0f); return Ours(all);
        }
        /// <summary>A place by the border: the spots on its own side first. Set down on the other, one stands in a land that knows nothing of it.</summary>
        static List<Rig.Footing> Ours(List<Rig.Footing> all)
        {
            var world = Here.rig != null ? Here.rig.streamer : null; if (world == null || noDecks) return all; var near = new List<Rig.Footing>(); var over = new List<Rig.Footing>();
            foreach (var f in all) { string l = world.LandAt(f.at); if (l == null || l == Here.Land_) near.Add(f); else over.Add(f); }
            near.AddRange(over); return near;
        }
        const float Sea = 0.1f;
        static readonly bool noDecks = System.Array.IndexOf(System.Environment.GetCommandLineArgs(), "-nodecks") >= 0;
        /// <summary>A place on open water with no way in of its own: one comes to its deck, by what is to be done there. Guess looks for a floor near the bed only, and a boat on deep water lies far above that.</summary>
        static void Aboard(List<Rig.Footing> into, Place p)
        {
            if (noDecks) return; var world = Here.rig != null ? Here.rig.streamer : null; if (world == null) return; bool hot;
            foreach (var t in p.things)
            {
                if (t.room.Length > 0 || t.inside.Length > 0) continue; float bed = world.CoarseHeight(t.at.x, t.at.z), top = Waters.Over(new Vector3(t.at.x, bed, t.at.z), out hot); if (top < bed && bed < -1.5f) top = Sea; /* only the water near the cultivator is known, and they are still far off */ if (hot || float.IsNaN(bed) || top < bed + 1.4f) continue;
                into.Add(new Rig.Footing { at = new Vector3(t.at.x, top + 0.9f, t.at.z), facing = float.IsNaN(t.yaw) ? 0f : t.yaw }); // from 1.9 m over the water down to 0.3 under it: a deck, a raft or a boat's boards
            }
        }
        static void Guess(List<Rig.Footing> into, Vector3 at, float facing)
        {
            var world = Here.rig != null ? Here.rig.streamer : null; float y = world != null ? world.CoarseHeight(at.x, at.z) : float.NaN; if (float.IsNaN(y)) y = at.y; if (float.IsNaN(facing)) facing = 0f;
            foreach (float up in Heights) into.Add(new Rig.Footing { at = new Vector3(at.x, y + up, at.z), facing = facing });
        }
        /// <summary>They are nowhere near that place.</summary>
        internal static bool Off(string place, Vector3 you) { if (Here != null) foreach (var p in Here.places) if (p.Spot && p.name == place) return Flat(p.at, you) > Mathf.Max(p.reach, p.wide) + 80f && Flat(p.middle, you) > p.wide + 80f; return false; }

        // ------------------------------------------------------------ what stands beside somebody

        /// <summary>Where a place that moves stands today, for its mark on the map; false for one that does not move, or whose stop nobody has laid out.</summary>
        internal static bool Moved(string place, out Vector3 at) { at = Vector3.zero; var p = Named(place); Stop s; if (p == null || p.want.Length == 0 || !p.stops.TryGetValue(p.want, out s)) return false; at = To(p, s, p.laidAt); return true; }

        /// <summary>A place of this land by its id, or null.</summary>
        internal static Place Named(string place) { if (Here != null) foreach (var p in Here.places) if (p.Spot && p.name == place) return p; return null; }

        /// <summary>What the layout has to say of a kept thing: `{ "at": [E, N], "up": 0, "facing": 90, "model": "goodsCrates", "bed": false }`, or null.</summary>
        internal static JsonValue KeptAt(Place p, string id) { JsonValue v; return p.kept.TryGetValue(id, out v) ? v : null; }
        /// <summary>That spot in the world, with the place where it stands today.</summary>
        internal static bool KeptSpot(Place p, JsonValue v, out Vector3 at, out float yaw)
        {
            at = Vector3.zero; yaw = Hunts.F(v, "facing") + 180f; if (!v.Has("at")) return false; at = EN(v["at"]); Stop s; if (p.stops.TryGetValue(p.stop, out s)) { at = To(p, s, at); yaw += s.turn; } Vector3 on;
            if (!About(at, Hunts.F(v, "up"), out on)) return false; at = on; return true;
        }

        /// <summary>Where a person or a thing of a place has its spot, for what is put beside it: false while the ground, or the house it is in, is not there. `thing`: it is one; `within`: it is in a house or under the ground.</summary>
        internal static bool Stood(Place p, string who, float high, out Vector3 at, out float yaw, out bool thing, out bool within)
        {
            at = Vector3.zero; yaw = 0f; thing = within = false; if (p == null || p.run != null) return false;
            foreach (var t in p.things) if (t.id == who) { thing = true; within = t.room.Length > 0 || t.inside.Length > 0; yaw = float.IsNaN(t.yaw) ? 0f : t.yaw; return (within || Underground.Now == null) && Stands(p, t, high, out at) && (within || t.found); }
            foreach (var one in p.people)
            {
                if (one.id != who) continue; Turn best = null; foreach (var t in one.day) if (t.room.Length == 0 && t.inside.Length == 0 && t.does != "sleeps" && (best == null || best.walk != null && t.walk == null)) best = t; // where they stand by day, not where they walk
                if (best != null) { yaw = best.yaw; return Underground.Now == null && About(best.at, best.up, out at); }
                within = true; if (one.day.Count == 0) return false; var now = one.now ?? one.day[0]; if (now.inside.Length > 0) { string act; return Under == now.inside && Spot(who, out at, out yaw, out act); }
                foreach (var r in p.rooms)
                {
                    if (r.id != now.room) continue; var d = DoorOf(r); if (d == null || d.Plan == null || !d.Occupied) return false;
                    foreach (string act in new[] { "keep", "stand", "sit" }) foreach (var q in d.Plan.places) if (q.act == act) { at = d.transform.TransformPoint(q.at); var f = d.transform.TransformDirection(Vector3.Scale(q.facing, new Vector3(Mathf.Sign(d.transform.lossyScale.x), 1, 1))); yaw = Mathf.Atan2(f.x, f.z) * Mathf.Rad2Deg; return true; }
                }
                return false;
            }
            return false;
        }
    }
}
