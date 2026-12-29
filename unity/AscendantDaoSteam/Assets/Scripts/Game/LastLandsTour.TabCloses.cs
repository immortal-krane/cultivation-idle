// Tab closes "What is yours" (-only tabcloses): the key that opens the cultivation page leads by its button to the cultivator's own pages, and the same
// key closes them again, from the first page and from a page further in, and opens nothing in the same press.
using System.Collections;
using System.Linq;
using UnityEngine;
using UnityEngine.InputSystem;
using UnityEngine.InputSystem.LowLevel;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void TabClosesPart() { More["tabcloses"] = t => t.TabClosesRun(); }

        static bool OwnOpen { get { return Folk.Here != null && Folk.Here.PageOf.StartsWith("self|", System.StringComparison.Ordinal); } }
        PaperButton TabButton(System.Func<PaperButton, bool> which) { return k.Hud.Root.GetComponentsInChildren<PaperButton>().FirstOrDefault(b => b.interactable && which(b)); }

        /// <summary>One press of Tab, and every frame of the half second after it: nothing may be open once the press has been heard.</summary>
        IEnumerator TabShut(string from)
        {
            string was = k.Hud.Page; InputSystem.QueueStateEvent(Keyboard.current, new KeyboardState(Key.Tab)); yield return new WaitForSecondsRealtime(0.1f); InputSystem.QueueStateEvent(Keyboard.current, new KeyboardState());
            bool shut = !k.Hud.MenuOpen; string again = ""; float end = Time.realtimeSinceStartup + 0.6f;
            while (Time.realtimeSinceStartup < end) { yield return null; if (k.Hud.MenuOpen) again = k.Hud.Page; }
            Say(shut && again == "" && !OwnOpen, "tabcloses: from \"" + was + "\" Tab " + (shut ? "closes everything" : "left \"" + k.Hud.Page + "\" open") + (again == "" ? " and opens nothing in the half second after" : ", and \"" + again + "\" was open within the half second after"));
        }

        /// <summary>Tab, then the button "What is yours". False when this cultivator has no such button yet.</summary>
        IEnumerator TabToOwn()
        {
            k.Hud.CloseAll(); yield return new WaitForSecondsRealtime(0.3f); yield return Press(Key.Tab, 0.6f); Say(k.Cultivation.Showing == "cultivation", "tabcloses: Tab opens the cultivation page (it shows \"" + k.Cultivation.Showing + "\")");
            var yours = TabButton(b => b.name == "What is yours"); if (yours == null) { said.Add("LOOK tabcloses: there is no button \"What is yours\" to press (it comes after the first three cycles)"); yield break; }
            yours.onClick.Invoke(); yield return Until(() => OwnOpen, 6f); yield return new WaitForSecondsRealtime(0.6f);
            Say(OwnOpen, "tabcloses: its button \"What is yours\" opens their own page (\"" + (Folk.Here != null ? Folk.Here.PageOf : "") + "\", \"" + k.Hud.Page + "\")");
        }

        IEnumerator TabClosesRun()
        {
            Keys(); if (!k.Living || Folk.Here == null) { Say(false, "tabcloses: there is no cultivator here to have pages"); yield break; }
            yield return TabToOwn(); if (!OwnOpen) { k.Hud.CloseAll(); yield break; }
            yield return Shot("tabcloses-own"); yield return TabShut("first");
            yield return TabToOwn(); if (!OwnOpen) { k.Hud.CloseAll(); yield break; }
            string first = k.Hud.Page; var part = TabButton(b => b.name.StartsWith("part:", System.StringComparison.Ordinal));
            if (part == null) { said.Add("LOOK tabcloses: \"" + first + "\" has no button leading further, so a page deeper was not tried"); k.Hud.CloseAll(); yield break; }
            yield return Until(() => Folk.Here.Listens, 4f); part.onClick.Invoke(); yield return Until(() => OwnOpen && k.Hud.Page != first, 6f); yield return new WaitForSecondsRealtime(0.6f);
            if (!OwnOpen || k.Hud.Page == first) { Say(false, "tabcloses: the button \"" + part.name + "\" led no further than \"" + first + "\""); k.Hud.CloseAll(); yield break; }
            yield return Shot("tabcloses-deeper"); yield return TabShut("deeper"); k.Hud.CloseAll();
        }
    }
}
