// Leaves in still air and in a gale (Shaders/Stir.hlsl; -only gale -shots): eight pictures of each, a quarter of a second apart, from one place, among pines and leafy trees and by a willow. It says only
// that the wind was as asked; whether the gale is seen to be one, and no leaf leaves its bough, is for whoever judges them. The same with -tightleaves shows how it was.
using System.Collections;
using System.IO;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void GalePart() { More["gale"] = t => t.GaleRun(); }

        IEnumerator GaleRun()
        {
            Weather.Here.Hold("clear"); k.clock.hour = 10f; bool wide = Shader.GetGlobalFloat("_TightLeaves") < 0.5f; Say(wide, "gale: leaves swing wider in a gale" + (wide ? "" : ": NOT, they were asked to stay as they were"));
            foreach (var spot in new[] { ("azureFoothills", "seatKnoll", 8f), ("blackwindMarsh", "hangingWillow", 14f) })
            {
                var gate = System.Array.Find(k.places, q => q.region == spot.Item1 && !q.underground); if (gate == null) continue; yield return Put(gate.at, gate.facing); yield return Until(() => Land.Of(spot.Item1) != null && Land.Of(spot.Item1).sites != null, 30f);
                var s = Land.Of(spot.Item1)?.sites?.Find(spot.Item2); if (s == null) { said.Add("LOOK gale: no " + spot.Item2 + " in " + spot.Item1); continue; } yield return Put(s.stand, s.yaw); var follow = k.rig.follow; var p = w.transform.position; var fwd = Quaternion.Euler(0f, s.yaw, 0f) * Vector3.forward;
                var eye = Clear(p - fwd * 2f + Vector3.up * 2.2f, p + fwd * spot.Item3 + Vector3.up * 3.5f, "gale"); follow.enabled = false; follow.transform.SetPositionAndRotation(eye, Quaternion.LookRotation(p + fwd * spot.Item3 + Vector3.up * 3.5f - eye));
                foreach (float wind in new[] { 0f, 1f })
                {
                    Breeze.Held = wind; yield return new WaitForSeconds(9f); float now = Shader.GetGlobalVector("_Breeze").z; Say(Mathf.Abs(now - (wind > 0.5f ? 0.9f : 0.16f)) < 0.05f, "gale: " + spot.Item2 + ", the wind stands at " + now.ToString("0.00")); if (!shots) continue;
                    for (int i = 0; i < 8; i++) { ScreenCapture.CaptureScreenshot(Path.Combine(dir, "lastlands-gale-" + spot.Item2 + (wind > 0.5f ? "-gale-" : "-still-") + i + ".png")); yield return new WaitForSeconds(0.25f); }
                }
                Breeze.Held = -1f; follow.enabled = true;
            }
        }
    }
}
