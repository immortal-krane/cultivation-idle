// The order of the work in their hands, apart from what it looks like: which movement a press makes next, and when what
// the engine has given is let go. The engine is never told of a press and never waits for one. It finishes batches in its own
// time; `owed` is how many it has finished that the hands have not let fall yet, and the next finishing stroke lets go of all of them.
// Left alone for a while, or if the player has chosen it, the hands go on by themselves and it comes to the same.
// No Unity in here, so that it can be tried by itself (hands-check.cs).
namespace AscendantDao.Game
{
    /// <summary>Work of the kind: make ready, work at it, finish it, take it up.</summary>
    public sealed class HandRound
    {
        public enum Phase { Ready, Work, Finish, Take }

        /// <summary>A press this long before the hands are free still counts; left this long without one, they go on by themselves.</summary>
        public const float Early = 0.3f, Quiet = 6f;
        /// <summary>A press this soon after the hands are free is a sure one: it looks and sounds better, and that is all.</summary>
        public const float Soon = 0.35f;

        readonly int starts, works;
        readonly bool takes, oneStroke;
        readonly float beat;
        int done;
        float busy, free, asked = -1f;

        /// <summary>`starts` and `works`: how many strokes at the least of making ready and of work. `oneStroke`: the work's own stroke finishes it
        /// when it is ready to (a pick, an axe, a sickle). `takes`: what falls is picked up with a movement of its own. `beat`: the rest between strokes by itself.</summary>
        public HandRound(int starts, int works, bool oneStroke, bool takes, float beat) { this.starts = starts; this.works = works; this.oneStroke = oneStroke; this.takes = takes; this.beat = beat; quiet = 0f; Now = starts > 0 ? Phase.Ready : Phase.Work; }

        public Phase Now { get; private set; }
        /// <summary>The stroke under way was asked for by the player, just as the hands came free.</summary>
        public bool Sure { get; private set; }
        public bool Busy { get { return busy > 0f; } }
        /// <summary>Set by the player to have it always go on by itself.</summary>
        public bool alone;
        float quiet;
        public bool ByItself { get { return alone || quiet > Quiet; } }
        /// <summary>What the next press would do, with this much owed.</summary>
        public Phase Next(int owed) { return Now == Phase.Work && done + (oneStroke ? 1 : 0) >= works && owed > 0 ? Phase.Finish : Now; }

        /// <summary>One frame. True when a stroke begins now: the caller starts the movement and says how long it takes with Began. `held`: the key is kept down, and one stroke follows another.</summary>
        public bool Step(float dt, bool pressed, int owed, bool held = false)
        {
            quiet = pressed || held ? 0f : quiet + dt;
            if (asked >= 0f) asked += dt; if (pressed) asked = 0f; if (asked > Early) asked = -1f;
            if (busy > 0f) { busy -= dt; if (busy > 0f) return false; free = 0f; }
            else free += dt;
            bool own = asked >= 0f; if (!own && !held && !(ByItself && free >= beat)) return false;
            Sure = own && free <= Soon; asked = -1f; return true;
        }

        public void Began(float seconds) { busy = seconds; }

        /// <summary>The stroke has landed. How many of the owed batches it lets go.</summary>
        public int Landed(int owed)
        {
            switch (Now)
            {
                case Phase.Ready: if (++done >= starts) { Now = Phase.Work; done = 0; } return 0;
                case Phase.Take: Again(); return 0;
                case Phase.Work:
                    done++;
                    if (oneStroke && done >= works && owed > 0) break;
                    return 0;
            }
            // The finishing stroke.
            if (owed <= 0) return 0;
            if (takes) { Now = Phase.Take; done = 0; } else Again();
            return owed;
        }

        /// <summary>The stroke that is beginning: work turns to finishing here, so that the caller shows the right movement.</summary>
        public Phase Begin(int owed) { if (!oneStroke && Next(owed) == Phase.Finish) Now = Phase.Finish; return Now; }

        void Again() { done = 0; Now = starts > 0 ? Phase.Ready : Phase.Work; }
    }

    /// <summary>A line in the water: aim, throw, wait, strike, draw in, land.</summary>
    public sealed class HandLine
    {
        public enum Stage { Aim, Throw, Wait, Bite, Draw, Land }

        /// <summary>How long the throw flies, the float needs to settle, a bite is held for them, a pull lasts and a landing takes.</summary>
        public const float Flight = 1.1f, Settle = 1.1f, Held = 2.5f, Pull = 0.6f, Landing = 1f, Swing = 1.5f;

        public Stage Now { get; private set; }
        public float Since { get; private set; }
        /// <summary>How far the throw is drawn back, 0 to 1 and round again while the key is held.</summary>
        public float Reach { get; private set; }
        public bool Aiming { get; private set; }
        public int Pulls { get; private set; }
        public bool Sure { get; private set; }
        public bool alone;
        float quiet, drawn, pulled; int needs;
        public bool ByItself { get { return alone || quiet > HandRound.Quiet; } }

        public HandLine() { Reach = 0.5f; }

        void Go(Stage to) { Now = to; Since = 0f; }

        /// <summary>One frame. `gives`: how many owed batches are let go now (as the fish is landed). `sec`: how long a batch takes, for how hard it pulls.</summary>
        public int Step(float dt, bool pressed, bool held, int owed, float sec)
        {
            // Only while a press is wanted: waiting for a bite is not leaving it alone.
            if (pressed || held) quiet = 0f; else if (Now == Stage.Aim || Now == Stage.Bite || Now == Stage.Draw) quiet += dt;
            Since += dt;
            switch (Now)
            {
                case Stage.Aim:
                    if (pressed && !Aiming) { Aiming = true; drawn = 0f; }
                    if (Aiming)
                    {
                        drawn += dt; float t = drawn / Swing % 2f; Reach = t < 1f ? t : 2f - t;
                        if (!held) { Aiming = false; Go(Stage.Throw); }
                    }
                    else if (ByItself && Since > 0.5f) { Reach = 0.5f; Go(Stage.Throw); }
                    break;
                case Stage.Throw: if (Since >= Flight) Go(Stage.Wait); break;
                case Stage.Wait: if (Since >= Settle && owed > 0) { Go(Stage.Bite); needs = sec >= 7f ? 3 : sec >= 5f ? 2 : 1; } break;
                case Stage.Bite:
                    // Nothing is lost by a slow hand: past this it hooks itself.
                    if (pressed || Since >= (ByItself ? 0.45f : Held)) { Sure = pressed && Since < 0.7f; Pulls = 0; pulled = 0f; Go(Stage.Draw); }
                    break;
                case Stage.Draw:
                    if (pulled > 0f) { pulled -= dt; if (pulled > 0f) break; if (++Pulls >= needs) { Go(Stage.Land); return owed; } Since = 0f; break; }
                    if (pressed || Pulls == 0 || ByItself && Since > 0.15f || Since > Held) pulled = Pull;
                    break;
                case Stage.Land: if (Since >= Landing) Go(Stage.Aim); break;
            }
            return 0;
        }
        /// <summary>How far through the pull under way, 0 when the line is only held.</summary>
        public float Pulling { get { return Now == Stage.Draw && pulled > 0f ? 1f - pulled / Pull : 0f; } }
        public float Drawn { get { return Now == Stage.Land ? 1f : Now == Stage.Draw ? (Pulls + Pulling) / System.Math.Max(1, needs) : 0f; } }
    }
}
