using UnityEngine;

namespace AscendantDao.EditorTools
{
    public static partial class FoothillsBuilder
    {
        /// <summary>
        /// A city gate that stands at the end of a bridge has its stair's door over the water. The plan's "gateLandings", [[e, n], ...], names such
        /// gates: a stone quay then runs along the bastion from the bridge's end down to that door, with a parapet on the water's side.
        /// </summary>
        static void GateLandings()
        {
            var list = land.plan["gateLandings"]; if (list == null) return;
            foreach (var j in list.Items)
            {
                var c = U(EN(j)); bool made = false;
                foreach (var k in kitPicks)
                {
                    if (Vector2.Distance(k.f.c, c) > 2f) continue; var great = OpenOf(k); if (!Deep(great)) continue;
                    var n = FwdOf(k.yaw); var across = new Vector2(n.y, -n.x) * (k.mirror ? -1f : 1f);
                    foreach (var s in great.sockets.insides) if (HasDoors(s)) foreach (var d in s.doors)
                        {
                            if (d.z > 0.5f || made) continue;
                            float f = d.face * Mathf.Deg2Rad; var to = n * Mathf.Cos(f) - across * Mathf.Sin(f); var off = -across * (d.x * k.sx) - n * (d.y * k.sz);
                            var way = off - to * Vector2.Dot(off, to); float door = way.magnitude, face = Vector2.Dot(off, to) - 0.15f; way /= Mathf.Max(0.01f, door); // from the arch along the bastion
                            float deck = DeckAt(k.f.c + to * (face - 0.7f)), sill = k.at.y + d.z - 0.03f, bed = float.MaxValue; if (deck < -1000f || door < 9f) continue;
                            const float Wide = 1.85f, Edge = 5.4f, Bastion = 7f; float flat = door - 1.4f, end = door + 1.6f, outer = face + Wide; // Edge: the bridge's; Bastion: where the gate's solid foot begins
                            for (float a = Edge; a <= end; a += 1f) { var q = k.f.c + way * a + to * (face + 1f); bed = Mathf.Min(bed, Hat(q.x, q.y)); }
                            // The steps the door was given (Doorsteps) go down into the water: the quay is there instead.
                            int steps = beams.RemoveAll(b => { if (b.bridge != null || Mathf.Abs(b.size.z - 0.32f) > 0.001f) return false; var q = new Vector2(b.c.x, b.c.z) - k.f.c; return Mathf.Abs(Vector2.Dot(q, way) - door) < 0.5f && Vector2.Dot(q, to) > face - 0.2f && Vector2.Dot(q, to) < face + 5f; });
                            System.Action<float, float, float, float, float, float, float> slab = (a0, a1, o0, o1, y0, y1, thick) => // its top from y0 at a0 to y1 at a1
                            {
                                var p = k.f.c + way * a0 + to * ((o0 + o1) * 0.5f); var q = k.f.c + way * a1 + to * ((o0 + o1) * 0.5f);
                                Vector3 from = new Vector3(p.x, y0, p.y), run = new Vector3(q.x, y1, q.y) - from; var rot = Quaternion.LookRotation(run);
                                beams.Add(new Beam { c = from + run * 0.5f - rot * Vector3.up * (thick * 0.5f), rot = rot, size = new Vector3(o1 - o0, thick, run.magnitude), mat = "stone" });
                            };
                            float top = deck - 0.03f, low = bed - 0.5f;
                            slab(Edge, Bastion, face - 1.35f, outer, top, top, top - low);
                            slab(Bastion - 0.05f, flat, face + 0.02f, outer, top, sill, 0.5f);
                            slab(Bastion, flat, face + 0.02f, outer, sill - 0.3f, sill - 0.3f, sill - 0.3f - low);
                            slab(flat - 0.05f, end, face + 0.02f, outer, sill, sill, sill - low);
                            const float Rail = 0.95f, Thick = 0.22f;
                            slab(Edge + 0.1f, Bastion, outer - Thick, outer, top + Rail, top + Rail, Rail + 0.1f);
                            slab(Bastion, flat, outer - Thick, outer, top + Rail, sill + Rail, Rail + 0.1f);
                            slab(flat, end, outer - Thick, outer, sill + Rail, sill + Rail, Rail + 0.1f);
                            slab(end - Thick, end, face + 0.02f, outer - Thick, sill + Rail, sill + Rail, Rail + 0.1f);
                            made = true; report.Add("    a quay from the bridge to the gate's stair door at (" + (-k.f.c.x).ToString("0") + " E, " + (-k.f.c.y).ToString("0") + " N): " + (end - Edge).ToString("0.0") + " m, from " + top.ToString("0.00") + " down to " + sill.ToString("0.00") + ", its foot at " + low.ToString("0.0") + "; " + steps + " steps into the water taken away");
                        }
                }
                if (!made) report.Add("    no quay to a gate at (" + (-c.x).ToString("0") + " E, " + (-c.y).ToString("0") + " N): no such gate with a stair door beside a bridge");
            }
        }
    }
}
