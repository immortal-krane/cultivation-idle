// People at the new places who walk by turns (School.Along), played (-only turnsplay -who land:place:person,...): how they start, stop and turn, whether their way
// is clear, spoken to on the way and standing, where they are after a hurried hour and after a night, and (last of them) left in the middle of a walk: the next start
// with -again finds them there. -cost alone: what a frame takes beside them with the turns on and off, in one sitting.
using System.Collections;
using System.Collections.Generic;
using System.Globalization;
using UnityEngine;
using UnityEngine.InputSystem;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void TurnsPlayPart() { More["turnsplay"] = t => t.TurnsPlayRun(); }

        School.One turnsOne;
        float TurnsPace(School.Turn t) { return t.length / (Mathf.Repeat(t.until - t.from, 24f) * k.clock.HourSeconds); }
        /// <summary>How far along the hour has them, metres.</summary>
        float TurnsDue(School.Turn t, float hour) { return Mathf.Repeat(hour - t.from, 24f) * k.clock.HourSeconds * TurnsPace(t); }
        static Vector3 TurnsAt(School.Turn t, float s) { int i = 1; while (i < t.walk.Length - 1 && s > Vector3.Distance(t.walk[i - 1], t.walk[i])) { s -= Vector3.Distance(t.walk[i - 1], t.walk[i]); i++; } return Vector3.MoveTowards(t.walk[i - 1], t.walk[i], s); }
        /// <summary>How far the person is from where this hour has them, on the level.</summary>
        float TurnsOff(School.One one) { var t = one.now; if (t == null || t.walk == null || one.body == null || one.body.go == null) return 99f; bool g; float s = Mathf.Clamp(TurnsDue(t, k.clock.hour) - one.slip, 0f, t.length); return Flat_(one.body.go.transform.position - TurnsAt(t, Watch.ByTurns(s, t.length, TurnsPace(t), out g))).magnitude; }
        /// <summary>The first hour after `share` of their day at which they set off (goes) or stop.</summary>
        float TurnsHour(School.Turn t, float share, bool goes)
        {
            float all = Mathf.Repeat(t.until - t.from, 24f), pace = TurnsPace(t), step = 0.1f / k.clock.HourSeconds; bool was = !goes, now;
            Watch.ByTurns(share * t.length, t.length, pace, out was); for (float h = share * all; h < all; h += step) { Watch.ByTurns(h * k.clock.HourSeconds * pace, t.length, pace, out now); if (now == goes && was != goes) return Mathf.Repeat(t.from + h, 24f); was = now; }
            return -1f;
        }
        string TurnsPlace(School.One one) { var p = one.body.go.transform.position; return (-p.x).ToString("0.0", CultureInfo.InvariantCulture) + " E, " + (-p.z).ToString("0.0", CultureInfo.InvariantCulture) + " N"; }

        IEnumerator TurnsFind(string name)
        {
            Debug.Log("[turnsplay] looks for " + name); turnsOne = null; var part = name.Split(':'); School.Place place = null; yield return Until(() => School.Here != null && (place = School.Named(part[0] + ":" + part[1])) != null, 90f); if (place == null) { Say(false, "turnsplay " + name + ": no such place here"); yield break; }
            Debug.Log("[turnsplay] place known"); var near = place.at != Vector3.zero ? place.at : place.middle; if (!Route.Flag("-again")) { near.y = w.world != null ? w.world.CoarseHeight(near.x, near.z) + 0.5f : w.transform.position.y; yield return Put(near, 0f); }
            Debug.Log("[turnsplay] put near the place"); School.One one = null; yield return Until(() => { foreach (var p in place.people) if (p.id == part[2]) one = p; return one != null && one.now != null; }, 25f); if (one == null || one.now == null || one.now.walk == null) { Say(false, "turnsplay " + name + ": no walk at this hour, or not here today"); yield break; }
            if (!Route.Flag("-again")) { yield return Put(TurnsAt(one.now, TurnsDue(one.now, k.clock.hour)) + new Vector3(5f, 1f, 5f), 0f); } yield return Until(() => one.body != null && one.body.go != null, 25f); if (one.body == null || one.body.go == null) { Say(false, "turnsplay " + name + ": not drawn"); yield break; }
            turnsOne = one;
        }

        /// <summary>To the side of them, `off` metres, where there is floor.</summary>
        void TurnsStand(School.One one, float ahead, float side)
        {
            var t = one.body.go.transform; var f = Flat_(t.forward).normalized; var r = new Vector3(f.z, 0f, -f.x); Vector3 floor, want = t.position + f * ahead + r * side; if (!HandWork.Floor(want + Vector3.up * 0.6f, out floor) || Mathf.Abs(floor.y - t.position.y) > 2f) { want = t.position + f * ahead - r * side; if (!HandWork.Floor(want + Vector3.up * 0.6f, out floor)) floor = want; }
            w.Teleport(floor + Vector3.up * 0.05f, Heads_(Flat_(t.position - floor))); k.rig.follow.yaw = Heads_(Flat_(t.position - floor));
        }

        IEnumerator TurnsPlayRun()
        {
            Keys(); Weather.Here.Hold("clear"); var whom = Route.Names("-who"); bool again = Route.Flag("-again"); if (whom.Length == 0) { Say(false, "turnsplay: no -who"); yield break; }
            for (int n = 0; n < whom.Length; n++)
            {
                string name = whom[n], head = "turnsplay " + name + ": "; if (again && n < whom.Length - 1) continue; string land = name.Split(':')[0];
                if (!again)
                {
                    k.clock.running = false; k.clock.hour = float.Parse(Route.Arg("-at") ?? "10", CultureInfo.InvariantCulture); var gate = k.Spot(land, SaveKeeper.Arrival) ?? System.Array.Find(k.places, q => q.region == land); if (gate == null) { Say(false, head + "no way into the land"); continue; }
                    yield return Put(gate.at, gate.facing); yield return Until(() => School.Here != null && School.Here.Land_ == land, 90f);
                }
                yield return TurnsFind(name); var one = turnsOne; if (one == null) continue; var t = one.now; float pace = TurnsPace(t);
                if (again) { yield return new WaitForSeconds(1f); float o = TurnsOff(one); Say(o < 0.4f, head + "opened again at " + k.clock.hour.ToString("0.00") + " h: they are " + o.ToString("0.00") + " m from where the hour has them, at " + TurnsPlace(one)); continue; }
                if (Route.Flag("-cost")) { yield return TurnsCost(one, head); continue; }

                Debug.Log("[turnsplay] " + name + " found, " + t.length + " m, pace " + pace);
                // Their way: is anything solid across it, at the height of a chest?
                var hit = new List<string>(); for (int i = 1; i < t.walk.Length; i++) { Vector3 a, b; if (!School.Level(t.walk[i - 1], 0f, out a) || !School.Level(t.walk[i], 0f, out b)) continue; var d = b - a; foreach (var q in Physics.SphereCastAll(a + Vector3.up * 1.1f, 0.2f, d.normalized, d.magnitude, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore)) if (q.collider.GetComponentInParent<Walker>() == null && q.collider.GetComponentInParent<Figure>() == null && !(q.collider is TerrainCollider) && hit.Count < 6) hit.Add(q.collider.name + " of " + (q.collider.transform.parent != null ? q.collider.transform.parent.name : "nothing") + " at " + (-q.point.x).ToString("0.0", CultureInfo.InvariantCulture) + "/" + (-q.point.z).ToString("0.0", CultureInfo.InvariantCulture)); }
                Say(hit.Count == 0, head + "their way of " + t.length.ToString("0") + " m in " + t.walk.Length + " points is clear" + (hit.Count == 0 ? "" : ": NOT, through " + string.Join(", ", hit) + " (the way itself is as it was before the turns)"));

                Debug.Log("[turnsplay] way looked at");
                // Setting off and stopping: from two seconds before the one to two after the other.
                float go = TurnsHour(t, 0.45f, true); if (go < 0f) { Say(false, head + "never sets off after the middle of the day"); continue; } one.slip = 0f; k.clock.hour = Mathf.Repeat(go - 2f / k.clock.HourSeconds, 24f); k.clock.running = true; yield return null; TurnsStand(one, 0f, 7f); yield return new WaitForSeconds(1f);
                var body = one.body.go.transform; Vector3 was = body.position; float yaw = body.eulerAngles.y, fast = 0f, spin = 0f, went = 0f, moved = 0f, still = 0f; bool walked = false; var end = new WaitForEndOfFrame(); yield return end; was = body.position; yaw = body.eulerAngles.y;
                for (float till = Time.time + 40f; Time.time < till && still < 2f;)
                {
                    yield return end; if (one.body == null || one.body.go == null) break; float dt = Mathf.Max(Time.deltaTime, 1e-4f), m = Flat_(body.position - was).magnitude; fast = Mathf.Max(fast, (m - 0.02f) / dt); spin = Mathf.Max(spin, Mathf.Abs(Mathf.DeltaAngle(yaw, body.eulerAngles.y)) - 720f * dt); went += m; if (m > 0.2f * dt) { moved += dt; walked = true; still = 0f; } else if (walked) still += dt; was = body.position; yaw = body.eulerAngles.y;
                }
                Say(walked && still >= 2f, head + "they set off, go " + went.ToString("0.0") + " m in " + moved.ToString("0.0") + " s and stand again"); Say(fast < 1.6f, head + "no jump: no step more than 2 cm and a walk of 1.6 m a second (over the 2 cm: " + fast.ToString("0.00") + " m a second)"); Say(spin <= 1f, head + "they turn, and do not snap round" + (spin <= 1f ? "" : ": " + spin.ToString("0") + " degrees too many in one picture"));

                // Spoken to on the way, and standing.
                for (int turn = 0; turn < 2; turn++)
                {
                    bool goes = turn == 0; string when = goes ? "on their way" : "standing"; float hour = TurnsHour(t, goes ? 0.5f : 0.05f, goes); if (hour < 0f) { Say(false, head + "no such hour for " + when); continue; } one.slip = 0f; k.clock.hour = Mathf.Repeat(hour + (goes ? 0.5f : 1f) / k.clock.HourSeconds, 24f); yield return null; yield return null;
                    TurnsStand(one, 1.7f, 0f); yield return new WaitForSeconds(1.2f); Vector3 a = body.position; yield return new WaitForSeconds(1.5f); float crept = Flat_(body.position - a).magnitude, turned = Mathf.Abs(Mathf.DeltaAngle(body.eulerAngles.y, Heads_(Flat_(w.transform.position - body.position))));
                    Say(crept < 0.05f && turned < 25f, head + "spoken to " + when + ", they stop and turn to you: " + crept.ToString("0.00") + " m in 1.5 s, " + turned.ToString("0") + " degrees off");
                    string near = land + ":" + name.Split(':')[1] + "." + one.id; yield return Until(() => Folk.Here.Says && Folk.Here.Near_.Contains(near), 3f); if (!Folk.Here.Says) said.Add("LOOK " + head + when + ": nothing offers itself; near is \"" + Folk.Here.Near_ + "\"");
                    else { yield return Press(Key.E, 0.3f); yield return Until(() => Folk.Here.PageOpen || Folk.Here.Spoke.Length > 0, 5f); Snap("turns-" + one.id + "-" + (goes ? "way" : "stands")); yield return new WaitForSecondsRealtime(0.4f); Say(Folk.Here.PageOpen || Folk.Here.Spoke.Length > 0, head + "and they answer the key"); k.Hud.CloseAll(); yield return new WaitForSecondsRealtime(0.5f); }
                    TurnsStand(one, 0f, 7f); a = body.position; yield return new WaitForSeconds(0.5f); if (!goes) { float next = TurnsHour(t, Mathf.Clamp01((TurnsDue(t, k.clock.hour) - one.slip) / t.length), true); if (next < 0f) { Say(false, head + "no walk comes after that"); continue; } k.clock.hour = Mathf.Repeat(next + one.slip / pace / k.clock.HourSeconds, 24f); } yield return Until(() => Flat_(body.position - a).magnitude > 0.8f, 12f);
                    float gone = Flat_(body.position - a).magnitude; Say(gone > 0.3f, head + "left alone they go on: " + gone.ToString("0.0") + " m"); Say(TurnsOff(one) < 0.4f, head + "and are where the hour has them, less the while they waited (" + one.slip.ToString("0.00") + " m)");
                }

                // An hour hurried by, and a night.
                one.slip = 0f; float from = k.clock.hour; k.clock.hurry = 60f; yield return Until(() => Mathf.Repeat(k.clock.hour - from, 24f) > 1f, 10f); k.clock.hurry = 1f; yield return null; yield return null; if (one.now == t && one.body.go != null) Say(TurnsOff(one) < 0.4f, head + "after a hurried hour they are where it has them: " + TurnsOff(one).ToString("0.00") + " m off");
                float wake = Mathf.Repeat(t.from + Mathf.Repeat(t.until - t.from, 24f) * 0.3f, 24f); Bed.Until(k, wake); yield return new WaitForSecondsRealtime(6f); yield return Until(() => !Bed.Asleep && one.now != null && one.body != null && one.body.go != null, 25f); if (one.body == null || one.body.go == null || one.now == null || one.now.walk == null) Say(false, head + "gone after the night"); else Say(TurnsOff(one) < 0.4f, head + "after a sleep to " + wake.ToString("0.0") + " h they are where it has them: " + TurnsOff(one).ToString("0.00") + " m off");
                if (n < whom.Length - 1 || one.body == null || one.body.go == null) continue;

                // The last of them is left in the middle of a walk. The next start: -again.
                t = one.now; go = TurnsHour(t, 0.6f, true); one.slip = 0f; k.clock.hour = Mathf.Repeat(go + 1f / k.clock.HourSeconds, 24f); yield return null; yield return null; TurnsStand(one, 0f, 7f); yield return null; k.Save(); said.Add("LOOK " + head + "left at " + k.clock.hour.ToString("0.000") + " h, they at " + TurnsPlace(one)); k.clock.running = false; yield return new WaitForSeconds(1f); k.Session.Flush();
            }
            k.Hud.CloseAll();
        }

        IEnumerator TurnsCost(School.One one, string head)
        {
            bool had = School.Turns; int cap = Application.targetFrameRate, sync = QualitySettings.vSyncCount; TurnsStand(one, 0f, 7f); k.clock.running = true; Application.targetFrameRate = -1; QualitySettings.vSyncCount = 0; yield return new WaitForSeconds(8f); int people = 0; foreach (var p in School.Here.All) foreach (var q in p.people) if (q.body != null && q.body.go != null && q.now != null && q.now.walk != null) people++;
            var on = new List<float>(); var off = new List<float>(); var gaps = new List<float>(); float last = 0f;
            for (int i = 0; i < 16; i++)
            {
                School.Turns = i % 4 == 0 || i % 4 == 3; yield return new WaitForSeconds(0.5f); var ms = new List<float>(20000); float till = Time.realtimeSinceStartup + 6f; while (Time.realtimeSinceStartup < till) { yield return null; ms.Add(Time.unscaledDeltaTime * 1000f); }
                ms.Sort(); float mid = ms[ms.Count / 2]; (School.Turns ? on : off).Add(mid); if (i % 2 == 1) gaps.Add(School.Turns ? mid - last : last - mid); last = mid;
            }
            School.Turns = had; Application.targetFrameRate = cap; QualitySettings.vSyncCount = sync; on.Sort(); off.Sort(); gaps.Sort(); float cost = (gaps[gaps.Count / 2] + gaps[(gaps.Count - 1) / 2]) / 2f;
            Say(cost < 0.1f, "TIME " + head + "middle frame " + on[on.Count / 2].ToString("0.000") + " ms with the turns, " + off[off.Count / 2].ToString("0.000") + " without; the turns cost " + cost.ToString("0.000") + " ms (eight pairs, from " + gaps[0].ToString("0.000") + " to " + gaps[gaps.Count - 1].ToString("0.000") + "); " + people + " with a walk are drawn");
        }
    }
}
