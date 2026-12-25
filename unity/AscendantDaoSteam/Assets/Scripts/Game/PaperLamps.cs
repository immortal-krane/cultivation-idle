// Paper lamps on the water by Lampwick and the Pool of Lights (Ghostlight Fens). At dusk they are lit one after another and drift a little
// where they lie, low on the water; by day and in rain there are none. They only float: nothing is asked, given or saved.
//
// It starts itself. One place is looked at a frame until each lamp has its own; -nopaperlamps leaves them out.
using System;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class PaperLamps : MonoBehaviour
    {
        const string Fens = "ghostlightFens"; const int Many = 24, ByTown = 15; const float Wakes = 230f, Sleeps = 270f;
        static readonly Vector3 Town = new Vector3(2124f, 0f, 5120f); // Lampwick, as the land's plan has it (its east is -x, its north -z)

        struct One { public Transform t; public MeshRenderer r; public Vector3 at; public float lit, own; public bool there; public int tries; }
        readonly One[] all = new One[Many]; Transform root; Light glow; MaterialPropertyBlock block; int turn; Vector3 pool; bool pooled;

        public static PaperLamps Here { get; private set; }
        /// <summary>For the checks: how many burn, where one lies, and a way to have none.</summary>
        public int Lit { get; private set; }
        public bool At(int i, out Vector3 at) { at = i < Many ? all[i].at : Vector3.zero; return i < Many && all[i].lit > 0.5f; }
        [NonSerialized] public bool none;

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        static void Boot()
        {
            if (Application.isBatchMode || Here != null) return;
            var go = new GameObject("Paper lamps"); DontDestroyOnLoad(go); Here = go.AddComponent<PaperLamps>(); Here.none = Route.Flag("-nopaperlamps");
        }

        void OnDestroy() { if (Here == this) Here = null; }

        static float Flat(Vector3 a, Vector3 b) { a.y = b.y = 0f; return Vector3.Distance(a, b); }

        void Make()
        {
            root = new GameObject("lamps").transform; root.SetParent(transform, false); block = new MaterialPropertyBlock();
            var mesh = HandMesh.Get("paper-lamp", h =>
            {
                Color wood = HandMesh.Ink("#6b4f35"), paper = HandMesh.Ink("#ffdca6", 1f), rim = HandMesh.Ink("#a8472f");
                h.Box(new Vector3(0f, 0.02f, 0f), new Vector3(0.44f, 0.05f, 0.44f), wood); h.Box(new Vector3(0f, 0.2f, 0f), new Vector3(0.27f, 0.3f, 0.27f), paper, Quaternion.identity, 1.18f, 1.18f); h.Box(new Vector3(0f, 0.36f, 0f), new Vector3(0.34f, 0.025f, 0.34f), rim);
            });
            for (int i = 0; i < Many; i++)
            {
                var go = new GameObject("lamp " + i, typeof(MeshFilter), typeof(MeshRenderer)); go.transform.SetParent(root, false); go.GetComponent<MeshFilter>().sharedMesh = mesh;
                var r = go.GetComponent<MeshRenderer>(); r.sharedMaterial = HandMesh.Paint; r.shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off; go.SetActive(false); all[i] = new One { t = go.transform, r = r, own = i * 2.39996f };
            }
            var l = new GameObject("glow"); l.transform.SetParent(root, false); glow = l.AddComponent<Light>(); glow.type = LightType.Point; glow.color = new Color(1f, 0.76f, 0.45f); glow.range = 8f; glow.shadows = LightShadows.None; glow.enabled = false;
        }

        void Update()
        {
            float dark = !none && TileStreamer.HereId == Fens && DayClock.Now != null && Underground.Now == null ? DayClock.Evening(DayClock.Now.hour) : 0f;
            if (dark <= 0f && Lit == 0) return; // by day, and in every other land, this is all it costs
            var cam = Camera.main; if (cam == null) return; var follow = cam.GetComponent<FollowCamera>(); var you = follow != null && follow.target != null ? follow.target.position : cam.transform.position;
            if (!pooled) { var land = Land.Of(Fens); var s = land != null && land.sites != null ? land.sites.Find("poolOfLights") : null; if (s != null) { pool = s.at; pooled = true; } }
            bool town = Flat(you, Town) < (Lit > 0 ? Sleeps : Wakes), lake = pooled && Flat(you, pool) < (Lit > 0 ? Sleeps : Wakes); if (!town && !lake && Lit == 0) return;
            if (root == null) Make(); var sky = Weather.Here; if (sky != null && sky.Now.falls == Weather.Falls.Rain && sky.Falling > 0.25f) dark = 0f; // rain puts them out
            if (dark > 0.05f) Seek(town, lake);

            int lit = 0, near = -1; float least = 30f, now = Time.time, dt = Time.deltaTime;
            for (int i = 0; i < Many; i++)
            {
                var o = all[i]; bool on = o.there && (i < ByTown ? town : lake) && dark > 0.15f + 0.7f * ((i * 7) % Many) / Many; if (!on && o.lit <= 0f) continue;
                o.lit = Mathf.MoveTowards(o.lit, on ? 1f : 0f, dt * 0.6f); bool show = o.lit > 0.01f; if (o.t.gameObject.activeSelf != show) o.t.gameObject.SetActive(show); all[i] = o; if (!show) continue; lit++;
                float x = Mathf.Sin(now * 0.11f + o.own) * 1.1f, z = Mathf.Cos(now * 0.083f + o.own * 1.7f) * 1.1f; var p = new Vector3(o.at.x + x, o.at.y + 0.025f * Mathf.Sin(now * 1.1f + o.own) - 0.4f * (1f - Mathf.Min(1f, o.lit * 3f)), o.at.z + z);
                o.t.SetPositionAndRotation(p, Quaternion.Euler(2.5f * Mathf.Sin(now * 0.9f + o.own), o.own * 57f + now * 3f, 2.5f * Mathf.Cos(now * 0.8f + o.own)));
                block.SetColor(HandMesh.Glow, new Color(1f, 0.7f, 0.36f) * (2.6f * o.lit * (0.92f + 0.08f * Mathf.Sin(now * 5.3f + o.own * 3f) * Mathf.Sin(now * 2.1f + o.own)))); o.r.SetPropertyBlock(block);
                float d = Flat(p, you); if (d < least) { least = d; near = i; }
            }
            Lit = lit; glow.enabled = near >= 0; if (near >= 0) { glow.transform.position = all[near].t.position + Vector3.up * 0.5f; glow.intensity = 2.2f * all[near].lit * (1f - Mathf.InverseLerp(20f, 30f, least)); }
        }

        /// <summary>One place a frame for one lamp that has none: open water, further out with each try, with room to drift. A lamp for which there is none is let be.</summary>
        void Seek(bool town, bool lake)
        {
            for (int k = 0; k < Many; k++)
            {
                int i = (turn + k) % Many; if (all[i].there || all[i].tries >= 60 || !(i < ByTown ? town : lake)) continue; turn = i + 1; int n = all[i].tries++;
                float a = i * 2.39996f + n * 0.83f, r = i < ByTown ? 34f + 5.5f * i + n * 1.3f : 16f + 3.2f * (i - ByTown) + n * 0.6f; var p = (i < ByTown ? Town : pool) + new Vector3(Mathf.Sin(a), 0f, Mathf.Cos(a)) * r;
                float level, other; if (!Wet(p, out level)) return; for (int c = 0; c < 4; c++) if (!Wet(p + Quaternion.Euler(0f, c * 90f, 0f) * Vector3.forward * 1.6f, out other)) return;
                for (int j = 0; j < Many; j++) if (all[j].there && Flat(all[j].at, p) < 4f) return;
                p.y = level; all[i].at = p; all[i].there = true; return;
            }
        }

        /// <summary>Open water: some depth of it, and nothing standing in it or low over it here.</summary>
        static bool Wet(Vector3 p, out float level)
        {
            bool hot; level = Waters.Over(p, out hot); if (hot || level < -500f) return false; RaycastHit hit;
            return !Physics.Raycast(new Vector3(p.x, level + 14f, p.z), Vector3.down, out hit, 14.2f, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore);
        }
    }
}
