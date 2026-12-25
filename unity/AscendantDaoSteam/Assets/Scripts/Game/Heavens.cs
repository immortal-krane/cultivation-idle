// Two things the night sky does now and then, for looks alone: on about one night in nine, when it is clear, stars fall for some
// hours; and at the Mid-Autumn Festival, on the engine's own calendar (src/steam/engine.ts, sky, `feast`), the moon is great and
// golden all night. Nothing is said, paid or saved. The sky itself draws both (Shaders/Sky.shader); cloud and mist hide the
// falling stars as they hide the others. -noheavens leaves both out.
using AscendantDao.Crossplay;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class Heavens : MonoBehaviour
    {
        const int OneIn = 9; static readonly int ShowerId = Shader.PropertyToID("_Shower"), MoonId = Shader.PropertyToID("_GreatMoon");
        public static Heavens Here { get; private set; }
        /// <summary>For the checks: as if it were such a night.</summary>
        internal static bool wishShower, wishMoon;
        /// <summary>How much of each the sky shows, 0 to 1.</summary>
        public float Shower { get; private set; }
        public float Moon { get; private set; }
        bool night, falls, feast; float next;

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        static void Boot()
        {
            Shader.SetGlobalFloat(ShowerId, 0f); Shader.SetGlobalFloat(MoonId, 0f); if (Application.isBatchMode || Here != null || Route.Flag("-noheavens")) return;
            var go = new GameObject("Heavens"); DontDestroyOnLoad(go); Here = go.AddComponent<Heavens>();
        }

        void OnDestroy() { if (Here != this) return; Here = null; Shader.SetGlobalFloat(ShowerId, 0f); Shader.SetGlobalFloat(MoonId, 0f); }

        static float Ease(float from, float to, float v) { return Mathf.SmoothStep(0f, 1f, Mathf.InverseLerp(from, to, v)); }

        void Update()
        {
            float h = DayClock.Now != null ? DayClock.Now.hour : 12f; bool dark = h >= 19f || h < 5f; if (!dark) night = false;
            if (dark && !night && Time.unscaledTime >= next) { next = Time.unscaledTime + 1f; Begin(); } // what kind of night it is, is settled once and holds until morning
            // The sky turns one disc from the moon into the sun between a quarter past four and dawn: it is its own size again before that shows.
            float moon = dark && (night && feast || wishMoon) ? h >= 19f ? Ease(19.7f, 20.8f, h) : 1f - Ease(4.2f, 4.6f, h) : 0f, shower = dark && (night && falls || wishShower) ? h >= 19f ? Ease(21.3f, 22f, h) : 1f - Ease(2.5f, 3.2f, h) : 0f;
            if (moon != Moon) Shader.SetGlobalFloat(MoonId, Moon = moon); if (shower != Shower) Shader.SetGlobalFloat(ShowerId, Shower = shower);
        }

        void Begin()
        {
            var sky = Weather.Here; var k = Folk.Here != null ? Folk.Here.keeper : null; if (sky == null || k == null || !k.Living || k.Engine == null) return;
            var told = k.Engine.SkyOver(sky.region); if (told == null) return; night = true;
            uint n = (uint)(int)told["day"].Number * 2654435761u; falls = (n >> 16) % OneIn == 0; feast = told["feast"] != null && told["feast"].AsString() == "midAutumn";
        }
    }
}
