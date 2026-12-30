// Whether the line of keys at the foot of the screen is still wanted. It goes once whoever plays has used each of its keys three times;
// the settings page can keep it, or put it away from the start. The buttons of a controller are learnt apart from the keys. Kept on
// this PC (PlayerPrefs), never in the cultivator's save.
using UnityEngine;
using UnityEngine.InputSystem;

namespace AscendantDao.Game
{
    public static class KnownKeys
    {
        const int Times = 3; static readonly string[] kept = { "keysKnown", "padKnown" };
        static readonly int[] seen = { -1, -1 }; // two bits for each action: how often it was used, up to three
        static int? forTest; static bool? tour;

        /// <summary>0: until they are known, 1: always, 2: never.</summary>
        public static int Choice { get { return forTest ?? PlayerPrefs.GetInt("keyLine", 0); } set { if (forTest.HasValue) forTest = value; else PlayerPrefs.SetInt("keyLine", value); } }
        /// <summary>For the checks: this choice, with nothing used yet, and nothing is kept.</summary>
        public static void ForTest(int choice) { forTest = choice; seen[0] = seen[1] = 0; }

        static int Seen(int on) { if (seen[on] < 0) seen[on] = PlayerPrefs.GetInt(kept[on], 0); return seen[on]; }
        static bool Known { get { return Seen(Controls.UsingGamepad ? 1 : 0) == 1023; } }
        /// <summary>The other checks read this line, and what the PC they run on has learnt is not theirs.</summary>
        static bool Tour { get { if (!tour.HasValue) tour = Route.Arg("-savecheck") != null; return tour.Value && !forTest.HasValue; } }
        public static bool Wanted { get { return Tour || Choice == 1 || Choice == 0 && !Known; } }
        public static bool Never { get { return !Tour && Choice == 2; } }

        /// <summary>Every frame: which of them was used now.</summary>
        public static void Look(Controls c)
        {
            int on = Controls.UsingGamepad ? 1 : 0; if (Seen(on) == 1023) return;
            Note(on, 0, c.Interact); Note(on, 1, c.Draw); Note(on, 2, c.Run); Note(on, 3, c.IdleMenu); Note(on, 4, c.Map);
        }

        static void Note(int on, int nth, InputAction a)
        {
            if (!a.WasPressedThisFrame()) return; int at = nth * 2, had = seen[on] >> at & 3; if (had >= Times) return;
            seen[on] += 1 << at; if (!forTest.HasValue) PlayerPrefs.SetInt(kept[on], seen[on]);
        }
    }
}
