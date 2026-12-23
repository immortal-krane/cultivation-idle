// The small life of a meadow: butterflies on a fair day, fireflies after dusk, by the website's own rule for where and when
// (src/world3d/life.ts). None in the burnt, dead, high and frozen lands, none in rain or snow, none under the ground.
//
// Each has its place over grass round whoever walks there, found by a ray now and then; the graphics card does the rest
// (Resources/SmallLife.shader). They cannot be caught or hunted, nothing is asked, given or saved, and it starts itself.
using System;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class SmallLife : MonoBehaviour
    {
        /// <summary>One kind of them: `near` and `far` are how far off they take their places, by `gone` they are not seen.</summary>
        sealed class Kind
        {
            public string name; public bool wings; public int most; public float size, near, far, gone, level; public Vector4[] tints;
            public readonly Vector4[] seats = new Vector4[Room], leans = new Vector4[Room]; public readonly bool[] taken = new bool[Room]; public Mesh mesh; public MaterialPropertyBlock block; public int shown;
        }

        const int Room = 64; public const float Round = 1.6f; /* how far each strays from its place, along x and along z */ const float Fast = 12f; // at a gallop or in the air nobody looks for them
        static readonly string[] Barren = { "emberWastes", "fallenBattlefield", "soulValley", "frostpeak", "mirageSands", "cloudpiercer" };
        static readonly int SeatsId = Shader.PropertyToID("_Seats"), LeansId = Shader.PropertyToID("_Leans"), YouId = Shader.PropertyToID("_You"), SortId = Shader.PropertyToID("_Sort"), TintsId = Shader.PropertyToID("_Tints");

        // Wing: the website's outline, out from the body and round.
        static readonly float[] Wing = { 0f, 0.1f, 0.3f, 0.46f, 0.66f, 0.66f, 0.94f, 0.62f, 1f, 0.42f, 0.86f, 0.14f, 0.62f, 0f, 0.7f, -0.2f, 0.62f, -0.46f, 0.4f, -0.56f, 0.18f, -0.4f, 0f, -0.1f };

        Kind flies, wings; Material paint; Walker walker; float next, look; Vector3 was; float pace;

        public static SmallLife Here { get; private set; }
        /// <summary>For the checks: how many are to be seen, where one has its place, and a way to have none.</summary>
        public int Fireflies { get { return flies != null ? flies.shown : 0; } }
        public int Butterflies { get { return wings != null ? wings.shown : 0; } }
        public bool Drawn { get { return paint != null && paint.shader != null && paint.shader.isSupported && paint.shader.name == "AscendantDao/SmallLife"; } }
        public bool Place(bool butterfly, int i, out Vector3 at, out Vector2 lean) { var k = butterfly ? wings : flies; at = k != null ? (Vector3)k.seats[i] : Vector3.zero; lean = k != null ? (Vector2)k.leans[i] : Vector2.zero; return k != null && k.seats[i].w > 0.5f; }
        [NonSerialized] public bool none;

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        static void Boot()
        {
            if (Application.isBatchMode || Here != null) return;
            var go = new GameObject("Small life"); DontDestroyOnLoad(go); Here = go.AddComponent<SmallLife>();
        }

        void OnDestroy() { if (Here == this) Here = null; if (paint != null) Destroy(paint); if (flies != null) Destroy(flies.mesh); if (wings != null) Destroy(wings.mesh); }

        public static bool Lives(string land) { return !string.IsNullOrEmpty(land) && Array.IndexOf(Barren, land) < 0; }

        void Make()
        {
            paint = new Material(Resources.Load<Shader>("SmallLife")) { name = "Small life" };
            flies = new Kind { name = "Fireflies", most = 60, size = 0.09f, near = 5f, far = 26f, gone = 30f, tints = Tints("#e8ff8a", "#c8f070", "#e8ff8a", "#c8f070") };
            wings = new Kind { name = "Butterflies", wings = true, most = 14, size = 0.075f, near = 3.5f, far = 15f, gone = 19f, tints = Tints("#f4f0e0", "#f2d36b", "#8fc4f0", "#e8a0c8") };
            Shape(flies); Shape(wings);
        }

        static Vector4[] Tints(params string[] hex) { return Array.ConvertAll(hex, h => { Color c; ColorUtility.TryParseHtmlString(h, out c); return (Vector4)c.linear; }); }

        static void Shape(Kind k)
        {
            int points = Wing.Length / 2, each = k.wings ? 2 * (points + 1) : 4, tris = k.wings ? 2 * points * 3 : 6; var rnd = new System.Random(k.wings ? 5 : 7);
            var at = new Vector3[Room * each]; var which = new Vector2[at.Length]; var more = new Vector2[at.Length]; var tri = new int[Room * tris]; int v = 0, t = 0;
            for (int i = 0; i < Room; i++)
            {
                var me = new Vector2(i, (float)rnd.NextDouble()); int first = v;
                if (!k.wings)
                {
                    for (int c = 0; c < 4; c++) { which[v] = me; more[v++] = new Vector2((c & 1) * 2 - 1, (c >> 1) * 2 - 1); }
                    tri[t++] = first; tri[t++] = first + 2; tri[t++] = first + 1; tri[t++] = first + 1; tri[t++] = first + 2; tri[t++] = first + 3; continue;
                }
                for (int side = -1; side <= 1; side += 2)
                {
                    int mid = v; at[v] = new Vector3(0.5f, 0f, 0.12f); which[v] = me; more[v++] = new Vector2(side, 1f); // bright in the middle, dark at the rim and the body
                    for (int p = 0; p < points; p++) { at[v] = new Vector3(Wing[p * 2], 0f, Wing[p * 2 + 1]); which[v] = me; more[v++] = new Vector2(side, Wing[p * 2] == 0f ? 0.03f : 0.12f); }
                    for (int p = 0; p < points; p++) { tri[t++] = mid; tri[t++] = mid + 1 + p; tri[t++] = mid + 1 + (p + 1) % points; }
                }
            }
            k.mesh = new Mesh { name = k.name }; k.mesh.SetVertices(at); k.mesh.SetUVs(0, which); k.mesh.SetUVs(1, more); k.mesh.SetTriangles(tri, 0); k.mesh.bounds = new Bounds(Vector3.zero, Vector3.one * 80f); k.mesh.UploadMeshData(true); k.block = new MaterialPropertyBlock();
        }

        /// <summary>How many of each belong here now, 0 to 1.</summary>
        void Judge(out float dusk, out float day)
        {
            dusk = day = 0f; var clock = DayClock.Now; var sky = Weather.Here;
            if (none || clock == null || Underground.Now != null || !Lives(TileStreamer.HereId)) return;
            if (sky != null && (sky.Falling > 0.05f && sky.Now.falls != Weather.Falls.Motes || sky.Now.falls == Weather.Falls.Rain || sky.Now.falls == Weather.Falls.Snow || sky.Wind > 0.6f)) return;
            float dark = DayClock.Evening(clock.hour); dusk = Mathf.Clamp01(dark * 1.8f - 0.6f); day = dark > 0f ? 0f : Mathf.Clamp01(Mathf.Min(clock.hour - 7f, 17f - clock.hour));
        }

        void Update()
        {
            if (Time.time >= look) { look = Time.time + 0.5f; float dusk, day; Judge(out dusk, out day); if (flies == null) { if (dusk <= 0f && day <= 0f) return; Make(); } flies.level = dusk; wings.level = day; }
            if (flies == null || flies.level <= 0f && flies.shown == 0 && wings.level <= 0f && wings.shown == 0) return;
            if (walker == null) { walker = FindAnyObjectByType<Walker>(); if (walker == null) return; }
            float dt = Time.deltaTime; if (dt <= 0f) dt = 0f; var you = walker.transform.position;
            if (dt > 0f) { pace = Mathf.Lerp(pace, Mathf.Min((you - was).magnitude / dt, 60f), 1f - Mathf.Exp(-4f * dt)); was = you; }
            if (Time.time >= next && pace < Fast && !walker.Flying) { next = Time.time + 0.05f; if (!Seek(flies, you)) Seek(wings, you); }
            Tick(flies, you, dt); Tick(wings, you, dt);
        }

        void Tick(Kind k, Vector3 you, float dt)
        {
            int most = Wanted(k); k.shown = 0;
            for (int i = 0; i < Room; i++)
            {
                if (!k.taken[i]) continue; var s = k.seats[i]; float dx = s.x - you.x, dz = s.z - you.z; bool stays = i < most && dx * dx + dz * dz < k.gone * k.gone;
                s.w = Mathf.MoveTowards(s.w, stays ? 1f : 0f, dt * 0.6f); k.seats[i] = s; if (s.w <= 0f && !stays) k.taken[i] = false; else k.shown++;
            }
            if (k.shown == 0) return;
            k.block.SetVectorArray(SeatsId, k.seats); k.block.SetVectorArray(LeansId, k.leans); k.block.SetVectorArray(TintsId, k.tints); k.block.SetVector(YouId, new Vector4(you.x, you.y, you.z, Time.time)); k.block.SetVector(SortId, new Vector4(k.wings ? 1f : 0f, k.size, k.far * 0.8f, k.gone));
            Graphics.DrawMesh(k.mesh, Matrix4x4.Translate(you), paint, 0, null, 0, k.block, false, false);
        }

        static int Wanted(Kind k) { return Mathf.CeilToInt(k.level * k.most * (Settings.Preset == 0 ? 1f : 0.5f)); }

        /// <summary>One place looked at, for one that has none. False: this kind needs no place.</summary>
        static bool Seek(Kind k, Vector3 you)
        {
            int most = Wanted(k), i = 0; while (i < most && k.taken[i]) i++; if (i >= most) return false;
            float way = UnityEngine.Random.value * Mathf.PI * 2f, off = Mathf.Sqrt(Mathf.Lerp(k.near * k.near, k.far * k.far, UnityEngine.Random.value)); Vector3 at; Vector2 lean;
            if (Clear(new Vector3(you.x + Mathf.Cos(way) * off, you.y, you.z + Mathf.Sin(way) * off), out at, out lean)) { k.leans[i] = lean; k.seats[i] = new Vector4(at.x, at.y, at.z, 0f); k.taken[i] = true; }
            return true;
        }

        static readonly Vector3[] corners = new Vector3[4];

        /// <summary>A place with room round it: grass at its four corners too, on one even slope, and nothing standing between.</summary>
        public static bool Clear(Vector3 p, out Vector3 at, out Vector2 lean)
        {
            lean = Vector2.zero; Vector3 up; if (!Meadow(p, out at, out up)) return false; lean = new Vector2(-up.x / up.y, -up.z / up.y);
            for (int c = 0; c < 4; c++)
            {
                float x = (c & 1) == 0 ? -Round : Round, z = c < 2 ? -Round : Round, rise = x * lean.x + z * lean.y; Vector3 corner, its; if (!Meadow(new Vector3(p.x + x, p.y, p.z + z), out corner, out its) || Mathf.Abs(corner.y - at.y - rise) > 0.3f) return false;
                if (Between(at, corner)) return false; corners[c] = corner;
            }
            return !Between(corners[0], corners[1]) && !Between(corners[2], corners[3]) && !Between(corners[0], corners[2]) && !Between(corners[1], corners[3]); // and along its four sides
        }

        static bool Between(Vector3 a, Vector3 b) { return Physics.Linecast(a + Vector3.up * 0.8f, b + Vector3.up * 0.8f, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore); }

        /// <summary>Grass with nothing over it: the ground itself, not steep, not snowy, not under water, and not a road or a yard.</summary>
        static bool Meadow(Vector3 p, out Vector3 at, out Vector3 up)
        {
            at = p; up = Vector3.up; RaycastHit hit; if (!Physics.Raycast(p + Vector3.up * 16f, Vector3.down, out hit, 32f, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore)) return false;
            var ground = hit.collider as TerrainCollider; if (ground == null || hit.normal.y < 0.85f) return false; at = hit.point; up = hit.normal; bool hot; if (Waters.Over(at, out hot) > at.y - 0.05f || LandColours.Snowy(at)) return false;
            var data = ground.terrainData; var local = at - ground.transform.position; if (Mathf.Abs(data.GetInterpolatedHeight(local.x / data.size.x, local.z / data.size.z) - local.y) > 0.4f) return false; // a tree's own shape, not the ground
            int x = Mathf.Clamp((int)(local.x / data.size.x * data.alphamapWidth), 0, data.alphamapWidth - 1), z = Mathf.Clamp((int)(local.z / data.size.z * data.alphamapHeight), 0, data.alphamapHeight - 1);
            var mix = data.GetAlphamaps(x, z, 1, 1); return mix.GetLength(2) <= 2 || mix[0, 0, 0] + mix[0, 0, 1] >= 0.5f;
        }
    }
}
