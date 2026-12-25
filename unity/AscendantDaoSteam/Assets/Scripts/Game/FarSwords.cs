// Far off, somebody crosses between the needles on a sword (Cloudpiercer), at dawn and at dusk: one or two of the land's own figures,
// standing on a blade with a tail of light behind it, on their way to somewhere else. They cannot be reached, spoken to or struck.
//
// It starts itself; in every other land it asks for the land's name and no more. -nofarswords leaves them out.
using System;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class FarSwords : MonoBehaviour
    {
        const string Peaks = "cloudpiercer"; const float Speed = 24f, Half = 380f; const int Pair = 2;

        sealed class Rider { public Transform root; public TrailRenderer tail; public Figure figure; }
        readonly Rider[] riders = new Rider[Pair]; Vector3 from, way; float begins, next; int many; bool crossing; Walker walker;

        public static FarSwords Here { get; private set; }
        /// <summary>For the checks: how many are crossing, how many crossings there have been, where the first is, and a way to have none.</summary>
        public int Crossing { get { return crossing ? many : 0; } }
        public int Crossed { get; private set; }
        public Vector3 At { get { return riders[0] != null ? riders[0].root.position : Vector3.zero; } }
        [NonSerialized] public bool none;

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        static void Boot()
        {
            if (Application.isBatchMode || Here != null) return;
            var go = new GameObject("Far swords"); DontDestroyOnLoad(go); Here = go.AddComponent<FarSwords>(); Here.none = Route.Flag("-nofarswords");
        }

        static float Flat(Vector3 a, Vector3 b) { a.y = b.y = 0f; return Vector3.Distance(a, b); }

        void OnDestroy() { if (Here == this) Here = null; }

        void Update()
        {
            if (none || TileStreamer.HereId != Peaks || Underground.Now != null) { if (riders[0] != null) Let(); return; }
            if (!crossing) { if (Time.time < next) return; next = Time.time + 1.5f; if (Hour()) Seek(); return; }
            float along = (Time.time - begins) * Speed; if (along > Half * 2f) { End(); next = Time.time + UnityEngine.Random.Range(60f, 130f); Crossed++; return; }
            var side = new Vector3(way.z, 0f, -way.x); float grown = Mathf.Clamp01(Mathf.Min(along, Half * 2f - along) / 40f);
            for (int i = 0; i < many; i++)
            {
                float t = Time.time + i * 2.1f; var p = from + way * (along - i * 15f) + side * (i * 6f + 2f * Mathf.Sin(t * 0.21f)) + Vector3.up * (i * 2.5f + 1.6f * Mathf.Sin(t * 0.33f));
                riders[i].root.SetPositionAndRotation(p, Quaternion.LookRotation(way) * Quaternion.Euler(3f, 0f, 5f * Mathf.Sin(t * 0.21f))); riders[i].root.localScale = Vector3.one * Mathf.Max(0.01f, grown); riders[i].tail.emitting = grown > 0.9f;
            }
        }

        static bool Hour() { var clock = DayClock.Now; var sky = Weather.Here; return clock != null && (DayClock.Within(clock.hour, 5.4f, 8f) || DayClock.Within(clock.hour, 16.5f, 19.5f)) && (sky == null || sky.Falling < 0.15f && sky.Mist < 0.6f); }

        /// <summary>A straight way past them, 130 to 190 metres off, well clear of every peak on it.</summary>
        void Seek()
        {
            var world = TileStreamer.World; var cam = Camera.main; var land = Land.Of(Peaks); if (world == null || cam == null || land == null || land.crowd == null || land.crowd.looks == null) return; var eye = cam.transform.position;
            float turn = UnityEngine.Random.value * 360f; way = Quaternion.Euler(0f, turn, 0f) * Vector3.forward; var near = eye + new Vector3(way.z, 0f, -way.x) * UnityEngine.Random.Range(130f, 190f); float high = eye.y + UnityEngine.Random.Range(18f, 45f);
            for (float a = -Half; a <= Half; a += 20f) for (int s = -1; s <= 1; s++) { var p = near + way * a + new Vector3(way.z, 0f, -way.x) * (s * 14f); high = Mathf.Max(high, world.CoarseHeight(p.x, p.z) + 28f); }
            if (high > eye.y + 130f) return; // nothing but the underside of them would be seen
            if (riders[0] == null && !Make(land.crowd)) { next = Time.time + 20f; return; }
            near.y = high; from = near - way * Half; many = riders[1] != null && UnityEngine.Random.value < 0.45f ? 2 : 1; begins = Time.time; crossing = true;
            for (int i = 0; i < many; i++) { var r = riders[i]; r.root.position = from; r.root.localScale = Vector3.one * 0.01f; r.root.gameObject.SetActive(true); r.tail.Clear(); r.figure.BeginLoop("Stand", 0.37f * i); }
        }

        bool Make(Crowd crowd)
        {
            if (walker == null) walker = FindAnyObjectByType<Walker>(); var flight = walker != null ? walker.GetComponent<SwordFlight>() : null; if (flight == null || flight.light == null) return false; int look = -1;
            for (int i = 0; i < Pair; i++)
            {
                do look++; while (look < crowd.looks.Length && (crowd.looks[look].prefab == null || crowd.looks[look].name.StartsWith("child", StringComparison.Ordinal))); if (look >= crowd.looks.Length) { return false; }
                var root = new GameObject("far sword " + i).transform; root.SetParent(transform, false); root.gameObject.SetActive(false);
                var body = Instantiate(crowd.looks[look].prefab, root); body.transform.localPosition = new Vector3(0f, 0.03f, 0f); body.transform.localRotation = Quaternion.Euler(0f, 62f, 0f); foreach (var c in body.GetComponentsInChildren<Collider>(true)) Destroy(c);
                foreach (var g in body.GetComponentsInChildren<LODGroup>(true)) g.ForceLOD(g.lodCount - 1); // the light one, and at any distance
                foreach (var r in body.GetComponentsInChildren<Renderer>(true)) { r.shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off; r.receiveShadows = false; }
                var blade = new GameObject("blade", typeof(MeshFilter), typeof(MeshRenderer)); blade.transform.SetParent(root, false);
                blade.GetComponent<MeshFilter>().sharedMesh = HandMesh.Get("far-sword", h => { Color steel = HandMesh.Ink("#c9d6de", 0.35f), dark = HandMesh.Ink("#4a3626"); h.Box(new Vector3(0f, 0f, 0.35f), new Vector3(0.2f, 0.035f, 1.9f), steel); h.Box(new Vector3(0f, 0f, -0.63f), new Vector3(0.36f, 0.05f, 0.07f), dark); h.Box(new Vector3(0f, 0f, -0.9f), new Vector3(0.07f, 0.06f, 0.5f), dark); });
                var mr = blade.GetComponent<MeshRenderer>(); mr.sharedMaterial = HandMesh.Paint; mr.shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off; var glow = new MaterialPropertyBlock(); glow.SetColor(HandMesh.Glow, new Color(0.6f, 0.8f, 1f) * 1.4f); mr.SetPropertyBlock(glow);
                var tail = new GameObject("light").AddComponent<TrailRenderer>(); tail.transform.SetParent(root, false); tail.transform.localPosition = new Vector3(0f, -0.02f, -1.15f); tail.sharedMaterial = flight.light; tail.time = 1.8f; tail.minVertexDistance = 2f; tail.widthMultiplier = 0.55f; tail.widthCurve = new AnimationCurve(new Keyframe(0f, 1f), new Keyframe(1f, 0.05f)); tail.shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off; tail.receiveShadows = false; tail.emitting = false;
                var g2 = new Gradient(); g2.SetKeys(new[] { new GradientColorKey(Color.white, 0f), new GradientColorKey(new Color(0.75f, 0.9f, 1f), 1f) }, new[] { new GradientAlphaKey(0.8f, 0f), new GradientAlphaKey(0f, 1f) }); tail.colorGradient = g2;
                var figure = body.GetComponentInChildren<Figure>(true); if (figure == null) { Destroy(root.gameObject); return false; }
                riders[i] = new Rider { root = root, tail = tail, figure = figure };
            }
            return true;
        }

        void End() { crossing = false; foreach (var r in riders) if (r != null) r.root.gameObject.SetActive(false); }
        void Let() { crossing = false; for (int i = 0; i < Pair; i++) { if (riders[i] != null && riders[i].root != null) Destroy(riders[i].root.gameObject); riders[i] = null; } }
    }
}
