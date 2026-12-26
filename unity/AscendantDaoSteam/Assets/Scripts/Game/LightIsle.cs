// The island under the lights (Ghostlight Fens). The Bridge of Lanterns is broken, and after dark its lights go on over the water without
// it. On about one night in three, from nine until four, pale slabs rise under them, one after the other: from the end of the causeway
// through the gap in the bridge to the mud bank behind it, and on to a bare rock with a worn floor. Before light they go down again.
//
// Nobody is left behind. While somebody stands on a slab or on the rock, or their beast waits there, or they are on foot on the bank
// behind the bridge, which no other way leads to, everything stays up, by day too; it goes when they are back or have flown off. Who is
// set down there, from a save or after a lost fight, finds it up, and so does a beast that waited there while its rider was far away.
// Nothing rises under anybody. Looks only: nothing is found, paid or saved.
//
// Each piece is set down by the land's plan at the height it has when it is up ("stands" with "wet"), and the region builder puts this on it.
using System.Collections.Generic;
using UnityEngine;

namespace AscendantDao.Game
{
    [DefaultExecutionOrder(-60)] // before the rig and the walker take their steps
    public sealed class LightIsle : MonoBehaviour
    {
        const string Rock = "lightIsland"; const int OneIn = 3;
        const float From = 21f, Until = 4f, Slow = 4f, PerMetre = 0.09f, Near = 30f, Beyond = 216f, South = 20f, Bank = 240f; // Slow: seconds one piece takes; PerMetre: how much later the next one begins; the rest: Behind

        /// <summary>For the checks: 1 as if it were such a night, -1 as if it were not, 0 as the night has it.</summary>
        internal static int wish;
        /// <summary>For the checks: whether it is up or on its way up, and how many pieces there are, can be stood on, and can be seen.</summary>
        public static bool Up { get; private set; }
        public static int Pieces { get { return all.Count; } }
        public static int Firm { get { int n = 0; foreach (var p in all) if (p.firm) n++; return n; } }
        public static int Seen { get { int n = 0; foreach (var p in all) if (p.seen) n++; return n; } }
        /// <summary>The way to it, from the causeway to the rock, each at the height one stands at.</summary>
        public static List<Vector3> Way() { var way = new List<Vector3>(); foreach (var p in all) if (p.top) way.Add(p.rest + Vector3.up * (p.rock ? 0.9f : 0.05f)); return way; }

        static readonly List<LightIsle> all = new List<LightIsle>(); // the farthest from the rock first
        static Rig rig; static float look, ask, turned; static int frame = -1; static bool settled, comes, known; static Vector3 was;

        Vector3 rest; float up, late, soon; bool begun, rock, top, firm, seen; Vector2 half;
        readonly List<Collider> solid = new List<Collider>(); readonly List<Renderer> drawn = new List<Renderer>();

        void OnEnable()
        {
            if (!begun) Begin();
            all.Add(this); Order(); Find();
            up = Up && Time.time - turned > late + Slow ? 1f : 0f; Put(); Harden(up >= 1f);
            // The ground comes in with somebody being set down here, or with their beast still waiting where it was left: it is up at once.
            if (rig != null && (rig.Holding && Arrived() || Waits())) AtOnce();
        }

        void OnDisable() { all.Remove(this); Order(); if (all.Count == 0) Up = false; }

        void Begin()
        {
            begun = true; rest = transform.position; rock = name == Rock; half = rock ? new Vector2(6.6f, 5.4f) : new Vector2(1.05f, 0.65f);
            GetComponentsInChildren(true, drawn); GetComponentsInChildren(true, solid);
            // What one walks on. The slabs lie a stride apart and nobody steps over water, so each one's floor reaches the next one's; and the
            // rock's lowest step is higher than a foot is lifted (0.33 m, 0.3 m), so there is one between.
            if (rock) { Floor(8.8f, 4.5f, 0.28f, 0.6f); Floor(6.3f, 6.8f, 0.28f, 0.6f); } else Floor(2.04f, 1.1f, 0.05f, 0.35f);
        }

        void Floor(float wide, float deep, float high, float thick) { var b = gameObject.AddComponent<BoxCollider>(); b.size = new Vector3(wide, thick, deep); b.center = new Vector3(0f, high - thick * 0.5f, 0f); solid.Add(b); }

        static float Flat(Vector3 a, Vector3 b) { a.y = b.y = 0f; return Vector3.Distance(a, b); }

        /// <summary>From the causeway outwards; coming up the nearest is first, going down the rock is.</summary>
        static void Order()
        {
            LightIsle isle = null; foreach (var p in all) if (p.rock) isle = p; if (all.Count == 0) return;
            var to = isle != null ? isle.rest : all[0].rest; float far = 0f; foreach (var p in all) far = Mathf.Max(far, p.soon = Flat(p.rest, to));
            foreach (var p in all) { p.late = (far - p.soon) * PerMetre; p.soon *= PerMetre; }
            all.Sort((a, b) => a.late.CompareTo(b.late));
            // Where slabs lie on one another, as steps, one stands on the highest.
            foreach (var p in all) { p.top = true; foreach (var q in all) if (q != p && !p.rock && !q.rock && Flat(p.rest, q.rest) < 0.5f && q.rest.y > p.rest.y) p.top = false; }
        }

        static void Find() { if (rig == null && Time.unscaledTime >= look) { look = Time.unscaledTime + 1f; rig = FindAnyObjectByType<Rig>(); } }

        /// <summary>Within the piece as it lies when it is up, or a short step from it.</summary>
        bool Over(Vector3 p)
        {
            var d = Quaternion.Inverse(transform.rotation) * (p - rest); return Mathf.Abs(d.x) < half.x + 0.4f && Mathf.Abs(d.z) < half.y + 0.4f && d.y > -3.5f && d.y < 2.5f;
        }

        /// <summary>On the bank behind the bridge or beyond it: only the slabs lead back from there, or the sword.</summary>
        static bool Behind(Vector3 p)
        {
            if (all.Count < 2 || !all[all.Count - 1].rock) return false; var first = all[0].rest; var isle = all[all.Count - 1].rest;
            float along = (p.x - first.x) * Mathf.Sign(isle.x - first.x); return along > Near && along < Beyond && p.z < isle.z + South && Flat(p, isle) < Bank; // the shore south of the rock (z is minus north) is another one
        }

        /// <summary>On the piece. Not so at the end of the causeway, which the first slab lies against: one can stand there and watch it go.</summary>
        bool On(Vector3 p)
        {
            if (!Over(p)) return false; if (late > 0.01f || all.Count < 2) return true;
            var way = all[all.Count - 1].rest - rest; way.y = 0f; var d = p - rest; d.y = 0f; return Vector3.Dot(d, way.normalized) > -0.95f;
        }

        /// <summary>They were just put on a piece or on the bank, not come there on foot.</summary>
        static bool Arrived()
        {
            var w = rig.walker; if (w == null || Underground.Now != null) return false; var at = w.transform.position; if (Behind(at)) return true;
            foreach (var p in all) if (p.On(at)) return true; return false;
        }

        /// <summary>Their beast stands where a piece lies when it is up.</summary>
        static bool Waits()
        {
            if (rig.mount == null || rig.mount.Ridden) return false; var at = rig.mount.transform.position;
            foreach (var p in all) if (at.y > p.rest.y - 0.15f && p.On(at)) return true; return false;
        }

        static void AtOnce()
        {
            if (Up && Firm == all.Count) return; Up = true; turned = -1000f;
            foreach (var p in all) { p.up = 1f; p.Put(); p.Harden(true); } Physics.SyncTransforms(); // a footing is looked for in this very frame
        }

        /// <summary>Somebody would be left if it went now.</summary>
        static bool Kept()
        {
            if (rig == null) return false;
            var w = rig.walker; var beast = rig.mount != null && !rig.mount.Ridden ? rig.mount.transform : null;
            if (w != null && !w.Flying && Underground.Now == null && Behind(w.transform.position)) return true;
            foreach (var p in all) if (p.firm && (w != null && p.On(w.transform.position) || beast != null && p.On(beast.position))) return true;
            return false;
        }

        /// <summary>Somebody, or their beast, is where this piece comes up, lower than its floor.</summary>
        bool Under()
        {
            if (rig == null) return false; float floor = rest.y - 0.05f; var w = rig.walker; var beast = rig.mount != null ? rig.mount.transform : null;
            return w != null && w.transform.position.y < floor && Over(w.transform.position) || beast != null && beast.position.y < floor && Over(beast.position);
        }

        static void Whole()
        {
            if (frame == Time.frameCount) return; frame = Time.frameCount; Find();
            // Set down there while the land was in already. Some are put down and let go within one frame: a leap of 20 m is none of their own.
            if (rig != null && rig.walker != null) { var at = rig.walker.transform.position; if ((rig.Holding || known && Flat(at, was) > 20f && !rig.walker.Flying) && Arrived()) AtOnce(); was = at; known = true; }
            float h = DayClock.Now != null ? DayClock.Now.hour : 12f; bool dark = DayClock.Within(h, 19f, 5f);
            if (!dark) settled = comes = false; else if (!settled && Time.unscaledTime >= ask) { ask = Time.unscaledTime + 1f; Settle(); }
            bool want = (wish > 0 || wish == 0 && comes) && DayClock.Within(h, From, Until) || (Up || Firm > 0) && Kept();
            if (want != Up) { Up = want; turned = Time.time; }
        }

        /// <summary>Which kind of night it is, once and until morning, by the engine's own day (as the falling stars: Heavens.cs).</summary>
        static void Settle()
        {
            var sky = Weather.Here; var k = Folk.Here != null ? Folk.Here.keeper : null; if (sky == null || k == null || !k.Living || k.Engine == null) return;
            var told = k.Engine.SkyOver(sky.region); if (told == null || told["day"] == null) return;
            settled = true; uint n = ((uint)(int)told["day"].Number + 7u) * 2246822519u; comes = (n >> 16) % OneIn == 0;
        }

        void Update()
        {
            Whole(); float since = Time.time - turned;
            if (Up)
            {
                if (up >= 1f && firm || since < late || Under()) return;
                up = Mathf.MoveTowards(up, 1f, Time.deltaTime / Slow); Put(); if (up >= 1f) Harden(true);
            }
            else if (up > 0f && since >= soon) { if (firm) Harden(false); up = Mathf.MoveTowards(up, 0f, Time.deltaTime / Slow); Put(); }
        }

        /// <summary>Down, its highest point is more than a metre under the water, or in the mud.</summary>
        void Put()
        {
            transform.position = rest + Vector3.down * ((rock ? 2.2f : 2f) * (1f - Mathf.SmoothStep(0f, 1f, up)));
            seen = up > 0.01f; foreach (var r in drawn) if (r.enabled != seen) r.enabled = seen;
        }

        void Harden(bool on) { firm = on; foreach (var c in solid) c.enabled = on; }
    }
}
