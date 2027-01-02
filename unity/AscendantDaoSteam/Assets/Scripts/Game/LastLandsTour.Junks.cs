// The trading junks of the Thousand Isles (TradeJunks.cs; -only junks): at their moorings before they leave, nothing solid in their way, out at noon and home in the evening. With -nojunks, or in a land that was not built again without them, it must
// say FAIL.
using System.Collections;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void JunksPart() { More["junks"] = t => t.JunksRun(); }

        IEnumerator JunksRun()
        {
            var s = TradeJunks.Here; var gate = System.Array.Find(k.places, q => q.region == "thousandIsles" && q.id == SaveKeeper.Arrival); if (s == null || gate == null) { Say(false, "junks: none in this world"); yield break; } Weather.Here.Hold("clear"); k.clock.hour = 5f;
            yield return Put(gate.at, gate.facing); yield return Until(() => s.Drawn(0) != null || s.Built(0) || s.Lacks(0), 60f); yield return new WaitForSeconds(2f);
            for (int i = 0; i < s.Many; i++) if (s.Built(i) || s.Lacks(i)) Say(false, "junks: number " + (i + 1) + (s.Built(i) ? " is still built into the land" : " has no model ready")); if (s.Drawn(0) == null) { Say(false, "junks: the red one is not at Pearlhaven"); yield break; }
            Say(Level_(s.Drawn(0).position - s.Mooring(0)).magnitude < 1f, "junks: at five in the morning the red one lies at its mooring"); var eye = gate.at + Vector3.up * 5f; yield return From(eye, s.Drawn(0).position + Vector3.up * 5f, "junks-moored");

            // What of their ways is in: water, and nothing solid as wide as a hull.
            int tried = 0; string bad = ""; int mask = FollowCamera.Solid & ~(1 << 2);
            for (int i = 0; i < s.Many; i++) for (float m = 0f; m < s.Length(i); m += 8f)
            {
                var p = s.Point(i, m); if (!w.world.ReadyRound(p, 12f)) continue; tried++; bool hot; float top = Waters.Over(p, out hot);
                if (hot || top < -5f) bad += " no water " + (i + 1) + "/" + m.ToString("0"); else if (Physics.CheckSphere(p + Vector3.up * (top + 3.4f), 3f, mask, QueryTriggerInteraction.Ignore)) bad += " something solid " + (i + 1) + "/" + m.ToString("0"); else if (Physics.Raycast(p + Vector3.up * top, Vector3.down, 1.8f, mask, QueryTriggerInteraction.Ignore)) bad += " too shallow " + (i + 1) + "/" + m.ToString("0");
            }
            Say(tried > 20 && bad == "", "junks: " + tried + " spots of their ways tried from Pearlhaven" + (bad == "" ? ", all open" : ":" + bad));

            k.clock.hour = 7.3f; yield return new WaitForSeconds(1f); var was = s.Drawn(0) != null ? s.Drawn(0).position : Vector3.zero; yield return new WaitForSeconds(3f); if (s.Drawn(0) == null) { Say(false, "junks: the red one is gone at seven"); yield break; }
            var step = Level_(s.Drawn(0).position - was); Say(step.magnitude > 2f && step.magnitude < 20f && Vector3.Angle(step, Level_(s.Drawn(0).forward)) < 12f, "junks: under way it goes " + (step.magnitude / 3f).ToString("0.0") + " m a second, bow first"); Say(s.Drawn(0).GetComponentsInChildren<Collider>().Length == 0 || System.Array.TrueForAll(s.Drawn(0).GetComponentsInChildren<Collider>(), c => !c.enabled), "junks: nothing of it is solid");
            var side = s.Drawn(0).right * 34f + s.Drawn(0).forward * 16f + Vector3.up * 7f; yield return From(s.Drawn(0).position + side, s.Drawn(0).position + Vector3.up * 5f, "junks-sailing"); yield return From(eye, s.Drawn(0).position + Vector3.up * 5f, "junks-leaves");
            k.clock.hour = 20f; yield return new WaitForSeconds(2f); Say(s.Drawn(0) != null && Level_(s.Drawn(0).position - s.Mooring(0)).magnitude < 1f, "junks: and at eight in the evening it is home");
        }
    }
}
