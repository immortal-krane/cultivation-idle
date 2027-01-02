// The weather over a streamed place: what the sky is doing, what falls out of it, where a roof keeps it off and how
// wet the stone is (docs/STEAM-BUILDING-KITS.md, "Weather").
//
// Which weather it is comes from the website's own rule for the land, the season and the hour (src/steam/engine.ts, sky),
// so a land has the same weather in both editions. Here it only gets its looks. How cloudy a clear day is, which the
// rule does not say, is this file's.
//
// What falls is one mesh moved by its shader (Fall.shader). Shelter is a small map of how high the nearest roof or
// ground is, a metre a cell, kept up by a few rays a frame: nothing is drawn under it, so a porch, a bridge, a cave mouth
// and a pavilion all keep the rain off without being told to.
//
// Over a border on foot, astride or in the air the one weather turns softly into the other. After a jump (an array, a
// ferry, a save come back to) the new land's own stands at once, and `Settled` tells the clouds, the crowd and the sound.
//
// In sand and in lying snow the wind also carries some of it along the ground and off the crests (Resources/Drift.shader): a little on any
// day, a great deal in a sandstorm. -nodrift leaves that out, and the sandstorm is the thinner one it was before.
//
// -weather rain, or violent:rain, holds one kind. Without a cultivator (a -bench run) the sky is clear.
using System;
using AscendantDao.Crossplay;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class Weather : MonoBehaviour
    {
        public enum Falls { Nothing, Rain, Snow, Dust, Ash, Motes }

        /// <summary>What a kind of weather looks like: how closed the sky is, how thick the air, how hard it comes down and how hard it blows, each 0 to 1.</summary>
        public struct Look
        {
            public string kind; public float cloud, mist, fall, wind; public Falls falls;
            public Look(string kind, float cloud, float mist, float wind, Falls falls, float fall) { this.kind = kind; this.cloud = cloud; this.mist = mist; this.wind = wind; this.falls = falls; this.fall = fall; }
        }

        /// <summary>A material that darkens and shines when wet.</summary>
        [Serializable] public struct Wettable { public Material material; public Color dry; public float smooth; }

        public Wettable[] wettable = new Wettable[0];
        public DayLight light;
        public Rig rig;
        public Material fall;
        /// <summary>The land this is, by the website's name for it.</summary>
        public string region = "azureFoothills";

        public static Weather Here { get; private set; }

        /// <summary>The weather it is now, and how much each thing is really happening, as it comes and goes.</summary>
        public Look Now { get; private set; }
        public float Cloud { get; private set; }
        public float Mist { get; private set; }
        public float Falling { get; private set; }
        public float Wind { get; private set; }
        /// <summary>How far rain or blown sand is a violent one, 0 to 1: longer and brighter streaks, and twice as many.</summary>
        public float Hard { get; private set; }
        /// <summary>For the checks: what is violent falls as the ordinary does (-softrain), to compare.</summary>
        [NonSerialized] public bool soft = Route.Flag("-softrain") || old;
        public float Wet { get; private set; }
        /// <summary>0 as it is, 1 nothing falls: only what is seen falling, the weather itself goes on.</summary>
        [NonSerialized] public float stilled;
        /// <summary>A place may open the sky for a moment (the top of the Long Stair) or darken it (the old wood's anger): 0 as it is, 1 in full. Only what is seen and felt; the weather itself goes on.</summary>
        [NonSerialized] public float opens, darkens;
        /// <summary>How deep the wood's own dark is besides (AngryWood.cs), 0 to 1: by day only.</summary>
        [NonSerialized] public float woods;
        /// <summary>The same darkening for heaven's storm over a breakthrough (HeavenStorm.cs): a number of its own, for the old wood writes the other every frame.</summary>
        [NonSerialized] public float heaven;
        float Darkens { get { return Mathf.Clamp01(Mathf.Max(darkens, heaven)); } }
        public float SeenCloud { get { return Mathf.Max(Mathf.Lerp(Cloud, Mathf.Min(Cloud, 0.08f), Mathf.Clamp01(opens)), 0.95f * Darkens); } }
        public float FeltWind { get { return Mathf.Max(Wind * (1f - 0.6f * Mathf.Clamp01(opens)), 0.9f * Darkens); } }

        /// <summary>What the engine last said it is, by the website's name; null before it has.</summary>
        public string Told { get { return told != null ? told["kind"].AsString() : null; } }

        /// <summary>How often the weather has stood there at once, in full, as after a jump to another land. Whatever follows it slowly looks whether this has changed.</summary>
        public int Settled { get; private set; }

        /// <summary>How much sand or snow is being carried along the ground now, 0 to 1.</summary>
        public float Drifting { get; private set; }

        const float Turn = 40f; // seconds from one weather to another
        const int Overhead = ~(1 << 2 | 1 << 7); // the camera's own shapes too: they are the roofs, awnings and stalls' cloths
        const int Cells = 64, Rays = 96;
        const float Up = 70f, Box = 34f; // how high it looks for a roof; the box the fall stays in (Fall.shader)

        static readonly bool noRings = System.Array.IndexOf(System.Environment.GetCommandLineArgs(), "-norainrings") >= 0; // rain on water as it was
        static readonly int FallId = Shader.PropertyToID("_Fall"), WetId = Shader.PropertyToID("_Wet"), WindId = Shader.PropertyToID("_Wind"), BlownId = Shader.PropertyToID("_Blown"), CeilId = Shader.PropertyToID("_Ceil"),
            LookId = Shader.PropertyToID("_Look"), TintId = Shader.PropertyToID("_Tint"), RainId = Shader.PropertyToID("_RainOnWater"), SmoothId = Shader.PropertyToID("_Smoothness"), BaseId = Shader.PropertyToID("_BaseColor");

        Texture2D ceiling; float[] high; int next; Vector3 blown; Mesh mesh; Falls falling; float shownWet = -1f; string held, own; float ownStrong; bool violent; Material second; SaveKeeper keeper; JsonValue told; bool arrived = true; // come by no road, and the weather here not told yet

        const float DriftBox = 52f; // Drift.shader's
        static readonly int DriftId = Shader.PropertyToID("_DriftHow"), DriftTintId = Shader.PropertyToID("_DriftTint");
        Material drift; Mesh wisps; Vector2 carried; Vector3 surveyed; static readonly bool still = Route.Flag("-nodrift"), old = Route.Flag("-oldrain"); // asked once: it fetches the whole command line

        void Awake() { var s = Resources.Load<Shader>("Drift"); if (s != null) drift = new Material(s) { name = "Drift" }; Here = this; Hold(Route.Arg("-weather") ?? "clear"); held = Route.Arg("-weather"); }

        /// <summary>Keeps to one kind from now on, already in full: "light:rain", "rain", "violent:rain".</summary>
        public void Hold(string kind)
        {
            held = kind; violent = kind.StartsWith("violent:"); Now = violent ? Looks(kind.Substring(8), 1f, true, 0) : kind.StartsWith("light:") ? Looks(kind.Substring(6), 0.25f, false, 0) : Looks(kind, 0.6f, false, 0);
            Falling = 0f; Take(1f); Take(1f); Wet = Now.falls == Falls.Rain ? 1f : 0f;
        }

        /// <summary>For the checks: as wet as that from now, to dry as it would.</summary>
        public void WetForTest(float wet) { Wet = wet; }

        /// <summary>For the checks: held no longer. What the engine says comes on softly, as over a border.</summary>
        public void Let() { held = null; told = null; arrived = false; }

        void OnDestroy()
        {
            if (Here == this) Here = null;
            Shader.SetGlobalFloat(WetId, 0f); Shader.SetGlobalFloat(RainId, 0f); Wetten(0f); // leave the project's own materials as they were
            if (second != null) Destroy(second); if (drift != null) Destroy(drift); if (wisps != null) Destroy(wisps); if (ceiling != null) Destroy(ceiling); if (mesh != null) Destroy(mesh);
        }

        // ------------------------------------------------------------------ which weather

        /// <summary>The looks of one of the website's kinds (src/world3d/sky.ts) at a strength, and turned violent.</summary>
        public static Look Looks(string kind, float strength, bool violent, int day)
        {
            float s = Mathf.Clamp01(strength); if (violent) s = 1f;
            switch (kind)
            {
                case "mist": return new Look(kind, 0.4f, violent ? 0.85f : s * 0.5f, 0f, Falls.Nothing, 0f);
                case "rain": return new Look(kind, 0.6f + 0.4f * s, 0.12f + 0.1f * s, 0.1f + 0.3f * s, Falls.Rain, s);
                case "storm": return new Look(kind, 1f, 0.3f, violent ? 1f : 0.7f, Falls.Rain, s);
                case "snow": return new Look(kind, 0.5f + 0.3f * s, violent ? 0.65f : 0.3f * s, violent ? 1f : 0.2f * s, Falls.Snow, s);
                case "ash": return new Look(kind, 0.5f + 0.3f * s, 0.3f * s, 0.15f, Falls.Ash, s * 0.5f);
                case "dust": return new Look(kind, 0.35f, (still ? violent ? 0.8f : 0.4f : violent ? 0.92f : 0.5f) * s, 0.5f + 0.5f * s, Falls.Dust, s);
                case "motes": return new Look(kind, 0.15f, 0.12f, 0f, Falls.Motes, s * 0.3f);
                default: float c = Mathf.Repeat(Mathf.Sin(day * 12.9898f + 4.1f) * 43758.547f, 1f); return new Look("clear", c * c * 0.6f, 0f, 0.1f * c, Falls.Nothing, 0f); // some clear days have more cloud than others
            }
        }

        /// <summary>Asks the engine what it is now, for the hour here.</summary>
        void Ask()
        {
            if (held != null) return; string here = TileStreamer.HereId;
            // The streamer sees the new land in the frame after the jump, or the one after that.
            if (here != null && here != region) { region = here; if (rig != null && rig.walker != null && Time.frameCount - rig.walker.Jumped <= 3) arrived = true; }
            if (keeper == null) { keeper = FindAnyObjectByType<SaveKeeper>(); if (keeper == null) return; }
            // A place has a weather of its own while something is on there (School.Adrift.cs). When it is over the engine's word counts again.
            float strong; string now = School.SkyHere(out strong); if (now != null) { if (now != own || Mathf.Abs(strong - ownStrong) > 0.04f) { own = now; ownStrong = strong; Now = Looks(now, strong, false, 0); told = null; } return; } if (own != null) { own = null; told = null; }
            var engine = keeper.Engine; if (engine == null) return;
            engine.Under(region, DayClock.Now != null ? DayClock.Now.hour : 12f);
            var sky = engine.SkyOver(region); if (sky == null || sky == told) return;
            told = sky; var fierce = sky["violent"]; violent = fierce != null && fierce.Bool;
            var look = Looks(sky["kind"].AsString(), (float)sky["strength"].Number, violent, (int)sky["day"].Number);
            if (look.kind == "mist" && DayClock.Now != null) look.mist *= Mathf.Lerp(1f, 0.4f, Mathf.InverseLerp(8f, 12f, DayClock.Now.hour) * Mathf.InverseLerp(18f, 14f, DayClock.Now.hour)); // the sun thins it
            Now = look;
            if (arrived) { arrived = false; Take(1f); Take(1f); Wet = Now.falls == Falls.Rain && Falling > 0.05f ? 1f : 0f; Settled++; } // as it already was when you came
        }

        /// <summary>A part of the way from what it is doing to what it will be doing.</summary>
        void Take(float part)
        {
            // Snow does not turn into rain in the air: the one stops before the other starts.
            bool change = Now.falls != falling; if (change && Falling < 0.02f) { falling = Now.falls; change = false; Dress(); }
            Cloud = Mathf.MoveTowards(Cloud, Now.cloud, part); Mist = Mathf.MoveTowards(Mist, Now.mist, part); Wind = Mathf.MoveTowards(Wind, Now.wind, part);
            Falling = Mathf.MoveTowards(Falling, change || Cloud < Now.cloud * 0.6f ? 0f : Now.fall, part); // the sky closes first
            float hard = Mathf.MoveTowards(Hard, violent && !soft && (Now.falls == Falls.Rain || Now.falls == Falls.Dust) ? 1f : 0f, part); if (hard != Hard) { Hard = hard; Dress(); }
        }

        /// <summary>Whether something overhead keeps the weather off a place near the player.</summary>
        public bool Sheltered(Vector3 at)
        {
            if (Underground.Now != null) return true; if (high == null) return false;
            float h = high[Cell(Mathf.FloorToInt(at.x), Mathf.FloorToInt(at.z))]; return h > at.y + 1.5f;
        }

        /// <summary>How hard it is raining or worse, for those deciding whether to stay out in it.</summary>
        public float Soaking { get { return falling == Falls.Rain || falling == Falls.Dust ? Falling : 0f; } }

        // ------------------------------------------------------------------ every frame

        void Update()
        {
            float dt = Time.deltaTime; Ask(); Take(dt / Turn);
            Wet = Mathf.MoveTowards(Wet, falling == Falls.Rain && Falling > 0.05f ? 1f : 0f, dt / (Falling > 0.05f ? Mathf.Lerp(60f, 15f, Falling) : 150f)); // the stones dry slowly
            if (light != null) { light.cloud = SeenCloud; light.gloom = DayLight.Pale ? 0f : Darkens; light.woods = woods; light.mist = Mist * (1f - Mathf.Clamp01(opens)); light.air = falling == Falls.Dust ? new Color(0.95f, 0.76f, 0.5f, 1f) : falling == Falls.Ash ? new Color(0.62f, 0.56f, 0.54f, 1f) : Color.clear; }
            if (Mathf.Abs(Wet - shownWet) > 0.01f || Wet == 0f && shownWet != 0f) Wetten(Wet);
            if (Wet > 0.02f && Falling * (1f - Mathf.Clamp01(Mathf.Max(stilled, opens))) < 0.01f && Underground.Now == null && Camera.main != null) Survey(Camera.main.transform.position, Rays / 2); // while things dry it is still asked what lies under a roof (WetCoat.cs)
            Shader.SetGlobalFloat(RainId, falling == Falls.Rain ? Falling : 0f); if (noRings) Shader.SetGlobalFloat("_NoRainRings", 1f);
            bool below = Underground.Now != null;
            float falls = Falling * (1f - Mathf.Clamp01(Mathf.Max(stilled, opens))); // a wonder may hold the fall back for a moment (Wonders.cs)
            var eye = Camera.main; if (falls < 0.01f || below || eye == null || fall == null) { Drift(eye, below, dt, false); return; }
            Survey(eye.transform.position, Rays); Drift(eye, below, dt, true);
            if (mesh == null) mesh = Build(Settings.Preset == 0 ? 34000 : 12000);
            fall.SetFloat(FallId, falls); var gust = new Vector3(4f, 0, 3f) * (falling == Falls.Dust && !still ? Wind * 2.4f : Wind); blown += gust * dt; blown.x = Mathf.Repeat(blown.x, Box); blown.z = Mathf.Repeat(blown.z, Box);
            fall.SetVector(WindId, gust); fall.SetVector(BlownId, blown); // how far it has been carried: the wind changes, and nothing may jump
            var p = new RenderParams(fall) { worldBounds = new Bounds(eye.transform.position, Vector3.one * 60f), shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off, receiveShadows = false };
            Graphics.RenderMesh(p, mesh, 0, Matrix4x4.identity);
            if (Hard < 0.01f || falling != Falls.Rain && falling != Falls.Dust) return;
            // The same streaks once more, half a box aside, as many of them as it is violent.
            if (second == null) second = new Material(fall) { name = "Fall again" };
            second.SetFloat(FallId, falls * Hard); second.SetVector(WindId, gust); second.SetVector(BlownId, blown + new Vector3(Box * 0.37f, 0f, Box * 0.61f)); second.SetVector(LookId, fall.GetVector(LookId)); second.SetColor(TintId, fall.GetColor(TintId));
            p.material = second; Graphics.RenderMesh(p, mesh, 0, Matrix4x4.identity);
        }

        /// <summary>What the wind carries along the ground. mapped: whether the map of what is overhead has been kept up this frame already.</summary>
        void Drift(Camera eye, bool below, float dt, bool mapped)
        {
            string here = TileStreamer.HereId ?? region; bool snow = here == "frostpeak", sand = here == "mirageSands" || here == "redDust"; float much = 0f;
            if (falling == Falls.Dust) { snow = false; much = Falling; }
            else if (falling != Falls.Rain || Falling < 0.05f) much = sand ? 0.18f + FeltWind : snow ? 0.15f + FeltWind : 0f; // the wind the grass feels (Breeze.cs); what is wet does not fly
            Drifting = Mathf.Clamp01(much * (1f - Wet)); if (still || drift == null || eye == null || below || Drifting < 0.02f) return;
            if (!mapped) Survey(eye.transform.position, Rays / 3);
            if (wisps == null) wisps = Wisps(Settings.Preset == 0 ? 1500 : 600);
            float speed = 3f + 9f * FeltWind; carried += new Vector2(0.8f, 0.6f) * (speed * dt); float round = DriftBox * 4f; carried.x = Mathf.Repeat(carried.x, round); carried.y = Mathf.Repeat(carried.y, round); // four rounds: each quad goes at a quarter's multiple of it
            drift.SetVector(DriftId, new Vector4(Drifting, snow ? 1f : 0f, carried.x, carried.y)); drift.SetColor(DriftTintId, snow ? new Color(0.93f, 0.96f, 1f, 0.5f) : new Color(0.87f, 0.68f, 0.44f, 0.55f));
            var p = new RenderParams(drift) { worldBounds = new Bounds(eye.transform.position, Vector3.one * 60f), shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off, receiveShadows = false };
            Graphics.RenderMesh(p, wisps, 0, Matrix4x4.identity);
        }

        /// <summary>Loose quads for Drift.shader: a seed in position, the corner in uv.</summary>
        static Mesh Wisps(int count)
        {
            var rnd = new System.Random(11); var at = new Vector3[count * 4]; var uv = new Vector2[count * 4]; var tri = new int[count * 6];
            for (int i = 0; i < count; i++)
            {
                var s = new Vector3((float)rnd.NextDouble(), (float)rnd.NextDouble(), (float)rnd.NextDouble()); for (int c = 0; c < 4; c++) { at[i * 4 + c] = s; uv[i * 4 + c] = new Vector2(c & 1, c >> 1); }
                int v = i * 4, t = i * 6; tri[t] = v; tri[t + 1] = v + 2; tri[t + 2] = v + 1; tri[t + 3] = v + 1; tri[t + 4] = v + 2; tri[t + 5] = v + 3;
            }
            var m = new Mesh { name = "Drift" }; m.SetVertices(at); m.SetUVs(0, uv); m.SetTriangles(tri, 0); m.bounds = new Bounds(Vector3.zero, Vector3.one * 1e5f); m.UploadMeshData(true); return m;
        }

        /// <summary>The look of what is falling: how fast (m/s), how wide and long (m), how much it wanders, and its colour.</summary>
        void Dress()
        {
            if (fall == null) return; Vector4 look; Color tint;
            switch (falling)
            {
                case Falls.Snow: look = new Vector4(1.5f, 0.018f, 0.036f, 0.5f); tint = new Color(1f, 1f, 1f, 0.85f); break;
                case Falls.Dust: look = still ? new Vector4(0.6f, 0.008f, 0.26f, 0.9f) : new Vector4(0.6f, 0.01f, 0.34f, 0.9f); tint = new Color(0.87f, 0.7f, 0.46f, still ? 0.3f : 0.42f); break;
                case Falls.Ash: look = new Vector4(0.9f, 0.018f, 0.04f, 0.8f); tint = new Color(0.32f, 0.3f, 0.3f, 0.8f); break;
                case Falls.Motes: look = new Vector4(-0.25f, 0.015f, 0.03f, 1.2f); tint = new Color(0.75f, 0.95f, 1f, 0.9f); break; // they drift the wrong way
                default: look = new Vector4(11f, 0.006f, 0.34f, 0f); tint = new Color(0.82f, 0.88f, 0.94f, 0.42f); break;
            }
            // A violent one has to read as one in a still picture. Never its speed: the streaks' places are worked out from it, and would jump.
            if (falling == Falls.Rain) { look.y = Mathf.Lerp(look.y, 0.0075f, Hard); look.z = Mathf.Lerp(look.z, 0.62f, Hard); tint.a = Mathf.Lerp(tint.a, 0.72f, Hard); }
            else if (falling == Falls.Dust) { look.z = Mathf.Lerp(look.z, 0.42f, Hard); tint.a = Mathf.Lerp(tint.a, 0.52f, Hard); }
            if (old) { if (falling == Falls.Rain) { look = new Vector4(11f, 0.011f, 0.55f, 0f); tint.a = 0.34f; } else if (falling == Falls.Dust) { look.y = still ? 0.012f : 0.016f; look.z = still ? 0.4f : 0.55f; } } // to compare
            fall.SetVector(LookId, look); fall.SetColor(TintId, tint);
        }

        void Wetten(float wet)
        {
            shownWet = wet; Shader.SetGlobalFloat(WetId, wet);
            foreach (var w in wettable) { if (w.material == null) continue; var c = w.dry * Mathf.Lerp(1f, 0.7f, wet); c.a = w.dry.a; w.material.SetColor(BaseId, c); w.material.SetFloat(SmoothId, Mathf.Lerp(w.smooth, Mathf.Max(w.smooth, 1f), wet)); }
        }

        // ------------------------------------------------------------------ shelter

        static int Cell(int x, int z) { return (z & Cells - 1) * Cells + (x & Cells - 1); }

        /// <summary>How high what was hit is; but nobody is a roof: past them, what they stand on.</summary>
        static float Roof(RaycastHit hit)
        {
            for (int i = 0; i < 2 && (hit.collider is CharacterController || hit.collider is CapsuleCollider && hit.collider.bounds.size.y < 2.3f && hit.collider.name != "Trunk"); i++) { RaycastHit under; if (!Physics.Raycast(hit.point + Vector3.down * 0.02f, Vector3.down, out under, Up * 2f, Overhead, QueryTriggerInteraction.Ignore)) return -1000f; hit = under; }
            return hit.point.y;
        }
        /// <summary>For the checks: how high the map of what is overhead has it there.</summary>
        public float OverheadAt(Vector3 at) { return high == null ? -1000f : high[Cell(Mathf.FloorToInt(at.x), Mathf.FloorToInt(at.z))]; }

        /// <summary>A few more cells of the map of what is overhead, all of it again about every three quarters of a second.</summary>
        void Survey(Vector3 eye, int rays)
        {
            int ex = Mathf.FloorToInt(eye.x), ez = Mathf.FloorToInt(eye.z); bool first = high == null, whole = first || (eye - surveyed).sqrMagnitude > 400f; surveyed = eye; // after a jump nothing of the old map holds
            if (first)
            {
                high = new float[Cells * Cells]; ceiling = new Texture2D(Cells, Cells, TextureFormat.RFloat, false, true) { filterMode = FilterMode.Point, wrapMode = TextureWrapMode.Repeat, name = "Ceiling" };
                Shader.SetGlobalTexture(CeilId, ceiling);
            }
            for (int n = whole ? Cells * Cells : rays; n > 0; n--)
            {
                next = (next + 1) % (Cells * Cells); int cx = next % Cells, cz = next / Cells;
                int x = ex - Cells / 2 + (cx - (ex - Cells / 2) & Cells - 1), z = ez - Cells / 2 + (cz - (ez - Cells / 2) & Cells - 1);
                RaycastHit hit; high[next] = Physics.Raycast(new Vector3(x + 0.5f, eye.y + Up, z + 0.5f), Vector3.down, out hit, Up * 2f, Overhead, QueryTriggerInteraction.Ignore) ? Roof(hit) : -1000f;
            }
            ceiling.SetPixelData(high, 0); ceiling.Apply(false);
        }

        // ------------------------------------------------------------------ the mesh and the sound

        /// <summary>Quads whose corners the shader places: where in its box each falls (position), which corner and whether it is a splash (uv), and a number of its own (uv2).</summary>
        static Mesh Build(int count)
        {
            var rnd = new System.Random(7); var at = new Vector3[count * 4]; var uv = new Vector3[count * 4]; var tri = new int[count * 6];
            for (int i = 0; i < count; i++)
            {
                var p = new Vector3((float)rnd.NextDouble(), (float)rnd.NextDouble(), (float)rnd.NextDouble()); float kind = i % 4 == 0 ? 1f : 0f;
                for (int c = 0; c < 4; c++) { at[i * 4 + c] = p; uv[i * 4 + c] = new Vector3(c & 1, c >> 1, kind); }
                int v = i * 4, t = i * 6; tri[t] = v; tri[t + 1] = v + 2; tri[t + 2] = v + 1; tri[t + 3] = v + 1; tri[t + 4] = v + 2; tri[t + 5] = v + 3;
            }
            var m = new Mesh { name = "Fall", indexFormat = UnityEngine.Rendering.IndexFormat.UInt32 }; m.SetVertices(at); m.SetUVs(0, uv); m.SetTriangles(tri, 0); m.bounds = new Bounds(Vector3.zero, Vector3.one * 1e5f); m.UploadMeshData(true); return m;
        }
    }
}
