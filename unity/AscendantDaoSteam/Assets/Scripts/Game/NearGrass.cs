// More grass where you look at it closely, paid for by less where you cannot tell: the land's own tufts are thinned and
// grow wider with distance (Shaders/Grass.shader), and within twenty metres of the camera two more stand for each.
// They are read from the land's own count, so they stand only where grass grows, and always in the same places.
using System.Collections.Generic;
using UnityEngine;

namespace AscendantDao.Game
{
    [DefaultExecutionOrder(200)] // after the camera
    public sealed class NearGrass : MonoBehaviour
    {
        /// <summary>For measuring (-try nodense).</summary>
        public static bool Off;
        const int Cells = 8, Most = 450;              // a square's side (m, one count a metre), and tufts to a draw
        const float Reach = 20f, Thin = 0.62f, Wider = 0.5f;
        static readonly int WideId = Shader.PropertyToID("_GrassWide");

        sealed class Square { public readonly List<Matrix4x4>[] tufts = { new List<Matrix4x4>(256), new List<Matrix4x4>(256) }; public Bounds box; public bool bare; }
        readonly Dictionary<Vector2Int, Square> near = new Dictionary<Vector2Int, Square>();
        readonly Stack<Square> spare = new Stack<Square>();
        readonly List<Vector2Int> gone = new List<Vector2Int>();
        readonly List<Terrain> lands = new List<Terrain>();
        readonly Plane[] view = new Plane[6];
        readonly Mesh[] mesh = new Mesh[2]; readonly Material[] coat = new Material[2]; readonly Matrix4x4[] own = new Matrix4x4[2];
        Camera cam;
        float next;
        int known; float again;
        bool was;

        void LateUpdate()
        {
            bool on = !Off && Settings.Preset == 0;
            if (Time.unscaledTime >= next || on != was)
            {
                next = Time.unscaledTime + 0.5f; was = on; Terrain.GetActiveTerrains(lands); float want = on ? Thin : 1f;
                foreach (var t in lands) if (!Mathf.Approximately(t.detailObjectDensity, want)) t.detailObjectDensity = want;
                Shader.SetGlobalFloat(WideId, on ? Wider : 0f); if (!on) Clear();
                // Ground has come in or gone: look again where there was none.
                int which = 17; foreach (var t in lands) which = which * 31 ^ t.GetHashCode(); // one may come as another goes
                if (known != which || Time.unscaledTime > again) { again = Time.unscaledTime + 3f; known = which; gone.Clear(); foreach (var s in near) if (s.Value.bare) gone.Add(s.Key); foreach (var k in gone) { spare.Push(near[k]); near.Remove(k); } }
                if (on) Kinds();
            }
            if (cam == null) cam = Camera.main;
            if (!on || cam == null || mesh[0] == null) return;
            var eye = cam.transform.position; int cx = Mathf.FloorToInt(eye.x / Cells), cz = Mathf.FloorToInt(eye.z / Cells), r = Mathf.CeilToInt(Reach / Cells);
            gone.Clear(); foreach (var k in near.Keys) if (Mathf.Abs(k.x - cx) > r + 1 || Mathf.Abs(k.y - cz) > r + 1) gone.Add(k);
            foreach (var k in gone) { spare.Push(near[k]); near.Remove(k); }
            Build(eye, cx, cz, r);
            GeometryUtility.CalculateFrustumPlanes(cam, view);
            foreach (var s in near.Values)
            {
                if (s.box.SqrDistance(eye) > Reach * Reach || !GeometryUtility.TestPlanesAABB(view, s.box)) continue;
                for (int k = 0; k < 2; k++)
                {
                    if (s.tufts[k].Count == 0 || mesh[k] == null) continue;
                    var how = new RenderParams(coat[k]) { worldBounds = s.box, receiveShadows = true, shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off };
                    for (int from = 0; from < s.tufts[k].Count; from += Most) Graphics.RenderMeshInstanced(how, mesh[k], 0, s.tufts[k], Mathf.Min(Most, s.tufts[k].Count - from), from);
                }
            }
        }

        /// <summary>The land's own two tufts (Editor/FoothillsPlants.cs), in a coat that ends at twenty metres.</summary>
        void Kinds()
        {
            if (mesh[0] != null) return;
            foreach (var t in lands)
            {
                if (t == null) continue; var kinds = t.terrainData.detailPrototypes; if (kinds.Length < 2) continue;
                for (int k = 0; k < 2; k++)
                {
                    var f = kinds[k].prototype != null ? kinds[k].prototype.GetComponentInChildren<MeshFilter>(true) : null; var look = f != null ? f.GetComponent<MeshRenderer>() : null;
                    if (look == null || look.sharedMaterial == null || look.sharedMaterial.shader.name != "AscendantDao/Grass") return;
                    if (coat[k] != null) Destroy(coat[k]);
                    coat[k] = new Material(look.sharedMaterial) { enableInstancing = true, hideFlags = HideFlags.DontSave }; coat[k].SetFloat("_Far", Reach); own[k] = f.transform.localToWorldMatrix; mesh[k] = f.sharedMesh;
                }
                return;
            }
        }

        /// <summary>One square a frame, the nearest first.</summary>
        void Build(Vector3 eye, int cx, int cz, int r)
        {
            var best = new Vector2Int(); float least = float.MaxValue;
            for (int z = cz - r; z <= cz + r; z++)
                for (int x = cx - r; x <= cx + r; x++)
                {
                    var k = new Vector2Int(x, z); if (near.ContainsKey(k)) continue;
                    float dx = (x + 0.5f) * Cells - eye.x, dz = (z + 0.5f) * Cells - eye.z, d = dx * dx + dz * dz; if (d < least) { least = d; best = k; }
                }
            if (least > (Reach + Cells) * (Reach + Cells)) return;
            float x0 = best.x * Cells, z0 = best.y * Cells; Terrain land = null;
            foreach (var t in lands) if (t != null) { var o = t.transform.position; var z = t.terrainData.size; if (x0 >= o.x - 0.1f && z0 >= o.z - 0.1f && x0 + Cells <= o.x + z.x + 0.1f && z0 + Cells <= o.z + z.z + 0.1f) { land = t; break; } }
            if (land == null) { var none = Take(); none.bare = true; none.box = new Bounds(new Vector3(0, -9999f, 0), Vector3.zero); near[best] = none; return; } // no land here (yet)
            if (eye.y - land.SampleHeight(eye) - land.transform.position.y > Reach * 2f) return; // too high to see any
            near[best] = Grow(land, x0, z0);
        }

        Square Take() { var s = spare.Count > 0 ? spare.Pop() : new Square(); s.bare = false; s.tufts[0].Clear(); s.tufts[1].Clear(); return s; }

        Square Grow(Terrain land, float x0, float z0)
        {
            var s = Take(); var data = land.terrainData; var o = land.transform.position; var size = data.size; int n = data.detailResolution; float cell = n > 0 ? size.x / n : 1f;
            int cx = Mathf.RoundToInt((x0 - o.x) / cell), cz = Mathf.RoundToInt((z0 - o.z) / cell), many = Mathf.Max(1, Mathf.RoundToInt(Cells / cell)); float low = float.MaxValue, high = float.MinValue; int layers = n > 0 ? data.detailPrototypes.Length : 0;
            for (int k = 0; k < 2 && k < layers; k++)
            {
                var count = data.GetDetailLayer(cx, cz, many, many, k);
                for (int z = 0; z < many; z++)
                    for (int x = 0; x < many; x++)
                    {
                        int more = Mathf.Min(8, count[z, x] * 2); if (more == 0) continue;
                        uint seed = (uint)((int)(x0 / cell) + x) * 73856093u ^ (uint)((int)(z0 / cell) + z) * 19349663u ^ (uint)(k + 1) * 83492791u;
                        for (int i = 0; i < more; i++)
                        {
                            float u = (cx + x + Next(ref seed)) / n, v = (cz + z + Next(ref seed)) / n, y = o.y + data.GetInterpolatedHeight(u, v);
                            var up = Vector3.Slerp(Vector3.up, data.GetInterpolatedNormal(u, v), 0.6f); float wide = Mathf.Lerp(0.8f, 1.4f, Next(ref seed)), tall = Mathf.Lerp(0.6f, 1.35f, Next(ref seed));
                            s.tufts[k].Add(Matrix4x4.TRS(new Vector3(o.x + u * size.x, y, o.z + v * size.z), Quaternion.FromToRotation(Vector3.up, up) * Quaternion.Euler(0, Next(ref seed) * 360f, 0), new Vector3(wide, tall, wide)) * own[k]);
                            low = Mathf.Min(low, y); high = Mathf.Max(high, y);
                        }
                    }
            }
            if (low > high) low = high = -9999f;
            s.box = new Bounds(); s.box.SetMinMax(new Vector3(x0 - 1f, low - 0.2f, z0 - 1f), new Vector3(x0 + Cells + 1f, high + 1.6f, z0 + Cells + 1f)); return s;
        }

        static float Next(ref uint s) { s = s * 1664525u + 1013904223u; uint t = s ^ (s >> 15); t *= 2246822519u; t ^= t >> 13; return (t & 0xffffff) / 16777216f; }

        void Clear() { foreach (var s in near.Values) spare.Push(s); near.Clear(); }

        void OnDisable()
        {
            Clear(); Shader.SetGlobalFloat(WideId, 0f); foreach (var t in lands) if (t != null) t.detailObjectDensity = 1f;
            for (int k = 0; k < 2; k++) { if (coat[k] != null) Destroy(coat[k]); coat[k] = null; mesh[k] = null; }
        }
    }
}
