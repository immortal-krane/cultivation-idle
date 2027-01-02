// The things of an ordinary house, a town's shop, a market stall or a mine: its counter, its stove, a bed, a shelf. What one of them says and does
// is the engine's, by what the building is (src/steam/doorRoom.ts, kind "room"); this only knows which house one is in and which piece of
// furniture is before one. Both are in Core, so that they can be tried without Unity: HouseTrades.cs has the word for a house, HouseKinds.cs what
// stands for each thing in it. A room whose model names its things ("use") goes before that.
//
// The engine answers for the kinds of building that have been let into the game, and with nothing for the rest. It is asked for a house's words in
// their order ("weapons", then "mixed"), and the first it knows is the house's; where it knows none, nothing is shown.
using System;
using System.Collections.Generic;
using UnityEngine;

namespace AscendantDao.Game
{
    static class RoomThings
    {
        // ------------------------------------------------------------------ which house it is

        static readonly Dictionary<Component, string> chains = new Dictionary<Component, string>();
        /// <summary>The words for a house, best first. What stands in it is looked at once its room is in.</summary>
        static string Words(Doorway d)
        {
            string all; if (chains.TryGetValue(d, out all)) return all; int looms = 0, books = 0, beds = 0;
            if (d.Plan != null) { foreach (var q in d.Plan.places) if (q.act == "sleep") beds++; if (d.use.Length == 0 || d.use == "house") { float floor = Floor(d.Plan); foreach (var b in Boxes(d.Plan)) { string w = HouseKinds.Piece(b, floor); if (w == "loom") looms++; else if (w == "books") books++; } } }
            all = HouseTrades.Words(d.kind.ToString(), d.use, d.trade, d.title, d.room, d.deal, looms, books, beds); if (d.Plan != null) { if (chains.Count > 300) chains.Clear(); chains[d] = all; } return all;
        }

        /// <summary>What the engine said of a word: whether it knows such a house. Not there: not asked yet, or no answer yet.</summary>
        static readonly Dictionary<string, bool> knows = new Dictionary<string, bool>();
        static readonly Dictionary<string, float> asked = new Dictionary<string, float>();

        /// <summary>The first of the words the engine knows, or null: `sure` when it knows none of them, not when it has yet to answer.</summary>
        static string First(SaveKeeper keeper, string words, Vector3 stands, int seed, out bool sure)
        {
            sure = false;
            foreach (var w in words.Split(' '))
            {
                string thing = HouseKinds.KindOf(w) == null ? null : HouseKinds.Asks(w); if (thing == null) continue; bool yes; if (knows.TryGetValue(w, out yes)) { if (yes) return w; continue; }
                float when; if (asked.TryGetValue(w, out when) && Time.unscaledTime < when) return null; asked[w] = Time.unscaledTime + 5f; string id = Id(keeper, stands, w, thing, seed), of = w; if (id == null || keeper.Engine == null) return null;
                keeper.Engine.Beside("room", id, v => { if (v == null) return; var line = v["line"]; knows[of] = line != null && line.AsString().Length > 0; }); return null;
            }
            sure = true; return null;
        }
        internal static string Word(SaveKeeper keeper, Doorway d, out bool sure) { sure = true; return Elsewhere(d) ? null : First(keeper, Words(d), d.transform.position, d.seed, out sure); }
        /// <summary>The id of the counter of a sect's hall, or null: another kind of house, or the engine has yet to say that it knows this one.</summary>
        internal static string HallCounter(SaveKeeper keeper, Doorway d)
        {
            var land = Land.Now; if (land == null || land.spots.Length == 0 || Elsewhere(d)) return null; bool sure; string word = Word(keeper, d, out sure);
            return word != null && HouseKinds.KindOf(word) == "sect" ? Id(keeper, d.transform.position, word, "counter", d.seed) : null;
        }
        /// <summary>The academy's own rooms have their things and their people from School.cs. Its kitchen and its pupils' room have more besides.</summary>
        static bool Elsewhere(Doorway d) { return School.Keeps(d.use) && d.use != "schoolKitchen" && d.use != "pupils"; }

        /// <summary>The counter of this house has a page of its own in the engine, with the market behind it: then its keeper is not asked for the town's (Doorway.Keeper).</summary>
        internal static bool Counter(Doorway d)
        {
            if (d.use == "auction" || d.Plan == null || Elsewhere(d)) return false; List<HouseKinds.Found> all; if (!known.TryGetValue(d, out all)) return false; foreach (var f in all) if (f.reach > 2f) return true; return false; // what is found at the keeper's own mark (HouseKinds.Find)
        }
        /// <summary>The same for a stall they stand before. Folk.cs asks it before it takes the stallholder (docs/world-plan/improve/HOUSES.md).</summary>
        internal static bool Stall(SaveKeeper keeper, Vector3 you) { StreetThings.One o; bool sure; return StreetThings.Near(you, out o) && o.words.StartsWith("stall", StringComparison.Ordinal) && Land.Now != null && Land.Now.spots.Length > 0 && First(keeper, o.words, o.at, o.seed, out sure) != null; }

        // ------------------------------------------------------------------ what stands in it

        static readonly Dictionary<Component, List<HouseKinds.Found>> known = new Dictionary<Component, List<HouseKinds.Found>>();

        /// <summary>Every thing of a room in its place, in the room's own frame. Found once for each house.</summary>
        internal static List<HouseKinds.Found> Things(Component house, RoomPlan plan, string word, Bounds within)
        {
            List<HouseKinds.Found> all; if (known.TryGetValue(house, out all)) return all; if (known.Count > 200) known.Clear();
            Vector3 lo = within.min, hi = within.max; var lost = new List<string>(); all = known[house] = HouseKinds.Find(word, Boxes(plan), Marks(plan), Floor(plan), lo.x, lo.z, hi.x, hi.z, RoomDress.SizeOf, null, Stairs(house, plan), lost);
            if (lost.Count > 0) Debug.LogWarning("[rooms] " + plan.name + " as " + word + ": the stair leaves no place for " + string.Join(", ", lost)); return all;
        }
        /// <summary>What hangs in a hunter's cabin besides, or nothing: looked at only, so it is not among the room's things.</summary>
        internal static List<HouseKinds.Found> Hung(Doorway door, RoomPlan plan, List<HouseKinds.Found> there)
        {
            if (!HouseKinds.Hunters(door.room)) return new List<HouseKinds.Found>(); Vector3 lo = door.within.min, hi = door.within.max;
            return HouseKinds.Hang(UpperFloors.ModelsOf("cabin"), there, Boxes(plan), Marks(plan), Floor(plan), lo.x, lo.z, hi.x, hi.z, RoomDress.SizeOf, Stairs(door, plan));
        }
        /// <summary>The places of a room as Core knows them, each with its own number.</summary>
        internal static HouseKinds.Mark[] Marks(RoomPlan plan)
        {
            var marks = new HouseKinds.Mark[plan.places.Length];
            for (int i = 0; i < marks.Length; i++)
            {
                var q = plan.places[i]; int n = q.way != null ? q.way.Length : 0; var way = new float[n * 2]; for (int k = 0; k < n; k++) { way[k * 2] = q.way[k].x; way[k * 2 + 1] = q.way[k].z; }
                marks[i] = new HouseKinds.Mark { act = q.act, look = q.look, x = q.at.x, y = q.at.y, z = q.at.z, way = way };
            }
            return marks;
        }
        /// <summary>What of a room stops one, in the room's own frame, mirrored or not.</summary>
        static HouseKinds.Box[] Boxes(RoomPlan plan)
        {
            if (plan.solid == null) return new HouseKinds.Box[0]; var from = plan.solid.GetComponents<BoxCollider>(); var o = new HouseKinds.Box[from.Length]; Vector3 by = plan.solid.transform.localScale, off = plan.solid.transform.localPosition;
            for (int i = 0; i < o.Length; i++) { var c = Vector3.Scale(from[i].center, by) + off; var s = from[i].size * 0.5f; o[i] = new HouseKinds.Box { x0 = c.x - s.x, y0 = c.y - s.y, z0 = c.z - s.z, x1 = c.x + s.x, y1 = c.y + s.y, z1 = c.z + s.z }; }
            return o;
        }
        /// <summary>The stairs of the building this room is in, in the room's own frame: they are slopes of the house and not among the room's boxes, and a stove was put on one.</summary>
        static List<HouseKinds.Box> Stairs(Component house, RoomPlan plan)
        {
            var d = house as Doorway; if (d == null || d.transform.parent == null) return null; var o = new List<HouseKinds.Box>(); var to = plan.transform.worldToLocalMatrix;
            foreach (var c in d.transform.parent.GetComponentsInChildren<MeshCollider>())
            {
                if (!c.name.Contains("_RAMP") || c.sharedMesh == null || !d.Under(c.bounds.center)) continue; var b = c.sharedMesh.bounds; var m = to * c.transform.localToWorldMatrix; Vector3 lo = Vector3.one * float.MaxValue, hi = -lo;
                for (int i = 0; i < 8; i++) { var p = m.MultiplyPoint3x4(b.center + Vector3.Scale(b.extents, new Vector3((i & 1) == 0 ? -1f : 1f, (i & 2) == 0 ? -1f : 1f, (i & 4) == 0 ? -1f : 1f))); lo = Vector3.Min(lo, p); hi = Vector3.Max(hi, p); }
                o.Add(new HouseKinds.Box { x0 = lo.x, y0 = lo.y, z0 = lo.z, x1 = hi.x, y1 = hi.y, z1 = hi.z });
            }
            return o;
        }
        internal static float Floor(RoomPlan plan) { float y = float.MaxValue; foreach (var q in plan.places) if (q.act != "use") y = Mathf.Min(y, q.act == "sleep" ? q.at.y - 0.5f : q.at.y); return y == float.MaxValue ? 0f : y; }

        // ------------------------------------------------------------------ what is before them

        /// <summary>What of a room or a street is before them: the id for the engine and where it is, or false.</summary>
        internal static bool Beside(SaveKeeper keeper, Vector3 you, out string id, out Vector3 at, out float yaw)
        {
            id = null; at = Vector3.zero; yaw = 0f; var land = Land.Now; if (land == null || land.spots.Length == 0) return false; /* only where something new is switched on */ var u = Underground.Now; bool sure;
            if (u != null)
            {
                if (u.Plan == null || u.place.Length > 0) return false; string cave = First(keeper, HouseTrades.Cave(u.room, u.title), u.Mouth, u.seed, out sure); if (cave == null) return false;
                return In(keeper, u, u.Plan, cave, new Bounds(Vector3.zero, new Vector3(200f, 60f, 200f)), u.seed, u.Mouth, you, ref id, ref at, ref yaw);
            }
            foreach (var d in Doorway.All)
            {
                if (d == null || Elsewhere(d)) continue;
                if (d.Occupied && d.Plan != null) { string word = Word(keeper, d, out sure); return word != null && In(keeper, d, d.Plan, word, d.within, d.seed, d.transform.position, you, ref id, ref at, ref yaw); }
                // A home is knocked at from outside: right before its leaves.
                if (d.Great || d.kind != Doorway.Kind.Home || d.use.Length > 0) continue; var to = d.DoorAt - you; if (Mathf.Abs(to.y) > 1.2f) continue; to.y = 0f; if (to.sqrMagnitude > 1.7f * 1.7f) continue;
                string home = Word(keeper, d, out sure); if (home == null || !Has(home, "door")) return false; at = d.DoorAt; yaw = Mathf.Atan2(to.x, to.z) * Mathf.Rad2Deg; id = Id(keeper, d.transform.position, home, "door", d.seed); return id != null;
            }
            StreetThings.One one; if (!StreetThings.Near(you, out one)) return false; string outside = First(keeper, one.words, one.at, one.seed, out sure); if (outside == null) return false;
            at = one.at; var there = at - you; yaw = Mathf.Atan2(there.x, there.z) * Mathf.Rad2Deg; id = Id(keeper, one.at, outside, one.thing, one.seed); return id != null;
        }
        static bool Has(string word, string thing) { foreach (var r in HouseKinds.RowsOf(HouseKinds.KindOf(word))) if (r.thing == thing) return true; return false; }

        /// <summary>Which thing they stand before, or -1, and how far off its edge they are.</summary>
        static int Nearest(List<HouseKinds.Found> all, Vector3 p, out float off)
        {
            int near = -1; float best = 1f; off = 0f;
            for (int i = 0; i < all.Count; i++) { var f = all[i]; if (Mathf.Abs(f.y - p.y) > 1.5f) continue; float x = Mathf.Max(0f, Mathf.Abs(f.x - p.x) - f.hx), z = Mathf.Max(0f, Mathf.Abs(f.z - p.z) - f.hz), away = Mathf.Sqrt(x * x + z * z); if (away / f.reach < best) { best = away / f.reach; off = away; near = i; } }
            return near;
        }

        /// <summary>Whether a thing of this room is nearer to them than the room's own place to work (Acts.Workplace), which took the key from all that stood within
        /// 2.2 m of it. At an inn the two are one place: there the stove's page goes first, for one cooks from it too, and it has more besides.</summary>
        internal static bool Nearer(SaveKeeper keeper, Doorway d, Vector3 you, float than, string craft)
        {
            var land = Land.Now; if (land == null || land.spots.Length == 0 || d.Plan == null) return false; bool sure; string word = Word(keeper, d, out sure); if (word == null) return false;
            var all = Things(d, d.Plan, word, d.within); float off; int i = Nearest(all, d.Plan.transform.InverseTransformPoint(you), out off); if (i < 0) return false;
            return off < than - 0.05f || off <= than + 0.05f && craft == "cuisine" && all[i].thing == "stove";
        }

        static bool In(SaveKeeper keeper, Component house, RoomPlan plan, string word, Bounds within, int seed, Vector3 stands, Vector3 you, ref string id, ref Vector3 at, ref float yaw)
        {
            var all = Things(house, plan, word, within); float off; int near = Nearest(all, plan.transform.InverseTransformPoint(you), out off);
            if (near < 0) return false; at = plan.transform.TransformPoint(new Vector3(all[near].x, all[near].y, all[near].z)); var to = at - you; yaw = Mathf.Atan2(to.x, to.z) * Mathf.Rad2Deg; id = Id(keeper, stands, word, all[near].thing, seed); return id != null;
        }

        /// <summary>"land/town/use/thing@hour#seed", or null where no town is.</summary>
        static string Id(SaveKeeper keeper, Vector3 stands, string use, string thing, int seed)
        {
            string land = TileStreamer.HereId, town = Town(keeper, land, stands); return town == null ? null : land + "/" + town + "/" + use + "/" + thing + "@" + School.Hour + "#" + seed;
        }

        /// <summary>One sits down at it: of all it lets one do, nothing else is answered with words alone (doorRoom.ts, "sit").</summary>
        internal static bool Seat(string id)
        {
            var p = id.Split('/'); if (p.Length < 4) return false; int b = p[3].IndexOf('@'); string thing = b > 0 ? p[3].Substring(0, b) : p[3]; if (thing == "tea" || thing == "seat" || thing == "cushion" || thing == "mat") return true; string kind = HouseKinds.KindOf(p[2]);
            if (thing == "table" || thing == "desk") return Array.IndexOf(new[] { "inn", "home", "farm", "eatery", "shrine", "library", "hall" }, kind) >= 0; // at an appraiser's table and a guild's desk one stands
            return (thing == "bench" || thing == "benches") && Array.IndexOf(new[] { "arena", "pavilion", "garden", "bathhouse", "ferryOffice" }, kind) >= 0; // anywhere else a bench is for work
        }

        static string townOf; static Vector3 townAt; static string townIn = "";
        /// <summary>The town or village a house belongs to: the nearest of its land. The land's own town goes by the land's name.</summary>
        static string Town(SaveKeeper keeper, string land, Vector3 at)
        {
            if (land == townIn && (at - townAt).sqrMagnitude < 1f) return townOf; townIn = land; townAt = at; townOf = null; float most = float.MaxValue; if (keeper.places == null) return null;
            foreach (var p in keeper.places)
            {
                if (p.region != land) continue; bool main = p.id == SaveKeeper.Arrival; if (!main && !p.id.StartsWith("town:", System.StringComparison.Ordinal)) continue;
                var d = p.centre - at; d.y = 0f; if (d.sqrMagnitude >= most) continue; most = d.sqrMagnitude; townOf = main ? land : p.id.Substring(5);
            }
            return townOf;
        }
    }
}
