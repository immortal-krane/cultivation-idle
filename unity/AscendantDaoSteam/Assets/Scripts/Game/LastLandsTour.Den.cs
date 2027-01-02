// The wolves of the Wolf's Den (Hunts.Dens.cs; -only den): they are there, on its floor and inside its walls, one comes for whoever comes near, is fought down there and falls, and one who goes out is in the open again with none of
// them behind. `den-driven`, after it, lets them bring the player down: to where they arrived, in the light. Both only with a cultivator made to be thrown away. With -noden it must say FAIL.
using System.Collections;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void DenPart() { More["den"] = t => t.DenRun(false); More["den-driven"] = t => t.DenRun(true); }

        IEnumerator DenRun(bool driven)
        {
            string name = driven ? "den-driven" : "den"; if (!Throwaway(name)) yield break; Hands_(); var h = Hunts.Here; if (h == null || !k.Engine.Hunts) { Say(false, name + ": no hunts in this build"); yield break; }
            k.clock.hour = 10f; var by = new Vector3(-760f, 0f, -640f); by.y = w.world.CoarseHeight(by.x, by.z) + 3f; yield return Put(by, 0f); Underground u = null; yield return Until(() => { u = Underground.All.Find(q => q.room.EndsWith("/cavernDen") && Vector3.Distance(q.transform.position, by) < 220f); return u != null; }, 40f); if (u == null) { Say(false, name + ": the Wolf's Den is not where it was laid, by 760 east, 640 north"); yield break; }
            yield return Before(u); yield return WalkIn(u, 30f); if (Underground.Now != u) { Say(false, name + ": not taken in"); yield break; }
            yield return Until(() => h.Herd != null && h.Herd.ground.kind == Herd.Den && h.Herd.all.Count > 0, 15f); var herd = h.Herd; if (herd == null || herd.ground.kind != Herd.Den || herd.all.Count == 0) { Say(false, name + ": nothing lives in it"); yield break; }
            yield return new WaitForSeconds(3f); int n = 0, off = 0; var frame = u.Plan.transform; foreach (var q in herd.all) { n++; RaycastHit floor; if (!Physics.Raycast(q.At + Vector3.up, Vector3.down, out floor, 2f, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore) || Mathf.Abs(floor.point.y - q.At.y) > 0.3f) off++; } Say(off == 0, name + ": " + n + " of them, " + off + " not on the floor"); if (h.Refused.Length > 0) { Say(false, name + ": may not hunt here: " + h.Refused); yield break; }

            // The nearest to the way in lies in the hollow on the right, sixteen metres in. They walk there by the run's own bends.
            Quarry foe = null; float near = 99f; foreach (var q in herd.all) { float d = Vector3.Distance(q.home, u.Plan.transform.TransformPoint(new Vector3(-8.6f, 0.95f, -15.8f))); if (d < near) { near = d; foe = q; } } yield return Shot(name + "-run");
            foreach (var p in new[] { new Vector3(1.2f, 0.2f, -7f), new Vector3(-2.4f, 0.7f, -13f) }) { var to = frame.TransformPoint(p); w.steerTo = to; yield return Until(() => Level_(w.transform.position - to).magnitude < 0.8f || h.Threatened, 12f); w.steerTo = null; if (h.Threatened) break; }
            k.rig.follow.yaw = Turn_(Level_(foe.At - w.transform.position)); yield return BladeOut(); yield return Until(() => h.Threatened, 10f); if (!h.Threatened && foe.Alive) { said.Add("LOOK " + name + ": it did not come by itself, they went up to it"); yield return UpTo(foe, 3f, 10f); yield return Until(() => h.Threatened, 5f); }
            Say(h.Threatened, name + ": one of them comes for whoever is near"); var at = foe.At + Vector3.up * 0.6f; Snap(name + "-fight");
            if (driven)
            {
                int downs = h.DrivenOff; yield return Until(() => h.DrivenOff > downs, 240f); if (h.DrivenOff == downs) { said.Add("LOOK den-driven: in four minutes they did not bring the player down, so that was not tried"); yield break; }
                yield return new WaitForSeconds(2f); yield return Until(() => !k.rig.Holding, 60f); yield return new WaitForSeconds(3f); var sky = DayClock.Now != null ? DayClock.Now.light : null; var gate = System.Array.Find(k.places, q => q.region == "azureFoothills" && q.id == SaveKeeper.Arrival);
                Say(Underground.Now == null && (sky == null || sky.deep < 0.01f) && gate != null && Level_(w.transform.position - gate.at).magnitude < 90f, "den-driven: brought down below, they stand where they arrived, in the light"); yield return Shot("den-driven"); yield break;
            }
            int fell = h.Felled; yield return ToTheEnd(h, foe, 90f); Say(h.Felled > fell && h.FelledLast == "greyWolf", "den: a wolf falls under the ground" + (h.LastGot.Length > 0 ? ", and leaves " + h.LastGot : "")); yield return Shot("den-fallen");
            bool empty = true; for (float end = Time.time + 8f; Time.time < end;) { if (herd == h.Herd && herd.all.Exists(q => q != foe && q.home == foe.home)) empty = false; yield return null; } Say(empty, "den: its hollow stays empty for a while");
            yield return Until(() => !h.Threatened, 20f); if (u.Pass(false)) { yield return Until(() => Underground.Now == null && !u.Moving, 10f); yield return new WaitForSeconds(3f); Say(Underground.Now == null && !h.Threatened && (h.Herd == null || h.Herd.ground.kind != Herd.Den), "den: out again, and none of them is behind"); } else Say(false, "den: they cannot get out");
        }
    }
}
