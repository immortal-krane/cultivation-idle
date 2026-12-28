// Marks on the ground (Shaders/Marks.shader): the cultivator's and the beast's prints in snow, wet sand and dry sand, char
// where something burned, and the circle under a breakthrough. A fixed number, the oldest written over; one draw for all,
// and none when there is nothing to show. Looks only: the engine is asked nothing.
using System;
using UnityEngine;

namespace AscendantDao.Game
{
    [DefaultExecutionOrder(95)] // after the figure has been set on the ground
    public sealed class Marks : MonoBehaviour
    {
        /// <summary>For measuring (-try nomarks).</summary>
        public static bool Off;
        public static Marks Here { get; private set; }
        public Material ink;

        const int Most = 128, Prints = 96, Ground = FollowCamera.Solid & ~(1 << 2);
        const int Boot = 0, Paw = 1, Char = 2, Ring = 3, Wet = 4, Keel = 5;
        static readonly int AtId = Shader.PropertyToID("_MarkAt"), WayId = Shader.PropertyToID("_MarkWay"), UpId = Shader.PropertyToID("_MarkUp"), MoreId = Shader.PropertyToID("_MarkMore"), NowId = Shader.PropertyToID("_MarkNow");
        readonly Vector4[] at = new Vector4[Most], way = new Vector4[Most], up = new Vector4[Most], more = new Vector4[Most];
        readonly int[] turn = new int[Most]; // how often each place was used, so an old number cannot change a new mark
        int print, other; float lastEnd; bool changed;
        Mesh boxes;
        Walker walker;
        Figure worn;

        struct Sole { public Transform bone; public float low; public bool lifted; }
        readonly Sole[] soles = new Sole[2];
        Vector3 trod; float gone; bool near;

        static bool On { get { return !Off && Settings.Preset == 0; } }

        void OnEnable() { Here = this; walker = GetComponent<Walker>(); trod = transform.position; changed = true; }
        void OnDisable() { if (Here == this) Here = null; }
        void OnDestroy() { if (boxes != null) Destroy(boxes); }

        // ------------------------------------------------------------------ for whoever leaves a mark

        /// <summary>Something burned here: char about so many metres across, its last embers going out.</summary>
        public static int Scorch(Vector3 where, float across, float seconds = 90f) { return Here != null ? Here.Put(Char, where, across * 0.5f, 1f, seconds, Mathf.Min(20f, seconds * 0.4f)) : -1; }

        /// <summary>A circle of qi on the ground, drawn once round. It stays until it is let go (Fade), or two minutes.</summary>
        public static int Circle(Vector3 where, float across) { return Here != null ? Here.Put(Ring, where, across * 0.5f, 1f, 120f, 4f) : -1; }

        /// <summary>The wet print of a foot on stone or boards, or with `keel` the furrow a boat's keel left in the mud (`half` its half length). It dries over the last `fade` of its `seconds`. -1 where there is nothing to lie on.</summary>
        public static int Damp(Vector3 where, Vector3 forward, bool left, bool keel, float half, float strength, float seconds, float fade)
        {
            RaycastHit hit; if (Here == null || !On || !Physics.Raycast(where + Vector3.up * 0.6f, Vector3.down, out hit, 1.6f, Ground, QueryTriggerInteraction.Ignore) || hit.normal.y < 0.7f) return -1;
            return Here.Lay(Prints + Here.other++ % (Most - Prints), keel ? Keel : Wet, hit.point, hit.normal, forward, left ? -half : half, 1f, strength, seconds, fade);
        }

        /// <summary>The print of a beast's paw, left there before anybody came (CleverBeast.cs). -1 where there is nothing to lie on.</summary>
        public static int Track(Vector3 where, Vector3 forward, bool left, float half, float seconds)
        {
            RaycastHit hit; if (Here == null || !On || !Physics.Raycast(where + Vector3.up * 1.2f, Vector3.down, out hit, 2.6f, Ground, QueryTriggerInteraction.Ignore) || !(hit.collider is TerrainCollider)) return -1;
            return Here.Lay(Prints + Here.other++ % (Most - Prints), Paw, hit.point, hit.normal, forward, left ? -half : half, 1f, 1f, seconds, 20f);
        }

        /// <summary>Whether the mark with this number still lies there, not written over nor gone. For the checks too.</summary>
        public static bool Lies(int mark) { if (Here == null || mark < 0) return false; int i = mark % Most; return Here.turn[i] == mark / Most && Time.time - Here.way[i].w < Here.up[i].w; }

        /// <summary>The mark with this number goes, over so many seconds.</summary>
        public static void Fade(int mark, float over)
        {
            if (Here == null || mark < 0) return; int i = mark % Most; if (Here.turn[i] != mark / Most) return;
            float age = Time.time - Here.way[i].w; if (age >= Here.up[i].w) return;
            Here.up[i].w = age + over; Here.more[i].w = over; Here.changed = true;
        }

        // ------------------------------------------------------------------

        int Put(int kind, Vector3 where, float half, float strength, float seconds, float fade)
        {
            RaycastHit hit; if (!On || !Physics.Raycast(where + Vector3.up * 0.6f, Vector3.down, out hit, 3f, Ground, QueryTriggerInteraction.Ignore)) return -1;
            return Lay(Prints + other++ % (Most - Prints), kind, hit.point, hit.normal, transform.forward, half, 1f, strength, seconds, fade);
        }

        int Lay(int i, int kind, Vector3 where, Vector3 normal, Vector3 forward, float half, float soft, float strength, float seconds, float fade)
        {
            forward = Vector3.ProjectOnPlane(forward, normal); forward = forward.sqrMagnitude > 0.0001f ? forward.normalized : Vector3.ProjectOnPlane(Vector3.forward, normal).normalized;
            at[i] = new Vector4(where.x, where.y, where.z, half); way[i] = new Vector4(forward.x, forward.y, forward.z, Time.time);
            up[i] = new Vector4(normal.x, normal.y, normal.z, seconds); more[i] = new Vector4(kind, soft, strength, fade);
            lastEnd = Mathf.Max(lastEnd, Time.time + seconds); changed = true; turn[i]++; return turn[i] * Most + i;
        }

        void LateUpdate()
        {
            if (!On || ink == null || walker == null) return;
            if (walker.riding != null) Hooves(); else Steps();
            if (Time.time > lastEnd) return;
            if (boxes == null) boxes = Build();
            if (changed)
            {
                changed = false;
                Shader.SetGlobalVectorArray(AtId, at); Shader.SetGlobalVectorArray(WayId, way); Shader.SetGlobalVectorArray(UpId, up); Shader.SetGlobalVectorArray(MoreId, more);
            }
            Shader.SetGlobalFloat(NowId, Time.time);
            Graphics.RenderMesh(new RenderParams(ink) { worldBounds = new Bounds(transform.position, Vector3.one * 400f), shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off, receiveShadows = false }, boxes, 0, Matrix4x4.identity);
        }

        /// <summary>A print where a foot comes down: each foot is watched against the lowest it has lately been, whatever the figure and its gait.</summary>
        void Steps()
        {
            if (walker.figure != worn)
            {
                worn = walker.figure; if (worn == null) return;
                soles[0] = new Sole { bone = Figure.Find(worn.transform, "LeftFoot"), low = 0.1f }; soles[1] = new Sole { bone = Figure.Find(worn.transform, "RightFoot"), low = 0.1f };
            }
            if (worn == null || walker.Flying) return;
            float floor = transform.position.y + walker.GroundOffset; bool moving = walker.Speed > 0.3f;
            for (int f = 0; f < 2; f++)
            {
                var b = soles[f].bone; if (b == null) continue; float high = b.position.y - floor;
                soles[f].low = Mathf.Min(high, soles[f].low + 0.04f * Time.deltaTime);
                if (high > soles[f].low + 0.07f) soles[f].lifted = true;
                else if (soles[f].lifted && high < soles[f].low + 0.03f) { soles[f].lifted = false; if (moving) Tread(Boot, b.position + transform.forward * 0.07f, 0.165f, f == 0); }
            }
            trod = transform.position; gone = 0f;
        }

        /// <summary>The beast's: a near and a far paw in turn, as far apart as it strides.</summary>
        void Hooves()
        {
            var p = transform.position; var d = p - trod; d.y = 0f; float far = d.magnitude; trod = p; if (far > 6f) { gone = 0f; return; }
            gone += far; float stride = walker.Speed > 6f ? 1.1f : 0.7f; if (gone < stride) return; gone = 0f; near = !near; float side = near ? -0.26f : 0.26f;
            Tread(Paw, p + transform.right * side + transform.forward * 0.55f, 0.17f, near); Tread(Paw, p + transform.right * side * 0.9f - transform.forward * 0.5f, 0.16f, near);
        }

        void Tread(int kind, Vector3 where, float half, bool left)
        {
            RaycastHit hit; if (!Physics.Raycast(where + Vector3.up * 0.6f, Vector3.down, out hit, 1.6f, Ground, QueryTriggerInteraction.Ignore) || !(hit.collider is TerrainCollider)) return; // a floor or a bridge takes none
            float wet = Weather.Here != null ? Weather.Here.Wet : 0f;
            // Where it lies in snow the shader knows better: it reads the same snow the ground wears.
            Lay(print++ % Prints, kind, hit.point, hit.normal, transform.forward, left ? -half : half, Soft(hit, wet), 1f, Mathf.Lerp(60f, 30f, wet), 18f);
        }

        /// <summary>How well bare ground takes a print: sand by the sea, the deserts, and any earth after rain. The open dunes are painted with the grass's
        /// layer in the colour of sand, so there both shares go in one number under nought: bare earth's in hundredths, whole, and the dune's behind the point, which
        /// counts only where the land's colour is sand's (Shaders/Marks.shader).</summary>
        static float Soft(RaycastHit hit, float wet)
        {
            var land = hit.collider.GetComponent<Terrain>(); if (land == null) return 0f; var data = land.terrainData; if (data.alphamapLayers < 4) return 0f;
            int w = data.alphamapWidth, h = data.alphamapHeight; var o = hit.point - land.transform.position;
            var paint = data.GetAlphamaps(Mathf.Clamp((int)(o.x / data.size.x * w), 0, w - 1), Mathf.Clamp((int)(o.z / data.size.z * h), 0, h - 1), 1, 1);
            float shore = hit.point.y > 0.05f && hit.point.y < 1.9f ? 1f : 0f, dry = TileStreamer.HereId == "mirageSands" ? 0.8f : TileStreamer.HereId == "redDust" ? 0.5f : 0f;
            float bare = paint[0, 0, 3] * Mathf.Max(shore, Mathf.Max(dry, wet * 0.7f)), dune = dry > 0.7f ? dry * (paint[0, 0, 0] + paint[0, 0, 1]) : 0f;
            return dune > 0.01f ? -(Mathf.Floor(bare * 100f) + dune) : bare;
        }

        static Mesh Build()
        {
            var v = new Vector3[Most * 8]; var uv = new Vector2[Most * 8]; var tri = new int[Most * 36];
            int[] faces = { 0, 2, 1, 1, 2, 3, 4, 5, 6, 5, 7, 6, 0, 1, 4, 1, 5, 4, 2, 6, 3, 3, 6, 7, 0, 4, 2, 2, 4, 6, 1, 3, 5, 3, 7, 5 }; // wound to face out
            for (int i = 0; i < Most; i++)
            {
                for (int c = 0; c < 8; c++) { v[i * 8 + c] = new Vector3((c & 1) * 2 - 1, (c >> 1 & 1) * 2 - 1, (c >> 2) * 2 - 1); uv[i * 8 + c] = new Vector2(i, 0); }
                for (int t = 0; t < 36; t++) tri[i * 36 + t] = i * 8 + faces[t];
            }
            var m = new Mesh { name = "Marks" }; m.SetVertices(v); m.SetUVs(0, uv); m.SetTriangles(tri, 0); m.bounds = new Bounds(Vector3.zero, Vector3.one * 400f); m.UploadMeshData(true); return m;
        }
    }
}
