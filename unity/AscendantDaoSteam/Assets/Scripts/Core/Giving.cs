// A post or a board that gives under whoever stands on it, and comes back when they are off it. No Unity in here: School.Adrift.cs moves
// the thing itself, and unity/Core.Tests/WatchTests.cs plays it.
using System;

namespace AscendantDao.Game
{
    public sealed class Giving
    {
        const float Falls = 0.45f, Rises = 1.3f;
        /// <summary>How long it bears somebody, and how long it stays away, seconds.</summary>
        public float bears = 1.2f, away = 4f;
        float stood, gone; bool falling;
        /// <summary>How far down it is: 0 up, 1 out of the way.</summary>
        public float Down { get; private set; }
        /// <summary>How much it trembles, 0 to 1: one is told before it goes.</summary>
        public float Trembles { get { return falling ? 1f : Math.Max(0f, Math.Min(1f, (stood / Math.Max(0.05f, bears) - 0.25f) / 0.75f)); } }
        /// <summary>There is something to stand on.</summary>
        public bool Holds { get { return Down < 0.15f; } }

        /// <summary>One step of time. `on`: somebody stands on it; `over`: somebody is where it would come up again, and then it waits.</summary>
        public void Step(float dt, bool on, bool over)
        {
            if (!falling)
            {
                Down = Math.Max(0f, Down - dt / Rises); if (Down > 0f) { stood = 0f; return; }
                stood = on ? stood + dt : Math.Max(0f, stood - dt * 0.6f); if (stood >= bears) { falling = true; gone = 0f; } return;
            }
            Down = Math.Min(1f, Down + dt / Falls); if (Down < 1f) return; gone += dt; if (gone >= away && !over) { falling = false; stood = 0f; }
        }
        /// <summary>As it was at first.</summary>
        public void Again() { stood = gone = Down = 0f; falling = false; }
    }
}
