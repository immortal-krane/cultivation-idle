// The country where one land runs out and the next begins: groups of trees, scrub and stones beside the roads that cross the
// border, and ground whose colour turns slowly into the neighbour's. Off unless a land's plan asks for it:
//
//   "border" { thick (how many groups, 1 is one to about 550 m2 at the line itself; 0 none), reach (metres in from the border),
//              along (no further than this from a road; 110 at most), trees, stones (shares of the groups, the rest is scrub),
//              mix (the trees, as in "woods"; without it the land's own woods, with the neighbour's among them near the line),
//              floor [small kinds], boulder (rock3 or mossyBoulder), seed,
//              with { neighbour: { any of these for that border alone } },
//              fade (metres in from the border over which the ground's colour turns into the neighbour's; 0 as before) }
//
// Planned after everything else that grows, each 13 m square with dice of its own, so nothing already placed moves, and changing
// one square's luck changes no other's. The groups need the land rebuilt; "fade" needs only the lands joined again.
using System.Collections.Generic;
using AscendantDao.Crossplay;
using UnityEngine;

namespace AscendantDao.EditorTools
{
    public static partial class FoothillsBuilder
    {
        /// <summary>What the plan asks for along the border with one neighbour.</summary>
        sealed class BorderAsk
        {
            public float thick, reach, along, trees, stones; public int boulder, groups; public int[] floor; public string sample;
            public readonly List<Growth> mix = new List<Growth>();
        }

        static readonly string[] BorderFloor = { "bushWild", "bushGreen", "fern", "plant" };

        static BorderAsk ReadBorder(JsonValue border, string neighbour)
        {
            var own = border["with"] == null ? null : border["with"][neighbour];
            System.Func<string, float, float> num = (key, def) => Num(own, key, Num(border, key, def));
            System.Func<string, JsonValue> any = key => own != null && own[key] != null ? own[key] : border[key];
            var a = new BorderAsk { thick = num("thick", 1f), reach = Mathf.Clamp(num("reach", 150f), 10f, 512f), along = Mathf.Min(num("along", 60f), 110f), trees = num("trees", 0.45f), stones = num("stones", 0.25f) };
            a.boulder = WK(any("boulder") == null ? "rock3" : any("boulder").AsString()); ReadMix(any("mix"), a.mix);
            var floor = new List<int>(); if (any("floor") != null) foreach (var f in any("floor").Items) floor.Add(WK(f.AsString())); else foreach (var f in BorderFloor) floor.Add(WK(f));
            a.floor = floor.ToArray(); return a;
        }

        /// <summary>How far the nearest ground of another land is, and whose it is (-1 when none lies within `reach`). The sea is nobody's.</summary>
        static float ToBorder(Vector2 p, float reach, int me, out int who)
        {
            var w = Lands.World; float best = reach; who = -1;
            for (int b = Mathf.FloorToInt((p.y - reach) / Size); b <= Mathf.FloorToInt((p.y + reach) / Size); b++)
                for (int a = Mathf.FloorToInt((p.x - reach) / Size); a <= Mathf.FloorToInt((p.x + reach) / Size); a++)
                {
                    int o = w.Owner(a, b); if (o < 0 || o == me) continue;
                    float x = Mathf.Max(0f, Mathf.Max(a * Size - p.x, p.x - (a + 1) * Size)), z = Mathf.Max(0f, Mathf.Max(b * Size - p.y, p.y - (b + 1) * Size)), d = Mathf.Sqrt(x * x + z * z);
                    if (d < best) { best = d; who = o; }
                }
            return best;
        }

        /// <summary>
        /// The groups beside the border roads. Called at the end of PlanWilds with its distances to roads, water and what is built. Adds to the
        /// wild land's list only: no plant of a yard, no thing anybody carries, sits on or gathers.
        /// </summary>
        static void BorderCountry(float[] road, float[] water, float[] built, System.Func<Vector2, bool> city)
        {
            var border = land.plan["border"]; if (border == null) return;
            const float G = 13f; var w = Lands.World; int me = w.Index(land.id), seed = 8807 + (int)Num(border, "seed", 0), trees = 0, stones = 0, small = 0;
            var asks = new Dictionary<int, BorderAsk>(); float far = 0f;
            for (int i = 0; i < w.ids.Length; i++) if (i != me) { asks[i] = ReadBorder(border, w.ids[i]); if (asks[i].thick > 0f) far = Mathf.Max(far, asks[i].reach); }
            if (far <= 0f) return;
            // Every footpath to a place, as it is walked, and every way a kept place has of its own: the painted roads do not show all of them.
            var ways = new List<Vector2[]>(); foreach (var y in walkedWays) ways.Add(y.Value); foreach (var s in keptPlaces) if (s.way != null && s.way.Count > 1) ways.Add(s.way.ToArray());

            System.Func<Vector2, float, float, float, bool> room = (p, r, fromRoad, fromBuilt) =>
            {
                if (p.x < X0 + 10 || p.y < Z0 + 10 || p.x > X0 + FW - 10 || p.y > Z0 + FH - 10 || !OwnsRound(p, 1.5f)) return false;
                int k = Cell(p.x, p.y); if (road[k] < fromRoad || built[k] < fromBuilt || water[k] < 2f || city(p) || SlopeAt(p) > 0.6f || Kept(p, r)) return false;
                foreach (var g in gateways) if (Vector2.Distance(new Vector2(g.at.x, g.at.z), p) < 9f) return false;
                foreach (var s in keptPlaces) if (Vector2.Distance(s.at, p) < Mathf.Max(9f, s.room + 3f)) return false;
                if (ByBridge(p, 5f) || ways.Exists(y => OnLine(y, p, r + 1.6f))) return false;
                return !Blocked(p, r);
            };
            System.Action<BorderAsk, Vector2, float, float, int, System.Random> low = (ask, c, from, to, n, rnd) =>
            {
                for (int i = 0; i < n && ask.floor.Length > 0; i++)
                {
                    float turn = Rand(rnd, 0, Mathf.PI * 2f), out_ = Rand(rnd, from, to), size = Rand(rnd, 0f, 1f); int kind = ask.floor[rnd.Next(ask.floor.Length)];
                    var p = c + new Vector2(Mathf.Cos(turn), Mathf.Sin(turn)) * out_; string name = wildKinds[kind].model; if (!wildKinds[kind].small || !room(p, 0.3f, 1.8f, 2.2f) || ByWild(p, 0.4f)) continue;
                    bool stone = wildKinds[kind].stone, bush = name.StartsWith("nature/bush"); float h = stone ? Mathf.Lerp(0.25f, 0.7f, size) : bush ? Mathf.Lerp(0.8f, 1.5f, size) : name.EndsWith("reedClump") ? Mathf.Lerp(0.9f, 1.7f, size) : Mathf.Lerp(0.4f, 0.85f, size);
                    AddWild(kind, p, Hat(p.x, p.y) - (stone ? 0.06f : bush ? 0.2f : 0.03f), h, rnd); small++;
                }
            };

            for (int b = Mathf.CeilToInt(Z0 / G); b * G < Z0 + FH; b++)
                for (int a = Mathf.CeilToInt(X0 / G); a * G < X0 + FW; a++)
                {
                    var mid = new Vector2((a + 0.5f) * G, (b + 0.5f) * G); if (!Owns(mid)) continue;
                    int k = Cell(mid.x, mid.y), who; if (road[k] > 110f) continue; float d = ToBorder(mid, far, me, out who); if (who < 0) continue;
                    var ask = asks[who]; if (d > ask.reach || road[k] > ask.along || woodAt[k] > 0.4f) continue; // where the woods stand already there is enough
                    var rnd = new System.Random(unchecked(a * 73856093 ^ b * 19349663 ^ seed * 83492791)); rnd.Next();
                    if (rnd.NextDouble() > ask.thick * 0.31f * Mathf.Lerp(1f, 0.35f, d / ask.reach) * Mathf.Lerp(1f, 0.6f, road[k] / Mathf.Max(1f, ask.along))) continue;
                    var c = mid + new Vector2(Rand(rnd, -4f, 4f), Rand(rnd, -4f, 4f)); double pick = rnd.NextDouble(); int put = 0;
                    if (pick < ask.trees)
                    {
                        var stood = new List<Vector2>(); int want = rnd.Next(2, 6);
                        for (int t = 0; t < want * 4 && stood.Count < want; t++)
                        {
                            float turn = Rand(rnd, 0, Mathf.PI * 2f), out_ = Rand(rnd, 0f, 6.5f); var p = c + new Vector2(Mathf.Cos(turn), Mathf.Sin(turn)) * out_;
                            if (stood.Exists(q => Vector2.Distance(p, q) < 2.8f) || !room(p, 1.1f, 4.6f, 5f) || ByWild(p, 1f)) continue;
                            float y = Hat(p.x, p.y), h; int kind = ask.mix.Count > 0 ? FromMix(ask.mix, p, rnd, out h) : TreeFor(p, y, rnd, out h);
                            AddTree(kind, p, y - 0.1f - 0.25f * SlopeAt(p), h * Rand(rnd, 0.75f, 1f), rnd); stood.Add(p); trees++; put++;
                        }
                        if (put > 0) low(ask, c, 1.2f, 7.5f, rnd.Next(3, 8), rnd);
                    }
                    else if (pick < ask.trees + ask.stones)
                    {
                        float h = Rand(rnd, 0.8f, 1.9f); if (!room(c, 1.2f, 4.2f, 5f) || ByWild(c, 1f)) continue;
                        AddTree(ask.boulder, c, Hat(c.x, c.y) - 0.16f * h - 0.3f * SlopeAt(c) * h, h, rnd); stones++; put++;
                        low(ask, c, 1.3f, 3.6f, rnd.Next(3, 7), rnd);
                    }
                    else { int was = small; low(ask, c, 0f, 4.5f, rnd.Next(4, 10), rnd); put = small - was; }
                    if (put == 0) continue; ask.groups++;
                    if (ask.sample == null && road[k] < 25f && pick < ask.trees) ask.sample = (-c.x).ToString("0") + " E, " + (-c.y).ToString("0") + " N";
                }
            report.Add("The border country: " + trees + " trees, " + stones + " boulders, " + small + " bushes, plants and small stones");
            foreach (var kv in asks) if (kv.Value.groups > 0) report.Add("    toward " + w.names[kv.Key] + ": " + kv.Value.groups + " groups" + (kv.Value.sample == null ? "" : ", one at " + kv.Value.sample));
        }

        /// <summary>
        /// The ground's colours near a border, for the lands whose plans give a "fade": each point takes as much of a neighbour's colours as there is of the
        /// neighbour's land within that many metres of it, half at the line itself. Snow keeps its own line. Called by PaintTints before it softens.
        /// </summary>
        static void EaseBorders(Lands w, Vector4[][] looks, List<Patch>[] over)
        {
            var fade = new float[w.ids.Length]; bool any = false;
            foreach (var kv in PlansByLand()) { float f = Mathf.Min(Num(kv.Value["border"], "fade", 0f), 512f); int at = System.Array.IndexOf(w.ids, kv.Key); if (at >= 0 && f > 0f) { fade[at] = f; any = true; } }
            if (!any) return;
            const int N = 40; var ring = new Vector2[N]; for (int s = 0; s < N; s++) { float r = Mathf.Sqrt((s + 0.5f) / N), t = s * 2.399963f; ring[s] = new Vector2(Mathf.Cos(t), Mathf.Sin(t)) * r; }
            var share = new int[w.ids.Length];
            for (int j = 0; j < w.H; j++)
                for (int i = 0; i < w.W; i++)
                {
                    // The same wandering line as in PaintTints.
                    float wi = i + (Mathf.PerlinNoise(i * 0.04f + 17.3f, j * 0.04f) - 0.5f) * 12f, wj = j + (Mathf.PerlinNoise(i * 0.04f, j * 0.04f + 41.7f) - 0.5f) * 12f;
                    var p = new Vector2((w.ox - wi) * w.step, (wj - w.oy) * w.step); int me = w.Owner(Mathf.FloorToInt(p.x / Size), Mathf.FloorToInt(p.y / Size)), who;
                    if (me < 0 || fade[me] <= 0f) continue; ToBorder(p, fade[me], me, out who); if (who < 0) continue;
                    System.Array.Clear(share, 0, share.Length);
                    foreach (var o in ring) { var q = p + o * fade[me]; int a = w.Owner(Mathf.FloorToInt(q.x / Size), Mathf.FloorToInt(q.y / Size)); share[a < 0 ? me : a]++; }
                    var en = new Vector2((i - w.ox) * w.step, (w.oy - j) * w.step); int k = j * w.W + i;
                    for (int t = 0; t < 4; t++)
                    {
                        var sum = Vector4.zero; for (int l = 0; l < share.Length; l++) if (share[l] > 0 && looks[l] != null) sum += Patched(looks[l][t], over[l], t, en) * ((float)share[l] / N);
                        tints[t][k] = sum;
                    }
                }
        }
    }
}
