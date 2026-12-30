// The fish off the Isles (ReefFish.cs): shoals over a bed one can see, under the surface, a leap, none at night, and what they cost.
using System.Collections;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void FishPart() { More["fish"] = t => t.FishRun(); }

        IEnumerator FishRun()
        {
            var f = ReefFish.Here; if (f == null) { Say(false, "fish: none in this world"); yield break; } Weather.Here.Hold("clear"); k.clock.hour = 11f; Vector3 at = Vector3.zero;
            foreach (var land in new[] { "thousandIsles", "leviathanCoast" })
            {
                var gate = System.Array.Find(k.places, q => q.region == land && q.id == SaveKeeper.Arrival); if (gate == null) { Say(false, "fish: no place in " + land); continue; } yield return Put(gate.at, gate.facing); yield return Until(() => Land.Of(land) != null, 30f); bool got = false;
                foreach (var s in Land.Of(land).sites.sites) { if (got) break; if (s.kind != "fish" && s.kind != "landmark") continue; yield return Put(s.stand, s.yaw); yield return Until(() => f.Swimming > 0, 8f); got = f.Swimming > 0; }
                Say(got, "fish: " + f.Swimming + " shoals by " + land); if (!got) continue; at = f.First; Vector3 ok; Say(ReefFish.Water(at, out ok) && at.y < 0.1f && at.y > -0.7f, "fish: they swim " + (-at.y).ToString("0.0") + " m under, with a bed below"); yield return new WaitForSeconds(1.5f); yield return From(at + new Vector3(3f, 4f, 3f), at, "fish-" + land);
                int was = f.Leapt; float end = Time.realtimeSinceStartup + 20f; while (f.Leapt == was && Time.realtimeSinceStartup < end) { f.Soon(); yield return new WaitForSeconds(0.3f); } Say(f.Leapt > was, "fish: one leapt");
                yield return Cost("fish by " + land, off => f.none = off, at + new Vector3(5f, 5f, 5f), at);
            }
            k.clock.hour = 22f; yield return new WaitForSeconds(3f); Say(f.Swimming == 0, "fish: " + f.Swimming + " shoals at ten at night");
        }
    }
}
