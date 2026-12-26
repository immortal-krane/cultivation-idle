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

        const float SheerDrop = 1.2f; // metres down in one metre, from dry ground to under the water

        /// <summary>Stretches of shore (40 m squares with six such steps or more) where dry ground drops sheer under still or running water. Gorges and falls are meant to.</summary>
        /// <summary>The foot of an island in a river. It stood on its edge, up to 3 m sheer out of the deepest water.</summary>
        static float IslandFoot(float wl, float u, float v, float halfLong, float halfWide)
        {
            float r = Mathf.Sqrt(u * u + v * v), steep = Mathf.Sqrt(u * u / (halfLong * halfLong) + v * v / (halfWide * halfWide)) / r; // how fast r grows in a metre
            return wl + 0.35f - 0.45f * (r - 1f) / steep;
        }

        static bool OverWater(Vector2 p) { return !float.IsNaN(waterAt[Cell(p.x, p.y)]); }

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

        // ------------------------------------------------------------------ trees and buildings

        static readonly List<Foot> newFeet = new List<Foot>(); // the buildings of the new places, and the plan's stands that are buildings

        static bool OfWood(string model) { return model.StartsWith("trees/") || model.StartsWith("nature/bush"); }

        /// <summary>The yards were planted before a smithy was set into one: what grew on its ground is gone.</summary>
        static void OffNewGround()
        {
            if (newFeet.Count == 0) return; int gone = plants.RemoveAll(p => OfWood(p.model) && newFeet.Exists(f => !f.aloft && InFoot(f, new Vector2(p.at.x, p.at.z), p.model.StartsWith("trees/") ? 0.9f : 0.4f)));
            if (gone > 0) report.Add("  " + gone + " trees and bushes of the yards felled on the ground of new buildings");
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
            switch (prop)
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
