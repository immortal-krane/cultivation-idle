// A few who leave one town in the morning and come into the next before dark, with a load or without. Where each is follows from the hour
// alone, so nothing is kept and nothing is lost by sleeping. One may walk beside them all the way.
//
// The ways are taken from the land's own roads (Resources/TownRoads.txt, unity/tools/town-roads.mjs): in seven lands two towns lie less than a day's walk
// apart. They are walked on the real ground, a step at a time: somebody comes to be seen only on open ground, goes round what stands on the
// road, and where there is no way on they stop and are gone once nobody looks. While the land's terror lives the roads are nearly empty; once
// it is slain more dare to go (the word is the engine's own). -nowalkers plays without them.
using System;
using System.Collections.Generic;
using System.Globalization;
using AscendantDao.Crossplay;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class TownWalkers : MonoBehaviour
    {
        const float Pace = 1.3f, Shows = 75f, Hides = 90f, Bend = 4f; // metres before and after a place that its direction is taken over
        static readonly float[] Lanes = { 0.7f, 1.4f, 0f, -0.7f, -1.4f }; static readonly Collider[] met = new Collider[12];

        sealed class Way { public string land, from, to; public Vector3[] p; public float[] gone; public float length; }
        sealed class One { public Way way; public bool back, later; public float leaves, behind, held, side, lane, y, yaw, s, shutTill = -1f, look, waits, moved; public bool stuck, turned; public int pass; /* which side of whoever stands before them they go by: 1 right, -1 left */ public Beings.Body body; }
        readonly List<Way> ways = new List<Way>(); readonly List<One> all = new List<One>(); string here = ""; float next, asks; bool slain; SaveKeeper keeper;

        public static TownWalkers Here { get; private set; }
        /// <summary>For the checks and for measuring: none at all; and as if the terror were slain, or lived.</summary>
        [NonSerialized] public bool none;
        [NonSerialized] public bool? safe;
        public int Ways { get { return ways.Count; } }
        /// <summary>On the road at this hour in this land, drawn or not; those who are drawn; how often somebody had no way on.</summary>
        public int Abroad { get { int n = 0; foreach (var o in all) if (Out(o)) n++; return n; } }
        public int Drawn { get { int n = 0; foreach (var o in all) if (o.body.Here) n++; return n; } }
        public int Stuck { get; private set; }
        /// <summary>For the check: where the first of them is on the way by the hour, and who is drawn there.</summary>
        public bool First(out Vector3 at, out Vector3 along) { at = along = Vector3.zero; foreach (var o in all) if (Out(o)) { at = Point(o, o.s, out along); return true; } return false; }
        /// <summary>And a place on the same road, so far on.</summary>
        public bool Before(float further, out Vector3 at, out Vector3 along) { at = along = Vector3.zero; foreach (var o in all) if (Out(o)) { at = Point(o, o.s + further, out along); return true; } return false; }
        public Transform Seen(int i) { foreach (var o in all) if (o.body.Here && i-- == 0) return o.body.t; return null; }

        /// <summary>The terror of this land is dead, as far as the engine has said.</summary>
        public bool Slain { get { return safe ?? slain; } }
        /// <summary>The nearest of three places on each road from town to town here, within so far: where (its height is not known), which way the road goes, and its number (Bystanders.More.cs).</summary>
        internal bool Road(string land, Vector3 you, float within, out Vector3 at, out Vector3 along, out int which)
        {
            at = along = Vector3.zero; which = -1;
            for (int i = 0; i < ways.Count; i++) { var w = ways[i]; if (w.land != land) continue; for (int k = 1; k < 4; k++) { float s = w.length * (0.1f + 0.2f * k); var p = On(w, s); float off = Beings.Flat(p, you); if (off >= within) continue; within = off; at = p; along = (On(w, s + 4f) - On(w, s - 4f)).normalized; which = i * 4 + k; } }
            return which >= 0;
        }

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        static void Boot()
        {
            if (Application.isBatchMode || Here != null || Route.Flag("-nowalkers")) return;
            var go = new GameObject("Town walkers"); DontDestroyOnLoad(go); Here = go.AddComponent<TownWalkers>(); Here.Read();
        }
        void OnDestroy() { if (Here == this) Here = null; }

        void Read()
        {
            var text = Resources.Load<TextAsset>("TownRoads"); if (text == null) return; var c = CultureInfo.InvariantCulture;
            foreach (var line in text.text.Split('\n'))
            {
                var part = line.Trim().Split('|'); if (part.Length < 5) continue; var told = part[4].Split(' '); var w = new Way { land = part[0], from = part[1], to = part[2], p = new Vector3[told.Length], gone = new float[told.Length] }; bool good = told.Length > 1;
                for (int k = 0; k < told.Length && good; k++)
                {
                    var en = told[k].Split(','); float e = 0f, n = 0f; good = en.Length == 2 && float.TryParse(en[0], NumberStyles.Float, c, out e) && float.TryParse(en[1], NumberStyles.Float, c, out n);
                    w.p[k] = new Vector3(-e, 0f, -n); if (k > 0) w.gone[k] = w.length += Vector3.Distance(w.p[k - 1], w.p[k]);
                }
                if (good) ways.Add(w);
            }
        }

        static readonly bool fewOnRoads = Route.Flag("-fewonroads"); static readonly float[] Caravans = { 6.8f, 10f }; static readonly string[] Caravan = { "guard", "merchant", "porter", "porter", "porter", "guard" };
        static float Chance(int a, int b) { uint h = (uint)(a * 374761393 + b * 668265263); h = (h ^ (h >> 13)) * 1274126177u; return ((h ^ (h >> 16)) & 0xffff) / 65536f; }

        /// <summary>Into another land: one each way, and once its terror is slain two more together and one more alone.</summary>
        void Take(string land)
        {
            foreach (var o in all) o.body.Go(); all.Clear(); here = land; slain = false; asks = 0f; int at = 0;
            foreach (var w in ways)
            {
                at++; if (w.land != land) continue; int own = at * 31;
                float early = 5.6f + 0.9f * Chance(own, 3), late = 6.4f + 1.2f * Chance(own, 5), third = 7.4f + Chance(own, 7);
                all.Add(new One { way = w, leaves = early, lane = 0.7f, body = new Beings.Body("porter") });
                all.Add(new One { way = w, back = true, leaves = late, lane = 0.7f, body = new Beings.Body(Chance(own, 11) < 0.5f ? "townswoman" : "farmer") });
                all.Add(new One { way = w, later = true, leaves = third, lane = 0.7f, body = new Beings.Body("farmer") });
                all.Add(new One { way = w, later = true, leaves = third, behind = 0.4f, lane = 1.6f, body = new Beings.Body("townswoman") });
                all.Add(new One { way = w, later = true, back = true, leaves = third + 1f, lane = 1.2f, body = new Beings.Body("scholar") });
                if (land != "redDust" || fewOnRoads) continue;
                float last = 21f - w.length / (Pace * (DayClock.Now != null ? DayClock.Now.HourSeconds : 60f)); // in before night, however long the road is
                // The road the land lives by: twice as many, most with a load, and a caravan from the city at two hours, terror or none: it goes with its guards.
                all.Add(new One { way = w, leaves = Mathf.Min(early + 2.3f, last), lane = 0.7f, body = new Beings.Body("porter") }); all.Add(new One { way = w, back = true, leaves = Mathf.Min(late + 2.9f, last), lane = 0.7f, body = new Beings.Body("porter") });
                all.Add(new One { way = w, later = true, leaves = Mathf.Min(third + 2.6f, last), lane = 1.4f, body = new Beings.Body("porter") }); all.Add(new One { way = w, later = true, back = true, leaves = Mathf.Min(third + 3.4f, last), lane = 0.7f, body = new Beings.Body("farmer") });
                foreach (float hour in Caravans) for (int i = 0; i < Caravan.Length; i++) all.Add(new One { way = w, leaves = Mathf.Min(hour, last), behind = 2.1f * i, lane = i % 2 == 0 ? 0.5f : 1.3f, body = new Beings.Body(Caravan[i]) });
            }
        }

        bool Out(One o) { return (!o.later || (safe ?? slain)) && o.s > 0f && o.s < o.way.length; }

        /// <summary>Their place on the middle of the road, and which way the road goes there: taken over some metres, for they walk beside its middle, and one straight piece at a time threw them sideways at every bend.</summary>
        static Vector3 Point(One o, float s, out Vector3 along)
        {
            float at = o.back ? o.way.length - s : s; along = (On(o.way, at + Bend) - On(o.way, at - Bend)).normalized; if (o.back) along = -along; return On(o.way, at);
        }

        static Vector3 On(Way w, float at)
        {
            at = Mathf.Clamp(at, 0f, w.length); int i = 1, top = w.gone.Length - 1; while (i < top) { int mid = (i + top) >> 1; if (w.gone[mid] < at) i = mid + 1; else top = mid; }
            return Vector3.Lerp(w.p[i - 1], w.p[i], (at - w.gone[i - 1]) / Mathf.Max(0.01f, w.gone[i] - w.gone[i - 1]));
        }

        void Update()
        {
            Vector3 you; bool there = Beings.You(out you); var clock = DayClock.Now;
            if (Time.unscaledTime >= next)
            {
                next = Time.unscaledTime + 0.25f; string land = none || !there ? "" : TileStreamer.HereId ?? ""; if (land != here) Take(land);
                Letters(land); if (all.Count > 0 && Time.unscaledTime >= asks) { asks = Time.unscaledTime + 20f; if (keeper == null) keeper = FindAnyObjectByType<SaveKeeper>(); if (keeper != null && keeper.Engine != null) keeper.Engine.Beside("lair", "terror_" + land, v => { if (v != null && here == land) { var d = v["done"]; slain = d.Kind == JsonKind.Bool && d.Bool; } }); }
                if (all.Count > 0 && clock != null) foreach (var o in all) { if (!o.body.Here) { ByHour(o, clock); if (Out(o)) Appear(o, you); } }
            }
            if (all.Count == 0 || clock == null) return; float dt = Mathf.Min(Time.deltaTime, 0.1f); foreach (var o in all) if (o.body.Here) Walk(o, clock, you, dt); Pushed();
        }

        /// <summary>How far along they are by the hour, less what they were kept waiting.</summary>
        static float Due(One o, DayClock clock) { return (clock.hour - o.leaves) * clock.HourSeconds * Pace - o.behind; }
        static void ByHour(One o, DayClock clock) { float s = Due(o, clock); if (s <= 0f) o.shutTill = -1f; o.held = 0f; o.s = s; }

        void Appear(One o, Vector3 you)
        {
            if (o.s < o.shutTill) return; Vector3 along, at; var p = Point(o, o.s, out along); if (Beings.Flat(p, you) > Shows) return; var world = TileStreamer.World; if (world == null) return; p.y = you.y; if (!world.ReadyRound(p, 14f)) return;
            var right = new Vector3(along.z, 0f, -along.x); if (!Open(p + right * o.lane, 45f, 60f, true, out at) || !Beings.Unseen(at) || Beings.Flat(at, you) < 3f) return;
            o.y = at.y; o.side = o.lane; o.yaw = Beings.Yaw(along); o.stuck = false; o.look = 0f; o.body.Come(transform, at, o.yaw);
        }

        /// <summary>Dry ground there, and nothing on it.</summary>
        static bool Open(Vector3 p, float up, float down, bool land, out Vector3 at) { bool hot; return Beings.Ground(p, up, down, land, out at) && Waters.Over(at, out hot) < at.y + 0.05f && Free(at); }

        /// <summary>Room for somebody there. Whoever plays does not count: they are gone round (Walk), and with them counted a walker who had come close had no room on any side and stood for good.</summary>
        static bool Free(Vector3 p)
        {
            int n = Physics.OverlapCapsuleNonAlloc(p + Vector3.up * 0.65f, p + Vector3.up * 1.5f, 0.28f, met, Beings.Solid, QueryTriggerInteraction.Ignore); for (int i = 0; i < n; i++) if (!(met[i] is CharacterController)) return false; return true;
        }

        void Walk(One o, DayClock clock, Vector3 you, float dt)
        {
            var t = o.body.t; float due = Due(o, clock), gap = due - o.held - o.s; bool far = Beings.Flat(t.position, you) > Hides, over = none || !Out(o);
            if (far || (over || o.stuck) && Beings.Unseen(t.position)) { if (o.stuck) o.shutTill = o.s + 16f; o.body.Go(); return; }
            // Never faster than on foot, however the hours run: what is over is time they owe, and once that is much they are where the hour says as soon as nobody looks.
            float pace = Mathf.Clamp(gap, 0f, Pace * 1.2f * dt); o.held += gap - pace; if (Mathf.Abs(o.held) > 20f && Beings.Unseen(t.position)) { o.body.Go(); return; }
            if (over || o.stuck) { o.body.Do("Wait"); return; }
            if (pace > 0f) o.moved = Time.time; else { if (Time.time > o.moved + 0.25f) o.body.Do("Wait"); return; } // the day stands still: so do they

            Vector3 along, at; float step = pace; var p = Point(o, o.s + step, out along); var right = new Vector3(along.z, 0f, -along.x); p.y = o.y;
            var to = you - t.position; bool level = Mathf.Abs(to.y) < 2f; to.y = 0f; float ahead = Vector3.Dot(to, along), across = Vector3.Dot(you - p, right), want = o.lane; float near = to.magnitude;
            if (Time.time >= o.look)
            {
                // Round what stands on the road, by the first side of it that is open.
                o.look = Time.time + 0.3f; var q = Point(o, o.s + 1.4f, out along); q.y = o.y; right = new Vector3(along.z, 0f, -along.x); bool open = false; Vector3 g; float first = o.waits > 0f ? o.waits : o.lane; o.waits = 0f;
                if (Open(q + right * o.lane, 1.1f, 1.1f, false, out g)) open = true; else foreach (float l in Lanes) if (Open(q + right * l, 1.1f, 1.1f, false, out g)) { o.waits = l == 0f ? 0.001f : l; open = true; break; }
                if (!open) { o.stuck = true; Stuck++; return; }
            }
            if (o.waits != 0f) want = o.waits;
            bool by = level && near < 2.6f && ahead > 0f, blocked = by && Mathf.Abs(across - o.side) < 0.95f;
            // By on the side they are on already, and on that side until they are past: never across before somebody's feet.
            if (!by) { o.pass = 0; o.turned = false; } else { if (o.pass == 0) o.pass = o.side >= across ? 1 : -1; want = o.pass > 0 ? Mathf.Max(want, across + 1f) : Mathf.Min(want, across - 1f); }
            if (Fought(you, near)) { o.held += step; o.body.Do("Stand"); Turn(o, t, Beings.Yaw(along), dt); return; }
            // Close before them: no further on, only aside, and only where there is room; else they stand and look at who is there.
            float side = Mathf.MoveTowards(o.side, want, dt * 1.1f); if (blocked)
            {
                p = Point(o, o.s, out along); right = new Vector3(along.z, 0f, -along.x); p.y = o.y; bool room = Beings.Ground(p + right * side, 0.9f, 1.2f, false, out at) && Free(at); if (!room) { side = o.side; if (!o.turned && Mathf.Abs(across - side) < 0.35f && ahead > 0.6f) { o.pass = -o.pass; o.turned = true; } } // no room there: once, the other side
                if (near < 0.95f) { o.held += step; step = 0f; if (!room || side == o.side) { o.body.Do("Stand"); Turn(o, t, Beings.Yaw(to), dt); return; } }
            }
            o.side = side;
            if (o.held > 0f && step > 0f) { float back = Mathf.Min(o.held, step * 0.15f); o.held -= back; step += back; }
            if (step > 0f)
            {
                // On the outside of a bend the way is longer than the road's middle: no faster there, they are only later.
                Vector3 then; p = Point(o, o.s, out along); var q = Point(o, o.s + step, out then); float far_ = Beings.Flat(p + new Vector3(along.z, 0f, -along.x) * side, q + new Vector3(then.z, 0f, -then.x) * side), most = step * 1.2f;
                if (far_ > most) { float less = step * most / far_; o.held += step - less; step = less; }
            }
            o.s += step; p = Point(o, o.s, out along); right = new Vector3(along.z, 0f, -along.x); p.y = o.y;
            if (!Beings.Ground(p + right * o.side, 0.9f, 1.2f, false, out at)) { o.stuck = true; Stuck++; return; }
            o.y = Mathf.Lerp(o.y, at.y, 1f - Mathf.Exp(-12f * dt)); at.y = o.y; t.position = at; Turn(o, t, Beings.Yaw(along), dt); o.body.Do("Walk", 0.3f, Pace / 1.25f);
        }

        /// <summary>Nobody walks on into a fight.</summary>
        static bool Fought(Vector3 you, float near) { return near < 16f && Hunts.Here != null && Hunts.Here.Threatened; }
        static void Turn(One o, Transform t, float want, float dt) { o.yaw = Mathf.LerpAngle(o.yaw, want, 1f - Mathf.Exp(-5f * dt)); t.rotation = Quaternion.Euler(0f, o.yaw, 0f); }
    }
}
