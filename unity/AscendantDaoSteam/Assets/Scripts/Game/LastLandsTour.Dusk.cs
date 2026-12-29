// People at the end of their day, in the Foothills' town and on the ways home of three lands (-only dusk): nobody vanishes before one's
// eyes, somebody is followed up to a high door and over a bridge, a jump of the clock and a walk away leave everybody where the hour has
// them. `-only dusk-again` is a second start on the same save: the first left it in the middle of the evening.
using System;
using System.Collections;
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void DuskPart() { More["dusk"] = t => t.DuskRun(); More["dusk-round"] = t => t.RoundRun(); More["dusk-far"] = t => t.FarRun(); More["dusk-again"] = t => t.DuskAgain(); }

        const float LongRoad = 150f; // more points than this is a journey, not a walk about town (Crowd.Settle)
        static bool duskLeft; // this start wrote the note itself: the second has to be a start of its own
        string DuskNote { get { return Path.Combine(dir, "dusk-left.txt"); } }
        static Vector3 Low(Vector3 v) { v.y = 0f; return v; }
        static bool Abed(string stage) { return stage == "Home" || stage == "Back"; }

        /// <summary>Whether somebody standing there would be seen: in the picture and with nothing solid between.</summary>
        static bool InView(Vector3 at)
        {
            var eye = Camera.main; if (eye == null) return false; var v = eye.WorldToViewportPoint(at + Vector3.up * 1.2f); if (v.z <= 0f || v.x <= 0f || v.x >= 1f || v.y <= 0f || v.y >= 1f) return false;
            return !Physics.Linecast(eye.transform.position, at + Vector3.up * 1.2f, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore);
        }

        /// <summary>Beside somebody, and looking at them. Nobody within 45 m is drawn while one looks their way (Crowd.Bring), so first with the back to them.</summary>
        IEnumerator Beside(Crowd crowd, int who)
        {
            yield return Put(crowd.Where(who) + new Vector3(3f, 0.3f, 3f), 45f); k.rig.follow.yaw = 45f; yield return Until(() => crowd.Shown(who) != null || crowd.Doing(who) == "Home", 20f);
            var to = Low(crowd.Where(who) - w.transform.position); if (to.magnitude > 0.5f) k.rig.follow.yaw = Quaternion.LookRotation(to).eulerAngles.y; yield return null;
        }

        /// <summary>Somebody who walks a round, and turns for home only where it begins (Crowd.Turn).</summary>
        static bool Walks(Crowd.Person p) { return p.act <= Crowd.Act.Play && p.path.Length > 1; }
        static float Length(Vector3[] way, bool round) { float sum = 0f; for (int i = 1; i < way.Length; i++) sum += Vector3.Distance(way[i - 1], way[i]); return round && way.Length > 1 ? sum + Vector3.Distance(way[way.Length - 1], way[0]) : sum; }

        IEnumerator DuskRun()
        {
            Weather.Here.Hold("clear"); var gate = Array.Find(k.places, q => q.region == "azureFoothills" && q.id == SaveKeeper.Arrival);
            yield return Put(gate.at, gate.facing); yield return Until(() => Land.Of("azureFoothills") != null && Land.Of("azureFoothills").crowd != null, 60f);
            var land = Land.Of("azureFoothills"); if (land == null || land.crowd == null) { Say(false, "dusk: nobody lives in the Foothills"); yield break; }
            yield return Evening(land.crowd); yield return Jump(land.crowd); yield return Away(gate);
            yield return Homeward("azureFoothills", true); yield return Homeward("thousandIsles", true);
            foreach (var high in new[] { "blackwindMarsh", "venomJungle", "cloudpiercer" }) yield return Homeward(high, false);
            yield return Traveller("azureFoothills"); yield return Leave(gate);
        }

        /// <summary>One traveller all the way round and back to where they were met, some twenty minutes: half a round goes by one village only.</summary>
        IEnumerator RoundRun() { Weather.Here.Hold("clear"); yield return Traveller("azureFoothills", 1f); }

        /// <summary>Farther than the land is kept: at half past six to another land and back, and the land has to have been put away between. Everybody is at what the hour has them at.</summary>
        IEnumerator FarRun()
        {
            Weather.Here.Hold("clear"); const string Home = "azureFoothills"; var gate = Array.Find(k.places, q => q.region == Home && q.id == SaveKeeper.Arrival);
            yield return Put(gate.at, gate.facing); yield return Until(() => Land.Of(Home) != null && Land.Of(Home).crowd != null, 60f); var land = Land.Of(Home); if (land == null || land.crowd == null) { Say(false, "dusk-far: nobody lives in the Foothills"); yield break; }
            var crowd = land.crowd; k.clock.running = false; k.clock.hour = 18.5f; crowd.SettleAll(); yield return new WaitForSeconds(3f); int n = crowd.people.Length; var stage = new string[n]; for (int i = 0; i < n; i++) stage[i] = crowd.Doing(i);
            NamedPlace off = null; foreach (var q in k.places) if (q.region != Home && q.id == SaveKeeper.Arrival && (off == null || Low(q.at - gate.at).sqrMagnitude > Low(off.at - gate.at).sqrMagnitude)) off = q;
            if (off == null) { Say(false, "dusk-far: there is no other land in this build"); yield break; }
            int put = w.world.Unloads; float began = Time.realtimeSinceStartup; yield return Put(off.at, off.facing); yield return Until(() => Land.Of(Home) == null, 120f); bool gone = Land.Of(Home) == null;
            Say(gone, "dusk-far: " + Low(off.at - gate.at).magnitude.ToString("0") + " m off, in " + off.title + ", the Foothills " + (gone ? "were put away after " + (Time.realtimeSinceStartup - began).ToString("0") + " s" : "were still there after two minutes") + ", " + (w.world.Unloads - put) + " tiles let go"); if (!gone) yield break;
            yield return new WaitForSeconds(20f); yield return Put(gate.at, gate.facing); yield return Until(() => Land.Of(Home) != null && Land.Of(Home).crowd != null, 90f); yield return new WaitForSeconds(3f);
            var after = Land.Of(Home); if (after == null || after.crowd == null) { Say(false, "dusk-far: the Foothills did not come back"); yield break; }
            Say(!ReferenceEquals(after.crowd, crowd), "dusk-far: they were made anew"); crowd = after.crowd; if (crowd.people.Length != n) { Say(false, "dusk-far: the town has " + crowd.people.Length + " people, and had " + n); yield break; }
            int other = 0; string who = ""; for (int i = 0; i < n; i++) if (Abed(stage[i]) != Abed(crowd.Doing(i))) { other++; who = "person " + i + " " + stage[i] + ", then " + crowd.Doing(i); }
            Say(other == 0, "dusk-far: back at half past six, all " + n + " are at what they were at" + (other > 0 ? ": " + other + " are not, the last " + who : "")); yield return Shot("dusk-far-back");
        }

        /// <summary>From five till eight by the game's own clock, looking slowly round: who was in plain view and is gone, and was not at their own door.</summary>
        IEnumerator Evening(Crowd crowd)
        {
            k.clock.hour = 17f; crowd.SettleAll(); yield return new WaitForSeconds(2f); k.clock.running = true;
            var was = new Dictionary<int, Vector3>(); var viewed = new HashSet<int>(); var home = new HashSet<int>(); int gone = 0; string worst = ""; float end = Time.realtimeSinceStartup + 4f * k.clock.HourSeconds;
            while (k.clock.hour < 20f && k.clock.hour > 16f && Time.realtimeSinceStartup < end)
            {
                k.rig.follow.yaw += 12f * Time.unscaledDeltaTime; yield return null;
                for (int i = 0; i < crowd.people.Length; i++)
                {
                    var t = crowd.Shown(i); Vector3 last;
                    if (t != null) { was[i] = t.position; if (Low(t.position - w.transform.position).magnitude < 40f && InView(t.position)) viewed.Add(i); else viewed.Remove(i); continue; }
                    if (!was.TryGetValue(i, out last)) continue; was.Remove(i); if (!viewed.Remove(i) || !InView(last)) continue;
                    var p = crowd.people[i]; float door = p.home.Length > 1 ? Low(last - p.home[p.home.Length - 1]).magnitude : 999f;
                    if (crowd.Doing(i) == "Home" && door < 2.5f) { home.Add(i); continue; }
                    gone++; worst = "person " + i + " at " + SaveCheck.At(last) + (door < 999f ? ", " + door.ToString("0.0") + " m from their door" : ", who has no door");
                }
            }
            k.clock.running = false; if (home.Count == 0) said.Add("LOOK dusk: nobody was seen to go in at a door between five and eight, so little was tried");
            Say(gone == 0, "dusk: from five till eight nobody vanishes in plain view (" + home.Count + " went in at their own door before one's eyes)" + (gone > 0 ? ": " + gone + " did, the last " + worst : "")); yield return Shot("dusk-eight");
        }

        /// <summary>From noon to eleven at night in one step.</summary>
        IEnumerator Jump(Crowd crowd)
        {
            k.clock.hour = 12f; crowd.SettleAll(); yield return new WaitForSeconds(3f); k.clock.hour = 23f; float began = Time.time; Func<int, bool> late = i => { var p = crowd.people[i]; return p.path.Length <= LongRoad && p.home.Length > 1 && !DayClock.Within(23f, p.from, p.until) && crowd.Doing(i) != "Home"; };
            Func<int> left = () => { int n = 0; for (int i = 0; i < crowd.people.Length; i++) if (late(i)) n++; return n; };
            float longest = 0f; for (int i = 0; i < crowd.people.Length; i++) if (late(i)) { var p = crowd.people[i]; longest = Mathf.Max(longest, ((Walks(p) ? Length(p.path, true) : 0f) + Length(p.home, false)) / (p.slow ? 0.75f : 1.25f)); }
            float limit = Mathf.Clamp(longest * 1.5f + 60f, 120f, 1500f); int first = left(); yield return Until(() => left() == 0, limit); int still = left(); string who = ""; for (int i = 0; i < crowd.people.Length && who == ""; i++) if (late(i)) who = ", one of them person " + i + " (" + crowd.Doing(i) + ") at " + SaveCheck.At(crowd.Where(i));
            Say(still == 0, "dusk: the clock jumps from 12 to 23: " + first + " were out, and after " + (Time.time - began).ToString("0") + " s " + still + " still are (the longest round and way home of them take " + longest.ToString("0") + " s without a rest, " + limit.ToString("0") + " s were given)" + who);
            int walls = 0, drawn = 0; string where = "";
            for (int i = 0; i < crowd.people.Length; i++)
            {
                var t = crowd.Shown(i); if (t == null) continue; drawn++;
                foreach (var c in Physics.OverlapCapsule(t.position + Vector3.up * 0.95f, t.position + Vector3.up * 1.4f, 0.12f, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore)) if (!(c is TerrainCollider) && !(c is CharacterController) && !c.transform.IsChildOf(t)) { walls++; where = "person " + i + " in " + c.name + " at " + SaveCheck.At(t.position); break; }
            }
            if (drawn == 0) said.Add("LOOK dusk: nobody is drawn near by at 23:00, so nobody could stand in a wall"); else Say(walls == 0, "dusk: of " + drawn + " still about at 23:00 none stands in a wall" + (walls > 0 ? ": " + walls + " do, " + where : ""));
        }

        /// <summary>Half past six, the clock standing still: 600 metres off and back, and everybody is at what they were at.</summary>
        IEnumerator Away(NamedPlace gate)
        {
            yield return Put(gate.at, gate.facing); var crowd = Land.Of(gate.region).crowd; k.clock.hour = 18.5f; crowd.SettleAll(); yield return new WaitForSeconds(3f);
            int n = crowd.people.Length; var stage = new string[n]; for (int i = 0; i < n; i++) stage[i] = crowd.Doing(i);
            float far = 0f; for (int i = 0; i < 8 && far < 500f; i++) { yield return Put(gate.at + Quaternion.Euler(0f, i * 45f, 0f) * Vector3.forward * 620f, 0f); far = Low(w.transform.position - gate.at).magnitude; }
            if (far < 500f) { said.Add("LOOK dusk: nowhere to stand some 600 m from the gate"); yield break; }
            yield return new WaitForSeconds(20f); var there = Land.Of(gate.region); bool dropped = there == null || there.crowd != crowd; yield return Put(gate.at, gate.facing); yield return Until(() => Land.Of(gate.region) != null && Land.Of(gate.region).crowd != null, 60f);
            yield return new WaitForSeconds(3f); // those due to leave go at the first look round
            crowd = Land.Of(gate.region).crowd; int other = 0; string who = ""; if (crowd.people.Length != n) { Say(false, "dusk: the town has " + crowd.people.Length + " people after a walk, and had " + n); yield break; }
            for (int i = 0; i < n; i++) if (Abed(stage[i]) != Abed(crowd.Doing(i))) { other++; who = "person " + i + " " + stage[i] + ", then " + crowd.Doing(i); }
            Say(other == 0, "dusk: " + far.ToString("0") + " m away and back at half past six, all " + n + " are at what they were at" + (dropped ? " (the land had been put away)" : " (the land stayed in)") + (other > 0 ? ": " + other + " are not, the last " + who : ""));
        }

        /// <summary>One person all the way home, by the way that climbs most, or that hangs highest over the ground, as a bridge does.</summary>
        IEnumerator Homeward(string region, bool bridge)
        {
            var gate = k.Spot(region, SaveKeeper.Arrival); if (gate == null) { said.Add("LOOK dusk: " + region + " is not in this build"); yield break; }
            yield return Put(gate.at, gate.facing); yield return Until(() => Land.Of(region) != null && Land.Of(region).crowd != null, 60f); if (Land.Of(region) == null || Land.Of(region).crowd == null) { Say(false, "dusk: nobody lives in " + region); yield break; }
            var crowd = Land.Of(region).crowd; int who = -1; float best = bridge ? 1.5f : 1f; var world = TileStreamer.World;
            for (int i = 0; i < crowd.people.Length; i++)
            {
                var p = crowd.people[i]; if (p.home.Length < 2 || p.from == p.until || p.path.Length > LongRoad || Walks(p)) continue; float much = 0f;
                if (!bridge) { foreach (var q in p.home) much = Mathf.Max(much, q.y - p.home[0].y); }
                else for (int j = 0; j + 1 < p.home.Length; j++) for (float s = 0f; s < 1f; s += 0.2f) { var q = Vector3.Lerp(p.home[j], p.home[j + 1], s); if (Low(q - p.home[0]).magnitude > 4f && Low(q - p.home[p.home.Length - 1]).magnitude > 6f) much = Mathf.Max(much, q.y - world.CoarseHeight(q.x, q.z)); }
                if (much > best) { best = much; who = i; }
            }
            string way = bridge ? "over a bridge" : "up to a high door"; if (who < 0) { said.Add("LOOK dusk: nobody in " + region + " who stays at one place goes home " + way); yield break; }
            var one = crowd.people[who]; float length = 0f; for (int j = 1; j < one.home.Length; j++) length += Vector3.Distance(one.home[j - 1], one.home[j]);
            k.clock.hour = Mathf.Repeat(one.until - 0.03f, 24f); crowd.SettleAll(); yield return Beside(crowd, who); k.clock.hour = Mathf.Repeat(one.until - 0.03f, 24f); k.clock.running = true;
            float limit = Time.realtimeSinceStartup + length / 0.7f + 60f, offGround = 0f, climbed = 0f; int vanished = 0; bool set = false, crossed = false; var last = crowd.Where(who); string on = "";
            while (Time.realtimeSinceStartup < limit && !(set && crowd.Doing(who) == "Home"))
            {
                yield return null; var t = crowd.Shown(who); if (crowd.Doing(who) == "Back") set = true; else if (!set) continue;
                if (t == null) { if (crowd.Doing(who) != "Home" && Low(last - w.transform.position).magnitude < 35f) vanished++; if (crowd.Doing(who) != "Home") { yield return Beside(crowd, who); last = crowd.Where(who); if (crowd.Shown(who) == null && crowd.Doing(who) != "Home") { said.Add("LOOK dusk: person " + who + " of " + region + " was not drawn again beside one, so they were followed no further"); break; } } continue; }
                last = t.position; climbed = Mathf.Max(climbed, last.y - one.home[0].y); RaycastHit hit; bool floor = Physics.Raycast(last + Vector3.up * 1f, Vector3.down, out hit, 2.5f, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore);
                bool atDoor = Low(last - one.home[one.home.Length - 1]).magnitude < 2f; // the floor inside may not be in yet
                if (!floor || Mathf.Abs(hit.point.y - last.y) > 0.4f) { if (!atDoor) offGround += Time.deltaTime; } else if (!(hit.collider is TerrainCollider) && hit.point.y - world.CoarseHeight(last.x, last.z) > 1f) { crossed = true; on = hit.collider.name; }
                float off = Low(last - w.transform.position).magnitude; w.steerTo = off > 7f ? last : (Vector3?)null; if (off > 1f) k.rig.follow.yaw = Quaternion.LookRotation(Low(last - w.transform.position)).eulerAngles.y;
                if (off > 30f) { w.steerTo = null; yield return Beside(crowd, who); }
            }
            w.steerTo = null; k.clock.running = false; bool came = set && crowd.Doing(who) == "Home"; float short_ = Low(last - one.home[one.home.Length - 1]).magnitude;
            if (bridge && !crossed) said.Add("LOOK dusk: person " + who + " of " + region + " was chosen for a bridge, and none was seen under them: on a steep bank the measure is rough");
            Say(came && vanished == 0 && offGround < 1f && short_ < 3f, "dusk: in " + region + " person " + who + " goes home " + way + ", " + length.ToString("0") + " m and " + climbed.ToString("0.0") + " m up: " + (came ? "in at the door" : set ? "never came to the door" : "never set out") + ", " + vanished + " times gone on the way, " + offGround.ToString("0.0") + " s off the ground" + (crossed ? ", over " + on : bridge ? ", over no bridge" : "") + (came ? "" : "; last at " + SaveCheck.At(last)));
            yield return Shot("dusk-" + region + (bridge ? "-bridge" : "-door"));
        }

        /// <summary>Somebody on a long road, followed for as long as that part of their round takes: half of it, a quarter of an hour at most, or the whole.</summary>
        IEnumerator Traveller(string region, float part = 0.5f)
        {
            var gate = k.Spot(region, SaveKeeper.Arrival); yield return Put(gate.at, gate.facing); var crowd = Land.Of(region).crowd; k.clock.hour = 9f; crowd.SettleAll(); int who = -1; float best = 0f;
            for (int i = 0; i < crowd.people.Length; i++) { var p = crowd.people[i]; if (p.path.Length <= LongRoad || p.act > Crowd.Act.Play || crowd.Doing(i) != "Work") continue; float m = 0f; foreach (var q in p.path) m = Mathf.Max(m, Low(q - p.path[0]).magnitude); if (m > best) { best = m; who = i; } }
            if (who < 0) { said.Add("LOOK dusk: nobody is on a long road in " + region); yield break; }
            Func<Vector3, string> by = at => { NamedPlace near = null; foreach (var p in k.places) if (p.region == region && !p.underground && (near == null || Low(p.centre - at).sqrMagnitude < Low(near.centre - at).sqrMagnitude)) near = p; return near.title + " (" + Low(near.centre - at).magnitude.ToString("0") + " m)"; };
            float round = 0f; { var path = crowd.people[who].path; for (int i = 0; i < path.Length; i++) round += Vector3.Distance(path[i], path[(i + 1) % path.Length]); }
            var from = crowd.Where(who); var last = from; float gone = 0f, began = Time.time, end = Time.realtimeSinceStartup + Mathf.Min(part < 1f ? 900f : 2400f, round * part / 1.06f + (part < 1f ? 60f : 240f)), stood = 0f; int vanished = 0, jumps = 0; string places = by(from); var seen = new HashSet<string> { places.Substring(0, places.LastIndexOf(" (", StringComparison.Ordinal)) }; float ask = 0f;
            while (Time.realtimeSinceStartup < end && gone < round * part)
            {
                yield return null; var t = crowd.Shown(who); if (t == null) { if (Low(crowd.Where(who) - w.transform.position).magnitude < 35f && Time.time - began > 20f) vanished++; yield return Beside(crowd, who); last = crowd.Where(who); if (crowd.Shown(who) == null) break; continue; }
                float step = Low(t.position - last).magnitude; if (step > 1.5f + 4f * Time.deltaTime) jumps++; gone += step; stood = step < 0.0005f ? stood + Time.deltaTime : 0f; last = t.position; float off = Low(last - w.transform.position).magnitude; w.steerTo = off > 7f ? last : (Vector3?)null; w.steerRun = off > 14f;
                if (Time.time > ask) { ask = Time.time + 3f; var b = by(last); if (Low(last - from).magnitude > 60f && seen.Add(b.Substring(0, b.LastIndexOf(" (", StringComparison.Ordinal)))) places += ", " + b; }
                if (stood > 90f) break;
            }
            w.steerTo = null; w.steerRun = false;
            if (part >= 1f) Say(gone >= round * 0.98f, "dusk-round: they were followed all the way round, " + gone.ToString("0") + " of " + round.ToString("0") + " m, and end " + Low(last - from).magnitude.ToString("0") + " m from where they were met");
            Say(vanished == 0 && jumps == 0 && stood <= 90f && seen.Count > 1, "dusk: a traveller of " + region + " (person " + who + ") is followed " + gone.ToString("0") + " m of a round of " + round.ToString("0") + ": by " + places + "; " + vanished + " times gone, " + jumps + " jumps" + (stood > 90f ? ", stood still at " + SaveCheck.At(last) : ""));
        }

        /// <summary>Half past six in the gate, some of them on their way: what the second start compares with.</summary>
        IEnumerator Leave(NamedPlace gate)
        {
            yield return Put(gate.at, gate.facing); var crowd = Land.Of(gate.region).crowd; k.clock.hour = 18.4f; crowd.SettleAll(); k.clock.running = true; yield return Until(() => k.clock.hour >= 18.5f, 30f); k.clock.running = false;
            var lines = new List<string> { k.clock.hour.ToString("R", CultureInfo.InvariantCulture) }; for (int i = 0; i < crowd.people.Length; i++) lines.Add(crowd.Doing(i)); File.WriteAllLines(DuskNote, lines); duskLeft = true;
            Say(k.Save(), "dusk: saved at half past six, " + crowd.Count("Back") + " on their way home"); yield return new WaitForSeconds(1f); k.Session.Flush();
        }

        IEnumerator DuskAgain()
        {
            if (duskLeft) { said.Add("LOOK dusk-again: it needs a start of its own, after -only dusk"); yield break; } if (!File.Exists(DuskNote)) { said.Add("LOOK dusk-again: -only dusk has not been run before it"); yield break; }
            var lines = File.ReadAllLines(DuskNote); float left = float.Parse(lines[0], CultureInfo.InvariantCulture), now = k.clock.hour; yield return Until(() => Land.Of("azureFoothills") != null && Land.Of("azureFoothills").crowd != null, 60f); var land = Land.Of("azureFoothills"); if (land == null) { Say(false, "dusk-again: they do not stand in the Foothills"); yield break; }
            yield return new WaitForSeconds(2f); var crowd = land.crowd; int n = Mathf.Min(crowd.people.Length, lines.Length - 1), wrong = 0, same = 0; string who = "";
            for (int i = 0; i < n; i++)
            {
                var p = crowd.people[i]; bool abed = Abed(crowd.Doing(i)); if (abed == Abed(lines[i + 1])) same++;
                bool edge = DayClock.Within(Mathf.Repeat(now + 0.4f, 24f), p.from, p.until) != DayClock.Within(Mathf.Repeat(now - 0.1f, 24f), p.from, p.until); if (crowd.Doing(i) == "Out") continue; // on their way: they leave home earlier the longer it is
                if (!edge && abed == DayClock.Within(now, p.from, p.until)) { wrong++; who = "person " + i + " (" + crowd.Doing(i) + ", at it from " + p.from + " to " + p.until + ")"; }
            }
            Say(Mathf.Abs(Mathf.DeltaAngle(left * 15f, now * 15f)) < 7.5f, "dusk-again: left at " + left.ToString("0.0") + " o'clock, opened at " + now.ToString("0.0"));
            Say(wrong == 0, "dusk-again: everybody is where the hour has them" + (wrong > 0 ? ": " + wrong + " are not, the last " + who : "") + "; " + same + " of " + n + " as they were left"); yield return Shot("dusk-again");
        }
    }
}
