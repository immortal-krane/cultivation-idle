// Streams the world's 256 m tiles (docs/STEAM-WORLD-MASTERPLAN.md, foundations 3). Each tile is a scene
// of its own (its ground now; its buildings and plants later). Tiles within the full-detail ring load,
// nearest first, one at a time; tiles past the ring and a margin unload. In fast travel (flight) the ring
// is also drawn round where the cultivator will be in a few seconds, so the ground ahead is ready.
// Beyond the loaded tiles a coarse ground (one mesh a tile, shown until its tile is in) stands in.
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
            [NonSerialized] public int state; // 0 out, 1 loading, 2 in, 3 unloading
        }

        public Tile[] tiles;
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

        /// <summary>The tile under the focus is in: the ground there can be stood on.</summary>
        public bool Ready { get; private set; }
        public int InCount { get; private set; }
        public int MostIn { get; private set; }
        /// <summary>Each load's time, request to its first frame, seconds.</summary>
        public readonly List<float> loadSeconds = new List<float>();
        public int Unloads { get; private set; }
        public bool Busy { get { return busy != null; } }

        AsyncOperation busy;
        Tile busyTile;
        float busySince;
        Vector3 last, velocity;
        bool started;

        void Update()
        {
            if (focus == null || tiles == null) return;
            var p = focus.position;
            if (!started) { last = p; started = true; }
            if (Time.deltaTime > 0) velocity = Vector3.Lerp(velocity, (p - last) / Time.deltaTime, 1 - Mathf.Exp(-4 * Time.deltaTime));
            last = p;
            var flat = new Vector3(velocity.x, 0, velocity.z);
            var ahead = flat.magnitude > fastAbove ? p + flat * lookAhead : p;

            foreach (var t in tiles)
            {
                if (t.state != 2) continue;
                if (Mathf.Min(Distance(t, p), Distance(t, ahead)) > radius + keep) Unload(t);
            }

            var under = At(p);
            Ready = under == null || under.state == 2;
            if (busy != null)
            {
                if (!busy.isDone) return;
                busyTile.state = 2;
                if (busyTile.far != null) busyTile.far.enabled = false;
                loadSeconds.Add(Time.realtimeSinceStartup - busySince);
                busy = null; busyTile = null;
                Count();
            }

            Tile next = null;
            float best = radius;
            foreach (var t in tiles)
            {
                if (t.state != 0) continue;
                // Ahead counts a little less, so the ground underfoot always comes first.
                float d = Mathf.Min(Distance(t, p), Distance(t, ahead) + size * 0.5f);
                if (d <= best) { best = d; next = t; }
            }
            if (next != null) Load(next);
            Ready = under == null || under.state == 2;
        }

        /// <summary>Whether a point is on the streamed square at all.</summary>
        public bool Has(Vector3 p) { return At(p) != null; }

        /// <summary>Every tile within r of a point is in (the focus has to be there for them to come).</summary>
        public bool ReadyRound(Vector3 p, float r)
        {
            foreach (var t in tiles) if (t.state != 2 && Distance(t, p) < r) return false;
            return true;
        }

        Tile At(Vector3 p)
        {
            int a = Mathf.FloorToInt(p.x / size), b = Mathf.FloorToInt(p.z / size);
            foreach (var t in tiles) if (t.a == a && t.b == b) return t;
            return null;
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
#if UNITY_EDITOR
            busy = UnityEditor.SceneManagement.EditorSceneManager.LoadSceneAsyncInPlayMode(t.scene, new LoadSceneParameters(LoadSceneMode.Additive));
#else
            busy = SceneManager.LoadSceneAsync(t.scene, LoadSceneMode.Additive);
#endif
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
            op.completed += _ => { t.state = 0; Count(); };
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
