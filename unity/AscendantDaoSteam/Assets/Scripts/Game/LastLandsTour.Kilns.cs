// The Soul Kilns (Changed.cs, Hearths.cs; -only kilns): both chimneys smoke while the fires burn, and neither once they are out. With -kilnsmoke it must say FAIL.
using System.Collections;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void KilnsPart() { More["kilns"] = t => t.KilnsRun(); }

        IEnumerator KilnsRun()
        {
            if (Hearths.Here == null) { Say(false, "kilns: nothing draws smoke"); yield break; } Weather.Here.Hold("clear"); k.clock.hour = 12f; Vector3 one = new Vector3(2759.97f, 0f, -3060.9f), two = new Vector3(2729.16f, 0f, -3071.71f), stand = new Vector3(2745f, 0f, -3035f); stand.y = w.world.CoarseHeight(stand.x, stand.z) + 2f;
            yield return Put(stand, Beings.Yaw((one + two) * 0.5f - stand)); Changed fires = null; yield return Until(() => { foreach (var c in Changed.All) if (c.kind == "smokeOff" && Beings.Flat(c.transform.position, one) < 6f) fires = c; return fires != null; }, 30f);
            if (fires == null) { Say(false, "kilns: nothing there says that the fires are out"); yield break; }
            if (School.Shows(fires.place, fires.id) == 1) said.Add("LOOK kilns: this save has put the fires out already, so they are not seen burning");
            else { yield return Until(() => Hearths.Here.Out(one, 4f) > 0.6f && Hearths.Here.Out(two, 4f) > 0.6f, 15f); Say(Hearths.Here.Out(one, 4f) > 0.6f && Hearths.Here.Out(two, 4f) > 0.6f, "kilns: both chimneys smoke while the fires burn"); yield return Shot("kilns-burn"); }
            fires.tried = true; fires.Veil(false); yield return Until(() => Hearths.Here.Out(one, 4f) + Hearths.Here.Out(two, 4f) <= 0.01f, 15f); float left = Mathf.Max(Hearths.Here.Out(one, 4f), Hearths.Here.Out(two, 4f)); Say(left <= 0.01f, "kilns: no smoke when the fires are out, " + left.ToString("0.00") + " left"); yield return new WaitForSeconds(6f); yield return Shot("kilns-out"); fires.tried = false;
        }
    }
}
