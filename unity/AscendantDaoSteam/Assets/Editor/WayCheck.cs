// Does anybody walk through the goods? Follows every person's round and their way home in Cloudrest and tests a
// body's width against each pile, cart, rack, mat, stove, pole, post and vat standing in the streets.
using System.Collections.Generic;
using AscendantDao.Game;
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;

namespace AscendantDao.EditorTools
{
    public static class WayCheck
    {
        const float Body = 0.22f;

        [MenuItem("Ascendant Dao/World/Check the walks in Cloudrest")]
        public static void Run()
        {
            EditorSceneManager.OpenScene("Assets/World/Built/Foothills/Foothills.unity");
            var st = Object.FindAnyObjectByType<TileStreamer>();
            foreach (var q in st.tiles) if (q.a >= -3 && q.a <= 2 && q.b >= -3 && q.b <= 2) EditorSceneManager.OpenScene(q.scene, OpenSceneMode.Additive);
            var things = new List<MeshFilter>();
            foreach (var f in Object.FindObjectsByType<MeshFilter>(FindObjectsInactive.Exclude))
            {
                if (f.sharedMesh == null || f.transform.root.name != "Street props" || f.name.EndsWith("_LOD1") || f.name.EndsWith("_LOD2")) continue;
                string n = NameOf(f);
                if (n.StartsWith("goods") || n.StartsWith("marketPole") || n.StartsWith("postLantern") || n.StartsWith("banner") || n.StartsWith("stoneLantern") || n.StartsWith("waterVat")) things.Add(f);
            }
            var crowd = Object.FindAnyObjectByType<Crowd>(); var found = new List<string>(); int walks = 0; var who = new HashSet<int>();
            for (int i = 0; i < crowd.people.Length; i++)
            {
                var p = crowd.people[i];
                for (int part = 0; part < 2; part++)
                {
                    var way = part == 0 ? p.path : p.home; if (way == null || way.Length < 2) continue;
                    walks++;
                    foreach (var f in things)
                    {
                        // Poles and posts stand on a foot far narrower than their arms: a 20 cm square at the middle.
                        string n = NameOf(f); var b = f.sharedMesh.bounds; bool post = !n.StartsWith("goods") && !n.StartsWith("stone") && !n.StartsWith("water");
                        var t = f.transform; var scale = t.lossyScale;
                        float nearest = float.MaxValue; Vector3 at = default;
                        int last = part == 0 ? way.Length : way.Length - 1; // a round is closed, a way home is not
                        for (int k = 0; k < last; k++)
                        {
                            Vector3 a = way[k], c = way[(k + 1) % way.Length];
                            if (Mathf.Min((a - t.position).sqrMagnitude, (c - t.position).sqrMagnitude) > 64f) continue;
                            int steps = Mathf.Max(1, Mathf.CeilToInt(Vector3.Distance(a, c) / 0.08f));
                            for (int s = 0; s <= steps; s++)
                            {
                                var q = Vector3.Lerp(a, c, s / (float)steps); if (Mathf.Abs(q.y - t.position.y) > 1.5f) continue;
                                Vector3 l; float dx, dz;
                                if (post) { l = q - t.position; dx = Mathf.Abs(l.x) - 0.1f; dz = Mathf.Abs(l.z) - 0.1f; }
                                else
                                {
                                    q.y = f.GetComponent<Renderer>().bounds.center.y; l = t.InverseTransformPoint(q) - b.center; l = Vector3.Scale(l, scale);
                                    var e = Vector3.Scale(b.extents, scale);
                                    // The two level axes, whichever way the model was exported.
                                    var up = t.InverseTransformDirection(Vector3.up); bool zUp = Mathf.Abs(up.z) > 0.7f;
                                    dx = Mathf.Abs(l.x) - Mathf.Abs(e.x) * 0.9f; dz = zUp ? Mathf.Abs(l.y) - Mathf.Abs(e.y) * 0.9f : Mathf.Abs(l.z) - Mathf.Abs(e.z) * 0.9f;
                                }
                                float d = Mathf.Max(dx, dz) <= 0 ? Mathf.Max(dx, dz) : new Vector2(Mathf.Max(0, dx), Mathf.Max(0, dz)).magnitude;
                                if (d < nearest) { nearest = d; at = q; }
                            }
                        }
                        if (nearest >= Body) continue;
                        who.Add(i);
                        found.Add((nearest < 0 ? "THROUGH " : "") + "person " + i + " (" + crowd.looks[p.look].name + ", " + p.act + ") " + (part == 0 ? "round" : "home") + ": " + n + " at " + t.position.ToString("0.0") + ", middle of the body " + nearest.ToString("0.00") + " m from it at " + at.ToString("0.0") + ", way of " + way.Length);
                    }
                }
            }
            var line = "Walks: " + walks + " of " + crowd.people.Length + " people past " + things.Count + " things; " + who.Count + " people's walks touch one.";
            System.IO.File.WriteAllText("../out/way-check.txt", line + "\n" + string.Join("\n", found.ToArray()) + "\n");
            Debug.Log("[WayCheck] " + line);
            EditorSceneManager.NewScene(NewSceneSetup.EmptyScene);
        }

        static string NameOf(MeshFilter f)
        {
            for (var t = f.transform; t != null && t.name != "Street props"; t = t.parent)
                if (t.name.StartsWith("goods") || t.name.StartsWith("marketPole") || t.name.StartsWith("postLantern") || t.name.StartsWith("banner") || t.name.StartsWith("stoneLantern") || t.name.StartsWith("waterVat")) return t.name;
            return f.name;
        }
    }
}
