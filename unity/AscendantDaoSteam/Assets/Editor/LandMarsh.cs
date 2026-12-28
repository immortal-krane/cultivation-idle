// Marsh: still water at the sea's own height, broken up by low islets of mud and reed, with the roads on banks between; and what
// stands on posts in it. A region's plan (Assets/World/Regions/<region>.json) says where:
//
//   "marsh"   { "areas" [{ at, half ([east, north]), wet (how much of it is water, 0 to 1), broad (how big its islets are, in metres), high }],
//               "cuts"  [{ points, half (its width), deep }]   open water kept clear through it: a channel, a lagoon, a river's broad reach }
//   "posts"   [{ id, name, model, at, facing (a compass bearing), keeps, over, pool }]   a building standing in the water: its model's heights are
//               from the water; `over` lifts it, `pool` is how far round it is water
//   "walks"   [{ id, name, points, deck (metres over the water), wide, red, of }]   a boardwalk, winding as it likes; it comes down to the ground where
//               an end of it is on land, and meets a building's deck where it is not: "ends" [from, to] gives their heights if they differ; `of` is what it is laid
//               of ("causeway" for white stone), if not boards
//   "afloat"  [{ model, at, facing }]   a boat at its mooring
using System.Collections.Generic;
using AscendantDao.Crossplay;
using UnityEngine;

namespace AscendantDao.EditorTools
{
    public static partial class FoothillsBuilder
    {
        struct MarshArea { public Vector2 at, half; public float wet, broad, high; }

        /// <summary>Islets and pools, worked into the ground before the water is let in.</summary>
        static void Marsh()
        {
            var plan = land.plan["marsh"]; if (plan == null) return;
            var areas = new List<MarshArea>();
            foreach (var j in plan["areas"].Items) areas.Add(new MarshArea { at = U(EN(j["at"])), half = EN(j["half"]), wet = Num(j, "wet", 0.5f), broad = Num(j, "broad", 95), high = Num(j, "high", 1.5f) });
            float keep = Num(land.plan, "edgeKeep", 96);

            // How far every point is from a road's line and from a cut's edge, where that is near enough to matter.
            const float Bank = 13f, Lip = 10f; var road = new float[FW * FH]; var cut = new float[FW * FH]; var deep = new float[FW * FH];
            for (int k = 0; k < road.Length; k++) { road[k] = Bank; cut[k] = Lip; }
            // Today's roads and posts only: a new lane dried a bank where a stilt house stood, and the lots after it fell elsewhere. The new places were laid out on this ground.
            var newer = NewLanes(); var newPosts = NewPosts(); if (land.plan["roads"] != null) foreach (var r in land.plan["roads"]["list"].Items) if (r["id"] == null || !newer.Contains(r["id"].AsString())) Along(r["points"], Bank, (k, d) => road[k] = Mathf.Min(road[k], d));
            if (plan["cuts"] != null)
                foreach (var c in plan["cuts"].Items)
                {
                    float half = Num(c, "half", 10), down = Num(c, "deep", 2f);
                    Along(c["points"], half * 1.25f + Lip, (k, d) =>
                    {
                        float x = X0 + k % FW, z = Z0 + k / FW, edge = d - half * (1f + 0.5f * (Mathf.PerlinNoise(x / 31f + 5.5f, z / 31f + 9.1f) - 0.5f));
                        if (edge < cut[k]) { cut[k] = edge; deep[k] = down; }
                    });
                }

            if (land.plan["posts"] != null) // water under whatever stands on posts
                foreach (var j in land.plan["posts"].Items)
                {
                    if (newPosts.Contains(j)) continue; var c = U(EN(j["at"])); float r = Num(j, "pool", 10); int reach = Mathf.CeilToInt(r + Lip);
                    for (int dz = -reach; dz <= reach; dz++)
                        for (int dx = -reach; dx <= reach; dx++)
                        {
                            float edge = Mathf.Sqrt(dx * dx + dz * dz) - r; if (edge >= Lip) continue; int k = Cell(c.x + dx, c.y + dz);
                            if (edge < cut[k]) { cut[k] = edge; deep[k] = 1.5f; }
                        }
                }

            int pools = 0, isles = 0;
            for (int gz = 0; gz < FH; gz++)
                for (int gx = 0; gx < FW; gx++)
                {
                    int k = gz * FW + gx; float x = X0 + gx, z = Z0 + gz, much = 0, wet = 0, broad = 95, high = 1.5f;
                    foreach (var a in areas)
                    {
                        float u = (x - a.at.x) / a.half.x, v = (z - a.at.y) / a.half.y, far = Mathf.Sqrt(u * u + v * v) + 0.22f * (Mathf.PerlinNoise(x / 150f + 3.3f, z / 150f + 71f) - 0.5f);
                        float w = 1f - Mathf.SmoothStep(0, 1, Mathf.InverseLerp(0.74f, 1f, far)); if (w > much) { much = w; wet = a.wet; broad = a.broad; high = a.high; }
                    }
                    bool open = cut[k] < Lip; if (much <= 0f && !open) continue;
                    much *= EdgeFade(x, z, keep); float made = field[k];
                    if (much > 0f)
                    {
                        float n = 0.62f * Mathf.PerlinNoise(x / broad + 17.1f, z / broad + 43.7f) + 0.28f * Mathf.PerlinNoise(x / (broad * 0.37f) + 8.9f, z / (broad * 0.37f) + 2.3f) + 0.10f * Mathf.PerlinNoise(x / 9f + 1.1f, z / 9f + 6.2f);
                        n = Mathf.InverseLerp(0.26f, 0.74f, n); // spread over the whole of 0 to 1, near enough
                        float y = n < wet ? -Mathf.Lerp(0.12f, 2.3f, Mathf.SmoothStep(0, 1, (wet - n) / 0.22f)) : Mathf.Lerp(0.1f, high, Mathf.SmoothStep(0, 1, (n - wet) / 0.24f));
                        y = Mathf.Lerp(Mathf.Max(y, 1.2f), y, Mathf.SmoothStep(0, 1, Mathf.InverseLerp(4.5f, Bank, road[k]))); // a road keeps its feet dry
                        made = Mathf.Lerp(field[k], y, much * OffSites(x, z));
                        if (y < SeaLevel) pools++; else isles++;
                    }
                    if (open) made = Mathf.Lerp(Mathf.Min(made, -deep[k]), made, Mathf.SmoothStep(0, 1, Mathf.InverseLerp(-3f, Lip, cut[k])));
                    field[k] = made;
                }
            report.Add("The marsh: " + (pools / 10000f).ToString("0") + " ha of pools and " + (isles / 10000f).ToString("0") + " ha of islets");
        }

        /// <summary>0 on a village's own ground, 1 clear of it.</summary>
        static float OffSites(float x, float z)
        {
            float off = 1f;
            foreach (var st in SitesOfToday())
            {
                var at = st["at"]; if (at == null) continue; float r = Num(st, "radius", 60), ease = Mathf.Max(8f, Num(st, "ease", 120));
                off = Mathf.Min(off, Mathf.SmoothStep(0, 1, (Vector2.Distance(new Vector2(x, z), U(EN(at))) - r) / ease));
            }
            return off;
        }

        /// <summary>Every field point within `far` of a line, with its distance from it.</summary>
        static void Along(JsonValue points, float far, System.Action<int, float> take)
        {
            var p = new List<Vector2>(); foreach (var q in points.Items) p.Add(U(EN(q))); if (p.Count == 1) p.Add(p[0]); if (p.Count > 2) p = CutCorners(p, 2);
            for (int s = 0; s < p.Count - 1; s++)
            {
                Vector2 a = p[s], b = p[s + 1];
                int x0 = Mathf.Max(0, Mathf.FloorToInt(Mathf.Min(a.x, b.x) - far - X0)), x1 = Mathf.Min(FW - 1, Mathf.CeilToInt(Mathf.Max(a.x, b.x) + far - X0));
                int z0 = Mathf.Max(0, Mathf.FloorToInt(Mathf.Min(a.y, b.y) - far - Z0)), z1 = Mathf.Min(FH - 1, Mathf.CeilToInt(Mathf.Max(a.y, b.y) + far - Z0));
                for (int gz = z0; gz <= z1; gz++) for (int gx = x0; gx <= x1; gx++) { float d = SegDist(new Vector2(X0 + gx, Z0 + gz), a, b); if (d < far) take(gz * FW + gx, d); }
            }
        }

        // ------------------------------------------------------------------ on posts

        static readonly List<Foot> onPosts = new List<Foot>();

        /// <summary>Steps and walls that stand end to end: the next of the row is not in the way.</summary>
        static bool InARow(string model) { return model.StartsWith("reedStep") || model.StartsWith("sunkWall") || model.StartsWith("stakePatch"); }

        static void OnPosts()
        {
            onPosts.Clear(); var list = land.plan["posts"]; if (list == null) return;
            if (kitVars == null) { var log = new List<string>(); KitStreet.CopyKit(log); kitVars = KitStreet.LoadVariants(log); }
            foreach (var j in list.Items)
            {
                string model = j["model"].AsString(); var v = kitVars.Find(o => o.name == model); if (v == null) { report.Add("    no model on posts: " + model); continue; }
                var c = U(EN(j["at"])); float to = Num(j, "facing", 180) * Mathf.Deg2Rad, level = waterAt[Cell(c.x, c.y)]; bool prop = j["prop"] != null && j["prop"].Bool; if (float.IsNaN(level)) level = prop ? Hat(c.x, c.y) : SeaLevel;
                var front = new Vector2(-Mathf.Sin(to), -Mathf.Cos(to)); // a bearing, turned into Unity's way round
                var f = new Foot { c = c, yaw = Mathf.Atan2(-front.y, front.x) * Mathf.Rad2Deg, w = v.w, d = v.d, height = 4f, roof = 2f, cat = "shrine", face = 1, fixedY = true, model = Drawn + model, y = level + Num(j, "over", 0) + Num(j, "up", 0) };
                bool row = InARow(model); var hit = feet.Find(q => Overlap(f, q, 1f) && !(row && q.model != null && InARow(q.model.Substring(q.model.LastIndexOf(':') + 1)))); if (hit != null && !prop && j["up"] == null) { report.Add("    no room on the water for " + model + " at " + (-c.x).ToString("0") + " E, " + (-c.y).ToString("0") + " N"); continue; }
                feet.Add(f); onPosts.Add(f); if (j["id"] != null) Put(j["id"].AsString(), j["name"].AsString(), f, front);
            }
        }

        /// <summary>
        /// What grows in the water round a thing on posts: the plan's "reeds" (stands of them) and "lotus" on it. In clumps from just off its footings to
        /// 9 m out, never nearer than 3 m to a boardwalk or a trodden way, so that it is still seen from where one comes. Its own random numbers.
        /// </summary>
        static void PostReeds(int reed, int lotus)
        {
            var list = land.plan["posts"]; if (list == null) return; int reeds = 0, pads = 0, places = 0; var ways = new List<Vector2[]>(); foreach (var w in walkedWays) ways.Add(w.Value);
            foreach (var j in list.Items)
            {
                int want = (int)Num(j, "reeds", 0), float_ = (int)Num(j, "lotus", 0); if (want + float_ == 0) continue; var c = U(EN(j["at"])); var f = onPosts.Find(o => Vector2.Distance(o.c, c) < 0.1f); if (f == null) continue;
                var rnd = new System.Random(9100 + places++); float far = Mathf.Max(f.w, f.d) * 0.5f + 9f; int stands = 0, got = 0;
                for (int t = 0; t < 900 && (stands < want || got < float_); t++)
                {
                    var p = c + FwdOf(Rand(rnd, 0, 360)) * Rand(rnd, 1f, far); bool pad = stands >= want || got < float_ && rnd.NextDouble() < 0.3; int k = Cell(p.x, p.y);
                    if (float.IsNaN(waterAt[k]) || InFoot(f, p, 1.1f) || !InFoot(f, p, 9f) || ways.Exists(w => OnLine(w, p, 3f))) continue;
                    if (pad) { AddWild(lotus, p, waterAt[k] - 0.03f, Rand(rnd, 0.45f, 0.75f), rnd); got++; pads++; continue; }
                    stands++; for (int i = 0; i < 4; i++) { var q = p + FwdOf(Rand(rnd, 0, 360)) * (i == 0 ? 0f : Rand(rnd, 0.5f, 1.2f)); int at = Cell(q.x, q.y); if (InFoot(f, q, 0.6f) || ways.Exists(w => OnLine(w, q, 2.4f))) continue; AddWild(reed, q, (float.IsNaN(waterAt[at]) ? Hat(q.x, q.y) : Mathf.Max(Hat(q.x, q.y), waterAt[at] - 0.6f)) - 0.05f, Rand(rnd, 1.5f, 2.4f), rnd); reeds++; }
                }
            }
            if (places > 0) report.Add("  round " + places + " things on posts: " + reeds + " reeds and " + pads + " lotus patches in the water");
        }

        // ------------------------------------------------------------------ boardwalks

        struct Board { public Vector3 at, way; public float stretch, wide; public string model; }
        static readonly List<Board> boards = new List<Board>();
        const float BoardLong = 4f, BoardGrade = 0.2f;

        /// <summary>A new walk that begins on a bank begins up to 3 m farther on, where the ground does not stand through its first boards (the night market's did).</summary>
        static void ClearStart(List<Vector2> p, int at, int next, float deck)
        {
            var d = (p[next] - p[at]).normalized; if (WaterHere(p[at].x, p[at].y) || Vector2.Distance(p[at], p[next]) < BoardLong + 3.5f) return; float least = float.MaxValue, best = 0f;
            for (float s = 0f; s <= 3f; s += 0.5f)
            {
                Vector2 a = p[at] + d * s, b = a + d * BoardLong; float room = BoardLong * BoardGrade, ya = Hat(a.x, a.y) + 0.04f, yb = Mathf.Clamp(WaterHere(b.x, b.y) ? deck : Mathf.Max(deck, Hat(b.x, b.y) + 0.12f), ya - room, ya + room), through = 0f;
                for (float t = 0.1f; t <= 1f; t += 0.1f) { var q = Vector2.Lerp(a, b, t); through = Mathf.Max(through, Hat(q.x, q.y) - Mathf.Lerp(ya, yb, t)); }
                if (through < least - 0.03f) { least = through; best = s; } if (least < 0.06f) break;
            }
            p[at] += d * best;
        }

        static void Boardwalks()
        {
            boards.Clear(); wets = null; var list = land.plan["walks"]; if (list == null) return; if (kitVars == null) { var log = new List<string>(); KitStreet.CopyKit(log); kitVars = KitStreet.LoadVariants(log); }
            var newer = OfNew("walks"); var lines = new List<List<Vector3>>(); var open = new List<Vector2>(); var plans = new List<JsonValue>(); float total = 0;
            foreach (var j in list.Items)
            {
                var p = new List<Vector2>(); foreach (var q in j["points"].Items) p.Add(U(EN(q))); if (p.Count < 2) continue; /* a place that stands on a walk already needs none of its own (three of the Blood Moon palace) */ var hut = new float[] { float.NaN, float.NaN };
                for (int e = 0; e < 2; e++)
                {
                    // To a new reed hut's deck, and as high: the Reed Walkers' boards ended two metres before it and 0.7 m under it.
                    int at = e == 0 ? 0 : p.Count - 1; var by = j["ends"] != null || j["id"] == null || !newer.Contains(j["id"].AsString()) ? null : onPosts.Find(f => f.model == Drawn + "reedHut" && Vector2.Distance(f.c, p[at]) < 7f); if (by == null) continue;
                    p[at] = by.c + FrontOf(by) * 3.5f; hut[e] = by.y + ReedDeck - 0.04f;
                }
                if (j["id"] != null && newer.Contains(j["id"].AsString())) for (int e = 0; e < 2; e++) if (float.IsNaN(hut[e])) ClearStart(p, e == 0 ? 0 : p.Count - 1, e == 0 ? 1 : p.Count - 2, Num(j, "deck", 1.6f) + SeaLevel);
                if (p.Count > 2) p = Chaikin(p, 3);
                float len = 0; for (int i = 1; i < p.Count; i++) len += Vector2.Distance(p[i - 1], p[i]); int n = Mathf.Max(2, Mathf.RoundToInt(len / BoardLong)); p = Resample(p, len / n);
                // Its height: level over the water, up over any ground higher than that, and down (or up) to what its ends meet.
                n = p.Count; float deck = Num(j, "deck", 1.6f) + SeaLevel; var ends = j["ends"]; var y = new float[n];
                for (int i = 0; i < n; i++) { float low = Hat(p[i].x, p[i].y) + 0.12f; y[i] = WaterHere(p[i].x, p[i].y) ? deck : Mathf.Max(deck, low); }
                for (int e = 0; e < 2; e++)
                {
                    int at = e == 0 ? 0 : n - 1; float want = WaterHere(p[at].x, p[at].y) ? (ends != null ? (float)ends.Items[e].Number + SeaLevel : deck) : Hat(p[at].x, p[at].y) + 0.04f; if (!float.IsNaN(hut[e])) want = hut[e]; if (e == 0 && j["starts"] != null) want = Num(j, "starts", 1.6f) + SeaLevel; // a branch off another walk begins at that walk's height, though dry ground lies under both
                    for (int i = 0; i < n; i++) { float room = Mathf.Abs(i - at) * BoardLong * BoardGrade; y[i] = Mathf.Clamp(y[i], want - room, want + room); }
                }
                // Where a new walk crosses one that lies already it comes up (or down) to it, or it would go through under its boards (the Moon Island's under the west round, 28 December).
                if (j["id"] != null && newer.Contains(j["id"].AsString())) foreach (var o in lines) for (int i = 1; i < n; i++) for (int q = 1; q < o.Count; q++)
                {
                    Vector2 d = p[i] - p[i - 1], c = new Vector2(o[q - 1].x, o[q - 1].z), v = new Vector2(o[q].x, o[q].z) - c; float by = d.x * v.y - d.y * v.x; if (Mathf.Abs(by) < 1e-3f) continue;
                    var w = c - p[i - 1]; float s = (w.x * v.y - w.y * v.x) / by, t = (w.x * d.y - w.y * d.x) / by; if (s < 0f || s > 1f || t < 0f || t > 1f) continue; float level = Mathf.Lerp(o[q - 1].y, o[q].y, t);
                    for (int m = 1; m < n - 1; m++) { float room = Mathf.Max(0f, Mathf.Abs(m - (i - 1 + s)) - 0.5f) * BoardLong * BoardGrade; y[m] = Mathf.Clamp(y[m], level - room, level + room); }
                }
                var line = new List<Vector3>(); for (int i = 0; i < n; i++) line.Add(new Vector3(p[i].x, y[i], p[i].y));
                lines.Add(line); plans.Add(j); open.Add(p[0]); open.Add(p[n - 1]); total += len;
            }
            for (int l = 0; l < lines.Count; l++)
            {
                var line = lines[l]; bool red = plans[l]["red"] != null; string of = plans[l]["of"] != null ? plans[l]["of"].AsString() : "boardwalk"; if (!kitVars.Exists(v => v.name == of + "Open")) of = "boardwalk"; /* a new place's layout says whose walk it is, not what it is made of */ var flat = new List<Vector2>();
                for (int i = 0; i < line.Count; i++)
                {
                    flat.Add(new Vector2(line[i].x, line[i].z)); if (i == 0) continue;
                    Vector3 a = line[i - 1], b = line[i]; var m = new Vector2((a.x + b.x) / 2, (a.z + b.z) / 2); bool last = i == 1 || i == line.Count - 1;
                    bool meets = last || open.Exists(q => Vector2.Distance(q, m) < 3.6f) || onPosts.Exists(f => InFoot(f, m, 2.4f)); // no rail where another walk comes in, or at a door
                    if (!WaterHere(a.x, a.z) && !WaterHere(b.x, b.z) && !WaterHere(m.x, m.y)) meets = true; // nor where it lies on dry ground: a trail may cross it there (the Eelgrass lookout trail was stopped by the rail)
                    // Nor where a new walk crosses this one, or runs close beside it: its rail would bar the other (two walks from one bank, on the Coast).
                    bool own = plans[l]["id"] != null && newer.Contains(plans[l]["id"].AsString());
                    for (int o = 0; o < lines.Count && !meets; o++) if (o != l && (own || plans[o]["id"] != null && newer.Contains(plans[o]["id"].AsString()))) for (int q = 1; q < lines[o].Count && !meets; q++) meets = SegDist(m, new Vector2(lines[o][q - 1].x, lines[o][q - 1].z), new Vector2(lines[o][q].x, lines[o][q].z)) < 2.4f;
                    boards.Add(new Board { at = (a + b) / 2, way = b - a, stretch = (b - a).magnitude / BoardLong, wide = Num(plans[l], "wide", 2.6f) / 2.6f, model = meets ? of + "Open" : of + (red ? "Red" : "") + (i % 6 == 3 ? "Lamp" : "") }); SwapBoard(plans[l], line, i, flat); // LandStands.cs
                    for (float u = -1.6f; u <= 1.6f; u += 0.8f) for (float t = 0; t <= 1f; t += 0.2f) { var q = Vector3.Lerp(a, b, t); var s = new Vector2(-(b - a).z, (b - a).x).normalized * u; int k = Cell(q.x + s.x, q.z + s.y); used[k] = 1; roadAt[k] = 1f; }
                }
                Walked(plans[l]["name"].AsString(), flat.ToArray());
            }
            report.Add("  boardwalks: " + lines.Count + ", " + total.ToString("0") + " m in all");
        }

        static void BoardTile(int a, int b)
        {
            GameObject root = null;
            System.Action<string, Vector3, Quaternion, float, float> set = (model, at, turn, wide, stretch) =>
            {
                var v = kitVars.Find(o => o.name == model); if (v == null) { report.Add("    no model for " + model); return; }
                if (root == null) root = new GameObject("On the water"); var go = KitStreet.Place(root.transform, v, kitMat, at, 0f, false);
                go.transform.rotation = turn; go.transform.localScale = new Vector3(wide, 1, stretch);
                if (model == "lightIsland" || model == "riseSlab") { Freed(go); go.AddComponent<AscendantDao.Game.LightIsle>(); } // up on some nights only (LightIsle.cs)
            };
            foreach (var p in boards) if (InTile(new Vector2(p.at.x, p.at.z), a, b)) set(p.model, p.at, Quaternion.LookRotation(p.way), p.wide, p.stretch);
            foreach (var w in WetThings()) if (InTile(w.at, a, b)) set(w.what, new Vector3(w.at.x, w.y, w.at.y), Quaternion.Euler(0, w.yaw, 0) * Quaternion.Euler(0, 0, w.lean), 1f, 1f); // LandStands.cs
            var boats = land.plan["afloat"]; if (boats == null) return;
            foreach (var j in boats.Items)
            {
                var c = U(EN(j["at"])); if (!InTile(c, a, b)) continue; float level = waterAt[Cell(c.x, c.y)], to = Num(j, "facing", 0) * Mathf.Deg2Rad; if (float.IsNaN(level)) { report.Add("    a boat with no water under it at " + (-c.x).ToString("0") + " E, " + (-c.y).ToString("0") + " N"); continue; }
                set(j["model"].AsString(), new Vector3(c.x, level, c.y), Quaternion.Euler(0, YawOfDir(new Vector2(-Mathf.Sin(to), -Mathf.Cos(to))), 0), 1f, 1f);
            }
        }
    }
}
