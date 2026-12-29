// The shape of a storm (SkyClouds.cs, Sky.shader): heavy and thin clouds side by side, curtains of rain far off, and the thunder's light inside a
// cloud ahead. None of it in clear weather or with -nostormshape.
using System.Collections;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void StormShapePart() { More["stormshape"] = t => t.StormShapeRun(); }

        IEnumerator StormShapeRun()
        {
            var sky = SkyClouds.Here; var h = Thunder.Here; if (sky == null || h == null || Weather.Here == null) { Say(false, "stormshape: no clouds, thunder or weather in this world"); yield break; }
            var town = System.Array.Find(k.places, q => q.region == "cloudpiercer"); if (town == null) { Say(false, "stormshape: no place in Cloudpiercer"); yield break; }
            var was = w.transform.position; float faced = w.transform.eulerAngles.y, hour = k.clock.hour; k.clock.hour = 12f; yield return Put(town.at, town.facing);
            Weather.Here.Hold("violent:storm"); yield return Until(() => sky.Storming > 0.95f && sky.Downpour > 0.95f, 40f); yield return new WaitForSeconds(1f);
            Say(sky.Storming > 0.95f && sky.Downpour > 0.95f, "stormshape: in a violent storm the sky shows " + sky.Storming.ToString("0.00") + " of it, and " + sky.Downpour.ToString("0.00") + " of curtains");
            Say(sky.Clouds >= 3 && sky.Lightest - sky.Darkest > 0.4f, "stormshape: " + sky.Clouds + " clouds in the picture, shaded " + sky.Darkest.ToString("0.00") + " to " + sky.Lightest.ToString("0.00"));
            var eye = town.at + Vector3.up * 190f; var to = eye + Quaternion.Euler(0f, town.facing, 0f) * Vector3.forward * 600f + Vector3.up * 40f;
            yield return From(eye, to, "stormshape-aloft"); sky.noShape = true; yield return new WaitForSeconds(21f); yield return From(eye, to, "stormshape-aloft-flat"); sky.noShape = false; yield return new WaitForSeconds(21f);
            if (Settings.CalmCamera) said.Add("LOOK stormshape: the calm setting is on, so no light was asked for in the cloud");
            else
            {
                int lit = sky.InnerLights; sky.InnerBrightest = 0f; h.Soon(0f); yield return Until(() => sky.InnerLights > lit, 3f); yield return new WaitForSeconds(0.12f); yield return Shot("stormshape-light"); yield return new WaitForSeconds(1.5f);
                Say(sky.InnerLights == lit + 1 && sky.InnerBrightest > 0.3f, "stormshape: " + (sky.InnerLights - lit) + " cloud lit from inside, at most " + sky.InnerBrightest.ToString("0.00"));
                said.Add("LOOK stormshape: calm setting, by hand: in a storm no cloud may light");
            }
            Weather.Here.Hold("clear"); yield return Until(() => sky.Storming <= 0f && sky.Downpour <= 0f, 40f); Say(sky.Storming == 0f && sky.Downpour == 0f, "stormshape: in clear weather " + sky.Storming.ToString("0.00") + " and " + sky.Downpour.ToString("0.00"));
            Weather.Here.Let(); k.clock.hour = hour; yield return Put(was, faced);
        }
    }
}
