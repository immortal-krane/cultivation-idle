// An art pressed with nothing near (Hunts.cs, Alone): one that needs somebody says so at once and they do not move for it; one that mends or strengthens is
// done. With -artsatnothing it must say FAIL.
using System.Collections;
using System.Linq;
using UnityEngine;
using UnityEngine.InputSystem;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void AtNothingPart() { More["atnothing"] = t => t.AtNothingRun(); }

        IEnumerator AtNothingRun()
        {
            var h = Hunts.Here; var gate = System.Array.Find(k.places, q => q.region == "azureFoothills"); if (h == null || gate == null) { Say(false, "atnothing: no hunts here"); yield break; } k.clock.hour = 11f; yield return Put(gate.at, gate.facing); yield return Until(() => Land.Of("azureFoothills") != null, 60f); yield return new WaitForSeconds(1f);
            var s = Land.Of("azureFoothills").sites.sites.FirstOrDefault(x => x.kind == "hunt"); if (s == null) { Say(false, "atnothing: no ground"); yield break; } yield return Put(s.stand, s.yaw); yield return Until(() => h.Herd != null, 40f); if (h.Herd == null) { Say(false, "atnothing: nothing woke at " + s.name); yield break; }
            // Out to the edge, a step at a time, until none is within twelve metres.
            var by = s.stand - s.at; by.y = 0f; by = by.sqrMagnitude > 1f ? by.normalized : Vector3.forward; for (float off = s.room; off < s.room + 24f && h.Herd != null && h.Herd.Nearest(w.transform.position, 12f) != null; off += 6f) { yield return Put(s.at + by * off, Beings.Yaw(by)); yield return new WaitForSeconds(0.5f); }
            if (h.Herd == null || h.Herd.Nearest(w.transform.position, 12f) != null) { said.Add("LOOK atnothing: no place at " + s.name + " with nothing near"); yield break; } if (!w.Drawn) yield return HuntsTour.Tap(Key.Q, 1.6f);
            var arts = k.Engine.View?["hunt"]?["arts"]; if (arts == null || !arts.Items.Any()) { said.Add("LOOK atnothing: this cultivator has no art on the belt"); yield break; }
            int was = h.Alones; bool moved = false, ready = false; yield return Until(() => !w.figure.Busy, 4f); StartCoroutine(HuntsTour.Tap(Key.Digit1, 0.2f)); float end = Time.realtimeSinceStartup + 1.2f; while (Time.realtimeSinceStartup < end) { yield return null; if (w.figure.TargetClip == "Cast") moved = true; }
            arts = k.Engine.View?["hunt"]?["arts"]; if (arts != null) ready = !arts.Items.Any(a => Hunts.F(a, "slot") == 0f && Hunts.F(a, "wait") > 0f); Say(h.Alones == was + 1 && moved != ready, "atnothing: the art was asked for " + (h.Alones - was) + " times, " + (ready ? "needs somebody and was not spent" : "mends or strengthens and was done") + ", and they " + (moved ? "moved" : "did not move") + " for it"); yield return Shot("atnothing");
        }
    }
}
