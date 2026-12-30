// The three that live in water (Herd.Water), on their hunting grounds (-only swimmers): each has water under it when it has come and while
// it roams, and somebody who wades up to it is noticed and struck at. With -dryfish they lie where they lay before, and this has to FAIL.
using System;
using System.Collections;
using System.Linq;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void SwimmersPart() { More["swimmers"] = t => t.SwimmersRun(); }

        /// <summary>How much water lies over the land's own ground there; far below nought where there is no ground to be found.</summary>
        static float Depth(Vector3 p)
        {
            RaycastHit hit; if (!Physics.Raycast(p + Vector3.up * 30f, Vector3.down, out hit, 70f, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore) || !(hit.collider is TerrainCollider)) return -99f;
            bool hot; return Waters.Over(hit.point, out hot) - hit.point.y;
        }

        IEnumerator SwimmersRun()
        {
            Weather.Here.Hold("clear"); k.clock.hour = 10f;
            yield return Swimmer("willowmere", "goldenCarpKing"); yield return Swimmer("leviathanCoast", "abyssalLeviathan"); yield return Swimmer("thousandIsles", "reefShark");
        }

        IEnumerator Swimmer(string region, string id)
        {
            var gate = k.Spot(region, SaveKeeper.Arrival); if (gate == null) { said.Add("LOOK swimmers: " + region + " is not in this build"); yield break; }
            yield return Put(gate.at, gate.facing); yield return Until(() => Land.Of(region) != null && Land.Of(region).sites != null, 60f); var land = Land.Of(region); if (land == null || land.sites == null) { Say(false, "swimmers: " + region + " has no sites"); yield break; }
            var h = Hunts.Here; Quarry q = null; Sites.Site ground = null; bool lives = false;
            foreach (var s in land.sites.sites.Where(o => o.kind == "hunt").ToArray())
            {
                yield return Put(s.stand, s.yaw); yield return Until(() => h.Herd != null && h.Herd.ground.id == s.id, 20f); if (h.Herd == null || h.Herd.ground.id != s.id || !h.Herd.breeds.Exists(b => b.id == id)) continue;
                lives = true; ground = s; var place = land.sites.Find(s.id + "King"); if (h.Herd.breeds.Exists(b => b.id == id && b.king) && place != null) yield return Put(place.stand, place.yaw);
                yield return Until(() => h.Herd != null && h.Herd.all.Exists(o => o.Alive && o.breed.id == id), 90f); q = h.Herd != null ? h.Herd.all.Find(o => o.Alive && o.breed.id == id) : null; if (q != null) break;
            }
            if (q == null)
            {
                if (lives && h.Refused.Length > 0) said.Add("LOOK swimmers: " + region + "'s " + id + " is not to be hunted on this save: " + h.Refused);
                else if (lives) Say(false, "swimmers: no " + id + " came to " + ground.name + " in a minute and a half"); else said.Add("LOOK swimmers: no ground of " + region + " woke with a " + id);
                yield break;
            }

            // One whose place is watched comes home on its own feet from up to 95 m off, over dry land: it has come when it goes about by its home.
            Func<float> fromHome = () => { var d = q.At - q.home; d.y = 0f; return d.magnitude; };
            yield return Until(() => !q.Alive || q.mode == Quarry.Mode.Roam && fromHome() < 5f, 90f);
            if (!q.Alive || q.mode != Quarry.Mode.Roam || fromHome() >= 5f) { said.Add("LOOK swimmers: " + q.breed.name + " was not at home in a minute and a half: " + (q.Alive ? q.mode + ", " + fromHome().ToString("0") + " m from it, at " + SaveCheck.At(q.At) : "dead")); yield break; }

            // As it came, and for twenty seconds of going about. One that has noticed somebody may come out after them: that is not counted.
            float came = Depth(q.At), least = 99f, end = Time.realtimeSinceStartup + 20f; int looks = 0; while (Time.realtimeSinceStartup < end && q.Alive) { if (q.mode == Quarry.Mode.Roam) { looks++; least = Mathf.Min(least, Depth(q.At)); } yield return new WaitForSeconds(0.25f); }
            Say(came > 0.1f && (looks == 0 || least > 0.1f), "swimmers: " + q.breed.name + " (" + q.beast.tall.ToString("0.0") + " m high) came to " + came.ToString("0.0") + " m of water in " + region + (looks > 0 ? ", and in " + (looks / 4) + " s of roaming had " + least.ToString("0.0") + " m under it at the least" : ""));
            if (looks < 20) said.Add("LOOK swimmers: " + q.breed.name + " roamed for less than five of the twenty seconds, so little was seen of that");
            if (!q.Alive) yield break; var eye = q.At + (gate.at - q.At).normalized * (q.beast.deep + 6f); eye.y = Mathf.Max(q.At.y, eye.y) + 4f; yield return From(eye, q.At + Vector3.up * q.beast.tall * 0.4f, "swimmers-" + id);
            if (h.Refused.Length > 0) { said.Add("LOOK swimmers: nobody may hunt in " + region + " on this save, so it was not come to: " + h.Refused); yield break; }

            // Up to it on foot, from the shallows nearest to it: at most a metre of water, some way outside what it notices.
            Vector3 shore = Vector3.zero; for (float r = 4f; r <= 40f && shore == Vector3.zero; r += 2f) for (int i = 0; i < 16; i++) { var p = q.home + Quaternion.Euler(0f, i * 22.5f, 0f) * Vector3.forward * r; float deep = Depth(p); if (deep > 1f || deep < -20f || q.Edge(p) < 12f) continue; shore = p; break; }
            if (shore == Vector3.zero) { Say(false, "swimmers: nowhere to stand within 40 m of " + q.breed.name); yield break; }
            int off = h.DrivenOff, blows = q.blows; yield return Put(shore, Quaternion.LookRotation(new Vector3(q.At.x - shore.x, 0f, q.At.z - shore.z)).eulerAngles.y); float near = 99f; bool saw = false, drew = false; end = Time.realtimeSinceStartup + 45f;
            while (Time.realtimeSinceStartup < end && !drew && q.Alive && h.DrivenOff == off)
            {
                near = Mathf.Min(near, q.Edge(w.transform.position)); saw |= q.Fights; drew |= q.mode == Quarry.Mode.Wind || q.blows > blows; w.steerTo = q.At; k.rig.follow.yaw = Quaternion.LookRotation(new Vector3(q.At.x - w.transform.position.x, 0f, q.At.z - w.transform.position.z)).eulerAngles.y; yield return null;
            }
            w.steerTo = null; Say(saw && drew, "swimmers: waded up to " + near.ToString("0.0") + " m from the side of " + q.breed.name + ", in " + Mathf.Max(0f, Depth(w.transform.position)).ToString("0.0") + " m of water: it " + (saw ? "noticed them" : "never noticed them") + (drew ? " and drew back for a blow" : " and never drew back for a blow")); yield return Shot("swimmers-" + id + "-near");
            yield return Put(gate.at, gate.facing);
        }
    }
}
