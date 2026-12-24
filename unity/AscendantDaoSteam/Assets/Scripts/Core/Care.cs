// How much is done for each of a land's people, by how far off they are, and where the clock has those nobody follows.
// Pure sums (unity/Core.Tests/PeopleTests.cs). The budget, for 2,000 people of whom 90 are drawn:
//
//   near   (to 35 m, and whoever runs or practises)  every frame                          about 30 people
//   middle (to 80 m, drawn)                          8 times a second, in turn            about 60 people, so 8 of them a frame at 60
//   beyond (to 130 m, not drawn)                     4 times a second, a step on the way  about 150 people
//   far    (all others)                              a place by the clock, 0.7 times a second, a sixth of them at each look round
using System;

namespace AscendantDao.Game
{
    public static class Care
    {
        /// <summary>Metres: full care to here; followed step by step to `Follow`, and once followed, until `Lose`.</summary>
        public const float Full = 35f, Follow = 130f, Lose = 150f;
        /// <summary>Seconds between two steps in the middle distance, and the share of the far ones seen to at each look round.</summary>
        public const float Beat = 0.12f; public const int Shares = 6;
        /// <summary>One who comes farther than this between two looks round has not walked: everybody is looked at afresh.</summary>
        public const float Jump = 40f;

        /// <summary>Whether to move somebody drawn in this frame, and by how much time. What is not used is kept in `owed`.</summary>
        public static bool Now(ref float owed, float dt, float metresSquared, bool wholly, out float step)
        {
            owed += dt; if (!wholly && metresSquared > Full * Full && owed < Beat) { step = 0f; return false; } step = Math.Min(owed, 0.25f); owed = 0f; return true;
        }

        public enum Part : byte { Home, Out, Work, Back }
        /// <summary>
        /// Where the clock has somebody: at work (`till` is 0), on the way there because work begins sooner than the way is long, on the way home because it
        /// ended less long ago than that, or at home. All in hours. `through`: how much of the way is done, 0 to 1.
        /// </summary>
        public static Part Where(float till, float since, float lead, out float through)
        {
            through = 0f; if (till <= 0f) return Part.Work; if (lead <= 0f) return Part.Home;
            if (till < lead) { through = 1f - till / lead; return Part.Out; } if (since < lead) { through = since / lead; return Part.Back; } return Part.Home;
        }

        /// <summary>The point of a closed round somebody is at who began at `phase` (0 to 1) and has walked for so many seconds. `metres`: once round.</summary>
        public static int Round(float phase, float seconds, float pace, float metres, int points)
        {
            if (points < 1) return 0; double at = phase + (metres > 0.01f ? seconds * (double)pace / metres : 0.0); at -= Math.Floor(at); int k = (int)(at * points); return k >= points ? points - 1 : k;
        }
    }
}
