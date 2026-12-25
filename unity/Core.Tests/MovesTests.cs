// The pieces of a place that move by themselves (Assets/Scripts/Core/PieceMoves.cs): that they go where the layout says, stop where they are
// stopped, are at the same place for everybody on the same day, and that nobody is thrown off a bridge. Run by Program.cs with the rest.
using System;
using AscendantDao.Game;

static class MovesTests
{
    static PieceMove Of(PieceMove.How how, float by, float every, int axis = 1) { return new PieceMove { how = how, by = by, every = every, axis = axis }; }
    static string N(float v) { return Math.Round(v, 2).ToString(System.Globalization.CultureInfo.InvariantCulture); }

    public static void Run(Action<string, string, string> check)
    {
        PieceMove.How how; check("moves: a word of the layout", PieceMove.Known("sway", out how) + " " + how, "True Sway"); check("moves: a word nobody knows", PieceMove.Known("dances", out how).ToString(), "False"); check("moves: a number is no word", PieceMove.Known("3", out how).ToString(), "False");
        var ring = Of(PieceMove.How.Turn, 360f, 60f); check("moves: a ring is a quarter round after a quarter of its time", N(ring.At(15, 1f).ry), "90"); check("moves: and round again", N(ring.At(75, 1f).ry), "90"); check("moves: stopped, it stays as it stands", N(ring.At(15, 0f).ry), "90");
        check("moves: after ten years it still turns evenly", N(ring.At(60.0 * 5256000 + 15, 1f).ry), "90");
        check("moves: a swing at its furthest", N(Of(PieceMove.How.Swing, 6f, 4f, 0).At(1, 1f).rx), "6"); check("moves: and not at all while it is off", N(Of(PieceMove.How.Swing, 6f, 4f, 0).At(1, 0f).rx), "0");
        var trench = Of(PieceMove.How.Slide, -1.2f, 8f); check("moves: a slide not begun, half done and done", N(trench.At(0, 0f).y) + " " + N(trench.At(0, 0.5f).y) + " " + N(trench.At(0, 1f).y), "0 -0.6 -1.2");
        var house = new PieceMove { how = PieceMove.How.Show, from = 8, until = 11 }; check("moves: there by the hour", house.Due(3, 7.9f) + " " + house.Due(3, 8f) + " " + house.Due(3, 11f), "False True False");
        var night = new PieceMove { from = 19, until = 5 }; check("moves: over midnight", night.Due(3, 23f) + " " + night.Due(3, 4f) + " " + night.Due(3, 12f), "True True False");
        var third = new PieceMove { days = 3, day = 1 }; check("moves: every third day", third.Due(4, 1f) + " " + third.Due(5, 1f) + " " + third.Due(-1, 1f), "True False False");

        var row = Of(PieceMove.How.Shift, 3f, 6f, 0); check("moves: a row holds for its hours", (row.Step(2, 6.1f) == row.Step(2, 11.9f)) + " " + (row.Step(2, 11.9f) == row.Step(2, 12.1f)), "True False");
        bool within = true, moved = true; for (int s = 0; s < 400; s++) { float a = row.Place(s, 77u).x, b = row.Place(s + 1, 77u).x; if (Math.Abs(a) > 3.001f) within = false; if (Math.Abs(a - b) < 2.9f) moved = false; } check("moves: never further than it may", within.ToString(), "True"); check("moves: each time one sees that it has shifted", moved.ToString(), "True");
        check("moves: the same for everybody", N(row.Place(9, 77u).x - row.Place(9, 77u).x), "0");

        var stone = Of(PieceMove.How.Watch, 35f, 1f); float look = 0f; for (int i = 0; i < 300; i++) look = stone.Look(look, 120f, true, 0.02f); check("moves: a guardian looks no further round than it can", N(look), "35"); for (int i = 0; i < 300; i++) look = stone.Look(look, 120f, false, 0.02f); check("moves: and to the front again", N(look), "0");
        var lamp = Of(PieceMove.How.Glow, 0.6f, 5f); float least = 9f, most = 0f; for (int i = 0; i < 500; i++) { float g = lamp.Light(i * 0.01, 1f); least = Math.Min(least, g); most = Math.Max(most, g); } check("moves: a light between so much and all", N(least) + " " + N(most), "0.4 1");

        // A bridge of 14 m, asked to do more than anybody could walk on: measured at its far edge.
        foreach (var w in new[] { PieceMove.How.Turn, PieceMove.How.Swing, PieceMove.How.Sway, PieceMove.How.Bob, PieceMove.How.Wander, PieceMove.How.Slide }) foreach (int axis in new[] { 0, 1, 2 })
            {
                var m = Of(w, w == PieceMove.How.Turn ? 360f : 9f, 2f, axis); m.Steady(7f); float fast = 0f, leans = 0f; const float Dt = 0.02f; var was = m.At(0, w == PieceMove.How.Slide ? 0f : 1f); float on = 0f;
                for (int i = 1; i < 60000; i++)
                {
                    on = Math.Min(1f, on + m.Eases * Dt); var at = m.At(i * Dt, w == PieceMove.How.Slide ? on : 1f); float turned = Math.Max(Gap(at.rx, was.rx), Math.Max(Gap(at.ry, was.ry), Gap(at.rz, was.rz))) * (float)Math.PI / 180f * 7f;
                    float gone = (float)Math.Sqrt((at.x - was.x) * (at.x - was.x) + (at.y - was.y) * (at.y - was.y) + (at.z - was.z) * (at.z - was.z)); fast = Math.Max(fast, (turned + gone) / Dt); if (w != PieceMove.How.Turn) leans = Math.Max(leans, Math.Max(Math.Abs(at.rx), Math.Abs(at.rz))); was = at;
                }
                check("moves: one can stand on it, " + w + " " + axis, (fast < 0.4f) + " " + (leans <= 5.6f), "True True");
            }
        long before = GC.GetAllocatedBytesForCurrentThread(); float sum = 0f; for (int i = 0; i < 100000; i++) { sum += ring.At(i, 1f).ry + row.Place(row.Step(i, 5f), 7u).x + lamp.Light(i, 1f) + stone.Look(0f, 5f, true, 0.02f); if (night.Due(i, 4f)) sum += 1f; } check("moves: nothing is made while it goes", (GC.GetAllocatedBytesForCurrentThread() - before < 2000 && sum != 0f).ToString(), "True");
    }
    static float Gap(float a, float b) { float d = Math.Abs(a - b) % 360f; return d > 180f ? 360f - d : d; }
}
