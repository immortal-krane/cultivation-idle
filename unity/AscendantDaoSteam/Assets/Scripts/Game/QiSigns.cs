// What cultivation looks like from outside (Shaders/Qi.shader): when the engine says qi is being gathered and they stand
// still, a few motes come in to them; when a breakthrough is tried the air rushes in, and if it held, a ring runs out over
// the ground. How the motes come is the ground's: up out of hot rock, down with the snow, low over the dead lands' earth; and what they are: embers over hot rock, flakes of frost on the snow, threads
// that wave over the dead lands, rings that open among them by water (-samemotes: small round lights everywhere, as before). Signs only: the engine decides everything, and nothing here changes what is earned.
using UnityEngine;

namespace AscendantDao.Game
{
    [DefaultExecutionOrder(90)]
    public sealed class QiSigns : MonoBehaviour
    {
        public Material qi;
        const int Motes = 150;
        const float Rush = 1.6f, Ring = 1.5f; // seconds
        static readonly int Id = Shader.PropertyToID("_Qi");
        Walker walker; SaveKeeper keeper; Mesh mesh; MaterialPropertyBlock block;
        float still, many, tried = -1f; bool held, rang; int circle = -1;

        /// <summary>How still they have been, and how many motes there are now (for the checks).</summary>
        public float Showing { get { return many; } }

        /// <summary>One way of coming: its colour, how fast; how high over the body's middle (0.9 m up) they set out, over how much height, how far out, how much they turn.</summary>
        struct Way { public string ground; public Vector4 tint, from, shape; public float pace; /* the colour where they have a shape, for then they cover what lies behind and need not outshine it; none: the same */ public Vector4 own; public Way(string ground, float r, float g, float b, float pace, float low, float tall, float wide, float spin) { this.ground = ground; this.pace = pace; own = shape = Vector4.zero; tint = new Vector4(r, g, b, 1f); from = new Vector4(low, tall, wide, spin); } }
        static readonly Way[] Ways =
        {
            new Way("", 0f, 0f, 0f, 1f, 0f, 0f, 1f, 1f) { tint = Vector4.zero },
            new Way("fire", 1.9f, 0.8f, 0.3f, 1.15f, -0.85f, 0.15f, 0.8f, 0.45f) { shape = new Vector4(1f, 1.9f, 0.55f, 0f) },    // sparks, straight up out of the ground
            new Way("snow", 1.2f, 1.45f, 1.75f, 0.8f, 1.2f, 1.4f, 1.1f, 0.7f) { shape = new Vector4(2f, 2.3f, 0.85f, 0f), own = new Vector4(0.12f, 0.3f, 0.7f, 1f) },       // down, as flakes come
            new Way("spirits", 0.85f, 0.95f, 1.3f, 0.6f, -0.8f, 0.25f, 1.9f, 0.25f) { shape = new Vector4(3f, 1.7f, 0.5f, 0f), own = new Vector4(0.72f, 0.82f, 1.3f, 1f) }, // slowly, from far, along the ground
            new Way("water", 0.55f, 1.3f, 1.7f, 0.9f, -0.85f, 0.5f, 1.2f, 1.6f) { shape = new Vector4(4f, 1.5f, 0.5f, 0f), own = new Vector4(0.3f, 0.85f, 1.15f, 1f) },     // low, in rings
            new Way("height", 1.15f, 1.5f, 1.4f, 1.35f, -0.2f, 1.2f, 2.2f, 2f),      // blown round them in wide turns
            new Way("stone", 1.3f, 1.2f, 0.85f, 0.65f, 1.4f, 0.8f, 0.6f, 0.3f),      // sinking out of the dark overhead
        };
        static readonly int Tint = Shader.PropertyToID("_QiTint"), From = Shader.PropertyToID("_QiFrom"), Shape = Shader.PropertyToID("_QiShape");
        static readonly bool Plain = Route.Flag("-plainqi"); // as it was before, to compare
        static readonly bool Same = Route.Flag("-samemotes");
        static readonly bool Lava = Route.Flag("-lavaonly"); // embers only within 18 m of open lava, as in World-e4
        int way;
        /// <summary>For the checks: what the motes are here: 0 round lights, 1 embers, 2 flakes, 3 wisps, 4 rings.</summary>
        public int Shown { get { return Same ? 0 : (int)Ways[way].shape.x; } }
        /// <summary>With the calm setting the embers do not flicker, the flakes hardly turn and the wisps hardly wave (-livelyqi: as without it).</summary>
        public bool Calm { get { return Settings.CalmCamera && !Lively; } }
        static readonly bool Lively = Route.Flag("-livelyqi");
        /// <summary>For the pictures: as if qi were gathered wherever they stand still.</summary>
        [System.NonSerialized] public bool Always;
        static readonly bool Old = Route.Flag("-oldmotes"); // as many as before, to compare

        /// <summary>What ground a place is, by what is there: "fire", "snow", "spirits", "water", "height", "stone", or "" for any other.</summary>
        public static string Ground(Vector3 p) { return Ways[WayAt(p)].ground; }

        static int WayAt(Vector3 p)
        {
            string land = TileStreamer.HereId; bool below = Underground.Now != null, wet = false; if (below) return land == "emberWastes" ? 1 : 6;
            for (int i = 0; i < 16; i++)
            {
                float a = i * Mathf.PI / 4f, r = i < 8 ? 7f : 18f; bool hot; var q = new Vector3(p.x + Mathf.Sin(a) * r, p.y, p.z + Mathf.Cos(a) * r); float at = Waters.Over(q, out hot); if (Mathf.Abs(at - p.y) > (hot ? 12f : 4f)) continue;
                if (hot) return 1; if (i < 8) wet = true;
            }
            if (LandColours.Snowy(p)) return 2; if (land == "fallenBattlefield" || land == "soulValley" || land == "ghostlightFens") return 3; if (wet) return 4;
            if (land == "emberWastes" && !Lava) return 1; // the whole country lies over fire, as its caves do: no seat of it is within 250 m of open lava
            var world = TileStreamer.World; if (world == null) return 0; float round = 0f; for (int i = 0; i < 8; i++) { float a = i * Mathf.PI / 4f; round += world.CoarseHeight(p.x + Mathf.Sin(a) * 90f, p.z + Mathf.Cos(a) * 90f) / 8f; }
            return p.y - round > 15f ? 5 : 0; // over the ground 90 m round it: a knoll of the Foothills has 16 to 19
        }

        void Start() { walker = GetComponent<Walker>(); keeper = FindAnyObjectByType<SaveKeeper>(); block = new MaterialPropertyBlock(); }

        /// <summary>A breakthrough was just tried.</summary>
        public void Tried(bool success) { SoundBook.Play("act.breakthrough"); if (many < 0.01f) Look(); tried = 0f; held = success; rang = false; Marks.Fade(circle, 0.5f); circle = Marks.Circle(transform.position, 5.2f); }

        /// <summary>Only while there is nothing to see: a mote does not change its way in the air.</summary>
        void Look() { way = Plain ? 0 : WayAt(transform.position); if (way == 2 && !FlakesIn && Roofed) way = 0; }
        /// <summary>Flakes in a room look as if it snowed in: under a roof the snow's ground has the round lights (-flakesindoors: as before).</summary>
        bool Roofed { get { if (rig == null) rig = FindAnyObjectByType<Rig>(); return rig != null && rig.follow != null && rig.follow.indoors; } }
        Rig rig; static readonly bool FlakesIn = Route.Flag("-flakesindoors");

        void LateUpdate()
        {
            if (qi == null || walker == null) return; float dt = Time.deltaTime;
            still = walker.Speed > 0.3f || walker.Flying || walker.riding != null || walker.Drawn ? 0f : still + dt;
            bool sits = Always || Rest.Seated || Old; var v = keeper != null && keeper.Living ? keeper.Engine.View : null; var g = v != null ? v["cultivating"] : null;
            float want = still > 2.5f && (Always || g != null && g.Bool) ? sits ? 0.3f : 0.1f : 0f, ring = -1f, bright = sits ? 1f : 0.5f; // to one who only stands, a few and faint: more reads as dust on the picture
            if (tried >= 0f)
            {
                tried += dt; float t = tried / Rush;
                if (t < 1f) { want = 1f; bright = 1f + 0.6f * t; many = Mathf.Max(many, t); }
                else if (held && t < 1f + Ring / Rush) { ring = (tried - Rush) / Ring; want = 0.5f; bright = 1.6f - 0.6f * ring; if (!rang) { rang = true; Marks.Fade(circle, 12f); // it held: the circle stays a while, going out slowly
                        if (!SoundBook.Play("act.breakthrough.hold") && Soundscape.Here != null) Soundscape.Here.Play("heavy", 0.35f, 0.6f); } }
                else { if (!held) { SoundBook.Play("act.breakthrough.fail"); many *= 0.2f; Marks.Fade(circle, 0.7f); Marks.Scorch(transform.position, 1.6f); } tried = -1f; } // it did not hold: the air lets go
            }
            if (many <= 0f && want > 0f) Look();
            many = Mathf.MoveTowards(many, want, dt * (tried >= 0f ? 1.5f : 0.25f));
            if (many <= 0.002f && ring < 0f) return;
            if (mesh == null) mesh = Build();
            block.SetVector(Id, new Vector4(many, Ways[way].pace, ring, bright)); bool shaped = Shown > 0; var shape = shaped ? Ways[way].shape : Vector4.zero; if (shaped && Calm) shape.w = 1f; block.SetVector(Shape, shape); block.SetVector(Tint, shaped && Ways[way].own.w > 0f ? Ways[way].own : Ways[way].tint); block.SetVector(From, Ways[way].from);
            Graphics.DrawMesh(mesh, Matrix4x4.Translate(transform.position + Vector3.up * 0.9f), qi, gameObject.layer, null, 0, block, false, false);
        }

        void OnDestroy() { if (mesh != null) Destroy(mesh); }

        static Mesh Build()
        {
            var rnd = new System.Random(19); int n = Motes + 1; var at = new Vector3[n * 4]; var uv = new Vector3[n * 4]; var tri = new int[n * 6];
            for (int i = 0; i < n; i++)
            {
                var p = new Vector3((float)rnd.NextDouble(), (float)rnd.NextDouble(), (float)rnd.NextDouble());
                for (int c = 0; c < 4; c++) { at[i * 4 + c] = p; uv[i * 4 + c] = new Vector3(c & 1, c >> 1, i == Motes ? 1f : 0f); }
                int v = i * 4, t = i * 6; tri[t] = v; tri[t + 1] = v + 2; tri[t + 2] = v + 1; tri[t + 3] = v + 1; tri[t + 4] = v + 2; tri[t + 5] = v + 3;
            }
            var m = new Mesh { name = "Qi" }; m.SetVertices(at); m.SetUVs(0, uv); m.SetTriangles(tri, 0); m.bounds = new Bounds(Vector3.zero, Vector3.one * 20f); m.UploadMeshData(true); return m;
        }
    }
}
