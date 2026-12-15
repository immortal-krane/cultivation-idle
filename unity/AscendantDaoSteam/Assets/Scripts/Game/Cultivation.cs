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
        readonly Action born;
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

        public Cultivation(Hud hud, EngineHost engine, Action<string> keepBirth, Action born)
        {
            this.hud = hud; this.engine = engine; this.keepBirth = keepBirth; this.born = born;
        }

        static string S(JsonValue v, string key) { return v?[key]?.AsString() ?? ""; }
        static bool B(JsonValue v, string key) { var x = v?[key]; return x != null && x.Kind == JsonKind.Bool && x.Bool; }
        static float N(JsonValue v, string key) { return (float)(v?[key]?.AsNumber() ?? 0); }

        public string Gender { get { return gender; } }

        /// <summary>The menu that is open, for the checks.</summary>
        public string Showing { get { return !hud.MenuOpen ? "nothing" : step >= 0 ? "creation " + (step + 1) : menu != null ? "cultivation" : "away"; } }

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
            Tell(v);
            if (hud.controls.IdleMenu.WasPressedThisFrame()) { if (!hud.MenuOpen) Open(null); else if (menu != null) hud.Close(); }
            if (menu != null) Refresh(v);
        }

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
            menu = hud.OpenMenu("Cultivation", note, 900);
            now = hud.Line(menu, "");
            qi = hud.Line(menu, "");
            qiBar = hud.Bar(menu, 0);
            next = hud.Line(menu, "");
            cultivate = hud.Button(menu, "Cultivate", () => engine.Cultivate());
            cultivateWhat = hud.Line(menu, "");
            gather = hud.Button(menu, "Gather Spirit Grass", () => engine.Gather());
            gatherWhat = hud.Line(menu, "");
            herb = hud.Line(menu, "");
            herbBar = hud.Bar(menu, 0);
            herbNext = hud.Line(menu, "");
            ring = hud.Line(menu, "");
            hud.Button(menu, "Back to the world", () => hud.Close());
            Refresh(engine.View);
        }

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
            var steady = q["steady"]?.AsNumber();
            Say(qi, S(q, "text") + (steady != null ? ", base " + steady.Value.ToString("0") + "% steady" : ""));
            Hud.Fill(qiBar, N(q, "part"));
            Say(next, S(q, "next"));
            Hud.Chosen(cultivate, B(v, "cultivating"));
            Say(cultivateWhat, S(v["cultivate"], "gives"));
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
            return B(v, "cultivating") ? "cultivating" : B(v, "gathering") ? "gathering Spirit Grass" : S(v, "doing") == "Idle" ? "resting" : Lower(S(v, "doing"));
        }

        /// <summary>The card's line about the work: what they are at, and what comes next.</summary>
        public string CardLine()
        {
            if (engine.State == EngineState.CatchingUp) return "Your time away: " + Mathf.FloorToInt(engine.CaughtUp * 100) + "%";
            var v = engine.View;
            if (engine.State != EngineState.Ready || v == null) return "";
            var d = Doing(v);
            var what = B(v, "gathering") ? S(v["herbs"], "next") : S(v["qi"], "next");
            if (!B(v["herbs"], "open") && B(v, "cultivating")) what = "Cycle " + Mathf.Min(3, (int)N(v, "cycles") + 1) + " of 3";
            return char.ToUpperInvariant(d[0]) + d.Substring(1) + (what.Length > 0 ? "\n" + what : "");
        }

        // ------------------------------------------------------------ while you were away

        void Away(JsonValue a)
        {
            menu = null;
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
            menu = null;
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
