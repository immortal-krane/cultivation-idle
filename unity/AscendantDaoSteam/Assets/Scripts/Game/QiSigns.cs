// What cultivation looks like from outside (Shaders/Qi.shader): when the engine says qi is being gathered and they stand
// still, a few motes come in to them; when a breakthrough is tried the air rushes in, and if it held, a ring runs out over
// the ground. Signs only: the engine decides everything, and nothing here changes what is earned.
using UnityEngine;

namespace AscendantDao.Game
{
    [DefaultExecutionOrder(90)]
    public sealed class QiSigns : MonoBehaviour
    {
        public Material qi;
        const int Motes = 150;
        const float Rush = 1.6f, Ring = 1.5f; // seconds
        static readonly int Id = Shader.PropertyToID("_Qi");
        Walker walker; SaveKeeper keeper; Mesh mesh; MaterialPropertyBlock block;
        float still, many, tried = -1f; bool held, rang; int circle = -1;

        /// <summary>How still they have been, and how many motes there are now (for the checks).</summary>
        public float Showing { get { return many; } }

        void Start() { walker = GetComponent<Walker>(); keeper = FindAnyObjectByType<SaveKeeper>(); block = new MaterialPropertyBlock(); }

        /// <summary>A breakthrough was just tried.</summary>
        public void Tried(bool success) { SoundBook.Play("act.breakthrough"); tried = 0f; held = success; rang = false; Marks.Fade(circle, 0.5f); circle = Marks.Circle(transform.position, 5.2f); }

        void LateUpdate()
        {
            if (qi == null || walker == null) return; float dt = Time.deltaTime;
            still = walker.Speed > 0.3f || walker.Flying || walker.riding != null || walker.Drawn ? 0f : still + dt;
            var v = keeper != null && keeper.Living ? keeper.Engine.View : null; var g = v != null ? v["cultivating"] : null;
            float want = still > 2.5f && g != null && g.Bool ? 0.3f : 0f, ring = -1f, bright = 1f;
            if (tried >= 0f)
            {
                tried += dt; float t = tried / Rush;
                if (t < 1f) { want = 1f; bright = 1f + 0.6f * t; many = Mathf.Max(many, t); }
                else if (held && t < 1f + Ring / Rush) { ring = (tried - Rush) / Ring; want = 0.5f; bright = 1.6f - 0.6f * ring; if (!rang) { rang = true; Marks.Fade(circle, 12f); // it held: the circle stays a while, going out slowly
                        if (!SoundBook.Play("act.breakthrough.hold") && Soundscape.Here != null) Soundscape.Here.Play("heavy", 0.35f, 0.6f); } }
                else { if (!held) { SoundBook.Play("act.breakthrough.fail"); many *= 0.2f; Marks.Fade(circle, 0.7f); Marks.Scorch(transform.position, 1.6f); } tried = -1f; } // it did not hold: the air lets go
            }
            many = Mathf.MoveTowards(many, want, dt * (tried >= 0f ? 1.5f : 0.25f));
            if (many <= 0.002f && ring < 0f) return;
            if (mesh == null) mesh = Build();
            block.SetVector(Id, new Vector4(many, 1f, ring, bright));
            Graphics.DrawMesh(mesh, Matrix4x4.Translate(transform.position + Vector3.up * 0.9f), qi, gameObject.layer, null, 0, block, false, false);
        }

        void OnDestroy() { if (mesh != null) Destroy(mesh); }

        static Mesh Build()
        {
            var rnd = new System.Random(19); int n = Motes + 1; var at = new Vector3[n * 4]; var uv = new Vector3[n * 4]; var tri = new int[n * 6];
            for (int i = 0; i < n; i++)
            {
                var p = new Vector3((float)rnd.NextDouble(), (float)rnd.NextDouble(), (float)rnd.NextDouble());
                for (int c = 0; c < 4; c++) { at[i * 4 + c] = p; uv[i * 4 + c] = new Vector3(c & 1, c >> 1, i == Motes ? 1f : 0f); }
                int v = i * 4, t = i * 6; tri[t] = v; tri[t + 1] = v + 2; tri[t + 2] = v + 1; tri[t + 3] = v + 1; tri[t + 4] = v + 2; tri[t + 5] = v + 3;
            }
            var m = new Mesh { name = "Qi" }; m.SetVertices(at); m.SetUVs(0, uv); m.SetTriangles(tri, 0); m.bounds = new Bounds(Vector3.zero, Vector3.one * 20f); m.UploadMeshData(true); return m;
        }
    }
}
