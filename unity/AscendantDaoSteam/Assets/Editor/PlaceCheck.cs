// Walks the player's body along every way to a lone place and back: the footpaths, the two stairs in the rock, the lake's
// stone walk, the ferry's stages, up the altar and into each cave (FoothillsPlaces.cs writes the ways out at every world
// build), and every road outside a city's wall (LandWays.cs). Says where it sticks, falls or wets its feet. Writes
// unity/out/place-check.txt and road-check.txt.
using System.Collections.Generic;
using System.Globalization;
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;
using AscendantDao.Game;

namespace AscendantDao.EditorTools
{
    public static class PlaceCheck
    {
        [MenuItem("Ascendant Dao/World/Check the lone places")]
        public static void Run() { Check("place", "Lone places"); }

        [MenuItem("Ascendant Dao/World/Check the roads")]
        public static void Roads() { Check("road", "Roads"); }

        static void Check(string kind, string title)
        {
            var report = new List<string>(); int bad = 0, all = 0;
            foreach (var line in System.IO.File.ReadAllLines(LandCheck.Out(kind + "-ways.txt")))
            {
                var halves = line.Split('|'); if (halves.Length < 2) continue; var way = new List<Vector2>();
                foreach (var p in halves[1].Split(';')) { var n = p.Split(','); way.Add(new Vector2(float.Parse(n[0], CultureInfo.InvariantCulture), float.Parse(n[1], CultureInfo.InvariantCulture))); }
                FoothillsBuilder.OpenWorld(); var tiles = Object.FindAnyObjectByType<TileStreamer>().tiles; var open = new HashSet<string>();
                foreach (var p in way) foreach (var q in tiles)
                        if (q.a * 256f < p.x + 20f && q.a * 256f + 256f > p.x - 20f && q.b * 256f < p.y + 20f && q.b * 256f + 256f > p.y - 20f && open.Add(q.scene)) EditorSceneManager.OpenScene(q.scene, OpenSceneMode.Additive);
                foreach (var c in Object.FindObjectsByType<Collider>(FindObjectsSortMode.None)) if (!(c is TerrainCollider) && !VillageCheck.Solid(c)) c.enabled = false; // the camera's shapes: nobody walks into them
                Physics.SyncTransforms();
                foreach (bool back in new[] { false, true }) { if (!back) ended = float.NaN; all++; if (back) way.Reverse(); string at = Walk(way); if (at != null) bad++; report.Add((at == null ? "ok     " : "STUCK  ") + halves[0] + (back ? ", back" : ", there") + (at == null ? "" : ": " + at)); }
            }
            report.Insert(0, title + ": " + all + " ways walked, " + bad + " cut short");
            System.IO.File.WriteAllText(LandCheck.Out(kind + "-check.txt"), string.Join("\n", report.ToArray()) + "\n");
            Debug.Log("[PlaceCheck] done: " + report[0]);
            EditorSceneManager.NewScene(NewSceneSetup.EmptyScene);
        }

        static float ended; // where the walk there stopped: the walk back sets off from the same floor

        static string Walk(List<Vector2> way)
        {
            float y = float.MinValue; // from above, but not from a roof: the lowest floor with room to stand on it
            var hits = Physics.RaycastAll(new Vector3(way[0].x, 400f, way[0].y), Vector3.down, 500f, ~0, QueryTriggerInteraction.Ignore);
            System.Array.Sort(hits, (a, b) => a.point.y.CompareTo(b.point.y));
            foreach (var h in hits) if (VillageCheck.Solid(h.collider) || h.collider is TerrainCollider) { if (y > -0.3f && h.point.y > y + 1.9f) break; y = h.point.y; } // under the sea's level it is a bed, not a floor
            // A way that sets off over a bridge (a city gate over its moat) starts on the road's own surface, not on the ground under it.
            foreach (var h in hits) if (h.collider.transform.root.name == "Layout (temporary)" && VillageCheck.Solid(h.collider)) { y = h.point.y; break; }
            if (!float.IsNaN(ended)) y = ended;
            var go = new GameObject("walker"); go.transform.position = new Vector3(way[0].x, y + 0.1f, way[0].y);
            var body = go.AddComponent<CharacterController>(); body.height = 1.8f; body.radius = 0.35f; body.center = Vector3.up * 0.9f; body.skinWidth = 0.04f; body.slopeLimit = 40f; body.stepOffset = 0.3f;
            Physics.SyncTransforms(); string fault = null; float drop = 0;
            for (int i = 1; i < way.Count && fault == null; i++)
            {
                float near = float.MaxValue; int still = 0;
                for (int s = 0; s < 4000; s++)
                {
                    var p = go.transform.position; var to = way[i] - new Vector2(p.x, p.z); float d = to.magnitude; if (d < 0.5f) break;
                    if (d < near - 0.02f) { near = d; still = 0; } else if (++still > 60) { fault = Say(p, "can go no further, " + d.ToString("0.0") + " m short of the next point" + Why(p, to / d)); break; }
                    var f = body.Move(new Vector3(to.x / d * 0.1f, -0.12f, to.y / d * 0.1f)); drop = (f & CollisionFlags.Below) != 0 ? 0 : drop + p.y - go.transform.position.y;
                    if (drop > 1.5f) { fault = Say(p, "falls"); break; }
                }
            }
            ended = fault == null ? go.transform.position.y : float.NaN; Object.DestroyImmediate(go); return fault;
        }

        static string Say(Vector3 p, string what) { return what + ", at " + (-p.x).ToString("0.0") + " E, " + (-p.z).ToString("0.0") + " N, " + p.y.ToString("0.0") + " m"; }

        static string Why(Vector3 p, Vector2 d)
        {
            RaycastHit h; return Physics.CapsuleCast(p + Vector3.up * 0.75f, p + Vector3.up * 1.4f, 0.33f, new Vector3(d.x, 0, d.y), out h, 1.2f, ~0, QueryTriggerInteraction.Ignore) ? " (" + h.collider.transform.root.name + ": " + h.collider.name + ")" : "";
        }
    }
}
