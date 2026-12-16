// What a region's own plan says stands where (Assets/World/Regions/<region>.json), for every region but the Foothills,
// whose lone places were each built by hand (FoothillsPlaces.cs):
//
//   "places"   landmarks and other things out in the country: { id, name, model, size [width, depth, height], near [east,
//              north], from, to, rise, on, clear, path, wide, keeps, tree }. `on` is "hill", "shore" or "level"; `keeps` is the
//              website's landmark, hidden place or lair that it is; `tree` grows a tree there instead of setting a model.
//   "seats"    quiet places to sit: { id, name, at, within, on }, where `on` is "shore", "hill", "wood" or "field"
//   "hunts"    the website's hunting grounds, by id; "banks" and "plots" { name, at }; "mines" where the ore is thickest
//
// Also here: rivers that cross from one region into the next. The first built writes down how high each river stands where
// it crosses; the next one's water is brought to meet it.
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using AscendantDao.Crossplay;
using UnityEngine;

namespace AscendantDao.EditorTools
{
    public static partial class FoothillsBuilder
    {
        // ------------------------------------------------------------------ places

        static float ToShore(Vector2 p, float far)
        {
            for (float r = 1f; r <= far; r += 2f) for (int a = 0; a < 12; a++) { var q = p + FwdOf(a * 30f) * r; if (WaterHere(q.x, q.y)) return r; }
            return far;
        }

        static void PlannedPlaces(System.Random rnd)
        {
            var list = land.plan["places"]; if (list == null) return;
            foreach (var j in list.Items)
            {
                string id = j["id"].AsString(), name = j["name"].AsString(), on = j["on"] != null ? j["on"].AsString() : "level";
                var size = j["size"].Items; float w = (float)size[0].Number, d = (float)size[1].Number, h = (float)size[2].Number, big = Mathf.Max(w, d);
                System.Func<Vector2, Vector2, float> score = (p, o) =>
                {
                    float flat = -Rise(p, big * 0.5f + 2f);
                    if (on == "hill") return (Hat(p.x, p.y) - Around(p, 45f)) * 1.2f + flat;
                    if (on == "shore") { float far = ToShore(p, big * 0.5f + 30f) - big * 0.5f; return far < 1.5f ? -99f : flat - far * 0.35f; }
                    return flat * 1.6f;
                };
                System.Func<Vector2, Vector2> faces = null; if (on == "hill") faces = Down; else if (on == "shore") faces = p => ToWater(p, big);
                var f = Raise(j["model"] != null ? j["model"].AsString() : "pineSeat", "shrine", w, d, h, U(EN(j["near"])), Num(j, "from", 0), Num(j, "to", 120), Num(j, "rise", 2f), rnd, score, faces, false);
                var pl = Put(id, name, f, f == null ? Vector2.up : FrontOf(f)); if (pl == null) continue;
                if (j["clear"] != null) Open(pl.c, big * 0.5f + Num(j, "clear", 6), 0.2f);
                float out_ = d * 0.5f + 2.5f; if (on == "shore") out_ = -out_; // one comes to the waterside from the land
                if (j["path"] != null) PathTo(id, name, pl.c + pl.front * out_, Num(j, "path", 400), Num(j, "wide", 1.8f));
            }
        }

        static JsonValue PlanOf(string id) { var list = land.plan["places"]; if (list != null) foreach (var j in list.Items) if (j["id"].AsString() == id) return j; return null; }

        static void DressPlanned(Place p, Vector2 side, System.Random rnd)
        {
            var j = PlanOf(p.id); if (j == null) return;
            var t = j["tree"]; if (t != null) Grow("trees/" + t["kind"].AsString(), p.c, Num(t, "height", 12), rnd, 0.35f);
            var about = j["about"]; if (about == null) return; // { what, at [to its right, in front], turn }
            foreach (var a in about.Items)
            {
                var at = a["at"].Items; var q = p.c + side * (float)at[0].Number + p.front * (float)at[1].Number; string what = a["what"].AsString();
                if (!float.IsNaN(waterAt[Cell(q.x, q.y)]) || Blocked(q, 0.3f, p.foot)) continue;
                if (what.StartsWith("trees/")) Grow(what, q, Num(a, "height", 7), rnd); else Stand(what, q, YawOfDir(p.front) + Num(a, "turn", 0));
            }
        }

        // ------------------------------------------------------------------ kept places

        /// <summary>The website's landmarks, hidden place and lair, where the plan has put them.</summary>
        static void KnownPlanned(Dictionary<string, Vector2[]> known)
        {
            var list = land.plan["places"]; if (list == null) return;
            foreach (var j in list.Items) { if (j["keeps"] == null) continue; var p = places.Find(q => q.id == j["id"].AsString()); if (p != null) known[j["keeps"].AsString()] = new[] { p.c, p.front }; }
        }

        /// <summary>A named list of points in the plan ("banks", "plots"); empty where it has none.</summary>
        static void Planned(string what, out string[] names, out Vector2[] where)
        {
            var n = new List<string>(); var at = new List<Vector2>(); var list = land.plan[what];
            if (list != null) foreach (var j in list.Items) { n.Add(j["name"].AsString()); at.Add(EN(j["at"])); }
            names = n.ToArray(); where = at.ToArray();
        }

        static float FromMines(Vector2 p)
        {
            float best = float.MaxValue; var list = land.plan["mines"]; if (list != null) foreach (var m in list.Items) best = Mathf.Min(best, Vector2.Distance(p, U(EN(m))));
            return best;
        }

        static void SeatsPlanned(System.Random rnd, System.Func<Vector2, int, float, bool> quiet, System.Action<Reserved, float> seat, float room)
        {
            var list = land.plan["seats"]; if (list == null) return;
            foreach (var j in list.Items)
            {
                string on = j["on"].AsString(); float view = on == "wood" ? 9f : 50f; System.Func<Vector2, Vector2> front = on == "shore" ? (System.Func<Vector2, Vector2>)(p => ToWater(p, 14f)) : on == "wood" ? (System.Func<Vector2, Vector2>)Down : BestOutlook;
                seat(Reserve(rnd, "seat", j["id"].AsString(), j["name"].AsString(), "", room, new Rule { near = U(EN(j["at"])), within = Num(j, "within", 300), tries = 9000, front = front, score = (p, k) =>
                {
                    if (!quiet(p, k, on == "wood" ? 22f : 34f)) return 0f;
                    if (on == "wood") return WoodNoise(p) - 0.3f;
                    if (on == "shore" && (fromWater[k] < 3f || fromWater[k] > 10f)) return 0f;
                    float over = Hat(p.x, p.y) - Around(p, 60f); if (on == "hill" && over < 1.2f) return 0f;
                    float see = Outlook(p, front(p)); return see < 60f ? 0f : see / 250f + (on == "hill" ? over / 12f : 0.3f);
                } }), view);
            }
        }

        // ------------------------------------------------------------------ rivers over the border

        /// <summary>The world's rivers, and the canals people have dug in this region ("canals" in its plan), written the same way: map column and row, half width, bed and level, every 8 m.</summary>
        static List<JsonValue> WithCanals(IEnumerable<JsonValue> rivers)
        {
            var all = new List<JsonValue>(rivers); var list = land.plan["canals"]; if (list == null) return all;
            var c = CultureInfo.InvariantCulture;
            foreach (var j in list.Items)
            {
                var pts = new List<Vector2>(); foreach (var p in j["points"].Items) pts.Add(EN(p));
                pts = Resample(Chaikin(pts, 3), 8f); string half = (Num(j, "half", 5) / step).ToString("0.0000", c), level = Num(j, "level", 0).ToString("0.00", c);
                all.Add(JsonValue.Parse("{\"id\":\"" + j["id"].AsString() + "\",\"points\":[" + string.Join(",", pts.ConvertAll(p => "[" + (ox + p.x / step).ToString("0.0000", c) + "," + (oy - p.y / step).ToString("0.0000", c) + "," + half + ",0," + level + "]").ToArray()) + "]}"));
            }
            return all;
        }

        /// <summary>A town's streets as its plan draws them.</summary>
        static void PlannedStreets(JsonValue town, JsonValue site)
        {
            var list = town["lanes"]; if (list == null) return; int n = 0;
            foreach (var j in list.Items)
            {
                var pts = new List<Vector2>(); foreach (var p in j["points"].Items) pts.Add(U(EN(p)));
                roads.Add(new Road { id = site["id"].AsString() + "Street" + n++, name = j["name"].AsString(), kind = "street", width = Num(j, "width", 5), grade = 0.125f, pts = pts });
            }
        }

        /// <summary>Where a river crosses out of a region or into it, and how high it stands there.</summary>
        struct RiverEdge { public string river; public Vector2 at; public float level; }

        static readonly List<RiverEdge> crossings = new List<RiverEdge>(), theirs = new List<RiverEdge>();

        static string EdgeFile(string id) { return Built + id + "/edges.json"; }

        /// <summary>Before a region is built: what its neighbours have already settled.</summary>
        static void ReadEdges()
        {
            crossings.Clear(); theirs.Clear();
            foreach (var id in Lands.World.ids)
            {
                if (id == land.id || !File.Exists(EdgeFile(id))) continue;
                foreach (var j in JsonValue.Parse(File.ReadAllText(EdgeFile(id)))["rivers"].Items) theirs.Add(new RiverEdge { river = j["id"].AsString(), at = EN(j["at"]), level = Num(j, "level", 0) });
            }
        }

        static void WriteEdges()
        {
            var c = CultureInfo.InvariantCulture;
            File.WriteAllText(EdgeFile(land.id), "{\"rivers\":[" + string.Join(",", crossings.ConvertAll(k => "{\"id\":\"" + k.river + "\",\"at\":[" + k.at.x.ToString("0.0", c) + "," + k.at.y.ToString("0.0", c) + "],\"level\":" + k.level.ToString("0.000", c) + "}").ToArray()) + "]}");
        }

        /// <summary>Brings a river to the height its neighbour left it at, over the reach next to the border; it still never runs uphill.</summary>
        static void MeetNeighbours(string river, List<Vector2> pts, float[] level)
        {
            const float Reach = 260f; int n = pts.Count;
            for (int s = 1; s < n; s++)
            {
                bool before = InSquare(pts[s - 1]), now = InSquare(pts[s]); if (before == now) continue;
                var en = -(pts[s - 1] + pts[s]) * 0.5f; float mine = (level[s - 1] + level[s]) * 0.5f, best = 60f; RiverEdge with = default(RiverEdge);
                foreach (var t in theirs) { float d = Vector2.Distance(t.at, en); if (t.river == river && d < best) { best = d; with = t; } }
                if (with.river != null)
                {
                    float off = with.level - mine, along = 0; int step = now ? 1 : -1;
                    for (int q = now ? s : s - 1; q >= 0 && q < n && InSquare(pts[q]); q += step)
                    {
                        level[q] += off * (1f - Mathf.SmoothStep(0, 1, along / Reach));
                        // Coming in lower, the rest stays under it; going out higher, the rest stays over it.
                        if (now) level[q] = Mathf.Min(level[q], with.level); else level[q] = Mathf.Max(level[q], with.level);
                        int to = q + step; if (to >= 0 && to < n) along += Vector2.Distance(pts[q], pts[to]);
                    }
                    level[now ? s - 1 : s] = with.level;
                    report.Add("    " + river + " meets its neighbour's water at " + en.x.ToString("0") + " E, " + en.y.ToString("0") + " N: " + with.level.ToString("0.0") + " m, where it would have been " + mine.ToString("0.0") + " m");
                    mine = with.level;
                }
                crossings.Add(new RiverEdge { river = river, at = en, level = mine });
            }
        }
    }
}
