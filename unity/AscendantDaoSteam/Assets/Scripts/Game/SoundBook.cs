// The one list of sounds: Assets/Sounds/Resources/Sounds/book.txt. Each line says what is heard for one thing, how loud, how high and
// how far off. To change a sound, change its line. To drop it, put a # before it. No code and no scene has to be built again.
//
// A recording is fetched the first time it is wanted and never waited for: until it is in, whoever asked is told no and may
// play what it had before. At most Voices are heard at once out in the world; the least of them gives way to a greater one, and no
// recording is heard again soon while there is another, whoever it was heard from (SoundRules.cs).
// The Effects slider covers all of it (AudioListener.volume, Settings.cs).
using System;
using System.Collections.Generic;
using System.Globalization;
using AscendantDao.Crossplay;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class SoundBook : MonoBehaviour
    {
        /// <summary>One line of the list.</summary>
        public sealed class Entry { public string name; public string[] takes; public float loud = 1f, pitch = 1f, reach; public string extra = ""; internal bool[] inHand; }

        /// <summary>Who gives way to whom when too many would be heard at once.</summary>
        public enum Rank { Folk, Place, Beast, Fight }

        sealed class Mouth { public AudioSource source; public AudioLowPassFilter dull; public Transform follow; public Rank rank; public bool follows; }

        const int Voices = 12;
        /// <summary>By rank: how many at once, and for how many seconds a take of theirs is rested. A person is never cut off by another; a call or a beast by one twice as loud.</summary>
        static readonly int[] Most = { 2, 5, 5, 8 }; static readonly float[] Rests = { 40f, 25f, 4f, 3f };
        static readonly Dictionary<string, Entry> lines = new Dictionary<string, Entry>();
        static readonly Dictionary<string, string> arts = new Dictionary<string, string>();
        static readonly Dictionary<string, AudioClip> kept = new Dictionary<string, AudioClip>();
        static readonly Dictionary<string, ResourceRequest> coming = new Dictionary<string, ResourceRequest>();
        static readonly HashSet<string> missing = new HashSet<string>();
        static readonly List<string> arrived = new List<string>(); static readonly SoundRules.Memory lately = new SoundRules.Memory(); static readonly Func<int, int> dice = n => UnityEngine.Random.Range(0, n);
        static readonly Dictionary<string, AudioClip> paced = new Dictionary<string, AudioClip>(); static readonly Queue<string> pacedOrder = new Queue<string>(); const int Paced = 48;
        static SoundBook here;
        readonly List<Mouth> mouths = new List<Mouth>(); readonly List<SoundRules.Voice> voices = new List<SoundRules.Voice>(); AudioSource[] own; int turn; Transform ear;

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)]
        static void Boot()
        {
            lines.Clear(); arts.Clear(); kept.Clear(); coming.Clear(); missing.Clear(); lately.Clear(); paced.Clear(); pacedOrder.Clear(); here = null;
            if (Application.isBatchMode) return;
            var text = Resources.Load<TextAsset>("Sounds/book"); if (text == null) return;
            Read(text.text); var art = Resources.Load<TextAsset>("Sounds/arts"); if (art != null) ReadArts(art.text);
            var go = new GameObject("Sound book"); DontDestroyOnLoad(go); here = go.AddComponent<SoundBook>();
        }

        /// <summary>name | takes | loud | pitch | reach in metres | more. A line that cannot be read is passed over and said in the log.</summary>
        public static void Read(string text)
        {
            foreach (var raw in text.Split('\n'))
            {
                var line = raw.Trim(); if (line.Length == 0 || line[0] == '#') continue;
                var p = line.Split('|'); if (p.Length < 2) { Debug.LogWarning("[Sounds] cannot read: " + line); continue; }
                for (int i = 0; i < p.Length; i++) p[i] = p[i].Trim();
                var takes = p[1].Split(new[] { ' ' }, StringSplitOptions.RemoveEmptyEntries); if (takes.Length == 0) continue;
                lines[p[0]] = new Entry { name = p[0], takes = takes, loud = Number(p, 2, 1f), pitch = Mathf.Clamp(Number(p, 3, 1f), 0.3f, 2.5f), reach = Number(p, 4, 0f), extra = p.Length > 5 ? p[5] : "" };
            }
        }

        static float Number(string[] p, int i, float otherwise) { float f; return p.Length > i && float.TryParse(p[i], NumberStyles.Float, CultureInfo.InvariantCulture, out f) ? f : otherwise; }

        /// <summary>Which techniques sound like what: fire | Name; Name; Name.</summary>
        static void ReadArts(string text)
        {
            foreach (var raw in text.Split('\n')) { int bar = raw.IndexOf('|'); if (bar < 1 || raw[0] == '#') continue; string kind = raw.Substring(0, bar).Trim(); foreach (var n in raw.Substring(bar + 1).Split(';')) { var name = n.Trim(); if (name.Length > 0) arts[name] = kind; } }
        }

        public static Entry Line(string name) { Entry e; return lines.TryGetValue(name, out e) ? e : null; }
        public static bool Has(string name) { return lines.ContainsKey(name); }

        /// <summary>The line for a technique by its name; the plain one when nobody has said what it is made of.</summary>
        public static string Art(string technique) { string kind; if (technique == null || !arts.TryGetValue(technique, out kind)) kind = "none"; return Has("art." + kind) ? "art." + kind : "art.none"; }

        // ------------------------------------------------------------ fetching

        /// <summary>Fetched before they are wanted.</summary>
        public static void Ready(params string[] names) { foreach (var n in names) { var e = Line(n); if (e != null) foreach (var t in e.takes) Clip(t); } }

        /// <summary>A recording that is in and can be played now, or null: then it has been sent for.</summary>
        static AudioClip Clip(string take)
        {
            AudioClip c;
            if (kept.TryGetValue(take, out c)) { if (c == null) { kept.Remove(take); return null; } if (c.loadState == AudioDataLoadState.Failed) { kept.Remove(take); missing.Add(take); Debug.LogWarning("[Sounds] cannot be read: " + take); return null; } if (c.loadState == AudioDataLoadState.Unloaded) c.LoadAudioData(); return c.loadState == AudioDataLoadState.Loaded ? c : null; }
            if (here != null && !coming.ContainsKey(take) && !missing.Contains(take)) coming[take] = Resources.LoadAsync<AudioClip>("Sounds/" + take);
            return null;
        }

        /// <summary>
        /// The same recording drawn out or drawn together, at its own height (VoicePace.cs): made once and kept, the oldest given up. Unity lets go of the
        /// samples only of a recording that lies unpacked in memory (Editor/SoundImport.cs, DecompressOnLoad); of any other it is played as it is.
        /// </summary>
        static AudioClip Said(string take, AudioClip c, float longer)
        {
            if (Mathf.Abs(longer - 1f) < 0.03f || c.loadType != AudioClipLoadType.DecompressOnLoad || c.channels != 1 || c.length > 3f) return c;
            string key = take + "|" + Mathf.RoundToInt(longer * 100f); AudioClip p; if (paced.TryGetValue(key, out p) && p != null) return p;
            var x = new float[c.samples]; if (!c.GetData(x, 0)) return c; var y = VoicePace.Stretch(x, c.frequency, longer); p = AudioClip.Create(key, y.Length, 1, c.frequency, false); p.SetData(y, 0);
            if (pacedOrder.Count >= Paced) { string old = pacedOrder.Dequeue(); AudioClip o; if (paced.TryGetValue(old, out o)) { paced.Remove(old); if (o != null) Destroy(o); } }
            paced[key] = p; pacedOrder.Enqueue(key); return p;
        }
        /// <summary>One more of a line's takes made ready at this length, before anybody speaks; true when all that can be are.</summary>
        public static bool ReadyAt(string name, float longer) { var e = Line(name); if (e == null) return true; foreach (var t in e.takes) { var c = Clip(t); if (c == null) { if (!missing.Contains(t)) return false; continue; } if (paced.ContainsKey(t + "|" + Mathf.RoundToInt(longer * 100f))) continue; if (Said(t, c, longer) != c) return false; } return true; }

        void Update()
        {
            if (coming.Count > 0)
            {
                arrived.Clear(); foreach (var c in coming) if (c.Value.isDone) arrived.Add(c.Key);
                foreach (var t in arrived) { var c = coming[t].asset as AudioClip; coming.Remove(t); if (c == null) { missing.Add(t); Debug.LogWarning("[Sounds] no recording " + t); } else { kept[t] = c; if (c.loadState == AudioDataLoadState.Unloaded) c.LoadAudioData(); } }
            }
            foreach (var m in mouths) if (m.follows && m.source.isPlaying) { if (m.follow != null) m.source.transform.position = m.follow.position; else m.follows = false; }
        }

        /// <summary>One of its takes that is in, by the rule of SoundRules.Choose; the others are sent for. `orNone`: none where every one of them was heard just now.</summary>
        static AudioClip Pick(Entry e, float rest, bool orNone, out string take)
        {
            int n = e.takes.Length; if (e.inHand == null) e.inHand = new bool[n]; for (int i = 0; i < n; i++) e.inHand[i] = Clip(e.takes[i]) != null;
            int k = SoundRules.Choose(e.takes, e.inHand, lately, Time.unscaledTimeAsDouble, rest, dice, orNone); take = k >= 0 ? e.takes[k] : null; return k >= 0 ? Clip(take) : null;
        }

        // ------------------------------------------------------------ playing

        /// <summary>The cultivator's own sounds, heard from nowhere but themselves. False when there is none to play yet: then play what there was.</summary>
        public static bool Play(string name, float loud = 1f, float pitch = 1f)
        {
            var e = Line(name); if (e == null || here == null) return false; string take; var c = Pick(e, 4f, false, out take); if (c == null) return false; lately.Heard(take, Time.unscaledTimeAsDouble);
            if (here.own == null) { here.own = new AudioSource[4]; for (int i = 0; i < 4; i++) { var s = here.own[i] = here.gameObject.AddComponent<AudioSource>(); s.playOnAwake = false; s.spatialBlend = 0f; s.priority = 30; } }
            // Each source has one pitch for all it plays: four of them in turn, so a new sound does not bend the last.
            var o = here.own[here.turn++ % here.own.Length]; o.pitch = e.pitch * pitch * UnityEngine.Random.Range(0.95f, 1.05f); o.PlayOneShot(c, e.loud * loud * UnityEngine.Random.Range(0.85f, 1f)); return true;
        }

        /// <summary>Work done by hand: the sound of this craft, or the sound any work makes.</summary>
        public static bool Hand(string what, float loud, float pitch)
        {
            string craft = Craft(); pitch = 1f + (pitch - 1f) * 0.3f; // the callers' pitches were for sounds made by code: a real one bears less
            return craft != null && Has("hand." + craft + "." + what) ? Play("hand." + craft + "." + what, loud, pitch) : Play("hand." + what, loud, pitch);
        }
        public static void ReadyHand(string what) { if (here == null) return; string end = "." + what; foreach (var e in lines) if (e.Key.StartsWith("hand.", StringComparison.Ordinal) && e.Key.EndsWith(end, StringComparison.Ordinal)) foreach (var t in e.Value.takes) Clip(t); }

        static string Craft()
        {
            var a = Acts.Here; var s = a != null && a.Hands != null ? a.Hands.Scene : null; if (s == null) return null; var n = s.GetType().Name; string craft = n.EndsWith("Scene", StringComparison.Ordinal) ? n.Substring(0, n.Length - 5) : n;
            if (craft == "Pot" && s.site != null && s.site.look == "cuisine") craft = "Cook"; // a kind of Pot
            return craft;
        }

        /// <summary>Something out in the world, heard from where it is. `own` is that one's own height of voice, over the line's. `open`: no wall is ever between (a door is in the wall itself). `again`: better one heard just now than none. `longer`: how much it is drawn out; `waver`: how far its height goes up and down by chance. False when it was not played.</summary>
        public static bool At(string name, Vector3 at, Rank rank, float loud = 1f, float own = 1f, Transform follow = null, bool open = false, bool again = true, float longer = 1f, float waver = 0.04f)
        {
            var e = Line(name); if (e == null || here == null || e.reach <= 0f) return false;
            var ear = here.Ear(); if (ear == null || (ear.position - at).sqrMagnitude > e.reach * e.reach) return false;
            string take; var c = Pick(e, Rests[(int)rank], !again, out take); if (c == null) return false; bool wall = !open && Behind(at); float near = Mathf.Max(1.5f, e.reach * 0.12f), full = Mathf.Clamp01(e.loud * loud * UnityEngine.Random.Range(0.85f, 1f)) * (wall ? 0.35f : 1f);
            var m = here.Free(rank, full * (float)SoundRules.Carries((ear.position - at).magnitude, near, e.reach)); if (m == null) return false; lately.Heard(take, Time.unscaledTimeAsDouble);
            var s = m.source; s.Stop(); s.priority = 128 - 25 * (int)rank; m.rank = rank; m.follow = follow; m.follows = follow != null; s.transform.position = at;
            s.minDistance = near; s.maxDistance = e.reach; s.pitch = e.pitch * own * UnityEngine.Random.Range(1f - waver, 1f + waver);
            m.dull.cutoffFrequency = wall ? 1400f : 22000f; s.volume = full;
            s.clip = Said(take, c, longer); s.Play(); return true;
        }

        /// <summary>The cultivator is in a building the sound is not in, or the other way round. Asked of the buildings, not of the
        /// weather's map of roofs: that one is only good near by, and eaves or an awning are a roof but no wall.</summary>
        static bool Behind(Vector3 at)
        {
            if (Underground.Now != null) return false; Doorway you = null, it = null;
            foreach (var d in Doorway.All) { if (d.Occupied) you = d; if (it == null && (d.transform.position - at).sqrMagnitude < 3600f && d.Inside(at)) it = d; }
            return you != it;
        }

        Transform Ear() { if (ear == null) { var l = FindAnyObjectByType<AudioListener>(); ear = l != null ? l.transform : null; } return ear; }

        /// <summary>A mouth nobody is using, or the softest of those that matter less (SoundRules.Give). Null: this one is not heard.</summary>
        Mouth Free(Rank rank, float loud)
        {
            voices.Clear(); foreach (var m in mouths) { var o = m.source; bool busy = o.isPlaying; voices.Add(new SoundRules.Voice { busy = busy, rank = (int)m.rank, loud = busy ? o.volume * SoundRules.Carries((ear.position - o.transform.position).magnitude, o.minDistance, o.maxDistance) : 0.0 }); }
            int k = SoundRules.Give(voices, (int)rank, loud, Voices, Most[(int)rank], rank != Rank.Folk); if (k < 0) return null; if (k < mouths.Count) return mouths[k];
            var go = new GameObject("Mouth " + mouths.Count); go.transform.SetParent(transform, false); var s = go.AddComponent<AudioSource>(); s.playOnAwake = false; s.spatialBlend = 1f; s.dopplerLevel = 0f; s.spread = 30f; s.rolloffMode = AudioRolloffMode.Linear;
            var free = new Mouth { source = s, dull = go.AddComponent<AudioLowPassFilter>() }; mouths.Add(free); return free;
        }

        /// <summary>A recording by the name of its line, for one who plays it themselves (a loop, a land's call). `waits`: there is one, and it is on its way.</summary>
        public static AudioClip Take(string name, out bool waits) { waits = false; var e = Line(name); if (e == null || here == null) return null; string take; var c = Pick(e, 25f, false, out take); if (c != null) lately.Heard(take, Time.unscaledTimeAsDouble); else foreach (var t in e.takes) if (!missing.Contains(t)) waits = true; return c; }

        /// <summary>Every line whose name begins so, in the order of the list.</summary>
        public static List<Entry> Under(string begins) { var found = new List<Entry>(); foreach (var e in lines) if (e.Key.StartsWith(begins, StringComparison.Ordinal)) found.Add(e.Value); return found; }

        /// <summary>For the checks: how many are heard out in the world now.</summary>
        public static int Heard { get { int n = 0; if (here != null) foreach (var m in here.mouths) if (m.source.isPlaying) n++; return n; } }
    }
}
