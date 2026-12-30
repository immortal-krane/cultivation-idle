// Small birds that come down to peck in streets, yards and fields, and burst up when somebody comes near. A flock is of one kind, and
// the kinds are those of the land. They come by day and in dry weather, and some time after they were scared off they are back.
//
// The owner allowed small birds made by code (2026-12-23): none here is longer than 30 cm. They are no prey: nothing can strike, catch or
// name them, nothing is paid and nothing is saved. At most three flocks of eight are awake, one draw for all. It starts itself.
using System;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.SceneManagement;

namespace AscendantDao.Game
{
    public sealed class Birds : MonoBehaviour
    {
        /// <summary>`beat`: wingbeats a second. `shore`: only within a few steps of water.</summary>
        public sealed class Kind
        {
            public string name; public float length, beat; public bool shore; public Vector4[] coat;
            public Kind(string name, float length, float beat, bool shore, string back, string belly, string head, string wing) { this.name = name; this.length = length; this.beat = beat; this.shore = shore; coat = Array.ConvertAll(new[] { back, belly, head, wing }, h => { Color c; ColorUtility.TryParseHtmlString(h, out c); return (Vector4)c.linear; }); }
        }

        static readonly Kind Sparrow = new Kind("sparrow", 0.19f, 11f, false, "#6b4a2e", "#c9bda6", "#6a3a20", "#46301f"), Dove = new Kind("dove", 0.3f, 6f, false, "#5e5652", "#a88f88", "#7d7880", "#443d3b"),
            Wagtail = new Kind("wagtail", 0.19f, 9f, true, "#6f767c", "#eeeeea", "#2b2d30", "#3c4146"), Jackdaw = new Kind("jackdaw", 0.3f, 6f, false, "#26282c", "#34363b", "#5a5e66", "#1c1d21"),
            Lark = new Kind("lark", 0.2f, 10f, false, "#7a5a38", "#e6d8bc", "#74502e", "#523a24"), SnowFinch = new Kind("snow finch", 0.17f, 10f, false, "#8f8478", "#f4f3ee", "#8a8e94", "#e8e6e0"),
            Sandpiper = new Kind("sandpiper", 0.2f, 9f, true, "#8b7a64", "#f1eee6", "#94846e", "#66594a"), Parakeet = new Kind("parakeet", 0.28f, 8f, false, "#5f9a3a", "#a9c25a", "#c98a3a", "#3e7440"),
            Mynah = new Kind("mynah", 0.24f, 7f, false, "#3b2e28", "#6b5546", "#1f1c1c", "#2a211d");

        /// <summary>Which kinds a land has. None: the burnt land.</summary>
        public static Kind[] Of(string land)
        {
            switch (land)
            {
                case "azureFoothills": return new[] { Sparrow, Dove };
                case "willowmere": return new[] { Sparrow, Wagtail };
                case "blackwindMarsh": return new[] { Jackdaw, Wagtail };
                case "redDust": return new[] { Lark, Sparrow };
                case "frostpeak": return new[] { SnowFinch };
                case "kunlun": case "cloudpiercer": return new[] { SnowFinch, Dove };
                case "mirageSands": return new[] { Lark };
                case "leviathanCoast": case "thousandIsles": return new[] { Sandpiper, Sparrow };
                case "ghostlightFens": return new[] { Sandpiper, Jackdaw };
                case "soulValley": case "fallenBattlefield": return new[] { Jackdaw };
                case "venomJungle": case "southernWilds": return new[] { Parakeet, Mynah };
                default: return null;
            }
        }

        struct Bird { public bool on, away; public Vector3 at, from, mid, to; public float yaw, begins, lasts, next, dips, size, own; }
        sealed class Flock { public Kind kind; public Vector3 spot; public bool here; public float again; public int tries; }

        const int Flocks = 3, Each = 8, Most = Flocks * Each; const float Gone = 62f, Quiet = 45f;
        static readonly int AtId = Shader.PropertyToID("_At"), HowId = Shader.PropertyToID("_How"), CoatsId = Shader.PropertyToID("_Coats");
        readonly Bird[] all = new Bird[Most]; readonly Flock[] flocks = { new Flock(), new Flock(), new Flock() };
        readonly Vector4[] ats = new Vector4[Most], hows = new Vector4[Most], coats = new Vector4[Most * 4];
        Mesh mesh; Material paint; MaterialPropertyBlock block; Walker walker; Kind[] kinds; string land; bool welcome; float look, people, pace; Vector3 was;

        public static Birds Here { get; private set; }
        /// <summary>For the checks and for sounds: how many are awake; how often a flock has gone up (for dusk, rain and caves too, so a sound asks how far off), where the last did and of what kind.</summary>
        public int Awake { get; private set; }
        public int Bursts { get; private set; }
        public Vector3 BurstAt { get; private set; }
        public Kind BurstKind { get; private set; }
        /// <summary>For the checks: none at all.</summary>
        [NonSerialized] public bool none;
        /// <summary>For the checks: their shader is in the game and runs on this machine.</summary>
        public bool Drawn { get { return paint != null && paint.shader != null && paint.shader.isSupported && paint.shader.name == "AscendantDao/Birds"; } }

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        static void Boot()
        {
            if (Application.isBatchMode || Here != null) return;
            var go = new GameObject("Birds"); DontDestroyOnLoad(go); Here = go.AddComponent<Birds>();
        }

        void OnDestroy() { if (Here == this) Here = null; if (mesh != null) Destroy(mesh); if (paint != null) Destroy(paint); }

        /// <summary>For the checks: a bird that stands on the ground.</summary>
        public bool Stands(int i, out Vector3 at) { at = all[i].at; return i < Most && all[i].on && all[i].lasts <= 0f; }
        public int Room { get { return Most; } }

        static float Flat(Vector3 a, Vector3 b) { a.y = b.y = 0f; return Vector3.Distance(a, b); }
        static bool Solid(Vector3 from, Vector3 to, out RaycastHit hit) { return Physics.Linecast(from, to, out hit, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore); }

        // ------------------------------------------------------------------ when and where

        bool Welcome()
        {
            var clock = DayClock.Now; var sky = Weather.Here; if (none || clock == null || Underground.Now != null || kinds == null || !DayClock.Within(clock.hour, 5.75f, 18.25f)) return false;
            if (walker != null && LairKeeper.Quiet(walker.transform.position)) return false; // none by the lair of a terror that lives
            return sky == null || !(sky.Falling > 0.15f && (sky.Now.falls == Weather.Falls.Rain || sky.Now.falls == Weather.Falls.Snow || sky.Now.falls == Weather.Falls.Dust)) && sky.Wind < 0.6f;
        }

        // Paving is a sheet laid a few centimetres over the ground, with nothing solid, and rice water is only drawn. The packed game joins such
        // meshes together, so their points cannot be read there: only the box round each piece is known, by its name (FoothillsKits.PavingTile,
        // FoothillsPlants, FoothillsFields.VillageTile). In such a box the ground's paint tells: what is paved or planted is nearly all earth.
        struct Sheet { public Bounds box; public bool whole; } // whole: the box alone will do
        static readonly Dictionary<Scene, List<Sheet>> covered = new Dictionary<Scene, List<Sheet>>(); static readonly List<Scene> left = new List<Scene>();
        /// <summary>For the checks: how many pieces of paving and rice water are known, and how much earth in the paint means one of them.</summary>
        public static int Sheets { get { int n = 0; foreach (var l in covered.Values) n += l.Count; return n; } }
        public const float Paved = 0.6f;

        /// <summary>The tiles that have come in are looked over, up to the first that has something to keep off; true when none is left. Those that have gone are forgotten.</summary>
        static bool Known()
        {
            left.Clear(); left.AddRange(covered.Keys); bool all = true;
            for (int i = 0; i < SceneManager.sceneCount; i++)
            {
                var s = SceneManager.GetSceneAt(i); if (!s.isLoaded) continue; if (covered.ContainsKey(s)) { left.Remove(s); continue; }
                if (!all) continue; var sheets = new List<Sheet>(); covered[s] = sheets;
                foreach (var root in s.GetRootGameObjects())
                {
                    bool paving = root.name == "Paving", garden = root.name == "Garden paths"; if (!paving && !garden && root.name != "Fields and fences") continue;
                    foreach (var r in root.GetComponentsInChildren<Renderer>()) if (paving || garden || r.name.StartsWith("Water", StringComparison.Ordinal)) sheets.Add(new Sheet { box = r.bounds, whole = garden });
                }
                if (sheets.Count > 0) all = false;
            }
            foreach (var s in left) covered.Remove(s); return all;
        }

        /// <summary>How much of the paint is earth, its fourth layer: at a place of the tile, from 0 to 1 along each side, or the most of the nine points round it.</summary>
        public static float Earth(TerrainData d, float u, float v, bool round)
        {
            if (d.alphamapLayers < 4) return 0f; int wide = d.alphamapWidth, high = d.alphamapHeight, x = Mathf.Clamp((int)(u * wide), 0, wide - 1), y = Mathf.Clamp((int)(v * high), 0, high - 1), r = round ? 1 : 0;
            int x0 = Mathf.Max(0, x - r), y0 = Mathf.Max(0, y - r), nx = Mathf.Min(wide - 1, x + r) - x0 + 1, ny = Mathf.Min(high - 1, y + r) - y0 + 1; var mix = d.GetAlphamaps(x0, y0, nx, ny); float most = 0f;
            for (int j = 0; j < ny; j++) for (int i = 0; i < nx; i++) most = Mathf.Max(most, mix[j, i, 3]); return most;
        }

        static bool Covered(Vector3 p, TerrainCollider ground)
        {
            bool near = false;
            foreach (var l in covered.Values) foreach (var s in l) { if (p.x < s.box.min.x || p.x > s.box.max.x || p.z < s.box.min.z || p.z > s.box.max.z) continue; if (s.whole) return true; near = true; }
            if (!near) return false; var d = ground.terrainData; var q = p - ground.transform.position; return Earth(d, q.x / d.size.x, q.z / d.size.z, true) > Paved;
        }

        /// <summary>Trodden or bare ground, where a small bird is seen.</summary>
        static bool Bare(Vector3 p)
        {
            RaycastHit hit; if (!Solid(p + Vector3.up, p - Vector3.up, out hit)) return false; var ground = hit.collider as TerrainCollider; if (ground == null) return false;
            var d = ground.terrainData; var q = p - ground.transform.position; return Earth(d, q.x / d.size.x, q.z / d.size.z, false) > 0.4f;
        }

        /// <summary>Whether a bird can fly this bend with nothing in its way.</summary>
        static bool Free(Vector3 from, Vector3 mid, Vector3 to)
        {
            RaycastHit hit; var up = Vector3.up * 0.2f; var last = from + up;
            for (int i = 1; i <= 5; i++) { float s = i / 5f; var p = Vector3.Lerp(Vector3.Lerp(from, mid, s), Vector3.Lerp(mid, to, s), s) + up; if (Solid(last, p, out hit)) return false; last = p; }
            return true;
        }

        /// <summary>The open ground at a place: nothing over it, dry, not steep, and neither paved nor under rice.</summary>
        public static bool Ground(Vector3 p, out Vector3 at)
        {
            at = p; RaycastHit hit; if (!Solid(p + Vector3.up * 16f, p - Vector3.up * 16f, out hit)) return false;
            var ground = hit.collider as TerrainCollider; if (ground == null || hit.normal.y < 0.9f) return false; at = hit.point; bool hot; if (Waters.Over(at, out hot) > at.y - 0.03f) return false;
            if (Covered(at, ground)) return false; var data = ground.terrainData; var local = at - ground.transform.position; return Mathf.Abs(data.GetInterpolatedHeight(local.x / data.size.x, local.z / data.size.z) - local.y) < 0.3f; // not the shape of a tree
        }

        static bool Shore(Vector3 p) { bool hot; for (int i = 0; i < 6; i++) { var q = p + Quaternion.Euler(0f, i * 60f, 0f) * Vector3.forward * 7f; if (Waters.Over(q, out hot) > p.y - 1.5f && !hot) return true; } return false; }

        static bool InView(Vector3 p) { var eye = Camera.main; if (eye == null) return false; var v = eye.WorldToViewportPoint(p); return v.z > 0f && v.x > -0.1f && v.x < 1.1f && v.y > -0.1f && v.y < 1.1f; }

        /// <summary>One place looked at for a flock that has none. In view they come down out of the sky; elsewhere they have been there all along.</summary>
        void Settle(int f, Vector3 you)
        {
            var o = flocks[f]; o.tries++; Vector3 spot; if (!Ground(you + Quaternion.Euler(0f, UnityEngine.Random.value * 360f, 0f) * Vector3.forward * UnityEngine.Random.Range(14f, 34f), out spot)) return;
            if (o.tries < 30 && !Bare(spot)) return; // grass only where nothing better is found
            foreach (var other in flocks) if (other != o && other.here && Flat(other.spot, spot) < 14f) return;
            var kind = kinds[UnityEngine.Random.Range(0, kinds.Length)]; if (kind.shore && !Shore(spot)) return;
            bool seen = InView(spot); var way = Vector3.zero; if (seen && !Sky(spot, you, out way)) return;
            int first = f * Each, many = UnityEngine.Random.Range(4, Each + 1), n = 0;
            for (int i = 0; i < Each; i++)
            {
                all[first + i].on = false; Vector3 at; var off = UnityEngine.Random.insideUnitCircle * 2.4f; if (n >= many || !Ground(spot + new Vector3(off.x, 0f, off.y), out at) || Mathf.Abs(at.y - spot.y) > 0.8f) continue;
                var b = new Bird { on = true, at = at, yaw = UnityEngine.Random.value * 6.28f, size = Mathf.Min(0.3f, kind.length * UnityEngine.Random.Range(0.92f, 1.08f)), own = UnityEngine.Random.value, next = Time.time + UnityEngine.Random.value * 2f };
                if (seen) { b.to = at; b.at = b.from = at + way; b.mid = at + new Vector3(way.x * 0.35f, way.y * 0.25f, way.z * 0.35f); b.begins = Time.time + 0.5f * b.own; b.lasts = 3f + 0.6f * b.own; if (!Free(b.from, b.mid, b.to)) continue; }
                all[first + i] = b; for (int c = 0; c < 4; c++) coats[(first + i) * 4 + c] = kind.coat[c]; n++;
            }
            if (n < 3) { for (int i = 0; i < Each; i++) all[first + i].on = false; return; }
            o.kind = kind; o.spot = spot; o.here = true; o.tries = 0;
            SoundBook.Ready("birds.up"); // fetched now, or the first flock to go up would be silent
        }

        /// <summary>A way up and off with nothing in it, away from `from` as far as may be.</summary>
        static bool Sky(Vector3 at, Vector3 from, out Vector3 way)
        {
            var off = at - from; off.y = 0f; off = off.sqrMagnitude > 0.01f ? off.normalized : Vector3.forward; way = Vector3.up * 26f; RaycastHit hit;
            foreach (float turn in new[] { 0f, 40f, -40f, 80f, -80f }) { var w = Quaternion.Euler(0f, turn, 0f) * off * 34f + Vector3.up * 17f; if (Solid(at + Vector3.up * 0.4f, at + w, out hit)) continue; way = w; return true; }
            return false;
        }

        // ------------------------------------------------------------------ what they do

        /// <summary>All at once, each a moment after the other.</summary>
        void Burst(int f, Vector3 from)
        {
            var o = flocks[f]; Vector3 way; Sky(o.spot, from, out way); int n = 0;
            for (int i = f * Each; i < f * Each + Each; i++)
            {
                if (!all[i].on || all[i].away) continue; var b = all[i]; var to = b.at + way + UnityEngine.Random.insideUnitSphere * 5f;
                b.from = b.at; b.to = to; b.mid = b.at + new Vector3(way.x * 0.25f, way.y * 0.45f, way.z * 0.25f); if (!Free(b.from, b.mid, b.to)) { b.to = b.at + new Vector3(UnityEngine.Random.Range(-1.5f, 1.5f), 26f, UnityEngine.Random.Range(-1.5f, 1.5f)); b.mid = Vector3.Lerp(b.at, b.to, 0.5f); } // straight up: the ground they stand on has nothing over it
                b.away = true; b.begins = Time.time + (b.lasts > 0f ? 0f : 0.3f * b.own); b.lasts = 3f + b.own; all[i] = b; n++;
            }
            o.here = false; o.again = Time.time + Quiet * UnityEngine.Random.Range(0.8f, 1.4f); if (n == 0) return;
            Bursts++; BurstAt = o.spot; BurstKind = o.kind;
            if (Flat(o.spot, from) < 30f) SoundBook.At("birds.up", o.spot + Vector3.up, SoundBook.Rank.Place); // one sound for the flock; silent while there is no recording
        }

        void Update()
        {
            float now = Time.time;
            if (now >= look)
            {
                look = now + 0.4f; if (land != TileStreamer.HereId) { land = TileStreamer.HereId; kinds = Of(land); }
                welcome = Welcome(); if (walker == null) walker = FindAnyObjectByType<Walker>();
                if (walker != null && welcome && Known() && pace < 12f && !walker.Flying) for (int f = 0; f < (Settings.Preset == 0 ? Flocks : 2); f++) if (!flocks[f].here && now >= flocks[f].again && !Any(f)) { Settle(f, walker.transform.position); break; }
            }
            if (walker == null) return;
            float dt = Time.deltaTime; var you = walker.transform.position; if (dt <= 0f) { Draw(you); return; }
            float step = (you - was).magnitude; pace = step > 4f ? 0f : Mathf.Lerp(pace, step / dt, 1f - Mathf.Exp(-5f * dt)); was = you; // set down somewhere else is not running
            if (Awake == 0 && !Any()) return; // only now: how fast one goes has to be known while there are none, too
            // One who stands still is let near; one who runs is not.
            float shy = Mathf.Lerp(2.2f, 5.5f, Mathf.InverseLerp(0.3f, 2f, pace)) + Mathf.Lerp(0f, 4f, Mathf.InverseLerp(3f, 7f, pace)); if (walker.Flying) shy = 11f; bool fight = Hunts.Here != null && Hunts.Here.Threatened;
            for (int f = 0; f < Flocks; f++)
            {
                if (!flocks[f].here) continue; bool off = !welcome || fight && Flat(flocks[f].spot, you) < 25f;
                for (int i = f * Each; i < f * Each + Each && !off; i++) off = all[i].on && (all[i].at - you).sqrMagnitude < shy * shy;
                if (off) Burst(f, you); else if (Flat(flocks[f].spot, you) > Gone) { for (int i = f * Each; i < f * Each + Each; i++) all[i].on = false; flocks[f].here = false; }
            }
            if (now >= people) { people = now + 0.3f; Passers(); }
            for (int i = 0; i < Most; i++) if (all[i].on) Live(ref all[i], i, dt);
            Draw(you);
        }

        bool Any(int f) { for (int i = f * Each; i < f * Each + Each; i++) if (all[i].on) return true; return false; }
        bool Any() { for (int i = 0; i < Most; i++) if (all[i].on) return true; return false; }

        /// <summary>Townsfolk are nothing new to them: a flutter out of the way.</summary>
        void Passers()
        {
            var here = Land.Now; var crowd = here != null ? here.crowd : null; if (crowd == null || crowd.people == null || !flocks[0].here && !flocks[1].here && !flocks[2].here) return;
            for (int p = 0; p < crowd.people.Length; p++)
            {
                var t = crowd.Shown(p); if (t == null) continue; var at = t.position;
                for (int i = 0; i < Most; i++)
                {
                    if (!all[i].on || all[i].lasts > 0f || (all[i].at - at).sqrMagnitude > 1.7f) continue;
                    var off = all[i].at - at; off.y = 0f; off = Quaternion.Euler(0f, UnityEngine.Random.Range(-50f, 50f), 0f) * (off.sqrMagnitude > 0.01f ? off.normalized : Vector3.forward); Hop(ref all[i], off * UnityEngine.Random.Range(1.6f, 3f), 0.7f);
                }
            }
        }

        /// <summary>To a place close by, if there is open ground there.</summary>
        static void Hop(ref Bird b, Vector3 by, float lasts)
        {
            Vector3 at; if (!Ground(b.at + by, out at) || Mathf.Abs(at.y - b.at.y) > 0.8f) return; RaycastHit hit; if (Solid(b.at + Vector3.up * 0.2f, at + Vector3.up * 0.2f, out hit)) return;
            b.from = b.at; b.to = at; b.mid = (b.at + at) * 0.5f + Vector3.up * (0.1f + by.magnitude * 0.4f); b.begins = Time.time; b.lasts = lasts; b.dips = 0f;
        }

        /// <summary>Not there before it sets out from the sky, and smaller and smaller as it goes off into it.</summary>
        static float Seen(Bird b) { if (b.lasts <= 0f) return 1f; float t = (Time.time - b.begins) / b.lasts; return b.away ? Mathf.Clamp01((1f - t) * 5f) : t < 0f ? 0f : 1f; }

        static void Live(ref Bird b, int i, float dt)
        {
            float now = Time.time, open = 0f, bend = 0f, beat = 0f; var kind = Here.flocks[i / Each].kind;
            if (b.lasts > 0f && now >= b.begins)
            {
                float t = Mathf.Clamp01((now - b.begins) / b.lasts); bool hop = b.lasts < 0.35f; var before = b.at;
                float s = b.away ? t * t * 0.45f + t * 0.55f : hop ? t : 1f - (1f - t) * (1f - t) * 0.6f - (1f - t) * 0.4f; // off with a rush, down with care
                b.at = Vector3.Lerp(Vector3.Lerp(b.from, b.mid, s), Vector3.Lerp(b.mid, b.to, s), s); var d = b.at - before; if (d.x * d.x + d.z * d.z > 1e-6f) b.yaw = Mathf.Atan2(d.x, d.z);
                open = hop ? 0f : Mathf.Min(1f, Mathf.Min(t * b.lasts / 0.12f, b.away ? 1f : (1f - t) * b.lasts / 0.15f)); beat = 0.25f + 0.95f * Mathf.Sin((now + b.own) * kind.beat * 6.283f);
                bend = hop ? 0f : Mathf.Clamp(-d.normalized.y, -0.6f, 0.35f) * open; if (t >= 1f) { b.lasts = 0f; if (b.away) b.on = false; b.next = now + 0.5f + b.own; }
            }
            else if (b.lasts <= 0f)
            {
                // Two or three dips of the beak, a look about, a hop.
                if (b.dips > 0f) { b.dips -= dt * 2.6f; bend = Mathf.Max(0f, Mathf.Sin(b.dips * Mathf.PI * 2f)) * 0.95f; if (b.dips <= 0f) b.next = now + 0.4f + 1.6f * UnityEngine.Random.value; }
                else if (now >= b.next)
                {
                    float c = UnityEngine.Random.value; if (c < 0.6f) b.dips = c < 0.3f ? 2f : 3f;
                    else { b.next = now + 0.5f + 1.5f * UnityEngine.Random.value; float turn = b.yaw + UnityEngine.Random.Range(-1.1f, 1.1f); if (c < 0.75f) b.yaw = turn; else Hop(ref b, new Vector3(Mathf.Sin(turn), 0f, Mathf.Cos(turn)) * UnityEngine.Random.Range(0.12f, 0.35f), 0.2f); }
                }
            }
            Here.ats[i] = new Vector4(b.at.x, b.at.y, b.at.z, b.yaw); Here.hows[i] = new Vector4(open, bend, b.size * Seen(b), beat);
        }

        void Draw(Vector3 you)
        {
            Awake = 0; for (int i = 0; i < Most; i++) if (all[i].on) Awake++; else hows[i] = Vector4.zero;
            if (Awake == 0) return;
            if (mesh == null) { mesh = BirdShape.Many(Most); paint = new Material(Resources.Load<Shader>("Birds")) { name = "Birds" }; block = new MaterialPropertyBlock(); }
            block.SetVectorArray(AtId, ats); block.SetVectorArray(HowId, hows); block.SetVectorArray(CoatsId, coats);
            Graphics.DrawMesh(mesh, Matrix4x4.Translate(you), paint, 0, null, 0, block, false, true);
        }
    }
}
