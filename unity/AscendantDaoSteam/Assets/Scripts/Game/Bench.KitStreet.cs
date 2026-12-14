// The building kits' test street, measured (Assets/Editor/KitStreet.cs builds it):
//
//   AscendantDao.exe -bench kitstreet -out <dir>
//     The camera walks the street at eye height, rides it at a mounted rider's height, then flies over
//     it at 40 m and circles it at 120 m, with the frame times, draw calls and triangles.
using System.Collections;
using Unity.Profiling;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class Bench
    {
        IEnumerator KitStreetRun()
        {
            // The player opens on the Foothills, whose streamer may have loaded tiles over this street (it
            // stands where Cloudrest's plaza is): stop it and unload them before measuring.
            foreach (var st in FindObjectsByType<TileStreamer>(FindObjectsSortMode.None)) Destroy(st.gameObject);
            yield return new WaitForSeconds(2f); // a tile already on its way in finishes loading first
            for (int i = UnityEngine.SceneManagement.SceneManager.sceneCount - 1; i >= 0; i--)
            {
                var sc = UnityEngine.SceneManagement.SceneManager.GetSceneAt(i);
                if (sc.name != "KitStreet" && sc.isLoaded) yield return UnityEngine.SceneManagement.SceneManager.UnloadSceneAsync(sc);
            }
            Note("scenes loaded: " + UnityEngine.SceneManagement.SceneManager.sceneCount);
            var cam = Camera.main;
            if (cam == null) { Note("FAILED: no camera in the kit street"); yield break; }
            var draws = ProfilerRecorder.StartNew(ProfilerCategory.Render, "Draw Calls Count");
            var tris = ProfilerRecorder.StartNew(ProfilerCategory.Render, "Triangles Count");
            var batches = ProfilerRecorder.StartNew(ProfilerCategory.Render, "Batches Count");
            long mostDraws = 0, mostTris = 0, mostBatches = 0;

            IEnumerator Pass(string name, float y, float speed, float pitch, int shot)
            {
                section = name;
                float x = -10;
                bool shotTaken = false;
                while (x < 230)
                {
                    x += speed * Time.deltaTime;
                    cam.transform.SetPositionAndRotation(new Vector3(x, y, 0), Quaternion.Euler(pitch, 90, 0));
                    if (draws.Valid) mostDraws = System.Math.Max(mostDraws, draws.LastValue);
                    if (tris.Valid) mostTris = System.Math.Max(mostTris, tris.LastValue);
                    if (batches.Valid) mostBatches = System.Math.Max(mostBatches, batches.LastValue);
                    if (!shotTaken && x > 60) { shotTaken = true; yield return Shot("ks-0" + shot + "-" + name.Replace(' ', '-')); }
                    yield return null;
                }
            }

            yield return new WaitForSeconds(1f);
            yield return Pass("walking", 1.7f, 4f, 3f, 1);
            yield return Pass("riding", 2.8f, 10f, 4f, 2);
            yield return Pass("flying at 40 m", 40f, 25f, 30f, 3);
            section = "circling at 120 m";
            for (float a = 0; a < 360; a += 40f * Time.deltaTime)
            {
                var c = new Vector3(110, 0, 0);
                var p = c + Quaternion.Euler(0, a, 0) * new Vector3(0, 120, -180);
                cam.transform.position = p;
                cam.transform.LookAt(c);
                if (draws.Valid) mostDraws = System.Math.Max(mostDraws, draws.LastValue);
                if (tris.Valid) mostTris = System.Math.Max(mostTris, tris.LastValue);
                if (batches.Valid) mostBatches = System.Math.Max(mostBatches, batches.LastValue);
                yield return null;
            }
            yield return Shot("ks-04-circling");
            Note("draw calls at most: " + (draws.Valid ? mostDraws.ToString() : "not counted") + "; batches at most: " + (batches.Valid ? mostBatches.ToString() : "not counted")
                 + "; triangles at most: " + (tris.Valid ? mostTris.ToString("N0") : "not counted"));
        }
    }
}
