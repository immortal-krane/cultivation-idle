// A game of chess as the engine tells of it (src/steam/page.ts, BoardView): what stands where, what may be done, and what the player has under
// the cursor and in their hand. No rule of the game is here: every move that may be made is in `legal`, and nothing else can be. Without
// Unity, so that Core.Tests can sit down to it; Game/BoardTable.cs draws it.
//
// A point is a number, 0 to 89, nine to a rank from red's side. Whoever plays black sees the board from the other side, so `Column` and `Row`
// are where a point is on the screen, from the bottom left.
using System;
using System.Collections.Generic;
using System.Text;
using AscendantDao.Crossplay;

namespace AscendantDao.Game
{
    public sealed class BoardView
    {
        public const int Files = 9, Ranks = 10, Points = 90;

        public readonly string who, turn, at, press, think, over; public readonly bool black, check; public readonly int moves; public readonly string took;
        /// <summary>The move made last, from and to, or -1.</summary>
        public readonly int from = -1, to = -1;
        readonly HashSet<int> legal = new HashSet<int>();

        /// <summary>The point the cursor is on, and the one whose piece is in the hand, or -1.</summary>
        public int Cursor { get; private set; }
        public int Held { get; private set; }
        /// <summary>What a press on the board was good for, in a few words, or "".</summary>
        public string Said { get; private set; }

        public bool Yours { get { return turn == "you"; } }
        public bool Thinking { get { return think.Length > 0; } }
        public bool Over { get { return over.Length > 0; } }

        static string S(JsonValue v, string key) { var x = v[key]; return x != null ? x.AsString() ?? "" : ""; }

        /// <summary>The board of a page, or null when it has none that can be drawn. `before`: the one on the table until now, whose cursor is kept.</summary>
        public static BoardView Of(JsonValue page, BoardView before)
        {
            var b = page != null && page.IsObject ? page["board"] : null; if (b == null || !b.IsObject || S(b, "at").Length != Points) return null; return new BoardView(b, before);
        }

        BoardView(JsonValue b, BoardView before)
        {
            who = S(b, "who"); turn = S(b, "turn"); at = S(b, "at"); press = S(b, "press"); think = S(b, "think"); over = S(b, "over"); took = S(b, "took"); black = S(b, "you") == "black"; Said = "";
            var c = b["check"]; check = c != null && c.Kind == JsonKind.Bool && c.Bool; var n = b["moves"]; moves = n != null && n.Kind == JsonKind.Number ? (int)n.Number : 0;
            var l = b["legal"]; if (l != null && l.IsArray) foreach (var m in l.Items) { int a, z; if (Read(m.AsString(), out a, out z)) legal.Add(a * Points + z); }
            int f, t; if (Read(S(b, "last"), out f, out t)) { from = f; to = t; }
            Held = -1; Cursor = before != null && before.black == black ? before.Cursor : black ? 85 : 4;
        }

        static bool Read(string m, out int from, out int to)
        {
            from = to = -1; if (m == null || m.Length != 4) return false; from = Point(m[0], m[1]); to = Point(m[2], m[3]); return from >= 0 && to >= 0;
        }
        static int Point(char file, char rank) { return file >= 'a' && file <= 'i' && rank >= '0' && rank <= '9' ? (rank - '0') * Files + (file - 'a') : -1; }
        public static string Name(int point) { return "" + (char)('a' + point % Files) + (char)('0' + point / Files); }

        // ---- Where things are on the screen

        public int Column(int point) { int f = point % Files; return black ? Files - 1 - f : f; }
        public int Row(int point) { int r = point / Files; return black ? Ranks - 1 - r : r; }
        public int PointAt(int column, int row)
        {
            if (column < 0 || column >= Files || row < 0 || row >= Ranks) return -1; return black ? (Ranks - 1 - row) * Files + (Files - 1 - column) : row * Files + column;
        }

        // ---- The pieces

        public static bool Red(char piece) { return piece >= 'A' && piece <= 'Z'; }
        public bool Mine(int point) { char p = at[point]; return p != '.' && Red(p) != black; }
        static string Kind(char piece)
        {
            switch (char.ToUpperInvariant(piece)) { case 'K': return "general"; case 'A': return "guard"; case 'B': return "elephant"; case 'N': return "horse"; case 'R': return "wagon"; case 'C': return "cannon"; case 'P': return "soldier"; default: return ""; }
        }
        /// <summary>How it goes, for whoever does not know the signs or the game.</summary>
        public static string How(char piece)
        {
            switch (char.ToUpperInvariant(piece))
            {
                case 'K': return "One point, straight, and never out of the palace.";
                case 'A': return "One point aslant, and never out of the palace.";
                case 'B': return "Two points aslant, if the one between is empty. It cannot cross the river.";
                case 'N': return "One point straight and then one aslant, if the first of them is empty.";
                case 'R': return "Straight, as far as it likes.";
                case 'C': return "Straight, as far as it likes. To take something it must jump over exactly one piece.";
                case 'P': return "One point ahead. Over the river, sideways as well.";
                default: return "";
            }
        }
        /// <summary>What is on a point, in plain words: "Your horse", "Their cannon", or "" for nothing.</summary>
        public string Words(int point) { char p = at[point]; return p == '.' ? "" : (Mine(point) ? "Your " : "Their ") + Kind(p); }

        public bool Moves(int point) { return Count(point) > 0; }
        int Count(int point) { int n = 0; for (int t = 0; t < Points; t++) if (legal.Contains(point * Points + t)) n++; return n; }
        /// <summary>Whether what is in the hand may go there.</summary>
        public bool Goes(int to) { return Held >= 0 && legal.Contains(Held * Points + to); }

        /// <summary>What was taken from each, in words: "a horse, 2 soldiers", or "nothing".</summary>
        public string Lost(bool mine)
        {
            var kinds = new List<string>(); var many = new List<int>();
            foreach (char p in took) { if (Red(p) == black == mine) continue; string k = Kind(p); int i = kinds.IndexOf(k); if (i < 0) { kinds.Add(k); many.Add(1); } else many[i]++; }
            if (kinds.Count == 0) return "nothing"; var s = new StringBuilder();
            for (int i = 0; i < kinds.Count; i++) { if (i > 0) s.Append(", "); s.Append(many[i] > 1 ? many[i] + " " + kinds[i] + "s" : (kinds[i] == "elephant" ? "an " : "a ") + kinds[i]); }
            return s.ToString();
        }

        // ---- The hand

        /// <summary>The cursor goes so many points right and up on the screen, and stops at the edge.</summary>
        public void Step(int right, int up)
        {
            int p = PointAt(Math.Max(0, Math.Min(Files - 1, Column(Cursor) + right)), Math.Max(0, Math.Min(Ranks - 1, Row(Cursor) + up))); if (p >= 0) Cursor = p;
        }
        public void Point(int point) { if (point >= 0 && point < Points) Cursor = point; }
        /// <summary>Puts down what is in the hand, where it was. False when there was nothing.</summary>
        public bool Drop() { Said = ""; if (Held < 0) return false; Held = -1; return true; }

        /// <summary>The use key, or a click, on the point of the cursor. The id to press when that was a move, or null.</summary>
        public string Use()
        {
            Said = ""; if (!Yours) return null; int p = Cursor;
            if (Goes(p)) { string id = press + Name(Held) + Name(p); Held = -1; return id; }
            if (p == Held) { Held = -1; return null; }
            if (Mine(p))
            {
                if (Moves(p)) { Held = p; return null; }
                Held = -1; Said = check ? "That does not help your general." : "It has nowhere to go just now."; return null;
            }
            if (Held >= 0) { Said = "It cannot go there. " + How(at[Held]); return null; }
            if (at[p] != '.') Said = "That one is theirs."; return null;
        }
    }
}
