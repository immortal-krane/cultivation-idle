// The hidden places doing what is told of them. The world builder stands each one's model at its place and the engine
// tells its tale when it is found (Folk.cs); here the place itself is made to behave: a bell under the ice that rings
// once and stills the snow for as long as the note lasts, a mill that grinds with nobody in it, an island that
// breathes, a well with a noon sky in it at midnight, lanterns that lead on past the end of their bridge.
//
// Nothing here is kept in the save and nothing is paid: what a place gives is the engine's alone. A wonder wakes when
// the player comes within its reach and is let go when they are well away or its land leaves. Sounds are made by code
// (Tone, below) and are heard from where the thing is, so a player can follow them.
using System;
using System.Collections.Generic;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class Wonders : MonoBehaviour
    {
        /// <summary>One place's behaviour. `at` is the thing itself; `stand` where one stands before it.</summary>
        public abstract class Wonder
        {
            public Vector3 at, stand; public Transform root; public Wonders all; public string id;
            /// <summary>The water's height here when it woke: water that comes in later (its tile was still on the way) wakes it afresh.</summary>
            public float top;
            /// <summary>How far off it wakes, metres.</summary>
            public virtual float Reach { get { return 260f; } }
            /// <summary>It lies in ice thick enough to walk on: what one sees is the ice, which is no water (Waters.cs knows nothing of it).</summary>
            public virtual bool Iced { get { return false; } }
            public abstract void Begin();
            /// <summary>Every frame while awake: `near` is how far the player's eye is.</summary>
            public abstract void Tick(float dt, float near, float hour);
            public virtual void End() { }

            protected AudioSource Voice(AudioClip clip, float from, float to, bool loop)
            {
                var s = root.gameObject.AddComponent<AudioSource>(); s.clip = clip; s.loop = loop; s.playOnAwake = false; s.spatialBlend = 1f; s.dopplerLevel = 0f;
                s.rolloffMode = AudioRolloffMode.Linear; s.minDistance = from; s.maxDistance = to; s.volume = loop ? 0f : 1f; if (loop) s.Play(); return s;
            }

            protected Light Lamp(Vector3 where, Color colour, float range)
            {
                var go = new GameObject("light"); go.transform.SetParent(root, false); go.transform.position = where;
                var l = go.AddComponent<Light>(); l.type = LightType.Point; l.color = colour; l.range = range; l.intensity = 0f; l.shadows = LightShadows.None; return l;
            }

            protected Transform Thing(string name, Mesh mesh, Vector3 where, Color glow)
            {
                var go = new GameObject(name, typeof(MeshFilter), typeof(MeshRenderer)); go.transform.SetParent(root, false); go.transform.position = where;
                go.GetComponent<MeshFilter>().sharedMesh = mesh; var r = go.GetComponent<MeshRenderer>(); r.sharedMaterial = HandMesh.Paint;
                r.shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off; Shine(go.transform, glow); return go.transform;
            }

            /// <summary>The top of whatever stands at a place (a tread, a slab), looked for from `above` it; the place's own height where nothing does.</summary>
            protected static float Floor(Vector3 p, float above)
            {
                RaycastHit hit; return Physics.Raycast(p + Vector3.up * above, Vector3.down, out hit, above + 3f, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore) ? hit.point.y : p.y;
            }

            /// <summary>Level, from the thing towards where one stands before it.</summary>
            protected Vector3 Fore() { var f = stand - at; f.y = 0f; return f.sqrMagnitude > 0.01f ? f.normalized : Vector3.forward; }

            static MaterialPropertyBlock block;
            protected static void Shine(Transform t, Color glow) { if (block == null) block = new MaterialPropertyBlock(); block.SetColor(HandMesh.Glow, glow); t.GetComponent<MeshRenderer>().SetPropertyBlock(block); }
        }

        struct Fixed { public string land; public Vector3 at; public Func<Wonder> make; }

        /// <summary>By the id of the kept place.</summary>
        static readonly Dictionary<string, Func<Wonder>> ByPlace = new Dictionary<string, Func<Wonder>>
        {
            { "hpFrozenBell", () => new FrozenBell() }, { "hpMillersWheel", () => new SilentMill() }, { "hpTurtleIsle", () => new BreathingIsle() }, { "hpDebtorsWell", () => new DebtorsWell() },
            { "hpSkyWell", () => new SkyWell() }, { "hpLanternBridge", () => new LanternBridge() }, { "hpReedShrine", () => new ReedShrine() },
            { "hpLastWord", () => new LastWord() }, { "hpFirstStep", () => new FirstStep() }, { "hpHangedGarden", () => new HangingGarden() },
        };

        /// <summary>Things that are not kept places: the land they stand in and where (east and north as the plans write them, metres up).</summary>
        static readonly Fixed[] Others =
        {
            new Fixed { land = "frostpeak", at = new Vector3(-4150f, 186f, -2962f), make = () => new TempleBell() }, // the Bell of Frostpeak on its knoll (Regions/frostpeak.json, bellTemple)
        };

        public static Wonders Here { get; private set; }
        /// <summary>For the checks: what is awake.</summary>
        public IEnumerable<string> Awake_ { get { foreach (var w in awake) yield return w.Key; } }
        /// <summary>For the checks: every one this land has wakes at once, however far.</summary>
        public static bool WakeAll;

        readonly Dictionary<string, Wonder> awake = new Dictionary<string, Wonder>();
        readonly List<string> gone = new List<string>(); readonly HashSet<string> seen = new HashSet<string>();
        public HandBits bits; float look;

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        static void Boot()
        {
            if (Application.isBatchMode || Here != null) return;
            var go = new GameObject("Wonders"); DontDestroyOnLoad(go); Here = go.AddComponent<Wonders>();
            WakeAll = Route.Flag("-wonders");
        }

        void OnDestroy() { foreach (var w in awake.Values) Let(w); awake.Clear(); if (bits != null) bits.Forget(); if (Here == this) Here = null; }

        void Update()
        {
            var cam = Camera.main; if (cam == null) return; Vector3 eye = cam.transform.position;
            if (Time.unscaledTime >= look) { look = Time.unscaledTime + 0.7f; Look(eye); }
            float hour = DayClock.Now != null ? DayClock.Now.hour : 10f, dt = Time.deltaTime;
            foreach (var w in awake.Values) w.Tick(dt, Vector3.Distance(eye, w.at), hour);
        }

        void LateUpdate() { if (bits != null) bits.Draw(0); }

        void Look(Vector3 eye)
        {
            seen.Clear();
            foreach (var land in Land.All)
            {
                if (land == null) continue;
                if (land.sites != null)
                    foreach (var s in land.sites.sites)
                    {
                        Func<Wonder> make; if (s.id == null || !ByPlace.TryGetValue(s.id, out make)) continue;
                        Keep(land.id + "|" + s.id, s.id, s.at, s.stand, make, eye);
                    }
                foreach (var f in Others) if (f.land == land.id) Keep(land.id + "|" + f.make.Method.Name + f.at.x.ToString("0"), "", f.at, f.at, f.make, eye);
            }
            gone.Clear(); foreach (var k in awake.Keys) if (!seen.Contains(k)) gone.Add(k);
            foreach (var k in gone) { Let(awake[k]); awake.Remove(k); }
        }

        void Keep(string key, string id, Vector3 at, Vector3 stand, Func<Wonder> make, Vector3 eye)
        {
            Wonder w; bool has = awake.TryGetValue(key, out w); float d = Vector3.Distance(eye, at);
            if (has) { if ((WakeAll || d < w.Reach * 1.2f) && Mathf.Abs(Top(at, w.Iced) - w.top) < 0.05f) seen.Add(key); return; }
            w = make(); if (!WakeAll && d > w.Reach) return;
            if (bits == null) bits = new HandBits();
            w.id = id; w.top = Top(at, w.Iced); w.at = at; w.stand = stand; w.all = this; w.root = new GameObject("Wonder " + key).transform; w.root.SetParent(transform, false); w.root.position = at;
            if (WakeAll) Debug.Log("[Wonders] " + key + " at " + at.ToString("0.0") + " stand " + stand.ToString("0.0") + " top " + w.top.ToString("0.0"));
            try { w.Begin(); } catch (Exception e) { Debug.LogWarning("[Wonders] " + key + " would not begin: " + e.Message); Destroy(w.root.gameObject); return; }
            awake[key] = w; seen.Add(key);
        }

        static void Let(Wonder w) { try { w.End(); } catch (Exception) { } if (w.root != null) Destroy(w.root.gameObject); }

        /// <summary>The height one sees at a place: the water's where it lies over the ground.</summary>
        static float Top(Vector3 p) { bool hot; return Mathf.Max(p.y, Waters.Over(p, out hot)); }
        /// <summary>As Top, where ice may lie over it: the lowest thing one could stand on round the place and above it (the thing itself and the floes heaped by it stand higher than the ice).</summary>
        static float Top(Vector3 p, bool iced)
        {
            float top = Top(p); if (!iced) return top; float ice = float.MaxValue; RaycastHit hit;
            for (int k = 0; k < 6; k++)
            {
                var from = p + Quaternion.Euler(0, k * 60f, 0) * Vector3.forward * 7f + Vector3.up * 40f;
                if (Physics.Raycast(from, Vector3.down, out hit, 39.7f, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore) && hit.point.y < ice) ice = hit.point.y;
            }
            return ice < float.MaxValue ? Mathf.Max(top, ice) : top;
        }
        static float Flat(Vector3 a, Vector3 b) { a.y = b.y = 0f; return Vector3.Distance(a, b); }
        /// <summary>0 by day, 1 in the dark.</summary>
        static float Dark(float hour) { return DayClock.Evening(hour); }

        // ================================================================ the Bell Under the Ice (Frostpeak)

        /// <summary>A temple bell frozen into the lake. When the wind is right it rings once, and the snow stops falling for exactly as long as the note lasts.</summary>
        sealed class FrozenBell : Wonder
        {
            const float Note = 9f;
            AudioSource voice; Light under; float next, rung = -100f; bool stilling;
            public override float Reach { get { return 900f; } }
            public override bool Iced { get { return true; } }

            public override void Begin()
            {
                voice = Voice(Tone.Bell("ice-bell", Note, 98f, 0.9f), 30f, 900f, false);
                under = Lamp(new Vector3(at.x, top + 0.7f, at.z), new Color(0.45f, 0.85f, 0.95f), 13f); // over the ice, not under it: the ice is lit from above or not at all
                next = Time.time + (WakeAll ? 2f : UnityEngine.Random.Range(35f, 70f)); // soon after they come within hearing, so it is not missed
            }

            public override void Tick(float dt, float near, float hour)
            {
                var weather = Weather.Here;
                // The wind is right when it blows at all: a still day keeps the bell quiet a while longer.
                if (Time.time >= next) { bool wind = WakeAll || weather == null || weather.Wind > 0.12f; if (wind) Ring(); else next = Time.time + 20f; }
                float since = Time.time - rung; // after the ring: the frame it is struck in is the note's first
                if (stilling)
                {
                    float hold = since < 0.5f ? since / 0.5f : since < Note - 1.5f ? 1f : Mathf.Clamp01((Note - since) / 1.5f);
                    if (weather != null) weather.stilled = hold; if (since >= Note) { stilling = false; if (weather != null) weather.stilled = 0f; }
                }
                under.intensity = Dark(hour) * (1.2f + 0.5f * Mathf.Sin(Time.time * 0.6f)) + (since < Note ? 7f * Mathf.Exp(-since * 0.45f) : 0f);
            }

            void Ring()
            {
                rung = Time.time; next = Time.time + (WakeAll ? 16f : UnityEngine.Random.Range(240f, 420f)); stilling = true; voice.Play();
                if (WakeAll) Debug.Log("[Wonders] the ice bell rings at " + Time.time.ToString("0.0") + ": weather " + (Weather.Here == null ? "none" : Weather.Here.Now.kind + " falling " + Weather.Here.Falling.ToString("0.00")) + ", the ice at " + top.ToString("0.0"));
                // A shiver runs out through the ice: dark, so it is seen on white ice by day, with a pale edge after it for the night.
                all.bits.Throw(HandBits.Sort.Rings, new Vector3(at.x, top + 0.06f, at.z), Vector3.zero, 0f, 1f, 16f, 6f, new Color(0.08f, 0.36f, 0.5f, 0.85f), new Color(0.05f, 0.25f, 0.4f, 0.7f), top);
                all.bits.Throw(HandBits.Sort.Rings, new Vector3(at.x, top + 0.08f, at.z), Vector3.zero, 0f, 1f, 11f, 4f, new Color(0.8f, 0.97f, 1f, 0.7f), new Color(0.6f, 0.9f, 1f, 0.5f), top);
                all.bits.Throw(HandBits.Sort.Embers, new Vector3(at.x, top + 1.6f, at.z), Vector3.up * 0.5f, 1f, 1f, 0.05f, 6f, new Color(0.85f, 0.97f, 1f, 0.9f), new Color(0.6f, 0.85f, 1f, 0.8f), top);
            }

            public override void End() { if (Weather.Here != null) Weather.Here.stilled = 0f; }
        }

        // ================================================================ the Bell of Frostpeak (the Heavenly Thunder Monastery)

        /// <summary>The great bell on the knoll over Frostmarch Hold is struck at dawn, at noon and at dusk: three slow strokes heard across the valley.</summary>
        sealed class TempleBell : Wonder
        {
            static readonly float[] Hours = { 6f, 12f, 18f };
            AudioSource voice; float last = -1f; int left; float strike;
            public override float Reach { get { return 1500f; } }

            public override void Begin() { voice = Voice(Tone.Bell("temple-bell", 11f, 62f, 1f), 60f, 1500f, false); last = DayClock.Now != null ? DayClock.Now.hour : -1f; }

            public override void Tick(float dt, float near, float hour)
            {
                if (last >= 0f) foreach (var h in Hours) if (last < h && hour >= h && hour - last < 1f) { left = 3; strike = Time.time; }
                last = hour;
                if (left > 0 && Time.time >= strike) { left--; strike = Time.time + 6.5f; voice.PlayOneShot(voice.clip, 1f); }
            }
        }

        // ================================================================ the Miller's Silent Wheel (Willowmere)

        /// <summary>The wheel turns with no water (Editor/LandPlaces.cs hangs it). Inside, the stones grind: heard from the lane, and a little flour drifts from the door.</summary>
        sealed class SilentMill : Wonder
        {
            AudioSource grind; float puff;
            public override float Reach { get { return 140f; } }
            public override void Begin() { grind = Voice(Tone.Grind("mill-grind", 6f), 4f, 70f, true); }

            public override void Tick(float dt, float near, float hour)
            {
                grind.volume = Mathf.MoveTowards(grind.volume, 0.85f, dt * 0.5f);
                if (near > 60f || Time.time < puff) return; puff = Time.time + UnityEngine.Random.Range(2.2f, 4f);
                Vector3 door = Vector3.Lerp(at, stand, 0.55f) + Vector3.up * 1.1f, out_ = stand - at; out_.y = 0f; out_ = out_.sqrMagnitude > 0.01f ? out_.normalized : Vector3.forward;
                all.bits.Throw(HandBits.Sort.Steam, door, out_ * 0.35f + Vector3.up * 0.12f, 0.5f, 0.6f, 0.5f, 6f, new Color(0.96f, 0.94f, 0.88f, 0.22f), new Color(1f, 0.98f, 0.93f, 0.16f), at.y);
            }
        }

        // ================================================================ the Island That Breathes (Thousand Isles)

        /// <summary>One breath in fourteen seconds: the sea draws back from its shell and is let go again in slow rings, and close by it can be heard.</summary>
        sealed class BreathingIsle : Wonder
        {
            public const float Breath = 14f;
            AudioSource voice; int ring = -1;
            public override float Reach { get { return 420f; } }
            /// <summary>0 to 1 through one breath; the same for everything that keeps time with it (Breathing.cs).</summary>
            public static float Phase { get { return Mathf.Repeat(Time.time / Breath, 1f); } }

            public override void Begin() { voice = Voice(Tone.Breath("isle-breath", Breath), 12f, 120f, true); voice.time = Phase * Breath % voice.clip.length; }

            public override void Tick(float dt, float near, float hour)
            {
                voice.volume = Mathf.MoveTowards(voice.volume, 0.9f, dt * 0.4f);
                int n = Mathf.FloorToInt(Time.time / Breath * 2f); if (n == ring) return; ring = n; // as it breathes out, and again as it draws in
                float Sea = Top(at) + 0.07f; var sea = new Vector3(at.x, Sea, at.z);
                all.bits.Throw(HandBits.Sort.Rings, sea, Vector3.zero, 0f, 1f, (n & 1) == 0 ? 46f : 30f, 7f, new Color(0.92f, 0.98f, 1f, 0.55f), new Color(0.8f, 0.95f, 1f, 0.4f), Sea);
            }
        }

        // ================================================================ the Debtors' Well (Red Dust)

        /// <summary>Full to the brim with coins. They catch the light; now and then one more falls with nobody there to throw it, and is not heard to land.</summary>
        sealed class DebtorsWell : Wonder
        {
            AudioSource voice; Transform heap; float glint, fall;
            public override float Reach { get { return 120f; } }

            public override void Begin()
            {
                heap = Thing("coins", HandMesh.Get("wonder-coins", Coins), at + Vector3.up * 0.46f, new Color(1f, 0.82f, 0.4f) * 1.2f);
                voice = Voice(Tone.Coin("coin-fall", 2.6f), 1.5f, 28f, false); fall = Time.time + UnityEngine.Random.Range(6f, 14f);
            }

            static void Coins(HandMesh h)
            {
                var rnd = new System.Random(1968); Color gold = HandMesh.Ink("#c9a441"), dull = HandMesh.Ink("#6b5524"), bright = HandMesh.Ink("#f2d77a", 0.35f), green = HandMesh.Ink("#6d8a5e");
                h.Turned(Vector3.zero, dull, 16, new Vector2(1.08f, 0f), new Vector2(1.06f, 0.36f), new Vector2(0.7f, 0.5f), new Vector2(0f, 0.56f)); // the heap under them
                for (int i = 0; i < 620; i++)
                {
                    float a = (float)rnd.NextDouble() * Mathf.PI * 2f, r = Mathf.Sqrt((float)rnd.NextDouble()) * 1.04f, y = 0.37f + 0.2f * (1f - r / 1.04f) + (float)rnd.NextDouble() * 0.03f;
                    var mid = new Vector3(Mathf.Cos(a) * r, y, Mathf.Sin(a) * r); var lean = new Vector3((float)rnd.NextDouble() - 0.5f, 2.2f, (float)rnd.NextDouble() - 0.5f).normalized * 0.006f;
                    int k = rnd.Next(10); h.Rod(mid - lean, mid + lean, 0.045f, 0.045f, k == 0 ? green : k < 4 ? bright : gold, k < 4 ? bright : gold, 8);
                }
            }

            public override void Tick(float dt, float near, float hour)
            {
                if (near < 40f && Time.time >= glint)
                {
                    glint = Time.time + UnityEngine.Random.Range(0.5f, 1.4f); var r = UnityEngine.Random.insideUnitCircle * 0.9f;
                    all.bits.Throw(HandBits.Sort.Light, heap.position + new Vector3(r.x, 0.5f, r.y), Vector3.up * 0.12f, 1f, 0.25f, 0.035f, 1.1f, new Color(1f, 0.93f, 0.6f, 0.9f), new Color(1f, 0.8f, 0.35f, 0.8f), at.y);
                }
                if (near < 14f && Time.time >= fall) { fall = Time.time + UnityEngine.Random.Range(14f, 30f); voice.Play(); }
            }
        }

        // ================================================================ the Well Into the Sky (Cloudpiercer)

        /// <summary>There is a noon sky at the bottom, however late it is: by night the well lights the stones round it, and the air comes up out of it.</summary>
        sealed class SkyWell : Wonder
        {
            AudioSource wind; Light noon; float mote;
            public override float Reach { get { return 200f; } }

            public override void Begin() { wind = Voice(Tone.Draught("well-draught", 7f), 2f, 34f, true); noon = Lamp(at + Vector3.up * 1.6f, new Color(0.5f, 0.78f, 1f), 13f); }

            public override void Tick(float dt, float near, float hour)
            {
                wind.volume = Mathf.MoveTowards(wind.volume, 0.7f, dt * 0.4f);
                noon.intensity = Mathf.Lerp(0.6f, 7f, Dark(hour)) * (0.94f + 0.06f * Mathf.Sin(Time.time * 0.9f));
                if (near > 70f || Time.time < mote) return; mote = Time.time + 0.9f;
                all.bits.Throw(HandBits.Sort.Steam, at + Vector3.up * 1f, Vector3.up * 0.9f, 0.25f, 0.5f, 0.28f, 4.5f, new Color(1f, 1f, 1f, 0.2f), new Color(0.8f, 0.92f, 1f, 0.14f), at.y);
            }
        }

        // ================================================================ the Bridge of Lanterns (Ghostlight Fens)

        /// <summary>The bridge ends in the middle of the fen. After dark its lanterns go on without it: a row of pale lights over the water, and the nearest is never quite reached.</summary>
        sealed class LanternBridge : Wonder
        {
            const int Many = 9; const float Apart = 11f, First = 20f;
            readonly Transform[] orb = new Transform[Many]; readonly float[] lit = new float[Many]; Light glow; AudioSource chime; Vector3 on; float sing;
            public override float Reach { get { return 320f; } }

            public override void Begin()
            {
                on = at - stand; on.y = 0f; on = on.sqrMagnitude > 0.01f ? on.normalized : Vector3.forward; // out past the end, away from where one comes to it
                var mesh = HandMesh.Get("wonder-ghostlight", h => { var c = HandMesh.Ink("#dff3ff", 1f); h.Turned(new Vector3(0, -0.16f, 0), c, 8, new Vector2(0.001f, 0f), new Vector2(0.11f, 0.05f), new Vector2(0.15f, 0.16f), new Vector2(0.11f, 0.27f), new Vector2(0.001f, 0.32f)); });
                for (int i = 0; i < Many; i++) { orb[i] = Thing("ghost light " + i, mesh, Spot(i, 0f), Color.black); orb[i].gameObject.SetActive(false); }
                glow = Lamp(Spot(0, 0f), new Color(0.72f, 0.9f, 1f), 10f); chime = Voice(Tone.Chime("fen-chime", 5f), 6f, 90f, false);
            }

            Vector3 Spot(int i, float t)
            {
                var side = new Vector3(-on.z, 0f, on.x); float along = First + i * Apart;
                return new Vector3(at.x, 0f, at.z) + on * along + side * (1.8f * Mathf.Sin(i * 1.9f) + 0.5f * Mathf.Sin(t * 0.31f + i)) + Vector3.up * (Top(at) + 2.1f + 0.35f * Mathf.Sin(t * 0.5f + i * 1.3f));
            }

            public override void Tick(float dt, float near, float hour)
            {
                float dark = Dark(hour); var cam = Camera.main; Vector3 eye = cam != null ? cam.transform.position : at; float best = 0f; int nearest = -1;
                for (int i = 0; i < Many; i++)
                {
                    var p = Spot(i, Time.time); float d = Flat(p, eye);
                    // A light they come up to fades before them, and the next one on is brighter for it.
                    float want = dark * Mathf.SmoothStep(0f, 1f, Mathf.InverseLerp(6f, 16f, d)) * (1f - 0.07f * i);
                    lit[i] = Mathf.MoveTowards(lit[i], want, dt * 0.6f); bool show = lit[i] > 0.01f; if (orb[i].gameObject.activeSelf != show) orb[i].gameObject.SetActive(show);
                    if (!show) continue; orb[i].position = p; orb[i].localScale = Vector3.one * (0.8f + 0.5f * lit[i]); Shine(orb[i], new Color(0.75f, 0.92f, 1f) * (4.5f * lit[i]));
                    float score = lit[i] / (1f + d * 0.03f); if (score > best) { best = score; nearest = i; }
                }
                glow.intensity = nearest >= 0 ? 4f * lit[nearest] : 0f; if (nearest >= 0) glow.transform.position = orb[nearest].position;
                if (dark > 0.6f && near < 80f && Time.time >= sing) { sing = Time.time + UnityEngine.Random.Range(18f, 40f); chime.transform.position = Spot(Mathf.Max(nearest, 0), Time.time); chime.pitch = UnityEngine.Random.Range(0.92f, 1.08f); chime.Play(); }
            }
        }

        // ================================================================ the Stone of the Last Word (Soul Valley)

        /// <summary>Everyone who dies in the valley leaves their last word on this stone. Now and then one comes: a few pale lights drawn down out of the air into its face, a breath, and the stone a little brighter for a moment. It still has room.</summary>
        sealed class LastWord : Wonder
        {
            const float Comes = 5.5f;
            AudioSource sigh; Light lit; Vector3 face; float next, came = -100f; bool said;
            public override float Reach { get { return 160f; } }

            public override void Begin()
            {
                var fore = Fore(); face = new Vector3(at.x, Floor(at + fore * 3f, 6f) + 1.4f, at.z) + fore * 2.2f; // before the stone's face, breast high
                lit = Lamp(face + fore * 0.5f, new Color(0.72f, 0.84f, 1f), 7f); sigh = Voice(Tone.Sigh("last-word", 3.5f), 3f, 45f, false); sigh.volume = 0.5f;
                next = Time.time + (WakeAll ? 2f : UnityEngine.Random.Range(5f, 10f));
            }

            public override void Tick(float dt, float near, float hour)
            {
                if ((near < 70f || WakeAll) && Time.time >= next)
                {
                    next = Time.time + (WakeAll ? 9f : UnityEngine.Random.Range(12f, 26f)); came = Time.time; said = false;
                    all.bits.Throw(HandBits.Sort.Light, face, Vector3.up * UnityEngine.Random.Range(5f, 8f), 0f, 0.09f, 0.075f, Comes, new Color(0.86f, 0.93f, 1f, 0.95f), new Color(0.7f, 0.82f, 1f, 0.9f), at.y);
                }
                float since = Time.time - came, there = Comes * 0.8f; // the last of them is at the stone
                if (!said && since >= there) { said = true; sigh.pitch = UnityEngine.Random.Range(0.85f, 1.15f); sigh.Play(); }
                float glow = since > there - 1f && since < there + 4f ? Mathf.Exp(-(since - there) * (since - there) / 1.6f) : 0f;
                lit.intensity = 0.5f * Dark(hour) + (1.2f + 2.6f * Dark(hour)) * glow;
            }
        }

        // ================================================================ the First Step (Kunlun)

        /// <summary>A footprint in the rock. Whoever made it took the next step somewhere else entirely: stand by it, and the print answers, a second step shows a pace on in the empty air, and there is no third.</summary>
        sealed class FirstStep : Wonder
        {
            AudioSource note; Light print; Vector3 tread, on; float next, began = -100f; int stage;
            public override float Reach { get { return 140f; } }

            public override void Begin()
            {
                on = -Fore(); tread = new Vector3(at.x, Floor(at, 8f), at.z); // onward: the way one faces, coming to it
                print = Lamp(tread + Vector3.up * 0.4f, new Color(1f, 0.9f, 0.62f), 5f); note = Voice(Tone.Chime("step-chime", 5f), 4f, 60f, false); note.pitch = 0.5f; note.volume = 0.6f;
                next = Time.time + (WakeAll ? 2f : 5f);
            }

            public override void Tick(float dt, float near, float hour)
            {
                print.intensity = Dark(hour) * (1.1f + 0.25f * Mathf.Sin(Time.time * 0.8f)); float since = Time.time - began;
                Color gold = new Color(1f, 0.93f, 0.7f, 0.85f), pale = new Color(1f, 0.86f, 0.55f, 0.7f);
                if (stage == 0 && (near < 14f || WakeAll) && Time.time >= next) { stage = 1; began = Time.time; all.bits.Throw(HandBits.Sort.Rings, tread + Vector3.up * 0.05f, Vector3.zero, 0f, 1f, 0.6f, 2.6f, gold, pale, tread.y); }
                else if (stage == 1 && since > 1.1f) { stage = 2; var air = tread + on * 0.85f + Vector3.up * 0.8f; all.bits.Throw(HandBits.Sort.Rings, air, Vector3.zero, 0f, 1f, 0.5f, 2.4f, gold, pale, air.y); note.Play(); }
                else if (stage == 2 && since > 2.1f)
                {
                    stage = 0; next = Time.time + (WakeAll ? 7f : UnityEngine.Random.Range(14f, 26f)); // and where the third would be, only a little light going up
                    all.bits.Throw(HandBits.Sort.Embers, tread + on * 1.7f + Vector3.up * 1.6f, Vector3.up * 0.8f, 0.3f, 0.4f, 0.035f, 3.5f, gold, pale, tread.y);
                }
            }
        }

        // ================================================================ the Hanging Garden (Venom Jungle)

        /// <summary>A garden grown in the branches, by one who would not set foot on the poisoned ground. The tree has kept it for her: it is still in flower, and lets its petals down; after dark there is a little light up among them.</summary>
        sealed class HangingGarden : Wonder
        {
            Light among; float next;
            public override float Reach { get { return 180f; } }

            public override void Begin() { among = Lamp(at + Vector3.up * 6f, new Color(0.8f, 0.66f, 1f), 16f); }

            public override void Tick(float dt, float near, float hour)
            {
                among.intensity = Dark(hour) * (1.3f + 0.2f * Mathf.Sin(Time.time * 0.5f));
                if (near > 90f && !WakeAll || Time.time < next) return; next = Time.time + 3.2f;
                var c = UnityEngine.Random.insideUnitCircle * 4f; var wind = Weather.Here != null ? new Vector3(4f, 0, 3f) * Weather.Here.Wind * 0.12f : Vector3.zero;
                all.bits.Throw(HandBits.Sort.Petals, at + new Vector3(c.x, UnityEngine.Random.Range(7f, 10f), c.y), Vector3.down * 0.75f + wind, 7f, 0.45f, 0.13f, 10f, new Color(0.8f, 0.64f, 0.95f, 0.85f), new Color(0.96f, 0.88f, 1f, 0.85f), at.y);
            }
        }

        // ================================================================ the Shrine in the Reeds (Blackwind Marsh)

        /// <summary>Somebody keeps its lamp lit. It burns day and night; in the small hours it goes out for as long as it takes to fill, and is burning again.</summary>
        sealed class ReedShrine : Wonder
        {
            Light lamp; Transform flame; float trimmed = -100f; float lastHour = -1f;
            public override float Reach { get { return 220f; } }

            public override void Begin()
            {
                var fore = stand - at; fore.y = 0f; fore = fore.sqrMagnitude > 0.01f ? fore.normalized : Vector3.forward; var bowl = new Vector3(at.x, Top(at) + 1.32f, at.z) + fore * 0.95f;
                lamp = Lamp(bowl + Vector3.up * 0.45f + fore * 0.35f, new Color(1f, 0.74f, 0.38f), 12f);
                flame = Thing("flame", HandMesh.Get("wonder-flame", h => { var c = HandMesh.Ink("#ffd9a0", 1f); h.Turned(Vector3.zero, c, 7, new Vector2(0.001f, 0f), new Vector2(0.05f, 0.04f), new Vector2(0.035f, 0.12f), new Vector2(0.001f, 0.22f)); }), bowl, Color.black);
                lastHour = DayClock.Now != null ? DayClock.Now.hour : -1f;
            }

            public override void Tick(float dt, float near, float hour)
            {
                if (lastHour >= 0f && lastHour < 3f && hour >= 3f && hour - lastHour < 1f)
                {
                    trimmed = Time.time; // the keeper comes by water: nobody is seen, only the ring where the pole went in
                    all.bits.Throw(HandBits.Sort.Rings, new Vector3(stand.x, Top(stand) + 0.05f, stand.z), Vector3.zero, 0f, 1f, 3.2f, 5f, new Color(1f, 0.9f, 0.7f, 0.5f), new Color(0.9f, 0.9f, 0.9f, 0.4f), Top(stand));
                }
                lastHour = hour; float since = Time.time - trimmed, out_ = since < 14f ? 0f : Mathf.Clamp01((since - 14f) / 1.2f);
                float flick = 0.86f + 0.1f * Mathf.PerlinNoise(Time.time * 5.3f, 2.1f) + 0.04f * Mathf.Sin(Time.time * 17f);
                lamp.intensity = Mathf.Lerp(1.6f, 6f, Dark(hour)) * flick * out_;
                flame.gameObject.SetActive(out_ > 0.02f); flame.localScale = new Vector3(1f, 0.8f + 0.5f * flick, 1f) * out_; Shine(flame, new Color(1f, 0.72f, 0.3f) * (5f * flick));
            }
        }
    }

    /// <summary>Sounds made by code for the wonders: kept once made. Loops are made to close on themselves.</summary>
    public static class Tone
    {
        const int Rate = 32000;
        static readonly Dictionary<string, AudioClip> kept = new Dictionary<string, AudioClip>();

        static AudioClip Keep(string name, Func<float[]> make)
        {
            AudioClip c; if (kept.TryGetValue(name, out c) && c != null) return c;
            var d = make(); float top = 0.0001f; foreach (var v in d) top = Mathf.Max(top, Mathf.Abs(v)); for (int i = 0; i < d.Length; i++) d[i] *= 0.9f / top;
            c = AudioClip.Create(name, d.Length, 1, Rate, false); c.SetData(d, 0); return kept[name] = c;
        }

        /// <summary>A struck bell: its hum, its strike note and the partials over it, each dying at its own pace, with the slow beat a cast bell has.</summary>
        public static AudioClip Bell(string name, float seconds, float hum, float bright)
        {
            return Keep(name, () =>
            {
                var d = new float[(int)(seconds * Rate)];
                // ratio to the hum, loudness, seconds to die to a third
                float[,] parts = { { 1f, 1f, seconds * 0.5f }, { 2f, 0.85f, seconds * 0.36f }, { 2.4f, 0.55f, seconds * 0.28f }, { 3f, 0.5f, seconds * 0.2f }, { 4f, 0.42f * bright, seconds * 0.13f }, { 5.33f, 0.28f * bright, seconds * 0.08f }, { 6.7f, 0.2f * bright, seconds * 0.05f }, { 8.2f, 0.12f * bright, seconds * 0.03f } };
                for (int k = 0; k < parts.GetLength(0); k++)
                {
                    double f = hum * parts[k, 0], f2 = f * 1.0035, w = 2 * Math.PI / Rate; float loud = parts[k, 1], die = parts[k, 2];
                    for (int i = 0; i < d.Length; i++) { float t = i / (float)Rate, env = Mathf.Exp(-t / die * 1.1f); d[i] += loud * env * (float)(0.6 * Math.Sin(f * w * i) + 0.4 * Math.Sin(f2 * w * i + k)); }
                }
                var rnd = new System.Random(11); float low = 0f; int hit = (int)(0.05f * Rate); // the striker
                for (int i = 0; i < hit; i++) { low += 0.2f * ((float)rnd.NextDouble() * 2f - 1f - low); d[i] += low * 1.6f * (1f - i / (float)hit); }
                int fade = (int)(0.4f * Rate); for (int i = 0; i < fade; i++) d[d.Length - 1 - i] *= i / (float)fade;
                return d;
            });
        }

        /// <summary>Noise through a low door, at `cut` hertz, closing on itself.</summary>
        static float[] Rumble(float seconds, float cut, int seed)
        {
            int n = (int)(seconds * Rate), lap = Rate / 2; var d = new float[n + lap]; var rnd = new System.Random(seed); float low = 0f, low2 = 0f, k = 1f - Mathf.Exp(-2f * Mathf.PI * cut / Rate);
            for (int i = 0; i < d.Length; i++) { low += k * ((float)rnd.NextDouble() * 2f - 1f - low); low2 += k * (low - low2); d[i] = low2; }
            var o = new float[n]; for (int i = 0; i < n; i++) { float a = i < lap ? i / (float)lap : 1f; o[i] = d[i] * a + (i < lap ? d[n + i] * (1f - a) : 0f); }
            return o;
        }

        /// <summary>Two stones going round on each other: a low rumble that comes and goes once a turn, and the grit under it.</summary>
        public static AudioClip Grind(string name, float turn)
        {
            return Keep(name, () =>
            {
                float[] low = Rumble(turn, 140f, 3), grit = Rumble(turn, 1500f, 5); var d = new float[low.Length];
                for (int i = 0; i < d.Length; i++) { float t = i / (float)d.Length, round = 0.65f + 0.35f * Mathf.Sin(t * Mathf.PI * 2f), catchy = Mathf.Pow(Mathf.Max(0f, Mathf.Sin(t * Mathf.PI * 2f * 3f)), 6f); d[i] = low[i] * 6f * round + grit[i] * (0.5f + 1.4f * catchy) + 0.08f * Mathf.Sin(t * Mathf.PI * 2f * 46f * turn); }
                return d;
            });
        }

        /// <summary>Something very large breathing: in for five parts, out for nine, far under hearing's middle.</summary>
        public static AudioClip Breath(string name, float seconds)
        {
            return Keep(name, () =>
            {
                float[] air = Rumble(seconds, 420f, 8), deep = Rumble(seconds, 70f, 9); var d = new float[air.Length];
                for (int i = 0; i < d.Length; i++)
                {
                    float t = i / (float)d.Length, swell = t < 0.36f ? Mathf.Sin(t / 0.36f * Mathf.PI) * 0.7f : Mathf.Pow(Mathf.Sin((t - 0.36f) / 0.64f * Mathf.PI), 1.6f);
                    d[i] = air[i] * swell * (t < 0.36f ? 1.3f : 2.2f) + deep[i] * 9f * swell + 0.25f * swell * Mathf.Sin(t * seconds * 2f * Mathf.PI * 38f);
                }
                return d;
            });
        }

        /// <summary>Air coming up a shaft: a hollow note that wanders.</summary>
        public static AudioClip Draught(string name, float seconds)
        {
            return Keep(name, () =>
            {
                float[] air = Rumble(seconds, 600f, 21), high = Rumble(seconds, 2600f, 22); var d = new float[air.Length];
                for (int i = 0; i < d.Length; i++) { float t = i / (float)d.Length, gust = 0.6f + 0.4f * Mathf.Sin(t * Mathf.PI * 2f) * Mathf.Sin(t * Mathf.PI * 6f); d[i] = air[i] * 3f * gust + high[i] * 0.5f * gust + 0.05f * gust * Mathf.Sin(t * seconds * 2f * Mathf.PI * 173f); }
                return d;
            });
        }

        /// <summary>One breath let go: air through a narrow place, rising and gone.</summary>
        public static AudioClip Sigh(string name, float seconds)
        {
            return Keep(name, () =>
            {
                float[] air = Rumble(seconds, 900f, 31), low = Rumble(seconds, 260f, 32); var d = new float[air.Length];
                for (int i = 0; i < d.Length; i++) { float t = i / (float)d.Length, swell = Mathf.Pow(Mathf.Sin(t * Mathf.PI), 2f) * (1f - 0.5f * t); d[i] = (air[i] + low[i] * 2.5f) * swell; }
                return d;
            });
        }

        /// <summary>A coin turning as it falls: a thin ring that drops away and is not heard to land.</summary>
        public static AudioClip Coin(string name, float seconds)
        {
            return Keep(name, () =>
            {
                var d = new float[(int)(seconds * Rate)]; double a = 0, b = 0;
                for (int i = 0; i < d.Length; i++)
                {
                    float t = i / (float)Rate, far = Mathf.Exp(-t * 1.5f), flip = 0.5f + 0.5f * Mathf.Sin(t * (38f + 30f * t)); // turning faster as it goes
                    a += 2 * Math.PI * (4300f - 500f * t) / Rate; b += 2 * Math.PI * (6900f - 800f * t) / Rate;
                    d[i] = far * flip * (float)(Math.Sin(a) + 0.6 * Math.Sin(b)) + (t < 0.012f ? (1f - t / 0.012f) * 0.8f * Mathf.Sin(i * 0.9f) : 0f);
                }
                return d;
            });
        }

        /// <summary>A small glass note over the fen, and its echo a fifth up.</summary>
        public static AudioClip Chime(string name, float seconds)
        {
            return Keep(name, () =>
            {
                var d = new float[(int)(seconds * Rate)]; float[] notes = { 1318.5f, 1975.5f, 2637f }; float[] when = { 0f, 0.55f, 1.3f };
                for (int k = 0; k < notes.Length; k++)
                    for (int i = (int)(when[k] * Rate); i < d.Length; i++) { float t = i / (float)Rate - when[k]; d[i] += (1f - 0.25f * k) * Mathf.Exp(-t * 1.3f) * (Mathf.Sin(2f * Mathf.PI * notes[k] * t) + 0.3f * Mathf.Sin(2f * Mathf.PI * notes[k] * 2.76f * t) * Mathf.Exp(-t * 4f)); }
                return d;
            });
        }
    }
}
