// What qi looks like on four grounds (QiSigns.cs, Shaders/Qi.shader; -only qishapes -shots): embers by hot rock, flakes on the snow, threads over the Battlefield, rings by the river; by day and
// at dusk, near enough to judge. It says that each ground was known and has a shape of its own. With -samemotes or -lavaonly it must say FAIL.
using System.Collections;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void QiShapesPart() { More["qishapes"] = t => t.QiShapesRun(); }

        IEnumerator QiShapesRun()
        {
            var qi = w.GetComponent<QiSigns>(); if (qi == null) { Say(false, "qishapes: no signs in this world"); yield break; } Weather.Here.Hold("clear"); var seen = new System.Collections.Generic.HashSet<int>();
            foreach (var one in new[] { ("emberWastes", "fire", 1), ("frostpeak", "snow", 2), ("fallenBattlefield", "spirits", 3), ("azureFoothills", "water", 4) })
            {
                k.clock.hour = 10f; var gate = System.Array.Find(k.places, q => q.region == one.Item1 && !q.underground); if (gate == null) continue; yield return Put(gate.at, gate.facing); yield return Until(() => Land.Of(one.Item1) != null && Land.Of(one.Item1).sites != null, 30f); var sites = Land.Of(one.Item1)?.sites; bool found = false; if (sites == null) { Say(false, "qishapes: no places in " + one.Item1); continue; }
                foreach (var s in sites.sites)
                {
                    if (!s.id.StartsWith("seat")) continue; yield return Put(s.stand, s.yaw); if (QiSigns.Ground(w.transform.position) != one.Item2) continue; found = true; qi.Always = true; yield return Until(() => qi.Showing > 0.28f, 12f);
                    Say(qi.Shown == one.Item3, "qishapes: at " + one.Item1 + "/" + s.id + ", ground \"" + one.Item2 + "\", they are shape " + qi.Shown); seen.Add(qi.Shown); var p = w.transform.position; var fwd = Quaternion.Euler(0f, s.yaw + 25f, 0f) * Vector3.forward;
                    foreach (float h in new[] { 10f, 19.5f }) { k.clock.hour = h; yield return From(p + fwd * 3.4f + Vector3.up * 1.5f, p + Vector3.up * 0.8f, "qishapes-" + one.Item2 + "-" + h.ToString("0")); }
                    k.rig.follow.yaw = s.yaw; yield return new WaitForSeconds(1f); yield return Shot("qishapes-" + one.Item2 + "-played"); qi.Always = false; yield return Until(() => qi.Showing <= 0f, 6f); break;
                }
                if (!found) Say(false, "qishapes: no seat in " + one.Item1 + " stands on \"" + one.Item2 + "\"");
            }
            Say(qi.Calm == Settings.CalmCamera, "qishapes: the calm setting is " + (Settings.CalmCamera ? "on" : "off") + ", and they are " + (qi.Calm ? "still" : "lively"));
            qi.Always = false; Say(seen.Count >= 4 && !seen.Contains(0), "qishapes: " + seen.Count + " grounds, each with a sign of its own");
        }
    }
}
