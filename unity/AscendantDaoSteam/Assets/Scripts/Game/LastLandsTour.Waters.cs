// Marsh water and spirit water have a voice of their own (-only waters): bubbles by the marsh's pools, a ring by Soul Valley's, neither by a
// stream of the Foothills. It proves which voice is played where; how it sounds wants the owner's ear. With -nomarshvoice it fails.
using System.Collections;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void WatersPart() { More["waters"] = t => t.WatersRun(); }

        IEnumerator WatersRun()
        {
            var sound = Soundscape.Here; if (sound == null) { Say(false, "waters: nothing is heard here"); yield break; }
            Keys(); k.Hud.CloseAll(); k.clock.hour = 10f; if (Weather.Here != null) Weather.Here.Hold("clear"); var was = w.transform.position; var wasYaw = w.transform.eulerAngles.y;
            foreach (var land in new[] { ("blackwindMarsh", "slough-loop", "spirit-loop"), ("soulValley", "spirit-loop", "slough-loop"), ("azureFoothills", "", "") })
            {
                bool found = false;
                foreach (var p in k.places)
                {
                    if (found || p.region != land.Item1 || p.underground) continue; yield return Put(p.at, p.facing);
                    for (float r = 4f; r <= 90f && !found; r += 3f) for (int d = 0; d < 24 && !found; d++)
                    {
                        var q = p.at + Quaternion.Euler(0f, d * 15f, 0f) * Vector3.forward * r; RaycastHit hit; if (!Physics.Raycast(q + Vector3.up * 30f, Vector3.down, out hit, 60f, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore) || !(hit.collider is TerrainCollider)) continue;
                        bool hot; float high = hit.point.y - Waters.Over(hit.point, out hot); if (hot || high < 0.05f || high > 0.5f) continue;
                        yield return Put(hit.point + Vector3.up * 0.05f, d * 15f); found = true;
                    }
                }
                if (!found) { Say(false, "waters: no water's edge was found in " + land.Item1); continue; }
                if (land.Item2.Length > 0) yield return Until(() => sound.Heard(land.Item2) > 0.02f, 15f); else yield return new WaitForSeconds(6f);
                float slough = sound.Heard("slough-loop"), spirit = sound.Heard("spirit-loop"); string said = "waters: by water in " + land.Item1 + " the bubbles are at " + slough.ToString("0.00") + " and the ring at " + spirit.ToString("0.00");
                if (land.Item2.Length > 0) Say(sound.Heard(land.Item2) > 0.02f && sound.Heard(land.Item3) < 0.02f, said + " (the owner's ear is needed for how they sound)"); else Say(slough < 0.02f && spirit < 0.02f, said);
                yield return Shot("waters-" + land.Item1);
            }
            yield return Put(was, wasYaw);
        }
    }
}
