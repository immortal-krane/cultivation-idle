// How the light looks through the day: what it is at a few hours, and everything between worked out from the two either
// side. DayLight.cs lays it over the world; DayClock.cs says what time it is.
//
// The sun rises in the east and sets in the west (Unity's x runs west here, so a light turned to 75 degrees shines from the
// east and one at 285 from the west). At night the same light is the moon's, high up. Where one gives way to the other the
// light is let down to nothing first, so no shadow is ever seen to swing across the ground.
using UnityEngine;

namespace AscendantDao.Game
{
    public static class DayHours
    {
        struct Key { public float hour; public DayLight.Look look; }

        static Key[] keys; static float from, to;

        /// <summary>The look at an hour. `near` and `far`: where the haze begins and closes on a clear day, metres.</summary>
        public static DayLight.Look At(float hour, float near, float far)
        {
            if (keys == null || from != near || to != far) { from = near; to = far; keys = Keys(near, far); }
            hour = Mathf.Repeat(hour, 24f); int b = 0; while (b < keys.Length && keys[b].hour <= hour) b++;
            var before = keys[(b + keys.Length - 1) % keys.Length]; var after = keys[b % keys.Length];
            float length = Mathf.Repeat(after.hour - before.hour, 24f), t = length <= 0f ? 0f : Mathf.Repeat(hour - before.hour, 24f) / length;
            return Between(before.look, after.look, Mathf.SmoothStep(0, 1, t));
        }

        public static DayLight.Look Between(DayLight.Look a, DayLight.Look b, float t)
        {
            var l = new DayLight.Look
            {
                sun = Color.Lerp(a.sun, b.sun, t), skyShade = Color.Lerp(a.skyShade, b.skyShade, t), wallShade = Color.Lerp(a.wallShade, b.wallShade, t), groundShade = Color.Lerp(a.groundShade, b.groundShade, t),
                haze = Color.Lerp(a.haze, b.haze, t), zenith = Color.Lerp(a.zenith, b.zenith, t), glow = Color.Lerp(a.glow, b.glow, t), cloud = Color.Lerp(a.cloud, b.cloud, t),
                strength = Mathf.Lerp(a.strength, b.strength, t), shadow = Mathf.Lerp(a.shadow, b.shadow, t), hazeFrom = Mathf.Lerp(a.hazeFrom, b.hazeFrom, t), hazeTo = Mathf.Lerp(a.hazeTo, b.hazeTo, t),
                exposure = Mathf.Lerp(a.exposure, b.exposure, t), disc = Mathf.Lerp(a.disc, b.disc, t), mist = Mathf.Lerp(a.mist, b.mist, t), stars = Mathf.Lerp(a.stars, b.stars, t)
            };
            var qa = Quaternion.Euler(a.sunAngles); var qb = Quaternion.Euler(b.sunAngles);
            if (Quaternion.Angle(qa, qb) < 100f) l.sunAngles = Quaternion.Slerp(qa, qb, t).eulerAngles;
            else { l.sunAngles = t < 0.5f ? a.sunAngles : b.sunAngles; l.strength = t < 0.5f ? Mathf.Lerp(a.strength, 0f, t * 2f) : Mathf.Lerp(0f, b.strength, t * 2f - 1f); }
            var sa = Quaternion.Euler(a.sunInSky); var sb = Quaternion.Euler(b.sunInSky);
            if (Quaternion.Angle(sa, sb) < 100f) l.sunInSky = Quaternion.Slerp(sa, sb, t).eulerAngles;
            else { l.sunInSky = t < 0.5f ? a.sunInSky : b.sunInSky; float dim = Mathf.Abs(t * 2f - 1f); l.disc = (t < 0.5f ? a.disc : b.disc) * dim; l.glow *= dim; }
            return l;
        }

        static Color C(float r, float g, float b) { return new Color(r, g, b); }

        static Key[] Keys(float near, float far)
        {
            // A warm mid-morning sun, and shade that is a soft neutral: cool from the sky, warm from the streets.
            var day = new DayLight.Look
            {
                sunAngles = new Vector3(40f, 150f, 0f), sun = C(1f, 0.925f, 0.80f), strength = 1.75f, shadow = 0.92f,
                skyShade = C(0.56f, 0.64f, 0.75f), wallShade = C(0.56f, 0.545f, 0.53f), groundShade = C(0.40f, 0.36f, 0.31f), haze = C(0.77f, 0.82f, 0.86f), hazeFrom = near, hazeTo = far,
                zenith = C(0.30f, 0.49f, 0.73f), glow = C(1f, 0.88f, 0.66f), cloud = C(0.97f, 0.96f, 0.95f), disc = 3f, exposure = 0.2f, mist = 0.3f
            };
            day.sunInSky = day.sunAngles;
            // First light: the sun on the eastern hills, the valleys full of mist.
            var dawn = day; dawn.sunAngles = dawn.sunInSky = new Vector3(7f, 78f, 0f); dawn.sun = C(1f, 0.70f, 0.56f); dawn.strength = 0.75f; dawn.shadow = 0.75f;
            dawn.skyShade = C(0.40f, 0.43f, 0.56f); dawn.wallShade = C(0.43f, 0.38f, 0.42f); dawn.groundShade = C(0.25f, 0.22f, 0.24f); dawn.haze = C(0.84f, 0.70f, 0.68f); dawn.zenith = C(0.28f, 0.38f, 0.60f);
            dawn.glow = C(1f, 0.60f, 0.40f); dawn.cloud = C(1f, 0.78f, 0.72f); dawn.disc = 2f; dawn.exposure = 0.28f; dawn.hazeFrom = near * 0.6f; dawn.hazeTo = far * 0.8f; dawn.mist = 1f;
            var morning = day; morning.sunAngles = morning.sunInSky = new Vector3(22f, 108f, 0f); morning.sun = C(1f, 0.84f, 0.64f); morning.strength = 1.7f; morning.haze = C(0.84f, 0.82f, 0.80f);
            morning.skyShade = C(0.53f, 0.60f, 0.72f); morning.wallShade = C(0.57f, 0.53f, 0.50f); morning.mist = 0.75f;
            // Late in the day: long warm light from the west.
            var gold = day; gold.sunAngles = gold.sunInSky = new Vector3(15f, 262f, 0f); gold.sun = C(1f, 0.72f, 0.44f); gold.strength = 1.95f; gold.shadow = 0.88f;
            gold.skyShade = C(0.47f, 0.51f, 0.65f); gold.wallShade = C(0.54f, 0.45f, 0.42f); gold.groundShade = C(0.35f, 0.28f, 0.24f); gold.haze = C(0.92f, 0.76f, 0.60f); gold.zenith = C(0.32f, 0.44f, 0.66f);
            gold.glow = C(1f, 0.64f, 0.32f); gold.cloud = C(1f, 0.83f, 0.68f); gold.mist = 0.4f;
            var set = gold; set.sunAngles = set.sunInSky = new Vector3(3f, 278f, 0f); set.sun = C(1f, 0.50f, 0.28f); set.strength = 0.8f; set.shadow = 0.7f;
            set.skyShade = C(0.36f, 0.36f, 0.50f); set.wallShade = C(0.40f, 0.32f, 0.36f); set.groundShade = C(0.23f, 0.19f, 0.20f); set.haze = C(0.80f, 0.53f, 0.46f); set.zenith = C(0.20f, 0.27f, 0.48f);
            set.glow = C(1f, 0.46f, 0.20f); set.cloud = C(0.95f, 0.55f, 0.46f); set.exposure = 0.28f; set.mist = 0.55f; set.hazeFrom = near * 0.75f; set.hazeTo = far * 0.9f;
            // The sun is just down behind the western hills: a weak cool light from high up, blue shade, a warm band in the sky.
            var dusk = day; dusk.sunAngles = new Vector3(52f, 120f, 0f); dusk.sunInSky = new Vector3(-3f, 284f, 0f); dusk.sun = C(0.60f, 0.68f, 1f); dusk.strength = 0.42f; dusk.shadow = 0.7f;
            dusk.skyShade = C(0.25f, 0.29f, 0.43f); dusk.wallShade = C(0.23f, 0.22f, 0.30f); dusk.groundShade = C(0.14f, 0.12f, 0.15f); dusk.haze = C(0.40f, 0.37f, 0.46f); dusk.hazeFrom = near * 0.6f; dusk.hazeTo = far * 0.8f;
            dusk.zenith = C(0.10f, 0.15f, 0.32f); dusk.glow = C(1f, 0.46f, 0.20f); dusk.cloud = C(0.44f, 0.34f, 0.42f); dusk.disc = 0f; dusk.exposure = 0.35f; dusk.mist = 0.55f; dusk.stars = 0.15f;
            // Moonlight, and the way still to be seen by it.
            var night = dusk; night.sunInSky = night.sunAngles; night.sun = C(0.55f, 0.66f, 1f); night.strength = 0.46f; night.skyShade = C(0.19f, 0.235f, 0.38f); night.wallShade = C(0.165f, 0.18f, 0.27f); night.groundShade = C(0.10f, 0.10f, 0.14f);
            night.haze = C(0.17f, 0.21f, 0.33f); night.zenith = C(0.035f, 0.06f, 0.16f); night.glow = C(0.55f, 0.64f, 0.9f); night.cloud = C(0.20f, 0.23f, 0.35f); night.disc = 1.6f; night.exposure = 0.42f; night.mist = 0.65f; night.stars = 1f;
            return new[] { K(4.2f, night), K(5.7f, dawn), K(7.2f, morning), K(9.5f, day), K(15.2f, day), K(17.3f, gold), K(18.6f, set), K(19.5f, dusk), K(21f, night) };
        }

        static Key K(float hour, DayLight.Look look) { return new Key { hour = hour, look = look }; }
    }
}
