// The smith at each open smithy of the plan (OpenForge.cs; -only openforge): somebody comes, stands on its floor before the anvil, the hammer's head meets the iron, and in the evening they are
// gone. A picture from the street of each and one close. With -noopenforge or -oldsmith it must say FAIL.
using System.Collections;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void OpenForgePart() { More["openforge"] = t => t.OpenForgeRun(); }

        IEnumerator OpenForgeRun()
        {
            var f = OpenForge.Here; if (f == null) { Say(false, "openforge: nobody forges in this world"); yield break; } Weather.Here.Hold("clear"); float wasHour = k.clock.hour;
            foreach (var land in OpenForge.Sheds)
            {
                var gate = System.Array.Find(k.places, q => q.region == land.Key && !q.underground); if (gate != null) yield return Put(gate.at, gate.facing); int nth = 0;
                foreach (var shed in land.Value)
                {
                    string at = "openforge: " + land.Key + " " + ++nth; k.clock.hour = 10f; var p = EN(shed.x, 0f, shed.y); p.y = w.world.CoarseHeight(p.x, p.z) + 1f; var out_ = p + Vector3.forward * 12f; out_.y = w.world.CoarseHeight(out_.x, out_.z) + 1f; yield return Put(out_, 0f); /* with their back to it */ k.rig.follow.yaw = 0f;
                    yield return Until(() => f.Smith != null, 20f); if (f.Smith == null) { Say(false, at + ": nobody came: " + (f.Why ?? "they were not let in unseen")); continue; }
                    k.rig.follow.yaw = 180f; yield return new WaitForSeconds(1f); // looking at them: nobody's body moves behind one's back (Cast.cs), and what is measured there is not what is seen
                    int was = f.Blows, had = was; float worst = 0f, till = Time.realtimeSinceStartup + 20f; while (f.Blows < was + 5 && Time.realtimeSinceStartup < till) { yield return null; if (f.Blows > had) { had = f.Blows; worst = Mathf.Max(worst, f.Missed); } } Say(f.Blows >= was + 5 && worst < 0.08f, at + ": " + (f.Blows - was) + " blows, the worst " + worst.ToString("0.00") + " m from the iron");
                    Vector3 g; var t = f.Smith; bool floor = t != null && Beings.Ground(t.position, 0.4f, 0.4f, false, out g) && Mathf.Abs(g.y - t.position.y) < 0.05f; Say(floor, at + ": they stand on its floor" + (floor ? "" : ": NOT")); if (t == null) continue;
                    var open = Vector3.Cross(Vector3.up, t.forward); /* its open front lies to their right */ yield return From(f.Anvil + open * 6f + Vector3.up * 1.1f - t.forward * 1f, f.Anvil + Vector3.up * 0.2f, "openforge-" + land.Key + "-" + nth); if (nth <= 2) { f.still = true; yield return From(f.Anvil + open * 1.9f + Vector3.up * 0.55f + t.forward * 0.5f, f.Anvil + Vector3.up * 0.2f - t.forward * 0.2f, "openforge-" + land.Key + "-" + nth + "-on-iron"); f.still = false; }
                }
                k.clock.hour = 20f; k.rig.follow.yaw = 0f; yield return new WaitForSeconds(3f); Say(f.Smith == null, "openforge: " + land.Key + ", at eight in the evening the anvil is left" + (f.Smith == null ? "" : ": NOT"));
            }
            k.clock.hour = wasHour;
        }
    }
}
