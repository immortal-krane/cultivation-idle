// The map's rules put to the test outside Unity, over every place of shared/world: node unity/tools/map-check/run.mjs
// It runs the client's own MapPlan.cs and MapRules.cs. What it cannot say is how any of it looks.
using System;
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using System.Linq;
using AscendantDao.Crossplay;
using AscendantDao.Game;

static class Program
{
    static int good, bad;
    static void Say(bool ok, string what) { if (ok) good++; else bad++; Console.WriteLine((ok ? "PASS " : "FAIL ") + what); }
    static float F(string s) { return float.Parse(s, CultureInfo.InvariantCulture); }

    static MapMark[] marks;
    static List<MapLand> lands = new List<MapLand>();

    static void Read(string file)
    {
        var all = new List<MapMark>(); var sums = new Dictionary<string, float[]>();
        foreach (var line in File.ReadAllLines(file))
        {
            var c = line.Split('\t'); MarkKind kind; if (!Enum.TryParse(c[4], true, out kind)) throw new Exception("no such mark as " + c[4]);
            var m = new MapMark { region = c[0], id = c[1], east = F(c[2]), north = F(c[3]), kind = kind, look1 = 1 + (int)kind, from1 = 1 + int.Parse(c[5]), rank1 = 1 + int.Parse(c[6]), title = c[7], wide = c[7].Length * 10.5f, state = MarkState.Found };
            all.Add(m); float[] s; if (!sums.TryGetValue(m.region, out s)) sums[m.region] = s = new float[3]; s[0] += m.east; s[1] += m.north; s[2]++;
        }
        marks = all.ToArray(); foreach (var s in sums) lands.Add(new MapLand { id = s.Key, name = s.Key, built = true, east = s.Value[0] / s.Value[2], north = s.Value[1] / s.Value[2], wide = s.Key.Length * 15.5f });
    }

    static readonly float[] scales = { 11f, 8f, 6f, 5.5f, 4.2f, 3f, 2.5f, 2f, 1.3f, 0.95f, 0.8f, 0.5f, 0.35f };

    static void Zooms()
    {
        Say(MapZoom.At(8f) == 0 && MapZoom.At(4.2f) == 1 && MapZoom.At(2f) == 2 && MapZoom.At(0.6f) == 3, "four depths, by how far one looks from");
        bool own = true; for (int z = 0; z < 4; z++) own &= MapZoom.At(MapZoom.Good(z)) == z; Say(own, "the good distance of each depth lies in it");
        var plan = new MapPlan { scale = 8f }; var l = lands.ToArray(); plan.Lay(l, marks, 5000, 5000);
        Say(marks.Where(m => m.shown).All(m => m.From == 0) && marks.Any(m => m.shown), "from furthest off only towns: " + marks.Count(m => m.shown));
        var town = marks.First(m => m.kind == MarkKind.Town); var counts = new List<string>();
        foreach (var s in new[] { 4.2f, 2f, 0.6f }) { plan.scale = s; plan.east = town.east; plan.north = town.north; plan.Lay(l, marks, 5000, 5000); counts.Add(plan.Zoom + ": " + marks.Count(m => m.shown)); if (marks.Any(m => m.shown && m.From > plan.Zoom)) Say(false, "a mark is seen from too far at " + s); }
        Say(true, "marks round " + town.region + "'s town by depth, " + string.Join(", ", counts));
        // A filter lets what matches be seen one depth earlier, and nothing more.
        var some = marks.Where(m => m.kind == MarkKind.Shop).ToArray(); plan.scale = 4.2f; plan.Lay(l, some, 5000, 5000); int before = some.Count(m => m.shown); plan.sought = true; plan.Lay(l, some, 5000, 5000);
        Say(some.Count(m => m.shown) >= before && some.Where(m => m.shown).All(m => m.From <= 2), "a filter looks one depth deeper: " + before + " to " + some.Count(m => m.shown)); plan.sought = false;
    }

    static void Views()
    {
        int views = 0, clashes = 0, tooMany = 0, tooNamed = 0, close = 0, lost = 0, off = 0, named = 0, shown = 0; float worst = 0; var took = new List<float>(); var clock = new System.Diagnostics.Stopwatch(); var plan = new MapPlan(); var l = lands.ToArray(); var rnd = new Random(7);
        foreach (var size in new[] { new[] { 1920f, 1080f }, new[] { 1280f, 800f }, new[] { 2560f, 1080f } }) foreach (var s in scales) for (int k = 0; k < 40; k++)
        {
            var c = marks[rnd.Next(marks.Length)]; var g = marks[rnd.Next(marks.Length)]; foreach (var m in marks) { m.chosen = m.goal = m.today = m.signed = m.barred = m.vague = false; m.rise = 0; if (rnd.Next(6) == 0) m.today = true; if (rnd.Next(8) == 0) m.signed = true; if (rnd.Next(15) == 0) m.vague = true; }
            if (k % 3 == 0) { c.chosen = true; c.rise = k % 2 == 0 ? 1 : -1; } if (k % 4 == 0) { g.goal = true; g.rise = -1; }
            plan.width = size[0]; plan.height = size[1]; plan.scale = s; plan.east = c.east + rnd.Next(-200, 200) * s; plan.north = c.north + rnd.Next(-200, 200) * s; plan.sought = k % 5 == 0;
            clock.Restart(); plan.Lay(l, marks, plan.X(c.east) + 30, plan.Y(c.north)); took.Add((float)clock.Elapsed.TotalMilliseconds); worst = Math.Max(worst, views < 3 ? 0 : took[took.Count - 1]);
            views++; clashes += plan.Clashes; var up = marks.Where(m => m.shown).ToArray(); shown += up.Length; named += up.Count(m => m.named); if (up.Length > MapZoom.Marks(plan.Zoom)) tooMany++; if (plan.Names > MapZoom.Names(plan.Zoom)) tooNamed++;
            // Two marks that matter alike may never lie on one another, chosen and led to excepted.
            for (int i = 0; i < up.Length; i++) for (int j = i + 1; j < up.Length; j++) if (!up[i].vague && !up[j].vague && !(First(up[i]) && First(up[j])) && Math.Abs(up[i].x - up[j].x) + Math.Abs(up[i].y - up[j].y) < MapPlan.Near) close++;
            // Nothing that belongs on the screen is simply missing: it is shown, or another stands for it, or the screen is full.
            foreach (var m in marks) if (!m.shown && m.into == null && m.From <= plan.Zoom && Math.Abs(m.x) < size[0] / 2 && Math.Abs(m.y) < size[1] / 2 && up.Length < MapZoom.Marks(plan.Zoom)) lost++;
            foreach (var m in marks) if (m.into != null && (m.into.into != null || m.into == m)) lost++;
            foreach (var m in up) if (m.named && !m.vague) { float x0 = m.align < 0 ? m.nameX : m.align > 0 ? m.nameX - m.wide : m.nameX - m.wide / 2; if (x0 < -size[0] / 2 || x0 + m.wide > size[0] / 2) off++; }
        }
        foreach (var m in marks) { m.chosen = m.goal = m.today = m.signed = m.barred = m.vague = false; m.rise = 0; }
        Say(clashes == 0, "names over one another or over a mark, in " + views + " views: " + clashes); Say(tooMany == 0 && tooNamed == 0, "never more marks or names than there is a use for: " + tooMany + ", " + tooNamed); Say(close == 0, "marks lying on one another: " + close);
        Say(lost == 0, "marks missing without a word: " + lost); Say(off == 0, "names running off the screen: " + off); Say(named > shown / 2, "of " + shown / views + " marks a view " + named / views + " have their names"); Console.WriteLine("NOTE a view takes " + took.OrderBy(x => x).ElementAt(took.Count / 2).ToString("0.00", CultureInfo.InvariantCulture) + " ms here, the slowest " + worst.ToString("0.0", CultureInfo.InvariantCulture) + " ms here");
    }
    static bool First(MapMark m) { return m.chosen || m.goal; }

    static void Steady()
    {
        // Dragged about, no mark changes the one that stands for it, and the order they come in does not matter either.
        var plan = new MapPlan { scale = 3f }; var l = lands.ToArray(); plan.east = marks[0].east; plan.north = marks[0].north; plan.Lay(l, marks, 5000, 5000); var was = marks.ToDictionary(m => m, m => m.into); int turned = 0;
        for (int k = 1; k < 30; k++) { plan.east += 37; plan.north -= 21; plan.Lay(l, marks, 5000, 5000); turned += marks.Count(m => m.into != was[m]); } Say(turned == 0, "marks that changed hands while the map was dragged: " + turned);
        var set = new HashSet<string>(marks.Where(m => m.shown).Select(m => m.region + m.id)); var back = marks.Reverse().ToArray(); plan.Lay(l, back, 5000, 5000); Say(set.SetEquals(back.Where(m => m.shown).Select(m => m.region + m.id)), "the same marks in whatever order they come");
        var hidden = marks[5]; hidden.state = MarkState.Unknown; hidden.chosen = true; plan.scale = 0.5f; plan.east = hidden.east; plan.north = hidden.north; plan.Lay(l, marks, 5000, 5000); Say(!hidden.shown && marks.All(m => m.into != hidden) && hidden.into == null, "a place they do not know is neither shown nor counted"); hidden.state = MarkState.Found; hidden.chosen = false;
    }

    static void Gathers()
    {
        var d = new[] { new MapDot { X = 0, Rank = 3 }, new MapDot { X = 10, Rank = 1 }, new MapDot { X = 12, Rank = 4 }, new MapDot { X = 5, Rank = 5, First = true }, new MapDot { X = 11, Rank = 1, Lone = true }, new MapDot { X = 200, Rank = 5 } };
        MapGather.Run(d, d.Length, 25f); Say(d[3].Into == 3 && d[3].With == 3 && d[0].Into == 3 && d[1].Into == 3 && d[2].Into == 3, "the one picked out stands for those round it"); Say(d[4].Into == 4 && d[4].With == 0, "a guess stands alone"); Say(d[5].Into == 5 && d[5].With == 0, "one far off is its own");
        var room = new MapLabels(); room.Clear(400, 200); var at = new List<int>(); float nx, ny; int align; for (int k = 0; k < 6; k++) { bool ok = room.Place(0, 0, 80, 26, out nx, out ny, out align); at.Add(ok ? align * 100 + (int)ny : 999); }
        Say(at.SequenceEqual(new[] { -100, 100, -27, 27, 999, 999 }), "a name tries right, left, below and above, and then is not written: " + string.Join(" ", at)); Say(room.Clashes == 0, "and none of those lie over another");
        room.Clear(400, 200); room.Place(150, 0, 80, 26, out nx, out ny, out align); Say(align == 1, "at the edge of the screen it goes to the left");
    }

    static void Heights()
    {
        Say(MapHeight.Words(123f) == "About 120 m above you." && MapHeight.Words(-37f) == "About 35 m below you." && MapHeight.Words(4f) == "About as high as you stand." && MapHeight.Side(-9f) == -1, "above, below and level, in words");
        Say(MapHeight.Wind(0, 1) == "north" && MapHeight.Wind(1, 0) == "east" && MapHeight.Wind(-1, -1) == "south-west", "the winds");
        var c = new List<MapClimb> { new MapClimb { Name = "the Long Stair", E0 = 0, N0 = 0, U0 = 0, E1 = 100, N1 = 300, U1 = 250 }, new MapClimb { Name = "the lift at the Kiln", E0 = 2000, N0 = 0, U0 = 0, E1 = 2010, N1 = 0, U1 = 40 } }; bool first;
        int k = MapHeight.Best(c, -200, -200, 5, 150, 400, 260, out first); Say(k == 0 && first && MapHeight.By_(c[0], first, -200, -200) == "The way up is the Long Stair, 280 m to the north-east of you.", "up by the stair: " + (k < 0 ? "none" : MapHeight.By_(c[k], first, -200, -200)));
        k = MapHeight.Best(c, 150, 400, 260, -200, -200, 5, out first); Say(k == 0 && !first && MapHeight.By_(c[0], first, 100, 300) == "The way down is the Long Stair, beside you.", "and down again by it"); Say(MapHeight.Best(c, 0, 0, 0, 100, 0, 10, out first) == -1, "none for a few steps up"); Say(MapHeight.Best(c, 9000, 0, 0, 9100, 0, 200, out first) == -1, "none that lies in another valley");
    }

    static void Dashes()
    {
        float a = -5000, b = 0, c = 5000, d = 0; Say(MapDash.Clip(ref a, ref b, ref c, ref d, 960, 540) && Math.Abs(a + 960) < 1 && Math.Abs(c - 960) < 1, "a line across the screen is cut at its edges"); a = -5000; b = 900; c = 5000; d = 900; Say(!MapDash.Clip(ref a, ref b, ref c, ref d, 960, 540), "one that passes by is not drawn");
        var into = new List<float>(); MapDash.Of(0, 0, 100, 0, 9, 7, into); Say(into.Count == 7 * 4 && into[into.Count - 2] <= 100, "a hundred dots are seven dashes: " + into.Count / 4);
    }

    static int Main(string[] args)
    {
        Read(args[0]); Say(marks.Length == int.Parse(args[1]), marks.Length + " places read, every kind known to the client");
        Zooms(); Gathers(); Views(); Steady(); Heights(); Dashes(); Console.WriteLine(bad + " wrong of " + (good + bad)); return bad == 0 ? 0 : 1;
    }
}
