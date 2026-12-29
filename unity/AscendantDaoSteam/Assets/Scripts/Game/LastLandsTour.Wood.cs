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
            // Into the wood, not beside the stump: the way from it that has the most crowns before one.
            var wilds = Land.Of("southernWilds").wilds; Vector3 eye = s.stand + Vector3.up * 2.2f, into = eye + Vector3.forward * 30f; int most = -1;
            for (int a0 = 0; a0 < 360 && wilds != null; a0 += 20)
            {
                var way = Quaternion.Euler(0f, a0, 0f) * Vector3.forward; int crowns = 0; for (float d = 10f; d < 50f; d += 5f) for (float h = 3f; h < 12f; h += 3f) if (wilds.InCrown(eye + way * d + Vector3.up * h)) crowns++;
                if (crowns > most) { most = crowns; into = eye + way * 30f; }
            }
            var light = k.clock.light; Say(light != null && (DayLight.Pale || light.gloom > 0.9f), "wood: the day is darker there, " + (light != null ? light.gloom.ToString("0.0") : "no light") + "; " + most + " crowns in the picture's way"); yield return From(eye, into, "wood-into");
            k.clock.hour = 23f; yield return new WaitForSeconds(3f); yield return From(eye, into, "wood-into-night"); yield return Shot("wood-angry-night"); k.clock.hour = 11f; yield return new WaitForSeconds(2f); // can the beast be made out?
            Say(far == 0f && near > 0.9f && sky > 0.8f && wind > 0.7f, "wood: " + far.ToString("0.0") + " by the town, " + near.ToString("0.0") + " at the stump, cloud " + sky.ToString("0.00") + ", wind " + wind.ToString("0.00"));
            if (near <= 0.9f) { Say(false, "wood: it was never angry, so whether it grows quiet is not known"); yield break; }
            var herd = Hunts.Here.Herd; if (herd == null) { Say(false, "wood: the beast was gone before it could fall"); yield break; } foreach (var q in herd.all.ToArray()) if (q.Alive) herd.Fell(q);
            yield return Until(() => a.Level <= 0f, 20f); yield return new WaitForSeconds(1f); Say(a.Level <= 0f && Weather.Here.darkens <= 0f && Weather.Here.SeenCloud < 0.5f, "wood: quiet again once it has fallen (" + a.Level.ToString("0.0") + ")"); yield return Shot("wood-after"); Say(light != null && light.gloom <= 0f, "wood: and light again"); yield return From(eye, into, "wood-into-after");
        }
    }
}
