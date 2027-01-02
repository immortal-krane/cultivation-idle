// The vents of the Cinder Widow's crater (CraterVents.cs; -only vents, on a throwaway account): in her fight there are four, each glows two seconds at least before it bursts, there is a
// ring on the ground while it does, and nobody is struck more often than her own blows come. Away from her fight there is none. With -novents it must say FAIL.
using System;
using System.Collections;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void VentsPart() { More["vents"] = t => t.VentsRun(); }

        IEnumerator VentsRun()
        {
            if (!Throwaway("vents")) yield break; var v = CraterVents.Here; var h = Hunts.Here; if (v == null || h == null || !k.Engine.Hunts) { Say(false, "vents: there are none"); yield break; } const string There = "emberWastes";
            Weather.Here.Hold("clear"); k.clock.hour = 10f; var gate = Array.Find(k.places, q => q.region == There && q.id == SaveKeeper.Arrival); if (gate == null) { Say(false, "vents: no arrival in the Ember Wastes"); yield break; } yield return Put(gate.at, gate.facing); yield return Until(() => Land.Of(There) != null && Land.Of(There).sites != null, 60f);
            Say(v.Set == 0, "vents: none away from her"); var lair = Land.Of(There) != null && Land.Of(There).sites != null ? Land.Of(There).sites.Find("terror_emberWastes") : null; if (lair == null) { Say(false, "vents: her lair is not in this build"); yield break; }
            yield return Put(lair.stand, lair.yaw); Quarry she = null; yield return Until(() => { she = h.Herd == null ? null : h.Herd.all.Find(q => q.breed.king && q.Alive); return she != null; }, 40f); if (she == null) { said.Add("LOOK vents: NOT TRIED, the Widow is not in on this account" + (h.Refused.Length > 0 ? ": " + h.Refused : "")); yield break; }
            yield return BladeOut(); int off = h.DrivenOff, blows = 0, was = v.Bursts, seen = 0; float least = 99f, began = -1f, firstBlow = -1f, lastBlow = -1f; int most = 0; bool shot = false, burnt = false; var before = h.Herd.Blow; var herd = h.Herd; herd.Blow = (q, near) => { if (q == she && near) { blows++; if (firstBlow < 0f) firstBlow = Time.time; lastBlow = Time.time; } before(q, near); };
            for (float end = Time.realtimeSinceStartup + 120f; h.DrivenOff == off && h.Herd == herd && she.Alive && v.Bursts < was + 5 && Time.realtimeSinceStartup < end;)
            {
                Vector3 at; most = Mathf.Max(most, v.Set); if (she.Fights && began < 0f) began = Time.time; if (v.Glowing(out at)) { w.steerRun = true; w.steerTo = Beings.Flat(w.transform.position, at) > 0.8f ? at : (Vector3?)null; if (!shot) { shot = true; yield return new WaitForSeconds(1.6f); Snap("vents-glow"); } } else if (!she.Fights && she.Edge(w.transform.position) > 3f) w.steerTo = she.At; else w.steerTo = null;
                if (v.Bursts != was + seen) { seen = v.Bursts - was; least = Mathf.Min(least, v.Glowed); if (!burnt) { burnt = true; yield return new WaitForSeconds(0.3f); Snap("vents-burst"); } } yield return null;
            }
            w.steerTo = null; if (h.Herd == herd) herd.Blow = before; Say(most == 4, "vents: " + most + " in her fight"); Say(seen > 0, "vents: " + seen + " burst, " + v.Caught + " caught somebody who went to stand in them"); if (seen > 0) Say(least >= 2f, "vents: none glowed for less than two seconds, the shortest " + least.ToString("0.00"));
            float every = she.breed.every / Mathf.Max(0.1f, she.hastes), could = blows > 0 ? (lastBlow - firstBlow) / every + 2f : 0f; if (blows > 1) Say(blows <= could, "vents: " + blows + " blows, hers and theirs, in " + (lastBlow - firstBlow).ToString("0.0") + " s; she alone could have struck " + could.ToString("0.0") + " times"); // two: the first one, and one that a vent took before its time
            yield return Put(gate.at, gate.facing); yield return Until(() => v.Set == 0, 20f); Say(v.Set == 0, "vents: none when the fight is over");
        }
    }
}
