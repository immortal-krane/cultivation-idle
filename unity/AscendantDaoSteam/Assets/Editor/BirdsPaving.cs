// Whether the small birds know paving and rice water when they see them (Birds.Covered), held against the real sheets. The packed game cannot
// read those meshes, so this asks here, of the files the builder wrote: under every point of a sheet the paint must be earth enough. Opens no
// scene and changes nothing:
//
//   Unity.exe -batchmode -quit -projectPath <project> -executeMethod AscendantDao.EditorTools.BirdsPaving.Run
//
// unity/out/birds-paving.txt: for each land how many points of its sheets birds would take for open ground. PASS under 1 in 100 for paving.
// The rim of a rice field may count, as its water runs half a metre in under the bank.
using System.Collections.Generic;
using System.IO;
using UnityEditor;
using UnityEngine;
using AscendantDao.Game;

namespace AscendantDao.EditorTools
{
    public static class BirdsPaving
    {
        public static void Run()
        {
            var points = new SortedDictionary<string, int[]>(); var worst = new Dictionary<string, string>(); var most = new Dictionary<string, float>(); var grounds = new Dictionary<string, TerrainData>(); int size = Lands.Size;
            foreach (var guid in AssetDatabase.FindAssets("t:Mesh", new[] { "Assets/World" }))
            {
                string path = AssetDatabase.GUIDToAssetPath(guid), file = Path.GetFileName(path), dir = Path.GetDirectoryName(path).Replace('\\', '/'); bool paving = file.StartsWith("Paving ") && !file.StartsWith("Paving garden"), water = file.StartsWith("Water paddy") || file.StartsWith("Water level"); if (!paving && !water) continue;
                var mesh = AssetDatabase.LoadAssetAtPath<Mesh>(path); if (mesh == null) continue; string key = dir + (paving ? " paving" : " rice water"); int[] n; if (!points.TryGetValue(key, out n)) points[key] = n = new int[3];
                var at = new List<Vector3>(); if (paving) at.AddRange(mesh.vertices);
                else { var v = mesh.vertices; var t = mesh.triangles; for (int i = 0; i < t.Length; i += 3) { Vector3 a = v[t[i]], b = v[t[i + 1]] - a, c = v[t[i + 2]] - a; int k = Mathf.Max(1, Mathf.CeilToInt(Mathf.Max(b.magnitude, c.magnitude))); for (int x = 0; x < k; x++) for (int y = 0; y < k - x; y++) at.Add(a + b * ((x + 0.33f) / k) + c * ((y + 0.33f) / k)); } }
                int wrong = 0;
                foreach (var p in at)
                {
                    int a = Mathf.FloorToInt(p.x / size), b = Mathf.FloorToInt(p.z / size); string of = dir + "/Ground " + a + "_" + b + ".asset"; TerrainData d; if (!grounds.TryGetValue(of, out d)) grounds[of] = d = AssetDatabase.LoadAssetAtPath<TerrainData>(of);
                    if (d == null) { n[2]++; continue; } n[0]++; if (Birds.Earth(d, p.x / size - a, p.z / size - b, true) <= Birds.Paved) wrong++;
                }
                n[1] += wrong; float share = at.Count == 0 ? 0f : wrong / (float)at.Count, best; if (!most.TryGetValue(key, out best) || share > best) { most[key] = share; worst[key] = file + " " + (share * 100f).ToString("0") + "%"; }
            }
            var said = new List<string>(); if (points.Count == 0) said.Add("FAIL no paving and no rice water found: have the names changed?");
            foreach (var k in points) { var n = k.Value; bool paving = k.Key.EndsWith(" paving"); said.Add((!paving ? "LOOK " : n[0] > 0 && n[1] < n[0] * 0.01f ? "PASS " : "FAIL ") + k.Key + ": of " + n[0] + " points " + n[1] + " look like open ground; the worst piece " + worst[k.Key] + (n[2] > 0 ? "; " + n[2] + " points with no ground file" : "")); }
            string to = Path.GetFullPath(Path.Combine(Application.dataPath, "../../out/birds-paving.txt")); Directory.CreateDirectory(Path.GetDirectoryName(to)); File.WriteAllText(to, string.Join("\n", said) + "\n"); Debug.Log("[BirdsPaving]\n" + string.Join("\n", said));
        }
    }
}
