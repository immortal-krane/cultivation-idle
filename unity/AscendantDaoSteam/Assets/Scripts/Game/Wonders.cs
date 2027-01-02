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
    public sealed partial class Wonders : MonoBehaviour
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
            /// <summary>The words beside the use key when they stand where this can be struck or rung; null where it cannot. Asked only on foot and with nothing else in hand (Free).</summary>
            public virtual string Ask(Vector3 feet) { return null; }
            /// <summary>Whether it will answer now: a bell is let sound before it is struck again.</summary>
            public virtual bool Ready { get { return true; } }
            public virtual void Struck(Vector3 feet) { }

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

            /// <summary>How the thing that stands at `probe` is turned: whatever solid is nearest there, about the upright.</summary>
            protected Quaternion Frame(Vector3 probe, float within)
            {
                Collider best = null; float d = float.MaxValue;
                foreach (var c in Physics.OverlapSphere(probe, within, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore)) { if (c is TerrainCollider) continue; float dd = (c.bounds.ClosestPoint(probe) - probe).sqrMagnitude; if (dd < d) { d = dd; best = c; } }
                if (WakeAll) Debug.Log("[Wonders] " + id + " frame: " + (best == null ? "nothing solid there yet" : best.name + " under " + (best.transform.parent != null ? best.transform.parent.name : "nothing") + ", turned " + best.transform.eulerAngles.y.ToString("0") + ", at " + best.transform.position.ToString("0.0")) + "; the place at " + at.ToString("0.0"));
                if (best == null) throw new NotYet(); // the land has not brought it in yet: looked for again in a moment
                return Quaternion.Euler(0f, best.transform.eulerAngles.y, 0f);
            }

            /// <summary>A point of the thing as its maker wrote it (art/blender/steamkit: x to the right seen from behind, y back, z up), with its foot at `foot`.</summary>
            protected Vector3 Kit(Quaternion frame, float x, float y, float z, float foot) { return new Vector3(at.x, foot, at.z) + frame * new Vector3(-x, z, -y); }

            /// <summary>Where the player stands (the eye, where nobody is followed).</summary>
            protected static Vector3 Feet() { var cam = Camera.main; if (cam == null) return Vector3.one * 1e6f; var f = cam.GetComponent<FollowCamera>(); return f != null && f.target != null ? f.target.position : cam.transform.position; }

            static MaterialPropertyBlock block;
            protected static void Shine(Transform t, Color glow) { if (block == null) block = new MaterialPropertyBlock(); block.SetColor(HandMesh.Glow, glow); t.GetComponent<MeshRenderer>().SetPropertyBlock(block); }
        }

        /// <summary>What a place stands on is not in the world yet.</summary>
        public sealed class NotYet : Exception { }

        struct Fixed { public string land; public Vector3 at; public Func<Wonder> make; }

        /// <summary>By the id of the kept place.</summary>
        static readonly Dictionary<string, Func<Wonder>> ByPlace = new Dictionary<string, Func<Wonder>>
        {
            { "reflectionlessPool", () => new StillPool() }, { "hpFrozenBell", () => new FrozenBell() }, { "hpMillersWheel", () => new SilentMill() }, { "hpTurtleIsle", () => new BreathingIsle() }, { "hpDebtorsWell", () => new DebtorsWell() },
            { "seatSpires", () => new LooseStone() }, { "seatQuarry", () => new LooseStone() }, { "seatPass", () => new LooseStone() }, // Loose.cs
            { "hpSkyWell", () => new SkyWell() }, { "hpLanternBridge", () => new LanternBridge() }, { "hpReedShrine", () => new ReedShrine() },
            { "hpHermitsCave", () => new HermitsTea() },
            { "seatCrater", () => new LoneFlower() }, // LoneFlower.cs
            { "hpBrokenBanner", () => new BrokenBanner() }, { "hpGlassField", () => new GlassField() }, { "hpDrownedGate", () => new DrownedGate() }, { "hpBuriedCaravan", () => new BuriedCaravan() }, { "hpWatchersPlatform", () => new WatchersPlatform() },
            { "swordCliff", () => new PlantedSwords() }, { "hpLastWord", () => new LastWord() }, { "hpFirstStep", () => new FirstStep() }, { "hpHangedGarden", () => new HangingGarden() },
        };

        /// <summary>Things that are not kept places: the land they stand in and where (east and north as the plans write them, metres up).</summary>
        static readonly Fixed[] Others =
        {
            new Fixed { land = "frostpeak", at = new Vector3(-4150.3f, 186f, -2959.9f), make = () => new TempleBell() }, // the Bell of Frostpeak on its knoll (Regions/frostpeak.json, bellTemple)
            new Fixed { land = "thousandIsles", at = new Vector3(-9288f, 4.2f, 2265f), make = () => new HarbourBell() }, // over Pearlhaven's harbour (Regions/thousandIsles.json, harbourBell)
            new Fixed { land = "blackwindMarsh", at = new Vector3(2752f, 1f, 3440f), make = () => new BlackPool() }, // off the firm place in the Black Water (Regions/blackwindMarsh.json, mounds)
        };

        public static Wonders Here { get; private set; }
        /// <summary>For the checks: when the watcher's drum was last beaten.</summary>
        internal static float Drummed = -100f;
        /// <summary>For the checks: what is awake.</summary>
        public IEnumerable<string> Awake_ { get { foreach (var w in awake) yield return w.Key; } }
        /// <summary>For the checks: every one this land has wakes at once, however far.</summary>
        public static bool WakeAll;
        /// <summary>For the checks: how many wet footprints lie at the Shrine in the Reeds, and whether a boat's furrow does; -1 while it sleeps.</summary>
        public int ReedPrints(out bool keel) { keel = false; foreach (var w in awake.Values) { var s = w as ReedShrine; if (s != null) return s.Wet(out keel); } return -1; }

        /// <summary>For the checks: how far the glimpse in the glass crater has got (0 none; -1 while it sleeps), the mark to stand in, the stand before it, and whether it would answer now.</summary>
        public int Glass(out Vector3 mark, out Vector3 before, out bool due) { mark = before = Vector3.zero; due = false; foreach (var w in awake.Values) { var g = w as GlassField; if (g != null) return g.Told(out mark, out before, out due); } return -1; }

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

        void LateUpdate() { if (bits != null) bits.Draw(0); Offer(); }

        // ================================================================ rung by hand (the use key: Rig.cs)

        Wonder by; string words; bool told;
        /// <summary>For the checks: what is offered now, and how often something was struck by hand.</summary>
        public string Offered { get { return told ? words : ""; } }
        public int Strikes { get; private set; }

        /// <summary>On their own feet, hands empty, and nobody else asking for the key.</summary>
        static bool Free(SaveKeeper k)
        {
            if (k == null || !k.Living || k.rig == null || k.rig.walker == null || k.Hud.MenuOpen) return false;
            var w = k.rig.walker; var acts = Acts.Here; var hunts = Hunts.Here; var folk = Folk.Here;
            return w.enabled && !k.rig.Holding && !w.Flying && w.riding == null && !w.Drawn && !Ferry.Sailing && Ferry.Near == null && Underground.Now == null && !Acts.Working && !Stories.Speaking
                && (acts == null || !acts.Says) && (hunts == null || !hunts.Says && !hunts.Threatened) && (folk == null || !folk.Says);
        }

        void Offer()
        {
            var folk = Folk.Here; var k = folk != null ? folk.keeper : null; by = null; words = null;
            if (Free(k)) { var feet = k.rig.walker.transform.position; foreach (var w in awake.Values) { words = w.Ask(feet); if (words != null) { by = w; break; } } }
            if (by != null && by.Ready) { told = true; k.Hud.Say(words, null, true); return; }
            if (!told) return; told = false;
            if (k != null && (folk == null || !folk.Says) && !Stories.Speaking && (Acts.Here == null || !Acts.Here.Says) && (Hunts.Here == null || !Hunts.Here.Says)) k.Hud.Say(null, null, false); // or the line is theirs now
        }

        /// <summary>The use key, pressed in the world. While a note still sounds the press is taken and nothing done, so that a second one does not call the beast.</summary>
        public static bool Press()
        {
            var h = Here; var folk = Folk.Here; if (h == null || h.by == null || folk == null || !Free(folk.keeper)) return false;
            if (h.by.Ready) { h.Strikes++; h.by.Struck(folk.keeper.rig.walker.transform.position); }
            return true;
        }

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
            if (has)
            {
                if (!WakeAll && d >= w.Reach * 1.2f) return;
                if (Mathf.Abs(Top(at, w.Iced) - w.top) < 0.05f) { seen.Add(key); return; }
                Let(w); awake.Remove(key); // its water came in after it: made again at the right height now, with no dark moment between
            }
            w = make(); if (!WakeAll && d > w.Reach) return;
            if (bits == null) bits = new HandBits();
            w.id = id; w.top = Top(at, w.Iced); w.at = at; w.stand = stand; w.all = this; w.root = new GameObject("Wonder " + key).transform; w.root.SetParent(transform, false); w.root.position = at;
            if (WakeAll) Debug.Log("[Wonders] " + key + " at " + at.ToString("0.0") + " stand " + stand.ToString("0.0") + " top " + w.top.ToString("0.0"));
            try { w.Begin(); } catch (NotYet) { Destroy(w.root.gameObject); return; } catch (Exception e) { Debug.LogWarning("[Wonders] " + key + " would not begin: " + e.Message); Destroy(w.root.gameObject); return; }
            awake[key] = w; seen.Add(key);
        }

        // ================================================================ the moment a place is found (Folk.cs)

        AudioSource found;

        /// <summary>A place has just been found for the first time: a low note, and light going out from it over the ground and up from the thing itself.</summary>
        public static void Found(Sites.Site s, float wide)
        {
            var w = Here; if (w == null) return; if (w.bits == null) w.bits = new HandBits();
            bool hidden = s.kind == "hidden", small = s.kind == "secret";
            if (w.found == null) { w.found = w.gameObject.AddComponent<AudioSource>(); w.found.playOnAwake = false; w.found.spatialBlend = 0f; }
            w.found.pitch = 1f; w.found.PlayOneShot(small ? Tone.Chime("found-small", 3f) : Tone.Found(hidden ? "found-hidden" : "found-place", hidden), small ? 0.25f : 0.5f);
            Color gold = hidden ? new Color(0.78f, 0.9f, 1f, 0.55f) : new Color(1f, 0.9f, 0.62f, 0.55f), pale = hidden ? new Color(0.9f, 0.96f, 1f, 0.4f) : new Color(1f, 0.96f, 0.82f, 0.4f);
            RaycastHit hit; var foot = s.stand; if (Physics.Raycast(foot + Vector3.up * 2f, Vector3.down, out hit, 6f, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore)) foot = hit.point; foot.y = Mathf.Max(foot.y, Top(foot));
            float reach = small ? 2.5f : Mathf.Clamp(wide + 6f, 9f, 30f);
            w.bits.Throw(HandBits.Sort.Rings, foot + Vector3.up * 0.07f, Vector3.zero, 0f, 1f, reach, small ? 2.5f : 5f, gold, pale, foot.y);
            if (small) return;
            w.bits.Throw(HandBits.Sort.Rings, foot + Vector3.up * 0.09f, Vector3.zero, 0f, 1f, reach * 0.55f, 6f, pale, gold, foot.y);
            w.bits.Throw(HandBits.Sort.Embers, new Vector3(s.at.x, Mathf.Max(s.at.y, foot.y) + 1.2f, s.at.z), Vector3.up * 1.1f, Mathf.Min(wide, 5f), 1f, 0.09f, 6f, gold, pale, foot.y);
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

        /// <summary>The great bell on the knoll over Frostmarch Hold is struck at dawn, at noon and at dusk: three slow strokes heard across the valley.
        /// Whoever stands under it may strike it too (owner, 2026-12-22): one stroke, for nothing but the sound of it.</summary>
        sealed class TempleBell : Wonder
        {
            static readonly float[] Hours = { 6f, 12f, 18f };
            /// <summary>Between two strokes by hand, seconds: as slow as the hours are struck. How near its middle, and how far under `at` the upper terrace lies.</summary>
            const float Wait = 6.5f, Near = 8f, Under = 6.8f;
            AudioSource voice; float last = -1f; int left; float strike, hand = -100f;
            public override float Reach { get { return 1500f; } }

            public override string Ask(Vector3 feet) { return Flat(feet, at) <= Near && Mathf.Abs(feet.y - (at.y - Under)) < 1.7f ? "Ring the bell" : null; }
            public override bool Ready { get { return left == 0 && Time.time - hand >= Wait && Time.time - strike >= 0f; } }
            public override void Struck(Vector3 feet)
            {
                hand = Time.time; voice.PlayOneShot(voice.clip, 1f);
                all.bits.Throw(HandBits.Sort.Rings, new Vector3(at.x, feet.y + 0.07f, at.z), Vector3.zero, 0f, 1f, 11f, 4f, new Color(1f, 0.9f, 0.62f, 0.5f), new Color(1f, 0.96f, 0.82f, 0.35f), feet.y);
            }

            public override void Begin() { voice = Voice(Tone.Bell("temple-bell", 11f, 62f, 1f), 60f, 1500f, false); last = DayClock.Now != null ? DayClock.Now.hour : -1f; }

            public override void Tick(float dt, float near, float hour)
            {
                if (last >= 0f) foreach (var h in Hours) if (last < h && hour >= h && hour - last < 1f) { left = 3; strike = Time.time; }
                last = hour;
                if (left > 0 && Time.time >= strike) { left--; strike = Time.time + 6.5f; voice.PlayOneShot(voice.clip, 1f); }
            }
        }

        // ================================================================ the harbour bell (Thousand Isles)

        /// <summary>The bell in the red tower by the water, as big as a boat's cabin. It is there to be struck, so it may be: one slow stroke a press, heard over the harbour. It pays nothing. The bells whose stories say that nobody rings them stay as they are.</summary>
        sealed class HarbourBell : Wonder
        {
            /// <summary>Seconds between two strokes, and how near its middle one stands: inside its four posts (art/blender/steamkit/isles.py, harbour_bell).</summary>
            const float Wait = 7f, Near = 3.4f;
            static readonly string[] Lines = { "It is lower than you thought. You feel it in your teeth.", "The note goes out over the water, and does not come back.", "Nobody on the quay looks up. Bells are for boats." };
            AudioSource voice; float floor, hand = -100f; static int rung; // each once while the game runs, then only the bell
            public override float Reach { get { return 700f; } }

            public override void Begin()
            {
                floor = float.MaxValue; // its terrace: the lowest thing built under the bell
                foreach (var hit in Physics.RaycastAll(at + Vector3.up * 4f, Vector3.down, 9f, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore)) if (!(hit.collider is TerrainCollider) && !(hit.collider is CharacterController) && hit.normal.y > 0.9f) floor = Mathf.Min(floor, hit.point.y);
                if (floor == float.MaxValue) throw new NotYet(); voice = Voice(Tone.Bell("harbour-bell", 12f, 52f, 1f), 40f, 700f, false);
            }
            public override void Tick(float dt, float near, float hour) { }
            public override string Ask(Vector3 feet) { return Flat(feet, at) <= Near && Mathf.Abs(feet.y - floor) < 1f ? "Ring the bell" : null; }
            public override bool Ready { get { return Time.time - hand >= Wait; } }
            public override void Struck(Vector3 feet)
            {
                hand = Time.time; voice.PlayOneShot(voice.clip, 1f); var folk = Folk.Here; if (rung < Lines.Length && folk != null && folk.keeper != null) folk.keeper.Hud.Toast(Lines[rung++], 5f);
                all.bits.Throw(HandBits.Sort.Rings, new Vector3(at.x, floor + 0.07f, at.z), Vector3.zero, 0f, 1f, 6f, 3.5f, new Color(1f, 0.9f, 0.62f, 0.5f), new Color(1f, 0.96f, 0.82f, 0.35f), floor);
            }
        }

        // ================================================================ the Sword-Planted Cliff (Kunlun)

        /// <summary>One may take hold of a sword at the cliff's foot and pull. It does not come out: a few words, a note of steel, and nothing else. Nothing is kept.</summary>
        sealed class PlantedSwords : Wonder
        {
            /// <summary>The nine that stand at its foot: this far before its middle, and as far to both sides (art/blender/steamkit/highland.py, sword_cliff).</summary>
            const float From = 4.4f, To = 7.4f, Wide = 10.5f, Wait = 3.5f;
            static readonly string[] Lines = { "It does not come out.", "It hums under the hand, and stays where it is.", "It does not give. Whoever left it meant it to stay." };
            AudioSource voice; float pulled = -100f; int pulls;

            public override void Begin() { voice = Voice(Tone.Bell("planted-sword", 3.2f, 311f, 1f), 2f, 28f, false); }
            public override void Tick(float dt, float near, float hour) { }
            public override string Ask(Vector3 feet)
            {
                var out_ = Fore(); var d = feet - at; if (Mathf.Abs(d.y) > 4f) return null; d.y = 0f; float ahead = Vector3.Dot(d, out_);
                return ahead > From && ahead < To && Mathf.Abs(Vector3.Dot(d, new Vector3(out_.z, 0, -out_.x))) < Wide ? "Pull at a sword" : null;
            }
            public override bool Ready { get { return Time.time - pulled >= Wait; } }
            public override void Struck(Vector3 feet)
            {
                pulled = Time.time; voice.PlayOneShot(voice.clip, 0.45f);
                var folk = Folk.Here; if (folk != null && folk.keeper != null) folk.keeper.Hud.Toast(Lines[Mathf.Min(pulls, Lines.Length - 1)], Wait); pulls++;
            }
        }

        // ================================================================ the Miller's Silent Wheel (Willowmere)

        /// <summary>The wheel turns with no water (Editor/LandPlaces.cs hangs it). Inside, the stones grind: heard from the lane, and a little flour drifts from the door.</summary>
        sealed class SilentMill : Wonder
        {
            AudioSource grind; float puff; Vector3 door, out_;
            public override float Reach { get { return 140f; } }
            public override void Begin()
            {
                grind = Voice(Tone.Grind("mill-grind", 6f), 4f, 70f, true);
                out_ = Fore(); door = Vector3.Lerp(at, stand, 0.55f); door.y = Floor(door, 3f);
                // What has drifted out over the years lies on the step: a pale dusting, thickest at the sill.
                var dust = HandMesh.Get("wonder-flour", h =>
                {
                    var rnd = new System.Random(77); Color pale = HandMesh.Ink("#b9b19c"), paler = HandMesh.Ink("#cbc4b0");
                    for (int i = 0; i < 30; i++)
                    {
                        float far = Mathf.Pow((float)rnd.NextDouble(), 1.6f) * 1.8f, side = ((float)rnd.NextDouble() - 0.5f) * (1f + far * 0.7f), r = 0.3f - far * 0.1f + (float)rnd.NextDouble() * 0.08f;
                        h.Turned(new Vector3(side, 0.012f + i * 0.0004f, far), i % 3 == 0 ? paler : pale, 7, new Vector2(r, 0f), new Vector2(r * 0.7f, 0.006f), new Vector2(0.001f, 0.008f));
                    }
                });
                Thing("flour", dust, door, Color.black).rotation = Quaternion.LookRotation(out_);
            }

            public override void Tick(float dt, float near, float hour)
            {
                grind.volume = Mathf.MoveTowards(grind.volume, 0.85f, dt * 0.5f);
                if (near > 60f || Time.time < puff) return; puff = Time.time + UnityEngine.Random.Range(2.2f, 4f);
                all.bits.Throw(HandBits.Sort.Steam, door + Vector3.up * 1.1f, out_ * 0.4f + Vector3.up * 0.1f, 0.5f, 0.28f, 0.4f, 6f, new Color(0.66f, 0.63f, 0.57f, 0.1f), new Color(0.72f, 0.7f, 0.64f, 0.06f), door.y);
            }
        }

        // ================================================================ the Island That Breathes (Thousand Isles)

        /// <summary>One breath in fourteen seconds: the sea draws back from its shell and is let go again in slow rings, and close by it can be heard.</summary>
        sealed class BreathingIsle : Wonder
        {
            const float Breath = Breathing.Breath;
            AudioSource voice; int ring = -1;
            /// <summary>From this far off the ring is wide, and its breath stands over it like a whale's.</summary>
            const float Afar = 150f;
            public override float Reach { get { return 1400f; } }
            public override void Begin() { voice = Voice(Tone.Breath("isle-breath", Breath), 12f, 120f, true); voice.time = Breathing.Phase * Breath % voice.clip.length; }

            public override void Tick(float dt, float near, float hour)
            {
                voice.volume = Mathf.MoveTowards(voice.volume, 0.9f, dt * 0.4f);
                int n = Mathf.FloorToInt(Time.time / Breath * 2f); if (n == ring) return; ring = n; // as it breathes out, and again as it draws in
                float Sea = Top(at) + 0.07f; var sea = new Vector3(at.x, Sea, at.z);
                all.bits.Throw(HandBits.Sort.Rings, sea, Vector3.zero, 0f, 1f, (n & 1) == 0 ? near > Afar ? 80f : 46f : 30f, 7f, new Color(0.92f, 0.98f, 1f, 0.55f), new Color(0.8f, 0.95f, 1f, 0.4f), Sea);
                if ((n & 1) != 0) return; bool far = near > Afar; // breathing out: mist from the top of it, thin for whoever stands on it
                all.bits.Throw(HandBits.Sort.Steam, sea + Vector3.up * 7f, Vector3.up * (far ? 3.4f : 1.6f), 0.35f, far ? 0.8f : 0.25f, far ? 4f : 1.6f, 7f, new Color(0.9f, 0.95f, 1f, 0.12f), new Color(0.8f, 0.88f, 0.95f, 0.08f), Sea);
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
            AudioSource wind; Light noon; float mote; Material shaft;
            /// <summary>The kit's sky lies level under the rim (art/blender/steamkit/cloudland.py, sky_well: 1.6 m round, at 0.92, its clouds to 0.941). This goes just over it and shows a shaft going down to that sky. -flatwell leaves it out.</summary>
            const float Lies = 0.965f, Wide = 1.6f, Reaches = 1.63f; // the rim leans out: at that height it is 1.615 m round
            public override float Reach { get { return 200f; } }

            public override void Begin() { wind = Voice(Tone.Draught("well-draught", 7f), 2f, 34f, true); noon = Lamp(at + Vector3.up * 1.6f, new Color(0.5f, 0.78f, 1f), 13f); Deepen(); }

            void Deepen()
            {
                if (Route.Flag("-flatwell")) return; var shader = Resources.Load<Shader>("WellShaft"); if (shader == null || !shader.isSupported) { Debug.LogWarning("[Wonders] the well's shaft cannot be drawn here"); return; }
                var disc = HandMesh.Get("wonder-well-shaft", h => { for (int i = 0; i < 24; i++) { float a = i * Mathf.PI / 12f, b = (i + 1) * Mathf.PI / 12f; h.Tri(Vector3.zero, new Vector3(Mathf.Sin(a), 0f, Mathf.Cos(a)) * Reaches, new Vector3(Mathf.Sin(b), 0f, Mathf.Cos(b)) * Reaches, Color.white); } });
                var middle = at + Vector3.up * Lies; var t = Thing("shaft", disc, middle, Color.black); shaft = new Material(shader) { name = "Well shaft" }; shaft.SetVector("_Middle", new Vector4(middle.x, middle.y, middle.z, Wide)); t.GetComponent<MeshRenderer>().sharedMaterial = shaft;
            }

            public override void End() { if (shaft != null) Destroy(shaft); }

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
            const int Many = 9, Shy = 2; const float Apart = 11f, First = 20f; static readonly bool bold = Route.Flag("-boldlamp"); float turned; // the third is the shy lamplighter's: out while one looks at it (Stories.FirstLands.cs)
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
                    float pace = 0.6f;
                    if (i == Shy && !bold && cam != null && dark > 0.6f && d < 90f)
                    {
                        float ahead = Vector3.Dot(cam.transform.forward, (p - eye).normalized); if (ahead > 0.985f) { if (lit[i] > 0.3f) Stories.Sign("shyLooked"); want = 0f; pace = 3f; }
                        turned = ahead < -0.2f ? turned + dt : 0f; if (turned > 8f) Stories.Sign("shyBehind");
                    }
                    lit[i] = Mathf.MoveTowards(lit[i], want, dt * pace); bool show = lit[i] > 0.01f; if (orb[i].gameObject.activeSelf != show) orb[i].gameObject.SetActive(show);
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
            AudioSource note; Light print; Vector3 tread, on; float next, began = -100f; int stage; PaleSteps steps;
            public override float Reach { get { return 140f; } }

            public override void Begin()
            {
                on = -Fore(); tread = new Vector3(at.x, Floor(at, 8f), at.z); // onward: the way one faces, coming to it
                print = Lamp(tread + Vector3.up * 0.4f, new Color(1f, 0.9f, 0.62f), 7f); note = Voice(Tone.Chime("step-chime", 5f), 4f, 60f, false); note.pitch = 0.5f; note.volume = 0.6f;
                next = Time.time + (WakeAll ? 2f : 5f); steps = new PaleSteps(all.bits, at, tread); // Wonders.PaleSteps.cs
            }

            public override void End() { if (steps != null) steps.Stand(); }

            public override void Tick(float dt, float near, float hour)
            {
                steps.Tick(dt, Feet());
                print.intensity = Dark(hour) * (1.1f + 0.25f * Mathf.Sin(Time.time * 0.8f)); float since = Time.time - began;
                Color gold = new Color(1f, 0.93f, 0.7f, 0.85f), pale = new Color(1f, 0.86f, 0.55f, 0.7f);
                if (stage == 0 && (near < 14f || WakeAll) && Time.time >= next) { stage = 1; began = Time.time; all.bits.Throw(HandBits.Sort.Rings, tread + Vector3.up * 0.05f, Vector3.zero, 0f, 1f, 1.5f, 2.8f, gold, pale, tread.y); }
                else if (stage == 1 && since > 1.1f) { stage = 2; var air = tread + on * 0.85f + Vector3.up * 0.8f; all.bits.Throw(HandBits.Sort.Rings, air, Vector3.zero, 0f, 1f, 1.1f, 2.6f, gold, pale, air.y); all.bits.Throw(HandBits.Sort.Light, air, Vector3.up * 0.2f, 0.4f, 0.5f, 0.11f, 2.2f, gold, pale, tread.y); note.Play(); }
                else if (stage == 2 && since > 2.1f)
                {
                    stage = 0; next = Time.time + (WakeAll ? 7f : UnityEngine.Random.Range(14f, 26f)); // and where the third would be, only a little light going up
                    all.bits.Throw(HandBits.Sort.Embers, tread + on * 1.7f + Vector3.up * 1.6f, Vector3.up * 0.9f, 0.45f, 0.8f, 0.1f, 4f, gold, pale, tread.y);
                }
            }
        }

        // ================================================================ the Hanging Garden (Venom Jungle)

        /// <summary>A garden grown in the branches, by one who would not set foot on the poisoned ground. The tree has kept it for her: it is still in flower, and lets its petals down; after dark there is a little light up among them.</summary>
        sealed class HangingGarden : Wonder
        {
            Light among; Transform tree; Vector3 foot; float next;
            public override float Reach { get { return 220f; } }

            public override void Begin()
            {
                // The mound is what is left of where she would not walk; her tree stands on it, with the garden still up in its boughs.
                foot = new Vector3(at.x, Floor(at, 40f) - 0.3f, at.z);
                tree = Thing("garden tree", HandMesh.Get("wonder-garden-tree", Tree), foot, Color.black); tree.rotation = Quaternion.LookRotation(Fore());
                among = Lamp(foot + Vector3.up * 8.5f, new Color(0.8f, 0.66f, 1f), 20f);
            }

            static void Tree(HandMesh h)
            {
                var rnd = new System.Random(4127); System.Func<float> r = () => (float)rnd.NextDouble();
                Color bark = HandMesh.Ink("#4f3d30"), bark2 = HandMesh.Ink("#6a5442"), leaf = HandMesh.Ink("#3f6b42"), leaf2 = HandMesh.Ink("#5f8f4e"), plank = HandMesh.Ink("#7a5c3e"), cord = HandMesh.Ink("#3a2f25");
                Color[] bloom = { HandMesh.Ink("#c9a2ea", 0.5f), HandMesh.Ink("#e6d0f8", 0.6f), HandMesh.Ink("#b487dc", 0.45f), HandMesh.Ink("#f3e6ff", 0.7f) };
                // Roots gripping the mound, and a trunk that leans a little and forks.
                for (int k = 0; k < 6; k++) { float a = k * 60f + r() * 25f; var d = Quaternion.Euler(0, a, 0) * Vector3.forward; h.Rod(new Vector3(0, 1.1f, 0) + d * 0.3f, d * (2.2f + r()) + Vector3.down * 0.5f, 0.34f, 0.1f, bark, bark2, 6); }
                var fork = new Vector3(0.5f, 5.4f, 0.3f); h.Rod(new Vector3(0, -0.6f, 0), new Vector3(0.2f, 2.6f, 0.1f), 0.95f, 0.72f, bark, bark, 9); h.Rod(new Vector3(0.2f, 2.6f, 0.1f), fork, 0.72f, 0.56f, bark, bark2, 9);
                // Seven boughs, each carrying its bed of flowers and the leaves over it.
                for (int k = 0; k < 7; k++)
                {
                    float a = k * (360f / 7f) + r() * 20f, reach = 4.2f + r() * 2.6f, rise = 1.4f + r() * 3.2f; var d = Quaternion.Euler(0, a, 0) * Vector3.forward;
                    Vector3 from = fork + Vector3.down * (r() * 1.2f), mid = from + d * reach * 0.55f + Vector3.up * rise * 0.7f, end = from + d * reach + Vector3.up * rise;
                    h.Rod(from, mid, 0.34f, 0.22f, bark, bark2, 7); h.Rod(mid, end, 0.22f, 0.09f, bark2, bark2, 6);
                    // leaves over the bough, flowers under and among them
                    for (int n = 0; n < 4; n++) { var p = Vector3.Lerp(mid, end, 0.25f + n * 0.3f) + new Vector3(r() - 0.5f, 0.7f + r() * 0.9f, r() - 0.5f) * 1.6f; h.Lump(p, new Vector3(2.6f + r(), 1.1f + r() * 0.5f, 2.6f + r()), n % 2 == 0 ? leaf : leaf2, rnd.Next(1000)); }
                    for (int n = 0; n < 6; n++) { var p = Vector3.Lerp(mid, end, 0.1f + r() * 1.05f) + new Vector3(r() - 0.5f, r() * 0.9f - 0.1f, r() - 0.5f) * 2.2f; h.Lump(p, new Vector3(0.9f + r() * 0.9f, 0.55f + r() * 0.4f, 0.9f + r() * 0.9f), bloom[rnd.Next(bloom.Length)], rnd.Next(1000)); }
                    // a trough of earth slung under the bough on two cords, its flowers trailing over the side
                    var hang = Vector3.Lerp(mid, end, 0.45f); float drop = 1.3f + r() * 1.1f; var bed = hang + Vector3.down * drop; var along = Vector3.Cross(Vector3.up, d).normalized; var turn = Quaternion.LookRotation(d);
                    h.Rod(hang + along * 0.5f, bed + along * 0.5f, 0.02f, 0.02f, cord); h.Rod(hang - along * 0.5f, bed - along * 0.5f, 0.02f, 0.02f, cord);
                    h.Box(bed, new Vector3(1.35f, 0.3f, 0.45f), plank, turn, 1.08f, 1.15f);
                    for (int n = 0; n < 7; n++)
                    {
                        var at = bed + along * ((n - 3) * 0.19f) + Vector3.up * 0.15f; var lean = (d * (n % 2 == 0 ? 1f : -1f) + along * (r() - 0.5f)).normalized;
                        h.Leaf(at, Vector3.down, lean * 0.6f, 0.7f + r() * 0.9f, 0.09f, leaf2, bloom[rnd.Next(bloom.Length)], 4);
                        if (n % 2 == 1) h.Lump(at + Vector3.up * 0.14f, new Vector3(0.3f, 0.22f, 0.3f), bloom[rnd.Next(bloom.Length)], rnd.Next(1000));
                    }
                }
                // Where she lived: a deck in the fork, a rail, the ladder she drew up after her still lashed to it.
                h.Box(fork + new Vector3(0.9f, -0.2f, 0.4f), new Vector3(3f, 0.1f, 2.2f), plank, Quaternion.Euler(0, 20f, 0));
                for (int k = 0; k < 4; k++) { var c = fork + new Vector3(0.9f, -0.15f, 0.4f) + Quaternion.Euler(0, 20f, 0) * new Vector3(k < 2 ? -1.45f : 1.45f, 0, k % 2 == 0 ? -1.05f : 1.05f); h.Rod(c, c + Vector3.up * 0.9f, 0.04f, 0.04f, plank); }
                var l0 = fork + new Vector3(2.3f, -0.2f, 1.1f); h.Rod(l0, l0 + new Vector3(0.1f, 2.4f, 0.05f), 0.035f, 0.035f, plank); h.Rod(l0 + Vector3.forward * 0.4f, l0 + new Vector3(0.1f, 2.4f, 0.45f), 0.035f, 0.035f, plank);
                for (int k = 0; k < 6; k++) { var a = l0 + new Vector3(0.1f, 2.4f, 0.05f) * ((k + 0.5f) / 6f); h.Rod(a, a + Vector3.forward * 0.4f, 0.025f, 0.025f, plank); }
                // the crown
                for (int n = 0; n < 9; n++) { var p = fork + new Vector3((r() - 0.5f) * 5f, 3.6f + r() * 2.2f, (r() - 0.5f) * 5f); h.Lump(p, new Vector3(3f + r() * 1.4f, 1.3f + r() * 0.6f, 3f + r() * 1.4f), n % 3 == 0 ? bloom[n % bloom.Length] : n % 2 == 0 ? leaf : leaf2, rnd.Next(1000)); }
            }

            public override void Tick(float dt, float near, float hour)
            {
                float dark = Dark(hour);
                among.intensity = dark * (3.2f + 0.4f * Mathf.Sin(Time.time * 0.5f)); Shine(tree, new Color(0.74f, 0.56f, 1f) * (0.6f * dark)); // after dark the flowers keep a little light of their own
                if (near > 110f && !WakeAll || Time.time < next) return; next = Time.time + 3.2f;
                var c = UnityEngine.Random.insideUnitCircle * 5f; var wind = Weather.Here != null ? new Vector3(4f, 0, 3f) * Weather.Here.Wind * 0.12f : Vector3.zero;
                all.bits.Throw(HandBits.Sort.Petals, foot + new Vector3(c.x, UnityEngine.Random.Range(6f, 9f), c.y), Vector3.down * 0.75f + wind, 8f, 0.45f, 0.13f, 10f, new Color(0.8f, 0.64f, 0.95f, 0.85f), new Color(0.96f, 0.88f, 1f, 0.85f), foot.y);
            }
        }

        // ================================================================ the Hermit's Empty Cave (Azure Foothills)

        /// <summary>A bowl, a mat, a cup still half full of tea that has not gone cold. Down in the cell the cup steams, as it has for three hundred years: whoever sat here left a moment ago.</summary>
        sealed class HermitsTea : Wonder
        {
            /// <summary>The cup on the flat stone before the mat, in the cavern's own frame (art/blender/steamkit/caverns.py, hermit: x and y turned about, as every cavern is).</summary>
            static readonly Vector3 Cup = new Vector3(0.08f, 1.86f, -20.52f);
            Underground cave; Light warm; float next;
            public override float Reach { get { return 150f; } }

            public override void Begin() { warm = Lamp(at, new Color(1f, 0.82f, 0.6f), 1.6f); }

            public override void Tick(float dt, float near, float hour)
            {
                if (cave == null) foreach (var u in Underground.All) if (u.room != null && u.room.EndsWith("cavernHermit") && Flat(u.transform.position, at) < 60f) cave = u;
                bool down = cave != null && cave.Loaded && Underground.Now == cave; warm.intensity = down ? 0.5f : 0f; if (!down) return;
                var cup = cave.Plan.transform.TransformPoint(Cup); warm.transform.position = cup + Vector3.up * 0.12f;
                if (Time.time < next) return; next = Time.time + 1.1f;
                all.bits.Throw(HandBits.Sort.Steam, cup + Vector3.up * 0.02f, Vector3.up * 0.16f, 0.04f, 0.35f, 0.07f, 3.4f, new Color(1f, 1f, 1f, 0.34f), new Color(0.95f, 0.97f, 1f, 0.22f), cup.y);
            }
        }

        // ================================================================ the Shrine in the Reeds (Blackwind Marsh)

        /// <summary>Somebody keeps its lamp lit. It burns day and night; in the small hours it goes out for as long as it takes to fill, and is burning again. Till noon the stone keeps their wet footprints, and the bank the furrow of a boat.</summary>
        sealed class ReedShrine : Wonder
        {
            Light lamp; Transform flame; float trimmed = -100f; float lastHour = -1f, again; readonly int[] wet = { -1, -1, -1, -1, -1, -1, -1, -1, -1 };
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
                Prints(hour); lastHour = hour; float since = Time.time - trimmed, out_ = since < 14f ? 0f : Mathf.Clamp01((since - 14f) / 1.2f);
                float flick = 0.86f + 0.1f * Mathf.PerlinNoise(Time.time * 5.3f, 2.1f) + 0.04f * Mathf.Sin(Time.time * 17f);
                lamp.intensity = Mathf.Lerp(1.6f, 6f, Dark(hour)) * flick * out_;
                flame.gameObject.SetActive(out_ > 0.02f); flame.localScale = new Vector3(1f, 0.8f + 0.5f * flick, 1f) * out_; Shine(flame, new Color(1f, 0.72f, 0.3f) * (5f * flick));
            }

            public override void End() { foreach (int m in wet) Marks.Fade(m, 0.5f); }

            /// <summary>For the checks: how many of the prints lie there, and whether the furrow does.</summary>
            public int Wet(out bool keel) { int n = 0; for (int i = 0; i < 8; i++) if (Marks.Lies(wet[i])) n++; keel = Marks.Lies(wet[8]); return n; }

            /// <summary>From three, when the lamp has been filled, until noon: up from the water to the lamp and back again, one foot after the other, paler as the morning goes.</summary>
            void Prints(float hour)
            {
                bool time = hour >= 3f && hour < 12f && Time.time - trimmed > 14f; if (!time) { for (int i = 0; i < wet.Length; i++) if (wet[i] >= 0) { Marks.Fade(wet[i], 1f); wet[i] = -1; } again = 0f; return; }
                if (Time.time < again) return; again = Time.time + 4f; bool keel; if (Wet(out keel) == 8 && keel) return;
                var clock = DayClock.Now; float left = Mathf.Max(20f, (12f - hour) * (clock != null ? clock.HourSeconds : 60f)), strength = Mathf.Lerp(1f, 0.45f, (hour - 3f) / 9f); var fore = Fore(); var side = new Vector3(fore.z, 0f, -fore.x);
                for (int i = 0; i < 8; i++)
                {
                    if (Marks.Lies(wet[i])) continue; bool back = i >= 4, foot = (i & 1) == 0;
                    var p = at + fore * Steps[i] + side * ((back ? 0.34f : -0.2f) + (foot ? -0.1f : 0.1f)); p.y = Floor(new Vector3(p.x, Top(at), p.z), 2.6f);
                    wet[i] = Marks.Damp(p, back ? fore : -fore, foot, false, 0.15f, strength, left, left * 0.6f);
                }
                Vector3 bank; if (!keel && Bank(fore, out bank)) wet[8] = Marks.Damp(bank, -fore, false, true, 1.3f, strength, left, left * 0.6f);
            }

            /// <summary>How far before the shrine's middle each foot came down (its stone reaches 2.6 m, the lamp stands at 0.9): in, and out again.</summary>
            static readonly float[] Steps = { 2.4f, 1.95f, 1.45f, 1.25f, 1.3f, 1.4f, 2f, 2.45f };

            /// <summary>Just up from the water's edge, on the way from where one stands towards the shrine.</summary>
            bool Bank(Vector3 fore, out Vector3 bank)
            {
                bank = stand; bool hot, dry = false; RaycastHit hit; float far = Flat(stand, at);
                for (float d = -2f; d < far - 2.6f; d += 0.25f)
                {
                    var p = stand - fore * d; if (!Physics.Raycast(p + Vector3.up * 3f, Vector3.down, out hit, 8f, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore) || !(hit.collider is TerrainCollider)) continue; // not the head of whoever stands there, nor their mount
                    if (Waters.Over(hit.point, out hot) > hit.point.y + 0.02f) { if (dry) return true; continue; } // one stands on a strip of mud three steps wide, with water behind it too
                    dry = true; bank = hit.point + fore * 1.1f + Vector3.up * 0.5f; // the bank rises from there
                }
                return false;
            }
        }

        // ================================================================ the Banner That Will Not Fall (Battlefield of Fallen Gods)

        /// <summary>Its pole was cut through a thousand years ago and it has not lain down. From off, its rags stir and the old wood creaks in the wind; come and stand before it and it is still, as a banner is before the one it answers to.</summary>
        sealed class BrokenBanner : Wonder
        {
            readonly Transform[] rag = new Transform[4]; readonly Quaternion[] hung = new Quaternion[4]; AudioSource creak; Light gap; float ease = 1f;
            public override float Reach { get { return 200f; } }

            public override void Begin()
            {
                var frame = Frame(at + Vector3.up * 3f, 1.2f);
                var mesh = HandMesh.Get("wonder-rag", h =>
                {
                    Color red = HandMesh.Ink("#8f2c25"), dark = HandMesh.Ink("#5e1f1b"), gold = HandMesh.Ink("#b99a55");
                    float[] x = { -0.3f, -0.1f, 0.12f, 0.32f }; float[] len = { 2.1f, 1.3f, 2.7f, 1.7f };
                    for (int k = 0; k < 4; k++)
                        for (int i = 0; i < 4; i++)
                        {
                            float y0 = -len[k] * i / 4f, y1 = -len[k] * (i + 1) / 4f, w0 = 0.1f * (1f - i / 5f), w1 = i == 3 ? 0.006f : 0.1f * (1f - (i + 1) / 5f), z0 = 0.03f * Mathf.Sin(i * 1.3f + k), z1 = 0.03f * Mathf.Sin((i + 1) * 1.3f + k);
                            Vector3 a = new Vector3(x[k] - w0, y0, z0), b = new Vector3(x[k] + w0, y0, z0), c = new Vector3(x[k] + w1, y1, z1), d = new Vector3(x[k] - w1, y1, z1); var col = k == 1 ? gold : i % 2 == 0 ? red : dark;
                            h.Quad(a, b, c, d, col); h.Quad(d, c, b, a, col);
                        }
                });
                // Where the cloth has come away from its bar: at both ends of it, and two from under the finial.
                Vector3[] where = { Kit(frame, 2.3f, 0f, 6.24f, at.y), Kit(frame, -0.2f, 0f, 6.24f, at.y), Kit(frame, 0.05f, 0.1f, 6.6f, at.y), Kit(frame, 1.2f, 0f, 6.22f, at.y) };
                for (int i = 0; i < rag.Length; i++) { rag[i] = Thing("rag " + i, mesh, where[i], Color.black); hung[i] = frame * Quaternion.Euler(0, i * 67f, 0); rag[i].rotation = hung[i]; rag[i].localScale = Vector3.one * (i == 2 ? 0.8f : 1f); }
                creak = Voice(Tone.Creak("banner-creak", 7f), 3f, 60f, true);
                gap = Lamp(Kit(frame, 0f, 0f, 1.2f, at.y), new Color(1f, 0.86f, 0.6f), 3.5f); // the hand's breadth of nothing it stands on
            }

            public override void Tick(float dt, float near, float hour)
            {
                float by = Flat(Feet(), at), want = WakeAll ? 0.5f + 0.5f * Mathf.Sin(Time.time * 0.35f) : Mathf.SmoothStep(0f, 1f, Mathf.InverseLerp(7f, 16f, by)); // still before whoever stands to it
                ease = Mathf.MoveTowards(ease, want, dt * 0.6f);
                float wind = Weather.Here != null ? Weather.Here.Wind : 0.3f, gust = Mathf.Clamp01(0.35f + 0.65f * wind) * (0.55f + 0.45f * Mathf.Sin(Time.time * 0.43f) * Mathf.Sin(Time.time * 0.171f + 1f));
                for (int i = 0; i < rag.Length; i++)
                {
                    float a = ease * gust * (16f + 26f * Mathf.Sin(Time.time * (1.1f + 0.23f * i) + i * 2f) + 9f * Mathf.Sin(Time.time * (3.7f + 0.4f * i))), b = ease * gust * 14f * Mathf.Sin(Time.time * (0.8f + 0.17f * i) + i);
                    rag[i].rotation = hung[i] * Quaternion.Euler(a, 0f, b);
                }
                creak.volume = Mathf.MoveTowards(creak.volume, ease * Mathf.Clamp01(gust * 1.3f) * 0.8f, dt * 0.8f); creak.pitch = 0.9f + 0.2f * gust;
                gap.intensity = Dark(hour) * (0.5f + 0.9f * (1f - ease));
            }
        }

        // ================================================================ the Glass Field (Ember Wastes)

        /// <summary>Two fire cultivators duelled here until the sand ran. Stand where one of them stood, and the glass shows the last thing they saw: the other, across it, and the fire coming.</summary>
        sealed class GlassField : Wonder
        {
            bool twoMore; readonly Vector3[] side = new Vector3[2]; readonly float[] sideNext = new float[2], sideBegan = { -100f, -100f }; readonly int[] sideStage = new int[2];
            AudioSource roar; Light fire, ember; Vector3 here, there, mark; float next, began = -100f; int stage;
            public override float Reach { get { return 220f; } }
            public int Told(out Vector3 yours, out Vector3 before, out bool due) { yours = mark; before = here; due = Time.time >= next; return stage; }

            public override void Begin()
            {
                var fore = Fore(); float y = Floor(at, 6f); here = new Vector3(stand.x, Floor(stand, 4f), stand.z); mark = here;
                there = new Vector3(at.x, y, at.z) - fore * Mathf.Max(6f, Flat(stand, at) * 0.8f); there.y = Floor(there, 6f); // where the other stood, across the glass
                // The glass kept both their marks (ember.py STOOD): the one nearer to where you come from is yours to stand in.
                var frame = Frame(at + Vector3.up * 0.3f, 14f); Vector3 a = Kit(frame, 0f, -2.35f, 0f, y), b = Kit(frame, 0f, 2.35f, 0f, y); bool first = Flat(a, stand) <= Flat(b, stand);
                mark = first ? a : b; there = first ? b : a; mark.y = Floor(mark, 6f); there.y = Floor(there, 6f);
                fire = Lamp(there + Vector3.up * 1.6f, new Color(1f, 0.55f, 0.2f), 26f); ember = Lamp(new Vector3(at.x, y + 0.6f, at.z), new Color(1f, 0.45f, 0.18f), 12f);
                roar = Voice(Tone.Flare("glass-flare", 5f), 6f, 90f, false); roar.transform.position = at; twoMore = !Route.Flag("-onemark"); if (twoMore) for (int s = 0; s < 2; s++) { side[s] = Kit(frame, s == 0 ? -6.2f : 6.2f, s == 0 ? -1.2f : 1.4f, 0f, y); side[s].y = Floor(side[s], 6f); sideNext[s] = Time.time + 3f; }
                next = Time.time + (WakeAll ? 2f : 3f);
            }

            /// <summary>
            /// Two places at the sides of the glass keep other moments of it. To the one side: feet that ran from the one mark to the other, each a ring of heat where it came down. To the other:
            /// the middle of it, where two blades met, three times, each time harder. No sound, and the fire is not in them.
            /// </summary>
            void Beside(int s, Color hot, Color white)
            {
                float since = Time.time - sideBegan[s]; if (sideStage[s] == 0) { if (Time.time >= sideNext[s] && Flat(Feet(), side[s]) < 1.8f) { sideStage[s] = 1; sideBegan[s] = Time.time; } return; }
                if (s == 0)
                {
                    const int Steps = 9; if (sideStage[s] <= Steps) { if (since < 0.5f + 0.19f * sideStage[s]) return; float k = (sideStage[s] - 0.5f) / Steps; var p = Vector3.Lerp(mark, there, k); var across = Vector3.Cross(Vector3.up, there - mark).normalized; p += across * (sideStage[s] % 2 == 0 ? 0.16f : -0.16f); p.y = Floor(p, 6f) + 0.05f; all.bits.Throw(HandBits.Sort.Rings, p, Vector3.zero, 0f, 1f, 0.5f, 1.6f, white, hot, p.y); all.bits.Throw(HandBits.Sort.Embers, p, Vector3.up * 0.5f, 0.2f, 0.6f, 0.06f, 1.4f, hot, white, p.y); sideStage[s]++; return; }
                }
                else if (sideStage[s] <= 3)
                {
                    if (since < 0.1f + 0.75f * sideStage[s]) return; var p = Vector3.Lerp(mark, there, 0.5f) + Vector3.up * (1.1f + 0.15f * sideStage[s]); all.bits.Throw(HandBits.Sort.Sparks, p, Vector3.up * 1.5f, 1f, 0.6f + 0.2f * sideStage[s], 0.07f + 0.02f * sideStage[s], 0.7f, white, hot, mark.y);
                    if (sideStage[s] == 3) all.bits.Throw(HandBits.Sort.Rings, new Vector3(p.x, mark.y + 0.06f, p.z), Vector3.zero, 0f, 1f, 3f, 1.8f, white, hot, mark.y); sideStage[s]++; return;
                }
                if (since > 6f) { sideStage[s] = 0; sideNext[s] = Time.time + UnityEngine.Random.Range(20f, 34f); }
            }

            public override void Tick(float dt, float near, float hour)
            {
                float since = Time.time - began; Color hot = new Color(1f, 0.4f, 0.08f, 0.95f), white = new Color(1f, 0.72f, 0.3f, 0.95f);
                ember.intensity = Dark(hour) * (0.9f + 0.3f * Mathf.Sin(Time.time * 0.7f)); // what is left in the glass after dark
                if (stage == 0 && Time.time >= next && (WakeAll || Flat(Feet(), here) < 3.2f || Flat(Feet(), mark) < 1.6f))
                {
                    // The other one, across the glass: a height of fire where they stood.
                    stage = 1; began = Time.time; all.bits.Throw(HandBits.Sort.Steam, there + Vector3.up * 0.5f, Vector3.up * 1.1f, 0.12f, 1f, 0.55f, 2.4f, new Color(1f, 0.38f, 0.06f, 1f), new Color(1f, 0.62f, 0.16f, 1f), there.y);
                    all.bits.Throw(HandBits.Sort.Embers, there + Vector3.up * 1.2f, Vector3.up * 0.9f, 0.4f, 1f, 0.12f, 3.6f, hot, white, there.y);
                    all.bits.Throw(HandBits.Sort.Rings, there + Vector3.up * 0.05f, Vector3.zero, 0f, 1f, 2.2f, 2.4f, hot, white, there.y);
                }
                else if (stage == 1 && since > 1.5f)
                {
                    // And the fire coming: the last thing seen.
                    stage = 2; var way = here + Vector3.up * 1.3f - (there + Vector3.up * 1.5f); roar.pitch = UnityEngine.Random.Range(0.92f, 1.06f); roar.Play();
                    all.bits.Throw(HandBits.Sort.Sparks, there + Vector3.up * 1.5f, way.normalized * (way.magnitude / 0.9f), 0.12f, 1f, 0.16f, 1.2f, white, hot, there.y);
                    all.bits.Throw(HandBits.Sort.Steam, there + Vector3.up * 1.5f, way.normalized * (way.magnitude / 1.1f), 0.1f, 0.8f, 0.9f, 1.3f, new Color(1f, 0.4f, 0.07f, 1f), new Color(1f, 0.64f, 0.18f, 1f), there.y);
                }
                else if (stage == 2 && since > 2.4f)
                {
                    stage = 3; all.bits.Throw(HandBits.Sort.Rings, new Vector3(at.x, Floor(at, 6f) + 0.08f, at.z), Vector3.zero, 0f, 1f, 11f, 3.2f, white, hot, at.y); // it runs out over the glass and is gone
                }
                else if (stage == 3 && since > 6f) { stage = 0; next = Time.time + (WakeAll ? 5f : UnityEngine.Random.Range(24f, 40f)); }
                if (twoMore && stage == 0) for (int s = 0; s < 2; s++) Beside(s, hot, white);
                float flash = stage == 0 ? 0f : since < 1.5f ? since / 1.5f * 2.5f : since < 2.5f ? 2.5f + (since - 1.5f) * 9f : 11.5f * Mathf.Exp(-(since - 2.5f) * 1.4f);
                fire.intensity = flash; fire.transform.position = Vector3.Lerp(there, here, stage >= 2 ? Mathf.Clamp01((since - 1.5f) / 0.9f) : 0f) + Vector3.up * 1.6f;
            }
        }

        // ================================================================ the Drowned Gate (Leviathan Coast)

        /// <summary>A city gate standing in the surf, with no city. The sea breaks white round its piers, and on them the barnacles have grown in the shape of what was carved there.</summary>
        sealed class DrownedGate : Wonder
        {
            AudioSource surf; Quaternion frame; float sea, wave; int n;
            public override float Reach { get { return 320f; } }

            public override void Begin()
            {
                sea = Top(at); frame = Frame(new Vector3(at.x, sea + 7.4f, at.z), 2f);
                surf = Voice(Tone.Surf("gate-surf", 9f), 8f, 110f, true);
                var mesh = HandMesh.Get("wonder-barnacles", h =>
                {
                    // The character for a gate, as barnacles keep it: every stroke a crust of small shells.
                    var rnd = new System.Random(606); Color pale = HandMesh.Ink("#cfd2c4"), grey = HandMesh.Ink("#9da596"), dark = HandMesh.Ink("#737d70");
                    float[,] strokes = { { -0.62f, 0.78f, -0.62f, -0.8f }, { -0.62f, 0.78f, -0.12f, 0.78f }, { -0.12f, 0.78f, -0.12f, 0.3f }, { -0.62f, 0.54f, -0.12f, 0.54f }, { -0.62f, 0.3f, -0.12f, 0.3f },
                                         { 0.62f, 0.78f, 0.62f, -0.8f }, { 0.62f, 0.78f, 0.12f, 0.78f }, { 0.12f, 0.78f, 0.12f, 0.3f }, { 0.62f, 0.54f, 0.12f, 0.54f }, { 0.62f, 0.3f, 0.12f, 0.3f }, { 0.62f, -0.8f, 0.46f, -0.7f } };
                    for (int s = 0; s < strokes.GetLength(0); s++)
                    {
                        Vector2 a = new Vector2(strokes[s, 0], strokes[s, 1]), b = new Vector2(strokes[s, 2], strokes[s, 3]); int count = Mathf.Max(3, Mathf.RoundToInt(Vector2.Distance(a, b) / 0.055f));
                        for (int i = 0; i <= count; i++)
                        {
                            var p = Vector2.Lerp(a, b, i / (float)count) + new Vector2((float)rnd.NextDouble() - 0.5f, (float)rnd.NextDouble() - 0.5f) * 0.05f; float r = 0.028f + (float)rnd.NextDouble() * 0.03f; int k = rnd.Next(5);
                            h.Turned(new Vector3(p.x, 0f, p.y), k == 0 ? dark : k < 3 ? grey : pale, 6, new Vector2(r, 0f), new Vector2(r * 0.6f, r * 0.9f), new Vector2(r * 0.25f, r * 1.1f), new Vector2(0.001f, r * 0.7f));
                        }
                    }
                });
                // On the two great piers, on the face that is come to, a little over the weed.
                var cam = FollowCamera.Solid & ~(1 << 2); var out_ = frame * Vector3.forward;
                foreach (float x in new[] { -4.4f, 4.4f })
                {
                    var from = Kit(frame, x, -4.2f, 2.3f, sea); RaycastHit hit;
                    if (!Physics.Raycast(from, -out_, out hit, 4.5f, cam, QueryTriggerInteraction.Ignore) || hit.collider is TerrainCollider) { if (WakeAll) Debug.Log("[Wonders] the gate's pier at " + x + " was not found for its barnacles"); continue; }
                    var t = Thing("barnacles", mesh, hit.point + hit.normal * 0.012f, Color.black); t.rotation = Quaternion.LookRotation(Vector3.up, hit.normal);
                    if (WakeAll) Debug.Log("[Wonders] barnacles on the gate's pier at " + hit.point.ToString("0.0") + ", " + (hit.point.y - sea).ToString("0.0") + " m over the sea");
                }
            }

            public override void Tick(float dt, float near, float hour)
            {
                surf.volume = Mathf.MoveTowards(surf.volume, 0.85f, dt * 0.4f);
                if (near > 200f && !WakeAll || Time.time < wave) return; wave = Time.time + 2.25f; n++;
                // The swell breaks on one pier after another, the seaward ones first.
                float[] xs = { -8.6f, -4.4f, 4.4f, 8.6f }; float x = xs[n % 4]; var p = Kit(frame, x, 0f, 0.07f, sea);
                all.bits.Throw(HandBits.Sort.Rings, p, Vector3.zero, 0f, 1f, 3.4f, 3.6f, new Color(0.96f, 0.99f, 1f, 0.7f), new Color(0.85f, 0.95f, 1f, 0.5f), sea);
                if ((n & 1) == 0) all.bits.Throw(HandBits.Sort.Drops, p + Vector3.up * 0.3f, Vector3.up * 3.2f, 0.7f, 0.7f, 0.07f, 1.3f, new Color(0.95f, 0.98f, 1f, 0.8f), new Color(0.8f, 0.92f, 1f, 0.7f), sea);
            }
        }

        // ================================================================ the Caravan That Arrived (Mirage Sands)

        /// <summary>Twelve camels and their drivers, buried standing, every face to the oasis. All that shows of them is twelve bell-staves in two files, leaning the way they were going; when the wind comes over the dune the bells under the sand are heard.</summary>
        sealed class BuriedCaravan : Wonder
        {
            /// <summary>Ninewells Oasis, where they were going (Regions/mirageSands.json), as Unity has it.</summary>
            static readonly Vector3 Oasis = new Vector3(-6518f, 0f, 3836f);
            readonly List<Vector3> bell = new List<Vector3>(); AudioSource ring; float next, look; Mesh mesh; Vector3 to;
            public override float Reach { get { return 200f; } }

            public override void Begin()
            {
                to = Oasis - at; to.y = 0f; to.Normalize();
                mesh = HandMesh.Get("wonder-bellstave", h =>
                {
                    Color sand = HandMesh.Ink("#c3a15e"), wood = HandMesh.Ink("#6a4a30"), brass = HandMesh.Ink("#b08a3c", 0.12f), cord = HandMesh.Ink("#8f2c25");
                    h.Mound(new Vector3(0, -0.03f, 0), 1.8f, 0.37f, sand); // the sand over a head, the colour of the sand it lies on
                    h.Mound(new Vector3(0.5f, -0.03f, -0.9f), 1.35f, 0.22f, sand); // and drifted behind it
                    Vector3 foot = new Vector3(0f, 0.2f, 0.1f), head = new Vector3(0f, 1.25f, 0.62f); h.Rod(foot, head, 0.035f, 0.03f, wood); // the stave, leaning the way they were going
                    h.Rod(head, head + new Vector3(0f, 0.02f, 0.2f), 0.03f, 0.02f, wood); var hang = head + new Vector3(0f, 0f, 0.17f);
                    h.Rod(hang, hang + Vector3.down * 0.16f, 0.008f, 0.008f, cord); h.Turned(hang + Vector3.down * 0.36f, brass, 8, new Vector2(0.085f, 0f), new Vector2(0.08f, 0.1f), new Vector2(0.05f, 0.18f), new Vector2(0.001f, 0.2f)); // its bell
                    h.Leaf(head + Vector3.down * 0.1f, Vector3.down, new Vector3(0.2f, 0f, -0.2f), 0.5f, 0.07f, cord, cord, 3);
                });
                ring = Voice(Tone.CamelBell("camel-bell", 3f), 2.5f, 55f, false); Stand();
            }

            /// <summary>Two files of six, drawn up past the wagons on the side the oasis lies. Nothing is stood until the sand is there to stand it on.</summary>
            void Stand()
            {
                var side = new Vector3(-to.z, 0f, to.x); RaycastHit under;
                if (!Physics.Raycast(at + to * 20f + Vector3.up * 30f, Vector3.down, out under, 60f, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore)) return;
                for (int row = 0; row < 6; row++)
                    foreach (int file in new[] { -1, 1 })
                    {
                        var p = at + to * (13f + row * 3.6f + (file > 0 ? 0.9f : 0f)) + side * (file * 1.7f + 0.4f * Mathf.Sin(row * 2.1f + file)); RaycastHit hit;
                        if (!Physics.Raycast(p + Vector3.up * 30f, Vector3.down, out hit, 60f, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore) || !(hit.collider is TerrainCollider) || hit.normal.y < 0.8f) continue;
                        // It leans with the slope, 20 degrees at most, so that no edge of its sand stands clear.
                        var t = Thing("bell stave", mesh, hit.point, Color.black); t.rotation = Quaternion.RotateTowards(Quaternion.identity, Quaternion.FromToRotation(Vector3.up, hit.normal), 20f) * Quaternion.LookRotation(to) * Quaternion.Euler(0f, 9f * Mathf.Sin(row * 3.3f + file), 0f); t.localScale = Vector3.one * (0.9f + 0.2f * Mathf.Abs(Mathf.Sin(row * 1.7f + file * 0.6f)));
                        bell.Add(t.TransformPoint(new Vector3(0f, 0.9f, 0.8f)));
                    }
                if (WakeAll) Debug.Log("[Wonders] the caravan's bell-staves: " + bell.Count + " of 12 found ground, towards " + to.ToString("0.00"));
            }

            public override void Tick(float dt, float near, float hour)
            {
                if (bell.Count == 0) { if (Time.time >= look) { look = Time.time + 2f; Stand(); } return; }
                if (Time.time < next || near > 70f && !WakeAll) return;
                float wind = Weather.Here != null ? Weather.Here.Wind : 0.3f; next = Time.time + (WakeAll ? 2.5f : Mathf.Lerp(9f, 2.2f, Mathf.Clamp01(wind * 1.6f)) * UnityEngine.Random.Range(0.6f, 1.5f));
                if (wind < 0.06f && !WakeAll) return; // a still day: they keep quiet
                var p = bell[UnityEngine.Random.Range(0, bell.Count)]; ring.transform.position = p; ring.pitch = UnityEngine.Random.Range(0.8f, 1.2f); ring.PlayOneShot(ring.clip, UnityEngine.Random.Range(0.35f, 0.8f));
                all.bits.Throw(HandBits.Sort.Steam, p + Vector3.down * 0.75f, new Vector3(0.5f, 0.25f, 0.4f), 0.3f, 0.5f, 0.3f, 2.6f, new Color(0.88f, 0.76f, 0.48f, 0.5f), new Color(0.95f, 0.86f, 0.6f, 0.35f), p.y - 0.9f);
            }
        }

        // ================================================================ the Watcher's Platform (Southern Wilds)

        /// <summary>Sixty years of every beast that passed below, written in one hand. Pass below and it is done once more: one slow beat of the drum up on the deck, a page turned, and a few gold leaves let down. The stool, the bow and the book are where they were left.</summary>
        sealed class WatchersPlatform : Wonder
        {
            const float Deck = 8.6f;
            AudioSource drum, page; Light lantern; Vector3 seat, crown, wasAt; Vector2 goes; float leaf, beat = -100f; bool under, turned = true;
            const float Trunk = 5f, Before = 3f, Slowest = 9f, Farthest = 125f; static readonly bool NoLead = Route.Flag("-nodrumlead"); // the old way: at 17 m, at any speed
            public override float Reach { get { return 260f; } }

            public override void Begin()
            {
                var frame = Frame(at + Vector3.up * 2f, 5f); seat = Kit(frame, 0f, -4.6f, Deck + 1.15f, at.y); crown = Kit(frame, 0f, 0f, 15f, at.y);
                drum = Voice(Tone.Drum("watch-drum", 4f), 8f, 140f, false); drum.transform.position = seat; page = Voice(Tone.Page("watch-page", 1.2f), 3f, 40f, false);
                lantern = Lamp(Kit(frame, 2.0f, -6.3f, Deck + 1.9f, at.y), new Color(1f, 0.7f, 0.42f), 9f);
                var mesh = HandMesh.Get("wonder-watchers-things", h =>
                {
                    Color wood = HandMesh.Ink("#6f5236"), dark = HandMesh.Ink("#46331f"), paper = HandMesh.Ink("#e9dfc4"), ink = HandMesh.Ink("#3a332b");
                    // the stool
                    h.Box(new Vector3(0f, 0.42f, 0f), new Vector3(0.42f, 0.05f, 0.32f), wood); foreach (int sx in new[] { -1, 1 }) foreach (int sz in new[] { -1, 1 }) h.Rod(new Vector3(sx * 0.2f, 0f, sz * 0.15f), new Vector3(sx * 0.16f, 0.42f, sz * 0.11f), 0.022f, 0.02f, dark);
                    // the book, open on a low stand: sixty years in one hand
                    h.Box(new Vector3(0f, 0.3f, 0.7f), new Vector3(0.6f, 0.04f, 0.42f), wood, Quaternion.Euler(-14f, 0f, 0f)); foreach (int sx in new[] { -1, 1 }) h.Rod(new Vector3(sx * 0.24f, 0f, 0.7f), new Vector3(sx * 0.24f, 0.3f, 0.7f), 0.025f, 0.025f, dark);
                    foreach (int sx in new[] { -1, 1 })
                    {
                        h.Box(new Vector3(sx * 0.13f, 0.345f, 0.7f), new Vector3(0.25f, 0.035f, 0.34f), paper, Quaternion.Euler(-14f, 0f, sx * -5f));
                        for (int l = 0; l < 6; l++) h.Box(new Vector3(sx * 0.13f, 0.368f + (l - 2.5f) * 0.0135f, 0.7f + (l - 2.5f) * 0.05f), new Vector3(0.17f - 0.02f * (l % 3), 0.003f, 0.012f), ink, Quaternion.Euler(-14f, 0f, 0f));
                    }
                    // the bow, strung and leaning on the front of the post: pale horn before dark wood, its belly out over the deck, so that it is seen from all round
                    Color horn = HandMesh.Ink("#c89a56"), grip = HandMesh.Ink("#9c3a2a"), cord = HandMesh.Ink("#efe6cf");
                    var stave = new[] { new Vector3(0.70f, 0.01f, -0.72f), new Vector3(0.70f, 0.12f, -0.62f), new Vector3(0.71f, 0.40f, -0.47f), new Vector3(0.72f, 0.66f, -0.45f), new Vector3(0.72f, 0.86f, -0.48f), new Vector3(0.73f, 1.14f, -0.63f), new Vector3(0.74f, 1.42f, -0.91f), new Vector3(0.74f, 1.55f, -0.98f) };
                    for (int k = 0; k + 1 < stave.Length; k++) h.Rod(stave[k], stave[k + 1], k == 0 ? 0.014f : 0.026f, k == 6 ? 0.014f : 0.026f, k == 3 ? grip : horn);
                    h.Rod(stave[1], stave[6], 0.006f, 0.006f, cord);
                });
                var floor = Kit(frame, -1.25f, -4.3f, Deck + 1.2f, at.y); RaycastHit hit; // to the left of the drum, under the roof, looking out
                if (Physics.Raycast(floor, Vector3.down, out hit, 2.5f, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore) && !(hit.collider is TerrainCollider)) { Thing("the watcher's things", mesh, hit.point, Color.black).rotation = frame; if (WakeAll) Debug.Log("[Wonders] the watcher's stool, book and bow stand on the deck " + (hit.point.y - at.y).ToString("0.0") + " m up"); }
                else if (WakeAll) Debug.Log("[Wonders] the watcher's deck was not found under " + floor.ToString("0.0"));
            }

            /// <summary>Whether they will be at the tree in about three seconds, as they go now, on foot, riding or in the air; or stand close by already. One who goes past is not greeted.</summary>
            bool Comes(float dt, float by)
            {
                var you = Feet(); var step = you - wasAt; wasAt = you; var now = dt > 0f ? new Vector2(step.x, step.z) / dt : Vector2.zero; if (now.sqrMagnitude > 120f * 120f) now = Vector2.zero; // set down there, not come
                goes = Vector2.Lerp(goes, now, 1f - Mathf.Exp(-8f * dt)); if (NoLead) return by < 17f; if (by < Slowest) return true; if (by > Farthest) return false;
                var to = new Vector2(at.x - you.x, at.z - you.z) / by; float closes = Vector2.Dot(goes, to), aside = Mathf.Abs(goes.x * to.y - goes.y * to.x); return closes > 0.5f && by - Trunk < closes * Before && aside * by < closes * 12f; // it passes the tree within 12 m
            }

            public override void Tick(float dt, float near, float hour)
            {
                lantern.intensity = Dark(hour) * (1.6f + 0.25f * Mathf.Sin(Time.time * 2.3f) * Mathf.Sin(Time.time * 0.7f));
                float by = Flat(Feet(), at); bool comes = Comes(dt, by), now = WakeAll ? Mathf.Repeat(Time.time, 11f) < 5f : comes; Color gold = new Color(0.93f, 0.74f, 0.22f, 0.9f), pale = new Color(0.98f, 0.86f, 0.42f, 0.9f);
                if (now && !under) { beat = Drummed = Time.time; turned = false; drum.pitch = UnityEngine.Random.Range(0.96f, 1.04f); drum.minDistance = NoLead ? 8f : Mathf.Clamp(by * 0.7f, 8f, 80f); /* begun from further off, it carries as far */ drum.Play(); all.bits.Throw(HandBits.Sort.Petals, crown + Vector3.down * 4f, Vector3.down * 1.1f, 6f, 0.5f, 0.16f, 11f, gold, pale, at.y); }
                if (!now && by > 24f && (NoLead || Time.time - beat > 8f) || WakeAll && !now) under = false; else if (now) under = true;
                if (!turned && Time.time - beat > 1.6f) { turned = true; page.transform.position = seat; page.Play(); }
                if (near > 120f && !WakeAll || Time.time < leaf) return; leaf = Time.time + 6f;
                all.bits.Throw(HandBits.Sort.Petals, crown, Vector3.down * 0.9f, 9f, 0.22f, 0.15f, 14f, gold, pale, at.y); // it sheds a little all year, as the old ones do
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

        /// <summary>A place found: a soft struck bowl and two notes rising over it; a fourth lower and with a third note for a place that was hidden.</summary>
        public static AudioClip Found(string name, bool hidden)
        {
            return Keep(name, () =>
            {
                const float seconds = 6f; var d = new float[(int)(seconds * Rate)]; float root = hidden ? 146.8f : 196f;
                float[] notes = hidden ? new[] { root, root * 1.5f, root * 2f, root * 3f } : new[] { root, root * 1.5f, root * 2f }; float[] when = { 0f, 0.5f, 1.05f, 1.7f };
                for (int k = 0; k < notes.Length; k++)
                    for (int i = (int)(when[k] * Rate); i < d.Length; i++)
                    {
                        float t = i / (float)Rate - when[k], rise = Mathf.Min(1f, t / 0.02f), env = rise * Mathf.Exp(-t * (0.7f + 0.25f * k));
                        d[i] += (1f - 0.18f * k) * env * (Mathf.Sin(2f * Mathf.PI * notes[k] * t) + 0.35f * Mathf.Sin(2f * Mathf.PI * notes[k] * 2.01f * t) * Mathf.Exp(-t * 2.5f) + 0.12f * Mathf.Sin(2f * Mathf.PI * notes[k] * 3.02f * t) * Mathf.Exp(-t * 5f));
                    }
                int fade = (int)(0.5f * Rate); for (int i = 0; i < fade; i++) d[d.Length - 1 - i] *= i / (float)fade;
                return d;
            });
        }

        /// <summary>Old timber working in the wind: a low groan that catches and lets go, and is quiet between.</summary>
        public static AudioClip Creak(string name, float seconds)
        {
            return Keep(name, () =>
            {
                float[] grit = Rumble(seconds, 900f, 41); var d = new float[grit.Length]; double ph = 0;
                for (int i = 0; i < d.Length; i++)
                {
                    float t = i / (float)d.Length, a = Mathf.Pow(Mathf.Max(0f, Mathf.Sin(t * Mathf.PI * 2f)), 3f) + 0.7f * Mathf.Pow(Mathf.Max(0f, Mathf.Sin(t * Mathf.PI * 2f * 2f + 2.2f)), 5f);
                    float f = 92f + 30f * Mathf.Sin(t * Mathf.PI * 2f) + 14f * Mathf.Sin(t * Mathf.PI * 2f * 5f); ph += 2 * Math.PI * f / Rate;
                    float saw = (float)(ph / (2 * Math.PI) % 1.0) * 2f - 1f, stick = Mathf.Pow(Mathf.Abs(saw), 3f) * Mathf.Sign(saw);
                    d[i] = a * (stick * 0.6f + grit[i] * 5f * Mathf.Abs(saw));
                }
                return d;
            });
        }

        /// <summary>Fire let go all at once: a rush that swells in under a second and blows itself out.</summary>
        public static AudioClip Flare(string name, float seconds)
        {
            return Keep(name, () =>
            {
                float[] low = Rumble(seconds, 180f, 51), air = Rumble(seconds, 1400f, 52), hiss = Rumble(seconds, 4200f, 53); var d = new float[low.Length];
                for (int i = 0; i < d.Length; i++) { float t = i / (float)Rate, env = t < 0.7f ? Mathf.Pow(t / 0.7f, 2f) : Mathf.Exp(-(t - 0.7f) * 1.5f), end = Mathf.Clamp01((seconds - t) / 0.6f); d[i] = end * env * (low[i] * 8f + air[i] * 1.6f * (0.6f + 0.4f * Mathf.Sin(t * 31f)) + hiss[i] * 0.5f * env); }
                return d;
            });
        }

        /// <summary>The sea on standing stone: each swell gathers, breaks and runs back, no two quite alike.</summary>
        public static AudioClip Surf(string name, float seconds)
        {
            return Keep(name, () =>
            {
                float[] low = Rumble(seconds, 220f, 61), wash = Rumble(seconds, 1800f, 62), hiss = Rumble(seconds, 5200f, 63); var d = new float[low.Length];
                for (int i = 0; i < d.Length; i++)
                {
                    float t = i / (float)d.Length, w = Mathf.Repeat(t * 2f, 1f), swell = w < 0.3f ? Mathf.Pow(w / 0.3f, 2.2f) : Mathf.Exp(-(w - 0.3f) * 3.2f), second = 0.8f + 0.2f * Mathf.Sin(t * Mathf.PI * 2f);
                    d[i] = low[i] * 5f * (0.35f + swell * second) + wash[i] * 1.5f * swell * second + hiss[i] * 0.7f * Mathf.Pow(swell, 0.6f) * (w > 0.3f ? 1f : 0.4f);
                }
                return d;
            });
        }

        /// <summary>A camel bell with sand over it: a dull clank, its clapper falling back once, soon gone.</summary>
        public static AudioClip CamelBell(string name, float seconds)
        {
            return Keep(name, () =>
            {
                var d = new float[(int)(seconds * Rate)]; float[] part = { 612f, 987f, 1433f, 2110f }; float[] when = { 0f, 0.31f };
                for (int k = 0; k < when.Length; k++)
                    for (int i = (int)(when[k] * Rate); i < d.Length; i++)
                    {
                        float t = i / (float)Rate - when[k], loud = k == 0 ? 1f : 0.45f;
                        for (int p = 0; p < part.Length; p++) d[i] += loud * (1f - 0.2f * p) * Mathf.Exp(-t * (3.2f + 2.6f * p)) * Mathf.Sin(2f * Mathf.PI * part[p] * t);
                    }
                float keep = 0f; for (int i = 0; i < d.Length; i++) { keep += 0.22f * (d[i] - keep); d[i] = keep; } // heard through the sand
                return d;
            });
        }

        /// <summary>One beat on a hide drum as wide as a man's arm: the stroke, and the deep note falling under it.</summary>
        public static AudioClip Drum(string name, float seconds)
        {
            return Keep(name, () =>
            {
                var d = new float[(int)(seconds * Rate)]; var rnd = new System.Random(71); double ph = 0, ph2 = 0; float low = 0f;
                for (int i = 0; i < d.Length; i++)
                {
                    float t = i / (float)Rate, f = 58f + 46f * Mathf.Exp(-t * 16f); ph += 2 * Math.PI * f / Rate; ph2 += 2 * Math.PI * f * 1.59f / Rate;
                    low += 0.3f * ((float)rnd.NextDouble() * 2f - 1f - low);
                    d[i] = Mathf.Exp(-t * 1.9f) * (float)Math.Sin(ph) + 0.45f * Mathf.Exp(-t * 4.5f) * (float)Math.Sin(ph2) + low * 1.3f * Mathf.Exp(-t * 55f);
                }
                int fade = (int)(0.3f * Rate); for (int i = 0; i < fade; i++) d[d.Length - 1 - i] *= i / (float)fade;
                return d;
            });
        }

        /// <summary>A page turned: stiff paper lifted, drawn over and laid down.</summary>
        public static AudioClip Page(string name, float seconds)
        {
            return Keep(name, () =>
            {
                float[] hiss = Rumble(seconds, 5200f, 81), mid = Rumble(seconds, 1700f, 82); var d = new float[hiss.Length];
                for (int i = 0; i < d.Length; i++)
                {
                    float t = i / (float)d.Length, lift = Mathf.Exp(-Mathf.Pow((t - 0.12f) / 0.05f, 2f)), over = Mathf.Exp(-Mathf.Pow((t - 0.42f) / 0.16f, 2f)) * (0.6f + 0.4f * Mathf.Sin(t * 190f)), lay = Mathf.Exp(-Mathf.Pow((t - 0.74f) / 0.035f, 2f));
                    d[i] = hiss[i] * (lift * 0.7f + over) + mid[i] * (over * 0.8f + lay * 2.2f);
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
