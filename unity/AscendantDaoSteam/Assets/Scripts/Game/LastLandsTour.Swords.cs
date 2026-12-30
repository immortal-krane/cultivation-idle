// Far figures on swords (FarSwords.cs): somebody crosses at dawn, clear of the peaks and far off; nobody at noon, nobody with the switch.
using System.Collections;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        partial void Swords() { Add("swords", SwordsRun); }

        IEnumerator SwordsRun()
        {
            var f = FarSwords.Here; if (f == null) { Say(false, "swords: none in this world"); yield break; }
            var town = System.Array.Find(k.places, q => q.region == "cloudpiercer"); if (town == null) { Say(false, "swords: no place in Cloudpiercer"); yield break; }
            Weather.Here.Hold("clear"); k.clock.hour = 12f; yield return Put(town.at, town.facing); yield return new WaitForSeconds(8f); int noon = f.Crossing;
            k.clock.hour = 6.5f; yield return Until(() => f.Crossing > 0, 60f); int dawn = f.Crossing; yield return new WaitForSeconds(13f); var at = f.At; var eye = k.rig.follow.transform.position; float off = Vector3.Distance(at, eye), clear = at.y - w.world.CoarseHeight(at.x, at.z);
            Say(noon == 0 && dawn > 0 && off > 100f && clear > 20f, "swords: " + noon + " at noon, " + dawn + " at half past six, " + off.ToString("0") + " m off and " + clear.ToString("0") + " m over the ground"); yield return From(eye, f.At, "swords"); yield return Cost("far swords, one crossing (the third timing has no crossing in it)", without => f.none = without, eye, at);
            f.none = true; yield return null; yield return null; Say(f.Crossing == 0, "swords: " + f.Crossing + " with the switch"); f.none = false;
        }
    }
}
