// The built edges between the level floors of a new place: stone walls with a paved strip behind the coping, and steps along them (Scripts/Core/TerraceEdge.cs has the
// arithmetic). The Ninth Jar House stands on three levels, 3 to 7 m one over the other, and between them lay a gully of bare rock right before the doors.
// They come when the ground is settled, just after the steps up to the places (LandDug.cs). The report says what was built, and which floors nobody can reach.
using System.Collections.Generic;
using System.Linq;
using AscendantDao.Game;
using UnityEngine;
using AscendantDao.Crossplay;

namespace AscendantDao.EditorTools
{
    public static partial class FoothillsBuilder
    {
        static readonly List<TerraceEdge> edges = new List<TerraceEdge>();

        static void TerraceWalls()
        {
            edges.Clear(); if (!HasSpots) return; float metres = 0f; int walls_ = 0, stairs = 0; var apart = new List<string>(); var ridden = new List<string>();
            foreach (var p in land.plan[Joined].Items)
            {
                var e = p["entries"]; if (e == null || e["mounds"] == null) continue; var floors = new List<TerraceFloor>();
                foreach (var m in e["mounds"].Items) if (m["level"] != null && m["late"] == null) { var c = U(EN(m["at"])); floors.Add(new TerraceFloor { x = c.x, z = c.y, r = Num(m, "radius", 20), ease = Num(m, "ease", 20), y = Num(m, "level", 0) }); }
                if (floors.Count < 2 || floors.Max(f => f.y) - floors.Min(f => f.y) < TerraceEdge.Least) continue;
                var mid = new Vector2(floors.Average(f => f.x), floors.Average(f => f.z)); float reach = floors.Max(f => Vector2.Distance(new Vector2(f.x, f.z), mid) + f.r) + 60f; var near = feet.FindAll(f => Vector2.Distance(f.c, mid) < reach + (f.w + f.d) * 0.5f); near.AddRange(walls.FindAll(f => Vector2.Distance(f.c, mid) < reach + (f.w + f.d) * 0.5f));
                System.Func<float, float, float> house = (x, z) => { var q = new Vector2(x, z); float least = 99f; foreach (var f in near) { least = Mathf.Min(least, InFoot(f, q, 0f) ? -1f : FootDist(f, q)); if (least < 0f) break; } return least; };
                System.Func<float, float, bool> keep = (x, z) => { int k = Cell(x, z); var q = new Vector2(x, z); return roadAt[k] > 0.2f || !float.IsNaN(waterAt[k]) || !Owns(q) || dugIn.Contains(k) || OnSteps(q, 1.2f); };
                var edge = new TerraceEdge(floors, Hat, house, keep);
                if (edge.walls.Count > 0)
                {
                    var to = new Dictionary<int, float>();
                    foreach (var w in edge.walls) foreach (var o in w) for (int i = -3; i <= 3; i++) for (int j = -3; j <= 3; j++)
                                { float x = Mathf.Round(o.x) + i, z = Mathf.Round(o.z) + j; int k = Cell(x, z); if (to.ContainsKey(k) || keep(x, z) || house(x, z) < 0.1f) continue; float now = edge.Cut(x, z, field[k]); if (Mathf.Abs(now - field[k]) > 0.02f) to[k] = now; }
                    foreach (var kv in to) { field[kv.Key] = kv.Value; if (used[kv.Key] == 0) used[kv.Key] = 1; }
                }
                edge.Stairs(Hat); int by = edge.apart > 0 ? Mathf.Min(edge.apart, FloorsRiddenTo(p, floors)) : 0; if (by > 0) ridden.Add(p["name"].AsString() + " (" + by + ")"); if (edge.apart > by) apart.Add(p["name"].AsString() + " (" + (edge.apart - by) + ")"); if (edge.walls.Count == 0) continue;
                edges.Add(edge); walls_ += edge.walls.Count; stairs += edge.stairs.Count; metres += edge.walls.Sum(w => w.Count * 0.5f);
            }
            report.Add("Walls between the floors of the new places: " + walls_ + " at " + edges.Count + " places, " + metres.ToString("0") + " m in all, with " + stairs + " flights of steps");
            if (apart.Count > 0) report.Add("  floors NOBODY COMES TO on foot from the others: " + string.Join(", ", apart.ToArray()));
            if (ridden.Count > 0) report.Add("  floors reached BY A RIDE ONLY, to be tried in play: " + string.Join(", ", ridden.ToArray()));
        }

        /// <summary>How many of a place's floors have a ride (a car on a rope, a lift) that ends on them and begins somewhere else.</summary>
        static int FloorsRiddenTo(JsonValue p, List<TerraceFloor> floors)
        {
            var got = new HashSet<int>(); if (p["run"] == null || p["run"]["rides"] == null) return 0;
            System.Func<JsonValue, int> floorAt = o => { var c = U(EN(o)); return floors.FindIndex(f => Vector2.Distance(new Vector2(f.x, f.z), c) < f.r); };
            foreach (var j in p["run"]["rides"].Items)
            {
                var line = j["line"]; if (line == null || line.Items.Count < 2) continue; int a = floorAt(line.Items[0]), b = floorAt(line.Items[line.Items.Count - 1]);
                if (a != b) got.Add(b >= 0 ? b : a);
            }
            return got.Count;
        }

        static bool OnTerraceWall(Vector2 p, float by) { foreach (var e in edges) if (e.Covers(p.x, p.y, by)) return true; return false; }

        static void ClearTerraceWalls()
        {
            if (edges.Count == 0) return; int grown = plants.RemoveAll(t => OnTerraceWall(new Vector2(t.at.x, t.at.z), 0.5f)), lying = dress.RemoveAll(d => OnTerraceWall(new Vector2(d.at.x, d.at.z), 0.4f));
            if (grown + lying > 0) report.Add("    taken off the walls between the floors: " + grown + " plants and stones, " + lying + " things");
        }

        static void TerraceMask()
        {
            foreach (var e in edges) foreach (var w in e.walls) foreach (var p in w) for (int i = -3; i <= 3; i++) for (int j = -3; j <= 3; j++) { float x = Mathf.Round(p.x) + i, z = Mathf.Round(p.z) + j; if (e.Covers(x, z, 0.3f)) grassOff[Cell(x, z)] = true; }
        }

        static void TerraceTile(int a, int b)
        {
            GameObject root = null; int n = 0; var face = KitMaterial("mm_stoneFoundation_97938a"); Material top; if (!mmMats.TryGetValue("mm_alleyPaving", out top) || top == null) top = face; if (face == null) return;
            System.Action<TerraceMesh, TerraceMesh, TerraceMesh, string> put = (stone, flags, walk, name) =>
            {
                if (root == null) root = new GameObject("Walls between floors") { isStatic = true }; var s = new Soup(); Lay(s, face, stone); Lay(s, top, flags);
                var r = s.Make(root.transform, name + " " + a + "_" + b + " " + n++, true, true); var solid = r.GetComponent<MeshFilter>().sharedMesh;
                if (walk != null) { var w = new Soup(); Lay(w, face, walk); var g = w.Make(r.transform, name + " underfoot " + a + "_" + b + " " + n, false, false); solid = g.GetComponent<MeshFilter>().sharedMesh; Object.DestroyImmediate(g.gameObject); }
                r.gameObject.AddComponent<MeshCollider>().sharedMesh = solid;
            };
            foreach (var e in edges)
            {
                foreach (var w in e.walls) { var m = w[w.Count / 2]; if (!InTile(new Vector2(m.x, m.z), a, b)) continue; var stone = new TerraceMesh(); var flags = new TerraceMesh(); e.WallMesh(w, stone, flags); put(stone, flags, null, "Floor wall"); }
                foreach (var t in e.stairs) { if (!InTile(new Vector2(t.x, t.z), a, b)) continue; var stone = new TerraceMesh(); var flags = new TerraceMesh(); var walk = new TerraceMesh(); TerraceEdge.StairMesh(t, stone, flags, walk); put(stone, flags, walk, "Floor steps"); }
            }
        }

        static void Lay(Soup s, Material m, TerraceMesh from)
        {
            System.Func<int, Vector3> at = i => new Vector3(from.at[i * 3], from.at[i * 3 + 1], from.at[i * 3 + 2]); var t = s.Of(m);
            for (int i = 0; i < from.tris.Count; i += 3)
            {
                int p = from.tris[i], q = from.tris[i + 1], o = from.tris[i + 2]; var n = Vector3.Cross(at(q) - at(p), at(o) - at(p)); if (n.sqrMagnitude < 1e-8f) continue; n.Normalize();
                foreach (int v in new[] { p, q, o }) t.Add(s.Point(at(v), n, new Vector2(from.uv[v * 2], from.uv[v * 2 + 1]) * 0.5f));
            }
        }

        // ------------------------------------------------------------------ ground in ridges

        /// <summary>Ground that goes up and down from one metre to the next, four times and more in a row: no hill does (EvenStart in LandGorge.cs says how it came about). Told in the mends check; must be 0.</summary>
        static List<string> CombedGround()
        {
            var found = new Dictionary<Vector2Int, int>();
            foreach (int along in new[] { 1, FW })
                for (int k = FW * 3; k < field.Length - FW * 7; k++)
                {
                    int turns = 0; float last = 0f; for (int i = 0; i < 5; i++) { int c = k + along * i; float bend = field[c] - (field[c - along] + field[c + along]) * 0.5f; if (Mathf.Abs(bend) < 0.3f || i > 0 && bend * last >= 0f) break; last = bend; turns++; }
                    if (turns < 5 || !Owns(new Vector2(X0 + k % FW, Z0 + k / FW))) continue; var at = new Vector2Int(Mathf.FloorToInt(-(X0 + k % FW) / 20f), Mathf.FloorToInt(-(Z0 + k / FW) / 20f)); int n; found.TryGetValue(at, out n); found[at] = n + 1;
                }
            return found.OrderByDescending(f => f.Value).Select(f => f.Value + " m2 about " + (f.Key.x * 20 + 10) + " E, " + (f.Key.y * 20 + 10) + " N").ToList();
        }
    }
}
