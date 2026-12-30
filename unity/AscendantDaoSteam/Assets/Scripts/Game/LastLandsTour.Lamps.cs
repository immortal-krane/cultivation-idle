// The paper lamps by Lampwick (PaperLamps.cs): none at noon, many at night and every one on open water, none in rain, none with the switch.
using System.Collections;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        partial void Lamps() { Add("lamps", LampsRun); }

        IEnumerator LampsRun()
        {
            var l = PaperLamps.Here; if (l == null) { Say(false, "lamps: none in this world"); yield break; }
            var town = System.Array.Find(k.places, q => q.region == "ghostlightFens" && (new Vector2(q.at.x - 2124f, q.at.z - 5120f)).magnitude < 200f); if (town == null) { Say(false, "lamps: no place by Lampwick to stand at"); yield break; }
            Weather.Here.Hold("clear"); k.clock.hour = 12f; yield return Put(town.at, town.facing); yield return new WaitForSeconds(3f); int noon = l.Lit;
            k.clock.hour = 21f; yield return Until(() => l.Lit >= 10, 30f); yield return new WaitForSeconds(3f); int night = l.Lit, dry = 0; Vector3 at, first = Vector3.zero;
            for (int i = 0; i < 24; i++) { if (!l.At(i, out at)) continue; if (first == Vector3.zero) first = at; bool hot; float level = Waters.Over(at, out hot); RaycastHit hit; if (level < -500f || Mathf.Abs(level - at.y) > 0.3f || Physics.Raycast(at + Vector3.up * 0.1f, Vector3.down, out hit, 0.2f, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore)) dry++; }
            Say(noon == 0 && night >= 10 && dry == 0, "lamps by Lampwick: " + noon + " at noon, " + night + " at nine at night, " + dry + " not on open water");
            if (first != Vector3.zero) { var side = (w.transform.position - first); side.y = 0f; yield return From(first + side.normalized * 9f + Vector3.up * 3f, first + Vector3.up * 0.3f, "lamps-near"); }
            yield return Shot("lamps-town"); if (first != Vector3.zero) { var out_ = w.transform.position - first; out_.y = 0f; yield return Cost("lamps at night by Lampwick", off => l.none = off, first + out_.normalized * 9f + Vector3.up * 3f, first + Vector3.up * 0.3f); }
            Weather.Here.Hold("violent:rain"); yield return Until(() => l.Lit == 0, 15f); int rain = l.Lit; Weather.Here.Hold("clear"); yield return Until(() => l.Lit >= 10, 15f); int after = l.Lit; l.none = true; yield return Until(() => l.Lit == 0, 6f); Say(rain == 0 && after >= 10 && l.Lit == 0, "lamps: " + rain + " in rain, " + after + " after it, " + l.Lit + " with the switch"); l.none = false;
        }
    }
}
