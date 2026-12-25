// The small gulls of the coast and the isles. By day, in fair weather, one or two handfuls of them wheel over the water near whoever is
// by the sea: a few beats and a long glide, round and round, and now and then one goes down to the water and up again. They come in from
// far out and go off the same way at dusk, before rain, or when one has left the shore.
//
// They are the little gull, 29 cm from beak to tail, so they keep to what the owner allowed (small birds made by code, none longer than
// 30 cm, 2026-12-23): the shape of the street's birds (BirdShape.cs) with a gull's long wings. They are no prey, they have no cry yet,
// and nothing is paid or saved. One draw for all of them. It starts itself; -nogulls plays without them.
using System;
using UnityEngine;
using UnityEngine.Rendering;

namespace AscendantDao.Game
{
    public sealed class Gulls : MonoBehaviour
    {
        const int Flocks = 2, Each = 6, Most = Flocks * Each; const float Long = 0.29f, Span = 1.9f, Pace = 6.5f, Far = 120f, Way = 9f; // metres, wings against a street bird's, metres a second; where they come from, and in how many seconds
        static readonly string[] Coat = { "#aeb6bd", "#f4f4f0", "#f6f6f3", "#c3cad0" }; // back, belly, head, wing
        static readonly int AtId = Shader.PropertyToID("_At"), HowId = Shader.PropertyToID("_How"), CoatsId = Shader.PropertyToID("_Coats");

        struct Bird { public float turn, round, high, own, dips; public int hand; public Vector3 at; public float yaw; public bool on; }
        sealed class Flock { public bool here, leaves; public Vector3 spot, off; public float near; }
        readonly Bird[] all = new Bird[Most]; readonly Flock[] flocks = { new Flock(), new Flock() }; readonly Vector4[] ats = new Vector4[Most], hows = new Vector4[Most], coats = new Vector4[Most * 4];
        Mesh mesh; Material paint; MaterialPropertyBlock block; Rig rig; float look, seek;

        public static Gulls Here { get; private set; }
        /// <summary>For the checks and for measuring: none at all.</summary>
        [NonSerialized] public bool none;
        /// <summary>For the checks: how many are in the air near by, where one of them is, and how often one went down to the water.</summary>
        public int Flying { get; private set; }
        public int Dips { get; private set; }
        public int Room { get { return Most; } }
        public bool Where(int i, out Vector3 at) { at = all[i].at; return all[i].on && flocks[i / Each].near >= 1f; }
        public static bool Lives(string land) { return land == "leviathanCoast" || land == "thousandIsles"; }

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        static void Boot()
        {
            if (Application.isBatchMode || Here != null || Route.Flag("-nogulls")) return;
            var go = new GameObject("Gulls"); DontDestroyOnLoad(go); Here = go.AddComponent<Gulls>();
        }

        void OnDestroy() { if (Here == this) Here = null; if (mesh != null) Destroy(mesh); if (paint != null) Destroy(paint); }

        bool Welcome()
        {
            var clock = DayClock.Now; if (none || clock == null || Underground.Now != null || !Lives(TileStreamer.HereId) || !DayClock.Within(clock.hour, 5.5f, 18.5f)) return false; var sky = Weather.Here;
            return sky == null || !(sky.Falling > 0.15f && sky.Now.falls == Weather.Falls.Rain) && sky.Wind < 0.75f;
        }

        void LateUpdate()
        {
            bool any = flocks[0].here || flocks[1].here;
            if (Time.unscaledTime >= look) { look = Time.unscaledTime + 0.5f; welcome = Welcome(); }
            if (!welcome && !any) return; // in every other land, and by night, this is all it costs
            if (rig == null) { rig = FindAnyObjectByType<Rig>(); if (rig == null) return; }
            var you = rig.walker.transform.position; float dt = Time.deltaTime; if (dt <= 0f && mesh == null) return;
            if (welcome && Time.unscaledTime >= seek) { seek = Time.unscaledTime + 0.4f; for (int f = 0; f < Flocks; f++) if (!flocks[f].here) { Settle(f, you); break; } }

            int n = 0; var middle = Vector3.zero;
            for (int f = 0; f < Flocks; f++)
            {
                var o = flocks[f]; if (!o.here) continue; if (!welcome || Flat(o.spot, you) > 115f) o.leaves = true;
                o.near = Mathf.MoveTowards(o.near, o.leaves ? 0f : 1f, dt / Way); if (o.leaves && o.near <= 0f) { o.here = false; for (int i = f * Each; i < f * Each + Each; i++) { all[i].on = false; hows[i] = Vector4.zero; } continue; }
                float out_ = 1f - o.near; out_ *= out_; // slower as they arrive
                for (int i = f * Each; i < f * Each + Each; i++) if (all[i].on) { Fly(ref all[i], o, out_, dt, i); n++; middle = o.spot; }
            }
            Flying = n; if (n == 0) return; if (mesh == null) Make(); if (paint == null) return;
            block.SetVectorArray(AtId, ats); block.SetVectorArray(HowId, hows); block.SetVectorArray(CoatsId, coats);
            Graphics.RenderMesh(new RenderParams(paint) { matProps = block, worldBounds = new Bounds(middle, Vector3.one * 420f), shadowCastingMode = ShadowCastingMode.Off, receiveShadows = false }, mesh, 0, Matrix4x4.identity);
        }
        bool welcome;

        void Fly(ref Bird b, Flock o, float out_, float dt, int i)
        {
            float t = Time.time; b.turn += b.hand * Pace / b.round * dt; float down = 0f;
            if (b.dips > 0f)
            {
                float s = (t - b.dips) / 5f; if (s >= 1f) b.dips = -(t + 14f + 30f * b.own); else if (s > 0f) down = Mathf.Sin(s * Mathf.PI) * Mathf.Sin(s * Mathf.PI);
            }
            else if (t > -b.dips && o.near >= 1f && !o.leaves) { b.dips = t; Dips++; }
            float high = b.high + 1.2f * Mathf.Sin(t * 0.37f + b.own * 40f);
            var at = new Vector3(o.spot.x + Mathf.Sin(b.turn) * b.round, o.spot.y + Mathf.Lerp(high, 0.35f, down), o.spot.z + Mathf.Cos(b.turn) * b.round) + o.off * out_;
            var went = at - b.at; float flat = Mathf.Sqrt(went.x * went.x + went.z * went.z); if (flat > 0.001f && flat < 5f) b.yaw = Mathf.Atan2(went.x, went.z); b.at = at;
            // A few beats, then a long glide; coming up from the water and on the way in or off they beat all the time.
            float beats = Mathf.Max(Mathf.SmoothStep(0f, 1f, Mathf.InverseLerp(0.35f, 0.7f, Mathf.Sin(t * 0.55f + b.own * 20f))), Mathf.Max(Mathf.Clamp01(out_ * 4f), went.y > 0.01f && down > 0.05f ? 1f : 0f));
            ats[i] = new Vector4(at.x, at.y, at.z, b.yaw); hows[i] = new Vector4(1f, Mathf.Clamp(-went.y / Mathf.Max(flat, 0.02f), -0.5f, 0.6f) * 0.6f, Long, 0.14f + beats * 0.55f * Mathf.Sin((t * 2.7f + b.own) * Mathf.PI * 2f));
        }

        static float Flat(Vector3 a, Vector3 b) { a.y = b.y = 0f; return Vector3.Distance(a, b); }

        /// <summary>One place looked at for a flock that has none: open water near by, with nothing standing in the ring they fly, from the water up.</summary>
        void Settle(int f, Vector3 you)
        {
            var p = you + Quaternion.Euler(0f, UnityEngine.Random.value * 360f, 0f) * Vector3.forward * UnityEngine.Random.Range(18f, 60f); bool hot; float sea = Waters.Over(p, out hot);
            if (hot || sea < -500f || Mathf.Abs(sea - you.y) > 40f) return; foreach (var x in flocks) if (x.here && Flat(x.spot, p) < 30f) return;
            const float Least = 7f, Wide = 5f, Top = 17f; RaycastHit hit; int mask = FollowCamera.Solid & ~(1 << 2);
            for (int k = 0; k < 24; k++)
            {
                var q = p + Quaternion.Euler(0f, k * 30f + (k > 11 ? 15f : 0f), 0f) * Vector3.forward * (k > 11 ? Least + Wide : Least); if (Mathf.Abs(Waters.Over(q, out hot) - sea) > 0.4f) return;
                if (Physics.SphereCast(new Vector3(q.x, sea + Top + 3f, q.z), 1.6f, Vector3.down, out hit, Top + 1.2f, mask, QueryTriggerInteraction.Ignore)) return;
            }
            var off = p - you; off.y = 0f; off = Quaternion.Euler(0f, UnityEngine.Random.Range(-50f, 50f), 0f) * off.normalized; var from = new Vector3(p.x, sea + 12f, p.z);
            if (Physics.Linecast(from, from + off * Far + Vector3.up * 30f, out hit, mask, QueryTriggerInteraction.Ignore)) return;
            var o = flocks[f]; o.here = true; o.leaves = false; o.near = 0f; o.spot = new Vector3(p.x, sea, p.z); o.off = off * Far + Vector3.up * 30f; int many = UnityEngine.Random.Range(4, Each + 1), hand = UnityEngine.Random.value < 0.5f ? 1 : -1;
            for (int i = 0; i < Each; i++)
            {
                float own = UnityEngine.Random.value; var b = new Bird { on = i < many, own = own, hand = hand, turn = (i + own * 0.6f) * Mathf.PI * 2f / many, round = Least + Wide * UnityEngine.Random.value, high = 7f + (Top - 9f) * UnityEngine.Random.value, dips = -(Time.time + Way + 4f + 24f * own) };
                b.at = o.spot + o.off; all[f * Each + i] = b; hows[f * Each + i] = Vector4.zero;
            }
        }

        void Make()
        {
            mesh = BirdShape.Many(Most, Span); block = new MaterialPropertyBlock(); var shader = Resources.Load<Shader>("Birds"); if (shader == null) { Debug.LogWarning("[Gulls] their shader is not in the game"); return; }
            paint = new Material(shader) { hideFlags = HideFlags.DontSave }; for (int i = 0; i < Most; i++) for (int c = 0; c < 4; c++) { Color k; ColorUtility.TryParseHtmlString(Coat[c], out k); coats[i * 4 + c] = k.linear; }
        }
    }
}
