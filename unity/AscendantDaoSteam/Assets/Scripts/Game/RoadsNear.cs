// Where the cart roads run round the eye, for the wheel ruts in the ground's paint (Shaders/Ruts.hlsl). The ground's own picture knows
// that a place is earth, not which way a road goes over it. So the middle of every cart road is kept in a small list
// (Resources/RoadLines.bytes, made by unity/tools/road-lines.mjs from what the builds wrote down), and a picture of 192 m by 192 m
// round the eye is drawn from it: how far each place is from the road's middle, how surely, and which way is across.
// It is drawn anew each 16 m, a few stretches a frame. Looks only.
using System;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class RoadsNear : MonoBehaviour
    {
        const int N = 128, AFrame = 32; const float Texel = 1.5f, Snap = 16f, Past = 3f;
        static readonly int MapId = Shader.PropertyToID("_NearRoads"), AtId = Shader.PropertyToID("_NearRoadsAt");

        struct Line { public float half; public int from, count; public float x0, z0, x1, z1; }
        Line[] lines = new Line[0]; Vector2[] points = new Vector2[0]; // as the world lies: east and north turned about

        readonly Vector4[] drawn = new Vector4[N * N]; readonly float[] near = new float[N * N]; readonly short[] whose = new short[N * N];
        Texture2D map; Vector2 corner; int line, point; bool drawing, any, shown; float x, z;

        public static RoadsNear Here { get; private set; }
        /// <summary>For the checks: how many roads the list has, and whether one lies round the eye now.</summary>
        public int Roads { get { return lines.Length; } }
        public bool Any { get { return shown; } }

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        static void Boot()
        {
            if (Application.isBatchMode || Here != null || !Paint.On("ruts")) return;
            var go = new GameObject("Roads near"); DontDestroyOnLoad(go); Here = go.AddComponent<RoadsNear>();
        }

        void Awake()
        {
            var file = Resources.Load<TextAsset>("RoadLines"); if (file == null) { Debug.LogWarning("[Ruts] no list of roads"); enabled = false; return; }
            Read(file.bytes); Resources.UnloadAsset(file);
            map = new Texture2D(N, N, TextureFormat.RGBAFloat, false, true) { name = "Roads near", wrapMode = TextureWrapMode.Clamp, filterMode = FilterMode.Bilinear };
            x = z = float.MaxValue; Shader.SetGlobalVector(AtId, Vector4.zero);
        }

        void OnDestroy() { if (Here == this) Here = null; Shader.SetGlobalVector(AtId, Vector4.zero); if (map != null) Destroy(map); }

        void Read(byte[] b)
        {
            int at = 4, all = 0, count = BitConverter.ToInt32(b, 0); lines = new Line[count];
            for (int i = 0; i < count; i++) { int n = BitConverter.ToInt32(b, at + 4); all += n; at += 16 + (n - 1) * 2; }
            points = new Vector2[all]; at = 4; int to = 0;
            for (int i = 0; i < count; i++)
            {
                int n = BitConverter.ToInt32(b, at + 4), e = BitConverter.ToInt32(b, at + 8), nn = BitConverter.ToInt32(b, at + 12);
                var l = new Line { half = BitConverter.ToSingle(b, at), from = to, count = n, x0 = float.MaxValue, z0 = float.MaxValue, x1 = float.MinValue, z1 = float.MinValue }; at += 16;
                for (int k = 0; k < n; k++)
                {
                    if (k > 0) { e += (sbyte)b[at]; nn += (sbyte)b[at + 1]; at += 2; }
                    var p = new Vector2(-e * 0.1f, -nn * 0.1f); points[to++] = p; l.x0 = Mathf.Min(l.x0, p.x); l.x1 = Mathf.Max(l.x1, p.x); l.z0 = Mathf.Min(l.z0, p.y); l.z1 = Mathf.Max(l.z1, p.y);
                }
                lines[i] = l;
            }
        }

        void Update()
        {
            if (!drawing)
            {
                var cam = Camera.main; if (cam == null) return; var eye = cam.transform.position;
                if (Mathf.Abs(eye.x - x) < Snap && Mathf.Abs(eye.z - z) < Snap) return;
                x = Mathf.Round(eye.x / Snap) * Snap; z = Mathf.Round(eye.z / Snap) * Snap; corner = new Vector2(x - N * Texel * 0.5f, z - N * Texel * 0.5f);
                Array.Clear(drawn, 0, drawn.Length); for (int i = 0; i < near.Length; i++) { near[i] = float.MaxValue; whose[i] = -1; }
                line = 0; point = 0; drawing = true; any = false;
            }
            int left = AFrame; const float Wide = N * Texel;
            while (line < lines.Length)
            {
                var l = lines[line]; float by = l.half + Past;
                if (point == 0 && (l.x1 < corner.x - by || l.x0 > corner.x + Wide + by || l.z1 < corner.y - by || l.z0 > corner.y + Wide + by)) { line++; continue; }
                for (; point < l.count - 1; point++)
                {
                    Vector2 a = points[l.from + point], b = points[l.from + point + 1];
                    if (Mathf.Max(a.x, b.x) < corner.x - by || Mathf.Min(a.x, b.x) > corner.x + Wide + by || Mathf.Max(a.y, b.y) < corner.y - by || Mathf.Min(a.y, b.y) > corner.y + Wide + by) continue;
                    if (left-- == 0) return; // the rest in the next frame
                    Draw(a, b, l.half, (short)line, point == 0, point == l.count - 2); any = true;
                }
                point = 0; line++;
            }
            Send(); drawing = false;
        }

        /// <summary>One stretch of a road. Where two roads meet, neither has ruts: there the carts turn every way.</summary>
        void Draw(Vector2 a, Vector2 b, float half, short who, bool first, bool last)
        {
            var ab = b - a; float len = ab.magnitude; if (len < 0.01f) return; var on = ab / len; var side = new Vector2(on.y, -on.x); float by = half + Past;
            int i0 = Mathf.Max(0, Mathf.CeilToInt((Mathf.Min(a.x, b.x) - by - corner.x) / Texel - 0.5f)), i1 = Mathf.Min(N - 1, Mathf.FloorToInt((Mathf.Max(a.x, b.x) + by - corner.x) / Texel - 0.5f));
            int j0 = Mathf.Max(0, Mathf.CeilToInt((Mathf.Min(a.y, b.y) - by - corner.y) / Texel - 0.5f)), j1 = Mathf.Min(N - 1, Mathf.FloorToInt((Mathf.Max(a.y, b.y) + by - corner.y) / Texel - 0.5f));
            for (int j = j0; j <= j1; j++)
                for (int i = i0; i <= i1; i++)
                {
                    float px = corner.x + (i + 0.5f) * Texel - a.x, pz = corner.y + (j + 0.5f) * Texel - a.y, along = px * on.x + pz * on.y, off = px * side.x + pz * side.y;
                    if (first && along < -0.5f || last && along > len + 0.5f) continue; // past the road's end
                    float over = along < 0f ? -along : along > len ? along - len : 0f, d = Mathf.Sqrt(off * off + over * over); if (d > by) continue;
                    int k = j * N + i; bool other = whose[k] >= 0 && whose[k] != who && near[k] < half + 1f && d < half + 1f;
                    if (other) drawn[k].y = -9f; // for good: no nearer stretch of either road brings it back
                    if (d >= near[k]) continue; near[k] = d; whose[k] = who; float sure = drawn[k].y < -1f ? -9f : 1f - Mathf.SmoothStep(0f, 1f, (d - half + 0.6f) / 1.6f);
                    drawn[k] = new Vector4(over > 0f ? Mathf.Sign(off) * d : off, sure, side.x, side.y);
                }
        }

        void Send()
        {
            if (!any && !shown) return; shown = any; if (!any) { Shader.SetGlobalVector(AtId, Vector4.zero); return; }
            map.SetPixelData(drawn, 0); map.Apply(false); Shader.SetGlobalTexture(MapId, map); Shader.SetGlobalVector(AtId, new Vector4(corner.x, corner.y, 1f / (N * Texel), 1f));
        }
    }
}
