// The narrow lanes of the Foothills' town (-only lanes): where the townspeople walk between two walls, how wide it is there, whether one can mount in the
// narrowest that takes the mount's body, whether people walk round the mount left standing in a narrow one, whether the cultivator and the camera get through
// the narrowest, and whether anybody is held there at dusk. About ten minutes.
using System;
using System.Collections;
using System.Collections.Generic;
using System.Linq;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void LanesPart() { More["lanes"] = t => t.LanesRun(); }

        /// <summary>A point of somebody's way with something solid on both sides of it: who walks it, which point of their way, and the free width there.</summary>
        sealed class Lane { public int who, index; public bool home; public Vector3 at, along, middle; public float width; public string walls; }
        const int LaneSolid = FollowCamera.Solid & ~(1 << 2);
        static bool LaneThing(Collider c) { return !(c is CharacterController) && !(c is TerrainCollider) && (Mount.Here == null || !c.transform.IsChildOf(Mount.Here.transform)); }

        static bool LaneWall(Vector3 from, Vector3 way, out RaycastHit nearest)
        {
            nearest = default(RaycastHit); float best = 4f; bool any = false;
            foreach (var h in Physics.RaycastAll(from, way, 4f, LaneSolid, QueryTriggerInteraction.Ignore)) if (LaneThing(h.collider) && h.distance < best) { best = h.distance; nearest = h; any = true; }
            return any;
        }

        static List<Lane> LanesFind(Crowd crowd, Vector3 town)
        {
            var found = new List<Lane>();
            for (int i = 0; i < crowd.people.Length; i++)
                foreach (bool home in new[] { false, true })
                {
                    var p = crowd.people[i]; var way = home ? p.home : p.act <= Crowd.Act.Play ? p.path : null; if (way == null || way.Length < 3) continue;
                    for (int j = 1; j + 1 < way.Length; j++)
                    {
                        if (Low(way[j] - town).magnitude > 150f) continue; var along = Low(way[j + 1] - way[j - 1]); if (along.sqrMagnitude < 0.04f) continue; along.Normalize();
                        var right = Vector3.Cross(Vector3.up, along); var from = way[j] + Vector3.up; RaycastHit a, b; if (!LaneWall(from, right, out a) || !LaneWall(from, -right, out b)) continue;
                        found.Add(new Lane { who = i, index = j, home = home, at = way[j], along = along, middle = way[j] + right * (a.distance - b.distance) * 0.5f, width = a.distance + b.distance, walls = b.collider.name + " and " + a.collider.name });
                    }
                }
            found.Sort((x, y) => x.width.CompareTo(y.width)); return found;
        }

        /// <summary>Somewhere to stand that is off everybody's way, from `least` to `most` metres from a place.</summary>
        static bool LaneAside(Crowd crowd, Vector3 by, float least, float most, out Vector3 stand)
        {
            for (float far = least; far <= most; far += 1f)
                for (int i = 0; i < 16; i++)
                {
                    var p = by + Quaternion.Euler(0f, i * 22.5f, 0f) * Vector3.forward * far; RaycastHit hit; if (!Physics.Raycast(p + Vector3.up * 2f, Vector3.down, out hit, 5f, LaneSolid, QueryTriggerInteraction.Ignore) || hit.normal.y < 0.85f || Mathf.Abs(hit.point.y - by.y) > 1.5f) continue;
                    var at = hit.point; if (Physics.OverlapCapsule(at + Vector3.up * 0.55f, at + Vector3.up * 1.5f, 0.36f, LaneSolid, QueryTriggerInteraction.Ignore).Any(c => !(c is CharacterController))) continue;
                    if (crowd.people.Any(q => q.path.Any(v => Low(v - at).sqrMagnitude < 2.25f) || q.home.Any(v => Low(v - at).sqrMagnitude < 2.25f))) continue;
                    stand = at; return true;
                }
            stand = by; return false;
        }

        /// <summary>The cultivator set down on the floor at a place, to the centimetre.</summary>
        IEnumerator LaneStand(Vector3 at, float yaw)
        {
            yield return Put(at, yaw); RaycastHit hit; if (Physics.Raycast(at + Vector3.up * 1.2f, Vector3.down, out hit, 3f, LaneSolid, QueryTriggerInteraction.Ignore)) at = hit.point;
            var body = w.GetComponent<CharacterController>(); body.enabled = false; w.transform.SetPositionAndRotation(at + Vector3.up * 0.05f, Quaternion.Euler(0f, yaw, 0f)); body.enabled = true; k.rig.follow.yaw = yaw; yield return new WaitForSeconds(0.8f);
        }

        static string LaneTold(Lane l) { return l.width.ToString("0.00") + " m at " + SaveCheck.At(l.at) + " (between " + l.walls + ")"; }

        IEnumerator LanesRun()
        {
            const string Land_ = "azureFoothills"; var gate = k.Spot(Land_, SaveKeeper.Arrival); if (gate == null) { Say(false, "lanes: the Foothills are not in this build"); yield break; }
            Weather.Here.Hold("clear"); float wasHour = k.clock.hour; bool wasRunning = k.clock.running; k.clock.running = false; k.clock.hour = 10f;
            yield return Put(gate.at, gate.facing); yield return Until(() => Land.Of(Land_) != null && Land.Of(Land_).crowd != null, 60f);
            var land = Land.Of(Land_); if (land == null || land.crowd == null) { Say(false, "lanes: nobody lives in the Foothills"); k.clock.hour = wasHour; yield break; }
            var crowd = land.crowd; crowd.SettleAll(); yield return new WaitForSeconds(2f);
            var all = LanesFind(crowd, gate.at); var narrow = new List<Lane>(); foreach (var l in all) if (!narrow.Any(q => Low(q.at - l.at).magnitude < 8f)) narrow.Add(l);
            if (narrow.Count == 0) { said.Add("LOOK lanes: no way of the townspeople has something solid within 4 m on both sides, so there is no lane to try"); k.clock.hour = wasHour; k.clock.running = wasRunning; yield break; }
            for (int i = 0; i < Mathf.Min(3, narrow.Count); i++) said.Add("LOOK lanes: narrow place " + (i + 1) + ": " + LaneTold(narrow[i]) + (narrow[i].home ? ", on person " + narrow[i].who + "'s way home" : ", on person " + narrow[i].who + "'s round"));
            var mount = k.rig.mount; float body = mount != null ? mount.radius * 2f + 0.1f : 1.5f; var wide = narrow.Find(l => l.width >= body);
            if (wide == null) said.Add("LOOK lanes: none of them takes a body of " + body.ToString("0.0") + " m, so mounting and the rest were not tried");
            else { yield return LaneMount(wide); yield return LaneBeast(crowd, all, body); yield return LaneThrough(crowd, wide); }
            yield return LaneDusk(crowd, narrow[0]);
            k.clock.hour = wasHour; k.clock.running = wasRunning; crowd.SettleAll();
        }

        /// <summary>Called and mounted there by the game's own rule (Rig.ToggleMount).</summary>
        IEnumerator LaneMount(Lane l)
        {
            var m = k.rig.mount; if (m == null) { said.Add("LOOK lanes: this cultivator has no mount here, so mounting was not tried"); yield break; }
            yield return LaneStand(l.middle, Quaternion.LookRotation(l.along).eulerAngles.y);
            if (w.riding != null) w.riding.Leave();
            bool up = k.rig.ToggleMount(); string note = k.rig.note;
            if (!up && !note.StartsWith("cannot ride here", StringComparison.Ordinal))
            {
                yield return Until(() => !m.Coming, 40f); yield return new WaitForSeconds(0.5f);
                if (Vector3.Distance(m.transform.position, w.transform.position) > 4f) { m.transform.SetPositionAndRotation(w.transform.position - l.along * 2.5f, Quaternion.LookRotation(l.along)); yield return null; said.Add("LOOK lanes: the called mount did not come into the lane in 40 s; it was set down behind them, to try the rule for mounting"); }
                up = k.rig.ToggleMount(); note = k.rig.note;
            }
            Say(up && w.riding != null, "lanes: in a lane " + l.width.ToString("0.00") + " m wide one can mount (" + note + ")"); yield return Shot("lanes-mounted");
            if (w.riding != null) w.riding.Leave(); yield return new WaitForSeconds(0.8f);
        }

        /// <summary>The mount left standing in a narrow lane a few metres before somebody on their round, as LifeTour does in the open.</summary>
        IEnumerator LaneBeast(Crowd crowd, List<Lane> all, float body)
        {
            var m = k.rig.mount; if (m == null) yield break; var rounds = all.FindAll(l => !l.home && l.width >= body && l.width < 3.2f);
            if (rounds.Count == 0) { said.Add("LOOK lanes: no round goes through a lane that takes the mount and is under 3.2 m, so nobody had to go round it there"); yield break; }
            var was = m.transform.position; var faced = m.transform.rotation; k.clock.hour = 10f; crowd.SettleAll(); Vector3 stand;
            if (!LaneAside(crowd, rounds[0].at, 9f, 20f, out stand)) said.Add("LOOK lanes: nowhere off the ways to watch from; they stand on somebody's way");
            yield return LaneStand(stand, Quaternion.LookRotation(Low(stand - rounds[0].at) + Vector3.forward * 0.01f).eulerAngles.y);
            int tried = 0, through = 0, stopped = 0; float least = 99f, until = Time.realtimeSinceStartup + 180f; var done = new HashSet<int>(); string where = "";
            while (tried < 3 && Time.realtimeSinceStartup < until)
            {
                Lane spot = null;
                foreach (var l in rounds)
                {
                    if (done.Contains(l.who) || crowd.Shown(l.who) == null || crowd.Doing(l.who) != "Work" || Low(l.at - w.transform.position).magnitude < 7f) continue;
                    var path = crowd.people[l.who].path; var at = crowd.Shown(l.who).position; int leg = 0; for (int n = 1; n < path.Length; n++) if ((path[n] - at).sqrMagnitude < (path[leg] - at).sqrMagnitude) leg = n;
                    int ahead = (l.index - leg + path.Length) % path.Length; if (ahead >= 2 && ahead <= 6 && Low(l.at - at).magnitude >= 3.5f) { spot = l; break; }
                }
                if (spot == null) { yield return null; continue; }
                m.transform.SetPositionAndRotation(spot.at, Quaternion.LookRotation(spot.along)); yield return null; if (Low(m.transform.position - spot.at).magnitude > 0.3f) { yield return null; continue; }
                done.Add(spot.who); float end = Time.time + 25f, close = 99f; bool past = false, moved = false;
                while (Time.time < end && !past && crowd.Shown(spot.who) != null)
                {
                    var d = Low(crowd.Shown(spot.who).position - m.transform.position); float along = Vector3.Dot(d, m.transform.forward), beside = Mathf.Abs(Vector3.Dot(d, m.transform.right)); if (Mathf.Abs(along) < 1.2f) close = Mathf.Min(close, beside); past = along > 1.6f; moved |= Low(m.transform.position - spot.at).magnitude > 0.5f; yield return null;
                }
                if (moved) continue; if (!past) { stopped++; where += " person " + spot.who + " did not get past at " + SaveCheck.At(spot.at) + ";"; continue; }
                tried++; if (close < 0.6f) { through++; where += " person " + spot.who + " through it at " + SaveCheck.At(spot.at) + ";"; } least = Mathf.Min(least, close); yield return Shot("lanes-round-" + tried);
            }
            m.transform.SetPositionAndRotation(was, faced);
            if (tried == 0) said.Add("LOOK lanes: nobody walked past the mount in a narrow lane, so that was not tried" + where);
            else Say(through == 0, "lanes: " + tried + " walked past the mount standing in a narrow lane, " + through + " through it; the nearest passed " + least.ToString("0.0") + " m from its middle line" + where);
            if (stopped > 0) said.Add("LOOK lanes: " + stopped + " came to the mount and were not past it after 25 s:" + where);
        }

        /// <summary>The cultivator walks through along the same way, the camera behind them.</summary>
        IEnumerator LaneThrough(Crowd crowd, Lane l)
        {
            var way = l.home ? crowd.people[l.who].home : crowd.people[l.who].path; int first = Mathf.Max(0, l.index - 6), last = Mathf.Min(way.Length - 1, l.index + 6);
            yield return LaneStand(way[first], Quaternion.LookRotation(Low(way[first + 1] - way[first]) + Vector3.forward * 0.001f).eulerAngles.y);
            bool held = false, pictured = false; float inWall = 0f, longest = 0f; string where = "";
            for (int j = first + 1; j <= last && !held; j++)
            {
                float best = float.MaxValue, since = Time.time, end = Time.time + 12f;
                while (Low(way[j] - w.transform.position).magnitude > 0.6f)
                {
                    w.steerTo = way[j]; w.steerRun = false; var to = Low(way[j] - w.transform.position); k.rig.follow.yaw = Mathf.MoveTowardsAngle(k.rig.follow.yaw, Quaternion.LookRotation(to).eulerAngles.y, 90f * Time.deltaTime); yield return null;
                    float far = Low(way[j] - w.transform.position).magnitude; if (far < best - 0.15f) { best = far; since = Time.time; }
                    if (Time.time - since > 3f || Time.time > end) { held = true; where = SaveCheck.At(w.transform.position); break; }
                    var eye = Camera.main.transform.position; var head = w.transform.position + Vector3.up * 1.5f; var line = eye - head;
                    bool inside = Physics.OverlapSphere(eye, 0.05f, LaneSolid, QueryTriggerInteraction.Ignore).Any(LaneThing) || Physics.RaycastAll(head, line.normalized, line.magnitude, LaneSolid, QueryTriggerInteraction.Ignore).Any(h => LaneThing(h.collider));
                    inWall = inside ? inWall + Time.deltaTime : 0f; longest = Mathf.Max(longest, inWall);
                }
                if (!pictured && j >= l.index) { pictured = true; w.steerTo = null; yield return Shot("lanes-through-narrowest"); }
            }
            w.steerTo = null; yield return Shot("lanes-through-end");
            Say(!held, "lanes: the cultivator walks through the lane " + l.width.ToString("0.00") + " m wide" + (held ? " no: held at " + where : ""));
            Say(longest <= 0.5f, "lanes: the camera is not left in or behind a wall on the way (the longest spell of it " + longest.ToString("0.00") + " s, half a second allowed)");
        }

        /// <summary>From six in the evening with the clock at its own pace, beside the narrowest lane, five minutes: who stands still on the way home.</summary>
        IEnumerator LaneDusk(Crowd crowd, Lane l)
        {
            Vector3 stand; if (!LaneAside(crowd, l.at, 3f, 12f, out stand)) said.Add("LOOK lanes: nowhere off the ways beside the narrowest lane; they stand in it, and may be what holds somebody");
            yield return LaneStand(stand, Quaternion.LookRotation(Low(l.at - stand) + Vector3.forward * 0.01f).eulerAngles.y);
            k.clock.hour = 18f; crowd.SettleAll(); yield return new WaitForSeconds(2f); k.clock.running = true;
            var anchor = new Dictionary<int, Vector3>(); var since = new Dictionary<int, float>(); var held = new Dictionary<int, float>(); var place = new Dictionary<int, Vector3>();
            var seen = new HashSet<int>(); var by = new HashSet<int>(); var got = new HashSet<int>(); float end = Time.realtimeSinceStartup + 300f;
            while (Time.realtimeSinceStartup < end)
            {
                yield return null;
                for (int i = 0; i < crowd.people.Length; i++)
                {
                    var t = crowd.Shown(i); var doing = crowd.Doing(i); if (doing == "Home" && seen.Contains(i)) got.Add(i);
                    if (t == null || doing != "Back") { anchor.Remove(i); continue; }
                    seen.Add(i); var at = t.position; if (Low(at - l.at).magnitude < 2f) by.Add(i);
                    Vector3 was; if (!anchor.TryGetValue(i, out was) || Low(at - was).magnitude > 0.25f) { anchor[i] = at; since[i] = Time.time; continue; }
                    float still = Time.time - since[i], most; held.TryGetValue(i, out most); if (still > most) { held[i] = still; place[i] = at; }
                }
                if (seen.Count > 0 && k.clock.hour > 21f && !Enumerable.Range(0, crowd.people.Length).Any(i => crowd.Doing(i) == "Back")) break;
            }
            k.clock.running = false; yield return Shot("lanes-dusk");
            foreach (var h in held) if (h.Value > 6f) said.Add("LOOK lanes: person " + h.Key + " stood " + h.Value.ToString("0") + " s on the way home at " + SaveCheck.At(place[h.Key]) + ", " + Low(place[h.Key] - l.at).magnitude.ToString("0") + " m from the narrowest lane");
            if (seen.Count == 0) { said.Add("LOOK lanes: nobody was seen on the way home from six on, so dusk was not tried"); yield break; }
            if (by.Count == 0) said.Add("LOOK lanes: none of those seen going home came through the narrowest lane");
            int longer = held.Count(h => h.Value > 20f);
            Say(longer == 0, "lanes: at dusk nobody on the way home was held longer than 20 s: " + seen.Count + " seen going home, " + by.Count + " through the narrowest lane, " + got.Count + " got home" + (longer > 0 ? "; " + longer + " were held longer" : ""));
        }
    }
}
