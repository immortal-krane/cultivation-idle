// The glass crater in the Ember Wastes (-only glassmark): beside the mark in the glass nothing starts, standing on it the glimpse does, by day and by night.
using System.Collections;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void GlassMarkPart() { More["glassmark"] = t => t.GlassMarkRun(); }

        IEnumerator GlassMarkRun()
        {
            var spot = k.Spot("emberWastes", "hpGlassField"); if (spot == null || Wonders.Here == null || Wonders.WakeAll) { said.Add("LOOK glassmark: " + (spot == null ? "the glass crater is not in this build" : Wonders.Here == null ? "no wonders run" : "with -wonders the glimpse comes by itself") + ", so nothing was tried"); yield break; }
            var was = w.transform.position; float wasYaw = k.rig.follow.yaw; Weather.Here.Hold("clear"); yield return Put(spot.at, spot.facing);
            Vector3 mark = Vector3.zero, before = Vector3.zero; bool due = false; yield return Until(() => Wonders.Here.Glass(out mark, out before, out due) >= 0, 60f);
            if (Wonders.Here.Glass(out mark, out before, out due) < 0) Say(false, "glassmark: at the crater its glass never woke");
            else
            {
                // Beside it: well off the mark, and off the stand before it, on ground about as high.
                var side = Vector3.zero; bool found = false; int solid = FollowCamera.Solid & ~(1 << 2);
                for (int i = 0; i < 24 && !found; i++)
                {
                    var p = mark + Quaternion.Euler(0f, i * 30f, 0f) * Vector3.forward * (i < 12 ? 4.5f : 7f); RaycastHit hit;
                    if (!Physics.Raycast(p + Vector3.up * 3f, Vector3.down, out hit, 6f, solid, QueryTriggerInteraction.Ignore) || Mathf.Abs(hit.point.y - mark.y) > 1.5f || Low(hit.point - mark).magnitude < 3f || Low(hit.point - before).magnitude < 4.2f) continue;
                    side = hit.point; found = true;
                }
                if (!found) said.Add("LOOK glassmark: no ground beside the mark and clear of the stand, so nothing was tried");
                foreach (float hour in new[] { 12f, 23f })
                {
                    if (!found) break; string when = hour < 18f ? "by day" : "by night"; k.clock.hour = hour; w.Teleport(side + Vector3.up * 0.1f, spot.facing);
                    // A glimpse just seen is let finish, and its rest of up to forty seconds pass.
                    int stage = -1; yield return Until(() => { stage = Wonders.Here.Glass(out mark, out before, out due); return stage == 0 && due; }, 60f);
                    if (stage != 0 || !due) { said.Add("LOOK glassmark " + when + ": the glass was not ready in a minute, so nothing was tried"); continue; }
                    yield return new WaitForSeconds(5f); stage = Wonders.Here.Glass(out mark, out before, out due); float off = Low(w.transform.position - mark).magnitude, offStand = Low(w.transform.position - before).magnitude;
                    if (off < 2f || offStand < 3.5f) { said.Add("LOOK glassmark " + when + ": they did not stay beside the mark (" + off.ToString("0.0") + " m from it)"); continue; }
                    Say(stage == 0, "glassmark " + when + ": standing " + off.ToString("0.0") + " m beside the mark, " + (stage == 0 ? "nothing starts" : "the glimpse starts all the same"));
                    if (stage != 0) continue;
                    w.Teleport(mark + Vector3.up * 0.1f, spot.facing); yield return Until(() => Wonders.Here.Glass(out mark, out before, out due) > 0, 4f); stage = Wonders.Here.Glass(out mark, out before, out due); off = Low(w.transform.position - mark).magnitude;
                    if (off > 1.6f) said.Add("LOOK glassmark " + when + ": they could not stand on the mark (" + off.ToString("0.0") + " m from it)");
                    else Say(stage > 0, "glassmark " + when + ": standing on the mark, " + (stage > 0 ? "the glimpse starts" : "nothing starts in four seconds") + " (the mark is " + Low(mark - before).magnitude.ToString("0.0") + " m from the stand before it, which answers within 3.2 m)");
                    if (stage > 0) { yield return new WaitForSeconds(1.6f); yield return Shot("glassmark-" + (hour < 18f ? "day" : "night")); }
                }
            }
            yield return Put(was, wasYaw); k.rig.follow.yaw = wasYaw;
        }
    }
}
