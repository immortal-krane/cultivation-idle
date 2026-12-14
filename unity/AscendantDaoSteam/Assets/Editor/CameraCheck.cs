// Does anything come between the camera and the cultivator? Stands at hundreds of places people walk in
// Cloudrest, looks eight ways, and tests where the camera ends up against the buildings as they are drawn (every
// near model as a solid, on a layer nothing else uses). Compares the camera as it was before 2026-12-12.
using System.Collections.Generic;
using AscendantDao.Game;
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;

namespace AscendantDao.EditorTools
{
    public static class CameraCheck
    {
        const int Truth = 7;

        [MenuItem("Ascendant Dao/World/Check the camera in Cloudrest")]
        public static void Run()
        {
            EditorSceneManager.OpenScene("Assets/World/Built/Foothills/Foothills.unity");
            var st = Object.FindAnyObjectByType<TileStreamer>();
            foreach (var q in st.tiles) if (q.a >= -2 && q.a <= 1 && q.b >= -2 && q.b <= 1) EditorSceneManager.OpenScene(q.scene, OpenSceneMode.Additive);
            int shapes = 0;
            foreach (var f in Object.FindObjectsByType<MeshFilter>(FindObjectsInactive.Exclude))
            {
                var r = f.GetComponent<MeshRenderer>(); if (r == null || f.sharedMesh == null) continue;
                string root = f.transform.root.name, own = f.transform.parent != null ? f.transform.parent.name : "";
                if (root != "Kit buildings" && root != "Street props" && !root.StartsWith("Layout")) continue;
                if (f.name.EndsWith("_LOD1") || f.name.EndsWith("_LOD2")) continue;
                string n = own + " " + f.name;
                if (n.Contains("Lantern") || n.Contains("banner")) continue; // thin things may cross the picture
                var t = new GameObject("truth") { layer = Truth }; t.transform.SetParent(f.transform, false);
                t.AddComponent<MeshCollider>().sharedMesh = f.sharedMesh; shapes++;
            }
            Physics.SyncTransforms();
            var crowd = Object.FindAnyObjectByType<Crowd>();
            var spots = new List<Vector3>(); var had = new HashSet<Vector2Int>();
            // Every place somebody walks, once for each square metre and a half, so two builds are asked the same question.
            foreach (var p in crowd.people) if (p.act <= Crowd.Act.Play) foreach (var q in p.path) if (Mathf.Abs(q.x) < 135 && Mathf.Abs(q.z) < 115 && had.Add(new Vector2Int(Mathf.FloorToInt(q.x / 1.5f), Mathf.FloorToInt(q.z / 1.5f)))) spots.Add(q);
            Physics.queriesHitBackfaces = true;
            int looks = 0, oldBad = 0, newBad = 0, tight = 0, used = 0; float sum = 0; var worst = new List<string>(); var blame = new Dictionary<string, int>();
            foreach (var s in spots)
            {
                var focus = s + Vector3.up * 1.35f;
                if (Physics.CheckSphere(focus, 0.36f, 1 << Truth)) continue;
                used++;
                for (int k = 0; k < 8; k++)
                {
                    looks++;
                    var back = Quaternion.Euler(16f, k * 45f, 0) * Vector3.back;
                    float d = FollowCamera.Clear(focus, back, 5.5f, null);
                    sum += d; if (d < 1.2f) tight++;
                    if (Bad(focus, focus + back * d)) { 
                        newBad++; RaycastHit h; Collider c = null; bool between = Physics.Linecast(focus, focus + back * d, out h, 1 << Truth);
                        if (between) c = h.collider; else { var near = Physics.OverlapSphere(focus + back * d, 0.16f, 1 << Truth); if (near.Length > 0) c = near[0]; }
                        string what = (c != null ? c.transform.parent.name : "?") + (between ? " between" : " touching the camera"); int n; blame.TryGetValue(what, out n); blame[what] = n + 1;
                        worst.Add(s.ToString("0.0") + " yaw " + k * 45 + " back " + d.ToString("0.0") + " m: " + what + (between ? " at " + h.distance.ToString("0.0") : "") + (c != null ? ", standing at " + c.transform.position.ToString("0.0") : ""));
                    }
                    // As it was: one ball, walls only, never nearer than 1.25 m.
                    RaycastHit hit; float was = 5.5f;
                    Physics.queriesHitBackfaces = false;
                    if (Physics.SphereCast(focus, 0.25f, back, out hit, 5.5f, ~(1 << 2 | 1 << FollowCamera.OnlyLayer | 1 << FollowCamera.OutlineLayer | 1 << Truth), QueryTriggerInteraction.Ignore)) was = Mathf.Max(1.25f, hit.distance - 0.2f);
                    Physics.queriesHitBackfaces = true;
                    if (Bad(focus, focus + back * was)) oldBad++;
                }
            }
            Physics.queriesHitBackfaces = false;
            var line = "Camera: " + used + " places, " + looks + " looks, " + shapes + " shapes. Blocked before " + oldBad + " (" + (100f * oldBad / looks).ToString("0.0") + "%), now " + newBad + " (" + (100f * newBad / looks).ToString("0.0") + "%). Nearer than 1.2 m " + (100f * tight / looks).ToString("0.0") + "%, on average " + (sum / looks).ToString("0.0") + " m back of 5.5.";
            var most = new List<string>(); foreach (var kv in blame) most.Add(kv.Value.ToString("000") + " " + kv.Key); most.Sort(); most.Reverse();
            System.IO.File.WriteAllText("../out/camera-check.txt", line + "\n" + string.Join("\n", most.ToArray()) + "\n\n" + string.Join("\n", worst.ToArray()) + "\n");
            Debug.Log("[CameraCheck] " + line);
            EditorSceneManager.NewScene(NewSceneSetup.EmptyScene);
        }

        static bool Bad(Vector3 focus, Vector3 cam) { return Physics.Linecast(focus, cam, 1 << Truth) || Physics.CheckSphere(cam, 0.16f, 1 << Truth); }
    }
}
