// What a player does with the engine in the streamed world (docs/STEAM-UNITY-PLAN.md, "Phase 2B"): makes a
// new cultivator, chooses between cultivating and gathering, and reads what happened while they were away.
//
// Every word and number about the game comes from the engine's view (src/steam/engine.ts); this lays them
// out. The menu opens from anywhere: a routine act is never a walk across the town.
using System;
using System.Linq;
using AscendantDao.Crossplay;
using UnityEngine;
using UnityEngine.UI;

namespace AscendantDao.Game
{
    public sealed class Cultivation
    {
        readonly Hud hud;
        readonly EngineHost engine;
        readonly Action<string> keepBirth;
        readonly Action born; internal Func<bool> over = () => false;
        bool awayShown, choiceShown, herbsWereOpen, seen;
        double lastLog = -1;

        // The creation's choices so far, and the step it is on.
        string name = "", gender, race = "human", manual, path;
        int step = -1;
        volatile string refused;
        JsonValue birthShown;

        // The open menu's live lines.
        Text now, qi, next, herb, herbNext, ring, cultivateWhat, gatherWhat;
        RectTransform qiBar, herbBar;
        Button cultivate, gather;
        Transform menu;
        // The breakthrough's button on the menu, and its own page.
        Button through, things;
        Transform page;
        string pageKind = "", pageKey, wanted = "", daoReady;
        readonly System.Collections.Generic.Dictionary<string, Text> live = new System.Collections.Generic.Dictionary<string, Text>();
        RectTransform daoBar;
        Button dao;
        Text daoWhat;
        bool partsShown, wasReady, trying;
        float opening; // a page asked for from the world is on its way: no menu is open yet
        bool ownWas; // one of their own pages ("What is yours", Folk.cs) was open on the picture before

        public Cultivation(Hud hud, EngineHost engine, Action<string> keepBirth, Action born)
        {
            this.hud = hud; this.engine = engine; this.keepBirth = keepBirth; this.born = born;
        }

        static string S(JsonValue v, string key) { return v?[key]?.AsString() ?? ""; }
        static bool B(JsonValue v, string key) { var x = v?[key]; return x != null && x.Kind == JsonKind.Bool && x.Bool; }
        static float N(JsonValue v, string key) { return (float)(v?[key]?.AsNumber() ?? 0); }

        public string Gender { get { return gender; } }

        /// <summary>The menu that is open, for the checks.</summary>
        public string Showing { get { return !hud.MenuOpen ? "nothing" : step >= 0 ? "creation " + (step + 1) : menu != null ? "cultivation" : page != null ? pageKind : "away"; } }

        /// <summary>Once a frame.</summary>
        public void Tick()
        {
            if (hud.controls == null) return;
            if (engine.State == EngineState.Birth) { Creation(); return; }
            var v = engine.View;
            if (engine.State != EngineState.Ready || v == null) return;
            if (step >= 0) { step = -1; hud.mustAnswer = false; hud.CloseAll(); born(); }
            bool herbs = B(v["herbs"], "open");
            if (!seen) { seen = true; herbsWereOpen = herbs; }
            if (!awayShown) { awayShown = true; if (v["away"] != null && v["away"].IsObject) { Away(v["away"]); return; } }
            if (herbs && !herbsWereOpen && !choiceShown && !hud.MenuOpen)
            {
                choiceShown = true;
                Open("Three cycles turned, and Herb Gathering opens. Keep cultivating, or gather Spirit Grass: either goes on while you walk, and while you are away.");
            }
            if (over()) // the life is over: their own pages close, and the page between two lives takes their place (SaveKeeper.cs)
            {
                if (menu != null || page != null) { hud.CloseAll(); menu = page = null; } wanted = ""; engine.Wanted = ""; if (stormy != null) { HeavenStorm.End(); stormy = null; } return;
            }
            var came = engine.TakeOutcome();
            if (came != null)
            {
                trying = false; lastLog = -1; var it = came;
                if (HeavenStorm.Begin(S(it, "storm"), () => Signs(it))) { stormy = it; hud.CloseAll(); menu = page = null; wanted = ""; opening = 0f; engine.Wanted = ""; }
                else { Came(it); Signs(it); }
            }
            if (stormy == null || came != null) Tell(v); // what is told meanwhile is told after it
            if (stormy != null)
            {
                // Heaven's storm goes over them first. The page waits for its end, for the key that would open it, and for any page they opened themselves.
                if (hud.controls.IdleMenu.WasPressedThisFrame() && !hud.MenuOpen) HeavenStorm.End();
                if (HeavenStorm.On || hud.MenuOpen) return;
                var o = stormy; stormy = null; Came(o); return;
            }
            var b = v["breakthrough"];
            bool ready = B(b, "ready");
            if (ready && !wasReady && lastLog >= 0 && page == null) hud.Toast("The breakthrough to " + S(b, "to") + " is open: " + hud.controls.Label(hud.controls.IdleMenu) + " when you are ready.", 10f);
            wasReady = ready;
            DaoReady(v["dao"]);
            // A page asked for is drawn when the engine has told it, and what was open stays until then.
            if (!hud.MenuOpen && Time.unscaledTime > opening) wanted = "";
            engine.Wanted = wanted;
            var told = engine.Panel;
            if (wanted.Length > 0 && told != null && S(told, "which") == wanted)
            {
                if (pageKind != wanted || page == null || Key(told) != pageKey) Draw(told);
                Live(told);
            }
            // The key that leads to "What is yours" closes it too, and every page reached from there. Not on the picture it came up on: that press was for the menu before it.
            bool own = Folk.Here != null && Folk.Here.PageOf.StartsWith("self|", StringComparison.Ordinal);
            if (hud.controls.IdleMenu.WasPressedThisFrame()) { if (!hud.MenuOpen) Open(null); else if (menu != null || page != null || own && ownWas) hud.CloseAll(); }
            ownWas = own;
            if (menu != null) Refresh(v);
        }

        /// <summary>What came of a breakthrough whose storm is still to be seen.</summary>
        JsonValue stormy;
        static void Signs(JsonValue o) { var signs = UnityEngine.Object.FindAnyObjectByType<QiSigns>(); if (signs != null) signs.Tried(B(o, "success")); }
        /// <summary>The storm is not over, or its page is not open yet: the card still says what they were.</summary>
        public bool Storming { get { return stormy != null && engine.State == EngineState.Ready; } }

        /// <summary>The Chronicle's new lines that matter, as they happen: levels, realms and danger.</summary>
        void Tell(JsonValue v)
        {
            double top = lastLog;
            foreach (var l in v["log"].Items)
            {
                double id = l["id"].Number;
                if (id > top) top = id;
                var kind = S(l, "kind");
                // The first three cycles have one thing to say, and it is already on the screen.
                if (lastLog >= 0 && id > lastLog && B(v["herbs"], "open") && (kind == "success" || kind == "realm" || kind == "danger")) hud.Toast(Plain(S(l, "text")), 6f);
            }
            lastLog = top;
        }

        /// <summary>The built-in font has no colour pictures: the website's small icons are left out.</summary>
        public static string Plain(string s)
        {
            var b = new System.Text.StringBuilder();
            foreach (var c in s) if (!char.IsSurrogate(c) && c != '️' && c != '‍' && !(c >= '☀' && c <= '➿')) b.Append(c);
            return b.ToString().Replace("  ", " ").Trim();
        }

        // ------------------------------------------------------------ cultivate, or gather

        public void Open(string note)
        {
            hud.CloseAll();
            page = null; trying = false; wanted = "";
            menu = hud.OpenMenu("Cultivation", note, 900);
            now = hud.Line(menu, "");
            qi = hud.Line(menu, "");
            qiBar = hud.Bar(menu, 0);
            next = hud.Aside(menu, "");
            through = hud.Button(menu, "Break through", () => Want("breakthrough"));
            cultivate = hud.Button(menu, "Cultivate", () => engine.Cultivate());
            cultivateWhat = hud.Aside(menu, "");
            dao = hud.Button(menu, "Contemplate a Dao", () => Want("dao"));
            daoWhat = hud.Aside(menu, "");
            gather = hud.Button(menu, "Gather Spirit Grass", () => engine.Gather());
            gatherWhat = hud.Aside(menu, "");
            herb = hud.Line(menu, "");
            herbBar = hud.Bar(menu, 0);
            herbNext = hud.Aside(menu, "");
            ring = hud.Line(menu, "");
            things = hud.Button(menu, "What is yours", Things);
            hud.Button(menu, "Back to the world", () => hud.Close());
            Refresh(engine.View);
        }

        /// <summary>The cultivator's own pages. The engine writes the list of them too (src/steam/doors.ts, OWN), so a page added there needs nothing here.</summary>
        void Things() { hud.CloseAll(); menu = null; if (Folk.Here != null) Folk.Here.Own("all"); }

        static void Say(Text t, string s)
        {
            if (t.text != s) t.text = s;
            if (t.gameObject.activeSelf != s.Length > 0) t.gameObject.SetActive(s.Length > 0);
        }

        void Refresh(JsonValue v)
        {
            var q = v["qi"]; var h = v["herbs"];
            bool open = B(h, "open");
            Say(now, S(v, "stage") + "\nNow: " + Doing(v));
            if (things.gameObject.activeSelf != open) things.gameObject.SetActive(open); // after the first three cycles, as the herbs are
            var steady = q["steady"]?.AsNumber();
            Say(qi, S(q, "text") + (steady != null ? ", base " + steady.Value.ToString("0") + "% steady" : ""));
            Hud.Fill(qiBar, N(q, "part"));
            Say(next, S(q, "next"));
            var b = v["breakthrough"];
            bool at = b != null && b.IsObject;
            if (through.gameObject.activeSelf != at) through.gameObject.SetActive(at);
            if (at) Say(through.GetComponentInChildren<Text>(), (B(b, "ready") ? "Break through to " : "The road to ") + S(b, "to") + "   " + S(b, "chance"));
            Hud.Chosen(cultivate, B(v, "cultivating"));
            Say(cultivateWhat, S(v["cultivate"], "gives"));
            var w = v["dao"];
            dao.interactable = B(w, "open");
            Hud.Chosen(dao, S(w, "id").Length > 0);
            var ready = w["ready"].Items;
            Say(daoWhat, !B(w, "open") ? "Not yet: " + S(w, "needs") + "."
                : (S(w, "id").Length > 0 ? S(w, "name") + ". " + S(w, "next") + ". " : "A slow, lasting strength, learned in place of cultivating. ") + (ready.Count > 0 ? "Ready to break through: " + string.Join(", ", ready.Take(3).Select(x => x.AsString())) + (ready.Count > 3 ? " and " + (ready.Count - 3) + " more" : "") + "." : ""));
            var blocked = S(h, "blocked");
            gather.interactable = open && blocked.Length == 0;
            Hud.Chosen(gather, B(v, "gathering"));
            Say(gatherWhat, open ? (blocked.Length > 0 ? blocked + ". " : "") + S(h, "gives") + " " + S(h, "why") : "Not yet: " + Lower(S(h, "needs")) + ".");
            Say(herb, open ? "Herb Gathering, level " + N(h, "level").ToString("0") : "");
            herbBar.parent.gameObject.SetActive(open);
            Hud.Fill(herbBar, N(h, "part"));
            Say(herbNext, open ? S(h, "next") : "");
            Say(ring, open ? "In your ring: " + string.Join(", ", v["ring"].Items.Select(r => S(r, "text") + " " + S(r, "name"))) : "");
        }

        static string Lower(string s) { return s.Length == 0 ? s : char.ToLowerInvariant(s[0]) + s.Substring(1); }

        static string Doing(JsonValue v)
        {
            if (S(v["dao"], "id").Length > 0) return "contemplating the " + S(v["dao"], "name");
            var work = S(v["place"], "doing"); if (work.Length > 0) return Lower(work);
            if (S(v["place"], "paused").Length > 0) return "resting. " + S(v["place"], "paused") + " is paused. Close the game and you go back to cultivating";
            return B(v, "cultivating") ? "cultivating" : B(v, "gathering") ? "gathering Spirit Grass" : S(v, "doing") == "Idle" ? "resting" : Lower(S(v, "doing"));
        }

        /// <summary>The card's line about the work: what they are at, and what comes next.</summary>
        public string CardLine()
        {
            if (engine.State == EngineState.CatchingUp) return "Your time away: " + Mathf.FloorToInt(engine.CaughtUp * 100) + "%";
            var v = engine.View;
            if (engine.State != EngineState.Ready || v == null) return "";
            var d = Doing(v);
            var what = S(v["dao"], "id").Length > 0 ? S(v["dao"], "next") : B(v, "gathering") ? S(v["herbs"], "next") : S(v["qi"], "next");
            if (B(v, "gathering") && B(v["breakthrough"], "ready")) what = S(v["qi"], "next");
            if (S(v["place"], "got").Length > 0) what = S(v["place"], "got");
            if (!B(v["herbs"], "open") && B(v, "cultivating")) what = "Cycle " + Mathf.Min(3, (int)N(v, "cycles") + 1) + " of 3";
            return char.ToUpperInvariant(d[0]) + d.Substring(1) + (what.Length > 0 ? "\n" + what : "");
        }

        // ------------------------------------------------------------ the breakthrough

        /// <summary>What the page is drawn from: drawn again when any of it changes. What moves by the second is not in it: the live lines are written in place, the warnings read on being asked.</summary>
        string Key(JsonValue p)
        {
            var k = new System.Text.StringBuilder(partsShown ? "+" : "-");
            foreach (var key in p.Keys) if (key != "warnings" && key != "live" && key != "part") k.Append(p[key].Stringify());
            return k.ToString();
        }

        Transform Page(string kind, string title, string note, float wide)
        {
            hud.CloseAll();
            menu = null; pageKind = kind; pageKey = null; daoBar = null; live.Clear();
            if (kind != wanted) wanted = "";
            opening = 0f;
            return page = hud.OpenMenu(title, note, wide);
        }

        /// <summary>The panel, as the website lays it out: what it asks, what you would get, the storm, the pills, the press, and what failing costs.</summary>
        void Breakthrough(JsonValue d, string focus)
        {
            var p = Page("breakthrough", "Breakthrough to " + S(d, "to") + "   " + S(d, "chance"), S(d, "about"), 1100);
            foreach (var n in d["needs"].Items) hud.Line(p, (B(n, "met") ? "Met: " : "Still needed: ") + S(n, "text"));
            Some(p, S(d, "later"));
            if (B(d, "wantsDao")) hud.Button(p, "Contemplate a Dao", () => Want("dao")).name = "dao";
            Some(p, S(d, "grade"));
            var storm = d["storm"];
            if (storm != null && storm.IsObject)
            {
                hud.Line(p, S(storm, "bolts") + ". Coming through it: " + Lower(S(storm, "odds")) + ".");
                Some(p, (S(storm, "advice") + " " + S(storm, "spends")).Trim());
            }
            Some(p, S(d, "mind"));
            foreach (var x in d["pills"].Items)
            {
                var id = S(x, "id");
                var b = hud.Button(p, (B(x, "in") ? "Taking " : "Take ") + S(x, "name") + "   " + S(x, "bonus") + "   (you hold " + S(x, "have") + ")", () => engine.Pick(id));
                b.name = id;
                Hud.Chosen(b, B(x, "in"));
            }
            var go = hud.Button(p, B(d, "ready") ? "Attempt it   " + S(d, "chance") : "Not yet", Attempt);
            go.name = "go"; go.interactable = B(d, "ready");
            Some(p, S(d, "fails"));
            if (storm != null && storm.IsObject) Some(p, S(storm, "costs"));
            var parts = hud.Button(p, partsShown ? "Hide where the " + S(d, "chance") + " comes from" : "Where the " + S(d, "chance") + " comes from", () => { partsShown = !partsShown; });
            parts.name = "parts";
            if (partsShown) hud.Line(p, string.Join("\n", d["parts"].Items.Select(x => S(x, "value") + "   " + S(x, "text"))) + (S(d, "held").Length > 0 ? "\n" + S(d, "held") : ""));
            hud.Button(p, "Back", () => Open(null)).name = "back";
            Focus(p, focus, "dao", "parts"); // not the try itself: two quick presses must not stake their qi
        }

        /// <summary>Open a page the engine tells (engine.ts, panel).</summary>
        void Want(string which) { partsShown = false; wanted = which; }

        /// <summary>The page of a place they stand at (Acts.cs), from the world: shown as soon as the engine has told it.</summary>
        public void OpenPage(string which, string place = "") { if (hud.MenuOpen) return; opening = Time.unscaledTime + 3f; bank = which.StartsWith("craft|fish_", StringComparison.Ordinal) ? place : ""; Want(which); }
        string bank = "";

        /// <summary>The engine knows a bank by its kind of water, which bears one name in every land. Where one stands has its own, and that heads the page; a bait after it stays.</summary>
        internal static string Heading(string told, string place)
        {
            if (string.IsNullOrEmpty(place)) return told; int bait = told.IndexOf(": ", StringComparison.Ordinal);
            return char.ToUpperInvariant(place[0]) + place.Substring(1) + (bait < 0 ? "" : told.Substring(bait));
        }

        void Draw(JsonValue d)
        {
            var on = UnityEngine.EventSystems.EventSystem.current != null ? UnityEngine.EventSystems.EventSystem.current.currentSelectedGameObject : null;
            string focus = page != null && pageKind == wanted && on != null ? on.name : null;
            if (wanted == "breakthrough") Breakthrough(d, focus);
            else if (wanted.StartsWith("craft|")) { if (d["recipes"] != null && d["recipes"].IsArray) Recipes(d, focus); else Recipe(d, focus); }
            else if (wanted.StartsWith("dao:")) OneDao(d, focus);
            else Daos(d, focus);
            pageKey = Key(d);
        }

        /// <summary>The lines that move by the second, written where they stand: a page built again under the hand would lose its press.</summary>
        void Live(JsonValue d)
        {
            var l = d["live"];
            if (l == null) return;
            foreach (var x in live) Say(x.Value, S(l, x.Key));
            if (daoBar != null) Hud.Fill(daoBar, N(d, "part"));
        }

        // ------------------------------------------------------------ the Dao

        /// <summary>A Dao filled while they were at something else: said once, for each.</summary>
        void DaoReady(JsonValue w)
        {
            var now = string.Join("\n", w["ready"].Items.Select(x => x.AsString()));
            if (daoReady != null && now != daoReady && page == null)
            {
                var had = daoReady.Split('\n');
                var fresh = now.Split('\n').FirstOrDefault(x => x.Length > 0 && !had.Contains(x));
                if (fresh != null) hud.Toast("The " + fresh + " is ready to break through: " + hud.controls.Label(hud.controls.IdleMenu) + ", then Contemplate a Dao.", 8f);
            }
            daoReady = now;
        }

        /// <summary>The Daos of one kind, four to a line, each with its level.</summary>
        void Daos(JsonValue d, string focus)
        {
            var p = Page(wanted, "Dao Comprehension", S(d, "asks"), 1300);
            live["rate"] = hud.Line(p, "");
            var kinds = hud.Row(p);
            foreach (var k in d["kinds"].Items)
            {
                var id = S(k, "id");
                var b = hud.Button(kinds, S(k, "name") + (B(k, "open") ? "" : " (sealed)"), () => Want("dao/" + id));
                b.name = id; Hud.Chosen(b, B(k, "on"));
            }
            hud.Line(p, S(d, "about"));
            Some(p, S(d, "sealed"));
            var all = d["daos"].Items;
            Transform row = null;
            for (int i = 0; i < all.Count; i++)
            {
                if (i % 4 == 0) row = hud.Row(p);
                var id = S(all[i], "id");
                var b = hud.Button(row, S(d["live"], id), () => Want("dao:" + id));
                b.name = id; Hud.Chosen(b, B(all[i], "on"));
                live[id] = b.GetComponentInChildren<Text>();
                hud.Under(b, S(all[i], "gift"));
            }
            // A short last line keeps the columns of the ones above.
            for (int i = all.Count; i % 4 != 0; i++) new GameObject("Empty", typeof(RectTransform), typeof(LayoutElement)).transform.SetParent(row, false);
            hud.Button(p, "Back", () => Open(null)).name = "back";
            var at = d["kinds"].Items.FirstOrDefault(k => B(k, "on"));
            Focus(p, focus, S(at, "id"));
        }

        void OneDao(JsonValue d, string focus)
        {
            var id = S(d, "id");
            var p = Page(wanted, S(d, "name"), S(d, "about"), 1000);
            hud.Line(p, S(d, "level"));
            live["now"] = hud.Line(p, "");
            daoBar = hud.Bar(p, N(d, "part"));
            live["has"] = hud.Line(p, "");
            hud.Line(p, S(d, "gives"));
            hud.Line(p, S(d, "fed"));
            Some(p, S(d, "locked"));
            Some(p, S(d, "barrier"));
            live["why"] = hud.Line(p, "");
            var t = d["through"];
            if (t != null && t.IsObject)
            {
                foreach (var x in t["pills"].Items)
                {
                    var item = S(x, "id");
                    var b = hud.Button(p, (B(x, "in") ? "Using " : "Use ") + S(x, "name") + "   " + S(x, "bonus") + "   (you hold " + S(x, "have") + ")", () => engine.PickFor(id, item));
                    b.name = item;
                    Hud.Chosen(b, B(x, "in"));
                }
                var go = hud.Button(p, S(t, "to") + "   " + S(t, "chance"), () => { if (trying) return; trying = true; engine.BreakDao(id); });
                go.name = "go"; go.interactable = B(t, "ready");
                Some(p, string.Join("     ", t["parts"].Items.Select(x => S(x, "text") + " " + S(x, "value"))));
                Some(p, S(t, "fails"));
            }
            else
            {
                var sit = hud.Button(p, B(d, "contemplating") ? "Contemplating" : "Contemplate it", () => engine.Contemplate(id));
                sit.name = "sit"; sit.interactable = B(d, "can") || B(d, "contemplating");
                Hud.Chosen(sit, B(d, "contemplating"));
            }
            hud.Button(p, "Every Dao", () => Want("dao/" + S(d, "kind"))).name = "back";
            hud.Button(p, "Back to the world", () => hud.CloseAll());
            // Not the try itself: two quick presses must not stake a quarter of the level.
            Focus(p, focus, "sit", "back");
        }

        // ------------------------------------------------------------ a furnace, a forge, a stove, a bank

        /// <summary>What can be made or cast here: one kind at a time, two to a line, each with what it lacks.</summary>
        void Recipes(JsonValue d, string focus)
        {
            var p = Page(wanted, Heading(S(d, "title"), bank), null, 1300);
            live["level"] = hud.Line(p, ""); daoBar = hud.Bar(p, N(d, "part"));
            live["now"] = hud.Line(p, "");
            Transform row = null; string on = null; var kinds = d["kinds"].Items;
            for (int i = 0; i < kinds.Count; i++)
            {
                if (i % 5 == 0) row = hud.Row(p);
                var id = S(kinds[i], "id"); var b = hud.Button(row, S(kinds[i], "name"), () => Want(id));
                b.name = id; Hud.Chosen(b, B(kinds[i], "on")); if (B(kinds[i], "on")) on = id;
                b.GetComponentInChildren<Text>().fontSize = 19;
            }
            for (int i = kinds.Count; i % 5 != 0; i++) Gap(row);
            Some(p, S(d, "empty"));
            var all = d["recipes"].Items;
            for (int i = 0; i < all.Count; i++)
            {
                if (i % 2 == 0) row = hud.Row(p);
                var to = S(all[i], "to"); var id = S(all[i], "id");
                var b = hud.Button(row, S(all[i], "name"), () => Want(to));
                b.name = id; Hud.Chosen(b, B(all[i], "on"));
                live[id] = hud.Under(b, "");
            }
            if (all.Count % 2 != 0) Gap(row);
            if (S(d, "page").Length > 0)
            {
                string before = S(d, "before"), after = S(d, "after"); row = hud.Row(p);
                var b = hud.Button(row, "Nearer", () => Want(before)); b.name = "before"; b.interactable = before.Length > 0;
                b = hud.Button(row, S(d, "page"), () => { }); b.interactable = false;
                b = hud.Button(row, "Further on", () => Want(after)); b.name = "after"; b.interactable = after.Length > 0;
            }
            hud.Button(p, "Back to the world", () => hud.CloseAll()).name = "back";
            Focus(p, focus, on);
        }

        static void Gap(Transform row) { new GameObject("Empty", typeof(RectTransform), typeof(LayoutElement)).transform.SetParent(row, false); }

        /// <summary>One recipe: what it takes and gives, the fire, the start, and what of it is in the ring to be used.</summary>
        void Recipe(JsonValue d, string focus)
        {
            var p = Page(wanted, Heading(S(d, "title"), bank), S(d, "about"), 1000);
            live["now"] = hud.Line(p, "");
            hud.Line(p, (S(d, "makes") + " " + S(d, "grades")).Trim());
            foreach (var n in d["needs"].Items) live[S(n, "key")] = hud.Line(p, "");
            Some(p, S(d, "risk"));
            var fires = d["fires"].Items; Transform row = null;
            foreach (var f in fires)
            {
                row = row ?? hud.Row(p); var id = S(f, "id");
                var b = hud.Button(row, S(f, "name"), () => engine.Heat(id)); b.name = id; Hud.Chosen(b, B(f, "on"));
            }
            var recipe = wanted.Substring(wanted.LastIndexOf('|') + 1);
            bool work = S(d, "start").Length > 0; // a reading, a mansion, an egg or a beast has only its own buttons
            if (work)
            {
                var go = hud.Button(p, S(d, "start"), () => { hud.CloseAll(); Acts.Choose(recipe); });
                go.name = "go"; go.interactable = B(d, "can") && !B(d, "on"); Hud.Chosen(go, B(d, "on"));
            }
            Some(p, S(d, "why"));
            foreach (var u in d["use"].Items)
            {
                var id = S(u, "id"); string verb = S(u, "verb"); var b = hud.Button(p, "", () => { engine.Use(id); SoundBook.Play(verb == "Eat" ? "act.eat" : verb == "Take" ? "act.drink" : "act.puton"); }); b.name = id; b.interactable = B(u, "can");
                live["use" + id] = b.GetComponentInChildren<Text>();
                if (S(u, "text").Length > 0) hud.Aside(p, S(u, "text"));
            }
            live["level"] = hud.Line(p, ""); daoBar = hud.Bar(p, N(d, "part"));
            hud.Button(p, work ? "Every recipe" : "Back to the list", () => Want(S(d, "back"))).name = "back";
            hud.Button(p, "Back to the world", () => hud.CloseAll()).name = "world";
            Focus(p, focus, "go", d["use"].Items.Count > 0 ? S(d["use"].Items[0], "id") : "back", "back");
        }

        void Some(Transform p, string s) { if (s.Length > 0) hud.Line(p, s); }

        /// <summary>The first of these that can be pressed: where the hand was, or where the page begins if that is gone.</summary>
        static void Focus(Transform p, params string[] names)
        {
            var all = p.GetComponentsInChildren<Button>();
            foreach (var name in names) foreach (var b in all) if (b.name == name && b.interactable) { b.Select(); return; }
        }

        /// <summary>Straight to it when all is ready; otherwise what is not, and what going anyway costs.</summary>
        void Attempt()
        {
            var d = engine.Panel;
            if (d == null || trying) return;
            var not = d["warnings"].Items;
            if (not.Count == 0) { Go(); return; }
            var p = Page("before", "Before you go", "Not everything is ready. You can wait, or go as you are.", 1000);
            foreach (var w in not) hud.Line(p, S(w, "text") + "\nGoing anyway: " + S(w, "cost") + ".");
            hud.Button(p, "Wait", () => Want("breakthrough"));
            hud.Button(p, "Attempt it anyway   " + S(d, "chance"), Go);
        }

        void Go()
        {
            if (trying) return; // one press, one attempt
            trying = true;
            engine.BreakThrough();
        }

        void Came(JsonValue o)
        {
            bool through = B(o, "success");
            var p = Page(through ? "through" : "failed", S(o, "title"), "The chance was " + S(o, "chance") + ".", 1000);
            Some(p, S(o, "storm"));
            foreach (var l in o["story"].Items) hud.Line(p, Plain(l.AsString()));
            Some(p, S(o, "lesson"));
            foreach (var c in o["changes"].Items) hud.Line(p, S(c, "text") + ": " + S(c, "from") + " to " + S(c, "to"));
            var id = S(o, "dao");
            if (id.Length > 0) hud.Button(p, "Back to the " + S(o, "name"), () => Want("dao:" + id));
            hud.Button(p, "Go on", () => hud.CloseAll());
        }

        // ------------------------------------------------------------ while you were away

        void Away(JsonValue a)
        {
            menu = null; page = null;
            var counted = S(a, "counted");
            var p = hud.OpenMenu("While you were away", S(a, "time") + " passed" + (counted.Length > 0 ? ", of which " + counted + " counted" : "") + ".", 900);
            foreach (var line in a["story"].Items) hud.Line(p, Plain(line.AsString()));
            var got = a["got"].Items;
            if (got.Count > 0) hud.Line(p, "Into your ring: " + string.Join(", ", got.Take(8).Select(x => x.AsString())) + (got.Count > 8 ? ", and " + (got.Count - 8) + " more kinds" : "") + ".");
            hud.Button(p, "Go on", () => { engine.DismissAway(); hud.Close(); });
        }

        // ------------------------------------------------------------ a new cultivator

        void Creation()
        {
            var b = engine.Birth;
            if (b == null) return;
            if (step < 0) { hud.mustAnswer = true; Show(0); return; }
            // A fresh test of the root: the manuals that suit it change too, so the one picked is let go.
            if (!ReferenceEquals(b, birthShown) && step == 1) { manual = null; Show(1); return; }
            if (refused != null) { hud.Toast("Still to choose: " + refused + ".", 6f); refused = null; }
        }

        public void Show(int to)
        {
            step = to;
            menu = null; page = null;
            var b = birthShown = engine.Birth;
            hud.CloseAll();
            switch (to)
            {
                case 0: Who(b); break;
                case 1: Gift(b); break;
                case 2: Manual(b); break;
                case 3: Path(b); break;
                default: LastLook(b); break;
            }
        }

        void Who(JsonValue b)
        {
            var p = hud.OpenMenu("Who are you?  1 of 5", "An old wanderer presses a cold hand to your brow.", 1000);
            hud.Field(p, "Your name, cultivator", name, (int)N(b, "nameMax"), v => name = v);
            Group(hud.Row(p), new[] { "male", "female" }, new[] { "A man", "A woman" }, () => gender, v => gender = v);
            hud.Line(p, "Born as:");
            var races = b["races"].Items;
            Text about = null;
            Action tell = () => { var r = One(b, "races", race); about.text = S(r, "strength") + "\nCost: " + S(r, "cost"); };
            Group(hud.Row(p), races.Select(r => S(r, "id")).ToArray(), races.Select(r => S(r, "name")).ToArray(), () => race, v => { race = v; tell(); });
            about = hud.Line(p, "");
            tell();
            hud.Button(p, "Next: heaven's gift", () =>
            {
                if (name.Trim().Length == 0) hud.Toast("Give your cultivator a name.", 4f);
                else if (gender == null) hud.Toast("Choose a man or a woman.", 4f);
                else Show(1);
            });
        }

        void Gift(JsonValue b)
        {
            var p = hud.OpenMenu("Heaven's gift  2 of 5", "“Let us see what the heavens gave you…”", 1000);
            hud.Line(p, S(b, "words"));
            hud.Line(p, S(b, "summary"));
            hud.Line(p, "Root: " + S(b, "root") + "\nBody: " + S(b, "body") + "\nLuck: " + S(b, "luck"));
            int left = (int)N(b, "tests");
            hud.Button(p, "Next: your manual", () => Show(2));
            var again = hud.Button(p, left > 0 ? "Test the root again (" + left + " left)" : "Heaven will not be asked again", () => engine.TestAgain(keepBirth));
            again.interactable = left > 0;
            hud.Button(p, "Back", () => Show(0));
        }

        void Manual(JsonValue b)
        {
            var p = hud.OpenMenu("The wanderer's gift  3 of 5", "Choose a cultivation manual. One that matches your root flows far more easily, and you can learn others later.", 1100);
            foreach (var m in b["manuals"].Items)
            {
                var id = S(m, "id");
                Hud.Chosen(hud.Button(p, S(m, "name") + "   " + S(m, "fit") + (B(m, "best") ? "   (recommended)" : ""), () => { manual = id; Show(3); }), manual == id);
                hud.Line(p, S(m, "about"));
            }
            hud.Button(p, "Back", () => Show(1));
        }

        void Path(JsonValue b)
        {
            var p = hud.OpenMenu("How you fight  4 of 5", "The weapon you will spend this life on. Only a new life chooses again.", 1200);
            var paths = b["paths"].Items;
            Transform row = null;
            for (int i = 0; i < paths.Count; i++)
            {
                if (i % 2 == 0) row = hud.Row(p);
                var id = S(paths[i], "id");
                var button = hud.Button(row, S(paths[i], "name") + " (" + S(paths[i], "english") + ")", () => { path = id; Show(4); });
                if (i == 0) button.Select();
                Hud.Chosen(button, path == id);
            }
            hud.Button(p, "Back", () => Show(2));
        }

        void LastLook(JsonValue b)
        {
            var p = hud.OpenMenu("A last look  5 of 5", name.Trim(), 1000);
            var m = One(b, "manuals", manual); var w = One(b, "paths", path);
            hud.Line(p, (gender == "female" ? "A woman, born " : "A man, born ") + S(One(b, "races", race), "name") + ".");
            hud.Line(p, S(b, "summary") + "\n" + S(b, "root"));
            hud.Line(p, S(m, "name") + ", " + S(m, "fit") + ".");
            hud.Line(p, S(w, "name") + " (" + S(w, "english") + "): " + S(w, "about"));
            hud.Button(p, "Begin cultivating", Begin);
            hud.Button(p, "Back", () => Show(3));
        }

        static JsonValue One(JsonValue b, string list, string id) { return b[list].Items.First(x => S(x, "id") == id); }

        void Begin()
        {
            var o = JsonValue.NewObject();
            o["name"] = JsonValue.Of(name); o["gender"] = JsonValue.Of(gender); o["race"] = JsonValue.Of(race);
            o["manual"] = JsonValue.Of(manual); o["path"] = JsonValue.Of(path);
            // The first thing they do is the first thing the game asks: three cycles of qi.
            engine.Create(o.Stringify(), missing => { if (missing.Length > 0) refused = missing; else engine.Cultivate(); });
        }

        void Group(Transform row, string[] ids, string[] names, Func<string> get, Action<string> set)
        {
            var all = new Button[ids.Length];
            for (int i = 0; i < ids.Length; i++)
            {
                var id = ids[i];
                all[i] = hud.Button(row, names[i], () => { set(id); for (int j = 0; j < all.Length; j++) Hud.Chosen(all[j], ids[j] == get()); });
                Hud.Chosen(all[i], id == get());
            }
        }

        /// <summary>The choices a check makes: the manual that suits best, the straight sword.</summary>
        public void ChooseForTest(string who, string g) { name = who; gender = g; manual = S(engine.Birth["manuals"].Items[0], "id"); path = "jian"; }

        public void BeginForTest() { Begin(); }
    }
}
