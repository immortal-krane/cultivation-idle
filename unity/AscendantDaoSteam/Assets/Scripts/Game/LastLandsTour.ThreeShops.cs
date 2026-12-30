// Buys one thing in each of three different shops of Cloudrest (-only threeshops -shots): a herbalist's, a pill shop and a smith's or a seller of weapons, each
// walked up to in its own room and asked with the use key. Proven for each: its counter leads to goods of another sort than the two before, the price on the button
// is what the purse loses, to the stone, and one more of it is in the ring. Read from the page, as a player reads it. The save: doors-check.py --save (5000 stones).
using System;
using System.Collections;
using System.Collections.Generic;
using System.Globalization;
using System.Linq;
using System.Text.RegularExpressions;
using UnityEngine;
using UnityEngine.InputSystem;
using UnityEngine.UI;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void ThreeShopsPart() { More["threeshops"] = t => t.ThreeShopsRun(); }

        static readonly string[][] shopSorts = { new[] { "pharmacy", "herbs", "herbHall" }, new[] { "pillShop", "alchemist", "alchemyShop" }, new[] { "weaponShop", "forge", "workshop" } };

        static string ShopWords(Button b) { var t = b.GetComponentInChildren<Text>(); return t != null ? t.text.Trim() : ""; }
        PaperButton ShopButton(Func<PaperButton, bool> which) { return k.Hud.Root.GetComponentsInChildren<PaperButton>().FirstOrDefault(b => b.isActiveAndEnabled && b.interactable && which(b)); }
        /// <summary>A number the page tells: after "You carry", or after "You hold". Below nought: it is not told, or not as a whole number.</summary>
        double ShopTold(string after)
        {
            foreach (var t in k.Hud.Root.GetComponentsInChildren<Text>()) { if (!t.isActiveAndEnabled) continue; var m = Regex.Match(t.text, after + " ([0-9][0-9,]*)(?![0-9.,]*[0-9KMBT])"); double n; if (m.Success && double.TryParse(m.Groups[1].Value.Replace(",", ""), NumberStyles.Float, CultureInfo.InvariantCulture, out n)) return n; }
            return -1;
        }
        IEnumerator ShopPress(PaperButton b) { yield return Until(() => Folk.Here.Listens, 4f); if (b != null) b.onClick.Invoke(); yield return new WaitForSecondsRealtime(1.2f); }

        /// <summary>Into the shop and before its counter, the way RoomTour stands before a thing; the counter's own page is then open, or nothing is.</summary>
        IEnumerator ShopCounter(Doorway d)
        {
            yield return Put(d.DoorAt + d.Outward * 1.5f, Quaternion.LookRotation(-d.Outward).eulerAngles.y); yield return Until(() => d == null || d.Loaded, 20f); if (d == null || !d.Loaded) yield break;
            bool sure = false; string word = null; yield return Until(() => (word = RoomThings.Word(k, d, out sure)) != null || sure, 12f); if (word == null) yield break;
            foreach (var t in RoomThings.Things(d, d.Plan, word, d.within))
            {
                if (t.thing != "counter") continue;
                foreach (var side in new[] { new Vector3(0, 0, 1), new Vector3(0, 0, -1), new Vector3(1, 0, 0), new Vector3(-1, 0, 0) })
                {
                    w.Teleport(d.Plan.transform.TransformPoint(new Vector3(t.x + side.x * (t.hx + 0.5f), t.y + 0.1f, t.z + side.z * (t.hz + 0.5f))), k.rig.follow.yaw); yield return new WaitForSeconds(0.4f);
                    string id; Vector3 there; float turn; if (!d.Occupied || !RoomThings.Beside(k, w.transform.position, out id, out there, out turn) || !id.Contains("/counter@")) continue;
                    w.Teleport(w.transform.position, turn); yield return new WaitForSeconds(0.4f); yield return Press(Key.E, 0.5f); yield return Until(() => k.Hud.MenuOpen, 6f); yield return new WaitForSecondsRealtime(0.5f); yield break;
                }
            }
        }

        IEnumerator ThreeShopsRun()
        {
            Keys(); const string Land_ = "azureFoothills"; var gate = k.Spot(Land_, SaveKeeper.Arrival); if (gate == null || Folk.Here == null) { Say(false, "threeshops: there is no town or nobody to speak to in this build"); yield break; }
            float wasHour = k.clock.hour; bool wasRunning = k.clock.running; k.clock.running = false; k.clock.hour = 10f; yield return Put(gate.at, gate.facing); yield return Until(() => Land.Of(Land_) != null && Land.Of(Land_).crowd != null, 60f);
            var sorts = new HashSet<string>(); int bought = 0;
            foreach (var trades in shopSorts)
            {
                bool done = false; string tried = "";
                foreach (var d in Doorway.All.Where(x => x != null && x.deal.Length > 0 && Array.IndexOf(trades, x.deal.Split(' ')[0]) >= 0).OrderBy(x => (x.transform.position - gate.at).sqrMagnitude).Take(4).ToArray())
                {
                    if (d == null) continue; string head = "threeshops: " + d.deal.Split(' ')[0] + ", " + d.title; k.Hud.CloseAll(); yield return ShopCounter(d); if (!k.Hud.MenuOpen) { tried += (tried == "" ? "" : ", ") + d.title; continue; }
                    yield return Shot("threeshops-" + (bought + 1) + "-counter");
                    var into = ShopButton(b => ShopWords(b).StartsWith("Buy ", StringComparison.Ordinal)) ?? ShopButton(b => ShopWords(b).StartsWith("See what hangs", StringComparison.Ordinal)); if (into == null) { tried += (tried == "" ? "" : ", ") + d.title + " (its counter sells nothing)"; continue; }
                    string offers = ShopWords(into); yield return ShopPress(into); yield return Shot("threeshops-" + (bought + 1) + "-shelf");
                    var good = ShopButton(b => b.name.Contains("goods:")); if (good == null) { Say(false, head + ": \"" + offers + "\" shows no goods"); done = true; break; }
                    string sort = good.name.Substring(good.name.IndexOf("goods:", StringComparison.Ordinal) + 6).Split(':')[0], what = ShopWords(good); yield return ShopPress(good);
                    var take = ShopButton(b => b.name.Contains("take:1:")); double had = ShopTold("You carry"), held = ShopTold("You hold"); var price = take != null ? Regex.Match(ShopWords(take), "for ([0-9][0-9,]*) spirit") : null;
                    if (take == null || !price.Success || had < 0 || held < 0) { Say(false, head + ": " + what + " cannot be bought, or price and purse are not told in whole numbers (" + (take != null ? ShopWords(take) : "no button") + "; " + had + "; " + held + ")"); done = true; break; }
                    double cost = double.Parse(price.Groups[1].Value.Replace(",", ""), CultureInfo.InvariantCulture); yield return ShopPress(take); double left = ShopTold("You carry"), now = ShopTold("You hold"); yield return Shot("threeshops-" + (bought + 1) + "-bought");
                    Say(had - left == cost, head + ": one " + what + " for " + cost + ", the purse goes from " + had + " to " + left); Say(now == held + 1, head + ": and one more of it is held, " + now + " after " + held);
                    Say(sorts.Add(sort), head + ": its counter leads to \"" + sort + "\"" + (sorts.Count == bought + 1 ? "" : ", as another did before it")); bought++; done = true; break;
                }
                if (!done) Say(false, "threeshops: no counter to buy at among " + string.Join(", ", trades) + (tried == "" ? ": no such shop near the square" : "; tried " + tried));
            }
            k.Hud.CloseAll(); Say(bought == 3 && sorts.Count == 3, "threeshops: " + bought + " things bought in 3 shops, of " + sorts.Count + " sorts: " + string.Join(", ", sorts)); k.clock.hour = wasHour; k.clock.running = wasRunning;
        }
    }
}
