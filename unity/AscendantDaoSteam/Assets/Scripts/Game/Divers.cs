// The pearl divers of the Thousand Isles, at work by their house in the morning and the afternoon: two in the water off its deck, who tip over, go down
// to the bed, and come up again some way off for breath; a third on the deck looks after what they bring. No house on the water is needed for it
// and no new clip: a diver's body turns over as a whole, and the water hides what does not bend.
//
// Where they dive is looked for on the real bed: deep enough, and nothing in the way. The bed by the house lies some 14 to 17 m down: there they turn at Deepest, in open water. Not in a storm. -nodivers leaves them out.
using System;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class Divers : MonoBehaviour
    {
        const string Land = "thousandIsles", House = "diversHouse"; const float Shows = 100f, Hides = 120f, Cycle = 34f, Chest = 1.15f, Least = 1.9f, Most = 40f, Deepest = 4.2f;
        static readonly Vector3 Told = new Vector3(-8690f, 1.7f, 2480f); // the house of the land's plan, where the shared list does not have it
        sealed class One { public Beings.Body body; public Vector3 a, b; public float bed, phase; public int part; public bool found; }
        readonly One[] all = { new One { body = new Beings.Body("farmer"), phase = 0f }, new One { body = new Beings.Body("porter"), phase = 0.55f } }; readonly Beings.Body deck = new Beings.Body("townswoman");
        Vector3 middle, stage; float level, next, yaw; bool looked, staged; HandBits bits; SaveKeeper keeper;

        public static Divers Here { get; private set; }
        /// <summary>For the checks and for measuring.</summary>
        [NonSerialized] public bool none;
        public int Many { get { int n = 0; foreach (var o in all) if (o.body.Here) n++; return n; } }
        public bool OnDeck { get { return deck.Here; } }
        public int Dives { get; private set; }
        public Vector3 Middle { get { return middle; } }
        public float Level { get { return level; } }
        public Vector3 Off { get { return all[0].a; } }
        public Transform Body(int i) { return all[i].body.t; }

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        static void Boot()
        {
            if (Application.isBatchMode || Here != null || Route.Flag("-nodivers")) return;
            var go = new GameObject("Divers"); DontDestroyOnLoad(go); Here = go.AddComponent<Divers>();
        }
        void OnDestroy() { if (bits != null) bits.Forget(); if (Here == this) Here = null; }

        static bool AtWork { get { var c = DayClock.Now; if (c == null) return false; return DayClock.Within(c.hour, 6.5f, 11.5f) || DayClock.Within(c.hour, 13.5f, 17.5f); } }
        static bool Calm { get { var s = Weather.Here; return s == null || s.FeltWind < 0.75f; } }
        /// <summary>How high its deck lies; a kept place's own height is the sea bed's.</summary>
        internal static float Deck { get { return Told.y; } }
        internal Vector3 HouseAt() { if (keeper == null) keeper = FindAnyObjectByType<SaveKeeper>(); var p = keeper != null ? keeper.Spot(Land, House) : null; return p != null ? p.centre : Told; }

        void Update()
        {
            if (Time.time >= next)
            {
                next = Time.time + 0.5f; Vector3 you; bool near = !none && Beings.You(out you) && TileStreamer.HereId == Land; if (near) { if (!looked) middle = HouseAt(); Beings.You(out you); float off = Beings.Flat(you, middle); near = off < (Many > 0 || deck.Here ? Hides : Shows); }
                if (!near) { foreach (var o in all) o.body.Go(); deck.Go(); looked = false; return; }
                if (!looked) { var world = TileStreamer.World; if (world == null || !world.ReadyRound(middle, 40f)) return; looked = true; Look(); }
                bool work = AtWork && Calm;
                foreach (var o in all) { if (!o.found) continue; if (work && !o.body.Here) { if (Beings.Unseen(o.a)) { o.part = -1; o.body.Come(transform, o.a + Vector3.down * 3f, 0f); } } else if (!work && o.body.Here && (Beings.Unseen(o.body.t.position) || Under(o))) o.body.Go(); }
                if (staged) { if (work && !deck.Here) { if (Beings.Unseen(stage)) deck.Come(transform, stage, yaw); } else if (!work && deck.Here && Beings.Unseen(stage)) deck.Go(); }
            }
            foreach (var o in all) if (o.body.Here) Dive(o); if (deck.Here) deck.Do(Mathf.Repeat(Time.time, 23f) < 9f ? "Crouch" : "Wait", 0.6f);
        }

        void LateUpdate() { if (bits != null) bits.Draw(0); }
        bool Under(One o) { return o.body.t.TransformPoint(0f, Chest, 0f).y < level - 1.2f; }

        /// <summary>Two places in the water near the house, and one on the edge of its deck from where one sees them.</summary>
        void Look()
        {
            int at = 0; staged = false; foreach (var o in all) o.found = false;
            for (int k = 0; k < 60 && at < all.Length; k++)
            {
                float far = 15f + 3f * (k / 20), a = (k % 20) * 18f * Mathf.Deg2Rad; var p = middle + new Vector3(Mathf.Sin(a), 0f, -Mathf.Cos(a)) * far; var q = p + new Vector3(Mathf.Cos(a), 0f, Mathf.Sin(a)) * 3.2f; float bed, bed2, top, top2;
                if (!Deep(p, out bed, out top) || !Deep(q, out bed2, out top2) || at > 0 && (Beings.Flat(p, all[0].a) < 8f || Beings.Flat(p, all[0].a) > 24f)) continue;
                level = top; p.y = q.y = top; all[at].a = p; all[at].b = q; all[at].bed = Mathf.Max(bed, bed2); all[at].found = true; at++;
            }
            if (at == 0) { Debug.Log("[Divers] no water deep enough by the divers' house"); return; }
            var to = all[0].a - middle; to.y = 0f; to.Normalize(); for (float d = 10f; d > 5f && !staged; d -= 0.5f) { Vector3 g; var p = middle + to * d; p.y = level; if (Beings.Ground(p, 3f, 0f, false, out g) && g.y > level + 0.8f && Beings.Room(g)) { stage = g; yaw = Beings.Yaw(to); staged = true; } }
        }

        /// <summary>Water there, deep enough, with room for somebody as far down as they go.</summary>
        static bool Deep(Vector3 p, out float bed, out float top)
        {
            bed = 0f; bool hot; top = Waters.Over(p, out hot); if (hot || top < -500f) return false; RaycastHit hit; p.y = top; if (!Physics.Raycast(p + Vector3.up * 3f, Vector3.down, out hit, 3f + Most, Beings.Solid, QueryTriggerInteraction.Ignore)) return false; bed = Mathf.Max(hit.point.y, top - Deepest - 0.8f); // deeper than they go, all that counts is that the way down is free
            return top - bed > Least && !Physics.CheckCapsule(p + Vector3.down * 0.4f, new Vector3(p.x, bed + 0.8f, p.z), 0.7f, Beings.Solid, QueryTriggerInteraction.Ignore);
        }

        /// <summary>One round: breath at the surface, over and down, along the bed, up at the other place; the next round goes back. It follows from the time alone.</summary>
        void Dive(One o)
        {
            float time = Time.time / Cycle + o.phase; int n = Mathf.FloorToInt(time); float s = (time - n) * Cycle; bool there = (n & 1) == 0; Vector3 from = there ? o.a : o.b, to = there ? o.b : o.a; float face = Beings.Yaw(to - from), low = Mathf.Max(o.bed + 0.55f, level - Deepest), up = level - 0.32f;
            float y, tip, along = 0f; int part;
            if (s < 12f) { part = 0; y = up + 0.04f * Mathf.Sin(Time.time * 1.7f + o.phase * 9f) * Mathf.Sin(s / 12f * Mathf.PI); tip = 0f; face += 180f * (1f - Mathf.SmoothStep(0f, 1f, s / 9f)) + 35f * Mathf.Sin(s / 6f * Mathf.PI); } // they came up facing the other way: round slowly, with a look about
            else if (s < 16f) { part = 1; float k = (s - 12f) / 4f; tip = 160f * Mathf.SmoothStep(0f, 1f, k / 0.4f); y = Mathf.Lerp(up, low, Mathf.SmoothStep(0f, 1f, Mathf.InverseLerp(0.15f, 1f, k))); }
            else if (s < 28f) { part = 2; float k = (s - 16f) / 12f; tip = Mathf.Lerp(160f, 95f, Mathf.SmoothStep(0f, 1f, k * 5f)); y = low + 0.06f * Mathf.Sin(Time.time * 2f); along = Mathf.SmoothStep(0f, 1f, k); if (k > 0.9f) tip = Mathf.Lerp(95f, 20f, (k - 0.9f) * 10f); }
            else { part = 3; float k = Mathf.Clamp01((s - 28f) / 3.5f); along = 1f; tip = 20f * (1f - k); y = Mathf.Lerp(low, up, Mathf.SmoothStep(0f, 1f, k)); }
            if (part != o.part) { if (part == 1 && o.part == 0) { Dives++; Ring(from, 1.6f); } if (part == 0 && o.part == 3) Ring(from, 0.9f); o.part = part; } if (part == 3 && s > 30.6f && s - Time.deltaTime <= 30.6f) Ring(to, 1.9f);
            var turn = Quaternion.Euler(tip, face, 0f); var chest = Vector3.Lerp(from, to, along); chest.y = y; o.body.t.SetPositionAndRotation(chest - turn * new Vector3(0f, Chest, 0f), turn); o.body.Do(part == 0 ? "Wait" : "Walk", 0.5f, part == 0 ? 1f : 0.7f);
        }

        void Ring(Vector3 at, float wide)
        {
            if (bits == null) bits = new HandBits(); at.y = level + 0.03f; bits.Throw(HandBits.Sort.Rings, at, Vector3.zero, 0f, 1f, wide, 2.4f, new Color(0.92f, 0.98f, 1f, 0.6f), new Color(0.8f, 0.95f, 1f, 0.4f), at.y);
        }
    }
}
