// The words that came in with World-e5 and that no other check presses (-only newwords): what one can ask somebody at a place once a thing has been
// lent or done, a seat, and the new buttons in houses and caves. PlacesTour presses works and tasks, RoomTour -pages only opens a thing's page.
//
//   AscendantDao.exe -savecheck lastlands -only newwords -account <a throwaway one> -out <dir> [-land soulValley,willowmere]
//
// Everything is asked of the engine in the pack, by the id the use key would send, and the same button a player would press. PASS: it is offered, and words
// came of it. SHUT is a LOOK: it is offered and says why not yet, and what lies behind it was NOT played. NOT OPEN is a LOOK too: it waits for something
// this save has not done, or for a season. FAIL: it should be there and is not, or is there without words. It does not walk up to anything: that the thing
// is there to walk up to is -savecheck rooms -pages, and -places. It borrows and pays: never on a player's own save.
// Run it after -places -play on the same account, for some questions wait until a task is done; or first, with the game closed,
//   node docs/world-plan/finish/test-account.mjs <account> words azureFoothills
// which brings back what the account has borrowed (three things are the most the game lends) and opens the lenders that wait for a task.
using System;
using System.Collections;
using System.Collections.Generic;
using System.Linq;
using AscendantDao.Crossplay;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void NewWordsPart() { More["newwords"] = t => t.NewWordsRun(); }

        /// <summary>group, who or what at which place, the button, what has to be lent first ("place|thing") or "", and whether it waits for something this check does not do.</summary>
        static readonly string[][] newAsks =
        {
            new[] { "lentInTheHills", "azureFoothills:witheredBoneGate.que", "ask:coat", "azureFoothills:witheredBoneGate|coat", "" },
            new[] { "lentInTheHills", "azureFoothills:witheredBoneGate.boots", "ask:whistle", "azureFoothills:witheredBoneGate|whistle", "" },
            new[] { "lentInTheHills", "azureFoothills:azureShelves.junior", "ask:coat", "azureFoothills:azureShelves|coat", "" },
            new[] { "lentInTheHills", "azureFoothills:azureShelves.junior", "ask:weights", "azureFoothills:azureShelves|weights", "" },
            new[] { "lentInTheHills", "azureFoothills:azureSword.heng", "ask:rope", "azureFoothills:azureShelves|rope", "" },
            new[] { "ironShoes", "azureFoothills:townMountain.qing", "ask:shoes", "azureFoothills:townMountain|shoes", "" },
            new[] { "lentInTheHills", "azureFoothills:townMountain.lu", "ask:stick", "azureFoothills:townMountain|stick", "" },
            new[] { "lentInTheHills", "azureFoothills:townMountain.mao", "ask:hat", "azureFoothills:townMountain|hat", "" },
            new[] { "fiveThingsTold", "emberWastes:townCinderforge.bo", "ask:lily", "", "" },
            new[] { "fiveThingsTold", "leviathanCoast:townTidewatch.hai", "ask:noLine", "", "" },
            new[] { "fiveThingsTold", "leviathanCoast:townGullwatch.jin", "ask:comesIn", "", "" },
            new[] { "fiveThingsTold", "mirageSands:sandReadersTower.ma", "ask:clear", "", "" },
            new[] { "fiveThingsTold", "thousandIsles:townNetmend.knot", "ask:hunts", "", "" },
            new[] { "twineOnTheNail", "thousandIsles:townNetmend.knot", "ask:twine", "", "" },
            new[] { "rodAndNet", "willowmere:heronwatch.eel", "ask:rod", "willowmere:heronwatch|rod", "" },
            new[] { "eelSupper", "willowmere:townReedLanding.bian", "ask:sleeve", "willowmere:townReedLanding|sleeve", "" },
            new[] { "sluiceIsTold", "willowmere:tipsyHeron.storyteller", "ask:sluice", "", "" },
            new[] { "lowestStep", "willowmere:townGoosewater.washing", "sit", "", "" },
            new[] { "lentAndUseful", "soulValley:lampWard.feng", "ask:spoon", "soulValley:borrowersMarket|spoon", "" },
            new[] { "lentAndUseful", "soulValley:lampOrchids.yu", "ask:umbrella", "soulValley:borrowersMarket|umbrella", "" },
            new[] { "lentAndUseful", "soulValley:townGorgeHead.shen", "ask:whistle", "soulValley:borrowersMarket|whistle", "" },
            new[] { "lentAndUseful", "soulValley:lampInner.shuian", "ask:key", "soulValley:borrowersMarket|key", "" },
            new[] { "mirrorKnows", "soulValley:lampMirror.heng", "ask:arts", "", "the night with the mirror" },
            new[] { "throughTheDoor", "venomJungle:beastHead.xiaobo", "ask:after", "", "the talk at the door" },
            new[] { "shardThatSweats", "azureFoothills:blueBowlKiln.sun", "ask:shard", "", "the shard from the sands" },
            new[] { "ownBeastInThePens", "southernWilds:hallOfSharedBreath.bo", "ask:mine", "", "the choosing in the pens" },
            new[] { "offTheCart", "emberWastes:townCinderforge.mu", "serve:trade", "", "" },
            new[] { "gateIsOpen", "azureFoothills:witheredBoneGate.seal", "says:It is open.", "", "the days on which the Withered Bone Forest is open" },
            new[] { "redSnowInWinter", "frostpeak:redSnow.sang", "says:I got tired of digging", "", "winter, and a day since they first met" },
        };
        /// <summary>group, land, the client's word for the house, the thing, the button's words, the hour, and why it may not be offered on this save, or "".</summary>
        static readonly string[][] newDoes =
        {
            new[] { "merchantAtTable", "azureFoothills", "inn", "table", "Trade with the travelling merchant", "11", "no merchant is about" }, new[] { "merchantAtTable", "azureFoothills", "teahouse", "tea", "Trade with the travelling merchant", "11", "no merchant is about" },
            new[] { "supper", "azureFoothills", "home", "door", "Stay to supper", "18", "" }, new[] { "supper", "azureFoothills", "farm", "table", "Stay to supper", "18", "" },
            new[] { "denBeasts", "azureFoothills", "den", "lair", "Work out where the beasts are now", "11", "" }, new[] { "rareOre", "azureFoothills", "mine", "ore", "Think where the rare ore lies", "11", "this land has no rare ore for them" },
            new[] { "sideChambers", "azureFoothills", "hermit", "mat", "Look for the side cell", "11", "" }, new[] { "sideChambers", "azureFoothills", "spring", "mat", "Look across the water", "11", "" }, new[] { "sideChambers", "azureFoothills", "den", "lair", "Look for the side hollow", "11", "" },
            new[] { "furnaceForHire", "azureFoothills", "herbs", "furnace", "Hire the furnace for a day", "11", "" }, new[] { "viewingTheSale", "azureFoothills", "auction", "boxes", "Go round the lots of this sale", "11", "no sale is on" },
            new[] { "bookStall", "azureFoothills", "paperShop", "ropes", "Look at the books he sells", "11", "" }, new[] { "pledges", "azureFoothills", "antiques", "counter", "Leave something as a pledge", "11", "" },
            new[] { "cavesApart", "azureFoothills", "mine", "mat", "Sit where the miners ate", "11", "" }, new[] { "cavesApart", "azureFoothills", "hermit", "mat", "Sit where the hermit sat", "11", "" }, new[] { "cavesApart", "azureFoothills", "den", "mat", "Sit down with your back to the wall", "11", "" },
            new[] { "cavesApart", "azureFoothills", "tomb", "mat", "Sit with whoever lies here", "11", "" }, new[] { "cavesApart", "azureFoothills", "ruin", "mat", "Sit down in what was a room", "11", "" },
            new[] { "craftToCraft", "azureFoothills", "smithy", "counter", "Talk to the smith as a smith", "11", "" }, new[] { "craftToCraft", "azureFoothills", "herbs", "counter", "Offer to watch the pot in turns", "11", "" },
            new[] { "seasonDishes", "azureFoothills", "stallSteamers", "counter", "Order from the spring pot", "11", "it is another season" }, new[] { "seasonDishes", "azureFoothills", "stallSteamers", "counter", "Order from the summer basket", "11", "it is another season" },
            new[] { "seasonDishes", "azureFoothills", "stallSteamers", "counter", "Order from the autumn pan", "11", "it is another season" }, new[] { "seasonDishes", "azureFoothills", "stallSteamers", "counter", "Order from the winter pot", "11", "it is another season" },
            new[] { "elderHour", "azureFoothills", "sect", "mat", "Wait for the elder", "11", "" }, new[] { "teaQuestion", "azureFoothills", "teahouse", "tea", "Take the chair by the wall", "11", "" }, new[] { "plays", "azureFoothills", "teahouse", "stage", "Watch the piece that is being given", "20", "" },
            new[] { "craftLessons", "azureFoothills", "hall", "exam", "Sit down with the flag woman", "11", "" }, new[] { "craftLessons", "azureFoothills", "hall", "exam", "Sit down with the letter writer", "11", "" },
            new[] { "permit", "azureFoothills", "office", "records", "Ask for a permit", "11", "" }, new[] { "permit", "azureFoothills", "office", "records", "Go to the closed shelf", "11", "" },
            new[] { "shrineBlessing", "azureFoothills", "shrine", "figure", "Ask for a blessing", "11", "" }, new[] { "shrineBlessing", "willowmere", "shrine", "figure", "Ask for a blessing", "11", "" }, new[] { "shrineBlessing", "emberWastes", "shrine", "figure", "Ask for a blessing", "11", "" },
            new[] { "shrineBlessing", "soulValley", "shrine", "figure", "Ask for a blessing", "11", "" }, new[] { "shrineBlessing", "venomJungle", "shrine", "figure", "Ask for a blessing", "11", "" },
        };
        static readonly float[] newHours = { 10f, 13f, 16f, 19f, 22f, 6f, 2f };

        static JsonValue NewPage(JsonValue v) { return v != null && v["page"] != null && v["page"].IsObject ? v["page"] : null; }
        static IEnumerable<JsonValue> NewRows(JsonValue page) { return page == null ? Enumerable.Empty<JsonValue>() : page["buttons"].Items; }
        IEnumerator NewSpeak(string kind, string id, Action<JsonValue> then) { JsonValue v = null; bool got = false; k.Engine.Speak(kind, id, q => { v = q; got = true; }); yield return Until(() => got, 15f); then(v); }
        IEnumerator NewReply(string kind, string id, string button, Action<JsonValue> then) { JsonValue v = null; bool got = false; k.Engine.Reply(kind, id, button, q => { v = q; got = true; }); yield return Until(() => got, 15f); then(v); }
        /// <summary>The words that came of a button, and whether any row of the page that came has none.</summary>
        static string NewTold(JsonValue came, out bool bare)
        {
            bare = false; if (came == null) return ""; string all = Hunts.S(came, "toast") + Hunts.S(came, "says"); var page = NewPage(came);
            if (page != null) { foreach (var t in page["text"].Items) all += (all.Length > 0 ? " / " : "") + t.AsString(); foreach (var b in NewRows(page)) bare |= Hunts.S(b, "label").Trim().Length == 0; }
            all = all.Replace("\n", " ").Trim(); return all.Length > 160 ? all.Substring(0, 157) + "..." : all;
        }

        /// <summary>The page of somebody or something at a place, at the first hour that has the button; or the last page there was.</summary>
        IEnumerator NewFind(string who, string button, Action<JsonValue, JsonValue> then)
        {
            JsonValue page = null, row = null;
            foreach (float h in newHours)
            {
                k.clock.hour = h; yield return null; JsonValue v = null; yield return NewSpeak("spot", who + "@" + School.Hour, q => v = q); var now = NewPage(v); if (now == null) continue; page = now;
                for (int deep = 0; now != null && row == null && deep < 6; deep++) // and behind "What else is there?"
                {
                    string further = null; foreach (var b in NewRows(now)) { string id = Hunts.S(b, "id"); if (id == button) row = b; else if (id.StartsWith("rows:", StringComparison.Ordinal) && id != "rows:0") further = id; }
                    if (row != null || further == null) break; yield return NewReply("spot", who + "@" + School.Hour, further, q => v = q); now = NewPage(v);
                }
                if (row != null) break;
            }
            then(page, row);
        }

        /// <summary>Each page of a list, from the one that is open: "further" is how the button to the next begins, and the one back to the first ends in 0.</summary>
        IEnumerator NewPages(string who, JsonValue first, string further, Func<JsonValue, bool> done)
        {
            var now = first; for (int deep = 0; NewPage(now) != null && deep < 8; deep++)
            {
                if (done(NewPage(now))) break; string next = NewRows(NewPage(now)).Select(b => Hunts.S(b, "id")).FirstOrDefault(b => b.StartsWith(further, StringComparison.Ordinal) && b != further + "0");
                if (next == null) break; yield return NewReply("spot", who, next, q => now = q);
            }
        }

        /// <summary>What was lent: by whom, the button that brings it back, and what was said. Or why the game did not lend it, or neither when nobody there has it.</summary>
        sealed class NewLoan { public string who, back, told, why; public bool broke; }

        /// <summary>Borrow a thing at a place, from whoever there lends it: its page first, and there the button that takes it. Once it is theirs it is left alone, for the same page then gives it back.</summary>
        IEnumerator NewBorrow(string place, string thing, Action<NewLoan> then)
        {
            var loan = new NewLoan();
            foreach (float h in newHours)
            {
                k.clock.hour = h; yield return null; JsonValue now = null; bool got = false; k.Engine.Spots(place.Split(':')[0], h, v => { now = v; got = true; }); yield return Until(() => got, 15f); if (now == null) continue; var all = new List<string>();
                foreach (var p in now["places"].Items) if (Hunts.S(p, "id") == place) { foreach (var q in p["people"].Items) all.Add(Hunts.S(q, "id")); foreach (var q in p["things"].Items) all.Add(q.AsString()); }
                foreach (string one in all.Where(q => !string.IsNullOrEmpty(q)))
                {
                    string who = place + "." + one + "@" + School.Hour; JsonValue v = null; yield return NewSpeak("spot", who, q => v = q); var works = new List<string>();
                    yield return NewPages(who, v, "rows:", p => { works.AddRange(NewRows(p).Where(b => Hunts.S(b, "id").StartsWith("work:", StringComparison.Ordinal) && Hunts.B(b, "can")).Select(b => Hunts.S(b, "id"))); return false; });
                    foreach (string work in works.Distinct())
                    {
                        JsonValue came = null; yield return NewReply("spot", who, work, q => came = q); string page = null;
                        yield return NewPages(who, came, work + ">more:", p => { page = NewRows(p).Select(b => Hunts.S(b, "id")).FirstOrDefault(b => b.StartsWith(work + ">thing:", StringComparison.Ordinal) && b.EndsWith("." + thing, StringComparison.Ordinal)); return page != null; });
                        if (page == null) continue; yield return NewReply("spot", who, page, q => came = q); var take = NewRows(NewPage(came)).FirstOrDefault(b => Hunts.S(b, "id").StartsWith(work + ">take:", StringComparison.Ordinal)); if (take == null) { loan.told = one + ": it was theirs already"; then(loan); yield break; }
                        if (!Hunts.B(take, "can")) { string under = Hunts.S(take, "under"); loan.broke = under.Length == 0; loan.why = one + " says: " + (under.Length > 0 ? under : "nothing at all"); continue; }
                        yield return NewReply("spot", who, Hunts.S(take, "id"), q => came = q); var back = NewRows(NewPage(came)).FirstOrDefault(b => Hunts.S(b, "id").StartsWith(work + ">back:", StringComparison.Ordinal));
                        if (back == null) { loan.broke = true; loan.why = one + ": it was pressed, and was not lent: " + Hunts.S(came, "toast"); then(loan); yield break; }
                        loan.who = who; loan.back = Hunts.S(back, "id"); loan.told = one + ": " + Hunts.S(came, "toast"); then(loan); yield break;
                    }
                }
            }
            then(loan);
        }
        /// <summary>And back to whoever lent it, so that the next can be borrowed: the game lends three things and no more.</summary>
        IEnumerator NewBringBack(NewLoan loan)
        {
            if (loan == null || loan.back == null) yield break; JsonValue came = null; yield return NewReply("spot", loan.who, loan.back, q => came = q); bool bare; string words = NewTold(came, out bare);
            if (words.Length == 0 || NewRows(NewPage(came)).Any(b => Hunts.S(b, "id") == loan.back)) Say(false, "newwords: brought back, " + loan.told + (words.Length == 0 ? " No words came of it" : " It is still theirs"));
        }

        /// <summary>An order given to the smith and taken back within the hour (c65): it is asked once more with what comes back, the materials and the stones are named after the yes, and nothing is left to take back.</summary>
        IEnumerator NewTakeBack(string land, Action<string, int, string> tell)
        {
            k.clock.hour = 11f; yield return null; string id = land + "/" + land + "/smithy/counter@" + School.Hour + "#7"; const string group = "takeBack"; JsonValue v = null; Func<string, JsonValue> has = part => NewRows(NewPage(v)).FirstOrDefault(b => Hunts.S(b, "id").Contains(part));
            yield return NewSpeak("room", id, q => v = q); var give = NewRows(NewPage(v)).FirstOrDefault(b => Hunts.S(b, "label") == "Give the smith an order"); if (give == null || !Hunts.B(give, "can")) { tell(group, 2, "the smith takes no order"); yield break; }
            string start = Hunts.S(give, "id"); yield return NewReply("room", id, start, q => v = q); string pick = null, why = "nothing can be ordered";
            foreach (string one in NewRows(NewPage(v)).Select(b => Hunts.S(b, "id")).Where(b => b.Contains(">pick:")).ToArray())
            {
                yield return NewReply("room", id, one, q => v = q); var make = has(">make:"); if (make == null) continue; if (!Hunts.B(make, "can")) { why = Hunts.S(make, "under"); continue; }
                if (has(">back:") != null) { tell(group, 1, "one of these is being made already"); yield break; }
                pick = one; yield return NewReply("room", id, Hunts.S(make, "id"), q => v = q); break;
            }
            if (pick == null) { tell(group, 1, "SHUT, no order can be given: " + why); yield break; }
            yield return NewReply("room", id, pick, q => v = q); var back = has(">back:"); if (back == null) { tell(group, 2, pick + ": the order cannot be taken back"); yield break; }
            yield return NewReply("room", id, Hunts.S(back, "id"), q => v = q); var asks = NewPage(v); string notes = asks == null ? "" : string.Join(" / ", asks["notes"].Items.Select(n => n.AsString()).ToArray()); var yes = has(">undo:");
            if (yes == null || !notes.Contains("in the plainest grade") || !notes.Contains("The work has not begun")) { tell(group, 2, pick + ": what comes back is not said first: " + notes); yield break; }
            yield return NewReply("room", id, Hunts.S(yes, "id"), q => v = q); string toast = v == null ? "" : Hunts.S(v, "toast"); yield return NewReply("room", id, pick, q => v = q); bool gone = NewPage(v) != null && has(">back:") == null;
            tell(group, gone && toast.StartsWith("You take the order back, with your materials and ", StringComparison.Ordinal) ? 0 : 2, pick + ": " + notes + " / " + (toast.Length > 0 ? toast : "no words came of the yes") + (gone ? "" : " / IT CAN BE TAKEN BACK AGAIN"));
        }

        IEnumerator NewWordsRun()
        {
            var tally = new SortedDictionary<string, int[]>(StringComparer.Ordinal); Action<string, int, string> tell = (group, how, what) => { int[] n; if (!tally.TryGetValue(group, out n)) tally[group] = n = new int[3]; n[how]++; string line = "newwords: " + group + ": " + what; if (how == 1) said.Add("LOOK " + line); else Say(how == 0, line); };
            float wasHour = k.clock.hour; bool wasRunning = k.clock.running; k.clock.running = false; var some = Route.Arg("-land"); var lands = newAsks.Select(a => a[1].Split(':')[0]).Concat(newDoes.Select(a => a[1])).Distinct().Where(l => some == null || some.Split(',').Contains(l)).ToList();
            foreach (string land in lands)
            {
                var gate = k.Spot(land, SaveKeeper.Arrival); if (gate == null) { Say(false, "newwords: " + land + " is not in this build"); continue; }
                yield return Put(gate.at, gate.facing); k.Engine.TakeTravelled(); k.Engine.Travel(land, false); string why = null; yield return Until(() => (why = k.Engine.TakeTravelled()) != null, 15f); if (!string.IsNullOrEmpty(why)) said.Add("LOOK newwords: " + land + ": the journey there: " + why);
                yield return new WaitForSeconds(1.5f); yield return Until(() => !MapScreen.Carried && !k.rig.Holding, 90f); w.enabled = true;
                foreach (var a in newAsks.Where(x => x[1].StartsWith(land + ":", StringComparison.Ordinal)))
                {
                    if (a[2].StartsWith("says:", StringComparison.Ordinal)) // no button: a text that is read, or a line that is said, at one of the hours
                    {
                        string want = a[2].Substring(5), heard = null; bool b_; foreach (float h in newHours) { k.clock.hour = h; yield return null; JsonValue v = null; yield return NewSpeak("spot", a[1] + "@" + School.Hour, q => v = q); string all = v == null ? "" : Hunts.S(v, "says") + Hunts.S(v, "toast"); var p_ = NewPage(v); if (p_ != null) foreach (var t in p_["text"].Items) all += " " + t.AsString(); if (all.Contains(want)) { heard = NewTold(v, out b_); break; } }
                        tell(a[0], heard != null ? 0 : 1, a[1] + (heard != null ? " says: " + heard : ": NOT OPEN, it waits for " + a[4])); continue;
                    }
                    string head = a[1] + " > " + a[2]; NewLoan loan = null; JsonValue row = null, page = null; yield return NewFind(a[1], a[2], (p, r) => { page = p; row = r; });
                    if (row == null && a[3].Length > 0) { var from = a[3].Split('|'); yield return NewBorrow(from[0], from[1], l => loan = l); if (loan.why != null && loan.told == null) { tell(a[0], loan.broke ? 2 : 1, head + ": NOT PLAYED, the thing was not lent: " + loan.why); continue; } yield return NewFind(a[1], a[2], (p, r) => { page = p; row = r; }); }
                    if (row == null) { bool waits = a[4].Length > 0; tell(a[0], waits ? 1 : 2, head + (waits ? ": NOT OPEN, it waits for " + a[4] : ": is not offered" + (a[3].Length > 0 ? loan.told != null ? ", though it was lent (" + loan.told + ")" : ", and nobody lends " + a[3] + " to this account: a task there may have to be done first (test-account.mjs, words)" : "") + (page == null ? "; there was no page at any hour" : ""))); yield return NewBringBack(loan); continue; }
                    if (!Hunts.B(row, "can")) { string under = Hunts.S(row, "under"); tell(a[0], under.Length > 0 ? 1 : 2, head + ": SHUT: " + (under.Length > 0 ? under : "without a word")); yield return NewBringBack(loan); continue; }
                    JsonValue came = null; yield return NewReply("spot", a[1] + "@" + School.Hour, a[2], q => came = q); bool bare; string words = NewTold(came, out bare);
                    if (a[2] == "serve:trade" && words.Length == 0) words = string.Join(" / ", NewRows(NewPage(came)).Where(b => Hunts.S(b, "id").StartsWith("serve:trade>good:", StringComparison.Ordinal)).Select(b => Hunts.S(b, "label") + ", " + Hunts.S(b, "under")).ToArray()); // a counter has goods with their prices, and no text
                    tell(a[0], words.Length > 0 && !bare ? 0 : 2, head + ", \"" + Hunts.S(row, "label") + "\": " + (words.Length == 0 ? "no words came of it" : words) + (bare ? " A ROW WITHOUT WORDS" : "")); yield return NewBringBack(loan);
                }
                foreach (var a in newDoes.Where(x => x[1] == land))
                {
                    float hour; float.TryParse(a[5], System.Globalization.NumberStyles.Float, System.Globalization.CultureInfo.InvariantCulture, out hour); k.clock.hour = hour; yield return null;
                    string id = land + "/" + land + "/" + a[2] + "/" + a[3] + "@" + School.Hour + "#7", head = a[2] + ", " + a[3] + " in " + land + " > \"" + a[4] + "\""; JsonValue v = null; yield return NewSpeak("room", id, q => v = q); var page = NewPage(v);
                    if (page == null) { bool b_; tell(a[0], 2, head + ": the thing has no page: " + NewTold(v, out b_)); continue; }
                    var row = NewRows(page).FirstOrDefault(b => Hunts.S(b, "label") == a[4]); if (row == null && a[3] == "table" && !NewRows(page).Any()) { bool b_; string not = NewTold(v, out b_); tell(a[0], not.Length > 0 ? 1 : 2, head + ": SHUT, nothing here is for a stranger: " + not); continue; } if (row == null) { tell(a[0], a[6].Length > 0 ? 1 : 2, head + (a[6].Length > 0 ? ": NOT OPEN, perhaps " + a[6] : ": is not offered")); continue; }
                    if (!Hunts.B(row, "can")) { string under = Hunts.S(row, "under"); tell(a[0], under.Length > 0 ? 1 : 2, head + ": SHUT: " + (under.Length > 0 ? under : "without a word")); continue; }
                    JsonValue came = null; yield return NewReply("room", id, Hunts.S(row, "id"), q => came = q); bool bare; string words = NewTold(came, out bare); tell(a[0], words.Length > 0 && !bare ? 0 : 2, head + ": " + (words.Length == 0 ? "no words came of it" : words) + (bare ? " A ROW WITHOUT WORDS" : ""));
                }
                if (land == "azureFoothills") yield return NewTakeBack(land, tell);
            }
            foreach (var t in tally) said.Add("LOOK newwords, in short: " + t.Key + ": " + t.Value[0] + " played, " + t.Value[1] + " not open, " + t.Value[2] + " failed" + (t.Value[0] > 0 && t.Value[1] + t.Value[2] == 0 ? "" : t.Value[0] > 0 ? " (in part)" : " (NOT PLAYED)"));
            k.clock.hour = wasHour; k.clock.running = wasRunning; k.Hud.CloseAll();
        }
    }
}
