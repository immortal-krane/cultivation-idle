// The wood about Antler-Crown (AngryWood.cs): quiet far off, angry at the stump while the beast stands, quiet again when it has fallen.
using System.Collections;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        partial void Wood() { Add("wood", WoodRun); }

        IEnumerator WoodRun()
        {
            var a = AngryWood.Here; if (a == null) { Say(false, "wood: nothing here gets angry"); yield break; }
            var town = System.Array.Find(k.places, q => q.region == "southernWilds"); if (town == null) { Say(false, "wood: no place in the Wilds"); yield break; }
            Weather.Here.Hold("clear"); k.clock.hour = 11f; yield return Put(town.at, town.facing); yield return Until(() => Land.Of("southernWilds") != null, 30f); yield return new WaitForSeconds(2f); float far = a.Level;
            var s = Land.Of("southernWilds").sites.Find("terror_southernWilds"); if (s == null) { Say(false, "wood: no stump"); yield break; }
            yield return Put(s.stand, s.yaw); yield return Until(() => a.Level > 0.9f, 60f); float near = a.Level, sky = Weather.Here.SeenCloud, wind = Weather.Here.FeltWind; yield return Shot("wood-angry");
            Say(far == 0f && near > 0.9f && sky > 0.8f && wind > 0.7f, "wood: " + far.ToString("0.0") + " by the town, " + near.ToString("0.0") + " at the stump, cloud " + sky.ToString("0.00") + ", wind " + wind.ToString("0.00"));
            if (near <= 0.9f) { Say(false, "wood: it was never angry, so whether it grows quiet is not known"); yield break; }
            var herd = Hunts.Here.Herd; if (herd == null) { Say(false, "wood: the beast was gone before it could fall"); yield break; } foreach (var q in herd.all.ToArray()) if (q.Alive) herd.Fell(q);
            yield return Until(() => a.Level <= 0f, 20f); yield return new WaitForSeconds(1f); Say(a.Level <= 0f && Weather.Here.darkens <= 0f && Weather.Here.SeenCloud < 0.5f, "wood: quiet again once it has fallen (" + a.Level.ToString("0.0") + ")"); yield return Shot("wood-after");
        }
    }
}
