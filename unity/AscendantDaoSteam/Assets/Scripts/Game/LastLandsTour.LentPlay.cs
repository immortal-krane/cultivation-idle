// Work that is offered at a new place and has no page of recipes of its own (LentWork.cs), done as a player does it (-only lentplay -lent "venomJungle:
// townFernwater.jetty|under the ferns" -shots, more of them with a comma): walked up to, asked with the use key, its button pressed on the page, worked at until
// something is in the bag, and walked away from in the middle, on foot. Then the land's own vein, tree or bank of that kind, for what is said there. The bag
// itself is read from the save by lentplay.mjs.
using System;
using System.Collections;
using System.Globalization;
using System.Linq;
using UnityEngine;
using UnityEngine.InputSystem;
using UnityEngine.InputSystem.LowLevel;
using UnityEngine.UI;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void LentPlayPart() { More["lentplay"] = t => t.LentPlayRun(); }

        static string LentWords(Component b) { return string.Join(" ", b.GetComponentsInChildren<Text>().Select(q => q.text.Trim())); }
        Button LentNamed(string id) { return k.Hud.Root.GetComponentsInChildren<Button>().FirstOrDefault(b => b.name == id && b.isActiveAndEnabled && b.interactable); }
        static string LentAt(Vector3 p) { var c = CultureInfo.InvariantCulture; return (-p.x).ToString("0.0", c) + "E " + (-p.z).ToString("0.0", c) + "N h" + p.y.ToString("0.0", c); }

        IEnumerator LentPlayRun()
        {
            Keys(); if (Weather.Here != null) Weather.Here.Hold("clear"); k.clock.running = false; k.clock.hour = 10f; string asked = Route.Arg("-lent"); if (asked == null) { Say(false, "lentplay: no -lent"); yield break; }
            foreach (var one in asked.Split(',')) { var p = one.Split('|'); k.Hud.CloseAll(); yield return LentOne(p[0], p.Length > 1 ? p[1] : ""); }
            k.Hud.CloseAll(); k.Save(); yield return new WaitForSeconds(1f); k.Session.Flush();
        }

        IEnumerator LentOne(string who, string label)
        {
            string head = "lentplay " + who + ": ", id = who.Substring(who.LastIndexOf('.') + 1), shot = "lent-" + id;
            yield return LentPage(head, who, shot); if (!lentOpen) yield break;
            var button = k.Hud.Root.GetComponentsInChildren<Button>().FirstOrDefault(b => b.isActiveAndEnabled && b.name.StartsWith("work:", StringComparison.Ordinal) && LentWords(b).IndexOf(label, StringComparison.OrdinalIgnoreCase) >= 0);
            if (button == null) { Say(false, head + "its page has no such button: " + string.Join("; ", k.Hud.Root.GetComponentsInChildren<Button>().Select(b => b.name + " " + LentWords(b)))); yield break; }
            if (!button.interactable) { Say(false, head + "\"" + LentWords(button) + "\" cannot be pressed"); yield break; }
            var from = w.transform.position; string pressed = LentWords(button); button.onClick.Invoke(); yield return new WaitForSecondsRealtime(1.5f); yield return Until(() => Acts.Working || LentWork.Led.Length > 0 || Acts.Lent != null && k.Hud.MenuOpen && !Folk.Here.PageOpen, 8f);
            if (LentWork.Led.Length > 0) { yield return new WaitForSeconds(0.5f); Snap(shot + "-2-led"); said.Add("LOOK " + head + "\"" + pressed + "\": no water there, the compass shows " + LentWork.Led); yield return LentBank(head, shot, LentWork.Led); yield break; }
            if (!Acts.Working && k.Hud.MenuOpen)
            {
                yield return LentChoose(shot); if (lentChose.Length == 0) { Say(false, head + "\"" + pressed + "\" opens \"" + k.Hud.Page + "\", and nothing there can be begun"); yield break; }
                said.Add("LOOK " + head + "chosen: " + lentChose); yield return Until(() => Acts.Working, 8f);
            }
            var site = Acts.Lent; if (!Acts.Working || site == null) { Say(false, head + "\"" + pressed + "\": NOTHING came of it"); Snap(shot + "-2-nothing"); yield break; }
            said.Add("LOOK " + head + "\"" + pressed + "\" begins " + site.kind + " " + site.look + " as " + site.id + ", asked at " + LentAt(from) + ", at work at " + LentAt(site.stand) + ", the hands at " + LentAt(site.at));

            // The key held, stroke after stroke, until something is had.
            string got = "", title = ""; bool field = site.look == "farming"; float began = Time.realtimeSinceStartup, pic = 0f; int n = 0; InputSystem.QueueStateEvent(Keyboard.current, new KeyboardState(Key.E));
            while (Acts.Working && got.Length == 0 && Time.realtimeSinceStartup - began < 120f) { var q = k.Engine.Place; if (q != null && Hunts.S(q, "id") == site.id) { got = Hunts.S(q, "got"); if (Hunts.S(q, "title").Length > 0) title = Hunts.S(q, "title"); } if (Time.realtimeSinceStartup - began > pic && n < 5) { pic += 2.5f; Snap(shot + "-3-work" + n++); } yield return null; }
            InputSystem.QueueStateEvent(Keyboard.current, new KeyboardState()); string took = (Time.realtimeSinceStartup - began).ToString("0", CultureInfo.InvariantCulture) + " s"; if (field && got.Length == 0) { yield return Until(() => !Acts.Working, 10f); Say(!Acts.Working, head + "the bed is seen to (" + title + ") in " + took + ", and they get up"); yield return new WaitForSeconds(0.6f); Snap(shot + "-4-after"); yield break; }
            Say(got.Length > 0, head + "\"" + title + "\": " + (got.Length > 0 ? "in " + took + " they have " + got : "nothing in " + took)); Snap(shot + "-4-had");

            if (Acts.Working)
            {
                var off = w.transform.position; Vector3 to = off, on; RaycastHit block; for (int i = 0; i < 12; i++) { var q = off + Quaternion.Euler(0f, w.transform.eulerAngles.y + 180f + i * 30f, 0f) * Vector3.forward * 4f; if (HandWork.Floor(q, out on) && Mathf.Abs(on.y - off.y) < 1f && HandWork.Room(on) && !Physics.SphereCast(off + Vector3.up * 0.8f, 0.35f, (on - off).normalized, out block, 4f, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore)) { to = on; break; } }
                w.steerTo = to; yield return Until(() => !Acts.Working, 6f); bool ended = !Acts.Working; yield return new WaitForSeconds(0.8f); w.steerTo = null; Say(ended, head + "it ends when they walk away, " + Vector3.Distance(off, w.transform.position).ToString("0.0", CultureInfo.InvariantCulture) + " m off"); Snap(shot + "-5-away"); yield return new WaitForSeconds(0.5f); // the picture before the next journey begins
            }
            if (field) yield break; var own = Sites.Here != null ? Sites.Here.Find(site.id) : null; if (own == null) { said.Add("LOOK " + head + "the land has no " + site.id + " of its own"); yield break; }
            yield return Put(own.stand + Vector3.up * 0.2f, own.yaw); yield return Until(() => k.Engine.Place != null && Hunts.S(k.Engine.Place, "id") == site.id, 8f); yield return new WaitForSeconds(1f); var told = k.Engine.Place; Snap(shot + "-6-own");
            bool same = told != null && Hunts.S(told, "id") == site.id; Say(same, head + "at the land's own " + own.name + " the engine speaks of the same one: " + (same ? "\"" + Hunts.S(told, "title") + "\" \"" + Hunts.S(told, "note") + "\", bare " + Hunts.B(told, "bare") : "it does not"));
        }

        bool lentOpen;
        /// <summary>To whoever or whatever it is, at ten in the morning, and the use key: its page is then open, or it is said why not.</summary>
        IEnumerator LentPage(string head, string who, string shot)
        {
            lentOpen = false; string land = who.Split(':')[0], place = who.Substring(0, who.LastIndexOf('.')), id = who.Substring(who.LastIndexOf('.') + 1);
            var gate = k.Spot(land, SaveKeeper.Arrival) ?? Array.Find(k.places, q => q.region == land); if (gate == null) { Say(false, head + "no such land"); yield break; }
            yield return Put(gate.at, gate.facing); yield return Until(() => Land.Of(land) != null && School.Named(place) != null, 60f); var spot = School.Named(place); if (spot == null) { Say(false, head + "the place is not in this land's list"); yield break; }
            yield return Put(spot.at + Vector3.up * 0.5f, 0f); Vector3 at = Vector3.zero; float yaw = 0f; bool thing = false, within = false, there = false;
            yield return Until(() => there = School.Stood(spot, id, w.transform.position.y, out at, out yaw, out thing, out within), 30f); if (!there) { Say(false, head + "it stands nowhere (hidden, or not here at ten o'clock)"); yield break; }

            // Up to it from one side after another, until it is the one that would answer the key.
            bool says = false; for (int i = 0; i < 24 && !says; i++)
            {
                var side = Quaternion.Euler(0f, yaw + (i + 1) / 2 * 45f * ((i & 1) == 0 ? 1f : -1f), 0f) * Vector3.forward; Vector3 floor, want = at + side * (i < 8 ? 1.3f : i < 16 ? 0.8f : 1.9f); if (!HandWork.Floor(want + Vector3.up * 0.4f, out floor) || Mathf.Abs(floor.y - at.y) > 1.2f) continue;
                w.Teleport(floor + Vector3.up * 0.05f, Turn_(at - floor)); k.rig.follow.yaw = Turn_(at - floor); yield return new WaitForSeconds(0.5f); yield return Until(() => Folk.Here.Says && Folk.Here.Near_.Contains(who), 2f); says = Folk.Here.Says && Folk.Here.Near_.Contains(who);
            }
            if (!says) { Say(false, head + "nothing offers itself there; near is \"" + Folk.Here.Near_ + "\""); Snap(shot + "-0-silent"); yield break; }
            Snap(shot + "-0-asked"); yield return Press(Key.E, 0.3f); yield return Until(() => Folk.Here.PageOpen, 8f); yield return Until(() => Folk.Here.Listens, 4f); yield return new WaitForSecondsRealtime(0.4f); Snap(shot + "-1-page"); yield return new WaitForSecondsRealtime(0.3f);
            lentOpen = Folk.Here.PageOpen; if (!lentOpen) Say(false, head + "the key opens no page: " + Folk.Here.Line + " / " + Folk.Here.Spoke);
        }

        string lentChose = "";
        /// <summary>On the page of a craft: the first thing that can be begun, the plain ones before the others.</summary>
        IEnumerator LentChoose(string shot)
        {
            yield return new WaitForSecondsRealtime(0.7f); Snap(shot + "-2-choice"); yield return new WaitForSecondsRealtime(0.3f); var list = k.Engine.Panel; lentChose = "";
            if (list != null && list["recipes"] != null && list["recipes"].IsArray) foreach (var r in list["recipes"].Items.OrderBy(q => Hunts.S(q, "id").Contains("bait_worms") || Hunts.S(q, "id").Contains("spirit_grass") || Hunts.S(q, "id").Contains("spiritGrass") ? 0 : 1).Take(12).ToArray())
            {
                var row = LentNamed(Hunts.S(r, "id")); if (row == null) continue; row.onClick.Invoke(); yield return new WaitForSecondsRealtime(0.8f); var go = LentNamed("go"); if (go != null) { lentChose = Hunts.S(r, "id"); go.onClick.Invoke(); break; }
                var back = LentNamed("back"); if (back != null) { back.onClick.Invoke(); yield return new WaitForSecondsRealtime(0.8f); }
            }
        }

        /// <summary>Where the compass leads: at the land's own bank the key opens its page, a cast is chosen, and something is caught.</summary>
        IEnumerator LentBank(string head, string shot, string id)
        {
            k.Hud.CloseAll(); var bank = LentWork.Shore ?? (Sites.Here != null ? Sites.Here.Find(id) : null); if (bank == null) { Say(false, head + "the compass shows " + id + ", which the land does not have"); yield break; }
            if (bank == LentWork.Shore)
            {
                // On foot, the way that was found: down the steps, and nobody is set down there.
                var from = w.transform.position; said.Add("LOOK " + head + "led down to " + LentAt(bank.stand) + ", a walk of " + LentWork.ShoreWay.Count + " steps from " + LentAt(from)); var dial = FindAnyObjectByType<Compass>(); string on = dial != null && dial.Goal != null ? dial.Goal.title : "nothing"; said.Add("LOOK " + head + "the compass says " + on);
                foreach (var step in LentWork.ShoreWay.ToArray()) { w.steerTo = step; yield return Until(() => Beings.Flat(w.transform.position, step) < 0.5f, 4f); }
                w.steerTo = null; float off = Vector3.Distance(w.transform.position, bank.stand); Say(off < 1.6f, head + "they walk down to it, " + off.ToString("0.0", CultureInfo.InvariantCulture) + " m short"); if (off >= 1.6f) { Snap(shot + "-3-stuck"); yield break; }
            }
            else yield return Put(bank.stand + Vector3.up * 0.2f, bank.yaw);
            yield return Until(() => Acts.Here.Says && Acts.Here.Beside != null && Acts.Here.Beside.id == id, 8f); Snap(shot + "-3-bank"); yield return Press(Key.E, 0.3f); yield return Until(() => k.Hud.MenuOpen, 6f);
            if (!k.Hud.MenuOpen) { Say(false, head + "at " + bank.name + " the key opens nothing"); yield break; } yield return LentChoose(shot); if (lentChose.Length == 0) { Say(false, head + "at " + bank.name + " nothing can be begun"); yield break; }
            string got = ""; float began = Time.realtimeSinceStartup; yield return Until(() => Acts.Working, 8f); InputSystem.QueueStateEvent(Keyboard.current, new KeyboardState(Key.E)); bool shown = false;
            while (Acts.Working && got.Length == 0 && Time.realtimeSinceStartup - began < 120f) { var q = k.Engine.Place; if (q != null && Hunts.S(q, "id") == id) got = Hunts.S(q, "got"); if (!shown && Time.realtimeSinceStartup - began > 4f) { shown = true; Snap(shot + "-3-work"); } yield return null; }
            InputSystem.QueueStateEvent(Keyboard.current, new KeyboardState()); Say(got.Length > 0, head + "led to " + bank.name + " by the compass, " + lentChose + ": " + (got.Length > 0 ? "they have " + got : "nothing in two minutes")); Snap(shot + "-4-had"); yield return new WaitForSeconds(0.5f);
        }
    }
}
