// The new places that hang in the trees (docs/world-plan/night/LAYOUT.md, "in the trees"): a place's `y` is its floor's height over the sea,
// and `trunks` is where a tree has to stand to hold a deck up. A deck has a round opening for its trunk.
using AscendantDao.Crossplay;
using UnityEngine;

namespace AscendantDao.EditorTools
{
    public static partial class FoothillsBuilder
    {
        /// <summary>A point at a height over the ground; up in the trees, on the floor that is nearest to it, as the ground under a deck is not quite where the layout took it to be.</summary>
        static Vector3 OnFloor(Vector2 p, float up)
        {
            var at = OnGround(p, up); if (up < 2f) return at; float best = 45f, y = at.y;
            foreach (var f in feet) { if (!f.aloft || Mathf.Abs(f.y - at.y) > 3f) continue; float d = Vector2.Distance(f.c, p); if (d < best) { best = d; y = f.y; } }
            at.y = y; return at;
        }

        /// <summary>The trees that hold the decks: tall enough that each goes on up through its own, whatever grows round about.</summary>
        static void Trunks(System.Random rnd)
        {
            var list = land.plan["trunks"]; if (list == null) return; int kind = WK("jungleGiant"), n = 0;
            foreach (var j in list.Items)
            {
                var p = U(EN(j)); float ground = Hat(p.x, p.y), floor = ground + 12f, best = 12f;
                foreach (var f in feet) { if (!f.aloft) continue; float d = Vector2.Distance(f.c, p); if (d < best) { best = d; floor = f.y; } }
                AddTree(kind, p, ground - 0.1f, Mathf.Clamp(floor - ground + 14f, 22f, 32f), rnd); n++;
            }
            report.Add("  trees under the decks of the new places: " + n);
        }
    }
}
