// The days, posts, ways and notice of the townspeople (Assets/Scripts/Core: DayPlan, Posts, Care, WayNet, Regard, RoomReach).
// Run by Program.cs with the rest. With the kit's own list of models as a second argument, every room in it is looked at too.
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Linq;
using AscendantDao.Crossplay;
using AscendantDao.Game;

static class PeopleTests
{
    static Action<string, string, string> check;
    static void Is(string what, object got, object want) { check("people: " + what, Convert.ToString(got, System.Globalization.CultureInfo.InvariantCulture), Convert.ToString(want, System.Globalization.CultureInfo.InvariantCulture)); }

    sealed class Day { public DayTurn[] o = new DayTurn[DayPlan.Most + 3]; public int n; public Does At(float h) { return DayPlan.At(o, 3, n, h); } public override string ToString() { return string.Join(" ", o.Skip(3).Take(n).Select(t => t.from.ToString("0.0") + " " + t.does)); } }
    static Day Of(Trade trade, uint seed, float from, float until, DayKind kind = DayKind.Ordinary, bool keeps = false, bool plain = false, bool lunches = false, bool idle = false, bool cooks = false)
    { var d = new Day(); d.n = DayPlan.Make(new DayOf { trade = trade, seed = seed, from = from, until = until, keeps = keeps, plain = plain, lunches = lunches, idle = idle, cooks = cooks }, kind, d.o, 3); return d; }
    static float Hours(Day d, Does does) { int k = 0; for (int i = 0; i < 480; i++) if (d.At((i + 0.5f) * 0.05f) == does) k++; return k * 0.05f; }

    public static void Run(Action<string, string, string> with, string kit = null)
    {
        check = with; Days(); Sects(); Houses(); Rooms(); Clock(); Ways(); Notice(); if (kit != null && File.Exists(kit)) Kit(kit);
    }

    static Day Pupil(string sect, uint seed, float from, float until, bool plain, Does counts, float rounds = 0f, DayKind kind = DayKind.Ordinary)
    { var d = new Day(); var r = SectDay.Rule(sect); r.rounds = rounds; d.n = DayPlan.Make(new DayOf { trade = Trade.Disciple, seed = seed, from = from, until = until, plain = plain, lunches = true, keeps = plain, rule = r, counts = counts }, kind, d.o, 3); return d; }

    /// <summary>Somebody who does the work of a house that has become something else: at it by day, in bed by night (Core/HouseWork.cs, Household.cs).</summary>
    static void Houses()
    {
        string day = "", night = "", bench = ""; int all = 0;
        foreach (var kind in HouseWork.Kinds) foreach (var r in HouseWork.For(kind)) for (uint s = 0; s < 60; s++)
        {
            all++; var d = new Day(); float phase = DayPlan.Dice(s, 40), from = r.from + 0.4f * phase, until = r.until - 0.4f * phase; bool feast = s % 4 == 3;
            d.n = DayPlan.Make(new DayOf { trade = r.trade, seed = s * 7919u + 5u, from = from, until = until, keeps = true, plain = r.trade != Trade.Librarian, cooks = s % 3 == 0 }, feast ? DayKind.Festival : DayKind.Ordinary, d.o, 3); string who = r.name + " " + s + ": " + d + "; ";
            for (float h = from + 0.05f; h < until - (s % 3 == 0 ? 0.75f : 0.05f); h += 0.25f) // who lives alone goes to put the rice on before the door shuts { var does = d.At(h); if (does != Does.Work && !(r.trade == Trade.Librarian && does == Does.Study)) { day += who; break; } }
            if (d.At(3f) != Does.Sleep || Hours(d, Does.Sleep) < 5.5f) night += who; if (Posts.Wants(r.trade, Does.Work).Length == 0 || Posts.Wants(r.trade, Does.Sleep)[0] != PostKind.Bed) bench += who;
        }
        Is("houses: the doctor, the cook and the rest are at work for all of their hours (" + all + " days)", day, ""); Is("houses: and asleep at night", night, ""); Is("houses: they know what to look for if their own place is taken", bench, "");
        var clinic = HouseWork.For("doctor"); Is("houses: a clinic has a doctor", clinic.Length > 0 && clinic[0].name == "doctor", true); Is("houses: an old man does it before a washerwoman", HouseWork.Who(clinic[0], new[] { "washerwoman", null, "oldMan" }), 2); Is("houses: nobody comes where nobody lives", HouseWork.Who(clinic[0], new string[0]), -1);
    }

    /// <summary>A disciple's day, by their sect.</summary>
    static void Sects()
    {
        var duties = new[] { Does.Train, Does.Study, Does.Sit, Does.Chores }; string bad = "", odd = ""; int most = 0;
        foreach (var sect in new[] { "azureCloud", "bloodMoon", "hundredPills", "heavenlyThunder", "nineStar", "myriadBeast", "severedSky", "marginShadow", "nineCauldron", "" })
        {
            var r = SectDay.Rule(sect); var want = new[] { r.train, r.study, r.sit, r.chores }; if (Math.Abs(want.Sum() - 1f) > 0.001f) bad += sect + " weighs " + want.Sum() + "; "; var sum = new float[4];
            for (uint s = 0; s < 300; s++)
            {
                float from = 6f + 2.5f * DayPlan.Dice(s, 100), until = 18f + 3f * DayPlan.Dice(s, 101); var d = Pupil(sect, s * 7919u + 3u, from, until, false, Does.Work); most = Math.Max(most, d.n);
                for (int i = 1; i < d.n; i++) if (d.o[3 + i].from <= d.o[3 + i - 1].from || d.o[3 + i].does == d.o[3 + i - 1].does) bad = "order " + sect + " " + s + ": " + d;
                if (Hours(d, Does.Sleep) < 6f || Hours(d, Does.Meal) < 1.8f) bad = "no rest " + sect + " " + s + ": " + d; for (int k = 0; k < 4; k++) sum[k] += Hours(d, duties[k]);
            }
            float all = sum.Sum(); for (int k = 0; k < 4; k++) if (Math.Abs(sum[k] / all - want[k]) > 0.07f) odd += sect + " " + duties[k] + " " + (sum[k] / all).ToString("0.00") + " for " + want[k].ToString("0.00") + "; "; if (all / 300f < 9f) odd += sect + " only " + all / 300f + " hours; ";
        }
        Is("sects: every disciple's day is in order, with sleep and three meals", bad, ""); Is("sects: over many disciples each duty has the share the sect gives it", odd, ""); Is("sects: no day needs more room than there is", most < DayPlan.Most, true);

        var at = new HashSet<Does>(); int same = 0; for (uint s = 0; s < 40; s++) { var d = Pupil("azureCloud", s, 6f, 20f, false, Does.Work); at.Add(d.At(9f)); if (d.At(9f) == Does.Train) same++; }
        Is("sects: a sword sect at nine is not all at one thing, and many practise", at.Count >= 3 && same > 10 && same < 36, true);
        // Whoever has a class keeps to it, and it counts.
        float after = 0f, idle = 0f; string left = ""; for (uint s = 0; s < 200; s++) { var c = Pupil("azureCloud", s, 6f, 11.5f, true, Does.Train); for (float h = 6.05f; h < 11.5f; h += 0.1f) if (c.At(h) != Does.Work) left = s + " " + h + ": " + c; after += Hours(c, Does.Train); idle += Hours(Pupil("azureCloud", s, 6f, 11.5f, true, Does.Work), Does.Train); }
        Is("sects: a class is full for all of its hours", left, ""); Is("sects: a morning's drill counts as practice", after < idle * 0.6f, true);
        float walks = 0f; for (uint s = 0; s < 200; s++) walks += Hours(Pupil("nineStar", s, 7f, 20f, false, Does.Work, 0.8f), Does.Work) / 200f; Is("sects: who walks about the sect does so for a third to two thirds of it", walks > 4f && walks < 8.5f, true);
        Is("sects: a day of rest and a watch have no duties", Hours(Pupil("azureCloud", 5, 6f, 20f, false, Does.Work, 0f, DayKind.Rest), Does.Train) + " " + Pupil("azureCloud", 5, 0f, 0f, true, Does.Work).n, "0 1");
        Is("sects: chores under a roof are done at the stove first, never in a bed or at the counter", Posts.Wants(Trade.Disciple, Does.Chores)[0] + " " + Posts.Wants(Trade.Disciple, Does.Chores).Any(k => k == PostKind.Bed || k == PostKind.Counter), "Stove False");
        // Out of doors, by the kit's names.
        Is("outdoors: the names the kit has", string.Join(" ", new[] { "wardWell", "kit:x", "artifactForge", "fishRack", "stallC", "goodsJars", "vegBed", "junkOpen", "dyeVatRed", "teaTable", null }.Select(Posts.OutOfDoors)), "Well None Forge Rack Counter Goods Field Boat Stove None None");
        Is("outdoors: a forge is struck oftener than goods are moved", Posts.Beat(PostKind.Forge) < Posts.Beat(PostKind.Goods), true);
    }

    static void Days()
    {
        // Everybody, on every kind of day.
        string bad = ""; int most = 0; float least = 24f;
        foreach (Trade t in Enum.GetValues(typeof(Trade))) foreach (DayKind kind in Enum.GetValues(typeof(DayKind))) for (uint s = 0; s < 400; s++) for (int how = 0; how < 8; how++)
                    {
                        float from = DayPlan.Dice(s, 100) * 24f, until = from + 3f + 11f * DayPlan.Dice(s, 101); bool keeps = (how & 1) != 0; var d = Of(t, s * 7919u + 3u, from, until, kind, keeps, (how & 2) != 0, (how & 4) != 0);
                        most = Math.Max(most, d.n); for (int i = 1; i < d.n; i++) if (d.o[3 + i].from <= d.o[3 + i - 1].from || d.o[3 + i].does == d.o[3 + i - 1].does) bad = t + " " + kind + " " + s + ": " + d; if (d.o[3].from < 0f || d.o[2 + d.n].from >= 24f) bad = "hours: " + d;
                        float sleeps = Hours(d, Does.Sleep); if (sleeps < least) { least = sleeps; if (sleeps < 5f) bad = "sleeps " + sleeps + ": " + t + " " + kind + " " + how + " " + from + "-" + until + ": " + d; }
                        if (keeps && (how & 2) != 0) for (float h = 0.05f; h < 24f; h += 0.1f) if (DayPlan.Within(h, DayPlan.Turned(from), DayPlan.Turned(until)) != (d.At(h) == Does.Work) && Math.Abs(DayPlan.Turned(h - from + 0.1f)) > 0.2f && Math.Abs(DayPlan.Turned(h - until + 0.1f)) > 0.2f) { bad = "a keeper is not there at " + h + " (" + from + "-" + until + ", " + kind + "): " + d; break; }
                    }
        Is("every day is in order, everybody sleeps 5 hours or more, and a keeper keeps the hours of the shutters", bad, "");
        Is("no day needs more room than there is", most < DayPlan.Most, true);

        // Past midnight: a night watch from ten to six.
        var watch = Of(Trade.Porter, 5, 22f, 6f, plain: true);
        Is("midnight: at work at 23:30, 0:00 and 5:30, not at 6:10", watch.At(23.5f) + " " + watch.At(0f) + " " + watch.At(5.5f) + " " + (watch.At(6.1f) == Does.Work), "Work Work Work False");
        Is("midnight: and asleep by day", watch.At(10f), "Sleep");
        Is("midnight: 24 o'clock and minus one are hours too", watch.At(24f) + " " + watch.At(-1f), "Work Work");
        Is("midnight: work began two hours ago at 0:00, and ends in none", DayPlan.Into(watch.o, 3, watch.n, 0f).ToString("0.0") + " " + DayPlan.Till(watch.o, 3, watch.n, 0f, Does.Work), "2.0 0");
        Is("midnight: from 21:00 it is an hour to work, and at 7:00 an hour since", DayPlan.Till(watch.o, 3, watch.n, 21f, Does.Work).ToString("0.0") + " " + DayPlan.Since(watch.o, 3, watch.n, 7f, Does.Work).ToString("0.0"), "1.0 1.0");
        var host = Of(Trade.Host, 9, 16f, 0.5f, keeps: true, plain: true); Is("a host who shuts at half past midnight sleeps after it", host.At(0.3f) + " " + host.At(3f), "Work Sleep");
        Is("the watch that is relieved unseen is always at it", Of(Trade.Guard, 1, 0f, 0f).n + " " + Of(Trade.Guard, 1, 0f, 0f).At(3f), "1 Work");

        // A street does not move as one.
        var up = new List<float>(); int out_ = 0, off = 0; for (uint s = 0; s < 200; s++) { var d = Of(Trade.Townsfolk, s, 8f, 17f, plain: true); for (float h = 3f; h < 12f; h += 0.05f) if (d.At(h) != Does.Sleep) { up.Add(h); break; } if (Hours(d, Does.Market) + Hours(d, Does.Talk) + Hours(d, Does.Sit) > 0f) out_++; if (DayPlan.RestsOn(s, 12, Trade.Townsfolk, false)) off++; }
        Is("they get up over more than two hours", up.Max() - up.Min() > 2f, true); Is("some evenings are spent out, not everybody's: a quarter to a half", out_ > 50 && out_ < 100, true); Is("one in seven has the day off", off > 18 && off < 40, true);
        Is("a shopkeeper and a guard have none", Enumerable.Range(0, 60).Any(k => DayPlan.RestsOn(3, k, Trade.Shopkeeper, true) || DayPlan.RestsOn(3, k, Trade.Guard, false)), false);
        var court = new HashSet<Does>(); for (uint s = 0; s < 12; s++) court.Add(Of(Trade.Disciple, s, 7f, 17f).At(7.5f)); Is("disciples of one court train, study and sit at one hour", court.Count, 3);
        var one = Of(Trade.Disciple, 4, 7f, 17f); Is("and each does all three", Hours(one, Does.Train) > 1.5f && Hours(one, Does.Study) > 1.5f && Hours(one, Does.Sit) > 1.5f, true);
        Is("a farmer who lives near is home at noon", Hours(Of(Trade.Farmer, 2, 6f, 17f, plain: true, lunches: true), Does.Work) < 10.1f, true);

        // A festival.
        int came = 0, late = 0; for (uint s = 0; s < 100; s++) { if (Of(Trade.Townsfolk, s, 8f, 17f, DayKind.Festival, plain: true).At(19f) == Does.Feast) came++; var k = Of(Trade.Shopkeeper, s, 7f, 19f, DayKind.Festival, true, true); if (k.At(18.5f) == Does.Work && k.At(20f) == Does.Feast) late++; }
        Is("a festival: everybody is out at 19:00", came, 100); Is("a festival: who keeps a stall comes when it is shut", late, 100); Is("a festival: the guards stay", Hours(Of(Trade.Guard, 3, 6f, 22f, DayKind.Festival), Does.Feast), 0);
        Is("a day off: to market or to the house's own chores, and not to work", Hours(Of(Trade.Porter, 3, 7f, 16f, DayKind.Rest), Does.Work) + " " + (Hours(Of(Trade.Porter, 3, 7f, 16f, DayKind.Rest), Does.Market) + Hours(Of(Trade.Porter, 3, 7f, 16f, DayKind.Rest), Does.Chores) > 1f), "0 True");

        Is("rain sends those out for pleasure home, and leaves work alone", DayPlan.Answer(Does.Market, true, false, false) + " " + DayPlan.Answer(Does.Work, true, false, false), "Home Work");
        Is("danger sends home whoever does not stand their ground", DayPlan.Answer(Does.Work, false, true, false) + " " + DayPlan.Answer(Does.Work, false, true, true) + " " + DayPlan.Answer(Does.Sleep, false, true, false), "Home Work Sleep");
        var cook = Of(Trade.Townsfolk, 8, 0f, 0f, idle: true, cooks: true); Is("who keeps house cooks before three meals, and works nowhere", (Hours(cook, Does.Cook) > 1.8f) + " " + Hours(cook, Does.Work), "True 0");
    }

    static void Rooms()
    {
        var p = new Posts(2); int counter = p.Add(PostKind.Counter, true), forge = p.Add(PostKind.Forge, true), far = p.Add(PostKind.Bed, false), seat = p.Add(PostKind.Seat, true); var smith = Posts.Wants(Trade.Smith, Does.Work);
        Is("a smith goes to the forge", p.Seek(1, smith), forge); Is("and stays there", p.Seek(1, smith), forge);
        Is("two for one post: the second takes the next best", p.Seek(2, smith), counter); Is("a third has none", p.Seek(3, smith), -1);
        p.Leave(1); Is("the forge is free again: the second moves up to it", p.Seek(2, smith) + " " + p.Holder(counter), forge + " -1");
        p.Bar(forge, true); Is("the forge is gone: back to the counter", p.Seek(2, smith), counter); p.Bar(forge, false); Is("and it is there again", p.Seek(2, smith), forge);
        Is("a bed nobody can reach is not slept in", p.Seek(4, Posts.Wants(Trade.Townsfolk, Does.Sleep)), -1);
        Is("somebody whose place it is has it, and it is said who had to go", p.Claim(forge, 9) + " " + p.Holder(forge) + " " + p.Of(2), "2 9 -1");
        Is("no post at all in an empty room", new Posts(0).Seek(1, smith), -1); Is("a stool where one eats", p.Seek(5, Posts.Wants(Trade.Townsfolk, Does.Meal)), seat);
        foreach (Trade t in Enum.GetValues(typeof(Trade))) foreach (Does d in Enum.GetValues(typeof(Does))) if (Posts.Wants(t, d).Length == 0) Is("a list for " + t + " " + d, 0, 1);
        Is("the kit's names", Posts.KindOf("anvil") + " " + Posts.KindOf("shelf") + " " + Posts.KindOf("well") + " " + Posts.KindOf("moon"), "Forge Shelf Well None");

        // A bed in the corner of a room of 5 by 4 m, its way in from the door; then with a chest and a cabinet pushed before it; then with a wall across the room.
        var bed = new RoomReach.Box { x0 = 0, x1 = 1, y0 = 0, y1 = 0.6f, z0 = 0, z1 = 2 }; Func<RoomReach.Box[], bool, string> can = (more, told) => new RoomReach(new[] { bed, new RoomReach.Box { x0 = -0.1f, x1 = 0, y1 = 3, z1 = 4 }, new RoomReach.Box { x1 = 5, y1 = 3, z0 = -0.1f, z1 = 0 }, new RoomReach.Box { x0 = 5, x1 = 5.1f, y1 = 3, z1 = 4 }, new RoomReach.Box { x1 = 5, y1 = 3, z0 = 4, z1 = 4.1f } }.Concat(more).ToArray(), 0, 0, 5, 4).Bed(0.5f, 0.5f, 0.2f, 0, 1, told, 4, 0, 3.5f);
        Is("a bed one can walk to", can(new RoomReach.Box[0], true) ?? "yes", "yes"); Is("a rug before it stops nobody", can(new[] { new RoomReach.Box { x0 = 1, x1 = 5, y1 = 0.1f, z1 = 4 } }, true) ?? "yes", "yes");
        Is("a bed behind furniture", can(new[] { new RoomReach.Box { x0 = 1, x1 = 2.5f, y1 = 1.8f, z1 = 2 }, new RoomReach.Box { x0 = 0, x1 = 2.5f, y1 = 1, z0 = 2, z1 = 3.4f } }, true) ?? "yes", "nowhere to stand beside it");
        Is("a bed behind a wall with no door", (can(new[] { new RoomReach.Box { x0 = 2, x1 = 2.1f, y1 = 3, z1 = 4 } }, true) ?? "yes").StartsWith("the way to it ends"), true); Is("upstairs, with a floor to walk on, and shut in", (can(new RoomReach.Box[0], false) ?? "yes") + " " + (can(new[] { new RoomReach.Box { x0 = 1.5f, x1 = 1.6f, y1 = 3, z1 = 4 }, new RoomReach.Box { x0 = 0, x1 = 1.5f, y1 = 3, z0 = 2.1f, z1 = 2.2f } }, false) ?? "yes"), "yes shut in: 0.2 sq m to stand on");

        // Stove to table: back to the last point both ways have, and on. Ways of 4 and 3 points with 2 alike.
        var steps = new List<string>(); int m = WayBetween.Steps(4, 3, 2); for (int k = 0; k < m; k++) { bool o; int i = WayBetween.Step(k, 4, 2, out o); steps.Add((o ? "b" : "a") + i); }
        Is("from one place in a room to another", string.Join(" ", steps), "a3 a2 a1 b2 b3"); Is("no way in common, no walk", WayBetween.Steps(4, 3, 0), 0);
    }

    static void Clock()
    {
        float t; Is("the clock: at work", Care.Where(0f, 0f, 0.5f, out t), "Work"); Is("on the way there, half of it done", Care.Where(0.25f, 9f, 0.5f, out t) + " " + t, "Out 0.5"); Is("on the way home, a tenth of it done", Care.Where(14f, 0.05f, 0.5f, out t) + " " + t.ToString("0.0", System.Globalization.CultureInfo.InvariantCulture), "Back 0.1"); Is("at home", Care.Where(5f, 5f, 0.5f, out t), "Home"); Is("no way home of their own: there or not", Care.Where(0.1f, 9f, 0f, out t), "Home");

        // Far to near: whoever walked with them all the time and whoever comes back later find them at the same place. A round of 300 m, 150 points, 1.06 m a second.
        float along = 0.2f * 300f; for (int i = 0; i < 5000; i++) along += 0.25f * 1.0625f; int stepped = (int)(along % 300f / 2f), told = Care.Round(0.2f, 1250f, 1.0625f, 300f, 150);
        Is("far to near: a round by the clock is where the steps had led", Math.Abs(stepped - told) <= 1, true); Is("a round of one point", Care.Round(0.99f, 1e6f, 1f, 0f, 1), 0); Is("never past the end", Care.Round(0.99999999f, 0f, 1f, 10f, 7) < 7, true);
        // And the way home, over the end of the day: until 23:45, forty metres of it at 1.25 m a second and 60 s an hour.
        var d = Of(Trade.Porter, 5, 15f, 23.75f, plain: true); float lead = 40f / 1.25f / 60f, h = 0.05f, since = DayPlan.Since(d.o, 3, d.n, h, Does.Work); var part = Care.Where(DayPlan.Till(d.o, 3, d.n, h, Does.Work), since, lead, out t);
        Is("far to near at 0:03: on the way home since 23:45, over half of it done", part + " " + (Math.Abs(t * 40f - 0.3f * 60f * 1.25f) < 0.6f), "Back True");

        float owed = 0f, step, sum = 0f; int moved = 0; for (int i = 0; i < 600; i++) if (Care.Now(ref owed, 1f / 60f, 60f * 60f, false, out step)) { moved++; sum += step; }
        Is("in the middle distance about 8 steps a second, and no time is lost", moved >= 70 && moved <= 85 && sum > 9.8f && sum <= 10.01f, true);
        owed = 0f; Is("near, and at a run, every frame", Care.Now(ref owed, 0.016f, 100f, false, out step) + " " + Care.Now(ref owed, 0.016f, 3600f, true, out step), "True True");
    }

    static void Ways()
    {
        // Two streets that cross, a lane that passes one of them at 1.2 m, a yard behind a wall, and a gallery overhead.
        var net = new WayNet(); Action<float, float, float, float, float> way = (x0, z0, x1, z1, y) => { net.Begin(); int n = (int)Math.Ceiling(Math.Max(Math.Abs(x1 - x0), Math.Abs(z1 - z0)) / 2f); for (int i = 0; i <= n; i++) net.Point(x0 + (x1 - x0) * i / n, y, z0 + (z1 - z0) * i / n); };
        way(-50, 0, 50, 0, 0); way(0, -50, 0, 50, 0); way(20, 1.2f, 20, 30, 0); way(-50, 40, -30, 40, 0); way(-50, 0.5f, 50, 0.5f, 4f); net.Join(); var r = new List<int>();
        int a = net.Near(-50, 0, 0, 1), b = net.Near(0, 0, 50, 1), lane = net.Near(20, 0, 30, 1), yard = net.Near(-40, 0, 40, 1);
        Is("a way along one street and up the other", net.Route(a, b, r) + " " + r.Count + " " + (r[0] == a && r[r.Count - 1] == b), "True 51 True");
        Is("into the lane over a step nobody tried", net.Route(a, lane, r) + " " + Enumerable.Range(1, r.Count - 1).Count(i => net.Asks(r[i - 1], r[i])), "True 1");
        int at = Enumerable.Range(1, r.Count - 1).First(i => net.Asks(r[i - 1], r[i])), p = r[at - 1], q = r[at]; net.Trust(p, q); Is("looked at once, it is asked no more", net.Asks(p, q), false);
        Is("no way into the yard", net.Route(a, yard, r) + " " + r.Count, "False 0"); Is("the gallery overhead is not the street", net.Near(-50, 4, 0.5f, 1) != a && !net.Route(a, net.Near(-50, 4, 0.5f, 1), r), true);
        // A door that never opens: every step up to it is cut.
        for (int tries = 0; tries < 9 && net.Route(a, lane, r); tries++) { at = Enumerable.Range(1, r.Count - 1).First(i => net.Z(r[i]) > 0.9f && Math.Abs(net.X(r[i]) - 20f) < 0.1f); net.Cut(r[at - 1], r[at]); }
        Is("a door that never opens: there is no way, and no end of looking for one", net.Route(a, lane, r), false); Is("nobody goes from nowhere", net.Route(-1, a, r) || net.Route(a, 99999, r), false);

        // A town: 60 by 60 crossings 12 m apart, 45,000 points. How long it takes here, for the budget (Unity's own runtime is slower).
        var town = new WayNet(); var clock = Stopwatch.StartNew(); for (int k = 0; k < 60; k++) for (int side = 0; side < 2; side++) { town.Begin(); for (int i = 0; i <= 354; i++) if (side == 0) town.Point(i * 2f, 0, k * 12f); else town.Point(k * 12f, 0, i * 2f); } town.Join(); double made = clock.Elapsed.TotalMilliseconds;
        clock.Restart(); int found = 0; for (int k = 0; k < 200; k++) if (town.Route(town.Near(24 + k, 0, 24, 9), town.Near(84 + k, 0, 84, 9), r)) found++; Is("ways in a town of " + (town.Nodes > 30000 ? "over 30,000 points" : town.Nodes + " points"), found, 200);
        Console.WriteLine("people: a net of " + town.Nodes + " points and " + town.Links + " steps in " + made.ToString("0") + " ms, off the main thread; one way of about 120 m in " + (clock.Elapsed.TotalMilliseconds / 200).ToString("0.00") + " ms");
        long was = GC.GetAllocatedBytesForCurrentThread(); for (int k = 0; k < 50; k++) town.Route(k, 5000 + k, r); Is("looking for a way makes no rubbish", GC.GetAllocatedBytesForCurrentThread() - was < 20000, true);
    }

    static void Notice()
    {
        var r = new Regard(40); int greets = 0; for (float t = 0f; t < 600f; t += 0.25f) for (int i = 0; i < 40; i++) if (r.Of(i, t, 3f, 1, false, DayPlan.Dice((uint)i, 7)) == Regard.How.Greet) greets++;
        Is("a town that knows them, forty people at their elbow for ten minutes: a few greetings, not a chorus", greets > 1 && greets <= 10, true);
        r = new Regard(3); Is("a stranger is not greeted", r.Of(0, 1f, 2f, 0, false, 0f), "Nothing"); Is("an acquaintance is, once", r.Of(1, 1f, 2f, 2, false, 0.5f) + " " + r.Of(1, 2f, 2f, 2, false, 0.5f), "Greet Nothing"); Is("and nobody else straight after", r.Of(2, 5f, 2f, 2, false, 0.5f) + " " + r.Of(2, 40f, 2f, 2, false, 0.5f), "Nothing Greet");
        Is("a drawn sword is looked at, not greeted, and not stared at", r.Of(0, 50f, 5f, 2, true, 0.5f) + " " + r.Of(0, 60f, 5f, 2, true, 0.5f), "Look Nothing");
        r = new Regard(9); r.Helped(10f); int thanks = 0; for (float t = 10f; t < 90f; t += 0.25f) for (int i = 0; i < 9; i++) if (r.Of(i, t, 5f, 0, false, 0.5f) == Regard.How.Thank) thanks++; Is("two thank who helped", thanks, 2);
    }

    /// <summary>Every room of the kit, as FoothillsRooms.cs reads it: which beds nobody can get to.</summary>
    static void Kit(string path)
    {
        int rooms = 0, beds = 0, bad = 0, forges = 0; var all = new SortedDictionary<string, int>(); double worst = 0; var clock = new Stopwatch(); string worstOf = "";
        foreach (var v in JsonValue.Parse(File.ReadAllText(path))["variants"].Items)
        {
            string name = v["name"].AsString(); var s = v["sockets"]; if (!name.Contains("Room") || s == null || !s.IsObject || !s.Has("spots") || !s.Has("boxes")) continue; rooms++;
            Func<JsonValue, string, float> f = (j, k) => (float)j[k].Number; clock.Restart();
            var boxes = s["boxes"].Items.Select(b => new RoomReach.Box { x0 = -f(b, "x1"), x1 = -f(b, "x0"), y0 = f(b, "z0"), y1 = f(b, "z1"), z0 = -f(b, "y1"), z1 = -f(b, "y0") }).ToArray(); RoomReach reach = null; int here = 0;
            float ground = s["spots"].Items.Count == 0 ? 0f : s["spots"].Items.Min(q => f(q, "z") - (q["act"].AsString() == "sleep" ? 0.5f : 0f));
            foreach (var q in s["spots"].Items)
            {
                if (q["act"].AsString() != "sleep") continue; beds++; here++; if (reach == null) reach = new RoomReach(boxes, -f(v, "w") * 0.5f, -f(v, "d") * 0.5f, f(v, "w") * 0.5f, f(v, "d") * 0.5f);
                double a = f(q, "face") * Math.PI / 180; var w = q.Has("way") ? q["way"].Items : new List<JsonValue>(); bool told = w.Count > 1;
                string why = reach.Bed(-f(q, "x"), f(q, "z"), -f(q, "y"), -(float)Math.Sin(a), (float)Math.Cos(a), told, told ? -(float)w[w.Count - 2].Number : 0f, ground, told ? -(float)w[w.Count - 1].Number : 0f);
                if (why == null) continue; bad++; Console.WriteLine("people:   " + name + " bed at " + f(q, "x") + ", " + f(q, "y") + ", " + f(q, "z") + ": " + why);
            }
            double ms = clock.Elapsed.TotalMilliseconds; if (ms > worst && rooms > 20) { worst = ms; worstOf = name + ", " + here + " beds"; }
        }
        Console.WriteLine("people: " + rooms + " rooms of the kit, " + beds + " beds, " + bad + " that nobody can reach; the slowest room " + worst.ToString("0.0") + " ms (" + worstOf + ")");
    }
}
