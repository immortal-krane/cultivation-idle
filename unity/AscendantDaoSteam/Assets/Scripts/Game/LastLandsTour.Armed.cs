// Those by the way who carry arms (Bystanders.Arms.cs; -only armed): the drill in Cloudrest's arena, the guards at the two stores of Red Dust City, the stopped wagon on its roads and the porters at Tidewatch's goods; and how many
// are on the roads of the Red Dust in a day (TownWalkers.cs). With -noarmed, and with -fewonroads, it must say FAIL.
using System.Collections;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void ArmedPart() { More["armed"] = t => t.ArmedRun(); }

        IEnumerator ArmedRun()
        {
            var a = Bystanders.Here; var roads = TownWalkers.Here; if (a == null || roads == null) { Say(false, "armed: there are no bystanders, or no walkers"); yield break; } Weather.Here.Hold("clear"); float wasHour = k.clock.hour; roads.safe = false;
            for (int turn = 0; turn < 5; turn++)
            {
                string kind = turn == 0 ? "drill" : turn < 3 ? "stores" : turn == 3 ? "wagons" : "loads", land = turn == 0 ? "azureFoothills" : turn == 4 ? "leviathanCoast" : "redDust", name = "armed: " + kind + (turn == 2 ? ", the other ramp" : ""); k.clock.hour = turn == 0 ? 7f : 11f; a.only = "nothing"; Vector3 to, along = Vector3.forward; int which = -1;
                var gate = System.Array.Find(k.places, q => q.region == land && q.id == SaveKeeper.Arrival); if (gate == null) { Say(false, name + ": no arrival"); continue; }
                if (turn == 0) to = Bystanders.Arena; else if (turn == 4) to = Bystanders.Goods; else if (turn < 3) { var r = Bystanders.Ramps[turn - 1]; to = new Vector3(r.x, 0f, r.z) + Quaternion.Euler(0f, r.w + 180f, 0f) * Vector3.forward * 9f; } else if (!roads.Road(land, gate.at, 1e6f, out to, out along, out which)) { Say(false, name + ": no road"); continue; }
                Lowered(ref to); yield return Put(to, 0f); yield return Until(() => Land.Of(land) != null, 60f); a.only = kind; yield return Until(() => a.Kind == kind && a.Found, 20f);
                for (int n = 0; n < 3 && kind == "wagons" && !a.Found; n++) { int was = which; if (!roads.Road(land, to + along * 90f, 1e6f, out to, out along, out which) || which == was) break; Lowered(ref to); yield return Put(to, 0f); yield return Until(() => a.Kind == kind && a.Found, 20f); }
                Say(a.Kind == kind && a.Found, name + ": " + (a.Found ? "a place at " + (-a.Middle.x).ToString("0") + " E, " + (-a.Middle.z).ToString("0") + " N" : "no place for it")); if (a.Kind != kind || !a.Found) continue;
                var front = Quaternion.Euler(0f, a.Yaw, 0f) * Vector3.forward; var aside = new Vector3(front.z, 0f, -front.x); yield return Put(a.Middle + front * (kind == "wagons" ? 16f : 9f), a.Yaw); k.rig.follow.yaw = a.Yaw; yield return LookRound(() => a.Many == a.Most, 40f); Say(a.Many == a.Most, name + ": " + a.Many + " of " + a.Most + " have come"); if (a.Many == 0) continue;
                int off = 0; for (int i = 0; i < a.Most; i++) { var t = a.Body(i); Vector3 g; if (t == null || !Beings.Ground(t.position, 0.4f, 0.4f, false, out g) || Mathf.Abs(g.y - t.position.y) > 0.06f) off++; } Say(off == 0, name + ": " + off + " not on the ground");
                int blows = a.Blows, cuts = a.Cut; yield return From(EyeOn(a.Middle, a.Yaw + 90f, kind == "stores" ? 6f : 9f, 3f), a.Middle + Vector3.up * 0.9f, "armed-" + kind + turn); if (kind == "stores") continue; if (kind == "loads") { int had = a.Carried; yield return Until(() => a.Carried > had + 1, 40f); Say(a.Carried > had + 1, name + ": " + (a.Carried - had) + " sacks carried over"); yield return Shot("armed-loads-later"); continue; }
                yield return Until(() => a.Blows > blows, 30f); Say(a.Blows > blows, name + ": two are at blows"); if (kind == "drill") { yield return Until(() => a.Cut > cuts + 2, 15f); Say(a.Cut > cuts + 2, name + ": the four cut together"); continue; }
                yield return Put(a.Middle + front * 7f, a.Yaw + 180f); yield return Until(() => a.Leaving == 2, 12f); Say(a.Leaving == 2, name + ": " + a.Leaving + " robbers run when one comes near"); yield return Shot("armed-robbers-run");
            }
            a.only = null; // the roads, hour by hour, while the terror lives and after
            foreach (bool slain in new[] { false, true }) { roads.safe = slain; int most = 0; float at = 0f; for (float h = 6f; h < 18f; h += 0.5f) { k.clock.hour = h; yield return new WaitForSecondsRealtime(0.6f); if (roads.Abroad > most) { most = roads.Abroad; at = h; } } Say(most >= 10, "armed: at most " + most + " on the roads of the Red Dust at once, at " + at.ToString("0.0") + (slain ? ", its terror slain" : ", its terror alive")); }
            roads.safe = null; k.clock.hour = wasHour;
        }
    }
}
