// Clouds at the height one flies, that one can fly into and out of. They drift with the wind, there are more of them under a closing
// sky and few over the dry lands, and they gather lower and thicker round high ground. Inside one the air whitens (DayLight.cs takes
// `Inside`), a few wisps go by and what is heard is softer. One still sees some 250 m, or 430 m with the calm camera: never nothing.
//
// It starts itself; nothing is saved, nothing depends on it. The sky is a net of squares that moves with the wind, a cloud to a square at
// the most, each made from its square's own number, so it is the same cloud wherever it is seen from. All are drawn in one draw
// (Resources/SkyCloud.shader), far to near. -noclouds leaves them out.
using System;
using UnityEngine;

namespace AscendantDao.Game
{
    [DefaultExecutionOrder(200)] // after the camera has moved
    public sealed class SkyClouds : MonoBehaviour
    {
        struct Puff { public Vector4 at, look; }

        const float Net = 640f, WispBox = 90f; const int Kinds = 6, Full = 20, Light = 11, Wisps = 12, Room = 1400;
        static readonly int PuffsId = Shader.PropertyToID("_Puffs"), StormyId = Shader.PropertyToID("_Stormy"), AboveId = Shader.PropertyToID("_FromAbove"), BelowId = Shader.PropertyToID("_FromBelow"), WindId = Shader.PropertyToID("_Breeze");

        /// <summary>How deep in one of them the eye is, 0 to 1, as the air is to show it.</summary>
        public static float Inside { get; private set; }
        // A storm that lies under one, as a sea does: below a monastery on a peak, when its guests have come up to look down on it (School.Adrift.cs, "sky").
        static Vector3 lies; static float liesWide, liesWant, liesNow; float flash = -1f, flashNext, thunder = -1f, thunderLoud; Vector3 flashAt;
        /// <summary>`at`: its middle and its top; `wide`: how far out it goes.</summary>
        internal static void Lie(Vector3 at, float wide, float strength) { lies = at; liesWide = wide; liesWant = Mathf.Clamp01(strength); }
        /// <summary>It thins, and is gone.</summary>
        internal static void Lift() { liesWant = 0f; }

        /// <summary>For the checks: how many clouds, and puffs in all, the last picture had.</summary>
        public int Clouds { get; private set; }
        public int Puffs { get; private set; }
        public static SkyClouds Here { get; private set; }

        readonly Vector4[,] made = new Vector4[Kinds, Full]; // a puff's place in its cloud (each way -1 to 1) and its width
        readonly Puff[] puffs = new Puff[Room]; readonly float[] far = new float[Room]; readonly Plane[] planes = new Plane[6];
        GraphicsBuffer buffer; Material paint; Vector2 blown; float cover = -1f, stormy, deep, dry; int seen;
        AudioLowPassFilter dull; Rig rig; float look; int settled;

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        static void Boot()
        {
            Inside = 0f; if (Application.isBatchMode || Here != null || Route.Flag("-noclouds") || !SystemInfo.supportsComputeShaders) return;
            var go = new GameObject("Sky clouds"); DontDestroyOnLoad(go); Here = go.AddComponent<SkyClouds>();
        }

        void Awake()
        {
            var shader = Resources.Load<Shader>("SkyCloud"); if (shader == null || !shader.isSupported) { Debug.LogWarning("[SkyClouds] the shader cannot be used here"); enabled = false; return; }
            paint = new Material(shader) { name = "Sky cloud" }; buffer = new GraphicsBuffer(GraphicsBuffer.Target.Structured, Room, 32);
            var rnd = new System.Random(4177); Func<float> one = () => (float)rnd.NextDouble();
            for (int k = 0; k < Kinds; k++)
                for (int i = 0; i < Full; i++)
                {
                    // A heap: broad and flat below, its few tallest puffs near the middle.
                    float a = i * 2.39996f + one() * 0.7f, r = Mathf.Sqrt((i + 0.5f) / Full) * 0.86f, top = 1f - r * r;
                    made[k, i] = new Vector4(Mathf.Cos(a) * r, Mathf.Lerp(-0.35f, 0.75f, one() * top), Mathf.Sin(a) * r, Mathf.Lerp(0.62f, 1f, one()) * Mathf.Lerp(0.7f, 1f, top));
                }
        }

        void OnDestroy() { if (buffer != null) buffer.Release(); if (paint != null) Destroy(paint); if (dull != null) Destroy(dull); if (Here == this) { Here = null; Inside = 0f; } }

        /// <summary>A number from 0 to 1 that belongs to a square of the net.</summary>
        static float Own(int a, int b, int n) { unchecked { uint h = (uint)a * 374761393u + (uint)b * 668265263u + (uint)n * 2246822519u; h = (h ^ (h >> 13)) * 1274126177u; return ((h ^ (h >> 16)) & 0xffffff) / 16777215f; } }

        static float Ease(float from, float to, float v) { return Mathf.SmoothStep(0f, 1f, Mathf.InverseLerp(from, to, v)); }

        void LateUpdate()
        {
            var world = TileStreamer.World; var cam = Camera.main; float dt = Time.deltaTime;
            if (world == null || world.coarse == null || world.coarse.Length == 0 || cam == null || Underground.Now != null) { Rest(dt); return; }
            if (rig == null && Time.unscaledTime >= look) { look = Time.unscaledTime + 1f; rig = FindAnyObjectByType<Rig>(); }
            bool light = Settings.Preset != 0, calm = Settings.CalmCamera; float reach = light ? 1700f : 2700f; int each = light ? Light : Full;

            // The sky as it is: more of them as it closes, few over sand and ash.
            var sky = Weather.Here; string land = TileStreamer.HereId; bool arid = land == "mirageSands" || land == "redDust" || land == "emberWastes";
            if (sky != null && sky.Settled != settled) { settled = sky.Settled; cover = -1f; } // another land's sky, all at once
            float closed = sky != null ? sky.Cloud : 0.2f, want = Mathf.Lerp(0.3f, 0.85f, closed); bool first = cover < 0f; float slow = first ? 1f : dt / 20f;
            cover = Mathf.MoveTowards(first ? want : cover, want, slow); dry = Mathf.MoveTowards(dry, arid ? 1f : 0f, slow); stormy = Mathf.MoveTowards(stormy, Ease(0.55f, 1f, closed), slow);
            var wind = Shader.GetGlobalVector(WindId); var along = new Vector2(wind.x, wind.y); if (along.sqrMagnitude < 0.01f) along = new Vector2(0.8f, 0.6f);
            blown += along.normalized * (2.5f + 9f * wind.z) * dt;

            var eye = cam.transform.position; GeometryUtility.CalculateFrustumPlanes(cam, planes); seen = 0; Clouds = 0; float most = 0f;
            int a0 = Mathf.FloorToInt((eye.x - reach - blown.x) / Net), a1 = Mathf.FloorToInt((eye.x + reach - blown.x) / Net), b0 = Mathf.FloorToInt((eye.z - reach - blown.y) / Net), b1 = Mathf.FloorToInt((eye.z + reach - blown.y) / Net);
            for (int b = b0; b <= b1; b++) for (int a = a0; a <= a1; a++) One(world, eye, a, b, reach, each, ref most);
            deep = Mathf.Lerp(deep, most, 1f - Mathf.Exp(-2.2f * dt));
            // In flight one goes into them; on foot, on a high road, they only thicken the air a little, and under a roof not at all.
            var w = rig != null ? rig.walker : null; float open = w == null ? 0f : w.Flying ? 1f : sky != null && sky.Sheltered(w.transform.position) ? 0f : 0.2f; Inside = deep * (calm ? 0.42f : 0.75f) * open; if (Inside < 0.004f) Inside = 0f;
            if (!calm && deep > 0.03f && open > 0f) Past(eye, light ? Wisps / 2 : Wisps);
            Hush(cam, deep * open);

            if (liesWant > 0f || liesNow > 0f) Sea(eye, reach, dt, light);
            Puffs = seen; if (seen == 0) return;
            Array.Sort(far, puffs, 0, seen); buffer.SetData(puffs, 0, 0, seen); paint.SetBuffer(PuffsId, buffer); paint.SetFloat(StormyId, stormy); paint.SetVector(AboveId, RenderSettings.ambientSkyColor.linear); paint.SetVector(BelowId, RenderSettings.ambientEquatorColor.linear);
            var p = new RenderParams(paint) { camera = cam, worldBounds = new Bounds(eye, Vector3.one * reach * 2.5f), shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off, receiveShadows = false };
            Graphics.RenderPrimitives(p, MeshTopology.Triangles, seen * 6);
        }

        /// <summary>The cloud of one square of the net, if it has one.</summary>
        void One(TileStreamer world, Vector3 eye, int a, int b, float reach, int each, ref float most)
        {
            var c = new Vector3((a + 0.2f + 0.6f * Own(a, b, 1)) * Net + blown.x, 0f, (b + 0.2f + 0.6f * Own(a, b, 2)) * Net + blown.y);
            float gap = new Vector2(c.x - eye.x, c.z - eye.z).magnitude; if (gap > reach) return;
            // The ground round about, not the peak under it: the peaks stand up into them. High ground draws them, lower and thicker.
            float sum = 0f, top = float.MinValue; for (int k = 0; k < 9; k++) { float h = Mathf.Max(0f, world.CoarseHeight(c.x + (k % 3 - 1) * 380f, c.z + (k / 3 - 1) * 380f)); sum += h; top = Mathf.Max(top, h); }
            float ground = sum / 9f, peak = Ease(70f, 220f, top - ground), chance = Mathf.Clamp01(cover * (1f - 0.65f * dry) + 0.4f * peak * (1f - dry));
            float here = Ease(0f, 0.16f, chance - Own(a, b, 3)); if (here <= 0f) return; // it gathers and thins; it is never suddenly there
            float big = Mathf.Lerp(0.75f, 1.25f, Own(a, b, 4)) * Mathf.Lerp(0.7f, 1f, here), wide = 175f * big, tall = 62f * big;
            c.y = ground + Mathf.Lerp(Mathf.Lerp(215f, 330f, Own(a, b, 5)), 170f, peak * 0.7f);
            float turn = Own(a, b, 6) * Mathf.PI * 2f, cos = Mathf.Cos(turn), sin = Mathf.Sin(turn), flat = Mathf.Lerp(0.62f, 0.95f, Own(a, b, 7)); // longer than it is broad

            var d = eye - c; var q = new Vector3((d.x * cos + d.z * sin) / wide, d.y / (tall * 1.15f), (d.z * cos - d.x * sin) / (wide * flat));
            most = Mathf.Max(most, here * Ease(0f, 0.55f, 1.05f - q.magnitude));
            float round = wide * 1.5f; foreach (var pl in planes) if (pl.GetDistanceToPoint(c) < -round) return;
            Clouds++; float thick = 0.6f * here * (1f - Ease(reach * 0.72f, reach, gap)); int kind = Mathf.Min(Kinds - 1, (int)(Own(a, b, 8) * Kinds));
            for (int i = 0; i < each && seen < Room - Wisps; i++)
            {
                var m = made[kind, each == Full ? i : i * Full / each]; float x = m.x * wide, z = m.z * wide * flat, size = m.w * 78f * big * (each == Full ? 1f : 1.2f);
                Add(new Vector3(c.x + x * cos - z * sin, c.y + m.y * tall, c.z + x * sin + z * cos), size, thick, Mathf.InverseLerp(-0.45f, 0.7f, m.y), Own(a, b, 20 + i), 0f, eye);
            }
        }

        /// <summary>
        /// The storm below: broad puffs side by side at one height, drifting round slowly. Now and then some of them light up from within and
        /// fade again over half a second, softly and never the whole picture, and the thunder comes after it as late as it is far.
        /// </summary>
        void Sea(Vector3 eye, float reach, float dt, bool light)
        {
            liesNow = Mathf.MoveTowards(liesNow, liesWant, dt / 12f); if (thunder >= 0f && (thunder -= dt) < 0f && Soundscape.Here != null) Soundscape.Here.Play("heavy", thunderLoud, 0.36f); if (liesNow <= 0f) return;
            int many = light ? 110 : 210; float now = Time.time; if (flash >= 0f && (flash += dt) > 0.6f) flash = -1f;
            if (now > flashNext) { flashNext = now + UnityEngine.Random.Range(5f, 14f); if (liesNow > 0.6f) { flash = 0f; float a = UnityEngine.Random.value * 6.28f, r = Mathf.Sqrt(UnityEngine.Random.value) * liesWide * 0.8f; flashAt = lies + new Vector3(Mathf.Cos(a) * r, 0f, Mathf.Sin(a) * r); float far = Vector3.Distance(flashAt, eye); thunder = Mathf.Max(0.1f, far / 340f); thunderLoud = Mathf.Lerp(0.7f, 0.2f, far / 900f); } }
            for (int i = 0; i < many && seen < Room; i++)
            {
                float r = Mathf.Sqrt((i + 0.5f) / many) * liesWide, a = i * 2.39996f + now * 0.004f * (1.2f - r / liesWide), own = Own(i, 3, 1); var p = lies + new Vector3(Mathf.Cos(a) * r, (own - 0.7f) * 22f, Mathf.Sin(a) * r); if ((p - eye).sqrMagnitude > reach * reach) continue;
                float edge = 1f - Ease(0.72f, 1f, r / liesWide), lit = flash < 0f ? 0f : Mathf.Sin(Mathf.Clamp01(flash / 0.6f) * Mathf.PI) * (1f - Ease(0f, 150f, (p - flashAt).magnitude)); Add(p, liesWide / Mathf.Sqrt(many) * Mathf.Lerp(1.9f, 2.5f, own), 0.72f * liesNow * edge, 0.05f + 0.3f * own + lit, own, 0f, eye);
            }
        }

        /// <summary>Torn shreds that go by while one is in a cloud: they hang in the air, in a box that comes along with the eye.</summary>
        void Past(Vector3 eye, int many)
        {
            for (int i = 0; i < many && seen < Room; i++)
            {
                var p = new Vector3(Own(i, 7, 1) * WispBox + blown.x, Own(i, 7, 2) * WispBox, Own(i, 7, 3) * WispBox + blown.y) - eye; float h = WispBox * 0.5f;
                p.x = Mathf.Repeat(p.x + h, WispBox) - h; p.y = Mathf.Repeat(p.y + h, WispBox) - h; p.z = Mathf.Repeat(p.z + h, WispBox) - h;
                float edge = Mathf.Max(Mathf.Abs(p.x), Mathf.Max(Mathf.Abs(p.y), Mathf.Abs(p.z))) / h; // none at the box's wall, where they change sides
                Add(eye + p, Mathf.Lerp(7f, 15f, Own(i, 7, 4)), 0.2f * deep * (1f - Ease(0.6f, 0.95f, edge)), 0.7f, Own(i, 7, 5), 1f, eye);
            }
        }

        void Add(Vector3 at, float size, float thick, float high, float own, float wisp, Vector3 eye)
        {
            if (thick < 0.004f) return; far[seen] = -(at - eye).sqrMagnitude; puffs[seen++] = new Puff { at = new Vector4(at.x, at.y, at.z, size), look = new Vector4(thick, high, own, wisp) };
        }

        /// <summary>What is heard is softer in there: the ear's own filter, gone again in clear air.</summary>
        void Hush(Camera cam, float by)
        {
            if (by < 0.02f) { if (dull != null && dull.enabled) dull.enabled = false; return; }
            if (dull == null) { var ear = cam.GetComponent<AudioListener>(); if (ear == null) return; dull = ear.gameObject.AddComponent<AudioLowPassFilter>(); }
            dull.enabled = true; dull.cutoffFrequency = 22000f * Mathf.Pow(0.13f, by); // to about 2,900
        }

        void Rest(float dt) { deep = 0f; Inside = 0f; seen = Puffs = Clouds = 0; if (dull != null) dull.enabled = false; }
    }
}
