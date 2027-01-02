// Smoke over the roofs. A house cooks at dawn, at noon and in the evening, each at a little its own time, and in the snow a low fire is
// kept in from waking to sleeping; an inn, a teahouse or an eating house has its stove going while it is open; a kiln or a smelter never stops.
// The old houses had no chimney: the smoke finds its way out under the ridge, so a home needs nothing built on it. Where a model has a
// chimney, it comes out of that. A hot spring steams at any hour, more in the cool of night and morning: white, low and from all over its pool.
//
// It starts itself. Nothing is saved and nothing depends on it. The forty-eight nearest that burn are drawn (twenty-four on Lighter), in one draw (Resources/Smoke.shader).
using System;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.SceneManagement;

namespace AscendantDao.Game
{
    public sealed class Hearths : MonoBehaviour
    {
        const int Most = 48, Puffs = 24; const float Far = 240f;
        static readonly int MouthId = Shader.PropertyToID("_Mouth"), BurnId = Shader.PropertyToID("_Burn"), NowId = Shader.PropertyToID("_SmokeNow");

        /// <summary>Where a model's chimneys open, in its own frame (art/blender/steamkit: x turned round, z up, y back), and how high its smoke climbs.</summary>
        static readonly Dictionary<string, Vector4[]> Chimneys = new Dictionary<string, Vector4[]>
        {
            { "kilnChimney", new[] { new Vector4(0f, 14f, 0f, 16f) } },                                             // landmarks.py, chimney
            { "smelter", new[] { new Vector4(5.6f, 12f, -2.6f, 14f), new Vector4(-5.2f, 10.1f, -3.4f, 14f) } },     // ember.py, smelter
        };
        /// <summary>Where steam leaves a hot spring's pool (frost.py, hot_spring: the water 0.36 m up, some 8 m by 6), and how high it climbs.</summary>
        const string Spring = "hotSpring";
        static readonly Vector4[] Pool = { new Vector4(0f, 0.4f, -0.6f, 5f), new Vector4(2.3f, 0.4f, -0.1f, 4f), new Vector4(-2.3f, 0.4f, -1f, 4.4f), new Vector4(0.7f, 0.4f, 1.1f, 3.6f), new Vector4(-0.7f, 0.4f, -2.4f, 4.2f) };
        static readonly Vector3 Eatery = new Vector3(-4.69f, 9.2f, -3.92f);                                         // eatery.py, chimney

        enum Sort { None, Home, Stove, Works, Spring }
        struct Mouth { public Vector3 at; public Sort sort; public float own, high; public int seed; }
        struct Slot { public UnityEngine.Object of; public int nth; public Mouth m; public float now, want; }

        public static Hearths Here { get; private set; }
        /// <summary>For the checks: how many are smoking now.</summary>
        public int Smoking { get; private set; }
        /// <summary>For the checks: how many places on hot springs are steaming now; five to a spring.</summary>
        public int Steaming { get; private set; }

        readonly Dictionary<Doorway, Mouth> homes = new Dictionary<Doorway, Mouth>();
        struct Work { public Transform of; public int nth; public Mouth m; }
        readonly List<Work> works = new List<Work>(); readonly List<LODGroup> found = new List<LODGroup>(); readonly List<GameObject> roots = new List<GameObject>();
        readonly Slot[] slots = new Slot[Most]; readonly Slot[] best = new Slot[Most]; readonly float[] off = new float[Most]; int many, cap = Most;
        readonly Vector4[] at = new Vector4[Most], burn = new Vector4[Most];
        Material paint; Mesh mesh; float look;

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        static void Boot()
        {
            if (Application.isBatchMode || Here != null || Route.Flag("-nosmoke")) return;
            var go = new GameObject("Hearths"); DontDestroyOnLoad(go); Here = go.AddComponent<Hearths>();
        }

        void Awake()
        {
            var shader = Resources.Load<Shader>("Smoke"); if (shader == null) { Debug.LogWarning("[Hearths] no Smoke shader"); enabled = false; return; }
            paint = new Material(shader) { name = "Smoke" }; paint.SetFloat("_SmokeAlike", Route.Flag("-oldsmoke") ? 1f : 0f); mesh = Build(Most); SceneManager.sceneLoaded += Came;
            for (int i = 0; i < SceneManager.sceneCount; i++) { var s = SceneManager.GetSceneAt(i); if (s.isLoaded) Came(s, LoadSceneMode.Additive); }
        }

        void OnDestroy() { SceneManager.sceneLoaded -= Came; if (paint != null) Destroy(paint); if (mesh != null) Destroy(mesh); if (Here == this) Here = null; }

        /// <summary>The works of a tile that has just come in. Only the lands named here have any, so only their tiles are looked through, once each.</summary>
        static readonly string[] Works_ = { "azureFoothills", "emberWastes", "frostpeak", "ghostlightFens", "venomJungle", "redDust", "blackwindMarsh", "soulValley", "leviathanCoast" };
        static bool HasWorks(string path) { foreach (var land in Works_) if (path.IndexOf("/" + land + "/Tiles/", StringComparison.Ordinal) >= 0) return true; return false; }
        void Came(Scene s, LoadSceneMode how)
        {
            if (s.path == null || !HasWorks(s.path)) return;
            works.RemoveAll(w => w.of == null); roots.Clear(); s.GetRootGameObjects(roots);
            foreach (var r in roots)
            {
                r.GetComponentsInChildren(true, found);
                foreach (var g in found)
                {
                    Vector4[] open; bool spring = g.name == Spring; if (spring) open = Pool; else if (!Chimneys.TryGetValue(g.name, out open)) continue; var t = g.transform;
                    for (int k = 0; k < open.Length; k++)
                        works.Add(new Work { of = t, nth = k, m = new Mouth { at = t.TransformPoint(open[k]), sort = spring ? Sort.Spring : Sort.Works, own = Own(t.position, k), high = open[k].w } });
                }
            }
            found.Clear(); roots.Clear();
        }

        /// <summary>Smoke somewhere because of what was done there (Changed.cs), or no longer. False while nothing draws smoke.</summary>
        internal static bool Smoke(Transform at, bool on, bool steam = false)
        {
            var h = Here; if (h == null || h.mesh == null) return false; h.works.RemoveAll(w => w.of == null || w.of == at);
            if (on) h.works.Add(new Work { of = at, m = new Mouth { at = at.position, sort = steam ? Sort.Spring : Sort.Stove, own = Own(at.position, 0), high = 11f } }); return true;
        }

        /// <summary>For the checks: how much smoke comes out within so many metres of there now, 0 to 1.</summary>
        internal float Out(Vector3 at, float round) { float most = 0f; foreach (var s in slots) if (s.of != null && Beings.Flat(s.m.at, at) < round) most = Mathf.Max(most, s.now); return most; }

        static float Own(Vector3 p, int k) { return Mathf.Repeat(p.x * 0.137f + p.z * 0.071f + k * 0.37f, 1f); }
        static bool Is(string title, string what) { return title.StartsWith(what, StringComparison.Ordinal); }

        /// <summary>Where a building's smoke comes out; Sort.None where it has no hearth of its own (a guard house, a hall, a shop, a rich house with its kitchen at the back).</summary>
        static Mouth Of(Doorway d)
        {
            var m = new Mouth { seed = Mathf.Abs(d.seed), own = Own(d.transform.position, 0), high = 11f }; string title = d.title ?? "";
            if (d.kind == Doorway.Kind.Teahouse && Is(title, "restaurant")) { m.sort = Sort.Stove; m.at = d.transform.TransformPoint(Eatery); return m; }
            if (d.kind == Doorway.Kind.Inn || d.kind == Doorway.Kind.Teahouse) m.sort = Sort.Stove;
            else if (d.kind == Doorway.Kind.Home && string.IsNullOrEmpty(d.use) && !Is(title, "resRich")) m.sort = Sort.Home;
            else return m;
            // Just under the ridge, towards one end, a little to the back.
            var group = d.GetComponent<LODGroup>(); var lods = group != null ? group.GetLODs() : null; var r = lods != null && lods.Length > 0 && lods[0].renderers.Length > 0 ? lods[0].renderers[0] : null;
            if (r == null) { m.sort = Sort.None; return m; }
            m.at = d.transform.TransformPoint(new Vector3((m.seed % 2 == 0 ? 0.16f : -0.16f) * d.within.size.x, 0f, -0.35f)); m.at.y = r.bounds.max.y - 0.6f;
            // Frostpeak's and the Coast's own houses have a stone chimney, the highest thing on them (art/blender/landhomes/homes.py, _chimney): out of that.
            // The box within is 0.2 m narrower than the walls and 0.3 m shallower (FoothillsRooms.cs).
            if (Is(title, "hmFrost") || Is(title, "hmCoast"))
            {
                bool other = Is(title, "hmFrostHouseF"); float wide = d.within.size.x + 0.2f, deep = d.within.size.z + 0.3f;
                m.at = d.transform.TransformPoint(new Vector3((other ? 0.25f : -0.275f) * wide, 0f, (other ? -0.15f : -0.175f) * deep)); m.at.y = r.bounds.max.y - 0.05f;
            }
            return m;
        }

        /// <summary>1 through the hours from one to another, coming and going over a third of an hour.</summary>
        static float Meal(float h, float from, float until) { return Mathf.Clamp01((h - from) * 3f) * Mathf.Clamp01((until - h) * 3f); }

        static float Burns(Mouth m, float hour, bool snow, float from, float until)
        {
            if (m.sort == Sort.Works) return 1f; if (m.sort == Sort.Spring) return 0.65f - 0.25f * Meal(hour, 8.5f, 18f);
            float h = hour + (m.seed % 7 - 3) * 0.13f, meal = Mathf.Max(Meal(h, 5.4f, 7.7f), Mathf.Max(Meal(h, 10.9f, 12.4f), Meal(h, 16.6f, 19.5f)));
            if (m.sort == Sort.Stove) return DayClock.Within(hour, from, until) ? 0.45f + 0.45f * meal : 0f;
            if (snow) return Mathf.Max(0.75f * meal, 0.35f * Meal(h, 5f, 22.5f));
            return m.seed % 3 == 0 ? 0f : 0.7f * meal; // not every house at once
        }

        void Update()
        {
            var cam = Camera.main; if (cam == null) return;
            if (Time.unscaledTime >= look) { look = Time.unscaledTime + 0.9f; Look(cam.transform.position); }
            int lit = 0, steam = 0; float dt = Time.deltaTime;
            for (int i = 0; i < Most; i++)
            {
                var s = slots[i]; s.now = Mathf.MoveTowards(s.now, s.of == null ? 0f : s.want, dt * 0.25f); slots[i] = s; if (s.now > 0.01f) lit++;
                bool works_ = s.m.sort == Sort.Works, spring = s.m.sort == Sort.Spring; if (spring && s.now > 0.01f) steam++; at[i] = new Vector4(s.m.at.x, s.m.at.y, s.m.at.z, s.m.own);
                burn[i] = new Vector4(s.now, works_ ? 0.9f : spring ? 0.7f : 0.53f, works_ ? 0.75f : spring ? 0f : 0.05f, s.m.high);
            }
            Smoking = lit; Steaming = steam; if (lit == 0 || Underground.Now != null) return;
            paint.SetVectorArray(MouthId, at); paint.SetVectorArray(BurnId, burn); paint.SetFloat(NowId, Mathf.Repeat(Time.time, 9000f));
            Graphics.DrawMesh(mesh, Matrix4x4.identity, paint, 0, null, 0, null, false, false);
        }

        /// <summary>The nearest that burn now. One that is no longer among them dies down before its place is given away.</summary>
        void Look(Vector3 eye)
        {
            float hour = DayClock.Now != null ? DayClock.Now.hour : 10f; bool snow = TileStreamer.HereId == "frostpeak"; many = 0; cap = Settings.Preset == 0 ? Most : Most / 2;
            foreach (var d in Doorway.All)
            {
                if (d == null) continue; float far = (d.transform.position - eye).sqrMagnitude; if (far > Far * Far) continue;
                Mouth m; if (!homes.TryGetValue(d, out m)) homes[d] = m = Of(d); if (m.sort == Sort.None) continue;
                float b = Burns(m, hour, snow, d.from, d.until); if (b > 0f) Put(new Slot { of = d, m = m, want = b }, far);
            }
            foreach (var w in works) { if (w.of == null || w.m.sort == Sort.Works && Changed.Out(w.m.at)) continue; float far = (w.m.at - eye).sqrMagnitude; if (far < Far * Far) Put(new Slot { of = w.of, nth = w.nth, m = w.m, want = Burns(w.m, hour, snow, 0f, 0f) }, far); }
            for (int i = 0; i < Most; i++)
            {
                int k = 0; while (k < many && !(best[k].of == slots[i].of && best[k].nth == slots[i].nth)) k++;
                if (slots[i].of == null || k == many) { slots[i].want = 0f; continue; }
                slots[i].want = best[k].want; best[k] = best[--many]; // it has its place already
            }
            for (int i = 0; i < Most && many > 0; i++) if (slots[i].now <= 0.01f && slots[i].want <= 0f) { slots[i] = best[--many]; slots[i].now = 0f; }
            if (homes.Count > 600) homes.Clear(); // those of tiles long gone: found again as they are needed
        }

        void Put(Slot s, float far)
        {
            if (many == cap && far >= off[cap - 1]) return; int k = many < cap ? many++ : cap - 1;
            while (k > 0 && off[k - 1] > far) { off[k] = off[k - 1]; best[k] = best[k - 1]; k--; }
            off[k] = far; best[k] = s;
        }

        // One column of its own that somebody else works, puff by puff as they are here: a vent's cloud (School.Shown.Things.cs).
        static Mesh one; static Material alone; static MaterialPropertyBlock how; static readonly Vector4[] oneAt = new Vector4[1], oneBurn = new Vector4[1]; static readonly int WindId = Shader.PropertyToID("_Breeze");
        /// <summary>Draws it for this frame. `much` 0 to 1, `wide` a puff's half width as it begins, `high` how far it climbs, `own` a number of its own, `now` its clock, `wind` how much of the wind it feels. False where there is no smoke to be drawn.</summary>
        internal static bool Column(Vector3 at, float much, float wide, float high, float own, float now, float wind)
        {
            if (alone == null) { var s = Resources.Load<Shader>("Smoke"); if (s == null || !s.isSupported) return false; alone = new Material(s) { name = "One smoke" }; how = new MaterialPropertyBlock(); } if (one == null) one = Build(1);
            if (much < 0.01f) return true; oneAt[0] = new Vector4(at.x, at.y, at.z, own); oneBurn[0] = new Vector4(much, wide, 0f, high); var blows = Shader.GetGlobalVector(WindId); blows.z *= wind;
            how.SetVectorArray(MouthId, oneAt); how.SetVectorArray(BurnId, oneBurn); how.SetFloat(NowId, now); how.SetVector(WindId, blows); Graphics.DrawMesh(one, Matrix4x4.identity, alone, 0, null, 0, how, false, false); return true;
        }

        static Mesh Build(int most)
        {
            int n = most * Puffs; var rnd = new System.Random(7); var v = new Vector3[n * 4]; var uv = new Vector2[n * 4]; var which = new Vector2[n * 4]; var tri = new int[n * 6];
            for (int i = 0; i < n; i++)
            {
                var s = new Vector3((float)rnd.NextDouble(), (float)rnd.NextDouble(), (float)rnd.NextDouble());
                for (int c = 0; c < 4; c++) { v[i * 4 + c] = s; uv[i * 4 + c] = new Vector2(c & 1, c >> 1); which[i * 4 + c] = new Vector2(i / Puffs, i % Puffs / (float)Puffs); }
                int a = i * 4, t = i * 6; tri[t] = a; tri[t + 1] = a + 2; tri[t + 2] = a + 1; tri[t + 3] = a + 1; tri[t + 4] = a + 2; tri[t + 5] = a + 3;
            }
            var m = new Mesh { name = "Smoke" }; m.SetVertices(v); m.SetUVs(0, uv); m.SetUVs(1, which); m.SetTriangles(tri, 0); m.bounds = new Bounds(Vector3.zero, Vector3.one * 100000f); m.UploadMeshData(true); return m;
        }
    }
}
