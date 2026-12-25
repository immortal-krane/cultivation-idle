// The small games of a course by hand (Assets/Scripts/Core/HandGame.cs), played by three players: one who does it well, one who does
// nothing, and one who only presses as fast as they can. Run by Program.cs with the rest.
using System;
using AscendantDao.Game;

static class HandTests
{
    const float Dt = 1f / 60f; enum Who { Good, Asleep, Hasty }
    /// <summary>As the engine has them (src/steam/tasks/run.ts, HAND_LEAST): a round that is quicker does not count.</summary>
    static readonly float[] Least = { 0.8f, 1.5f, 2.5f, 1.5f };

    static HandCame Round(HandKind kind, int round, int of, float ease, uint seed, Who who, out float took)
    {
        var g = new HandGame(kind); g.Begin(round, of, ease, seed); took = 0f; bool down = false; float was = g.At; int n = 0;
        while (took < 60f)
        {
            bool pressed = false, held = false; float lean = 0f, middle = (g.From + g.Until) / 2f; n++;
            if (who == Who.Hasty) { pressed = n % 6 == 0; held = n % 6 < 3; lean = n % 12 < 6 ? 1f : -1f; }
            else if (who == Who.Good && !g.Waits)
            {
                if (kind == HandKind.Aim) pressed = Math.Abs(g.At - middle) < (g.Until - g.From) * 0.25f;
                else if (kind == HandKind.Breath) { held = g.At < middle; pressed = held && !down; }
                else if (kind == HandKind.Steady) lean = Math.Max(-1f, Math.Min(1f, -(g.At - 0.5f) * 14f - (g.At - was) / Dt * 3f));
                else pressed = g.Beat && g.Counts;
            }
            down = held; was = g.At; var came = g.Step(Dt, pressed, held, lean); took += Dt; if (came != HandCame.Nothing) return came;
        }
        return HandCame.Nothing;
    }

    public static void Run(Action<string, string, string> check)
    {
        foreach (HandKind kind in Enum.GetValues(typeof(HandKind)))
            foreach (float ease in new[] { 1f, 0.65f })
            {
                int made = 0, slept = 0, hasty = 0, full = 0; float quickest = 99f; const int Runs = 60, Of = 8;
                for (uint seed = 1; seed <= Runs; seed++)
                {
                    bool going = true;
                    for (int r = 0; r < Of; r++)
                    {
                        float took; if (Round(kind, r, Of, ease, seed * 977, Who.Good, out took) == HandCame.Made) { made++; quickest = Math.Min(quickest, took); }
                        if (Round(kind, r, Of, ease, seed * 977, Who.Asleep, out took) == HandCame.Made) slept++;
                        if (Round(kind, r, Of, ease, seed * 977, Who.Hasty, out took) == HandCame.Made) hasty++; else going = false;
                    }
                    if (going) full++;
                }
                string at = "hand: " + kind + (ease < 1f ? ", made easier" : "");
                check(at + ": a good hand makes every round", made.ToString(), (Runs * Of).ToString()); check(at + ": who does nothing makes none", slept.ToString(), "0");
                check(at + ": pressing blindly never gets to the end", full.ToString(), "0"); check(at + ": no round is quicker than the engine takes (" + quickest.ToString("0.00") + " s)", (quickest > Least[(int)kind] + 0.1f).ToString(), "True");
            }
        var g = new HandGame(HandKind.Aim); g.Begin(0, 8, 1f, 5); float first = g.Until - g.From; g.Begin(7, 8, 1f, 5); check("hand: the last band is narrower than the first", (g.Until - g.From < first).ToString(), "True");
        g.Begin(7, 8, 0.65f, 5); float easy = g.Until - g.From; g.Begin(7, 8, 1f, 5); check("hand: made easier, the band is wider", (easy > g.Until - g.From).ToString(), "True");
        var b = new HandGame(HandKind.Breath); b.Begin(0, 8, 1f, 5); for (int i = 0; i < 60; i++) b.Step(Dt, false, false, 0f); b.Step(Dt, true, true, 0f); for (int i = 0; i < 60; i++) b.Step(Dt, false, true, 0f); check("hand: let go too soon is giving in", b.Step(Dt, false, false, 0f).ToString(), "GaveIn");
        b.Begin(0, 8, 1f, 5); for (int i = 0; i < 60; i++) b.Step(Dt, false, false, 0f); b.Step(Dt, true, true, 0f); var last = HandCame.Nothing; for (int i = 0; i < 600 && last == HandCame.Nothing; i++) last = b.Step(Dt, false, true, 0f); check("hand: held too long is a miss", last.ToString(), "Missed");
        b.Begin(0, 8, 1f, 5); for (int i = 0; i < 60; i++) b.Step(Dt, false, false, 0f); b.Step(Dt, true, true, 0f); for (int i = 0; i < 60; i++) b.Step(Dt, false, true, 0f); b.Again(); check("hand: held up, the round begins afresh", (b.At == 0f && b.Waits).ToString(), "True");
        WatchTests.Run(check);
    }
}
