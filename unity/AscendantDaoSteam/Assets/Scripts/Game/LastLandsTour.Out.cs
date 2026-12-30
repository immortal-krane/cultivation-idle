// A mount set down beside somebody who stands before a small house stands outside it (Mount.cs, Find).
using System.Collections;
using System.Linq;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void OutPart() { More["out"] = t => t.OutRun(); }

        IEnumerator OutRun()
        {
            var m = FindAnyObjectByType<Mount>(); if (m == null) { Say(false, "out: no mount in this save"); yield break; }
            var gate = System.Array.Find(k.places, q => q.region == "azureFoothills" && q.id == SaveKeeper.Arrival); Weather.Here.Hold("clear"); k.clock.hour = 10f; yield return Put(gate.at, gate.facing); yield return new WaitForSeconds(1f); int tried = 0, stood = 0; string wrong = ""; var was = m.transform.position; var turned = m.transform.rotation;
            foreach (var d in Doorway.All)
            {
                if (d == null || d.Great || Vector3.Distance(d.DoorAt, w.transform.position) > 90f) continue; tried++;
                foreach (float off in new[] { 0.4f, 1.2f, 2f }) for (int i = 0; i < 8; i++) { if (!m.Beside(d.DoorAt + d.Outward.normalized * off, i * 45f)) continue; stood++; if (d.Inside(m.transform.position)) { wrong += " " + d.title; i = 8; } }
            }
            m.transform.SetPositionAndRotation(was, turned);
            // And set down inside one, as by a save made at a counter: the beast is not in there with them.
            int rooms = 0; foreach (var d in Doorway.All.ToArray()) { if (rooms == 4) break; if (d == null || d.Great || Vector3.Distance(d.DoorAt, gate.at) > 90f) continue; string title = d.title; yield return Put(d.DoorAt - d.Outward.normalized * 1.6f, gate.facing); if (d == null || !d.Inside(w.transform.position)) continue; rooms++; if (Mount.Indoors(m.transform.position)) wrong += " " + title + " (with them)"; }
            if (rooms == 0) said.Add("LOOK out: no house was got into"); Say(tried > 0 && stood > 0 && wrong == "", "out: before " + tried + " small houses it was set down " + stood + " times, never inside" + (wrong == "" ? "" : ", but in" + wrong));
        }
    }
}
