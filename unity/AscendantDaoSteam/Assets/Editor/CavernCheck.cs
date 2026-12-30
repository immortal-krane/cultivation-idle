// Walks the player's body through every cavern (Underground.cs) from the way in to each place in it, and looks at it by its
// own lamps. Writes unity/out/cavern-check.txt and pictures in unity/out/caverns/.
using System.Collections.Generic;
using System.IO;
using AscendantDao.Game;
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;

namespace AscendantDao.EditorTools
{
    public static class CavernCheck
    {
        const float Cell = 0.4f;

        [MenuItem("Ascendant Dao/World/Check the caverns")]
        public static void Run()
        {
            var report = new List<string>(); int bad = 0, all = 0; Directory.CreateDirectory("../out/caverns");
            foreach (var path in Directory.GetFiles(FoothillsBuilder.RoomDir, "cavern*.prefab"))
            {
                EditorSceneManager.NewScene(NewSceneSetup.EmptyScene);
                RenderSettings.ambientMode = UnityEngine.Rendering.AmbientMode.Flat; RenderSettings.ambientLight = DayLight.DeepShade; RenderSettings.fog = true; RenderSettings.fogMode = FogMode.Linear; RenderSettings.fogColor = DayLight.DeepHaze; RenderSettings.fogStartDistance = 8f; RenderSettings.fogEndDistance = 75f;
                var plan = ((GameObject)Object.Instantiate(AssetDatabase.LoadAssetAtPath<GameObject>(path.Replace('\\', '/')))).GetComponent<RoomPlan>(); plan.Solidify(); plan.Shine(0f, true); Physics.SyncTransforms();
                string name = Path.GetFileNameWithoutExtension(path); var start = Vector3.zero; foreach (var p in plan.places) if (p.act == "arrive") start = p.at;
                RaycastHit h; if (!Physics.Raycast(start + Vector3.up, Vector3.down, out h, 3f)) { report.Add("WRONG  " + name + ": no floor where one arrives"); bad++; continue; }
                var stops = new List<KeyValuePair<Vector3, string>>(); var at = Flood(h.point, stops); int got = 0; var faults = new List<string>();
                foreach (var p in plan.places)
                {
                    all++; float near = float.MaxValue; foreach (var q in at) if (Mathf.Abs(q.y - p.at.y) < 0.9f) near = Mathf.Min(near, new Vector2(q.x - p.at.x, q.z - p.at.z).magnitude);
                    if (near < 1.3f) got++; else { bad++; faults.Add(p.act + " " + p.look + " at " + p.at.ToString("0.0") + (near > 999f ? ": never reached" : ": nearest " + near.ToString("0.0") + " m") + Stopped(stops, p.at)); }
                }
                report.Add((faults.Count == 0 ? "ok     " : "WRONG  ") + name + ": " + got + " of " + plan.places.Length + " places walked to, " + (at.Count * Cell * Cell).ToString("0") + " m2 of floor, " + plan.lamps.Length + " lamps");
                foreach (var f in faults) report.Add("         " + f);
                Pictures(plan, name, at);
            }
            report.Insert(0, "Caverns: " + all + " places, " + bad + " not reached"); File.WriteAllLines("../out/cavern-check.txt", report); Debug.Log("[CavernCheck] " + report[0]);
            EditorSceneManager.NewScene(NewSceneSetup.EmptyScene);
        }

        /// <summary>Every spot a body can get to from `start`, a step of 0.3 m up or down at a time.</summary>
        static List<Vector3> Flood(Vector3 start, List<KeyValuePair<Vector3, string>> stops)
        {
            var seen = new HashSet<Vector3Int> { Vector3Int.zero }; var queue = new Queue<KeyValuePair<Vector2Int, Vector3>>(); var at = new List<Vector3> { start }; queue.Enqueue(new KeyValuePair<Vector2Int, Vector3>(Vector2Int.zero, start));
            while (queue.Count > 0 && at.Count < 60000)
            {
                var c = queue.Dequeue();
                foreach (var s in new[] { Vector2Int.right, Vector2Int.left, Vector2Int.up, Vector2Int.down })
                {
                    var k = c.Key + s; var q = new Vector3(start.x + k.x * Cell, c.Value.y, start.z + k.y * Cell); RaycastHit h;
                    if (!Physics.SphereCast(q + Vector3.up * 0.8f, 0.12f, Vector3.down, out h, 1.3f, FollowCamera.Solid, QueryTriggerInteraction.Ignore)) { stops.Add(new KeyValuePair<Vector3, string>(q, "no floor")); continue; }
                    RaycastHit under; if (h.normal.y < 0.7f && Physics.Raycast(q + Vector3.up * 0.8f, Vector3.down, out under, 1.3f, FollowCamera.Solid, QueryTriggerInteraction.Ignore) && under.normal.y >= 0.7f) h = under; // the ball lies on a step's edge, which leans whatever way it was touched: the step itself is flat
                    if (Mathf.Abs(h.point.y - c.Value.y) > 0.34f || h.normal.y < 0.7f) { stops.Add(new KeyValuePair<Vector3, string>(q, "a step of " + (h.point.y - c.Value.y).ToString("0.00") + " m, slope " + Mathf.Acos(Mathf.Clamp01(h.normal.y)) * Mathf.Rad2Deg + " on " + h.collider.name)); continue; }
                    q.y = h.point.y; var by = Physics.OverlapCapsule(q + Vector3.up * 0.72f, q + Vector3.up * 1.45f, 0.36f, FollowCamera.Solid, QueryTriggerInteraction.Ignore); if (by.Length > 0) { stops.Add(new KeyValuePair<Vector3, string>(q, by[0].name)); continue; }
                    if (!seen.Add(new Vector3Int(k.x, Mathf.RoundToInt(q.y / 2f), k.y))) continue;
                    at.Add(q); queue.Enqueue(new KeyValuePair<Vector2Int, Vector3>(k, q));
                }
            }
            return at;
        }

        /// <summary>The three places where the body was stopped nearest to where it was wanted, and by what.</summary>
        static string Stopped(List<KeyValuePair<Vector3, string>> stops, Vector3 to)
        {
            stops.Sort((a, b) => (a.Key - to).sqrMagnitude.CompareTo((b.Key - to).sqrMagnitude)); var said = "; stopped";
            for (int i = 0; i < Mathf.Min(3, stops.Count); i++) said += " at " + stops[i].Key.ToString("0.0") + " by " + stops[i].Value + ";";
            return said;
        }

        static void Pictures(RoomPlan plan, string name, List<Vector3> floor)
        {
            var go = new GameObject("eye"); var cam = go.AddComponent<Camera>(); cam.fieldOfView = 60; cam.nearClipPlane = 0.1f; cam.farClipPlane = 90f; cam.allowHDR = true; cam.clearFlags = CameraClearFlags.SolidColor; cam.backgroundColor = Color.black;
            var rt = new RenderTexture(960, 600, 24, RenderTextureFormat.ARGB32, RenderTextureReadWrite.sRGB); cam.targetTexture = rt; int n = 0;
            foreach (var p in plan.places)
            {
                var eye = p.at + Vector3.up * 2f - p.facing * 3f; RaycastHit h; var from = p.at + Vector3.up * 1.5f; if (Physics.SphereCast(from, 0.25f, eye - from, out h, (eye - from).magnitude)) eye = from + (eye - from).normalized * Mathf.Max(0.1f, h.distance - 0.1f);
                go.transform.SetPositionAndRotation(eye, Quaternion.LookRotation(p.at + p.facing * 4f + Vector3.up - eye)); cam.Render(); RenderTexture.active = rt;
                var t = new Texture2D(rt.width, rt.height, TextureFormat.RGB24, false); t.ReadPixels(new Rect(0, 0, rt.width, rt.height), 0, 0); t.Apply(); File.WriteAllBytes("../out/caverns/" + name + "_" + n++ + "_" + p.act + ".png", t.EncodeToPNG()); Object.DestroyImmediate(t);
            }
            cam.targetTexture = null; Object.DestroyImmediate(go); Object.DestroyImmediate(rt);
        }
    }
}
