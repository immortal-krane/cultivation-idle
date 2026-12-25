// The board of chess as the client holds it (Assets/Scripts/Core/BoardView.cs, BoardSigns.cs): what may be taken up and put down where, seen
// from either side, and that no piece is without its sign. Run by Program.cs with the rest.
using System;
using AscendantDao.Crossplay;
using AscendantDao.Game;

static class BoardTests
{
    const string Start = "RNBAKABNR" + "........." + ".C.....C." + "P.P.P.P.P" + "........." + "........." + "p.p.p.p.p" + ".c.....c." + "........." + "rnbakabnr";
    static BoardView Table(string you, string turn, string legal, string at = Start, string more = "", BoardView before = null)
    {
        return BoardView.Of(JsonValue.Parse("{\"title\":\"x\",\"board\":{\"who\":\"Peng\",\"you\":\"" + you + "\",\"turn\":\"" + turn + "\",\"at\":\"" + at + "\",\"legal\":[" + legal + "],\"press\":\"work:0>move:peng:2:\",\"think\":\"" + (turn == "them" ? "work:0>think:peng:2" : "") + "\",\"last\":\"h9g7\",\"check\":false,\"over\":\"\",\"moves\":2,\"took\":\"npPp\"" + more + "}}"), before);
    }

    public static void Run(Action<string, string, string> check)
    {
        check("board: a page without one has none", (BoardView.Of(JsonValue.Parse("{\"title\":\"x\"}"), null) == null).ToString(), "True");
        check("board: one that is cut short is not drawn", (Table("red", "you", "", "RNB") == null).ToString(), "True");
        var b = Table("red", "you", "\"b0c2\",\"b0a2\",\"h2e2\",\"h2h9\"");
        check("board: whoever has red begins at their own general", BoardView.Name(b.Cursor) + " " + b.Words(b.Cursor), "e0 Your general");
        b.Use(); check("board: a piece that cannot move is not taken up", b.Held + " " + b.Said, "-1 It has nowhere to go just now.");
        b.Step(3, 0); b.Step(0, 2); check("board: up is away from oneself", BoardView.Name(b.Cursor) + " " + b.Words(b.Cursor), "h2 Your cannon");
        check("board: taking it up is no move yet", b.Use() ?? "none", "none"); check("board: it is in the hand", BoardView.Name(b.Held), "h2");
        b.Step(-1, 0); check("board: it cannot be put down just anywhere", (b.Use() ?? "none") + " " + BoardView.Name(b.Held), "none h2");
        b.Step(-2, 0); check("board: put down where it may go, it is a move", b.Use() ?? "none", "work:0>move:peng:2:h2e2"); check("board: and the hand is empty", b.Held.ToString(), "-1");
        b.Point(1); b.Use(); b.Point(7 + 18); b.Use(); check("board: another piece of one's own is taken up instead", BoardView.Name(b.Held), "h2"); check("board: Back puts it down", b.Drop() + " " + b.Drop(), "True False");
        for (int i = 0; i < 30; i++) b.Step(1, 1); check("board: the cursor stops at the edge", BoardView.Name(b.Cursor), "i9"); check("board: theirs is theirs", (b.Use() ?? "none") + " " + b.Said, "none That one is theirs.");
        check("board: what each has lost", b.Lost(true) + "; " + b.Lost(false), "a soldier; a horse, 2 soldiers");
        var after = Table("red", "them", "", Start, "", b); check("board: the cursor stays where it was", BoardView.Name(after.Cursor), "i9"); check("board: nothing moves while they think", (after.Use() ?? "none") + " " + after.Thinking, "none True");
        var k = Table("black", "you", "\"h9g7\""); check("board: whoever has black has it below", k.Column(85) + "," + k.Row(85) + " " + k.Words(k.Cursor), "4,0 Your general");
        k.Step(-3, 0); check("board: and left is left", BoardView.Name(k.Cursor), "h9"); k.Use(); k.Step(1, 2); check("board: black moves by the same names", k.Use() ?? "none", "work:0>move:peng:2:h9g7");
        bool all = true; for (int p = 0; p < BoardView.Points; p++) { if (k.PointAt(k.Column(p), k.Row(p)) != p || b.PointAt(b.Column(p), b.Row(p)) != p) all = false; } check("board: every point is found again, from both sides", all.ToString(), "True");
        foreach (char c in "KABNRCPkabnrcp")
        {
            var s = BoardSigns.Strokes(c); bool good = s != null && s.Length > 2 && BoardView.How(c).Length > 0; if (s != null) foreach (var one in s) { if (one.Length < 4 || one.Length % 2 != 0) good = false; foreach (float x in one) if (x < 0f || x > 100f) good = false; }
            check("board: the sign of " + c + " stays inside its piece", good.ToString(), "True");
        }
    }
}
