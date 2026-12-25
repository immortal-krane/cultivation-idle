// The fishing boats of Tidewatch and Pearlhaven. Two go out one after the other at first light, lie far out all day and come home before
// dark; a third goes out as they come in, and one sees its lamp on the water through the night. Tidewatch's go out through the Sea Gate.
//
// Where each is follows from the hour alone, so nothing is kept and nothing is lost by sleeping. The boat is the ferry's (Ferry.cs) and the
// one who stands in it somebody of the town. They are to be seen, not to be used: no key, no way aboard, nothing solid. The boats one sits in or
// owns are the world expansion's (Rides.cs, OwnBoat.cs); the one it lets sail at this coast goes to Gullwatch, half a kilometre south.
//
// The way out is a line written down here, and it is tried on the real water as its ground comes in: where something stands in it the
// boats go no further, and it is said in the log. Where the open sea has no ground of its own there is nothing to try: it is water. A harbour
// may be shut by a bar of sand, as Tidewatch's is 30 m before the Sea Gate (its bed comes up to the water): then the boats lie outside, from the
// point `gate` of the way on, until the land is built with a channel through it (prep/faults/tidewatch-channel.patch). It starts itself; -noboats plays without them.
using System;
using System.Collections.Generic;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class FishingBoats : MonoBehaviour
    {
        sealed class Harbour { public string land; public Vector2[] way; public int gate; } // east and north, from the berths out to sea
        static readonly Harbour[] Harbours =
        {
            new Harbour { land = "leviathanCoast", gate = 5, way = new[] { new Vector2(9995f, 215f), new Vector2(10060f, 170f), new Vector2(10110f, 115f), new Vector2(10138.7f, 70.8f), new Vector2(10151.8f, 55.7f), new Vector2(10164.9f, 40.6f), new Vector2(10200f, 1f), new Vector2(10275f, -85f), new Vector2(10380f, -180f) } },
            new Harbour { land = "thousandIsles", way = new[] { new Vector2(9174f, -2180f), new Vector2(9150f, -2225f), new Vector2(9160f, -2290f), new Vector2(9190f, -2380f), new Vector2(9250f, -2500f), new Vector2(9300f, -2620f) } },
        };
        /// <summary>When each goes out, when it turns home, and who stands in it.</summary>
        static readonly float[] Leaves = { 5.4f, 5.9f, 17.9f }, Turns = { 16.6f, 17.1f, 4.2f }; static readonly string[] Who = { "farmer", "porter", "farmer" };
        public const int Many = 3; const float Pace = 3.4f, Side = 2.2f, Apart = 8f, Each = 8f, Seen = 620f, Near = 130f; // metres a second; to its own side of the way; between two berths; between two spots tried; from how far one sees them, and who is in them

        sealed class Boat { public Transform t, lamp; public MeshRenderer flame; public GameObject man; public ResourceRequest coming; public bool shown; }
        readonly Boat[] all = { new Boat(), new Boat(), new Boat() }; Harbour here; readonly List<Vector3> way = new List<Vector3>(); readonly List<float> gone = new List<float>(); byte[] tried = new byte[0];
        float length, open, level, look, next; int turn, begun; bool through; Rig rig; Light glow; MaterialPropertyBlock block;

        public static FishingBoats Here { get; private set; }
        /// <summary>For the checks and for measuring: none at all.</summary>
        [NonSerialized] public bool none;
        /// <summary>For the checks: how long the way is, how much of it was tried and found open, and how far out something stands in it (less than none: nothing).</summary>
        public float Length { get { return length; } }
        public float Tried { get { int n = 0; foreach (var b in tried) if (b == 1) n++; return n * Each; } }
        public float Blocked { get { return open < length ? open : -1f; } }
        public bool Outside { get { return begun > 0; } }
        /// <summary>For the checks: where one of them is, how far out from 0 to 1, whether it is drawn, somebody is in it and its lamp burns.</summary>
        public bool Where(int i, out Vector3 at, out float out_) { at = all[i].t != null ? all[i].t.position : default; out_ = DayClock.Now != null ? Out(i, DayClock.Now.hour) : 0f; return all[i].shown; }
        public bool Manned(int i) { return all[i].man != null; }
        public bool Lit(int i) { return all[i].lamp != null && all[i].lamp.gameObject.activeSelf; }

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        static void Boot()
        {
            if (Application.isBatchMode || Here != null || Route.Flag("-noboats")) return;
            var go = new GameObject("Fishing boats"); DontDestroyOnLoad(go); Here = go.AddComponent<FishingBoats>();
        }

        void OnDestroy() { if (Here == this) Here = null; }

        // ------------------------------------------------------------------ the hour

        /// <summary>Hours for the way out, or the way home: at a boat's pace, but never so long that one is out in the dark for it.</summary>
        float Takes { get { float hour = DayClock.Now != null ? DayClock.Now.HourSeconds : 60f; return Mathf.Clamp(length / Pace / Mathf.Max(1f, hour), 0.1f, 2.3f); } }

        float Out(int i, float hour)
        {
            float t = Takes, since = Mathf.Repeat(hour - Leaves[i], 24f), home = Mathf.Repeat(Turns[i] - Leaves[i], 24f);
            float u = since < t ? since / t : since < home ? 1f : since < home + t ? 1f - (since - home) / t : 0f; return u * u * (3f - 2f * u) * 0.5f + u * 0.5f; // it gathers way, and loses it
        }
        bool Homeward(int i, float hour) { float since = Mathf.Repeat(hour - Leaves[i], 24f), home = Mathf.Repeat(Turns[i] - Leaves[i], 24f); return since >= home || since < 0f; }

        // ------------------------------------------------------------------ the way

        /// <summary>`from`: the point of the way where the berths are, 0 or its gate.</summary>
        void Take(Harbour h, int from = 0)
        {
            here = h; begun = from; through = h == null || h.gate <= from; way.Clear(); gone.Clear(); length = 0f; level = float.NaN; turn = 0; Vector3 last = default;
            if (h == null) return;
            for (int i = from; i < h.way.Length; i++) { var p = h.way[i]; var q = new Vector3(-p.x, 0f, -p.y); if (way.Count > 0) length += Vector3.Distance(last, q); way.Add(q); gone.Add(length); last = q; }
            open = length; tried = new byte[Mathf.FloorToInt(length / Each) + 1];
        }

        Vector3 Point(float s, out Vector3 along)
        {
            s = Mathf.Clamp(s, 0f, length); int i = 1; while (i < way.Count - 1 && s > gone[i]) i++; along = (way[i] - way[i - 1]).normalized; return Vector3.Lerp(way[i - 1], way[i], (s - gone[i - 1]) / (gone[i] - gone[i - 1]));
        }

        /// <summary>Two spots of the way at a time, as their ground comes in: water as high as at the berths, deep enough, and nothing in it as wide and as high as a boat goes.</summary>
        void Try()
        {
            var world = TileStreamer.World; int mask = FollowCamera.Solid & ~(1 << 2);
            for (int n = 0, done = 0; n < tried.Length && done < 2; n++)
            {
                turn = (turn + 1) % tried.Length; if (tried[turn] != 0) continue; Vector3 along; float s = turn * Each; var p = Point(s, out along); if (world == null || !world.ReadyRound(p, 12f)) continue; done++;
                bool hot, good = true; float top = Waters.Over(p, out hot); if (float.IsNaN(level)) { if (turn != 0) continue; if (hot || top < -500f) { good = false; top = 0f; } level = top; }
                var side = new Vector3(-along.z, 0f, along.x) * Side; RaycastHit hit; p.y = level;
                for (int k = -1; k <= 1 && good; k++)
                {
                    var q = p + side * k; float w = world.Has(q) ? Waters.Over(q, out hot) : level; // no ground, no water of its own: the open sea
                    good = w > -500f && Mathf.Abs(w - level) < 0.3f && !Physics.CheckCapsule(q + Vector3.up * 1.4f, q + Vector3.up * 4.2f, 1.1f, mask, QueryTriggerInteraction.Ignore) && !Physics.Raycast(q + Vector3.up * 0.2f, Vector3.down, out hit, 0.9f, mask, QueryTriggerInteraction.Ignore);
                }
                tried[turn] = (byte)(good ? 1 : 2); if (good) { if (!through) Through(); continue; }
                if (!through && s <= gone[here.gate]) { Debug.Log("[Fishing boats] " + here.land + ": the harbour is shut " + s.ToString("0") + " m out, at " + (-p.x).ToString("0") + " E, " + (-p.z).ToString("0") + " N; they lie outside its gate"); Take(here, here.gate); return; }
                if (s < open) { open = Mathf.Max(0f, s - Each); Debug.LogWarning("[Fishing boats] " + here.land + ": something stands in the way " + s.ToString("0") + " m out, at " + (-p.x).ToString("0") + " E, " + (-p.z).ToString("0") + " N; they go no further"); }
            }
        }

        /// <summary>Whether all of the harbour has been tried, as far as its gate, and is open.</summary>
        void Through() { for (int n = 0; n < tried.Length && n * Each <= gone[here.gate]; n++) if (tried[n] != 1) return; through = true; }

        // ------------------------------------------------------------------ what one sees

        void Update()
        {
            if (Time.unscaledTime >= look)
            {
                look = Time.unscaledTime + 1f; string land = TileStreamer.HereId; Harbour want = null; if (!none && Underground.Now == null) foreach (var h in Harbours) if (h.land == land) want = h;
                if (want != here) { Hide(); Take(want); }
            }
            if (here == null) return; // in every other land this is all it costs
            if (rig == null) { rig = FindAnyObjectByType<Rig>(); if (rig == null) return; }
            var clock = DayClock.Now; if (clock == null) return; if (Time.time >= next) { next = Time.time + 0.1f; Try(); }
            if (float.IsNaN(level) || open < 60f || !through) { Hide(); return; } // the berths are not in yet, there is no way out, or it is not known yet on which side of the gate they lie

            var you = rig.walker.transform.position; float dark = DayClock.Evening(clock.hour), dt = Time.deltaTime; bool lit = false;
            for (int i = 0; i < Many; i++)
            {
                var b = all[i]; float u = Out(i, clock.hour); Vector3 at, along; Place(i, u, Homeward(i, clock.hour), out at, out along); float d = Vector3.Distance(at, you); bool show = d < Seen;
                if (show && b.t == null) Make(b); if (b.shown != show && b.t != null) { b.shown = show; b.t.gameObject.SetActive(show); if (show) b.t.rotation = Quaternion.LookRotation(along); }
                if (!show) { Man(b, i, false); continue; }
                float t = Time.time + i * 5f; var level_ = Quaternion.LookRotation(Vector3.RotateTowards(Vector3.ProjectOnPlane(b.t.forward, Vector3.up).normalized, along, 0.7f * dt, 0f)); // it comes round slowly
                b.t.SetPositionAndRotation(at + Vector3.up * (0.05f * Mathf.Sin(t * 1.1f)), level_ * Quaternion.Euler(1.2f * Mathf.Sin(t * 0.9f), 0f, 1.8f * Mathf.Sin(t * 0.7f + 1f)));
                Man(b, i, d < Near && u > 0.001f); // nobody waits in a boat at its berth
                bool lamp = dark > 0.3f && u > 0.001f; if (b.lamp.gameObject.activeSelf != lamp) b.lamp.gameObject.SetActive(lamp); if (!lamp) continue;
                block.SetColor(HandMesh.Glow, new Color(1f, 0.7f, 0.36f) * (3.2f * dark * (0.94f + 0.06f * Mathf.Sin(t * 5f)))); b.flame.SetPropertyBlock(block); if (i == Many - 1 && d < 90f) { lit = true; glow.transform.position = b.lamp.position; glow.intensity = 5f * dark; }
            }
            if (glow != null && glow.enabled != lit) glow.enabled = lit;
        }

        /// <summary>At its own berth, out along the way on its own side of it, and at sea each at its own place, where it goes slowly round.</summary>
        void Place(int i, float u, bool home, out Vector3 at, out Vector3 along)
        {
            float from = i * Apart, s = Mathf.Lerp(from, open < length ? open - (Many - 1 - i) * Apart : open, u); at = Point(s, out along); at.y = level; var side = new Vector3(-along.z, 0f, along.x); float far = open - from, m = u * far;
            float lane = Side * Mathf.Clamp01(m / 25f) * Mathf.Clamp01((1f - u) * far / 40f), fan = open < length ? 0f : Mathf.SmoothStep(0f, 1f, Mathf.InverseLerp(0.75f, 1f, u)); at += side * ((home ? 1f : -1f) * lane + (i - 1) * 34f * fan);
            if (home) along = -along; if (u < 0.999f || fan <= 0f) return;
            float a = Time.time * 0.03f + i * 2f; along = new Vector3(Mathf.Cos(a), 0f, -Mathf.Sin(a)); // it lies there and swings
        }

        void Hide() { foreach (var b in all) { if (b.shown && b.t != null) b.t.gameObject.SetActive(false); b.shown = false; if (b.man != null) Destroy(b.man); b.man = null; b.coming = null; } if (glow != null) glow.enabled = false; }

        void Make(Boat b)
        {
            b.t = Ferry.Build(); b.t.name = "Fishing boat"; b.t.SetParent(transform, false); b.t.gameObject.SetActive(false);
            var mesh = HandMesh.Get("boat-lamp", h => { var c = HandMesh.Ink("#ffd9a0", 1f); h.Turned(new Vector3(0, -0.14f, 0), c, 8, new Vector2(0.001f, 0f), new Vector2(0.09f, 0.03f), new Vector2(0.13f, 0.14f), new Vector2(0.09f, 0.25f), new Vector2(0.001f, 0.28f)); });
            var go = new GameObject("lamp", typeof(MeshFilter), typeof(MeshRenderer)); go.transform.SetParent(b.t, false); go.transform.localPosition = new Vector3(0f, 1.25f, 2.5f); go.GetComponent<MeshFilter>().sharedMesh = mesh; // at the bow
            b.flame = go.GetComponent<MeshRenderer>(); b.flame.sharedMaterial = HandMesh.Paint; b.flame.shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off; b.lamp = go.transform; go.SetActive(false);
            if (block != null) return; block = new MaterialPropertyBlock(); var l = new GameObject("glow"); l.transform.SetParent(transform, false); glow = l.AddComponent<Light>(); glow.type = LightType.Point; glow.color = new Color(1f, 0.72f, 0.4f); glow.range = 11f; glow.shadows = LightShadows.None; glow.enabled = false;
        }

        /// <summary>Somebody of the town at the steering oar, while one is near enough to see them.</summary>
        void Man(Boat b, int i, bool there)
        {
            if (!there) { if (b.man != null) Destroy(b.man); b.man = null; return; }
            if (b.man != null) return; if (b.coming == null) b.coming = Resources.LoadAsync<GameObject>("Cast/" + Who[i]); if (!b.coming.isDone || b.coming.asset == null) return;
            b.man = Instantiate((GameObject)b.coming.asset, b.t); b.man.transform.localPosition = new Vector3(0f, 0.37f, -1.1f); b.man.transform.localRotation = Quaternion.identity; foreach (var c in b.man.GetComponentsInChildren<Collider>()) c.enabled = false; // nothing here stops anybody
            var f = b.man.GetComponentInChildren<Figure>(); if (f != null) f.BeginLoop(f.Has("Wait") ? "Wait" : "Idle", i * 0.3f);
        }
    }
}
