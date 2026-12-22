// Where two regions meet, done at every join (LandBuild.cs, BuildWorld): their rivers are worked out apart, so the two sheets
// of one river can meet a hand's breadth apart, and the bed showed through the step as a brown bar from bank to bank. The
// higher sheet gets a lip of water down to the lower one. Done over from the sheet's own points each time, so a land built
// anew needs nothing from its neighbours, and joining twice changes nothing.
using System.Collections.Generic;
using System.IO;
using AscendantDao.Game;
using UnityEditor;
using UnityEngine;

namespace AscendantDao.EditorTools
{
    public static partial class FoothillsBuilder
    {
        const string LipMark = " lip "; // in the mesh's name, then its own points and corners before the lip

        static void MendSeams(List<LandFile> lands)
        {
            var whose = new Dictionary<Vector2Int, string>(); foreach (var l in lands) foreach (var t in l.tiles) whose[new Vector2Int(t.a, t.b)] = l.id;
            System.Func<Vector2Int, string, Mesh> of = (t, what) => { string id; return whose.TryGetValue(t, out id) ? AssetDatabase.LoadAssetAtPath<Mesh>("Assets/World/Built/" + id + "/Tiles/" + what + t.x + "_" + t.y + ".asset") : null; };
            int lips = 0, strips = 0; float worst = 0f; string worstAt = "";
            foreach (var kv in whose)
            {
                var t = kv.Key;
                // Strips built before they were marked for the shader (FarLand.shader: a second number under nought).
                var strip = of(t, "Seam"); if (strip != null) { var uv = new List<Vector2>(); strip.GetUVs(0, uv); if (uv.Count > 0 && uv[0].y > -0.5f) { for (int i = 0; i < uv.Count; i++) uv[i] = new Vector2(uv[i].x, -1f); strip.SetUVs(0, uv); EditorUtility.SetDirty(strip); strips++; } }
                var sheet = of(t, "Water "); if (sheet == null) continue;
                var points = new List<Vector3>(sheet.vertices); var ups = new List<Vector3>(sheet.normals); var ways = new List<Vector2>(); sheet.GetUVs(0, ways); var corners = new List<int>(sheet.triangles);
                string name = sheet.name; int cut = name.IndexOf(LipMark); bool had = cut >= 0;
                if (had) { var n = name.Substring(cut + LipMark.Length).Split(' '); int p = int.Parse(n[0]), c = int.Parse(n[1]); points.RemoveRange(p, points.Count - p); ups.RemoveRange(p, ups.Count - p); if (ways.Count > p) ways.RemoveRange(p, ways.Count - p); corners.RemoveRange(c, corners.Count - c); name = name.Substring(0, cut); }
                int own = points.Count, ownCorners = corners.Count;
                foreach (var way in new[] { new Vector2Int(-1, 0), new Vector2Int(1, 0), new Vector2Int(0, -1), new Vector2Int(0, 1) })
                {
                    string other; if (!whose.TryGetValue(t + way, out other) || other == kv.Value) continue; var beside = of(t + way, "Water "); if (beside == null) continue;
                    bool alongZ = way.x != 0; float edge = alongZ ? (t.x + (way.x > 0 ? 1 : 0)) * Size : (t.y + (way.y > 0 ? 1 : 0)) * Size;
                    System.Func<Vector3, bool> on = v => Mathf.Abs((alongZ ? v.x : v.z) - edge) < 0.01f; System.Func<Vector3, int> step = v => Mathf.RoundToInt(alongZ ? v.z : v.x);
                    // the neighbour's own level, not the foot of a lip it was given before
                    var there = new Dictionary<int, float>(); foreach (var v in beside.vertices) if (on(v)) { float y; int k = step(v); there[k] = there.TryGetValue(k, out y) ? Mathf.Max(y, v.y) : v.y; }
                    var here = new Dictionary<int, int>(); for (int i = 0; i < own; i++) if (on(points[i])) here[step(points[i])] = i;
                    foreach (var h in here)
                    {
                        int next; float ya, yb; if (!here.TryGetValue(h.Key + 1, out next) || !there.TryGetValue(h.Key, out ya) || !there.TryGetValue(h.Key + 1, out yb)) continue;
                        float drop = Mathf.Max(points[h.Value].y - ya, points[next].y - yb); if (drop < 0.01f) continue;
                        if (drop > worst) { worst = drop; worstAt = (-points[next].x).ToString("0") + " E, " + (-points[next].z).ToString("0") + " N"; }
                        int k = points.Count; Vector3 a = points[h.Value], b = points[next], fa = a, fb = b; fa.y = Mathf.Min(a.y, ya) - 0.005f; fb.y = Mathf.Min(b.y, yb) - 0.005f;
                        points.AddRange(new[] { a, b, fa, fb }); ups.AddRange(new[] { ups[h.Value], ups[next], ups[h.Value], ups[next] }); if (ways.Count >= own && own > 0 && ways.Count > 0) ways.AddRange(new[] { ways[h.Value], ways[next], ways[h.Value], ways[next] });
                        var face = Vector3.Cross(b - a, fa - a); bool outward = face.x * way.x + face.z * way.y > 0f; // seen from the lower side alone
                        corners.AddRange(outward ? new[] { k, k + 1, k + 2, k + 1, k + 3, k + 2 } : new[] { k, k + 2, k + 1, k + 1, k + 2, k + 3 }); lips++;
                    }
                }
                if (points.Count == own && !had) continue;
                sheet.Clear(); sheet.indexFormat = UnityEngine.Rendering.IndexFormat.UInt32; sheet.SetVertices(points); sheet.SetNormals(ups); if (ways.Count > 0) sheet.SetUVs(0, ways); sheet.SetTriangles(corners, 0); sheet.RecalculateBounds();
                sheet.name = points.Count == own ? name : name + LipMark + own + " " + ownCorners; EditorUtility.SetDirty(sheet);
            }
            AssetDatabase.SaveAssets();
            report.Add("Seams between regions: " + lips + " metres of water with a lip, the highest step " + worst.ToString("0.00") + " m" + (worst > 0f ? " at " + worstAt : "") + "; " + strips + " older strips marked");
        }
    }
}
