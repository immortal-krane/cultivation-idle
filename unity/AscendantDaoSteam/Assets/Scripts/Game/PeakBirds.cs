// Small birds that cross between the needles (Cloudpiercer): a loose flock comes past in the air, some way off, and is gone; after a while
// another. By day and in dry weather. They are the birds of Birds.cs, drawn the same way in one draw, and like those no prey.
//
// It starts itself; in every other land it asks for the land's name and no more. -nopeakbirds leaves them out.
using System;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class PeakBirds : MonoBehaviour
    {
        const string Peaks = "cloudpiercer"; const int Room = 24, Bends = 8; const float Speed = 11f, Half = 80f;
        static readonly int AtId = Shader.PropertyToID("_At"), HowId = Shader.PropertyToID("_How"), CoatsId = Shader.PropertyToID("_Coats");
        readonly Vector4[] ats = new Vector4[Room], hows = new Vector4[Room], coats = new Vector4[Room * 4]; Mesh mesh; Material paint; MaterialPropertyBlock block;
        Vector3 from, mid, to; float begins, lasts, next; int many; Birds.Kind kind;

        public static PeakBirds Here { get; private set; }
        /// <summary>For the checks: how many are in the air, how many flocks have crossed, how far off this one is, and a way to have none.</summary>
        public int Flying { get; private set; }
        public int Crossed { get; private set; }
        public Vector3 At { get; private set; }
        [NonSerialized] public bool none;

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        static void Boot()
        {
            if (Application.isBatchMode || Here != null) return;
            var go = new GameObject("Peak birds"); DontDestroyOnLoad(go); Here = go.AddComponent<PeakBirds>(); Here.none = Route.Flag("-nopeakbirds");
        }

        static float Flat(Vector3 a, Vector3 b) { a.y = b.y = 0f; return Vector3.Distance(a, b); }

        void OnDestroy() { if (Here == this) Here = null; if (mesh != null) Destroy(mesh); if (paint != null) Destroy(paint); }

        static bool Fair()
        {
            var clock = DayClock.Now; var sky = Weather.Here; return clock != null && DayClock.Within(clock.hour, 5.75f, 18.5f) && Underground.Now == null && (sky == null || sky.Falling < 0.15f && sky.Wind < 0.7f);
        }

        void Update()
        {
            if (none || TileStreamer.HereId != Peaks) { Flying = 0; lasts = 0f; return; }
            if (lasts <= 0f) { Flying = 0; if (Time.time < next) return; next = Time.time + 0.5f; if (Fair()) Seek(); return; }
            float t = (Time.time - begins) / lasts; if (t >= 1f) { lasts = 0f; Flying = 0; Crossed++; next = Time.time + UnityEngine.Random.Range(10f, 28f); return; }
            Flying = many; float now = Time.time; At = Bend(t);
            for (int i = 0; i < Room; i++)
            {
                if (i >= many) { hows[i] = Vector4.zero; continue; }
                float own = i * 2.39996f, late = Mathf.Clamp01(t - 0.004f * i), r = 0.9f + 0.75f * Mathf.Sqrt(i); var p = Bend(late); var way = Bend(Mathf.Min(1f, late + 0.01f)) - Bend(Mathf.Max(0f, late - 0.01f));
                p += new Vector3(Mathf.Sin(own + now * 0.35f) * r, 0.45f * r * Mathf.Sin(own * 1.7f + now * 0.6f), Mathf.Cos(own + now * 0.29f) * r);
                // A few beats and a glide, each in its own time.
                float glide = Mathf.Clamp01(1.6f * Mathf.Sin(now * 1.3f + own) + 0.9f), size = kind.length * (0.92f + 0.16f * Mathf.Repeat(own, 1f)) * Mathf.Min(1f, Mathf.Min(t, 1f - t) * lasts);
                ats[i] = new Vector4(p.x, p.y, p.z, Mathf.Atan2(way.x, way.z)); hows[i] = new Vector4(1f, 0f, size, 0.2f + 0.85f * glide * Mathf.Sin((now + own) * kind.beat * 6.283f));
            }
            block.SetVectorArray(AtId, ats); block.SetVectorArray(HowId, hows); block.SetVectorArray(CoatsId, coats); Graphics.DrawMesh(mesh, Matrix4x4.Translate(At), paint, 0, null, 0, block, false, false);
        }

        Vector3 Bend(float t) { return Vector3.Lerp(Vector3.Lerp(from, mid, t), Vector3.Lerp(mid, to, t), t); }

        /// <summary>One way past them through the open air: 24 to 42 metres off at its nearest, bending a little, with nothing in it.</summary>
        void Seek()
        {
            var cam = Camera.main; if (cam == null) return; var eye = cam.transform.position; float turn = UnityEngine.Random.value * 360f; var way = Quaternion.Euler(0f, turn, 0f) * Vector3.forward; var side = new Vector3(way.z, 0f, -way.x);
            var near = eye + side * UnityEngine.Random.Range(24f, 42f) + Vector3.up * UnityEngine.Random.Range(-4f, 14f); from = near - way * Half + side * UnityEngine.Random.Range(0f, 25f); to = near + way * Half + side * UnityEngine.Random.Range(0f, 25f) + Vector3.up * UnityEngine.Random.Range(-6f, 10f); mid = near * 2f - (from + to) * 0.5f;
            RaycastHit hit; var last = Bend(0f); for (int i = 1; i <= Bends; i++) { var p = Bend(i / (float)Bends); if (Physics.SphereCast(last, 3f, (p - last).normalized, out hit, (p - last).magnitude, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore)) return; last = p; }
            var kinds = Birds.Of(Peaks); kind = kinds[UnityEngine.Random.Range(0, kinds.Length)]; many = UnityEngine.Random.Range(9, Settings.Preset == 0 ? 20 : 13); lasts = ((from - mid).magnitude + (mid - to).magnitude) * 0.97f / Speed; begins = Time.time;
            for (int i = 0; i < Room; i++) for (int c = 0; c < 4; c++) coats[i * 4 + c] = kind.coat[c];
            if (mesh == null) { mesh = BirdShape.Many(Room); mesh.bounds = new Bounds(Vector3.zero, Vector3.one * 30f); paint = new Material(Resources.Load<Shader>("Birds")) { name = "Peak birds" }; block = new MaterialPropertyBlock(); }
        }
    }
}
