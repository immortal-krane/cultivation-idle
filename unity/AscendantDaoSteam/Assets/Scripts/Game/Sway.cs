// The strung lanterns, the lantern on its post and the shop's banner swing in the wind (Resources/Sway.shader; the wind is Breeze.cs).
//
// The world builder joins what stands still, so nothing can be moved: while somebody is near, the hanging parts of a piece wear a copy of
// their own material that swings them on the graphics card, and get their own back when they are left behind. By then they hang at rest, so
// the change is not seen. What does not hang (the post, the pole) is never touched, nor is a piece whose hanging parts wear a shader
// that is neither URP's Lit nor the snowy lands' (Snowy.shader, whose snow the copy lays on as well). In a storm all of it goes further over,
// and a market pole's pennant flutters from its pole. -oldsway: only what swung before, and no further in a storm. It starts itself and keeps nothing. -nosway plays without it.
using System;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.SceneManagement;

namespace AscendantDao.Game
{
    public sealed class Sway : MonoBehaviour
    {
        const float On = 35f, Off = 38f; // at 33 m they are at rest in the shader
        const int Most = 40, AtOnce = 3;
        /// <summary>The hook's height over the post's or the pole's foot (art/blender/steamkit/kits.py).</summary>
        const float PostHook = 2.52f, BannerBar = 4.5f; const string Snowy = "AscendantDao/Snowy"; bool old;

        public sealed class Piece
        {
            public Renderer drawn; public Vector3 at; public Vector4 how; internal Material[] own, worn; public bool[] hangs; public bool on; /* 0 a string, 1 a post's lantern, 2 a banner, 3 a market pole's pennant */ public int kind;
            public Material Own(int i) { return own[i]; }
            public Material Worn(int i) { return worn != null ? worn[i] : null; }
        }

        static readonly int HangsId = Shader.PropertyToID("_DetailAlbedoMap"), FlagId = Shader.PropertyToID("_DetailAlbedoMapScale"), SnowId = Shader.PropertyToID("_ClearCoatSmoothness"), StormId = Shader.PropertyToID("_SwayStorm"), GlowId = Shader.PropertyToID("_EmissionColor");
        static readonly List<Renderer> found = new List<Renderer>();

        public static Sway Here { get; private set; }
        /// <summary>For the checks: all that could swing in the lands about, how many do, and a way to have none.</summary>
        public readonly List<Piece> all = new List<Piece>();
        public int Swinging { get; private set; }
        public int Copies { get { return made.Count; } }
        [NonSerialized] public bool none;

        readonly Dictionary<Material, Stack<Material>> spare = new Dictionary<Material, Stack<Material>>(); readonly List<Material> made = new List<Material>();
        Shader shader; Camera eye; Vector3 wind; float look; bool gone;

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        static void Boot()
        {
            if (Application.isBatchMode || Here != null || Route.Flag("-nosway")) return;
            var go = new GameObject("Sway"); DontDestroyOnLoad(go); Here = go.AddComponent<Sway>();
        }

        void Awake()
        {
            shader = Resources.Load<Shader>("Sway"); if (shader == null || !shader.isSupported) { Debug.LogWarning("[Sway] its shader does not run here: everything hangs still"); enabled = false; return; }
            old = Route.Flag("-oldsway"); Shader.SetGlobalFloat(StormId, old ? 0f : 1f);
            SceneManager.sceneLoaded += Came; SceneManager.sceneUnloaded += Went;
            for (int i = 0; i < SceneManager.sceneCount; i++) { var s = SceneManager.GetSceneAt(i); if (s.isLoaded) Came(s, LoadSceneMode.Additive); }
        }

        void OnDestroy()
        {
            SceneManager.sceneLoaded -= Came; SceneManager.sceneUnloaded -= Went; if (Here == this) Here = null;
            foreach (var p in all) if (p.on) Let(p); foreach (var m in made) Destroy(m);
        }

        void Went(Scene s) { gone = true; }

        void Came(Scene s, LoadSceneMode how)
        {
            var air = FindAnyObjectByType<Breeze>(); wind = Quaternion.Euler(0f, air != null ? air.toward : 53f, 0f) * Vector3.forward;
            foreach (var root in s.GetRootGameObjects())
            {
                if (root.name != "Street props") continue;
                foreach (Transform t in root.transform)
                {
                    int kind = t.name.StartsWith("Lantern string", StringComparison.Ordinal) ? 0 : t.name.StartsWith("postLantern", StringComparison.Ordinal) ? 1 : t.name.StartsWith("banner", StringComparison.Ordinal) ? 2 : !old && t.name.StartsWith("marketPole", StringComparison.Ordinal) ? 3 : -1; if (kind < 0) continue;
                    t.GetComponentsInChildren(true, found); foreach (var r in found) Add(kind, t, r);
                }
            }
            found.Clear();
        }

        /// <summary>A pole with a ribbon that a place puts up by itself (School.Moves.cs): the ribbon alone lifts and sinks with the wind. True when it does.</summary>
        internal static bool Flutter(Transform t)
        {
            if (Here == null || !Here.enabled || Here.old) return false; int had = Here.all.Count; foreach (var r in t.GetComponentsInChildren<Renderer>(true)) if (!Here.all.Exists(p => p.drawn == r)) Here.Add(3, t, r); else had = -1; return Here.all.Count > had;
        }

        void Add(int kind, Transform t, Renderer r)
        {
            var own = r.sharedMaterials; var hangs = new bool[own.Length]; bool any = false; var box = r.bounds;
            for (int i = 0; i < own.Length; i++)
            {
                var m = own[i]; if (m == null) return; string n = m.name;
                bool post = n.IndexOf("Timber", StringComparison.OrdinalIgnoreCase) >= 0 || n.IndexOf("stone", StringComparison.OrdinalIgnoreCase) >= 0;
                hangs[i] = kind == 0 || (kind == 1 ? !post : kind == 3 ? n.IndexOf("kitCloth", StringComparison.OrdinalIgnoreCase) >= 0 : n.IndexOf("canopyFabric", StringComparison.OrdinalIgnoreCase) >= 0); any |= hangs[i];
                if (hangs[i] && m.shader.name != "Universal Render Pipeline/Lit" && (old || m.shader.name != Snowy)) return; // a lantern's cap may not part from its paper
            }
            if (!any) return;
            var way = new Vector2(wind.x, wind.z); float hook = t.position.y + PostHook, loose = 0.075f;
            if (kind == 0) hook = box.max.y; // the higher end of its rope
            else if (kind == 2) { var out_ = t.right; if (Vector3.Dot(out_, wind) < 0f) out_ = -out_; way = new Vector2(out_.x, out_.z); hook = t.position.y + BannerBar; loose = -0.055f; } // cloth goes only the way it faces
            else if (kind == 3) { way = new Vector2(t.position.x, t.position.z); hook = t.position.y; loose = -0.055f; } // for a pennant: where its pole stands
            all.Add(new Piece { drawn = r, at = box.center, how = new Vector4(way.x, way.y, hook, loose), own = own, hangs = hangs, kind = kind });
        }

        void Update()
        {
            if (Time.unscaledTime < look) return; look = Time.unscaledTime + 0.2f; if (eye == null) { eye = Camera.main; if (eye == null) return; }
            if (gone) { gone = false; for (int i = all.Count - 1; i >= 0; i--) if (all[i].drawn == null) { if (all[i].on) Back(all[i]); all.RemoveAt(i); } }
            var from = eye.transform.position; int put = 0; bool down = none || Underground.Now != null;
            for (int i = 0; i < all.Count; i++)
            {
                var p = all[i]; if (p.drawn == null) { gone = true; continue; }
                float far = (p.at - from).sqrMagnitude;
                if (p.on) { if (down || far > Off * Off) Let(p); else Glow(p); }
                else if (!down && far < On * On && Swinging < Most && put < AtOnce) { Take(p); put++; }
            }
        }

        void Take(Piece p)
        {
            if (p.worn == null) p.worn = new Material[p.own.Length];
            for (int i = 0; i < p.own.Length; i++)
            {
                if (!p.hangs[i]) { p.worn[i] = p.own[i]; continue; }
                Stack<Material> rest; Material m; if (spare.TryGetValue(p.own[i], out rest) && rest.Count > 0) m = rest.Pop(); else { m = new Material(p.own[i]) { name = p.own[i].name + " (sways)", shader = shader }; made.Add(m); }
                m.SetTextureScale(HangsId, new Vector2(p.how.x, p.how.y)); m.SetTextureOffset(HangsId, new Vector2(p.how.z, p.how.w)); m.SetFloat(FlagId, p.kind == 3 ? 3f : 1f); m.SetFloat(SnowId, p.own[i].shader.name == Snowy ? 1f : 0f); p.worn[i] = m;
            }
            p.on = true; Swinging++; Glow(p); p.drawn.sharedMaterials = p.worn;
        }

        /// <summary>By evening the paper glows more (DayLight.cs turns its own material up): so does the copy.</summary>
        static void Glow(Piece p)
        {
            for (int i = 0; i < p.own.Length; i++) if (p.hangs[i]) p.worn[i].SetColor(GlowId, p.own[i].IsKeywordEnabled("_EMISSION") ? p.own[i].GetColor(GlowId) : Color.black);
        }

        void Let(Piece p) { if (p.drawn != null) p.drawn.sharedMaterials = p.own; Back(p); }

        void Back(Piece p)
        {
            for (int i = 0; i < p.own.Length; i++)
            {
                if (!p.hangs[i]) continue; Stack<Material> rest; if (!spare.TryGetValue(p.own[i], out rest)) spare[p.own[i]] = rest = new Stack<Material>(); rest.Push(p.worn[i]);
            }
            p.on = false; Swinging--;
        }
    }
}
