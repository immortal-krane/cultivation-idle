// The dog of Lampfold has his bell (Kept.Bell.cs; -only ding). With -nobell it must say FAIL.
using System.Collections;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void DingPart() { More["ding"] = t => t.DingRun(); }

        IEnumerator DingRun()
        {
            Weather.Here.Hold("clear"); k.clock.hour = 16f; var by = new Vector3(1557f, 0f, -1172f); by.y = w.world.CoarseHeight(by.x, by.z) + 2f; yield return Put(by, 180f);
            yield return Until(() => Game.Kept.Bell != null, 40f); var bell = Game.Kept.Bell; Say(bell != null, "ding: the dog of Lampfold " + (bell != null ? "has his bell" : "has no bell, or is not there")); if (bell == null) yield break;
            var dog = bell.GetComponentInParent<Beast>(); if (dog == null) { Say(false, "ding: the bell hangs on nobody"); yield break; } float high = bell.position.y - dog.transform.position.y, tall = dog.tall * dog.transform.lossyScale.y; Say(high > 0.25f * tall && high < 0.6f * tall, "ding: it hangs " + high.ToString("0.00") + " m up, on a dog of " + tall.ToString("0.00"));
            var at = bell.position; yield return From(at + dog.transform.forward * 1.1f + dog.transform.right * 1.1f + Vector3.up * 0.35f, at, "ding-front"); yield return From(at + dog.transform.right * 1.6f + Vector3.up * 0.3f, at, "ding-side");
        }
    }
}
