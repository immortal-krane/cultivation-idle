// Every road, and every way to a place, can be walked from end to end. A path is cut into its hillside leg by leg, and where it doubles back
// on itself, or comes up to ground levelled for a building, a step can be left across it that no foot gets up. Once
// everything is laid, the ground under every way is settled until none of it climbs faster than a foot holds, and no
// trunk is left standing in one.
using System.Collections.Generic;
using UnityEngine;

namespace AscendantDao.EditorTools
{
    public static partial class FoothillsBuilder
    {
        static readonly List<KeyValuePair<string, Vector2[]>> walkedWays = new List<KeyValuePair<string, Vector2[]>>();

        const float WayClimb = 0.5f; // the steepest a way is left, metres up for one along or across (a body slips at 0.84)
        const float WayHalf = 1.2f, WayEase = 3.2f; // from its middle: how far it is kept so, and how far out it has eased into the hill
        const float WayShoulder = 1.8f; // as near as a cliff that stood there may stay, a body's width clear of one walking a little aside
        const float TrunkRoom = 1.1f; // from the middle of a way to the middle of a trunk

        static bool Trodden(string name) { return name.StartsWith("the path to ") || name.StartsWith("the way to "); } // stairs and bridges are models, and carry one themselves

        /// <summary>
        /// The ground under every way and a stride to either side, corner by corner: no two neighbours further apart in height than a
        /// foot holds, along the way, across it or aslant. A hillside is benched, a step let down, a pit filled.
        /// `last`: once more when the edges have met and the steps are cut, which both leave banks across a way (28 December: twenty-five lanes). What lies
        /// under steps, and what was dug, stays as it is then, and no shore is built up.
        /// </summary>
        static void EvenWays(bool last = false)
        {
            var off = new Dictionary<int, float>(); // corner -> how far from the middle of the nearest way
            var lines = new List<Vector2[]>(); foreach (var w in walkedWays) if (Trodden(w.Key)) lines.Add(w.Value);
            foreach (var r in roads) if (!Footpath(r)) lines.Add(r.pts.ToArray()); // no broader than a path: the legs of a road that zigzags up a cliff would pull at each other
            foreach (var w in lines)
            {
                for (int s = 0; s + 1 < w.Length; s++)
                {
                    Vector2 a = w[s], b = w[s + 1];
                    int i0 = Mathf.Max(0, Mathf.CeilToInt(Mathf.Min(a.x, b.x) - WayEase - X0)), i1 = Mathf.Min(FW - 1, Mathf.FloorToInt(Mathf.Max(a.x, b.x) + WayEase - X0));
                    int j0 = Mathf.Max(0, Mathf.CeilToInt(Mathf.Min(a.y, b.y) - WayEase - Z0)), j1 = Mathf.Min(FH - 1, Mathf.FloorToInt(Mathf.Max(a.y, b.y) + WayEase - Z0));
                    for (int j = j0; j <= j1; j++)
                        for (int i = i0; i <= i1; i++)
                        {
                            float d = SegDist(new Vector2(X0 + i, Z0 + j), a, b), had; if (d > WayEase) continue;
                            int k = j * FW + i; if (!off.TryGetValue(k, out had) || d < had) off[k] = d;
                        }
                }
            }
            int shore = 0; // where a way clips the water's edge, and no bridge carries it, it is built up as a bank
            foreach (var kv in off)
            {
                var p = new Vector2(X0 + kv.Key % FW, Z0 + kv.Key / FW); if (last || kv.Value > WayHalf || float.IsNaN(waterAt[kv.Key]) || !OpenBank(p)) continue;
                waterAt[kv.Key] = float.NaN; bankAt[kv.Key] = 1f; shore++;
            }
            var free = new HashSet<int>(); foreach (var k in off.Keys) if (float.IsNaN(waterAt[k]) && OpenGround(new Vector2(X0 + k % FW, Z0 + k / FW)) && !(last && (dugIn.Contains(k) || UnderSteps(-(X0 + k % FW), -(Z0 + k / FW))))) free.Add(k);
            var from = new List<int>(); var to = new List<int>(); var most = new List<float>();
            foreach (var kv in off)
                foreach (int step in new[] { 1, FW, FW + 1, FW - 1 })
                {
                    float other; int k = kv.Key, n = k + step; if (!off.TryGetValue(n, out other) || !free.Contains(k) && !free.Contains(n)) continue;
                    if (!float.IsNaN(waterAt[k]) || !float.IsNaN(waterAt[n])) continue; // along a shore the way is a bank, and stands above the water
                    float away = Mathf.Max(kv.Value, other), holds = (step == 1 || step == FW ? 1f : 1.41421f) * Mathf.Lerp(WayClimb, 1.2f, Mathf.InverseLerp(WayHalf, WayEase, away));
                    if (away > WayShoulder) holds = Mathf.Max(holds, Mathf.Abs(field[n] - field[k])); // a cliff beside the way stays one
                    from.Add(k); to.Add(n); most.Add(holds);
                }
            var was = new Dictionary<int, float>(); foreach (int k in free) was[k] = field[k];
            int turns = 0, at = 0; float worst = 0;
            for (; turns < 1500; turns++)
            {
                worst = 0;
                for (int e = 0; e < from.Count; e++)
                {
                    int a = from[e], b = to[e]; float rise = field[b] - field[a], over = Mathf.Abs(rise) - most[e]; if (over < 0.02f) continue;
                    if (over > worst) { worst = over; at = a; }
                    bool fa = free.Contains(a), fb = free.Contains(b); float by = Mathf.Sign(rise) * over / (fa && fb ? 2f : 1f);
                    if (fa) field[a] += by; if (fb) field[b] -= by;
                }
                if (worst == 0) break;
            }
            int moved = 0, peak = 0; float far = 0; foreach (var kv in was) { float d = Mathf.Abs(field[kv.Key] - kv.Value); if (d > 0.04f) moved++; if (d > far) { far = d; peak = kv.Key; } }
            System.Func<int, string> where = k => (-(X0 + k % FW)).ToString("0") + " E, " + (-(Z0 + k / FW)).ToString("0") + " N";
            var left = new List<Vector2>(); for (int e = 0; e < from.Count && worst > 0; e++) { var p = new Vector2(X0 + from[e] % FW, Z0 + from[e] / FW); if (Mathf.Abs(field[to[e]] - field[from[e]]) - most[e] > 0.15f && !left.Exists(q => Vector2.Distance(p, q) < 20f)) left.Add(p); }
            report.Add((last ? "  after the edges and the steps, " : "  ") + "ways settled so a foot holds all along them: " + moved + " m2 moved, by up to " + far.ToString("0.0") + " m (at " + where(peak) + "), in " + turns + " turns" + (shore > 0 ? "; " + shore + " m2 of it built up along the water" : "") + (worst > 0 ? "; a step " + worst.ToString("0.00") + " m too high is left at " + where(at) + (left.Count == 0 ? "" : ", and others at ") + string.Join("; ", left.ConvertAll(p => (-p.x).ToString("0") + " E, " + (-p.y).ToString("0") + " N").ToArray()) : ""));
        }

        /// <summary>Whether this corner of the ground carries steps or a landing (map metres).</summary>
        static bool UnderSteps(float e, float n)
        {
            foreach (var b in beds) { float along, aside; b.Off(e, n, out along, out aside); if (aside <= b.half && along >= -0.6f && along <= b.Long + 0.6f) return true; }
            return false;
        }

        /// <summary>
        /// The roads as PlaceCheck walks them, in lengths of some 300 m. Not the streets of a walled city: they run through its gates and
        /// about its towers, where nobody follows the middle. Nor the footpaths, which it walks as the ways to their places.
        /// </summary>
        static List<string> RoadWays()
        {
            var c = System.Globalization.CultureInfo.InvariantCulture; var said = new List<string>(); var piece = new List<Vector2>();
            var town = new Rect(cityBox.x - 25f, cityBox.y - 25f, cityBox.width + 50f, cityBox.height + 50f);
            foreach (var r in roads)
            {
                if (Footpath(r)) continue;
                System.Action close = () =>
                {
                    if (piece.Count > 1) said.Add(r.name + " from " + (-piece[0].x).ToString("0") + " E, " + (-piece[0].y).ToString("0") + " N|" + string.Join(";", piece.ConvertAll(p => p.x.ToString("0.00", c) + "," + p.y.ToString("0.00", c)).ToArray()));
                    piece.Clear();
                };
                foreach (var p in r.pts)
                {
                    if (hasCity && town.Contains(new Vector2(-p.x, -p.y))) { close(); continue; }
                    piece.Add(p); if (piece.Count > 150 && !NearBridge(p, 6f)) { close(); piece.Add(p); }
                }
                close();
            }
            return said;
        }

        /// <summary>No trunk stands in a way. Once the yards and the lone places have their trees; the woods keep off by themselves.</summary>
        static void FellWays()
        {
            var ways = new List<Vector2[]>(); foreach (var w in walkedWays) if (Trodden(w.Key)) ways.Add(w.Value);
            int felled = plants.RemoveAll(t => t.model.StartsWith("trees/") && ways.Exists(w => OnLine(w, new Vector2(t.at.x, t.at.z), TrunkRoom)));
            report.Add("    trees felled for the ways: " + felled);
            // Nor a stone: the wayside's rocks and a place's boulders are set by rule and may land on a footpath (a rock stopped the way to a rain shelter in Blackwind Marsh).
            int stones = plants.RemoveAll(t => (t.model.StartsWith("nature/rock") || t.model.EndsWith("Boulder")) && ways.Exists(w => OnLine(w, new Vector2(t.at.x, t.at.z), 1.1f)));
            if (stones > 0) report.Add("    stones taken out of the ways: " + stones);
        }

        /// <summary>Nothing solid stands in a path: a crate, a rack or a wood pile set down where one passes is taken away. What a path leads to stays.</summary>
        static void ClearWays()
        {
            var ways = new List<Vector2[]>(); foreach (var w in walkedWays) if (Trodden(w.Key)) ways.Add(w.Value);
            var gone = new SortedDictionary<string, int>();
            dress.RemoveAll(d =>
            {
                var p = new Vector2(d.at.x, d.at.z); float half = Mathf.Min(d.v.w, d.v.d) * 0.5f * d.scale; if (d.v.name.StartsWith("node_") || d.v.name.StartsWith("find_") || d.v.name.StartsWith("secret") || half > 2f || InCity(p)) return false; // a hidden find is what one came for, and one steps round it
                // Every way is laid from its road to its place, so only its far end is spared: a roadside cart stood where a way to an ore spot leaves the road.
                if (!ways.Exists(w => Vector2.Distance(p, w[w.Length - 1]) > 3.5f && (OnLine(w, p, Mathf.Max(half + 0.45f, Mathf.Min(1.1f, Mathf.Max(d.v.w, d.v.d) * 0.5f * d.scale) + 0.4f)) || LiesOver(d, w)))) return false;
                int n; gone.TryGetValue(d.v.name, out n); gone[d.v.name] = n + 1; return true;
            });
            // A waystone stood in a way (the ferry's, where the way to the ore passes it) steps aside, to the nearer clear side; it goes only if neither side has room.
            int aside = 0, taken = 0;
            for (int i = plants.Count - 1; i >= 0; i--)
            {
                var t = plants[i]; if (t.model != "buildings/waystone") continue;
                var p = new Vector2(t.at.x, t.at.z); const float room = 1.5f; // half the stone, a body, and a little
                var way = ways.Find(w => OnLine(w, p, room)); if (way == null) continue;
                int s = 0; float near = float.MaxValue; for (int k = 0; k + 1 < way.Length; k++) { float d = SegDist(p, way[k], way[k + 1]); if (d < near) { near = d; s = k; } }
                var along = (way[s + 1] - way[s]).normalized; var side = new Vector2(-along.y, along.x); if (Vector2.Dot(p - way[s], side) < 0) side = -side;
                bool moved = false;
                foreach (float e in new[] { 1f, -1f })
                    for (float m = room - near + 0.2f; m <= 4f && !moved; m += 0.4f)
                    {
                        var q = p + side * e * (e > 0 ? m : m + near * 2f); if (ways.Exists(w => OnLine(w, q, room)) || WaterHere(q.x, q.y) || roadAt[Cell(q.x, q.y)] > 0.3f || !Clear(q, 0.6f, null, false)) continue;
                        t.at = new Vector3(q.x, Hat(q.x, q.y) - 0.03f, q.y); plants[i] = t; moved = true; aside++;
                    }
                if (!moved) { plants.RemoveAt(i); taken++; }
            }
            var said = ""; foreach (var kv in gone) said += " " + kv.Key + " " + kv.Value; report.Add("    things taken out of the ways:" + (said.Length == 0 ? " none" : said) + (aside + taken > 0 ? "; " + aside + " waystones stepped aside, " + taken + " taken away" : ""));
        }

        /// <summary>A long thing (a cart is 2.9 m) lying across a way reaches further than the round measure above allows: does a body on the way touch it as it really lies?</summary>
        static bool LiesOver(DressPick d, Vector2[] way)
        {
            float wide = d.v.w * 0.5f * d.scale, deep = d.v.d * 0.5f * d.scale; if (Mathf.Max(wide, deep) <= 1.1f) return false;
            float a = d.yaw * Mathf.Deg2Rad; Vector2 x = new Vector2(Mathf.Cos(a), -Mathf.Sin(a)), z = new Vector2(Mathf.Sin(a), Mathf.Cos(a)), c = new Vector2(d.at.x, d.at.z);
            for (int i = 0; i + 1 < way.Length; i++)
            {
                if (SegDist(c, way[i], way[i + 1]) > Mathf.Max(wide, deep) + 1.2f) continue;
                int n = Mathf.Max(1, Mathf.CeilToInt(Vector2.Distance(way[i], way[i + 1]) / 0.25f));
                for (int k = 0; k <= n; k++)
                {
                    var q = Vector2.Lerp(way[i], way[i + 1], k / (float)n) - c;
                    if (new Vector2(Mathf.Max(0f, Mathf.Abs(Vector2.Dot(q, x)) - wide), Mathf.Max(0f, Mathf.Abs(Vector2.Dot(q, z)) - deep)).magnitude < 0.5f) return true; // a body is 0.35 m, and a little
                }
            }
            return false;
        }

        /// <summary>A trail that would set off from under a house sets off from beside it.</summary>
        static void TrailHeads()
        {
            foreach (var r in roads)
            {
                if (r.kind != "trail") continue; int cut = 0;
                for (int i = 0; i < r.pts.Count - 6 && i < 22; i++)
                    if (feet.Exists(f => f.cat != "wall" && InFoot(f, r.pts[i], 1.9f)) || gateways.Exists(g => Vector2.Distance(new Vector2(g.at.x, g.at.z), r.pts[i]) < 8.5f)
                        || walls.Exists(f => InFoot(f, r.pts[i], 0.9f) && !Through(f, r.pts[i], 0.4f))) cut = i + 1; // nor from inside a village's wall or its gate post, where the wall gave it no opening of its own
                if (cut == 0) continue; r.pts.RemoveRange(0, cut); if (r.prof != null && r.prof.Length > cut) { var left = new float[r.prof.Length - cut]; System.Array.Copy(r.prof, cut, left, 0, left.Length); r.prof = left; }
                report.Add("    " + r.name + " sets off " + cut * 2 + " m on, clear of a house");
            }
        }

        static bool OnLine(Vector2[] line, Vector2 p, float within)
        {
            for (int i = 0; i + 1 < line.Length; i++) if (SegDist(p, line[i], line[i + 1]) < within) return true;
            return false;
        }

        /// <summary>The ground itself is underfoot here, and this region's to shape: no bridge, no water, no building's floor.</summary>
        static bool OpenGround(Vector2 p)
        {
            return !WaterHere(p.x, p.y) && OpenBank(p);
        }

        /// <summary>As OpenGround, be it wet or dry.</summary>
        static bool OpenBank(Vector2 p)
        {
            if (InCity(p) || ByBridge(p, 1f) || !OwnsRound(p, 2f)) return false; // nor the edge two regions share
            return !feet.Exists(f => InFoot(f, p, 0.1f));
        }

        /// <summary>The posts and rails along a bridge's sides, and past its ends: a path comes onto a bridge between them, or goes round.</summary>
        static void ShunRails()
        {
            foreach (var b in bridgeLog)
            {
                var along = (b.b - b.a).normalized; var side = new Vector2(-along.y, along.x); float length = Vector2.Distance(b.a, b.b);
                for (float t = -1.5f; t <= length + 1.5f; t += 0.7f)
                    for (float s = b.width * 0.5f - 0.6f; s <= b.width * 0.5f + 1.4f; s += 0.7f)
                        for (int e = -1; e <= 1; e += 2) { var q = b.a + along * t + side * s * e; shun[Cell(q.x, q.y)] = true; }
            }
        }
    }
}
