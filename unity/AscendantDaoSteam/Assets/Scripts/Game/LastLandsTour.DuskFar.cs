// Everybody of a land's crowd at the end of the day, those far off too (-only duskfar [-land <id>]; the Foothills and the Venom Jungle).
// The "dusk" parts already prove: nobody vanishes in view, the near ones come home after a jump of the clock and stand in no wall, one is
// followed to a high door and over a bridge, and a look from far off or a second start finds them as the hour has them. Proven here: by the
// game's own clock from six till eleven, everybody with a path is at home, under a shelter or at night work, and whoever is not is named; a
// land put away at half past six and met again at nine has nobody standing on their way nor two of them in one; one far traveller goes on.
using System;
using System.Collections;
using System.Collections.Generic;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void DuskFarPart() { More["duskfar"] = t => t.DuskFarRun(); }

        static float DfFlat(Vector3 a, Vector3 b) { a.y = b.y = 0f; return Vector3.Distance(a, b); }
        static bool DfOnWay(string stage) { return stage == "Out" || stage == "Back" || stage == "Trip" || stage == "Return"; }
        static bool DfSheltered(Crowd c, int i) { return c.ShelterOf(i) >= 0 && c.OnRoad(i) == "There"; }
        /// <summary>A night's reason: their own hours, or their day's plan, have them at work now.</summary>
        static bool DfNight(Crowd c, int i, float hour) { var p = c.people[i]; return c.Doing(i) == "Work" && (DayClock.Within(hour, p.from, p.until) || c.Does(i) == Game.Does.Work); }
        static string DfTally(Crowd c)
        {
            var n = new SortedDictionary<string, int>(StringComparer.Ordinal); for (int i = 0; i < c.people.Length; i++) { var s = DfSheltered(c, i) ? "shelter" : c.Doing(i); int m; n.TryGetValue(s, out m); n[s] = m + 1; }
            var o = new List<string>(); foreach (var e in n) o.Add(e.Value + " " + e.Key); return string.Join(", ", o);
        }
        /// <summary>One person in words: what, where, and how far from their door or shelter.</summary>
        static string DfWho(Crowd c, int i)
        {
            var p = c.people[i]; var at = c.Where(i);
            string from = c.ShelterOf(i) >= 0 ? DfFlat(at, c.ShelterAt(c.ShelterOf(i)).at).ToString("0") + " m from their shelter" : p.home != null && p.home.Length > 1 ? DfFlat(at, p.home[p.home.Length - 1]).ToString("0") + " m from their door" : "no way home";
            return "person " + i + " (" + c.looks[p.look].name + ", " + p.act + ", " + p.from.ToString("0.#") + " to " + p.until.ToString("0.#") + ") " + c.Doing(i) + " at " + SaveCheck.At(at) + ", " + from;
        }

        IEnumerator DuskFarRun()
        {
            var follow = k.rig.follow; var was = w.transform.position; float wasYaw = follow.yaw, wasHour = k.clock.hour; bool ran = k.clock.running; if (Weather.Here != null) Weather.Here.Hold("clear");
            var asked = Route.Arg("-land");
            foreach (var region in asked != null ? new[] { asked } : new[] { "azureFoothills", "venomJungle" })
            {
                var gate = k.Spot(region, SaveKeeper.Arrival); if (gate == null) { said.Add("LOOK duskfar: " + region + " is not in this build"); continue; }
                k.clock.running = false; k.clock.hour = 14f; yield return Put(gate.at, gate.facing); yield return Until(() => Land.Of(region) != null && Land.Of(region).crowd != null, 60f);
                var land = Land.Of(region); if (land == null || land.crowd == null) { Say(false, "duskfar: nobody lives in " + region); continue; }
                yield return DfEvening(region, land.crowd);
                yield return DfPutAway(region, gate);
                yield return DfTraveller(region, gate);
            }
            k.clock.hour = wasHour; k.clock.running = ran; yield return Put(was, wasYaw); follow.yaw = wasYaw;
        }

        /// <summary>At two where the hour has them; then from six by the clock as it goes (a minute an hour), looked at at seven, nine and eleven.</summary>
        IEnumerator DfEvening(string region, Crowd c)
        {
            k.clock.hour = 14f; c.SettleAll(); yield return new WaitForSeconds(3f); int n = c.people.Length; var noon = new Vector3[n]; for (int i = 0; i < n; i++) noon[i] = c.Where(i);
            said.Add("LOOK duskfar " + region + " at 14: " + n + " people: " + DfTally(c));
            k.clock.hour = 18f; k.clock.running = true;
            foreach (float hour in new[] { 19f, 21f, 23f })
            {
                yield return Until(() => k.clock.hour >= hour, (hour - k.clock.hour) * k.clock.HourSeconds + 30f);
                if (k.clock.hour < hour) { Say(false, "duskfar " + region + ": the clock did not come to " + hour); k.clock.running = false; yield break; }
                said.Add("LOOK duskfar " + region + " at " + hour + ": " + DfTally(c));
            }
            k.clock.running = false;
            int home = 0, shelter = 0, work = 0, paths = 0; var out_ = new List<int>();
            for (int i = 0; i < n; i++)
            {
                if (c.people[i].path == null || c.people[i].path.Length == 0) continue; paths++;
                if (c.Doing(i) == "Home") home++; else if (DfSheltered(c, i)) shelter++; else if (DfNight(c, i, 23f)) work++; else out_.Add(i);
            }
            foreach (int i in out_) said.Add("LOOK duskfar " + region + " out at 23: " + DfWho(c, i) + "; at 14 at " + SaveCheck.At(noon[i]));
            Say(out_.Count == 0, "duskfar " + region + " at 23:00: of " + paths + " with a path " + home + " are home, " + shelter + " at a shelter, " + work + " at night work, " + out_.Count + " outside with no night's reason" + (out_.Count > 0 ? ", named above" : ""));
            // Those the row names: whoever has no way home, and in the Foothills whoever comes nearest to 362 W, 1127 N.
            int none = 0; for (int i = 0; i < n; i++) if (c.ShelterOf(i) < 0 && (c.people[i].home == null || c.people[i].home.Length < 2)) { none++; said.Add("LOOK duskfar " + region + " without a way home: " + DfWho(c, i) + "; their place " + SaveCheck.At(c.people[i].path[0])); }
            said.Add("LOOK duskfar " + region + ": " + none + " walk no way home that is known now (some are given one only when one comes near)");
            if (region != "azureFoothills") yield break;
            var spot = EN(-362f, 0f, 1127f); var near = new List<KeyValuePair<float, int>>();
            for (int i = 0; i < n; i++) { float best = float.MaxValue; foreach (var q in c.people[i].path) best = Mathf.Min(best, DfFlat(q, spot)); near.Add(new KeyValuePair<float, int>(best, i)); }
            near.Sort((a, b) => a.Key.CompareTo(b.Key));
            for (int j = 0; j < near.Count && j < 3; j++) said.Add("LOOK duskfar by 362 W, 1127 N: " + near[j].Key.ToString("0") + " m from it goes the path of " + DfWho(c, near[j].Value));
        }

        /// <summary>Half past six here, nine when one comes back: the land has to have been put away between.</summary>
        IEnumerator DfPutAway(string region, NamedPlace gate)
        {
            yield return Put(gate.at, gate.facing); var before = Land.Of(region).crowd; k.clock.hour = 18.5f; before.SettleAll(); yield return new WaitForSeconds(3f); int n = before.people.Length;
            NamedPlace off = null; foreach (var q in k.places) if (q.region != region && q.id == SaveKeeper.Arrival && (off == null || DfFlat(q.at, gate.at) > DfFlat(off.at, gate.at))) off = q;
            if (off == null) { said.Add("LOOK duskfar " + region + ": no other land to go to"); yield break; }
            yield return Put(off.at, off.facing); yield return Until(() => Land.Of(region) == null, 120f); if (Land.Of(region) != null) { said.Add("LOOK duskfar " + region + ": from " + off.title + " the land was still not put away after two minutes, so coming back to it was not tried"); yield break; }
            k.clock.hour = 21f; yield return Put(gate.at, gate.facing); yield return Until(() => Land.Of(region) != null && Land.Of(region).crowd != null, 90f);
            var land = Land.Of(region); if (land == null || land.crowd == null) { Say(false, "duskfar " + region + ": the land did not come back"); yield break; }
            var c = land.crowd; yield return new WaitForSeconds(3f); if (c.people.Length != n) { Say(false, "duskfar " + region + ": back at nine " + c.people.Length + " people, and there were " + n); yield break; }
            // Nobody stands on their way: those going somewhere have moved four seconds later.
            var at = new Vector3[n]; var going = new bool[n]; for (int i = 0; i < n; i++) { going[i] = DfOnWay(c.Doing(i)) && !DfSheltered(c, i); at[i] = c.Where(i); }
            yield return new WaitForSeconds(5f); int stood = 0, moving = 0; string who = "";
            for (int i = 0; i < n; i++) if (going[i] && DfOnWay(c.Doing(i))) { moving++; if (DfFlat(c.Where(i), at[i]) < 0.3f && !c.Held(i)) { stood++; who = DfWho(c, i); } }
            Say(stood == 0, "duskfar " + region + ": back at nine, " + moving + " are on their way and " + stood + " of them stand still in it" + (stood > 0 ? ", the last " + who : ""));
            int crowds = Land.All.FindAll(l => l != null && l.id == region).Count, doubled = 0, drawn = 0; var shown = new List<Vector3>();
            for (int i = 0; i < n; i++) { var t = c.Shown(i); if (t == null) continue; drawn++; if (shown.Exists(q => Vector3.Distance(q, t.position) < 0.2f)) { doubled++; who = DfWho(c, i); } shown.Add(t.position); }
            Say(crowds == 1 && doubled == 0 && drawn == c.LiveCount, "duskfar " + region + ": " + crowds + " of this land, " + drawn + " figures for " + c.LiveCount + " drawn people, " + doubled + " in the same spot as another" + (doubled > 0 ? ", the last " + who : ""));
            yield return Shot("duskfar-" + region + "-back");
            // Whoever is still going is given their way's time (four minutes at the most), then everybody is counted.
            yield return Until(() => { for (int i = 0; i < n; i++) if (DfOnWay(c.Doing(i)) && !DfSheltered(c, i)) return false; return true; }, 240f);
            int home = 0, shelter = 0, work = 0, visit = 0; var rest = new List<int>();
            for (int i = 0; i < n; i++) { var s = c.Doing(i); if (s == "Home") home++; else if (DfSheltered(c, i)) shelter++; else if (s == "Work") work++; else if (s == "Visit") visit++; else rest.Add(i); }
            foreach (int i in rest) said.Add("LOOK duskfar " + region + " still on the way: " + DfWho(c, i));
            Say(rest.Count == 0, "duskfar " + region + ": " + home + " home + " + shelter + " at a shelter + " + work + " working + " + visit + " out of an evening, of " + n + "; " + rest.Count + " are none of these");
        }

        /// <summary>One on a long road, from six, followed for three minutes at the most.</summary>
        IEnumerator DfTraveller(string region, NamedPlace gate)
        {
            yield return Put(gate.at, gate.facing); var land = Land.Of(region); if (land == null || land.crowd == null) yield break; var c = land.crowd; k.clock.running = false; k.clock.hour = 17.9f; c.SettleAll(); yield return new WaitForSeconds(2f);
            int who = -1; float best = 0f; bool due = false;
            for (int i = 0; i < c.people.Length; i++)
            {
                var p = c.people[i]; if (p.path.Length <= 150 || p.act > Crowd.Act.Play || c.Doing(i) == "Home") continue; bool off = !DayClock.Within(18.05f, p.from, p.until); float far = 0f; foreach (var q in p.path) far = Mathf.Max(far, DfFlat(q, p.path[0]));
                if (who < 0 || off && !due || off == due && far > best) { who = i; best = far; due = off; }
            }
            if (who < 0) { said.Add("LOOK duskfar " + region + ": nobody is out on a long road at six, so nobody was followed"); yield break; }
            var one = c.people[who]; yield return Put(c.Where(who) + new Vector3(3f, 0.3f, 3f), 45f); k.clock.hour = 18f; yield return Until(() => c.Shown(who) != null || c.Doing(who) == "Home", 25f);
            if (c.Shown(who) == null) { said.Add("LOOK duskfar " + region + ": the traveller " + DfWho(c, who) + " was not drawn, so they were not followed"); yield break; }
            // How much of their round is left before the place where their way home begins.
            Func<Vector3, float> left = at =>
            {
                int near = 0; for (int i = 1; i < one.path.Length; i++) if ((one.path[i] - at).sqrMagnitude < (one.path[near] - at).sqrMagnitude) near = i; float m = 0f; for (int i = near; i < one.path.Length; i++) m += Vector3.Distance(one.path[i], one.path[(i + 1) % one.path.Length]); return m;
            };
            k.clock.running = true; var last = c.Where(who); float first = left(last), gone = 0f, stood = 0f, longest = 0f, began = Time.realtimeSinceStartup, end = began + 180f; var anchor = last; bool shot = false; int lost = 0; string stage = c.Doing(who), stages = stage;
            while (Time.realtimeSinceStartup < end && c.Doing(who) != "Home")
            {
                yield return null; if (c.Doing(who) != stage) { stage = c.Doing(who); stages += ", " + stage; }
                var t = c.Shown(who); if (t == null) { if (stage == "Home") break; lost++; yield return Put(c.Where(who) + new Vector3(3f, 0.3f, 3f), 45f); yield return Until(() => c.Shown(who) != null || c.Doing(who) == "Home", 15f); if (c.Shown(who) == null) break; last = anchor = c.Shown(who).position; stood = 0f; continue; }
                gone += DfFlat(t.position, last); last = t.position; if (DfFlat(last, anchor) > 0.4f) { anchor = last; stood = 0f; } else { stood += Time.deltaTime; longest = Mathf.Max(longest, stood); }
                float off = DfFlat(last, w.transform.position); w.steerTo = off > 7f ? last : (Vector3?)null; w.steerRun = off > 14f; if (off > 1f) k.rig.follow.yaw = Quaternion.LookRotation(Vector3.ProjectOnPlane(last - w.transform.position, Vector3.up)).eulerAngles.y;
                if (off > 30f) { w.steerTo = null; lost++; yield return Put(last + new Vector3(3f, 0.3f, 3f), 45f); }
                if (!shot && Time.realtimeSinceStartup > began + 20f) { shot = true; yield return Shot("duskfar-" + region + "-road"); }
                if (longest > 60f) break;
            }
            w.steerTo = null; w.steerRun = false; k.clock.running = false; yield return Shot("duskfar-" + region + "-road-end");
            bool home = c.Doing(who) == "Home"; float after = stage == "Back" && one.home.Length > 1 ? DfFlat(last, one.home[one.home.Length - 1]) : left(last);
            string what = "duskfar " + region + ": " + DfWho(c, who) + ", followed " + gone.ToString("0") + " m (" + stages + "), held " + longest.ToString("0") + " s at the longest, lost from sight " + lost + " times";
            if (gone < 10f && !home) { Say(false, what + ": they hardly went anywhere"); yield break; }
            Say(longest <= 20f, what);
            if (!due) said.Add("LOOK duskfar " + region + ": their day goes on until " + one.until.ToString("0.#") + ", so going home was not tried");
            else if (home || stage == "Back") said.Add("LOOK duskfar " + region + ": " + (home ? "they came home" : "they are on their own way home, " + after.ToString("0") + " m from the door"));
            else Say(after < first, "duskfar " + region + ": their round has " + after.ToString("0") + " m left to where the way home begins, and had " + first.ToString("0"));
        }
    }
}
