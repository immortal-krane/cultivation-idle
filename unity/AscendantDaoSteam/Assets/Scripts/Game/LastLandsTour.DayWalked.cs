// One day of one person followed on foot (-only daywalked -shots): from before they are up until they are home again, the clock going by itself, never set. The
// check called `followed` puts everybody where an hour has them; here nobody is put anywhere, so the ways between are walked and are looked at: out at the door,
// to work, off to eat or to a neighbour, back, in at the door. While they walk the day goes at its own pace, and faster while they stay where they are.
using System;
using System.Collections;
using System.Collections.Generic;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void DayWalkedPart() { More["daywalked"] = t => t.DayWalkedRun(); }

        static Vector3 Flat_(Vector3 v) { v.y = 0f; return v; }
        static float Heads_(Vector3 d) { return Mathf.Atan2(d.x, d.z) * Mathf.Rad2Deg; }

        IEnumerator DayWalkedRun()
        {
            const string Home = "azureFoothills"; Weather.Here.Hold("clear"); k.clock.hour = 4.5f; var gate = Array.Find(k.places, q => q.region == Home && q.id == SaveKeeper.Arrival); if (gate == null) { Say(false, "daywalked: no arrival in the Foothills"); yield break; } yield return Put(gate.at, gate.facing); yield return Until(() => Land.Of(Home) != null && Land.Of(Home).crowd != null && Land.Of(Home).crowd.people != null, 60f);
            var crowd = Land.Of(Home) != null ? Land.Of(Home).crowd : null; if (crowd == null || crowd.people == null) { Say(false, "daywalked: no people in the Foothills"); yield break; } k.clock.hour = 10f; crowd.SettleAll(); yield return new WaitForSeconds(1f); var works = new HashSet<int>(); for (int i = 0; i < crowd.people.Length; i++) if (crowd.Does(i) == Does.Work) works.Add(i); // not one whose day off it is
            k.clock.hour = 4.5f; crowd.SettleAll(); yield return new WaitForSeconds(1f);
            // Somebody who works with their hands, has a door and hours, and whose work is a walk from it, but not a journey. The nearest to the gate.
            int one = -1; float best = float.MaxValue; for (int i = 0; i < crowd.people.Length; i++)
            {
                var p = crowd.people[i]; if (!works.Contains(i) || p.act != Crowd.Act.Lift && p.act != Crowd.Act.Crouch && p.act != Crowd.Act.Keep || p.path == null || p.path.Length != 1 || p.home == null || p.home.Length < 4 || p.from == p.until || !crowd.Shelters(i) || crowd.Doing(i) != "Home") continue;
                float walk = 0f; for (int n = 1; n < p.home.Length; n++) walk += Vector3.Distance(p.home[n - 1], p.home[n]); if (walk < 20f || walk > 140f) continue; float far = Flat_(p.path[0] - gate.at).magnitude + (p.act == Crowd.Act.Keep ? 200f : 0f); if (far < best) { best = far; one = i; }
            }
            if (one < 0) { Say(false, "daywalked: nobody here has a door, hours and a walk of 20 to 140 m to work"); yield break; }
            var who = crowd.people[one]; var door = who.home[who.home.Length - 1]; string name = crowd.looks[who.look].name + " (" + who.act + ")"; yield return Put(who.home[Mathf.Max(0, who.home.Length - 3)] + Vector3.up * 0.3f, Heads_(Flat_(door - who.home[Mathf.Max(0, who.home.Length - 3)]))); yield return Until(() => crowd.Doing(one) == "Home", 5f);

            var day = new List<string>(); string stage = crowd.Doing(one), does = ""; var last = crowd.Where(one); bool was = false; float leap = 0f, unseen = 0f, walked = 0f, outAt = -1f, inAt = -1f, walking = 0f, lost = 0f; int pictures = 0; var had = new HashSet<string> { stage }; bool running = k.clock.running; float hurry = k.clock.hurry, start = k.clock.hour, gone = 0f, before = k.clock.hour, picture = 0f; string sofar = stage; k.clock.running = true;
            for (float end = Time.realtimeSinceStartup + 900f; Time.realtimeSinceStartup < end && gone < 23f;)
            {
                yield return null; float hour = k.clock.hour; gone += Mathf.Repeat(hour - before, 24f); before = hour; var now = crowd.Doing(one); var body = crowd.Shown(one); var at = body != null ? body.position : crowd.Where(one); bool moves = now == "Out" || now == "Back" || now == "Trip" || now == "Return"; string at_ = crowd.Does(one).ToString();
                if (at_ != does) { does = at_; day.Add(hour.ToString("0.0") + " means to " + does); }
                if (now != stage)
                {
                    day.Add(hour.ToString("0.0") + " " + now); had.Add(now); sofar += ">" + now; if (stage == "Home") outAt = Mathf.Max(outAt, Flat_(at - door).magnitude); /* their first step: while they are at home the crowd says where they work, not where they are (Crowd.Place) */ if (now == "Home") { inAt = Mathf.Max(inAt, Flat_(last - door).magnitude); } stage = now; picture = 0f;
                }
                // The day goes fast only while they stay where they are; those nobody sees walk as much faster, so they are never hurried in sight.
                k.clock.hurry = moves ? 1f : now == "Home" ? 3f : 14f; /* whoever sets out unseen goes a quarter of a second at the day's own rate at once (Crowd.LookRound): at 14 that was 4 m from the door */ float dt = Time.deltaTime; if (moves) { walking += dt; if (body == null) unseen += dt; else if (was) { float step = Vector3.Distance(at, last); walked += step; leap = Mathf.Max(leap, step - 4.5f * Mathf.Max(dt, 0.02f)); } } was = body != null; last = at;
                // After them, some metres behind, as somebody who follows would go.
                float off = Flat_(at - w.transform.position).magnitude; if (now != "Home" && off > 45f) { lost += dt; if (lost > 6f) { lost = 0f; day.Add(hour.ToString("0.0") + " (lost from sight, caught up)"); k.clock.hurry = 1f; yield return Put(at + Vector3.up * 0.3f, k.rig.follow.yaw); was = false; continue; } } else lost = 0f;
                if (off > 6.5f && now != "Home") { w.steerTo = at; w.steerRun = off > 11f; k.rig.follow.yaw = Mathf.LerpAngle(k.rig.follow.yaw, Heads_(Flat_(at - w.transform.position)), dt * 3f); } else { w.steerTo = null; w.steerRun = false; }
                if (body != null && now != "Home" && (picture -= dt) <= 0f && pictures < 26) { picture = moves ? 9f : 1e9f; k.clock.hurry = 1f; yield return From(at + Quaternion.Euler(0f, body.eulerAngles.y + 50f, 0f) * Vector3.forward * 4.5f + Vector3.up * 1.7f, at + Vector3.up, "daywalked-" + (++pictures).ToString("00") + "-" + now); was = false; before = k.clock.hour; }
                if (now == "Home" && had.Contains("Work") && gone > 14f && (does == "Sleep" || does == "Home")) break;
            }
            w.steerTo = null; w.steerRun = false; k.clock.running = running; k.clock.hurry = hurry; said.Add("LOOK daywalked: the day of a " + name + ": " + string.Join(", ", day));
            Say(had.Contains("Out") && had.Contains("Work") && had.Contains("Back") || had.Contains("Work") && had.Contains("Trip"), "daywalked: they go from their door to work and leave it again on their own feet: " + sofar); Say(crowd.Doing(one) == "Home", "daywalked: and at the end of it they are home, at " + k.clock.hour.ToString("0.0") + " o'clock" + (crowd.Doing(one) == "Home" ? "" : ": NOT, " + crowd.Doing(one)));
            Say(outAt >= 0f && outAt < 3f, "daywalked: they come out by their own door (" + outAt.ToString("0.0") + " m from it at the most)"); if (inAt >= 0f) Say(inAt < 3f, "daywalked: and go in by it (" + inAt.ToString("0.0") + " m)");
            Say(leap < 0.6f, "daywalked: they walk every step of " + walked.ToString("0") + " m, with no leap in sight" + (leap < 0.6f ? "" : ": one of " + leap.ToString("0.0") + " m")); if (walking > 0f) Say(unseen < walking * 0.3f, "daywalked: they were drawn while they walked but for " + unseen.ToString("0") + " of " + walking.ToString("0") + " s"); said.Add("LOOK daywalked: " + (had.Contains("Visit") ? "they were out somewhere besides their work" : "they went nowhere but to their work that day") + "; " + pictures + " pictures, daywalked-01 on, show each part of it in order");
            k.clock.hour = 10f; crowd.SettleAll();
        }
    }
}
