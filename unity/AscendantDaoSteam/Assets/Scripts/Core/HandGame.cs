// The four small games of a course that is done where one stands, with the hands or by holding out (src/data/steamWorks.ts, CourseHand). Only the
// rules are here, without a picture: Game/Errand.Hand.cs shows them and reads the keys, and Core.Tests plays them outside Unity.
//
// All four are one bar with a band on it and a point that moves, so that whoever has learned to read one can read them all. Each round is a little
// harder than the last. `ease` below 1 makes everything slower and the bands wider, for whoever has asked the game for that.
using System;

namespace AscendantDao.Game
{
    public enum HandKind { Aim, Breath, Steady, Tap }
    /// <summary>What came of a moment: nothing yet, the round is made, it went wrong, or they let go of their own accord.</summary>
    public enum HandCame { Nothing, Made, Missed, GaveIn }

    public sealed class HandGame
    {
        /// <summary>Before a round begins nothing is taken from the keys: whoever pressed to begin has not yet done anything.</summary>
        public const float Ready = 0.8f;
        /// <summary>How long one may take aim, and how many beats there are to a round.</summary>
        public const float Longest = 9f; public const int Beats = 4;

        public readonly HandKind kind;
        /// <summary>0 to 1 along the bar: the point (or how full the breath is), and the two ends of the band.</summary>
        public float At { get; private set; }
        public float From { get; private set; }
        public float Until { get; private set; }
        /// <summary>How much of the round is left, 1 to 0: the time to aim, the time to hold still, the beats.</summary>
        public float Left { get; private set; }
        /// <summary>The beat falls in this very moment, to be heard; and whether it is one that counts yet.</summary>
        public bool Beat { get; private set; }
        public bool Counts { get; private set; }
        public bool Waits { get { return wait > 0f; } }
        public bool Inside { get { return At >= From && At <= Until; } }

        int round, of; float ease = 1f, wait, t, hard, speed, period, outside, drift, a, b; int beat, lead; bool struck, holds; uint dice;

        public HandGame(HandKind kind) { this.kind = kind; }

        float Next() { dice ^= dice << 13; dice ^= dice >> 17; dice ^= dice << 5; return (dice & 0xffffff) / 16777216f; }
        static float Lerp(float x, float y, float k) { return x + (y - x) * k; }
        void Band(float middle, float half) { if (ease < 1f) half *= 1.4f; From = Math.Max(0f, middle - half); Until = Math.Min(1f, middle + half); }

        /// <summary>The round of this number, from 0, of so many.</summary>
        public void Begin(int round, int of, float ease, uint seed)
        {
            this.round = round; this.of = of; this.ease = ease > 0.2f && ease <= 1f ? ease : 1f; dice = seed * 2654435761u + (uint)round * 40503u + 1u; if (dice == 0) dice = 1u; Next();
            hard = of > 1 ? Math.Min(1f, (float)round / (of - 1)) : 0f; wait = Ready; t = outside = drift = 0f; beat = 0; struck = holds = Beat = false; Left = 1f; a = Next() * 6.283f; b = Next() * 6.283f;
            if (kind == HandKind.Aim) { Band(0.25f + 0.5f * Next(), Lerp(0.085f, 0.034f, hard)); speed = Lerp(0.7f, 1.15f, hard); At = Wander(0f); }
            else if (kind == HandKind.Breath) { Band(Lerp(0.55f, 0.88f, hard) + 0.04f * (Next() - 0.5f), Lerp(0.09f, 0.035f, hard)); At = 0f; }
            else if (kind == HandKind.Steady) { Band(0.5f, Lerp(0.2f, 0.11f, hard)); At = 0.5f; }
            else { period = Lerp(1f, 0.58f, hard); lead = round == 0 ? 2 : 1; Band(0.75f, Lerp(0.17f, 0.1f, hard) / period); At = 0f; Counts = false; }
        }
        /// <summary>The same round afresh: the game was held up in the middle of it.</summary>
        public void Again() { Begin(round, of, ease, dice); }

        float Wander(float t) { return 0.5f + 0.3f * (float)Math.Sin(t * speed * 2.1f + a) + 0.17f * (float)Math.Sin(t * speed * 3.7f + b); }

        /// <summary>One moment on. `pressed`: the key went down in it; `held`: it is down; `lean`: -1 to 1, left and right.</summary>
        public HandCame Step(float dt, bool pressed, bool held, float lean)
        {
            Beat = false; if (dt <= 0f) return HandCame.Nothing; if (wait > 0f) { wait -= dt; return HandCame.Nothing; } dt = Math.Min(dt, 0.1f) * ease; t += dt;
            switch (kind)
            {
                case HandKind.Aim:
                    At = Wander(t); Left = Math.Max(0f, 1f - t / Longest); return pressed && t > 0.4f * ease ? Inside ? HandCame.Made : HandCame.Missed : Left <= 0f ? HandCame.Missed : HandCame.Nothing;
                case HandKind.Breath:
                    // Nobody is hurried into it: the breath begins when the key goes down. A touch that was none is not held against them.
                    if (!holds) { holds = pressed && held; At = 0f; return HandCame.Nothing; }
                    if (held) { At += dt * 0.2f; return At > Until ? HandCame.Missed : HandCame.Nothing; }
                    if (Inside) return HandCame.Made; if (At < 0.05f) { holds = false; At = 0f; return HandCame.Nothing; } return HandCame.GaveIn;
                case HandKind.Steady:
                    {
                        // It leans further the further it is out, as anything does that is balanced, and something is always pulling at it.
                        float x = At - 0.5f, pull = Lerp(0.2f, 0.42f, hard) * ((a < 3.14f ? 0.95f : -0.95f) + 0.6f * (float)Math.Sin(t * 1.3f + b) + 0.6f * (float)Math.Sin(t * 2.9f + a)), lasts = Lerp(4f, 6f, hard); lean = Math.Max(-1f, Math.Min(1f, lean));
                        drift += (x * 2.4f + pull + lean * 1.5f - drift * 1.8f) * dt; At = Math.Max(0f, Math.Min(1f, At + drift * dt)); outside = Inside ? 0f : outside + dt; Left = Math.Max(0f, 1f - t / lasts);
                        return outside > 0.3f ? HandCame.Missed : Left <= 0f ? HandCame.Made : HandCame.Nothing;
                    }
                default:
                    {
                        // The point runs along the bar once for each beat, and the beat is heard as it goes through the middle of the band.
                        float was = At, middle = (From + Until) * 0.5f; Counts = beat >= lead; At = was + dt / period; Beat = was < middle && At >= middle;
                        if (Counts) { if (pressed) { if (struck || !Inside) return HandCame.Missed; struck = true; if (beat - lead + 1 >= Beats) { Left = 0f; return HandCame.Made; } } else if (!struck && At > Until) return HandCame.Missed; Left = 1f - (float)(beat - lead + (struck ? 1 : 0)) / Beats; }
                        if (At >= 1f) { At -= 1f; beat++; struck = false; } return HandCame.Nothing;
                    }
            }
        }
    }
}
