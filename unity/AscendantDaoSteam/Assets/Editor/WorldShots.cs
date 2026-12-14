// Pictures of the built Foothills from named places, for looking over a change in the editor without
// playing: opens the tiles round each place, takes the picture with the game camera's own look, and lays
// them out on one sheet. Nothing is saved to the scenes.
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using AscendantDao.Game;
using UnityEditor.SceneManagement;
using UnityEngine;
using UnityEngine.Rendering.Universal;
using UnityEngine.SceneManagement;

namespace AscendantDao.EditorTools
{
    public static class WorldShots
    {
        const string Main = "Assets/World/Built/Foothills/Foothills.unity";

        /// <summary>
        /// Each shot is "name:east,north,height,yaw,pitch[,fov]" (metres from the plaza, height over the ground,
        /// yaw 0 north and 90 east), split by semicolons. They go to unity/out/`folder` as one sheet, two across.
        /// </summary>
        public static string Take(string shots, string folder, string sheet, float around = 260f, int w = 960, int h = 540)
        {
            if (SceneManager.GetActiveScene().path != Main) EditorSceneManager.OpenScene(Main);
            var st = Object.FindAnyObjectByType<TileStreamer>(); var cam0 = Camera.main; var log = "";
            var go = new GameObject("World shots"); var cam = go.AddComponent<Camera>(); cam.CopyFrom(cam0); cam.enabled = false; cam.farClipPlane = 3000;
            var look = cam0.GetComponent<UniversalAdditionalCameraData>(); var mine = cam.GetUniversalAdditionalCameraData();
            if (look != null) { mine.renderPostProcessing = look.renderPostProcessing; mine.antialiasing = look.antialiasing; }
            var rt = new RenderTexture(w, h, 24, RenderTextureFormat.ARGB32, RenderTextureReadWrite.sRGB) { antiAliasing = 4 }; cam.targetTexture = rt;
            var list = new List<string>(); foreach (var s in shots.Split(';')) if (s.Trim().Length > 0) list.Add(s.Trim());
            int rows = (list.Count + 1) / 2; var page = new Texture2D(list.Count > 1 ? w * 2 : w, h * rows, TextureFormat.RGB24, false);
            for (int i = 0; i < list.Count; i++)
            {
                var part = list[i].Split(':'); var q = part[1].Split(','); var v = new float[6]; v[5] = 60f;
                for (int k = 0; k < q.Length; k++) v[k] = float.Parse(q[k], CultureInfo.InvariantCulture);
                var p = new Vector3(-v[0], 0, -v[1]);
                foreach (var t in st.tiles)
                {
                    float x0 = t.a * st.size, z0 = t.b * st.size;
                    float dx = Mathf.Max(0, Mathf.Max(x0 - p.x, p.x - x0 - st.size)), dz = Mathf.Max(0, Mathf.Max(z0 - p.z, p.z - z0 - st.size));
                    bool want = dx * dx + dz * dz < around * around; var s = SceneManager.GetSceneByPath(t.scene);
                    if (want && !s.isLoaded) EditorSceneManager.OpenScene(t.scene, OpenSceneMode.Additive);
                    else if (!want && s.isLoaded) EditorSceneManager.CloseScene(s, true);
                    if (t.far != null) t.far.enabled = !want;
                }
                Physics.SyncTransforms();
                float ground = st.CoarseHeight(p.x, p.z);
                foreach (var hit in Physics.RaycastAll(new Vector3(p.x, 900, p.z), Vector3.down, 2000)) if (hit.collider is TerrainCollider) ground = hit.point.y;
                go.transform.SetPositionAndRotation(new Vector3(p.x, ground + v[2], p.z), Quaternion.Euler(v[4], v[3] + 180f, 0)); cam.fieldOfView = v[5];
                cam.Render(); cam.Render(); // the second has its shadows and far pieces settled
                RenderTexture.active = rt; int cx = i % 2 * w, cy = (rows - 1 - i / 2) * h;
                page.ReadPixels(new Rect(0, 0, w, h), cx, cy); RenderTexture.active = null;
                log += (i + 1) + " " + part[0] + " (ground " + ground.ToString("0") + "); ";
            }
            page.Apply(); var dir = Path.GetFullPath("../out/" + folder); Directory.CreateDirectory(dir);
            File.WriteAllBytes(Path.Combine(dir, sheet + ".jpg"), page.EncodeToJPG(85));
            cam.targetTexture = null; Object.DestroyImmediate(rt); Object.DestroyImmediate(page); Object.DestroyImmediate(go);
            return log;
        }
    }
}
