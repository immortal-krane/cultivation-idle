// The shape of a walled city, and one built as a wheel. Cloudrest is a grid inside a cut-cornered box (FoothillsCity.cs); a
// region's plan can ask for a wheel instead, under "layout", "city":
//
//   { form "wheel", at [east, north], across (from its middle to the middle of a side), sides, gates [compass bearings],
//     square (how far the market reaches from the middle), rings [how far out each street round it runs, the last inside the wall],
//     middle (the model every avenue ends at), middleSize [wide, deep, tall], stalls [how far out each round of them is, in pairs], style (the models its wall is built of: "red" for redWall, redGate...),
//     venues [{ what, at (a bearing) }], yards [{ at (a bearing), ring (which street it opens on) }], wall, kitDistrict, suburbs }
//
// An avenue runs from each gate to the market in the middle; streets go round between them and lanes cut the rounds into
// blocks, every block two rows deep, back to back.
using System.Collections.Generic;
using AscendantDao.Crossplay;
using AscendantDao.Game;
using UnityEngine;

namespace AscendantDao.EditorTools
{
    public static partial class FoothillsBuilder
    {
        // ------------------------------------------------------------------ its outline

        static Vector2[] cityRing = new Vector2[0], cityGates = new Vector2[0]; // the wall's corners in order round it, and its gates (east, north)
        static string cityStyle; // "city" or a region's own
        static bool wheel; static Vector2 heart; static float wheelAcross, wheelStep, wheelSquare; static float[] wheelRings = new float[0];

        static Vector2 Bearing(float degrees) { float a = degrees * Mathf.Deg2Rad; return new Vector2(Mathf.Sin(a), Mathf.Cos(a)); }

        /// <summary>The outline of this land's walled city, if it has one; false where its towns are open.</summary>
        static bool ShapeCity(JsonValue city, JsonValue site)
        {
            NoCity(); wheel = false; cityRing = cityGates = new Vector2[0]; cityStyle = "city"; if (city == null) return false;
            if (city["style"] != null) cityStyle = city["style"].AsString();
            wheel = city["form"] != null && city["form"].AsString() == "wheel";
            if (!wheel)
            {
                var b = Floats(site["box"]); const float c = 40f; cityBox = Rect.MinMaxRect(b[0], b[1], b[2], b[3]);
                cityRing = new[] {
                    new Vector2(b[0] + c, b[1]), new Vector2(b[2] - c, b[1]), new Vector2(b[2], b[1] + c), new Vector2(b[2], b[3] - c),
                    new Vector2(b[2] - c, b[3]), new Vector2(b[0] + c, b[3]), new Vector2(b[0], b[3] - c), new Vector2(b[0], b[1] + c) };
                cityGates = new[] { new Vector2(0, b[1]), new Vector2(0, b[3]), new Vector2(b[0], 0), new Vector2(b[2], 0) };
                return true;
            }
            heart = EN(city["at"]); wheelAcross = Num(city, "across", 245); wheelSquare = Num(city, "square", 64); wheelRings = Floats(city["rings"]);
            int sides = (int)Num(city, "sides", 12); wheelStep = 360f / sides; float corner = wheelAcross / Mathf.Cos(wheelStep * 0.5f * Mathf.Deg2Rad);
            cityRing = new Vector2[sides]; for (int k = 0; k < sides; k++) cityRing[k] = heart + Bearing((k + 0.5f) * wheelStep) * corner;
            cityGates = System.Array.ConvertAll(Floats(city["gates"]), g => heart + Bearing(g) * wheelAcross);
            cityBox = new Rect(heart, Vector2.zero); foreach (var p in cityRing) cityBox = Rect.MinMaxRect(Mathf.Min(cityBox.xMin, p.x), Mathf.Min(cityBox.yMin, p.y), Mathf.Max(cityBox.xMax, p.x), Mathf.Max(cityBox.yMax, p.y));
            squareRect = RectAround(heart, 22f, 22f);
            return true;
        }

        /// <summary>Whether a place is inside the wheel's wall.</summary>
        static bool InWheel(Vector2 p) { return OutBy(new Vector2(-p.x, -p.y)) <= wheelAcross; }

        /// <summary>How far out from the wheel's middle a place is, counted square to the side it lies toward.</summary>
        static float OutBy(Vector2 en)
        {
            var d = en - heart; float off = Mathf.Repeat(Mathf.Atan2(d.x, d.y) * Mathf.Rad2Deg + wheelStep * 0.5f, wheelStep) - wheelStep * 0.5f;
            return d.magnitude * Mathf.Cos(off * Mathf.Deg2Rad);
        }

        /// <summary>The point at a bearing on the street `across` metres out.</summary>
        static Vector2 OnRing(float bearing, float across)
        {
            float off = Mathf.Repeat(bearing + wheelStep * 0.5f, wheelStep) - wheelStep * 0.5f; return heart + Bearing(bearing) * (across / Mathf.Cos(off * Mathf.Deg2Rad));
        }

        /// <summary>The way the wall runs at a gate.</summary>
        static Vector2 AlongGate(Vector2 g)
        {
            var best = new Vector2(1, 0); float near = float.MaxValue;
            for (int s = 0; s < cityRing.Length; s++)
            {
                Vector2 a = cityRing[s], b = cityRing[(s + 1) % cityRing.Length]; float d = SegDist(g, a, b);
                if (d < near) { near = d; best = (b - a).normalized; }
            }
            return best.x < -0.01f || Mathf.Abs(best.x) <= 0.01f && best.y < 0f ? -best : best;
        }

        static string Compass(Vector2 way)
        {
            string[] names = { "north", "northeast", "east", "southeast", "south", "southwest", "west", "northwest" };
            return names[Mathf.RoundToInt(Mathf.Repeat(Mathf.Atan2(way.x, way.y) * Mathf.Rad2Deg, 360f) / 45f) % 8];
        }

        /// <summary>The city's own model of a piece of its wall: "Wall", "WallTower", "CornerTower", "Gate", "WaterGate".</summary>
        static string WallModel(string piece) { return piece == "Gate" && cityStyle == "city" ? "cityGateGrand" : cityStyle + piece; }

        // ------------------------------------------------------------------ the wheel's streets

        static void WheelStreets(JsonValue city, System.Random rnd)
        {
            var gates = Floats(city["gates"]); System.Array.Sort(gates);
            for (int g = 0; g < gates.Length; g++)
                roads.Add(new Road { id = "cityAvenue" + g, name = "the " + Compass(Bearing(gates[g])) + " avenue", kind = "avenue", width = 10f, grade = 0.083f, pts = Line(heart + Bearing(gates[g]) * (wheelSquare - 3f), heart + Bearing(gates[g]) * wheelAcross) });
            for (int i = 0; i < wheelRings.Length; i++)
            {
                var pts = new List<Vector2>();
                for (int s = 0; s < cityRing.Length; s++)
                { var leg = Line(OnRing((s + 0.5f) * wheelStep, wheelRings[i]), OnRing((s + 1.5f) * wheelStep, wheelRings[i])); if (s > 0) leg.RemoveAt(0); pts.AddRange(leg); }
                roads.Add(new Road { id = "cityRound" + i, name = i == wheelRings.Length - 1 ? "the road inside the wall" : "a street round the city", kind = "street", width = RoundWidth(i), grade = 0.125f, pts = pts });
            }
            // Lanes from each round to the next, set so that no two bands' lanes line up.
            for (int i = 0; i < wheelRings.Length; i++)
            {
                float inner = i == 0 ? wheelSquare - 2f : wheelRings[i - 1], outer = wheelRings[i];
                for (int g = 0; g < gates.Length; g++)
                {
                    float from = gates[g], wide = g + 1 < gates.Length ? gates[g + 1] - from : gates[0] + 360f - from; int n = Mathf.Max(i == 0 ? 0 : 1, Mathf.RoundToInt((inner + outer) * 0.5f * wide * Mathf.Deg2Rad / 58f) - 1);
                    for (int k = 0; k < n; k++)
                    {
                        float at = from + wide * (k + 1f + Rand(rnd, -0.16f, 0.16f) + (i % 2 == 0 ? 0.1f : -0.1f)) / (n + 1);
                        roads.Add(new Road { id = "cityLane" + i + "_" + g + "_" + k, name = "a lane", kind = "lane", width = 3f, grade = 0.2f, pts = Line(OnRing(at, inner), OnRing(at + Rand(rnd, -1.5f, 1.5f), outer)) });
                    }
                }
            }
        }

        static float RoundWidth(int i) { return i == wheelRings.Length - 1 ? 5f : 6f; }

        // ------------------------------------------------------------------ the wheel's buildings

        static void WheelPlan(JsonValue city, System.Random rnd)
        {
            Gatehouses(city); WheelMarket(city, rnd); WheelYards(city);
            foreach (var g in cityGates)
            {
                // Inns by the market and by the gate, where people arrive hungry; shops between.
                var dir = (g - heart).normalized; var side = new Vector2(-dir.y, dir.x); float a = wheelSquare + 4f, b = wheelRings[wheelRings.Length - 1] - 2f;
                foreach (int s in new[] { -1, 1 }) for (int part = 0; part < 3; part++)
                        StripAlong(heart + dir * Mathf.Lerp(a, b, part / 3f) + side * s * 5f, dir, side * s, (b - a) / 3f, part == 1 ? "merchant" : "inn", rnd);
            }
            for (int i = 0; i < wheelRings.Length; i++)
                for (int s = 0; s < cityRing.Length; s++)
                    foreach (int way in new[] { 1, -1 })
                    {
                        if (way > 0 && i == wheelRings.Length - 1) continue; // the wall
                        float half = RoundWidth(i) * 0.5f + 0.9f, next = way > 0 ? wheelRings[i + 1] : i == 0 ? wheelSquare : wheelRings[i - 1];
                        float deep = i == 0 && way < 0 ? wheelRings[0] - wheelSquare - half - 15.5f : Mathf.Abs(next - wheelRings[i]) * 0.5f - half - 0.2f;
                        float bearing = (s + 1) * wheelStep, front = wheelRings[i] + way * half, long_ = 2f * front * Mathf.Tan(wheelStep * 0.5f * Mathf.Deg2Rad); var out_ = Bearing(bearing); var al = new Vector2(out_.y, -out_.x);
                        // Each sixth of the city has its own trade: smiths and dyers downwind, homes and small halls elsewhere.
                        WheelRow(heart + out_ * front - al * long_ * 0.5f, al, out_ * way, long_, Mathf.Min(deep, 18f), ((int)(bearing / 60f)) % 3 == 1 ? "craft" : "home", rnd);
                    }
            Apart();
        }

        /// <summary>One side of one stretch of street: terraced rows and walled courts, each where it fits.</summary>
        static void WheelRow(Vector2 start, Vector2 al, Vector2 inw, float L, float deep, string trade, System.Random rnd)
        {
            float u = 0.4f; if (deep < 9.5f) return;
            while (u < L - 5f)
            {
                float took = 0f;
                if (rnd.NextDouble() < 0.6)
                {
                    var all = new float[8]; for (int q = 0; q < 8; q++) all[q] = trade == "craft" ? Rand(rnd, 6f, 10f) : Rand(rnd, 5.5f, 8.5f);
                    for (int n = rnd.Next(4, 9); n >= 2 && took == 0f; n--)
                    {
                        var widths = new float[n]; float run = 0; for (int q = 0; q < n; q++) { widths[q] = all[q]; run += all[q]; } if (u + run > L) continue;
                        float D = Mathf.Min(deep, Rand(rnd, 12f, 18f)); var fc = start + al * (u + run * 0.5f); var lot = NewLot(fc, al, inw, run, D); if (!LotFits(lot)) continue;
                        lots.Add(lot); Terrace(lot, fc, al, inw, widths, D, trade == "craft", rnd); took = run + (rnd.NextDouble() < 0.4 ? 0.1f : Rand(rnd, 2.6f, 3.6f));
                    }
                }
                if (took == 0f && deep >= 13f)
                {
                    float W = Rand(rnd, trade == "craft" ? 13f : 14f, trade == "craft" ? 19f : 23f); var fc = start + al * (u + W * 0.5f); var lot = NewLot(fc, al, inw, W, deep);
                    if (u + W <= L && LotFits(lot)) { lots.Add(lot); Compound(trade, lot, fc, al, inw, W, deep, rnd); took = W + Rand(rnd, 0f, 0.8f); }
                }
                u += took > 0f ? took : 2.5f;
            }
        }

        /// <summary>The market in the middle: level and paved to its edge, the great tower, stalls in rounds about it, the named places and shops at its sides.</summary>
        static void WheelMarket(JsonValue city, System.Random rnd)
        {
            var c = U(heart); float y = 0; int n = 0; for (float x = -wheelSquare; x <= wheelSquare; x += 4f) for (float z = -wheelSquare; z <= wheelSquare; z += 4f) { y += Hat(c.x + x, c.y + z); n++; } y /= n;
            ForCells(RectAround(heart, wheelSquare + 14f, wheelSquare + 14f), (k, p) => { float o = OutBy(p); if (o > wheelSquare + 8f) return; field[k] = Mathf.Lerp(y, field[k], Mathf.SmoothStep(0, 1, (o - wheelSquare) / 8f)); if (o <= wheelSquare) roadAt[k] = 1f; });
            var wide = city["middleSize"] != null ? Floats(city["middleSize"]) : new[] { 32f, 32f, 24f }; var rounds = city["stalls"] != null ? Floats(city["stalls"]) : WheelStalls;
            feet.Add(Named(new Foot { c = c, yaw = YawOf(new Vector2(1, 0)), w = wide[0], d = wide[1], y = y, height = wide[2], cat = "stone", fixedY = true }, city["middle"].AsString(), new Vector2(0, -1))); Tally("city: what stands in the middle");
            var stands = new List<Vector2>(); if (land.plan["places"] != null) foreach (var j in land.plan["places"].Items) if (j["exact"] != null) stands.Add(EN(j["near"]));
            int stalls = 0; var gates = Floats(city["gates"]);
            foreach (float r in rounds)
            {
                bool inward = System.Array.IndexOf(rounds, r) % 2 == 0;
                for (float at = 0; at < 360f;)
                {
                    float w = Pick3(rnd), turn = (w + Rand(rnd, 0.7f, 1.5f)) / r * Mathf.Rad2Deg, mid = at + turn * 0.5f; at += turn; if (at > 360f) break; var dir = Bearing(mid); var p = heart + dir * r;
                    bool way = false; foreach (float g in gates) if (Mathf.Abs(Mathf.DeltaAngle(g, mid)) < 7.5f / r * Mathf.Rad2Deg || Mathf.Abs(Mathf.DeltaAngle(g + 30f, mid)) < 3f / r * Mathf.Rad2Deg) way = true; // the avenues come in, and a way through halfway between
                    if (way || stands.Exists(s => Vector2.Distance(s, p) < 8f)) continue;
                    var f = new Foot { c = U(p), yaw = YawOf(new Vector2(dir.y, -dir.x)) + Rand(rnd, -2.5f, 2.5f), w = w, d = 2.4f, height = 2.4f, roof = 1f, cat = "shop", fixedY = true, y = y };
                    f.face = Named(f, "", inward ? -dir : dir).face; f.model = null; feet.Add(f); stalls++;
                }
            }
            Tally("city: market stalls", stalls);
            if (city["venues"] != null) foreach (var v in city["venues"].Items)
                {
                    string what = v["what"].AsString(); var dir = Bearing(Num(v, "at", 0)); var edge = heart + dir * wheelSquare;
                    if (what == "auction") Landmark(edge, dir, 26f, 16f, 9f, "noble", "city: the auction house", Drawn + "auctionHouse", "auction");
                    else if (what == "restaurant") Landmark(edge, dir, 18f, 14f, 9.6f, "inn", "city: the restaurant", "restaurant");
                    else if (what == "teahouse") Landmark(edge, dir, 14f, 12f, 6.4f, "inn", "city: the teahouse", "teahouse");
                    else Landmark(edge, dir, 18f, 14f, 9.6f, "inn", "city: a great inn", "inn");
                }
            for (int s = 0; s < cityRing.Length; s++)
            {
                var a = OnRing((s + 0.5f) * wheelStep, wheelSquare); var b = OnRing((s + 1.5f) * wheelStep, wheelSquare); StripAlong(a, (b - a).normalized, Bearing((s + 1) * wheelStep), Vector2.Distance(a, b), "merchant", rnd);
            }
        }

        static readonly float[] WheelStalls = { 29f, 31.6f, 44f, 46.6f }; // rounds of stalls, back to back in pairs
        const float WheelAisle = 37.8f; // and the walk between the pairs, in the shade of the awnings

        static float Pick3(System.Random rnd) { double roll = rnd.NextDouble(); return roll < 0.3 ? 2.6f : roll < 0.7 ? 3.2f : 4.6f; }

        /// <summary>The caravans' yards, each opening on one of the rounds.</summary>
        static void WheelYards(JsonValue city)
        {
            if (city["yards"] == null) return;
            foreach (var j in city["yards"].Items)
            {
                int ring = (int)Num(j, "ring", 1); var dir = Bearing(Num(j, "at", 0)); const float W = 30f, D = 26f; var al = new Vector2(dir.y, -dir.x); bool placed = false;
                for (int t = 0; t < 30 && !placed; t++)
                {
                    var fc = heart + dir * (wheelRings[ring] + RoundWidth(ring) * 0.5f + 1.4f) + al * ((t + 1) / 2 * (t % 2 == 0 ? 3f : -3f)); var lot = NewLot(fc, al, dir, W, D); if (!LotFits(lot)) continue;
                    lots.Add(lot); feet.Add(Named(new Foot { c = lot.c, yaw = lot.yaw, w = W, d = D, height = 6.2f, roof = 2f, cat = "inn", lot = lot }, "caravanserai", -dir)); Tally("city: caravan yards"); placed = true;
                }
                if (!placed) report.Add("    no room for a caravan yard at bearing " + Num(j, "at", 0));
            }
        }

        // ------------------------------------------------------------------ its market's shade and its crowd

        /// <summary>Awnings strung over the walk between the stalls, carts and stoves in the ways through.</summary>
        static void WheelDress()
        {
            int shade = 0, things = 0; string[] big = { "goodsCartSacks", "goodsRackWarm", "goodsCartMelons", "goodsMat", "goodsStove", "goodsCartPots", "goodsRackCool" };
            for (int k = 0; k < 18; k++)
            {
                float at = k * 20f + 10f; if (System.Array.Exists(cityGates, g => Vector2.Angle(g - heart, Bearing(at)) < 14f)) continue;
                var p = U(heart + Bearing(at) * WheelAisle); Dress("awningRow", p, Hat(p.x, p.y), YawOfDir((U(Bearing(at)) - U(Vector2.zero)).normalized)); shade++;
            }
            for (int k = 0; k < 24; k++)
            {
                float at = k * 15f + 4f; var p = U(heart + Bearing(at) * (k % 2 == 0 ? 53.5f : 23.5f)); if (Blocked(p, 1.2f) || k % 2 == 1 && (Vector2.Angle(Bearing(at), Bearing(90)) < 20f || Vector2.Angle(Bearing(at), Bearing(270)) < 20f) || System.Array.Exists(cityGates, g => Vector2.Angle(g - heart, Bearing(at)) < 12f)) continue; // the tea tables are there
                Dress(big[k % big.Length], p, Hat(p.x, p.y), at * 1.7f); things++;
            }
            report.Add("    market: " + shade + " awnings over the walk between the stalls, " + things + " carts, racks and stoves");
        }

        /// <summary>People going round between the stalls, some one way and some the other.</summary>
        static void WheelBrowsers(System.Random rnd)
        {
            foreach (int way in new[] { 1, -1 })
            {
                var path = new List<Vector3>();
                for (int k = 0; k < 120; k++) { var p = U(heart + Bearing(way * k * 3f) * (WheelAisle + way * 0.8f)); if (!Blocked(p, 0.25f)) path.Add(OnGround(p)); }
                if (path.Count < 60) { report.Add("    the walk between the stalls is blocked"); continue; }
                const int Many = 16;
                for (int k = 0; k < Many; k++)
                {
                    AddPerson(Pick(rnd, Passers), Crowd.Act.Walk, rnd, 0, Rand(rnd, 7f, 10.5f), Rand(rnd, 17f, 21f), true, path.ToArray());
                    var a = folk[folk.Count - 1]; a.phase = (k + 0.5f * (float)rnd.NextDouble()) / Many; folk[folk.Count - 1] = a;
                }
            }
        }
    }
}
