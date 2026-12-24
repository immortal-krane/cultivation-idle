// Whether somebody in the street takes notice of the cultivator, and how. Seldom: one greeting in a street in half a minute, and the same person
// not again for some minutes, so that it is a face that knows you and not a chorus. Pure (unity/Core.Tests/PeopleTests.cs); what is seen
// of it is Crowd.Regard.cs.
using System;

namespace AscendantDao.Game
{
    public sealed class Regard
    {
        public enum How : byte { Nothing, Look, Greet, Thank }
        /// <summary>Seconds: between two greetings in one street, before the same person greets again, before they look at the same sword again.</summary>
        public const float Street = 28f, Person = 300f, Blade = 45f;
        /// <summary>Metres at which one greets, thanks and looks.</summary>
        public const float Meets = 4.2f, Thanks = 7f, Looks = 6.5f;
        /// <summary>How many thank for one thing, and for how long after it.</summary>
        public const int Most = 2; public const float Lasts = 60f;

        readonly float[] again, looked; float street = float.MinValue, until = float.MinValue; int left;
        public Regard(int people) { again = new float[people]; looked = new float[people]; for (int i = 0; i < people; i++) again[i] = looked[i] = float.MinValue; }

        /// <summary>The cultivator has helped those who live here.</summary>
        public void Helped(float now) { left = Most; until = now + Lasts; }

        /// <summary>
        /// Somebody free to look up, so far off. `known`: 0 a stranger, 1 the town knows them, 2 this one has spoken with them. `sword`: it is drawn.
        /// `dice`: 0 to 1, this person's for today. A drawn sword is looked at and never greeted.
        /// </summary>
        public How Of(int who, float now, float metres, int known, bool sword, float dice)
        {
            if (sword) { if (metres > Looks || now < looked[who]) return How.Nothing; looked[who] = now + Blade * (0.8f + 0.6f * dice); return How.Look; }
            if (left > 0 && now < until && metres < Thanks) { if (now < again[who] || now < street) return How.Nothing; left--; again[who] = now + Person; street = now + 3f; return How.Thank; }
            if (metres > Meets || known <= 0 || now < again[who] || now < street) return How.Nothing;
            if (dice > (known > 1 ? 0.9f : 0.12f)) { again[who] = now + Person; return How.Nothing; } // not today: and not asked again at every look
            again[who] = now + Person; street = now + Street; return How.Greet;
        }
    }
}
