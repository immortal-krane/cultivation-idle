// Pebbles at the foot of steep ground, among the loose stones of a plan's "scree" (LandLoose.cs): patches of small stones that lie flat on
// the slope (PIECES, G5: pebblesA, pebblesB, and pebblesC where the steep ground is high). Nothing to run into. -nopebbles leaves them out.
using System.Collections.Generic;
using UnityEngine;

namespace AscendantDao.EditorTools
{
    public static partial class FoothillsBuilder
    {
        struct PebblePatch { public string what; public Vector3 at; public Quaternion lies; }
        static readonly List<PebblePatch> pebbles = new List<PebblePatch>();

        /// <summary>`found`: where loose stones may lie. Never two within 9 m, never near a road, a house or water, and only where the ground under a patch is even enough to lie on.</summary>
        static void Pebbles(List<Vector2> found, float[] road, float[] water, float[] built)
        {
            pebbles.Clear(); if (Game.Route.Flag("-nopebbles") || UnityEditor.SessionState.GetBool("-nopebbles", false)) return;
            const float Apart = 9f; const int Most = 700; var taken = new HashSet<Vector2Int>(); var rnd = new System.Random(4527); var fit = new List<PebblePatch>();
            foreach (var p in found)
            {
                double which = rnd.NextDouble(); float turn = Rand(rnd, 0, 360); int k = Cell(p.x, p.y); if (road[k] < 3.5f || built[k] < 4.5f || water[k] < 2.5f) continue;
                var box = new Vector2Int(Mathf.FloorToInt(p.x / Apart), Mathf.FloorToInt(p.y / Apart)); bool near = false; for (int i = -1; i < 2 && !near; i++) for (int j = -1; j < 2; j++) if (taken.Contains(box + new Vector2Int(i, j))) { near = true; break; }
                if (near) continue;
                float e = Hat(p.x + 1.5f, p.y), w = Hat(p.x - 1.5f, p.y), n = Hat(p.x, p.y + 1.5f), s = Hat(p.x, p.y - 1.5f), y = Hat(p.x, p.y); if (Mathf.Abs((e + w) * 0.5f - y) > 0.12f || Mathf.Abs((n + s) * 0.5f - y) > 0.12f) continue;
                var up = new Vector3((w - e) / 3f, 1f, (s - n) / 3f).normalized; var high = new Vector2(-up.x, -up.z).normalized; var over = p + high * 7f; bool coarse = Within(over) && Hat(over.x, over.y) - y > 5f && which < 0.5;
                taken.Add(box); fit.Add(new PebblePatch { what = coarse ? "pebblesC" : which < 0.6 ? "pebblesA" : "pebblesB", at = new Vector3(p.x, y, p.y), lies = Quaternion.FromToRotation(Vector3.up, up) * Quaternion.Euler(0f, turn, 0f) });
            }
            float keep = Mathf.Min(1f, Most / (float)Mathf.Max(1, fit.Count)); foreach (var f in fit) if (rnd.NextDouble() <= keep) pebbles.Add(f);
            report.Add("    patches of pebbles among them: " + pebbles.Count + (keep < 1f ? " of " + fit.Count : ""));
        }

        static void PebbleTile(int a, int b)
        {
            GameObject root = null; HashSet<string> none = null;
            foreach (var p in pebbles)
            {
                if (!InTile(new Vector2(p.at.x, p.at.z), a, b)) continue; var v = AnyVariant(p.what); if (v == null) { if (none == null) none = new HashSet<string>(); if (none.Add(p.what)) report.Add("    NOT IN THE KIT: " + p.what); continue; }
                if (root == null) { root = new GameObject("Pebbles"); root.isStatic = true; }
                var go = KitStreet.Place(root.transform, v, kitMat, p.at, 0f, false); go.transform.rotation = p.lies;
            }
        }
    }
}
