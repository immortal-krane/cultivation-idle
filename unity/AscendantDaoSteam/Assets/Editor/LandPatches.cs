// Country that changes inside one region: a stretch of dunes in red earth, a green corner, a burnt one. Out of the region's
// plan, under "look":
//
//   "patches" [{ at [east, north], half [along, across], turn (degrees from east), grass, earth, rock, water (hex: what the land's own colours turn into there),
//                blades (how much grass stands), thin (how much fewer trees, as "woods"), mix (the trees that grow there, as "woods"),
//                reeds (0 to 1: stands of reeds and low plants on dry ground, as by water), soil (0 to 1: bare earth painted by the metre, for what is too narrow for the colours' grid, once houses and roads stand), dunes (how high sand is blown up, in metres), wave (from crest to crest), wind (the bearing it blows toward) }]
//
// A patch is whole in its middle and gone at its edge, with a ragged border between.
using System.Collections.Generic;
using AscendantDao.Crossplay;
using UnityEngine;

namespace AscendantDao.EditorTools
{
    public static partial class FoothillsBuilder
    {
        sealed class Patch
        {
            public Vector2 at, half, along; public Vector4[] tints; public bool after; public float soil, blades, thin, dunes, wave, crest, reeds, clumps; public bool wooded; public Vector2 wind;
            public readonly List<Growth> mix = new List<Growth>();

            /// <summary>How much of the patch lies here (east, north): 1 in its middle, 0 outside.</summary>
            public float Here(Vector2 en)
            {
                var d = en - at; float u = Vector2.Dot(d, along) / half.x, v = (d.y * along.x - d.x * along.y) / half.y, far = Mathf.Sqrt(u * u + v * v); if (far > 1.25f) return 0f;
                far += (Mathf.PerlinNoise(en.x / 130f + 211.3f, en.y / 130f + 97.1f) - 0.5f) * 0.36f + (Mathf.PerlinNoise(en.x / 37f + 41.9f, en.y / 37f + 13.7f) - 0.5f) * 0.12f;
                return 1f - Mathf.SmoothStep(0f, 1f, Mathf.InverseLerp(0.66f, 1f, far));
            }
        }

        static readonly List<Patch> patches = new List<Patch>(); // this land's

        static List<Patch> ReadPatches(JsonValue look)
        {
            var list = new List<Patch>(); if (look == null || look["patches"] == null) return list; float blades = Num(look, "blades", 1f);
            foreach (var j in look["patches"].Items)
            {
                float turn = Num(j, "turn", 0) * Mathf.Deg2Rad; var p = new Patch { after = j["after"] != null, at = EN(j["at"]), half = EN(j["half"]), along = new Vector2(Mathf.Cos(turn), Mathf.Sin(turn)), soil = Num(j, "soil", 0), blades = Num(j, "blades", blades), thin = Num(j, "thin", 0), reeds = Num(j, "reeds", 0), crest = Num(j, "crest", 0), clumps = Num(j, "clumps", 0), wooded = j["clumps"] != null && Num(j, "clumps", 0) == 0f, dunes = Num(j, "dunes", 0), wave = Num(j, "wave", 50), wind = Bearing(Num(j, "wind", 90)) };
                p.tints = new Vector4[TintNames.Length];
                for (int t = 0; t < TintNames.Length; t++) { var h = t == 4 ? null : j[TintNames[t]]; if (h != null) { var c = Hex(h.AsString()).linear; p.tints[t] = new Vector4(c.r, c.g, c.b, 1); } }
                ReadMix(j["mix"], p.mix); list.Add(p);
            }
            return list;
        }

        /// <summary>A region's colours with its patches laid over them, at a place (east, north).</summary>
        static Vector4 Patched(Vector4 own, List<Patch> over, int tint, Vector2 en)
        {
            foreach (var p in over) if (p.tints[tint].w > 0f) own = Vector4.Lerp(own, p.tints[tint], p.Here(en));
            return own;
        }

        static float BladesAt(Vector2 u, float own) { foreach (var p in patches) own = Mathf.Lerp(own, p.blades, p.Here(new Vector2(-u.x, -u.y))); return own; }
        static float ReedsAt(Vector2 u) { float t = 0f; foreach (var p in patches) if (p.reeds > 0f) t = Mathf.Max(t, p.reeds * p.Here(new Vector2(-u.x, -u.y))); return t; }
        /// <summary>"clumps" (0 to 1): how much of a patch is left without a tree, what does grow standing together. A patch that says 0 keeps its trees from the patches before it. Taken out after all else is placed, so nothing kept moves.</summary>
        static bool BetweenClumps(Vector2 u)
        {
            var en = new Vector2(-u.x, -u.y); float bare = 0f;
            foreach (var p in patches) if (p.clumps > 0f) bare = Mathf.Max(bare, p.clumps * p.Here(en)); else if (p.wooded) bare *= 1f - p.Here(en);
            return bare > 0f && Mathf.PerlinNoise(en.x / 46f + 317.7f, en.y / 46f + 153.1f) < bare;
        }

        static float ThinAt(Vector2 u) { float t = woodThin; foreach (var p in patches) t += p.thin * p.Here(new Vector2(-u.x, -u.y)); return t; }

        /// <summary>What grows at a place: the land's own mix, or its patch's.</summary>
        static List<Growth> MixAt(Vector2 u, List<Growth> own)
        {
            foreach (var p in patches) if (p.mix.Count > 0 && p.Here(new Vector2(-u.x, -u.y)) > 0.5f) own = p.mix;
            return own;
        }

        /// <summary>Sand blown into dunes: long backs to windward, short steep faces to lee, crests that bend and die out.</summary>
        static void Dunes()
        {
            patches.Clear(); patches.AddRange(ReadPatches(land.plan["look"]));
            // A site with "swept": 1 is kept clear of them: its ground was levelled before, and dunes laid over it put a street in a trough and its houses on the crest.
            // As far as a town strung along its road reaches (one and a half times its radius), and 40 m more to run out in.
            float[] free = null;
            foreach (var s in SitesOfToday())
            {
                if (s["at"] == null || Num(s, "swept", 0f) <= 0f) continue;
                if (free == null) { free = new float[FW * FH]; for (int k = 0; k < free.Length; k++) free[k] = 1f; }
                Spare(free, EN(s["at"]), EN(s["at"]), Num(s, "radius", 60f) * 1.5f + 6f, 40f);
            }
            Blow(free, false);
        }

        /// <summary>The dunes with "after": blown up when today's houses and roads stand, and kept off them. Raised first, five stretches of high dunes in the Sands moved sixteen farmhouses.</summary>
        static void LateDunes()
        {
            if (!patches.Exists(p => p.after && p.dunes > 0f)) return; var free = new float[FW * FH]; for (int k = 0; k < free.Length; k++) free[k] = float.IsNaN(waterAt[k]) ? 1f : 0f;
            foreach (var f in feet) Spare(free, -f.c, -f.c, Mathf.Max(f.w, f.d) * 0.5f + 3f, 16f);
            foreach (var w in roads) for (int i = 0; i + 1 < w.pts.Count; i++) Spare(free, -w.pts[i], -w.pts[i + 1], w.width * 0.5f + 2f, 16f);
            report.Add("  dunes blown up after today's houses and roads: " + Blow(free, true) + " m2");
        }

        /// <summary>A patch's "soil": bare earth by the metre, off roads and out of water. After today's houses, whose places ask how bare the ground is.</summary>
        static void LateSoil()
        {
            int bare = 0;
            foreach (var p in patches)
            {
                if (p.soil <= 0f) continue; float reach = Mathf.Max(p.half.x, p.half.y) * 1.25f;
                ForCells(RectAround(p.at, reach, reach), (k, u) => { float s = 0.97f * p.soil * p.Here(u); if (s <= soilAt[k] || roadAt[k] > 0.2f || !float.IsNaN(waterAt[k])) return; soilAt[k] = s; if (s > 0.5f) bare++; });
            }
            if (bare > 0) report.Add("  bare earth painted by the patches: " + bare + " m2");
        }

        static int Blow(float[] free, bool after)
        {
            int moved = 0;
            foreach (var p in patches)
            {
                bool again = after && !p.after; // laid before the villages: only their ripples are drawn anew
                if (p.dunes <= 0f || p.after && !after) continue; float reach = Mathf.Max(p.half.x, p.half.y) * 1.25f; var across = new Vector2(-p.wind.y, p.wind.x);
                ForCells(RectAround(p.at, reach, reach), (k, u) =>
                {
                    var en = u; float here = p.Here(en); if (free != null) here *= free[k]; if (here <= 0f) return; float a = Vector2.Dot(en, p.wind), b = Vector2.Dot(en, across);
                    float bend = (Mathf.PerlinNoise(b / 120f + 9.1f, a / 260f + 3.3f) - 0.5f) * 1.5f, t = Mathf.Repeat(a / p.wave + bend, 1f);
                    float rise = t < 0.7f ? Mathf.SmoothStep(0, 1, t / 0.7f) : Mathf.SmoothStep(1, 0, (t - 0.7f) / 0.3f), tall = 0.25f + 1.1f * Mathf.PerlinNoise(en.x / 95f + 51f, en.y / 95f + 77f);
                    float even = Mathf.Sin((a + bend * 14f) * 2.1f), broken = !after ? even : Mathf.SmoothStep(0f, 1f, (Mathf.PerlinNoise(en.x / 47f + 13f, en.y / 47f + 29f) - 0.4f) / 0.25f) * Mathf.Sin((a + bend * 14f + 5f * Mathf.PerlinNoise(en.x / 19f + 7f, en.y / 19f + 41f)) * 2.1f);
                    // Ripples a foot apart, even while the villages are laid out (other ones moved 114 houses of the Sands), afterwards in fields that come and go: even ones were stripes from the air.
                    // "crest" (metres): a ridge along the top of every dune, a long back to the wind and a sharp edge to the lee; only when today's houses and roads stand, and kept off them.
                    if (after && p.crest > 0f) { float off = (t - 0.7f) * p.wave; field[k] += here * p.crest * tall * (off < 0f ? Mathf.Max(0f, 1f + off / 9f) : Mathf.Max(0f, 1f - off / 2.2f)); }
                    if (again) { field[k] += here * 0.09f * (broken - even); return; }
                    field[k] += here * p.dunes * (rise * tall - 0.35f) + here * 0.09f * broken; moved++;
                });
            }
            return moved;
        }
    }
}
