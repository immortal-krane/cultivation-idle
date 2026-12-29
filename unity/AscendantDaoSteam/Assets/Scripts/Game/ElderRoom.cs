// Signs of who lives in an elder's rooms (a sect hall kept as "quarters"): hanging scrolls on the wall inside, a single sword on a low stand, a cushion
// before a low table with an incense burner. The room models give every such hall the same chest, bed and plant; which of these there are, where
// they stand and how the strokes run go by the building's own number, so two elders' rooms differ. All of it is made in code (HandMesh.cs).
// Nothing stands on a way through the room, a place somebody has, the doorway or a bed. Switch: -noelder.
using System.Collections.Generic;
using UnityEngine;

namespace AscendantDao.Game
{
    static class ElderRoom
    {
        static readonly bool Off = Route.Flag("-noelder");
        const float Way = 0.4f, Door = 1.6f;

        /// <summary>Something to keep clear of, in the room's own frame.</summary>
        struct Keep { public float x0, y0, z0, x1, y1, z1; }
        /// <summary>A face of a wall one may put a thing's back to: where it lies, how far it runs, and which way it looks (0: to +z, 90: +x...).</summary>
        struct Face { public float line, from, to, yaw; public bool inner; }

        /// <summary>Put in once, as the room comes in and before it is first shown or hidden.</summary>
        internal static void Dress(RoomPlan plan, Doorway door)
        {
            if (Off || door.use != "quarters" || plan.solid == null) return;
            float floor = RoomThings.Floor(plan); var rnd = new System.Random(door.seed ^ 0x0e1d);
            var solid = new List<Keep>(); Vector3 by = plan.solid.transform.localScale, off = plan.solid.transform.localPosition;
            foreach (var c in plan.solid.GetComponents<BoxCollider>()) { var m = Vector3.Scale(c.center, by) + off; var s = c.size * 0.5f; solid.Add(new Keep { x0 = m.x - s.x, y0 = m.y - s.y, z0 = m.z - s.z, x1 = m.x + s.x, y1 = m.y + s.y, z1 = m.z + s.z }); }

            // The walls: the hall's own (a little inside `within`, which reaches into them), and both faces of those that part it.
            Vector3 lo = door.within.min, hi = door.within.max; lo.x += 0.12f; hi.x -= 0.12f; lo.z += 0.08f; hi.z -= 0.08f;
            var faces = new List<Face> { new Face { line = lo.z, from = lo.x, to = hi.x, yaw = 0f }, new Face { line = lo.x, from = lo.z, to = hi.z, yaw = 90f }, new Face { line = hi.z, from = lo.x, to = hi.x, yaw = 180f }, new Face { line = hi.x, from = lo.z, to = hi.z, yaw = 270f } };
            foreach (var b in solid)
            {
                if (b.y1 < floor + 2.3f || b.y0 > floor + 0.3f) continue; float w = b.x1 - b.x0, d = b.z1 - b.z0; if (Mathf.Min(w, d) > 0.2f || Mathf.Max(w, d) < 0.8f) continue;
                if (w < d) { if (b.x0 < lo.x + 0.4f || b.x1 > hi.x - 0.4f) continue; faces.Add(new Face { line = b.x1, from = b.z0, to = b.z1, yaw = 90f, inner = true }); faces.Add(new Face { line = b.x0, from = b.z0, to = b.z1, yaw = 270f, inner = true }); }
                else { if (b.z0 < lo.z + 0.4f || b.z1 > hi.z - 0.4f) continue; faces.Add(new Face { line = b.z1, from = b.x0, to = b.x1, yaw = 0f, inner = true }); faces.Add(new Face { line = b.z0, from = b.x0, to = b.x1, yaw = 180f, inner = true }); }
            }

            // Which of them: always scrolls; a sword stand, a table, or both.
            int sort = rnd.Next(3); var near = new Vector3(Mathf.Lerp(lo.x, hi.x, (float)rnd.NextDouble()), floor, Mathf.Lerp(lo.z, hi.z, (float)rnd.NextDouble()));
            Vector3 at; float yaw;
            if (sort != 1 && Spot(plan, door, solid, faces, floor, lo, hi, 0.85f, 1.15f, 0f, 0.38f, near, false, out at, out yaw))
            {
                int cloth = rnd.Next(3); Thing(plan, "Elder table", at, yaw, HandMesh.Get("elder table " + cloth, h => Table(h, cloth))); Solid(plan, at, yaw, new Vector3(0.8f, 0.36f, 1.1f)); near = at;
            }
            if (sort != 2 && Spot(plan, door, solid, faces, floor, lo, hi, 0.95f, 0.3f, 0f, 0.75f, new Vector3(hi.x + lo.x - near.x, floor, near.z), false, out at, out yaw))
            {
                int kind = rnd.Next(2); Thing(plan, "Elder sword stand", at, yaw, HandMesh.Get("elder sword " + kind, h => Stand(h, kind))); Solid(plan, at, yaw, new Vector3(0.92f, 0.7f, 0.28f));
            }
            int scrolls = 1 + rnd.Next(3), mount = rnd.Next(3);
            for (int i = 0; i < scrolls; i++)
            {
                if (!Spot(plan, door, solid, faces, floor, lo, hi, 0.56f, 0.05f, 1.0f, 2.35f, near, true, out at, out yaw)) break;
                int strokes = door.seed * 7 + i; Thing(plan, "Elder scroll " + i, at + Vector3.up * 1.7f, yaw, HandMesh.Get("elder scroll " + strokes + " " + mount, h => Scroll(h, strokes, mount))); near = at; // the next one hangs by it
            }
        }

        /// <summary>The free place along a wall that lies nearest to `near`, from height `from` up to `to`. On a wall the parting ones are taken before the hall's own, which have windows.</summary>
        static bool Spot(RoomPlan plan, Doorway door, List<Keep> solid, List<Face> faces, float floor, Vector3 lo, Vector3 hi, float wide, float deep, float from, float to, Vector3 near, bool hangs, out Vector3 at, out float yaw)
        {
            at = Vector3.zero; yaw = 0f; float best = float.MaxValue; var taken = new Keep();
            foreach (var f in faces)
            {
                bool alongX = f.yaw % 180f < 45f; float into = f.yaw < 135f ? 1f : -1f; // 0 and 90 look the way the numbers rise
                for (float a = f.from + wide * 0.5f + 0.05f; a <= f.to - wide * 0.5f - 0.05f; a += 0.2f)
                {
                    float out_ = f.line + into * (deep * 0.5f + 0.02f), x = alongX ? a : out_, z = alongX ? out_ : a, hx = (alongX ? wide : deep) * 0.5f, hz = (alongX ? deep : wide) * 0.5f;
                    float score = (x - near.x) * (x - near.x) + (z - near.z) * (z - near.z) + (hangs && !f.inner ? 1000f : 0f); if (score >= best) continue;
                    if (x - hx < lo.x || x + hx > hi.x + 0.01f || z - hz < lo.z - 0.01f || z + hz > hi.z + 0.01f) continue;
                    if (!hangs && (new Vector2(x - door.door.x, z - door.door.z).magnitude < Door || Crosses(plan, floor, x - hx, z - hz, x + hx, z + hz))) continue;
                    if (!Clear(solid, floor + from + 0.06f, floor + to, x - hx - 0.02f, z - hz - 0.02f, x + hx + 0.02f, z + hz + 0.02f)) continue;
                    // Nothing high before it either: one can walk up to it and see it.
                    float ahead = f.line + into * (deep + 0.25f), px = alongX ? a : ahead, pz = alongX ? ahead : a, qx = alongX ? wide * 0.5f : 0.2f, qz = alongX ? 0.2f : wide * 0.5f;
                    if (!Clear(solid, floor + Mathf.Max(from, 0.06f), floor + to, px - qx, pz - qz, px + qx, pz + qz)) continue;
                    best = score; at = new Vector3(x, floor, z); yaw = f.yaw; taken = new Keep { x0 = x - hx, x1 = x + hx, z0 = z - hz, z1 = z + hz, y0 = floor + from, y1 = floor + to };
                }
            }
            if (best == float.MaxValue) return false; solid.Add(taken); return true;
        }

        static bool Clear(List<Keep> solid, float y0, float y1, float x0, float z0, float x1, float z1) { foreach (var b in solid) if (b.y0 < y1 && b.y1 > y0 && b.x0 < x1 && b.x1 > x0 && b.z0 < z1 && b.z1 > z0) return false; return true; }

        /// <summary>A place somebody has, or a way to one, is under it or too near.</summary>
        static bool Crosses(RoomPlan plan, float floor, float x0, float z0, float x1, float z1)
        {
            foreach (var p in plan.places)
            {
                if (Mathf.Abs(p.at.y - floor) < 1.2f && p.at.x > x0 - Way && p.at.x < x1 + Way && p.at.z > z0 - Way && p.at.z < z1 + Way) return true; if (p.way == null || p.way.Length == 0) continue;
                for (int i = 0; i < p.way.Length; i++) if (Cuts(p.way[i], i + 1 < p.way.Length ? p.way[i + 1] : p.at, x0 - Way, z0 - Way, x1 + Way, z1 + Way)) return true;
            }
            return false;
        }
        internal static bool Cuts(Vector3 a, Vector3 b, float x0, float z0, float x1, float z1) { float s = 0f, e = 1f; return Clip(a.x, b.x - a.x, x0, x1, ref s, ref e) && Clip(a.z, b.z - a.z, z0, z1, ref s, ref e); }
        static bool Clip(float p, float d, float lo, float hi, ref float t0, ref float t1) { if (Mathf.Abs(d) < 1e-5f) return p > lo && p < hi; float a = (lo - p) / d, b = (hi - p) / d; t0 = Mathf.Max(t0, Mathf.Min(a, b)); t1 = Mathf.Min(t1, Mathf.Max(a, b)); return t0 < t1; }

        static void Thing(RoomPlan plan, string name, Vector3 at, float yaw, Mesh mesh)
        {
            var go = new GameObject(name, typeof(MeshFilter), typeof(MeshRenderer)); go.transform.SetParent(plan.transform, false); go.transform.localPosition = at; go.transform.localRotation = Quaternion.Euler(0f, yaw, 0f);
            go.GetComponent<MeshFilter>().sharedMesh = mesh; var r = go.GetComponent<MeshRenderer>(); r.sharedMaterial = HandMesh.Paint; r.shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off;
        }

        /// <summary>It stops one as the rest of the furniture does, and whatever is put into the room later keeps off it (RoomThings.cs).</summary>
        static void Solid(RoomPlan plan, Vector3 at, float yaw, Vector3 size)
        {
            var t = plan.solid.transform; var by = t.localScale; var mid = at + Vector3.up * size.y * 0.5f - t.localPosition; if (yaw % 180f > 45f) size = new Vector3(size.z, size.y, size.x);
            var c = plan.solid.AddComponent<BoxCollider>(); c.center = new Vector3(mid.x / by.x, mid.y / by.y, mid.z / by.z); c.size = size;
        }

        // ------------------------------------------------------------ the shapes (its back to the wall at -z)

        /// <summary>A round cushion by the wall, a low table before it, and on that a burner with three sticks of incense.</summary>
        static void Table(HandMesh h, int cloth)
        {
            Color wood = HandMesh.Ink("#5a3a28"), dark = HandMesh.Ink("#3c281c"), seat = HandMesh.Ink(new[] { "#5d6b55", "#6e4a3c", "#4f5f72" }[cloth]), bronze = HandMesh.Ink("#7a6238"), stick = HandMesh.Ink("#8a6a46"), tip = HandMesh.Ink("#c8693a");
            h.Turned(new Vector3(0f, 0.02f, -0.3f), seat, 14, new Vector2(0f, 0f), new Vector2(0.23f, 0f), new Vector2(0.26f, 0.05f), new Vector2(0.23f, 0.1f), new Vector2(0f, 0.11f));
            h.Box(new Vector3(0f, 0.27f, 0.24f), new Vector3(0.74f, 0.05f, 0.44f), wood);
            foreach (float x in new[] { -0.31f, 0.31f }) foreach (float z in new[] { 0.08f, 0.4f }) h.Box(new Vector3(x, 0.125f, z), new Vector3(0.06f, 0.25f, 0.06f), dark);
            h.Turned(new Vector3(0.16f, 0.295f, 0.24f), bronze, 10, new Vector2(0f, 0f), new Vector2(0.045f, 0f), new Vector2(0.075f, 0.04f), new Vector2(0.07f, 0.085f), new Vector2(0.055f, 0.075f), new Vector2(0f, 0.07f));
            for (int i = -1; i <= 1; i++) { var top = new Vector3(0.16f + i * 0.028f, 0.49f, 0.24f); h.Rod(new Vector3(0.16f + i * 0.01f, 0.36f, 0.24f), top, 0.004f, 0.004f, stick, stick, 4); h.Rod(top, top + Vector3.up * 0.012f, 0.005f, 0.003f, tip, tip, 4); }
        }

        /// <summary>One sword resting across two posts, sheathed (kind 0) or bare over its sheath (kind 1).</summary>
        static void Stand(HandMesh h, int kind)
        {
            Color wood = HandMesh.Ink("#4a2f20"), sheath = HandMesh.Ink("#2e3438"), brass = HandMesh.Ink("#a0844a"), steel = HandMesh.Ink("#b9c2c6"), tassel = HandMesh.Ink("#8c3a2e");
            h.Box(new Vector3(0f, 0.025f, 0f), new Vector3(0.9f, 0.05f, 0.26f), wood);
            foreach (float x in new[] { -0.28f, 0.28f }) { h.Box(new Vector3(x, 0.32f, 0f), new Vector3(0.06f, 0.56f, 0.09f), wood); h.Box(new Vector3(x, 0.62f, 0.035f), new Vector3(0.05f, 0.06f, 0.025f), wood); }
            float y = 0.625f;
            h.Box(new Vector3(-0.1f, y, 0f), new Vector3(0.66f, 0.028f, 0.05f), sheath); h.Box(new Vector3(-0.42f, y, 0f), new Vector3(0.05f, 0.034f, 0.056f), brass);
            h.Box(new Vector3(0.245f, y, 0f), new Vector3(0.025f, 0.045f, 0.09f), brass); h.Rod(new Vector3(0.26f, y, 0f), new Vector3(0.41f, y, 0f), 0.017f, 0.015f, wood); h.Rod(new Vector3(0.41f, y, 0f), new Vector3(0.44f, y, 0f), 0.022f, 0.012f, brass);
            h.Rod(new Vector3(0.43f, y, 0f), new Vector3(0.44f, y - 0.16f, 0f), 0.006f, 0.018f, tassel);
            if (kind == 1) { h.Box(new Vector3(-0.1f, 0.36f, 0f), new Vector3(0.66f, 0.012f, 0.038f), steel); h.Box(new Vector3(0.245f, 0.36f, 0f), new Vector3(0.022f, 0.035f, 0.08f), brass); h.Rod(new Vector3(0.26f, 0.36f, 0f), new Vector3(0.38f, 0.36f, 0f), 0.015f, 0.015f, wood); }
        }

        /// <summary>A paper between two rollers, its middle at the origin: one long stroke of the brush and a few short ones, neither words nor a picture.</summary>
        static void Scroll(HandMesh h, int seed, int mount)
        {
            Color paper = HandMesh.Ink("#e4d9bd"), ink = HandMesh.Ink("#2b2622"), band = HandMesh.Ink(new[] { "#6b7a68", "#7d5a46", "#56657a" }[mount]), rod = HandMesh.Ink("#4a2f20"), cord = HandMesh.Ink("#8c3a2e");
            h.Box(new Vector3(0f, 0f, -0.008f), new Vector3(0.46f, 1.16f, 0.008f), band); h.Box(new Vector3(0f, -0.01f, -0.002f), new Vector3(0.38f, 0.9f, 0.006f), paper);
            foreach (float y in new[] { 0.59f, -0.59f }) h.Rod(new Vector3(-0.27f, y, 0f), new Vector3(0.27f, y, 0f), 0.018f, 0.018f, rod);
            h.Rod(new Vector3(-0.15f, 0.6f, -0.01f), new Vector3(0f, 0.69f, -0.01f), 0.004f, 0.004f, cord); h.Rod(new Vector3(0f, 0.69f, -0.01f), new Vector3(0.15f, 0.6f, -0.01f), 0.004f, 0.004f, cord);
            var rnd = new System.Random(seed); System.Func<float, float> any = much => ((float)rnd.NextDouble() * 2f - 1f) * much;
            Brush(h, new Vector2(any(0.1f), 0.34f + any(0.05f)), new Vector2(any(0.2f), any(0.2f)), new Vector2(any(0.11f), -0.32f + any(0.06f)), 0.035f + any(0.012f), ink, 0.004f);
            int more = 1 + rnd.Next(3);
            for (int i = 0; i < more; i++) { var a = new Vector2(any(0.11f), any(0.3f)); Brush(h, a, a + new Vector2(any(0.09f), any(0.09f)), a + new Vector2(any(0.13f), any(0.13f)), 0.018f + any(0.006f), ink, 0.005f + i * 0.0004f); }
        }
        /// <summary>A bent stroke from a to c by way of b: heavy where the brush came down, thinning as it lifts.</summary>
        static void Brush(HandMesh h, Vector2 a, Vector2 b, Vector2 c, float wide, Color ink, float out_)
        {
            const int Parts = 10; Vector3 wasL = Vector3.zero, wasR = Vector3.zero;
            for (int i = 0; i <= Parts; i++)
            {
                float t = i / (float)Parts, u = 1f - t; var p = a * (u * u) + b * (2f * u * t) + c * (t * t); var along = (b - a) * u + (c - b) * t; var side = new Vector2(-along.y, along.x).normalized * (wide * 0.5f * (1f - 0.8f * t * t));
                Vector3 l = new Vector3(p.x + side.x, p.y + side.y, out_), r = new Vector3(p.x - side.x, p.y - side.y, out_); if (i > 0) h.Quad(wasL, l, r, wasR, ink); wasL = l; wasR = r;
            }
        }
    }
}
