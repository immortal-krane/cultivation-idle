// How high the water stands round the eye, for the wet edge of rivers and lakes in the ground's paint (Shaders/Banks.hlsl). The ground
// itself only knew the sea, which stands at nought everywhere. The heights are those one wades by (Waters.cs), one every 4 m, spread
// 8 m out over the dry bank; a picture of 256 m by 256 m, drawn anew each 32 m and when a tile comes or goes. Looks only.
using System.Collections.Generic;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class WatersNear : MonoBehaviour
    {
        const int N = 64, Rows = 8; const float Snap = 32f, None = -1000f; // None: so far under any land that nothing there is wet
        static readonly int MapId = Shader.PropertyToID("_NearWater"), AtId = Shader.PropertyToID("_NearWaterAt"), SpanId = Shader.PropertyToID("_NearWaterSpan");
        float[] level = new float[N * N], next = new float[N * N]; readonly Vector2[] sent = new Vector2[N * N]; // a height where one is known, and 1 there
        Texture2D map; int row; bool drawing, shown; float x, z; int tiles; readonly List<Waters> round = new List<Waters>(32); Vector2 corner;

        public static WatersNear Here { get; private set; }
        /// <summary>For the checks: whether there is any water round the eye.</summary>
        public bool Any { get { return shown; } }

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        static void Boot()
        {
            if (Application.isBatchMode || Here != null || !Paint.On("banks")) return;
            var go = new GameObject("Waters near"); DontDestroyOnLoad(go); Here = go.AddComponent<WatersNear>();
        }

        void Awake() { map = new Texture2D(N, N, TextureFormat.RGFloat, false, true) { name = "Waters near", wrapMode = TextureWrapMode.Clamp, filterMode = FilterMode.Bilinear }; x = z = float.MaxValue; Shader.SetGlobalVector(AtId, Vector4.zero); }
        void OnDestroy() { if (Here == this) Here = null; Shader.SetGlobalVector(AtId, Vector4.zero); if (map != null) Destroy(map); }

        void Update()
        {
            if (!drawing)
            {
                var cam = Camera.main; if (cam == null) return; var eye = cam.transform.position;
                if (tiles == Waters.Turn && Mathf.Abs(eye.x - x) < Snap && Mathf.Abs(eye.z - z) < Snap) return;
                tiles = Waters.Turn; x = Mathf.Round(eye.x / Snap) * Snap; z = Mathf.Round(eye.z / Snap) * Snap;
                corner = new Vector2(x - N * Waters.Step * 0.5f, z - N * Waters.Step * 0.5f); row = 0; drawing = true;
                Waters.Round(corner, N * Waters.Step, round); // the few tiles under this picture, once
            }
            for (int end = Mathf.Min(N, row + Rows); row < end; row++) for (int i = 0; i < N; i++) { float h = Waters.At(round, corner.x + i * Waters.Step, corner.y + row * Waters.Step); level[row * N + i] = h == float.MinValue ? None : h; }
            if (row < N) return;
            if (row++ < N + 2) { Spread(); return; } // a frame for each, and the picture in the next
            drawing = false; round.Clear(); bool any = false; float lowest = float.MaxValue, highest = float.MinValue; foreach (float h in level) if (h > None) { any = true; if (h < lowest) lowest = h; if (h > highest) highest = h; }
            if (!any && !shown) return; shown = any; if (!any) { Shader.SetGlobalVector(AtId, Vector4.zero); return; }
            for (int k = 0; k < sent.Length; k++) sent[k] = level[k] > None ? new Vector2(level[k], 1f) : Vector2.zero; // so that a blend of known and unknown can be told apart, and the known height had back whole
            map.SetPixelData(sent, 0); map.Apply(false); Shader.SetGlobalTexture(MapId, map); Shader.SetGlobalVector(SpanId, new Vector4(lowest, highest, 0f, 0f)); // for the shallow mist (Air.shader): it lies nowhere else
            Shader.SetGlobalVector(AtId, new Vector4(corner.x - Waters.Step * 0.5f, corner.y - Waters.Step * 0.5f, 1f / (N * Waters.Step), 0f)); // a height stands in the middle of its point of the picture
        }

        /// <summary>A dry point beside water takes the middle of its neighbours' heights.</summary>
        void Spread()
        {
            for (int j = 0; j < N; j++)
                for (int i = 0; i < N; i++)
                {
                    int k = j * N + i; next[k] = level[k]; if (level[k] > None) continue; float sum = 0f; int n = 0;
                    for (int b = Mathf.Max(0, j - 1); b <= Mathf.Min(N - 1, j + 1); b++) for (int a = Mathf.Max(0, i - 1); a <= Mathf.Min(N - 1, i + 1); a++) { float h = level[b * N + a]; if (h > None) { sum += h; n++; } }
                    if (n > 0) next[k] = sum / n;
                }
            var was = level; level = next; next = was;
        }
    }
}
