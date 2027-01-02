// Where the light of the Fens may lead (FenLights.Leads.cs): the nearest of the land's new places that stays where it is and is not nearer, nor farther, than asked.
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class School
    {
        internal static bool Farther(Vector3 you, float least, float most, out Vector3 at, out float wide)
        {
            at = Vector3.zero; wide = 0f; if (Here == null) return false; float best = most; Place to = null;
            foreach (var p in Here.places) { if (!p.Spot || p.stops.Count > 0 || p.want.Length > 0) continue; float off = Flat(p.middle, you) - p.wide; if (off < least || off >= best) continue; best = off; to = p; }
            if (to == null) return false; at = to.middle; wide = to.wide; return true;
        }
    }
}
