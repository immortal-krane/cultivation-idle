// The ground dug for the new places, the steps up to them and the barrow that lies now here, now there (Assets/Scripts/Core: DugGround, Moorings).
// Run by Program.cs with the rest. Every `climbs` and `hollows` entry of shared/world/spots is held against the rules of docs/world-plan/improve/LAYOUT-FIXES.md.
using System;
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using System.Linq;
using AscendantDao.Crossplay;
using AscendantDao.Game;

static class GroundTests
{
    static Action<string, string, string> check;
    static void Is(string what, object got, object want) { check("ground: " + what, Convert.ToString(got, CultureInfo.InvariantCulture), Convert.ToString(want, CultureInfo.InvariantCulture)); }
    static string R(float v) { return v.ToString("0.00", CultureInfo.InvariantCulture); }

    public static void Run(Action<string, string, string> with, string shared)
    {
        check = with; Holes(); Beds(); Pieces(); Barrow(); Beside(); Boards(); Walls(); Grass(); Lands(Path.Combine(shared, "world", "spots"));
    }

    /// <summary>A room of four walls and a floor, x and z from 0 to 6 and 0 to 4, 3 m high.</summary>
    static List<float> Room()
    {
        var t = new List<float>(); Action<float[], float[], float[], float[]> face = (a, b, c, d) => { foreach (var p in new[] { a, b, c, a, c, d }) t.AddRange(p); }; Func<float, float, float, float[]> v = (x, y, z) => new[] { x, y, z };
        face(v(0, 0, 0), v(6, 0, 0), v(6, 0, 4), v(0, 0, 4)); face(v(0, 0, 0), v(6, 0, 0), v(6, 3, 0), v(0, 3, 0)); face(v(0, 0, 4), v(6, 0, 4), v(6, 3, 4), v(0, 3, 4)); face(v(0, 0, 0), v(0, 0, 4), v(0, 3, 4), v(0, 3, 0)); face(v(6, 0, 0), v(6, 0, 4), v(6, 3, 4), v(6, 3, 0)); return t;
    }

    /// <summary>A meadow of 128 m with a road of 4 m across it and a yard of 12 by 12: the grass grows low before it ends, and nothing is added to what is drawn.</summary>
    static void Grass()
    {
        const int n = 128; var shut = new bool[n * n]; for (int y = 0; y < n; y++) for (int x = 0; x < n; x++) shut[y * n + x] = x >= 40 && x < 44 || x >= 80 && x < 92 && y >= 50 && y < 62;
        var d = GrassEdge.Distance(shut, n, n); Is("grass, in the road", d[20 * n + 41], 0); Is("grass, beside the road", d[20 * n + 44], 1); Is("grass, three metres off", d[20 * n + 46], 3); Is("grass, far off", d[20 * n + 60], GrassEdge.Wide + 1);
        var tall = new int[8]; var low = new int[8]; var cells = new int[8]; int before = 0, after = 0, edge = 0, inShut = 0, tooMany = 0; var rnd = new Random(7);
        for (int y = 0; y < n; y++) for (int x = 0; x < n; x++)
            {
                int k = y * n + x, a, b; if (shut[k]) continue; int count = rnd.Next(0, 6); GrassEdge.Share(count, d[k], (float)rnd.NextDouble(), (float)rnd.NextDouble(), out a, out b);
                before += count; after += a + b; int at = Math.Min(7, (int)d[k]); cells[at]++; tall[at] += a; low[at] += b; if (d[k] < 5f) edge++; if (a + b > count) tooMany++; if (count == 0 && a + b > 0) inShut++;
            }
        Is("grass, never more than there was", tooMany, 0); Is("grass, none where none stood", inShut, 0); Is("grass, no tall tuft in the first metre", tall[1], 0);
        Is("grass, thinner towards the edge", (tall[1] + low[1]) / (float)cells[1] < (tall[2] + low[2]) / (float)cells[2] && (tall[2] + low[2]) / (float)cells[2] < (tall[5] + low[5]) / (float)cells[5], true); Is("grass, whole again five metres in", low[5] + low[6], 0);
        Console.WriteLine("  grass: " + before + " tufts became " + after + " beside a road and a yard; per metre in: " + string.Join(", ", Enumerable.Range(1, 5).Select(i => R(tall[i] / (float)Math.Max(1, cells[i])) + " tall " + R(low[i] / (float)Math.Max(1, cells[i])) + " low")));
    }

    /// <summary>Two yards of one place beside each other, one of them 5 m up: a wall between them, and a way up it.</summary>
    static void Walls()
    {
        Func<float, float, TerraceEdge> lay = (high, half) =>
        {
            // Yards of 11 m, their middles 24 m apart. Outside them the ground falls away, so that nobody walks round: only a stair joins them.
            Func<float, float, float> ground = (x, z) => Math.Abs(z) > half || Math.Abs(x) > 23f ? -40f : x < -1f ? 0f : x > 1f ? high : (x + 1f) / 2f * high;
            var floors = new List<TerraceFloor> { new TerraceFloor { x = -12, z = 0, r = 11, ease = 3, y = 0 }, new TerraceFloor { x = 12, z = 0, r = 11, ease = 3, y = high } };
            var t = new TerraceEdge(floors, ground, (x, z) => 99f, (x, z) => false); t.Stairs((x, z) => t.Cut(x, z, ground(x, z))); return t;
        };
        var five = lay(5f, 16f); Is("a wall parts two yards 5 m apart", five.walls.Count > 0 ? "yes" : "no", "yes"); Is("and nobody is cut off by it", five.stairs.Count > 0 && five.apart == 0 ? "stair" : five.stairs.Count + " stairs, " + five.apart + " apart", "stair");
        if (five.stairs.Count == 0) return; var s = five.stairs[0]; Is("the stair climbs from the lower yard to the upper", R(s.low) + " " + R(s.high), "0.00 5.00");
        Is("no steeper than one walks", s.run >= (s.high - s.low) * TerraceEdge.Steep - 0.01f ? "yes" : R(s.run), "yes"); Is("the wall is there to be kept clear of", five.Covers(0, s.z, 1f) + " " + five.Covers(-12, 0, 1f), "True False");
        Is("the ground is level on both sides of it", R(five.Cut(-1.2f, 0, 2f)) + " " + R(five.Cut(1.2f, 0, 3f)), "0.00 5.00"); Is("a bank of 1.5 m stays a bank", lay(1.5f, 16f).walls.Count + "", "0");
    }

    static void Beside()
    {
        var room = Room(); var none = new List<float>(); var f = RoomSide.Seek(room, 3, 0, 2.3f, 0.2f, none);
        Is("a thing stands 1.2 m from whom it is by, its back to the nearest wall", f.any + " " + R(f.x) + " " + R(f.y) + " " + R(f.z) + " " + R(f.gap) + " " + R(f.turn), "True 3.00 0.00 3.50 0.30 180.00");
        f = RoomSide.Seek(room, 3, 0, 2.3f, 0.2f, new List<float> { 3, 3.6f }); Is("not on top of another", f.any && (f.x - 3) * (f.x - 3) + (f.z - 3.6f) * (f.z - 3.6f) >= 0.49f, true);
        f = RoomSide.Seek(room, 0.8f, 0, 0.8f, 0.3f, none); Is("in a corner it goes along the wall and not into it", f.any && f.x > 0.3f && f.z > 0.3f && f.x < 5.7f && f.z < 3.7f, true);
        Is("where there is no floor there is no spot", RoomSide.Seek(room.Skip(18).ToList(), 3, 0, 2.3f, 0.2f, none).any, false);
        var by = new Dictionary<string, string> { { "bowl", "ladle" }, { "ladle", "stove" }, { "a", "b" }, { "b", "a" } }; Func<string, string> of = n => { string o; return by.TryGetValue(n, out o) ? o : null; };
        Is("by one who is by another", RoomSide.Root("bowl", of, n => n == "stove") + "|" + RoomSide.Root("a", of, n => false) + "|" + RoomSide.Root("cat", of, n => false), "stove||");
    }

    static void Boards()
    {
        Is("a name goes on a board, a word for a house does not", string.Join("|", new[] { "The Iron Hall", "the hall of Hundred Pills Valley", "the Reedmoor pavilion", "Farming village", "the hall", "a house", "", null }.Select(n => BoardNames.Place(n) ?? "-")),
            "Iron Hall|Hall of Hundred Pills Valley|Reedmoor Pavilion|Farming Village|-|-|-|-");
        Is("a shop has its trade up", BoardNames.Trade("weapons mixed") + "|" + BoardNames.Trade("mixed") + "|" + (BoardNames.Trade("workshop") ?? "-") + "|" + (BoardNames.Trade("") ?? "-"), "Weapons|Dry Goods|-|-");
        Is("a board that hangs upright is read downward", BoardNames.Down("Pills") + "|" + (BoardNames.Down("Paper Mill") ?? "-") + "|" + (BoardNames.Down("Formations") ?? "-"), "P\nI\nL\nL\nS|-|-");
        string bare = ""; foreach (var w in HouseTrades.Dealt) if (w != "workshop" && BoardNames.Trade(w) == null) bare += w + " "; Is("every trade a house is dealt has its word, but the plain workshop", bare, "");
    }

    static DugHole Eye(string side = ",\"side\":{\"bearing\":90,\"half\":30,\"soft\":20,\"rings\":[[0,10],[20,10],[60,30]]}")
    { return DugHole.Read(JsonValue.Parse("{\"id\":\"eye\",\"at\":[1000,-2000],\"rings\":[[0,10],[10,12],[40,50]],\"water\":11,\"walls\":\"rock\"" + side + "}")); }

    static void Holes()
    {
        var h = Eye(""); Is("a hole is read off its rings, straight between them", R(h.Floor(1000, -2000)) + " " + R(h.Floor(1005, -2000)) + " " + R(h.Floor(1000, -1975)) + " " + R(h.Floor(1040, -2000)), "10.00 11.00 31.00 50.00");
        Is("beyond the last ring nothing is dug", h.Dig(1040.5f, -2000, 80f) + " " + h.Wet(1040.5f, -2000, 5f), "80 False"); Is("lower ground is left as it is", h.Dig(1000, -2000, 4f), 4);
        Is("water stands over what lies lower, and nowhere else", h.Wet(1000, -2000, 10f) + " " + h.Wet(1000, -2000, 11f), "True False");
        h = Eye(); Is("the other side is whole within its half", R(h.Floor(1040, -2000)) + " " + R(h.Floor(1000 + 40 * Sin(119), -2000 + 40 * Cos(119))), "20.00 20.00"); Is("and gone past the soft edge", R(h.Floor(1000 + 40 * Sin(140.5), -2000 + 40 * Cos(140.5))) + " " + R(h.Floor(960, -2000)), "50.00 50.00");
        Is("half way between them half of each", R(h.Floor(1000 + 40 * Sin(130), -2000 + 40 * Cos(130))), "35.00"); Is("it is dug as far as the further of the two", h.Far, 60);
        var north = DugHole.Read(JsonValue.Parse("{\"id\":\"n\",\"at\":[0,0],\"rings\":[[0,0],[10,10]],\"side\":{\"bearing\":350,\"half\":15,\"soft\":10,\"rings\":[[0,0],[10,2]]}}")); Is("a bearing goes round past north", R(north.Side(Sin(3), Cos(3))) + " " + R(north.Side(Sin(336), Cos(336))) + " " + R(north.Side(Sin(20), Cos(20))), "1.00 1.00 0.00");
        string jump = ""; for (float r = 1; r < 60; r += 0.5f) for (int a = 0; a < 720; a++) { float x = h.Floor(1000 + r * Sin(a / 2.0), -2000 + r * Cos(a / 2.0)), y = h.Floor(1000 + r * Sin((a + 1) / 2.0), -2000 + r * Cos((a + 1) / 2.0)); if (Math.Abs(x - y) > 2f) jump = "at " + r + " m, " + a / 2.0; }
        Is("round the hole one side runs smoothly into the other", jump, "");
    }

    static float Sin(double a) { return (float)Math.Sin(a * Math.PI / 180); }
    static float Cos(double a) { return (float)Math.Cos(a * Math.PI / 180); }

    static void Beds()
    {
        var b = StepBed.Read(JsonValue.Parse("{\"from\":[100,200,10],\"to\":[100,203,12],\"half\":1,\"bank\":3}"));
        Is("a bed lies just under the line", R(b.Most(100, 200)) + " " + R(b.Most(100.9f, 201.5f)) + " " + R(b.Most(99.1f, 203)), "9.95 10.95 11.95"); Is("beside it the bank rises", R(b.Most(102, 201.5f)) + " " + R(b.Most(97, 201.5f)), "13.95 16.95");
        Is("past its ends too, and then no more", R(b.Most(100, 204)) + " " + R(b.Most(100, 199)) + " " + b.Most(100, 205), "14.95 12.95 " + float.PositiveInfinity.ToString(CultureInfo.InvariantCulture)); Is("a bed never heaps the ground up", b.Cut(100, 201.5f, 3f) + " " + R(b.Cut(100, 201.5f, 30f)), "3 10.95");
        Is("cut twice is cut once", b.Cut(101.4f, 202, b.Cut(101.4f, 202, 30f)) == b.Cut(101.4f, 202, 30f), true); Is("grass keeps a metre off", b.Near(101.9f, 201, 1f) + " " + b.Near(102.1f, 201, 1f) + " " + b.Near(100, 203.9f, 1f) + " " + b.Near(100, 204.1f, 1f), "True False True False");
    }

    static void Pieces()
    {
        Is("the pieces' own climb", string.Join(" ", new[] { "stepsStone05", "stepsLog10", "stepsCliff20", "stepsStone30", "stepsLogPad", "stepsStone40", "pier" }.Select(m => StairPiece.Rise(m).ToString(CultureInfo.InvariantCulture))), "0.5 1 2 3 0 NaN NaN");
        float e, n, y; StairPiece.End("stepsStone20", 444, 1616.4f, 48.5f, 0, false, out e, out n, out y); string low = R(e) + " " + R(n) + " " + R(y); StairPiece.End("stepsStone20", 444, 1616.4f, 48.5f, 0, true, out e, out n, out y); Is("its front is its lower end", low + ", " + R(e) + " " + R(n) + " " + R(y), "444.00 1617.90 48.50, 444.00 1614.90 50.50");
    }

    static void Barrow()
    {
        var m = new Moorings(3); Is("until anybody has spoken it lies where it was laid out", m.Silent + " " + m.Go(false, 500) + " " + m.At, "True False 0");
        m.Hear(new[] { 0, 0, 0 }); Is("it is set down once", m.Go(false, 0) + " " + m.At + " " + m.Go(false, 500), "True 0 False");
        m.Hear(new[] { 1, 0, 0 }); Is("it does not go with somebody inside, upon it or near", m.Go(true, 500) + " " + m.Go(false, 0) + " " + m.Go(false, 60) + " " + m.At, "False False False 0"); Is("it goes when they have left", m.Go(false, 60.5f) + " " + m.At, "True 1");
        m.Hear(new[] { 1, 0, 1 }); m.Go(false, 99); int third = m.At; m.Hear(new[] { 1, 1, 1 }); m.Go(false, 99); Is("the last that came true counts, whichever stands first in the list", third + " " + m.At, "3 2"); m.Hear(new[] { 1, 1, 1 }); Is("and goes on counting", m.Wanted, 2);
        m.Hear(new[] { 1, 0, 0 }); Is("one taken back leaves another that is true", m.Wanted, 1); m.Hear(new[] { 0, 0, 0 }); Is("and with none it is the first again", m.Wanted, 0); m.Hear(new[] { 0, 1, 0 }); m.Hear(new[] { -1, -1, -1 }); Is("silence changes nothing", m.Wanted, 2);
        m.Left(); Is("on coming back to the land it is set down wherever one stands", m.Go(false, 0) + " " + m.At, "True 2"); var late = new Moorings(3); late.Hear(new[] { 0, 1, 0 }); Is("so is one that has long been elsewhere", late.Go(false, 0) + " " + late.At, "True 2");

        float x = 3, z = 4; Moorings.Shift(0, 0, 0, 100, 200, 0, ref x, ref z); Is("without a turn all goes by the same way", R(x) + " " + R(z), "103.00 204.00"); x = 0; z = 10; Moorings.Shift(0, 0, 0, 100, 200, 90, ref x, ref z); Is("a quarter turn to the right takes what lies before it to its right", R(x) + " " + R(z), "110.00 200.00");
        x = 12; z = -7; Moorings.Shift(5, 6, 30, 50, 60, 200, ref x, ref z); Moorings.Shift(50, 60, 200, 5, 6, 30, ref x, ref z); Is("there and back is where it was", R(x) + " " + R(z), "12.00 -7.00");
        Is("how far one is from its side", R(Moorings.OffSide(10, 10, 0, 6, 4, 12, 11)) + " " + R(Moorings.OffSide(10, 10, 0, 6, 4, 23, 10)) + " " + R(Moorings.OffSide(10, 10, 90, 6, 4, 23, 10)), "0.00 10.00 11.00");
    }

    // ------------------------------------------------------------ what the layouts have

    static void Lands(string dir)
    {
        var lands = Directory.GetFiles(dir, "*.json").OrderBy(f => f, StringComparer.Ordinal).ToArray(); int climbs = 0, steps = 0, beds = 0, holes = 0; var wrong = new List<string>(); var least = new List<string>();
        foreach (var file in lands)
        {
            var places = JsonValue.Parse(File.ReadAllText(file))["places"]; string land = Path.GetFileNameWithoutExtension(file);
            foreach (string key in places.Keys)
            {
                var e = places[key]["entries"]; if (e == null) continue; System.Action<string> bad = why => wrong.Add(land + " " + key + ": " + why);
                var dug = new List<DugHole>(); if (e["hollows"] != null) foreach (var j in e["hollows"].Items) { holes++; try { dug.Add(DugHole.Read(j)); } catch (Exception x) { bad(x.Message); continue; } Hole(j, dug[dug.Count - 1], bad); }
                if (e["climbs"] != null) foreach (var j in e["climbs"].Items) { climbs++; Climb(j, dug, s => bad(j["id"].AsString() + ": " + s), ref steps, ref beds); }
            }
        }
        Is("all sixteen lands are read", lands.Length, 16); Is("there are steps and holes to hold to the rules", climbs > 0 && steps > climbs && beds >= steps && holes > 0, true);
        Is("every way up and every hole keeps to the rules (" + climbs + " ways of " + steps + " pieces, " + holes + " holes)", string.Join("; ", wrong.Take(12)) + (wrong.Count > 12 ? "; and " + (wrong.Count - 12) + " more" : ""), "");
    }

    static void Hole(JsonValue j, DugHole h, Action<string> bad)
    {
        if (j["walls"] == null || j["walls"].AsString() != "rock" && j["walls"].AsString() != "earth") bad(h.id + " has walls of nothing known");
        float deep = float.MaxValue; var side = j["side"]; foreach (var list in new[] { j["rings"], side != null ? side["rings"] : null }) if (list != null) { for (int i = 1; i < list.Items.Count; i++) if (list.Items[i].Items[1].Number < list.Items[i - 1].Items[1].Number) bad(h.id + " goes down again further out"); deep = Math.Min(deep, (float)list.Items[0].Items[1].Number); }
        if (side != null && side["half"].Number + side["soft"].Number > 180) bad(h.id + " has another side all round"); if (!float.IsNaN(h.water) && h.water <= deep) bad(h.id + " has its water under its bottom");
        for (float r = 0; r <= h.Far + 3f; r += 0.5f) for (int a = 0; a < 360; a += 5)
            {
                float e = h.east + r * Sin(a), n = h.north + r * Cos(a), f = h.Floor(e, n); foreach (float ground in new[] { 0f, 30f, 80f }) { float d = h.Dig(e, n, ground); if (d > ground) { bad(h.id + " heaps the ground up"); return; } if (r > h.Far + 0.01f && (d != ground || h.Wet(e, n, d))) { bad(h.id + " digs or floods beyond its last ring"); return; } }
                // The water must have a rim all round: whoever stands at the edge of the hole stands dry.
                if (!float.IsNaN(h.water) && Math.Abs(r - h.Far) < 0.3f && f < h.water) { bad(h.id + " runs over at its edge"); return; }
            }
    }

    /// <summary>How far down a piece's footings go (art/blender/steamkit/waysin.py, FOOT, 3.2 m), less a hand's breadth: where a corner's next bed cuts in under a landing, that is what one sees.</summary>
    const float Footing = 3f;

    static void Climb(JsonValue j, List<DugHole> dug, Action<string> bad, ref int steps, ref int beds)
    {
        float wide = (float)j["wide"].Number; var list = j["steps"].Items; var bed = j["bed"].Items.Select(StepBed.Read).ToList(); steps += list.Count; beds += bed.Count; if (list.Count == 0) { bad("no steps"); return; }
        foreach (var b in bed) { if (b.half * 2f < wide - 0.01f) bad("a bed narrower than its steps"); if (b.bank < 1f) bad("a bank that a foot could go up beside the steps"); if (b.Long < 0.2f) bad("a bed of no length"); }
        for (int i = 0; i < list.Count; i++)
        {
            var s = list[i]; string model = s["model"].AsString(); float e = (float)s["at"].Items[0].Number, n = (float)s["at"].Items[1].Number, y = (float)s["y"].Number, f = (float)s["facing"].Number;
            if (float.IsNaN(StairPiece.Rise(model))) { bad("no piece called " + model); continue; }
            // Under all of a piece the ground is lower than it, and never by more than its footings reach down for the ground the bed itself makes.
            for (int k = 0; k <= 4; k++) for (int side = -1; side <= 1; side++)
                {
                    float le, ln, ly, he, hn, hy; StairPiece.End(model, e, n, y, f, false, out le, out ln, out ly); StairPiece.End(model, e, n, y, f, true, out he, out hn, out hy); float t = 0.02f + 0.24f * k, pe = le + (he - le) * t, pn = ln + (hn - ln) * t, top = ly + (hy - ly) * t, l = Math.Max(0.1f, (float)Math.Sqrt((he - le) * (he - le) + (hn - ln) * (hn - ln)));
                    pe += (hn - ln) / l * side * wide * 0.49f; pn -= (he - le) / l * side * wide * 0.49f; float most = bed.Min(b => b.Most(pe, pn)); if (most > top - 0.02f) { bad(model + " " + i + " has ground in its steps, " + R(most - top) + " m"); k = 9; break; }
                    if (most < top - Footing) { bad(model + " " + i + " hangs " + R(top - most) + " m over its bed"); k = 9; break; }
                }
            if (i == 0) continue;
            // One piece begins where the last left off, near enough to step over, and at its height.
            var p = list[i - 1]; float off = float.MaxValue, step = 0; foreach (bool a in new[] { false, true }) foreach (bool b in new[] { false, true })
                {
                    float ae, an, ay, be, bn, by; Side(p, e, n, a, out ae, out an, out ay); Side(s, (float)p["at"].Items[0].Number, (float)p["at"].Items[1].Number, b, out be, out bn, out by); float d = (float)Math.Sqrt((ae - be) * (ae - be) + (an - bn) * (an - bn)); if (d < off) { off = d; step = Math.Abs(ay - by); }
                }
            if (off > 0.8f) bad(model + " " + i + " begins " + R(off) + " m from the one before it"); if (step > 0.11f) bad(model + " " + i + " is a step of " + R(step) + " m from the one before it");
        }
    }

    /// <summary>An end of a piece; of a landing, which has four sides, the one toward another point.</summary>
    static void Side(JsonValue s, float toE, float toN, bool upper, out float e, out float n, out float y)
    {
        string model = s["model"].AsString(); float at = (float)s["at"].Items[0].Number, an = (float)s["at"].Items[1].Number, f = (float)s["facing"].Number;
        if (StairPiece.Rise(model) != 0f) { StairPiece.End(model, at, an, (float)s["y"].Number, f, upper, out e, out n, out y); return; }
        double to = Math.Atan2(toE - at, toN - an) * 180 / Math.PI, k = Math.Round((to - f) / 90) * 90 + f; e = at + Sin(k) * StairPiece.Pad / 2; n = an + Cos(k) * StairPiece.Pad / 2; y = (float)s["y"].Number;
    }
}
