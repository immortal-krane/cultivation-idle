// The sword's light takes the colour of the root's purest element (SwordFlight.cs): red for fire, blue for water, as it was for none or with -notrailtint.
using System.Collections;
using UnityEngine;
using UnityEngine.InputSystem;
using UnityEngine.InputSystem.LowLevel;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void TrailTintPart() { More["trailtint"] = t => t.TrailTintRun(); }

        IEnumerator TrailTintRun()
        {
            var sword = w.GetComponent<SwordFlight>(); if (sword == null || sword.light == null) { Say(false, "trailtint: nobody flies here"); yield break; }
            var gate = System.Array.Find(k.places, q => q.region == "azureFoothills" && q.id == SaveKeeper.Arrival); if (gate == null) { Say(false, "trailtint: no gate in the Foothills"); yield break; }
            Keys(); Weather.Here.Hold("clear"); float hour = k.clock.hour; k.clock.hour = 17f; var was = w.transform.position; float faced = w.transform.eulerAngles.y; yield return Put(gate.at, gate.facing);
            if (!w.Flying && !w.Fly()) { Say(false, "trailtint: could not take off"); yield break; }
            yield return new WaitForSeconds(3f); // the keeper has looked by now, and said which element is theirs
            var own = k.Session.Data != null ? SwordFlight.Purest(k.Session.Data["player"]) : null; Say(own != null && sword.element == own, "trailtint: the save's purest element is " + (own ?? "none") + ", and the sword was told " + (sword.element ?? "none"));
            var plain = sword.light.GetColor("_Colour"); var kept = sword.element;
            sword.element = "fire"; yield return null; yield return null; var fire = sword.Hue;
            sword.element = "water"; yield return null; yield return null; var water = sword.Hue;
            sword.element = null; yield return null; yield return null; var none = sword.Hue;
            Say(fire.a > 0f && fire.r > fire.g && fire.r > fire.b && water.b > water.r && water.b >= water.g, "trailtint: fire " + fire + ", water " + water);
            Say(none == plain, "trailtint: with no element it is as it was, " + none);
            foreach (var element in new[] { "fire", "water" })
            {
                sword.element = element; InputSystem.QueueStateEvent(Keyboard.current, new KeyboardState(Key.W)); yield return new WaitForSeconds(2.5f); Say(sword.Lit, "trailtint: the light is drawn as they fly, " + element); yield return Shot("trailtint-" + element); InputSystem.QueueStateEvent(Keyboard.current, new KeyboardState());
            }
            sword.element = kept; k.clock.hour = hour; Weather.Here.Let(); yield return Put(was, faced);
        }
    }
}
