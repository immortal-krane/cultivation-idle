// The people's walks set right against the finished world. They are planned from the layout, which knows a house by
// its footprint and the ground by its one-metre samples; here every tile is open, so each walk can be tried with real
// colliders: feet on what is really underfoot, and round whatever still stands in the way (a gate's foot, a bridge's
// rail, a step). Also the quick look-ups by place the ways home need (FoothillsWays.cs).
using System.Collections.Generic;
using AscendantDao.Game;
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;

namespace AscendantDao.EditorTools
{
    public static partial class FoothillsBuilder
    {
        // ------------------------------------------------------------------ what stands near a spot

        /// <summary>Things kept by the 8 m squares they reach into, so a question about one spot asks only those near it.</summary>
        sealed class Squares<T>
        {
            readonly Dictionary<int, List<T>> by = new Dictionary<int, List<T>>(); static readonly List<T> none = new List<T>();
            static int Key(int x, int z) { return (z + 1000) * 4000 + x + 1000; }
            public void Add(T t, Vector2 c, float r)
            {
                for (int x = Mathf.FloorToInt((c.x - r) / 8f); x <= Mathf.FloorToInt((c.x + r) / 8f); x++)
                    for (int z = Mathf.FloorToInt((c.y - r) / 8f); z <= Mathf.FloorToInt((c.y + r) / 8f); z++) { List<T> l; if (!by.TryGetValue(Key(x, z), out l)) by[Key(x, z)] = l = new List<T>(); l.Add(t); }
            }
            public List<T> At(Vector2 p) { List<T> l; return by.TryGetValue(Key(Mathf.FloorToInt(p.x / 8f), Mathf.FloorToInt(p.y / 8f)), out l) ? l : none; }
        }

        static Squares<Foot> feetBy, wallsBy, fencesBy; static Squares<KitPick> picksBy; static Squares<Vector2> standingBy;
        static Squares<Plant> plantsBy; static Squares<DressPick> dressBy;

        static void ForgetSquares() { picksBy = null; standingBy = null; }

        /// <summary>Sorts everything that stands still by place (once; People clears it for the next build). Good for distances up to about a metre.</summary>
        static void MakeSquares()
        {
            if (picksBy != null) return;
            feetBy = new Squares<Foot>(); wallsBy = new Squares<Foot>(); fencesBy = new Squares<Foot>(); picksBy = new Squares<KitPick>(); plantsBy = new Squares<Plant>(); dressBy = new Squares<DressPick>();
            foreach (var f in feet) feetBy.Add(f, f.c, (f.w + f.d) * 0.5f + 1.5f);
            foreach (var f in walls) wallsBy.Add(f, f.c, (f.w + f.d) * 0.5f + 1.5f);
            foreach (var f in fences) fencesBy.Add(f, f.c, (f.w + f.d) * 0.5f + 1.5f);
            foreach (var k in kitPicks) { float hw, hd, walk; PickSize(k, out hw, out hd, out walk); picksBy.Add(k, k.f.c, Mathf.Abs(hw) + Mathf.Abs(hd) + walk + 1.5f); }
            foreach (var g in plants) plantsBy.Add(g, new Vector2(g.at.x, g.at.z), 2f);
            foreach (var d in dress) dressBy.Add(d, new Vector2(d.at.x, d.at.z), 4f);
        }

        /// <summary>ByBuilding, asking only what is near.</summary>
        static bool NearBuilding(Vector2 p, float r)
        {
            MakeSquares();
            foreach (var f in feetBy.At(p)) if (InFoot(f, p, r)) return true;
            foreach (var f in fencesBy.At(p)) if (InFoot(f, p, r)) return true;
            foreach (var k in picksBy.At(p))
            {
                if (Through(k.f, p, r)) continue;
                float hw, hd, walk; PickSize(k, out hw, out hd, out walk); var l = PickLocal(k, p);
                if (Mathf.Abs(l.x) < hw + r && l.y > -hd - r && l.y < hd + walk + r) return true;
            }
            return false;
        }

        static bool NearWall(Vector2 p, float r) { MakeSquares(); foreach (var f in wallsBy.At(p)) if (InFoot(f, p, r) && !Through(f, p, r)) return true; return false; }

        /// <summary>Blocked, asking only what is near.</summary>
        static bool NearBlocked(Vector2 p, float r)
        {
            if (NearBuilding(p, r) || NearWall(p, r) || ByRail(p, r)) return true;
            foreach (var d in dressBy.At(p)) if ((new Vector2(d.at.x, d.at.z) - p).sqrMagnitude < (r + 0.9f) * (r + 0.9f)) return true;
            return false;
        }

        /// <summary>ByPlant, asking only what is near.</summary>
        static bool NearPlant(Vector2 p, float r)
        {
            MakeSquares();
            foreach (var g in plantsBy.At(p))
            {
                float room = r + (g.model.StartsWith("trees/") ? (g.height > 3f ? 0.45f : 0.9f) : 0.5f);
                if ((new Vector2(g.at.x, g.at.z) - p).sqrMagnitude < room * room) return true;
            }
            return false;
        }

        /// <summary>ByPerson, once everybody has their place.</summary>
        static bool NearPerson(Vector2 p, float r)
        {
            if (standingBy == null) { standingBy = new Squares<Vector2>(); foreach (var s in standing) standingBy.Add(s, s, 1f); }
            foreach (var s in standingBy.At(p)) if ((s - p).sqrMagnitude < r * r) return true;
            return false;
        }

        // ------------------------------------------------------------------ the walks, on the real ground

        const float Waist = 0.2f; // as wide as a walk is tried; the checks use 0.12

        static int lifted, steered; static List<string> unsettled;

        /// <summary>Opens the finished tiles beside the main scene and sets right every walk in it.</summary>
        static void SetFeet(Crowd crowd)
        {
            var t0 = System.DateTime.Now; lifted = steered = 0; unsettled = new List<string>(); var open = new List<UnityEngine.SceneManagement.Scene>();
            for (int b = B0; b <= B1; b++) for (int a = A0; a <= A1; a++) if (Owns(a, b)) open.Add(EditorSceneManager.OpenScene(TileScene(a, b), OpenSceneMode.Additive));
            MakeSquares(); Physics.SyncTransforms(); double opened = (System.DateTime.Now - t0).TotalSeconds;
            var lost = new List<int>();
            for (int i = 0; i < crowd.people.Length; i++)
            {
                var p = crowd.people[i];
                if (p.path.Length > 1) p.path = SetRight(SetRight(p.path, true, i), true, i); // twice: a point raised on to a step may be beside its rail
                else if (p.path.Length == 1 && p.act != Crowd.Act.Sit && p.act != Crowd.Act.Meditate) { float y; if (Under(p.path[0], out y) && p.path[0].y - y > 0.25f) { p.path[0].y = y + 0.02f; if (p.home.Length > 0) p.home[0].y = p.path[0].y; lifted++; } }
                if (p.home.Length > 4)
                {
                    if (p.path.Length > 1) p.home[0] = p.path[0]; // they set off from where their round now starts
                    p.home = SetRight(p.home, false, i); int bad = unsettled.Count; p.home = SetRight(p.home, false, i);
                    if (unsettled.Count > bad && p.path.Length > 1 && (p.act == Crowd.Act.Walk || p.act == Crowd.Act.Stroll)) lost.Add(i);
                }
                crowd.people[i] = p;
            }
            // A stroller whose way home cannot be walked after all shares the round and the house of the next one who can.
            foreach (int i in lost)
                for (int j = i + 1; j < crowd.people.Length; j++)
                {
                    var o = crowd.people[j]; if (o.act != crowd.people[i].act || o.home.Length < 5 || lost.Contains(j)) continue;
                    var p = crowd.people[i]; p.path = (Vector3[])o.path.Clone(); p.home = (Vector3[])o.home.Clone(); p.phase = Mathf.Repeat(o.phase + 0.5f, 1f); crowd.people[i] = p; break;
                }
            EditorUtility.SetDirty(crowd);
            foreach (var s in open) EditorSceneManager.CloseScene(s, true);
            report.Add("  walks set right on the finished ground: " + lifted + " points raised or lowered, " + steered + " moved round something, " + unsettled.Count + " with no way round, " + lost.Count + " given another round" + (unsettled.Count > 0 ? " (" + string.Join("; ", unsettled.GetRange(0, Mathf.Min(6, unsettled.Count)).ToArray()) + ")" : "")
                + "; " + opened.ToString("0") + " s to open the tiles, " + (System.DateTime.Now - t0).TotalSeconds.ToString("0") + " s in all");
        }

        /// <summary>A closed round, or a way home: that one's first point is at work and its last four go in at the door, and they stay as they are.</summary>
        static Vector3[] SetRight(Vector3[] way, bool closed, int who)
        {
            var o = new List<Vector3>(way); int first = closed ? 0 : 1, end = closed ? 0 : 4;
            for (int i = first; i < o.Count - end; i++) o[i] = Footing(o[i]);
            // Round what is in the way: from the last clear point before it to the first clear one after it that can be reached.
            Vector3 at;
            if (closed) { if (VillageCheck.Touch(o[0], Waist) != null && Aside(o[0], o[o.Count - 1], o[1], out at)) { o[0] = at; steered++; } }
            else if (VillageCheck.Touch(o[1], Waist) != null)
            {
                if (VillageCheck.Touch(o[0], Waist) != null) { if (Aside(o[0], o[0], o[2], out at)) { o.Insert(1, at); steered++; } } // out from behind their counter first
                else if (Aside(o[1], o[0], o[2], out at)) { o[1] = at; steered++; } // a house's stone foot stands 0.35 m out from the wall the way was planned by: their first step off it, for nothing below moves that one
            }
            int stuck = 0;
            for (int i = first; i < o.Count - end; i++)
            {
                if (!Snag(o[i], o[(i + 1) % o.Count], out at)) continue;
                int from = i; while (from > first && VillageCheck.Touch(o[from], Waist) != null) from--;
                List<Vector3> round = null; int to = i + 1, last = closed ? o.Count : o.Count - end;
                for (int look = 0; look < 2 && round == null; look++) // clear of the goods and posts too, which mostly have nothing to walk into; past them only where there is no other way
                {
                    to = i + 1;
                    for (int tried = 0; to <= last && to < i + 60 && tried < 8; to++)
                    {
                        if (VillageCheck.Touch(o[to % o.Count], Waist) != null) continue;
                        tried++; round = Round(o[from], o[to % o.Count], look == 0); if (round != null) break;
                    }
                }
                if (round == null) { if (stuck++ == 0) unsettled.Add("person " + who + (closed ? "" : " going home") + " at " + (-at.x).ToString("0") + " E " + (-at.z).ToString("0") + " N"); continue; }
                steered++; o.RemoveRange(from + 1, to - from - 1); o.InsertRange(from + 1, round); i = from + round.Count;
            }
            // And more points where the ground between two is not the straight line.
            for (int i = first; i < o.Count - end; i++)
                for (int guard = 0; guard < 24; guard++)
                {
                    Vector3 a = o[i], b = o[(i + 1) % o.Count]; float len = new Vector2(b.x - a.x, b.z - a.z).magnitude, worst = 0.12f; if (len < 0.25f) break; // along the ground, so a sheer step cannot be cut up for ever
                    var on = a; int n = Mathf.CeilToInt(len / 0.1f);
                    for (int s = 1; s < n; s++) { var q = Vector3.Lerp(a, b, s / (float)n); float y; if (s * len / n < 0.1f || len - s * len / n < 0.1f || !Under(q, out y)) continue; if (Mathf.Abs(y - q.y) > worst) { worst = Mathf.Abs(y - q.y); on = new Vector3(q.x, y + 0.02f, q.z); } }
                    if (worst <= 0.12f) break;
                    o.Insert(i + 1, on); lifted++;
                }
            return o.ToArray();
        }

        static Vector3 Footing(Vector3 p) { float y; if (!Under(p, out y) || Mathf.Abs(p.y - y) < 0.08f) return p; lifted++; return new Vector3(p.x, y + 0.02f, p.z); }

        /// <summary>The standing nearest to `p`'s height there, within a metre.</summary>
        static bool Under(Vector3 p, out float y)
        {
            if (!VillageCheck.GroundAt(p, out y) || Mathf.Abs(y - p.y) >= 1f) return false;
            // Ground just under a deck or a step is not where anybody stands: up on top of that.
            for (int k = 0; k < 3; k++) { float up; if (!VillageCheck.GroundAt(new Vector3(p.x, y + 0.65f, p.z), out up) || up < y + 0.03f || up > y + 0.65f) break; y = up; }
            return true;
        }

        /// <summary>Something to walk into between two points, or a step nobody would take in their stride.</summary>
        static bool Snag(Vector3 a, Vector3 b, out Vector3 at)
        {
            if (FirstTouch(a, b, out at)) return true;
            int n = Mathf.Max(1, Mathf.CeilToInt(Vector3.Distance(a, b) / 0.15f)); float y, was = float.NaN;
            for (int s = 0; s <= n; s++) { at = Vector3.Lerp(a, b, s / (float)n); if (!Under(at, out y)) { was = float.NaN; continue; } if (Mathf.Abs(y - was) > 0.45f) return true; was = y; }
            return false;
        }

        static bool FirstTouch(Vector3 a, Vector3 b, out Vector3 at)
        {
            int n = Mathf.Max(1, Mathf.CeilToInt(Vector3.Distance(a, b) / 0.15f));
            for (int s = 0; s < n; s++) { at = Vector3.Lerp(a, b, s / (float)n); if (VillageCheck.Touch(at, Waist) != null) return true; }
            at = b; return false;
        }

        /// <summary>A short way from `a` to `b` on the real ground, round what stands there, as the points between them; null when there is none.</summary>
        static List<Vector3> Round(Vector3 a, Vector3 b, bool goods)
        {
            const float cell = 0.3f; float reach = new Vector2(b.x - a.x, b.z - a.z).magnitude + 10f;
            var cost = new Dictionary<Vector2Int, float>(); var came = new Dictionary<Vector2Int, Vector2Int>(); var spot = new Dictionary<Vector2Int, Vector3>(); var shut = new HashSet<Vector2Int>(); var done = new HashSet<Vector2Int>();
            var open = new SortedSet<System.ValueTuple<float, int, int>>(); var start = Vector2Int.zero; cost[start] = 0; spot[start] = a; open.Add(System.ValueTuple.Create(0f, 0, 0));
            while (open.Count > 0 && done.Count < 9000)
            {
                var top = open.Min; open.Remove(top); var c = new Vector2Int(top.Item2, top.Item3); if (!done.Add(c)) continue; var p = spot[c];
                if ((p - b).magnitude < 0.6f && Clear(p, b, goods))
                {
                    var way = new List<Vector3> { b }; for (var k = c; k != start; k = came[k]) way.Add(spot[k]); way.Add(a); way.Reverse();
                    // Straight wherever it can be.
                    var o = new List<Vector3>(); int from = 0;
                    while (from < way.Count - 1) { int to = Mathf.Min(way.Count - 1, from + 25); while (to > from + 1 && !Clear(way[from], way[to], goods)) to--; if (to < way.Count - 1) o.Add(way[to]); from = to; }
                    return o;
                }
                for (int x = -1; x <= 1; x++) for (int z = -1; z <= 1; z++)
                {
                    var n = new Vector2Int(c.x + x, c.y + z); if ((x == 0 && z == 0) || done.Contains(n) || shut.Contains(n)) continue;
                    Vector3 q; if (!spot.TryGetValue(n, out q))
                    {
                        q = new Vector3(a.x + n.x * cell, p.y, a.z + n.y * cell); float y;
                        if (new Vector2(q.x - a.x, q.z - a.z).magnitude > reach || !Under(q, out y)) { shut.Add(n); continue; }
                        if (Mathf.Abs(y + 0.02f - p.y) > 0.4f) continue; // too high a step from here, perhaps not from the next
                        q.y = y + 0.02f; if (VillageCheck.Touch(q, Waist + 0.04f) != null || goods && ByGoods(q)) { shut.Add(n); continue; }
                        spot[n] = q;
                    }
                    else if (Mathf.Abs(q.y - p.y) > 0.4f) continue;
                    float g = cost[c] + Vector3.Distance(p, q), had; if (cost.TryGetValue(n, out had) && had <= g) continue;
                    cost[n] = g; came[n] = c; open.Add(System.ValueTuple.Create(g + Vector3.Distance(q, b), n.x, n.y));
                }
            }
            return null;
        }

        /// <summary>Within a body's width of something standing in the street, as StepRound counts it.</summary>
        static bool ByGoods(Vector3 p) { return ByDress(new Vector2(p.x, p.z), 0.27f); }

        /// <summary>Nothing to walk into (nor to brush, with `goods`) and no step too high on the straight line between two points.</summary>
        static bool Clear(Vector3 a, Vector3 b, bool goods)
        {
            int n = Mathf.Max(1, Mathf.CeilToInt(Vector3.Distance(a, b) / 0.15f)); float was = a.y;
            for (int s = 1; s <= n; s++)
            {
                var q = Vector3.Lerp(a, b, s / (float)n); float y; q.y = was; if (!Under(q, out y) || Mathf.Abs(y + 0.02f - was) > 0.4f) return false;
                was = q.y = y + 0.02f; if (VillageCheck.Touch(q, Waist) != null || goods && ByGoods(q)) return false;
            }
            return Mathf.Abs(was - b.y) < 0.4f;
        }

        /// <summary>The handiest free spot beside `at` to go by on the way from `a` to `b`.</summary>
        static bool Aside(Vector3 at, Vector3 a, Vector3 b, out Vector3 to)
        {
            to = at; float best = float.MaxValue; Vector3 hit;
            for (float r = 0.1f; r < 2.4f && r < best; r += r < 1f ? 0.1f : 0.2f)
                for (int k = 0; k < 24; k++)
                {
                    float w = k * Mathf.PI / 12f, y; var q = at + new Vector3(Mathf.Cos(w), 0, Mathf.Sin(w)) * r;
                    if (!Under(q, out y) || Mathf.Abs(y - at.y) > 0.5f) continue;
                    q.y = y + 0.02f; if (VillageCheck.Touch(q, Waist + 0.06f) != null) continue;
                    float c = r + 0.3f * (Vector3.Distance(a, q) + Vector3.Distance(q, b) - Vector3.Distance(a, b)) + (FirstTouch(a, q, out hit) ? 2f : 0f) + (FirstTouch(q, b, out hit) ? 1f : 0f) + (ByGoods(q) ? 1.5f : 0f);
                    if (c < best) { best = c; to = q; }
                }
            return best < float.MaxValue;
        }
    }
}
