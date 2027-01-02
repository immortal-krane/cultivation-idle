// The light of the Fens that leads (FenLights.Leads.cs; -only fenlead): it comes before whoever walks in the dark, it is nearer to a place than they are, they come nearer to that place by following it, and there is
// none by day. With -noleadlight it must say FAIL.
using System.Collections;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void FenLeadPart() { More["fenlead"] = t => t.FenLeadRun(); }

        IEnumerator FenLeadRun()
        {
            var f = FenLights.Here; if (f == null) { Say(false, "fenlead: the Fens have no lights"); yield break; } Weather.Here.Hold("clear"); k.clock.hour = 22f; var gate = System.Array.Find(k.places, q => q.region == "ghostlightFens" && q.id == SaveKeeper.Arrival); if (gate == null) { Say(false, "fenlead: no arrival"); yield break; }
            yield return Put(gate.at, gate.facing); yield return Until(() => Land.Of("ghostlightFens") != null, 60f); yield return new WaitForSeconds(3f);
            for (int turn = 0; turn < 8 && !f.Leading; turn++) { w.steerTo = w.transform.position + Quaternion.Euler(0f, gate.facing + 45f * turn, 0f) * Vector3.forward * 20f; f.SoonLead(); yield return Until(() => f.Leading, 9f); } w.steerTo = null; Say(f.Leading, "fenlead: one comes before whoever walks in the dark"); if (!f.Leading) yield break;
            float far = Beings.Flat(w.transform.position, f.Goal), its = Beings.Flat(f.LedAt, f.Goal); Say(its < far, "fenlead: the place is " + far.ToString("0") + " m off, and " + its.ToString("0") + " from the light"); yield return From(w.transform.position + Vector3.up * 1.7f, f.LedAt + Vector3.up * 1.4f, "fenlead");
            int was = f.Arrived; for (float end = Time.realtimeSinceStartup + 90f; f.Leading && Time.realtimeSinceStartup < end;) { w.steerTo = f.LedAt; yield return null; } w.steerTo = null; float now = Beings.Flat(w.transform.position, f.Goal); Say(now < far - 15f || f.Arrived > was, "fenlead: " + (far - now).ToString("0") + " m nearer after following it" + (f.Arrived > was ? ", and it went out by the place" : "")); yield return Shot("fenlead-followed");
            k.clock.hour = 11f; yield return Until(() => !f.Leading, 10f); Say(!f.Leading, "fenlead: none by day");
        }
    }
}
