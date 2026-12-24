// A night in a bed, or an hour or two sat out where something in hand has to wait for its time: the picture goes dark, the hour of the
// walk's day is set, everybody is where that hour has them, and it is light again. What a bed costs, and that one wakes rested, is the
// engine's (src/steam/doorSpot.ts, "wakes"); the world's own time does not move.
using System.Collections;
using UnityEngine;

namespace AscendantDao.Game
{
    public static class Bed
    {
        static Rig by; static bool shut;
        /// <summary>The picture is dark, or on its way there and back. A world that has been left has nobody asleep in it.</summary>
        public static bool Asleep { get { return shut && by != null; } }

        public static void Until(SaveKeeper keeper, float hour)
        {
            if (keeper == null || keeper.rig == null || keeper.clock == null || Asleep || keeper.rig.Holding || Ferry.Sailing || float.IsNaN(hour)) return;
            by = keeper.rig; shut = true; by.StartCoroutine(Night(keeper, Mathf.Repeat(hour, 24f)));
        }

        static IEnumerator Night(SaveKeeper keeper, float hour) // on the rig, which goes on whatever becomes of the bed
        {
            var w = keeper.rig.walker; bool was = w.frozen; w.frozen = true;
            yield return Curtain.Draw(1f, 0.9f);
            keeper.clock.hour = hour; if (Land.Now != null && Land.Now.crowd != null) Land.Now.crowd.SettleAll(); School.Soon();
            float dark = Time.unscaledTime + 1.1f; while (Time.unscaledTime < dark) yield return null; // the light and the people have come round
            w.frozen = was; shut = false; // before it is light, so that nothing that goes wrong with the picture keeps them there
            yield return Curtain.Draw(0f, 1.2f);
        }
    }
}
