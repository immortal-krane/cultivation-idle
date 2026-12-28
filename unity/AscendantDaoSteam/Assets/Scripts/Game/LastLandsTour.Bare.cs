// The key that clears the screen (-only bare): nothing written is drawn, the key brings it back, and so does whatever must be read.
using System.Collections;
using UnityEngine;
using UnityEngine.InputSystem;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void BarePart() { More["bare"] = t => t.BareRun(); }

        IEnumerator BareRun()
        {
            Keys(); k.Hud.CloseAll(); var gate = k.Spot("azureFoothills", SaveKeeper.Arrival); yield return Put(gate.at, gate.facing); k.clock.hour = 10f; yield return new WaitForSecondsRealtime(1f);
            if (k.Hud.Trouble) { said.Add("LOOK bare: something is wrong with this save's keeping, and the words stay for that"); yield break; }
            Say(k.Hud.Shown, "bare: everything is there at first"); yield return Press(Key.H, 0.5f); var dial = k.Hud.Root.Find("Compass"); Say(Bare.On && !k.Hud.Shown && (dial == null || !dial.gameObject.activeInHierarchy), "bare: the key clears the screen, the dial with it"); yield return Shot("bare");
            yield return Press(Key.H, 0.5f); Say(!Bare.On && k.Hud.Shown && (!Settings.Compass || dial != null && dial.gameObject.activeInHierarchy), "bare: the same key brings it back");
            yield return Press(Key.H, 0.5f); bool clear = Bare.On; yield return Press(Key.Escape, 0.5f); Say(clear && !Bare.On && k.Hud.Shown && !k.Hud.MenuOpen, "bare: Escape brings it back and opens no page" + (k.Hud.MenuOpen ? ": a page is open" : "")); k.Hud.CloseAll();
            yield return Press(Key.H, 0.5f); clear = Bare.On; bool fight = System.Array.Exists(FindObjectsByType<Canvas>(FindObjectsSortMode.None), c => c.name == "Hunt" && c.enabled); yield return Press(Key.E, 0.5f); Say(clear && !fight && !Bare.On, "bare: what a fight shows is gone too, and the use key brings all of it back"); yield return new WaitForSecondsRealtime(1f);
            yield return Press(Key.H, 0.5f); bool went = Bare.On; yield return Press(Key.M, 1f); Say(went && !Bare.On && k.Hud.Shown && k.Hud.MenuOpen, "bare: a page brings it back"); k.Hud.CloseAll(); yield return new WaitForSecondsRealtime(0.5f); Say(!Bare.On, "bare: and it stays when the page is shut");
            Menus.SettingsMenu(k.Hud, k.rig.controls, k.rig.follow); yield return new WaitForSecondsRealtime(0.3f); yield return Press(Key.H, 0.5f); Say(!Bare.On && k.Hud.MenuOpen, "bare: with a page open the key does nothing"); k.Hud.CloseAll();
        }
    }
}
