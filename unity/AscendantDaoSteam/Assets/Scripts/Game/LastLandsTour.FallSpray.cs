// The spray at the lower fall of the Foothills (FallSpray.cs; -only fallspray): it lies over the pool and drops fly; a picture with it and one without, twice from a man's height, and what it
// costs. With -nofallspray it must say FAIL.
using System.Collections;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void FallSprayPart() { More["fallspray"] = t => t.FallSprayRun(); }

        IEnumerator FallSprayRun()
        {
            var a = FallSpray.Here; if (a == null) { Say(false, "fallspray: there is none"); yield break; } Weather.Here.Hold("clear"); float wasHour = k.clock.hour; k.clock.hour = 10f; bool hot;
            var by = new Vector3(-582.6f, 0f, -680.9f); foreach (var t in Terrain.activeTerrains) { var o = by - t.transform.position; if (o.x >= 0f && o.z >= 0f && o.x <= t.terrainData.size.x && o.z <= t.terrainData.size.z) by.y = t.SampleHeight(by) + t.transform.position.y; } // 582.6 E, 680.9 N: where L1383 was looked at
            yield return Put(by, 172f); yield return Until(() => a.Many > 0, 20f); Say(a.Many > 0, "fallspray: " + a.Many + " over the pool"); if (a.Many == 0) { k.clock.hour = wasHour; yield break; }
            var foot = a.Foot; float top = Waters.Over(foot, out hot), up = Waters.Over(foot - a.Away * 3.5f, out hot); Say(Beings.Flat(foot, by) < 60f && Mathf.Abs(top - foot.y) < 0.5f, "fallspray: the nearest lies on the pool, " + Beings.Flat(foot, by).ToString("0") + " m from the place"); Say(up > top + 1f, "fallspray: the fall is behind it, " + (up - top).ToString("0.0") + " m higher");
            int was = a.Thrown; Vector3 near = foot + a.Away * 9f + Vector3.up * 1.9f, to = foot + Vector3.up * 1.2f; yield return From(near, to, "fallspray-near"); Say(a.Thrown > was, "fallspray: " + (a.Thrown - was) + " bursts of drops"); a.Hide(true); yield return From(near, to, "fallspray-near-without"); a.Hide(false);
            Vector3 far = foot + a.Away * 24f + Vector3.up * 3f; yield return From(far, to, "fallspray-far"); a.Hide(true); yield return From(far, to, "fallspray-far-without"); a.Hide(false); yield return Cost("the spray of the fall", a.Hide, near, to); k.clock.hour = wasHour;
        }
    }
}
