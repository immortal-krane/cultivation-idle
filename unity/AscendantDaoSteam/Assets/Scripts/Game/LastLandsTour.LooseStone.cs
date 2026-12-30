// A stone one can push (-only loosestone): at each of its four seats one lies on open ground; walked into it rolls, no more than its few steps, stays when left alone, and lies at home again when out of sight.
using System;
using System.Collections;
using System.Linq;
using UnityEngine;
using UnityEngine.InputSystem;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void LooseStonePart() { More["loosestone"] = t => t.LooseStoneRun(); }

        IEnumerator LooseStoneRun()
        {
            k.Hud.CloseAll(); k.clock.hour = 10f; int lie = 0;
            foreach (var spot in new[] { "kunlun/seatQuarry", "frostpeak/seatPass", "emberWastes/seatPass", "azureFoothills/seatSpires" }) // the last is the one that is pushed
            {
                string land = spot.Split('/')[0]; var gate = k.Spot(land, SaveKeeper.Arrival); if (gate != null) { yield return Put(gate.at, gate.facing); yield return Until(() => Land.Of(land) != null && Land.Of(land).sites != null, 30f); }
                var seat = Land.Of(land) != null && Land.Of(land).sites != null ? Land.Of(land).sites.Find(spot.Split('/')[1]) : null; if (seat == null) { Say(false, "loosestone: " + spot + " is not in this build"); continue; }
                yield return Put(seat.stand, seat.yaw); yield return Until(() => LooseStone.Here != null && Low(LooseStone.Here.at - seat.at).magnitude < 1f, 40f); var s = LooseStone.Here; bool there = s != null && Low(s.at - seat.at).magnitude < 1f && s.stone != null;
                Say(there && !Wilds.Grown(s.home, s.home, LooseStone.Half), "loosestone: " + spot + (there ? " has its stone, " + Low(s.home - seat.at).magnitude.ToString("0.0") + " m from the seat, " + Vector3.Angle(Quaternion.Euler(0f, seat.yaw, 0f) * Vector3.forward, Low(s.home - seat.at)).ToString("0") + " degrees off the way one looks" : s == null ? ": nothing woke" : ": no open ground for it")); if (!there) continue;
                lie++; yield return From(s.home + new Vector3(2.2f, 1.5f, 2.2f), s.home, "loosestone-" + land); if (land != "azureFoothills") continue;
                float best = 0f;
                for (int i = 0; i < 8 && best < 1.5f; i++) // from whichever side the ground lets it roll
                {
                    var side = Quaternion.Euler(0f, i * 45f, 0f) * Vector3.forward; var start = s.stone.position - side * 2f; yield return Put(start, Quaternion.LookRotation(side).eulerAngles.y); if (Low(w.transform.position - start).magnitude > 0.6f) continue;
                    float had = s.Gone, by = Time.time + 7f; while (Time.time < by) { w.steerTo = s.stone.position + side * 3f; yield return null; if (s.Gone > LooseStone.Most - 0.05f) break; } w.steerTo = null; best = Mathf.Max(best, s.Gone - had);
                }
                yield return new WaitForSeconds(1.5f); var left = s.stone.position; yield return Shot("loosestone-pushed"); yield return new WaitForSeconds(2f);
                Say(best > 1.2f && s.Gone <= LooseStone.Most + 0.1f, "loosestone: pushed " + best.ToString("0.0") + " m, " + s.Gone.ToString("0.0") + " m from home (never more than " + LooseStone.Most.ToString("0") + ")"); Say((s.stone.position - left).magnitude < 0.02f, "loosestone: left alone it lies still");
                Say(Wonders.Here.Offered == "", "loosestone: no words by it"); var home = s.home; float off = 0f;
                for (int i = 0; i < 4 && off < 78f; i++) { Vector3 g, far = home + Quaternion.Euler(0f, seat.yaw + 180f + i * 90f, 0f) * Vector3.forward * 85f; if (!Beings.Ground(far, 60f, 60f, true, out g)) continue; yield return Put(g, seat.yaw); off = Low(w.transform.position - home).magnitude; }
                if (off < 78f && gate != null) { yield return Put(gate.at, gate.facing); off = Low(w.transform.position - home).magnitude; }
                yield return new WaitForSeconds(2f); Say(off >= 78f && (s.stone == null || s.Gone < 0.01f), "loosestone: from " + off.ToString("0") + " m away, " + (s.stone != null && s.Gone >= 0.01f ? s.Gone.ToString("0.0") + " m from home still" : s.stone == null ? "let go when nobody is by; it is made anew at home" : "at home again when nobody is by"));
            }
            if (lie == 0) Say(false, "loosestone: not one lies anywhere");
        }
    }
}
