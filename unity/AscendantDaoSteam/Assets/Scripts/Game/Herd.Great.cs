// One secret great beast (L2941; the owner's yes of 25 December: one, from a body the game has, with its kind's usual pay and no more). On some nights, one in four, in the last hours before the sun is up, one of the snow
// leopards on a hunting ground of the Cloudpiercer Peaks is no common one: nearly twice as large, and its coat holds a little light. Nobody says so anywhere, and no page knows of it.
//
// It is a snow leopard to the engine in everything: as strong, as quick to strike, and it leaves what they leave. It takes the place of one and does not come besides. There is never more than one. Whoever sees it and
// goes may not see it again for days. Nothing is saved. -nogreatbeast leaves it out.
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class Herd
    {
        const string GreatOf = "snowLeopard"; const float Larger = 1.75f, FirstHour = 3f, LastHour = 6.3f; static readonly bool noGreat = Route.Flag("-nogreatbeast");
        /// <summary>For the check: it comes at any hour of any day; and the one that is there.</summary>
        internal static bool wishGreat;
        internal Quarry Great { get { return great != null && great.Alive ? great : null; } }
        Quarry great;

        static bool ItsNight { get { uint h = (uint)(TownNews.Day * 374761393 + 977); h = (h ^ (h >> 13)) * 1274126177u; return ((h ^ (h >> 16)) & 3) == 0; } }

        /// <summary>One has just come, where nobody saw it (Come): whether it is the one.</summary>
        void Greatest(Quarry q)
        {
            if (noGreat || q.breed.id != GreatOf || Great != null || !wishGreat && (Hour < FirstHour || Hour >= LastHour || !ItsNight)) return;
            var b = q.beast; b.transform.localScale *= Larger; b.tall *= Larger; b.half *= Larger; b.deep *= Larger; b.Shine(new Color(0.34f, 0.42f, 0.5f, 0f)); great = q;
        }
    }
}
