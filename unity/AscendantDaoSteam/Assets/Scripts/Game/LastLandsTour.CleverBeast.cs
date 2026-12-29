// The beast that knows it is followed (CleverBeast.cs): three tracks on the road, it stands by the first only when all three were looked at, it goes when one comes near, and does not come
// back. With -noclever it must say FAIL.
using System.Collections;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void CleverBeastPart() { More["clever"] = t => t.CleverBeastRun(); }

        IEnumerator CleverBeastRun()
        {
            var a = CleverBeast.Here; Vector3 to; if (a == null || !a.Start_(out to)) { Say(false, "clever: no beast leads anybody about, or its road is not in the list"); yield break; } Weather.Here.Hold("clear"); k.clock.hour = 10f;
            var gate = System.Array.Find(k.places, q => q.region == "southernWilds" && q.id == SaveKeeper.Arrival); if (gate == null) { Say(false, "clever: no place in the Wilds"); yield break; } yield return Put(gate.at, gate.facing); yield return Until(() => Land.Of("southernWilds") != null, 60f);
            for (int n = 0; n < 12 && !a.Ready && a.Start_(out to); n++) { int was = a.Stretch; to.y = gate.at.y + 60f; yield return Put(to, 0f); yield return Until(() => a.Ready || a.Stretch != was, 20f); if (!a.Ready && a.Stretch == was) break; } // where it will not do, it tries farther on, and one has to go there
            Say(a.Ready, "clever: its tracks lie on the road, with a spot off it to watch from"); if (!a.Ready) yield break;
            for (int i = 0; i < 3; i++)
            {
                yield return Put(a.Track(i) - a.Heading(i) * 3.2f, Beings.Yaw(a.Heading(i))); k.rig.follow.pitch = 30f; yield return new WaitForSeconds(1.5f); if (Settings.Preset != 0) said.Add("LOOK clever: no prints on this setting, run it on High"); else Say(a.Laid(i) >= 7, "clever: track " + (i + 1) + ", " + a.Laid(i) + " prints"); Say(a.Read(i), "clever: track " + (i + 1) + " was looked at"); yield return Shot("clever-track-" + (i + 1)); if (i < 2) Say(a.Body == null, "clever: no beast yet");
            }
            yield return Until(() => a.Body != null, 12f); if (a.Body == null) { var away = a.Track(0) - a.Post; away.y = 0f; yield return Put(a.Track(0) + away.normalized * 6f, Beings.Yaw(away)); yield return Until(() => a.Body != null, 12f); } Say(a.Body != null, "clever: it stands off the road by the first"); if (a.Body == null) yield break;
            yield return Put(a.Track(0), Beings.Yaw(a.Post - a.Track(0))); k.rig.follow.yaw = Beings.Yaw(a.Post - a.Track(0)); k.rig.follow.pitch = 8f; yield return new WaitForSeconds(2.5f); if (a.Body == null) { Say(false, "clever: it went before one could see it"); yield break; } Say(!a.Gone, "clever: it watches, " + Beings.Flat(a.Body.transform.position, w.transform.position).ToString("0") + " m off"); yield return Shot("clever-watches");
            a.patient = true; yield return Cost("clever beast, while it watches", a.Hide, a.Track(0) + Vector3.up * 2f, a.Post + Vector3.up); a.patient = false; Say(a.Body != null && !a.Gone, "clever: it was there while its cost was taken"); if (a.Body == null) yield break;
            var near = a.Track(0) - a.Post; near.y = 0f; yield return null; Say(!a.Gone, "clever: it still watches before anybody comes near"); yield return Put(a.Post + near.normalized * 10f, Beings.Yaw(-near)); yield return Until(() => a.Gone, 6f); Say(a.Gone, "clever: it goes when one comes near"); yield return Shot("clever-goes"); yield return Until(() => a.Body == null, 45f); yield return Put(a.Track(2), 0f); yield return new WaitForSeconds(5f); Say(a.Body == null, "clever: and it is not seen again");
        }
    }
}
