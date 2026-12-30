// Fish under clear water. Off the Leviathan Coast and the Thousand Isles small shoals circle just under the surface, where there is a bed to see them over; they keep
// away from whoever wades in, and now and then one leaps. They are not the fish one catches and cannot be taken. Each shoal is one mesh that turns: nothing is moved fish by fish.
// It starts itself; nothing is saved. -nofish leaves it out.
using System;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class ReefFish : MonoBehaviour
    {
        const int Shoals = 3, Each = 11; const float Seen = 60f, Deep = 1.1f, Under = 0.3f;
        struct Shoal { public bool here, goes; public Vector3 at; public float size, turn, pace; public int kind; }
        static readonly string[][] Coats = { new[] { "#4f7f98", "#e4eef0" }, new[] { "#c9772c", "#f0d48a" }, new[] { "#3f8a7a", "#d8e8a8" } };

        readonly Shoal[] all = new Shoal[Shoals]; float look, leaps; bool waters; Vector3 from, way; float leapt = -1f; int leaper; HandBits bits; Walker walker; bool splashed;

        public static ReefFish Here { get; private set; }
        /// <summary>For the checks: how many shoals there are, where the nearest is, how many have leapt, and a way to have none.</summary>
        public int Swimming { get { int n = 0; foreach (var s in all) if (s.here && !s.goes) n++; return n; } }
        public Vector3 First { get { foreach (var s in all) if (s.here && !s.goes) return s.at; return Vector3.zero; } }
        public int Leapt { get; private set; }
        [NonSerialized] public bool none;
        public void Soon() { leaps = Time.time; }

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        static void Boot()
        {
            if (Application.isBatchMode || Here != null) return;
            var go = new GameObject("Reef fish"); DontDestroyOnLoad(go); Here = go.AddComponent<ReefFish>(); Here.none = Route.Flag("-nofish");
        }

        void OnDestroy() { if (bits != null) bits.Forget(); if (Here == this) Here = null; }

        /// <summary>Clear salt water over a bed that can be seen, with room for them to go round. `at` is where they swim.</summary>
        public static bool Water(Vector3 p, out Vector3 at)
        {
            at = p; float top = 0f;
            for (int c = 0; c < 5; c++)
            {
                var q = p + (c == 0 ? Vector3.zero : Quaternion.Euler(0f, c * 90f, 0f) * Vector3.forward * 2.4f); bool hot; float t = Waters.Over(q, out hot); if (hot || t < -1000f || Mathf.Abs(t) > 0.3f) return false; if (c == 0) top = t;
                RaycastHit bed; if (!Physics.Raycast(new Vector3(q.x, top + 3f, q.z), Vector3.down, out bed, 9.5f, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore) || top - bed.point.y < Deep) return false;
            }
            at.y = top - Under; return true;
        }

        void Update()
        {
            if (Time.time >= look)
            {
                look = Time.time + 0.25f; if (walker == null) walker = FindAnyObjectByType<Walker>(); var id = TileStreamer.HereId; var hour = DayClock.Now != null ? DayClock.Now.hour : 12f;
                waters = !none && walker != null && Underground.Now == null && !walker.Flying && (id == "thousandIsles" || id == "leviathanCoast") && DayClock.Within(hour, 6f, 19f) && !(Weather.Here != null && Weather.Here.FeltWind > 0.65f); if (waters) Seek(); else for (int i = 0; i < Shoals; i++) all[i].goes = true;
            }
            float dt = Time.deltaTime; if (walker == null || dt <= 0f) return; var you = walker.transform.position; bool any = false;
            for (int i = 0; i < Shoals; i++)
            {
                if (!all[i].here) continue; any = true; var s = all[i]; var off = s.at - you; off.y = 0f; float far = off.magnitude; if (far > Seen + 12f) s.goes = true;
                float shy = far < 5f ? 1f : 0f; s.pace = Mathf.Lerp(s.pace, 1f + 2.5f * shy, 1f - Mathf.Exp(-3f * dt)); s.turn += 24f * s.pace * dt;
                if (shy > 0f && !s.goes) { var to = s.at + (far > 0.1f ? off / far : Vector3.forward) * (2.2f * dt); if (Time.frameCount % 6 == i) { Vector3 ok; if (!Water(to, out ok)) s.goes = true; } s.at = new Vector3(to.x, s.at.y, to.z); }
                s.size = Mathf.MoveTowards(s.size, s.goes ? 0f : 1f, dt * 0.9f); if (s.goes && s.size <= 0f) s.here = false; all[i] = s;
                if (s.size > 0f) Graphics.DrawMesh(HandMesh.Get(ShoalNames[s.kind], Kinds[s.kind]), Matrix4x4.TRS(s.at + Vector3.up * (0.06f * Mathf.Sin(Time.time * 0.7f + i)), Quaternion.Euler(0f, s.turn, 0f), Vector3.one * s.size), HandMesh.Paint, 0, null, 0, null, false, false);
            }
            if (any && leapt < 0f && Time.time >= leaps) Leap(you); if (leapt >= 0f) Fly();
        }

        static readonly string[] ShoalNames = { "shoal 0", "shoal 1", "shoal 2" }, OneNames = { "leaper 0", "leaper 1", "leaper 2" };
        static readonly Action<HandMesh>[] Kinds = { h => Many(h, 0), h => Many(h, 1), h => Many(h, 2) };

        void Seek()
        {
            for (int i = 0; i < Shoals; i++)
            {
                if (all[i].here) continue; float a = UnityEngine.Random.value * 360f; Vector3 at; if (!Water(walker.transform.position + Quaternion.Euler(0f, a, 0f) * Vector3.forward * UnityEngine.Random.Range(8f, Seen * 0.7f), out at)) return;
                foreach (var o in all) if (o.here && (o.at - at).sqrMagnitude < 144f) return; all[i] = new Shoal { here = true, at = at, kind = i, turn = a, pace = 1f }; return;
            }
        }

        void Leap(Vector3 you)
        {
            leaps = Time.time + UnityEngine.Random.Range(14f, 40f); int i = UnityEngine.Random.Range(0, Shoals); if (!all[i].here || all[i].goes || all[i].size < 1f) return; float a = UnityEngine.Random.value * 360f; way = Quaternion.Euler(0f, a, 0f) * Vector3.forward * 1.5f; from = all[i].at + Vector3.up * Under - way * 0.5f; leapt = Time.time; leaper = i; splashed = false; Leapt++; Splash(from);
        }

        void Fly()
        {
            const float Lasts = 0.8f, Up = 0.75f; float t = (Time.time - leapt) / Lasts; if (t >= 1f) { if (!splashed) Splash(from + way); splashed = true; leapt = -1f; return; }
            var at = from + way * t + Vector3.up * (4f * Up * t * (1f - t)); var dir = way + Vector3.up * (4f * Up * (1f - 2f * t)); Graphics.DrawMesh(HandMesh.Get(OneNames[leaper], Ones[leaper]), Matrix4x4.TRS(at, Quaternion.LookRotation(dir), Vector3.one * 1.5f), HandMesh.Paint, 0);
        }

        static readonly Action<HandMesh>[] Ones = { h => One(h, Vector3.zero, 0f, 0.24f, 0), h => One(h, Vector3.zero, 0f, 0.24f, 1), h => One(h, Vector3.zero, 0f, 0.24f, 2) };

        void Splash(Vector3 at)
        {
            if (bits == null) bits = new HandBits(); var c = new Color(0.9f, 0.95f, 0.97f, 0f); bits.Throw(HandBits.Sort.Drops, at, Vector3.up * 1.6f, 0.6f, 0.35f, 0.014f, 0.7f, c, c, at.y); bits.Throw(HandBits.Sort.Rings, at, Vector3.zero, 0f, 1f, 1.1f, 1.8f, c, c, at.y);
        }

        void LateUpdate() { if (bits != null) bits.Draw(0); }

        /// <summary>A shoal: each fish on a round of its own about the middle, looking the way it goes.</summary>
        static void Many(HandMesh h, int kind)
        {
            var rnd = new System.Random(5 + kind);
            for (int i = 0; i < Each; i++) { float a = (i + 0.7f * (float)rnd.NextDouble()) * 360f / Each * 0.8f, r = 1.0f + 1.1f * (float)rnd.NextDouble(); One(h, new Vector3(Mathf.Sin(a * Mathf.Deg2Rad) * r, -0.35f * (float)rnd.NextDouble(), Mathf.Cos(a * Mathf.Deg2Rad) * r), a + 90f + 14f * ((float)rnd.NextDouble() - 0.5f), 0.17f + 0.1f * (float)rnd.NextDouble(), kind); }
        }

        /// <summary>One fish: a body of six sides and a tail, its back dark and its belly pale.</summary>
        static void One(HandMesh h, Vector3 at, float yaw, float l, int kind)
        {
            var q = Quaternion.Euler(0f, yaw, 0f); Color back = HandMesh.Ink(Coats[kind][0]), belly = HandMesh.Ink(Coats[kind][1]), fin = back * 0.8f; fin.a = 0f; Func<float, float, float, Vector3> p = (x, y, z) => at + q * new Vector3(x * l, y * l, z * l);
            Vector3 nose = p(0f, 0f, 0.5f), root = p(0f, 0f, -0.32f), top = p(0f, 0.17f, 0.1f), low = p(0f, -0.15f, 0.1f), right = p(0.08f, 0f, 0.12f), left = p(-0.08f, 0f, 0.12f);
            h.Tri(nose, top, right, back).Tri(top, root, right, back).Tri(nose, left, top, back).Tri(left, root, top, back).Tri(nose, right, low, belly).Tri(right, root, low, belly).Tri(nose, low, left, belly).Tri(low, root, left, belly);
            Vector3 up = p(0f, 0.15f, -0.52f), down = p(0f, -0.15f, -0.52f); h.Tri(root, up, down, fin).Tri(root, down, up, fin);
        }
    }
}
