// Trying the drawing with one thing changed, to find what a scene costs on a given computer:
//
//   AscendantDao.exe -bench wilds -try noao,msaa1 -out <dir>
//
// noao (no contact shade), noink, noair (no mist or sunlit air), msaa1 / msaa2 (edge smoothing), casc1 / casc2 (shadow layers),
// shadowNN (shadow distance in metres), scaleNN (render scale in hundredths), lodNN (detail distance in tenths).
// notrail (no pressed grass behind you).
// nodense (the grass as it was, evenly thick).
// noshade (people, beasts and rock lit evenly, no light along the edge).
// nomarks (no prints, char or circles on the ground).
// Changes only this run: nothing is saved. Also reads the graphics chip's own time for each frame, so the
// table can say which part waits on the chip and which on the processor.
using System.Collections.Generic;
using System.Globalization;
using System.Text;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.Universal;

namespace AscendantDao.Game
{
    public sealed partial class Bench
    {
        static string tried = "";
        readonly Dictionary<string, List<float>> gpuBySection = new Dictionary<string, List<float>>();
        readonly FrameTiming[] timing = new FrameTiming[1];

        static void ApplyTry()
        {
            var arg = Route.Arg("-try");
            if (string.IsNullOrEmpty(arg)) return;
            var urp = GraphicsSettings.currentRenderPipeline as UniversalRenderPipelineAsset;
            if (urp == null) return;
            foreach (var raw in arg.Split(','))
            {
                var t = raw.Trim().ToLowerInvariant();
                int n;
                if (t == "noao" || t == "noink" || t == "noair")
                {
                    foreach (var data in urp.rendererDataList)
                        if (data != null)
                            foreach (var f in data.rendererFeatures)
                                if (f != null && (t == "noao" ? f is ScreenSpaceAmbientOcclusion : f is FullScreenPassRendererFeature && f.name.Contains("Air") == (t == "noair"))) f.SetActive(false);
                }
                else if (t == "notrail") Trail.Off = true;
                else if (t == "nodense") NearGrass.Off = true;
                else if (t == "noshade") { Shade.Off = true; Shade.Apply(); }
                else if (t == "nomarks") Marks.Off = true;
                else if (t.StartsWith("msaa") && int.TryParse(t.Substring(4), out n)) urp.msaaSampleCount = n;
                else if (t.StartsWith("casc") && int.TryParse(t.Substring(4), out n)) urp.shadowCascadeCount = n;
                else if (t.StartsWith("shadow") && int.TryParse(t.Substring(6), out n)) urp.shadowDistance = n;
                else if (t.StartsWith("scale") && int.TryParse(t.Substring(5), out n)) urp.renderScale = n / 100f;
                else if (t.StartsWith("lod") && int.TryParse(t.Substring(3), out n)) QualitySettings.lodBias = n / 10f;
                else { Debug.LogWarning("[Bench] -try: did not understand " + t); continue; }
                tried += (tried.Length > 0 ? ", " : "") + t;
            }
        }

        void ReadGpu()
        {
            FrameTimingManager.CaptureFrameTimings();
            if (FrameTimingManager.GetLatestTimings(1, timing) < 1) return;
            float gpu = (float)timing[0].gpuFrameTime;
            if (gpu <= 0) return;
            List<float> l;
            if (!gpuBySection.TryGetValue(section, out l)) gpuBySection[section] = l = new List<float>();
            l.Add(gpu);
        }

        void WriteTry(StringBuilder sb)
        {
            sb.AppendLine("- Tried: " + (tried.Length > 0 ? tried : "nothing changed"));
            if (gpuBySection.Count == 0) { sb.AppendLine("- The graphics chip's own time: not reported by this computer"); return; }
            sb.AppendLine();
            sb.AppendLine("| Part | The graphics chip's own time |");
            sb.AppendLine("| --- | --- |");
            foreach (var kv in gpuBySection) sb.AppendLine("| " + kv.Key + " | " + Stats(kv.Value) + " |");
        }

        /// <summary>-census: what one view draws, by model: how many, their draws (one a material) and triangles.</summary>
        void Census(string view, Wilds w)
        {
            var eye = Camera.main != null ? Camera.main.transform.position : Vector3.zero;
            var rows = new Dictionary<string, float[]>(); // count, draws, triangles, casting shadows, distance sum
            System.Action<string, float, float, bool, float> add = (key, draws, tris, shadow, dist) =>
            {
                float[] r; if (!rows.TryGetValue(key, out r)) rows[key] = r = new float[5];
                r[0]++; r[1] += draws; r[2] += tris; if (shadow) r[3]++; r[4] += dist;
            };
            var cam = Camera.main;
            float pxPerRad = cam != null ? Screen.height / (cam.fieldOfView * Mathf.Deg2Rad) : 900f;
            var tiny = new Dictionary<string, float[]>(); // what is under 16 px on screen
            var bandDraws = new float[4]; var bandTris = new float[4]; // on screen: under 4 px, 4-16, 16-64, over 64
            foreach (var rd in FindObjectsByType<Renderer>(FindObjectsInactive.Exclude, FindObjectsSortMode.None))
            {
                if (!rd.enabled || !rd.isVisible) continue;
                Mesh m = null;
                var mf = rd.GetComponent<MeshFilter>(); if (mf != null) m = mf.sharedMesh;
                var sk = rd as SkinnedMeshRenderer; if (sk != null) m = sk.sharedMesh;
                float tris = 0; int subs = 1, first = 0;
                var mr = rd as MeshRenderer;
                bool joined = rd.isPartOfStaticBatch && mr != null;
                // A building joined with others into one mesh draws only its own run of that mesh.
                if (m != null) { first = joined ? mr.subMeshStartIndex : 0; subs = joined ? rd.sharedMaterials.Length : m.subMeshCount; for (int i = first; i < first + subs && i < m.subMeshCount; i++) tris += m.GetIndexCount(i) / 3f; }
                string key = (joined || m == null ? rd.gameObject.name.Replace("(Clone)", "").Trim() : m.name) + " [" + (rd.sharedMaterial != null ? rd.sharedMaterial.name : "-") + "]";
                float dist = Vector3.Distance(eye, rd.bounds.center), dr = Mathf.Min(subs, rd.sharedMaterials.Length);
                float px = rd.bounds.size.magnitude / Mathf.Max(1f, dist) * pxPerRad;
                int band = px < 4 ? 0 : px < 16 ? 1 : px < 64 ? 2 : 3; bandDraws[band] += dr; bandTris[band] += tris;
                if (band <= 1) { float[] t; if (!tiny.TryGetValue(key, out t)) tiny[key] = t = new float[5]; t[0]++; t[1] += dr; t[2] += tris; t[4] += dist; }
                add(key, dr, tris, rd.shadowCastingMode != ShadowCastingMode.Off, dist);
            }
            if (w != null)
                for (int k = 0; k < w.kinds.Length; k++)
                {
                    int n = w.DrawnOf(k); if (n == 0) continue;
                    float tris = 0, draws = 0;
                    foreach (var pc in w.kinds[k].pieces) { draws += pc.mats.Length; for (int i = 0; i < pc.mesh.subMeshCount; i++) tris += pc.mesh.GetIndexCount(i) / 3f; }
                    var key = "wild " + w.kinds[k].name + " (one batch a part)";
                    float[] r; if (!rows.TryGetValue(key, out r)) rows[key] = r = new float[5];
                    r[0] += n; r[1] += draws; r[2] += tris * n;
                }
            var list = new List<KeyValuePair<string, float[]>>(rows);
            list.Sort((a, b) => b.Value[2].CompareTo(a.Value[2]));
            float allT = 0, allD = 0; foreach (var kv in list) { allT += kv.Value[2]; allD += kv.Value[1]; }
            var sb = new StringBuilder();
            sb.AppendLine("== " + view + ": " + list.Count + " kinds, " + allD.ToString("N0") + " draws, " + allT.ToString("N0") + " triangles (main view; shadows draw some again)");
            sb.AppendLine(string.Format(CultureInfo.InvariantCulture, "by size on screen: under 4 px {0:N0} draws {1:N0} tris; 4-16 px {2:N0} / {3:N0}; 16-64 px {4:N0} / {5:N0}; over 64 px {6:N0} / {7:N0}",
                bandDraws[0], bandTris[0], bandDraws[1], bandTris[1], bandDraws[2], bandTris[2], bandDraws[3], bandTris[3]));
            var small = new List<KeyValuePair<string, float[]>>(tiny);
            small.Sort((a, b) => b.Value[1].CompareTo(a.Value[1]));
            sb.AppendLine("under 16 px, by draws:");
            for (int i = 0; i < small.Count && i < 30; i++) Line(sb, small[i]);
            sb.AppendLine("by triangles:");
            for (int i = 0; i < list.Count && i < 25; i++) Line(sb, list[i]);
            list.Sort((a, b) => b.Value[1].CompareTo(a.Value[1]));
            sb.AppendLine("by draws:");
            for (int i = 0; i < list.Count && i < 25; i++) Line(sb, list[i]);
            System.IO.File.AppendAllText(System.IO.Path.Combine(outDir, "census.txt"), sb.ToString());
        }

        static void Line(StringBuilder sb, KeyValuePair<string, float[]> kv)
        {
            var r = kv.Value;
            sb.AppendLine(string.Format(CultureInfo.InvariantCulture, "  {0,6:N0} tris {1,5:N0} draws {2,4} x  shadow {3,4}  {4,5:0} m  {5}", r[2], r[1], r[0], r[3], r[0] > 0 ? r[4] / r[0] : 0, kv.Key));
        }
    }
}
