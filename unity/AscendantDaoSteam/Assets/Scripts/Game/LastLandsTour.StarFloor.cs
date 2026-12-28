// The formation in the Nine Star Pavilion's floor turns and glows (-only starfloor), and is gone when one has left.
using System;
using System.Collections;
using System.Linq;
using UnityEngine;
using UnityEngine.InputSystem;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void StarFloorPart() { More["starfloor"] = t => t.StarFloorRun(); }

        IEnumerator StarFloorRun()
        {
            k.Hud.CloseAll(); var hall = k.Spot("soulValley", "nsHall"); if (hall == null) { Say(false, "starfloor: the Nine Star Pavilion is not in this build"); yield break; }
            k.clock.hour = 10f; yield return Put(hall.at, hall.facing);
            // The room is drawn only through its open door or from inside: up to the door, and in.
            Doorway way = null; yield return Until(() => { way = Doorway.All.Where(d => d != null && d.use == "starHall").OrderBy(d => Beings.Flat(d.DoorAt, hall.at)).FirstOrDefault(); return way != null; }, 30f); if (way == null) { Say(false, "starfloor: the hall has no door one can enter by"); yield break; }
            var out_ = way.Outward.normalized; var gate = way.ways.Length > 0 ? way.ways[0].at.position : way.DoorAt; yield return Put(gate + out_ * 2f, Beings.Yaw(-out_)); yield return Until(() => way == null || way.Plan != null, 20f); if (way != null) yield return Put(gate - out_ * 1.6f, Beings.Yaw(-out_)); Say(way != null && way.Inside(w.transform.position), "starfloor: one stands in the hall");
            yield return Until(() => StarFloor.Here != null && StarFloor.Here.Ring != null, 20f); var ring = StarFloor.Here != null ? StarFloor.Here.Ring : null; Say(ring != null, "starfloor: the formation is lit when one comes to the hall"); if (ring == null) yield break;
            var door = Doorway.All.Where(d => d.use == "starHall").OrderBy(d => (d.transform.position - ring.position).sqrMagnitude).First(); float floor = float.MaxValue; foreach (var hit in Physics.RaycastAll(ring.position + Vector3.up * 0.6f, Vector3.down, 1.5f, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore)) floor = Mathf.Min(floor, ring.position.y - hit.point.y);
            Say(floor > 0.02f && floor < 0.12f, "starfloor: it lies " + floor.ToString("0.000") + " m over the floor"); float was = ring.eulerAngles.y; yield return new WaitForSeconds(3f); float went = Mathf.DeltaAngle(was, ring.eulerAngles.y); Say(went > 6f && went < 20f, "starfloor: in three seconds it turned " + went.ToString("0") + " degrees");
            yield return From(ring.position + (door.DoorAt - ring.position).normalized * 2.4f + Vector3.up * 1.9f, ring.position, "starfloor"); var away = k.Spot("soulValley", SaveKeeper.Arrival); if (away != null) yield return Put(away.at, away.facing); yield return new WaitForSeconds(2f); Say(Beings.Flat(w.transform.position, hall.at) > 60f && StarFloor.Here.Ring == null, "starfloor: gone when one has left");
        }
    }
}
