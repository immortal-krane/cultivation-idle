// What the water does by itself (WaterHow.cs): the pool under a fall foams, the sea is high in a storm and flat at dawn, and each of the three can be seen with and without.
using System.Collections;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void WaterPart() { More["water"] = t => t.WaterRun(); More["pond"] = t => t.PondRun(); }

        /// <summary>The pool at Reedmere where a loop of surf stood in the middle, with and without it; and a shore of the same land, which must look the same in both.</summary>
        IEnumerator PondRun()
        {
            var h = WaterHow.Here; if (h == null) { Say(false, "pond: nothing answers in this world"); yield break; } bool was = h.Quiet; h.Quiet = true; Weather.Here.Hold("clear"); k.clock.hour = 11f;
            Say(h.Surf(-7942f, 6432f) <= 0f && h.Surf(-8060f, 6620f) <= 0f, "pond: no surf in Reedmere's marsh"); Say(h.Surf(-7510f, 6910f) >= 1f && h.Surf(-8890f, 6910f) >= 1f, "pond: the surf of the coast south of it is all there");
            foreach (var spot in new[] { new Vector3(-7942f, 3f, 6432f), new Vector3(-7380f, 3f, 6885f) })
            {
                string name = spot.z < 6600f ? "pond" : "pond-coast"; yield return Put(spot, 0f); var at = w.transform.position; Say(new Vector2(at.x - spot.x, at.z - spot.z).magnitude < 60f, name + ": they stand by it, at " + (-at.x).ToString("0") + " E " + (-at.z).ToString("0") + " N");
                var to = new Vector3(spot.x, 0f, spot.z + 14f); var eye = new Vector3(spot.x, Mathf.Max(at.y, 0f) + 7f, spot.z - 14f); yield return From(eye, to, name); h.Quiet = false; yield return From(eye, to, name + "-old"); h.Quiet = true;
            }
            h.Quiet = was;
        }

        IEnumerator WaterRun()
        {
            var h = WaterHow.Here; if (h == null) { Say(false, "water: nothing answers in this world"); yield break; } var all = Vector3.one; Weather.Here.Hold("clear"); k.clock.hour = 11f;
            // The first land with a fall that lands near somewhere one can be: looked for along the places kept in each.
            Vector4 foot = Vector4.zero; foreach (var land in new[] { "azureFoothills", "willowmere", "soulValley", "cloudpiercer", "kunlun" })
            {
                var town = System.Array.Find(k.places, q => q.region == land && q.id == SaveKeeper.Arrival); if (town == null) continue; yield return Put(town.at, town.facing); yield return Until(() => Land.Of(land) != null, 30f); if (Land.Of(land) == null) continue;
                foreach (var s in Land.Of(land).sites.sites) { if (s.kind != "landmark" && s.kind != "seat") continue; if (Vector3.Distance(s.at, w.transform.position) > 60f) yield return Put(s.stand, s.yaw); yield return Until(() => h.Falls > 0, 8f); if (h.Falls > 0) { foot = h.Nearest; break; } }
                if (foot.w > 0f) break;
            }
            Say(foot.w > 0f, "water: a fall was found that lands in a pool" + (foot.w > 0f ? ", stirred " + foot.w.ToString("0.0") + " m wide" : ""));
            if (foot.w > 0f) { var at = (Vector3)foot; bool hot; float top = Waters.Over(at, out hot); Say(Mathf.Abs(top - foot.y) < 0.3f, "water: it lies on the water, " + (top - foot.y).ToString("0.00") + " m off"); var eye = at + new Vector3(9f, 5f, 9f); yield return From(eye, at, "water-fall"); h.Set(new Vector3(1f, 0f, 1f)); yield return From(eye, at, "water-fall-without"); h.Set(all); }
            var quay = System.Array.Find(k.places, q => q.region == "thousandIsles" && q.id == SaveKeeper.Arrival); if (quay == null) { Say(false, "water: no place in the Isles"); yield break; } yield return Put(quay.at, quay.facing);
            // One comes ashore facing the town, so the sea is behind.
            var sea = w.transform.position + new Vector3(0f, 14f, 0f); var out_ = sea - k.rig.follow.transform.forward * 300f; out_.y = 0f; k.clock.hour = 6f; Weather.Here.Hold("clear"); yield return Until(() => h.High < 0.6f, 25f); float dawn = h.High; yield return From(sea, out_, "water-dawn");
            k.clock.hour = 15f; Weather.Here.Hold("violent:storm"); yield return Until(() => h.High > 1.6f, 40f); float storm = h.High; yield return From(sea, out_, "water-storm"); Say(dawn < 0.6f && storm > 1.6f, "water: the sea goes " + dawn.ToString("0.0") + " at dawn and " + storm.ToString("0.0") + " in a storm");
            Weather.Here.Hold("clear"); k.clock.hour = 16.5f; yield return Until(() => h.High < 1.1f, 40f); yield return From(sea + Vector3.up * 40f, out_, "water-glitter"); h.Set(new Vector3(0f, 1f, 1f)); yield return From(sea + Vector3.up * 40f, out_, "water-glitter-without"); h.Set(all);
            yield return Cost("water that answers, over the sea", off => h.Set(off ? Vector3.zero : all), sea, out_);
        }
    }
}
