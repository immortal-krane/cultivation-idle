// The lights of the Ghostlight Fens. After dark a few pale lights hang over the water round whoever walks there. They answer: they keep
// their distance from one who comes at them and are gone from one who runs, and to one who stands still they come nearer, one by one, and
// brighten. They never come close, and nothing is asked, given or saved. One of them may lead somewhere (FenLights.Leads.cs).
//
// It starts itself. The Lantern Bridge has lights of its own (Wonders.cs): none of these are lit near it.
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class FenLights : MonoBehaviour
    {
        const string Fens = "ghostlightFens"; const int Many = 7;
        const float Least = 9f, First = 24f, Out = 46f, Bridge = 140f;

        struct One { public Transform t; public MeshRenderer r; public Vector3 at; public float lit, level, own; public bool there; }
        readonly One[] all = new One[Many]; Light glow; MaterialPropertyBlock block; Transform root;
        Vector3 was; float still, pace, next; int turn;

        public static FenLights Here { get; private set; }
        /// <summary>For the checks: how many are lit, and how near the nearest is.</summary>
        public int Lit { get; private set; }
        public float Nearest { get; private set; }

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        static void Boot()
        {
            if (Application.isBatchMode || Here != null) return;
            var go = new GameObject("Fen lights"); DontDestroyOnLoad(go); Here = go.AddComponent<FenLights>();
        }

        void OnDestroy() { if (Here == this) Here = null; }

        static float Flat(Vector3 a, Vector3 b) { a.y = b.y = 0f; return Vector3.Distance(a, b); }

        void Make()
        {
            root = new GameObject("lights").transform; root.SetParent(transform, false); block = new MaterialPropertyBlock();
            var mesh = HandMesh.Get("wonder-ghostlight", h => { var c = HandMesh.Ink("#dff3ff", 1f); h.Turned(new Vector3(0, -0.16f, 0), c, 8, new Vector2(0.001f, 0f), new Vector2(0.11f, 0.05f), new Vector2(0.15f, 0.16f), new Vector2(0.11f, 0.27f), new Vector2(0.001f, 0.32f)); }); // the bridge's own
            for (int i = 0; i < Many; i++)
            {
                var go = new GameObject("light " + i, typeof(MeshFilter), typeof(MeshRenderer)); go.transform.SetParent(root, false); go.GetComponent<MeshFilter>().sharedMesh = mesh;
                var r = go.GetComponent<MeshRenderer>(); r.sharedMaterial = HandMesh.Paint; r.shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off; go.SetActive(false);
                all[i] = new One { t = go.transform, r = r, own = i * 1.7f };
            }
            var l = new GameObject("glow"); l.transform.SetParent(root, false); glow = l.AddComponent<Light>(); glow.type = LightType.Point; glow.color = new Color(0.72f, 0.9f, 1f); glow.range = 9f; glow.intensity = 0f; glow.shadows = LightShadows.None; glow.enabled = false;
        }

        void Update()
        {
            float dark = TileStreamer.HereId == Fens && DayClock.Now != null && Underground.Now == null ? DayClock.Evening(DayClock.Now.hour) : 0f; bool on = dark > 0.35f;
            if (!on && Lit == 0 && led.lit <= 0f) return; // by day, and in every other land, this is all it costs
            var cam = Camera.main; var follow = cam != null ? cam.GetComponent<FollowCamera>() : null; if (cam == null) return;
            if (root == null) Make();
            var you = follow != null && follow.target != null ? follow.target.position : cam.transform.position; float dt = Time.deltaTime; if (dt <= 0f) return;
            pace = Mathf.Lerp(pace, Mathf.Min(Flat(you, was) / dt, 20f), 1f - Mathf.Exp(-4f * dt)); was = you; still = pace < 0.4f ? still + dt : 0f;
            bool fight = Hunts.Here != null && Hunts.Here.Threatened, away = Ferry.Sailing || NearBridge(you); if (fight || away) on = false;
            if (on && Time.time >= next) { next = Time.time + 0.6f; Seek(you); }

            Leads(you, on, dark, dt); int lit = 0, near = -1; float least = float.MaxValue;
            for (int i = 0; i < Many; i++)
            {
                var o = all[i]; if (!o.there && o.lit <= 0f) continue;
                float d = Flat(o.at, you); var to = you - o.at; to.y = 0f; to = to.sqrMagnitude > 0.01f ? to.normalized : Vector3.forward;
                // How near it will have them: far while they move, and after a few seconds of standing still the first comes, then the next.
                float wish = still > 4f + i * 3.5f ? Least + i * 2.6f : Mathf.Lerp(First, First + 8f, Mathf.InverseLerp(1f, 6f, pace)) + i * 1.5f;
                float step = Mathf.Clamp(d - wish, -1f, 1f) * (d < wish ? 3.2f : 0.9f) * dt;
                if (d < wish || still > 4f + i * 3.5f) { var p = o.at + to * step; if (Wet(p, out float level)) { o.at = p; o.level = Mathf.MoveTowards(o.level, level, dt); } } // only ever over water
                float want = on && o.there && d < Out + 8f ? dark * (still > 4f + i * 3.5f ? 1f : 0.55f) * Mathf.SmoothStep(0f, 1f, Mathf.InverseLerp(4.5f, 8.5f, d)) * (1f - Mathf.InverseLerp(5f, 7f, pace)) : 0f;
                o.lit = Mathf.MoveTowards(o.lit, want, dt * (want < o.lit ? 0.9f : 0.35f)); if (o.lit <= 0f && (d > Out || !on)) o.there = false;
                bool show = o.lit > 0.01f; if (o.t.gameObject.activeSelf != show) o.t.gameObject.SetActive(show); all[i] = o; if (!show) continue;
                float now = Time.time; o.t.position = new Vector3(o.at.x + 0.4f * Mathf.Sin(now * 0.37f + o.own), o.level + 1.5f + 0.3f * Mathf.Sin(now * 0.55f + o.own * 2f), o.at.z + 0.4f * Mathf.Cos(now * 0.29f + o.own)); o.t.localScale = Vector3.one * (0.6f + 0.4f * o.lit);
                block.SetColor(HandMesh.Glow, new Color(0.75f, 0.92f, 1f) * (4f * o.lit * (0.9f + 0.1f * Mathf.Sin(now * 2.3f + o.own)))); o.r.SetPropertyBlock(block); lit++;
                if (d < least) { least = d; near = i; }
            }
            Lit = lit; Nearest = near >= 0 ? least : 0f; glow.enabled = near >= 0; if (near >= 0) { glow.transform.position = all[near].t.position; glow.intensity = 3f * all[near].lit; }
        }

        /// <summary>One place looked at each time, for one light that has none: a pool or a channel, round about and not behind a roof or under a deck.</summary>
        void Seek(Vector3 you)
        {
            for (int k = 0; k < Many; k++)
            {
                int i = (turn + k) % Many; if (all[i].there) continue; turn = i + 1;
                var p = you + Quaternion.Euler(0f, Random.value * 360f, 0f) * Vector3.forward * Random.Range(First, Out); float level; if (!Wet(p, out level)) return;
                for (int j = 0; j < Many; j++) if (all[j].there && Flat(all[j].at, p) < 7f) return;
                all[i].at = p; all[i].level = level; all[i].there = true; return;
            }
        }

        /// <summary>Open water: some depth of it, and nothing standing in it or over it here.</summary>
        static bool Wet(Vector3 p, out float level)
        {
            bool hot; level = Waters.Over(p, out hot); if (hot || level < -500f) return false; RaycastHit hit;
            return !Physics.Raycast(new Vector3(p.x, level + 14f, p.z), Vector3.down, out hit, 14.12f, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore);
        }

        static bool NearBridge(Vector3 you)
        {
            var land = Land.Of(Fens); if (land == null || land.sites == null) return false;
            foreach (var s in land.sites.sites) if (s.id == "hpLanternBridge") return Flat(s.at, you) < Bridge;
            return false;
        }
    }
}
