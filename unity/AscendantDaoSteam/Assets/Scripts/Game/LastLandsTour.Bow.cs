// The two who bow to an island before sunrise (DawnBow.cs). With -nobow it must say FAIL.
using System.Collections;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void BowPart() { More["bow"] = t => t.BowRun(); }

        IEnumerator BowRun()
        {
            var a = DawnBow.Here; if (a == null) { Say(false, "bow: nobody bows"); yield break; } Weather.Here.Hold("clear"); k.clock.hour = 5.6f; var p = k.Spot("thousandIsles", "pearlQuay"); if (p == null) { Say(false, "bow: no Pearl Quay"); yield break; }
            yield return Put(p.at, p.facing); yield return Until(() => a.Found == 2, 25f); Say(a.Found == 2, "bow: two free places on the quay"); if (a.Found == 0) yield break; var ahead = Quaternion.Euler(0f, a.Yaw, 0f) * Vector3.forward;
            yield return Put(a.Stand - ahead * 6f, a.Yaw + 180f); yield return Until(() => a.Many == 2, 15f); Say(a.Many == 2, "bow: " + a.Many + " stand there before sunrise"); k.rig.follow.yaw = a.Yaw; k.rig.follow.pitch = 10f; 
            // From the start of a bow, and seen from beside the great pearl, which stands before them from behind.
            var beside = new Vector3(-9213f, a.Stand.y + 1f, 2146f); var them = a.Stand + Vector3.up * 0.7f; yield return Until(() => !a.Bows, 20f); yield return Until(() => a.Bows, 20f); yield return new WaitForSeconds(1.5f); bool knelt = a.Bows; yield return From(beside, them, "bow-down"); yield return Until(() => !a.Bows, 12f); yield return new WaitForSeconds(1.5f); bool rose = !a.Bows; yield return From(beside, them, "bow-up"); Say(knelt && rose, "bow: they go down before it, and get up");
            yield return Cost("bow", no => a.none = no, a.Stand - ahead * 6f + Vector3.up * 2f, a.Stand); k.rig.follow.yaw = a.Yaw + 180f; k.clock.hour = 9f; yield return new WaitForSeconds(2f); Say(a.Many == 0, "bow: " + a.Many + " there at nine");
        }
    }
}
