// What is heard where one stands: birds and fields by day, crickets by night, a street's voices as full as the street is,
// the river when one is near it, rain and wind from the weather, air rushing past in flight, and the cultivator's own feet
// on grass, earth, stone, timber, snow, sand and mud (StepSounds.cs). The recordings are the website's (src/assets/sfx, all CC0), brought in by
// unity/tools/sync-models.mjs. The Effects volume is the listener's own (Menus.cs).
using System;
using System.Collections.Generic;
using UnityEngine;

namespace AscendantDao.Game
{
    [DefaultExecutionOrder(100)]
    public sealed class Soundscape : MonoBehaviour
    {
        /// <summary>Every recording, by its own name: amb-river, step-grass-0.</summary>
        public AudioClip[] clips = new AudioClip[0];
        public Rig rig;

        readonly Dictionary<string, AudioClip> named = new Dictionary<string, AudioClip>();
        readonly Dictionary<string, AudioClip[]> takes = new Dictionary<string, AudioClip[]>();
        readonly Dictionary<string, SoundLoop> loops = new Dictionary<string, SoundLoop>();
        readonly SoundLoop[] rivers = new SoundLoop[2]; readonly Vector4[] riverAt = new Vector4[2];
        LandSound lands; AudioSource once; float nextLook, near; int lastTake = -1;
        bool wasDrawn, wasFlying; float strideLeft, strideRight, quiet; Transform leftFoot, rightFoot; Figure shod; bool leftUp, rightUp;

        /// <summary>Waters that are heard, put here by the tiles that hold them: place, and how loud (0 to 1).</summary>
        static readonly List<WaterSound> waters = new List<WaterSound>();
        public static void Add(WaterSound w) { waters.Add(w); }
        public static void Remove(WaterSound w) { waters.Remove(w); }
        public static Soundscape Here { get; private set; }

        int settled; float quick; // the weather's last standing at once, and until when its loops keep up with it
        bool wasRoofed, wasBelow; float door, aired; string wasLand = ""; float crossing; // through a door the air changes at once; over a land's border in its own time

        void Awake()
        {
            Here = this; SoundLoop.All = Settings.Around; if (Application.isBatchMode) { enabled = false; return; }
            foreach (var c in clips) if (c != null) named[c.name] = c;
            once = gameObject.AddComponent<AudioSource>(); once.playOnAwake = false; once.spatialBlend = 0f;
            if (!StepSounds.Off) StepSounds.Into(named); // sand and mud have no recording: made here once, so that no step waits
            lands = new LandSound(transform, n => { AudioClip c; return named.TryGetValue(n, out c) ? c : null; });
            for (int i = 0; i < rivers.Length; i++)
            {
                rivers[i] = Make("amb-river", "River " + i, 1f); if (rivers[i] != null) rivers[i].Reach(5f, 70f, 120f);
            }
        }

        void OnDestroy() { if (Here == this) Here = null; }

        SoundLoop Make(string clip, string name, float space) { var c = Clip(clip); return c != null ? new SoundLoop(c, name, transform, space) : null; }

        /// <summary>One of the website's recordings by its name, for whoever plays it from a place of their own (SoundWorks.cs, SoundRooms.cs), or null.</summary>
        public AudioClip Clip(string name) { AudioClip c; return named.TryGetValue(name, out c) ? c : null; }

        /// <summary>How near the next river or fall is, 0 to 1: what belongs to a night by the water is fullest there (SoundPlaces.cs).</summary>
        public float ByWater { get; private set; }

        /// <summary>How fast the air about one changes, in parts of the whole a second: through a door or a cave's mouth at once, over a land's border in some ten seconds.</summary>
        public static float Turn { get { var h = Here; return h == null ? 0.45f : Time.unscaledTime < h.door ? 0.45f : Time.unscaledTime < h.crossing ? 0.03f : 0.1f; } }

        /// <summary>How loud one of the loops round the listener should be; it gets there in its own time.</summary>
        void Want(string clip, float loud, float cut = 22000f, float pitch = 1f, float pace = 0.45f)
        {
            SoundLoop l; if (!loops.TryGetValue(clip, out l)) { if (loud < 0.01f) return; l = loops[clip] = Make(clip, clip, 0f); }
            if (l == null) return; l.want = loud; l.cut = cut; l.pitch = pitch; l.pace = pace;
        }

        static float Over(float from, float to, float x) { return Mathf.SmoothStep(0f, 1f, Mathf.InverseLerp(from, to, x)); }

        void LateUpdate()
        {
            if (rig == null || rig.walker == null) return; float dt = Mathf.Min(Time.unscaledDeltaTime, 0.1f); var w = rig.walker; var at = w.transform.position;
            if (Time.unscaledTime >= nextLook) { nextLook = Time.unscaledTime + 0.25f; Look(w, at); }
            foreach (var l in loops.Values) if (l != null) l.Run(dt);
            foreach (var l in rivers) if (l != null) l.Run(dt);
            Feet(w, dt);
            if (w.Drawn != wasDrawn) { wasDrawn = w.Drawn; if (!SoundBook.Play(w.Drawn ? "act.draw" : "act.sheathe")) Play("slice", 0.35f, 1.15f); Play("cloth", 0.3f); }
            if (w.Flying != wasFlying) { wasFlying = w.Flying; Play("cloth", 0.5f, 0.9f); if (SoundBook.Play(w.Flying ? "act.takeoff" : "act.touchdown")) { } else if (w.Flying) Play("slice", 0.4f, 0.8f); else Play("body", 0.25f, 0.8f); }
        }

        /// <summary>What there is to hear, looked at a few times a second.</summary>
        void Look(Walker w, Vector3 at)
        {
            var sky = Weather.Here; float hour = DayClock.Now != null ? DayClock.Now.hour : 10f, day = Over(5f, 6.6f, hour) * (1f - Over(18.4f, 20f, hour)), dawn = Over(4.8f, 6f, hour) * (1f - Over(9f, 11.5f, hour));
            bool below = Underground.Now != null, roofed = !below && sky != null && sky.Sheltered(at); float wall = roofed ? 0.35f : 1f, open = below ? 0f : 1f; float cut = roofed ? 1400f : 22000f;
            float rain = sky != null && sky.Soaking > 0f && sky.Now.falls == Weather.Falls.Rain ? sky.Falling : 0f, wind = sky != null ? sky.Wind : 0f;
            float over = w.world != null && w.Flying ? Mathf.Max(0f, at.y - w.world.CoarseHeight(at.x, at.z)) : 0f, low = 1f - Over(30f, 130f, over);
            var crowd = Land.Now != null ? Land.Now.crowd : null; float street = crowd != null && crowd.isActiveAndEnabled ? Over(3f, 34f, crowd.LiveCount) * low : 0f;
            if (sky != null && sky.Settled != settled) { settled = sky.Settled; quick = Time.unscaledTime + 1.5f; } // another land's weather: the old rain is not heard out
            bool soon = Time.unscaledTime < quick;
            if (roofed != wasRoofed || below != wasBelow) { wasRoofed = roofed; wasBelow = below; door = Time.unscaledTime + 2f; }
            float wild = (1f - 0.75f * street) * low * open * (1f - 0.8f * rain) * (1f - 0.6f * wind), hush = 1f - School.Still; wild *= hush; // a place may silence the land about it (School.Voices.cs)
            string land = TileStreamer.HereId ?? ""; var air = LandSound.Of(land); // what this land has of it, beside the others
            if (land != wasLand) { if (wasLand.Length > 0 && !soon) crossing = Time.unscaledTime + 12f; wasLand = land; } float turn = soon ? 3f : Turn;
            Want("amb-birds", 0.34f * wild * Mathf.Max(dawn, day * 0.45f) * wall * air.birds, cut, 1f, turn);
            Want("amb-country", 0.3f * wild * day * wall * air.country, cut, 1f, turn);
            Want("amb-night", 0.28f * wild * (1f - day) * wall * air.night, cut, 1f, turn);
            Want("amb-town", 0.3f * street * open * wall * (1f - 0.5f * rain), roofed ? 900f : 9000f, 1f, turn);
            Want("amb-rain", 0.6f * rain * open * (roofed ? 0.6f : 1f), roofed ? 1500f : 22000f, 1f, soon ? 3f : Mathf.Max(0.12f, turn));
            if (w.Flying) aired = Time.unscaledTime + 2f; float rush = w.Flying ? Mathf.Clamp01(w.Flight.magnitude / Mathf.Max(1f, w.flyFast)) : 0f, high = Over(60f, 260f, w.world != null ? over : 0f);
            Want("amb-wind", below ? 0.05f : Mathf.Max(Mathf.Max(wind * 0.5f * wall, air.wind * wall) * hush, Mathf.Max(rush * 0.55f, high * 0.22f)), below ? 400f : roofed ? 900f : Mathf.Max(air.dull, 6000f * wind) + 14000f * rush, 0.85f + 0.5f * rush, soon ? 3f : Time.unscaledTime < aired ? 0.8f : turn);
            Made("insects-loop", air.insects * wild * (0.55f + 0.45f * day) * wall, cut);
            Made("surf-loop", air.sea && !below ? 0.5f * lands.Sea(at) * low * wall * (1f + 0.5f * wind) : 0f, cut);
            string voice = LandSound.WaterVoiceOf(land); float pools = voice != null && !below ? lands.Pools(at) * low * wall * hush : 0f;
            Made("slough-loop", voice == "slough-loop" ? 0.34f * pools : 0f, cut); Made("spirit-loop", voice == "spirit-loop" ? 0.16f * pools : 0f, cut);
            bool cave = below && LandSound.Drips(land, Underground.Now.room);
            lands.Look(land, at, w.world, hour, street, rain, cave, below && !cave || roofed || over > 25f || hush < 0.7f || Hunts.Pressed);

            // The two nearest waters, each from its own side. A source keeps its water until a much nearer one comes.
            Vector4 a = Vector4.zero, b = Vector4.zero; float da = float.MaxValue, db = float.MaxValue;
            foreach (var t in waters)
            {
                if (t == null || (t.middle - at).sqrMagnitude > 260f * 260f) continue;
                foreach (var s in t.at)
                {
                    float d = ((Vector3)s - at).magnitude / (0.5f + s.w); if (d >= db) continue;
                    if (d < da) { if (((Vector3)a - (Vector3)s).sqrMagnitude > 400f || da == float.MaxValue) { b = a; db = da; } a = s; da = d; } else if (((Vector3)a - (Vector3)s).sqrMagnitude > 400f) { b = s; db = d; }
                }
            }
            ByWater = below ? 0f : 1f - Over(20f, 110f, da == float.MaxValue ? 999f : ((Vector3)a - at).magnitude); float runs = voice == "slough-loop" ? 0.55f : 1f; River(0, a, da, below, wall * runs, cut); River(1, b, db, below, wall * runs, cut); // a marsh's stream is under its bubbles
        }

        /// <summary>For the checks: how loud one of the loops made by code is heard now.</summary>
        public float Heard(string voice) { SoundLoop l; return loops.TryGetValue("land-" + voice, out l) && l != null ? l.Loud : 0f; }

        /// <summary>As Want, for a loop made by code: not asked for before it is wanted, nor before it is made.</summary>
        void Made(string voice, float loud, float cut)
        {
            string name = "land-" + voice; if (!named.ContainsKey(name)) { if (loud < 0.01f) return; var c = lands.Voice(voice); if (c == null) return; named[name] = c; }
            var line = lands.Line(voice); Want(name, loud * (line != null ? line.loud : 1f), cut, line != null ? line.pitch : 1f, Mathf.Min(0.2f, Turn));
        }

        void River(int i, Vector4 s, float d, bool below, float wall, float cut)
        {
            var l = rivers[i]; if (l == null) return; bool hear = d < 120f && !below;
            if (hear && ((Vector3)riverAt[i] - (Vector3)s).sqrMagnitude > 1f)
            {
                // Slides along the bank beside you; a water somewhere else is faded to first.
                if (l.Loud > 0.02f && ((Vector3)riverAt[i] - (Vector3)s).sqrMagnitude > 60f * 60f) { l.want = 0f; return; }
                riverAt[i] = Vector3.Lerp(riverAt[i], s, l.Loud > 0.02f ? 0.35f : 1f); riverAt[i].w = s.w;
            }
            if (hear) { l.At = riverAt[i]; l.Reach(5f, 45f + 130f * s.w, 120f); l.pitch = Mathf.Lerp(1.05f, 0.72f, s.w); }
            l.want = hear ? (0.3f + 0.6f * s.w) * wall : 0f; l.cut = cut; l.pace = 0.45f;
        }

        // ------------------------------------------------------------------ the cultivator's own sounds

        /// <summary>A foot that was up comes down: heard once, as what it lands on.</summary>
        void Feet(Walker w, float dt)
        {
            if (w.figure != shod) { shod = w.figure; leftFoot = rightFoot = null; if (shod != null) { leftFoot = Figure.Find(shod.transform, "LeftToeBase") ?? Figure.Find(shod.transform, "LeftFoot"); rightFoot = Figure.Find(shod.transform, "RightToeBase") ?? Figure.Find(shod.transform, "RightFoot"); } }
            quiet -= dt; if (leftFoot == null || rightFoot == null || w.Flying || !w.enabled) return;
            float speed = w.Speed; float l = leftFoot.position.y - w.transform.position.y, r = rightFoot.position.y - w.transform.position.y;
            if (w.riding != null) { if (speed > 1f && quiet <= 0f) { Step(w, 0.5f, 0.75f); quiet = speed > 7f ? 0.21f : 0.34f; } return; }
            Fall(w, l, ref leftUp, ref strideLeft, speed); Fall(w, r, ref rightUp, ref strideRight, speed);
        }

        void Fall(Walker w, float h, ref bool up, ref float most, float speed)
        {
            if (speed < 0.6f) { up = false; most = 0; return; }
            if (h > 0.13f) { up = true; most = Mathf.Max(most, h); }
            else if (up && h < 0.085f) { up = false; most = 0; if (quiet > 0f) return; quiet = 0.16f; Step(w, speed > 3.5f ? 0.42f : 0.24f, 1f); }
        }

        void Step(Walker w, float loud, float pitch)
        {
            if (w.burden < 0.99f && w.riding == null) { loud *= 1f + 0.8f * (1f - w.burden); pitch *= 1f - 0.3f * (1f - w.burden); } bool hot; var p = w.transform.position; float deep = Waters.Over(p, out hot) - p.y;
            if (deep > 0.06f && !hot && SoundBook.Play("act.wade", loud * 2f * Mathf.Lerp(0.6f, 1f, deep / 0.6f), pitch)) return;
            Play("step-" + Under(w), loud, pitch); Trod = last; if (w.riding != null) Play("body", loud * 0.5f, 0.6f);
        }

        /// <summary>For the checks: one step as the feet would take it now, and the name of what was heard of it (null: nothing of the ground was).</summary>
        public string Tread(Walker w) { Trod = null; last = null; Step(w, 0.3f, 1f); return Trod; }
        public string Trod { get; private set; }
        string last;

        /// <summary>What is underfoot: grass, concrete (earth and stone), wood, snow, sand or mud.</summary>
        static string Under(Walker w)
        {
            RaycastHit hit; if (!Physics.Raycast(w.transform.position + Vector3.up * 0.4f, Vector3.down, out hit, 1.2f, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore)) return "grass";
            var t = hit.collider as TerrainCollider; if (t == null) { for (var p = hit.collider.transform; p != null; p = p.parent) { var n = p.name; if (Has(n, "bridge") || Has(n, "stilt") || Has(n, "landing") || Has(n, "ferry") || Has(n, "Room") || Has(n, "pier")) return "wood"; } return "concrete"; }
            var data = t.terrainData; var local = hit.point - t.transform.position; int x = Mathf.Clamp((int)(local.x / data.size.x * data.alphamapWidth), 0, data.alphamapWidth - 1), z = Mathf.Clamp((int)(local.z / data.size.z * data.alphamapHeight), 0, data.alphamapHeight - 1);
            if (LandColours.Snowy(hit.point)) return "snow";
            var mix = data.GetAlphamaps(x, z, 1, 1); int n_ = mix.GetLength(2);
            var soft = StepSounds.Off || n_ < 4 ? null : StepSounds.Soft(hit.point, mix[0, 0, 2], mix[0, 0, 3]); if (soft != null) return soft;
            return n_ > 2 && mix[0, 0, 0] + mix[0, 0, 1] < 0.5f ? "concrete" : "grass";
        }

        static bool Has(string s, string part) { return s.IndexOf(part, StringComparison.OrdinalIgnoreCase) >= 0; }

        /// <summary>One of a sound's takes, never the same twice running, each a little different.</summary>
        public void Play(string name, float loud, float pitch = 1f)
        {
            if (once == null) return; AudioClip[] all;
            if (!takes.TryGetValue(name, out all)) { var list = new List<AudioClip>(); AudioClip c; for (int i = 0; named.TryGetValue(name + "-" + i, out c); i++) list.Add(c); takes[name] = all = list.ToArray(); }
            if (all.Length == 0) return; int k = UnityEngine.Random.Range(0, all.Length); if (k == lastTake && all.Length > 1) k = (k + 1) % all.Length; lastTake = k; last = all[k].name;
            once.pitch = pitch * UnityEngine.Random.Range(0.93f, 1.07f); once.PlayOneShot(all[k], loud * UnityEngine.Random.Range(0.8f, 1f));
        }
    }
}
