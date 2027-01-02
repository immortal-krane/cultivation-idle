// The hour's light over a streamed place (docs/STEAM-WORLD-MASTERPLAN.md, part 8 and 9): the sun, the light
// in the shade, the haze, the mist, the sky and the lanterns, as they are at `hour` (DayHours.cs), which DayClock.cs turns.
// `evening` goes from 0 to 1 as the lamps are lit.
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
            public float strength, shadow, hazeFrom, hazeTo, exposure, disc, mist, stars;
        }

        /// <summary>A material's colour by day and by evening (glowing paper, lit windows, water).</summary>
        [Serializable]
        public struct Swatch { public Material material; public string property; [ColorUsage(true, true)] public Color day, evening; /* the sky's own: not darker for being seen from a cave */ public bool sky; }

        /// <summary>How a region's own air differs: its haze (and how much of it, in alpha), and how near the haze comes, 1 as elsewhere.</summary>
        [Serializable]
        public struct Air { public Color haze; public float near, far; }

        /// <summary>Where the haze begins and closes on a clear day, metres.</summary>
        public float hazeFrom = 180f, hazeTo = 4600f;
        /// <summary>The hour shown, or less than 0: then `evening` alone says, day or dusk (pictures in the editor).</summary>
        [NonSerialized] public float hour = -1f;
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
        /// <summary>How dark a wood's anger makes the day (AngryWood.cs, by Weather.cs): a closed sky alone lights grass as evenly as ever. -palewood leaves it out.</summary>
        [Range(0, 1), NonSerialized] public float gloom;
        /// <summary>The dark of a wood that is angry: the light from all over goes down with the sun's, and the far trees sink into it.</summary>
        [Range(0, 1), NonSerialized] public float woods; float shownWoods;
        public static readonly bool Pale = Route.Flag("-palewood");
        float shownGloom;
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

        float shown = -1f, shownHour = -1f, shownDeep, shownCloud, shownMist, nextLook;
        ColorAdjustments exposure;
        Light[] pool;
        float under; // how far down in a sea of cloud the eye is, or into a cloud in the sky (CloudSea.cs, SkyClouds.cs)
        /// <summary>A flash of lightning, 0 none to 1: more light from all over, for as long as it is set (Thunder.cs).</summary>
        [NonSerialized] public float flash; float shownFlash;
        float Thick { get { return Mathf.Max(mist, under * 0.9f); } }
        readonly List<Vector4> chosen = new List<Vector4>(16); // place and weight
        Vector4[] held;
        bool[] used;
        float[] part; // of its strength, for a light that hangs by a wall
        bool[] gone; // no longer where it belongs: it goes out, and its lantern gets one in the right place
        bool[] doubt; // its wall was not there at the last ask: perhaps only a door that somebody opened
        int again; // the light whose place is asked next
        float nextAgain;

        void Awake()
        {
            if (Settings.Preset != 0) most = mostLighter;
            if (Route.Flag("-evening")) evening = 1f;
            Apply(evening);
        }

        Material openSea;

        /// <summary>
        /// The open sea belongs to no land, so none brings its evening colours in (Land.cs), and it shone like noon beside the lands' own water
        /// all night. It is given the same here, on a material of its own, so the one in the project is never written to.
        /// </summary>
        void Start()
        {
            var at = GameObject.Find("Sea"); var r = at != null ? at.GetComponent<MeshRenderer>() : null;
            if (r == null || r.sharedMaterial == null || r.sharedMaterial.shader.name != "AscendantDao/Water") return;
            openSea = r.material; Color a = openSea.GetColor("_Shallow"), b = openSea.GetColor("_Deep"); // the evening's as in FoothillsLight.cs WaterSwatches
            Take(new[]
            {
                new Swatch { material = openSea, property = "_Shallow", day = a, evening = new Color(a.r * 0.28f, a.g * 0.3f, a.b * 0.42f, a.a) },
                new Swatch { material = openSea, property = "_Deep", day = b, evening = new Color(b.r * 0.28f, b.g * 0.3f, b.b * 0.42f, b.a) },
                new Swatch { material = openSea, property = "_Sky", day = openSea.GetColor("_Sky"), evening = new Color(0.34f, 0.33f, 0.44f) }
            });
        }

        void OnDestroy()
        {
            if (openSea != null) Destroy(openSea);
#if UNITY_EDITOR
            Shader.SetGlobalVector(NightId, Vector4.zero);
            if (shown > 0f) Apply(0f); // leave the project's own materials as they were
#endif
        }

        void Update()
        {
            Breathe(1f - Mathf.Exp(-0.35f * Time.deltaTime)); string here = TileStreamer.HereId; lanterns = Mathf.MoveTowards(lanterns, nightOn && (here == "soulValley" || here == "ghostlightFens") ? 1f : 0f, Time.deltaTime * 0.1f);
            if (!Same(land, shownLand) || !Mathf.Approximately(evening, shown) || hour != shownHour || !Mathf.Approximately(deep, shownDeep) || Moved(cloud, shownCloud) || Moved(Thick, shownMist) || Moved(gloom, shownGloom) || Moved(woods, shownWoods) || Moved(lanterns, shownLanterns) || flash != shownFlash) Apply(evening);
            if (focus == null) { var c = Camera.main; if (c != null) focus = c.transform; else return; }
            under = Mathf.Lerp(under, Mathf.Max(CloudSea.Depth(focus.position), SkyClouds.Inside), 1f - Mathf.Exp(-3f * Time.deltaTime));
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
            evening = shown = t; shownHour = hour; shownDeep = deep; shownCloud = cloud; shownMist = Thick; shownLand = land; shownFlash = flash; shownGloom = gloom; shownWoods = woods; shownLanterns = lanterns;
            float mist = Thick; var now = DayHours.At(hour >= 0f ? hour : t <= 0f ? 10f : Mathf.Lerp(15.2f, 19.5f, t), hazeFrom, hazeTo); float noon = Bright(DayHours.At(12f, hazeFrom, hazeTo).haze);
            float deepWood = woods * (1f - Dark(now));
            float dim = gloom * (1f - Dark(now)); // the night is dark already, and one has to see what one fights
            if (sun != null)
            {
                sun.transform.rotation = Quaternion.Euler(now.sunAngles);
                sun.color = now.sun;
                sun.intensity = now.strength * (1f - deep) * Mathf.Lerp(1f, 0.3f, cloud) * Mathf.Lerp(1f, 0.6f, mist) * (1f - 0.5f * dim); sun.enabled = deep < 1f;
                sun.shadowStrength = now.shadow * Mathf.Lerp(1f, 0.45f, cloud);
            }
            var own = land.haze * (Bright(now.haze) / Mathf.Max(0.05f, noon)); own.a = now.haze.a;
            var haze = Dull(Color.Lerp(now.haze, own, land.haze.a), Mathf.Max(cloud, mist)); haze = Color.Lerp(haze, new Color(air.r, air.g, air.b, haze.a) * Mathf.Clamp01(haze.g * 1.35f), air.a * Mathf.Sqrt(mist));
            if (dim > 0f) haze = Color.Lerp(haze, new Color(haze.r * 0.62f, haze.g * 0.68f, haze.b * 0.64f, haze.a), dim);
            if (deepWood > 0f) haze = Color.Lerp(haze, new Color(haze.r * 0.5f, haze.g * 0.58f, haze.b * 0.52f, haze.a), deepWood);
            RenderSettings.ambientSkyColor = Color.Lerp(Dull(now.skyShade, cloud) * Mathf.Lerp(1f, 1.18f, cloud), /* the light comes from all over instead */ DeepShade, deep);
            RenderSettings.ambientEquatorColor = Color.Lerp(Dull(now.wallShade, cloud) * Mathf.Lerp(1f, 1.1f, cloud), DeepShade, deep);
            if (flash > 0f) { var light = new Color(0.62f, 0.68f, 0.82f) * (flash * (1f - deep)); RenderSettings.ambientSkyColor += light; RenderSettings.ambientEquatorColor += light * 0.7f; haze = Color.Lerp(haze, new Color(0.72f, 0.76f, 0.86f, haze.a), flash * 0.5f); }
            RenderSettings.ambientGroundColor = Color.Lerp(now.groundShade, DeepShade * 0.8f, deep);
            if (deepWood > 0f) { RenderSettings.ambientSkyColor *= 1f - 0.4f * deepWood; RenderSettings.ambientEquatorColor *= 1f - 0.45f * deepWood; RenderSettings.ambientGroundColor *= 1f - 0.45f * deepWood; }
            RenderSettings.fogColor = Color.Lerp(haze, DeepHaze, deep);
            RenderSettings.fogStartDistance = Mathf.Lerp(now.hazeFrom * land.near * Mathf.Lerp(1f, 0.45f, cloud) * Mathf.Lerp(1f, 0.04f, Mathf.Sqrt(mist)), 8f, deep);
            RenderSettings.fogEndDistance = Mathf.Lerp(1f / Mathf.Lerp(1f / (now.hazeTo * land.far * Mathf.Lerp(1f, 0.6f, cloud)), 1f / 170f, mist), 75f, deep); if (deepWood > 0f) { RenderSettings.fogStartDistance = Mathf.Lerp(RenderSettings.fogStartDistance, 14f, 0.8f * deepWood); RenderSettings.fogEndDistance = Mathf.Min(RenderSettings.fogEndDistance, Mathf.Lerp(900f, 210f, deepWood)); }
            Shader.SetGlobalVector(NightId, NightEye * (Dark(now) * (1f - deep))); Shader.SetGlobalFloat(WaterHourId, Mathf.Max(t, deep));
            Mist(now, haze);
            if (sky != null)
            {
                sky.SetColor("_Horizon", haze);
                sky.SetColor("_Zenith", Color.Lerp(Dull(now.zenith, cloud), haze, Mathf.Max(mist * 0.8f, land.haze.a * 0.6f)));
                sky.SetColor("_Glow", now.glow * (1f - 0.9f * Mathf.Max(cloud, mist)));
                sky.SetFloat("_CloudCover", Mathf.Lerp(0.45f, 0.95f, cloud));
                sky.SetColor("_Cloud", Color.Lerp(now.cloud, Color.Lerp(haze * 1.12f, haze * 0.86f, cloud), Mathf.Max(cloud, land.haze.a * 0.5f)));
                sky.SetFloat("_Disc", now.disc); sky.SetFloat("_Stars", now.stars * (1f - Mathf.Max(cloud, mist)));
                sky.SetVector("_SunAt", Quaternion.Euler(now.sunInSky) * Vector3.back);
            }
            foreach (var s in swatches) if (s.material != null) s.material.SetColor(s.property, Color.Lerp(s.day, s.evening, s.sky ? t : Mathf.Max(t, deep)));
            if (grade != null)
            {
                if (exposure == null) { var p = Application.isPlaying ? grade.profile : grade.sharedProfile; if (p != null) p.TryGet(out exposure); }
                if (exposure != null) exposure.postExposure.value = Mathf.Lerp(now.exposure - 0.8f * dim - 0.45f * deepWood, 0.35f, deep);
            }
        }

        static readonly int MistId = Shader.PropertyToID("_AirMist"), SunId = Shader.PropertyToID("_AirSun"), FarId = Shader.PropertyToID("_AirFar"), TowardsId = Shader.PropertyToID("_AirTowards"), LowId = Shader.PropertyToID("_AirLow");
        /// <summary>Off until it is known to be cheap enough: -lowmist lays it on the water on misty days and round sunrise. The check turns it on for itself.</summary>
        internal static bool lowOn = Route.Flag("-lowmist");
        /// <summary>For the checks: how much of the shallow mist lies on the water now, 0 to 1; and none of it, to compare.</summary>
        internal static float Low { get; private set; }
        internal static bool noLow;
        /// <summary>In the two lands of lanterns it lies on the water through clear nights too (the owner asked for it, 29 December). Off until it is known to be cheap enough: -nightmist turns it on, with -lowmist or without. `lanterns`: how much of such a land one is in, 0 to 1.</summary>
        internal static bool nightOn = Route.Flag("-nightmist"); float lanterns, shownLanterns; const float NightMist = 0.5f;

        /// <summary>
        /// By night the light in the shade is a fortieth of white, and dark cloth or fur gives back a twelfth of that: people and
        /// beasts were black shapes before bright snow. This much is added to them alone (Shaders/Shade.hlsl), already linear.
        /// </summary>
        static readonly int NightId = Shader.PropertyToID("_Night");
        /// <summary>How far the water has turned to its evening colours, for the water painted on the far land (Shaders/FarLand.shader).</summary>
        static readonly int WaterHourId = Shader.PropertyToID("_WaterHour");
        static readonly Vector4 NightEye = new Vector4(0.045f, 0.055f, 0.085f, 0f);
        /// <summary>0 while the shade is as light as by day, 1 in the dead of night.</summary>
        internal static float Dark(Look now) { return Mathf.SmoothStep(0f, 1f, Mathf.InverseLerp(0.38f, 0.19f, Bright(now.wallShade))); }

        /// <summary>The mist in the low ground and the colour of far hills (Shaders/Air.shader). None underground.</summary>
        void Mist(Look now, Color haze)
        {
            float open = 1f - deep, clear = 1f - Mathf.Max(cloud, mist); Color lin = haze.linear, high = Color.Lerp(haze, now.zenith, 0.45f).linear, glow = now.glow.linear;
            Shader.SetGlobalVector(MistId, new Vector4(lin.r * 1.06f, lin.g * 1.06f, lin.b * 1.06f, Mathf.Clamp01(now.mist + 0.35f * Mathf.Max(cloud * 0.6f, mist)) * open));
            float add = 0.34f * Mathf.Min(1f, now.strength) * clear * open; Shader.SetGlobalVector(SunId, new Vector4(glow.r * add, glow.g * add, glow.b * add, 0f));
            Shader.SetGlobalVector(FarId, new Vector4(high.r, high.g, high.b, 0.34f * open));
            float dawn = !lowOn ? 0f : 0.75f * Mathf.SmoothStep(0f, 1f, Mathf.InverseLerp(0.68f, 1f, now.mist)), night = NightMist * lanterns * Dark(now);
            Low = noLow ? 0f : open * Mathf.Clamp01((lowOn ? mist : 0f) + clear * Mathf.Max(dawn, night)); Shader.SetGlobalVector(LowId, new Vector4(Low, night > dawn ? lanterns * Dark(now) : 0f, 0f, 0f)); // y: by night it keeps further from one's feet // on misty days, and round sunrise on clear ones
            Shader.SetGlobalVector(TowardsId, Quaternion.Euler(now.sunInSky) * Vector3.back);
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
                    if (i >= most || Changed.Hides(l)) continue; // its lamp is not there now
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
                pool = new Light[most]; held = new Vector4[most]; used = new bool[most]; part = new float[most]; gone = new bool[most]; doubt = new bool[most];
                for (int i = 0; i < most; i++)
                {
                    var l = new GameObject("Lantern light " + i, typeof(Light)).GetComponent<Light>();
                    l.gameObject.hideFlags = HideFlags.DontSave;
                    l.transform.SetParent(transform, false);
                    l.type = LightType.Point; l.color = new Color(1f, 0.68f, 0.42f); l.shadows = LightShadows.None; l.intensity = 0f;
                    pool[i] = l;
                }
            }
            Again();
            for (int k = 0; k < most; k++) used[k] = false;
            for (int i = 0; i < pool.Length; i++)
            {
                int k = pool[i].intensity > 0f && !gone[i] ? chosen.IndexOf(held[i]) : -1;
                if (k >= 0) used[k] = true;
                float now = Mathf.Lerp(pool[i].intensity, k >= 0 ? Full(held[i]) * part[i] : 0f, ease);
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
                        used[next] = true; gone[i] = doubt[i] = false;
                        held[i] = chosen[next];
                        bool low; pool[i].transform.position = OffTheWall(OffTheGround(held[i], out low), Bunch(held[i]), out part[i]);
                        pool[i].range = low ? range * 1.5f : range;
                        pool[i].intensity = Mathf.Max(0.06f, Full(held[i]) * part[i] * ease);
                    }
                }
                pool[i].enabled = pool[i].intensity > 0f;
            }
        }

        /// <summary>
        /// Walls come and go: a shop puts up its boards in the evening, after the lantern beside them was lit, and the land round a lantern may still be
        /// coming in. So the lights are asked in turn where they would go now, all of them in two seconds. If that is elsewhere it fades out there and comes on
        /// where it belongs, at once when a wall has come and at the second ask when one has gone; if it only is to give more or less, it does so where it is.
        /// </summary>
        void Again()
        {
            if (Time.time < nextAgain) return; nextAgain = Time.time + 0.067f; long from = System.Diagnostics.Stopwatch.GetTimestamp();
            int i = again = (again + 1) % pool.Length; if (pool[i].intensity <= 0f || gone[i]) return;
            bool low; float share; var at = OffTheWall(OffTheGround(held[i], out low), Bunch(held[i]), out share);
            Vector3 now = pool[i].transform.position, l = held[i];
            if ((at - now).sqrMagnitude <= 0.0225f) { part[i] = share; doubt[i] = false; }
            else if (doubt[i] || (at - l).sqrMagnitude > (now - l).sqrMagnitude) { gone[i] = true; doubt[i] = false; Replaced++; }
            else doubt[i] = true;
            AskedMs = Mathf.Max(AskedMs, (float)((System.Diagnostics.Stopwatch.GetTimestamp() - from) * 1000.0 / System.Diagnostics.Stopwatch.Frequency));
        }

        /// <summary>For the checks: how many lights have been put elsewhere, and the longest that asking one has taken.</summary>
        public int Replaced { get; private set; }
        public float AskedMs { get; set; }

        /// <summary>
        /// Where a lantern's light goes. A quarter of a metre under the paper is right for one that hangs, but the embers of a camp's fire lie on the
        /// ground, so theirs was under it and lit nothing but the stones round it: such a light stands over its fire, and reaches further. Only a light
        /// that lies under something is moved: the look goes no lower than the light itself, so a stone lantern's or glowing ore's stays where it is.
        /// </summary>
        static Vector3 OffTheGround(Vector3 at, out bool low)
        {
            RaycastHit hit; low = Physics.Raycast(at + Vector3.up * 0.35f, Vector3.down, out hit, 0.35f, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore);
            return low ? new Vector3(at.x, hit.point.y + 0.9f, at.z) : at;
        }

        const float OffWall = 1f, OnWall = 3.5f; // metres a light keeps from a wall, and the most of it a wall is to get
        const int Walls = FollowCamera.Solid & ~(1 << 2);

        /// <summary>
        /// A lantern by a door hangs a hand's breadth from the wall, and light grows with the square of nearness: the wall burned white, brighter
        /// than the paper itself. Its light stands a metre out from the wall instead, and gives no more than the wall can take. A post is no wall:
        /// what is hit must be as broad as the lantern is.
        /// </summary>
        internal static bool Wall(Vector3 at, float turned, float far, out RaycastHit hit)
        {
            var way = new Vector3(Mathf.Sin(turned), 0, Mathf.Cos(turned)); if (!Physics.Raycast(at, way, out hit, far, Walls, QueryTriggerInteraction.Ignore) || hit.collider is CharacterController) return false; // nor is whoever rides past
            var n = hit.normal; n.y = 0f; if (n.sqrMagnitude < 0.25f) return false; n.Normalize(); var side = new Vector3(n.z, 0, -n.x) * 0.35f; float deep = hit.distance + 0.3f; RaycastHit by;
            return Physics.Raycast(at + side, -n, out by, deep, Walls, QueryTriggerInteraction.Ignore) && Physics.Raycast(at - side, -n, out by, deep, Walls, QueryTriggerInteraction.Ignore);
        }

        Vector3 OffTheWall(Vector3 at, float bunch, out float share) { return OffTheWall(at, bunch, strength, out share); }
        /// <summary>The same for a lamp of any strength: those inside the houses (RoomPlan.cs) are no part of the pool.</summary>
        internal static Vector3 OffTheWall(Vector3 at, float bunch, float strength, out float share)
        {
            share = 1f; float least = 1.3f; var away = Vector3.zero; RaycastHit hit;
            for (int k = 0; k < 16; k++) if (Wall(at, k * Mathf.PI * 0.125f, least, out hit)) { least = hit.distance; away = hit.normal; away.y = 0f; away.Normalize(); }
            if (least >= OffWall) { if (least < 1.3f) share = Mathf.Min(1f, 8f * least * least / (strength * bunch)); return at; } // far enough; only a few hung together gave a wall there twice what one does
            // In a narrow lane half way between its walls; and what it gives is reckoned from the nearest wall where it ends up, which in a corner is another.
            float go = OffWall - least; if (Wall(at, Mathf.Atan2(away.x, away.z), 2f * OffWall - least, out hit)) go = Mathf.Max(0f, (hit.distance - least) * 0.5f);
            at += away * go; least = OffWall; for (int k = 0; k < 16; k++) if (Wall(at, k * Mathf.PI * 0.125f, least, out hit)) least = hit.distance;
            share = Mathf.Min(1f, OnWall * least * least / strength); return at;
        }

        /// <summary>For the checks: the most that any wall within twelve metres of there gets from one lantern (its strength over the square of the distance).</summary>
        public float Glare(Vector3 near)
        {
            float most_ = 0f; RaycastHit hit; if (pool == null) return 0f; GlareBy = "";
            for (int i = 0; i < pool.Length; i++)
            {
                var l = pool[i];
                if (l == null || !l.enabled || (l.transform.position - near).sqrMagnitude > 144f) continue;
                for (int k = 0; k < 16; k++) if (Wall(l.transform.position, k * Mathf.PI * 0.125f, 2f, out hit))
                {
                    float gets = l.intensity / Mathf.Max(0.0025f, hit.distance * hit.distance); if (gets <= most_) continue;
                    most_ = gets; bool low; float afresh; var at = OffTheWall(OffTheGround(held[i], out low), Bunch(held[i]), out afresh);
                    GlareBy = "lantern " + (Vector3)held[i] + " of " + held[i].w + ", light " + l.transform.position + " gives " + l.intensity + " (part " + part[i] + "), " + hit.distance + " m from " + hit.collider.name + " of " + (hit.collider.transform.parent != null ? hit.collider.transform.parent.name : "nothing") + ", look " + k + " of 16; placed afresh it would stand at " + at + ", part " + afresh;
                }
            }
            return most_;
        }

        /// <summary>Which lantern and which wall that was, and where its light would stand if it were placed now.</summary>
        public string GlareBy { get; private set; } = "";

        /// <summary>A lantern's full strength now: more for a few hung together.</summary>
        float Full(Vector4 l) { return strength * evening * Bunch(l); }
        static float Bunch(Vector4 l) { return Mathf.Sqrt(Mathf.Min(l.w, 4f)); }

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
