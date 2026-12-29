// The way to the wolf's den in the Azure Foothills is trodden by more than people: while Greymane lives, a line of a big wolf's prints goes beside the last of the path, up from the pool to the den.
// They are drawn with the marks everybody leaves (Marks.cs), a few at a time by whoever walks there, so they are always the same line; on Lighter there are none. Once the terror is dead no new
// ones are laid. Nothing is told, paid or saved, and the engine is asked nothing new (LairKeeper.cs has asked). -nowolfprints leaves them out.
using System;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class WolfPrints : MonoBehaviour
    {
        const string Land_ = "azureFoothills"; const float Stride = 0.74f, Long = 70f, Near = 9f; const int Most = 22; // thirty-two places are shared by all who leave such marks

        Vector3[] at, way; int[] mark; Sites.Site den; float look;

        public static WolfPrints Here { get; private set; }
        /// <summary>For the checks: how many lie there now, and the line itself.</summary>
        public int Lie { get { int n = 0; if (mark != null) foreach (int m in mark) if (Marks.Lies(m)) n++; return n; } }
        public int Steps { get { return at != null ? at.Length : 0; } }
        public Vector3 Step(int i) { return at[i]; }
        public Vector3 Heading(int i) { return way[i]; }

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        static void Boot()
        {
            if (Application.isBatchMode || Here != null || Route.Flag("-nowolfprints")) return;
            var go = new GameObject("Wolf prints"); DontDestroyOnLoad(go); Here = go.AddComponent<WolfPrints>();
        }
        void OnDestroy() { if (Here == this) Here = null; }

        void Update()
        {
            if (Time.time < look) return; look = Time.time + 0.4f; if (TileStreamer.HereId != Land_) { at = null; den = null; look = Time.time + 3f; return; }
            var keeper = LairKeeper.Here; Vector3 you; if (keeper == null || !keeper.Known || keeper.Dead || !Beings.You(out you)) return; // known only near the lair
            if (den == null) { den = Sites.Here != null ? Sites.Here.Find("terror_" + Land_) : null; if (den == null || den.way == null || den.way.Length < 2) return; Line(); } if (at == null) return;
            int near = -1; float best = Near; for (int i = 0; i < at.Length; i++) { float d = Beings.Flat(at[i], you); if (d < best) { best = d; near = i; } } if (near < 0) return;
            for (int i = Mathf.Max(0, near - Most / 2), n = 0; i < at.Length && n < Most; i++, n++)
            {
                if (mark[i] >= 0 && Marks.Lies(mark[i])) continue; if (mark[i] == -2) continue; int m = Marks.Track(Down(at[i]), way[i], i % 2 == 0, 0.17f, 240f); mark[i] = m >= 0 ? m : Marks.Here != null && Settings.Preset == 0 && !Marks.Off ? -2 : -1; // -2: no ground for one there
            }
        }

        /// <summary>Beside the last of the path, from its lower end to the den: a line that keeps to one side and wanders a little, as a beast's does.</summary>
        void Line()
        {
            var p = den.way; float all = 0f; for (int i = 1; i < p.Length; i++) all += Beings.Flat(p[i - 1], p[i]); float from = Mathf.Max(0f, all - Long); int many = Mathf.FloorToInt((all - from) / Stride); if (many < 4) return; at = new Vector3[many]; way = new Vector3[many]; mark = new int[many];
            for (int i = 0; i < many; i++) { at[i] = On(p, from + i * Stride); mark[i] = -1; }
            var line = new Vector3[many]; for (int i = 0; i < many; i++) { var along = at[Mathf.Min(many - 1, i + 2)] - at[Mathf.Max(0, i - 2)]; along.y = 0f; along = along.sqrMagnitude > 0.001f ? along.normalized : Vector3.forward; var right = new Vector3(along.z, 0f, -along.x); way[i] = along; line[i] = at[i] + right * (0.75f + 0.3f * Mathf.Sin(i * 0.21f) + (i % 2 == 0 ? -0.13f : 0.13f)); }
            at = line;
        }

        static Vector3 On(Vector3[] p, float far) { for (int i = 1; i < p.Length; i++) { float d = Beings.Flat(p[i - 1], p[i]); if (far <= d && d > 0f) return Vector3.Lerp(p[i - 1], p[i], far / d); far -= d; } return p[p.Length - 1]; }
        static Vector3 Down(Vector3 p) { foreach (var t in Terrain.activeTerrains) { var o = p - t.transform.position; var s = t.terrainData.size; if (o.x >= 0f && o.z >= 0f && o.x <= s.x && o.z <= s.z) { p.y = t.SampleHeight(p) + t.transform.position.y; return p; } } return p; }
    }
}
