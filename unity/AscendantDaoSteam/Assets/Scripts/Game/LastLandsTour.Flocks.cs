// Small birds between the needles (PeakBirds.cs): they cross by day in the open air, and there are none at night.
using System.Collections;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        partial void Flocks() { Add("flocks", FlocksRun); }

        IEnumerator FlocksRun()
        {
            var b = PeakBirds.Here; if (b == null) { Say(false, "flocks: none in this world"); yield break; }
            var town = System.Array.Find(k.places, q => q.region == "cloudpiercer"); if (town == null) { Say(false, "flocks: no place in Cloudpiercer"); yield break; }
            Weather.Here.Hold("clear"); k.clock.hour = 9f; yield return Put(town.at, town.facing); int was = b.Crossed; yield return Until(() => b.Flying > 0, 60f); int many = b.Flying; yield return new WaitForSeconds(5f); var at = b.At; var eye = k.rig.follow.transform.position;
            float off = Vector3.Distance(at, eye); yield return From(eye, at, "flocks"); yield return Until(() => b.Crossed > was, 30f); Say(many >= 9 && b.Crossed > was && off < 100f, "flocks: " + many + " birds crossed, " + off.ToString("0") + " m off on the way");
            k.clock.hour = 23f; yield return Until(() => b.Flying == 0, 30f); yield return new WaitForSeconds(20f); Say(b.Flying == 0, "flocks: " + b.Flying + " at eleven at night");
        }
    }
}
