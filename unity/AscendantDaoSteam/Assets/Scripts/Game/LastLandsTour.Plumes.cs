// Snow blown off far crests and sand off far dunes (SkyClouds.cs, Stream): some in a strong wind, none in still air, none with the switch, and what they cost.
using System.Collections;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void PlumesPart() { More["plumes"] = t => t.PlumesRun(); }

        IEnumerator PlumesRun()
        {
            var sky = SkyClouds.Here; if (sky == null) { Say(false, "plumes: no clouds in this world"); yield break; }
            foreach (var land in new[] { "frostpeak", "mirageSands" })
            {
                var town = System.Array.Find(k.places, q => q.region == land); if (town == null) { Say(false, "plumes: no place in " + land); continue; }
                Weather.Here.Hold("clear"); k.clock.hour = 10f; Breeze.Held = 0.8f; yield return Put(town.at, town.facing); yield return Until(() => sky.Plumes > 0, 25f); yield return new WaitForSeconds(3f);
                int many = sky.Plumes; Say(sky.noPlumes || many > 0, "plumes: in " + land + " something blows off " + many + " far crests in a strong wind"); Say(sky.Crests < SkyClouds.CrestsAtMost, "plumes: " + sky.Crests + " crests found in " + land + ", and " + SkyClouds.CrestsAtMost + " can be kept"); Say(sky.Puffs < SkyClouds.PuffsAtMost, "plumes: " + sky.Puffs + " puffs in the picture, and there is room for " + SkyClouds.PuffsAtMost); if (many == 0) { Breeze.Held = -1f; continue; }
                Vector3 best = sky.Crest(0), eye = town.at + Vector3.up * 30f; float near = float.MaxValue; for (int i = 0; i < many; i++) { float d = Mathf.Abs(Vector3.Distance(sky.Crest(i), eye) - 650f); if (d < near) { near = d; best = sky.Crest(i); } }
                yield return From(eye, best, "plumes-" + land); bool was = sky.noPlumes; sky.noPlumes = true; yield return new WaitForSeconds(0.5f); Say(sky.Plumes == 0, "plumes: none in " + land + " with the switch"); yield return From(eye, best, "plumes-" + land + "-without"); sky.noPlumes = was;
                yield return Cost("plumes in " + land, off => sky.noPlumes = off || was, eye, best);
                Breeze.Held = 0f; yield return Until(() => sky.Plumes == 0, 20f); Say(sky.Plumes == 0, "plumes: in still air " + sky.Plumes + " in " + land); Breeze.Held = -1f;
            }
        }
    }
}
