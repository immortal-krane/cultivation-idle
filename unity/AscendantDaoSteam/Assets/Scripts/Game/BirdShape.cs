// The shape of a small bird, and nothing else about it: a model of the owner's can take its place by filling the same lists here.
// One bird is a metre from beak to tail, stands on y = 0 and looks along z; Birds.cs makes it as large as its kind.
//
// What each point carries, for Resources/Birds.shader: its place with the wings spread, its place with the wings folded, which part it
// belongs to (0 the body, 1 a wing, 2 a leg) and which of its kind's colours it wears (0 back, 1 belly, 2 head, 3 wing, 4 beak and legs).
using System.Collections.Generic;
using UnityEngine;

namespace AscendantDao.Game
{
    public static class BirdShape
    {
        sealed class Points { public readonly List<Vector3> at = new List<Vector3>(), up = new List<Vector3>(); public readonly List<Vector4> folded = new List<Vector4>(); public readonly List<float> part = new List<float>(); public readonly List<int> tri = new List<int>(); }

        static int Add(Points p, Vector3 at, Vector3 folded, Vector3 up, int part, int colour) { p.at.Add(at); p.folded.Add(new Vector4(folded.x, folded.y, folded.z, colour)); p.up.Add(up); p.part.Add(part); return p.at.Count - 1; }
        static void Face(Points p, int a, int b, int c, int d) { p.tri.Add(a); p.tri.Add(b); p.tri.Add(c); p.tri.Add(a); p.tri.Add(c); p.tri.Add(d); }

        static Points One(float span)
        {
            var p = new Points(); const int Sides = 8;
            // The body, ring by ring from the rump to the beak's tip: how far along, how high, how thick.
            var rings = new[] { new Vector3(-0.32f, 0.37f, 0.03f), new Vector3(-0.2f, 0.345f, 0.1f), new Vector3(-0.02f, 0.33f, 0.15f), new Vector3(0.14f, 0.355f, 0.14f), new Vector3(0.25f, 0.42f, 0.095f), new Vector3(0.33f, 0.47f, 0.1f), new Vector3(0.41f, 0.47f, 0.055f), new Vector3(0.42f, 0.465f, 0.025f), new Vector3(0.5f, 0.45f, 0.002f) };
            for (int r = 0; r < rings.Length; r++) for (int s = 0; s < Sides; s++)
            {
                float a = s * Mathf.PI * 2f / Sides; var way = new Vector3(Mathf.Sin(a), Mathf.Cos(a), 0f); var at = new Vector3(0f, rings[r].y, rings[r].x) + way * rings[r].z;
                Add(p, at, at, way, 0, r >= 7 ? 4 : way.y < -0.2f ? 1 : r >= 4 ? 2 : 0);
                if (r > 0) { int n = (s + 1) % Sides; Face(p, (r - 1) * Sides + s, (r - 1) * Sides + n, r * Sides + n, r * Sides + s); }
            }
            // The tail, a flat fan.
            Vector3[] tail = { new Vector3(-0.035f, 0.38f, -0.24f), new Vector3(0.035f, 0.38f, -0.24f), new Vector3(0.07f, 0.36f, -0.5f), new Vector3(-0.07f, 0.36f, -0.5f) };
            var first = p.at.Count; foreach (var t in tail) Add(p, t, t, Vector3.up, 0, 3); Face(p, first, first + 1, first + 2, first + 3);
            for (int side = -1; side <= 1; side += 2)
            {
                // A wing: at the shoulder, at the bend and at the tip, the fore edge and the hind one.
                Vector3[] open = { new Vector3(0.1f, 0.41f, 0.13f), new Vector3(0.1f, 0.41f, -0.12f), new Vector3(0.42f, 0.43f, 0.16f), new Vector3(0.42f, 0.42f, -0.14f), new Vector3(0.74f, 0.42f, -0.01f), new Vector3(0.7f, 0.42f, -0.12f) };
                Vector3[] shut = { new Vector3(0.13f, 0.43f, 0.14f), new Vector3(0.135f, 0.3f, 0.07f), new Vector3(0.155f, 0.415f, -0.08f), new Vector3(0.15f, 0.28f, -0.1f), new Vector3(0.06f, 0.4f, -0.38f), new Vector3(0.07f, 0.355f, -0.36f) };
                for (int i = 2; i < 6; i++) open[i].x = 0.1f + (open[i].x - 0.1f) * span;
                int w = p.at.Count; for (int i = 0; i < 6; i++) Add(p, new Vector3(open[i].x * side, open[i].y, open[i].z), new Vector3(shut[i].x * side, shut[i].y, shut[i].z), Vector3.up, 1, 3);
                Face(p, w, w + 1, w + 3, w + 2); Face(p, w + 2, w + 3, w + 5, w + 4);
                for (int cross = 0; cross < 2; cross++)
                {
                    var wide = cross == 0 ? new Vector3(0.009f, 0f, 0f) : new Vector3(0f, 0f, 0.009f); var hip = new Vector3(0.05f * side, 0.22f, 0.01f); var foot = new Vector3(0.055f * side, 0f, 0.03f);
                    int l = p.at.Count; foreach (var q in new[] { hip - wide, hip + wide, foot + wide, foot - wide }) Add(p, q, q, Vector3.up, 2, 4); Face(p, l, l + 1, l + 2, l + 3);
                }
            }
            return p;
        }

        /// <summary>As many of them as can be awake, in one mesh: which one a point belongs to is in uv.x, its part in uv.y. `span`: how long the wings are against a street bird's (Gulls.cs).</summary>
        public static Mesh Many(int count, float span = 1f)
        {
            var one = One(span); int n = one.at.Count; var at = new List<Vector3>(n * count); var up = new List<Vector3>(n * count); var which = new List<Vector2>(n * count); var folded = new List<Vector4>(n * count); var tri = new List<int>(one.tri.Count * count);
            for (int i = 0; i < count; i++)
            {
                at.AddRange(one.at); up.AddRange(one.up); folded.AddRange(one.folded); foreach (float part in one.part) which.Add(new Vector2(i, part)); foreach (int t in one.tri) tri.Add(t + i * n);
            }
            var mesh = new Mesh { name = "Birds" }; mesh.SetVertices(at); mesh.SetNormals(up); mesh.SetUVs(0, which); mesh.SetUVs(1, folded); mesh.SetTriangles(tri, 0); mesh.bounds = new Bounds(Vector3.zero, Vector3.one * 160f); mesh.UploadMeshData(true); return mesh;
        }
    }
}
