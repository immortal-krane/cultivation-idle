// The hour's light over a streamed place (docs/STEAM-WORLD-MASTERPLAN.md, part 8 and 9): the sun, the light
// in the shade, the haze, the sky and the lanterns, between two looks, day and evening. `evening` goes from
// 0 to 1; the shared game clock will drive it when day and night are built. Until then it is day, unless
// the game is started with -evening.
//
// Lanterns: every tile lists where its lanterns hang (LanternSet). Only the nearest few to you are real
// lights, moved about from a small pool and faded in and out; the rest are paper that glows.
using System;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.Universal;

namespace AscendantDao.Game
{
    public sealed class DayLight : MonoBehaviour
    {
        [Serializable]
        public struct Look
        {
            public Vector3 sunAngles;      // the light's turn
            public Vector3 sunInSky;       // where the sky shows the sun (its turn: at evening it is down behind the hills)
            [ColorUsage(false, true)] public Color sun, skyShade, wallShade, groundShade, haze, zenith, glow, cloud;
            public float strength, shadow, hazeFrom, hazeTo, exposure, disc;
        }

        /// <summary>A material's colour by day and by evening (glowing paper, lit windows, water).</summary>
        [Serializable]
        public struct Swatch { public Material material; public string property; [ColorUsage(true, true)] public Color day, evening; /* the sky's own: not darker for being seen from a cave */ public bool sky; }

        /// <summary>How a region's own air differs: its haze (and how much of it, in alpha), and how near the haze comes, 1 as elsewhere.</summary>
        [Serializable]
        public struct Air { public Color haze; public float near, far; }

        public Look day, dusk;
        public Swatch[] swatches = new Swatch[0];
        public Light sun;
        public Material sky;
        public Volume grade;
        public Transform focus;
        [Range(0, 1)] public float evening;
        /// <summary>1 underground: no sun, dark haze close by, and every lantern bright (Underground.cs).</summary>
        [Range(0, 1), NonSerialized] public float deep;
        /// <summary>How closed the sky is and how thick the air (Weather.cs).</summary>
        [Range(0, 1), NonSerialized] public float cloud, mist;
        /// <summary>What colour the thick air is at noon: blown sand, ash. Clear (no alpha) for mist, which takes the sky's.</summary>
        [NonSerialized] public Color air;
        /// <summary>The air of the region one is in, turning slowly into the next one's over a border.</summary>
        [NonSerialized] public Air land = new Air { near = 1f, far = 1f };
        Air shownLand = new Air { near = 1f, far = 1f };
        public static readonly Color DeepShade = new Color(0.075f, 0.08f, 0.095f), DeepHaze = new Color(0.016f, 0.017f, 0.021f);
        [Header("Lanterns")]
        public int most = 28;
        public int mostLighter = 8;
        public float reach = 60f, range = 5.6f, strength = 5f;

        float shown = -1f, shownDeep, shownCloud, shownMist, nextLook;
        ColorAdjustments exposure;
        Light[] pool;
        readonly List<Vector4> chosen = new List<Vector4>(16); // place and weight
        Vector4[] held;
        bool[] used;

        void Awake()
        {
            if (Settings.Preset != 0) most = mostLighter;
            if (Route.Flag("-evening")) evening = 1f;
            Apply(evening);
        }

        void OnDestroy()
        {
#if UNITY_EDITOR
            if (shown > 0f) Apply(0f); // leave the project's own materials as they were
#endif
        }

        void Update()
        {
            Breathe(1f - Mathf.Exp(-0.35f * Time.deltaTime));
            if (!Same(land, shownLand) || !Mathf.Approximately(evening, shown) || !Mathf.Approximately(deep, shownDeep) || Moved(cloud, shownCloud) || Moved(mist, shownMist)) Apply(evening);
            if (focus == null) { var c = Camera.main; if (c != null) focus = c.transform; else return; }
            if (evening <= 0.02f || deep > 0.5f) { if (pool != null && pool[0].enabled) foreach (var l in pool) l.enabled = false; return; }
            if (Time.time >= nextLook) { nextLook = Time.time + 0.2f; Choose(focus.position + focus.forward * 8f); }
            Light(1f - Mathf.Exp(-5f * Time.deltaTime));
        }

        /// <summary>Turns the air toward that of the region underfoot: 1 all at once.</summary>
        public void Breathe(float by)
        {
            var now = Land.Now; if (now == null) return; var to = now.air;
            if (to.near <= 0f) to.near = 1f; if (to.far <= 0f) to.far = 1f;
            if (land.haze.a < 0.002f) land.haze = new Color(to.haze.r, to.haze.g, to.haze.b, land.haze.a); // out of plain air straight into its colour
            if (to.haze.a < 0.002f) to.haze = new Color(land.haze.r, land.haze.g, land.haze.b, 0f);
            land = new Air { haze = Color.Lerp(land.haze, to.haze, by), near = Mathf.Lerp(land.near, to.near, by), far = Mathf.Lerp(land.far, to.far, by) };
            if (Same(land, to)) land = to;
        }

        static bool Same(Air a, Air b) { return Mathf.Abs(a.haze.r - b.haze.r) + Mathf.Abs(a.haze.g - b.haze.g) + Mathf.Abs(a.haze.b - b.haze.b) + Mathf.Abs(a.haze.a - b.haze.a) + Mathf.Abs(a.near - b.near) + Mathf.Abs(a.far - b.far) < 0.003f; }
        static float Bright(Color c) { return c.r * 0.3f + c.g * 0.55f + c.b * 0.15f; }

        /// <summary>A land has come in with colours of its own, or goes: they follow the day like the rest.</summary>
        public void Take(Swatch[] more) { if (more.Length == 0) return; Drop(more); var l = new List<Swatch>(swatches); l.AddRange(more); swatches = l.ToArray(); shown = -1f; }
        public void Drop(Swatch[] gone)
        {
            if (gone.Length == 0) return;
#if UNITY_EDITOR
            foreach (var g in gone) if (g.material != null) g.material.SetColor(g.property, g.day); // the project's own material, as it was
#endif
            var l = new List<Swatch>(swatches); l.RemoveAll(s => Array.Exists(gone, g => g.material == s.material && g.property == s.property)); swatches = l.ToArray();
        }

        /// <summary>Enough of a change to see, or the last of one.</summary>
        static bool Moved(float now, float shown) { return Mathf.Abs(now - shown) > 0.004f || now != shown && (now == 0f || now == 1f); }

        /// <summary>A colour as it is with no sun on it: greyer, and a little darker.</summary>
        static Color Dull(Color c, float cloud) { float g = c.r * 0.3f + c.g * 0.55f + c.b * 0.15f; var d = new Color(g * 0.86f, g * 0.9f, g * 0.96f, c.a); return Color.Lerp(c, d, cloud * 0.75f); }

        /// <summary>Put the whole scene's light at a point between day (0) and evening (1).</summary>
        public void Apply(float t)
        {
            evening = shown = t; shownDeep = deep; shownCloud = cloud; shownMist = mist; shownLand = land;
            var a = day; var b = dusk;
            if (sun != null)
            {
                sun.transform.rotation = Quaternion.Slerp(Quaternion.Euler(a.sunAngles), Quaternion.Euler(b.sunAngles), t);
                sun.color = Color.Lerp(a.sun, b.sun, t);
                sun.intensity = Mathf.Lerp(a.strength, b.strength, t) * (1f - deep) * Mathf.Lerp(1f, 0.3f, cloud) * Mathf.Lerp(1f, 0.6f, mist); sun.enabled = deep < 1f;
                sun.shadowStrength = Mathf.Lerp(a.shadow, b.shadow, t) * Mathf.Lerp(1f, 0.45f, cloud);
            }
            var hour = Color.Lerp(a.haze, b.haze, t); var own = land.haze * (Bright(hour) / Mathf.Max(0.05f, Bright(a.haze))); own.a = hour.a;
            var haze = Dull(Color.Lerp(hour, own, land.haze.a), Mathf.Max(cloud, mist)); haze = Color.Lerp(haze, new Color(air.r, air.g, air.b, haze.a) * Mathf.Clamp01(haze.g * 1.35f), air.a * Mathf.Sqrt(mist));
            RenderSettings.ambientSkyColor = Color.Lerp(Dull(Color.Lerp(a.skyShade, b.skyShade, t), cloud) * Mathf.Lerp(1f, 1.18f, cloud), /* the light comes from all over instead */ DeepShade, deep);
            RenderSettings.ambientEquatorColor = Color.Lerp(Dull(Color.Lerp(a.wallShade, b.wallShade, t), cloud) * Mathf.Lerp(1f, 1.1f, cloud), DeepShade, deep);
            RenderSettings.ambientGroundColor = Color.Lerp(Color.Lerp(a.groundShade, b.groundShade, t), DeepShade * 0.8f, deep);
            RenderSettings.fogColor = Color.Lerp(haze, DeepHaze, deep);
            RenderSettings.fogStartDistance = Mathf.Lerp(Mathf.Lerp(a.hazeFrom, b.hazeFrom, t) * land.near * Mathf.Lerp(1f, 0.45f, cloud) * Mathf.Lerp(1f, 0.04f, Mathf.Sqrt(mist)), 8f, deep);
            RenderSettings.fogEndDistance = Mathf.Lerp(1f / Mathf.Lerp(1f / (Mathf.Lerp(a.hazeTo, b.hazeTo, t) * land.far * Mathf.Lerp(1f, 0.6f, cloud)), 1f / 170f, mist), 75f, deep);
            if (sky != null)
            {
                sky.SetColor("_Horizon", haze);
                sky.SetColor("_Zenith", Color.Lerp(Dull(Color.Lerp(a.zenith, b.zenith, t), cloud), haze, Mathf.Max(mist * 0.8f, land.haze.a * 0.6f)));
                sky.SetColor("_Glow", Color.Lerp(a.glow, b.glow, t) * (1f - 0.9f * Mathf.Max(cloud, mist)));
                sky.SetFloat("_CloudCover", Mathf.Lerp(0.45f, 0.95f, cloud));
                sky.SetColor("_Cloud", Color.Lerp(Color.Lerp(a.cloud, b.cloud, t), Color.Lerp(haze * 1.12f, haze * 0.86f, cloud), Mathf.Max(cloud, land.haze.a * 0.5f)));
                sky.SetFloat("_Disc", Mathf.Lerp(a.disc, b.disc, t));
                sky.SetVector("_SunAt", Quaternion.Slerp(Quaternion.Euler(a.sunInSky), Quaternion.Euler(b.sunInSky), t) * Vector3.back);
            }
            foreach (var s in swatches) if (s.material != null) s.material.SetColor(s.property, Color.Lerp(s.day, s.evening, s.sky ? t : Mathf.Max(t, deep)));
            if (grade != null)
            {
                if (exposure == null) { var p = Application.isPlaying ? grade.profile : grade.sharedProfile; if (p != null) p.TryGet(out exposure); }
                if (exposure != null) exposure.postExposure.value = Mathf.Lerp(Mathf.Lerp(a.exposure, b.exposure, t), 0.35f, deep);
            }
        }

        /// <summary>The nearest lanterns to a place, kept in `chosen`.</summary>
        void Choose(Vector3 near)
        {
            chosen.Clear();
            foreach (var set in LanternSet.All)
            {
                if (set.at == null) continue;
                foreach (var l in set.at)
                {
                    float d = (new Vector3(l.x, l.y, l.z) - near).sqrMagnitude;
                    if (d > reach * reach) continue;
                    int i = chosen.Count;
                    while (i > 0 && (new Vector3(chosen[i - 1].x, chosen[i - 1].y, chosen[i - 1].z) - near).sqrMagnitude > d) i--;
                    if (i >= most) continue;
                    if (chosen.Count >= most) chosen.RemoveAt(chosen.Count - 1);
                    chosen.Insert(i, l);
                }
            }
        }

        /// <summary>The pool towards the chosen lanterns: a light stays with its lantern, and a freed one fades out before it moves.</summary>
        void Light(float ease)
        {
            if (pool == null)
            {
                pool = new Light[most]; held = new Vector4[most]; used = new bool[most];
                for (int i = 0; i < most; i++)
                {
                    var l = new GameObject("Lantern light " + i, typeof(Light)).GetComponent<Light>();
                    l.gameObject.hideFlags = HideFlags.DontSave;
                    l.transform.SetParent(transform, false);
                    l.type = LightType.Point; l.color = new Color(1f, 0.68f, 0.42f); l.shadows = LightShadows.None; l.intensity = 0f;
                    pool[i] = l;
                }
            }
            for (int k = 0; k < most; k++) used[k] = false;
            for (int i = 0; i < pool.Length; i++)
            {
                int k = pool[i].intensity > 0f ? chosen.IndexOf(held[i]) : -1;
                if (k >= 0) used[k] = true;
                float now = Mathf.Lerp(pool[i].intensity, k >= 0 ? Full(held[i]) : 0f, ease);
                pool[i].intensity = k < 0 && now < 0.05f ? 0f : now;
            }
            int next = 0;
            for (int i = 0; i < pool.Length; i++)
            {
                if (pool[i].intensity <= 0f)
                {
                    while (next < chosen.Count && used[next]) next++;
                    if (next < chosen.Count)
                    {
                        used[next] = true;
                        held[i] = chosen[next];
                        pool[i].transform.position = held[i];
                        pool[i].range = range;
                        pool[i].intensity = Mathf.Max(0.06f, Full(held[i]) * ease);
                    }
                }
                pool[i].enabled = pool[i].intensity > 0f;
            }
        }

        /// <summary>A lantern's full strength now: more for a few hung together.</summary>
        float Full(Vector4 l) { return strength * evening * Mathf.Sqrt(Mathf.Min(l.w, 4f)); }

        /// <summary>The lanterns' lights at once round a place, for pictures in the editor.</summary>
        public void LightAt(Transform eye)
        {
            focus = eye;
            if (pool != null) foreach (var l in pool) if (l != null) DestroyImmediate(l.gameObject);
            pool = null;
            Choose(eye.position + eye.forward * 8f);
            Light(1f);
        }
    }
}
