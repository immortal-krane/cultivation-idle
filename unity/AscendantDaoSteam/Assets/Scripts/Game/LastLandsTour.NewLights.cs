// Lamps inside a room burn no white patch on its wall (-only roomlamps), and a seat before the Frozen Sage (-only sageseat).
//
//   -only roomlamps    in three lands, up to four kinds of room each: every lamp has been set off its wall, and no wall gets more from one lamp than paper
//                      can show. With -lampsbywalls it must FAIL: that is the look of before. Houses and halls by turns; one nobody can walk to is left out
//                      (the towers on a city wall: their deck is over the wall, and nothing climbs to it).
//   -only sageseat     on the swept ground before the Sage the use key sits them down to cultivate, face to face with him. -nosageseat: no seat is there.
using System.Collections;
using System.Collections.Generic;
using System.Linq;
using UnityEngine;
using UnityEngine.InputSystem;
using UnityEngine.InputSystem.LowLevel;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void NewLightsPart() { More["roomlamps"] = t => t.RoomLampsRun(); More["sageseat"] = t => t.SageSeatRun(); }

        /// <summary>Strength over distance squared: the most a wall may get from one lamp, as RoomTour has it for the lanterns out of doors.</summary>
        const float MostGlare = 9f;

        IEnumerator RoomLampsRun()
        {
            float hour = k.clock.hour; bool ran = k.clock.running; k.clock.running = false; int looked = 0;
            foreach (var at in new[] { new[] { "azureFoothills", SaveKeeper.Arrival }, new[] { "leviathanCoast", SaveKeeper.Arrival }, new[] { "venomJungle", "motherTree" } })
            {
                var p = k.Spot(at[0], at[1]) ?? k.Spot(at[0], SaveKeeper.Arrival); if (p == null) { said.Add("LOOK roomlamps: " + at[0] + " is not in this build"); continue; } k.clock.hour = 20f; yield return Put(p.at, p.facing); yield return Until(() => Land.Of(at[0]) != null, 60f); yield return new WaitForSeconds(3f);
                var here = w.transform.position; var kinds = new HashSet<string>(); int missed = 0, before = looked, apart = 0; var order = new List<Doorway>();
                // DoorAt is the door in the world; `door` is in the building's own frame.
                var near = Doorway.All.Where(d => d != null && !string.IsNullOrEmpty(d.room) && !d.joined && Vector3.Distance(d.DoorAt, here) < 260f).OrderBy(d => Vector3.Distance(d.DoorAt, here)).ToList(); apart = near.RemoveAll(d => d.cutOff != "");
                var houses = near.Where(d => !d.Great).GroupBy(d => d.room).Select(g => g.First()).ToList(); var halls = near.Where(d => d.Great).GroupBy(d => d.room).Select(g => g.First()).ToList();
                for (int i = 0; i < Mathf.Max(houses.Count, halls.Count); i++) { if (i < houses.Count) order.Add(houses[i]); if (i < halls.Count) order.Add(halls[i]); }
                said.Add("LOOK roomlamps: " + at[0] + ": " + houses.Count + " kinds of house and " + halls.Count + " of hall within 260 m" + (apart > 0 ? "; " + apart + " doors nobody can walk to are left out" : ""));
                foreach (var d in order)
                {
                    if (kinds.Count >= 4 || missed >= 4) break; if (d == null) continue; string what = at[0] + ", " + d.room + (string.IsNullOrEmpty(d.title) ? "" : " (" + d.title + ")");
                    yield return Put(d.DoorAt + d.Outward * (d.Great ? d.ways[0].step : 1.9f), Quaternion.LookRotation(-d.Outward).eulerAngles.y); if (d == null) continue; d.Expect(12f); yield return Until(() => d == null || d.Loaded, 20f);
                    if (d == null || !d.Loaded) { missed++; said.Add("LOOK roomlamps: " + what + ": its room did not come in; they stand " + (d == null ? "where its door is gone" : Vector3.Distance(w.transform.position, d.DoorAt).ToString("0.0") + " m from the door")); continue; }
                    if (d.Plan.lamps.Length == 0) { missed++; said.Add("LOOK roomlamps: " + what + " has no lamps"); continue; } yield return Until(() => d == null || !d.Loaded || d.Plan.Placed, 15f); if (d == null || !d.Loaded) { missed++; continue; }
                    kinds.Add(d.room); looked++; string by; float most = d.Plan.Glare(out by);
                    Say(d.Plan.Placed && most < MostGlare, "roomlamps: " + what + ", " + d.Plan.lamps.Length + " lamps" + (d.Plan.Placed ? "" : ", not all looked at yet") + ": the brightest wall gets " + most.ToString("0.0") + " (" + (by == "" ? "no wall within 2 m of any" : by) + ")");
                    if (!shots) continue; // from just inside, at a body's height: the room shows to whoever is in it
                    w.Teleport(d.DoorAt - d.Outward * 1.2f + Vector3.up * 0.06f, Quaternion.LookRotation(-d.Outward).eulerAngles.y); yield return new WaitForSeconds(1.5f); if (d == null || !d.Loaded) continue;
                    var eye = d.DoorAt - d.Outward * 0.5f + Vector3.up * 1.7f; var follow = k.rig.follow; follow.enabled = false; follow.transform.SetPositionAndRotation(eye, Quaternion.LookRotation(d.Plan.lamps[0].transform.position - eye)); yield return new WaitForSeconds(1.5f); yield return Shot("roomlamps-" + at[0] + "-" + kinds.Count); follow.enabled = true;
                }
                if (looked == before) Say(false, "roomlamps: no room could be looked at in " + at[0]);
            }
            if (looked == 0) Say(false, "roomlamps: no room could be looked at"); k.clock.hour = hour; k.clock.running = ran;
        }

        IEnumerator SageSeatRun()
        {
            var p = k.Spot("frostpeak", "frozenSage"); if (p == null) { Say(false, "sageseat: no frozenSage in this build"); yield break; } Keys(); k.Hud.CloseAll();
            yield return Put(p.at, p.facing); yield return Until(() => Land.Of("frostpeak") != null && Land.Of("frostpeak").sites != null, 60f); var front = p.at - p.centre; front.y = 0f; front.Normalize(); var seat = p.centre + front * 4.7f; float yaw = Quaternion.LookRotation(-front).eulerAngles.y;
            yield return Put(seat + front * 0.9f, yaw); var acts = Acts.Here; yield return Until(() => acts.Says && acts.Beside != null && acts.Beside.id == "seat_frozenSage", 12f);
            if (Route.Flag("-nosageseat")) { Say(acts.Beside == null || acts.Beside.id != "seat_frozenSage", "sageseat: with -nosageseat there is none"); yield break; }
            if (acts.Beside == null || acts.Beside.id != "seat_frozenSage") { Say(false, "sageseat: the seat is not offered; beside them is " + (acts.Beside == null ? "nothing" : acts.Beside.id)); yield break; }
            var words = string.Join(" ", k.Hud.Root.GetComponentsInChildren<UnityEngine.UI.Text>().Where(t => t.isActiveAndEnabled).Select(t => t.text.Replace('\n', ' '))); if (words.Contains("Not yet.")) { said.Add("LOOK sageseat: offered, but not open to this cultivator"); yield break; }
            yield return Press(Key.E, 1.5f); yield return Until(() => Acts.Working, 5f); yield return new WaitForSeconds(3f); bool sits = Acts.Working && w.pose != null; float turned = Mathf.Abs(Mathf.DeltaAngle(w.transform.eulerAngles.y, yaw)), off = Vector2.Distance(new Vector2(w.transform.position.x, w.transform.position.z), new Vector2(seat.x, seat.z));
            RaycastHit g; bool ground = Physics.Raycast(w.transform.position + Vector3.up, Vector3.down, out g, 3f, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore); float over = ground ? w.transform.position.y - g.point.y : 9f;
            Say(sits && turned < 25f && off < 1f, "sageseat: the use key sits them down before him: " + (sits ? "at it" : "not at work") + ", " + turned.ToString("0") + " degrees off his face, " + off.ToString("0.0") + " m from the place"); Say(Mathf.Abs(over) < 0.35f, "sageseat: on the ground, " + over.ToString("0.00") + " m over it");
            yield return From(seat + front * 4f + Vector3.up * 2.2f + Vector3.Cross(Vector3.up, front) * 2.5f, p.centre + Vector3.up * 1.6f, "sageseat"); 
            // One gets up by walking away, more than a metre; the use key does nothing at a seat. The key is held as a player holds it.
            var sat = w.transform.position; InputSystem.QueueStateEvent(Keyboard.current, new KeyboardState(Key.S)); yield return Until(() => !Acts.Working, 5f); InputSystem.QueueStateEvent(Keyboard.current, new KeyboardState()); yield return new WaitForSeconds(1f);
            Say(!Acts.Working && w.pose == null, "sageseat: and they get up again and walk away: " + (Acts.Working ? "still at work" : "free") + ", pose " + (w.pose ?? "none") + ", " + Vector3.Distance(sat, w.transform.position).ToString("0.0") + " m from where they sat");
        }
    }
}
