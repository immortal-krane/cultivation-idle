// One boat ridden from shore to shore (-only ferryride -shots): the boat lies there, is seen to leave with them aboard, and they stand on the
// other landing. Then the same way back, with the use key pressed at once, as one who has seen it before. Pictures a second apart as it leaves.
using System.Collections;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void FerryRidePart() { More["ferryride"] = t => t.FerryRideRun(); }

        IEnumerator FerryRideRun()
        {
            Weather.Here.Hold("clear"); k.clock.hour = 10f; var near = System.Array.Find(k.places, q => q.region == "leviathanCoast" && !q.underground); if (near == null) { Say(false, "ferryride: no place on the Coast"); yield break; }
            yield return Put(near.at, near.facing); var pier = EN(9116f, 1f, -745f); yield return Put(pier, 20f); yield return Until(() => Ferry.All.Count > 0, 30f); Ferry one = null; foreach (var f in Ferry.All) if (one == null || (f.transform.position - pier).sqrMagnitude < (one.transform.position - pier).sqrMagnitude) one = f;
            if (one == null) { Say(false, "ferryride: no landing near the Isles' pier on the Coast"); yield break; }
            for (int way = 0; way < 2; way++)
            {
                string from = one.id, there = one.to, what = way == 0 ? "out" : "back"; Vector3 start = one.transform.position; yield return Put(start + Vector3.up * 0.1f, one.transform.eulerAngles.y + 180f); yield return Until(() => Ferry.Near != null, 12f);
                if (Ferry.Near == null) { Say(false, "ferryride " + what + ": nothing to sail from at the landing " + from); yield break; }
                yield return Until(() => GameObject.Find("Ferry boat") != null, 25f); bool lies = GameObject.Find("Ferry boat") != null; yield return Shot("ferryride-" + what + "-lies"); float began = Time.realtimeSinceStartup, moved = 0f; Ferry.Board(); int n = 0; float next = 0.6f;
                while (Ferry.Sailing && Time.realtimeSinceStartup - began < 120f)
                {
                    var d = w.transform.position - start; d.y = 0f; if (d.magnitude < 60f) moved = Mathf.Max(moved, d.magnitude);
                    if (way == 0 && shots && n < 4 && Time.realtimeSinceStartup - began > next) { ScreenCapture.CaptureScreenshot(System.IO.Path.Combine(dir, "lastlands-ferryride-leaves-" + n++ + ".png")); next += 0.9f; }
                    yield return null;
                }
                float took = Time.realtimeSinceStartup - began; yield return Until(() => !k.rig.Holding && w.enabled && !w.frozen, 60f); yield return new WaitForSeconds(1.5f); one = Ferry.All.Find(f => f.id == there); float off = one == null ? 999f : Vector3.Distance(one.transform.position, w.transform.position);
                Say(lies && moved > 5f, "ferryride " + what + ": a boat lay at " + from + (lies ? "" : ": NOT") + " and carried them " + moved.ToString("0.0") + " m before the picture faded"); Say(off < 4f, "ferryride " + what + ": they stand at " + there + ", " + off.ToString("0.0") + " m from its landing, after " + took.ToString("0") + " s"); yield return Shot("ferryride-" + what + "-arrives");
                if (one == null || off >= 4f) yield break;
            }
        }
    }
}
