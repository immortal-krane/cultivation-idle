// What is recorded of each land: its birds and beasts far off, a cart, the frogs at night, and the murmur of a market. The lines are
// place.<land>.<number> in the list; the last column says when and where: "wild 6-19 40-110" is by day, away from the houses, 40 to 110
// seconds between two; "loop 18-5" goes on softly all night. It lies over Soundscape.cs and LandSound.cs, and is still where they are.
using System;
using System.Collections.Generic;
using System.Globalization;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class SoundPlaces : MonoBehaviour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        static void Boot() { if (Application.isBatchMode || SoundBook.Under("place.").Count == 0) return; var go = new GameObject("Sounds of places"); DontDestroyOnLoad(go); go.AddComponent<SoundPlaces>(); }

        sealed class Call { public string name, where; public float from, until, least, most, due; }
        sealed class Loop { public AudioSource source; public AudioLowPassFilter dull; public float want; }
        readonly List<Call> calls = new List<Call>(); readonly Dictionary<string, Loop> loops = new Dictionary<string, Loop>(); readonly Dictionary<string, float> want = new Dictionary<string, float>(); readonly List<string> silent = new List<string>();
        Rig rig; string land = ""; float look, nextOf, cut = 22000f;

        static bool Within(float hour, float from, float until) { return from <= until ? hour >= from && hour < until : hour >= from || hour < until; }
        static float Over(float a, float b, float x) { return Mathf.SmoothStep(0f, 1f, Mathf.InverseLerp(a, b, x)); }

        void Update()
        {
            if (Time.unscaledTime >= look) { look = Time.unscaledTime + 0.25f; Look(); }
            float dt = Mathf.Min(Time.unscaledDeltaTime, 0.1f); silent.Clear();
            foreach (var l in loops)
            {
                var s = l.Value.source; s.volume = Mathf.MoveTowards(s.volume, l.Value.want, dt * 0.08f); l.Value.dull.cutoffFrequency = Mathf.Lerp(l.Value.dull.cutoffFrequency, cut, 1f - Mathf.Exp(-3f * dt));
                if (l.Value.want <= 0f && s.volume <= 0f) silent.Add(l.Key);
            }
            foreach (var n in silent) { Destroy(loops[n].source.gameObject); loops.Remove(n); }
        }

        void Look()
        {
            if (rig == null) { rig = FindAnyObjectByType<Rig>(); if (rig == null || rig.walker == null) { rig = null; return; } }
            string now = TileStreamer.HereId ?? ""; if (now != land) { land = now; Learn(); }
            var w = rig.walker; var at = w.transform.position; var sky = Weather.Here; float hour = DayClock.Now != null ? DayClock.Now.hour : 10f; bool below = Underground.Now != null, roofed = !below && sky != null && sky.Sheltered(at);
            float rain = sky != null && sky.Now.falls == Weather.Falls.Rain ? sky.Falling : 0f, over = w.world != null && w.Flying ? Mathf.Max(0f, at.y - w.world.CoarseHeight(at.x, at.z)) : 0f, low = 1f - Over(30f, 130f, over), wall = roofed ? 0.35f : 1f; cut = roofed ? 1400f : 22000f;
            var c = Land.Now != null ? Land.Now.crowd : null; float street = c != null && c.isActiveAndEnabled ? Over(3f, 34f, c.LiveCount) * low : 0f; bool fight = Hunts.Here != null && Hunts.Here.Threatened;

            want.Clear(); foreach (var l in loops) l.Value.want = 0f;
            if (!below) foreach (var k in calls) if (k.where == "loop" && Within(hour, k.from, k.until)) Want(k.name, low * wall * (1f - 0.7f * street) * (1f - 0.7f * rain));
            // A market's murmur: only where many are about by day, and never so near that a word could be made out.
            if (!below && Within(hour, 6f, 20.5f)) Want("town.murmur", Over(0.45f, 1f, street) * (roofed ? 0.3f : 1f) * (1f - 0.6f * rain));
            if (below && !AbodeHome.Inside && (land == "leviathanCoast" || land == "thousandIsles")) Want("cave.sea", 1f);
            if (below && LandSound.Drips(land, Underground.Now.room)) Want("cave.drip", 1f);

            if (below || roofed || fight || over > 25f || Time.time < nextOf) return;
            foreach (var k in calls)
            {
                if (k.where == "loop" || Time.time < k.due) continue;
                if (!Within(hour, k.from, k.until) || k.where == "town" && street < 0.25f || k.where == "wild" && street > 0.35f || UnityEngine.Random.value < rain * 0.7f) { k.due = Time.time + 4f; continue; }
                float a = UnityEngine.Random.value * Mathf.PI * 2f, far = UnityEngine.Random.Range(24f, 46f);
                if (!SoundBook.At(k.name, at + new Vector3(Mathf.Sin(a) * far, k.where == "town" ? 1.5f : UnityEngine.Random.Range(2f, 9f), Mathf.Cos(a) * far), SoundBook.Rank.Place)) { k.due = Time.time + 2f; continue; }
                k.due = Time.time + UnityEngine.Random.Range(k.least, k.most); nextOf = Time.time + 6f; return;
            }
        }

        /// <summary>This land's own lines, each due some way into its first wait: nobody is met by all of them at once.</summary>
        void Learn()
        {
            calls.Clear(); if (land.Length == 0) return;
            foreach (var e in SoundBook.Under("place." + land + "."))
            {
                var p = e.extra.Split(new[] { ' ' }, StringSplitOptions.RemoveEmptyEntries); var c = new Call { name = e.name, where = p.Length > 0 ? p[0] : "any", until = 24f, least = 60f, most = 150f };
                if (p.Length > 1) Two(p[1], ref c.from, ref c.until); if (p.Length > 2) Two(p[2], ref c.least, ref c.most); c.due = Time.time + UnityEngine.Random.Range(0.2f, 0.8f) * c.most; calls.Add(c); if (c.where != "loop") SoundBook.Ready(e.name);
            }
        }

        static void Two(string s, ref float a, ref float b) { var p = s.Split('-'); float x, y; if (p.Length == 2 && float.TryParse(p[0], NumberStyles.Float, CultureInfo.InvariantCulture, out x) && float.TryParse(p[1], NumberStyles.Float, CultureInfo.InvariantCulture, out y)) { a = x; b = y; } }

        void Want(string name, float much)
        {
            var e = SoundBook.Line(name); if (e == null) return; Loop l;
            if (!loops.TryGetValue(name, out l))
            {
                if (much * e.loud < 0.005f) return; bool waits; var c = SoundBook.Take(name, out waits); if (c == null) return;
                var go = new GameObject(name); go.transform.SetParent(transform, false); var s = go.AddComponent<AudioSource>(); s.clip = c; s.loop = true; s.playOnAwake = false; s.spatialBlend = 0f; s.volume = 0f; s.pitch = e.pitch; l = loops[name] = new Loop { source = s, dull = go.AddComponent<AudioLowPassFilter>() }; s.time = UnityEngine.Random.value * c.length * 0.9f; s.Play();
            }
            l.want = Mathf.Clamp01(much) * e.loud;
        }
    }
}
