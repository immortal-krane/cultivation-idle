// The tour uses what a page offers (-places ... -use): it orders, sows, borrows, takes a room, sits with a ground, tells one thing from another, reads, asks for a bout.
//
//   -use: after everything else in a land (and after -play, so that no order takes the goods a task wants) every work of every person and thing is opened once and pressed through.
//
// places-uses.txt has one line for each page and each press, for close-from-saves.mjs and for whoever reads it. A line in places-tour.txt only when something is wrong or for
// the count. Questions, what somebody keeps (a counter, a meal, a bed ...), the benches and the pictures of pages are in PlacesTour.Asks.cs. It presses only what is on its list below: nothing is sold, dug up, given up or handed back. What needs time (an order, a bed, a sitting) is fetched by the next
// run on the same account, some days later. A bout that is fought by hand is asked for and not fought.
using System;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using AscendantDao.Crossplay;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class PlacesTour
    {
        const int UsesMost = 40; string usesFile; int usedWorks, usedPresses;
        static readonly float[] UseHours = { 10.5f, 15.5f, 20.5f, 5.5f };
        /// <summary>The first word of a button that may be pressed: what a player does there who means to have it.</summary>
        static readonly HashSet<string> May = new HashSet<string> {
            "pick", "make", "take", "more", "sow", "care", "reap", "feed", "groom", "sit", "see", "past", "say", "next", "room", "hire", "book", "sleep", "go", "thing",
            "floors", "floor", "find", "kind", "ask", "teach", "desk", "choose", "study", "copy", "buy", "read", "mend", "lend", "done", "face", "old", "way", "pool", "in", "herbs", "give", "enter", "turn", "rivals", "with" };
        /// <summary>One of these is a choice: whoever takes one has not the others.</summary>
        static readonly HashSet<string> OneOf = new HashSet<string> { "say", "way", "turn" };

        void Used(string line) { File.AppendAllText(usesFile, line + "\n"); }
        static string Inner(string id) { int at = id.IndexOf('>'); return at < 0 ? "" : id.Substring(at + 1); }
        static string Verb(string inner) { int at = inner.IndexOf(':'); return at < 0 ? inner : inner.Substring(0, at); }
        /// <summary>The same button on a later page: a count or a day stands in some of them ("make:0:x", "give:2817", "go:51:x").</summary>
        static string Same(string inner)
        {
            var p = inner.Split(':'); if (p[0] == "give" && p.Length == 2 && p[1].All(char.IsDigit)) return "give";
            if ((p[0] == "make" || p[0] == "go") && p.Length > 2) return p[0] + ":" + string.Join(":", p.Skip(2)); if (p[0] == "way" && p.Length > 3) return "way:" + p[1] + ":" + p[2]; return inner;
        }
        static string Told(JsonValue came)
        {
            var parts = new List<string>(); string toast = Hunts.S(came, "toast") + Hunts.S(came, "says"); if (toast.Length > 0) parts.Add("\"" + Short(toast) + "\"");
            foreach (string what in new[] { "bench", "wakes" }) if (came.Has(what)) parts.Add(what + " " + (what == "bench" ? Hunts.S(came, what) : Hunts.F(came, what).ToString("0.0", System.Globalization.CultureInfo.InvariantCulture))); if (Hunts.B(came, "sits")) parts.Add("sits"); if (came["bout"] != null && came["bout"].IsObject) parts.Add("bout by hand with " + Hunts.S(came["bout"], "name"));
            var page = came["page"]; if (page != null && page.IsObject) { parts.Add("page \"" + Hunts.S(page, "title") + "\"" + (Hunts.S(page, "sub").Length > 0 ? " (" + Short(Hunts.S(page, "sub")) + ")" : "")); foreach (var t in page["text"].Items) parts.Add(Short(t.AsString())); foreach (var n in page["notes"].Items) parts.Add("note: " + Short(n.AsString())); }
            return parts.Count == 0 ? "NOTHING" : string.Join(" | ", parts);
        }

        /// <summary>Every work of a land's places, opened and pressed through once.</summary>
        IEnumerator Uses(string land, NamedPlace gate, List<string> places)
        {
            usesFile = Path.Combine(dir, "places-uses.txt"); yield return Home(land, gate); float was = hour, begun = Time.realtimeSinceStartup; var had = new HashSet<string>(); var shut = new Dictionary<string, string>(); usedWorks = usedPresses = 0; Begun();
            foreach (float h in UseHours)
            {
                hour = k.clock.hour = h; yield return null; JsonValue now = null; bool got = false; k.Engine.Spots(land, hour, v => { now = v; got = true; }); yield return Until(() => got, 15f); if (now == null) { Say(false, land + " at " + h + ": the engine told nothing of this land"); continue; }
                foreach (var p in now["places"].Items)
                {
                    string id = Hunts.S(p, "id"); if (!places.Contains(id)) continue; var all = new List<string>(); foreach (var q in p["people"].Items) all.Add(Hunts.S(q, "id")); foreach (var q in p["things"].Items) all.Add(q.AsString());
                    foreach (string one in all.Where(q => !string.IsNullOrEmpty(q)))
                    {
                        if (TileStreamer.HereId != land) yield return Home(land, gate); string who = id + "." + one; JsonValue page = null; got = false; k.Engine.Speak("spot", who + "@" + School.Hour, v => { page = v != null && v["page"] != null && v["page"].IsObject ? v["page"] : null; got = true; }); yield return Until(() => got, 15f); if (page == null) continue; yield return Picture("home", who, "", page, "");
                        var works = new List<JsonValue>(); var leaves = new List<string>(); // the works behind "What else is there?" too
                        for (int deep = 0; page != null && deep < 6; deep++)
                        {
                            string further = null; foreach (var b in Rows(page)) { string b_ = Hunts.S(b, "id"); if (Offered(b_)) works.Add(b); else if (b_.StartsWith("rows:", StringComparison.Ordinal) && b_ != "rows:0") further = b_; }
                            if (further == null || leaves.Contains(further)) break; leaves.Add(further); JsonValue came = null; yield return Ask(who, further, v => came = v); page = came == null ? null : came["page"];
                        }
                        foreach (var b in works)
                        {
                            string work = Hunts.S(b, "id"), name = who + " > " + Hunts.S(b, "label") + " [" + work + "]"; if (had.Contains(who + work)) continue; if (!Hunts.B(b, "can")) { shut[who + work] = name + ": " + Short(Hunts.S(b, "under")); continue; }
                            had.Add(who + work); shut.Remove(who + work); if (work.StartsWith("work:", StringComparison.Ordinal)) { usedWorks++; yield return Use(land, gate, who, work, name); } else yield return AskOrServe(who, work, name);
                        }
                    }
                }
            }
            foreach (var s in shut.Values) Used("SHUT " + s); hour = k.clock.hour = was;
            Look(land + ": " + usedWorks + " works used with " + usedPresses + " presses, " + shut.Count + " shut, " + (!asks ? "" : asked_ + " questions asked, " + served_ + " services opened with " + servedPresses + " presses, " + made_ + " of " + benches + " benches worked at, ") + (!pagePics ? "" : pictures + " pictures of pages, ") + "in " + ((Time.realtimeSinceStartup - begun) / 60f).ToString("0") + " minutes (places-uses.txt)");
        }

        /// <summary>One work: what was seen last is pressed first, so that a page is used while it stands. A button seen earlier can be pressed later too: the engine goes by its id.</summary>
        IEnumerator Use(string land, NamedPlace gate, string who, string work, string name)
        {
            JsonValue came = null; yield return Ask(who, work, v => came = v); if (came == null) { Say(false, name + ": nothing came of it"); yield break; } Used("USES " + name + ": " + Told(came)); yield return Picture("work", who, work, came["page"], Hunts.S(came, "toast")); yield return Bench(gate, who, work, came); if (noWorks) yield break;
            var pressed_ = new HashSet<string>(); var todo = new List<string>(); int reads = 0, rides = 0;
            for (int n = 0; ; n++)
            {
                var page = came["page"]; if (page != null && page.IsObject)
                {
                    var rows = Rows(page).Where(q => Hunts.S(q, "id").StartsWith(work + ">", StringComparison.Ordinal)).ToList();
                    if (rows.Count > 0) Used("  ROWS " + who + " [" + work + "]: " + string.Join("; ", rows.Select(q => Hunts.S(q, "label") + (Hunts.S(q, "under").Length > 0 ? " (" + Short(Hunts.S(q, "under")) + ")" : "") + (Hunts.B(q, "can") ? "" : " -"))));
                    for (int i = rows.Count - 1; i >= 0; i--) // the first row ends on top
                    {
                        string b = Hunts.S(rows[i], "id"), inner = Inner(b); if (!Hunts.B(rows[i], "can") || !May.Contains(Verb(inner)) || pressed_.Contains(Same(inner))) continue; todo.RemoveAll(q => Same(Inner(q)) == Same(inner)); todo.Add(b);
                    }
                }
                if (n >= UsesMost || todo.Count == 0) break;
                string next = todo[todo.Count - 1], what = Inner(next), verb = Verb(what); todo.RemoveAt(todo.Count - 1); pressed_.Add(Same(what)); if (verb == "read" && ++reads > 3 || verb == "go" && ++rides > 2) { came = Nothing; continue; }
                if (OneOf.Contains(verb)) { string head = what.Substring(0, what.LastIndexOf(':')); if (verb == "way") head = "way:" + what.Split(':')[1]; todo.RemoveAll(q => Inner(q).StartsWith(head + ":", StringComparison.Ordinal)); }
                JsonValue told = null; yield return Ask(who, next, v => told = v); usedPresses++; if (told == null) { Say(false, name + " > " + what + ": no answer"); yield break; } came = told; Used("  USED " + who + " [" + work + "] " + what + ": " + Told(came)); yield return Picture("work-" + verb, who, next, came["page"], Hunts.S(came, "toast")); yield return Bench(gate, who, work, came);
                var goes = came["goes"]; if (goes == null || !goes.IsObject) continue;
                string to = Hunts.S(goes, "to"); bool left = Crossing.Go(k, to, Hunts.S(goes, "by"), Short(Hunts.S(came, "toast"))); yield return Until(() => !Crossing.Out, 120f); yield return new WaitForSeconds(1f); bool hot;
                bool there = left && !School.Off(to, w.transform.position) && Waters.Over(w.transform.position, out hot) - w.transform.position.y < 0.3f; Say(there, name + ": a ride to " + to + ": " + k.rig.Landed); Used("  RODE " + who + " [" + work + "] to " + to + ": " + (there ? "there, on dry ground" : "NOT THERE")); yield return Home(land, gate); came = Nothing;
            }
        }
        static readonly JsonValue Nothing = JsonValue.Parse("{}");
    }
}
