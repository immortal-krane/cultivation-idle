// The air trembles over molten rock, and an ember rises from it now and then. The places are looked for round the lens where lava lies
// (Waters.cs), a few at a time; the graphics card does the rest (Resources/HeatShimmer.shader), in one draw.
//
// The trembling is off with the calm camera and on Lighter, which keeps no picture to bend. The embers are drawn on every setting.
// It starts itself, asks nothing and keeps nothing. -noheat plays without either.
using System;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class HeatShimmer : MonoBehaviour
    {
        const int Most = 6; const float Near = 7f, Far = 34f, Gone = 46f, Wide = 11f, High = 3.4f, Apart = 7f;
        static readonly int SeatsId = Shader.PropertyToID("_Seats"), SheetId = Shader.PropertyToID("_Sheet");

        public static HeatShimmer Here { get; private set; }
        /// <summary>For the checks: how many sheets of air tremble, how many embers were let go, and a way to have neither.</summary>
        public int Shown { get; private set; }
        public int Embers { get; private set; }
        public bool Runs { get { return paint != null && paint.shader != null && paint.shader.isSupported; } }
        public bool Place(int i, out Vector3 at) { at = i < Most ? (Vector3)seats[i] : Vector3.zero; return i < Most && seats[i].w > 0.5f; }
        [NonSerialized] public bool none;

        readonly Vector4[] seats = new Vector4[Most]; readonly bool[] taken = new bool[Most];
        Material paint; Mesh mesh; MaterialPropertyBlock block; HandBits bits; Camera eye; float next, spark; int turn; bool any;

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        static void Boot()
        {
            if (Application.isBatchMode || Here != null || Route.Flag("-noheat")) return;
            var go = new GameObject("Heat shimmer"); DontDestroyOnLoad(go); Here = go.AddComponent<HeatShimmer>();
        }

        void OnDestroy() { if (Here == this) Here = null; if (paint != null) Destroy(paint); if (mesh != null) Destroy(mesh); if (bits != null) bits.Forget(); }

        void Make()
        {
            paint = new Material(Resources.Load<Shader>("HeatShimmer")) { name = "Heat shimmer" }; block = new MaterialPropertyBlock(); bits = new HandBits();
            var at = new Vector3[Most * 4]; var tri = new int[Most * 6];
            for (int i = 0; i < Most; i++)
            {
                int v = i * 4, t = i * 6; for (int c = 0; c < 4; c++) at[v + c] = new Vector3(c & 1, c >> 1, i);
                tri[t] = v; tri[t + 1] = v + 2; tri[t + 2] = v + 1; tri[t + 3] = v + 1; tri[t + 4] = v + 2; tri[t + 5] = v + 3;
            }
            mesh = new Mesh { name = "Heat shimmer" }; mesh.SetVertices(at); mesh.SetTriangles(tri, 0); mesh.bounds = new Bounds(Vector3.zero, Vector3.one * 120f); mesh.UploadMeshData(true);
        }

        void LateUpdate()
        {
            if (eye == null) { eye = Camera.main; if (eye == null) return; }
            var from = eye.transform.position; bool may = !none && Underground.Now == null && TileStreamer.HereId == "emberWastes"; if (!may && !any) return;
            if (paint == null) { if (!may) return; Make(); }
            if (may && Time.time >= next) { next = Time.time + 0.06f; Seek(from); }
            any = false; Shown = 0; float dt = Time.deltaTime; bool trembles = !Settings.CalmCamera && Settings.Preset == 0;
            for (int i = 0; i < Most; i++)
            {
                if (!taken[i]) continue; var s = seats[i]; float x = s.x - from.x, z = s.z - from.z; bool stays = may && x * x + z * z < Gone * Gone;
                s.w = Mathf.MoveTowards(s.w, stays ? 1f : 0f, dt * 0.8f); seats[i] = s; if (s.w <= 0f && !stays) { taken[i] = false; continue; }
                any = true; if (trembles) Shown++;
            }
            if (Shown > 0 && Runs)
            {
                block.SetVectorArray(SeatsId, seats); block.SetVector(SheetId, new Vector4(Wide, High, 0.011f, Mathf.Repeat(Time.time, 600f)));
                Graphics.DrawMesh(mesh, Matrix4x4.Translate(from), paint, 0, null, 0, block, false, false);
            }
            if (may && any && Time.time >= spark)
            {
                spark = Time.time + 1.6f; turn = (turn + 1) % Most; if (seats[turn].w > 0.5f)
                {
                    Vector3 at = seats[turn]; bits.Throw(HandBits.Sort.Embers, at + Vector3.up * 0.2f, Vector3.up * 0.7f, 0.9f, 0.12f, 0.05f, 5f, new Color(1f, 0.55f, 0.16f, 0.9f), new Color(1f, 0.32f, 0.08f, 0.8f), at.y); Embers++;
                }
            }
            bits.Draw(0);
        }

        /// <summary>One place looked at, for a sheet that has none: over lava, before the lens more often than behind it, and not close by another.</summary>
        void Seek(Vector3 from)
        {
            int i = 0; while (i < Most && taken[i]) i++; if (i >= Most) return;
            float ahead = eye.transform.eulerAngles.y + (UnityEngine.Random.value - 0.5f) * (UnityEngine.Random.value < 0.75f ? 80f : 360f), off = Mathf.Lerp(Near, Far, UnityEngine.Random.value); bool hot;
            var p = from + Quaternion.Euler(0f, ahead, 0f) * Vector3.forward * off; float top = Waters.Over(p, out hot); if (!hot || top > from.y + 4f || top < from.y - 30f) return;
            for (int k = 0; k < Most; k++) if (taken[k]) { float x = seats[k].x - p.x, z = seats[k].z - p.z; if (x * x + z * z < Apart * Apart) return; }
            seats[i] = new Vector4(p.x, top, p.z, 0f); taken[i] = true;
        }
    }
}
