// The wild land between the settlements, planned: pine woods on the hills and to the north, broadleaf woods in the
// lowlands, bamboo groves, blossom by the water, reeds and stones along the banks, a floor of ferns and bushes,
// flowers in the meadows, and the stone needles of the Soul Valley spire forest by the hunter village.
// Planned at the end of Gardens(), so everybody's way is found round the trunks, and the same every build.
// It is a list, not objects: FoothillsWildsDraw.cs bakes it into the world, Scripts/Game/Wilds.cs draws it.
using System.Collections.Generic;
using AscendantDao.Crossplay;
using AscendantDao.Game;
using UnityEngine;

namespace AscendantDao.EditorTools
{
    public static partial class FoothillsBuilder
    {
        struct Wild { public Vector3 at; public float height, yaw; public int kind; }
        struct Spire { public Vector3 at; public float r, h, yaw; public int kind; }
        sealed class WildKind
        {
            public string model; public float near, far, trunk; public bool stone, small;
            public WildKind(string model, float near, float far, float trunk, bool stone = false, bool small = false) { this.model = model; this.near = near; this.far = far; this.trunk = trunk; this.stone = stone; this.small = small; }
        }

        // The real model to `near` metres, its picture to `far`. At most 64 (Wilds.cs, WildFar.shader); from the 41st on both sheets of far pictures are twice as big.
        static readonly WildKind[] wildKinds =
        {
            new WildKind("trees/greenPine", 62, 9000, 0.035f), new WildKind("trees/greenPineTall", 62, 9000, 0.035f), new WildKind("trees/greenPineDark", 62, 9000, 0.035f), new WildKind("trees/huangshanPine", 62, 9000, 0.05f),
            new WildKind("trees/roundLeaf", 55, 9000, 0.07f), new WildKind("trees/roundLeafTall", 62, 9000, 0.065f), new WildKind("trees/twisted", 60, 9000, 0.07f), new WildKind("trees/twistedTall", 60, 9000, 0.06f),
            new WildKind("trees/blossom", 62, 9000, 0.07f), new WildKind("trees/banyan", 70, 9000, 0.06f), new WildKind("trees/deadTree", 55, 2500, 0.07f), new WildKind("trees/bamboo", 45, 2500, 0.035f),
            new WildKind("nature/rock3", 60, 900, 0.5f, true), new WildKind("nature/mossyBoulder", 35, 900, 0.5f, true),
            new WildKind("nature/rock1", 40, 130, 0, true, true), new WildKind("nature/rock2", 40, 130, 0, true, true),
            new WildKind("nature/bushGreen", 34, 140, 0, false, true), new WildKind("nature/bushWild", 34, 140, 0, false, true), new WildKind("nature/fern", 26, 75, 0, false, true), new WildKind("nature/plant", 26, 75, 0, false, true),
            new WildKind("nature/flowers", 28, 90, 0, false, true), new WildKind("nature/flowersTall", 28, 90, 0, false, true), new WildKind("nature/reedClump", 20, 150, 0, false, true), new WildKind("nature/lotusPatch", 24, 150, 0, false, true),
            new WildKind("trees/willow", 62, 9000, 0.06f), new WildKind("trees/plumBlossom", 62, 9000, 0.06f), new WildKind("trees/redTwisted", 60, 9000, 0.07f),
            new WildKind("trees/seaPalm", 62, 9000, 0.04f), new WildKind("trees/datePalm", 62, 9000, 0.045f), new WildKind("trees/fanPalm", 55, 9000, 0.035f), new WildKind("trees/jungleGiant", 90, 9000, 0.07f),
            new WildKind("kit/litterTwigs", 24, 60, 0, false, true), new WildKind("kit/litterLeaves", 24, 60, 0, false, true), new WildKind("kit/litterBark", 24, 60, 0, false, true), new WildKind("kit/stumpFresh", 34, 120, 0, false, true), new WildKind("kit/stumpOld", 34, 120, 0, false, true), new WildKind("kit/mushroomsFloor", 20, 50, 0, false, true),
            new WildKind("nature/bushDry", 34, 140, 0, false, true), new WildKind("trees/saxaul", 55, 9000, 0.05f), new WildKind("trees/desertPoplar", 62, 9000, 0.05f), // last, so that every number before them stays
        };
        static float Grove = 0.77f; // where bamboo takes over: higher is less of it
        const int WildRing = 896; // metres of wood past the square, so its edge is not a line

        static readonly List<Wild> wilds = new List<Wild>();
        static readonly List<Spire> spires = new List<Spire>();
        static readonly List<Wilds.View> wildViews = new List<Wilds.View>();
        static Squares<Vector3> wildBy; // x, z, radius of every trunk, stone and needle
        static float[] woodAt;          // 0 to 1: how deep in a wood, for the paint

        static int WK(string model) { for (int i = 0; i < wildKinds.Length; i++) if (wildKinds[i].model.EndsWith("/" + model)) return i; throw new System.Exception("no wild kind " + model); }

        static void ForgetWilds() { Mixes(); wilds.Clear(); spires.Clear(); wildViews.Clear(); wildBy = null; woodAt = null; ForgetLoose(); }

        /// <summary>A trunk, a stone or a needle of the wild land within `r` of here (up to about a metre).</summary>
        static bool ByWild(Vector2 p, float r)
        {
            if (wildBy == null) return false;
            foreach (var w in wildBy.At(p)) { float x = w.x - p.x, z = w.y - p.y, room = w.z + r; if (x * x + z * z < room * room) return true; }
            return false;
        }

        /// <summary>For every metre of the square, how far the nearest `from` metre is (up to 120).</summary>
        static float[] Away(System.Func<int, bool> from)
        {
            const float D = 1.4142f;
            var d = new float[FW * FH]; for (int i = 0; i < d.Length; i++) d[i] = from(i) ? 0f : 120f;
            for (int z = 0; z < FH; z++)
                for (int x = 0; x < FW; x++)
                {
                    int k = z * FW + x; float v = d[k]; if (v == 0f) continue;
                    if (x > 0) v = Mathf.Min(v, d[k - 1] + 1f);
                    if (z > 0) { v = Mathf.Min(v, d[k - FW] + 1f); if (x > 0) v = Mathf.Min(v, d[k - FW - 1] + D); if (x < FW - 1) v = Mathf.Min(v, d[k - FW + 1] + D); }
                    d[k] = v;
                }
            for (int z = FH - 1; z >= 0; z--)
                for (int x = FW - 1; x >= 0; x--)
                {
                    int k = z * FW + x; float v = d[k]; if (v == 0f) continue;
                    if (x < FW - 1) v = Mathf.Min(v, d[k + 1] + 1f);
                    if (z < FH - 1) { v = Mathf.Min(v, d[k + FW] + 1f); if (x < FW - 1) v = Mathf.Min(v, d[k + FW + 1] + D); if (x > 0) v = Mathf.Min(v, d[k + FW - 1] + D); }
                    d[k] = v;
                }
            return d;
        }

        static float Step01(float a, float b, float v) { return Mathf.SmoothStep(0, 1, Mathf.InverseLerp(a, b, v)); }
        static float Perlin(Vector2 p, float size, float salt) { return Mathf.PerlinNoise(p.x / size + salt, p.y / size + salt * 0.37f + 11.3f); }
        static float SlopeAt(Vector2 p) { float x = Hat(p.x + 2, p.y) - Hat(p.x - 2, p.y), z = Hat(p.x, p.y + 2) - Hat(p.x, p.y - 2); return Mathf.Sqrt(x * x + z * z) / 4f; }

        /// <summary>How thick the wood is by place alone (0 open, 1 deep): broad woods with clearings, thicker to the north-west, thin round the southern fields.</summary>
        static float WoodNoise(Vector2 p)
        {
            float e = -p.x, n = -p.y, v = Perlin(p, 230f, 31f) * 0.62f + Perlin(p, 74f, 57f) * 0.38f;
            v += 0.16f * Step01(-250f, -700f, e) * Step01(250f, 600f, n); // the Soul Valley side
            v += 0.06f * Step01(150f, 700f, n) - 0.04f * Step01(-250f, -600f, n) * Step01(600f, 250f, Mathf.Abs(e));
            v -= ThinAt(p);
            return Step01(0.44f, 0.56f, v);
        }

        static void AddWild(int kind, Vector2 p, float y, float height, System.Random rnd) { wilds.Add(new Wild { kind = kind, at = new Vector3(p.x, y, p.y), height = height, yaw = Rand(rnd, 0, 360) }); }

        /// <summary>One that is bumped into, and walked round.</summary>
        static void AddTree(int kind, Vector2 p, float y, float height, System.Random rnd)
        {
            AddWild(kind, p, y, height, rnd); var k = wildKinds[kind];
            wildBy.Add(new Vector3(p.x, p.y, k.trunk * height), p, 2.2f);
        }

        /// <summary>What grows here. A land that swaps a kind of tree away does not borrow it from a neighbour near the border either: one of its own grows there.</summary>
        static int TreeFor(Vector2 p, float y, System.Random rnd, out float height)
        {
            int kind = AnyTreeFor(p, y, rnd, out height);
            return woodMix.Count > 0 && treeSwap.ContainsKey(wildKinds[kind].model) ? FromMix(MixAt(p, woodMix), p, rnd, out height) : kind;
        }

        static int AnyTreeFor(Vector2 p, float y, System.Random rnd, out float height)
        {
            var lent = BorderMix(p); if (lent != null && lent.Count > 0) return FromMix(lent, p, rnd, out height); // LandLook.cs
            if (lent == null) if (woodMix.Count > 0) return FromMix(MixAt(p, woodMix), p, rnd, out height);
            float e = -p.x, n = -p.y; double r = rnd.NextDouble();
            float pine = Perlin(p, 120f, 77f) + 0.3f * Step01(45f, 100f, y) + 0.25f * Step01(-350f, -700f, e) * Step01(250f, 550f, n) + 0.06f * Step01(0f, 400f, n);
            if (y > 115f && r < 0.45) { height = Rand(rnd, 6f, 10f); return WK("huangshanPine"); }
            if (pine + ((float)rnd.NextDouble() - 0.5f) * 0.16f > 0.47f)
            {
                if (r > 0.985) { height = Rand(rnd, 6f, 10f); return WK("deadTree"); }
                height = Rand(rnd, 9f, 15.5f); return r < 0.35 ? WK("greenPine") : r < 0.65 ? WK("greenPineTall") : WK("greenPineDark");
            }
            height = Rand(rnd, 7f, 11.5f);
            return r < 0.36 ? WK("roundLeaf") : r < 0.7 ? WK("roundLeafTall") : r < 0.87 ? WK("twisted") : WK("twistedTall");
        }

        static void PlanWilds()
        {
            OpenSpots(); OffNewGround(); HayOffStone(); // LandMends.cs
            var t0 = System.DateTime.Now; var rnd = new System.Random(7707);
            var road = Away(k => roadAt[k] > 0.15f);
            var water = Away(IsWater); // the rest of it burns
            var land = Away(k => float.IsNaN(waterAt[k]));
            var own = new bool[FW * FH]; // what belongs to somebody, or has something over it
            foreach (var g in plants) own[Cell(g.at.x, g.at.z)] = true;
            foreach (var s in sectSpans) Under(own, s.a, s.b, s.width * 0.5f + 1.5f);
            foreach (var b in bridgeLog) Under(own, b.a, b.b, b.width * 0.5f + 1.5f);
            if (sectData != null) foreach (var kind in new[] { "peaks", "tiers" })
                foreach (var t in sectData[kind].Items)
                {
                    var c = U(EN(t["at"])); float r = kind == "peaks" ? Num(t, "radius", 40) - 2f : Mathf.Max(Num(t, "across", 80), Num(t, "along", 44)) * 0.5f;
                    for (float x = -r; x <= r; x++) for (float z = -r; z <= r; z++) if (x * x + z * z < r * r) own[Cell(c.x + x, c.y + z)] = true;
                }
            var built = Away(k => grassOff[k] || used[k] != 0 || greenAt[k] || own[k] || soilAt[k] > 0.3f && !mudAt[k]);
            var box = new Rect(cityBox.xMin - 16, cityBox.yMin - 16, cityBox.width + 32, cityBox.height + 32);
            System.Func<Vector2, bool> city = p => box.Contains(new Vector2(-p.x, -p.y));
            float x1 = X0 + FW - 10, z1 = Z0 + FH - 10;
            wildBy = new Squares<Vector3>();
            Spires(rnd, road, water, built, city);

            woodAt = new float[FW * FH];
            for (int gz = 0; gz < FH; gz += 4)
                for (int gx = 0; gx < FW; gx += 4)
                {
                    var p = new Vector2(X0 + gx, Z0 + gz); int k = Cell(p.x, p.y); float v = 0f, s = SlopeAt(p);
                    if (!city(p) && s < 0.92f)
                    {
                        v = Mathf.Max(WoodNoise(p), 0.75f * Step01(0.3f, 0.5f, s)); // what is too steep to plough or graze stays wooded
                        v *= 1f - 0.6f * Step01(95f, 130f, Hat(p.x, p.y)) * Step01(0.25f, 0.1f, s); // open tops
                        v *= Step01(2.2f, 9f, road[k]) * Step01(3.5f, 11f, built[k]) * Step01(1.6f, 6f, water[k]) * Step01(0.92f, 0.75f, s);
                    }
                    for (int j = 0; j < 4 && gz + j < FH; j++) for (int i = 0; i < 4 && gx + i < FW; i++) woodAt[(gz + j) * FW + gx + i] = v;
                }

            int trees = 0, groves = 0, floor = 0, reeds = 0, lotuses = 0, stones = 0, flowers = 0;

            // Trees: one to a square of 4.7 m in a wood, a few alone in the open.
            const float T = 4.7f; float hgt; var inner = rnd; var rim = new System.Random(7708);
            foreach (float off in new[] { 10f, 1f }) // then the last strides before the edge, where the neighbour's woods go on
            for (float z = Z0 + off; z < Z0 + FH - off; z += T)
                for (float x = X0 + off; x < X0 + FW - off; x += T)
                {
                    rnd = off < 10f ? rim : inner; if (off < 10f && x > X0 + 10 && x < x1 - T && z > Z0 + 10 && z < z1 - T) continue;
                    var p = new Vector2(x + Rand(rnd, 0, T * 0.8f), z + Rand(rnd, 0, T * 0.8f)); double r = rnd.NextDouble(); if (p.x > X0 + FW - off || p.y > Z0 + FH - off) continue;
                    if (off < 10f && p.x > X0 + 10 && p.x < x1 && p.y > Z0 + 10 && p.y < z1) continue;
                    int k = Cell(p.x, p.y); if (road[k] < 2.6f || built[k] < 3.6f || water[k] < 2f || city(p)) continue;
                    float w = woodAt[k]; if (r > Mathf.Max(w * 0.8f, built[k] > 9f ? 0.016f : 0.005f, shoreMix.Count > 0 && water[k] < 12f && built[k] > 6f ? 0.13f : 0f)) continue;
                    float s = SlopeAt(p), y = Hat(p.x, p.y); if (s > 0.92f || ByWild(p, 0.8f) || Kept(p)) continue;
                    if (y < 95f && Perlin(p, 62f, 203f) > Grove) continue; // a bamboo grove
                    int kind = shoreMix.Count > 0 && water[k] < 34f && rnd.NextDouble() < 0.8 ? FromMix(shoreMix, p, rnd, out hgt) : TreeFor(p, y, rnd, out hgt);
                    if (y < 80f && Perlin(p, 48f, 411f) > (water[k] < 60f ? 0.6f : 0.73f) && rnd.NextDouble() < 0.7) StandOf(grove, rnd, ref kind, ref hgt); // LandLook.cs
                    if (w < 0.15f && y < 70f && rnd.NextDouble() < 0.12) StandOf(lone, rnd, ref kind, ref hgt);
                    AddTree(kind, p, y - 0.1f - 0.25f * s, hgt * (w > 0.15f && w < 0.5f ? 0.8f : 1f), rnd); trees++;
                }
            rnd = inner;
            // Bamboo: stands with room to walk and for the camera, and winding gaps through them.
            const float B = 2.7f; int bamboo = WK("bamboo");
            for (float z = Z0 + 10; z < z1; z += B)
                for (float x = X0 + 10; x < x1; x += B)
                {
                    var p = new Vector2(x + Rand(rnd, 0, 1.5f), z + Rand(rnd, 0, 1.5f)); double r = rnd.NextDouble(); if (p.x > x1 || p.y > z1) continue;
                    float g = Perlin(p, 62f, 203f); if (g < Grove || r > 0.3f + (g - Grove) * 7f) continue;
                    int k = Cell(p.x, p.y); if (road[k] < 2.8f || built[k] < 3f || water[k] < 5f || city(p) || Mathf.Abs(Perlin(p, 21f, 733f) - 0.5f) < 0.045f) continue;
                    float s = SlopeAt(p), y = Hat(p.x, p.y); if (y > 95f || s > 0.6f || ByWild(p, 0.5f) || Kept(p)) continue;
                    AddTree(bamboo, p, y - 0.1f, Rand(rnd, 6f, 10f), rnd); groves++;
                }
            // The wood's floor, the meadows, the banks and the scree.
            const float F3 = 3.1f; int bush = WK("bushGreen"), bushF = WK("bushWild"), fern = WK("fern"), plant = WK("plant"), fl = WK("flowers"), flT = WK("flowersTall"), r1 = WK("rock1"), r2 = WK("rock2"), r3 = WK("rock3"), moss = WK("mossyBoulder"); int left = 0;
            for (float z = Z0 + 10; z < z1; z += F3)
                for (float x = X0 + 10; x < x1; x += F3)
                {
                    var p = new Vector2(x + Rand(rnd, 0, F3), z + Rand(rnd, 0, F3)); double r = rnd.NextDouble(), q = rnd.NextDouble(); if (p.x > x1 || p.y > z1) continue;
                    int k = Cell(p.x, p.y); if (road[k] < 1.2f || built[k] < 2f || water[k] < 0.6f || city(p)) continue;
                    float w = woodAt[k], s = SlopeAt(p), y = Hat(p.x, p.y), bank = Mathf.Max(Step01(6f, 1.5f, water[k]), gravelAt[k]), edge = w * (1f - w) * 4f;
                    float rocky = Mathf.Max(0.16f * bank, 0.075f * Step01(0.5f, 0.75f, s)) + 0.006f, clump = Perlin(p, 11f, 83f);
                    if (s > 1.1f) continue; // a sheer face holds nothing
                    if (r < rocky * (clump > 0.5f ? 1.7f : 0.4f))
                    {
                        if (q < 0.3 && road[k] > 3.5f && built[k] > 4f && !ByWild(p, 0.9f) && !Kept(p)) { bool m = q < 0.1 && bank > 0.2f; float h = Rand(rnd, 0.8f, 2.1f); AddTree(m ? moss : r3, p, y - 0.16f * h - 0.3f * s * h, h, rnd); }
                        else AddWild(q < 0.65 ? r1 : r2, p, y - 0.06f, Rand(rnd, 0.25f, 0.7f), rnd);
                        stones++; continue;
                    }
                    if (s > 0.85f) continue; var low_ = LowHere(p); // near a border by the neighbour's ways in some places, and by this land's in others
                    if (r < 0.1f + 0.24f * w + 0.2f * edge && clump > 0.42f && (w > 0.05f || q < 0.12))
                    {
                        if ((q < 0.6 || low_.off) && low_.Bare(p, y)) { Rand(rnd, 0, 1); Rand(rnd, 0, 1); left++; continue; } // the same two throws, so what grows elsewhere stays put
                        if (low_.dry && q >= 0.6 && low_.Bare(p, y)) AddWild(WK("bushDry"), p, y - 0.2f, Rand(rnd, 0.7f, 1.3f), rnd);
                        else if (q < 0.42) AddWild(fern, p, y - 0.03f, Rand(rnd, 0.5f, 0.95f), rnd); else if (q < 0.6) AddWild(plant, p, y - 0.03f, Rand(rnd, 0.4f, 0.7f), rnd);
                        else if (q < 0.9) AddWild(bush, p, y - 0.22f, Rand(rnd, 0.8f, 1.6f), rnd); else AddWild(bushF, p, y - 0.18f, Rand(rnd, 0.8f, 1.3f), rnd);
                        floor++; continue;
                    }
                    if (w < 0.3f && s < 0.5f && Perlin(p, 34f, 149f) > 0.62f && r < 0.4) { if (low_.Bare(p, y)) { Rand(rnd, 0, 1); Rand(rnd, 0, 1); left++; continue; } AddWild(q < 0.6 ? fl : flT, p, y - 0.03f, Rand(rnd, 0.35f, 0.7f), rnd); flowers++; }
                }
            if (left > 0) report.Add("    ferns, low plants and flowers kept off bare ground: " + left);
            // Reeds in the shallows and at the brim, in stands; lotus on still water.
            const float E = 1.35f; int reed = WK("reedClump"), lotus = WK("lotusPatch"), low = WK("plant"), sown = 0;
            for (float z = Z0 + 10; z < z1; z += E)
                for (float x = X0 + 10; x < x1; x += E)
                {
                    int k = Cell(x, z); bool wet = !float.IsNaN(waterAt[k]); if (Molten(k) || wet && waterAt[k] < SeaLevel + 0.02f) continue; float asked = wet ? 0f : ReedsAt(new Vector2(x, z)); if (wet ? land[k] > 22f : water[k] > 1.4f && asked <= 0.02f) continue;
                    var p = new Vector2(x + Rand(rnd, 0, E), z + Rand(rnd, 0, E)); double r = rnd.NextDouble(); if (p.x > x1 || p.y > z1) continue;
                    k = Cell(p.x, p.y); wet = !float.IsNaN(waterAt[k]); if (road[k] < 2f || built[k] < 3.5f || city(p)) continue;
                    float y = Hat(p.x, p.y); if (y > 90f) continue;
                    if (asked > 0.02f && water[k] > 1.4f) // a patch that asks for them (LandPatches.cs): stands of reeds, low plants between
                    {
                        if (r > asked * 0.3f || SlopeAt(p) > 0.8f || road[k] < 2.6f || ByWild(p, 0.7f) || Kept(p)) continue;
                        bool stand = Perlin(p, 17f, 517f) > 0.5f; if (!stand && r > asked * 0.12f) continue;
                        if (stand) { AddWild(reed, p, y - 0.05f, Rand(rnd, 0.9f, 1.8f), rnd); reeds++; } else AddWild(low, p, y - 0.03f, Rand(rnd, 0.35f, 0.6f), rnd);
                        sown++; continue;
                    }
                    if (land[k] < 2.4f && water[k] < 1.5f)
                    {
                        if (Perlin(p, 26f, 301f) < 0.52f || r > 0.6 || SlopeAt(p) > 1.2f) continue;
                        if (wet) y = Mathf.Max(y, waterAt[k] - 0.6f);
                        AddWild(reed, p, y - 0.05f, Rand(rnd, 1.3f, 2.3f), rnd); reeds++; continue;
                    }
                    if (!wet || land[k] < 3f || r > 0.16 || Perlin(p, 21f, 331f) < 0.55f) continue;
                    float lv = waterAt[k], a0 = waterAt[Cell(p.x + 5, p.y)], a1 = waterAt[Cell(p.x - 5, p.y)], a2 = waterAt[Cell(p.x, p.y + 5)], a3 = waterAt[Cell(p.x, p.y - 5)];
                    if (Mathf.Abs(a0 - a1) < 0.004f && Mathf.Abs(a2 - a3) < 0.004f && Mathf.Abs(a0 - lv) < 0.004f) { AddWild(lotus, p, lv - 0.03f, Rand(rnd, 0.45f, 0.75f), rnd); lotuses++; if (NoLotus()) { wilds.RemoveAt(wilds.Count - 1); lotuses--; } }
                }
            PostReeds(reed, lotus); ReedBeds(reed); // LandMarsh.cs, LandStands.cs
            int ring = RingTrees(rnd);
            Views(road, water, built);
            BorderCountry(road, water, built, city); // LandBorder.cs: only where the plan asks; last, so nothing above moves
            Trunks(rnd); // LandTrees.cs: only of the new places
            WoodFloor(road, water, built, city); // LandStands.cs: only where the plan asks
            ShowFaces(); OffLava(); // LandLava.cs
            LooseGround(road, water, built, city); // LandLoose.cs: only where the plan asks
            EvenShores(road, built); // LandMends.cs: last, when nothing is placed by the ground any more
            report.Add("The wild land: " + trees + " trees, " + groves + " bamboos, " + floor + " ferns and bushes, " + flowers + " flowers, " + reeds + " reeds (" + sown + " asked for by patches), " + lotuses + " lotus patches, " + stones + " stones and " +
                       spires.Count + " stone needles and crags in the square; " + ring + " trees past its edge (planned in " + (System.DateTime.Now - t0).TotalSeconds.ToString("0.0") + " s)");
        }

        /// <summary>
        /// Trees that stand in the way of a landmark's face come out again: before a planned place that asks to be clear, and on the line of the road
        /// 32 m either side of a gate over it, and wherever the road bends, between the gate and whoever comes up the road from 55 m off. Taken out at the end, so nothing else that grows moves.
        /// </summary>
        static void ShowFaces()
        {
            var faces = new List<KeyValuePair<Vector2, Vector2>>(); var room = new List<Vector2>(); // from, toward; half the width, how far
            foreach (var g in gateways) foreach (int s in new[] { 1, -1 }) { faces.Add(new KeyValuePair<Vector2, Vector2>(new Vector2(g.at.x, g.at.z), FwdOf(g.yaw) * s)); room.Add(new Vector2(6.5f, 32f)); }
            var list = land.plan["places"];
            if (list != null) foreach (var j in list.Items)
            {
                if (j["clear"] == null || j["model"] == null) continue; string id = j["id"].AsString(); var pl = places.Find(p => p.id == id); if (pl == null || pl.foot == null) continue;
                faces.Add(new KeyValuePair<Vector2, Vector2>(pl.c, pl.front.normalized)); room.Add(new Vector2(Mathf.Clamp(pl.foot.w * 0.5f, 3f, 14f), pl.foot.d * 0.5f + Mathf.Max(j["seen"] != null ? 32f : 14f, pl.foot.w * 0.5f))); // a great front is looked at from farther off
            }
            var looks = new List<KeyValuePair<Vector2, Vector2>>(); var wide = new List<float>(); // from the road, to the gate; half the width there
            foreach (var g in gateways)
            {
                var c = new Vector2(g.at.x, g.at.z);
                foreach (var r in roads)
                {
                    int at = r.pts.FindIndex(p => (p - c).sqrMagnitude < 1f); if (at < 0) continue;
                    foreach (int s in new[] { 1, -1 }) { float gone = 0f; for (int i = at + s; i >= 0 && i < r.pts.Count && gone < 55f; i += s) { gone += Vector2.Distance(r.pts[i], r.pts[i - s]); if (gone > 12f) { looks.Add(new KeyValuePair<Vector2, Vector2>(r.pts[i], c)); wide.Add(6.5f); } } }
                }
            }
            if (list != null) foreach (var j in list.Items) // and to a border's columns beside the road
            {
                if (j["seen"] == null) continue; string id = j["id"].AsString(); var pl = places.Find(p => p.id == id); if (pl == null) continue; float half = pl.foot == null ? 6.5f : Mathf.Clamp(pl.foot.w * 0.5f + 1.5f, 6.5f, 14f);
                foreach (var r in roads) foreach (var p in r.pts) { float far = Vector2.Distance(p, pl.c); if (far > 12f && far < 55f) { looks.Add(new KeyValuePair<Vector2, Vector2>(p, pl.c)); wide.Add(half); } }
            }
            AddViews(looks, wide); // LandStands.cs
            float low = BushFrom(); // LandLoose.cs
            var eyes = keptPlaces.FindAll(s => s.kind == "landmark" && s.front.sqrMagnitude > 0.1f).ConvertAll(s => new KeyValuePair<Vector2, Vector2>(s.at + s.front.normalized * s.stand, -s.front.normalized)); int before = 0; if (OldLow) { eyes.Clear(); report.Add("    low plants as they were (-oldlow)"); } // where one stands for a landmark, and which way it lies
            int n = wilds.RemoveAll(w =>
            {
                var kind = wildKinds[w.kind]; if (kind.stone || kind.small && (w.height < low || !kind.model.StartsWith("nature/bush"))) return false; var p = new Vector2(w.at.x, w.at.z); if (!kind.small && BetweenClumps(p)) return true;
                if (kind.small && kind.model.StartsWith("nature/bush")) foreach (var e in eyes) { var o = p - e.Key; if (o.sqrMagnitude < 144f && Vector2.Dot(o, e.Value) > -1f) { before++; return true; } } // no bush within 12 m of it on that side
                for (int i = 0; i < faces.Count; i++) { var o = p - faces[i].Key; var f = faces[i].Value; float on = Vector2.Dot(o, f); if (on > 0f && on < room[i].y && Mathf.Abs(o.x * f.y - o.y * f.x) < room[i].x) return true; }
                for (int i = 0; i < looks.Count; i++) // as wide as the gate where it stands, narrowing to the eye
                { var l = looks[i]; var o = p - l.Key; var f = l.Value - l.Key; float far = f.magnitude, on = Vector2.Dot(o, f) / far; if (on > 0f && on < far && Mathf.Abs(o.x * f.y - o.y * f.x) / far < Mathf.Lerp(2f, wide[i], on / far)) return true; }
                return false;
            });
            if (n > 0) report.Add("    trees taken from before landmarks and gates, and between the clumps: " + n + (before > 0 ? ", " + before + " of them bushes close before a landmark" : ""));
        }

        static void Under(bool[] mark, Vector2 a, Vector2 b, float half)
        {
            float len = (b - a).magnitude; var d = (b - a) / Mathf.Max(0.01f, len); var s = new Vector2(-d.y, d.x);
            for (float t = -3f; t <= len + 3f; t += 0.8f) for (float o = -half; o <= half; o += 0.8f) { var p = a + d * t + s * o; mark[Cell(p.x, p.y)] = true; }
        }

        /// <summary>The woods go on past the square, thinning, on the coarse ground there.</summary>
        static int RingTrees(System.Random rnd)
        {
            int n = 0; float hgt; const float T = 8f;
            for (float z = Z0 - WildRing; z < Z0 + FH + WildRing; z += T)
                for (float x = X0 - WildRing; x < X0 + FW + WildRing; x += T)
                {
                    var p = new Vector2(x + Rand(rnd, 0, 7f), z + Rand(rnd, 0, 7f)); double r = rnd.NextDouble();
                    float o = Mathf.Max(Mathf.Max(X0 - p.x, p.x - (X0 + FW - 1)), Mathf.Max(Z0 - p.y, p.y - (Z0 + FH - 1))); if (o < 2f || o > WildRing) continue;
                    if (r > WoodNoise(p) * (1f - 0.7f * o / WildRing) * 0.85f || Wet(p.x, p.y) > 0.05f) continue;
                    float y = FarAt(p.x, p.y), dx = FarAt(p.x + 8, p.y) - FarAt(p.x - 8, p.y), dz = FarAt(p.x, p.y + 8) - FarAt(p.x, p.y - 8);
                    if (dx * dx + dz * dz > 230f || y < 1f || y > 300f) continue;
                    int kind = TreeFor(p, y, rnd, out hgt); AddWild(kind, p, y - 0.7f, hgt * 1.15f, rnd); n++;
                }
            return n;
        }

        // ------------------------------------------------------------------ the spire forest

        /// <summary>Stone needles in groups west and north of the hunter village, with crags among the steep woods elsewhere.</summary>
        static void Spires(System.Random rnd, float[] road, float[] water, float[] built, System.Func<Vector2, bool> city)
        {
            // One forest of needles, or a list of them: { at [metres east and north], groups, from, to (how far from there), tall (1 for the Foothills) }
            var plan = land.plan["spires"]; var forests = plan == null ? new List<JsonValue>() : plan.Kind == JsonKind.Array ? new List<JsonValue>(plan.Items) : new List<JsonValue> { plan };
            var hearts = new List<Vector2>();
            System.Func<Vector2, float, float, float, bool> put = (en, r, h, gap) =>
            {
                var p = U(en); if (p.x < X0 + 20 || p.y < Z0 + 20 || p.x > X0 + FW - 20 || p.y > Z0 + FH - 20) return false;
                int k = Cell(p.x, p.y); if (road[k] < r + 5f || built[k] < r + 7f || water[k] < r + 3f || city(p) || Kept(p, r + 1f)) return false;
                foreach (var s in spires) if (Vector2.Distance(new Vector2(s.at.x, s.at.z), p) < (s.r + r) * gap) return false;
                float y = float.MaxValue; for (int a = 0; a < 8; a++) y = Mathf.Min(y, Hat(p.x + Mathf.Cos(a * 0.785f) * r * 0.8f, p.y + Mathf.Sin(a * 0.785f) * r * 0.8f));
                var sp = new Spire { at = new Vector3(p.x, y - 1.5f, p.y), r = r, h = h + 1.5f, yaw = Rand(rnd, 0, 360), kind = rnd.Next(5) }; spires.Add(sp);
                wildBy.Add(new Vector3(p.x, p.y, r * 1.1f), p, r * 1.1f + 1.5f);
                return true;
            };
            var seat = keptPlaces.Find(s => s.id == "seatSpires"); // the first group stands where its seat looks
            foreach (var forest in forests)
            {
            var home = EN(forest["at"]); int groups = hearts.Count + (int)Num(forest, "groups", 9); bool round = forest["from"] != null; float from = Num(forest, "from", 130), to = Num(forest, "to", 430), tall = Num(forest, "tall", 1);
            for (int t = 0; t < 4000 && hearts.Count < groups; t++)
            {
                float a = round ? Rand(rnd, 0, Mathf.PI * 2f) : Rand(rnd, Mathf.PI * 0.3f, Mathf.PI * 1.25f), m = Rand(rnd, from, to); var c = home + new Vector2(Mathf.Cos(a), Mathf.Sin(a)) * m; // east is 0, north a quarter turn
                if (seat != null && hearts.Count == 0 && t < 14) c = -(seat.at + seat.front * (64f + t * 6f));
                bool apart = true; foreach (var h in hearts) apart &= Vector2.Distance(h, c) > 85f;
                if (!apart || !put(c, Rand(rnd, 9f, 13f), Rand(rnd, 46f, 68f) * tall, 1f)) continue;
                hearts.Add(c); int want = rnd.Next(6, 11);
                for (int q = 0, n = 0; q < 160 && n < want; q++)
                {
                    float b = Rand(rnd, 0, Mathf.PI * 2f), o = Rand(rnd, 12f, 44f), near = 1f - o / 60f;
                    if (put(c + new Vector2(Mathf.Cos(b), Mathf.Sin(b)) * o, Rand(rnd, 3.5f, 5f) + 4.5f * near, (Rand(rnd, 12f, 24f) + 26f * near) * tall, 0.82f)) n++;
                }
            }
            }
            int needles = spires.Count, crags = 0; var cragArea = land.plan["crags"]; int mostCrags = Mathf.RoundToInt(70f * land.own.Count / 100f);
            for (int t = 0; t < 60 * 100 * Mathf.Max(1, land.own.Count / 100) && crags < mostCrags; t++)
            {
                var en = cragArea == null ? new Vector2(Rand(rnd, -X0 - FW + 50, -X0 - 50), Rand(rnd, -Z0 - FH + 50, -Z0 - 50)) : new Vector2(Rand(rnd, (float)cragArea.Items[0].Number, (float)cragArea.Items[2].Number), Rand(rnd, (float)cragArea.Items[1].Number, (float)cragArea.Items[3].Number)); var p = U(en);
                if (SlopeAt(p) > 0.38f && Perlin(p, 90f, 19f) > 0.48f && put(en, Rand(rnd, 3f, 6.5f), Rand(rnd, 3.5f, 9f), 1.1f)) crags++;
            }
            // A needle keeps clear of the roads, but knew nothing of the footpaths: one stood across the way to a seat on the Coast (28 December). Taken away last, so that no other moves.
            var ways = new List<Vector2[]>(); foreach (var w in walkedWays) if (Trodden(w.Key)) ways.Add(w.Value);
            int stood = spires.RemoveAll(q => ways.Exists(w => OnLine(w, new Vector2(q.at.x, q.at.z), q.r + 0.6f))); if (stood > 0) report.Add("  needles and crags taken out of the footpaths: " + stood);
            report.Add("The spire forest: " + needles + " needles in " + hearts.Count + " groups; " + crags + " crags on the steep slopes elsewhere");
        }

        // ------------------------------------------------------------------ places to look at

        static void Views(float[] road, float[] water, float[] built)
        {
            // For each: the best of many spots by a score, with open ground underfoot.
            System.Action<string, System.Func<Vector2, int, float>, System.Func<Vector2, float>> pick = (name, score, yaw) =>
            {
                var best = Vector2.zero; float most = 0;
                for (float z = Z0 + 40; z < Z0 + FH - 40; z += 9)
                    for (float x = X0 + 40; x < X0 + FW - 40; x += 9)
                    {
                        var p = new Vector2(x, z); int k = Cell(x, z); if (water[k] < 1.5f || built[k] < 4f || SlopeAt(p) > 0.5f || ByWild(p, 0.9f)) continue;
                        float s = score(p, k); if (s > most) { most = s; best = p; }
                    }
                if (most <= 0) { report.Add("  no place to look at: " + name); return; }
                wildViews.Add(new Wilds.View { name = name, at = new Vector3(best.x, Hat(best.x, best.y), best.y), yaw = yaw(best) });
                report.Add("  look: " + name + " at (" + (-best.x).ToString("0") + " E, " + (-best.y).ToString("0") + " N)");
            };
            System.Func<Vector2, Vector2, float> toward = (a, b) => Mathf.Atan2(b.x - a.x, b.y - a.y) * Mathf.Rad2Deg;
            pick("pines", (p, k) => Vector2.Distance(p, new Vector2(600, -560)) < 230 ? woodAt[k] * (1 + Hash01(p, 3)) : 0, p => 40f);
            pick("broadleaf", (p, k) => -p.y < 100 && -p.y > -900 && Perlin(p, 120f, 77f) < 0.4f ? woodAt[k] * (1 + Hash01(p, 3)) : 0, p => 200f);
            var sp = spires.Count > 0 ? new Vector2(spires[0].at.x, spires[0].at.z) : new Vector2(760, -640);
            pick("spires", (p, k) => { float d = Vector2.Distance(p, sp); if (d < 60 || d > 230) return 0;
                float trees = 0; for (int i = 0; i < 6; i++) { var q = Vector2.Lerp(p, sp, i * 12f / d); trees += woodAt[Cell(q.x, q.y)]; } // nothing close in front
                return 8 - trees + Hash01(p, 5) * 0.2f;  }, p => toward(p, sp));
            pick("bamboo", (p, k) => Hat(p.x, p.y) < 90f && road[k] > 6f && Perlin(p, 62f, 203f) > Grove - 0.01f ? Perlin(p, 62f, 203f) : 0, p => 0f);
            pick("river", (p, k) => water[k] < 4f && Hat(p.x, p.y) < 60f && Perlin(p, 26f, 301f) > 0.56f && built[k] > 25f ? 1 + Hash01(p, 8) : 0, p =>
            {
                var to = p; for (int a = 0; a < 16; a++) { var q = p + FwdOf(a * 22.5f) * 6f; if (WaterHere(q.x, q.y)) { to = q; break; } }
                return toward(p, to) + 50f;
            });
            pick("lake", (p, k) => water[k] < 7f && Vector2.Distance(p, new Vector2(900, -1150)) < 260 ? 1 + Hash01(p, 9) : 0, p => toward(p, new Vector2(900, -1200)));
            pick("hilltop", (p, k) => woodAt[k] < 0.1f && p.magnitude < 900 && SlopeAt(p) < 0.3f && built[k] > 30f ? Hat(p.x, p.y) : 0, p => toward(p, Vector2.zero));
        }
    }
}
