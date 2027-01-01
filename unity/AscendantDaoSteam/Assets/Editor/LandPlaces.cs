// What a region's own plan says stands where (Assets/World/Regions/<region>.json), for every region but the Foothills,
// whose lone places were each built by hand (FoothillsPlaces.cs):
//
//   "places"   landmarks and other things out in the country: { id, name, model, size [width, depth, height], near [east,
//              north], from, to, rise, on, facing (a compass bearing),
//              use (the room inside, by its name in the kit), exact (just there, on ground already levelled), clear, path, wide, keeps, tree }. `on` is "hill", "shore" or "level"; `keeps` is the
//              website's landmark, hidden place or lair that it is; `tree` grows a tree there instead of setting a model.
//   "waterside" what stands at the water's edge with its front to the land: { models, near, to, count, apart, over, rides }:
//              `over` is how far its middle is out from the shore, `rides` how high its foot is over the water
//   "isles"    { id, name, model, size, near, radius, keeps, walk }: an island made in a lake, a building on it and a stone walk
//              out to it; with walk false, a thing frozen into the lake's own ice
//   "seats"    quiet places to sit: { id, name, at, within, on }, where `on` is "shore", "hill", "wood" or "field"; "face": [east, north] is what one sits down to look at, "view" how many metres of trees are kept out of the way (50, or 9 in a wood)
//   "climb"    how far from a road a secret of the heights may lie, in metres
//   "hunts"    the website's hunting grounds, by id; "banks" and "plots" { name, at }; "mines" where the ore is thickest
//
// Also here: rivers that cross from one region into the next. The first built writes down how high each river stands where
// it crosses; the next one's water is brought to meet it.
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using AscendantDao.Crossplay;
using UnityEditor;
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
            drawnOff.Clear(); foreach (var w in climbed) Walked(w.Key, w.Value); Isles(); OnPosts(); Boardwalks(); WalkSteps(); Waterside(rnd); var list = land.plan["places"]; if (list == null) { LanesNow(); return; } var newer = OfNew("places"); // NewLanes.cs
            foreach (var j in list.Items)
            {
                if (j["id"] != null && newer.Contains(j["id"].AsString())) LanesNow();
                if (j["exact"] != null) { Exactly(j); StandsIn(feet[feet.Count - 1], j["name"].AsString()); continue; }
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
                if (j["facing"] != null) { float to = Num(j, "facing", 180) * Mathf.Deg2Rad; var look = (U(new Vector2(Mathf.Sin(to), Mathf.Cos(to))) - U(Vector2.zero)).normalized; faces = p => look; }
                var f = Raise(j["model"] != null ? j["model"].AsString() : "pineSeat", "shrine", w, d, h, U(EN(j["near"])), Num(j, "from", 0), Num(j, "to", 120), Num(j, "rise", 2f), rnd, score, faces, false); if (f != null && j["use"] != null) f.use = j["use"].AsString();
                var pl = Put(id, name, f, f == null ? Vector2.up : FrontOf(f)); if (pl == null) continue; DrawnOff(j, f, pl); // LandLoose.cs
                bool turned = j["wheelIn"] != null && IntoCanal(pl);
                if (j["clear"] != null) Open(pl.c, big * 0.5f + Num(j, "clear", 6), 0.2f);
                float out_ = d * 0.5f + 2.5f; if (on == "shore" && !turned) out_ = -out_; // one comes to the waterside from the land, where a turned mill has its door
                if (j["path"] != null) { float was = pathGrade; pathGrade = Num(j, "grade", was); if (j["way"] != null) { wayToday = new List<Vector2>(); foreach (var q in j["way"].Items) wayToday.Add(U(EN(q))); } PathTo(id, name, pl.c + pl.front * out_, Num(j, "path", 400), Num(j, "wide", 1.8f)); pathGrade = was; wayToday = null; } // "grade": a gentler footpath where the plan asks
            }
            LanesNow();
        }

        /// <summary>
        /// A town's own landing by its bridge (the plan's "landing": {"near": [E, N], "name": ...}): on the town's side of the water, in sight of the
        /// bridge nearest that point, where the bank is low and a street is at its back; planks, a boat tied up, and (QuayDress, QuayFolk) racks, baskets,
        /// barrels, a lantern, reeds, washing stones and the people who work there. Laid after the planned places, so none of them moves for it.
        /// </summary>
        static void TownLanding()
        {
            quays.Clear();
            var j = land.plan["landing"]; if (j == null) return;
            string name = j["name"] != null ? j["name"].AsString() : "the town landing"; var near = U(EN(j["near"]));
            BridgeRec br = null; float bd = 160f; foreach (var b in bridgeLog) { float d = Vector2.Distance((b.a + b.b) * 0.5f, near); if (d < bd) { bd = d; br = b; } }
            if (br == null) { report.Add("  " + name + ": no bridge within 160 m"); return; }
            Vector2 home = (br.a - near).sqrMagnitude < (br.b - near).sqrMagnitude ? br.a : br.b, other = home == br.a ? br.b : br.a;
            var across = (home - other).normalized; var along = new Vector2(-across.y, across.x); float best = float.MaxValue, far = 0, high = 0; var at = Vector2.zero; int tried = 0;
            foreach (int s in new[] { 1, -1 })
                for (float d = 14f; d <= 110f; d += 2f)
                {
                    // From inside the town out towards the water, to its first edge.
                    var o0 = home + along * s * d + across * 40f; float t = 0; while (t < 90f && !Standing(o0.x - across.x * t, o0.y - across.y * t)) t++; if (t >= 90f || t < 7f) continue;
                    var edge = o0 - across * t; var p = edge + across * 6f; tried++;
                    if (WaterHere(p.x, p.y) || NearBridge(p, 12f) || roadAt[Cell(p.x, p.y)] > 0.1f || used[Cell(p.x, p.y)] != 0 || feet.Exists(f => InFoot(f, p, 7f))) continue;
                    bool wet = true; for (float o = 1f; o <= 15f && wet; o += 2f) { var q = edge - across * o; if (!Standing(q.x, q.y) || NearBridge(q, 8f)) wet = false; }
                    if (!wet) continue;
                    float h = Hat(p.x, p.y) - waterAt[Cell(edge.x - across.x * 3f, edge.y - across.y * 3f)], sc = Mathf.Abs(h - 1.2f) * 5f + d * 0.12f;
                    float street = 40f; for (float o = 2f; o < 40f && street == 40f; o += 2f) if (roadAt[Cell(p.x + across.x * o, p.y + across.y * o)] > 0.1f) street = o; sc += street * 0.5f;
                    if (sc < best) { best = sc; at = p; far = d; high = h; }
                }
            // A town canal is narrow: the planks reach a third of the way at most (5 m), so the water stays open past them.
            float reach = Num(j, "reach", 5); lastJetty = new Vector4(float.NaN, 0, 0, 0);
            if (best == float.MaxValue || !Jetty(at, -across, reach) || float.IsNaN(lastJetty.x)) { report.Add("  " + name + ": no bank for it within 110 m of the bridge (" + tried + " places tried)"); return; }
            var q0 = new GateQuay { into = -across, shore = new Vector2(lastJetty.x, lastJetty.z), y = lastJetty.y, reach = reach }; quays.Add(q0);
            int boats = 0;
            for (int i = 0; i < 3 && boats < 3; i++)
                foreach (int s in new[] { 1, -1 })
                {
                    var b = q0.shore - across * (8f - i * 1.5f) + along * s * (3.6f + i * 4.4f); bool afloat = boats < 3; for (int k = 0; k < 8 && afloat; k++) { var q = b + FwdOf(k * 45f) * 2.4f; afloat = Standing(q.x, q.y) && !NearBridge(q, 3f); }
                    if (afloat) { boatAt.Add(new KeyValuePair<Vector2, float>(b, YawOfDir(across) + 6f * s + i * 9f)); boats++; }
                }
            Open(q0.shore + across * 6f, 8f, 0.4f);
            {
                // Stone steps down the bank beside the planks, to a slab at the water where the washing is done.
                var s0 = q0.shore - along * 5.5f + across * 3f; float t = 0; while (t < 12f && !Standing(s0.x - across.x * t, s0.y - across.y * t)) t += 0.25f;
                if (t < 12f)
                {
                    var e = s0 - across * t; float top = Hat(e.x + across.x * 1.2f, e.y + across.y * 1.2f), w = waterAt[Cell(e.x - across.x * 2f, e.y - across.y * 2f)];
                    if (!float.IsNaN(w) && top - w > 0.4f && top - w < 3.5f)
                    {
                        var rot = Quaternion.LookRotation(new Vector3(-across.x, 0, -across.y), Vector3.up); int steps = Mathf.CeilToInt((top - w - 0.12f) / 0.22f);
                        for (int i = 0; i <= steps; i++)
                        {
                            float y = Mathf.Max(w + 0.12f, top - i * 0.22f), run = i == steps ? 2.2f : 0.5f; var c = e + across * 1.0f - across * (i * 0.45f + run * 0.5f);
                            beams.Add(new Beam { c = new Vector3(c.x, y - 0.9f, c.y), rot = rot, size = new Vector3(3.2f, 1.8f, run + 0.02f), mat = "stone", deck = true });
                        }
                        report.Add("  " + name + ": " + steps + " stone steps down to a slab at the water, top at " + (-e.x).ToString("0.0") + " E, " + (-e.y).ToString("0.0") + " N, going down toward yaw " + YawOfDir(-across).ToString("0"));
                    }
                }
            }
            Walked("out on " + name, q0.shore + across * 8f, q0.shore - across * (reach - 1f));
            PathTo("townLanding", name, q0.shore + across * 9f, 200f, 2f);
            report.Add("  " + name + ": " + (-q0.shore.x).ToString("0") + " E, " + (-q0.shore.y).ToString("0") + " N, " + far.ToString("0") + " m from the bridge, its bank " + high.ToString("0.0") + " m over the water, " + boats + " boats tied up, planks " + reach.ToString("0") + " m");
        }

        /// <summary>A place put down where the plan says and nowhere else: in a city's square, on a landing.</summary>
        const float ReedDeck = 1.7f; // a reed hut's floor over the water it stands in (art/blender/steamkit/mire.py)
        static void Exactly(JsonValue j)
        {
            var c = U(EN(j["near"])); var size = Floats(j["size"]); var front = (U(Bearing(Num(j, "facing", 180))) - U(Vector2.zero)).normalized;
            var f = new Foot { c = c, yaw = Mathf.Atan2(-front.y, front.x) * Mathf.Rad2Deg, w = size[0], d = size[1], height = size[2], roof = 1f, cat = "shrine", face = 1, fixedY = true, y = Hat(c.x, c.y), model = (Older(j["model"].AsString()) ? "" : Drawn) + j["model"].AsString() };
            if (j["y"] != null) { f.aloft = Num(j, "y", f.y) > f.y + 2.5f; if (f.aloft || Mathf.Abs(Num(j, "y", f.y) - f.y) < 1f) f.y = Num(j, "y", f.y); } // up in the trees (LandTrees.cs); a tree itself stands on the ground there is
            if (j["model"].AsString() == "reedHut" && j["y"] == null && !WaterHere(c.x, c.y)) f.y -= ReedDeck - 0.15f; // built to stand in water: on a dry flat its deck was 1.7 m up, with a ladder nobody can climb
            if (j["use"] != null) f.use = j["use"].AsString(); feet.Add(f); newFeet.Add(f); Put(j["id"].AsString(), j["name"].AsString(), f, front);
        }

        /// <summary>Says what an exact place has been put down in: another footprint, a wall, or a road's middle line under it. It moves nothing; the plan's spot is the plan's to change
        /// (the same measured on the built land, from outside: unity/tools/exact-overlaps.mjs).</summary>
        static void StandsIn(Foot f, string name)
        {
            var into = new List<string>();
            foreach (var list in new[] { feet, walls }) foreach (var o in list)
                {
                    if (o == f || o == f.lot || o.lift > 0.01f || f.fixedY && o.fixedY && Mathf.Abs(o.y - f.y) > 3f || !Overlap(f, o, -0.2f)) continue; // a hand's breadth is no matter
                    float deep = 0.2f, thin = Mathf.Min(Mathf.Min(f.w, f.d), Mathf.Min(o.w, o.d)); while (deep + 0.2f < thin && Overlap(f, o, -deep - 0.2f)) deep += 0.2f; var p = places.Find(q => q.foot == o); // how much both could shrink and still touch
                    into.Add((p != null ? p.name : o.model ?? o.cat) + " at " + (-o.c.x).ToString("0") + " E, " + (-o.c.y).ToString("0") + " N, " + (deep + 0.2f >= thin ? "right through" : deep.ToString("0.0") + " m deep"));
                }
            Vector2 ax = Ax(f.yaw), az = Az(f.yaw);
            foreach (var r in roads) for (int i = 1; i < r.pts.Count; i++)
                {
                    bool under = false; float far = Vector2.Distance(r.pts[i - 1], r.pts[i]); if (Vector2.Distance(r.pts[i], f.c) > far + f.w + f.d) continue;
                    for (float t = 0f; t <= far && !under; t += 0.5f) { var q = Vector2.Lerp(r.pts[i - 1], r.pts[i], far < 0.01f ? 0f : t / far) - f.c; under = Mathf.Abs(Vector2.Dot(q, ax)) < f.d * 0.5f - 0.1f && Mathf.Abs(Vector2.Dot(q, az)) < f.w * 0.5f - 0.1f; }
                    if (under) { into.Add("the road " + (r.name ?? r.id)); break; }
                }
            if (into.Count > 0) report.Add("    STANDS IN: " + name + " is put down in " + string.Join("; ", into) + " (nothing was moved)");
        }

        static void Isles()
        {
            var list = land.plan["isles"]; if (list == null) return;
            foreach (var j in list.Items)
            {
                var c = U(EN(j["near"])); float r = Num(j, "radius", 9), wl = waterAt[Cell(c.x, c.y)]; if (float.IsNaN(wl)) { report.Add("    no water for an island at " + j["name"].AsString()); continue; }
                if (j["walk"] != null && !j["walk"].Bool)
                {
                    // It stands in the ice itself: no island, and no stones to get to it by.
                    var to = (-land.town - c).normalized; float s = Num(j, "size", 8);
                    var stuck = new Foot { c = c, yaw = Mathf.Atan2(-to.y, to.x) * Mathf.Rad2Deg, w = s, d = s, height = 2f, roof = 1f, cat = "shrine", face = 1, fixedY = true, y = wl, model = Drawn + j["model"].AsString() };
                    feet.Add(stuck); Put(j["id"].AsString(), j["name"].AsString(), stuck, to); continue;
                }
                for (float x = -r - 9f; x <= r + 9f; x++)
                    for (float z = -r - 9f; z <= r + 9f; z++)
                    {
                        var p = c + new Vector2(x, z); float d = new Vector2(x, z).magnitude + (Mathf.PerlinNoise(p.x / 6f, p.y / 6f) - 0.5f) * 2.4f; if (d > r + 9f) continue;
                        int k = Cell(p.x, p.y); field[k] = Mathf.Lerp(wl + 0.9f, field[k], Mathf.SmoothStep(0, 1, (d - r) / 9f)); if (field[k] > wl + 0.02f) waterAt[k] = float.NaN;
                    }
                OverTheWater(j["id"].AsString(), j["name"].AsString(), j["model"].AsString(), Num(j, "size", 8), c);
            }
        }

        static void Waterside(System.Random rnd)
        {
            var list = land.plan["waterside"]; if (list == null) return;
            if (kitVars == null) { var log = new List<string>(); KitStreet.CopyKit(log); kitVars = KitStreet.LoadVariants(log); }
            foreach (var j in list.Items)
            {
                var models = j["models"].Items; var near = U(EN(j["near"])); float to = Num(j, "to", 120), over = Num(j, "over", 7), rides = Num(j, "rides", 0), apart = Num(j, "apart", 12); int count = (int)Num(j, "count", 1); var mine = new List<Foot>();
                for (int t = 0; t < 6000 && mine.Count < count; t++)
                {
                    var p = near + FwdOf(Rand(rnd, 0, 360)) * Mathf.Sqrt((float)rnd.NextDouble()) * to; if (WaterHere(p.x, p.y)) continue;
                    var o = ToWater(p, 30f); float s = 0; while (s < 30f && !WaterHere(p.x + o.x * s, p.y + o.y * s)) s += 0.5f; if (s >= 30f) continue;
                    var edge = p + o * s; var kv = kitVars.Find(v => v.name == models[mine.Count % models.Count].AsString()); if (kv == null) { report.Add("    no model for the waterside"); return; }
                    var f = new Foot { c = edge + o * over, yaw = Mathf.Atan2(o.y, -o.x) * Mathf.Rad2Deg, w = kv.w, d = kv.d, height = 4f, roof = 2f, cat = "shrine", face = 1, fixedY = true, model = Drawn + kv.name };
                    float wl = waterAt[Cell(edge.x + o.x, edge.y + o.y)]; if (float.IsNaN(wl)) continue; f.y = wl + rides;
                    if (mine.Exists(m => Vector2.Distance(m.c, f.c) < apart) || places.Exists(q => Vector2.Distance(q.c, f.c) < q.r + 30f) || feet.Exists(q => Overlap(f, q, 2f)) || OnStage(f.c, 12f) || boatAt.Exists(b => Vector2.Distance(b.Key, f.c) < 9f) || NearBridge(f.c, 14f)) continue;
                    // Water under all of it that should have water, ground in front to come up from.
                    bool good = true; var side = new Vector2(-o.y, o.x);
                    for (float a = -0.5f; a <= 0.5f && good; a += 0.25f)
                    {
                        for (float b = 1.5f; b <= over + f.d * 0.5f && good; b += 1f) { var q = edge + o * b + side * a * f.w; good = WaterHere(q.x, q.y) && Mathf.Abs(waterAt[Cell(q.x, q.y)] - wl) < 0.3f; }
                        for (float b = 2f; b <= Mathf.Max(5f, f.d * 0.5f - over + 3f) && good; b += 1f) { var q = edge - o * b + side * a * Mathf.Min(f.w, 5f); int k = Cell(q.x, q.y); good = !WaterHere(q.x, q.y) && roadAt[k] < 0.1f && Mathf.Abs(field[k] - f.y) < 1.5f; }
                    }
                    if (!good) continue;
                    feet.Add(f); mine.Add(f);
                }
                report.Add("  at the waterside: " + mine.Count + " of " + count + " (" + models[0].AsString() + ")" + (mine.Count > 0 ? ", the first at " + (-mine[0].c.x).ToString("0") + " E, " + (-mine[0].c.y).ToString("0") + " N" : ""));
            }
        }

        /// <summary>
        /// A mill that found its place on a canal's bank with its door to the water (the plan's "wheelIn"): turned about, squared to the edge and moved up to it,
        /// until the wheel at its back hangs in the canal and the house still stands on the bank. After the search and without dice, so nothing else is sought differently for it.
        /// </summary>
        static bool IntoCanal(Place p)
        {
            var f = p.foot; float[] along = { -3.4f, -1.7f, 0f, 1.7f, 3.4f }; Vector2 to = p.front; float least = float.MaxValue, far = 0f;
            foreach (float turn in new[] { 0f, 2.5f, -2.5f, 5f, -5f, 7.5f, -7.5f, 10f, -10f, 12.5f, -12.5f, 15f, -15f })
            {
                var o = FwdOf(YawOfDir(p.front) + turn).normalized; var x = new Vector2(o.y, -o.x); float near = float.MaxValue, most = 0f;
                foreach (float a in along) { float t = 0f; while (t < 16f && !Standing(p.c.x + x.x * a + o.x * t, p.c.y + x.y * a + o.y * t)) t += 0.25f; near = Mathf.Min(near, t); most = Mathf.Max(most, t); }
                if (most < 16f && most - near < least - 0.01f) { least = most - near; to = o; far = most; }
            }
            if (least > 2f) { report.Add("    " + p.name + ": no straight bank before it, so its wheel stays out of the water"); return false; }
            var c = p.c + to * (far - 2.5f); var side = new Vector2(to.y, -to.x); // the wheel hangs from 2.65 to 3.75 m behind the mill's middle, its pier to 4.75
            for (float a = -2.5f; a <= 2.5f; a += 1.25f) for (float b = 2.7f; b <= 4.8f; b += 0.7f) { var q = c + side * a + to * b; if (!Standing(q.x, q.y)) { report.Add("    " + p.name + ": the water is too narrow for its wheel"); return false; } }
            if (feet.Exists(o => o != f && (o.c - c).magnitude < (o.w + o.d) * 0.5f + 6f)) { report.Add("    " + p.name + ": something stands where its wheel would go in"); return false; }
            var door = c - to * 3.9f; var wheel = c + to * 3.2f; float moved = (c - p.c).magnitude, w = waterAt[Cell(wheel.x, wheel.y)];
            f.c = c; f.yaw = Mathf.Atan2(to.y, -to.x) * Mathf.Rad2Deg; f.fixedY = true; f.y = Hat(door.x, door.y); p.c = c; p.front = -to;
            report.Add("  " + p.name + " moved " + moved.ToString("0.0") + " m, to " + (-c.x).ToString("0") + " E, " + (-c.y).ToString("0") + " N, its door away from the water; its wheel dips " + (w - (f.y + 0.35f - 2.5f)).ToString("0.0") + " m into it (0.5 to 1.4 is right)");
            return true;
        }

        /// <summary>
        /// A mill's wheel at a river's edge, let down into the water. The water's sheet goes on three metres under the beach, and Waterside() took the sheet's edge for the
        /// river's: one of Willowmere's two wheels stood in sand to its middle. A race is dug under it, all of it inside the mill's own footprint and under water that lies there
        /// already. Last of all and without dice: nothing is sought or stands elsewhere for it. A wheel with open water under its middle is left as it is.
        /// </summary>
        static void MillRaces()
        {
            foreach (var f in feet)
            {
                if (f.model == null || !f.model.EndsWith("waterMill")) continue; // the canal's and the silent one have their own way (IntoCanal)
                var to = -FrontOf(f); var side = new Vector2(-to.y, to.x); float wl = waterAt[Cell(f.c.x + to.x * 3.2f, f.c.y + to.y * 3.2f)]; string where = " at " + (-f.c.x).ToString("0") + " E, " + (-f.c.y).ToString("0") + " N";
                // How far the wheel's rim keeps off the ground, at its tightest.
                System.Func<float> clear = () => { float least = float.MaxValue; for (float a = -2.4f; a <= 2.41f; a += 0.2f) for (float s = 2.65f; s <= 3.76f; s += 0.1f) { var q = f.c + to * s + side * a; least = Mathf.Min(least, f.y + 1f - Mathf.Sqrt(2.56f * 2.56f - a * a) - Hat(q.x, q.y)); } return least; };
                float high = float.MinValue; for (float a = -1.5f; a <= 1.5f; a += 0.5f) for (float s = 3.2f; s <= 3.7f; s += 0.5f) { var q = f.c + to * s + side * a; high = Mathf.Max(high, Hat(q.x, q.y)); }
                float low = f.y - 1.5f; int dug = 0; // the wheel's lowest: its axle 1 m over the mill's foot, 2.5 m across the half (WheelTile)
                if (float.IsNaN(wl) || wl < low + 0.3f) { report.Add("    mill wheel" + where + ": NO WATER for it"); continue; }
                if (high > low - 0.05f)
                    for (int i = -7; i <= 7; i++) for (int j = -7; j <= 7; j++)
                        {
                            float x = Mathf.Round(f.c.x) + i, z = Mathf.Round(f.c.y) + j; var o = new Vector2(x, z) - f.c; float s = Vector2.Dot(o, to), a = Mathf.Abs(Vector2.Dot(o, side)); if (s < 1.2f || s > 4.5f || a > 4.3f) continue;
                            int k = Cell(x, z); float bed = low - 0.25f + 0.8f * (Mathf.Max(0f, a - 2.4f) + Mathf.Max(0f, s - 4f)); if (float.IsNaN(waterAt[k])) bed = Mathf.Max(bed, wl); // no hole in the sheet of water
                            if (bed < field[k] - 0.02f) { field[k] = bed; dug++; }
                        }
                report.Add("    mill wheel" + where + ": dips " + (wl - low).ToString("0.0") + " m into the water, " + (dug > 0 ? dug + " m2 dug under it, clears the ground by " + clear().ToString("0.00") + " m" : "left as it is"));
            }
        }

        /// <summary>The mills' wheels, hung on their axles (art/blender/steamkit/willow.py) and turning; the silent one has no water to turn it, and turns.</summary>
        static void WheelTile(int a, int b)
        {
            GameObject root = null; var wheel = kitVars.Find(v => v.name == "millWheel"); if (wheel == null) return;
            foreach (var f in feet)
            {
                if (f.model == null || !f.model.EndsWith("Mill") || !InTile(f.c, a, b)) continue; bool canal = f.model.EndsWith("canalMill"), silent = canal || f.model.EndsWith("silentMill"); // willow.py: how high the axle is
                if (root == null) root = new GameObject("Mill wheels"); var front = FrontOf(f); var at = f.c - front * 3.2f;
                var go = KitStreet.Place(root.transform, wheel, kitMat, new Vector3(at.x, f.y + (canal ? 0.35f : silent ? 2f : 1f), at.y), YawOfDir(front), false);
                foreach (var t in go.GetComponentsInChildren<Transform>(true)) t.gameObject.isStatic = false;
                var turn = go.AddComponent<AscendantDao.Game.Turning>(); turn.degreesASecond = silent ? 6f : 16f;
                if (!canals.Exists(c => c.runs > 0f)) continue; // in a land whose canals run, its lowest paddles go the way the water goes, and no faster than it
                int gx = Mathf.RoundToInt(at.x - X0), gz = Mathf.RoundToInt(at.y - Z0); if (gx < 0 || gz < 0 || gx >= FW || gz >= FH) continue;
                var runs = Stream(gx, gz); if (runs.magnitude < 0.05f) { report.Add("    mill wheel at " + (-at.x).ToString("0") + " E, " + (-at.y).ToString("0") + " N: no water runs by it"); continue; }
                var side = go.transform.right; float by = runs.x * side.x + runs.y * side.z; // turned about its own +Z, a wheel's foot goes to its own right
                turn.degreesASecond = Mathf.Sign(by) * Mathf.Clamp(Mathf.Abs(by) / 2.5f * Mathf.Rad2Deg, 4f, 16f);
                report.Add("    mill wheel at " + (-at.x).ToString("0") + " E, " + (-at.y).ToString("0") + " N: turns with the water, " + turn.degreesASecond.ToString("0") + " degrees a second (the water goes " + runs.magnitude.ToString("0.00") + " m a second, " + by.ToString("0.00") + " of it along the wheel)");
            }
        }

        static JsonValue PlanOf(string id) { var list = land.plan["places"]; if (list != null) foreach (var j in list.Items) if (j["id"].AsString() == id) return j; return null; }

        static void DressPlanned(Place p, Vector2 side, System.Random rnd)
        {
            var j = PlanOf(p.id); if (j == null) return;
            var t = j["tree"]; if (t != null) Grow("trees/" + t["kind"].AsString(), p.c, Num(t, "height", 12), rnd, 0.35f);
            var about = j["about"]; if (about == null) return; int own = dress.Count; // { what, at [to its right, in front], turn, up }; a place's own small things may lie side by side: fourteen robes in two rows, the glass on its frame
            foreach (var a in about.Items)
            {
                var at = a["at"].Items; var q = p.c + side * (float)at[0].Number + p.front * (float)at[1].Number; string what = a["what"].AsString();
                if (a["up"] != null && p.foot != null) { Stand(what, q, YawOfDir(p.front) + Num(a, "turn", 0), p.foot.y + p.foot.lift + Num(a, "up", 0)); continue; } // up on it: the glass on the Sand Reader's star deck, the ring on its stand
                if (!float.IsNaN(waterAt[Cell(q.x, q.y)]) || roadAt[Cell(q.x, q.y)] > 0.05f || Blocked(q, 0.3f, p.foot, own)) { if (what.StartsWith("slag")) report.Add("  " + p.id + ": NO ROOM FOR its " + what + ", left out"); continue; } // never in water, on a way or in a wall
                if (what.StartsWith("trees/")) Grow(what, q, Num(a, "height", 7), rnd); else if (what.StartsWith("nature/")) Grow(what, q, Num(a, "size", 1), rnd, -0.05f); else Stand(what, q, YawOfDir(p.front) + Num(a, "turn", 0));
            }
        }

        // ------------------------------------------------------------------ kept places

        /// <summary>The website's landmarks, hidden place and lair, where the plan has put them.</summary>
        /// <summary>Kept places one stands on (the plan's "stand": metres out front of its middle), by the id they keep.</summary>
        static readonly Dictionary<string, float> standOn = new Dictionary<string, float>();
        /// <summary>And how high over the water the floor there is (the plan's "floor"): the ground under it is the sea's bed, which nobody is set down on.</summary>
        static readonly Dictionary<string, float> floorOn = new Dictionary<string, float>();

        static void KnownPlanned(Dictionary<string, Vector2[]> known)
        {
            var list = land.plan["places"]; if (list == null) return;
            var kept = new List<JsonValue>(list.Items); if (land.plan["isles"] != null) kept.AddRange(land.plan["isles"].Items); if (land.plan["posts"] != null) kept.AddRange(land.plan["posts"].Items);
            standOn.Clear(); floorOn.Clear();
            foreach (var j in kept) { if (j["keeps"] == null) continue; var p = places.Find(q => q.id == j["id"].AsString()); if (p != null) known[j["keeps"].AsString()] = new[] { p.c, p.front }; if (p != null && j["stand"] != null) standOn[j["keeps"].AsString()] = Num(j, "stand", 6f); if (p != null && j["floor"] != null) floorOn[j["keeps"].AsString()] = Num(j, "floor", 0f); }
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
                string on = j["on"].AsString(); float view = Num(j, "view", on == "wood" ? 9f : 50f); System.Func<Vector2, Vector2> front = on == "shore" ? (System.Func<Vector2, Vector2>)(p => ToWater(p, 14f)) : on == "wood" ? (System.Func<Vector2, Vector2>)Down : BestOutlook;
                bool faces = j["face"] != null; if (faces) { var to = U(EN(j["face"])); front = p => (to - p).normalized; }
                seat(Reserve(rnd, "seat", j["id"].AsString(), j["name"].AsString(), "", room, new Rule { near = U(EN(j["at"])), within = Num(j, "within", 300), tries = 9000, front = front, score = (p, k) =>
                {
                    if (!quiet(p, k, on == "wood" ? 22f : 34f)) return 0f;
                    if (on == "wood") return WoodNoise(p) - 0.3f;
                    if (on == "shore" && (fromWater[k] < 3f || fromWater[k] > 10f)) return 0f;
                    float over = Hat(p.x, p.y) - Around(p, 60f); if (on == "hill" && over < 1.2f) return 0f;
                    float see = Outlook(p, front(p)); return see < 60f && !faces ? 0f : see / 250f + (on == "hill" ? over / 12f : 0.3f);
                } }), view);
            }
        }

        // ------------------------------------------------------------------ rivers over the border

        /// <summary>The world's rivers, and the canals people have dug in this region ("canals" in its plan), written the same way: map column and row, half width, bed and level, every 8 m.</summary>
        static List<JsonValue> WithCanals(IEnumerable<JsonValue> rivers)
        {
            var all = new List<JsonValue>(rivers); Courses(all); var list = land.plan["canals"]; if (list == null) return all;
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
                roads.Add(new Road { id = "cityTown" + n++, name = j["name"].AsString(), kind = "street", width = Num(j, "width", 5), grade = 0.125f, pts = pts });
            }
        }

        /// <summary>Where a river crosses out of a region or into it, and how high it stands there.</summary>
        struct RiverEdge { public string river; public Vector2 at; public float level; }

        static readonly List<RiverEdge> crossings = new List<RiverEdge>(), theirs = new List<RiverEdge>();

        static string EdgeFile(string id) { return Built + id + "/edges.json"; }

        /// <summary>Before a region is built: what its neighbours have already settled.</summary>
        const string EdgesToday = "../../shared/world/edges-today.json";

        static void ReadEdges()
        {
            crossings.Clear(); theirs.Clear(); JsonValue today = null;
            foreach (var id in Lands.World.ids)
            {
                // A land with new places meets the rivers as today's game has them (unity/tools/edges-from-main.mjs), built or not: with none of its neighbours' levels a river of
                // Red Dust lay ten centimetres off, and a bridge, the Ember road and 82 houses of today went with it.
                if (id != land.id && HasSpots && File.Exists(EdgesToday)) { if (today == null) today = JsonValue.Parse(File.ReadAllText(EdgesToday)); if (today[id] != null) { foreach (var j in today[id].Items) theirs.Add(new RiverEdge { river = j["id"].AsString(), at = EN(j["at"]), level = Num(j, "level", 0) }); continue; } }
                if (id == land.id || !File.Exists(EdgeFile(id))) continue;
                foreach (var j in JsonValue.Parse(File.ReadAllText(EdgeFile(id)))["rivers"].Items) theirs.Add(new RiverEdge { river = j["id"].AsString(), at = EN(j["at"]), level = Num(j, "level", 0) });
            }
        }

        /// <summary>
        /// A road that crosses a border at a slant lies partly on the wrong side of it at the join. The first strides of the
        /// neighbour's road are painted on this side too, so its edge runs on without a notch. The ground is not touched.
        /// </summary>
        static void MeetRoads()
        {
            const float Near = 4f, Reach = 14f; int met = 0;
            foreach (var file in Directory.GetFiles(Plans, "*.json"))
            {
                var plan = JsonValue.Parse(File.ReadAllText(file)); if (plan["land"] == null || plan["land"].AsString() == land.id || plan["roads"] == null) continue;
                foreach (var j in plan["roads"]["list"].Items)
                {
                    var pts = j["points"].Items; if (pts.Count < 2) continue;
                    float hw = Num(plan["roads"]["kinds"][j["kind"].AsString()], "width", 4f) * 0.5f;
                    foreach (bool last in new[] { false, true })
                    {
                        Vector2 a = U(EN(last ? pts[pts.Count - 1] : pts[0])), on = U(EN(last ? pts[pts.Count - 2] : pts[1]));
                        if (!roads.Exists(r => r.pts.Count > 1 && (Vector2.Distance(r.pts[0], a) < Near || Vector2.Distance(r.pts[r.pts.Count - 1], a) < Near))) continue;
                        Vector2 b = a + (on - a).normalized * Reach; met++; float all = Reach + hw + 2f;
                        for (float x = a.x - all; x <= a.x + all; x += 1f)
                            for (float z = a.y - all; z <= a.y + all; z += 1f)
                            {
                                int k = Cell(x, z); var q = new Vector2(X0 + k % FW, Z0 + k / FW); float d = SegDist(q, a, b);
                                if (d < hw + 1f && float.IsNaN(waterAt[k])) roadAt[k] = Mathf.Max(roadAt[k], 1f - Mathf.SmoothStep(0, 1, (d - hw + 0.5f) / 1.5f));
                            }
                    }
                }
            }
            if (met > 0) report.Add("Borders: " + met + " roads run on into their neighbours' own");
        }

        static void WriteEdges()
        {
            var c = CultureInfo.InvariantCulture;
            File.WriteAllText(EdgeFile(land.id), "{\"base\":" + GroundBase.ToString("0.0", c) + ",\"rivers\":[" + string.Join(",", crossings.ConvertAll(k => "{\"id\":\"" + k.river + "\",\"at\":[" + k.at.x.ToString("0.0", c) + "," + k.at.y.ToString("0.0", c) + "],\"level\":" + k.level.ToString("0.000", c) + "}").ToArray()) + "]}");
        }

        /// <summary>How low this region's ground can go: its terrains' heights count from here.</summary>
        static float GroundBase { get { return Mathf.Floor(lo) - 10f; } }

        /// <summary>
        /// The ground along every edge shared with a region already built takes that region's heights exactly, and eases
        /// back into its own over the next strides: no step or crack to see or trip on. Rivers have met already.
        /// </summary>
        static void MeetGround()
        {
            const float Reach = 22f; int edges = 0, cells = 0; float most = 0; var was = (float[])field.Clone(); var bases = new Dictionary<string, float>(); var ground = new Dictionary<Vector2Int, float[,]>();
            foreach (var id in Lands.World.ids)
            {
                if (id == land.id || !File.Exists(EdgeFile(id))) continue;
                var low = JsonValue.Parse(File.ReadAllText(EdgeFile(id)))["base"]; if (low != null) bases[id] = (float)low.Number;
            }
            System.Func<Vector2Int, float[,]> Theirs = t =>
            {
                float[,] got; if (ground.TryGetValue(t, out got)) return got;
                foreach (var b in bases)
                {
                    var data = AssetDatabase.LoadAssetAtPath<TerrainData>(Built + b.Key + "/Tiles/Ground " + t.x + "_" + t.y + ".asset"); if (data == null) continue;
                    got = data.GetHeights(0, 0, Res, Res); for (int z = 0; z < Res; z++) for (int x = 0; x < Res; x++) got[z, x] = got[z, x] * data.size.y + b.Value;
                    break;
                }
                return ground[t] = got;
            };
            foreach (var t in land.own)
            {
                var near = new List<KeyValuePair<Vector2Int, float[,]>>();
                for (int q = -1; q <= 1; q++) for (int p = -1; p <= 1; p++)
                    {
                        if (p == 0 && q == 0 || Owns(t.x + p, t.y + q)) continue;
                        var h = Theirs(t + new Vector2Int(p, q)); if (h == null) continue;
                        near.Add(new KeyValuePair<Vector2Int, float[,]>(new Vector2Int(p, q), h)); if (p == 0 || q == 0) edges++;
                    }
                if (near.Count == 0) continue;
                int x0 = t.x * Size - (int)X0, z0 = t.y * Size - (int)Z0;
                for (int z = 0; z <= Size; z++)
                    for (int x = 0; x <= Size; x++)
                    {
                        float sum = 0, weight = 0, hold = 0;
                        foreach (var n in near)
                        {
                            // The nearest point of this tile's edge (or its corner) that the neighbour's tile shares.
                            int ex = n.Key.x < 0 ? 0 : n.Key.x > 0 ? Size : x, ez = n.Key.y < 0 ? 0 : n.Key.y > 0 ? Size : z; float d = Mathf.Sqrt((x - ex) * (x - ex) + (z - ez) * (z - ez)); if (d >= Reach) continue;
                            float off = n.Value[ez - n.Key.y * Size, ex - n.Key.x * Size] - was[(z0 + ez) * FW + x0 + ex], f = 1f - Mathf.SmoothStep(0, 1, d / Reach), w = f / (d + 0.0001f);
                            sum += off * w; weight += w; hold = Mathf.Max(hold, f);
                        }
                        if (weight <= 0f) continue;
                        float by = sum / weight * hold; if (Mathf.Abs(by) < 0.002f && hold < 0.999f) continue;
                        int k = (z0 + z) * FW + x0 + x; field[k] = was[k] + by; cells++; most = Mathf.Max(most, Mathf.Abs(by));
                    }
            }
            if (edges > 0) report.Add("Borders: " + edges + " tile edges brought to their neighbours' ground, " + (cells / 10000f).ToString("0.0") + " ha moved, the most by " + (most * 100f).ToString("0") + " cm");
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
