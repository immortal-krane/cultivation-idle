// The beasts in the sects' pens (Pens.cs): three in each yard, on the ground and inside the fence, up when one comes close, asleep at night. With -emptypens it must say FAIL.
using System.Collections;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void PensPart() { More["pens"] = t => t.PensRun(); }

        IEnumerator PensRun()
        {
            var a = Pens.Here; if (a == null) { Say(false, "pens: they are empty"); yield break; } Weather.Here.Hold("clear");
            foreach (var land in new[] { "azureFoothills", "venomJungle" })
            {
                k.clock.hour = 10f; var gate = System.Array.Find(k.places, q => q.region == land); if (gate == null) { Say(false, "pens: no place in " + land); continue; } yield return Put(gate.at, gate.facing); yield return Until(() => Land.Of(land) != null, 60f); yield return new WaitForSeconds(1f);
                Vector3 mid; float yaw; if (!a.Yard(land, out mid, out yaw)) { Say(false, "pens: no yard in " + land); continue; } var front = Quaternion.Euler(0f, yaw, 0f) * Vector3.forward;
                yield return Put(mid + front * 9f, yaw); /* away from it, so that they may come */ yield return Until(() => a.Many == 3, 20f); Say(a.Many == 3, "pens: " + land + ", " + a.Many + " beasts" + (a.Drinks ? ", one at the trough" : ", and no trough found"));
                int out_ = 0; for (int i = 0; i < 3; i++) { var b = a.At(i); if (b == null) continue; var p = Quaternion.Inverse(Quaternion.Euler(0f, yaw, 0f)) * (b.transform.position - mid); Vector3 g; if (Mathf.Abs(p.x) > 8f || Mathf.Abs(p.z) > 5.8f || !Beings.Ground(b.transform.position, 0.3f, 0.5f, false, out g)) out_++; } Say(out_ == 0, "pens: " + land + ", " + out_ + " of them outside the fence or off the ground");
                a.Now(false); k.rig.follow.yaw = yaw + 180f; k.rig.follow.pitch = 22f; yield return new WaitForSeconds(3f); yield return Shot("pens-" + land + "-feed"); a.Now(true); yield return new WaitForSeconds(3f); yield return Shot("pens-" + land + "-lie");
                yield return Cost("pens in " + land, no => a.none = no, mid + front * 9f + Vector3.up * 3f, mid);
                yield return Put(mid + front * 9f, yaw); yield return Until(() => a.Many == 3, 20f); var one = a.At(0); if (one != null) { yield return Put(one.transform.position + front * 2.6f, yaw + 180f); a.Now(true); yield return new WaitForSeconds(2.5f); Say(a.At(0) != null && !a.Lying(0), "pens: one gets up when you stand by it"); yield return Shot("pens-" + land + "-near"); }
                k.clock.hour = 23f; yield return Put(mid + front * 9f, yaw); yield return Until(() => a.Many == 3, 20f); yield return new WaitForSeconds(32f); int low = 0; for (int i = 0; i < 3; i++) if (a.Lying(i)) low++; Say(low == 3, "pens: " + low + " of three lie down at eleven at night");
            }
        }
    }
}
