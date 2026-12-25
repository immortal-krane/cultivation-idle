// The lights over the Pool (PoolLights.cs): dark by day, gathered before one who stands at the kerb by night, and after them when they walk a quarter round it.
using System.Collections;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        partial void Pool() { Add("pool", PoolRun); }

        IEnumerator PoolRun()
        {
            var l = PoolLights.Here; var place = Land.Of("ghostlightFens") != null ? Land.Of("ghostlightFens").sites.Find("poolOfLights") : null;
            if (l == null) { Say(false, "pool: no lights in this world"); yield break; }
            if (place == null) { var gate = System.Array.Find(k.places, q => q.region == "ghostlightFens"); yield return Put(gate.at, gate.facing); yield return Until(() => Land.Of("ghostlightFens") != null, 30f); place = Land.Of("ghostlightFens").sites.Find("poolOfLights"); }
            Weather.Here.Hold("clear"); k.clock.hour = 12f; yield return Put(place.stand, place.yaw); yield return new WaitForSeconds(4f); float noon = l.Lit;
            k.clock.hour = 22f; yield return new WaitForSeconds(16f); float night = l.Lit, before = l.Behind, near = l.Nearest; yield return Shot("pool-stands"); Say(noon == 0f && night > 0.9f && before < 12f && near < 4.5f, "pool: dark at noon, lit " + night.ToString("0.0") + " at ten at night, " + before.ToString("0") + " degrees from whoever stands there, the nearest " + near.ToString("0.0") + " m off");
            // Along the kerb, by their own feet, a quarter of the way round.
            var arm = w.transform.position - place.at; arm.y = 0f; float widest = 0f; w.steerRun = false;
            for (int i = 1; i <= 18; i++) { var to = place.at + Quaternion.Euler(0f, i * 5f, 0f) * arm.normalized * 10.9f; float end = Time.realtimeSinceStartup + 4f; while (Time.realtimeSinceStartup < end && new Vector2(w.transform.position.x - to.x, w.transform.position.z - to.z).magnitude > 0.5f) { w.steerTo = to; widest = Mathf.Max(widest, l.Behind); yield return null; } }
            w.steerTo = null; var now = w.transform.position - place.at; now.y = 0f; float round = Vector3.Angle(arm, now); yield return Shot("pool-walks"); yield return new WaitForSeconds(8f);
            Say(round > 45f && l.Behind < 12f, "pool: walked " + round.ToString("0") + " degrees round it, they fell " + widest.ToString("0") + " degrees behind and came to " + l.Behind.ToString("0") + " again"); yield return Shot("pool-after");
            yield return Cost("pool lights at night", off => l.none = off, place.stand + (place.stand - place.at).normalized * 3f + Vector3.up * 3f, place.at + Vector3.up);
        }
    }
}
