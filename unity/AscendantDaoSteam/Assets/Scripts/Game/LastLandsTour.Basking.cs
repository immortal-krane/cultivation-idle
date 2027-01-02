// The crocodiles of the Basking Banks (School.Beasts.cs; -only basking): by day they lie, feet under and chin on the bank. With -crocsup it must say FAIL.
using System.Collections;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void BaskingPart() { More["basking"] = t => t.BaskingRun(); }

        IEnumerator BaskingRun()
        {
            Weather.Here.Hold("clear"); k.clock.hour = 11f; var king = new Vector3(3439.17f, 0f, 3467.96f); var stand = king + new Vector3(-9f, 0f, 24f); stand.y = w.world.CoarseHeight(stand.x, stand.z) + 2f; yield return Put(stand, Beings.Yaw(king - stand));
            foreach (var id in new[] { "kingByDay", "others" })
            {
                float low = 0f; Transform body = null; yield return Until(() => (body = School.Lying("blackwindMarsh:baskingBanks", id, out low)) != null && low > 0.14f, 30f); if (body == null) { Say(false, "basking: " + id + " is not there at eleven"); continue; }
                float nose = Mathf.DeltaAngle(0f, body.eulerAngles.x); Say(low > 0.14f && nose > 5f, "basking: " + id + " lies: down by " + low.ToString("0.00") + " of its height, its nose by " + nose.ToString("0") + " degrees");
                var at = body.position + Vector3.up * 1.2f; var side = body.right * 11f + body.forward * 5f; yield return From(at + side + Vector3.up * 1.5f, at, "basking-" + id);
            }
        }
    }
}
