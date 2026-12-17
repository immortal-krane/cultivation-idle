// The hour of the day in a streamed place. It turns the light through the day and the night (DayLight, DayHours), sends the
// people to work and home (Crowd) and shuts the stalls and shops (Closing). A day here lasts 24 real minutes
// rather than the idle game's four: people have to be able to walk home in it. When the Steam walk reads the
// shared save, whether the two clocks become one is for that work to settle (docs/STEAM-BUILDING-KITS.md).
//
// Start the game with -evening (stopped at 19:30) or -hour 7.5 (stopped there); hold T to hurry the day along.
using System;
using System.Globalization;
using UnityEngine;
using UnityEngine.InputSystem;

namespace AscendantDao.Game
{
    [DefaultExecutionOrder(-40)]
    public sealed class DayClock : MonoBehaviour
    {
        public static DayClock Now { get; private set; }
        public DayLight light;
        [Range(0, 24)] public float hour = 9f;
        public float daySeconds = 1440f;
        public bool running = true;
        /// <summary>How many times faster than usual the day goes (the autotest, and T).</summary>
        [NonSerialized] public float hurry = 1f;

        /// <summary>How fast the day is going now: those nobody sees walk that much faster, so they keep up with it.</summary>
        public float Rate { get; private set; }

        /// <summary>Real seconds in one hour of the day.</summary>
        public float HourSeconds { get { return daySeconds / 24f; } }

        void Awake()
        {
            Now = this; Rate = 1f;
            if (Bench.Active) { running = false; hour = 10f; } // the same people in every measured run
            if (Route.Flag("-evening")) { running = false; hour = 19.5f; }
            var args = Environment.GetCommandLineArgs(); int i = Array.IndexOf(args, "-hour");
            float h;
            if (i >= 0 && i + 1 < args.Length && float.TryParse(args[i + 1], NumberStyles.Float, CultureInfo.InvariantCulture, out h)) { running = false; hour = Mathf.Repeat(h, 24f); }
            Shine(true);
        }

        void OnDestroy() { if (Now == this) Now = null; }

        void Update()
        {
            var keys = Keyboard.current;
            bool held = !Bench.Active && keys != null && keys.tKey.isPressed;
            Rate = held ? 60f : running ? hurry : 1f;
            if (running || held) hour = Mathf.Repeat(hour + Time.deltaTime / HourSeconds * Rate, 24f);
            Shine(false);
        }

        void Shine(bool now)
        {
            if (light == null) return;
            float e = Evening(hour);
            // A look is laid over every lamp and leaf: often enough to look smooth, not every frame.
            if (now || Mathf.Abs(Mathf.DeltaAngle(hour * 15f, light.hour * 15f)) > 0.12f) light.hour = hour;
            if (now || Mathf.Abs(e - light.evening) > 0.004f || e != light.evening && (e == 0f || e == 1f)) light.evening = e;
        }

        /// <summary>0 by day, 1 from half past seven at night until five in the morning.</summary>
        public static float Evening(float h) { return h >= 12f ? Mathf.SmoothStep(0, 1, (h - 17.5f) / 2f) : 1f - Mathf.SmoothStep(0, 1, (h - 5f) / 1.5f); }

        /// <summary>Whether `h` falls in the hours from one to another (past midnight too); equal hours mean always.</summary>
        public static bool Within(float h, float from, float until) { return from == until || (from < until ? h >= from && h < until : h >= from || h < until); }
    }
}
