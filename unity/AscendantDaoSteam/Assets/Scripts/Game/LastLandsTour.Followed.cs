// People at their work, each looked for by what they do and then watched for some seconds (-only followed -shots); one of them by the hour from
// before dawn to midnight; and a town left at ten and come back to at eight in the evening. It proves who is where and that they move; whether
// it looks like work is for whoever judges the pictures.
using System.Collections;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void FollowedPart() { More["followed"] = t => t.FollowedRun(); }

        IEnumerator FollowedRun()
        {
            Weather.Here.Hold("clear");
            foreach (var a in new[] { ("azureFoothills", Crowd.Act.Lift, "", "goods", 10f), ("redDust", Crowd.Act.Lift, "", "ore", 10f), ("redDust", Crowd.Act.Guard, "", "stores", 10f), ("willowmere", Crowd.Act.Walk, "farmer", "farmer", 9f), ("azureFoothills", Crowd.Act.Meditate, "", "meditates", 9f), ("azureFoothills", Crowd.Act.Spar, "", "spars", 9f), ("emberWastes", Crowd.Act.Crouch, "disciple", "fire", 10f) })
            {
                k.clock.hour = a.Item5; yield return Off(a.Item1); var land = Land.Of(a.Item1); var crowd = land != null ? land.crowd : null; if (crowd == null || crowd.people == null) { Say(false, "followed " + a.Item4 + ": no people in " + a.Item1); continue; }
                int seen = 0, tried = 0; for (int i = 0; i < crowd.people.Length && seen < 2 && tried < 6; i++)
                {
                    var p = crowd.people[i]; if (p.act != a.Item2 || a.Item3.Length > 0 && !crowd.looks[p.look].name.StartsWith(a.Item3) || crowd.Doing(i) != "Work") continue; tried++; var at = crowd.Where(i); yield return Put(at + Quaternion.Euler(0f, p.yaw + 35f, 0f) * Vector3.forward * 7f + Vector3.up * 0.3f, p.yaw + 215f); yield return Until(() => crowd.Shown(i) != null, 12f);
                    var body = crowd.Shown(i); if (body == null) continue; seen++; var hand = Figure.Find(body, "RightHand"); var start = body.position; float went = 0f, stirred = 0f; Vector3 last = hand != null ? body.InverseTransformPoint(hand.position) : Vector3.zero, first = last;
                    for (int s = 0; s < 5; s++) { for (float end = Time.time + 1f; Time.time < end;) { yield return null; if (crowd.Shown(i) == null) break; went = Mathf.Max(went, Vector3.Distance(start, body.position)); if (hand != null) stirred = Mathf.Max(stirred, Vector3.Distance(first, body.InverseTransformPoint(hand.position))); } if (crowd.Shown(i) == null) break; yield return From(body.position + Quaternion.Euler(0f, body.eulerAngles.y + 40f, 0f) * Vector3.forward * 4.5f + Vector3.up * 1.9f, body.position + Vector3.up * 1f, "followed-" + a.Item4 + "-" + seen + "-" + s); }
                    said.Add("LOOK followed " + a.Item4 + ": " + crowd.looks[p.look].name + " (" + p.act + ") at " + SaveCheck.At(start) + ", went " + went.ToString("0.0") + " m, the hand moved " + stirred.ToString("0.00") + " m");
                }
                Say(seen > 0, "followed " + a.Item4 + ": " + seen + " found at it in " + a.Item1 + (seen > 0 ? "" : " at " + a.Item5 + " o'clock"));
            }
            // One day of one person with a door of their own, and what a whole town is at by the hour.
            yield return Off("azureFoothills"); var town = Land.Of("azureFoothills") != null ? Land.Of("azureFoothills").crowd : null; if (town == null) yield break; int one = -1; for (int i = 0; i < town.people.Length && one < 0; i++) if (town.people[i].act == Crowd.Act.Keep && town.Shelters(i) && town.people[i].from != town.people[i].until) one = i;
            if (one < 0) Say(false, "followed: nobody with a door and hours of their own"); else
            {
                string day = ""; bool home = false, work = false; yield return Put(town.people[one].path != null && town.people[one].path.Length > 0 ? town.people[one].path[0] + Vector3.up * 0.3f : town.Where(one) + Vector3.up * 0.3f, 0f);
                for (float h = 4f; h < 24f; h += 1f) { k.clock.hour = h; town.SettleAll(); yield return new WaitForSeconds(1.2f); string does = town.Doing(one); day += (day == "" ? "" : ", ") + h + " " + does; home |= does == "Home"; work |= does == "Work"; if ((h == 5f || h == 8f || h == 13f || h == 20f || h == 23f) && town.Shown(one) != null) { var b = town.Shown(one); yield return From(b.position + b.forward * 5f + Vector3.up * 1.9f, b.position + Vector3.up, "followed-day-" + h); } }
                Say(home && work, "followed: one day of a " + town.looks[town.people[one].look].name + ": " + day);
            }
            k.clock.hour = 10f; yield return Off("azureFoothills"); int ten = town != null ? town.Count("Work") : 0; yield return Shot("followed-town-10"); yield return Off("frostpeak"); k.clock.hour = 20f; yield return Off("azureFoothills"); town = Land.Of("azureFoothills") != null ? Land.Of("azureFoothills").crowd : null; int eight = town != null ? town.Count("Work") : 0, indoors = town != null ? town.Count("Home") : 0; yield return Shot("followed-town-20");
            Say(ten > 0 && indoors > 0 && eight < ten, "followed: at ten " + ten + " are at work; left, and come back at eight in the evening, " + eight + " are, and " + indoors + " are at home");
        }

        IEnumerator Off(string land) { var p = System.Array.Find(k.places, q => q.region == land && q.id == SaveKeeper.Arrival) ?? System.Array.Find(k.places, q => q.region == land && !q.underground); if (p == null) yield break; yield return Put(p.at, p.facing); yield return Until(() => Land.Of(land) != null && Land.Of(land).crowd != null, 40f); }
    }
}
