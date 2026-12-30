// The tuskers below the Watcher's tree (DuskWalk.cs): none by day, a file of them at dusk to one who is up on the platform; they make off from one below.
using System.Collections;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        partial void Beasts() { Add("beasts", BeastsRun); }

        IEnumerator BeastsRun()
        {
            var d = DuskWalk.Here; if (d == null) { Say(false, "beasts: nothing passes in this world"); yield break; }
            var town = System.Array.Find(k.places, q => q.region == "southernWilds"); if (town == null) { Say(false, "beasts: no place in the Wilds"); yield break; }
            Weather.Here.Hold("clear"); k.clock.hour = 12f; yield return Put(town.at, town.facing); yield return Until(() => Land.Of("southernWilds") != null, 30f); var s = Land.Of("southernWilds").sites.Find("hpWatchersPlatform"); if (s == null) { Say(false, "beasts: no platform"); yield break; }
            yield return Put(s.stand, s.yaw); RaycastHit deck; bool up = false; // up on the boards, by whichever of them is found
            for (int i = 0; i < 24 && !up; i++) { var p = s.at + Quaternion.Euler(0f, i * 45f, 0f) * Vector3.forward * (2.5f + 1.2f * (i / 8)); if (Physics.Raycast(new Vector3(p.x, s.at.y + 11.5f, p.z), Vector3.down, out deck, 5f, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore) && deck.normal.y > 0.8f) { w.Teleport(deck.point + Vector3.up * 0.1f, s.yaw); up = true; } }
            yield return new WaitForSeconds(3f); up = up && w.transform.position.y > s.at.y + 6f; int noon = d.Walking; if (!up) { Say(false, "beasts: no way found to stand on the platform"); yield break; }
            k.clock.hour = 18f; yield return Until(() => d.Walking >= 3, 90f); int dusk = d.Walking; yield return new WaitForSeconds(12f); float off = Vector3.Distance(d.At, s.at);
            Say(noon == 0 && dusk == 3, "beasts below the tree: " + noon + " at noon, " + dusk + " at six in the evening, the first " + off.ToString("0") + " m from the tree"); yield return From(w.transform.position + Vector3.up * 1.6f, d.At + Vector3.up, "beasts");
            if (d.Walking > 0) { w.Teleport(d.At + Vector3.up * 0.5f + (s.at - d.At).normalized * 8f, 0f); yield return Until(() => d.Runs, 4f); Say(d.Runs, "beasts: they make off from one who comes down to them"); }
        }
    }
}
