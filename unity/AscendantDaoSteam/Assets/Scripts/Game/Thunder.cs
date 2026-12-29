// Thunder. In a storm, seldom, the sky lights up softly once and a roll of thunder follows, later and duller the further off it was.
// One slow light at a time, never a flicker, at least 25 seconds apart; none in the calm setting, in a house or under the ground (the roll is
// heard there all the same, except below). The voice is made by code. It starts itself; nothing is saved. -nothunder leaves it out.
using System;
using System.Threading.Tasks;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class Thunder : MonoBehaviour
    {
        const int Rate = 22050; const float Least = 25f, Most = 70f, Rises = 0.12f, Fades = 0.9f, Bright = 0.55f;

        float next = -1f, lit = -1f, heard = -1f, far, look; bool storm, soft; AudioSource voice; AudioLowPassFilter dull; Task<float[]> made; DayLight day;

        public static Thunder Here { get; private set; }
        /// <summary>For the checks: how often it has lightened and rolled, the most light there was, and a way to have none.</summary>
        public int Lit { get; private set; }
        public int Rolled { get; private set; }
        public float Brightest { get; set; }
        [NonSerialized] public bool none;
        /// <summary>How far the soft light is up now, 0 to 1: a cloud lights from inside with it (SkyClouds.cs). Stays 0 where nothing lightens.</summary>
        public float Glow { get; private set; }

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        static void Boot()
        {
            if (Application.isBatchMode || Here != null) return;
            var go = new GameObject("Thunder"); DontDestroyOnLoad(go); Here = go.AddComponent<Thunder>(); Here.none = Route.Flag("-nothunder");
        }

        void OnDestroy() { if (day != null) day.flash = 0f; if (voice != null) Destroy(voice.clip); if (Here == this) Here = null; }

        /// <summary>The next one comes in so many seconds (for the checks).</summary>
        public void Soon(float seconds) { next = Time.time + seconds; }

        void Update()
        {
            if (Time.time >= look)
            {
                look = Time.time + 0.5f; var sky = Weather.Here; bool was = storm;
                storm = !none && sky != null && sky.Now.kind == "storm" && sky.Falling > 0.3f; if (storm && !was && next < Time.time) next = Time.time + UnityEngine.Random.Range(8f, 25f);
                if (storm && made == null) made = Task.Run(() => Roll());
            }
            if (storm && Time.time >= next)
            {
                next = Time.time + UnityEngine.Random.Range(Least, Most); far = UnityEngine.Random.value; heard = Time.time + Mathf.Lerp(1.2f, 6f, far); // so far off, so much later
                if (day == null) day = FindAnyObjectByType<DayLight>();
                if (day != null && !Settings.CalmCamera && Underground.Now == null && !Housed()) { lit = Time.time; Lit++; }
            }
            if (lit >= 0f && day != null)
            {
                float age = Time.time - lit, glow = age < Rises ? Mathf.SmoothStep(0f, 1f, age / Rises) : Mathf.Pow(Mathf.Clamp01(1f - (age - Rises) / Fades), 2f); if (age > Rises + Fades) { glow = 0f; lit = -1f; }
                Glow = glow; day.flash = glow * Bright * Mathf.Lerp(1f, 0.45f, far); Brightest = Mathf.Max(Brightest, day.flash);
            }
            if (heard >= 0f && Time.time >= heard && made != null && made.IsCompleted) { heard = -1f; Speak(); }
        }

        static bool Housed() { foreach (var d in Doorway.All) if (d != null && d.Occupied) return true; return false; }

        void Speak()
        {
            if (Underground.Now != null) return; if (made.IsFaulted) { Debug.LogException(made.Exception); none = true; return; }
            if (voice == null)
            {
                var clip = AudioClip.Create("thunder", made.Result.Length, 1, Rate, false); clip.SetData(made.Result, 0);
                voice = gameObject.AddComponent<AudioSource>(); voice.clip = clip; voice.playOnAwake = false; voice.spatialBlend = 0f; dull = gameObject.AddComponent<AudioLowPassFilter>();
            }
            voice.volume = Mathf.Lerp(0.5f, 0.22f, far) * (Housed() ? 0.6f : 1f); voice.pitch = Mathf.Lerp(1.05f, 0.85f, far); dull.cutoffFrequency = Mathf.Lerp(1400f, 350f, far); voice.Play(); Rolled++;
        }

        /// <summary>Seven seconds: a low noise that swells in a few uneven waves and dies away. No Unity calls: it is made off the main thread.</summary>
        static float[] Roll()
        {
            int n = Rate * 7; var d = new float[n]; var rnd = new System.Random(61); float low = 0f, lower = 0f, top = 0.0001f; var at = new float[7]; var loud = new float[7];
            for (int i = 0; i < at.Length; i++) { at[i] = 0.25f + i * 0.62f + 0.4f * (float)rnd.NextDouble(); loud[i] = (0.5f + 0.5f * (float)rnd.NextDouble()) * (1f - i * 0.11f); }
            for (int i = 0; i < n; i++)
            {
                low += 0.03f * ((float)rnd.NextDouble() * 2f - 1f - low); lower += 0.05f * (low - lower); float t = i / (float)Rate, wave = 0.12f;
                for (int k = 0; k < at.Length; k++) { float by = (t - at[k]) / (t < at[k] ? 0.12f : 0.55f); wave += loud[k] * (float)Math.Exp(-by * by); }
                float ends = Math.Min(1f, t / 0.05f) * Math.Min(1f, (7f - t) / 2.5f); d[i] = lower * wave * ends; top = Math.Max(top, Math.Abs(d[i]));
            }
            for (int i = 0; i < n; i++) d[i] *= 0.9f / top; return d;
        }
    }
}
