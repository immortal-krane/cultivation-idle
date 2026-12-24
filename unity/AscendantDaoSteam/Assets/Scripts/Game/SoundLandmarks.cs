// The eight sounds that belong to one place each and to nothing else: seven of the wonders (Wonders.cs) and the warning of a beast
// that is about to strike (BlowRings.cs). Those files make them and say when; here is the one table of where each is heard from, and
// what a roof or the ground leaves of it: a bell over the snow came into a house, and into a mine, as if there were no wall.
// Only how clear they are is changed, never when they sound. `node scripts/check-sounds.mjs` holds the table against the code.
using System;
using System.Collections.Generic;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class SoundLandmarks : MonoBehaviour
    {
        /// <summary>One of them: its recording's name in the code, its place's id ("" where it has none), the metres to which it is heard whole and at all, and what a house and the ground leave of it (Hz).</summary>
        public sealed class Mark { public string name, voice, place; public float near, reach, house, ground; }

        public static readonly Mark[] All =
        {
            new Mark { name = "the bell under the ice", voice = "ice-bell", place = "hpFrozenBell", near = 30f, reach = 900f, house = 700f, ground = 250f },     // a gust, then four to seven minutes
            new Mark { name = "the monastery bell", voice = "temple-bell", place = "", near = 60f, reach = 1500f, house = 900f, ground = 300f },                 // three strokes at 6, 12 and 18, and by hand
            new Mark { name = "the mill that grinds alone", voice = "mill-grind", place = "hpMillersWheel", near = 4f, reach = 70f, house = 900f, ground = 250f }, // goes on
            new Mark { name = "the coin that falls", voice = "coin-fall", place = "hpDebtorsWell", near = 1.5f, reach = 28f, house = 1200f, ground = 400f },      // within 14 m, each 14 to 30 s
            new Mark { name = "the island's breath", voice = "isle-breath", place = "hpTurtleIsle", near = 12f, reach = 120f, house = 500f, ground = 200f },      // in time with its rising
            new Mark { name = "the chime of the fens", voice = "fen-chime", place = "hpLanternBridge", near = 6f, reach = 90f, house = 1400f, ground = 400f },    // in the dark, each 18 to 40 s
            new Mark { name = "the draught of the well", voice = "well-draught", place = "hpSkyWell", near = 2f, reach = 34f, house = 600f, ground = 300f },      // goes on
            new Mark { name = "the wolf's warning", voice = "growl", place = "", near = 4f, reach = 45f, house = 1400f, ground = 22000f },                        // as a beast draws back; a den is one room with it
        };

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        static void Boot() { if (Application.isBatchMode) return; var go = new GameObject("Sounds of landmarks"); DontDestroyOnLoad(go); go.AddComponent<SoundLandmarks>(); }

        sealed class One { public AudioLowPassFilter dull; public Mark mark; }
        readonly Dictionary<AudioSource, One> known = new Dictionary<AudioSource, One>(); readonly List<AudioSource> gone = new List<AudioSource>(), here = new List<AudioSource>(); float look; Rig rig; BlowRings rings;

        void LateUpdate()
        {
            if (Time.unscaledTime >= look) { look = Time.unscaledTime + 0.5f; Seek(); } if (known.Count == 0) return;
            var sky = Weather.Here; bool below = Underground.Now != null, roofed = !below && rig != null && rig.walker != null && sky != null && sky.Sheltered(rig.walker.transform.position); float part = 1f - Mathf.Exp(-3f * Mathf.Min(Time.unscaledDeltaTime, 0.1f));
            foreach (var k in known.Values) if (k.dull != null) k.dull.cutoffFrequency = Mathf.Lerp(k.dull.cutoffFrequency, below ? k.mark.ground : roofed ? k.mark.house : 22000f, part);
        }

        /// <summary>Those that are awake: each on the thing that makes it.</summary>
        void Seek()
        {
            if (rig == null) rig = FindAnyObjectByType<Rig>(); if (rings == null) rings = FindAnyObjectByType<BlowRings>();
            gone.Clear(); foreach (var s in known.Keys) if (s == null) gone.Add(s); foreach (var s in gone) known.Remove(s);
            if (Wonders.Here != null) Of(Wonders.Here.transform); if (rings != null) Of(rings.transform);
        }

        void Of(Transform root)
        {
            root.GetComponentsInChildren(true, here);
            foreach (var s in here)
            {
                if (s.clip == null || known.ContainsKey(s)) continue; var mark = Array.Find(All, m => m.voice == s.clip.name); if (mark == null) { known[s] = new One(); continue; }
                var dull = s.GetComponent<AudioLowPassFilter>(); if (dull == null) { dull = s.gameObject.AddComponent<AudioLowPassFilter>(); dull.cutoffFrequency = 22000f; } known[s] = new One { dull = dull, mark = mark };
            }
            here.Clear();
        }
    }
}
