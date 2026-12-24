// The ways of a town as one net, put together from the ways its people walk already: their rounds, and each one's way home. The
// world builder laid those clear of walls and props and set them on the ground, so whoever goes only by them goes
// through nothing. Where two ways pass close by each other they are joined; such a step was tried by nobody, and is marked, so
// that the client looks at the ground there before anybody takes it (Crowd.Day.cs), and cuts it if something stands in it.
//
// Pure: it is built on another thread, and tried without Unity (unity/Core.Tests/PeopleTests.cs).
using System;
using System.Collections.Generic;

namespace AscendantDao.Game
{
    public sealed class WayNet
    {
        /// <summary>Metres: points nearer than `Same` are one; ways that pass within `Joins` of each other, and no more than `Step` higher or lower, are joined.</summary>
        const float Same = 0.25f, Joins = 1.7f, Step = 0.35f, Cell = 2f; const int MostJoins = 4;
        const byte Sure = 0, Untried = 1, Cut_ = 2;

        float[] x = new float[1024], y = new float[1024], z = new float[1024]; int[] head = new int[1024], beside = new int[1024]; int nodes;
        int[] next = new int[4096], to = new int[4096]; byte[] kind = new byte[4096]; float[] len = new float[4096]; int links;
        readonly Dictionary<long, int> cells = new Dictionary<long, int>(); int last = -1;

        public int Nodes { get { return nodes; } }
        public int Links { get { return links / 2; } }
        public float X(int n) { return x[n]; } public float Y(int n) { return y[n]; } public float Z(int n) { return z[n]; }

        static long Key(int cx, int cz) { return ((long)cx << 32) ^ (uint)cz; }
        static int Of(float v) { return (int)Math.Floor(v / Cell); }

        /// <summary>The nearest point of the net within so many metres, on the same floor, or -1.</summary>
        public int Near(float px, float py, float pz, float within, float high = 1.2f)
        {
            int best = -1; float most = within * within; int r = (int)Math.Ceiling(within / Cell), cx = Of(px), cz = Of(pz);
            for (int i = -r; i <= r; i++) for (int j = -r; j <= r; j++)
                {
                    int n; if (!cells.TryGetValue(Key(cx + i, cz + j), out n)) continue;
                    for (; n >= 0; n = beside[n]) { float dx = x[n] - px, dz = z[n] - pz, d = dx * dx + dz * dz; if (d <= most && Math.Abs(y[n] - py) <= high) { most = d; best = n; } }
                }
            return best;
        }

        /// <summary>A new way begins.</summary>
        public void Begin() { last = -1; }
        /// <summary>The next point of it.</summary>
        public int Point(float px, float py, float pz)
        {
            int n = Near(px, py, pz, Same, Step);
            if (n < 0)
            {
                n = nodes++; if (n == x.Length) { int m = n * 2; Array.Resize(ref x, m); Array.Resize(ref y, m); Array.Resize(ref z, m); Array.Resize(ref head, m); Array.Resize(ref beside, m); }
                x[n] = px; y[n] = py; z[n] = pz; head[n] = -1; long key = Key(Of(px), Of(pz)); int first; beside[n] = cells.TryGetValue(key, out first) ? first : -1; cells[key] = n;
            }
            if (last >= 0 && last != n) Link(last, n, Sure); last = n; return n;
        }

        int Find(int a, int b) { for (int e = head[a]; e >= 0; e = next[e]) if (to[e] == b) return e; return -1; }
        void Link(int a, int b, byte how)
        {
            int e = Find(a, b); if (e >= 0) { if (how < kind[e]) { kind[e] = kind[e ^ 1] = how; } return; }
            if (links + 2 > next.Length) { int m = next.Length * 2; Array.Resize(ref next, m); Array.Resize(ref to, m); Array.Resize(ref kind, m); Array.Resize(ref len, m); }
            float dx = x[a] - x[b], dy = y[a] - y[b], dz = z[a] - z[b], d = (float)Math.Sqrt(dx * dx + dy * dy + dz * dz);
            for (int k = 0; k < 2; k++) { int f = k == 0 ? a : b; next[links] = head[f]; to[links] = k == 0 ? b : a; kind[links] = how; len[links] = d; head[f] = links++; }
        }

        /// <summary>When every way is in: joins those that pass each other.</summary>
        public void Join()
        {
            for (int a = 0; a < nodes; a++)
            {
                int got = 0, cx = Of(x[a]), cz = Of(z[a]);
                for (int i = -1; i <= 1 && got < MostJoins; i++) for (int j = -1; j <= 1 && got < MostJoins; j++)
                    {
                        int b; if (!cells.TryGetValue(Key(cx + i, cz + j), out b)) continue;
                        for (; b >= 0 && got < MostJoins; b = beside[b])
                        {
                            if (b <= a || Math.Abs(y[a] - y[b]) > Step) continue; float dx = x[a] - x[b], dz = z[a] - z[b]; if (dx * dx + dz * dz > Joins * Joins || Find(a, b) >= 0) continue; Link(a, b, Untried); got++;
                        }
                    }
            }
        }

        /// <summary>Nobody has walked straight from the one to the other yet.</summary>
        public bool Asks(int a, int b) { int e = Find(a, b); return e < 0 || kind[e] != Sure; }
        /// <summary>It was looked at, and is clear.</summary>
        public void Trust(int a, int b) { int e = Find(a, b); if (e >= 0) kind[e] = kind[e ^ 1] = Sure; }
        /// <summary>Something stands there: nobody goes that way again.</summary>
        public void Cut(int a, int b) { int e = Find(a, b); if (e >= 0) kind[e] = kind[e ^ 1] = Cut_; }

        float[] gone = new float[0], rank = new float[0]; int[] came = new int[0], stamp = new int[0], heap = new int[0]; int stamped, held;

        /// <summary>The points of the shortest way from one to another, both ends with it, or false: there is none, or none within `most` points looked at. A step nobody tried counts for half as much again.</summary>
        public bool Route(int from, int goal, List<int> into, int most = 2500)
        {
            into.Clear(); if (from < 0 || goal < 0 || from >= nodes || goal >= nodes) return false;
            if (gone.Length < nodes) { int m = x.Length; gone = new float[m]; came = new int[m]; stamp = new int[m]; stamped = 0; } // once, when the net is new
            if (heap.Length < 1024) { heap = new int[1024]; rank = new float[1024]; }
            stamped += 2; held = 0; gone[from] = 0f; came[from] = -1; stamp[from] = stamped; Push(from, Off(from, goal)); int looked = 0;
            while (held > 0)
            {
                int a = Pop(); if (a == goal) { for (int n = goal; n >= 0; n = came[n]) into.Add(n); into.Reverse(); return true; }
                if (stamp[a] == stamped + 1) continue; stamp[a] = stamped + 1; if (++looked > most) return false;
                for (int e = head[a]; e >= 0; e = next[e])
                {
                    if (kind[e] == Cut_) continue; int b = to[e]; if (stamp[b] == stamped + 1) continue; float g = gone[a] + (kind[e] == Sure ? len[e] : len[e] * 1.5f + 0.4f);
                    if (stamp[b] == stamped && g >= gone[b]) continue; gone[b] = g; came[b] = a; stamp[b] = stamped; Push(b, g + Off(b, goal));
                }
            }
            return false;
        }

        float Off(int a, int b) { float dx = x[a] - x[b], dz = z[a] - z[b]; return (float)Math.Sqrt(dx * dx + dz * dz); }
        void Push(int n, float r)
        {
            if (held == heap.Length) { Array.Resize(ref heap, held * 2); Array.Resize(ref rank, held * 2); }
            int i = held++; while (i > 0) { int up = (i - 1) / 2; if (rank[up] <= r) break; heap[i] = heap[up]; rank[i] = rank[up]; i = up; } heap[i] = n; rank[i] = r;
        }
        int Pop()
        {
            int top = heap[0], n = heap[--held]; float r = rank[held]; int i = 0;
            while (true) { int k = i * 2 + 1; if (k >= held) break; if (k + 1 < held && rank[k + 1] < rank[k]) k++; if (rank[k] >= r) break; heap[i] = heap[k]; rank[i] = rank[k]; i = k; }
            if (held > 0) { heap[i] = n; rank[i] = r; } return top;
        }
    }
}
