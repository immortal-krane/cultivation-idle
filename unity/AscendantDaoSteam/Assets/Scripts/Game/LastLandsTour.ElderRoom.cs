// Two elders' rooms of the Azure Cloud sect (-only elderroom): each shows signs of who lives there, the two differ, and nothing stands where somebody goes. FAILS with -noelder.
using System.Collections;
using System.Collections.Generic;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void ElderRoomPart() { More["elderroom"] = t => t.ElderRoomRun(); }

        IEnumerator ElderRoomRun()
        {
            var was = w.transform.position; float wasYaw = k.rig.follow.yaw, wasHour = k.clock.hour; k.Hud.CloseAll(); k.clock.hour = 10f; if (Weather.Here != null) Weather.Here.Hold("clear");
            var doors = new List<Vector3>();
            foreach (var p in k.places)
            {
                if (p.region != "azureFoothills") continue; yield return Put(p.at, p.facing);
                foreach (var o in Doorway.All) if (o != null && o.use == "quarters" && doors.Count < 2 && !doors.Exists(q => (q - o.DoorAt).sqrMagnitude < 4f)) doors.Add(o.DoorAt);
                if (doors.Count >= 2) break;
            }
            Say(doors.Count >= 2, "elderroom: " + doors.Count + " elders' rooms found in the sect, two are wanted");
            var signs = new List<string>();
            foreach (var door in doors)
            {
                yield return Put(door + Vector3.up * 0.5f, 0f); Doorway d = null; yield return Until(() => { d = Doorway.All.Find(o => o != null && o.use == "quarters" && (o.DoorAt - door).sqrMagnitude < 4f); return d != null; }, 20f);
                if (d == null) { Say(false, "elderroom: a door found before does not come in again"); continue; }
                var out_ = d.Outward.normalized; var gate = d.ways.Length > 0 ? d.ways[0].at.position : d.DoorAt; yield return Put(gate + out_ * 2f, Beings.Yaw(-out_)); yield return Until(() => d == null || d.Plan != null, 20f);
                if (d == null || d.Plan == null) { Say(false, "elderroom: the room does not come in"); continue; }
                yield return Put(gate - out_ * 1.6f, Beings.Yaw(-out_));
                var plan = d.Plan; var sign = ""; int count = 0; string wrong = ""; Transform first = null;
                foreach (Transform c in plan.transform)
                {
                    if (!c.name.StartsWith("Elder ")) continue; count++; if (first == null) first = c; var p = c.localPosition; sign += c.name + " " + p.x.ToString("0.0") + " " + p.z.ToString("0.0") + " " + c.GetComponent<MeshFilter>().sharedMesh.name + "; ";
                    if (c.name.StartsWith("Elder scroll")) continue;
                    var b = c.GetComponent<MeshFilter>().sharedMesh.bounds; var mid = p + c.localRotation * b.center; var half = c.localRotation * b.extents; float hx = Mathf.Abs(half.x), hz = Mathf.Abs(half.z);
                    foreach (var q in plan.places)
                    {
                        bool on = Mathf.Abs(q.at.x - mid.x) < hx + 0.2f && Mathf.Abs(q.at.z - mid.z) < hz + 0.2f;
                        if (q.way != null) for (int i = 0; i < q.way.Length; i++) on |= ElderRoom.Cuts(q.way[i], i + 1 < q.way.Length ? q.way[i + 1] : q.at, mid.x - hx - 0.25f, mid.z - hz - 0.25f, mid.x + hx + 0.25f, mid.z + hz + 0.25f);
                        if (on) { wrong += " " + c.name + " stands by a place or on a way (" + q.act + ");"; break; }
                    }
                }
                signs.Add(sign); Say(count >= 2 && wrong.Length == 0, "elderroom: " + d.title + " has " + count + " signs (" + sign + ")" + wrong);
                if (first != null) yield return From(plan.transform.TransformPoint(plan.transform.InverseTransformPoint(w.transform.position) + Vector3.up * 1.9f), first.position, "elderroom-" + signs.Count);
            }
            Say(signs.Count >= 2 && signs[0].Length > 0 && signs[0] != signs[1], "elderroom: the two rooms differ");
            k.clock.hour = wasHour; yield return Put(was, wasYaw); k.rig.follow.yaw = wasYaw;
        }
    }
}
