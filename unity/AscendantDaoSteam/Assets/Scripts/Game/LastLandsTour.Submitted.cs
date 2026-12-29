// What is said of an old sect that has submitted to the cultivator's own (-only submitted; src/steam/doorOwnSect.ts, doorArts.ts, doorFounder.ts): in the
// list of the six, on that sect's page with the way to its founder's trial, and among the founders' arts. A sect that has not submitted says none of it.
// Pages are only opened: nothing is sent, declared or fought. It wants a cultivator with such a sect: unity/tools/own-sect-save.cjs makes one, and -account
// points at its folder.
using System;
using System.Collections;
using System.Linq;
using UnityEngine;
using UnityEngine.UI;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void SubmittedPart() { More["submitted"] = t => t.SubmittedRun(); }

        bool subThere;
        string SubWords() { return string.Join(" / ", k.Hud.Root.GetComponentsInChildren<Text>().Where(t => t.isActiveAndEnabled && t.text.Length > 0).Select(t => t.text)); }

        /// <summary>One of their own pages, opened from nothing.</summary>
        IEnumerator SubOwn(string name)
        {
            k.Hud.CloseAll(); yield return new WaitForSecondsRealtime(0.4f); Folk.Here.Own(name); yield return Until(() => OwnOpen, 6f); yield return Until(() => Folk.Here.Listens, 4f); subThere = OwnOpen;
        }

        /// <summary>The button with this id, pressed as a player presses it, and the page it leads to. subThere: whether another page came.</summary>
        IEnumerator SubPress(string id)
        {
            subThere = false; yield return Until(() => Folk.Here.Listens, 4f); var b = TabButton(x => x.name == id); if (b == null) yield break;
            string was = SubWords(); b.onClick.Invoke(); yield return Until(() => OwnOpen && Folk.Here.Listens && SubWords() != was, 8f); subThere = OwnOpen && SubWords() != was;
        }

        IEnumerator SubmittedRun()
        {
            Keys(); if (!k.Living || Folk.Here == null || !k.Engine.Folk) { Say(false, "submitted: there is no cultivator here with pages"); yield break; }
            yield return SubOwn("ownSect"); yield return SubPress("sects");
            if (!subThere) { said.Add("LOOK submitted: this cultivator leads no sect, so nothing was tried: run with -account on a save of unity/tools/own-sect-save.cjs"); k.Hud.CloseAll(); yield break; }
            // The line under a button is written after it on the sheet: the first line below a sect's button that is no button's.
            var rows = k.Hud.Root.GetComponentsInChildren<PaperButton>().Where(b => b.name.StartsWith("sect:", StringComparison.Ordinal)).ToList(); string under = null, free = null;
            foreach (var b in rows)
            {
                Transform next = b.transform.parent.childCount > b.transform.GetSiblingIndex() + 1 ? b.transform.parent.GetChild(b.transform.GetSiblingIndex() + 1) : null; var line = next != null && next.GetComponent<PaperButton>() == null ? next.GetComponentInChildren<Text>() : null;
                if (line != null && line.text.Contains("Submitted to you.")) under = under ?? b.name; else free = free ?? b.name;
            }
            if (under == null && !SubWords().Contains("Submitted to you.")) { said.Add("LOOK submitted: no sect has submitted to this cultivator's, so nothing was tried: run with -account on a save of unity/tools/own-sect-save.cjs"); k.Hud.CloseAll(); yield break; }
            Say(under != null && rows.Count == 6, "submitted: the list of the old sects has " + rows.Count + " sects, and \"Submitted to you.\" stands " + (under != null ? "under " + under : "somewhere on it, but under no sect's button")); yield return Shot("submitted-list");
            if (under == null) { k.Hud.CloseAll(); yield break; }

            yield return SubPress(under); string words = SubWords(), name = k.Hud.Page; var trial = TabButton(b => b.name.StartsWith("heir:", StringComparison.Ordinal));
            bool tribute = words.Contains("They have submitted to your sect. They pay "), open = words.Contains("their founder’s trial, library and gear are open to you");
            Say(subThere && tribute && open, "submitted: the page of " + name + (tribute ? " says they have submitted and what they pay" : " does not say that they have submitted") + (open ? ", and that their founder's trial, library and gear are open" : ", and not what is open to one"));
            Say(trial != null, "submitted: the page of " + name + (trial != null ? " has the way to their founder's trial" : " has no way to their founder's trial")); yield return Shot("submitted-sect");
            if (trial != null)
            {
                string art = trial.name; yield return SubPress(art);
                Say(subThere && k.Hud.Page != name && TabButton(b => b.name == under) != null, "submitted: that way leads to \"" + k.Hud.Page + "\", and there is a way back to the sect's page"); yield return Shot("submitted-trial");
            }

            if (free == null) said.Add("LOOK submitted: every sect has submitted, so one that has not was not looked at");
            else
            {
                yield return SubOwn("ownSect"); yield return SubPress("sects"); yield return SubPress(free); words = SubWords();
                bool told = words.Contains("submitted to your sect"), way = TabButton(b => b.name.StartsWith("heir:", StringComparison.Ordinal)) != null;
                Say(subThere && !told && !way, "submitted: the page of " + k.Hud.Page + ", which has not submitted, " + (told ? "says that it has" : "says nothing of it") + (way ? " and offers its founder's trial" : " and offers no trial"));
            }

            yield return SubOwn("arts"); yield return SubPress("more"); if (subThere) yield return SubPress("heirs"); if (subThere) yield return SubPress("heirs:founders:0");
            if (!subThere) Say(false, "submitted: the founders' arts could not be reached from the page of one's arts (it stopped at \"" + k.Hud.Page + "\")");
            else { words = SubWords(); Say(words.Contains("or for whoever leads a sect it has submitted to"), "submitted: \"" + k.Hud.Page + "\" says whom a founder's art is for: " + words); yield return Shot("submitted-founders"); }
            k.Hud.CloseAll();
        }
    }
}
