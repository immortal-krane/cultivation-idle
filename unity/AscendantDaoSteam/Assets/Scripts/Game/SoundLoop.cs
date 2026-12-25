// A sound that goes on: rain, a market's murmur, the insects of a night. A recording laid end to end is known again after the third time:
// its one loud bird comes back like a clock, and where its end does not meet its beginning there is a step or a hole. So two sources take
// turns: each plays a part of the recording, begun and ended somewhere else every time, and passes softly into the other
// (SoundRules.Pass and Hearing). With one recording of eighteen seconds no two rounds are the same.
using AscendantDao.Crossplay;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class SoundLoop
    {
        /// <summary>How loud it should be, how fast it gets there (parts of the whole in a second), how high, and what a wall leaves of it (Hz).</summary>
        public float want, pace = 0.45f, pitch = 1f, cut = 22000f;
        /// <summary>The player's own say over all that goes on by itself: wind, rain, rivers, insects, a street's murmur (Settings.Around).</summary>
        public static float All = 1f;
        /// <summary>How loud it is now.</summary>
        public float Loud { get; private set; }
        public bool Silent { get { return Loud <= 0.001f && want <= 0f; } }
        /// <summary>For the checks: how many times one part has passed into the next.</summary>
        public int Joins { get; private set; }

        readonly GameObject root; readonly AudioSource[] two = new AudioSource[2]; readonly AudioLowPassFilter[] dull = new AudioLowPassFilter[2]; readonly double[] from = new double[2], until = new double[2]; readonly bool[] on = new bool[2];
        readonly double length, overlap; readonly float own; bool held = true;

        /// <summary>`space`: 0 all round the listener, 1 from a place. `own`: the height it is always played at, under `pitch`.</summary>
        public SoundLoop(AudioClip clip, string name, Transform under, float space, float own = 1f)
        {
            this.own = own; length = clip.length; overlap = SoundRules.Overlap(length); root = new GameObject(name); root.transform.SetParent(under, false);
            for (int i = 0; i < 2; i++)
            {
                var go = new GameObject(name + (i == 0 ? " a" : " b")); go.transform.SetParent(root.transform, false); var s = two[i] = go.AddComponent<AudioSource>();
                s.clip = clip; s.loop = false; s.playOnAwake = false; s.volume = 0f; s.spatialBlend = space; s.pitch = own; s.dopplerLevel = 0f; s.priority = 60; dull[i] = go.AddComponent<AudioLowPassFilter>();
            }
        }

        public bool Gone { get { return root == null; } }
        public Vector3 At { set { root.transform.position = value; } }
        /// <summary>From a place: all of it as near as `near`, none of it at `reach`. `wide`: over how many degrees it lies at its nearest.</summary>
        public void Reach(float near, float reach, float wide) { foreach (var s in two) { s.rolloffMode = AudioRolloffMode.Linear; s.minDistance = near; s.maxDistance = reach; s.spread = wide; } }

        /// <summary>Every frame.</summary>
        public void Run(float dt)
        {
            Loud = Mathf.MoveTowards(Loud, want, dt * pace);
            if (Silent) { if (!held) { held = true; for (int i = 0; i < 2; i++) { two[i].Stop(); on[i] = false; } } return; }
            held = false; if (!on[0] && !on[1]) Begin(0);
            float bend = 1f - Mathf.Exp(-3f * dt); int next = -1;
            for (int i = 0; i < 2; i++)
            {
                if (!on[i]) continue; var s = two[i]; double at = s.time;
                if (!s.isPlaying || at >= until[i]) { s.Stop(); s.volume = 0f; on[i] = false; if (!on[1 - i]) next = 1 - i; continue; } // a long picture can run past the end: the other begins now
                s.volume = Loud * All * (float)SoundRules.Hearing(at, from[i], until[i], overlap); s.pitch = Mathf.Lerp(s.pitch, own * pitch, bend); dull[i].cutoffFrequency = Mathf.Lerp(dull[i].cutoffFrequency, cut, bend);
                if (at >= until[i] - overlap && !on[1 - i]) next = 1 - i;
            }
            if (next >= 0) { Begin(next); Joins++; }
        }

        void Begin(int i)
        {
            SoundRules.Pass(length, Random.value, Random.value, out from[i], out until[i]); var s = two[i]; s.volume = 0f; s.pitch = on[1 - i] ? two[1 - i].pitch : own * pitch; dull[i].cutoffFrequency = on[1 - i] ? dull[1 - i].cutoffFrequency : cut;
            s.Play(); s.time = (float)from[i]; on[i] = true; if (!on[1 - i]) from[i] -= overlap; // nothing to pass from: as loud at once as it is wanted
        }

        public void Drop() { if (root != null) Object.Destroy(root); }
    }
}
