// Three things the water does by itself (Shaders/Water.shader): the sun's glitter goes smooth with distance, instead of flickering in squares;
// where a fall lands the pool foams and rings run out from it; and the sea follows the weather, high with white tops in a storm and flat at dawn.
// Only what is seen: how deep one may wade and where a boat goes is as it was.
//
// THE SWITCH is Usual. For pictures of both in one pack: -water 0 without any of it, -water 1,0,0 only the glitter (then the falls, then the sea).
using System.Collections.Generic;
using System.Globalization;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class WaterHow : MonoBehaviour
    {
        const int Most = 4; const float Loud = 0.9f, Drop = 1.5f, Far = 120f;
        /// <summary>Reedmere's marsh in the Southern Wilds ("marsh" in southernWilds.json: 8060 E, -6620 N, half 560 by 210), as the world lies: east and north turned about. The two fen lands are marked still in their own water; this land has a real coast as well, 50 m and more outside it.</summary>
        static readonly Vector4 Reedmere = new Vector4(-8060f, 6620f, 560f, 210f); static readonly int MarshId = Shader.PropertyToID("_StillMarsh");
        /// <summary>No surf in there; false for the old look (-marshsurf).</summary>
        public bool Quiet { get { return quiet; } set { quiet = value; Shader.SetGlobalVector(MarshId, value ? Reedmere : Vector4.zero); } } bool quiet;
        /// <summary>How much of the surf there is at a place, as the shader has it: for the check.</summary>
        public float Surf(float x, float z) { if (!quiet) return 1f; float a = (x - Reedmere.x) / Reedmere.z, b = (z - Reedmere.y) / Reedmere.w; return Mathf.SmoothStep(0f, 1f, Mathf.InverseLerp(1.02f, 1.14f, Mathf.Sqrt(a * a + b * b))); }

        static readonly int How = Shader.PropertyToID("_WaterHow"), SeaId = Shader.PropertyToID("_SeaHow"), LandsId = Shader.PropertyToID("_FallLands");
        struct Foot { public bool any; public Vector4 at; public float asked; }

        readonly Dictionary<Vector4, Foot> feet = new Dictionary<Vector4, Foot>(); readonly Vector4[] lands = new Vector4[Most]; readonly float[] off = new float[Most];
        float look, high = 1f, tops; Vector3 now = Vector3.one;

        public static WaterHow Here { get; private set; }
        /// <summary>For the checks: how many falls foam now, the nearest of them, and how high the sea goes (1: as always).</summary>
        public int Falls { get; private set; }
        public Vector4 Nearest { get { return lands[0]; } }
        public float High { get { return high; } }

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        static void Boot()
        {
            if (Application.isBatchMode || Here != null) return; Shader.SetGlobalFloat("_SeaEndsHard", Route.Flag("-hardsea") ? 1f : 0f);
            var go = new GameObject("Water's ways"); DontDestroyOnLoad(go); Here = go.AddComponent<WaterHow>();
        }

        void Awake()
        {
            var asked = Route.Arg("-water"); if (asked != null) { var t = asked.Split(','); float v = 0f; for (int i = 0; i < 3; i++) { if (i < t.Length && !float.TryParse(t[i], NumberStyles.Float, CultureInfo.InvariantCulture, out v)) v = 0f; now[i] = Mathf.Clamp01(v); } }
            Set(now); Quiet = !Route.Flag("-marshsurf");
        }

        void OnDestroy() { if (Here != this) return; Here = null; Shader.SetGlobalVector(How, Vector4.zero); Quiet = false; }

        /// <summary>How much of each there is, for the checks and the pictures.</summary>
        public void Set(Vector3 how) { now = how; Shader.SetGlobalVector(How, how); }

        void Update()
        {
            var sky = Weather.Here; float hour = DayClock.Now != null ? DayClock.Now.hour : 12f, wind = sky != null ? sky.FeltWind : 0f, dawn = Mathf.Clamp01(Mathf.Min(hour - 4.5f, 7.5f - hour)) * Mathf.Clamp01(1f - wind * 4f), step = Time.deltaTime * 0.05f;
            float highTo = Mathf.Lerp(Mathf.Lerp(1f, 0.35f, dawn), 1.8f, Mathf.InverseLerp(0.35f, 0.9f, wind)), topsTo = Mathf.InverseLerp(0.45f, 0.95f, wind); if (sky != null && sky.Settled != settled) { settled = sky.Settled; step = 9f; }
            if (high != highTo || tops != topsTo || !sent) { high = Mathf.MoveTowards(high, highTo, step); tops = Mathf.MoveTowards(tops, topsTo, step); sent = true; Shader.SetGlobalVector(SeaId, new Vector4(high, tops, 0f, 0f)); }
            if (Time.time < look) return; look = Time.time + 0.35f; Look();
        }
        bool sent; int settled = -1;

        /// <summary>The nearest places where a fall lands. Each fall is looked at once, and one a turn.</summary>
        void Look()
        {
            var cam = Camera.main; Falls = 0; for (int i = 0; i < Most; i++) { lands[i] = Vector4.zero; off[i] = Far * Far; }
            if (cam != null && Underground.Now == null && now.y > 0f)
            {
                var eye = cam.transform.position; bool sought = false;
                foreach (var w in WaterSound.All)
                    foreach (var p in w.at)
                    {
                        if (p.w < Loud) continue; float d = ((Vector3)p - eye).sqrMagnitude; if (d > Far * Far) continue;
                        Foot f; if (!feet.TryGetValue(p, out f) || !f.any && Time.time > f.asked + 10f) { if (sought) continue; sought = true; f = Foot_(p); f.asked = Time.time; feet[p] = f; } // none: its ground may not have been in if (!f.any) continue;
                        bool same = false; for (int i = 0; i < Most; i++) if (lands[i].w > 0f && ((Vector3)lands[i] - (Vector3)f.at).sqrMagnitude < 9f) same = true; if (same) continue; // one fall may be heard from two places
                        int k = Most - 1; if (d >= off[k]) continue; while (k > 0 && off[k - 1] > d) { off[k] = off[k - 1]; lands[k] = lands[k - 1]; k--; } off[k] = d; lands[k] = f.at;
                    }
                for (int i = 0; i < Most; i++) if (lands[i].w > 0f) Falls++; if (feet.Count > 400) feet.Clear();
            }
            Shader.SetGlobalVectorArray(LandsId, lands);
        }

        /// <summary>Where the water that falls from about here lands: the nearest water at least a man's height lower, and how wide it is stirred there.</summary>
        static Foot Foot_(Vector4 p)
        {
            var f = new Foot(); float best = float.MaxValue; bool hot;
            for (float r = 0f; r <= 12f; r += 1.5f) for (int a = 0; a < (r == 0f ? 1 : 16); a++)
                {
                    var q = new Vector3(p.x + Mathf.Sin(a * Mathf.PI / 8f) * r, p.y, p.z + Mathf.Cos(a * Mathf.PI / 8f) * r); float top = Waters.Over(q, out hot); if (hot || top < -1000f || p.y - top < Drop || r - (p.y - top) * 0.02f >= best) continue;
                    // Level there: on the slope of the fall itself the next metre is lower again.
                    bool lie = true; for (int c = 0; c < 4 && lie; c++) { float t = Waters.Over(q + new Vector3(c == 0 ? 2f : c == 1 ? -2f : 0f, 0f, c == 2 ? 2f : c == 3 ? -2f : 0f), out hot); if (t > -1000f && top - t > 0.35f) lie = false; }
                    if (!lie) continue; best = r - (p.y - top) * 0.02f; f.any = true; f.at = new Vector4(q.x, top, q.z, Mathf.Clamp(2.2f + 0.45f * (p.y - top), 2.5f, 8f));
                }
            return f;
        }
    }
}
