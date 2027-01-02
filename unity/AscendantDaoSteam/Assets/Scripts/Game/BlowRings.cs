// The warning before a beast's blow: a faint ring on the ground, as far from its side as the blow will land, that fills from
// the beast outward and is full when the blow comes down; and a growl as it draws back. Stand outside the ring, or step aside
// as it fills. A blow that goes along a line (HerdWays.cs) is told by a long shape on that line instead, which fills from its
// middle to its two sides: step out to one of them. It tells what Herd.cs has already begun, by the same clock and the same measure, and changes neither.
//
// It is told by shape, not by colour: a pale line between two dark ones, seen on snow and at night alike, and a second such
// line that travels out to meet it. The ring is laid over the ground as it lies, slopes and shallow water too.
using System;
using System.Collections.Generic;
using UnityEngine;

namespace AscendantDao.Game
{
    [DefaultExecutionOrder(85)] // after the herd has moved (Hunts, -54)
    public sealed class BlowRings : MonoBehaviour
    {
        public static BlowRings Here { get; private set; }

        /// <summary>Points round the ring, and rows of them from the beast's side out to its edge.</summary>
        const int Round = 56, Rows = 5;
        const float Margin = 0.26f, Lift = 0.05f, Fades = 0.18f;
        static readonly int BlowId = Shader.PropertyToID("_Blow");

        sealed class Ring { public Quarry of; public Mesh mesh; public Vector3 at; public AudioSource voice; public float part, reach, side, shown, loud; public bool up; public Func<float> told; }
        readonly List<Ring> rings = new List<Ring>();
        readonly Vector3[] points = new Vector3[Round * Rows]; readonly Vector2[] across = new Vector2[Round * Rows];
        readonly RaycastHit[] hits = new RaycastHit[8];
        static int[] faces;
        Material ink; MaterialPropertyBlock block; AudioClip growl;

        void Awake()
        {
            Here = this; block = new MaterialPropertyBlock(); var shader = Resources.Load<Shader>("BlowRing");
            if (shader == null) { Debug.LogError("[Hunts] the blow ring's shader is not in this build"); enabled = false; return; }
            ink = new Material(shader) { name = "Blow ring" }; ink.SetColor("_Pale", Paper.Pale); ink.SetColor("_Ink", Paper.Ink); ink.SetFloat("_OldRing", Route.Flag("-oldring") ? 1f : 0f);
        }

        void OnDestroy()
        {
            if (Here == this) Here = null; if (ink != null) Destroy(ink); if (growl != null) Destroy(growl);
            foreach (var r in rings) { if (r.mesh != null) Destroy(r.mesh); if (r.voice != null) Destroy(r.voice.gameObject); }
        }

        /// <summary>Whether a beast's blow is being told now, how far along it is (0 to 1) and how far from its side it is told to land. For the checks.</summary>
        public bool Showing(Quarry q, out float part, out float reach)
        {
            foreach (var r in rings) if (r.up && r.of == q) { part = r.part; reach = r.reach; return true; }
            part = reach = 0f; return false;
        }

        void LateUpdate()
        {
            var herd = Hunts.Here != null ? Hunts.Here.Herd : null; float dt = Time.deltaTime;
            if (herd != null) foreach (var q in herd.all) if (q.mode == Quarry.Mode.Wind && q.beast != null && !Known(q)) Begin(q, herd);
            foreach (var r in rings)
            {
                if (!r.up && r.shown <= 0f) continue;
                if (r.told != null) { float at = r.up ? r.told() : -1f; if (at < 0f) r.up = false; else r.part = Mathf.Clamp01(at); }
                else r.up = r.up && herd != null && r.of.beast != null && (r.of.mode == Quarry.Mode.Wind || r.of.runs);
                if (r.told != null) { }
                else if (r.up) r.part = r.of.runs ? 1f : Mathf.Clamp01(1f - r.of.timer / Mathf.Max(0.01f, r.of.winds)); // its own clock, which waits while a page is open
                else if (r.of != null && r.of.mode == Quarry.Mode.Recover && r.part > 0.8f) r.part = 1f; // the blow fell; one cut short goes out as it stood
                r.shown = Mathf.MoveTowards(r.shown, r.up ? 1f : 0f, dt / (r.up ? 0.07f : Fades)); r.voice.volume = r.loud * r.shown;
                if (r.shown <= 0f) { r.of = null; r.told = null; r.voice.Stop(); continue; }
                block.SetVector(BlowId, new Vector4(Mathf.Lerp(r.side, r.side + r.reach, r.part), r.shown, r.side, 0f));
                Graphics.DrawMesh(r.mesh, Matrix4x4.Translate(r.at), ink, 0, null, 0, block, false, false);
            }
        }

        bool Known(Quarry q) { foreach (var r in rings) if (r.up && r.of == q) return true; return false; }

        /// <summary>The same warning for what is no beast's blow (CraterVents.cs): a ring round that place which fills from its middle as `told` goes from 0 to 1, and goes out when that is less than 0.</summary>
        internal void Tell(Vector3 at, float reach, Func<float> told)
        {
            if (!enabled || ink == null) return; var r = Free(); r.of = null; r.told = told; r.up = true; r.shown = 0.01f; r.part = 0f; r.loud = 0f; r.reach = reach; r.side = 0f; r.at = at; Lay(r, Vector3.forward, 0f);
        }

        Ring Free()
        {
            Ring r = null; foreach (var o in rings) if (!o.up && o.shown <= 0f) { r = o; break; }
            if (r == null)
            {
                r = new Ring { mesh = new Mesh { name = "Blow ring" } }; r.mesh.MarkDynamic(); var go = new GameObject("Growl"); go.transform.SetParent(transform, false); r.voice = go.AddComponent<AudioSource>();
                r.voice.playOnAwake = false; r.voice.spatialBlend = 1f; r.voice.dopplerLevel = 0f; r.voice.rolloffMode = AudioRolloffMode.Linear; r.voice.minDistance = 4f; r.voice.maxDistance = 45f; rings.Add(r);
            }
            return r;
        }

        void Begin(Quarry q, Herd herd)
        {
            var r = Free();
            r.of = q; r.up = true; r.shown = 0.01f; r.part = 0f; r.reach = q.lane ? q.laneHalf : q.lands; r.side = q.lane ? 0f : q.beast.half; r.at = q.lane ? q.laneFrom + q.laneWay * (q.laneLong * 0.5f) : q.At; r.at.y = q.At.y;
            var along = q.lane ? q.laneWay : q.beast.transform.forward; along.y = 0f; along.Normalize(); Lay(r, along, q.lane ? Mathf.Max(0f, q.laneLong * 0.5f - q.laneHalf) : Mathf.Max(0f, q.beast.deep * 0.5f - q.beast.half)); Growl(r, q.beast);
        }

        /// <summary>The ring for where it stands and which way it faces: it does neither step nor turn while it draws back. Round its whole length, as Quarry.Edge measures.</summary>
        void Lay(Ring r, Vector3 along, float spine)
        {
            var right = new Vector3(along.z, 0f, -along.x);
            float edge = r.side + r.reach, half = Mathf.PI * edge, straight = spine * 2f, whole = (half + straight) * 2f, lowest = 0f, highest = 0f;
            for (int i = 0; i < Round; i++)
            {
                float l = whole * i / Round; bool behind = l >= half + straight; if (behind) l -= half + straight; // the second half is the first, turned about
                float turn = l < half ? l / edge - Mathf.PI * 0.5f : Mathf.PI * 0.5f, on = l < half ? spine : spine - (l - half);
                var way = along * Mathf.Cos(turn) + right * Mathf.Sin(turn); var from = along * on; if (behind) { way = -way; from = -from; }
                for (int k = 0; k < Rows; k++)
                {
                    float out_ = Mathf.Lerp(r.side * 0.5f, edge + Margin, k / (float)(Rows - 1)); var p = from + way * out_; p.y = Ground(r.at + p) - r.at.y + Lift;
                    points[i * Rows + k] = p; across[i * Rows + k] = new Vector2(out_, edge); lowest = Mathf.Min(lowest, p.y); highest = Mathf.Max(highest, p.y);
                }
            }
            if (faces == null) faces = Faces();
            r.mesh.Clear(); r.mesh.SetVertices(points); r.mesh.SetUVs(0, across); r.mesh.SetTriangles(faces, 0, false);
            float wide = (edge + spine + Margin) * 2f; r.mesh.bounds = new Bounds(new Vector3(0f, (lowest + highest) * 0.5f, 0f), new Vector3(wide, highest - lowest + 1f, wide));
        }

        static int[] Faces()
        {
            var t = new int[Round * (Rows - 1) * 6]; int n = 0;
            for (int i = 0; i < Round; i++) for (int k = 0; k < Rows - 1; k++)
            { int a = i * Rows + k, b = (i + 1) % Round * Rows + k; t[n++] = a; t[n++] = a + 1; t[n++] = b; t[n++] = b; t[n++] = a + 1; t[n++] = b + 1; }
            return t;
        }

        /// <summary>What one would stand on there: the ground, or planks and steps little above it, or the water over it. Never a roof or a crown.</summary>
        float Ground(Vector3 p)
        {
            int n = Physics.RaycastNonAlloc(p + Vector3.up * 7f, Vector3.down, hits, 16f, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore); float earth = float.NaN;
            for (int i = 0; i < n; i++) if (hits[i].collider is TerrainCollider) earth = hits[i].point.y;
            float y = float.IsNaN(earth) ? p.y : earth;
            for (int i = 0; i < n; i++) if (hits[i].point.y > y && hits[i].point.y < (float.IsNaN(earth) ? p.y : earth) + 0.9f) y = hits[i].point.y;
            return Mathf.Max(y, Waters.Over(new Vector3(p.x, y, p.z), out _));
        }

        // ------------------------------------------------------------ the growl

        /// <summary>Lower and louder the heavier it is. One of the walking dead or a robber draws back an arm, and is heard to do that.</summary>
        void Growl(Ring r, Beast b)
        {
            r.loud = 0f; r.voice.Stop();
            if (b.way == Beast.Way.Keeps) { if (Soundscape.Here != null) Soundscape.Here.Play("cloth", 0.45f, 0.7f); return; }
            if (growl == null) growl = Throat(); r.voice.transform.position = r.at + Vector3.up * b.tall * 0.7f; r.voice.clip = growl;
            r.voice.pitch = Mathf.Clamp(1.2f / b.Weight, 0.5f, 1.5f) * UnityEngine.Random.Range(0.94f, 1.06f); r.loud = Mathf.Lerp(0.3f, 0.6f, Mathf.InverseLerp(0.8f, 2.2f, b.Weight)); r.voice.volume = 0f; r.voice.Play();
        }

        /// <summary>A growl made by code, about three fifths of a second: a low throat note, broken some thirty times a second, with breath over it.</summary>
        static AudioClip Throat()
        {
            const int Rate = 32000; var d = new float[(int)(Rate * 0.62f)]; var rnd = new System.Random(29); double turn = 0; float breath = 0f, low = 0f, top = 0.0001f, shake = 0f;
            for (int i = 0; i < d.Length; i++)
            {
                float t = i / (float)d.Length, s = i / (float)Rate; if (i % 160 == 0) shake = (float)rnd.NextDouble() * 2f - 1f;
                turn += (86f + 16f * Mathf.Sin(t * Mathf.PI) + 5f * shake) / Rate; float saw = (float)(turn - Math.Floor(turn)) * 2f - 1f, noise = (float)rnd.NextDouble() * 2f - 1f;
                breath += 0.16f * (noise - breath); low += 0.2f * (saw + breath * 0.9f - low); float catches = 0.55f + 0.45f * Mathf.Sin(s * Mathf.PI * 2f * 31f + shake * 0.4f);
                d[i] = low * catches * Mathf.SmoothStep(0f, 1f, t / 0.14f) * Mathf.SmoothStep(0f, 1f, (1f - t) / 0.4f); top = Mathf.Max(top, Mathf.Abs(d[i]));
            }
            for (int i = 0; i < d.Length; i++) d[i] *= 0.85f / top;
            var c = AudioClip.Create("growl", d.Length, 1, Rate, false); c.SetData(d, 0); return c;
        }
    }
}
