// The horizon's part of the bench: from high and low places near each edge of the square and from the sect's summit,
// looking out, with two pictures from each; then from the air.
using System.Collections;
using Unity.Profiling;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class Bench
    {
        IEnumerator HorizonRun()
        {
            var draws = ProfilerRecorder.StartNew(ProfilerCategory.Render, "Draw Calls Count"); var tris = ProfilerRecorder.StartNew(ProfilerCategory.Render, "Triangles Count");
            var st = FindAnyObjectByType<TileStreamer>();
            // Unity x = -east, z = -north. A yaw of 180 looks north, 270 east, 0 south, 90 west.
            var names = new[] { "summit", "terrace", "north", "hilltop" };
            var at = new[] { new Vector3(-926, 0, -1201), new Vector3(-880, 0, -1130), new Vector3(-150, 0, -1440), new Vector3(227, 0, -524) };
            var yaw = new[] { 180f, 270f, 180f, 180f };
            System.Action<string> note = n => Note("horizon, " + n + ": " + draws.LastValue + " draw calls, " + tris.LastValue.ToString("N0") + " triangles");
            for (int k = 0; k < at.Length; k++)
            {
                section = "horizon: arriving"; yield return Land(at[k]); yield return new WaitForSeconds(1f);
                section = "horizon: " + names[k]; rig.follow.pitch = 2;
                rig.follow.yaw = yaw[k]; yield return new WaitForSeconds(1f); yield return Shot("fh-far-" + names[k]); note(names[k]);
                rig.follow.yaw = yaw[k] + 75f; yield return new WaitForSeconds(1f); yield return Shot("fh-far-" + names[k] + "-2");
            }
            // From the air, 90 m up at the square's middle and at its north, all round.
            section = "horizon: in the air"; rig.walker.enabled = false; var body = rig.walker.GetComponent<CharacterController>(); body.enabled = false; rig.follow.pitch = 8;
            for (int k = 0; k < 8; k++)
            {
                var p = k < 4 ? new Vector3(0, 0, 0) : new Vector3(0, 0, -1300); p.y = st.CoarseHeight(p.x, p.z) + 90f;
                rig.follow.yaw = k * 90f; rig.walker.transform.SetPositionAndRotation(p, Quaternion.Euler(0, k * 90f, 0)); yield return new WaitForSeconds(k % 4 == 0 ? 3f : 1f);
                yield return Shot("fh-far-air-" + k); note("air " + k);
            }
            // The sect's peaks, from the air and close to their cliffs.
            section = "horizon: the sect's peaks"; rig.follow.pitch = 5;
            var by = new[] { new Vector3(-926, 190, -850), new Vector3(-600, 200, -1180), new Vector3(-860, 170, -1060), new Vector3(-1130, 190, -1330) }; var look = new[] { 180f, 270f, 200f, 60f };
            for (int k = 0; k < by.Length; k++)
            {
                rig.follow.yaw = look[k]; rig.walker.transform.SetPositionAndRotation(by[k], Quaternion.Euler(0, look[k], 0)); yield return new WaitForSeconds(k == 0 ? 4f : 2f);
                yield return Shot("fh-far-peak-" + k); note("peak " + k);
            }
            body.enabled = true; rig.walker.enabled = true; draws.Dispose(); tris.Dispose();
        }
    }
}
