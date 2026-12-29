// The beast one rides, left standing (Mount.cs): its nose goes into the grass, comes up when a beast that hunts is near, and it lets itself down only later. With -nograzing it must say FAIL.
using System.Collections;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void GrazingPart() { More["grazing"] = t => t.GrazingRun(); }

        IEnumerator GrazingRun()
        {
            var m = FindAnyObjectByType<Mount>(); if (m == null) { Say(false, "grazing: no mount in this save"); yield break; } Weather.Here.Hold("clear"); k.clock.hour = 10f; var gate = System.Array.Find(k.places, q => q.region == "azureFoothills" && q.id == SaveKeeper.Arrival);
            yield return Put(gate.at, gate.facing); yield return Until(() => Sites.Here != null, 60f); var seat = Sites.Here != null ? Sites.Here.Find("seatKnoll") : null; if (seat == null) { Say(false, "grazing: no meadow to stand in"); yield break; }
            yield return Put(seat.stand + Quaternion.Euler(0f, seat.yaw, 0f) * Vector3.forward * 5f, seat.yaw); m.Park(w.transform.position, seat.yaw); yield return Until(() => m.Grazes, 25f); Say(m.Grazes, "grazing: its nose is in the grass");
            k.rig.follow.yaw = Beings.Yaw(m.transform.position - w.transform.position); k.rig.follow.pitch = 12f; yield return new WaitForSeconds(1.5f); yield return Shot("grazing");
            Sites.Site ground = null; float best = float.MaxValue; foreach (var s in Sites.Here.sites) if (s.kind == "hunt") { float d = Beings.Flat(s.at, w.transform.position); if (d < best) { best = d; ground = s; } } if (ground == null) { Say(false, "grazing: no hunting ground"); yield break; }
            yield return Put(ground.stand, ground.yaw); yield return Until(() => Hunts.Here != null && Hunts.Here.Herd != null && Hunts.Here.Herd.all.Count > 0, 40f); Quarry by = null; if (Hunts.Here != null && Hunts.Here.Herd != null) foreach (var q in Hunts.Here.Herd.all) if (by == null && q.Alive && !q.breed.shy && !q.Hushed) by = q;
            if (by == null) { said.Add("LOOK grazing: no beast that hunts was awake on " + ground.id); yield break; } int was = m.Starts; var away = w.transform.position - by.At; away.y = 0f; yield return Put(by.At + away.normalized * 13f, Beings.Yaw(-away)); m.Park(w.transform.position, Beings.Yaw(-away)); yield return Until(() => m.Starts > was, 12f);
            Say(m.Starts > was, "grazing: it starts at a beast near by"); k.rig.follow.yaw = Beings.Yaw(m.transform.position - w.transform.position); yield return new WaitForSeconds(0.6f); yield return Shot("grazing-starts");
        }
    }
}
