// Stairs, walked as a player walks them (-only stairways): the flights inside great houses and towers by Cloudrest and in two other lands,
// and a climb of the sect's long stair. Each is walked up and down at a walk and once at a run. Proven: nobody is held on a flight, the
// body does not jump in height, and the camera is not inside a wall. How the feet sit on the drawn steps, and how the view looks on a
// turn, are numbers and pictures to judge: the ground indoors that a ray finds is the stair's slope, not its drawn steps.
using System.Collections;
using System.Collections.Generic;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void StairWaysPart() { More["stairways"] = t => t.StairWaysRun(); }

        const int StairSolid = FollowCamera.Solid & ~(1 << 2);
        /// <summary>A way over stairs, from bottom to top. `flight[i]`: the leg that ends at point i is a stair.</summary>
        sealed class StairRoad { public readonly List<Vector3> way = new List<Vector3>(); public readonly List<bool> flight = new List<bool>(); public void Add(Vector3 p, bool stair) { way.Add(p); flight.Add(stair); } }
        float stairStill, stairAway, stairSecs, stairBetween, stairWalled, stairNear, stairSpin, stairLeap, stairLastY, stairOwnYaw, stairOwnPitch; int stairLeaps, stairGround, stairSamples; bool stairHad, stairThere;

        static float StairFlat(Vector3 a, Vector3 b) { a.y = b.y = 0f; return Vector3.Distance(a, b); }

        void StairClear() { stairStill = stairAway = stairSecs = stairBetween = stairWalled = stairSpin = stairLeap = 0f; stairNear = 99f; stairLeaps = stairGround = stairSamples = 0; stairHad = false; }

        /// <summary>At the end of a frame, when body and camera are where the picture has them.</summary>
        void StairLook()
        {
            var cam = Camera.main; if (cam == null) return; var eye = cam.transform; var at = w.transform.position; var head = at + Vector3.up * 1.5f; float dt = Time.deltaTime; var f = k.rig.follow;
            stairSecs += dt; stairNear = Mathf.Min(stairNear, Vector3.Distance(eye.position, head));
            RaycastHit h; if (Physics.Linecast(head, eye.position, out h, StairSolid, QueryTriggerInteraction.Ignore) && !h.transform.IsChildOf(w.transform)) stairBetween += dt;
            foreach (var c in Physics.OverlapSphere(eye.position, 0.12f, StairSolid, QueryTriggerInteraction.Ignore)) if (!(c is CharacterController) && !c.transform.IsChildOf(w.transform)) { stairWalled += dt; break; }
            float yaw = Mathf.DeltaAngle(f.yaw, eye.eulerAngles.y), pitch = Mathf.DeltaAngle(f.pitch, eye.eulerAngles.x); // what is left once the check's own turning is taken off
            if (stairHad)
            {
                if (dt > 0.004f) stairSpin = Mathf.Max(stairSpin, Mathf.Max(Mathf.Abs(Mathf.DeltaAngle(stairOwnYaw, yaw)), Mathf.Abs(Mathf.DeltaAngle(stairOwnPitch, pitch))) / dt);
                float by = Mathf.Abs(at.y - stairLastY); if (by > 0.45f) { stairLeaps++; stairLeap = Mathf.Max(stairLeap, by); }
            }
            stairHad = true; stairOwnYaw = yaw; stairOwnPitch = pitch; stairLastY = at.y;
            if (Physics.Raycast(at + Vector3.up * 0.4f, Vector3.down, out h, 1f, StairSolid, QueryTriggerInteraction.Ignore)) { stairSamples++; if (h.collider is TerrainCollider) stairGround++; }
        }

        /// <summary>Led to a point, the view turning the way they walk. The longest they stand in one place while led is kept, apart for stairs and for the rest.</summary>
        IEnumerator StairLeg(Vector3 to, bool run, bool stair)
        {
            var from = w.transform.position; var on = to - from; on.y = 0f; float end = Time.time + 6f + on.magnitude * 2f; on.Normalize(); var late = new WaitForEndOfFrame();
            var anchor = from; float since = Time.time; w.steerRun = run;
            while (Time.time < end && StairFlat(w.transform.position, to) > 0.15f)
            {
                var d = to - w.transform.position; d.y = 0f; if (Vector3.Dot(d, on) < 0f && d.magnitude < 0.5f) break;
                w.steerTo = w.transform.position + d.normalized * (d.magnitude + 0.45f);
                if (d.magnitude > 0.5f) k.rig.follow.yaw = Mathf.MoveTowardsAngle(k.rig.follow.yaw, Quaternion.LookRotation(d).eulerAngles.y, 160f * Time.deltaTime);
                yield return late; StairLook();
                if ((w.transform.position - anchor).magnitude > 0.12f) { anchor = w.transform.position; since = Time.time; continue; }
                float still = Time.time - since; if (StairFlat(w.transform.position, to) <= 0.6f && still > 0.2f) break; // at the point, against what stands behind it
                if (stair) stairStill = Mathf.Max(stairStill, still); else stairAway = Mathf.Max(stairAway, still);
                if (still > 2.5f) break;
            }
            stairThere = StairFlat(w.transform.position, to) <= 0.6f; w.steerTo = null; w.steerRun = false; yield return null;
        }

        /// <summary>The flights of one building: foot and head of every slope in it, found by rays on the slope itself (as RoomTour.Flights does).</summary>
        static List<Vector3[]> StairFlights(Doorway d)
        {
            var all = new List<Vector3[]>(); var root = d.Great ? d.transform.parent : d.transform;
            foreach (var c in root.GetComponentsInChildren<MeshCollider>())
            {
                if (!c.name.Contains("_RAMP") || !d.Under(c.bounds.center)) continue;
                var b = c.sharedMesh.bounds; var t = c.transform; Vector3 foot = Vector3.zero, head = Vector3.zero; float most = 0.2f;
                foreach (var along in new[] { new Vector3(b.extents.x - 0.05f, 0, 0), new Vector3(0, 0, b.extents.z - 0.05f) })
                {
                    Vector3 p = t.TransformPoint(b.center + along), q = t.TransformPoint(b.center - along); RaycastHit hp, hq; float over = c.bounds.max.y + 1f;
                    if (!c.Raycast(new Ray(new Vector3(p.x, over, p.z), Vector3.down), out hp, 60f) || !c.Raycast(new Ray(new Vector3(q.x, over, q.z), Vector3.down), out hq, 60f)) continue;
                    float rise = Mathf.Abs(hp.point.y - hq.point.y); if (rise <= most) continue; most = rise; bool up = hp.point.y > hq.point.y; foot = up ? hq.point : hp.point; head = up ? hp.point : hq.point;
                }
                if (most > 0.2f) all.Add(new[] { foot, head });
            }
            all.Sort((a, b) => a[0].y.CompareTo(b[0].y)); return all;
        }

        /// <summary>Flights that follow one another (the next foot by the last head) are one way, with its landings and turns.</summary>
        static List<StairRoad> StairRoads(List<Vector3[]> flights)
        {
            var left = new List<Vector3[]>(flights); var roads = new List<StairRoad>();
            while (left.Count > 0)
            {
                var one = left[0]; left.RemoveAt(0); var road = new StairRoad(); var on = one[1] - one[0]; on.y = 0f; on = on.normalized * 0.4f; road.Add(one[0] - on, false); road.Add(one[0], false); road.Add(one[1], true);
                while (true)
                {
                    var head = road.way[road.way.Count - 1]; int next = left.FindIndex(q => Mathf.Abs(q[0].y - head.y) < 0.5f && StairFlat(q[0], head) < 4f); if (next < 0) break;
                    one = left[next]; left.RemoveAt(next); road.Add(one[0], false); road.Add(one[1], true); on = one[1] - one[0]; on.y = 0f; on = on.normalized * 0.4f;
                }
                road.Add(road.way[road.way.Count - 1] + on, false); roads.Add(road);
            }
            return roads;
        }

        /// <summary>Up and down at a walk, then at a run, then a stand on a step with the toes measured.</summary>
        IEnumerator StairWalk(string what, string tag, StairRoad road, bool indoor)
        {
            var way = road.way; int n = way.Count, narrow = -1; float tight = 99f;
            for (int i = 2; i + 2 < n; i++) if (road.flight[i] && road.flight[i + 2]) { float turn = Vector3.Angle(Vector3.ProjectOnPlane(way[i] - way[i - 1], Vector3.up), Vector3.ProjectOnPlane(way[i + 2] - way[i + 1], Vector3.up)), gap = StairFlat(way[i], way[i + 1]); if (turn > 45f && gap < tight) { tight = gap; narrow = i; } }
            bool tried = false; string fault = null; StairClear();
            for (int go = 0; go < 2 && fault == null; go++)
            {
                bool run = go == 1; var first = way[1] - way[0]; float yaw = Quaternion.LookRotation(new Vector3(first.x, 0f, first.z)).eulerAngles.y;
                w.Teleport(way[0] + Vector3.up * 0.1f, yaw); k.rig.follow.yaw = yaw; yield return new WaitForSeconds(1.5f);
                if (Mathf.Abs(w.transform.position.y - way[0].y) > 0.8f) { said.Add("LOOK stairways " + what + ": no standing at the foot (" + SaveCheck.At(way[0]) + "), so it was not tried"); break; }
                tried = true; stairHad = false; int shot = 0;
                for (int i = 1; i < n && fault == null; i++)
                {
                    yield return StairLeg(way[i], run, road.flight[i]);
                    if (road.flight[i] && w.transform.position.y < way[i].y - 0.4f) fault = "did not get up the flight to " + SaveCheck.At(way[i]) + (run ? " at a run" : "") + " (" + (way[i].y - w.transform.position.y).ToString("0.0") + " m short)";
                    else if (!road.flight[i] && !stairThere && i < n - 1) { said.Add("LOOK stairways " + what + ": the straight way between two flights is not open at " + SaveCheck.At(way[i]) + "; set down there"); w.Teleport(way[i] + Vector3.up * 0.1f, k.rig.follow.yaw); stairHad = false; yield return new WaitForSeconds(0.5f); }
                    if (!run && road.flight[i] && fault == null) { yield return new WaitForSeconds(0.4f); yield return Shot(tag + (i == narrow ? "-narrow" : "-landing" + shot++)); stairHad = false; }
                }
                for (int i = n - 2; i >= 1 && fault == null; i--)
                {
                    bool stair = road.flight[i + 1]; yield return StairLeg(way[i], run, stair);
                    if (stair && w.transform.position.y > way[i].y + 0.5f) fault = "did not get down to " + SaveCheck.At(way[i]) + (run ? " at a run" : "") + " (" + (w.transform.position.y - way[i].y).ToString("0.0") + " m above it)";
                    else if (!stair && !stairThere) { said.Add("LOOK stairways " + what + ": the way down between two flights is not open at " + SaveCheck.At(way[i]) + "; set down there"); w.Teleport(way[i] + Vector3.up * 0.1f, k.rig.follow.yaw); stairHad = false; yield return new WaitForSeconds(0.5f); }
                }
            }
            if (!tried) yield break;
            Say(fault == null && stairStill <= 0.7f, "stairways " + what + ": " + (fault ?? "up and down at a walk and at a run") + "; held on a stair " + stairStill.ToString("0.0") + " s at the longest (0.7 is the most)");
            if (stairAway > 0.7f) said.Add("LOOK stairways " + what + ": held " + stairAway.ToString("0.0") + " s on the level between or beside the flights");
            Say(stairLeaps == 0, "stairways " + what + ": " + stairLeaps + " jumps of more than 0.45 m in height between two pictures" + (stairLeaps > 0 ? ", the largest " + stairLeap.ToString("0.00") + " m" : ""));
            Say(stairWalled <= 0.3f, "stairways " + what + ": the camera in a wall for " + stairWalled.ToString("0.00") + " s of " + stairSecs.ToString("0") + " (0.3 is the most)");
            said.Add("LOOK stairways " + what + ": something solid between camera and head for " + (stairSecs > 0f ? stairBetween / stairSecs * 100f : 0f).ToString("0") + " % of the way, the camera nearest " + stairNear.ToString("0.00") + " m, it turns by itself " + stairSpin.ToString("0") + " degrees a second at the quickest" + (indoor ? "" : "; " + (stairSamples > 0 ? stairGround * 100 / stairSamples : 0) + " % of the frames had the bare ground underfoot"));
            // Standing on a step, half way up the first flight.
            int s = road.flight.IndexOf(true); if (s < 1) yield break; var foot = way[s - 1]; var mid = (foot + way[s]) * 0.5f; var dir = Vector3.ProjectOnPlane(way[s] - foot, Vector3.up).normalized;
            w.Teleport(foot - dir * 0.3f + Vector3.up * 0.1f, Quaternion.LookRotation(dir).eulerAngles.y); k.rig.follow.yaw = Quaternion.LookRotation(dir).eulerAngles.y; yield return new WaitForSeconds(0.5f);
            stairHad = false; yield return StairLeg(mid, false, true); yield return new WaitForSeconds(1.5f);
            if (StairFlat(w.transform.position, mid) > 0.8f || w.figure == null) { said.Add("LOOK stairways " + what + ": could not stop half way up, so the toes on a step were not measured"); yield break; }
            yield return new WaitForEndOfFrame(); string toes = "";
            foreach (var side in new[] { "Left", "Right" })
            {
                var toe = Figure.Find(w.figure.transform, side + "ToeBase"); RaycastHit hit;
                if (toe != null && Physics.Raycast(toe.position + Vector3.up * 0.35f, Vector3.down, out hit, 1.2f, StairSolid, QueryTriggerInteraction.Ignore)) toes += side.ToLowerInvariant() + " " + (toe.position.y - hit.point.y).ToString("0.00") + " m, "; else toes += side.ToLowerInvariant() + " not measured, ";
            }
            said.Add("LOOK stairways " + what + ": standing half way up, the toes over what a ray finds under them: " + toes + (indoor ? "that is the stair's slope; the drawn steps are in the picture" : "picture"));
            var across = new Vector3(dir.z, 0f, -dir.x); var at = w.transform.position; yield return From(at + across * 2.2f + Vector3.up * 0.5f, at + Vector3.up * 0.3f, tag + "-standing");
        }

        /// <summary>The buildings with stairs whose tiles are in: towers and great houses first.</summary>
        List<Doorway> StairHouses(HashSet<string> seen)
        {
            var found = new List<Doorway>(); var roots = new HashSet<Transform>();
            var all = new List<Doorway>(Doorway.All); all.Sort((a, b) => a.Great != b.Great ? a.Great ? -1 : 1 : StairFlat(a.DoorAt, w.transform.position).CompareTo(StairFlat(b.DoorAt, w.transform.position)));
            foreach (var d in all)
            {
                if (d == null || d.joined || seen.Contains(d.title) || !roots.Add(d.Great ? d.transform.parent : d.transform) || StairFlat(d.DoorAt, w.transform.position) > 150f) continue;
                if (StairFlights(d).Count > 0) found.Add(d);
            }
            return found;
        }

        /// <summary>A building's flights, at most two ways of them.</summary>
        IEnumerator StairHouse(Doorway d, string land, int number)
        {
            k.rig.follow.yaw = Quaternion.LookRotation(-d.Outward).eulerAngles.y; w.Teleport(d.DoorAt + d.Outward * 2.5f + Vector3.up * 0.2f, k.rig.follow.yaw);
            yield return Until(() => d == null || d.Ready, 20f); if (d == null || !d.Ready) { said.Add("LOOK stairways: a house in " + land + " never had its room in"); yield break; }
            yield return new WaitForSeconds(1f); var roads = StairRoads(StairFlights(d)); said.Add("LOOK stairways: " + d.title + " in " + land + " has " + roads.Count + " ways of stairs, " + Mathf.Min(2, roads.Count) + " walked");
            for (int i = 0; i < roads.Count && i < 2 && d != null; i++) yield return StairWalk(d.title + ", way " + i, "stairways-" + land + "-" + number + "-" + i, roads[i], true);
        }

        IEnumerator StairWaysRun()
        {
            var follow = k.rig.follow; var was = w.transform.position; float wasYaw = follow.yaw, wasPitch = follow.pitch, wasHour = k.clock.hour; if (Weather.Here != null) Weather.Here.Hold("clear"); k.clock.hour = 10f;
            var seen = new HashSet<string>(); int lands = 0, houses = 0;
            foreach (var land in new[] { "azureFoothills", "redDust", "thousandIsles", "willowmere", "emberWastes", "mirageSands", "frostpeak" })
            {
                bool home = land == "azureFoothills"; if (!home && lands >= 2) break; int got = 0, most = home ? 3 : 1, stops = 0;
                var places = new List<NamedPlace>(); var gate = k.Spot(land, SaveKeeper.Arrival); if (gate != null) places.Add(gate);
                foreach (var p in k.places) if (p.region == land && !p.underground && p != gate && (!home || p.id.StartsWith("sect:"))) places.Add(p);
                foreach (var p in places)
                {
                    if (got >= most || stops >= (home ? 6 : 4)) break; stops++; yield return Put(p.at, p.facing);
                    foreach (var d in StairHouses(seen)) { if (got >= most || d == null) break; seen.Add(d.title); yield return StairHouse(d, land, got); got++; if (home && got < most) break; /* the next from another place, where there is one */ }
                }
                houses += got; if (got > 0 && !home) lands++;
                if (got == 0) said.Add("LOOK stairways: no building with stairs was found by " + stops + " places of " + land);
            }
            if (houses == 0) Say(false, "stairways: no building with stairs was found at all"); else said.Add("LOOK stairways: " + houses + " buildings tried, " + lands + " of 2 other lands had one");
            yield return StairOutdoor();
            follow.pitch = wasPitch; k.clock.hour = wasHour; yield return Put(was, wasYaw); follow.yaw = wasYaw;
        }

        /// <summary>The sect's way from its gate up (the points of Bench.World.cs, SectWay): its steepest 30 m is the flight.</summary>
        IEnumerator StairOutdoor()
        {
            float[] sect = { 627.3f, 680.8f, 630f, 715f, 654.1f, 734.7f, 677f, 753.4f, 712f, 782f, 709f, 804.4f, 705.1f, 833.7f, 700f, 872f, 721.4f, 889.1f, 764.5f, 923.6f, 800f, 952f };
            var first = EN(sect[0], 0f, sect[1]); first.y = w.world.CoarseHeight(first.x, first.z) + 1f; yield return Put(first, 0f);
            var line = new List<Vector3>();
            for (int i = 0; i + 3 < sect.Length; i += 2)
            {
                var a = EN(sect[i], 0f, sect[i + 1]); var b = EN(sect[i + 2], 0f, sect[i + 3]); int n = Mathf.CeilToInt(Vector3.Distance(a, b) / 3f);
                for (int j = 0; j < n; j++) line.Add(Vector3.Lerp(a, b, j / (float)n));
            }
            int best = -1; float rise = 3f; for (int i = 0; i + 10 < line.Count; i++) { float r = w.world.CoarseHeight(line[i + 10].x, line[i + 10].z) - w.world.CoarseHeight(line[i].x, line[i].z); if (r > rise) { rise = r; best = i; } }
            if (best < 0) { said.Add("LOOK stairways: no climb was found on the sect's way, so the outdoor stair was not tried"); yield break; }
            var start = line[best]; start.y = w.world.CoarseHeight(start.x, start.z) + 1f; yield return Put(start, 0f);
            var road = new StairRoad(); float y = w.transform.position.y;
            for (int i = best; i <= best + 10; i++)
            {
                RaycastHit hit; var p = line[i]; if (!Physics.Raycast(new Vector3(p.x, y + 6f, p.z), Vector3.down, out hit, 14f, StairSolid, QueryTriggerInteraction.Ignore)) { said.Add("LOOK stairways: no ground found on the sect's stair at " + SaveCheck.At(p)); yield break; }
                road.Add(hit.point, i > best); y = hit.point.y;
            }
            yield return StairWalk("the sect's long stair, " + (road.way[road.way.Count - 1].y - road.way[0].y).ToString("0.0") + " m up from " + SaveCheck.At(road.way[0]), "stairways-sect", road, false);
        }
    }
}
