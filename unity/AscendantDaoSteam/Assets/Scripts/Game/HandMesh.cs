// Tools and small things made by code: a few plain shapes put together, flat sides, colours in the corners (Resources/Hand.shader).
// Each is made once, the first time it is needed, and kept until the world is left. Lengths in metres; a tool's handle runs up +Y from the
// grip, and what it strikes with looks along +Z.
using System.Collections.Generic;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class HandMesh
    {
        readonly List<Vector3> at = new List<Vector3>();
        readonly List<Color> colour = new List<Color>();
        readonly List<int> tri = new List<int>();

        static readonly Dictionary<string, Mesh> kept = new Dictionary<string, Mesh>();
        static Material paint;
        public static readonly int Glow = Shader.PropertyToID("_Glow");
        public static Material Paint { get { if (paint == null) paint = new Material(Resources.Load<Shader>("Hand")) { name = "Hand work" }; return paint; } }

        /// <summary>A shape by name: made by `how` the first time.</summary>
        public static Mesh Get(string name, System.Action<HandMesh> how)
        {
            Mesh m; if (kept.TryGetValue(name, out m) && m != null) return m;
            var h = new HandMesh(); how(h); return kept[name] = h.Done(name);
        }

        /// <summary>The same shape as a mesh of its own that can still be read, for the builder to keep as an asset.</summary>
        public static Mesh Asset(string name, System.Action<HandMesh> how) { var h = new HandMesh(); how(h); return h.Done(name, true); }

        public static void Forget() { foreach (var m in kept.Values) if (m != null) Object.Destroy(m); kept.Clear(); if (paint != null) Object.Destroy(paint); paint = null; }

        /// <summary>A colour as the table writes it; `light`: how much of its own light the corner gives off.</summary>
        public static Color Ink(string hex, float light = 0f) { Color c; if (!inks.TryGetValue(hex, out c)) { if (!ColorUtility.TryParseHtmlString(hex, out c)) c = Color.grey; inks[hex] = c = c.linear; } c.a = light; return c; }
        static readonly Dictionary<string, Color> inks = new Dictionary<string, Color>(); // some are asked for every frame

        Mesh Done(string name, bool read = false)
        {
            var m = new Mesh { name = name }; if (at.Count > 65000) m.indexFormat = UnityEngine.Rendering.IndexFormat.UInt32;
            m.SetVertices(at); m.SetColors(colour); m.SetTriangles(tri, 0); m.RecalculateNormals(); m.RecalculateBounds(); if (!read) m.UploadMeshData(true); return m;
        }

        /// <summary>How much is in it so far; and all that came after `since`, made smaller, turned and moved.</summary>
        public int Count { get { return at.Count; } }
        public HandMesh Move(int since, Vector3 by, float turn, float size) { var q = Quaternion.Euler(0, turn, 0); for (int i = since; i < at.Count; i++) at[i] = by + q * (at[i] * size); return this; }

        /// <summary>All of another shape, as it is.</summary>
        public HandMesh Add(HandMesh o) { int n = at.Count; at.AddRange(o.at); colour.AddRange(o.colour); foreach (int i in o.tri) tri.Add(n + i); return this; }

        // ------------------------------------------------------------ the shapes

        public HandMesh Tri(Vector3 a, Vector3 b, Vector3 c, Color col) { int n = at.Count; at.Add(a); at.Add(b); at.Add(c); colour.Add(col); colour.Add(col); colour.Add(col); tri.Add(n); tri.Add(n + 1); tri.Add(n + 2); return this; }
        public HandMesh Quad(Vector3 a, Vector3 b, Vector3 c, Vector3 d, Color col) { Tri(a, b, c, col); return Tri(a, c, d, col); }

        /// <summary>A box, its top drawn in (or out) by `top` across and along.</summary>
        public HandMesh Box(Vector3 mid, Vector3 size, Color col, Quaternion turn, float topX = 1f, float topZ = 1f)
        {
            var h = size * 0.5f; var p = new Vector3[8];
            for (int i = 0; i < 8; i++)
            {
                bool up = (i & 2) != 0;
                p[i] = mid + turn * new Vector3(((i & 1) != 0 ? h.x : -h.x) * (up ? topX : 1f), up ? h.y : -h.y, ((i & 4) != 0 ? h.z : -h.z) * (up ? topZ : 1f));
            }
            Quad(p[0], p[2], p[3], p[1], col); Quad(p[5], p[7], p[6], p[4], col); Quad(p[4], p[6], p[2], p[0], col);
            Quad(p[1], p[3], p[7], p[5], col); Quad(p[2], p[6], p[7], p[3], col); return Quad(p[4], p[0], p[1], p[5], col);
        }
        public HandMesh Box(Vector3 mid, Vector3 size, Color col) { return Box(mid, size, col, Quaternion.identity); }

        static void Across(Vector3 along, out Vector3 u, out Vector3 v) { u = Vector3.Cross(along, Mathf.Abs(along.y) < 0.9f ? Vector3.up : Vector3.right).normalized; v = Vector3.Cross(along, u); }

        /// <summary>A round stick from a to b, its ends closed with `end`.</summary>
        public HandMesh Rod(Vector3 a, Vector3 b, float ra, float rb, Color col, Color end, int sides = 7)
        {
            Vector3 u, v; Across((b - a).normalized, out u, out v);
            for (int i = 0; i < sides; i++)
            {
                float s = i * Mathf.PI * 2f / sides, t = (i + 1) * Mathf.PI * 2f / sides; Vector3 p = u * Mathf.Cos(s) + v * Mathf.Sin(s), q = u * Mathf.Cos(t) + v * Mathf.Sin(t);
                Quad(a + p * ra, a + q * ra, b + q * rb, b + p * rb, col);
                if (ra > 0.001f) Tri(a, a + q * ra, a + p * ra, end); if (rb > 0.001f) Tri(b, b + p * rb, b + q * rb, end);
            }
            return this;
        }
        public HandMesh Rod(Vector3 a, Vector3 b, float ra, float rb, Color col) { return Rod(a, b, ra, rb, col, col); }

        /// <summary>Turned on a wheel: (how far out, how high) from the foot to the lip.</summary>
        public HandMesh Turned(Vector3 foot, Color col, int sides, params Vector2[] line)
        {
            for (int k = 0; k + 1 < line.Length; k++)
                for (int i = 0; i < sides; i++)
                {
                    float s = i * Mathf.PI * 2f / sides, t = (i + 1) * Mathf.PI * 2f / sides;
                    Vector3 p = new Vector3(Mathf.Cos(s), 0, Mathf.Sin(s)), q = new Vector3(Mathf.Cos(t), 0, Mathf.Sin(t)), lo = foot + Vector3.up * line[k].y, hi = foot + Vector3.up * line[k + 1].y;
                    Vector3 a = lo + p * line[k].x, b = hi + p * line[k + 1].x, c = hi + q * line[k + 1].x, d = lo + q * line[k].x;
                    if (line[k].x > 0.0005f) Tri(a, b, d, col); if (line[k + 1].x > 0.0005f) Tri(b, c, d, col);
                }
            return this;
        }

        /// <summary>A soft heap, of sand or snow: round to the eye (its corners are shared), running out level at `wide`, with a skirt under the ground.</summary>
        public HandMesh Mound(Vector3 foot, float wide, float tall, Color col, int sides = 24, int rings = 7)
        {
            int top = at.Count; at.Add(foot + Vector3.up * tall); colour.Add(col);
            for (int j = 1; j <= rings + 1; j++) for (int i = 0; i < sides; i++)
                {
                    float q = Mathf.Min(1f, j / (float)rings), s = i * Mathf.PI * 2f / sides, y = j > rings ? -0.4f : tall * (0.5f + 0.5f * Mathf.Cos(Mathf.PI * q));
                    at.Add(foot + new Vector3(Mathf.Cos(s) * wide * q, y, Mathf.Sin(s) * wide * q)); colour.Add(col);
                }
            for (int i = 0; i < sides; i++)
            {
                int n = (i + 1) % sides; tri.Add(top); tri.Add(top + 1 + n); tri.Add(top + 1 + i);
                for (int j = 0; j < rings; j++)
                {
                    int a = top + 1 + j * sides + i, b = top + 1 + j * sides + n, c = a + sides, d = b + sides;
                    tri.Add(a); tri.Add(b); tri.Add(c); tri.Add(b); tri.Add(d); tri.Add(c);
                }
            }
            return this;
        }

        /// <summary>A rough lump; `sharp` draws it out into a crystal.</summary>
        public HandMesh Lump(Vector3 mid, Vector3 size, Color col, int seed, bool sharp = false)
        {
            const int Round = 6, Up = 4; var rnd = new System.Random(seed); var p = new Vector3[Round * (Up + 1)];
            for (int j = 0; j <= Up; j++) for (int i = 0; i < Round; i++)
                {
                    float y = j / (float)Up * 2f - 1f, r = sharp ? (j == 0 || j == Up ? 0f : 0.55f) : Mathf.Sqrt(Mathf.Max(0f, 1f - y * y)) + (j == 0 || j == Up ? 0f : 0.08f), s = (i + (sharp ? 0f : 0.5f * (j & 1))) * Mathf.PI * 2f / Round, rough = sharp ? 1f : 0.78f + 0.44f * (float)rnd.NextDouble();
                    p[j * Round + i] = mid + Vector3.Scale(size * 0.5f, new Vector3(Mathf.Cos(s) * r * rough, y * (r == 0f ? 0.95f : rough) * (sharp && j != 0 && j != Up ? 0.8f : 1f), Mathf.Sin(s) * r * rough));
                }
            for (int j = 0; j < Up; j++) for (int i = 0; i < Round; i++)
                {
                    int k = (i + 1) % Round; Vector3 a = p[j * Round + i], b = p[(j + 1) * Round + i], c = p[(j + 1) * Round + k], d = p[j * Round + k];
                    var shade = col * (0.9f + 0.2f * (float)rnd.NextDouble()); shade.a = col.a; if (j > 0) Tri(a, b, d, shade); if (j < Up - 1) Tri(b, c, d, shade); else if (j == Up - 1 && sharp) Tri(a, b, d, shade);
                }
            return this;
        }

        /// <summary>A leaf or a blade of grass: widest low down, bending over towards `lean`. Seen from both sides.</summary>
        public HandMesh Leaf(Vector3 foot, Vector3 up, Vector3 lean, float length, float wide, Color low, Color tip, int parts = 4)
        {
            var side = Vector3.Cross(up, lean).normalized * wide * 0.5f; Vector3 was = foot; float w = 0.5f;
            for (int i = 1; i <= parts; i++)
            {
                float t = i / (float)parts; var now = foot + up * (length * t * (1f - 0.25f * t * t)) + lean * (length * 0.55f * t * t); float n = i == parts ? 0f : Mathf.Sin(Mathf.PI * (0.18f + 0.82f * t)) * 1.05f;
                var c = Color.Lerp(low, tip, t);
                if (n > 0f) Quad(was - side * w, now - side * n, now + side * n, was + side * w, c); else Tri(was - side * w, now, was + side * w, c);
                was = now; w = n;
            }
            return this;
        }

        /// <summary>The corners of a shape, for a check: a mesh once sent off cannot be read again.</summary>
        internal static Vector3[] Corners(System.Action<HandMesh> how) { var h = new HandMesh(); how(h); return h.at.ToArray(); }
    }
}
