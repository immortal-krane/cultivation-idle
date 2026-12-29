// The Well Into the Sky (Wonders.cs, SkyWell): it has a shaft, and looks deep from the side and from above, by day and by night. How it looks is for the pictures.
using System.Collections;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void SkyWellPart() { More["skywell"] = t => t.SkyWellRun(); }

        IEnumerator SkyWellRun()
        {
            var place = System.Array.Find(k.places, q => q.id == "hpSkyWell"); if (place == null) { Say(false, "skywell: it is not in this build"); yield break; }
            Weather.Here.Hold("clear"); k.clock.hour = 11f; yield return Put(place.at, place.facing); GameObject shaft = null; yield return Until(() => (shaft = GameObject.Find("shaft")) != null, 20f);
            var r = shaft != null ? shaft.GetComponent<MeshRenderer>() : null; Say(Route.Flag("-flatwell") ? r == null : r != null && r.sharedMaterial != null && r.sharedMaterial.shader.name == "AscendantDao/WellShaft", "skywell: " + (r != null ? "it goes down" : "it is flat")); if (r == null) yield break;
            // Nothing of the kit's own level sky may stand over it: the least thing solid at its middle lies below.
            var at = shaft.transform.position; RaycastHit hit; if (Physics.Raycast(at + Vector3.up * 1.5f, Vector3.down, out hit, 4f, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore)) Say(at.y - hit.point.y > 0.03f && at.y - hit.point.y < 0.12f, "skywell: it lies " + (at.y - hit.point.y).ToString("0.000") + " m over the well's own box, which ends at 0.90"); else said.Add("LOOK skywell: nothing solid under it to measure by");
            foreach (var hour in new[] { 11f, 23f })
            {
                k.clock.hour = hour; yield return new WaitForSeconds(3f); string when = hour < 12f ? "day" : "night"; var out_ = Quaternion.Euler(0f, 40f, 0f) * Vector3.forward;
                yield return From(at + out_ * 2.6f + Vector3.up * 1.5f, at, "skywell-side-" + when); yield return From(at + out_ * 0.7f + Vector3.up * 2.6f, at, "skywell-down-" + when);
            }
            k.clock.hour = 11f;
        }
    }
}
