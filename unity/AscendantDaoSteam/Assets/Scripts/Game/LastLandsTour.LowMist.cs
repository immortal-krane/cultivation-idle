// The shallow mist on the water (Shaders/Air.shader; -only lowmist): on a misty morning in the marsh and at a clear sunrise over a river it lies there, by noon it is gone. The same picture with
// and without it, a second later to see it drift, and what it costs. It is off in the game unless -lowmist is given, and by night unless
// -nightmist is: this turns both on for itself and puts them back.
using System.Collections;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void LowMistPart() { More["lowmist"] = t => t.LowMistRun(); }

        IEnumerator LowMistRun()
        {
            bool low = DayLight.lowOn, night = DayLight.nightOn; DayLight.lowOn = DayLight.nightOn = true; yield return LowMistShown(low || night); DayLight.lowOn = low; DayLight.nightOn = night; k.clock.hour += 0.02f; yield return null; // as the start had it
        }

        /// <summary>`given`: whether this start asked for it by its switch.</summary>
        IEnumerator LowMistShown(bool given)
        {
            float wasHour = k.clock.hour;
            foreach (var one in new[] { ("marsh", "blackwindMarsh", "mist", 6f, EN(-1562f, 0f, -3760f), 180f), ("river", "azureFoothills", "clear", 5.6f, Vector3.zero, 0f) })
            {
                string at = "lowmist: " + one.Item1; Weather.Here.Hold(one.Item3); k.clock.hour = one.Item4; var gate = System.Array.Find(k.places, q => q.region == one.Item2 && !q.underground); if (gate == null) { Say(false, at + ": no place in " + one.Item2); continue; } yield return Put(gate.at, gate.facing); var p = one.Item5; float yaw = one.Item6;
                if (p == Vector3.zero) { yield return Until(() => Land.Of(one.Item2) != null && Land.Of(one.Item2).sites != null, 30f); var s = Land.Of(one.Item2)?.sites?.Find("seatRiver"); if (s == null) { Say(false, at + ": no seat by the river"); continue; } p = s.stand; yaw = s.yaw; }
                else p.y = w.world.CoarseHeight(p.x, p.z) + 1f;
                yield return Put(p, yaw); p = w.transform.position; yield return new WaitForSeconds(14f); // the weather comes slowly
                var near = WatersNear.Here; bool water = near != null && near.Any; float low = DayLight.Low; Say(water && low > 0.3f, at + ": " + low.ToString("0.00") + " of it lies at " + k.clock.hour.ToString("0.0") + (water ? "" : ", and no water is known round the eye"));
                if (one.Item1 == "marsh" && !given) { DayLight.lowOn = DayLight.nightOn = false; k.clock.hour += 0.02f; yield return new WaitForSeconds(0.5f); Say(DayLight.Low == 0f, "lowmist: without a switch none of it lies, in the same hour and weather: " + DayLight.Low.ToString("0.00")); DayLight.lowOn = DayLight.nightOn = true; k.clock.hour -= 0.02f; yield return new WaitForSeconds(0.5f); }
                else if (one.Item1 == "marsh") said.Add("LOOK lowmist: this start was given a mist's switch, so nothing is said of a start without it");
                var fwd = Quaternion.Euler(0f, yaw, 0f) * Vector3.forward; var eye = p + Vector3.up * 2.4f; var to = eye + fwd * 30f + Vector3.down * 2f; yield return From(eye, to, "lowmist-" + one.Item1 + "-0"); yield return From(eye, to, "lowmist-" + one.Item1 + "-1");
                DayLight.noLow = true; k.clock.hour += 0.02f; yield return new WaitForSeconds(0.5f); yield return From(eye, to, "lowmist-" + one.Item1 + "-without"); DayLight.noLow = false; k.clock.hour -= 0.02f; yield return new WaitForSeconds(0.5f);
                yield return Cost("lowmist, " + one.Item1, off => { DayLight.noLow = off; k.clock.hour += off ? 0.02f : -0.02f; }, eye, to);
                Weather.Here.Hold("clear"); k.clock.hour = 12f; yield return new WaitForSeconds(14f); Say(DayLight.Low < 0.02f, at + ": at a clear noon " + DayLight.Low.ToString("0.00") + " of it is left");
            }
            // A clear night in the two lands of lanterns: by the Soul Valley's own river and at the Bridge of Lanterns, gone at noon, and none by night in another land. Not in Lantern Rest
            // itself: no water lies there but a garden pond seven metres long, and over so little of it nothing of this mist is seen.
            foreach (var one in new[] { ("soulriver", "soulValley", ""), ("bridge", "ghostlightFens", "hpLanternBridge"), ("elsewhere", "azureFoothills", "") })
            {
                string at = "lowmist: by night, " + one.Item1; Weather.Here.Hold("clear"); k.clock.hour = 22f; var gate = one.Item3.Length > 0 ? k.Spot(one.Item2, one.Item3) : System.Array.Find(k.places, q => q.region == one.Item2 && !q.underground); if (gate == null) { said.Add("LOOK " + at + ": no such place, nothing was tried"); continue; }
                yield return Put(gate.at, gate.facing); if (one.Item1 == "soulriver") { var mid = EN(-2070f, 0f, 1860f); mid.y = w.world.CoarseHeight(mid.x, mid.z) + 1f; yield return Put(mid, 0f); Vector3 dry; if (Bank(mid, out dry)) yield return Put(dry, Beings.Yaw(mid - dry)); else said.Add("LOOK " + at + ": no dry bank was found by the river, the picture may be from the water"); } // where the river comes nearest to Lantern Rest (Regions/soulValley.json, soulRiver)
                yield return Until(() => TileStreamer.HereId == one.Item2, 30f); var p = w.transform.position; float best = 999f, yaw = gate.facing; Vector3 shore = p;
                for (int i = 0; i < 48; i++) for (float r = 6f; r <= 260f; r += 6f) { if (r >= best) break; var q = p + Quaternion.Euler(0f, i * 7.5f, 0f) * Vector3.forward * r; bool hot; float level = Waters.Over(q, out hot); if (!hot && level > w.world.CoarseHeight(q.x, q.z) + 0.3f) { best = r; yaw = i * 7.5f; shore = q; break; } }
                if (best > 900f) { said.Add("LOOK " + at + ": no water within 260 m, nothing was tried"); continue; }
                if (best > 14f) { var by = shore - Quaternion.Euler(0f, yaw, 0f) * Vector3.forward * 9f; by.y = w.world.CoarseHeight(by.x, by.z) + 1f; yield return Put(by, yaw); p = w.transform.position; } yield return new WaitForSeconds(16f);
                float low = DayLight.Low; bool here = one.Item1 != "elsewhere"; Say(here ? low > 0.3f : low < 0.02f, at + ": " + low.ToString("0.00") + " of it lies there on a clear night"); if (!here) continue;
                if (one.Item1 == "soulriver" && !given) { DayLight.lowOn = DayLight.nightOn = false; yield return new WaitForSeconds(11f); Say(DayLight.Low == 0f, "lowmist: without a switch none of it lies by night either: " + DayLight.Low.ToString("0.00")); DayLight.lowOn = DayLight.nightOn = true; yield return new WaitForSeconds(11f); } // it goes and comes in ten seconds
                var eye = p + Vector3.up * 2.4f; var to = eye + Quaternion.Euler(0f, yaw, 0f) * Vector3.forward * 30f + Vector3.down * 2f; yield return From(eye, to, "lowmist-night-" + one.Item1); k.rig.follow.yaw = yaw; yield return new WaitForSeconds(1f); yield return Shot("lowmist-night-" + one.Item1 + "-played");
                DayLight.noLow = true; k.clock.hour += 0.02f; yield return new WaitForSeconds(0.5f); yield return From(eye, to, "lowmist-night-" + one.Item1 + "-without"); DayLight.noLow = false; k.clock.hour -= 0.02f; yield return new WaitForSeconds(0.5f);
                yield return Cost("lowmist by night, " + one.Item1, off => { DayLight.noLow = off; k.clock.hour += off ? 0.02f : -0.02f; }, eye, to);
                k.clock.hour = 12f; yield return new WaitForSeconds(3f); Say(DayLight.Low < 0.02f, at + ": at a clear noon " + DayLight.Low.ToString("0.00") + " of it is left");
            }
            k.clock.hour = wasHour;
        }

        /// <summary>The nearest dry ground beside a river's middle, not more than 4 m over its water: there one stands and looks across.</summary>
        bool Bank(Vector3 mid, out Vector3 dry)
        {
            dry = mid; bool hot; float level = Waters.Over(mid, out hot); if (hot || level < -500f) return false;
            for (float r = 4f; r <= 60f; r += 2f) for (int i = 0; i < 24; i++)
                {
                    var q = mid + Quaternion.Euler(0f, i * 15f, 0f) * Vector3.forward * r; float ground = w.world.CoarseHeight(q.x, q.z); if (ground < level + 0.4f || ground > level + 4f || Waters.Over(q, out hot) > ground) continue;
                    q.y = ground + 1f; dry = q; return true;
                }
            return false;
        }
    }
}
