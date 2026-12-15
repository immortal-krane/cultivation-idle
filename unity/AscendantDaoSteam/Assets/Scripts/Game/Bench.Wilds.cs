// The wild land's part of the bench: a run through the woods, the spire forest, bamboo, and along the river and the
// lake, with a full turn and two pictures in each.
using System.Collections;
using Unity.Profiling;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class Bench
    {
        IEnumerator WildsRun()
        {
            var w = FindAnyObjectByType<Wilds>(); if (w == null || w.views == null) yield break;
            Note("the wild land holds " + w.Count.ToString("N0") + " plants and stones");
            var draws = ProfilerRecorder.StartNew(ProfilerCategory.Render, "Draw Calls Count"); var tris = ProfilerRecorder.StartNew(ProfilerCategory.Render, "Triangles Count");
            section = "wild: parade"; rig.follow.pitch = 8; yield return new WaitForSeconds(1f);
            for (int k = 0; k < w.kinds.Length; k++) { Debug.Log("[Bench] model " + w.kinds[k].name); w.Show = k; yield return new WaitForSeconds(0.6f); if (k % 4 == 0) yield return Shot("fh-model-" + k); }
            w.Show = -1;
            foreach (var v in w.views)
            {
                section = "wild: arriving"; yield return Land(v.at); yield return new WaitForSeconds(1f);
                section = "wild: " + v.name; rig.follow.pitch = 8; rig.follow.yaw = v.yaw; yield return new WaitForSeconds(0.7f); yield return Shot("fh-wild-" + v.name);
                if (Route.Flag("-census")) Census(v.name, w);
                long most = 0, mostTris = 0; int real = 0;
                System.Action look = () => { if (draws.Valid) most = System.Math.Max(most, draws.LastValue); if (tris.Valid) mostTris = System.Math.Max(mostTris, tris.LastValue); real = Mathf.Max(real, w.Drawn); };
                for (float t = 0; t < 4f; t += Time.deltaTime) { rig.follow.yaw = v.yaw + t * 90f; look(); yield return null; }
                var from = rig.walker.transform.position; var dir = Quaternion.Euler(0, v.yaw, 0) * Vector3.forward; float until = Time.time + 5f;
                while (Time.time < until) { rig.walker.steerTo = rig.walker.transform.position + dir * 10f; rig.walker.steerRun = true; look(); yield return null; }
                rig.walker.steerTo = null; yield return Shot("fh-wild-" + v.name + "-2");
                Note(v.name + ": ran " + Flat(rig.walker.transform.position - from).ToString("0") + " m; at most " + most + " draw calls, " + mostTris.ToString("N0") + " triangles, " + real + " real models");
            }
            draws.Dispose(); tris.Dispose();
        }
    }
}
