// The website's own engine, running inside the Steam client (docs/STEAM-UNITY-PLAN.md, "Phase 2B").
//
// StreamingAssets/engine/engine.js is src/steam/engine.ts and everything behind it, packed by
// scripts/build-steam-engine.mjs. It runs in V8 (ClearScript) on a thread of its own: a night away takes
// seconds to catch up, and the picture must not stop for it. The main thread only ever reads the last
// view and leaves requests; nothing here knows a rule of the game.
using System;
using System.Collections.Concurrent;
using System.Collections.Generic;
using System.IO;
using System.Threading;
using AscendantDao.Crossplay;
using Microsoft.ClearScript;
using Microsoft.ClearScript.V8;
using UnityEngine;

namespace AscendantDao.Game
{
    /// <summary>Unborn: a save between two lives was opened. Nobody lives in it, so there is no view, nothing goes on and nothing is asked.</summary>
    public enum EngineState { Starting, CatchingUp, Birth, Ready, Failed, Unborn }

    public sealed class EngineHost : IDisposable
    {
        public volatile bool still; // a check holds the world's time (FaultTour): nothing mends or comes back meanwhile
        const int TickMs = 100, ViewMs = 250, SliceMs = 40; // as the website's session: ten ticks a second

        public static string ScriptPath { get { return Path.Combine(Application.streamingAssetsPath, "engine", "engine.js"); } }

        volatile EngineState state;
        volatile JsonValue view, birth;
        volatile string failure;
        volatile bool stop, wantsSave;
        volatile string wanted = "";
        volatile JsonValue panel, outcome, place;
        sealed class Weathered { public string land; public JsonValue told; }
        volatile Weathered sky; // which land it is said of goes with it: after a jump the last answer is still the old land's
        volatile string[] by; volatile string word; volatile bool places; int begun, done;
        volatile string land = ""; volatile float hour = 12f;
        float caughtUp;
        readonly ConcurrentQueue<Action> asked = new ConcurrentQueue<Action>();
        readonly AutoResetEvent wake = new AutoResetEvent(false);
        readonly Thread thread;
        V8ScriptEngine v8;
        ScriptObject api;

        public EngineState State { get { return state; } }
        /// <summary>How far the time away has been caught up, 0 to 1.</summary>
        public float CaughtUp { get { return Volatile.Read(ref caughtUp); } }
        /// <summary>What the player reads (src/steam/engine.ts, view). Null until there is a cultivator.</summary>
        public JsonValue View { get { return view; } }
        /// <summary>The creation screen's facts (birthView), while one is being made.</summary>
        public JsonValue Birth { get { return birth; } }
        /// <summary>The page asked for (engine.ts, panel), kept fresh while it is <see cref="Wanted"/>. Its "which" says which page it is: it may still be the last one.</summary>
        public JsonValue Panel { get { return panel; } }
        public string Wanted { get { return wanted; } set { if (wanted == value) return; wanted = value; if (value.Length > 0) Ask(() => { }); } }
        /// <summary>What came of a breakthrough just tried, once.</summary>
        public JsonValue TakeOutcome() { var o = outcome; if (o != null) outcome = null; return o; }
        public string Failure { get { return failure; } }
        /// <summary>The weather over a land (engine.ts, sky); null until it has been told of that one.</summary>
        public JsonValue SkyOver(string region) { var s = sky; return s != null && s.land == region ? s.told : null; }
        /// <summary>Which land to tell the weather of, and the walk's hour there. Another land is told of at once.</summary>
        public void Under(string region, float at) { bool other = land != region; hour = at; land = region; if (other) Ask(() => { }); }

        // ---- What is done at a place of the world (places.ts, Acts.cs).

        /// <summary>This engine knows the places. An engine packed before them does not, and the places stay quiet.</summary>
        public bool Places { get { return places; } }
        /// <summary>What can be done at the place they stand by (engine.ts, place). Its "id" says which: it may still be the last one.</summary>
        public JsonValue Place { get { return place; } }
        /// <summary>Which place to tell of, or nulls for none. Only a change costs anything.</summary>
        public void By(string id, string kind, string look)
        {
            var b = by; if (id == null ? b == null : b != null && b[0] == id) return;
            by = id == null ? null : new[] { id, kind, look }; if (id != null) Ask(() => { });
        }
        /// <summary>Work was asked for and has not been answered yet.</summary>
        public bool Waiting { get { return Volatile.Read(ref begun) != Volatile.Read(ref done); } }
        /// <summary>What the last work or leaving had to say, once.</summary>
        public string TakeWord() { var w = word; if (w != null) word = null; return w; }

        public void Work(string id, string kind, string look, string choice)
        {
            if (!places) return;
            Interlocked.Increment(ref begun);
            Ask(() => { var why = Text("work", id, kind, look, choice ?? ""); if (why.Length > 0) word = why; Beside(); Interlocked.Increment(ref done); });
        }
        public void Leave() { if (places) Ask(() => { var told = Text("leave"); if (told.Length > 0) word = told; Beside(); }); }
        public void Use(string item) { if (places) Ask(() => api.InvokeMethod("use", item)); }
        public void Heat(string mode) { if (places) Ask(() => api.InvokeMethod("heat", mode)); }
        void Beside() { var b = by; place = places && b != null ? JsonValue.Parse(Text("place", b[0], b[1], b[2])) : null; }

        // ---- The map (travel.ts, MapScreen.cs).

        volatile bool maps; volatile JsonValue landPage; volatile string travelled;
        /// <summary>This engine can tell of a land and take them there. One packed before the map cannot.</summary>
        public bool Maps { get { return maps; } }
        /// <summary>What was last told of a land (engine.ts, region). Its "id" says which: it may still be the one before.</summary>
        public JsonValue LandPage { get { return landPage; } }
        public void AskLand(string id) { if (maps) Ask(() => { var s = Tried(() => Text("region", id)); landPage = !string.IsNullOrEmpty(s) ? JsonValue.Parse(s) : null; }); }
        volatile bool words; volatile JsonValue mapWords;
        /// <summary>What every place on the map offers them (engine.ts, mapWords), or null: not come yet, or an engine packed before it was written.</summary>
        public JsonValue MapWords { get { return mapWords; } }
        public void AskMapWords() { if (words) Ask(() => { var s = Tried(() => Text("mapWords")); if (!string.IsNullOrEmpty(s)) mapWords = JsonValue.Parse(s); }); }
        /// <summary>Go there, by the road or by the array. What came of it is left for <see cref="TakeTravelled"/>.</summary>
        public void Travel(string id, bool road) { travelled = null; if (maps) Ask(() => { var why = Text(road ? "road" : "array", id); view = JsonValue.Parse(Text("view")); travelled = why; }); }
        /// <summary>Why they could not go, empty when they did; null until it is known. Once.</summary>
        public string TakeTravelled() { var t = travelled; if (t != null) travelled = null; return t; }

        // ---- Hunting by hand (hunts.ts, Hunts.cs). What comes back is given to the main thread, in order, by Answer.

        volatile bool hunts; readonly ConcurrentQueue<Action> answers = new ConcurrentQueue<Action>();
        /// <summary>This engine can be hunted with. One packed before the hunts cannot, and the grounds stay empty.</summary>
        public bool Hunts { get { return hunts; } }
        /// <summary>Hands out what the engine has answered since last time. Main thread.</summary>
        public void Answer() { Action a; while (answers.TryDequeue(out a)) a(); }
        void AskThen(Func<string> ask, Action<JsonValue> then) { if (hunts) Ask(() => { var s = Tried(ask); if (s == null) return; var v = s.Length > 0 ? JsonValue.Parse(s) : null; answers.Enqueue(() => then(v)); }); }

        // ---- What goes wrong in one page is that page's matter: it is written down, said in plain words, and the clock goes on.

        readonly HashSet<string> wrongs = new HashSet<string>();
        /// <summary>What the engine answers, or null when its own code threw on it. The log has each such fault once, whole: it is a fault to mend, and the press may be half done. An engine that is itself broken ends as before.</summary>
        string Tried(Func<string> ask)
        {
            try { return ask(); }
            catch (ScriptEngineException e) { if (e.IsFatal) throw; if (wrongs.Add(e.Message)) Debug.LogError("[Engine] an answer went wrong, and the rest goes on: " + e.ErrorDetails); return null; }
        }
        static JsonValue Sorry() { return JsonValue.Parse("{\"error\":true,\"toast\":\"That could not be done just now.\"}"); }
        public void Ground(string id, Action<JsonValue> then) { AskThen(() => Text("ground", id), then); }
        public void LeaveGround() { if (hunts) Ask(() => api.InvokeMethod("ungrounded")); }
        public void StrikeFoe(string uid, string monster, bool burst, Action<JsonValue> then) { AskThen(() => Text("strike", uid, monster, burst), then); }
        public void Cast(int slot, string uid, string monster, Action<JsonValue> then) { AskThen(() => Text("cast", slot, uid, monster), then); }
        public void Struck(string uid, string monster, Action<JsonValue> then) { AskThen(() => Text("struck", uid, monster), then); }
        volatile bool habits;
        /// <summary>So many more seconds of a terror's fight: what its habit does now (src/steam/terror.ts). An engine packed before it says nothing.</summary>
        public void Habit(string uid, string monster, float sec, Action<JsonValue> then) { if (habits) AskThen(() => Text("habit", uid, monster, (double)sec), then); }
        public void Calm(string uid) { if (hunts) Ask(() => api.InvokeMethod("calm", uid)); }

        // ---- The people, landmarks and secrets of a land (folk.ts, Folk.cs). Answered on the main thread by Answer, as the hunts are.

        volatile bool folk;
        /// <summary>This engine knows them. One packed before cannot, and the world stays as quiet as it was.</summary>
        public bool Folk { get { return folk; } }
        /// <summary>`pressed`: somebody waits for the answer, so a fault is answered as well. What is only asked now and then is asked again anyway.</summary>
        void FolkThen(Func<string> ask, Action<JsonValue> then, bool pressed = false) { if (folk) Ask(() => { var s = Tried(ask); if (s == null && !pressed) return; var v = s == null ? Sorry() : s.Length > 0 ? JsonValue.Parse(s) : null; answers.Enqueue(() => then(v)); }); }
        public void FolkIn(string land, Action<JsonValue> then) { FolkThen(() => Text("folk", land), then); }
        public void Beside(string kind, string id, Action<JsonValue> then) { FolkThen(() => Text("beside", kind, id), then); }
        public void Reach(string kind, string id, Action<JsonValue> then) { FolkThen(() => Text("reach", kind, id), then); }
        public void Speak(string kind, string id, Action<JsonValue> then) { FolkThen(() => Text("speak", kind, id), then, true); }
        public void Reply(string kind, string id, string button, Action<JsonValue> then) { FolkThen(() => Text("answer", kind, id, button), then, true); }

        volatile bool hands;
        /// <summary>This engine knows of schools and of what is in hand out in the world (doorSchool.ts, doorTask.ts). One packed before does not.</summary>
        public bool Hands { get { return hands; } }
        /// <summary>What they have in hand now: what is asked, which marks are open, what is carried and the seconds left; null for nothing.</summary>
        public void InHand(Action<JsonValue> then) { if (hands) FolkThen(() => Text("inHand"), then); }
        volatile bool spots;
        /// <summary>The new places of a land as they are at this hour of today: who is there, what shows, what has changed (doorSpot.ts). An engine packed before knows of none.</summary>
        public void Spots(string land, float at, Action<JsonValue> then) { if (spots) FolkThen(() => Text("changed", land, (double)at), then); }

        // ---- The player's home (abode.ts, AbodeHome.cs). Answered on the main thread by Answer.

        volatile bool homes;
        /// <summary>This engine knows the cave abode's rooms. One packed before does not, and nobody is offered the way home.</summary>
        public bool Homes { get { return homes; } }
        public void Home(string room, Action<JsonValue> then) { HomeThen(() => Text("home", room), then); }
        /// <summary>Move, turn, set down or put away a piece. Without `commit`: only whether it may be.</summary>
        public void Arrange(string what, bool commit, Action<JsonValue> then) { HomeThen(() => Text("arrange", what, commit), then); }
        void HomeThen(Func<string> ask, Action<JsonValue> then) { if (homes) Ask(() => { var s = ask(); var v = s.Length > 0 ? JsonValue.Parse(s) : null; answers.Enqueue(() => then(v)); }); }

        /// <summary>Where V8's own library lies: beside the plugins in the editor, in the data folder once built. Main thread.</summary>
        public static void FindV8()
        {
            HostSettings.AuxiliarySearchPath = Application.isEditor
                ? Path.Combine(Application.dataPath, "Plugins", "ClearScript", "x86_64")
                : Path.Combine(Application.dataPath, "Plugins", "x86_64");
        }

        /// <param name="data">The save's data as text, or null to make a new cultivator.</param>
        /// <param name="birthKept">The creation roll kept from last time, if any.</param>
        public EngineHost(string data, string birthKept)
        {
            FindV8();
            var script = ScriptPath;
            thread = new Thread(() => Run(script, data, birthKept)) { IsBackground = true, Name = "Cultivation engine", Priority = System.Threading.ThreadPriority.BelowNormal };
            thread.Start();
        }

        /// <summary>A V8 with the engine in it, for the checks and for the thread below.</summary>
        public static V8ScriptEngine Load(string path, out ScriptObject api)
        {
            var e = new V8ScriptEngine(V8ScriptEngineFlags.DisableGlobalMembers);
            try
            {
                string day = WallDay(); if (day != null) e.Execute("wallday.js", day);
                e.Execute("engine.js", File.ReadAllText(path));
                api = (ScriptObject)e.Evaluate("AscendantEngine");
                return e;
            }
            catch { e.Dispose(); throw; }
        }

        /// <summary>-places (or -savecheck) with -wallday 2027-02-06, for the checks only: the engine's own clock stands at noon of that day, so that a festival of the real calendar can be played. The PC's clock is not touched.
        /// Never without -account: a save that has seen that day has it as its last moment.</summary>
        static string WallDay()
        {
            string day = Route.Arg("-wallday"); DateTime at; if (day == null || Route.Arg("-account") == null || Array.IndexOf(Environment.GetCommandLineArgs(), "-places") < 0 && Route.Arg("-savecheck") == null) return null;
            if (!DateTime.TryParseExact(day, "yyyy-MM-dd", System.Globalization.CultureInfo.InvariantCulture, System.Globalization.DateTimeStyles.None, out at)) { Debug.LogError("[Engine] -wallday wants a day like 2027-02-06"); return null; }
            return "(function(){var R=Date,on=new R(" + at.Year + "," + (at.Month - 1) + "," + at.Day + ",12).getTime()-R.now();globalThis.Date=class extends R{constructor(){if(arguments.length)super(...arguments);else super(R.now()+on);}static now(){return R.now()+on;}};})();";
        }

        string Text(string call, params object[] args) { if (fallNext && (call == "speak" || call == "answer")) return Fallen(call, args); return api.InvokeMethod(call, args) as string ?? ""; }

        // ---- For checks only (LastLandsTour.PageFalls.cs): the next press on a page fails inside the engine.

        volatile bool fallNext; volatile string fell;
        internal void FallNext() { fell = null; fallNext = true; }
        /// <summary>Null until that press has run; then "stones before, stones after, how far the fault got": 0 never went off, 1 went off, 2 went off with stones put in.</summary>
        internal string Fell { get { return fell; } }
        double Stones() { return JsonValue.Parse(api.InvokeMethod("stateJson") as string)["spiritStones"].Number; }
        // Armed here, on the engine's own thread, round the one call: no tick or view can come between. It rides on JSON.stringify and not on Array.map, so that
        // it goes off after the press has done everything: the engine writes the state down first (seen here, and kept), then what came of the press (the only
        // thing with a toast, says and a page). There it puts stones into that state, takes itself away, and throws.
        const string Arm = "globalThis.__fell = 0; (function () { var state = null, has = Object.prototype.hasOwnProperty; Object.defineProperty(Object.prototype, 'toJSON', { configurable: true, writable: true, value: function () {"
            + " if (!state && has.call(this, 'spiritStones') && has.call(this, 'player')) state = this;"
            + " else if (has.call(this, 'toast') && has.call(this, 'says') && has.call(this, 'page')) { delete Object.prototype.toJSON; globalThis.__fell = 1; if (state) { state.spiritStones += 7777; globalThis.__fell = 2; } throw new Error('a check made this press fail'); }"
            + " return this; } }); })();";
        string Fallen(string call, object[] args)
        {
            fallNext = false; double had = Stones(); int got = 0; v8.Execute(Arm);
            try { return api.InvokeMethod(call, args) as string ?? ""; }
            finally { got = Convert.ToInt32(v8.Evaluate("globalThis.__fell")); v8.Execute("delete Object.prototype.toJSON;"); fell = string.Format(System.Globalization.CultureInfo.InvariantCulture, "{0} {1} {2}", had, Stones(), got); }
        }
        static double Num(object o) { return Convert.ToDouble(o); }

        void Run(string script, string data, string birthKept)
        {
            try
            {
                v8 = Load(script, out api);
                hands = !(api.GetProperty("inHand") is Undefined); spots = !(api.GetProperty("changed") is Undefined);
                folk = !(api.GetProperty("beside") is Undefined); if (!folk) Debug.LogWarning("[Engine] this engine does not know the folk: run H/folk/engine/applyfolkengine.py, then node unity/tools/sync-shared.mjs");
                hunts = !(api.GetProperty("struck") is Undefined); if (!hunts) Debug.LogWarning("[Engine] this engine does not know the hunts: run H/hunts/applyhuntsengine.py, then node unity/tools/sync-shared.mjs");
                habits = !(api.GetProperty("habit") is Undefined);
                homes = !(api.GetProperty("arrange") is Undefined); if (!homes) Debug.LogWarning("[Engine] this engine does not know the cave abode: run node unity/tools/sync-shared.mjs --fresh");
                maps = !(api.GetProperty("region") is Undefined); if (!maps) Debug.LogWarning("[Engine] this engine does not know the map: run H/map/applymapengine.py, then node unity/tools/sync-shared.mjs");
                words = !(api.GetProperty("mapWords") is Undefined); if (!words) Debug.LogWarning("[Engine] this engine does not know what the map's places offer: run node unity/tools/sync-shared.mjs");
                places = !(api.GetProperty("place") is Undefined);
                if (!places) Debug.LogWarning("[Engine] this engine does not know the places of the world: run H/acts/applyengine.py, then node unity/tools/sync-shared.mjs");
                if (data != null)
                {
                    if (Num(api.InvokeMethod("open", data)) > 0) state = EngineState.CatchingUp;
                    data = null;
                    double part;
                    while ((part = Num(api.InvokeMethod("catchUp", SliceMs))) < 1 && !stop) Volatile.Write(ref caughtUp, (float)part);
                    if (stop) return;
                    Volatile.Write(ref caughtUp, 1f);
                    var first = JsonValue.Parse(Text("view")); var made = first["created"];
                    if (made != null && made.Kind == JsonKind.Bool && !made.Bool) state = EngineState.Unborn; else { view = first; state = EngineState.Ready; }
                }
                else
                {
                    api.InvokeMethod("beginBirth", birthKept ?? "");
                    birth = JsonValue.Parse(Text("birthView"));
                    state = EngineState.Birth;
                }
                var clock = System.Diagnostics.Stopwatch.StartNew();
                long lastView = 0;
                while (!stop)
                {
                    Action a;
                    bool acted = false;
                    while (asked.TryDequeue(out a)) { if (state == EngineState.Unborn) continue; a(); acted = true; }
                    if (state == EngineState.Ready)
                    {
                        if (!still) api.InvokeMethod("tick");
                        if ((bool)api.InvokeMethod("takeWantsSave")) wantsSave = true;
                        if (acted || clock.ElapsedMilliseconds - lastView >= ViewMs) { view = JsonValue.Parse(Text("view")); Beside(); if (wanted.Length > 0) panel = Panelled(); string over = land; if (over.Length > 0) sky = new Weathered { land = over, told = JsonValue.Parse(Text("sky", over, (double)hour)) }; lastView = clock.ElapsedMilliseconds; }
                    }
                    Complain();
                    wake.WaitOne(TickMs);
                }
            }
            catch (Exception e)
            {
                var s = e as ScriptEngineException;
                failure = e.Message;
                state = EngineState.Failed;
                Debug.LogError("[Engine] " + (s != null ? s.ErrorDetails : e.ToString()));
                Action a;
                while (asked.TryDequeue(out a)) { } // a row asked for and never coming: Row gives up by itself
            }
            finally { if (v8 != null) v8.Dispose(); }
        }

        JsonValue Panelled() { var s = Tried(() => Text("panel", wanted)); return !string.IsNullOrEmpty(s) ? JsonValue.Parse(s) : null; }

        void Complain()
        {
            var said = Text("takeSaid");
            if (said.Length > 0) Debug.LogWarning("[Engine] " + said);
        }

        void Ask(Action a) { if (state == EngineState.Failed || state == EngineState.Unborn) return; asked.Enqueue(a); wake.Set(); }

        // ---- What the player presses.

        public void Cultivate() { Ask(() => api.InvokeMethod("cultivate")); }
        public void Gather() { Ask(() => api.InvokeMethod("gather")); }
        public void Pick(string pill) { Ask(() => api.InvokeMethod("pick", pill)); }
        /// <summary>Try the breakthrough. What came of it is left for <see cref="TakeOutcome"/>.</summary>
        public void BreakThrough() { Try(() => Text("breakThrough")); }
        public void Contemplate(string dao) { Ask(() => api.InvokeMethod("contemplate", dao)); }
        public void PickFor(string dao, string catalyst) { Ask(() => api.InvokeMethod("pickFor", dao, catalyst)); }
        public void BreakDao(string dao) { Try(() => Text("breakDao", dao)); }
        void Try(Func<string> attempt)
        {
            Ask(() =>
            {
                var told = attempt();
                view = JsonValue.Parse(Text("view")); // first, so what is shown with the outcome is after it
                if (told.Length > 0) outcome = JsonValue.Parse(told);
            });
        }
        public void DismissAway() { Ask(() => api.InvokeMethod("dismissAway")); }

        /// <summary>Test the root again; <paramref name="keep"/> is given the roll to keep on this PC.</summary>
        public void TestAgain(Action<string> keep)
        {
            Ask(() => { api.InvokeMethod("testAgain"); birth = JsonValue.Parse(Text("birthView")); keep(Text("birthKept")); });
        }

        public void KeepBirth(Action<string> keep) { Ask(() => keep(Text("birthKept"))); }

        /// <summary>Begin the life chosen. <paramref name="done"/> gets what is still missing, or "" (on the engine's thread).</summary>
        public void Create(string choices, Action<string> done)
        {
            Ask(() =>
            {
                var missing = Text("createCultivator", choices);
                if (missing.Length == 0) { view = JsonValue.Parse(Text("view")); state = EngineState.Ready; }
                done(missing);
            });
        }

        // ---- Saving.

        /// <summary>True once after the engine has asked for a save (a breakthrough, a change of work).</summary>
        public bool TakeWantsSave() { bool w = wantsSave; if (w) wantsSave = false; return w; }

        /// <summary>
        /// The whole save as the account keeps it, signed, with the client's own record put in. Waits for the
        /// engine's thread: call it from the writer's, never the main one.
        /// </summary>
        public string Row(string steam, int timeoutMs = 20000)
        {
            if (state != EngineState.Ready) throw new InvalidOperationException("the engine is not ready");
            string row = null; Exception wrong = null;
            var done = new ManualResetEvent(false);
            Ask(() => { try { row = Text("row", steam ?? ""); } catch (Exception e) { wrong = e; } done.Set(); });
            for (int waited = 0; !done.WaitOne(100); waited += 100)
                if (state == EngineState.Failed || waited >= timeoutMs) throw new InvalidOperationException(failure ?? "the engine did not answer");
            if (wrong != null) throw new InvalidOperationException(wrong.Message);
            if (row.Length == 0) throw new InvalidOperationException("the engine gave no save");
            return row;
        }

        public void Dispose() { stop = true; wake.Set(); thread.Join(2000); }
    }
}
