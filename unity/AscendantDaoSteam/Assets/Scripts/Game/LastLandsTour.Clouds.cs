// The banks of cloud between the needles (SkyClouds.cs, Climb): thick at dawn and thinner at noon, over the sea and below the summits, none in a
// land without a sea, none with the switch, and what they cost.
using System.Collections;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        partial void Clouds() { Add("clouds", CloudsRun); }

        IEnumerator CloudsRun()
        {
            var sky = SkyClouds.Here; if (sky == null) { Say(false, "clouds: none in this world"); yield break; }
            var town = System.Array.Find(k.places, q => q.region == "cloudpiercer"); if (town == null) { Say(false, "clouds: no place in Cloudpiercer"); yield break; }
            Weather.Here.Hold("clear"); k.clock.hour = 6f; yield return Put(town.at, town.facing); yield return Until(() => sky.Banks >= 15, 40f); yield return new WaitForSeconds(2f);
            yield return Until(() => sky.Climbed > 0.95f, 60f); int dawn = sky.Banks, between = 0; float full = sky.Climbed; float lowest = float.MaxValue, highest = float.MinValue;
            for (int i = 0; i < dawn; i++)
            {
                var c = sky.Bank(i); lowest = Mathf.Min(lowest, c.y); highest = Mathf.Max(highest, c.y); float top = 0f; for (int d = 0; d < 16; d++) for (int r = 1; r <= 3; r++) top = Mathf.Max(top, w.world.CoarseHeight(c.x + Mathf.Sin(d * Mathf.PI / 8f) * r * 110f, c.z + Mathf.Cos(d * Mathf.PI / 8f) * r * 110f)); if (top > c.y + 15f) between++;
            }
            Say(dawn >= 15 && between * 2 >= dawn && lowest > 125f && highest < 240f, "clouds at dawn over Cloudpiercer: " + dawn + " banks between " + lowest.ToString("0") + " and " + highest.ToString("0") + " m up, " + between + " of them with a peak beside them that stands higher");
            yield return From(EN(8330f, 151f, 2896f), EN(9500f, 165f, 2790f), "clouds-east-dawn"); yield return From(EN(7978f, 245f, 2862f), EN(8700f, 150f, 3205f), "clouds-stair-dawn"); yield return From(EN(8560f, 268f, 3246f), EN(9500f, 150f, 2780f), "clouds-hall-dawn"); yield return From(EN(7700f, 175f, 2700f), EN(7285f, 150f, 2225f), "clouds-west-dawn");
            // Looked down on from above the hall: heaped, not a level sheet. The same without the low ones beside it.
            Say(sky.noLow || sky.LowBanks >= 12, "clouds at dawn lie low on the sea as well: " + sky.LowBanks); Say(sky.Puffs < SkyClouds.PuffsAtMost, "clouds at dawn: " + sky.Puffs + " puffs in the picture, and there is room for " + SkyClouds.PuffsAtMost); yield return From(EN(8560f, 300f, 3246f), EN(9300f, 120f, 2700f), "clouds-down-dawn");
            bool low = sky.noLow; sky.noLow = true; yield return From(EN(8560f, 300f, 3246f), EN(9300f, 120f, 2700f), "clouds-down-dawn-without"); sky.noLow = low;
            yield return Cost("clouds, the low banks at dawn", off => sky.noLow = off || low, EN(8560f, 300f, 3246f), EN(9300f, 120f, 2700f));
            // What the banks may hide: the street of the town, and the view the seat at the edge of the cloud is for.
            var street = town.at + Vector3.up * 1.7f; yield return From(street, street + Quaternion.Euler(0f, town.facing, 0f) * Vector3.forward * 60f, "clouds-street-dawn");
            if (shots)
            {
                Sites.Site seat = null; float least = 60f; var edge = EN(8852f, 0f, 3094f); var here = Land.Of("cloudpiercer"); if (here != null && here.sites != null) foreach (var q in here.sites.sites) { if (q.kind != "seat") continue; float d = new Vector2(q.at.x - edge.x, q.at.z - edge.z).magnitude; if (d < least) { least = d; seat = q; } }
                if (seat == null) Say(false, "clouds: no seat found at the edge of the cloud");
                else { yield return Put(seat.stand, seat.yaw); var sat = seat.stand + Vector3.up * 1.5f; yield return From(sat, sat + Quaternion.Euler(5f, seat.yaw, 0f) * Vector3.forward * 60f, "clouds-seat-dawn"); yield return Put(town.at, town.facing); }
            }
            yield return Cost("clouds, the banks at dawn", off => sky.noBanks = off, EN(8330f, 151f, 2896f), EN(9500f, 165f, 2790f));
            sky.noBanks = true; yield return new WaitForSeconds(1f); int none = sky.Banks; yield return From(EN(8330f, 151f, 2896f), EN(9500f, 165f, 2790f), "clouds-east-dawn-without"); sky.noBanks = false;
            k.clock.hour = 12f; yield return Until(() => sky.Climbed < 0.65f, 90f); int noon = sky.Banks; float half = sky.Climbed; yield return From(EN(8330f, 151f, 2896f), EN(9500f, 165f, 2790f), "clouds-east-noon"); Say(full > half + 0.25f, "clouds are thicker at dawn: climbed " + full.ToString("0.00") + " at six, " + half.ToString("0.00") + " at noon"); Say(sky.LowBanks == 0, "clouds at noon: " + sky.LowBanks + " low on the sea"); Say(noon >= 15 && none == 0, "clouds at noon: " + noon + " banks, and " + none + " with the switch");
            var far = System.Array.Find(k.places, q => q.region == "azureFoothills"); yield return Put(far.at, far.facing); Say(sky.Banks == 0, "clouds in the Foothills, which have no sea of cloud: " + sky.Banks + " banks");
        }
    }
}
