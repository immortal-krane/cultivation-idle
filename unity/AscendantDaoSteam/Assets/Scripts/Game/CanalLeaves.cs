// Leaves that drift on a town's canal, a few in each ten metres, so that one sees which way the water goes: they lie flat, turn slowly and keep the pace of the ripples under them.
// Put on a tile's water by Editor/LandWater.cs, for canals whose plan says that they run. Where each one is comes from the clock and its number alone, so a leaf goes on
// over the seam between two tiles, and nothing is kept or saved. Looks only. -noleaves leaves them out.
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class CanalLeaves : MonoBehaviour
    {
        /// <summary>The canal's middle through this tile: x, how high the water stands, z, and half its width.</summary>
        public Vector4[] line = new Vector4[0];
        /// <summary>How far along the whole canal that begins, how long the whole is, and metres a second.</summary>
        public float from, whole, runs;

        const float Gap = 5f, Far = 70f, Fade = 4f; const int Each = 12, Leaves = 3; // one handful in each so many metres; three leaves of four corners in a handful
        static readonly string[] inks = { "#9aa858", "#c0b060", "#7f8f48" };

        float[] arc; Vector3[] at; Mesh mesh; MeshRenderer drawn; Transform eye; bool off;

        /// <summary>For the checks: how many handfuls lie on the water of this tile now.</summary>
        public int Afloat { get; private set; }

        void Start()
        {
            off = line.Length < 2 || runs <= 0f || Route.Flag("-noleaves"); if (off) { enabled = false; return; }
            arc = new float[line.Length]; arc[0] = from; var box = new Bounds(line[0], Vector3.one); for (int i = 1; i < line.Length; i++) { arc[i] = arc[i - 1] + Flat(line[i - 1], line[i]); box.Encapsulate(line[i]); } box.Expand(new Vector3(16f, 2f, 16f));
            int most = Mathf.CeilToInt((arc[arc.Length - 1] - from) / Gap) + 2; at = new Vector3[most * Each]; var up = new Vector3[at.Length]; var ink = new Color[at.Length]; var tri = new int[most * Leaves * 6];
            for (int i = 0; i < up.Length; i++) { up[i] = Vector3.up; ink[i] = HandMesh.Ink(inks[i / 4 % inks.Length]); }
            for (int i = 0; i < most * Leaves; i++) { int v = i * 4, t = i * 6; tri[t] = v; tri[t + 1] = v + 1; tri[t + 2] = v + 2; tri[t + 3] = v; tri[t + 4] = v + 2; tri[t + 5] = v + 3; }
            mesh = new Mesh { name = "Leaves on the canal" }; mesh.MarkDynamic(); mesh.SetVertices(at); mesh.SetNormals(up); mesh.SetColors(ink); mesh.SetTriangles(tri, 0, false); mesh.bounds = box;
            var go = new GameObject("Leaves on the canal"); go.transform.SetParent(transform, false); go.transform.SetPositionAndRotation(Vector3.zero, Quaternion.identity); // the line is told in the world's own metres
            go.AddComponent<MeshFilter>().sharedMesh = mesh; drawn = go.AddComponent<MeshRenderer>(); drawn.sharedMaterial = HandMesh.Paint; drawn.shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off; drawn.enabled = false;
        }

        void OnDestroy() { if (mesh != null) Destroy(mesh); }

        void Update()
        {
            if (eye == null) { var cam = Camera.main; if (cam == null) return; eye = cam.transform; }
            bool near = mesh.bounds.SqrDistance(eye.position) < Far * Far; if (drawn.enabled != near) drawn.enabled = near; if (!near) return;
            float gone = Time.time * runs, end = arc[arc.Length - 1]; int seg = 1, n = 0, first = Mathf.FloorToInt((from - gone) / Gap) - 1;
            for (int k = first; n < at.Length / Each; k++)
            {
                float s = gone + (k + 0.6f * Chance(k, 1)) * Gap; if (s < from) continue; if (s >= end) break;
                while (seg < line.Length - 1 && arc[seg] < s) seg++;
                Vector4 a = line[seg - 1], b = line[seg]; var p = Vector4.Lerp(a, b, Mathf.InverseLerp(arc[seg - 1], arc[seg], s)); var way = new Vector2(b.x - a.x, b.z - a.z).normalized;
                float side = ((Chance(k, 2) - 0.5f) * 1.4f + 0.06f * Mathf.Sin(Time.time * 0.23f + k)) * p.w, size = Mathf.Clamp01(Mathf.Min(s, whole - s) / Fade), turn = Chance(k, 3) * 6.283f + Time.time * 0.12f * (Chance(k, 4) - 0.5f);
                Handful(n++, k, new Vector3(p.x - way.y * side, p.y + 0.025f, p.z + way.x * side), turn, size);
            }
            Afloat = n; for (int i = n * Each; i < at.Length; i++) at[i] = Vector3.zero;
            mesh.SetVertices(at, 0, at.Length, UnityEngine.Rendering.MeshUpdateFlags.DontRecalculateBounds | UnityEngine.Rendering.MeshUpdateFlags.DontValidateIndices);
        }

        void Handful(int n, int k, Vector3 mid, float turn, float size)
        {
            for (int i = 0; i < Leaves; i++)
            {
                float r = turn + i * 2.3f + Chance(k, 5 + i), off_ = (i == 0 ? 0f : 0.12f + 0.16f * Chance(k, 8 + i)) * size, half = (0.075f + 0.045f * Chance(k, 11 + i)) * size; // 15 to 24 cm long
                var on = mid + new Vector3(Mathf.Sin(turn + i * 2.1f), 0f, Mathf.Cos(turn + i * 2.1f)) * off_; Vector3 along = new Vector3(Mathf.Sin(r), 0f, Mathf.Cos(r)) * half, across = new Vector3(Mathf.Cos(r), 0f, -Mathf.Sin(r)) * (half * 0.3f);
                int v = n * Each + i * 4; at[v] = on - along; at[v + 1] = on - across; at[v + 2] = on + along; at[v + 3] = on + across; // seen from above
            }
        }

        static float Flat(Vector4 a, Vector4 b) { return new Vector2(a.x - b.x, a.z - b.z).magnitude; }
        /// <summary>The same number between 0 and 1 every time for a leaf and a use.</summary>
        static float Chance(int k, int use) { unchecked { uint h = (uint)k * 2654435761u ^ (uint)use * 2246822519u; h ^= h >> 15; h *= 3266489917u; h ^= h >> 13; return (h & 0xffff) / 65535f; } }
    }
}
