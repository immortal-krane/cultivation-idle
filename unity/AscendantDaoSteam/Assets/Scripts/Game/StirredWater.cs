// The water tells of a terror before one sees it. Where the terror of a lair by the water is at home and somebody comes near on foot,
// rings begin over one spot, the water there sinks and draws back from its bank, stands a moment, boils up, comes back a little too far
// and lies still again. Once for each coming: it is told anew only after they have been well away.
//
// It is only a look and a sound. The water's height for whoever wades (Waters.cs), the terror and its fight know nothing of it, and
// nothing is asked, given or saved. The picture is in Water.shader (_Stirred, _StirredHow): one spot at a time in the whole world.
//
// Another place may use it for itself: StirredWater.Begin(at, radius, pull), with `at` on the water. -nostir plays without it.
using System.Collections.Generic;
using System.Threading.Tasks;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class StirredWater : MonoBehaviour
    {
        /// <summary>How wide the water stirs, how many metres it draws back, and from how far off it is worth seeing.</summary>
        struct How { public float radius, pull, from; public How(float radius, float pull, float from) { this.radius = radius; this.pull = pull; this.from = from; } }
        static readonly Dictionary<string, How> Lairs = new Dictionary<string, How>
        {
            { "terror_willowmere", new How(15f, 0.5f, 55f) }, { "terror_blackwindMarsh", new How(14f, 0.45f, 55f) },
            { "terror_leviathanCoast", new How(42f, 1.2f, 90f) }, { "terror_thousandIsles", new How(30f, 0.9f, 80f) },
        };

        public const float Lasts = 21f;
        const float Away = 160f, Deep = 0.7f;
        static readonly int SpotId = Shader.PropertyToID("_Stirred"), HowId = Shader.PropertyToID("_StirredHow");

        public static StirredWater Here { get; private set; }
        /// <summary>For the checks: whether water stirs now, where, and how many metres it is drawn back (less than none: risen).</summary>
        public bool Stirring { get { return age >= 0f; } }
        public Vector3 Spot { get; private set; }
        public float Drawn { get; private set; }
        /// <summary>How long it has stirred, and how wide (DarkBack.cs).</summary>
        internal float Age { get { return age; } }
        internal float Wide { get { return radius; } }

        float age = -1f, radius, pull, look; string told = "", sought = ""; Vector3 lair, best; float near; int tried;
        AudioSource voice; Task<float[]> made; Walker walker; Camera eye;
        readonly RaycastHit[] hits = new RaycastHit[8];

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        static void Boot()
        {
            if (Application.isBatchMode || Here != null || Route.Flag("-nostir")) return;
            var go = new GameObject("Stirred water"); DontDestroyOnLoad(go); Here = go.AddComponent<StirredWater>();
        }

        void OnDestroy() { if (Here != this) return; Here = null; Still(); if (voice != null) Destroy(voice.clip); }

        /// <summary>The water stirs at a spot, over and done in `Lasts` seconds. False where there is no water, it is molten, or some stirs already.</summary>
        public bool Begin(Vector3 at, float wide, float back)
        {
            bool hot; float top = Waters.Over(at, out hot); if (Stirring || hot || top < -1000f) return false;
            Spot = new Vector3(at.x, top, at.z); radius = wide; pull = back; age = 0f; if (made == null) made = Task.Run(() => Rumble()); return true;
        }

        /// <summary>What the water answers, at a mark of a task that has just been done: "task mark". The Coast's leviathan comes up beside the boat of the House Under the Pines.</summary>
        static readonly Dictionary<string, How> Answered = new Dictionary<string, How> { { "leviathanCoast:houseUnderThePines.launch still", new How(38f, 1.1f, 70f) } };

        /// <summary>A mark of a task was done where `you` stand: if the water has an answer to it, it stirs at the nearest deep spot, a little way out.</summary>
        internal static void Answers(string task, string mark, Vector3 you)
        {
            var h = Here; How how; if (h == null || !Answered.TryGetValue(task + " " + mark, out how)) return;
            for (float r = 20f; r <= how.from; r += 5f) for (int i = 0; i < 16; i++)
            {
                float a = i * Mathf.PI / 8f; Vector3 at; if (!h.Room(new Vector3(you.x + Mathf.Sin(a) * r, you.y, you.z + Mathf.Cos(a) * r), out at)) continue;
                Debug.Log("[Water] it answers " + task + ": " + h.Begin(at, how.radius, how.pull)); return;
            }
            Debug.Log("[Water] none deep enough to answer " + task);
        }

        void Update()
        {
            if (Stirring) { Stir(Time.deltaTime); return; }
            if (Time.unscaledTime < look) return; look = Time.unscaledTime + 0.1f;
            if (walker == null) { walker = FindAnyObjectByType<Walker>(); if (walker == null) return; }
            var you = walker.transform.position; if (told != "" && Flat(lair, you) > Away) told = "";
            var hunts = Hunts.Here; var herd = hunts != null ? hunts.Herd : null; How how;
            if (herd == null || herd.ground.kind != "lair" || herd.ground.id == told || hunts.Refused.Length > 0 || !Lairs.TryGetValue(herd.ground.id, out how)) return;
            Quarry king = null; foreach (var q in herd.all) if (q.breed.king && q.Alive) king = q;
            if (king == null) return; if (king.Fights) { told = herd.ground.id; lair = herd.ground.at; return; } // too late to tell of it
            if (!Seek(herd.ground)) return;
            if (near == float.MaxValue) { told = sought; sought = ""; Debug.Log("[Water] none deep enough to stir by " + told); return; }
            float off = Flat(best, you); if (off > how.from || walker.Flying || Underground.Now != null) return;
            if (eye == null) eye = Camera.main; if (eye == null) return; var v = eye.WorldToViewportPoint(best);
            if (off > 25f && !(v.z > 0f && v.x > 0.1f && v.x < 0.9f && v.y > 0.05f && v.y < 0.95f)) return; // told to somebody who looks that way, or stands beside it
            if (Begin(best, how.radius, how.pull)) { if (!herd.InSight()) DarkBack.Pass(herd.ground.id, best, how.radius, you); told = herd.ground.id; Debug.Log("[Water] it stirs before " + king.breed.name + ", " + off.ToString("0") + " m from them"); }
        }

        /// <summary>The spot by a lair, all of it looked for at once. For the checks.</summary>
        public bool Find(Sites.Site s, out Vector3 at) { sought = ""; while (!Seek(s)) { } at = best; bool found = near < float.MaxValue; sought = ""; return found; }
        /// <summary>How it is with a terror: how wide its water stirs, and how far that draws back.</summary>
        public static bool Knows(string lair, out float wide, out float back) { How h; bool known = Lairs.TryGetValue(lair, out h); wide = h.radius; back = h.pull; return known; }

        /// <summary>The deep water nearest to a lair, looked for a few spots at a time. True once all have been looked at.</summary>
        bool Seek(Sites.Site s)
        {
            const int Round = 16, Rows = 13;
            if (sought != s.id) { sought = s.id; lair = s.at; tried = 0; near = float.MaxValue; }
            for (int n = 0; n < 12 && tried < Round * Rows; n++, tried++)
            {
                float r = 4f * (tried / Round + 1), a = (tried % Round + 0.5f * (tried / Round & 1)) * Mathf.PI * 2f / Round; if (r >= near) { tried = Round * Rows; break; }
                Vector3 at; if (Room(new Vector3(s.at.x + Mathf.Sin(a) * r, s.at.y, s.at.z + Mathf.Cos(a) * r), out at)) { near = r; best = at; }
            }
            return tried >= Round * Rows;
        }

        /// <summary>Water deep enough to sink, with more of it on three sides at least. For the checks too.</summary>
        public bool Room(Vector3 p, out Vector3 at)
        {
            at = p; float top, deep = Depth(p, out top); if (deep < Deep || p.y - top > 8f /* a lair may lie as deep under it as it likes: the Coast's is 13 m down, the Reef's 9 */) return false; at.y = top; int wet = 0; float other;
            for (int c = 0; c < 4; c++) if (Depth(at + new Vector3(c == 0 ? 4f : c == 1 ? -4f : 0f, 0f, c == 2 ? 4f : c == 3 ? -4f : 0f), out other) > 0.3f && Mathf.Abs(other - top) < 0.3f) wet++;
            return wet >= 3;
        }

        /// <summary>From the water's top down to the first solid thing under it. Nought where there is no water, or something stands out of it.</summary>
        internal float Depth(Vector3 p, out float top)
        {
            bool hot; top = Waters.Over(p, out hot); if (hot || top < -1000f) return 0f; float deep = 12f;
            int n = Physics.RaycastNonAlloc(new Vector3(p.x, top + 6f, p.z), Vector3.down, hits, 18f, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore);
            for (int i = 0; i < n; i++) deep = Mathf.Min(deep, top - hits[i].point.y); return Mathf.Max(0f, deep);
        }

        static float Flat(Vector3 a, Vector3 b) { a.y = b.y = 0f; return Vector3.Distance(a, b); }
        static float Ease(float from, float to, float x) { return Mathf.SmoothStep(0f, 1f, Mathf.InverseLerp(from, to, x)); }

        void Stir(float dt)
        {
            age += dt; if (age >= Lasts) { Still(); return; }
            float back = Ease(1f, 6f, age) - 1.25f * Ease(8.5f, 11f, age) + 0.25f * Ease(11f, 14f, age);
            float rings = Ease(0f, 1.5f, age) * (1f - Ease(13f, Lasts, age)), boil = Ease(5f, 8f, age) * (1f - Ease(10f, 14f, age)); Drawn = pull * back;
            Shader.SetGlobalVector(SpotId, new Vector4(Spot.x, Spot.z, radius, Drawn)); Shader.SetGlobalVector(HowId, new Vector4(rings, boil, Spot.y, age));
            if (voice == null && made != null && made.IsCompleted) Speak();
            if (voice != null) voice.volume = 0.7f * Mathf.Max(rings * 0.5f, boil);
        }

        void Still()
        {
            age = -1f; Drawn = 0f; Shader.SetGlobalVector(SpotId, Vector4.zero); Shader.SetGlobalVector(HowId, Vector4.zero); if (voice != null) voice.Stop();
        }

        void Speak()
        {
            if (made.IsFaulted) { Debug.LogException(made.Exception); made = null; return; }
            var clip = AudioClip.Create("water-stirs", made.Result.Length, 1, Rate, false); clip.SetData(made.Result, 0);
            voice = gameObject.AddComponent<AudioSource>(); voice.clip = clip; voice.loop = true; voice.playOnAwake = false; voice.spatialBlend = 1f; voice.dopplerLevel = 0f; voice.rolloffMode = AudioRolloffMode.Linear;
        }

        void LateUpdate() { if (voice == null || !Stirring) return; transform.position = Spot; voice.minDistance = radius * 0.5f; voice.maxDistance = 60f + radius; if (!voice.isPlaying) voice.Play(); }

        const int Rate = 16000;

        /// <summary>Six seconds that go round without a seam: a low roll far down, and bubbles that come up through it. Made off the game's own thread.</summary>
        static float[] Rumble()
        {
            const int Seam = Rate / 2; int length = Rate * 6; var d = new float[length + Seam]; var rnd = new System.Random(53); float low = 0f, lower = 0f;
            for (int i = 0; i < d.Length; i++) { low += 0.022f * ((float)rnd.NextDouble() * 2f - 1f - low); lower += 0.03f * (low - lower); d[i] = lower * 9f; }
            for (int b = 0; b < 46; b++)
            {
                int at = rnd.Next(d.Length - 4000), long_ = 900 + rnd.Next(2600); float pitch = 90f + 210f * (float)rnd.NextDouble(), loud = 0.05f + 0.13f * (float)rnd.NextDouble(), turn = 0f;
                for (int i = 0; i < long_; i++) { float t = i / (float)long_; turn += pitch * (1f + 0.7f * t) / Rate; d[at + i] += Mathf.Sin(turn * Mathf.PI * 2f) * Mathf.Sin(t * Mathf.PI) * (1f - t) * loud; }
            }
            var o = new float[length]; float top = 0.0001f;
            for (int i = 0; i < length; i++) { o[i] = i < Seam ? Mathf.Lerp(d[length + i], d[i], i / (float)Seam) : d[i]; top = Mathf.Max(top, Mathf.Abs(o[i])); }
            for (int i = 0; i < length; i++) o[i] *= 0.8f / top; return o;
        }
    }
}
