// Three cases of travelling the long journey does not try: from a seat in the middle of cultivating, gathering in the land one came
// to, and a road, paid once and not again when it ends.
//   python unity/out/handover/journey/journey-check.py -cases      two starts of the game: the road is out, the clock of the save is
//   put back, and with -arrived it is looked at where the road ended.
using System;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using UnityEngine;
using UnityEngine.InputSystem;
using UnityEngine.UI;
using AscendantDao.Crossplay;

namespace AscendantDao.Game
{
    public sealed partial class JourneyTour
    {
        const string There = "willowmere";
        JsonValue Kept() { k.Save(); k.Session.Flush(); return JsonValue.Parse(File.ReadAllText(Path.Combine(Route.Arg("-account") ?? "", "slot0.json")))["data"]; }
        /// <summary>What the save's own ledger (src/engine/state.ts, spendStones) has down as spent on travel, from that hour of the world's clock on. The purse cannot show it: stones come in as well.</summary>
        static double Travel(JsonValue save, double from, out double last)
        {
            double sum = 0; last = -1; var ledger = save?["ledger"]; if (ledger == null || !ledger.IsArray) return 0;
            foreach (var h in ledger.Items) { double hour = h["hour"].Number; if (hour < from) continue; last = Math.Max(last, hour); var spent = h["spent"]?["Travel"]; if (spent != null && spent.Kind == JsonKind.Number) sum += spent.Number; }
            return sum;
        }
        string OnMap(string what) { var m = k.Engine.View?["map"]; return m != null ? m[what].AsString() ?? "" : ""; }
        IEnumerator Put(Vector3 at, float yaw) { k.rig.ReturnNear(at, yaw); yield return null; yield return Until(() => !k.rig.Holding, 90f); yield return new WaitForSecondsRealtime(1.5f); k.Hud.CloseAll(); }

        IEnumerator Cases()
        {
            if (Route.Flag("-arrived")) { yield return Arrived(); yield break; }
            yield return FromSeat(); if (TileStreamer.HereId != There) { Say(false, "they are not in " + There + ", so gathering and the road were not tried"); yield break; }
            yield return Herb(); yield return ByRoad();
        }

        IEnumerator FromSeat()
        {
            yield return Until(() => Land.Of(Home) != null, 60f); var land = Land.Of(Home); var seat = land != null ? land.sites.Find("seatKnoll") : null; if (seat == null) { Say(false, "seat: seatKnoll is not in the land"); yield break; }
            yield return Put(seat.stand - Quaternion.Euler(0, seat.yaw, 0) * Vector3.forward * 1.2f, seat.yaw); yield return Until(() => Acts.Here.Says, 6f); yield return Tap(Key.E); yield return Until(() => Acts.Working, 6f); yield return new WaitForSecondsRealtime(4f);
            Say(Acts.Working, "seat: they sit and cultivate at seatKnoll"); if (!Acts.Working) yield break;
            var to = k.Spot(There, SaveKeeper.Arrival); double had = Stones(); yield return Go(to, had, new List<float>());
            Say(!Acts.Working && w.pose == null && !Rest.Seated, "seat: the seat let them go on the way: " + (Acts.Working ? "still at work" : "free") + ", pose " + (w.pose ?? "none"));
        }

        static double Held(JsonValue bag) { double n = 0; if (bag == null) return 0; if (bag.IsObject) foreach (var key in bag.Keys) { var v = bag[key]; if (v.Kind == JsonKind.Number) n += v.Number; } return n; }

        IEnumerator Herb()
        {
            yield return Until(() => Land.Of(There) != null && Sites.Here != null, 60f); var herbs = Land.Of(There).sites.sites.Where(s => s.kind == "herb").OrderBy(s => Flat(s.at - w.transform.position).sqrMagnitude).ToList();
            if (herbs.Count == 0) { Say(false, "herb: no herbs in " + There); yield break; }
            var why = "";
            foreach (var h in herbs)
            {
                yield return Put(h.stand, h.yaw); yield return Until(() => Acts.Here.Says, 6f); double before = Held(Kept()["bank"]); yield return Tap(Key.E); yield return Until(() => Acts.Working, 5f);
                if (!Acts.Working) { why += " " + h.id; continue; }
                double now = before; float end = Time.realtimeSinceStartup + 120f; while (now <= before && Time.realtimeSinceStartup < end) { yield return new WaitForSecondsRealtime(5f); now = Held(Kept()["bank"]); }
                Say(now > before, "herb: gathered at " + h.id + " after the journey: " + N(before, "0") + " things in the bag before, " + N(now, "0") + " after"); Hold(Key.S); yield return new WaitForSecondsRealtime(1.5f); Hold(); yield break;
            }
            Say(false, "herb: at none of them could they work:" + why);
        }

        IEnumerator ByRoad()
        {
            yield return new WaitForSecondsRealtime(1f); yield return Tap(Key.M); yield return Until(() => map.Showing, 15f); var mark = map.Showing ? map.Find(Home, SaveKeeper.Arrival) : null; if (mark == null) { Say(false, "road: the map does not open, or home is not on it"); yield return Shut(); yield break; }
            map.To(mark); yield return Until(() => map.Offers && k.Engine.LandPage != null && Hunts.S(k.Engine.LandPage, "id") == Home, 8f); yield return new WaitForSecondsRealtime(0.8f); var road = k.Engine.LandPage?["road"]; double price = road != null ? Price(Hunts.S(road, "supplies")) : -1;
            Button by = null; foreach (var b in map.GetComponentsInChildren<Button>(true).Concat(FindObjectsByType<Button>(FindObjectsSortMode.None))) { var t = b.GetComponentInChildren<Text>(); if (t != null && b.isActiveAndEnabled && t.text.Contains("By road:")) { by = b; break; } }
            if (!Hunts.B(road, "can") || by == null || price <= 0) { Say(false, "road: no road is offered home: " + map.Words); yield return Shut(); yield break; }
            double from, spare, before = Travel(Kept(), 0, out from); if (from < 0) from = 0; before = Travel(Kept(), from, out spare); by.onClick.Invoke(); yield return Until(() => OnMap("to") == Home, 15f); yield return new WaitForSecondsRealtime(1f); double now = Travel(Kept(), from, out spare), paid = now - before;
            Say(OnMap("to") == Home && OnMap("here") == There, "road: they are on the road home, " + OnMap("left") + " left, and still counted in " + OnMap("here"));
            Say(Math.Abs(paid - price) <= price * 0.05 + 1, "road: it was paid once: the ledger has " + N(paid, "#,0") + " stones for supplies of " + Hunts.S(road, "supplies"));
            yield return Tap(Key.M); yield return Until(() => map.Showing, 15f); if (map.Showing) { map.To(map.Find("azureFoothills", SaveKeeper.Arrival)); yield return new WaitForSecondsRealtime(1.5f); Say(!map.Offers || !map.Words.Contains("spirit stones"), "road: on the way nothing more is sold: " + map.Words); } yield return Shut();
            yield return new WaitForSecondsRealtime(2f); double later = Travel(Kept(), from, out spare); Say(Math.Abs(later - now) < 1, "road: and nothing more was taken for it: " + N(later - now, "#,0")); Note("KEPT " + N(later, "0") + " " + N(from, "0"));
        }

        /// <summary>Opened again after the road is over: the cultivation counts them home, the body stands there, and it cost nothing more.</summary>
        IEnumerator Arrived()
        {
            yield return Until(() => OnMap("here") == Home && TileStreamer.HereId == Home && !MapScreen.Carried && !k.rig.Holding, 90f); yield return new WaitForSecondsRealtime(2f); double kept, from; Func<string, double> given = arg => { double v; return double.TryParse(Route.Arg(arg), System.Globalization.NumberStyles.Float, System.Globalization.CultureInfo.InvariantCulture, out v) ? v : -1; }; kept = given("-kept"); from = given("-from");
            var save = Kept(); double last, now = Travel(save, from, out last); bool there = save["ledger"] != null && save["ledger"].IsArray && System.Linq.Enumerable.Any(save["ledger"].Items, h => h["hour"].Number == from);
            Say(OnMap("here") == Home && OnMap("to") == "" && TileStreamer.HereId == Home, "road: it ended while they were away: counted in " + OnMap("here") + ", standing in " + TileStreamer.HereId);
            Say(there, "road: the hour it was paid in is still in the ledger" + (there ? "" : ": it is not, so what the end cost cannot be told")); if (there) Say(kept > 0 && Math.Abs(now - kept) < 1, "road: its end cost nothing: " + N(now - kept, "#,0") + " stones more for travel in the ledger"); Say(!w.frozen && w.enabled && !k.Hud.MenuOpen, "road: they are free to walk");
        }
    }
}
