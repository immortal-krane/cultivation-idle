using System.Collections.Generic;
using UnityEngine;
using AscendantDao.Crossplay;

namespace AscendantDao.EditorTools
{
    /// <summary>
    /// The lanes to the new places, laid last. Houses are dealt along every road that touches a town, from one row of dice:
    /// one lane more through a village and each of its houses stood elsewhere, and so did those of every village after it.
    /// So today's roads, houses, farms and fields are laid first, as they always were, and the new lanes then go round them.
    /// </summary>
    public static partial class FoothillsBuilder
    {
        static HashSet<string> OfNew(string what)
        {
            var ids = new HashSet<string>(); if (!HasSpots) return ids;
            foreach (var p in land.plan[Joined].Items) if (p["entries"] != null && p["entries"][what] != null) foreach (var j in p["entries"][what].Items) if (j["id"] != null) ids.Add(j["id"].AsString());
            return ids;
        }
        static HashSet<string> NewLanes() { return OfNew("roads"); }
        static HashSet<string> NewSites() { return OfNew("sites"); }

        // What the new places' levelled ground added or took, on the shaping grid (FoothillsGround.cs). A road looks for the easiest way over the
        // ground: with a new place's shelf beside it the mining road ran another way, and a farm, its barn and a store went with it.
        static float[] newGround; static int newGroundWide; static bool asToday;
        static float NewGround(Vector2 p)
        {
            if (newGround == null) return 0f; int gh = newGround.Length / newGroundWide; float fx = Mathf.Clamp((p.x - X0) / G, 0f, newGroundWide - 1.001f), fz = Mathf.Clamp((p.y - Z0) / G, 0f, gh - 1.001f);
            int i = (int)fx, j = (int)fz, k = j * newGroundWide + i; float u = fx - i, v = fz - j;
            return Mathf.Lerp(Mathf.Lerp(newGround[k], newGround[k + 1], u), Mathf.Lerp(newGround[k + newGroundWide], newGround[k + newGroundWide + 1], u), v);
        }

        /// <summary>After today's lone places and their footpaths too: a lane laid before them bent the path that ends where it begins, and one came to stand against a seat stone.</summary>
        static System.Action lanesDue;
        static void LanesNow() { var due = lanesDue; lanesDue = null; if (due != null) due(); }

        static void LayNewLanes(JsonValue plan, HashSet<string> late)
        {
            if (late.Count == 0) return; int laid = 0, over = 0; float length = 0f;
            report.Add("Lanes to the new places, round the houses that stand:");
            foreach (var rj in plan["list"].Items)
            {
                if (!late.Contains(rj["id"].AsString())) continue; var k = plan["kinds"][rj["kind"].AsString()];
                var r = new Road { id = rj["id"].AsString(), name = rj["name"].AsString(), kind = rj["kind"].AsString(), width = Num(k, "width", 4), grade = Num(k, "grade", 0.125f) };
                var wp = new List<Vector2>(); foreach (var p in rj["points"].Items) wp.Add(U(EN(p))); bool straight = rj["straight"] != null && rj["straight"].Bool;
                stillLevel = float.NaN; Shun(); // yards, fields and houses, those of the lanes before this one too
                foreach (var p in wp) for (int dx = -4; dx <= 4; dx++) for (int dz = -4; dz <= 4; dz++) shun[Cell(p.x + dx, p.y + dz)] = false;
                for (int i = 0; i < wp.Count - 1; i++)
                {
                    var leg = straight ? new List<Vector2> { wp[i], wp[i + 1] } : RouteRound(r.id, wp[i], wp[i + 1], r.grade, false);
                    if (r.pts.Count > 0) leg.RemoveAt(0); r.pts.AddRange(leg);
                }
                shun = null;
                r.pts = Resample(Chaikin(r.pts, 3), 2f); // no "flow": it would swing the lane back into the yards it goes round
                while (r.pts.Count > 2 && WaterHere(r.pts[r.pts.Count - 1].x, r.pts[r.pts.Count - 1].y)) r.pts.RemoveAt(r.pts.Count - 1);
                while (r.pts.Count > 2 && WaterHere(r.pts[0].x, r.pts[0].y)) r.pts.RemoveAt(0);
                r.prof = Profile(r); int bridges = Bridges(r); Cut(r); roads.Add(r); laid++; over += bridges; length += (r.pts.Count - 1) * 2f;
                int hit = 0; foreach (var p in r.pts) foreach (var f in feet) if (InFoot(f, p, 0.4f)) { hit++; break; }
                report.Add("  " + r.name + ": " + ((r.pts.Count - 1) * 2f).ToString("0") + " m, " + r.width + " m wide, steepest " + (Steepest(r) * 100f).ToString("0") + "% (limit " + (r.grade * 100f).ToString("0") + "%)" + (hit > 0 ? ", " + hit + " OF ITS POINTS UNDER A HOUSE OF TODAY" : ""));
            }
            if (beds.Count > 0) CutBeds(); // the steps keep their own ground where a lane was cut beside them (LandDug.cs)
            report.Add("  in all " + laid + " lanes, " + (length / 1000f).ToString("0.0") + " km, " + over + " bridges");
        }
    }
}
