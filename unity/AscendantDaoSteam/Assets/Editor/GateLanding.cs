using System.Collections.Generic;
using UnityEngine;

namespace AscendantDao.EditorTools
{
    public static partial class FoothillsBuilder
    {
        /// <summary>
        /// Ground mended by the plan when every house stands, so that none moves:
        ///   "evened"   [{ at [east, north], half [along, across], turn (degrees from east), passes }]   a step the river's bank left in a hillside, worn down: the more passes, the wider
        ///   "gateWays" [{ name, points, wide }]   a trodden way outside a city's gate, climbing evenly from its one end to its other
        /// Neither touches water, a building or the ground a stride round it, and the first no road either. Plants and things already set out go up or down with their ground.
        /// </summary>
        static void OutsideGates()
        {
            var steps = land.plan != null ? land.plan["evened"] : null; var ways = land.plan != null ? land.plan["gateWays"] : null; if (steps == null && ways == null) return;
            var wildsOn = wilds.ConvertAll(w => Hat(w.at.x, w.at.z)); var plantsOn = plants.ConvertAll(q => Hat(q.at.x, q.at.z)); var dressOn = dress.ConvertAll(d => Hat(d.at.x, d.at.z));
            // 1 out in the open, 0 where the ground is somebody's already.
            System.Func<int, Vector2, bool, float> open = (k, en, roads) =>
            {
                if (!float.IsNaN(waterAt[k]) || roads && roadAt[k] > 0.2f) return 0f; var u = -en; float free = 1f;
                foreach (var f in feet) if ((f.c - u).sqrMagnitude < 1600f) free = Mathf.Min(free, Mathf.SmoothStep(0f, 1f, FootDist(f, u) - 0.8f));
                foreach (var f in walls) if ((f.c - u).sqrMagnitude < 1600f && FootDist(f, u) < 0.3f) return 0f;
                return free;
            };
            if (steps != null) foreach (var j in steps.Items)
                {
                    var at = EN(j["at"]); var half = EN(j["half"]); float turn = Num(j, "turn", 0f) * Mathf.Deg2Rad, c = Mathf.Cos(turn), s = Mathf.Sin(turn), reach = Mathf.Max(half.x, half.y); var part = new List<KeyValuePair<int, float>>();
                    ForCells(RectAround(at, reach, reach), (k, en) =>
                    {
                        int x = k % FW, z = k / FW; if (x < 1 || z < 1 || x > FW - 2 || z > FH - 2) return; var d = en - at;
                        float w = (1f - Mathf.SmoothStep(0f, 1f, (new Vector2((d.x * c + d.y * s) / half.x, (d.y * c - d.x * s) / half.y).magnitude - 0.6f) / 0.4f)) * open(k, en, true); if (w > 0f) part.Add(new KeyValuePair<int, float>(k, w));
                    });
                    var was = part.ConvertAll(q => field[q.Key]); var to = new float[part.Count];
                    for (int pass = 0; pass < (int)Num(j, "passes", 40f); pass++)
                    {
                        for (int i = 0; i < to.Length; i++) { int k = part[i].Key; to[i] = Mathf.Lerp(field[k], (field[k - 1] + field[k + 1] + field[k - FW] + field[k + FW]) * 0.25f, part[i].Value); }
                        for (int i = 0; i < to.Length; i++) field[part[i].Key] = to[i];
                    }
                    float most = 0f; for (int i = 0; i < to.Length; i++) most = Mathf.Max(most, Mathf.Abs(field[part[i].Key] - was[i]));
                    report.Add("  a step in the ground evened out at " + at.x.ToString("0") + " E, " + at.y.ToString("0") + " N: " + part.Count + " m2, by up to " + most.ToString("0.0") + " m");
                }
            if (ways != null) foreach (var j in ways.Items)
                {
                    var p = new List<Vector2>(); foreach (var q in j["points"].Items) p.Add(EN(q)); var from = new float[p.Count]; for (int i = 1; i < p.Count; i++) from[i] = from[i - 1] + Vector2.Distance(p[i - 1], p[i]);
                    int last = p.Count - 1; float hw = Num(j, "wide", 3f) * 0.5f, y0 = Hat(-p[0].x, -p[0].y), y1 = Hat(-p[last].x, -p[last].y), most = 0f; var box = Rect.MinMaxRect(p[0].x, p[0].y, p[0].x, p[0].y); foreach (var q in p) box = Rect.MinMaxRect(Mathf.Min(box.xMin, q.x), Mathf.Min(box.yMin, q.y), Mathf.Max(box.xMax, q.x), Mathf.Max(box.yMax, q.y));
                    ForCells(Grow(box, hw + 2f), (k, en) =>
                    {
                        float d = float.MaxValue, y = 0f;
                        for (int i = 0; i < last; i++) { var ab = p[i + 1] - p[i]; float t = Mathf.Clamp01(Vector2.Dot(en - p[i], ab) / Mathf.Max(1e-4f, ab.sqrMagnitude)), o = Vector2.Distance(en, p[i] + ab * t); if (o < d) { d = o; y = Mathf.Lerp(y0, y1, Mathf.Lerp(from[i], from[i + 1], t) / Mathf.Max(0.01f, from[last])); } }
                        if (d >= hw + 2f) return; float w = open(k, en, false); if (w <= 0f) return;
                        float to = Mathf.Lerp(field[k], y, w * (1f - Mathf.SmoothStep(0f, 1f, (d - hw) / 2f))); most = Mathf.Max(most, Mathf.Abs(to - field[k])); field[k] = to;
                        roadAt[k] = Mathf.Max(roadAt[k], w * (1f - Mathf.SmoothStep(0f, 1f, (d - hw + 0.5f) / 1.5f)));
                    });
                    report.Add("  " + j["name"].AsString() + ": " + from[last].ToString("0") + " m, " + (hw * 2f).ToString("0.0") + " m wide, from " + y0.ToString("0.0") + " to " + y1.ToString("0.0") + " m (" + (100f * Mathf.Abs(y1 - y0) / Mathf.Max(0.01f, from[last])).ToString("0") + "%), the ground moved by up to " + most.ToString("0.0") + " m");
                }
            int moved = 0; float furthest = 0f; System.Func<Vector3, float, Vector3> follow = (at, on) => { float by = Hat(at.x, at.z) - on; if (Mathf.Abs(by) < 0.001f) return at; moved++; furthest = Mathf.Max(furthest, Mathf.Abs(by)); at.y += by; return at; };
            for (int i = 0; i < wilds.Count; i++) { var w = wilds[i]; w.at = follow(w.at, wildsOn[i]); wilds[i] = w; }
            for (int i = 0; i < plants.Count; i++) plants[i].at = follow(plants[i].at, plantsOn[i]);
            for (int i = 0; i < dress.Count; i++) dress[i].at = follow(dress[i].at, dressOn[i]);
            report.Add("  " + moved + " plants and things went up or down with that ground, by up to " + furthest.ToString("0.00") + " m");
        }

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
