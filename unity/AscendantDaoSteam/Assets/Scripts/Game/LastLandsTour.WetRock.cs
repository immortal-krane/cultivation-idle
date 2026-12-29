// Rock at the edge of a river, a lake or the sea shows a wet band (-only wetrock): the same picture with and without it must differ. FAILS with -nopaint wetrock.
using System.Collections;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void WetRockPart() { More["wetrock"] = t => t.WetRockRun(); }

        IEnumerator WetRockRun()
        {
            if (!Paint.On("wetrock")) { Say(false, "wetrock: it is switched off"); yield break; }
            k.Hud.CloseAll(); var was = w.transform.position; var wasYaw = w.transform.eulerAngles.y; var wasHour = k.clock.hour; k.clock.hour = 10f; if (Weather.Here != null) Weather.Here.Hold("clear");
            var id = Shader.PropertyToID("_PaintWetrock"); int tried = 0; float most = 0f;
            foreach (var land in new[] { "azureFoothills", "thousandIsles" })
                foreach (var p in k.places)
                {
                    if (tried >= 4 || most >= 0.3f || p.region != land || p.underground) continue; yield return Put(p.at, p.facing);
                    bool found = false; var rock = Vector3.zero; var out_ = Vector3.forward;
                    for (float r = 4f; r <= 90f && !found; r += 3f) for (int d = 0; d < 24 && !found; d++)
                    {
                        var q = p.at + Quaternion.Euler(0f, d * 15f, 0f) * Vector3.forward * r; RaycastHit hit; if (!Physics.Raycast(q + Vector3.up * 30f, Vector3.down, out hit, 60f, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore) || hit.normal.y > 0.72f || hit.normal.y < 0.05f) continue;
                        bool hot; float high = hit.point.y - Waters.Over(hit.point, out hot); if (hot || high < -0.1f || high > 0.5f) continue;
                        rock = hit.point; out_ = new Vector3(hit.normal.x, 0f, hit.normal.z).normalized; found = true;
                    }
                    if (!found) continue; tried++;
                    var follow = k.rig.follow; follow.enabled = false; var eye = Clear(rock + out_ * 4f + Vector3.up * 1.6f, rock, "wetrock"); follow.transform.SetPositionAndRotation(eye, Quaternion.LookRotation(rock - eye)); yield return new WaitForSeconds(3f);
                    float share, restless; GroundHow.Compare(Camera.main, () => Shader.SetGlobalFloat(id, 0f), () => Shader.SetGlobalFloat(id, 1f), out share, out restless); if (share > most) { most = share; yield return Shot("wetrock"); }
                    follow.enabled = true; yield return null;
                }
            Say(tried > 0 && most >= 0.3f, tried == 0 ? "wetrock: no steep rock at a water's edge was found" : "wetrock: at " + tried + " rocks by the water the wet band changes up to " + most.ToString("0.0") + "% of the picture");
            k.clock.hour = wasHour; yield return Put(was, wasYaw);
        }
    }
}
