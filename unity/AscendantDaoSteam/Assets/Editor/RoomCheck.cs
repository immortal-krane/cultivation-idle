// Goes into every open building of the Foothills and walks the player's body from the street in at the door, to each
// seat, bed, stove and counter on every floor, and out again (FoothillsRooms.cs). The way is found over the colliders
// themselves, so a stool in a doorway or a stair with no room at its head shows as a place nobody can reach.
// Writes unity/out/room-check.txt and, with "look", pictures of every room to unity/out/rooms/.
using System.Collections.Generic;
using System.IO;
using System.Linq;
using AscendantDao.Game;
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;

namespace AscendantDao.EditorTools
{
    public static class RoomCheck
    {
        const float Cell = 0.1f;
        const string Out = "../out/rooms/";

        [MenuItem("Ascendant Dao/World/Check the insides")]
        public static void Run() { Check(false); }
        [MenuItem("Ascendant Dao/World/Check the insides and take pictures")]
        public static void Look() { Check(true); }

        /// <summary>Only those the last report found wrong; writes unity/out/room-check-again.txt.</summary>
        [MenuItem("Ascendant Dao/World/Check again the insides found wrong")]
        public static void Again() { Check(false, new HashSet<string>(File.ReadAllLines("../out/room-check.txt").Where(l => l.StartsWith("WRONG")).Select(l => l.Substring(7, l.LastIndexOf(" (", l.IndexOf("): sill")) - 7)))); }

        static void Check(bool look, HashSet<string> only = null)
        {
            var alone = new HashSet<Transform>(); var wrong = new HashSet<Transform>(); /* each building once, however many wings and faults */ var report = new List<string>(); int bad = 0, seats = 0, doors = 0;
            var tiles = FoothillsBuilder.OpenWorld();
            foreach (var q in tiles) if (File.ReadAllText(q.scene).Contains("Rooms/")) EditorSceneManager.OpenScene(q.scene, OpenSceneMode.Additive);
            // A door may look over the edge of its tile, on to one that has no room of its own: that one is wanted too, or there is no ground before the door.
            foreach (var p in Object.FindObjectsByType<Doorway>(FindObjectsSortMode.None).Select(d => d.DoorAt).ToArray())
                foreach (var q in tiles) if (q.a * 256f < p.x + 14f && q.a * 256f + 256f > p.x - 14f && q.b * 256f < p.z + 14f && q.b * 256f + 256f > p.z - 14f && !EditorSceneManager.GetSceneByPath(q.scene).isLoaded) EditorSceneManager.OpenScene(q.scene, OpenSceneMode.Additive);
            foreach (var q in tiles) if (q.far != null) q.far.enabled = false; // as the game does once a tile is in
            var all = Object.FindObjectsByType<Doorway>(FindObjectsSortMode.None).OrderBy(d => d.title).ToArray();
            foreach (var d in all)
            {
                var room = (GameObject)PrefabUtility.InstantiatePrefab(Resources.Load<GameObject>(d.room), d.transform);
                room.GetComponent<RoomPlan>().Solidify();
                if (d.shut != null) d.shut.enabled = false;
                foreach (var w in d.ways) { if (w.shut != null) w.shut.enabled = false; for (int i = 0; i < w.leaves.Length; i++) w.leaves[i].localRotation *= Quaternion.Euler(0, i == 0 ? -84f : 84f, 0); }
                foreach (var l in d.leaves) l.localRotation *= Quaternion.Euler(0, l == d.leaves[0] ? -84f : 84f, 0);
            }
            foreach (var c in Object.FindObjectsByType<Collider>(FindObjectsSortMode.None)) if (!(c is TerrainCollider) && !VillageCheck.Solid(c)) c.enabled = false; // the camera's own shapes
            Physics.SyncTransforms();
            var pictured = new HashSet<string>(); // one house of each room
            if (look) { Directory.CreateDirectory(Out); foreach (var f in Directory.GetFiles(Out, "*.png")) File.Delete(f); }
            foreach (var d in all)
            {
                if (only != null && !only.Contains(d.title)) continue;
                doors++;
                var plan = d.GetComponentInChildren<RoomPlan>(); var fwd = d.Outward; var front = d.Front;
                float sill = d.DoorAt.y; var start = front.DoorAt + fwd * (d.Great ? front.ways[0].step : d.kind == Doorway.Kind.Shop ? 2.4f : d.kind == Doorway.Kind.Teahouse ? 3f : d.kind == Doorway.Kind.Inn ? 5.6f * d.transform.localScale.z : 1.8f); if (d.Great) for (float s = front.ways[0].step; s > 0.35f && Physics.CheckCapsule(start + Vector3.up * 0.69f, start + Vector3.up * 1.45f, 0.4f, FollowCamera.Solid, QueryTriggerInteraction.Ignore); s -= 0.1f) start = front.DoorAt + fwd * (s - 0.1f); // a door on a gallery: begin on its boards, not in its rail
                RaycastHit hit; if (Physics.Raycast(start + Vector3.up * 1.6f, Vector3.down, out hit, 5f, FollowCamera.Solid, QueryTriggerInteraction.Ignore)) start.y = hit.point.y;
                var from = new Dictionary<Vector3Int, Vector3Int>(); var at = new Dictionary<Vector3Int, Vector3>(); Flood(d, false, start, from, at);
                // Not one step indoors: the spot before the door is on a neighbour's stone foot. Begin nearer the door or half a step aside, as one would come in; that one gets away from the door into the open is still asked for below.
                for (int k = 0; !d.Great && k < 12 && !at.Values.Any(p => d.Under(p)); k++)
                {
                    var s = front.DoorAt + fwd * (1.6f - 0.2f * (k / 3)) + d.transform.right * new[] { 0f, 0.4f, -0.4f }[k % 3]; if (Physics.Raycast(s + Vector3.up * 1.6f, Vector3.down, out hit, 5f, FollowCamera.Solid, QueryTriggerInteraction.Ignore)) s.y = hit.point.y;
                    from.Clear(); at.Clear(); Flood(d, false, s, from, at); if (at.Values.Any(p => d.Under(p))) start = s;
                }
                var from2 = new Dictionary<Vector3Int, Vector3Int>(); var at2 = new Dictionary<Vector3Int, Vector3>(); Flood(d, true, start, from2, at2);
                var fine = new Dictionary<Vector3Int, Vector3>[2]; var fineFrom = new Dictionary<Vector3Int, Vector3Int>[2];
                float reach = Reach(d); int inside = at.Values.Count(p => d.Inside(p)), up = at.Values.Count(p => d.Inside(p) && p.y > sill + 2f); int got = 0; var faults = new List<string>();
                for (int k = 0; k < d.ways.Length; k++) if (!at.Values.Any(p => Flat(p - d.ways[k].at.position) < 0.5f && Mathf.Abs(p.y - d.ways[k].at.position.y) < 0.4f)) { bad++; faults.Add("door " + k + " at " + d.transform.InverseTransformPoint(d.ways[k].at.position).ToString("0.0") + " cannot be walked through"); }
                if (d.Great && plan.places.Length == 0) { bad++; faults.Add("no places in its room, so nothing shows that one can walk in it"); }
                for (int i = 0; i < plan.places.Length; i++)
                {
                    seats++; var want = d.transform.TransformPoint(plan.places[i].at); if (plan.places[i].act == "sleep") want.y -= 0.5f;
                    string name = plan.places[i].act + " " + i + " at " + plan.places[i].at.ToString("0.0"), fault = null; var tries = new List<string>(); // what stopped each of the four, for the last one alone may be stopped by something else
                    // Two ways to look for the way there (keeping clear of a stair's side, or not); the body has to walk it there and back.
                    // What that misses is looked for once more on a grid twice as fine: a gap a body just fits through can fall between the coarse one's steps.
                    for (int look2 = 0; look2 < 4; look2++)
                    {
                        if (look2 >= 2 && fine[look2 - 2] == null) { fineFrom[look2 - 2] = new Dictionary<Vector3Int, Vector3Int>(); fine[look2 - 2] = new Dictionary<Vector3Int, Vector3>(); Flood(d, look2 == 2, start, fineFrom[look2 - 2], fine[look2 - 2], 0.4f, Cell * 0.5f); }
                        var A = look2 == 0 ? at2 : look2 == 1 ? at : fine[look2 - 2]; var F = look2 == 0 ? from2 : look2 == 1 ? from : fineFrom[look2 - 2]; float near = float.MaxValue; var end = default(Vector3Int);
                        foreach (var kv in A) if (Mathf.Abs(kv.Value.y - want.y) < 0.6f) { float m = Away(kv.Value, want, plan.places[i].act == "sleep" ? d.transform.TransformVector(plan.places[i].facing) * 1.7f : Vector3.zero); if (m < near) { near = m; end = kv.Key; } } // a bed: anywhere along it
                        if (near > (plan.places[i].act == "sleep" ? 1.6f : 1.25f)) { fault = near > 99f ? "its floor is never reached" : "nearest " + near.ToString("0.0") + " m"; tries.Add(fault); continue; }
                        var way = new List<Vector3>(); for (var c = end; ; c = F[c]) { way.Add(A[c]); if (F[c] == c) break; }
                        way.Reverse(); fault = Walk(d, way); way.Reverse(); if (fault == null) fault = Walk(d, way);
                        if (fault == null) break; tries.Add(fault);
                    }
                    // Of two ways as long as each other it takes the first it finds, and that one may cross a corner a finger too high for a body. Round the spots
                    // it stuck at there may be another; the body has to walk that one there and back as well.
                    shunned.Clear();
                    for (int round = 0; fault != null && fault.StartsWith("stuck") && round < 8; round++)
                    {
                        shunned.Add(stuckAt); var F = new Dictionary<Vector3Int, Vector3Int>(); var A = new Dictionary<Vector3Int, Vector3>(); Flood(d, false, start, F, A); float near = float.MaxValue; var end = default(Vector3Int);
                        foreach (var kv in A) if (Mathf.Abs(kv.Value.y - want.y) < 0.6f) { float m = Away(kv.Value, want, plan.places[i].act == "sleep" ? d.transform.TransformVector(plan.places[i].facing) * 1.7f : Vector3.zero); if (m < near) { near = m; end = kv.Key; } }
                        if (near > (plan.places[i].act == "sleep" ? 1.6f : 1.25f)) break;
                        var way = new List<Vector3>(); for (var c = end; ; c = F[c]) { way.Add(A[c]); if (F[c] == c) break; }
                        way.Reverse(); fault = Walk(d, way); way.Reverse(); if (fault == null) fault = Walk(d, way);
                    }
                    shunned.Clear();
                    if (fault != null) { bad++; for (int k = 0; k < tries.Count; k++) faults.Add(name + ", look " + (k + 1) + " of 4: " + tries[k]); } else got++;
                }
                // And from the door a body gets away into the open, or the house is shut in by what stands round it.
                float away = 0f; foreach (var p in at.Values) if (!d.Under(p)) away = Mathf.Max(away, Flat(p - d.transform.position));
                // On a rock in the sea, or up a tree, the land's plan says so of that one building: that it can be left is then for the eye to judge, and the report names it.
                bool cutOff = d.Great && d.cutOff != "" && d.cutOffReach > 0f; float must = cutOff ? d.cutOffReach : reach - 0.5f;
                if (d.Great && d.cutOff != "" && !cutOff) { bad++; faults.Add("the plan sets it apart (" + d.cutOff + ") and does not say how far one must get: `cutOffReach`"); }
                if (away < must) { var f3 = new Dictionary<Vector3Int, Vector3Int>(); var a3 = new Dictionary<Vector3Int, Vector3>(); Flood(d, false, start, f3, a3, 0.36f); foreach (var p in a3.Values) if (!d.Under(p)) away = Mathf.Max(away, Flat(p - d.transform.position)); } // a narrow lane: just the player's own width
                if (cutOff) { alone.Add(d.transform.parent); report.Add("LOOK   " + d.title + ": stands apart, says the plan (" + d.cutOff + "); one gets " + away.ToString("0.0") + " m from its middle and must get " + must.ToString("0.0")); }
                if (away < must) { var ends = at.Values.Where(p => !d.Inside(p)).OrderByDescending(p => Flat(p - d.transform.position)).ToList(); var l = new List<string>(); foreach (int s in new[] { 1, -1 }) { var e = ends.OrderByDescending(p => s * Vector3.Dot(p - d.DoorAt, d.transform.right)).First(); var g = e + d.transform.right * s * 0.45f; RaycastHit h; l.Add((s > 0 ? "right" : "left") + " end " + Flat(e - d.DoorAt).ToString("0.0") + " m from the door at " + e.ToString("0.0") + ", against " + Near(e, d.transform.right * s) + ", the ground on from it " + (Physics.Raycast(g + Vector3.up * 1.6f, Vector3.down, out h, 4f, FollowCamera.Solid, QueryTriggerInteraction.Ignore) ? (h.point.y - e.y).ToString("0.00") + " " + h.collider.name : "none")); } faults.Add("from the door one gets only " + away.ToString("0.0") + " m away: " + string.Join("; ", l)); }
                foreach (var b in d.Great ? new[] { d.within }.Concat(d.also).ToArray() : new[] { new Bounds(new Vector3(d.within.center.x, d.door.y, d.within.center.z), new Vector3(d.within.size.x, 0f, d.within.size.z)) })
                foreach (float fx in new[] { -0.85f, -0.5f, 0f, 0.5f, 0.85f })
                    foreach (float fz in new[] { -0.9f, -0.5f, 0f, 0.5f, 0.9f })
                    {
                        var p = d.transform.TransformPoint(new Vector3(b.center.x + fx * b.extents.x, b.min.y, b.center.z + fz * b.extents.z));
                        foreach (var t in Terrain.activeTerrains) { var l = p - t.transform.position; if (l.x < 0 || l.z < 0 || l.x > t.terrainData.size.x || l.z > t.terrainData.size.z) continue; float over = t.SampleHeight(p) + t.transform.position.y - p.y; if (over > -0.02f) faults.Add("the ground comes " + over.ToString("0.00") + " m up through the floor at " + fx + ", " + fz); }
                    }
                if (d.Great) Flights(d, faults);
                if (faults.Count > 0) wrong.Add(d.Great ? d.transform.parent : d.transform);
                report.Add((faults.Count == 0 ? "ok     " : "WRONG  ") + d.title + " (" + d.room.Substring(6) + "): sill " + (sill - start.y).ToString("0.00") + " m over the street, " + got + " of " + plan.places.Length + " places walked to and back, " + (inside * Cell * Cell).ToString("0") + " sq m of floor to walk on" + (up > 0 ? ", " + (up * Cell * Cell).ToString("0") + " of it upstairs" : ""));
                foreach (var f in faults) report.Add("         " + f);
                if (faults.Count > 0) { var before = new List<string>(); foreach (float m in new[] { 0.6f, 1.2f, 1.8f }) { var p = d.DoorAt + fwd * m; RaycastHit g; string ground = Physics.Raycast(p + Vector3.up * 1.6f, Vector3.down, out g, 5f, FollowCamera.Solid, QueryTriggerInteraction.Ignore) ? (g.point.y - sill).ToString("0.00") + " " + g.collider.name : "none"; p.y = g.point.y; before.Add(m + " m out: ground " + ground + ", against " + Near(p + Vector3.up * 0.1f, fwd)); } report.Add("         before the door: " + string.Join("; ", before)); }
                if (look && (pictured.Add(d.room) || cutOff)) Pictures(d, plan, report);
            }
            report.Insert(0, "Insides: " + doors + " open buildings, " + seats + " places, " + bad + " not reached" + (alone.Count > 0 ? "; " + alone.Count + " stand apart, to be looked at" : "") + "; " + wrong.Count + " buildings WRONG");
            File.WriteAllLines(only != null ? "../out/room-check-again.txt" : "../out/room-check.txt", report);
            Debug.Log("[RoomCheck] done: " + report[0]);
            EditorSceneManager.NewScene(NewSceneSetup.EmptyScene);
        }

        static float Away(Vector3 p, Vector3 a, Vector3 along) { float t = along.sqrMagnitude < 0.01f ? 0f : Mathf.Clamp01(Vector3.Dot(p - a, along) / along.sqrMagnitude); return Flat(p - a - along * t); }
        static float Flat(Vector3 v) { v.y = 0; return v.magnitude; }
        /// <summary>How far from a building's middle the check looks: 12 m, or a little past the corners of a great hall.</summary>
        static float Reach(Doorway d) { return Mathf.Max(12f, (d.Great ? d.about : Flat(d.within.extents)) + 3f); }

        /// <summary>Every spot a body can get to from `start`, a step of 0.3 m up or down at a time, in and just before the building.</summary>
        static readonly List<Vector3> shunned = new List<Vector3>(); static Vector3 stuckAt;

        static void Flood(Doorway d, bool clear, Vector3 start, Dictionary<Vector3Int, Vector3Int> from, Dictionary<Vector3Int, Vector3> at, float wide = 0.4f, float cell = Cell)
        {
            float reach = Reach(d); var axis = d.transform.rotation; var queue = new Queue<Vector3Int>(); var first = new Vector3Int(0, 0, 0);
            from[first] = first; at[first] = start; queue.Enqueue(first);
            while (queue.Count > 0)
            {
                var c = queue.Dequeue(); var p = at[c];
                foreach (var s in new[] { new Vector2Int(1, 0), new Vector2Int(-1, 0), new Vector2Int(0, 1), new Vector2Int(0, -1) })
                {
                    var q = start + axis * new Vector3((c.x + s.x) * cell, 0, (c.z + s.y) * cell); q.y = p.y; RaycastHit h;
                    if (Flat(q - d.transform.position) > reach || shunned.Exists(o => Flat(o - q) < 0.4f && Mathf.Abs(o.y - q.y) < 0.6f)) continue;
                    if (!Physics.SphereCast(q + Vector3.up * 0.75f, 0.12f, Vector3.down, out h, 1.2f, FollowCamera.Solid, QueryTriggerInteraction.Ignore) || Mathf.Abs(h.point.y - p.y) > (h.collider.name.Contains("_RAMP") ? 0.2f : 0.31f)) continue; // up a stair from its foot, not over its side
                    q.y = h.point.y;
                    if (Physics.CheckCapsule(q + Vector3.up * (h.collider.name.Contains("_RAMP") ? 0.75f : 0.69f), q + Vector3.up * (h.collider.name.Contains("_RAMP") ? 1.58f : 1.45f), d.Under(q) ? 0.37f : wide, FollowCamera.Solid, QueryTriggerInteraction.Ignore)) continue; // on a slope a body stands a little higher
                    if (clear && !h.collider.name.Contains("_RAMP") && Physics.OverlapCapsule(q + Vector3.up * 0.47f, q + Vector3.up * 1.45f, 0.37f, FollowCamera.Solid, QueryTriggerInteraction.Ignore).Any(o => o.name.Contains("_RAMP"))) continue; // beside a stair, against it
                    var key = new Vector3Int(c.x + s.x, Mathf.RoundToInt((q.y - start.y) / 1.5f), c.z + s.y); if (from.ContainsKey(key)) continue;
                    from[key] = c; at[key] = q; queue.Enqueue(key);
                }
            }
        }

        /// <summary>What a body standing at `p` and going `way` is up against, with each shape's top above its feet.</summary>
        static string Near(Vector3 p, Vector3 way)
        {
            var names = new List<string>();
            foreach (var c in Physics.OverlapCapsule(p + way * 0.15f + Vector3.up * 0.4f, p + way * 0.15f + Vector3.up * 1.45f, 0.38f, FollowCamera.Solid, QueryTriggerInteraction.Ignore))
                names.Add((c.transform.parent != null ? c.transform.parent.name + "/" : "") + c.name + " (top " + (c.bounds.max.y - p.y).ToString("0.00") + ", foot " + (c.bounds.min.y - p.y).ToString("0.00") + ")");
            return names.Count == 0 ? "nothing" : string.Join(", ", names);
        }

        static string Walk(Doorway d, List<Vector3> way)
        {
            var go = new GameObject("walker"); go.transform.position = way[0] + Vector3.up * 0.06f;
            var body = go.AddComponent<CharacterController>(); body.height = 1.8f; body.radius = 0.35f; body.center = Vector3.up * 0.9f; body.skinWidth = 0.04f; body.slopeLimit = 40f; body.stepOffset = 0.3f;
            Physics.SyncTransforms(); string fault = null;
            for (int i = 1; i < way.Count && fault == null; i++)
                for (int s = 0; ; s++)
                {
                    var to = way[i] - go.transform.position; to.y = 0; if (to.magnitude < 0.12f) break;
                    if (s > 60) { stuckAt = way[i]; fault = "stuck " + to.magnitude.ToString("0.0") + " m short of step " + i + " of " + way.Count + " at " + go.transform.position.ToString("0.00") + " against " + Near(go.transform.position, to.normalized); break; }
                    body.slopeLimit = d.Under(go.transform.position) ? 50f : 40f; // as Doorway.cs
                    body.Move(Vector3.ClampMagnitude(to, 0.08f) + Vector3.down * 0.1f);
                }
            if (fault == null && Mathf.Abs(go.transform.position.y - way[way.Count - 1].y) > 0.4f) fault = "ended on another floor";
            Object.DestroyImmediate(go); return fault;
        }

        /// <summary>Every flight of stairs in a great building, up and down again with the game's own step (Walker.cs): along first and the fall after it, 60 times a second.
        /// `Walk` falls faster than one walks, so it came down where a player's head caught on the edge of the floor above.</summary>
        static void Flights(Doorway d, List<string> faults)
        {
            foreach (var c in d.transform.parent.GetComponentsInChildren<MeshCollider>())
            {
                if (!c.name.Contains("_RAMP") || !d.Inside(c.bounds.center)) continue;
                var b = c.sharedMesh.bounds; var t = c.transform; Vector3 foot = Vector3.zero, head = Vector3.zero; float most = 0.2f; // which way it climbs, as RoomTour.cs
                foreach (var along in new[] { new Vector3(b.extents.x - 0.05f, 0, 0), new Vector3(0, 0, b.extents.z - 0.05f) })
                {
                    Vector3 p = t.TransformPoint(b.center + along), q = t.TransformPoint(b.center - along); RaycastHit hp, hq; float over = c.bounds.max.y + 1f;
                    if (!c.Raycast(new Ray(new Vector3(p.x, over, p.z), Vector3.down), out hp, 60f) || !c.Raycast(new Ray(new Vector3(q.x, over, q.z), Vector3.down), out hq, 60f)) continue;
                    float rise = Mathf.Abs(hp.point.y - hq.point.y); if (rise <= most) continue; most = rise; bool up = hp.point.y > hq.point.y; foot = up ? hq.point : hp.point; head = up ? hp.point : hq.point;
                }
                if (most <= 0.2f) continue;
                var on = head - foot; on.y = 0; on = on.normalized * 0.4f; var go = new GameObject("walker"); go.transform.position = foot - on + Vector3.up * 0.1f;
                var body = go.AddComponent<CharacterController>(); body.height = 1.8f; body.radius = 0.35f; body.center = Vector3.up * 0.9f; body.skinWidth = 0.04f; body.slopeLimit = 50f; body.stepOffset = 0.3f; // as indoors (Doorway.cs)
                Physics.SyncTransforms(); for (int i = 0; i < 30; i++) body.Move(Vector3.down * 0.03f);
                float fall = -2f; bool down = false;
                // A top landing may be shallower than 0.4 m and a body (the blood tower's is 0.57 m deep): one walks as far past the last step as the wall behind it lets one stand, and no nearer than 5 cm.
                RaycastHit wall; float past = Physics.Raycast(head + Vector3.up * 0.9f, on.normalized, out wall, 0.85f, FollowCamera.Solid, QueryTriggerInteraction.Ignore) ? Mathf.Clamp(wall.distance - 0.42f, 0.05f, 0.4f) : 0.4f;
                foreach (var to in new[] { head + on.normalized * past, foot - on })
                {
                    int n = 0; for (; n < 900; n++) { var w = to - go.transform.position; w.y = 0; if (w.magnitude < 0.15f) break; fall = body.isGrounded ? -2f : fall - 20f / 60f; body.Move(w.normalized * 2.4f / 60f + Vector3.up * fall / 60f); }
                    if (n == 900) { faults.Add("the flight at " + d.transform.InverseTransformPoint(foot).ToString("0.0") + ": stuck going " + (down ? "down" : "up") + " at " + d.transform.InverseTransformPoint(go.transform.position).ToString("0.0") + ", against " + Near(go.transform.position, (to - go.transform.position).normalized)); break; }
                    down = true;
                }
                Object.DestroyImmediate(go);
            }
        }

        /// <summary>From over the player's shoulder, as the game's own camera would stand, in each room the lamps light.</summary>
        static void Pictures(Doorway d, RoomPlan plan, List<string> report)
        {
            var go = new GameObject("eye"); var cam = go.AddComponent<Camera>(); cam.fieldOfView = 60; cam.nearClipPlane = 0.05f; cam.farClipPlane = 600; cam.allowHDR = true;
            var rt = new RenderTexture(960, 600, 24, RenderTextureFormat.ARGB32, RenderTextureReadWrite.sRGB); cam.targetTexture = rt; int n = 0;
            plan.Shine(0f);
            System.Action<Vector3, Vector3, string> take = (eye, to, tag) =>
            {
                go.transform.SetPositionAndRotation(eye, Quaternion.LookRotation(to - eye)); cam.Render(); RenderTexture.active = rt;
                var t = new Texture2D(rt.width, rt.height, TextureFormat.RGB24, false); t.ReadPixels(new Rect(0, 0, rt.width, rt.height), 0, 0); t.Apply();
                File.WriteAllBytes(Out + d.room.Substring(6) + "_" + d.seed % 1000 + "_" + tag + ".png", t.EncodeToPNG()); Object.DestroyImmediate(t);
            };
            var fore = d.Outward; var side = d.Great ? Vector3.Cross(Vector3.up, fore) : d.transform.right;
            if (!d.joined) take(d.DoorAt + fore * 6f + Vector3.up * 2f + side * 1.5f, d.DoorAt + Vector3.up * 1.4f, "front");
            if (!d.joined) take(d.DoorAt - fore * 0.4f + Vector3.up * 2.1f, d.DoorAt - fore * 4f + Vector3.up * 0.9f, "in");
            foreach (var l in plan.lamps)
            {
                var c = l.transform.position; var best = Vector3.back; float far = 0;
                for (int k = 0; k < 16; k++) { var q = Quaternion.Euler(-4, k * 22.5f, 0) * Vector3.forward; RaycastHit h; float m = Physics.SphereCast(c, 0.2f, q, out h, 5f, FollowCamera.Solid, QueryTriggerInteraction.Ignore) ? h.distance : 5f; if (m > far) { far = m; best = q; } }
                take(c + best * Mathf.Max(0.2f, far - 0.15f), c - best * 1.5f - Vector3.up * 1.2f, "lamp" + n++);
            }
            cam.targetTexture = null; Object.DestroyImmediate(go); Object.DestroyImmediate(rt);
        }
    }
}
