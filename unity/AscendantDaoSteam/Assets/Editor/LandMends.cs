// Mends and checks that hold for every land (26 December): shores without a step in them, no tree inside a new building, the town's
// gardens back where new yards took their ground, and another spot for whoever worked where nobody can walk in.
//   "rimBeds"   how many field rows the town's rim has in today's game (FoothillsVillages.cs, TownEdge). What new houses took is dug
//               again farther out, on the field side of the hedge.
// Each build writes unity/out/<land>-mends-check.txt: trees and bushes standing in buildings, and shores that drop sheer.
using System.Collections.Generic;
using System.Linq;
using AscendantDao.Crossplay;
using AscendantDao.Game;
using UnityEngine;

namespace AscendantDao.EditorTools
{
    public static partial class FoothillsBuilder
    {
        // ------------------------------------------------------------------ shores

        /// <summary>
        /// The bed of a lake `sd` metres in from its shore. Where the land under it already lay deep, the bank ended sheer: 0.3 m over the water on one
        /// metre and two metres under it on the next, and the water's edge ran in teeth from corner to corner of the ground. There it goes down
        /// at 0.45 m a metre from the bank's own height, until it meets the bed. A shelving shore stays as it was.
        /// </summary>
        static float Foreshore(float bed, float level, float sd)
        {
            float slope = level + 0.25f - 0.45f * sd; if (bed >= slope) return bed;
            return Mathf.Lerp(bed, slope, Mathf.InverseLerp(0.6f, 1.1f, level - bed));
        }

        // What Foreshore gives a lake's bed, kept until all of today stands (NewLanes.cs): an island in Red Dust's river with a gentler foot, and the Ember road crossed
        // beside it by other bridges, four metres longer; 82 houses of today, a caravan yard and a carriers' shade stood elsewhere.
        static readonly Dictionary<int, float> shoreLater = new Dictionary<int, float>();
        static void ShoresNow()
        {
            int n = 0; foreach (var kv in shoreLater) { int k = kv.Key; if (float.IsNaN(waterAt[k]) || roadAt[k] > 0.2f || field[k] >= kv.Value || kv.Value > waterAt[k] + 0.4f) continue; field[k] = kv.Value; n++; }
            if (n > 0) report.Add("  lake shores and river islands with a gentler bed, made after today's houses and roads: " + n + " m2"); shoreLater.Clear();
        }

        /// <summary>
        /// The line where still or running water meets its bank, without saw teeth. A lake's edge drops 0.65 m from one metre to the next (Lakes()), so the line that the eye sees went
        /// round every square of the ground like a stair. Here the height over the water is evened out within three metres of that line. Called when everything stands and grows, so that
        /// nothing of today moves; what grows there goes up or down with its ground. Walls, cliffs, falls, roads, yards, fields, molten rock and every kept place stay as they are.
        /// </summary>
        static void EvenShores(float[] road, float[] built)
        {
            if (AscendantDao.Game.Route.Flag("-oldshores") || UnityEditor.SessionState.GetBool("-oldshores", false)) { report.Add("    shores as they were (-oldshores)"); return; }
            const float Most = 1.3f; const int Wide = 3; var lv = new Dictionary<int, float>(); var near = new Dictionary<int, int>(); var edge = new List<int>();
            for (int j = Wide + 2; j < FH - Wide - 2; j++) for (int i = Wide + 2; i < FW - Wide - 2; i++)
                {
                    int k = j * FW + i; float w = waterAt[k]; if (float.IsNaN(w) || field[k] >= w) continue; bool rim = false;
                    foreach (int n in new[] { k - 1, k + 1, k - FW, k + FW }) if (float.IsNaN(waterAt[n]) || field[n] >= waterAt[n]) rim = true; if (rim) edge.Add(k);
                }
            foreach (int k in edge) for (int z = -Wide - 1; z <= Wide + 1; z++) for (int x = -Wide - 1; x <= Wide + 1; x++)
                    {
                        int n = k + z * FW + x, far = Mathf.Max(Mathf.Abs(x), Mathf.Abs(z)), had; if (near.TryGetValue(n, out had) && had <= far) continue; near[n] = far; lv[n] = float.IsNaN(waterAt[n]) ? waterAt[k] : waterAt[n];
                    }
            var now = new Dictionary<int, float>(); foreach (var kv in lv) now[kv.Key] = field[kv.Key] - kv.Value; var may = new List<int>();
            foreach (var kv in near)
            {
                int k = kv.Key; if (kv.Value > Wide || road[k] < 1.5f || built[k] < 2f || roadAt[k] > 0.05f || used[k] != 0 || grassOff[k] || Molten(k) || gorgeAt != null && gorgeAt[k] || fallAt != null && fallAt[k] || ditchWet.Contains(k) || Kept(new Vector2(X0 + k % FW, Z0 + k / FW), 1.5f)) continue; bool even = true;
                for (int z = -1; z <= 1 && even; z++) for (int x = -1; x <= 1; x++) { int n = k + z * FW + x; float d, l; if (!now.TryGetValue(n, out d) || Mathf.Abs(d) > Most || !lv.TryGetValue(n, out l) || Mathf.Abs(l - lv[k]) > 0.1f) { even = false; break; } } // a wall, a cliff, or water that falls
                if (even) may.Add(k);
            }
            var first = new Dictionary<int, float>(now); var next = new float[may.Count];
            for (int pass = 0; pass < 8; pass++)
            {
                for (int m = 0; m < may.Count; m++) { int k = may[m]; next[m] = (4f * now[k] + 2f * (now[k - 1] + now[k + 1] + now[k - FW] + now[k + FW]) + now[k - FW - 1] + now[k - FW + 1] + now[k + FW - 1] + now[k + FW + 1]) / 16f; }
                for (int m = 0; m < may.Count; m++) now[may[m]] = next[m];
            }
            var by = new Dictionary<int, float>(); float up = 0f, down = 0f;
            foreach (int k in may)
            {
                float d = Mathf.Lerp(now[k], first[k], Mathf.Max(0, near[k] - 1) / (float)Wide); if (float.IsNaN(waterAt[k])) d = Mathf.Max(d, Mathf.Min(first[k], 0.03f)); // ground that the plan keeps dry stays dry
                float move = d - first[k]; if (Mathf.Abs(move) < 0.005f) continue; by[k] = move; field[k] += move; up = Mathf.Max(up, move); down = Mathf.Min(down, move);
            }
            for (int w = 0; w < wilds.Count; w++) { float move; var o = wilds[w]; if (!by.TryGetValue(Cell(o.at.x, o.at.z), out move)) continue; if (waterAt[Cell(o.at.x, o.at.z)] - 0.04f < o.at.y && wildKinds[o.kind].model.EndsWith("lotusPatch")) continue; o.at.y += move; wilds[w] = o; }
            report.Add("    shores evened: " + by.Count + " m2 along " + edge.Count + " m of edge, by " + up.ToString("0.00") + " m up and " + (-down).ToString("0.00") + " m down at the most");
        }

        const float SheerDrop = 1.2f; // metres down in one metre, from dry ground to under the water

        /// <summary>
        /// In a marsh a village's ground and the causeways end level, with a dredged pool beside them: 1.5 m up and 2.3 m down in one metre. From such an edge,
        /// and only there, the bed now goes down at 0.45 m a metre. What is dry stays as it is.
        /// </summary>
        static void MarshShores()
        {
            if (land.plan["marsh"] == null) return; const float Down = 0.45f; var to = new float[FW * FH]; int edges = 0, moved = 0;
            for (int k = 0; k < to.Length; k++) to[k] = -999f;
            for (int j = 1; j < FH - 1; j++) for (int i = 1; i < FW - 1; i++)
                {
                    int k = j * FW + i; if (field[k] < SeaLevel + 0.05f || field[k] > SeaLevel + 2.5f) continue;
                    foreach (int n in new[] { k - 1, k + 1, k - FW, k + FW }) if (field[n] < SeaLevel - 0.5f && field[k] - field[n] >= SheerDrop && !float.IsNaN(waterAt[n]) && waterAt[n] < SeaLevel + 0.3f && (gorgeAt == null || !gorgeAt[n])) { to[k] = field[k]; edges++; break; }
                }
            // Out from the edges: once down the field and once up it.
            for (int j = 1; j < FH - 1; j++) for (int i = 1; i < FW - 1; i++) { int k = j * FW + i; to[k] = Mathf.Max(Mathf.Max(to[k], Mathf.Max(to[k - 1], to[k - FW]) - Down), Mathf.Max(to[k - FW - 1], to[k - FW + 1]) - Down * 1.414f); }
            for (int j = FH - 2; j > 0; j--) for (int i = FW - 2; i > 0; i--) { int k = j * FW + i; to[k] = Mathf.Max(Mathf.Max(to[k], Mathf.Max(to[k + 1], to[k + FW]) - Down), Mathf.Max(to[k + FW - 1], to[k + FW + 1]) - Down * 1.414f); }
            for (int k = 0; k < to.Length; k++) if (field[k] < SeaLevel && to[k] > field[k] && !float.IsNaN(waterAt[k]) && waterAt[k] < SeaLevel + 0.3f && (gorgeAt == null || !gorgeAt[k])) { field[k] = to[k]; moved++; }
            report.Add("  marsh shores: " + edges + " m of edge that dropped sheer into a pool have a slope before them now, " + moved + " m2");
        }

        /// <summary>The foot of an island in a river. It stood on its edge, up to 3 m sheer out of the deepest water.</summary>
        static float IslandFoot(float wl, float u, float v, float halfLong, float halfWide)
        {
            float r = Mathf.Sqrt(u * u + v * v), steep = Mathf.Sqrt(u * u / (halfLong * halfLong) + v * v / (halfWide * halfWide)) / r; // how fast r grows in a metre
            return wl + 0.35f - 0.45f * (r - 1f) / steep;
        }

        static bool OverWater(Vector2 p) { return !float.IsNaN(waterAt[Cell(p.x, p.y)]); }

        /// <summary>Stretches of shore (40 m squares with six such steps or more) where dry ground drops sheer under still or running water. Gorges and falls are meant to.</summary>
        static List<KeyValuePair<Vector2Int, int>> SheerShores(out int steps)
        {
            var at = new Dictionary<Vector2Int, int>(); steps = 0;
            for (int j = 0; j < FH - 1; j++) for (int i = 0; i < FW - 1; i++)
                {
                    int k = j * FW + i; if (!Owns(new Vector2(X0 + i, Z0 + j))) continue;
                    foreach (int n in new[] { k + 1, k + FW })
                    {
                        int low = field[k] < field[n] ? k : n, high = low == k ? n : k; float wl = waterAt[low]; if (float.IsNaN(wl) || field[high] < wl + 0.05f || field[high] - field[low] < SheerDrop || field[low] > wl - 0.5f) continue;
                        if (gorgeAt != null && (gorgeAt[low] || gorgeAt[high]) || fallAt != null && (fallAt[low] || fallAt[high]) || OnQuay(new Vector2(X0 + i, Z0 + j))) continue;
                        steps++; var q = new Vector2Int(Mathf.FloorToInt(-(X0 + i) / 40f), Mathf.FloorToInt(-(Z0 + j) / 40f)); int had; at.TryGetValue(q, out had); at[q] = had + 1;
                    }
                }
            return at.Where(q => q.Value >= 6).OrderByDescending(q => q.Value).ToList();
        }

        // ------------------------------------------------------------------ up to a farm's door

        const float FrontTo = 10f, TooSteep = 0.75f; // a mount climbs 40 degrees: 0.84 m in a metre

        /// <summary>The ground on the way to a door, straight out from it: along[i] is i half metres past the house's step. It ends at a road, at water or at another building.</summary>
        static List<float> FrontLine(KitPick k, Vector2 front, Vector2 n, Vector2 side, float walk, float across)
        {
            var h = new List<float>();
            for (float s = 0.3f; s <= FrontTo; s += 0.5f)
            {
                var p = front + n * (walk + s) + side * across; int c = Cell(p.x, p.y); if (!float.IsNaN(waterAt[c]) || feet.Exists(f => f != k.f && (f.c - p).sqrMagnitude < 900f && InFoot(f, p, 0.4f))) break;
                h.Add(Hat(p.x, p.y)); if (roadAt[c] > 0.5f) break;
            }
            return h;
        }

        /// <summary>Whether a mount gets to the door aslant or along the wall, where the ground straight before it is too steep.</summary>
        static bool FromTheSide(KitPick k, Vector2 front, Vector2 n, float walk)
        {
            foreach (float turn in new[] { 40f, -40f, 70f, -70f })
            {
                float a = turn * Mathf.Deg2Rad; var d = new Vector2(n.x * Mathf.Cos(a) - n.y * Mathf.Sin(a), n.x * Mathf.Sin(a) + n.y * Mathf.Cos(a)); var by = new Vector2(d.y, -d.x); var out_ = front + n * walk; bool ok = true;
                foreach (float o in new[] { -0.6f, 0f, 0.6f }) { var h = FrontLine(k, out_, d, by, 0.6f, o); ok &= h.Count > 12 && Steepest(h) <= TooSteep; }
                if (ok) return true;
            }
            return false;
        }

        static float Steepest(List<float> h) { float worst = 0f; for (int i = 2; i < h.Count; i++) worst = Mathf.Max(worst, Mathf.Abs(h[i] - h[i - 2])); return worst; }

        /// <summary>
        /// A door outside the town has its ground level before it, and where that ended in a hillside a short bank was left, too steep for a mount though not
        /// for a walker. The way straight out from the door now climbs evenly. No house moves: they all stand by now. `mend` false only counts.
        /// </summary>
        static List<string> FarmFronts(bool mend = true)
        {
            var left = new List<string>(); int eased = 0;
            foreach (var k in kitPicks)
            {
                if (OpenOf(k) == null || Deep(OpenOf(k)) || k.f.aloft || InCity(k.f.c) || k.v != null && k.v.kit == "land") continue;
                float hw, hd, walk; PickSize(k, out hw, out hd, out walk); var n = FwdOf(k.yaw); var side = new Vector2(n.y, -n.x); var front = k.f.c + n * hd + side * DoorX(k);
                float worst = 0f; foreach (float a in new[] { -0.8f, 0f, 0.8f }) worst = Mathf.Max(worst, Steepest(FrontLine(k, front, n, side, walk, a))); if (worst <= TooSteep) continue;
                var h = FrontLine(k, front, n, side, walk, 0f);
                // A door that looks at a cliff, or out over one, keeps the level ground before it: an even way straight on would be a wall of earth in the doorway. One comes to it from the side.
                if (mend && h.Count > 3 && Mathf.Abs(h[h.Count - 1] - h[0]) <= TooSteep * 0.5f * (h.Count - 1))
                {
                    int last = h.Count - 1; float rise = (h[last] - h[0]) / last, most = Mathf.Max(0.25f, Mathf.Abs(rise) * 1.05f); var to = new float[h.Count]; to[0] = h[0]; to[last] = h[last];
                    for (int i = 1; i < last; i++) to[i] = Mathf.Clamp(Mathf.Clamp(h[i], to[i - 1] - most, to[i - 1] + most), h[last] - most * (last - i), h[last] + most * (last - i));
                    var mid = front + n * (walk + FrontTo * 0.5f); int r = Mathf.CeilToInt(FrontTo * 0.5f + 5f);
                    for (int dz = -r; dz <= r; dz++) for (int dx = -r; dx <= r; dx++)
                        {
                            int c = Cell(mid.x + dx, mid.y + dz); var p = new Vector2(X0 + c % FW, Z0 + c / FW); var q = p - front; float s = (Vector2.Dot(q, n) - walk - 0.3f) * 2f, off = Mathf.Abs(Vector2.Dot(q, side));
                            if (s < 0f || s > last || off > 4f || roadAt[c] > 0.5f || !float.IsNaN(waterAt[c]) || feet.Exists(f => (f.c - p).sqrMagnitude < 900f && InFoot(f, p, 0.6f))) continue;
                            int i = Mathf.Min((int)s, last - 1); field[c] = Mathf.Lerp(Mathf.Lerp(to[i], to[i + 1], s - i), field[c], Mathf.SmoothStep(0, 1, (off - 1.6f) / 2.4f));
                        }
                    eased++; worst = 0f; foreach (float a in new[] { -0.8f, 0f, 0.8f }) worst = Mathf.Max(worst, Steepest(FrontLine(k, front, n, side, walk, a)));
                }
                if (worst > TooSteep && !FromTheSide(k, front, n, walk)) left.Add((k.v != null ? k.v.name : k.f.model) + " at " + (-k.f.c.x).ToString("0") + " E, " + (-k.f.c.y).ToString("0") + " N: " + worst.ToString("0.00") + " m in a metre");
            }
            if (mend) report.Add("    the way up to " + eased + " doors outside the town eased, so that a mount gets up it" + (left.Count > 0 ? "; still steep: " + string.Join("; ", left.Take(12).ToArray()) : ""));
            return left;
        }

        // ------------------------------------------------------------------ trees and buildings

        static readonly List<Foot> newFeet = new List<Foot>(); // the buildings of the new places, and the plan's stands that are buildings

        static bool OfWood(string model) { return model.StartsWith("trees/") || model.StartsWith("nature/bush"); }

        /// <summary>The yards were planted before a smithy was set into one: what grew on its ground is gone.</summary>
        static void OffNewGround()
        {
            if (newFeet.Count == 0) return; int gone = plants.RemoveAll(p => OfWood(p.model) && newFeet.Exists(f => !f.aloft && InFoot(f, new Vector2(p.at.x, p.at.z), p.model.StartsWith("trees/") ? 0.9f : 0.4f)));
            if (gone > 0) report.Add("  " + gone + " trees and bushes of the yards felled on the ground of new buildings");
        }

        /// <summary>A haystack of the fields that came to stand in a great building's stone foot (the bell temple's, in Frostpeak) goes to the nearest clear ground beside it. No dice.</summary>
        static void HayOffStone()
        {
            foreach (var d in dress)
            {
                if (d.v == null || d.v.name != "hayStack") continue; var p = new Vector2(d.at.x, d.at.z); if (!feet.Exists(f => !f.aloft && f.w >= 24f && f.d >= 24f && InFoot(f, p, 0.4f))) continue;
                bool put = false;
                for (float r = 2f; r <= 24f && !put; r += 1f) for (int a = 0; a < 360 && !put; a += 15)
                    {
                        var q = p + FwdOf(a) * r; if (!Clear(q, 1.8f) || Blocked(q, 1.6f) || ByPlant(q, 1.6f) || Rise(q, 2f) > 0.6f || !float.IsNaN(waterAt[Cell(q.x, q.y)])) continue;
                        d.at = new Vector3(q.x, Hat(q.x, q.y) - 0.03f, q.y); put = true;
                        report.Add("  a haystack in a great building's foot at " + (-p.x).ToString("0") + " E, " + (-p.y).ToString("0") + " N moved " + r.ToString("0") + " m, to " + (-q.x).ToString("0") + " E, " + (-q.y).ToString("0") + " N");
                    }
                if (!put) report.Add("  a haystack stands in a great building's foot at " + (-p.x).ToString("0") + " E, " + (-p.y).ToString("0") + " N: NO ROOM for it near by");
            }
        }

        static void MendsLooked(string id)
        {
            var lines = new List<string>(); var mine = new HashSet<Foot>(newFeet); int inNew = 0, inOld = 0; var told = new List<string>();
            System.Action<string, Vector3> look = (model, at) =>
            {
                if (!OfWood(model)) return; var p = new Vector2(at.x, at.z);
                foreach (var f in feet)
                {
                    if (f.aloft || !InFoot(f, p, -0.1f)) continue; bool own = mine.Contains(f); if (own) inNew++; else inOld++;
                    if (own || told.Count < 40) told.Add("  " + (own ? "WRONG  " : "today  ") + model + " in " + (f.model ?? f.cat) + " at " + (-p.x).ToString("0.0") + " E, " + (-p.y).ToString("0.0") + " N"); break;
                }
            };
            foreach (var p in plants) look(p.model, p.at); foreach (var w in wilds) look(wildKinds[w.kind].model, w.at);
            lines.Add("Trees and bushes inside buildings: " + inNew + " in the " + newFeet.Count + " new ones (must be 0), " + inOld + " in today's (a courtyard's own tree counts here)"); lines.AddRange(told);
            int steps; var sheer = SheerShores(out steps); lines.Add("Shores that drop sheer: " + sheer.Count + " stretches, " + steps + " steps of " + SheerDrop + " m and more in one metre");
            foreach (var s in sheer.Take(40)) lines.Add("  " + s.Value + " steps about " + (s.Key.x * 40 + 20) + " E, " + (s.Key.y * 40 + 20) + " N");
            var steep = FarmFronts(false); lines.Add("Doors outside the town a mount cannot get up to: " + steep.Count); foreach (var s in steep) lines.Add("  " + s);
            var combed = CombedGround(); lines.Add("Ground in ridges a metre wide (must be 0): " + combed.Count + " spots"); foreach (var s in combed.Take(40)) lines.Add("  " + s); if (combed.Count > 0) report.Add("  GROUND IN RIDGES at " + combed.Count + " spots: " + combed[0]);
            System.IO.File.WriteAllLines("../out/" + id + "-mends-check.txt", lines); report.Add(lines[0]); report.Add(lines[1 + told.Count]);
        }

        // ------------------------------------------------------------------ the town's gardens

        static readonly int[] rimKind = new int[15]; // what TownEdge gave each sector of the rim

        static int MoreRim(Vector2 c, float R, int rows)
        {
            int want = Mathf.RoundToInt(Num(land.plan, "rimBeds", 0)), had = rows; if (want <= rows) return rows; var rnd = new System.Random(5522);
            for (float r = R + 33f; r <= R + 62f && rows < want; r += 3.2f)
                for (int sec = 0; sec < 15 && rows < want; sec++)
                {
                    if (rimKind[sec] > 4) continue;
                    for (float a = sec * 24f + 2f; a < sec * 24f + 22f && rows < want; a += 360f / (2f * Mathf.PI * r) * 3.2f)
                    {
                        var p = c + FwdOf(a) * r; int k = Cell(p.x, p.y);
                        if (roadAt[k] > 0.1f || !float.IsNaN(waterAt[k]) || !Clear(p, 2.4f) || Blocked(p, 2.2f) || ByPlant(p, 2f) || Rise(p, 2.2f) > 0.6f || feet.Exists(f => (f.c - p).sqrMagnitude < 900f && FootDist(f, p) < 5f)) continue;
                        Stand("vegBed", p, a + 90f); rows++;
                        for (int u = -3; u <= 3; u++) for (int v = -3; v <= 3; v++) { int q = Cell(p.x + u, p.y + v); if (roadAt[q] < 0.2f && float.IsNaN(waterAt[q])) soilAt[q] = Mathf.Max(soilAt[q], 0.85f); }
                        if (rnd.NextDouble() < 0.06) Stand("scarecrow", p + FwdOf(a) * 1.6f, a + 180f);
                    }
                }
            report.Add("    " + (rows - had) + " field rows dug farther out, for those whose ground new yards took" + (rows < want ? "; NO ROOM for " + (want - rows) + " more" : "")); return rows;
        }

        // ------------------------------------------------------------------ people

        static Crowd.Act? WorkAt(string prop)
        {
            switch (CommonPiece(prop))
            {
                case "vegBed": case "chopBlock": case "campFire": return Crowd.Act.Crouch;
                case "woodPile": case "oreHeap": case "goodsCrates": case "goodsBarrels": case "goodsCartSacks": return Crowd.Act.Lift;
                case "hideRack": case "fishRack": case "netRack": case "oreCart": case "stoneQuern": return Crowd.Act.Keep;
                default: return null;
            }
        }

        /// <summary>
        /// Whoever is at work inside a ring of fences with no way in was taken out of the world. Now they do the same work at the nearest free spot
        /// for it within 150 m that has a way home. After everybody else, and without the common dice, so nobody else moves. How many; those are off the list.
        /// </summary>
        static int Resite(List<int> left)
        {
            int moved = 0;
            foreach (int i in left.ToArray())
            {
                var p = folk[i]; if (p.with >= 0 || p.act != Crowd.Act.Keep && p.act != Crowd.Act.Crouch && p.act != Crowd.Act.Lift || livesIn.ContainsKey(i) || leaving.ContainsKey(i)) continue;
                var old = new Vector2(p.path[0].x, p.path[0].z); if (InCity(old) || SectBounds(old)) continue; int tries = 0;
                foreach (var d in dress.Where(o => WorkAt(o.v.name) == p.act && (new Vector2(o.at.x, o.at.z) - old).sqrMagnitude < 22500f).OrderBy(o => (new Vector2(o.at.x, o.at.z) - old).sqrMagnitude))
                {
                    var c = new Vector2(d.at.x, d.at.z); var n = FwdOf(d.yaw); bool goods = d.v.name.StartsWith("goods"); if (InCity(c) || SectBounds(c) || !InCountry(c)) continue;
                    float off = d.v.name == "campFire" ? 1.15f : goods ? Mathf.Max(d.v.w, d.v.d) * 0.5f + 0.6f : d.v.d * 0.5f + 0.4f; if (ByPerson(c, off + 0.6f)) continue; bool done = false; // somebody is at it already
                    foreach (float s in new[] { 1f, -1f })
                    {
                        var q = c + n * s * off; if (!Stand2(q) || goods && ByBuilding(q, 0.95f)) continue; if (++tries > 24) break;
                        Door door; var way = WayHome(q, 0f, out door); if (way == null) continue;
                        var pts = new List<Vector3> { OnGround(q) }; foreach (var w in way) pts.Add(Along(w)); pts.Add(door.step); pts.AddRange(door.inside); StepRound(pts, pts.Count - door.inside.Length);
                        p.path = new[] { pts[0] }; p.yaw = YawOfDir(-n * s); p.home = Often(pts); folk[i] = p; standing.Add(q); left.Remove(i); moved++; done = true; break;
                    }
                    if (done || tries > 24) break;
                }
            }
            return moved;
        }
    }
}
