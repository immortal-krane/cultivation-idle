// The Pool of Lights answers (Ghostlight Fens). After dark nine small lights hang over its ring of water. They wander while nobody is by; to
// one who comes to the kerb they gather, trail after them as they walk round it, and draw close and brighten while they stand still. From
// one who runs they shrink back to the tree. Nothing is asked, given or saved.
//
// It starts itself; -nopoollights leaves them out.
using System;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class PoolLights : MonoBehaviour
    {
        const string Fens = "ghostlightFens"; const int Many = 9; const float Wakes = 120f, Comes = 17f, Kerb = 9.3f, Islet = 5f;

        struct One { public Transform t; public MeshRenderer r; public float angle, out_, up, own; }
        readonly One[] all = new One[Many]; Transform root; Light glow; MaterialPropertyBlock block; float lit, still, pace; Vector3 was; Sites.Site place;

        public static PoolLights Here { get; private set; }
        /// <summary>For the checks: how brightly they are lit, how far round the pool the middle one is from whoever stands there (degrees), and a way to have none.</summary>
        public float Lit { get { return lit; } }
        public float Behind { get; private set; }
        public float Nearest { get; private set; }
        [NonSerialized] public bool none;

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        static void Boot()
        {
            if (Application.isBatchMode || Here != null) return;
            var go = new GameObject("Pool lights"); DontDestroyOnLoad(go); Here = go.AddComponent<PoolLights>(); Here.none = Route.Flag("-nopoollights");
        }

        void OnDestroy() { if (Here == this) Here = null; }

        static float Flat(Vector3 a, Vector3 b) { a.y = b.y = 0f; return Vector3.Distance(a, b); }

        void Make()
        {
            root = new GameObject("lights").transform; root.SetParent(transform, false); block = new MaterialPropertyBlock();
            var mesh = HandMesh.Get("pool-light", h => h.Turned(new Vector3(0, -0.07f, 0), HandMesh.Ink("#fff0c8", 1f), 7, new Vector2(0.001f, 0f), new Vector2(0.05f, 0.025f), new Vector2(0.065f, 0.07f), new Vector2(0.045f, 0.12f), new Vector2(0.001f, 0.16f)));
            for (int i = 0; i < Many; i++)
            {
                var go = new GameObject("light " + i, typeof(MeshFilter), typeof(MeshRenderer)); go.transform.SetParent(root, false); go.GetComponent<MeshFilter>().sharedMesh = mesh; var r = go.GetComponent<MeshRenderer>(); r.sharedMaterial = HandMesh.Paint; r.shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off;
                all[i] = new One { t = go.transform, r = r, angle = i * 40f, out_ = 7f, up = 0.8f, own = i * 1.9f };
            }
            var l = new GameObject("glow"); l.transform.SetParent(root, false); glow = l.AddComponent<Light>(); glow.type = LightType.Point; glow.color = new Color(1f, 0.88f, 0.6f); glow.range = 7f; glow.shadows = LightShadows.None;
        }

        void Update()
        {
            float dark = !none && TileStreamer.HereId == Fens && DayClock.Now != null && Underground.Now == null ? DayClock.Evening(DayClock.Now.hour) : 0f; if (dark <= 0f && lit <= 0f) return; // by day, and in every other land, this is all it costs
            var cam = Camera.main; if (cam == null) return; var follow = cam.GetComponent<FollowCamera>(); var you = follow != null && follow.target != null ? follow.target.position : cam.transform.position;
            if (place == null) { var land = Land.Of(Fens); place = land != null && land.sites != null ? land.sites.Find("poolOfLights") : null; if (place == null) return; }
            float dt = Time.deltaTime; if (dt <= 0f) return; var mid = place.at; float off = Flat(you, mid); if (off > Wakes) dark = 0f; if (dark <= 0f && lit <= 0f) return; if (root == null) Make();
            lit = Mathf.MoveTowards(lit, dark, dt * 0.5f); if (root.gameObject.activeSelf != lit > 0f) root.gameObject.SetActive(lit > 0f); if (lit <= 0f) return;
            pace = Mathf.Lerp(pace, Mathf.Min(Flat(you, was) / dt, 20f), 1f - Mathf.Exp(-4f * dt)); was = you; still = pace < 0.4f ? still + dt : 0f;
            bool here = off < Comes && off > 2f && you.y < place.stand.y + 4f, runs = here && pace > 4.6f; float to = Mathf.Atan2(you.x - mid.x, you.z - mid.z) * Mathf.Rad2Deg, now = Time.time, kerb = place.stand.y; Nearest = float.MaxValue; int first = 0;
            for (int i = 0; i < Many; i++)
            {
                var o = all[i]; int row = i - Many / 2; float calm = Mathf.Clamp01((still - 1.5f) / 3f), wide = Mathf.Lerp(9f, 5f, calm);
                // Each a little later than the one before it, so that they string out behind whoever walks round.
                if (here && !runs) o.angle += Mathf.Clamp(Mathf.DeltaAngle(o.angle, to + row * wide), -1f, 1f) * Mathf.Min(Mathf.Abs(Mathf.DeltaAngle(o.angle, to + row * wide)), 46f - 3.5f * i) * 1.1f * dt; else o.angle += (runs ? 26f : 5f + (i % 3) * 2f) * (i % 2 == 0 ? 1f : -1f) * dt;
                o.angle = Mathf.Repeat(o.angle, 360f); float wants = runs ? Islet : here ? Mathf.Lerp(7.6f, Kerb, calm) - (i % 3) * 0.5f : 7f + 1.4f * Mathf.Sin(now * 0.13f + o.own), high = runs ? 2.2f : here ? Mathf.Lerp(0.9f, 1.25f, calm) + 0.16f * (i % 3) : 0.5f + 0.35f * Mathf.Sin(now * 0.21f + o.own * 2f);
                o.out_ = Mathf.MoveTowards(o.out_, wants, dt * (runs ? 3f : 0.9f)); o.up = Mathf.MoveTowards(o.up, high, dt * 0.6f); all[i] = o;
                float a = o.angle * Mathf.Deg2Rad; var p = new Vector3(mid.x + Mathf.Sin(a) * o.out_, kerb + o.up + 0.07f * Mathf.Sin(now * 0.9f + o.own), mid.z + Mathf.Cos(a) * o.out_); o.t.position = p; float bright = lit * (runs ? 0.4f : here ? Mathf.Lerp(0.8f, 1.25f, calm) : 0.6f);
                block.SetColor(HandMesh.Glow, new Color(1f, 0.88f, 0.58f) * (3.6f * bright * (0.92f + 0.08f * Mathf.Sin(now * 2.7f + o.own)))); o.r.SetPropertyBlock(block); o.t.localScale = Vector3.one * (0.7f + 0.4f * bright);
                float d = Vector3.Distance(p, you); if (d < Nearest) { Nearest = d; first = i; }
            }
            Behind = Mathf.Abs(Mathf.DeltaAngle(all[Many / 2].angle, to)); glow.transform.position = all[first].t.position; glow.intensity = lit * (here && !runs ? 2f : 0.8f);
        }
    }
}
