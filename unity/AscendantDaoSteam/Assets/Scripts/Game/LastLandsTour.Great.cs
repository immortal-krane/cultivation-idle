// The great snow leopard of the Cloudpiercer Peaks (Herd.Great.cs; -only great): one of its kind is it when it is wished for, never two, as strong as the others by the engine's word. It is looked at, not fought. With
// -nogreatbeast it must say FAIL.
using System.Collections;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void GreatPart() { More["great"] = t => t.GreatRun(); }

        IEnumerator GreatRun()
        {
            var h = Hunts.Here; if (h == null || !k.Engine.Hunts) { Say(false, "great: there are no hunts"); yield break; } const string There = "cloudpiercer"; Weather.Here.Hold("clear"); k.clock.hour = 5f; var gate = System.Array.Find(k.places, q => q.region == There && q.id == SaveKeeper.Arrival); if (gate == null) { Say(false, "great: no arrival"); yield break; }
            yield return Put(gate.at, gate.facing); yield return Until(() => Land.Of(There) != null && Land.Of(There).sites != null, 60f); var l = Land.Of(There); var ground = l != null && l.sites != null ? l.sites.Nearest("hunt", gate.at, 1e6f) : null; if (ground == null) { Say(false, "great: no hunting ground"); yield break; }
            Herd.wishGreat = true; var off = ground.at + (gate.at - ground.at).normalized * 55f; off.y = w.world.CoarseHeight(off.x, off.z) + 2f; yield return Put(off, Beings.Yaw(ground.at - off));
            for (int n = 0; n < 4 && (h.Herd == null || h.Herd.Great == null); n++) { yield return Until(() => h.Herd != null && h.Herd.Great != null, 20f); if (h.Herd != null && h.Herd.Great != null) break; yield return Put(gate.at, gate.facing); yield return Until(() => h.Herd == null, 15f); yield return Put(off, Beings.Yaw(ground.at - off)); } // which kinds come is by lot: another herd
            Herd.wishGreat = false; var g = h.Herd != null ? h.Herd.Great : null; Say(g != null, "great: " + (g != null ? "it is there, " + g.beast.tall.ToString("0.0") + " m tall" : "it has not come, in four herds")); if (g == null) yield break;
            int same = 0; foreach (var q in h.Herd.all) if (q != g && q.Alive && q.breed.id == g.breed.id) { same++; if (g.beast.tall < q.beast.tall * 1.5f) same = -99; } Say(same >= 0, "great: larger than each of the " + Mathf.Max(0, same) + " others of its kind"); if (h.Refused.Length > 0) said.Add("LOOK great: this account may not hunt here: " + h.Refused);
            var at = g.At + Vector3.up * g.beast.tall * 0.6f; var side = g.beast.transform.right * 5f + g.beast.transform.forward * 2.5f; yield return From(at + side + Vector3.up * 0.8f, at, "great-near"); at = g.At + Vector3.up; yield return From(at + side * 4f + Vector3.up * 2f, at, "great-far");
        }
    }
}
