// The clips of the sounds that belong to one place each (Core/SoundVoice.cs has how they are made, School.Voices.cs where they are). Each is
// made once, the first time somebody comes within reach of it, and not on the picture's own thread; until it is ready nothing is heard.
using System.Collections.Generic;
using System.Threading.Tasks;
using UnityEngine;

namespace AscendantDao.Game
{
    public static class SoundVoices
    {
        static readonly Dictionary<string, AudioClip> clips = new Dictionary<string, AudioClip>(); static readonly HashSet<string> making = new HashSet<string>();
        static readonly Queue<KeyValuePair<string, float[]>> done = new Queue<KeyValuePair<string, float[]>>();

        /// <summary>For the checks: how many clips there are.</summary>
        public static int Clips { get { return clips.Count; } }

        /// <summary>The clip of a sort, or null while it is being made. Asked a few times a second at most.</summary>
        public static AudioClip Clip(SoundVoice v)
        {
            lock (done) if (done.Count > 0) { var d = done.Dequeue(); making.Remove(d.Key); if (d.Value != null) { var made = AudioClip.Create("voice-" + d.Key, d.Value.Length, 1, SoundVoice.Rate, false); made.SetData(d.Value, 0); clips[d.Key] = made; } }
            AudioClip c; if (clips.TryGetValue(v.name, out c) && c != null) return c; if (Application.isBatchMode || !making.Add(v.name)) return null;
            Task.Run(() => { float[] f = null; try { f = v.Make(); } catch (System.Exception e) { Debug.LogException(e); } lock (done) done.Enqueue(new KeyValuePair<string, float[]>(v.name, f)); });
            return null;
        }

        /// <summary>One mouth in the world: from its place, a roof or the ground dulls it. It goes with what holds it.</summary>
        public static AudioSource Mouth(string name, Vector3 at, float near, float reach, out AudioLowPassFilter dull)
        {
            var go = new GameObject("Voice " + name); go.transform.position = at; var s = go.AddComponent<AudioSource>(); s.playOnAwake = false; s.spatialBlend = 1f; s.dopplerLevel = 0f; s.spread = 30f; s.volume = 0f; s.priority = 80;
            s.rolloffMode = AudioRolloffMode.Linear; s.minDistance = near; s.maxDistance = reach; dull = go.AddComponent<AudioLowPassFilter>(); dull.cutoffFrequency = 22000f; return s;
        }
    }
}
