// The ground is heard as what it is (-only footing): sand in the desert's dunes, not in its oasis, mud on a marsh's bank. It proves which
// take was chosen and played; how it sounds wants the owner's ear. With -nosandsteps it fails.
using System.Collections;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void FootingPart() { More["footing"] = t => t.FootingRun(); }

        IEnumerator FootingRun()
        {
            var sound = Soundscape.Here; if (sound == null) { Say(false, "footing: nothing is heard here"); yield break; }
            Keys(); k.Hud.CloseAll(); k.clock.hour = 10f; if (Weather.Here != null) Weather.Here.Hold("clear"); var was = w.transform.position; var wasYaw = w.transform.eulerAngles.y;
            foreach (var spot in new[] { ("the western dunes", EN(5000f, 0f, -2900f), "step-sand-"), ("the oasis", EN(6518f, 0f, -3610f), "") })
            {
                var at = spot.Item2; at.y = w.world != null ? w.world.CoarseHeight(at.x, at.z) + 1f : 1f; yield return Put(at, 0f);
                string heard = sound.Tread(w) ?? "nothing"; bool sand = heard.StartsWith("step-sand-");
                if (spot.Item3.Length > 0) Say(sand, "footing: a step on " + spot.Item1 + " is heard as " + heard + " (the owner's ear is needed for how it sounds)");
                else Say(!sand && heard.StartsWith("step-"), "footing: a step in " + spot.Item1 + " is not sand: " + heard);
            }
            // A bank is looked for round the marsh's places: ground a hand over its water.
            bool found = false;
            foreach (var p in k.places)
            {
                if (found || p.region != "blackwindMarsh" || p.underground) continue; yield return Put(p.at, p.facing);
                for (float r = 4f; r <= 90f && !found; r += 3f) for (int d = 0; d < 24 && !found; d++)
                {
                    var q = p.at + Quaternion.Euler(0f, d * 15f, 0f) * Vector3.forward * r; RaycastHit hit; if (!Physics.Raycast(q + Vector3.up * 30f, Vector3.down, out hit, 60f, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore) || !(hit.collider is TerrainCollider)) continue;
                    bool hot; float high = hit.point.y - Waters.Over(hit.point, out hot); if (hot || high < 0.05f || high > 0.3f) continue;
                    yield return Put(hit.point + Vector3.up * 0.05f, d * 15f); string heard = sound.Tread(w) ?? "nothing"; found = true;
                    Say(heard.StartsWith("step-mud-"), "footing: a step on a marsh bank by " + p.title + " is heard as " + heard + " (the owner's ear is needed for how it sounds)"); yield return Shot("footing-bank");
                }
            }
            if (!found) Say(false, "footing: no bank of marsh water was found");
            yield return Put(was, wasYaw);
        }
    }
}
