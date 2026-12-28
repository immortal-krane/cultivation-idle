// Two beasts of one ground set down in the same place step apart (Herd.Apart.cs), and none of them jumps. With -throughherd it must say FAIL.
using System.Collections;
using System.Linq;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void ApartPart() { More["apart"] = t => t.ApartRun(); }

        IEnumerator ApartRun()
        {
            var h = Hunts.Here; var gate = System.Array.Find(k.places, q => q.region == "azureFoothills"); if (h == null || gate == null) { Say(false, "apart: no hunts here"); yield break; } Weather.Here.Hold("clear"); k.clock.hour = 11f; yield return Put(gate.at, gate.facing); yield return Until(() => Land.Of("azureFoothills") != null, 60f); yield return new WaitForSeconds(1f);
            foreach (var s in Land.Of("azureFoothills").sites.sites.Where(x => x.kind == "hunt").Take(2))
            {
                var by = s.stand - s.at; by.y = 0f; by = by.sqrMagnitude > 1f ? by.normalized : Vector3.forward; yield return Put(s.at + by * (s.room + 16f), Beings.Yaw(-by)); yield return Until(() => h.Herd != null && h.Herd.all.Count(q => q.Alive && !q.breed.king) >= 4, 40f); if (h.Herd == null) { Say(false, "apart: nothing woke at " + s.name); continue; }
                var two = h.Herd.all.Where(q => q.Alive && !q.breed.king && q.mode == Quarry.Mode.Roam && q.doing == Herd.Doing.Nothing).Take(2).ToArray(); if (two.Length < 2) { said.Add("LOOK apart: no two free ones at " + s.name); continue; }
                two[1].beast.transform.position = two[0].At + new Vector3(0.05f, 0f, 0f); two[0].goal = two[1].goal = two[0].At; two[0].timer = two[1].timer = 6f; yield return Shot("apart-" + s.id + "-one"); float room = Herd.Berth(two[0], two[1]), end = Time.realtimeSinceStartup + 5f; int jumps = 0; Vector3 a = two[0].At, b = two[1].At;
                while (Time.realtimeSinceStartup < end) { yield return null; if (!two[0].Alive || !two[1].Alive) break; if (Mathf.Max(Beings.Flat(a, two[0].At), Beings.Flat(b, two[1].At)) > 0.2f + 6f * Mathf.Min(Time.deltaTime, 0.1f)) jumps++; a = two[0].At; b = two[1].At; }
                float off = Beings.Flat(a, b); Say(off > room * 0.85f && jumps == 0, "apart: at " + s.name + " two " + two[0].breed.id + " and " + two[1].breed.id + " set down in one place stand " + off.ToString("0.0") + " m apart (" + room.ToString("0.0") + " is their room), " + jumps + " jumps"); yield return Shot("apart-" + s.id + "-two");
                float hangs = 0f; for (int i = 0; i < 2; i++) { var q = two[i]; Vector3 g; if (q.Alive && q.beast.hover <= 0f && q.beast.way != Beast.Way.Swims && Beings.Ground(q.At, 1.5f, 3f, true, out g)) hangs = Mathf.Max(hangs, Mathf.Abs(q.At.y - g.y)); } Say(hangs < 0.1f, "apart: they stand on the ground, " + hangs.ToString("0.00") + " m off it at the most");
            }
        }
    }
}
