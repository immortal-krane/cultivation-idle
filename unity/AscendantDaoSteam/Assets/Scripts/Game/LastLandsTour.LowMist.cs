// The shallow mist on the water (Shaders/Air.shader; -only lowmist): on a misty morning in the marsh and at a clear sunrise over a river it lies there, by noon it is gone. The same picture with
// and without it, a second later to see it drift, and what it costs. With -nolowmist it must say FAIL.
using System.Collections;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void LowMistPart() { More["lowmist"] = t => t.LowMistRun(); }

        IEnumerator LowMistRun()
        {
            float wasHour = k.clock.hour;
            foreach (var one in new[] { ("marsh", "blackwindMarsh", "mist", 6f, EN(-1562f, 0f, -3760f), 180f), ("river", "azureFoothills", "clear", 5.6f, Vector3.zero, 0f) })
            {
                string at = "lowmist: " + one.Item1; Weather.Here.Hold(one.Item3); k.clock.hour = one.Item4; var gate = System.Array.Find(k.places, q => q.region == one.Item2 && !q.underground); if (gate == null) { Say(false, at + ": no place in " + one.Item2); continue; } yield return Put(gate.at, gate.facing); var p = one.Item5; float yaw = one.Item6;
                if (p == Vector3.zero) { yield return Until(() => Land.Of(one.Item2) != null && Land.Of(one.Item2).sites != null, 30f); var s = Land.Of(one.Item2)?.sites?.Find("seatRiver"); if (s == null) { Say(false, at + ": no seat by the river"); continue; } p = s.stand; yaw = s.yaw; }
                else p.y = w.world.CoarseHeight(p.x, p.z) + 1f;
                yield return Put(p, yaw); p = w.transform.position; yield return new WaitForSeconds(14f); // the weather comes slowly
                var near = WatersNear.Here; bool water = near != null && near.Any; float low = DayLight.Low; Say(water && low > 0.3f, at + ": " + low.ToString("0.00") + " of it lies at " + k.clock.hour.ToString("0.0") + (water ? "" : ", and no water is known round the eye"));
                var fwd = Quaternion.Euler(0f, yaw, 0f) * Vector3.forward; var eye = p + Vector3.up * 2.4f; var to = eye + fwd * 30f + Vector3.down * 2f; yield return From(eye, to, "lowmist-" + one.Item1 + "-0"); yield return From(eye, to, "lowmist-" + one.Item1 + "-1");
                DayLight.noLow = true; k.clock.hour += 0.02f; yield return new WaitForSeconds(0.5f); yield return From(eye, to, "lowmist-" + one.Item1 + "-without"); DayLight.noLow = false; k.clock.hour -= 0.02f; yield return new WaitForSeconds(0.5f);
                if (one.Item1 == "marsh") yield return Cost("lowmist", off => { DayLight.noLow = off; k.clock.hour += off ? 0.02f : -0.02f; }, eye, to);
                Weather.Here.Hold("clear"); k.clock.hour = 12f; yield return new WaitForSeconds(14f); Say(DayLight.Low < 0.02f, at + ": at a clear noon " + DayLight.Low.ToString("0.00") + " of it is left");
            }
            k.clock.hour = wasHour;
        }
    }
}
