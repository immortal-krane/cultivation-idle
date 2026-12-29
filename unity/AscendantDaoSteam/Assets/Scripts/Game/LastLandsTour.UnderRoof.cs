// From the foot of its steps up under Frostpeak's pavilion by the icefall, at a run (-only underroof): the camera comes in under the roof, and goes out again.
using System.Collections;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void UnderRoofPart() { More["underroof"] = t => t.UnderRoofRun(); }

        IEnumerator UnderRoofRun()
        {
            var follow = k.rig.follow; var was = w.transform.position; float wasYaw = follow.yaw, wasFar = follow.distance; Weather.Here.Hold("clear"); k.clock.hour = 10f;
            // The pavilion looks to 292 degrees and its steps are on that side: the run begins below them.
            var foot = EN(4265.5f, 0f, 2893.3f); float yaw = 292f; var ahead = Quaternion.Euler(0f, yaw, 0f) * Vector3.forward; int solid = FollowCamera.Solid & ~(1 << 2);
            foot.y = w.world.CoarseHeight(foot.x, foot.z) + 1f; yield return Put(foot, yaw);
            RaycastHit hit; if (Physics.Raycast(foot + Vector3.up * 30f, Vector3.down, out hit, 60f, solid, QueryTriggerInteraction.Ignore)) { foot = hit.point; w.Teleport(foot + Vector3.up * 0.05f, yaw); }
            follow.yaw = yaw; follow.distance = 6f; yield return new WaitForSeconds(1.5f);
            var off = w.transform.position - foot; off.y = 0f;
            float roof = -1f; for (float d = 1f; d <= 14f && roof < 0f; d += 0.5f) if (Physics.Raycast(foot + ahead * d + Vector3.up * 15f, Vector3.down, out hit, 20f, solid, QueryTriggerInteraction.Ignore) && hit.point.y > foot.y + 2.5f) roof = d;
            if (off.magnitude > 2f || roof < 0f || follow.indoors) said.Add("LOOK underroof: " + (off.magnitude > 2f ? "could not stand at the foot of the steps, " + off.magnitude.ToString("0") + " m off" : roof < 0f ? "no roof found within 14 m ahead of the foot of the steps" : "under a roof already at the foot of the steps") + ", so nothing was tried");
            else
            {
                var to = foot + ahead * (roof + 2.5f); float end = Time.realtimeSinceStartup + 12f; w.steerRun = true; w.steerTo = to;
                while (!follow.indoors && Time.realtimeSinceStartup < end) yield return null;
                yield return new WaitForSeconds(0.25f); w.steerTo = null; w.steerRun = false; yield return new WaitForSeconds(1.5f);
                var run = w.transform.position - foot; float up = run.y; run.y = 0f; float near = Vector3.Distance(follow.transform.position, w.transform.position + Vector3.up * follow.height); bool under = follow.indoors;
                Say(under && near < 3.8f, "underroof: from the foot of the steps a runner comes " + run.magnitude.ToString("0.0") + " m on and " + up.ToString("0.0") + " m up (the roof begins " + roof.ToString("0.0") + " m on), " + (under ? "under the roof, and the camera is " + near.ToString("0.0") + " m off" : "and never under the roof: at " + SaveCheck.At(w.transform.position))); yield return Shot("underroof");
                if (under)
                {
                    end = Time.realtimeSinceStartup + 12f; w.steerRun = true; w.steerTo = foot - ahead * 2f;
                    while (follow.indoors && Time.realtimeSinceStartup < end) yield return null;
                    w.steerTo = null; w.steerRun = false; Say(!follow.indoors, "underroof: and down the steps again the camera goes out: " + !follow.indoors);
                }
            }
            follow.distance = wasFar; yield return Put(was, wasYaw); follow.yaw = wasYaw;
        }
    }
}
