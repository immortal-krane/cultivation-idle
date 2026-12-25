// The board itself, seen from above, as one drawing: the lines, the river and the two palaces, the round pieces with their signs
// (BoardSigns.cs), and the marks of a game: where a piece may go, the move made last, the general in check, the cursor. Nothing here is told by
// colour alone. Red has two thin rings on a pale piece, black one broad ring on a darker one; a piece that may be taken gets four corners
// round it, an empty point that may be gone to a dot; the last move has a short line at each corner; check is a second, jagged ring.
using System;
using UnityEngine;
using UnityEngine.UI;

namespace AscendantDao.Game
{
    [RequireComponent(typeof(CanvasRenderer))]
    public sealed class BoardInk : MaskableGraphic
    {
        static readonly Color Pale = new Color(0.945f, 0.885f, 0.755f), Dark = new Color(0.735f, 0.655f, 0.525f), Wood = new Color(0.855f, 0.770f, 0.610f);
        const int Round = 40; static readonly Vector2[] circle = Circle();
        static Vector2[] Circle() { var c = new Vector2[Round + 1]; for (int i = 0; i <= Round; i++) c[i] = new Vector2(Mathf.Cos(i * 2f * Mathf.PI / Round), Mathf.Sin(i * 2f * Mathf.PI / Round)); return c; }

        BoardView view; float gap; bool cursor;
        /// <summary>How far the piece that moved last has come, 0 to 1.</summary>
        float come = 1f; VertexHelper vh;

        /// <summary>`gap`: from one line to the next, in the canvas's units. `cursor`: it is shown, for the keys are on the board.</summary>
        public void Show(BoardView view, float gap, bool cursor) { this.view = view; this.gap = gap; this.cursor = cursor; SetVerticesDirty(); }
        public void Slide(float come) { if (come == this.come) return; this.come = come; SetVerticesDirty(); }

        Vector2 At(int column, int row) { return new Vector2((column - 4f) * gap, (row - 4.5f) * gap); }
        Vector2 At(int point) { return At(view.Column(point), view.Row(point)); }
        /// <summary>The point under a place on the drawing, or -1.</summary>
        public int PointAt(Vector2 at) { return view == null ? -1 : view.PointAt(Mathf.RoundToInt(at.x / gap + 4f), Mathf.RoundToInt(at.y / gap + 4.5f)); }

        protected override void OnPopulateMesh(VertexHelper vh)
        {
            vh.Clear(); if (view == null || gap <= 0f) return; this.vh = vh; float thin = Mathf.Max(1.5f, gap * 0.022f), r = gap * 0.445f; var ink = Paper.Ink;
            Box(new Vector2(-4.62f, -5.12f) * gap, new Vector2(4.62f, 5.12f) * gap, Wood);
            // Two rules round it all, then the lines. Those that go up stop at the river, but for the two at the edge.
            Frame(4.18f * gap, 4.68f * gap, thin * 2.2f, ink);
            for (int i = 0; i < 10; i++) Bar(At(0, i), At(8, i), thin, ink);
            for (int f = 0; f < 9; f++) if (f == 0 || f == 8) Bar(At(f, 0), At(f, 9), thin, ink); else { Bar(At(f, 0), At(f, 4), thin, ink); Bar(At(f, 5), At(f, 9), thin, ink); }
            for (int k = 0; k < 2; k++) { int y = k * 7; Bar(At(3, y), At(5, y + 2), thin, ink); Bar(At(5, y), At(3, y + 2), thin, ink); }
            // Three slow lines of water in the river.
            for (int w = 0; w < 3; w++) for (int i = 0; i < 24; i++) { float x0 = -2.6f + i * 0.217f, x1 = x0 + 0.217f, y = (w - 1) * 0.17f; Bar(new Vector2(x0, y + 0.05f * Mathf.Sin(x0 * 5f + w)) * gap, new Vector2(x1, y + 0.05f * Mathf.Sin(x1 * 5f + w)) * gap, thin * 0.8f, Paper.Faded); }
            if (view.to >= 0) { Corners(At(view.from), r * 0.62f, r * 0.30f, thin * 2f, Paper.Jade); Corners(At(view.to), r * 1.12f, r * 0.34f, thin * 2f, Paper.Jade); }
            int general = view.check ? view.at.IndexOf((view.Yours || view.over == "lost") != view.black ? 'K' : 'k') : -1;
            for (int p = 0; p < BoardView.Points; p++)
            {
                char c = view.at[p]; if (c == '.' || p == view.to && come < 1f) continue; Piece(At(p) + (p == view.Held ? new Vector2(0, gap * 0.09f) : Vector2.zero), c, r, p == view.Held);
                if (p == general) for (int i = 0; i < Round; i++) { float a = i % 2 == 0 ? 1.06f : 1.2f, b = i % 2 == 0 ? 1.2f : 1.06f; Bar(At(p) + circle[i] * r * a, At(p) + circle[i + 1] * r * b, thin * 1.6f, Paper.Cinnabar); }
            }
            if (view.to >= 0 && come < 1f && view.at[view.to] != '.') Piece(Vector2.Lerp(At(view.from), At(view.to), Mathf.SmoothStep(0f, 1f, come)), view.at[view.to], r, true);
            if (view.Held >= 0) for (int p = 0; p < BoardView.Points; p++) if (view.Goes(p)) { if (view.at[p] == '.') { Disc(At(p), r * 0.30f, Paper.Sheet); Disc(At(p), r * 0.23f, Paper.Jade); } else Brackets(At(p), r * 1.1f, thin * 2.4f, Paper.Cinnabar); }
            if (cursor) { Frame4(At(view.Cursor), r * 1.13f, thin * 3.4f, Paper.Sheet); Frame4(At(view.Cursor), r * 1.13f, thin * 1.8f, ink); }
            this.vh = null;
        }

        void Piece(Vector2 at, char c, float r, bool up)
        {
            bool red = BoardView.Red(c); var ink = red ? Paper.Cinnabar : Paper.Ink; Disc(at + new Vector2(r * 0.05f, -r * (up ? 0.20f : 0.09f)), r * 1.02f, new Color(0.10f, 0.07f, 0.05f, up ? 0.30f : 0.42f));
            Disc(at, r, red ? Pale : Dark); if (red) { Ring(at, r * 0.955f, r * 0.045f, ink); Ring(at, r * 0.82f, r * 0.045f, ink); } else Ring(at, r * 0.89f, r * 0.15f, ink);
            var strokes = BoardSigns.Strokes(c); if (strokes == null) return; float size = r * 1.08f, wide = r * 0.088f;
            foreach (var s in strokes)
            {
                var before = Sign(at, s, 0, size); Dot(before, wide * 0.5f, ink);
                for (int i = 2; i + 1 < s.Length; i += 2) { var next = Sign(at, s, i, size); Bar(before, next, wide, ink); Dot(next, wide * 0.5f, ink); before = next; }
            }
        }
        static Vector2 Sign(Vector2 at, float[] s, int i, float size) { return at + new Vector2(s[i] / 100f - 0.5f, 0.5f - s[i + 1] / 100f) * size; }

        // ---- What it is all drawn with

        void Corner(Vector2 at, Color c) { var v = UIVertex.simpleVert; v.position = at; v.color = c * color; vh.AddVert(v); }
        void Quad(Vector2 a, Vector2 b, Vector2 c, Vector2 d, Color ink) { int n = vh.currentVertCount; Corner(a, ink); Corner(b, ink); Corner(c, ink); Corner(d, ink); vh.AddTriangle(n, n + 1, n + 2); vh.AddTriangle(n, n + 2, n + 3); }
        void Box(Vector2 low, Vector2 high, Color c) { Quad(low, new Vector2(low.x, high.y), high, new Vector2(high.x, low.y), c); }
        void Bar(Vector2 a, Vector2 b, float wide, Color c) { var d = b - a; if (d.sqrMagnitude < 0.0001f) return; d = d.normalized * wide * 0.5f; var n = new Vector2(-d.y, d.x); Quad(a - n, a + n, b + n, b - n, c); }
        void Disc(Vector2 at, float r, Color c) { Fan(at, r, c, 1); }
        void Dot(Vector2 at, float r, Color c) { Fan(at, r, c, 5); }
        void Fan(Vector2 at, float r, Color c, int every)
        {
            int n = vh.currentVertCount, k = 0; Corner(at, c); for (int i = 0; i <= Round; i += every, k++) Corner(at + circle[i] * r, c); for (int i = 1; i < k; i++) vh.AddTriangle(n, n + i + 1, n + i);
        }
        void Ring(Vector2 at, float r, float wide, Color c)
        {
            int n = vh.currentVertCount; for (int i = 0; i <= Round; i++) { Corner(at + circle[i] * (r - wide * 0.5f), c); Corner(at + circle[i] * (r + wide * 0.5f), c); }
            for (int i = 0; i < Round; i++) { int a = n + i * 2; vh.AddTriangle(a, a + 1, a + 3); vh.AddTriangle(a, a + 3, a + 2); }
        }
        void Frame(float x, float y, float wide, Color c) { Bar(new Vector2(-x, -y), new Vector2(x, -y), wide, c); Bar(new Vector2(-x, y), new Vector2(x, y), wide, c); Bar(new Vector2(-x, -y), new Vector2(-x, y), wide, c); Bar(new Vector2(x, -y), new Vector2(x, y), wide, c); }
        void Frame4(Vector2 at, float r, float wide, Color c)
        {
            float e = r + wide * 0.5f; Bar(at + new Vector2(-e, -r), at + new Vector2(e, -r), wide, c); Bar(at + new Vector2(-e, r), at + new Vector2(e, r), wide, c); Bar(at + new Vector2(-r, -e), at + new Vector2(-r, e), wide, c); Bar(at + new Vector2(r, -e), at + new Vector2(r, e), wide, c);
        }
        /// <summary>A short line across each of the four corners: the last move.</summary>
        void Corners(Vector2 at, float r, float half, float wide, Color c)
        {
            for (int i = 0; i < 4; i++) { var d = new Vector2(i < 2 ? 1 : -1, i % 2 == 0 ? 1 : -1).normalized; var n = new Vector2(-d.y, d.x); Bar(at + d * r - n * half, at + d * r + n * half, wide, c); }
        }
        /// <summary>Four corners of a square: what can be taken.</summary>
        void Brackets(Vector2 at, float r, float wide, Color c)
        {
            for (int i = 0; i < 4; i++) { float x = i < 2 ? 1 : -1, y = i % 2 == 0 ? 1 : -1; var k = at + new Vector2(x, y) * r; Bar(k, k - new Vector2(x * r * 0.5f, 0), wide, c); Bar(k + new Vector2(0, y * wide * 0.5f), k - new Vector2(0, y * r * 0.5f), wide, c); }
        }
    }
}
