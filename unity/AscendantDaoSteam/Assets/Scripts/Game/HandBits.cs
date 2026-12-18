// What flies off the work (Resources/HandBits.shader): a burst is one draw, worked out on the graphics card from its age. Twelve at
// the most at once; a new one takes the place of the oldest.
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class HandBits
    {
        public enum Sort { Chips, Sparks, Steam, Drops, Rings, Embers, Light, Petals }
        struct Burst { public Vector4 from, way, sort, tint, tint2; public float low, born; }

        const int Most = 12, Seeds = 64;
        static readonly int From = Shader.PropertyToID("_From"), Way = Shader.PropertyToID("_Way"), Kind = Shader.PropertyToID("_Sort"), Tint = Shader.PropertyToID("_Tint"), Tint2 = Shader.PropertyToID("_Tint2"), Low = Shader.PropertyToID("_Low");
        readonly Burst[] all = new Burst[Most];
        readonly MaterialPropertyBlock[] block = new MaterialPropertyBlock[Most];
        readonly Material paint; readonly Mesh mesh; int next;

        /// <summary>How many are in the air (for the checks).</summary>
        public int Flying { get; private set; }

        public HandBits()
        {
            paint = new Material(Resources.Load<Shader>("HandBits")) { name = "Hand bits" };
            for (int i = 0; i < Most; i++) { block[i] = new MaterialPropertyBlock(); all[i].sort.w = 0f; }
            var rnd = new System.Random(31); var at = new Vector3[Seeds * 4]; var uv = new Vector2[Seeds * 4]; var tri = new int[Seeds * 6];
            for (int i = 0; i < Seeds; i++)
            {
                var p = new Vector3(i / (float)Seeds, (float)rnd.NextDouble(), (float)rnd.NextDouble());
                for (int c = 0; c < 4; c++) { at[i * 4 + c] = p; uv[i * 4 + c] = new Vector2(c & 1, c >> 1); }
                int v = i * 4, t = i * 6; tri[t] = v; tri[t + 1] = v + 2; tri[t + 2] = v + 1; tri[t + 3] = v + 1; tri[t + 4] = v + 2; tri[t + 5] = v + 3;
            }
            mesh = new Mesh { name = "Hand bits" }; mesh.SetVertices(at); mesh.SetUVs(0, uv); mesh.SetTriangles(tri, 0); mesh.bounds = new Bounds(Vector3.zero, Vector3.one * 40f); // rings and petals reach well out from where they begin mesh.UploadMeshData(true);
        }

        public void Forget() { Object.Destroy(paint); Object.Destroy(mesh); }

        /// <summary>`many` 0 to 1, `size` in metres, `lasts` in seconds, `low` the height of what it falls on.</summary>
        public void Throw(Sort sort, Vector3 at, Vector3 way, float spread, float many, float size, float lasts, Color a, Color b, float low)
        {
            all[next] = new Burst { from = at, way = new Vector4(way.x, way.y, way.z, spread), sort = new Vector4((int)sort, many, size, lasts), tint = a, tint2 = b, low = low, born = Time.time };
            next = (next + 1) % Most;
        }

        public void Draw(int layer)
        {
            Flying = 0;
            for (int i = 0; i < Most; i++)
            {
                float age = Time.time - all[i].born, lasts = all[i].sort.w; if (lasts <= 0f) continue;
                if (age > lasts + 0.6f) { all[i].sort.w = 0f; continue; }
                var f = all[i].from; f.w = age; var b = block[i];
                b.SetVector(From, f); b.SetVector(Way, all[i].way); b.SetVector(Kind, all[i].sort); b.SetVector(Tint, all[i].tint); b.SetVector(Tint2, all[i].tint2); b.SetVector(Low, new Vector4(all[i].low, 0, 0, 0));
                Graphics.DrawMesh(mesh, Matrix4x4.Translate(f), paint, layer, null, 0, b, false, false); Flying++;
            }
        }
    }
}
