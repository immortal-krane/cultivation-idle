// The signs on the pieces of the board, as strokes: the game's letters have no Chinese in them, and no font is shipped for fourteen
// signs. Each is drawn into a square of 100, from its top left corner down; a sign made of two halves has each half written once.
// Red and black write some of them differently, as they always have, so the two armies can be told apart by the signs as well.
using System;
using System.Collections.Generic;
using System.Globalization;

namespace AscendantDao.Game
{
    public static class BoardSigns
    {
        const string Man = "72,4 44,36 8,60;54,32 54,98";
        const string Scholar = "8,38 92,38;50,4 50,90;22,90 78,90";
        const string Cart = "14,14 86,14;22,28 78,28 78,66 22,66 22,28;22,47 78,47;6,82 94,82;50,2 50,98";
        const string Steed = "26,8 26,58;26,8 82,8;54,8 54,58;26,25 78,25;26,41 78,41;26,58 88,58 84,92 70,86;14,70 8,90;32,70 34,86;47,69 51,83;61,68 67,80";
        const string Tree = "6,30 94,30;50,4 50,98;48,32 10,76;52,32 92,74";
        const string Eye = "18,6 82,6 82,94 18,94 18,6;18,36 82,36;18,64 82,64";
        const string Fire = "22,30 12,52;80,24 64,46;50,6 48,48 10,94;50,52 90,92";
        const string Stone = "4,12 96,12;46,12 6,66;32,48 88,48 88,92 32,92 32,48";
        const string Wrap = "32,4 8,38;26,20 86,20 83,64 70,58;26,38 60,38 60,58 26,58;26,38 26,90 94,90 94,72";

        static readonly Dictionary<char, float[][]> all = new Dictionary<char, float[][]>
        {
            { 'K', Of("28,4 14,18;14,18 14,92;14,18 42,18 42,46 14,46;14,58 44,58 44,88 14,88;56,28 56,78;56,28 92,28 92,74 82,70;74,6 74,98") },
            { 'A', Of(Man, 2, 34, Scholar, 32, 98) }, { 'B', Of(Tree, 2, 52, Eye, 52, 98) }, { 'N', Of(Man, 0, 28, Steed, 24, 100) }, { 'R', Of(Man, 0, 28, Cart, 26, 100) }, { 'C', Of(Fire, 0, 42, Wrap, 38, 98) },
            { 'P', Of("72,4 22,16;24,14 24,58;24,34 84,34;62,34 62,58;4,58 96,58;34,68 12,94;64,68 88,94") },
            { 'k', Of("14,10 14,42;14,42 36,42;36,4 36,98;6,58 36,58;18,58 8,92;66,4 46,30;60,16 88,16 62,46;62,24 70,32;44,60 98,60;80,46 80,94 70,90;56,70 62,82") },
            { 'a', Of(Scholar) }, { 'n', Of(Steed) }, { 'r', Of(Cart) }, { 'c', Of(Stone, 2, 42, Wrap, 40, 98) },
            { 'b', Of("44,2 22,22;40,12 64,12 56,24;20,24 82,24 82,44 20,44 20,24;50,24 46,44;48,46 12,64;34,54 54,66 56,94 42,96;48,66 14,82;52,78 12,97;84,50 60,64;60,60 94,94") },
            { 'p', Of("50,2 50,16;12,18 88,18;34,22 12,50;30,34 44,50;68,22 50,50;64,34 86,50;4,66 96,66;50,54 50,98") },
        };

        /// <summary>The strokes of a piece's sign, by its letter: each a row of points x, y, x, y… Null for what is no piece.</summary>
        public static float[][] Strokes(char piece) { float[][] s; return all.TryGetValue(piece, out s) ? s : null; }

        static float[][] Of(string strokes) { return Of(strokes, 0, 100, null, 0, 0); }
        static float[][] Of(string one, float from, float until, string two, float from2, float until2)
        {
            var list = new List<float[]>(); Add(list, one, from, until); if (two != null) Add(list, two, from2, until2); return list.ToArray();
        }
        static void Add(List<float[]> list, string strokes, float from, float until)
        {
            foreach (var s in strokes.Split(';'))
            {
                var n = s.Split(' ', ','); var p = new float[n.Length];
                for (int i = 0; i < n.Length; i++) { p[i] = float.Parse(n[i], CultureInfo.InvariantCulture); if (i % 2 == 0) p[i] = from + p[i] * (until - from) / 100f; }
                list.Add(p);
            }
        }
    }
}
