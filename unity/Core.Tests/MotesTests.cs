// The small lights of a place (Assets/Scripts/Core/Motes.cs). Run by Program.cs with the rest.
using System;
using AscendantDao.Game;

static class MotesTests
{
    static string N(float v) { return Math.Round(v, 2).ToString(System.Globalization.CultureInfo.InvariantCulture); }

    public static void Run(Action<string, string, string> check)
    {
        Motes.How how; check("motes: a word of the layout", Motes.Known("lean", out how) + " " + how, "True Lean"); check("motes: a word nobody knows", Motes.Known("dances", out how).ToString(), "False");

        float calm = 0f; for (int i = 0; i < 450; i++) calm = Motes.Calm(calm, 0f, true, 20, 0.02f); check("motes: after nine seconds some have settled and not all", (Motes.Down(0, calm) >= 1f) + " " + (Motes.Down(19, calm) > 0f), "True False");
        for (int i = 0; i < 2000; i++) calm = Motes.Calm(calm, 0f, true, 20, 0.02f); check("motes: in the end all of them", (Motes.Down(19, calm) >= 0.999f).ToString(), "True");
        for (int i = 0; i < 100; i++) calm = Motes.Calm(calm, 1f, true, 20, 0.02f); check("motes: two seconds of walking, and there are none", N(calm), "0");
        bool on = true; for (int i = 0; i < 40; i++) { var m = Motes.Settle(i, 100.3 + i, 4f, 1.5f, 1f, 2f, 0.5f, -1f, 1.7f); float dx = m.x - 2f, dz = m.z + 1f; if (dx * dx + dz * dz > 0.07f || m.y < 1.1f || m.y > 2.25f) on = false; }
        check("motes: whoever has settled sits on them, between hip and crown", on.ToString(), "True");

        var up = Motes.Lean(3, 0, 0f, 0f, 0f, 0.1f, false, 1f, 0f); check("motes: with nobody there a flame stands up", (Math.Abs(up.tx) < 0.01f).ToString(), "True");
        var near = Motes.Lean(3, 0, 0f, 0f, 0f, 0.1f, true, 2f, 0f); var far = Motes.Lean(3, 0, 0f, 0f, 0f, 0.1f, true, 8f, 0f);
        check("motes: it leans to them, more the nearer they are", (near.tx > far.tx) + " " + (near.tx > 0.04f) + " " + (near.ty > 0.05f), "True True True");
        check("motes: from beyond its reach it does not", (Math.Abs(Motes.Lean(3, 0, 0f, 0f, 0f, 0.1f, true, 20f, 0f).tx - up.tx) < 0.001f).ToString(), "True");
        bool walls = true; for (int i = 0; i < 75; i++) { float x, z; Motes.Seat(i, 75, 3.4f, out x, out z); if (Math.Abs(Math.Max(Math.Abs(x), Math.Abs(z)) - 3.4f) > 0.001f) walls = false; } check("motes: every seat is at a wall", walls.ToString(), "True");

        check("motes: the light is where it should be", N(Motes.Lit(10, 14f, 1.4f, 60f, 12f)), "1"); check("motes: it goes out behind", N(Motes.Lit(10, 8f, 1.4f, 60f, 12f)), "0.5");
        check("motes: and ahead it is dark", N(Motes.Lit(10, 30f, 1.4f, 60f, 12f)), "0"); check("motes: the next one is so far off", N(Motes.Lit(10, 74f, 1.4f, 60f, 12f)), "1");

        bool stays = true; int with = 0; for (int i = 0; i < 60; i++) for (int k = 0; k < 40; k++) { var m = Motes.Blow(i, k * 0.7, k * 2.1, 8f, 2f, 1f, 0f); if (Math.Abs(m.x) > 8.1f || Math.Abs(m.z) > 6.5f || m.y < 0.05f) stays = false; }
        for (int i = 0; i < 60; i++) if (Motes.Blow(i, 5.05, 5.1, 8f, 2f, 1f, 0f).x > Motes.Blow(i, 5.0, 5.0, 8f, 2f, 1f, 0f).x) with++; check("motes: down goes with the wind and stays about the place", stays + " " + (with > 55), "True True");
        bool sinks = true, about = true, smooth = true; for (int i = 0; i < 90; i++) for (int k = 0; k < 400; k++)
        {
            Mote a = Motes.Fall(i, k * 0.05, k * 0.03, 7f, 3.4f, 0.55f, 0.8f, 0.6f), b = Motes.Fall(i, k * 0.05 + 0.05, k * 0.03 + 0.03, 7f, 3.4f, 0.55f, 0.8f, 0.6f); bool again = b.y > a.y;
            if (!again && a.y - b.y < 0.01f) sinks = false; if (again && Math.Max(a.size, b.size) > 0.2f) smooth = false; if (Math.Sqrt(a.x * a.x + a.z * a.z) > 9f || a.y > 4.43f || a.y < -1.01f) about = false;
        }
        check("motes: snow sinks all the while, about its place, and is not seen to begin again", sinks + " " + about + " " + smooth, "True True True");
        float least = 9f, most = 0f; for (int i = 0; i < 900; i++) { float g = Motes.Tip(2, i * 0.05, 0f, 0f, 0f, 0.3f).light; least = Math.Min(least, g); most = Math.Max(most, g); } check("motes: fire on a tip goes out and comes back", N(least) + " " + (most > 0.9f && most <= 1f), "0 True");
    }
}
