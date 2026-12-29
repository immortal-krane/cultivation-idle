// What moves by itself at the new places, or gives under one: posts that go down under whoever stays on them and come up again ("gives"),
// and what goes along a line and nobody's hand is on it ("drifts"): paper lamps on the river, boats that go out and come in, the dust
// devils of the Parliament. And the weather a place has of its own on its day ("sky"), such as the storm that lies below the monastery
// when the guests have come up to look down on it. The layout says where (docs/world-plan/improve/LAYOUT-FIXES.md, order 11); without
// it nothing of this is there.
//
// The shapes are made here, plain ones, a mesh for each kind. They are there only near their place. Compiled outside Unity; not seen
// there yet (docs/world-plan/improve/CLIENT.md).
using System.Collections.Generic;
using AscendantDao.Crossplay;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class School
    {
        /// <summary>When something of these is there at all.</summary>
        internal struct When { public float from, until; public string after, before; public bool Now(Place p, float h) { return DayClock.Within(h, from, until) && Holds(p, after, before); } }
        static When WhenOf(JsonValue j) { return new When { from = j.Has("hours") ? (float)j["hours"].Items[0].Number : 0f, until = j.Has("hours") ? (float)j["hours"].Items[1].Number : 0f, after = Hunts.S(j, "after"), before = Hunts.S(j, "before") }; }

        /// <summary>One post: `at` with its height once that is known, `high` how far its top is over the ground.</summary>
        internal sealed class Post { public Vector3 at; public float high, wide = 0.42f, tried; public bool known; public readonly Giving giving = new Giving(); public Transform go; public bool board; }
        /// <summary>`n` things of a kind on one line, one behind the other.</summary>
        /* `during`: only while this task is being done. */
        internal sealed class Drift { public When when; public string kind = "lamp", during = ""; public int n; public float pace, length, up; public bool round, water; public Vector3[] line; public Transform[] all; public float[] y, asked; }
        internal sealed class Own { public When when; public string kind = "storm"; public float strength, below, wide; }

        const float AdriftSeen = 160f;

        static void Adrift(Place p, JsonValue v)
        {
            if (v.Has("gives")) foreach (var j in v["gives"].Items)
                {
                    var q = new Post { at = EN(j["at"]), high = F(j, "up", 1.2f), wide = F(j, "wide", 0.42f), board = Hunts.S(j, "kind") == "board" }; q.giving.bears = Mathf.Max(0.2f, F(j, "bears", 1.2f)); q.giving.away = Mathf.Max(0.5f, F(j, "away", 4f)); p.posts.Add(q);
                }
            if (v.Has("drifts")) foreach (var j in v["drifts"].Items)
                {
                    var d = new Drift { when = WhenOf(j), kind = Hunts.S(j, "kind"), during = Hunts.S(j, "during"), n = Mathf.Clamp((int)F(j, "n", 1f), 1, 40), pace = F(j, "pace", 0.4f), up = Hunts.F(j, "up"), round = Hunts.B(j, "back"), line = j["line"].Items.ConvertAll(EN).ToArray() }; if (d.line.Length < 2) continue; if (d.kind.Length == 0) d.kind = "lamp"; d.water = d.kind != "devil" && d.kind != "paper";
                    for (int i = 1; i < d.line.Length; i++) d.length += Flat(d.line[i - 1], d.line[i]); if (d.length > 0.5f) p.drifts.Add(d);
                }
            if (v.Has("sky")) foreach (var j in v["sky"].Items) p.skies.Add(new Own { when = WhenOf(j), kind = Hunts.S(j, "kind").Length > 0 ? Hunts.S(j, "kind") : "storm", strength = F(j, "strength", 1f), below = Hunts.F(j, "below"), wide = F(j, "wide", 260f) });
        }
        /// <summary>All of it is let go, for the place is far off or has moved.</summary>
        static void Clear(Place p) { foreach (var q in p.posts) { if (q.go != null) Destroy(q.go.gameObject); q.go = null; q.giving.Again(); } foreach (var d in p.drifts) Clear(d); foreach (var m in p.motes) if (m.set) Clear(m); }
        static void Clear(Drift d) { if (d.all == null) return; foreach (var t in d.all) if (t != null) Destroy(t.gameObject); d.all = null; }

        static Transform Body(string name, string mesh, System.Action<HandMesh> how, bool glows)
        {
            var go = new GameObject(name); go.AddComponent<MeshFilter>().sharedMesh = HandMesh.Get(mesh, how); var r = go.AddComponent<MeshRenderer>(); r.sharedMaterial = HandMesh.Paint; r.shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off;
            if (glows) { var b = new MaterialPropertyBlock(); b.SetColor(HandMesh.Glow, new Color(1f, 0.72f, 0.4f) * 1.4f); r.SetPropertyBlock(b); } return go.transform;
        }

        void Adrift(Place p, Vector3 you, float h, bool far)
        {
            if (far || Underground.Now != null) { Clear(p); return; } float dt = Mathf.Min(Time.deltaTime, 0.1f);
            for (int i = 0; i < p.posts.Count; i++) Give(p.posts[i], you, dt);
            for (int i = 0; i < p.drifts.Count; i++) Drifts(p, p.drifts[i], you, h, dt);
        }

        // ------------------------------------------------------------ what gives

        void Give(Post q, Vector3 you, float dt)
        {
            float d = Flat(q.at, you); if (d > 90f) { if (q.go != null) { Destroy(q.go.gameObject); q.go = null; q.giving.Again(); } return; }
            if (!q.known) { if (Time.time < q.tried) return; q.tried = Time.time + 0.5f; Vector3 on; if (!Level(q.at, 0f, out on)) return; q.at = on; q.known = true; }
            if (q.go == null)
            {
                q.go = Body("Gives", q.board ? "gives board" : "gives post", q.board ? (System.Action<HandMesh>)Board : Stake, false); q.go.position = q.at + Vector3.up * q.high; q.go.localScale = new Vector3(q.wide / 0.42f, 1f, q.wide / 0.42f); q.go.rotation = Quaternion.Euler(0, Mathf.Repeat(q.at.x * 37f + q.at.z * 11f, 360f), 0);
                var solid = q.go.gameObject.AddComponent<BoxCollider>(); solid.size = new Vector3(0.6f, 0.5f, 0.6f); solid.center = new Vector3(0f, -0.25f, 0f);
            }
            bool over = d < q.wide + 0.35f; var g = q.giving; float was = g.Down; bool held = g.Holds; g.Step(dt, over && Mathf.Abs(you.y - q.at.y - q.high) < 0.35f && !walker.Flying, over && you.y < q.at.y + q.high + 0.4f);
            if (held && !g.Holds) HandSound.Play(HandSound.Of.Wood, 0.6f, 0.7f); if (was == g.Down && g.Trembles <= 0f) return;
            float shake = g.Down > 0f ? 0f : g.Trembles; q.go.position = q.at + new Vector3(Mathf.Sin(Time.time * 41f) * 0.012f * shake, q.high * (1f - g.Down) - (q.board ? 0f : 0.05f) * g.Down, Mathf.Cos(Time.time * 37f) * 0.012f * shake);
        }
        /// <summary>A post's head at the origin, and enough of it below.</summary>
        static void Stake(HandMesh h) { Color wood = HandMesh.Ink("#6d5238"), top = HandMesh.Ink("#93744e"); h.Rod(new Vector3(0f, -3f, 0f), Vector3.zero, 0.2f, 0.24f, wood, wood, 10).Turned(new Vector3(0f, -0.01f, 0f), top, 10, new Vector2(0.24f, 0f), new Vector2(0f, 0.02f)); }
        static void Board(HandMesh h) { Color wood = HandMesh.Ink("#7a5c3d"), dark = HandMesh.Ink("#5a412b"); for (int i = -1; i <= 1; i++) h.Box(new Vector3(i * 0.2f, -0.03f, 0f), new Vector3(0.185f, 0.06f, 0.62f), i == 0 ? wood : dark); }

        // ------------------------------------------------------------ what goes by itself

        void Drifts(Place p, Drift d, Vector3 you, float h, float dt)
        {
            bool there = Mathf.Min(Flat(d.line[0], you), Mathf.Min(Flat(d.line[d.line.Length - 1], you), Flat(p.middle, you))) < AdriftSeen && d.when.Now(p, h) && (d.during.Length == 0 || d.during == Errand.InHand); if (!there) { Clear(d); return; }
            if (d.all == null)
            {
                d.all = new Transform[d.n]; d.y = new float[d.n]; d.asked = new float[d.n];
                for (int i = 0; i < d.n; i++) { d.y[i] = float.NaN; d.all[i] = d.kind == "boat" ? Body("Boat", "drift boat", Rides.Hull, false) : d.kind == "devil" ? Body("Dust devil", "drift devil", Devil, false) : d.kind == "paper" ? Paper() : Body("Lamp on the water", "drift lamp", Lamp, true); d.all[i].gameObject.SetActive(false); }
            }
            float t = Time.time; bool paper = d.kind == "paper"; // they keep their places in the row, and lean from foot to foot
            for (int i = 0; i < d.n; i++)
            {
                float own = Mathf.Repeat(i * 0.618034f, 1f), s = paper ? t * d.pace + i * d.length / d.n : t * d.pace * (0.92f + 0.16f * own) + (i + own * 0.6f) * d.length / d.n; bool back = false; s = d.round ? Watch.ToAndFro(s, d.length, out back) : Mathf.Repeat(s, d.length); Vector3 ahead; var at = OnWay(d.line, s, out ahead); if (back) ahead = -ahead;
                float side = (d.kind == "lamp" ? 1.4f : d.kind == "devil" ? 3f : 0.4f) * Mathf.Sin(t * (0.13f + 0.1f * own) + i * 2.1f); if (paper) side = (i % 2 == 0 ? 0.45f : -0.45f) + 0.12f * side; var across = new Vector3(ahead.z, 0f, -ahead.x).normalized; at += across * side;
                if (t >= d.asked[i]) { d.asked[i] = t + 0.8f + 0.6f * own; float y; if (Lies(d, at, out y)) d.y[i] = float.IsNaN(d.y[i]) || Mathf.Abs(y - d.y[i]) > 2f ? y : Mathf.Lerp(d.y[i], y, 0.6f); else d.y[i] = float.NaN; } // water first; where there is none it is not to be seen
                var go = d.all[i]; bool seen = !float.IsNaN(d.y[i]); if (go.gameObject.activeSelf != seen) go.gameObject.SetActive(seen); if (!seen) continue;
                float ends = d.round ? 1f : Mathf.Clamp01(Mathf.Min(s, d.length - s) / Mathf.Min(3f, d.length * 0.2f)); at.y = d.y[i] + (d.kind == "devil" ? 0f : paper ? 0.03f * Mathf.Abs(Mathf.Sin(t * 3.1f + i)) : 0.02f * Mathf.Sin(t * 1.7f + i)); go.localScale = Vector3.one * Mathf.Max(0.01f, ends * (d.kind == "devil" ? 0.8f + 0.5f * own : 1f));
                go.SetPositionAndRotation(at, paper ? Quaternion.LookRotation(ahead) * Quaternion.Euler(0f, 7f * Mathf.Sin(t * 1.55f + i), 5f * Mathf.Sin(t * 3.1f + i)) : d.kind == "devil" ? Quaternion.Euler(0f, t * (260f + 90f * own), 0f) : d.kind == "boat" ? Quaternion.LookRotation(ahead) * Quaternion.Euler(1.2f * Mathf.Sin(t * 0.9f + i), 0f, 2f * Mathf.Sin(t * 1.1f + i)) : Quaternion.Euler(3f * Mathf.Sin(t * 1.3f + i), own * 360f + t * 6f, 3f * Mathf.Cos(t * 1.1f + i)));
            }
        }
        bool Lies(Drift d, Vector3 at, out float y)
        {
            y = 0f; Vector3 on; if (d.water) { at.y = rig.streamer != null ? rig.streamer.CoarseHeight(at.x, at.z) : 0f; bool hot; y = Waters.Over(at, out hot); if (y < -1e6f || hot) return false; if (Level(at, 0f, out on) && y < on.y + 0.03f) return false; y += d.up; return true; }
            if (!Level(at, 0f, out on)) return false; y = on.y + d.up; return true;
        }

        /// <summary>A little raft with four walls of paper and a flame inside.</summary>
        static void Lamp(HandMesh h)
        {
            Color wood = HandMesh.Ink("#7b5a38"), paper = HandMesh.Ink("#f1dfae"), rib = HandMesh.Ink("#a3683a"); h.Box(new Vector3(0f, 0.02f, 0f), new Vector3(0.34f, 0.04f, 0.34f), wood); h.Box(new Vector3(0f, 0.16f, 0f), new Vector3(0.22f, 0.24f, 0.22f), paper, Quaternion.identity, 1.12f, 1.12f);
            foreach (int x in new[] { -1, 1 }) foreach (int z in new[] { -1, 1 }) h.Rod(new Vector3(x * 0.11f, 0.04f, z * 0.11f), new Vector3(x * 0.125f, 0.29f, z * 0.125f), 0.006f, 0.006f, rib, rib, 4);
        }
        static Transform Paper() { var one = Body("Paper walker", "drift paper", PaperOne, false); var light = Body("Paper lantern", "drift paper light", h => h.Box(Vector3.zero, new Vector3(0.17f, 0.24f, 0.17f), HandMesh.Ink("#f6cf7a")), true); light.SetParent(one, false); light.localPosition = new Vector3(0.1f, 0.94f, 0.62f); return one; }
        /// <summary>One of the paper people: cut out flat, a painted face, a robe in one piece, and a lantern held out in front. They walk along +Z.</summary>
        static void PaperOne(HandMesh h)
        {
            Color white = HandMesh.Ink("#ece6d6"), robe = HandMesh.Ink("#d9d3c6"), ink = HandMesh.Ink("#2c2a2b"), red = HandMesh.Ink("#a8382f"), reed = HandMesh.Ink("#a98a55"); const float Thin = 0.012f;
            h.Box(new Vector3(0f, 0.62f, 0f), new Vector3(0.62f, 1.16f, Thin), robe, Quaternion.identity, 0.55f, 1f).Box(new Vector3(0f, 0.8f, 0f), new Vector3(0.46f, 0.07f, Thin * 1.6f), red).Box(new Vector3(0f, 1.38f, 0f), new Vector3(0.25f, 0.3f, Thin), white).Box(new Vector3(0f, 1.57f, 0f), new Vector3(0.29f, 0.1f, Thin * 1.4f), ink, Quaternion.identity, 0.6f, 1f);
            foreach (int x in new[] { -1, 1 }) h.Box(new Vector3(x * 0.055f, 1.42f, Thin), new Vector3(0.05f, 0.014f, 0.006f), ink).Box(new Vector3(x * 0.07f, 1.34f, Thin), new Vector3(0.045f, 0.03f, 0.006f), red).Box(new Vector3(x * 0.09f, 0.03f, 0.03f), new Vector3(0.1f, 0.06f, 0.16f), ink).Box(new Vector3(x * 0.24f, 0.98f, 0.12f), new Vector3(0.09f, 0.34f, Thin), robe, Quaternion.Euler(-60f, 0f, 0f));
            h.Rod(new Vector3(0.24f, 1f, 0.2f), new Vector3(0.1f, 1.12f, 0.62f), 0.009f, 0.007f, reed, reed, 4).Box(new Vector3(0.1f, 1.07f, 0.62f), new Vector3(0.19f, 0.02f, 0.19f), red).Box(new Vector3(0.1f, 0.81f, 0.62f), new Vector3(0.19f, 0.02f, 0.19f), red);
        }
        /// <summary>What a devil carries: sand and straw on a spiral that widens upward, loose, so that one can see through it.</summary>
        static void Devil(HandMesh h)
        {
            Color sand = HandMesh.Ink("#c9a878"), pale = HandMesh.Ink("#dcc29a"), straw = HandMesh.Ink("#a98a55"); const int All = 150;
            for (int i = 0; i < All; i++)
            {
                float k = i / (float)All, up = 6.5f * k, a = i * 0.71f + (i % 3) * 2.094f, own = Mathf.Repeat(i * 0.618034f, 1f), r = (0.18f + 1.25f * k * k + 0.35f * k) * (0.8f + 0.4f * own), size = 0.05f + 0.07f * own; var at = new Vector3(Mathf.Cos(a) * r, up + 0.05f, Mathf.Sin(a) * r);
                if (i % 11 == 0) h.Box(at, new Vector3(0.02f, 0.02f, 0.3f), straw, Quaternion.Euler(own * 40f, -a * Mathf.Rad2Deg, 0f)); else h.Box(at, new Vector3(size, size * 0.6f, size * 2.6f), i % 2 == 0 ? sand : pale, Quaternion.Euler(0f, -a * Mathf.Rad2Deg, 12f));
            }
        }

        // ------------------------------------------------------------ a sky of its own

        Own skyNow; Place skyOf;
        /// <summary>The weather a place has of its own while something is on there: its kind and how strong, or null. What only lies below it is not the weather one stands in.</summary>
        internal static string SkyHere(out float strength) { strength = 0f; var h = Here; if (h == null) return null; if (h.skyNow != null && h.skyNow.below <= 0f) { strength = h.skyNow.strength; return h.skyNow.kind; } float mist = Mist(); if (mist < 0.12f || Weather.Here != null && Weather.Here.Falling > 0.05f) return null; strength = mist; return "mist"; }
        void Skies(Vector3 you, float h)
        {
            skyNow = null; if (Underground.Now == null) foreach (var p in places) { if (p.skies.Count == 0 || !p.awake || p.run != null) continue; foreach (var s in p.skies) if (s.when.Now(p, h) && Flat(p.middle, you) < s.wide) { skyNow = s; skyOf = p; break; } }
            bool under = skyNow != null && skyNow.below > 0f && rig.streamer != null; if (under) { var at = skyOf.middle; at.y = rig.streamer.CoarseHeight(at.x, at.z) - skyNow.below; SkyClouds.Lie(at, skyNow.wide * 2.4f, skyNow.strength); } else SkyClouds.Lift();
        }
    }
}
