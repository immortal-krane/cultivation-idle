using System.Collections.Generic;
using UnityEngine;

namespace AscendantDao.EditorTools
{
    /// <summary>What was laid out while a building was solid must not stand in it once it can be gone into.</summary>
    public static partial class FoothillsBuilder
    {
        /// <summary>A tower's guard room stands on the wall's level ground. Where the wall climbs a hill, the next piece of it can stand
        /// in the room or before the door: that tower stays shut.</summary>
        static void TowersWalledIn()
        {
            var pieces = kitPicks.FindAll(k => k.v != null && k.f.cat == "wall" && !k.v.name.Contains("Tower") && k.v.name.EndsWith("Wall")); var shapes = new Dictionary<KitStreet.Variant, List<KeyValuePair<Matrix4x4, Bounds>>>();
            foreach (var k in kitPicks)
            {
                if (k.v == null || k.v.name != "cityWallTower" && k.v.name != "cityCornerTower" && k.v.name != "redCornerTower") continue;
                var open = OpenOf(k); if (!Deep(open)) continue; var s = open.sockets.insides[0]; if (!HasDoors(s)) continue;
                var body = Matrix4x4.TRS(k.at, Quaternion.Euler(0, k.yaw, 0), new Vector3(k.mirror ? -k.sx : k.sx, 1f, k.sz)); var spots = new List<Vector3>(); var w = s.within[0]; var d = s.doors[0];
                for (float x = w.x0 + 0.4f; x <= w.x1 - 0.4f; x += 0.2f) for (float y = w.y0 + 0.4f; y <= w.y1; y += 0.2f) spots.Add(ToUnity(x, y, d.z));
                var sill = ToUnity(d.x, d.y, d.z); var outward = Quaternion.Euler(0, -d.face, 0) * Vector3.forward; var across = new Vector3(outward.z, 0, -outward.x);
                for (float o = -0.4f; o <= 1.4f; o += 0.1f) for (float a = -0.3f; a <= 0.31f; a += 0.15f) spots.Add(sill + outward * o + across * a);
                KitPick by = null;
                foreach (var q in pieces)
                {
                    if ((q.f.c - k.f.c).sqrMagnitude > 900f) continue;
                    List<KeyValuePair<Matrix4x4, Bounds>> boxes;
                    if (!shapes.TryGetValue(q.v, out boxes))
                    {
                        shapes[q.v] = boxes = new List<KeyValuePair<Matrix4x4, Bounds>>();
                        foreach (var f in q.v.asset.GetComponentsInChildren<MeshFilter>(true)) if (f.name.StartsWith("COL_") && f.sharedMesh != null) boxes.Add(new KeyValuePair<Matrix4x4, Bounds>((q.v.asset.transform.worldToLocalMatrix * f.transform.localToWorldMatrix).inverse, f.sharedMesh.bounds));
                    }
                    var into = Matrix4x4.TRS(q.at, Quaternion.Euler(0, q.yaw, 0), new Vector3(q.mirror ? -q.sx : q.sx, 1f, q.sz)).inverse * body;
                    foreach (var p in spots)
                    {
                        for (float h = 0.14f; h < 1.8f && by == null; h += 0.2f) { var l = into.MultiplyPoint3x4(p + Vector3.up * h); foreach (var b in boxes) if (b.Value.Contains(b.Key.MultiplyPoint3x4(l))) { by = q; break; } }
                        if (by != null) break;
                    }
                    if (by != null) break;
                }
                if (by != null) { k.closed = true; report.Add("    insides: " + k.v.name + " at " + (-k.f.c.x).ToString("0") + " E, " + (-k.f.c.y).ToString("0") + " N stays shut: the wall beside it climbs into its room or its door"); }
            }
        }

        /// <summary>No yard's or field's fence runs through a building one can go into, nor across the way to its door.</summary>
        static void RailsClear()
        {
            int cut = 0; var names = new SortedDictionary<string, int>();
            foreach (var k in kitPicks)
            {
                var open = OpenOf(k); if (open == null) continue; int was = cut;
                var n = FwdOf(k.yaw); var side = new Vector2(n.y, -n.x); float hw, hd, walk; PickSize(k, out hw, out hd, out walk);
                if (!Deep(open)) cut += CutRails(k.f.c + n * (hd + 1.1f) + side * DoorX(k), side, 1.1f, n, 1.6f);
                else
                {
                    cut += CutRails(k.f.c, side, hw - 0.1f, n, hd - 0.1f); var across = side * (k.mirror ? -1f : 1f);
                    foreach (var s in open.sockets.insides) if (HasDoors(s)) foreach (var d in s.doors)
                        {
                            if (d.z > 0.5f) continue; float f = d.face * Mathf.Deg2Rad; var to = n * Mathf.Cos(f) - across * Mathf.Sin(f);
                            cut += CutRails(k.f.c - across * (d.x * k.sx) - n * (d.y * k.sz) + to * 3f, new Vector2(to.y, -to.x), d.w * 0.5f + 0.5f, to, 3.4f);
                        }
                }
                if (cut > was) { string name = k.v != null ? k.v.name : k.model != null ? k.model.name : k.f.model; int m; names.TryGetValue(name, out m); names[name] = m + 1; }
            }
            var said = new System.Text.StringBuilder("    fences cut away in buildings and before their doors: " + cut); foreach (var kv in names) said.Append(" " + kv.Key + " " + kv.Value); report.Add(said.ToString());
        }

        /// <summary>Takes out of every fence what lies in a box on the ground; how many lengths it touched.</summary>
        static int CutRails(Vector2 c, Vector2 u, float hu, Vector2 v, float hv)
        {
            int cut = 0; float far = hu + hv;
            foreach (var r in rails)
                for (int i = r.a.Count - 1; i >= 0; i--)
                {
                    Vector2 a = r.a[i], b = r.b[i]; if (SegDist(c, a, b) > far) continue;
                    float t0 = 0f, t1 = 1f; bool miss = false;
                    foreach (var ax in new[] { new KeyValuePair<Vector2, float>(u, hu), new KeyValuePair<Vector2, float>(v, hv) })
                    {
                        float p = Vector2.Dot(a - c, ax.Key), q = Vector2.Dot(b - a, ax.Key);
                        if (Mathf.Abs(q) < 1e-5f) { if (Mathf.Abs(p) > ax.Value) miss = true; continue; }
                        float m0 = (-ax.Value - p) / q, m1 = (ax.Value - p) / q; t0 = Mathf.Max(t0, Mathf.Min(m0, m1)); t1 = Mathf.Min(t1, Mathf.Max(m0, m1));
                    }
                    if (miss || t1 - t0 < 1e-4f) continue;
                    r.a.RemoveAt(i); r.b.RemoveAt(i); cut++; r.Add(a, a + (b - a) * t0); r.Add(a + (b - a) * t1, b);
                }
            return cut;
        }
    }
}
