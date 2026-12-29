// Bushes answer who pushes past them (-only brush): a rustle for one who walks or runs through, none for one who stands in it. It proves
// that the rustle was asked for; how it sounds wants the owner's ear. With -nobrush it fails.
using System.Collections;
using UnityEngine;
using UnityEngine.InputSystem;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void BrushPart() { More["brush"] = t => t.BrushRun(); }

        IEnumerator BrushRun()
        {
            var brush = BrushPast.Here; if (brush == null) { Say(false, "brush: bushes answer nobody here"); yield break; }
            Keys(); k.Hud.CloseAll(); k.clock.hour = 10f; if (Weather.Here != null) Weather.Here.Hold("clear"); var was = w.transform.position; var wasYaw = w.transform.eulerAngles.y; float wasLook = k.rig.follow.yaw;
            var gate = System.Array.Find(k.places, q => q.region == "azureFoothills" && q.id == SaveKeeper.Arrival); if (gate == null) { Say(false, "brush: no gate to start from"); yield break; }
            yield return Put(gate.at, gate.facing); yield return Until(() => Land.Of("azureFoothills") != null, 30f); var land = Land.Of("azureFoothills"); if (land == null || land.wilds == null) { Say(false, "brush: the Foothills grow nothing"); yield break; }
            int tried = 0; bool heard = false; Vector3 top = default, last = default;
            for (int i = 40; i < 4000 && tried < 6 && !heard; i++)
            {
                var p = gate.at + Quaternion.Euler(0f, i * 137.5f, 0f) * Vector3.forward * (3f * Mathf.Sqrt(i)); p.y = w.world.CoarseHeight(p.x, p.z);
                RaycastHit hit; if (!Physics.Raycast(p + Vector3.up * 20f, Vector3.down, out hit, 40f, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore) || !(hit.collider is TerrainCollider)) continue;
                if (!land.wilds.Bush(hit.point, out top) || (top - last).sqrMagnitude < 9f) continue; last = top; tried++;
                var from = new Vector3(top.x, hit.point.y + 0.3f, top.z - 3f); yield return Put(from, 0f);
                var to = top - w.transform.position; k.rig.follow.yaw = Mathf.Atan2(to.x, to.z) * Mathf.Rad2Deg; int before = brush.Rustles;
                InputSystem.QueueStateEvent(Keyboard.current, new UnityEngine.InputSystem.LowLevel.KeyboardState(Key.W)); for (float t = 0f; t < 2f && brush.Rustles == before; t += Time.deltaTime) yield return null; heard = brush.Rustles > before; if (heard) yield return Shot("brush"); InputSystem.QueueStateEvent(Keyboard.current, new UnityEngine.InputSystem.LowLevel.KeyboardState());
            }
            Say(heard, "brush: walking into a bush rustles it (" + tried + " tried, loudness " + brush.Loud.ToString("0.00") + "; the owner's ear is needed for how it sounds)");
            if (heard) { yield return new WaitForSeconds(2.5f); int still = brush.Rustles; yield return new WaitForSeconds(3f); Say(brush.Rustles == still, "brush: and nothing is heard from one who stands, " + (brush.Rustles - still)); }
            k.rig.follow.yaw = wasLook; yield return Put(was, wasYaw);
        }
    }
}
