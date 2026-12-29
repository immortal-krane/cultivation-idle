// What each land sounds like beside the others: how much of the common birds, fields, night insects and wind it has, and what
// is heard there now and then, from somewhere about. The voices are made by code (LandVoice.cs) until there are recordings:
// put one in Assets/Models/sounds as land-<voice>-0.ogg and it is used instead, with nothing here changed.
//
// Nothing here is an object of the world: a call comes from a little way off, never from behind the ear, never in a fight,
// under a roof, or high in the air, and seldom enough that a land may be quiet. But a frog calls from the water and a pole creaks
// where a boat may lie: a call that needs a place of its own comes from one, or not at all (SoundWorks.Place). What belongs to a
// thing, such as a smith's hammer, is not here: that is heard from the thing itself (SoundWorks.cs).
using System.Collections.Generic;
using System.Threading.Tasks;
using AscendantDao.Crossplay;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class LandSound
    {
        /// <summary>Where a call belongs: among people, away from them, or either.</summary>
        public enum Where { Town, Wild, Any }

        public sealed class Call { public string voice; public Where where; public float from, until; /* hours; from > until: over midnight */ public float least, most; /* seconds between */ public float loud, low, high; /* pitch */ public SoundWorks.By by; }
        public sealed class Air { public float birds, country, night, insects, wind, dull; /* the wind's upper end, Hz */ public bool sea; public Call[] calls; }

        static Call C(string voice, Where where, float from, float until, float least, float most, float loud, float low, float high, SoundWorks.By by = SoundWorks.By.Anywhere) { return new Call { by = by, voice = voice, where = where, from = from, until = until, least = least, most = most, loud = loud, low = low, high = high }; }
        static Air A(float birds, float country, float night, float insects, float wind, float dull, bool sea, params Call[] calls) { return new Air { birds = birds, country = country, night = night, insects = insects, wind = wind, dull = dull, sea = sea, calls = calls }; }

        /// <summary>By the land's id. The first two numbers of the two bare lands are as they were (0.15 and 0.35).</summary>
        static readonly Dictionary<string, Air> Lands = new Dictionary<string, Air>
        {
            { "azureFoothills", A(1.0f, 1.0f, 1.0f, 0.0f, 0.03f, 6000f, false, C("knock", Where.Wild, 6, 19, 25, 70, 0.22f, 0.9f, 1.15f), C("bell", Where.Town, 6, 20, 90, 200, 0.18f, 0.95f, 1.05f)) },
            { "willowmere", A(1.0f, 1.0f, 1.2f, 0.12f, 0.03f, 6000f, false, C("frog", Where.Wild, 18, 5, 8, 30, 0.2f, 1.0f, 1.35f, SoundWorks.By.Water)) },
            { "blackwindMarsh", A(0.45f, 0.5f, 1.2f, 0.16f, 0.06f, 2500f, false, C("frog", Where.Any, 17, 7, 4, 16, 0.28f, 0.7f, 1.1f, SoundWorks.By.Water), C("creak", Where.Any, 0, 24, 30, 80, 0.2f, 0.8f, 1.0f)) },
            { "redDust", A(0.5f, 0.6f, 0.6f, 0.0f, 0.09f, 5000f, false, C("clank", Where.Any, 6, 20, 14, 45, 0.24f, 0.85f, 1.3f)) },
            { "emberWastes", A(0.2f, 0.25f, 0.3f, 0.0f, 0.1f, 2200f, false, C("vent", Where.Wild, 0, 24, 18, 55, 0.26f, 0.7f, 1.0f)) },
            { "frostpeak", A(0.15f, 0.35f, 0.0f, 0.0f, 0.14f, 9000f, false, C("crack", Where.Wild, 0, 24, 35, 110, 0.26f, 0.7f, 1.0f)) },
            { "kunlun", A(0.4f, 0.4f, 0.25f, 0.0f, 0.17f, 7000f, false, C("stone", Where.Any, 0, 24, 25, 80, 0.16f, 0.8f, 1.2f)) },
            { "mirageSands", A(0.1f, 0.12f, 0.2f, 0.0f, 0.08f, 3200f, false, C("clank", Where.Any, 7, 21, 60, 160, 0.14f, 0.7f, 0.9f)) },
            { "leviathanCoast", A(0.35f, 0.3f, 0.35f, 0.0f, 0.12f, 6500f, true, C("creak", Where.Town, 0, 24, 12, 40, 0.24f, 0.75f, 1.05f, SoundWorks.By.Water)) },
            { "soulValley", A(0.15f, 0.35f, 0.3f, 0.0f, 0.12f, 1800f, false, C("hush", Where.Any, 19, 6, 30, 90, 0.2f, 0.7f, 1.05f)) },
            { "venomJungle", A(0.7f, 0.7f, 1.3f, 0.3f, 0.02f, 2000f, false, C("drip", Where.Wild, 0, 24, 6, 22, 0.16f, 0.9f, 1.3f), C("frog", Where.Wild, 18, 6, 10, 35, 0.2f, 1.2f, 1.6f, SoundWorks.By.Water)) },
            { "thousandIsles", A(0.6f, 0.5f, 0.6f, 0.06f, 0.07f, 7500f, true, C("bell", Where.Town, 5, 21, 40, 120, 0.16f, 1.5f, 1.7f), C("creak", Where.Town, 0, 24, 18, 50, 0.2f, 0.9f, 1.2f, SoundWorks.By.Water)) },
            { "ghostlightFens", A(0.2f, 0.3f, 0.7f, 0.05f, 0.05f, 1700f, false, C("drip", Where.Any, 0, 24, 10, 35, 0.14f, 0.8f, 1.1f), C("bell", Where.Any, 19, 5, 80, 200, 0.12f, 0.7f, 0.8f)) },
            { "fallenBattlefield", A(0.2f, 0.25f, 0.4f, 0.0f, 0.15f, 3000f, false, C("clank", Where.Wild, 0, 24, 30, 90, 0.16f, 0.55f, 0.75f), C("creak", Where.Any, 0, 24, 25, 70, 0.2f, 0.65f, 0.9f)) },
            { "cloudpiercer", A(0.7f, 0.4f, 0.2f, 0.0f, 0.18f, 9000f, false, C("bell", Where.Any, 5, 20, 70, 180, 0.16f, 0.8f, 0.85f)) },
            { "southernWilds", A(0.9f, 0.9f, 1.2f, 0.2f, 0.04f, 2600f, false, C("call", Where.Wild, 17, 7, 45, 130, 0.24f, 0.75f, 1.05f), C("crack", Where.Wild, 0, 24, 50, 140, 0.13f, 0.5f, 0.65f)) },
        };
        static readonly Air Plain = A(1f, 1f, 1f, 0f, 0.03f, 6000f, false);
        static readonly Call Dripping = C("drip", Where.Any, 0, 24, 5, 18, 0.22f, 0.75f, 1.2f);

        /// <summary>Lands whose mines are dry. A spring drips anywhere; what is no cave (the cave abode, a buried court) nowhere.</summary>
        static readonly HashSet<string> Dry = new HashSet<string> { "mirageSands", "emberWastes", "redDust", "fallenBattlefield" };
        public static bool Drips(string land, string room)
        {
            if (room == null || !room.StartsWith("Rooms/cavern")) return false;
            return room.EndsWith("cavernSpring") || !Dry.Contains(land ?? "") && !room.Contains("Court");
        }

        public static Air Of(string land) { Air a; return land != null && Lands.TryGetValue(land, out a) ? a : Plain; }

        readonly Transform under; readonly System.Func<string, AudioClip> recorded;
        readonly AudioSource[] mouths = new AudioSource[3]; int turn; float nextOf; Call[] now = new Call[0]; float[] due = new float[0]; string land = "";
        readonly Dictionary<string, AudioClip> made = new Dictionary<string, AudioClip>(); readonly HashSet<string> making = new HashSet<string>();
        readonly Queue<KeyValuePair<string, float[]>> done = new Queue<KeyValuePair<string, float[]>>();

        public LandSound(Transform under, System.Func<string, AudioClip> recorded)
        {
            this.under = under; this.recorded = recorded;
            for (int i = 0; i < mouths.Length; i++)
            {
                var s = new GameObject("Land call " + i).AddComponent<AudioSource>(); s.transform.SetParent(under, false); s.playOnAwake = false; s.spatialBlend = 1f; s.dopplerLevel = 0f; s.spread = 40f;
                s.rolloffMode = AudioRolloffMode.Linear; s.minDistance = 12f; s.maxDistance = 110f; mouths[i] = s;
            }
        }

        /// <summary>A voice: the recording where there is one, else the one made by code; null while it is being made.</summary>
        public AudioClip Voice(string name)
        {
            AudioClip c; if (made.TryGetValue(name, out c)) return c;
            c = recorded("land-" + name + "-0"); if (c != null) return made[name] = c;
            bool waits; c = SoundBook.Take("land." + name, out waits); if (c != null || waits) return c; // one take or another, so it is not kept here
            if (making.Add(name)) Task.Run(() => { var d = new LandVoice().Make(name); var f = new float[d.Length]; for (int i = 0; i < d.Length; i++) f[i] = (float)d[i]; lock (done) done.Enqueue(new KeyValuePair<string, float[]>(name, f)); });
            return null;
        }

        /// <summary>The list's line for a voice while its recording is the one heard, or null: how loud and how high it says counts too.</summary>
        public SoundBook.Entry Line(string name) { return made.ContainsKey(name) ? null : SoundBook.Line("land." + name); }

        /// <summary>One finished voice a look becomes a clip: the filling is a copy, the sums were done elsewhere.</summary>
        void Fill()
        {
            KeyValuePair<string, float[]> d; lock (done) { if (done.Count == 0) return; d = done.Dequeue(); }
            var c = AudioClip.Create("land-" + d.Key, d.Value.Length, 1, LandVoice.Rate, false); c.SetData(d.Value, 0); made[d.Key] = c;
        }

        /// <summary>Looked at a few times a second. `cave`: under the ground, where water drips. `still`: nothing calls now (a roof, a fight, high up, at home).</summary>
        public void Look(string id, Vector3 at, TileStreamer world, float hour, float street, float rain, bool cave, bool still)
        {
            Fill(); string here = cave ? "cave" : id ?? "";
            if (here != land)
            {
                land = here; now = cave ? new[] { Dripping } : Of(id).calls; due = new float[now.Length];
                for (int i = 0; i < now.Length; i++) { due[i] = Time.time + Random.Range(0.3f, 1f) * now[i].most; Voice(now[i].voice); }
            }
            for (int i = 0; i < now.Length; i++)
            {
                var c = now[i]; if (Time.time < due[i]) continue;
                bool hours = SoundRules.Within(hour, c.from, c.until);
                bool place = c.where == Where.Any || (c.where == Where.Town) == street > 0.25f;
                if (still || !hours || !place || Time.time < nextOf || Time.time < SoundWorks.Next || Random.value < rain * 0.7f) { due[i] = Time.time + 3f; continue; }
                var clip = Voice(c.voice); if (clip == null) { due[i] = Time.time + 1f; continue; }
                var s = mouths[turn % mouths.Length]; if (s.isPlaying) { due[i] = Time.time + 1f; continue; } Vector3 from;
                if (cave) { float a = Random.value * Mathf.PI * 2f, far = Random.Range(6f, 18f); from = at + new Vector3(Mathf.Sin(a) * far, Random.Range(1f, 5f), Mathf.Cos(a) * far); }
                else if (!SoundWorks.Place(c.by, at, world, 22f, 65f, c.by == SoundWorks.By.Anywhere ? Random.Range(1f, 5f) : 0.4f, out from)) { due[i] = Time.time + 5f; continue; }
                due[i] = Time.time + clip.length + Random.Range(c.least, c.most); nextOf = Time.time + 2.5f; SoundWorks.Next = Time.time + 2f; turn++;
                s.transform.position = from; var line = Line(c.voice); s.pitch = Random.Range(c.low, c.high) * (line != null ? line.pitch : 1f); s.volume = c.loud * (line != null ? line.loud : 1f); s.clip = clip; s.Play();
            }
        }

        // ---- The marsh's water and the spirit water have a voice of their own over whatever runs: a still pool is heard from nowhere else.

        /// <summary>The voice of the water of a land, or null where it is water like any other. -nomarshvoice: none has one.</summary>
        public static string WaterVoiceOf(string land) { return NoWaterVoice ? null : land == "blackwindMarsh" || land == "ghostlightFens" ? "slough-loop" : land == "soulValley" ? "spirit-loop" : null; }
        static readonly bool NoWaterVoice = Route.Flag("-nomarshvoice");

        readonly bool[] pool = new bool[16]; int asked;
        /// <summary>How much water lies close about, 0 to 1: two places are looked at each time, eight ways, near and a little farther.</summary>
        public float Pools(Vector3 at)
        {
            for (int n = 0; n < 2; n++)
            {
                int k = asked = (asked + 1) % 16; float a = k % 8 * Mathf.PI / 4f, far = k < 8 ? 6f : 18f; bool hot; float level = Waters.Over(at + new Vector3(Mathf.Sin(a) * far, 0, Mathf.Cos(a) * far), out hot);
                pool[k] = !hot && level > at.y - 4f && level < at.y + 2f;
            }
            float sum = 0f; for (int k = 0; k < 16; k++) if (pool[k]) sum += k < 8 ? 1.6f : 1f; return Mathf.Clamp01(sum / 6f);
        }

        // ---- The sea, which lies level and so is heard by none of the rivers' places (WaterSound.cs).

        readonly bool[] wet = new bool[16]; int ask;
        /// <summary>How much of what lies about is open sea, 0 to 1: two places are looked at each time, eight ways, near and far.</summary>
        public float Sea(Vector3 at)
        {
            for (int n = 0; n < 2; n++)
            {
                int k = ask = (ask + 1) % 16; float a = k % 8 * Mathf.PI / 4f, far = k < 8 ? 14f : 42f; bool hot; float level = Waters.Over(at + new Vector3(Mathf.Sin(a) * far, 0, Mathf.Cos(a) * far), out hot);
                wet[k] = !hot && level > -0.4f && level < 0.6f; // the world's one sea lies just under 0.05 (FoothillsGround.cs)
            }
            float sum = 0f; for (int k = 0; k < 16; k++) if (wet[k]) sum += k < 8 ? 1.6f : 1f; return Mathf.Clamp01(sum / 9f) * (1f - Mathf.InverseLerp(25f, 90f, at.y));
        }
    }
}
