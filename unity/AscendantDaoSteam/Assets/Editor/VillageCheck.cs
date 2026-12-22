// The villages' own check, as WayCheck and CameraCheck are Cloudrest's: do its people walk through anything solid, do
// they stand on the ground, can the cultivator get through every gatehouse and up to every door, and does anything
// come between the camera and them there?
using System.Collections.Generic;
using AscendantDao.Game;
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;

namespace AscendantDao.EditorTools
{
    public static class VillageCheck
    {
        const int Truth = 7;
        static readonly string[] Names = { "Riverside", "Merchant", "Farming", "Hunter", "Mountain", "Mining", "Cloudrest", "Sect" }; // the last two: only the people
        static readonly Vector3[] Places = { new Vector3(-540, -220, 125), new Vector3(640, -40, 125), new Vector3(-40, -610, 170), new Vector3(-760, 640, 110), new Vector3(470, 520, 110), new Vector3(1090, 345, 125), new Vector3(0, 0, 380), new Vector3(830, 1060, 470) }; // east, north, radius

        [MenuItem("Ascendant Dao/World/Check the villages")]
        public static void Run()
        {
            var report = new List<string>(); var details = new List<string>();
            if (LandCheck.Id != LandCheck.First) foreach (var s in LandCheck.Settlements()) One(s.Key, new Vector2(-s.Value.x, -s.Value.y), s.Value.z, report, details);
            else for (int v = 0; v < Places.Length; v++) One(Names[v], new Vector2(-Places[v].x, -Places[v].y), Places[v].z, report, details);
            System.IO.File.WriteAllText(LandCheck.Out("village-check.txt"), string.Join("\n", report.ToArray()) + "\n\n" + string.Join("\n", details.ToArray()) + "\n");
            Debug.Log("[VillageCheck] done");
            EditorSceneManager.NewScene(NewSceneSetup.EmptyScene);
        }

        internal static bool Solid(Collider c) { return !(c is TerrainCollider) && !c.isTrigger && c.gameObject.layer != Truth && c.gameObject.layer != FollowCamera.OnlyLayer && c.gameObject.layer != FollowCamera.OutlineLayer && c.GetComponentInParent<CharacterController>() == null; }

        internal static Collider Touch(Vector3 feet, float r)
        {
            foreach (var c in Physics.OverlapCapsule(feet + Vector3.up * 0.6f, feet + Vector3.up * 1.4f, r)) if (Solid(c)) return c;
            return null;
        }

        static string Called(Component c) { var t = c.transform; return (t.parent != null ? t.parent.name + "/" : "") + t.name; }

        internal static bool GroundAt(Vector3 p, out float y)
        {
            y = 0; float best = float.MaxValue; bool got = false;
            foreach (var h in Physics.RaycastAll(p + Vector3.up * 4f, Vector3.down, 12f)) { int on = h.collider.gameObject.layer; if (on == Truth || on == FollowCamera.OnlyLayer || on == FollowCamera.OutlineLayer || h.collider.isTrigger) continue; float d = Mathf.Abs(h.point.y - p.y); if (d < best) { best = d; y = h.point.y; got = true; } }
            // A slot between two pieces of floor, narrower than a stride, is stepped over.
            if (got && p.y - y > 0.2f)
                for (int k = 0; k < 4; k++)
                {
                    var d = new Vector3(Mathf.Cos(k * Mathf.PI / 4f), 0, Mathf.Sin(k * Mathf.PI / 4f)) * 0.35f; float one, two;
                    if (Top(p + d, out one) && Top(p - d, out two) && one > y + 0.15f && two > y + 0.15f && Mathf.Abs(one - two) < 0.45f) { y = (one + two) * 0.5f; break; }
                }
            return got;
        }

        /// <summary>The highest floor within a step of `p`'s height.</summary>
        static bool Top(Vector3 p, out float y)
        {
            y = float.MinValue;
            foreach (var h in Physics.RaycastAll(p + Vector3.up * 0.6f, Vector3.down, 1.1f)) { int on = h.collider.gameObject.layer; if (on != Truth && on != FollowCamera.OnlyLayer && on != FollowCamera.OutlineLayer && !h.collider.isTrigger) y = Mathf.Max(y, h.point.y); }
            return y > float.MinValue;
        }

        static void One(string name, Vector2 c, float rad, List<string> report, List<string> details)
        {
            var tiles = FoothillsBuilder.OpenWorld();
            foreach (var q in tiles) if (q.a * 256f < c.x + rad && q.a * 256f + 256f > c.x - rad && q.b * 256f < c.y + rad && q.b * 256f + 256f > c.y - rad) EditorSceneManager.OpenScene(q.scene, OpenSceneMode.Additive);
            Physics.SyncTransforms(); details.Add("== " + name);
            System.Func<Vector3, bool> here = p => (new Vector2(p.x, p.z) - c).magnitude < rad;

            // People: everywhere they stand or walk by day, and their way home up to the door.
            var crowd = Object.FindAnyObjectByType<Crowd>(); int people = 0, into = 0, off = 0, homeless = 0; float worst = 0; var blame = new Dictionary<string, int>(); var spots = new List<Vector3>(); var had = new HashSet<Vector2Int>();
            for (int i = 0; i < crowd.people.Length; i++)
            {
                var p = crowd.people[i]; if (p.path.Length == 0 || !here(p.path[0])) continue;
                people++; if (p.from != p.until && (p.home == null || p.home.Length == 0)) { homeless++; details.Add("no way home: person " + i + " (" + crowd.looks[p.look].name + ", " + p.act + ") at " + (-p.path[0].x).ToString("0") + " E " + (-p.path[0].z).ToString("0") + " N"); }
                bool hit = false, floats = false;
                for (int part = 0; part < 2; part++)
                {
                    var way = part == 0 ? p.path : p.home; if (way == null || way.Length == 0) continue;
                    int last = part == 0 ? (way.Length > 1 ? way.Length : 1) : Mathf.Max(0, way.Length - 4); // the last of a way home goes in at the door
                    for (int k = 0; k < last; k++)
                    {
                        Vector3 a = way[k], b = way[(k + 1) % way.Length]; if (part == 1 && k == 0) continue; // from behind a counter or a pile
                        int n = way.Length > 1 ? Mathf.Max(1, Mathf.CeilToInt(Vector3.Distance(a, b) / 0.4f)) : 1;
                        for (int s = 0; s < n; s++)
                        {
                            var q = Vector3.Lerp(a, b, s / (float)n); float y;
                            if (way.Length > 1 && !hit) { var t = Touch(q, 0.12f); if (t != null) { hit = true; string w = t.transform.root.name + ": " + Called(t); int m; blame.TryGetValue(w, out m); blame[w] = m + 1; details.Add("into " + w + ": person " + i + " (" + crowd.looks[p.look].name + ", " + p.act + ") " + (part == 0 ? "round" : "home") + " at " + (-q.x).ToString("0.0") + " E " + (-q.z).ToString("0.0") + " N"); } }
                            if (GroundAt(q, out y)) { float d = q.y - y; worst = Mathf.Max(worst, Mathf.Abs(d)); if (Mathf.Abs(d) > 0.3f && !floats) { floats = true; details.Add("off the ground by " + d.ToString("0.00") + ": person " + i + " (" + crowd.looks[p.look].name + ", " + p.act + ") " + (part == 0 ? "round" : "home") + " at " + (-q.x).ToString("0.0") + " E " + (-q.z).ToString("0.0") + " N"); } }
                            if (part == 0 && rad < 200f && had.Add(new Vector2Int(Mathf.FloorToInt(q.x / 4f), Mathf.FloorToInt(q.z / 4f)))) spots.Add(q);
                        }
                    }
                }
                if (hit) into++; if (floats) off++;
            }
            var line = name + ": " + people + " people, " + into + " walk into something, " + off + " more than 30 cm off the ground (worst " + worst.ToString("0.00") + " m), " + homeless + " with no way home";

            if (rad > 200f) { foreach (var kv in blame) details.Add("walked into: " + kv.Value + " " + kv.Key); report.Add(line); return; }

            // Gatehouses, the width of a body down the middle and at each side.
            int gates = 0, shut = 0, doors = 0, barred = 0;
            foreach (var g in Object.FindObjectsByType<LODGroup>(FindObjectsInactive.Exclude))
            {
                var t = g.transform; if (!here(t.position)) continue;
                var f = new Vector3(t.forward.x, 0, t.forward.z).normalized; var side = new Vector3(f.z, 0, -f.x);
                if (g.name.StartsWith("villageGate"))
                {
                    gates++; bool bad = false;
                    foreach (float s in new[] { -1.2f, 0f, 1.2f }) for (float m = -6f; m <= 6f; m += 0.25f) { var q = t.position + f * m + side * s; float y; if (!GroundAt(q, out y)) continue; q.y = y; var w = Touch(q, 0.28f); if (w != null && !bad) { bad = true; details.Add("gate shut by " + Called(w) + " at " + (-q.x).ToString("0.0") + " E " + (-q.z).ToString("0.0") + " N"); } }
                    if (bad) shut++;
                }
                else if (g.name.StartsWith("farmHouse") || g.name.StartsWith("cabin") || g.name.StartsWith("miner") || g.name.StartsWith("wtMarshHouse") || g.name.StartsWith("wtDustHouse") || g.name.StartsWith("wtDustCottage") || g.name.StartsWith("wtDustLongHouse") || System.Text.RegularExpressions.Regex.IsMatch(g.name, "^hm[A-Z][a-z]+(House[ABDF]|Cottage|LongHouse)"))
                {
                    // Somewhere to stand in front of the house, from its road.
                    doors++; bool open = false; var r = g.GetComponentInChildren<Renderer>().bounds; float y;
                    for (float m = 2f; m < 7f && !open; m += 0.5f) foreach (float s in new[] { -1f, 0f, 1f }) { var q = t.position + f * m + side * s; q.y = r.min.y + 0.4f; if (GroundAt(q, out y)) { q.y = y; if (Touch(q, 0.3f) == null) open = true; } }
                    if (!open) { barred++; details.Add("no way to the front of " + g.name + " at " + (-t.position.x).ToString("0.0") + " E " + (-t.position.z).ToString("0.0") + " N"); }
                }
            }
            line += "; " + gates + " gates, " + shut + " shut; " + doors + " country houses, " + barred + " with a blocked front";

            // The camera, against everything as it is drawn.
            foreach (var f in Object.FindObjectsByType<MeshFilter>(FindObjectsInactive.Exclude))
            {
                if (f.GetComponent<MeshRenderer>() == null || f.sharedMesh == null || !here(f.transform.position)) continue;
                string root = f.transform.root.name; if (root != "Kit buildings" && root != "Street props") continue;
                if (f.name.EndsWith("_LOD1") || f.name.EndsWith("_LOD2") || f.name.Contains("Lantern")) continue;
                var t = new GameObject("truth") { layer = Truth }; t.transform.SetParent(f.transform, false); t.AddComponent<MeshCollider>().sharedMesh = f.sharedMesh;
            }
            Physics.SyncTransforms(); Physics.queriesHitBackfaces = true; int looks = 0, blocked = 0; var cam = new Dictionary<string, int>();
            foreach (var s in spots)
            {
                var focus = s + Vector3.up * 1.35f; if (Physics.CheckSphere(focus, 0.36f, 1 << Truth)) continue;
                for (int k = 0; k < 8; k++)
                {
                    looks++; var back = Quaternion.Euler(16f, k * 45f, 0) * Vector3.back; float d = FollowCamera.Clear(focus, back, 5.5f, null); RaycastHit h; var at = focus + back * d;
                    bool between = Physics.Linecast(focus, at, out h, 1 << Truth); if (!between && !Physics.CheckSphere(at, 0.16f, 1 << Truth)) continue;
                    blocked++; Collider w = between ? h.collider : Physics.OverlapSphere(at, 0.16f, 1 << Truth)[0]; string what = w.transform.parent.name; int n; cam.TryGetValue(what, out n); cam[what] = n + 1;
                }
            }
            Physics.queriesHitBackfaces = false;
            line += "; camera: " + looks + " looks, " + blocked + " with something in the way (" + (100f * blocked / Mathf.Max(1, looks)).ToString("0.0") + "%)";
            foreach (var kv in cam) details.Add("camera: " + kv.Value + " " + kv.Key);
            foreach (var kv in blame) details.Add("walked into: " + kv.Value + " " + kv.Key);
            report.Add(line);
        }
    }
}
