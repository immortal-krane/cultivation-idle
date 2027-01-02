// Qi gathered in a house on the snow comes as round lights, and out before its door as flakes of frost (QiSigns.cs; -only roomflakes). With -flakesindoors it must say FAIL.
using System.Collections;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void RoomFlakesPart() { More["roomflakes"] = t => t.RoomFlakesRun(); }

        IEnumerator RoomFlakesRun()
        {
            var qi = w.GetComponent<QiSigns>(); var gate = System.Array.Find(k.places, q => q.region == "frostpeak" && q.id == SaveKeeper.Arrival); if (qi == null || gate == null) { Say(false, "roomflakes: no qi or no Frostpeak in this world"); yield break; }
            Weather.Here.Hold("clear"); k.clock.hour = 12f; yield return Put(gate.at, gate.facing); Doorway d = null;
            yield return Until(() => { float best = 400f; d = null; foreach (var o in Doorway.All) { if (o == null || o.Great || o.cutOff != "" || string.IsNullOrEmpty(o.room) || !LandColours.Snowy(o.DoorAt)) continue; float off = Level_(o.DoorAt - gate.at).magnitude; if (off < best) { best = off; d = o; } } return d != null; }, 40f);
            if (d == null) { Say(false, "roomflakes: no house on the snow within 400 m of where one arrives"); yield break; } var door = d.DoorAt; var out_ = d.Outward.normalized; string title = d.title;
            qi.Always = true; yield return Put(door + out_ * 5f, Turn_(-out_)); yield return Until(() => qi.Showing > 0.2f, 12f); if (qi.Showing <= 0.2f) { qi.Always = false; Say(false, "roomflakes: no qi came before the door"); yield break; }
            Say(qi.Shown == 2 || k.rig.follow.indoors, "roomflakes: out before " + title + " it comes as flakes (" + qi.Shown + ")"); yield return Shot("roomflakes-out");
            qi.Always = false; yield return Put(door - out_ * 1.6f, Turn_(-out_)); yield return Until(() => qi.Showing <= 0f && d != null && d.Loaded && k.rig.follow.indoors, 15f); if (!k.rig.follow.indoors) { Say(false, "roomflakes: not under its roof"); yield break; }
            qi.Always = true; yield return Until(() => qi.Showing > 0.2f, 12f); Say(qi.Showing > 0.2f && qi.Shown == 0, "roomflakes: in the room it comes as round lights (" + qi.Shown + ")"); yield return Shot("roomflakes-in"); qi.Always = false;
        }
    }
}
