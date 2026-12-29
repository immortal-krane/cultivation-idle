// The view where things hang over one (-only viewways): under a large tree, in under each kind of porch and eave, through low doors, and
// along a cliff and up a steep way at a run. Proven: the camera does not leap or stay pushed in under a tree; it does not flick between
// outdoors and indoors at an eave; at a low door nobody is held and nothing solid stays between camera and head; on a mountain the camera
// is never under the ground nor nearer to rock than 0.6 m. How crowns and roofs look in the picture is for the pictures.
using System.Collections;
using System.Collections.Generic;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void ViewWaysPart() { More["viewways"] = t => t.ViewWaysRun(); }

        const int ViewSolid = FollowCamera.Solid & ~(1 << 2);
        /// <summary>What can be a roof: the camera's own shapes too (awnings, eaves).</summary>
        const int ViewOver = ~(1 << 2 | 1 << 7 | 1 << FollowCamera.OutlineLayer);
        bool viewThere; float viewHeld;

        static float ViewFlat(Vector3 a, Vector3 b) { a.y = b.y = 0f; return Vector3.Distance(a, b); }
        float ViewFar() { return Vector3.Distance(Camera.main.transform.position, w.transform.position + Vector3.up * 1.5f); }

        /// <summary>Something solid between the head and the camera, not oneself nor another body; its name, or null.</summary>
        string ViewBetween()
        {
            var head = w.transform.position + Vector3.up * 1.5f; var eye = Camera.main.transform.position; var d = eye - head;
            foreach (var h in Physics.RaycastAll(head, d.normalized, d.magnitude, ViewSolid, QueryTriggerInteraction.Ignore)) if (!(h.collider is CharacterController) && !h.transform.IsChildOf(w.transform)) return h.collider.name;
            return null;
        }

        /// <summary>Led to a point; `each` is asked at the end of every frame. The longest stand in one place while led goes into viewHeld.</summary>
        IEnumerator ViewGo(Vector3 to, bool run, System.Action each)
        {
            var on = to - w.transform.position; on.y = 0f; float end = Time.time + 5f + on.magnitude * 1.5f, since = Time.time; on.Normalize(); var anchor = w.transform.position; var late = new WaitForEndOfFrame(); w.steerRun = run;
            while (Time.time < end && ViewFlat(w.transform.position, to) > 0.2f)
            {
                var d = to - w.transform.position; d.y = 0f; if (Vector3.Dot(d, on) < 0f && d.magnitude < 1f) break;
                w.steerTo = w.transform.position + d.normalized * (d.magnitude + 0.45f); yield return late; if (each != null) each();
                if ((w.transform.position - anchor).magnitude > 0.12f) { anchor = w.transform.position; since = Time.time; continue; }
                if (ViewFlat(w.transform.position, to) <= 0.6f) break; viewHeld = Mathf.Max(viewHeld, Time.time - since); if (Time.time - since > 2.5f) break;
            }
            viewThere = ViewFlat(w.transform.position, to) <= 0.8f; w.steerTo = null; w.steerRun = false; yield return null;
        }

        /// <summary>The ground at a point, near the height given, with room there for a body.</summary>
        static bool ViewStand(Vector3 p, float reach, out Vector3 ground)
        {
            RaycastHit hit; ground = p; if (!Physics.Raycast(p + Vector3.up * reach, Vector3.down, out hit, reach * 2f, ViewSolid, QueryTriggerInteraction.Ignore)) return false;
            ground = hit.point; return hit.normal.y > 0.6f && !Physics.CheckCapsule(ground + Vector3.up * 0.65f, ground + Vector3.up * 1.5f, 0.3f, ViewSolid, QueryTriggerInteraction.Ignore);
        }

        /// <summary>A level, open way from one point to another, step by step; `ground` comes back as the far end's.</summary>
        static bool ViewOpen(Vector3 from, Vector3 to, out Vector3 ground)
        {
            ground = from; int n = Mathf.CeilToInt(ViewFlat(from, to) / 0.5f);
            for (int i = 1; i <= n; i++) { var p = Vector3.Lerp(from, to, i / (float)n); p.y = ground.y; Vector3 next; if (!ViewStand(p, 1.4f, out next) || Mathf.Abs(next.y - ground.y) > 0.45f) return false; ground = next; }
            return true;
        }

        IEnumerator ViewWaysRun()
        {
            var follow = k.rig.follow; var was = w.transform.position; float wasYaw = follow.yaw, wasPitch = follow.pitch, wasHour = k.clock.hour; if (Weather.Here != null) Weather.Here.Hold("clear"); k.clock.hour = 10f;
            yield return ViewTree("azureFoothills", false, "the tree by the Foothills' gate"); yield return ViewTree("southernWilds", true, "a tree in a thick wood");
            yield return ViewEaves();
            yield return ViewDoors();
            yield return ViewMountain(new[] { "cloudpiercer" }, true); yield return ViewMountain(new[] { "kunlun", "frostpeak" }, false);
            follow.pitch = wasPitch; k.clock.hour = wasHour; yield return Put(was, wasYaw); follow.yaw = wasYaw;
        }

        // ------------------------------------------------------------ a) under a tree

        IEnumerator ViewTree(string region, bool thick, string what)
        {
            var gate = k.Spot(region, SaveKeeper.Arrival); if (gate == null) { said.Add("LOOK viewways: " + region + " is not in this build, " + what + " was not tried"); yield break; }
            yield return Put(gate.at, gate.facing); yield return Until(() => Land.Of(region) != null && Land.Of(region).wilds != null, 40f); var land = Land.Of(region); if (land == null || land.wilds == null) { said.Add("LOOK viewways: no wild land in " + region); yield break; }
            var wilds = land.wilds; var spot = Vector3.zero; int most = 0;
            for (float r = thick ? 40f : 12f; r <= (thick ? 400f : 150f); r += thick ? 20f : 6f) for (int a = 0; a < 360; a += thick ? 20 : 12)
            {
                var p = gate.at + Quaternion.Euler(0f, a, 0f) * Vector3.forward * r; p.y = w.world.CoarseHeight(p.x, p.z); if (!wilds.InCrown(p + Vector3.up * 6f)) continue;
                int crowns = 0; if (thick) for (int i = 0; i < 24; i++) { var q = p + Quaternion.Euler(0f, i * 45f, 0f) * Vector3.forward * (4f + 4f * (i / 8)); if (wilds.InCrown(q + Vector3.up * 6f)) crowns++; } else crowns = wilds.InCrown(p + Vector3.up * 9f) ? 2 : 1;
                if (crowns > most) { most = crowns; spot = p; }
            }
            if (most == 0) { said.Add("LOOK viewways: no crown six metres up was found near " + region + "'s gate, " + what + " was not tried"); yield break; }
            yield return Put(spot + Vector3.up * 1f, 0f); yield return new WaitForSeconds(1f);
            CapsuleCollider trunk = null; foreach (var c in wilds.GetComponentsInChildren<CapsuleCollider>()) if (c.name == "Trunk" && ViewFlat(c.bounds.center, spot) < 14f && (trunk == null || c.bounds.size.y > trunk.bounds.size.y)) trunk = c;
            if (trunk == null) { said.Add("LOOK viewways: no trunk stands by the crown at " + SaveCheck.At(spot) + ", " + what + " was not tried"); yield break; }
            var foot = trunk.bounds.center; foot.y = w.world.CoarseHeight(foot.x, foot.z); float beside = Mathf.Max(trunk.bounds.extents.x, trunk.bounds.extents.z) + 0.9f;
            Vector3 from = Vector3.zero, to = Vector3.zero; bool found = false;
            for (int a = 0; a < 360 && !found; a += 20) foreach (float side in new[] { beside, -beside })
            {
                var dir = Quaternion.Euler(0f, a, 0f) * Vector3.forward; var across = new Vector3(dir.z, 0f, -dir.x); var s = foot + across * side - dir * 6f; Vector3 g, end; if (!ViewStand(s, 4f, out g) || !ViewOpen(g, g + dir * 12f, out end)) continue;
                from = g; to = end; found = true; break;
            }
            if (!found) { said.Add("LOOK viewways: no open way of 12 m past the trunk at " + SaveCheck.At(foot) + ", " + what + " was not tried"); yield break; }
            float yaw = Quaternion.LookRotation(Vector3.ProjectOnPlane(to - from, Vector3.up)).eulerAngles.y; w.Teleport(from + Vector3.up * 0.05f, yaw); k.rig.follow.yaw = yaw; k.rig.follow.pitch = 16f; yield return new WaitForSeconds(2f); yield return new WaitForEndOfFrame();
            float usual = ViewFar(), last = usual, leap = 0f, short_ = 0f, longest = 0f, between = 0f, under = 0f; int leaps = 0;
            System.Action look = () =>
            {
                float far = ViewFar(), dt = Time.deltaTime; if (Mathf.Abs(far - last) > 1.2f) { leaps++; leap = Mathf.Max(leap, Mathf.Abs(far - last)); } last = far;
                short_ = far < usual - 1.2f ? short_ + dt : 0f; longest = Mathf.Max(longest, short_);
                var head = w.transform.position + Vector3.up * 1.5f; var eye = Camera.main.transform.position;
                for (float d = 0f; d < 1f; d += 0.5f / Mathf.Max(0.5f, far)) if (wilds.InCrown(Vector3.Lerp(head, eye, d))) { between += dt; break; }
                for (float h = 3f; h < 14f; h += 2f) if (wilds.InCrown(w.transform.position + Vector3.up * h)) { under += dt; break; }
            };
            viewHeld = 0f; var half = (from + to) * 0.5f; yield return ViewGo(half, false, look); bool there = viewThere; yield return Shot("viewways-" + region + "-tree-by"); last = ViewFar(); yield return ViewGo(to, false, look); there &= viewThere;
            for (float end = Time.time + 2.5f; Time.time < end;) { yield return new WaitForEndOfFrame(); look(); }
            yield return Shot("viewways-" + region + "-tree-past");
            if (!there || under <= 0f) said.Add("LOOK viewways: " + what + " at " + SaveCheck.At(foot) + ": " + (!there ? "the walk past it stopped short" : "they were never under its crown") + ", so it proves nothing");
            else Say(leaps == 0 && longest <= 2f, "viewways: " + what + " at " + SaveCheck.At(foot) + ": " + leaps + " leaps of the camera over 1.2 m in one picture" + (leaps > 0 ? " (the largest " + leap.ToString("0.0") + " m)" : "") + ", pushed in by more than 1.2 m for " + longest.ToString("0.0") + " s at the longest (2 is the most)");
            said.Add("LOOK viewways: " + what + ": under the crown " + under.ToString("0.0") + " s, a crown between camera and head " + between.ToString("0.0") + " s (leaves are cut open there: the pictures say how it looks)");
        }

        // ------------------------------------------------------------ b) porches and eaves

        static bool ViewRoofed(Vector3 ground)
        {
            bool was = Physics.queriesHitBackfaces; Physics.queriesHitBackfaces = true; bool roof = Physics.Raycast(ground + Vector3.up * 1.7f, Vector3.up, 7f, ViewOver, QueryTriggerInteraction.Ignore); Physics.queriesHitBackfaces = was; return roof;
        }

        /// <summary>A point under the roof by `at` and a way to it from six metres off in the open, the first of the directions that has one.</summary>
        static bool ViewEave(IEnumerable<Vector3> under, Vector3 prefer, out Vector3 start, out Vector3 stand)
        {
            start = stand = Vector3.zero;
            foreach (var p in under)
            {
                Vector3 g; if (!ViewStand(p, 2f, out g) || !ViewRoofed(g)) continue;
                foreach (float turn in new[] { 0f, 45f, -45f, 90f, -90f, 135f, -135f, 180f })
                {
                    var s = g + Quaternion.Euler(0f, turn, 0f) * prefer * 6f; Vector3 sg, end; if (!ViewStand(s, 2.5f, out sg) || ViewRoofed(sg) || !ViewOpen(sg, g, out end) || Mathf.Abs(end.y - g.y) > 0.3f) continue;
                    start = sg; stand = g; return true;
                }
            }
            return false;
        }

        IEnumerator ViewEaveWalk(string kind, string name, Vector3 start, Vector3 stand)
        {
            var f = k.rig.follow; float yaw = Quaternion.LookRotation(Vector3.ProjectOnPlane(stand - start, Vector3.up)).eulerAngles.y; w.Teleport(start + Vector3.up * 0.05f, yaw); f.yaw = yaw; f.pitch = 16f; yield return new WaitForSeconds(2f);
            bool inside = f.indoors, began = inside, ever = inside; int flicks = 0; float lowest = 99f, nearest = 99f;
            System.Action look = () => { if (f.indoors != inside) { flicks++; inside = f.indoors; } ever |= inside; lowest = Mathf.Min(lowest, Camera.main.transform.position.y - w.transform.position.y); nearest = Mathf.Min(nearest, ViewFar()); };
            viewHeld = 0f; yield return ViewGo(stand, false, look); bool there = viewThere;
            for (float end = Time.time + 2f; Time.time < end;) { yield return new WaitForEndOfFrame(); look(); }
            yield return Shot("viewways-eave-" + kind);
            yield return ViewGo(start, false, look); for (float end = Time.time + 1.5f; Time.time < end;) { yield return new WaitForEndOfFrame(); look(); }
            string what = "viewways: under the " + kind + " (" + name + " at " + SaveCheck.At(stand) + ")";
            if (!there) said.Add("LOOK " + what + ": they did not come under it, so it was not tried");
            else Say(flicks <= 2 && viewHeld <= 0.7f, what + ": indoors changed " + flicks + " times in and out (2 is the most), " + (ever ? "it was called indoors" : "never called indoors") + (began ? ", and already at the start" : "") + ", held " + viewHeld.ToString("0.0") + " s; the camera came down to " + lowest.ToString("0.0") + " m over their feet, nearest " + nearest.ToString("0.0") + " m");
        }

        IEnumerator ViewEaves()
        {
            var want = new List<string> { "house", "shop front", "inn", "hall porch", "pavilion", "gate passage", "market awning" }; int found = 0;
            var places = new List<NamedPlace>(); var gate = k.Spot("azureFoothills", SaveKeeper.Arrival); if (gate != null) places.Add(gate);
            foreach (var p in k.places) if (p.region == "azureFoothills" && !p.underground && p != gate && places.Count < 9) places.Add(p);
            foreach (var place in places)
            {
                if (want.Count == 0) break; yield return Put(place.at, place.facing); yield return new WaitForSeconds(1f);
                foreach (var kind in want.ToArray())
                {
                    Vector3 start = Vector3.zero, stand = Vector3.zero; string name = null; var me = w.transform.position;
                    if (kind == "house" || kind == "shop front" || kind == "inn" || kind == "hall porch")
                    {
                        var doors = Doorway.All.FindAll(d => d != null && !d.joined && ViewFlat(d.DoorAt, me) < 90f && (kind == "hall porch" ? d.Great : !d.Great && (kind == "house" ? d.kind == Doorway.Kind.Home && d.use == "" : kind == "shop front" ? d.kind == Doorway.Kind.Shop : d.kind == Doorway.Kind.Inn || d.kind == Doorway.Kind.Teahouse)));
                        doors.Sort((a, b) => ViewFlat(a.DoorAt, me).CompareTo(ViewFlat(b.DoorAt, me)));
                        for (int i = 0; i < doors.Count && i < 12 && name == null; i++)
                        {
                            var d = doors[i]; var out_ = d.Outward; var side = new Vector3(out_.z, 0f, -out_.x); var under = new List<Vector3>();
                            foreach (float o in new[] { 0.8f, 1.3f, 1.9f }) foreach (float s in new[] { 0f, 1f, -1f }) under.Add(d.DoorAt + out_ * o + side * s);
                            if (ViewEave(under, out_, out start, out stand)) name = d.title;
                        }
                    }
                    else
                    {
                        var things = new List<Transform>(); foreach (var g in FindObjectsByType<LODGroup>(FindObjectsSortMode.None)) { var n = g.name; bool is_ = kind == "pavilion" ? n.Contains("avilion") : kind == "gate passage" ? n.Contains("Gate") || n.Contains("gate") : n.StartsWith("stall"); if (is_ && ViewFlat(g.transform.position, me) < 90f && g.GetComponentInChildren<Doorway>() == null) things.Add(g.transform); }
                        things.Sort((a, b) => ViewFlat(a.position, me).CompareTo(ViewFlat(b.position, me)));
                        for (int i = 0; i < things.Count && i < 12 && name == null; i++)
                        {
                            var t = things[i]; var parts = t.GetComponentsInChildren<Renderer>(); if (parts.Length == 0) continue; var box = parts[0].bounds; foreach (var r in parts) box.Encapsulate(r.bounds);
                            var under = new List<Vector3>(); for (float x = box.min.x + 0.4f; x < box.max.x; x += 1f) for (float z = box.min.z + 0.4f; z < box.max.z; z += 1f) under.Add(new Vector3(x, t.position.y + 0.3f, z));
                            under.Sort((a, b) => ViewFlat(a, box.center).CompareTo(ViewFlat(b, box.center)));
                            if (ViewEave(under, t.forward, out start, out stand)) name = t.name;
                        }
                    }
                    if (name == null) continue; want.Remove(kind); found++; yield return ViewEaveWalk(kind, name, start, stand);
                }
            }
            said.Add("LOOK viewways: " + found + " kinds of porch and eave were tried" + (found < 5 ? ", fewer than the five asked for" : "") + (want.Count > 0 ? "; none found to walk under for: " + string.Join(", ", want) : ""));
        }

        // ------------------------------------------------------------ c) low doors

        IEnumerator ViewDoors()
        {
            var gate = k.Spot("azureFoothills", SaveKeeper.Arrival); if (gate == null) { said.Add("LOOK viewways: no gate to look for low doors by"); yield break; }
            k.clock.hour = 10f; yield return Put(gate.at, gate.facing); yield return new WaitForSeconds(1f);
            var doors = new List<KeyValuePair<float, Doorway>>();
            foreach (var d in Doorway.All)
            {
                RaycastHit hit; if (d == null || d.Great || d.kind != Doorway.Kind.Home || ViewFlat(d.DoorAt, w.transform.position) > 120f) continue;
                if (Physics.Raycast(d.DoorAt + Vector3.up * 0.6f, Vector3.up, out hit, 3f, ViewOver, QueryTriggerInteraction.Ignore) && hit.point.y - d.DoorAt.y > 1.5f) doors.Add(new KeyValuePair<float, Doorway>(hit.point.y - d.DoorAt.y, d));
            }
            doors.Sort((a, b) => a.Key.CompareTo(b.Key)); int tried = 0;
            for (int i = 0; i < doors.Count && tried < 3; i++)
            {
                var d = doors[i].Value; if (d == null) continue; var out_ = d.Outward; var street = d.DoorAt + out_ * 2.5f; Vector3 ground; if (ViewStand(street, 1.6f, out ground)) street = ground;
                float yaw = Quaternion.LookRotation(-out_).eulerAngles.y; w.Teleport(street + Vector3.up * 0.05f, yaw); k.rig.follow.yaw = yaw; k.rig.follow.pitch = 16f; yield return Until(() => d == null || d.Ready, 15f); if (d == null || !d.Ready) continue; yield return new WaitForSeconds(1.5f);
                float behind = 0f, longest = 0f, nearest = 99f; string by = null; bool was = false;
                System.Action look = () => { var n = ViewBetween(); behind = n != null ? behind + Time.deltaTime : 0f; if (behind > longest) { longest = behind; by = n; } nearest = Mathf.Min(nearest, ViewFar()); was |= d.Occupied; };
                viewHeld = 0f; yield return ViewGo(d.DoorAt - out_ * 1.6f, false, look); bool in_ = was; yield return Shot("viewways-door" + tried + "-in");
                yield return ViewGo(street, false, look); bool out2 = !d.Occupied; tried++;
                Say(in_ && out2 && viewHeld <= 0.7f && longest <= 0.5f, "viewways: the door of " + d.title + ", " + doors[i].Key.ToString("0.00") + " m high: " + (in_ ? out2 ? "through both ways" : "did not get out" : "did not get in") + ", held " + viewHeld.ToString("0.0") + " s, something solid between camera and head for " + longest.ToString("0.0") + " s at the longest" + (longest > 0.5f ? " (" + by + ")" : "") + ", camera nearest " + nearest.ToString("0.0") + " m");
            }
            if (tried < 3) said.Add("LOOK viewways: only " + tried + " low doors could be tried");
        }

        // ------------------------------------------------------------ d) mountains

        /// <summary>40 m of walkable ground from `from`: along a drop (`edge`), or climbing at least 10 m; a point every 2 m, or null.</summary>
        List<Vector3> ViewLine(Vector3 from, Vector3 dir, bool edge)
        {
            var line = new List<Vector3>(); var across = new Vector3(dir.z, 0f, -dir.x); float y = 0f; int left = 0, right = 0;
            for (int i = 0; i <= 20; i++)
            {
                var p = from + dir * (i * 2f); p.y = i == 0 ? w.world.CoarseHeight(p.x, p.z) : y; Vector3 g; if (!ViewStand(p, i == 0 ? 15f : 3f, out g)) return null;
                if (i > 0 && (edge ? Mathf.Abs(g.y - y) > 1.2f : g.y - y > 1.7f || g.y - y < -0.6f)) return null;
                bool hot; if (Waters.Over(g, out hot) > g.y + 0.3f) return null; y = g.y; line.Add(g);
                if (edge) { if (w.world.CoarseHeight(g.x + across.x * 7f, g.z + across.z * 7f) < g.y - 8f) right++; if (w.world.CoarseHeight(g.x - across.x * 7f, g.z - across.z * 7f) < g.y - 8f) left++; }
            }
            return (edge ? Mathf.Max(left, right) >= 13 : line[20].y - line[0].y >= 10f) ? line : null;
        }

        IEnumerator ViewMountain(string[] lands, bool edge)
        {
            string what = edge ? "the cliff's edge" : "the steep way up"; List<Vector3> line = null; string land = null;
            foreach (var region in lands)
            {
                int stops = 0;
                foreach (var p in k.places)
                {
                    if (line != null || stops >= 6) break; if (p.region != region || p.underground) continue; stops++; yield return Put(p.at, p.facing);
                    for (float r = 0f; r <= 100f && line == null; r += 10f) { for (int a = 0; a < 360 && line == null; a += 30) { var from = p.at + Quaternion.Euler(0f, a, 0f) * Vector3.forward * r; for (int h = 0; h < 360 && line == null; h += 30) line = ViewLine(from, Quaternion.Euler(0f, h, 0f) * Vector3.forward, edge); } yield return null; }
                }
                if (line != null) { land = region; break; }
            }
            if (line == null) { said.Add("LOOK viewways: " + what + " was not found in " + string.Join(" or ", lands) + ", so it was not tried"); yield break; }
            var start = line[0]; float heading = Quaternion.LookRotation(Vector3.ProjectOnPlane(line[1] - start, Vector3.up)).eulerAngles.y; w.Teleport(start + Vector3.up * 0.1f, heading); var f = k.rig.follow; f.yaw = heading; f.pitch = 16f; yield return new WaitForSeconds(2f);
            float deepest = 0f, close = 0f, secs = 0f, went = 0f; string under = "", rock = ""; var last = w.transform.position;
            System.Action look = () =>
            {
                var eye = Camera.main.transform.position; var at = w.transform.position; float dt = Time.deltaTime; secs += dt; went += ViewFlat(at, last); last = at;
                f.yaw = heading + 360f * Mathf.Clamp01(went / 40f); // once round on the way
                foreach (var h in Physics.RaycastAll(eye + Vector3.up * 200f, Vector3.down, 200f, ViewSolid, QueryTriggerInteraction.Ignore)) if (h.collider is TerrainCollider && h.point.y - eye.y > deepest) { deepest = h.point.y - eye.y; under = SaveCheck.At(eye); }
                foreach (var c in Physics.OverlapSphere(eye, 0.6f, ViewSolid, QueryTriggerInteraction.Ignore)) if (!(c is CharacterController) && !c.transform.IsChildOf(w.transform)) { close += dt; rock = c.name + " at " + SaveCheck.At(eye); break; }
            };
            viewHeld = 0f;
            for (int i = 4; i < line.Count; i += 4) { yield return ViewGo(line[i], true, look); if (!viewThere) break; if (i == 8 || i == 16) yield return Shot("viewways-" + (edge ? "edge" : "climb") + "-" + i); last = w.transform.position; }
            string where = "viewways: " + what + " in " + land + " from " + SaveCheck.At(start) + ", " + went.ToString("0") + " m run";
            if (deepest > 0f) Say(false, where + ": the camera was under the ground, " + deepest.ToString("0.00") + " m at " + under);
            if (close > 0f) Say(false, where + ": the camera was nearer than 0.6 m to something solid for " + close.ToString("0.00") + " s of " + secs.ToString("0") + ", last " + rock);
            if (went < 34f) said.Add("LOOK " + where + ": stopped short of the 40 m, so it is not passed");
            else if (deepest <= 0f && close <= 0f) Say(true, where + ": never under the ground, never nearer than 0.6 m to anything solid");
        }
    }
}
