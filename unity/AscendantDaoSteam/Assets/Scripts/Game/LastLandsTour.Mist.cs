// The mist of three lands (LandMist.cs): more at dawn and dusk, none at noon; with and without for the eye.
using System.Collections;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void MistPart() { More["mist"] = t => t.MistRun(); }

        IEnumerator MistRun()
        {
            int id = Shader.PropertyToID("_AirMist"); Weather.Here.Hold("clear");
            foreach (var land in new[] { "soulValley", "ghostlightFens", "venomJungle" })
            {
                var gate = System.Array.Find(k.places, q => q.region == land && q.id == SaveKeeper.Arrival); if (gate == null) { Say(false, "mist: no place in " + land); continue; } k.clock.hour = 12f; yield return Put(gate.at, gate.facing); yield return new WaitForSeconds(6f); float noon = Shader.GetGlobalVector(id).w;
                // Mist lies in the low ground, thickest from 190 m off: a second picture from over the lowest site of the land, away from the town.
                Vector3? open = null; var look = Vector3.zero; var here = Land.Of(land); if (here != null && here.sites != null) { Sites.Site low = null; foreach (var s in here.sites.sites) if ((s.stand - gate.at).sqrMagnitude > 40000f && (low == null || s.stand.y < low.stand.y)) low = s; if (low != null) { yield return Put(low.stand, low.yaw); yield return new WaitForSeconds(3f); var on = low.stand - gate.at; on.y = 0f; open = low.stand + Vector3.up * 22f; look = low.stand + on.normalized * 320f; said.Add("mist: " + land + " from over " + low.id + ", " + low.stand.y.ToString("0") + " m high (the town " + gate.at.y.ToString("0") + "), looking to where the ground is " + k.rig.streamer.CoarseHeight(look.x, look.z).ToString("0")); } }
                if (!open.HasValue) said.Add("LOOK mist: no site away from the town of " + land);
                k.clock.hour = 5.5f; yield return new WaitForSeconds(8f); float dawn = Shader.GetGlobalVector(id).w; yield return Shot("mist-" + land); if (open.HasValue) yield return From(open.Value, look, "mist-open-" + land); LandMist.None = true; yield return new WaitForSeconds(8f); float plain = Shader.GetGlobalVector(id).w; yield return Shot("mist-" + land + "-without"); if (open.HasValue) yield return From(open.Value, look, "mist-open-" + land + "-without"); LandMist.None = false;
                Say(dawn > plain + 0.4f && noon < 0.6f, "mist: " + land + " " + noon.ToString("0.00") + " at noon, " + dawn.ToString("0.00") + " at half past five, " + plain.ToString("0.00") + " without");
            }
        }
    }
}
