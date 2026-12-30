// The rest of what a page offers, for the tour that uses it (-places ... -use), and what the pages look like on the screen.
//
// Without -asks and -pagepics, -use does just what it did before.
//
//   -asks       with -use: asks every question ("ask:", and what they have heard), opens whatever somebody keeps ("serve:": a counter, a meal, tea, a bed, the doctor, the
//               boats, a town's own pages) and does one small thing there, and works at the benches until something is made.
//   -noworks    with -use -asks: the works are opened and their benches worked at, but nothing else of them is pressed. For a land where -use has been played already.
//   -pagepics   with -use: a picture of one page of each kind, drawn by the same code as for a player. -allpagepics: of every page that is opened.
//
// places-uses.txt has the lines ASKED, SERVES, SERVED, MADE (or BENCH, when nothing was made) and PICTURE. A check only: no player's game comes here.
using System;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using AscendantDao.Crossplay;
using UnityEngine;
using UnityEngine.UI;

namespace AscendantDao.Game
{
    public sealed partial class PlacesTour
    {
        const int BenchesMost = 12, PicturesMost = 400; int asked_, served_, servedPresses, benches, made_, pictures; bool asks, noWorks, pagePics, allPics;
        readonly HashSet<string> drawn = new HashSet<string>(); // for the whole run: one of each kind is enough

        void Begun()
        {
            var args = Environment.GetCommandLineArgs(); asks = Array.IndexOf(args, "-asks") >= 0; noWorks = asks && Array.IndexOf(args, "-noworks") >= 0; allPics = Array.IndexOf(args, "-allpagepics") >= 0; pagePics = allPics || Array.IndexOf(args, "-pagepics") >= 0; asked_ = served_ = servedPresses = benches = made_ = 0;
        }

        bool Offered(string id) { return id.StartsWith("work:", StringComparison.Ordinal) || asks && (id == "hear" || id.StartsWith("ask:", StringComparison.Ordinal) || id.StartsWith("serve:", StringComparison.Ordinal)); }

        // ---- Questions, and what somebody keeps

        /// <summary>What may be pressed on the pages of each thing kept, and how often. Whatever is not here is only opened: nothing is sold, bid on, joined, given up or gone into.</summary>
        static readonly Dictionary<string, int> Serves = new Dictionary<string, int> {
            { "trade good", 3 }, { "trade take", 1 }, { "doctor heal", 1 }, { "bed sleep", 1 },
            { "market buy", 2 }, { "market goods", 3 }, { "market take", 1 }, { "market sell", 2 }, { "market mine", 1 },
            { "restaurant dish", 3 }, { "restaurant order", 1 }, { "teahouse tea", 3 }, { "teahouse order", 1 }, { "teahouse listen", 1 }, { "teahouse hear", 1 }, { "board accept", 1 },
            { "union union", 1 }, { "union shelf", 1 }, { "union good", 2 }, { "union buy", 1 }, { "union tallies", 1 }, { "union tally", 1 },
            { "merchant cart", 1 }, { "merchant ware", 2 }, { "merchant buy", 1 }, { "merchant stones", 1 }, { "merchant order", 1 }, { "merchant material", 1 },
            { "feast year", 1 }, { "feast day", 1 }, { "auction lot", 1 }, { "auction gone", 1 }, { "auction name", 1 } };

        IEnumerator AskOrServe(string who, string first, string name)
        {
            JsonValue came = null; yield return Ask(who, first, v => came = v); if (came == null) { Say(false, name + ": nothing came of it"); yield break; }
            if (!first.StartsWith("serve:", StringComparison.Ordinal)) { asked_++; Used("ASKED " + name + ": " + Told(came)); yield return Picture(first == "hear" ? "hear" : "ask", who, first, came["page"], Hunts.S(came, "toast")); yield break; }
            string keeps = first.Substring("serve:".Length); served_++; Used("SERVES " + name + ": " + Told(came)); yield return Picture(keeps, who, first, came["page"], Hunts.S(came, "toast"));
            var done = new HashSet<string>(); var times = new Dictionary<string, int>(); var todo = new List<string>();
            for (int n = 0; n < 16; n++)
            {
                var page = came["page"]; if (page != null && page.IsObject)
                {
                    var rows = Rows(page).Where(q => Hunts.S(q, "id").StartsWith(first + ">", StringComparison.Ordinal)).ToList();
                    if (rows.Count > 0) Used("  ROWS " + who + " [" + first + "]: " + string.Join("; ", rows.Select(q => Hunts.S(q, "label") + (Hunts.S(q, "under").Length > 0 ? " (" + Short(Hunts.S(q, "under")) + ")" : "") + (Hunts.B(q, "can") ? "" : " -"))));
                    for (int i = rows.Count - 1; i >= 0; i--) // the first row ends on top
                    {
                        string b = Hunts.S(rows[i], "id"), inner = Inner(b), verb = Verb(inner); if (!Hunts.B(rows[i], "can") || !Serves.ContainsKey(keeps + " " + verb) || done.Contains(b)) continue;
                        if (verb == "take" && !inner.StartsWith("take:1:", StringComparison.Ordinal)) continue; // one of it, never a hundred
                        todo.Remove(b); todo.Add(b);
                    }
                }
                string next = null;
                while (todo.Count > 0 && next == null)
                {
                    string b = todo[todo.Count - 1], key = keeps + " " + Verb(Inner(b)); todo.RemoveAt(todo.Count - 1); int so; times.TryGetValue(key, out so);
                    if (so < Serves[key]) { times[key] = so + 1; next = b; }
                }
                if (next == null) break; done.Add(next);
                JsonValue told = null; yield return Ask(who, next, v => told = v); servedPresses++; if (told == null) { Say(false, name + " > " + Inner(next) + ": no answer"); yield break; }
                came = told; Used("  SERVED " + who + " [" + first + "] " + Inner(next) + ": " + Told(came)); yield return Picture(keeps + "-" + Verb(Inner(next)), who, next, came["page"], Hunts.S(came, "toast"));
            }
        }

        // ---- A bench, worked at by the way a player goes: its page, a recipe, "go", and the work until something is made

        Button Named(string id) { return k.Hud.Root.GetComponentsInChildren<Button>().FirstOrDefault(b => b.name == id && b.interactable); }

        IEnumerator Bench(NamedPlace gate, string who, string work, JsonValue came)
        {
            if (!asks) yield break; string craft = Hunts.S(came, "bench"); var page = came["page"]; if (craft.Length == 0 || page != null && page.IsObject) yield break; // as in Folk.Show
            string head = who + " [" + work + "] " + craft + ": "; if (benches >= BenchesMost) { Used("  BENCH " + head + "not tried, there were " + BenchesMost + " before it"); yield break; }
            benches++; k.Hud.CloseAll(); yield return null; w.enabled = true; Vector3 stand = w.transform.position, on = w.transform.forward; float yaw = w.transform.eulerAngles.y;
            // The number at the end: work laid down at a bench is gone on with there, and then no page opens. Each of these is a bench of its own.
            var site = new Sites.Site { id = "room_" + craft + "_" + Mathf.RoundToInt(stand.x) + "_" + Mathf.RoundToInt(stand.z) + "_" + benches, kind = "bench", look = craft, name = "", at = stand + on * 0.9f, stand = stand, yaw = yaw, room = 1f, way = new Vector3[0] };
            Acts.Bench(site); if (LentWork.Led.Length > 0 && LentWork.KindOf(craft).Length > 0) { Used("  BENCH " + head + "no water here, and the compass shows " + LentWork.Led); yield break; }
            yield return Until(() => k.Hud.MenuOpen || Acts.Working, 6f); if (Acts.Lent != null) site = Acts.Lent; // the land's own vein or tree (LentWork.cs)
            if (!k.Hud.MenuOpen && Acts.Working)
            {
                string first = ""; yield return Until(() => { var q = k.Engine.Place; if (q != null && Hunts.S(q, "id") == site.id) first = Hunts.S(q, "got"); return first.Length > 0 || !Acts.Working; }, 60f); yield return Snap("bench-" + craft + "-at-work", who, work);
                if (first.Length > 0) made_++; Used((first.Length > 0 ? "  MADE " : "  BENCH ") + head + site.id + ": " + (first.Length > 0 ? first : "nothing came of it in a minute"));
                w.Teleport(stand - on * 4f + Vector3.up * 0.3f, yaw); yield return Until(() => !Acts.Working, 5f); k.rig.Return(new List<Rig.Footing> { new Rig.Footing { at = gate.at, facing = gate.facing } }); yield return Until(() => !k.rig.Holding, 60f); w.enabled = true; yield break;
            }
            if (!k.Hud.MenuOpen) { var p = k.Engine.Place; Used("  BENCH " + head + "NO PAGE" + (p != null && Hunts.S(p, "id") == site.id && Hunts.S(p, "needs").Length > 0 ? ", it needs " + Hunts.S(p, "needs") : "")); yield break; }
            yield return new WaitForSecondsRealtime(0.5f); yield return Snap("bench-" + craft, who, work);
            var list = k.Engine.Panel; string recipe = null; var live = list == null ? null : list["live"];
            if (list != null && Hunts.S(list, "which").Contains(site.id) && list["recipes"] != null && list["recipes"].IsArray) foreach (var r in list["recipes"].Items)
            {
                string can = Hunts.S(live, Hunts.S(r, "id")); if (Hunts.B(r, "open") && (can.StartsWith("Enough for", StringComparison.Ordinal) || can.StartsWith("One every", StringComparison.Ordinal))) { recipe = Hunts.S(r, "id"); break; }
            }
            var row = recipe == null ? null : Named(recipe); if (row == null) { Used("  BENCH " + head + "its page opens, and nothing on it can be made with what they hold"); k.Hud.CloseAll(); yield break; }
            row.onClick.Invoke(); yield return Until(() => Named("go") != null, 5f); var go = Named("go"); if (go == null) { Used("  BENCH " + head + recipe + " has no button to begin"); k.Hud.CloseAll(); yield break; }
            yield return new WaitForSecondsRealtime(0.5f); yield return Snap("bench-" + craft + "-recipe", who, work); go.onClick.Invoke();
            Func<JsonValue> here = () => { var p = k.Engine.Place; return p != null && Hunts.S(p, "id") == site.id ? p : null; };
            yield return Until(() => here() != null && Hunts.B(here(), "busy"), 15f); if (here() == null || !Hunts.B(here(), "busy")) { Say(false, who + " > " + craft + ": " + recipe + " was begun and does not go on"); Used("  BENCH " + head + recipe + " DID NOT BEGIN"); }
            else
            {
                yield return new WaitForSeconds(4f); yield return Snap("bench-" + craft + "-at-work", who, work); string got = ""; yield return Until(() => { var p = here(); if (p == null || !Hunts.B(p, "busy")) return true; got = Hunts.S(p, "got"); return got.Length > 0; }, 120f);
                if (got.Length > 0) { made_++; Used("  MADE " + head + recipe + ": " + got); } else Used("  BENCH " + head + recipe + ": nothing was made in two minutes");
            }
            // Away from it, as one walks away: the work is laid down. Then back to where the land is come into.
            w.Teleport(stand - on * 4f + Vector3.up * 0.3f, yaw); yield return Until(() => !Acts.Working, 5f); k.Hud.CloseAll();
            k.rig.Return(new List<Rig.Footing> { new Rig.Footing { at = gate.at, facing = gate.facing } }); yield return Until(() => !k.rig.Holding, 60f); w.enabled = true;
        }

        // ---- What a page looks like

        /// <summary>The page drawn on the screen as a player has it, one of each kind: whose it is, what was pressed, and which sorts of buttons it has. What stands behind it is the way into the land and not the place itself.</summary>
        IEnumerator Picture(string kind, string who, string button, JsonValue page, string toast)
        {
            if (!pagePics || page == null || !page.IsObject || Folk.Here == null) yield break;
            string sorts = string.Join("+", Rows(page).Select(q => { string id = Hunts.S(q, "id"), inner = Inner(id); return Verb(inner.Length > 0 ? inner : id); }).Distinct().OrderBy(q => q, StringComparer.Ordinal));
            if (!allPics && drawn.Contains(kind + " " + sorts) || pictures >= PicturesMost) yield break;
            k.Hud.CloseAll(); yield return null; if (!Folk.Here.Drawn(page, toast, who + "@" + School.Hour)) yield break; drawn.Add(kind + " " + sorts);
            yield return new WaitForSecondsRealtime(0.4f); yield return Snap(kind, who, button); Folk.Here.Undrawn(); yield return null;
        }

        IEnumerator Snap(string kind, string who, string button)
        {
            if (!pagePics || pictures >= PicturesMost) yield break;
            string name = "page-" + (++pictures).ToString("000") + "-" + kind + ".png"; Used("  PICTURE " + name + " " + who + " [" + button + "]" + (k.Hud.MenuOpen ? " \"" + k.Hud.Page + "\", height " + k.Hud.MenuSize : ""));
            ScreenCapture.CaptureScreenshot(Path.Combine(dir, name)); yield return new WaitForSecondsRealtime(0.5f);
        }
    }
}
