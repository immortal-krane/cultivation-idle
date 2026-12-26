// More mist in the low ground of three lands, where it belongs to them: in the gorge of the soul river, over the water of the fens and in the hollows of the venom jungle.
// Thickest at first light and at dusk, some all night, none by day. DayLight.cs adds it to the hour's own. -nolandmist leaves it out.
using UnityEngine;

namespace AscendantDao.Game
{
    public static class LandMist
    {
        static bool asked, off;
        /// <summary>For the checks: without it.</summary>
        public static bool None;

        /// <summary>How much more lies there at that hour, 0 to 0.8.</summary>
        public static float Of(string land, float hour)
        {
            if (!asked) { asked = true; off = Route.Flag("-nolandmist"); } if (off || None) return 0f;
            float much = land == "soulValley" ? 0.8f : land == "ghostlightFens" ? 0.7f : land == "venomJungle" ? 0.6f : 0f; if (much <= 0f) return 0f;
            float dawn = Hump(hour, 3.5f, 5f, 7f, 9.5f), dusk = Hump(hour, 17f, 18.8f, 20.5f, 23f), night = hour > 20f || hour < 5f ? 0.55f : 0f; return much * Mathf.Max(night, Mathf.Max(dawn, dusk));
        }

        static float Hump(float h, float from, float full, float until, float gone) { return Mathf.SmoothStep(0f, 1f, Mathf.InverseLerp(from, full, h)) * Mathf.SmoothStep(0f, 1f, Mathf.InverseLerp(gone, until, h)); }
    }
}
