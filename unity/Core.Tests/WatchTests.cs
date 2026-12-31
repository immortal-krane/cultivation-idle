// Keeping watch (Assets/Scripts/Core/Watch.cs) and the other small sums of the client's own (the map's row of filters). Run by HandTests.cs with the rest.
using System;
using AscendantDao.Crossplay;
using AscendantDao.Game;

static class WatchTests
{
    static Action<string, string, string> check;
    static void Is(string what, object got, object want) { check("client: " + what, Convert.ToString(got, System.Globalization.CultureInfo.InvariantCulture), Convert.ToString(want, System.Globalization.CultureInfo.InvariantCulture)); }

    public static void Run(Action<string, string, string> with) { check = with; Eyes(); Doors(); Several(); Filters(); Posts(); Compass(); Blows(); Voices(); Bargains(); Tides(); Swims(); Loads(); Free(); Turns(); }

    static void Eyes()
    {
        Is("who runs is seen from farther than who walks, and who stands still from nearest", Watch.Far(20f, 5f, 0f) > Watch.Far(20f, 1.5f, 0f) && Watch.Far(20f, 1.5f, 0f) > Watch.Far(20f, 0f, 0f), true);
        Is("by night a watcher sees three quarters as far", Watch.Far(20f, 1.5f, 1f), 15);
        Is("east of one who looks north is on the right", Math.Round(Watch.Side(0f, 1f, 0f)), 90); Is("and over the back it is the short way round", Math.Round(Watch.Side(170f, -0.1f, -1f)), 16);
        // Old Sunken-Eye: blind on the left, his sight lies from 5 to 135 degrees to the right.
        Func<float, float, bool> old = (off, far) => Watch.Sees(far, off, 1.5f, 24f, 130f, 70f, 0f);
        Is("he sees what is to his right", old(40f, 12f) && old(90f, 12f) && old(130f, 12f), true); Is("he does not see what is to his left", old(-20f, 4f) || old(-90f, 4f) || old(-170f, 4f), false);
        Is("nor straight behind him", old(180f, 6f), false); Is("whoever brushes against him he notices on any side", old(-90f, 1.2f), true);
        Is("and running steps on the blind side too", Watch.Sees(4.5f, -90f, 5f, 24f, 130f, 70f, 0f), true); Is("but not from across the bank", Watch.Sees(9f, -90f, 5f, 24f, 130f, 70f, 0f), false);
        float h = 0f, turned = 0f; int frames = 0; bool turnedFirst = false; while (h < 1f && frames < 1000) { h = Watch.Heed(h, true, 1f / 60f); frames++; turned = Watch.Turned(h); if (turned > 0.5f && h < 0.9f) turnedFirst = true; }
        Is("it takes most of a second to be sure", frames >= 46 && frames <= 50, true); Is("and it has turned its head before it is", turnedFirst && Watch.Turned(0.15f) == 0f && Watch.Turned(0.85f) == 1f, true);
        frames = 0; while (h > 0f && frames < 1000) { h = Watch.Heed(h, false, 1f / 60f); frames++; } Is("it forgets more slowly than it notices", frames > 140, true);
    }

    /// <summary>Whole days of the new places' people, a thirtieth of a second at a time: at a walk or standing, never between, and where the hour has them.</summary>
    static void Turns()
    {
        // Old Shan's 5 m, the 5.6 of Ah Duan, Dun Yishi's 29, the longest ways and the two that hardly stand. Metres, and seconds of the day.
        foreach (var w in new[] { new[] { 4.92f, 960f }, new[] { 5.59f, 930f }, new[] { 29.1f, 960f }, new[] { 2f, 600f }, new[] { 130f, 700f }, new[] { 386f, 960f }, new[] { 90f, 124.7f } })
        {
            float length = w[0], day = w[1], pace = length / day, was = 0f, off = 0f, slow = 9f, fast = 0f, stand = 0f; bool back = false, treads = false, goes, before = false; int walks = 0;
            for (int i = 0; i <= day * 30f; i++)
            {
                float due = Math.Min(length, i / 30f * pace), at = Watch.ByTurns(due, length, pace, out goes), speed = (at - was) * 30f; off = Math.Max(off, Math.Abs(at - due)); back |= at < was - 1e-3f;
                if (goes && before) { slow = Math.Min(slow, speed); fast = Math.Max(fast, speed); } if (!goes && !before && i > 0 && speed > 0.02f) treads = true; if (!goes) stand += 1f / 30f; if (goes && !before) walks++; was = at; before = goes;
            }
            string who = length.ToString("0.#", System.Globalization.CultureInfo.InvariantCulture) + " m in " + Math.Round(day) + " s: ";
            Is(who + "whoever's feet walk goes at a walk", slow > 0.95f && fast < 1.25f, true); Is(who + "whoever stands stays where they are, and nobody goes back", treads || back, false);
            Is(who + "they are where the hour has them, to three metres", off <= 3.2f, true); Is(who + "they go and stand by turns", walks >= 1 && stand > 5f, true);
            Is(who + "at the first hour they are at its beginning", Watch.ByTurns(0f, length, pace, out goes), 0); Is(who + "and at the last at its end", Math.Abs(Watch.ByTurns(length, length, pace, out goes) - length) < 1e-3f && !goes, true);
        }
        // As fast as their own feet: the foot that is down goes back under them as fast as they go on.
        foreach (string look in new[] { "townsman", "townswoman", "youthFemale", "childBoy", "oldMan" })
        {
            float strides = Watch.Goes(look), was = 0f, slow = 9f, fast = 0f; bool goes, before = false; for (int i = 0; i <= 930 * 30; i++) { float at = Watch.ByTurns(Math.Min(5.59f, i / 30f * 5.59f / 930f), 5.59f, 5.59f / 930f, out goes, strides), v = (at - was) * 30f; if (goes && before) { slow = Math.Min(slow, v); fast = Math.Max(fast, v); } was = at; before = goes; }
            Is("the " + look + " goes at a pace of their own", slow > strides * 0.9f && fast < strides * 1.1f && strides > Watch.Least + 0.1f, true); float rate = strides / Watch.Feet(look); Is("and the " + look + "'s feet neither drag nor patter", rate >= 1f && rate <= 1.21f, true);
        }
        bool on; Is("whoever goes at a walk all the while is left alone", Watch.ByTurns(12.3f, 100f, 1.6f, out on) == 12.3f && on, true);
        bool ahead = true, wide = true; for (int s = 0; s < 40; s++) { float a = Math.Abs(Watch.About(s, 5u)); if (s % 2 == 0) ahead &= a == 0f; else wide &= a >= 30f && a <= 70f; } Is("who stands about looks ahead every other time, and else to a side", ahead && wide, true);
    }

    static void Doors()
    {
        bool same = false; var been = new int[3]; for (uint seed = 1; seed <= 40; seed++) for (int s = 0; s < 40; s++) { int d = Watch.Door(3, s, seed); been[d]++; if (s > 0 && d == Watch.Door(3, s - 1, seed)) same = true; }
        Is("she never lies down in the door she has just left", same, false); Is("and is in each of the three about as often", Math.Min(been[0], Math.Min(been[1], been[2])) > 400, true); Is("with one door there is nothing to choose", Watch.Door(1, 9, 5), 0);
        Is("she is behind it at first, out for most of the time, and gone at the end", Watch.Out(0f, 45f, 3f, 4f) == 0f && Watch.Out(3f, 45f, 3f, 4f) == 1f && Watch.Out(30f, 45f, 3f, 4f) == 1f && Watch.Out(41f, 45f, 3f, 4f) == 0f && Watch.Out(44f, 45f, 3f, 4f) == 0f, true);
        bool back; Is("to the end and back again", Watch.ToAndFro(12f, 10f, out back), 8); Is("and on the way back it knows it", back, true); Is("a round is twice the way", Watch.ToAndFro(23f, 10f, out back), 3); Is("a way of no length is a place", Watch.ToAndFro(5f, 0f, out back), 0);
    }

    static void Several()
    {
        bool six = false, seven = false, other = false; for (int day = 0; day < 60; day++) { int n = Watch.Many(6, 7, day, 3); six |= n == 6; seven |= n == 7; other |= n != 6 && n != 7; } Is("six or seven dogs, by the day", six && seven && !other, true);
        foreach (var how in new[] { "row", "ring", "about" })
        {
            float near = 99f; for (int i = 0; i < 7; i++) for (int k = 0; k < i; k++) { float r1, a1, r2, a2, t; Watch.Place(how, i, 7, 1.6f, 11, out r1, out a1, out t); Watch.Place(how, k, 7, 1.6f, 11, out r2, out a2, out t); near = Math.Min(near, (float)Math.Sqrt((r1 - r2) * (r1 - r2) + (a1 - a2) * (a1 - a2))); }
            Is("no two of them lie on one another (" + how + ", " + near.ToString("0.00", System.Globalization.CultureInfo.InvariantCulture) + " m)", near > 0.8f, true);
        }
        float right, ahead, turn; Watch.Place("ring", 2, 7, 1.6f, 11, out right, out ahead, out turn); Is("those round somebody look in", Math.Abs(Watch.Turn(turn, (float)(Math.Atan2(-right, -ahead) * 180 / Math.PI))) <= 26f, true);
    }

    static void Filters()
    {
        // The map is 1920 wide divided by the text size; five filters, 236 to a button, the card 520 wide.
        foreach (float size in new[] { 1f, 1.2f, 1.43f, 1.6f, 2f }) foreach (bool card in new[] { false, true })
            {
                float screen = 1920f / size, room = MapRow.Room(screen, 40f, card, 520f); int across = MapRow.Across(room, 5, 236f, 10f), rows = MapRow.Rows(5, across); float ends = 40f + across * 246f - 10f;
                Is("filters at " + size * 100f + "%" + (card ? " beside the card" : "") + ": in " + rows + " lines, inside the sheet and beside the card", ends <= (card ? screen - 556f : screen) && rows >= 1 && across * rows >= 5, true);
            }
        Is("at 100% they stand in one line", MapRow.Rows(5, MapRow.Across(MapRow.Room(1920f, 40f, true, 520f), 5, 236f, 10f)), 1);
    }

    static void Posts()
    {
        var g = new Giving { bears = 1.2f, away = 4f }; const float dt = 1f / 60f; float t = 0f; bool told = false;
        while (g.Holds && t < 5f) { g.Step(dt, true, true); t += dt; if (g.Trembles > 0.3f && g.Down == 0f) told = true; }
        Is("a stake bears somebody a good second, trembles first, and goes", told && t > 1.2f && t < 1.4f, true);
        t = 0f; while (!g.Holds && t < 20f) { g.Step(dt, false, false); t += dt; } Is("it comes up again when they are off it", t > 4f && t < 6.5f, true);
        g.Again(); for (int i = 0; i < 90; i++) g.Step(dt, true, true); for (int i = 0; i < 600; i++) g.Step(dt, false, true); Is("not under somebody who stands where it was", g.Down, 1);
        for (int i = 0; i < 120; i++) g.Step(dt, false, false); Is("and then all the way", g.Down, 0);
        g.Again(); bool held = true; for (int i = 0; i < 600; i++) { g.Step(dt, i % 60 < 20, true); held &= g.Holds; } Is("whoever only steps on it and on is always borne", held, true);
    }

    static void Compass()
    {
        Is("the compass: the next yard up is above, the one down below, a doorstep neither", MapHeight.Side(12f) + " " + MapHeight.Side(-30f) + " " + MapHeight.Side(2f), "1 -1 0");
    }

    static void Bargains()
    {
        int buys = 0, leaves = 0, back = 0; bool ordered = true, lasts = true;
        for (int i = 0; i < 300; i++)
        {
            float c = i / 300f; var ends = Bargain.Of(c); if (ends == Bargain.Ends.Buys) buys++; else if (ends == Bargain.Ends.Leaves) leaves++; else back++; float all = Bargain.Lasts(c, ends); lasts &= all >= 9f && all <= 19f;
            bool looked = false, asked = false, answered = false, paid = false, turned = false, after = false;
            for (int k = 0; k <= 200; k++)
            {
                var now = Bargain.At(k / 200f, ends); if (now == Bargain.Now.Looks) { looked = true; ordered &= !asked; } if (now == Bargain.Now.Asks) { asked = true; ordered &= looked; } if (now == Bargain.Now.Answered) { answered = true; ordered &= asked; after |= turned; }
                if (now == Bargain.Now.Pays) { paid = true; ordered &= answered; } if (now == Bargain.Now.Goes) turned = true;
            }
            ordered &= paid == (ends != Bargain.Ends.Leaves) && after == (ends == Bargain.Ends.CalledBack) && Bargain.At(1f, ends) == Bargain.Now.Goes;
        }
        Is("a customer looks, asks, is answered, and pays or walks off; whoever is called back had turned to go", ordered, true); Is("it takes between nine seconds and nineteen", lasts, true);
        Is("about a third each buy, leave, and are called back", Math.Abs(buys - 100) < 6 && Math.Abs(leaves - 100) < 6 && Math.Abs(back - 100) < 6, true);
    }

    static void Tides()
    {
        var high = new[] { 17f, 5f }; Is("high water at its hour", Tide.Level(5f, high, -0.4f, 0.8f), 0.8f); Is("and low water between two", Math.Round(Tide.Level(11f, high, -0.4f, 0.8f), 3), -0.4); Is("over midnight too", Math.Round(Tide.Level(23f, high, -0.4f, 0.8f), 3), -0.4);
        float most = 0f, was = Tide.Level(0f, high, -0.4f, 0.8f); bool within = true; for (int i = 1; i <= 2400; i++) { float now = Tide.Level(i / 100f, high, -0.4f, 0.8f); most = Math.Max(most, Math.Abs(now - was)); within &= now >= -0.401f && now <= 0.801f; was = now; }
        Is("it never leaps (" + (most * 100f).ToString("0.00", System.Globalization.CultureInfo.InvariantCulture) + " m an hour at most)", most < 0.005f && within, true); // an hour is a minute here: under 1 cm a second
        Is("one high water a day is low twelve hours later", Math.Round(Tide.Level(18f, new[] { 6f }, 0f, 1f), 3), 0); Is("without hours it stands", Tide.Level(3f, null, 0f, 1f), 1);
        Is("the sheet is level in the middle and gone at its edge", Tide.Edge(0f) == 1f && Tide.Edge(0.7f) == 1f && Tide.Edge(1f) == 0f && Tide.Edge(0.86f) > 0.4f && Tide.Edge(0.86f) < 0.6f, true);
    }

    static void Swims()
    {
        const float wade = 1.15f, dt = 1f / 60f; float feet = -1.2f; bool on = false; int turns = 0; float level = 0f;
        for (int i = 0; i < 1200; i++) { bool now = Afloat.Lifts(level - feet, wade, on); if (now != on) turns++; on = now; feet += on ? Afloat.Rise(level - feet) * dt : 0f; }
        Is("out of their depth they are lifted once, and lie still with head and shoulders out", on && turns == 1 && Math.Abs(level - feet - Afloat.Sole) < 0.02f, true);
        feet = -4f; for (int i = 0; i < 300; i++) feet += Afloat.Rise(-feet) * dt; Is("whoever went under comes up in five seconds", Math.Abs(-feet - Afloat.Sole) < 0.02f, true);
        Is("and stands again where it is shallow", Afloat.Lifts(0.9f, wade, true), false);
    }

    static void Loads()
    {
        Is("a stone weighs, a basket weighs less, a letter nothing", Burden.Of("stone") < Burden.Of("basket") && Burden.Of("eelBasket") < 1f && Burden.Of("letter") == 1f && Burden.Of("") == 1f, true);
        Is("words that only end like a heavy one", Burden.Of("box") + " " + Burden.Of("buttonBox") + " " + Burden.Of("queenBox") + " " + Burden.Of("lantern"), "1 1 1 1");
        Is("the stair takes more with every hundred", Burden.On(0f, 0.2f, 0f) == 1f && Burden.On(0.2f, 0.4f, 0.5f) < Burden.On(0.2f, 0.4f, 0f) && Math.Abs(Burden.On(0.8f, 1f, 1f) - 0.4f) < 0.001f, true);
        Is("and nobody is brought to a stand by it, which would count as resting", 2.4f * Burden.On(1f, 1f, 1f) > 0.9f, true);
    }

    /// <summary>What is asked each frame leaves nothing behind for the collector.</summary>
    static void Free()
    {
        var high = new[] { 5f, 17f }; var post = new Giving { bears = 1.2f, away = 4f }; float sum = 0f; long before = 0;
        for (int round = 0; round < 2; round++)
        {
            before = GC.GetAllocatedBytesForCurrentThread();
            for (int i = 0; i < 100000; i++) { float t = i / 100000f; sum += Tide.Level(t * 24f, high, 0f, 1f) + Tide.Edge(t) + (int)Bargain.At(t, Bargain.Ends.CalledBack) + Afloat.Rise(t) + Burden.On(0f, t, t) + Watch.Far(20f, t, 0f) + Watch.Side(t, 1f, 0f); post.Step(0.01f, i % 90 < 40, false); }
            before = GC.GetAllocatedBytesForCurrentThread() - before;
        }
        Is("a hundred thousand frames of it allocate nothing", before, 0L); Is("and come to a number", float.IsNaN(sum), false);
    }

    static void Blows()
    {
        foreach (double w in new[] { 0.35, 0.6, 0.9, 1.5 }) { double b = SoundRules.Breath(w); Is("a wolf growls, and cries out a breath later and before the blow (" + w.ToString(System.Globalization.CultureInfo.InvariantCulture) + " s)", b >= 0.25 && b <= 0.71 && b < w, true); }
    }

    static void Voices()
    {
        const int rate = 22050; var x = new float[rate / 2]; for (int i = 0; i < x.Length; i++) x[i] = 0.5f * (float)Math.Sin(2 * Math.PI * 220 * i / rate) + 0.2f * (float)Math.Sin(2 * Math.PI * 440 * i / rate + 1);
        foreach (float longer in new[] { 0.62f, 0.8f, 1.25f })
        {
            var y = VoicePace.Stretch(x, rate, longer); string by = longer.ToString("0.00", System.Globalization.CultureInfo.InvariantCulture);
            int up = 0, a = y.Length / 10, b = y.Length * 9 / 10; for (int i = a; i < b; i++) if (y[i - 1] < 0f && y[i] >= 0f) up++; float high = up * rate / (float)(b - a);
            float step = 0f, was = 0f, top = 0f, low = 9f; for (int i = 1; i < x.Length; i++) was = Math.Max(was, Math.Abs(x[i] - x[i - 1])); for (int i = 1; i < y.Length; i++) step = Math.Max(step, Math.Abs(y[i] - y[i - 1]));
            for (int i = a; i + 200 < b; i += 200) { float peak = 0f; for (int k = 0; k < 200; k++) peak = Math.Max(peak, Math.Abs(y[i + k])); top = Math.Max(top, peak); low = Math.Min(low, peak); }
            Is("a voice made " + by + " as long is that long", Math.Abs(y.Length / (float)x.Length - longer) < 0.01f, true); Is("and as high as before (" + Math.Round(high) + " Hz)", Math.Abs(high - 220f) < 6f, true);
            Is("without a click", step <= was * 1.3f, true); Is("or a hole", low > top * 0.7f, true);
        }
        Is("a sound too short to cut is left alone", VoicePace.Stretch(new float[300], rate, 0.7f).Length, 300);
        // The heights in Assets/Sounds/Resources/Sounds/book.txt, for each recording in the order of the list.
        var sets = new[] { new[] { 0.86f, 0.93f, 1f, 1.07f, 1.15f, 1.24f }, new[] { 0.7f, 0.77f, 0.85f, 0.93f, 1.02f, 1.1f }, new[] { 0.6f, 0.66f, 0.73f, 0.8f, 0.88f, 0.97f }, new[] { 0.5f, 0.545f, 0.595f, 0.65f, 0.735f }, new[] { 0.6f, 0.66f, 0.73f, 0.8f, 0.88f } };
        bool within = true, apart = true, order = true; foreach (var set in sets) for (int i = 0; i < set.Length; i++)
            {
                float h = VoicePace.Height(set[i]), p = VoicePace.Pace(i); within &= h >= VoicePace.Low && h <= VoicePace.High && p >= 0.88f && p <= 1.14f;
                if (i > 0) { float g = VoicePace.Height(set[i - 1]), q = VoicePace.Pace(i - 1); order &= h > g; apart &= Math.Abs(p / q - 1f) > 0.07f && h / g > 1.03f; }
            }
        Is("no voice is moved further than a person's goes", within, true); Is("who was higher still is", order, true); Is("next to each other on one recording, they differ in height and in pace", apart, true);
    }
}
