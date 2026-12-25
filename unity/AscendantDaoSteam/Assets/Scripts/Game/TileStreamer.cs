// Streams the world's 256 m tiles (docs/STEAM-WORLD-MASTERPLAN.md, foundations 3). Each tile is a scene
// of its own (its ground now; its buildings and plants later). Tiles within the full-detail ring load,
// nearest first, one at a time; tiles past the ring and a margin unload. In fast travel (flight) the ring
// is also drawn round where the cultivator will be in a few seconds, so the ground ahead is ready.
// Beyond the loaded tiles a coarse ground (one mesh a tile, shown until its tile is in) stands in.
// Every region also has a heart (Land.cs): its people, woods and kept places, in one scene. It comes in before the
// player gets near any of the region's ground, and goes when they are far from all of it.
using System;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.SceneManagement;

namespace AscendantDao.Game
{
    public sealed class TileStreamer : MonoBehaviour
    {
        [Serializable]
        public sealed class Tile
        {
            public int a, b;          // Unity x from a * size, z from b * size
            public string scene;      // the tile's scene, by its asset path
            public Renderer far;      // the coarse ground shown while the tile is not in
            public int land;          // which of `lands` it belongs to
            [NonSerialized] public int state; // 0 out, 1 loading, 2 in, 3 unloading
        }

        [Serializable]
        public sealed class Heart
        {
            public string id, title, scene;
            [NonSerialized] public int state; // as a tile's
            [NonSerialized] public AsyncOperation coming;
        }

        public Tile[] tiles;
        public Heart[] lands = new Heart[0];
        /// <summary>How near a region's ground has to be for its heart to come in, and how far past that it stays.</summary>
        public float heartRadius = 1150f, heartKeep = 350f;
        public float size = 256f;
        /// <summary>The full-detail ring (the masterplan's 770 m test target) and how far past it a tile stays.</summary>
        public float radius = 770f, keep = 160f;
        /// <summary>Seconds ahead to look when moving fast.</summary>
        public float lookAhead = 3f, fastAbove = 12f;
        public Transform focus;

        /// <summary>The coarse height of the whole streamed area (metres, one sample every coarseStep), for flight and arrivals.</summary>
        public float[] coarse;
        public int coarseW, coarseH;
        public float coarseX0, coarseZ0, coarseStep;

        public static TileStreamer World { get; private set; }
        /// <summary>The region underfoot, or the last one at sea.</summary>
        public static string HereId { get; private set; }
        public Heart Here { get; private set; }

        /// <summary>The tile under the focus is in, and the heart of its region: the ground there can be stood on.</summary>
        public bool Ready { get; private set; }
        public int InCount { get; private set; }
        public int MostIn { get; private set; }
        /// <summary>Each load's time, request to its first frame, seconds.</summary>
        public readonly List<float> loadSeconds = new List<float>();
        public int Unloads { get; private set; }
        public bool Busy { get { return busy != null; } }

        /// <summary>Tiles gone since what nobody uses was last let go, and how many are let gather: while nothing is seen, behind an open page, and on the road. It holds one picture up, so on the road it is the last resort.</summary>
        int gone; const int GoneUnseen = 12, GoneBehind = 40, GoneMost = 400;
        float pageSince = -1f;
        /// <summary>Whether a page lies over the world (SaveKeeper says so on every picture).</summary>
        public bool Page { set { if (!value) pageSince = -1f; else if (pageSince < 0f) pageSince = Time.unscaledTime; } }
        AsyncOperation tidying;
        /// <summary>How often it has been let go (for the checks).</summary>
        public int Tidied { get; private set; }

        void Tidy()
        {
            if (tidying != null) { if (!tidying.isDone) return; tidying = null; }
            if (gone < (MapScreen.Carried ? GoneUnseen : pageSince >= 0f && Time.unscaledTime - pageSince > 1.5f ? GoneBehind : GoneMost)) return;
            gone = 0; Tidied++; tidying = Resources.UnloadUnusedAssets();
        }

        AsyncOperation busy;
        Tile busyTile;
        float busySince;
        Vector3 last, velocity;
        bool started;
        // The tiles by their place, and those near enough to think about: the whole world has too many to ask each frame.
        Dictionary<long, Tile> at;
        readonly List<Tile> near = new List<Tile>(256);
        Vector3 gathered = new Vector3(0, -9999, 0);
        const float Regather = 96f;

        static long Key(int a, int b) { return ((long)a << 32) ^ (uint)b; }

        void Awake()
        {
            World = this;
            at = new Dictionary<long, Tile>(tiles.Length);
            foreach (var t in tiles) at[Key(t.a, t.b)] = t;
            if (string.IsNullOrEmpty(HereId) && lands.Length > 0) HereId = lands[0].id;
        }

        void OnDestroy() { if (World == this) { World = null; HereId = null; } }

        /// <summary>The tiles that could come in or go out before the player has moved on by `Regather` metres.</summary>
        void Gather(Vector3 p)
        {
            var d = p - gathered; d.y = 0;
            if (gathered.y > -9000f && d.sqrMagnitude < Regather * Regather) return;
            gathered = p; near.Clear();
            float reach = radius + keep + Regather + velocity.magnitude * lookAhead + size;
            foreach (var t in tiles) if (t.state != 0 || Distance(t, p) < reach) near.Add(t);
            Hearts(p);
        }

        float[] nearest;

        void Hearts(Vector3 p)
        {
            // Once over all the tiles, and not once for every land.
            if (nearest == null || nearest.Length != lands.Length) nearest = new float[lands.Length]; for (int i = 0; i < nearest.Length; i++) nearest[i] = float.MaxValue;
            if (nearest.Length > 0) foreach (var t in tiles) nearest[t.land] = Mathf.Min(nearest[t.land], Distance(t, p));
            for (int i = 0; i < lands.Length; i++)
            {
                var l = lands[i]; float d = nearest[i];
                if (l.state == 0 && d < heartRadius)
                {
                    l.state = 1; l.coming = Open(l.scene);
                    if (l.coming == null) { l.state = 0; Debug.LogError("[TileStreamer] cannot load " + l.scene); continue; }
                    var mine = l; l.coming.completed += _ => { mine.state = 2; mine.coming = null; };
                }
                else if (l.state == 2 && d > heartRadius + heartKeep)
                {
                    var s = SceneManager.GetSceneByPath(l.scene); if (!s.IsValid() || !s.isLoaded) { l.state = 0; continue; }
                    var own = new List<UnityEngine.Object>(); var land = Land.Of(l.id); if (land != null && land.wilds != null) land.wilds.Own(own);
                    l.state = 3; var mine = l; var op = SceneManager.UnloadSceneAsync(s);
                    if (op == null) l.state = 0; else op.completed += _ => { foreach (var o in own) if (o != null) Resources.UnloadAsset(o); gone += 40; mine.state = 0; gathered.y = -9999f; };
                }
            }
        }

        bool HeartIn(Tile t) { return t == null || lands.Length == 0 || lands[t.land].state == 2; }

        static AsyncOperation Open(string scene)
        {
#if UNITY_EDITOR
            return UnityEditor.SceneManagement.EditorSceneManager.LoadSceneAsyncInPlayMode(scene, new LoadSceneParameters(LoadSceneMode.Additive));
#else
            return SceneManager.LoadSceneAsync(scene, LoadSceneMode.Additive);
#endif
        }

        void Update()
        {
            if (focus == null || tiles == null) return;
            var p = focus.position;
            if (!started) { last = p; started = true; }
            if (Time.deltaTime > 0) velocity = Vector3.Lerp(velocity, (p - last) / Time.deltaTime, 1 - Mathf.Exp(-4 * Time.deltaTime));
            last = p;
            var flat = new Vector3(velocity.x, 0, velocity.z);
            var ahead = flat.magnitude > fastAbove ? p + flat * lookAhead : p;

            Gather(p);
            foreach (var t in near)
            {
                if (t.state != 2) continue;
                if (Mathf.Min(Distance(t, p), Distance(t, ahead)) > radius + keep) Unload(t);
            }

            var under = At(p);
            if (under != null && lands.Length > 0 && Here != lands[under.land]) { Here = lands[under.land]; HereId = Here.id; }
            Ready = under == null || under.state == 2 && HeartIn(under);
            if (busy != null)
            {
                if (!busy.isDone) return;
                busyTile.state = 2;
                if (busyTile.far != null) busyTile.far.enabled = false;
                loadSeconds.Add(Time.realtimeSinceStartup - busySince);
                busy = null; busyTile = null;
                Count();
            }

            Tidy();
            Tile next = null;
            float best = radius;
            foreach (var t in near)
            {
                if (t.state != 0) continue;
                // Ahead counts a little less, so the ground underfoot always comes first.
                float d = Mathf.Min(Distance(t, p), Distance(t, ahead) + size * 0.5f);
                if (d <= best) { best = d; next = t; }
            }
            if (next != null) Load(next);
            Ready = under == null || under.state == 2 && HeartIn(under);
        }

        /// <summary>Whether a point is on the streamed square at all.</summary>
        public bool Has(Vector3 p) { return At(p) != null; }

        /// <summary>How freely one may go on along x or along z, the way `towards` points: 1 with ground enough ahead, 0 within `stop` metres of where the last tile ends, and gently from the one to the other over `ease` metres.</summary>
        public float Way(Vector3 p, bool alongX, float towards, float stop, float ease)
        {
            if (towards == 0f || !Has(p)) return 1f; // whoever is out already may come back
            float at = alongX ? p.x : p.z, edge = (Mathf.Floor(at / size) + (towards > 0f ? 1f : 0f)) * size, left = Mathf.Abs(edge - at); if (left >= stop + ease) return 1f;
            float past = edge + Mathf.Sign(towards); if (Has(alongX ? new Vector3(past, p.y, p.z) : new Vector3(p.x, p.y, past))) return 1f;
            return Mathf.SmoothStep(0f, 1f, Mathf.InverseLerp(stop, stop + ease, left));
        }

        /// <summary>Every tile within r of a point is in (the focus has to be there for them to come).</summary>
        public bool ReadyRound(Vector3 p, float r)
        {
            foreach (var t in tiles) if (Distance(t, p) < r && (t.state != 2 || !HeartIn(t))) return false;
            return true;
        }

        /// <summary>The id of the region a place lies in, or null at sea.</summary>
        public string LandAt(Vector3 p) { var t = At(p); return t == null || lands.Length == 0 ? null : lands[t.land].id; }

        Tile At(Vector3 p)
        {
            int a = Mathf.FloorToInt(p.x / size), b = Mathf.FloorToInt(p.z / size);
            if (at == null) { foreach (var t in tiles) if (t.a == a && t.b == b) return t; return null; } // in the editor
            Tile found; return at.TryGetValue(Key(a, b), out found) ? found : null;
        }

        float Distance(Tile t, Vector3 p)
        {
            float x0 = t.a * size, z0 = t.b * size;
            float dx = Mathf.Max(0, Mathf.Max(x0 - p.x, p.x - (x0 + size)));
            float dz = Mathf.Max(0, Mathf.Max(z0 - p.z, p.z - (z0 + size)));
            return Mathf.Sqrt(dx * dx + dz * dz);
        }

        void Load(Tile t)
        {
            t.state = 1;
            busyTile = t;
            busySince = Time.realtimeSinceStartup;
            busy = Open(t.scene);
            if (busy == null) { t.state = 0; busyTile = null; Debug.LogError("[TileStreamer] cannot load " + t.scene); }
        }

        void Unload(Tile t)
        {
            var s = SceneManager.GetSceneByPath(t.scene);
            if (!s.IsValid() || !s.isLoaded) return;
            t.state = 3;
            if (t.far != null) t.far.enabled = true;
            var op = SceneManager.UnloadSceneAsync(s);
            Unloads++;
            if (op == null) { t.state = 0; return; }
            op.completed += _ => { t.state = 0; gone++; Count(); };
        }

        void Count()
        {
            int n = 0;
            foreach (var t in tiles) if (t.state == 2) n++;
            InCount = n;
            MostIn = Mathf.Max(MostIn, n);
        }

        /// <summary>The coarse ground's height at a Unity point (bilinear), for flight and putting things down.</summary>
        public float CoarseHeight(float x, float z)
        {
            if (coarse == null || coarse.Length == 0) return 0;
            float fx = Mathf.Clamp((x - coarseX0) / coarseStep, 0, coarseW - 1.001f), fz = Mathf.Clamp((z - coarseZ0) / coarseStep, 0, coarseH - 1.001f);
            int ix = (int)fx, iz = (int)fz;
            float tx = fx - ix, tz = fz - iz;
            float h00 = coarse[iz * coarseW + ix], h10 = coarse[iz * coarseW + ix + 1], h01 = coarse[(iz + 1) * coarseW + ix], h11 = coarse[(iz + 1) * coarseW + ix + 1];
            return Mathf.Lerp(Mathf.Lerp(h00, h10, tx), Mathf.Lerp(h01, h11, tx), tz);
        }
    }
}
