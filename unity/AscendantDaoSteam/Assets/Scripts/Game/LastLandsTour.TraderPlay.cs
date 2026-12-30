// Buys one thing over the counter of a trader at a new place, as a player does (-only traderplay -trader "soulValley:lastWarmRoom.bao" -shots, more with a
// comma): walked up to, the use key, the counter, a good, one of it. What the purse loses and the bag gains is read from the save by bag.mjs.
using System;
using System.Collections;
using System.Linq;
using UnityEngine;
using UnityEngine.UI;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void TraderPlayPart() { More["traderplay"] = t => t.TraderPlayRun(); }

        IEnumerator TraderPlayRun()
        {
            Keys(); if (Weather.Here != null) Weather.Here.Hold("clear"); k.clock.running = false; k.clock.hour = 10f; string asked = Route.Arg("-trader"); if (asked == null) { Say(false, "traderplay: no -trader"); yield break; }
            foreach (var who in asked.Split(','))
            {
                string head = "traderplay " + who + ": ", shot = "trader-" + who.Substring(who.LastIndexOf('.') + 1); k.Hud.CloseAll(); yield return LentPage(head, who, shot); if (!lentOpen) continue;
                var row = k.Hud.Root.GetComponentsInChildren<Button>().FirstOrDefault(b => b.isActiveAndEnabled && b.name == "serve:trade"); if (row == null) { Say(false, head + "its page has no counter"); continue; }
                if (!row.interactable) { Say(false, head + "the counter is shut: " + string.Join(" / ", k.Hud.Root.GetComponentsInChildren<Text>().Select(q => q.text))); continue; }
                yield return TraderPress(row); Snap(shot + "-2-counter"); yield return new WaitForSecondsRealtime(0.3f); var goods = k.Hud.Root.GetComponentsInChildren<Button>().Where(b => b.isActiveAndEnabled && b.name.StartsWith("serve:trade>good:", StringComparison.Ordinal)).ToArray();
                said.Add("LOOK " + head + "on the counter: " + string.Join("; ", goods.Select(b => LentWords(b) + (b.interactable ? "" : " (shut)")))); if (goods.Length == 0) { Say(false, head + "nothing is on the counter"); continue; }
                yield return TraderPress(goods[0]); Snap(shot + "-3-good"); yield return new WaitForSecondsRealtime(0.3f); var one = k.Hud.Root.GetComponentsInChildren<Button>().FirstOrDefault(b => b.isActiveAndEnabled && b.interactable && b.name.StartsWith("serve:trade>take:1:", StringComparison.Ordinal));
                if (one == null) { Say(false, head + "one of it cannot be bought"); continue; } string had = TraderPurse(); string words = LentWords(one), what = one.name.Substring("serve:trade>take:1:".Length); yield return TraderPress(one); Snap(shot + "-4-bought"); yield return new WaitForSecondsRealtime(0.3f);
                string told = string.Join(" / ", k.Hud.Root.GetComponentsInChildren<Text>().Select(q => q.text)); Say(told.Contains("You buy"), head + "\"" + words + "\", " + what + "; before: " + had + " after: " + TraderPurse());
            }
            k.Hud.CloseAll(); k.Save(); yield return new WaitForSeconds(1f); k.Session.Flush();
        }
        string TraderPurse() { var t = k.Hud.Root.GetComponentsInChildren<Text>().FirstOrDefault(q => q.isActiveAndEnabled && q.text.StartsWith("You carry", StringComparison.Ordinal)); return t != null ? t.text : "no purse told"; }
        IEnumerator TraderPress(Button b) { yield return Until(() => Folk.Here.Listens, 4f); if (b != null) b.onClick.Invoke(); yield return new WaitForSecondsRealtime(1.2f); }
    }
}
