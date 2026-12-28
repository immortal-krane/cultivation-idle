// Whether the people of a street mind what happens round them, in the packaged game (Crowd.cs):
//
//   AscendantDao.exe -savecheck life -account <dir> -out <dir> [-shots]
//
// Six to ten minutes. savecheck-life.txt: PASS, FAIL, LOOK (a picture or a person has to judge) or TIME for each: heads turn for a drawn sword and
// nobody flees from it, a cut sends those with a door of their own home at a run, keepers and guards stay, nobody jumps or
// (at the end: the iron beaten at the forge, goods seen to and guards changing over, Crowd.Trades.cs; with -notrades the lines marked (trades) must FAIL)
// vanishes in front of you, runs close by you or comes out while it lasts, they come out again after it, and a downpour sends people home at a run too.
using System;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using UnityEngine;
using UnityEngine.InputSystem;
using UnityEngine.InputSystem.LowLevel;

namespace AscendantDao.Game
{
    public sealed class LifeTour : MonoBehaviour
    {
        SaveKeeper k; Walker w; Crowd crowd; string dir; bool shots, watching; readonly List<string> said = new List<string>();
        sealed class Seen { public Vector3 at, mark; public float markTime; public bool shown, clear; public float outSince; }
        readonly Dictionary<int, Seen> seen = new Dictionary<int, Seen>(); readonly HashSet<int> ran = new HashSet<int>(); readonly List<float> paces = new List<float>(), frames = new List<float>();
        int jumps, gone, passed, cameOut; bool cutting; string worst = "";

        void Say(bool good, string what) { said.Add((good ? "PASS " : "FAIL ") + what); }
        IEnumerator Until(Func<bool> so, float seconds) { float end = Time.realtimeSinceStartup + seconds; while (!so() && Time.realtimeSinceStartup < end) yield return null; }
        IEnumerator Shot(string what) { if (!shots) yield break; ScreenCapture.CaptureScreenshot(Path.Combine(dir, "life-" + what + ".png")); yield return null; }
        static float Flat(Vector3 a, Vector3 b) { a.y = b.y = 0f; return Vector3.Distance(a, b); }
        float Median() { frames.Sort(); return frames.Count == 0 ? 0f : frames[frames.Count / 2]; }
        float Slowest() { return frames.Count == 0 ? 0f : frames[frames.Count - 1]; }

        /// <summary>Every frame, after the crowd has moved: how fast those run who run, and whether anybody jumps or is gone from before your eyes.</summary>
        void LateUpdate()
        {
            if (!watching) return;
            frames.Add(Time.unscaledDeltaTime * 1000f); var eye = Camera.main;
            for (int i = 0; i < crowd.people.Length; i++)
            {
                var t = crowd.Shown(i); Seen s; bool known = seen.TryGetValue(i, out s);
                if (t == null)
                {
                    if (known && s.shown)
                    {
                        s.shown = false; var v = eye.WorldToViewportPoint(s.at + Vector3.up);
                        if (crowd.Doing(i) != "Home" && Flat(s.at, w.transform.position) < 40f && v.z > 0f && v.x > 0f && v.x < 1f && v.y > 0f && v.y < 1f) { gone++; worst = "person " + i + " at " + SaveCheck.At(s.at); }
                    }
                    continue;
                }
                var at = t.position;
                if (!known) seen[i] = s = new Seen();
                if (!s.shown) { s.shown = true; s.outSince = Time.time; s.clear = false; s.mark = at; s.markTime = Time.time; }
                else if (Flat(at, s.at) > 0.35f + 6f * Mathf.Min(Time.deltaTime, 0.1f)) { jumps++; worst = "person " + i + " by " + Flat(at, s.at).ToString("0.0") + " m at " + SaveCheck.At(at); }
                s.at = at;
                // While the cutting goes on: nobody comes running close by it, nobody sets out near it, and nobody goes on to work through it.
                float off = Flat(at, w.transform.position); if (off > 5f) s.clear = true;
                if (cutting && s.clear && off < 2.5f && crowd.Runs(i)) { passed++; s.clear = false; worst = "person " + i + " ran by at " + SaveCheck.At(at); }
                bool isOut = crowd.Doing(i) == "Out" && crowd.Shelters(i) && off < 8f; if (!isOut || !cutting) s.outSince = Time.time;
                else if (Time.time - s.outSince > 1f) { cameOut++; s.outSince = float.MaxValue; worst = "person " + i + " went out at " + SaveCheck.At(at); }
                if (!crowd.Runs(i)) { s.mark = at; s.markTime = Time.time; }
                else { ran.Add(i); if (Time.time - s.markTime >= 0.5f) { paces.Add(Flat(at, s.mark) / (Time.time - s.markTime)); s.mark = at; s.markTime = Time.time; } }
            }
        }
        void Watch() { seen.Clear(); ran.Clear(); paces.Clear(); frames.Clear(); jumps = gone = passed = cameOut = 0; worst = ""; watching = true; }
        void Told(string when)
        {
            watching = false; paces.Sort(); float mid = paces.Count > 0 ? paces[paces.Count / 2] : 0f;
            Say(ran.Count > 0 && mid > 2.3f && mid < 3.8f, when + ": " + ran.Count + " ran, " + mid.ToString("0.0") + " m a second in the middle of " + paces.Count + " readings");
            Say(jumps == 0 && gone == 0, when + ": " + jumps + " jumped and " + gone + " vanished in view" + (worst != "" ? ", the last " + worst : ""));
        }
        /// <summary>On their feet, and would go home: those on a bench do not turn round.</summary>
        bool Stands(int i) { var act = crowd.people[i].act; return crowd.Shelters(i) && act != Crowd.Act.Sit && act != Crowd.Act.SitTalk; }
        IEnumerator Cut()
        {
            yield return Until(() => !w.figure.Busy, 4f);
            InputSystem.QueueStateEvent(Mouse.current, new MouseState().WithButton(MouseButton.Left)); yield return new WaitForSeconds(0.06f); InputSystem.QueueStateEvent(Mouse.current, new MouseState());
        }

        /// <summary>Cut after cut, so the danger never lets up.</summary>
        IEnumerator Cuts() { while (cutting) { yield return Cut(); yield return new WaitForSeconds(0.4f); } }

        /// <summary>The mount left standing on somebody's way, well off from the cultivator so that it does not step out of it by itself: they go round it.</summary>
        IEnumerator Beast()
        {
            var m = k.rig.mount; if (m == null) { said.Add("LOOK no mount here, so nobody had to go round one"); yield break; } var was = m.transform.position; var faced = m.transform.rotation; int tried = 0, through = 0; float least = 99f;
            for (int i = 0; i < crowd.people.Length && tried < 3; i++)
            {
                var p = crowd.people[i]; if (p.act != Crowd.Act.Walk || p.path.Length < 12 || crowd.Shown(i) == null || crowd.Doing(i) != "Work") continue;
                var at = crowd.Shown(i).position; int leg = 0; for (int n = 1; n < p.path.Length; n++) if ((p.path[n] - at).sqrMagnitude < (p.path[leg] - at).sqrMagnitude) leg = n;
                Vector3 a = p.path[(leg + 3) % p.path.Length], b = p.path[(leg + 4) % p.path.Length], on = b - a; on.y = 0f; if (Flat(a, w.transform.position) < 7f || Flat(a, at) < 3.5f || on.sqrMagnitude < 0.5f) continue;
                m.transform.SetPositionAndRotation(a, Quaternion.LookRotation(on)); yield return null; if (Flat(m.transform.position, a) > 0.3f) continue; float end = Time.time + 20f, close = 99f; bool past = false;
                while (Time.time < end && !past && crowd.Shown(i) != null)
                {
                    var d = crowd.Shown(i).position - m.transform.position; d.y = 0f; float along = Vector3.Dot(d, m.transform.forward), beside = Mathf.Abs(Vector3.Dot(d, m.transform.right)); if (Mathf.Abs(along) < 1.2f) close = Mathf.Min(close, beside); past = along > 1.6f; yield return null;
                }
                if (!past) continue; tried++; if (close < 0.6f) through++; least = Mathf.Min(least, close);
            }
            m.transform.SetPositionAndRotation(was, faced);
            if (tried == 0) said.Add("LOOK nobody walked past the mount, so that was not tried"); else Say(through == 0, "(new) " + tried + " walked past the waiting mount, " + through + " through it; the nearest passed " + least.ToString("0.0") + " m from its middle line");
        }

        /// <summary>`round`: from which side, in degrees from the way they face.</summary>
        IEnumerator To(int who, float off, float hour, float round = 35f)
        {
            k.clock.hour = hour; crowd.SettleAll(); var at = crowd.Where(who); var p = crowd.people[who]; k.rig.ReturnNear(at + Quaternion.Euler(0f, p.yaw + round, 0f) * Vector3.forward * off, p.yaw + round + 180f); yield return null; yield return Until(() => !k.rig.Holding, 90f); w.enabled = true; yield return Until(() => crowd.Shown(who) != null, 15f); yield return new WaitForSeconds(2f);
        }

        /// <summary>The keeper's hands at the goods, from beside them: before the table one sees only the table.</summary>
        IEnumerator Hands(int keeper)
        {
            if (!shots) yield break; int before = crowd.Tended; yield return Until(() => crowd.Tended > before, 40f); var t = crowd.Shown(keeper); if (t == null || crowd.Tended == before) { said.Add("LOOK (trades) no second time at the goods for a picture from beside"); yield break; }
            var hand = Figure.Find(t, "RightHand"); var follow = k.rig.follow; follow.enabled = false;
            for (int i = 0; i < 4; i++)
            {
                var chest = t.position + Vector3.up * 1.1f; Vector3 right = t.right, left = -t.right; float a = FollowCamera.Clear(chest, right, 2f, t), b = FollowCamera.Clear(chest, left, 2f, t); follow.transform.position = chest + (a >= b ? right : left) * Mathf.Max(0.8f, Mathf.Max(a, b)) + Vector3.up * 0.25f;
                follow.transform.rotation = Quaternion.LookRotation((hand != null ? hand.position : chest + t.forward * 0.4f) - follow.transform.position); yield return null; yield return Shot("goods-hands-" + i); yield return new WaitForSeconds(0.7f);
            }
            follow.enabled = true;
        }

        /// <summary>The iron, the goods and the guards (Crowd.Trades.cs).</summary>
        IEnumerator Trades()
        {
            int smith = -1, keeper = -1, guard = -1; Sites.Site forge = null; if (Sites.Here != null) forge = Array.Find(Sites.Here.sites, s => s.look == "forging");
            for (int i = 0; i < crowd.people.Length; i++)
            {
                var p = crowd.people[i]; if (guard < 0 && crowd.Mate(i) >= 0) guard = i; if (p.act != Crowd.Act.Keep) continue;
                if (forge != null && crowd.looks[p.look].name == "discipleMale" && Flat(p.path[0], forge.at) < 14f && (smith < 0 || Flat(p.path[0], forge.at) < Flat(crowd.people[smith].path[0], forge.at))) smith = i; else if (keeper < 0 && p.with < 0) keeper = i;
            }
            if (smith < 0) said.Add("LOOK (trades) nobody at a forge in this land: run it with a save in the Foothills");
            else
            {
                yield return To(smith, 4.5f, crowd.people[smith].from + 2f, 140f); /* from the open side: before them stands the furnace, and hides them */ int before = crowd.Blows; yield return new WaitForSeconds(20f); Say(crowd.Beats(smith) && crowd.Blows - before >= 6, "(trades) at the forge the iron is beaten: " + (crowd.Blows - before) + " blows in twenty seconds; " + crowd.Sought(smith));
                float off, past; bool there = crowd.AtAnvil(smith, out off, out past); Say(there && Mathf.Abs(off - 0.76f) < 0.15f && past < 15f, "(trades) the smith stands at the anvil and faces it: " + off.ToString("0.00") + " m from it (0.76 is right), " + past.ToString("0") + " degrees past it");
                for (int i = 0; i < 6; i++) { yield return Shot("forge-" + i); yield return new WaitForSeconds(0.37f); }
            }
            if (keeper < 0) said.Add("LOOK (trades) no keeper stands alone here");
            else
            {
                Crowd.wishTend = true; yield return To(keeper, 5f, crowd.people[keeper].from + 1f); int before = crowd.Tended; yield return Until(() => crowd.Tended > before, 30f); Say(crowd.Tended > before, "(trades) a keeper sees to the goods"); yield return Shot("goods-lift"); yield return new WaitForSeconds(9f); yield return Shot("goods-down"); yield return Hands(keeper); Crowd.wishTend = false;
            }
            // Every pair of this land until one can change over: the first may stand before a wall.
            int pairs = 0; float round = -1f; for (int i = 0; guard >= 0 && i < crowd.people.Length && pairs < 8 && round < 0f; i++) if (crowd.Mate(i) > i) { pairs++; yield return To(i, 7f, 12f); yield return new WaitForSeconds(0.5f); round = crowd.WayRound(i); guard = i; }
            if (guard >= 0) Say(round >= 0f, "(trades) a pair of guards has a way past each other: number " + pairs + " of those looked at, " + round.ToString("0") + " m out in front");
            if (guard < 0) Say(false, "(trades) two guards keep one gate somewhere in this land");
            else
            {
                int o = crowd.Mate(guard); yield return To(guard, 7f, 12f); yield return Until(() => crowd.Shown(o) != null, 10f); bool was = crowd.Over(guard); Crowd.wishChange = true; yield return Until(() => crowd.Marches(guard), 3f); Crowd.wishChange = false; bool went = crowd.Marches(guard); int jumped = 0; float closest = 99f, end = Time.realtimeSinceStartup + 60f;
                Vector3 a = Vector3.zero, b = a; bool first = true, shot = false;
                while (Time.realtimeSinceStartup < end && (crowd.Marches(guard) || crowd.Marches(o)) && crowd.Shown(guard) != null && crowd.Shown(o) != null)
                {
                    var x = crowd.Shown(guard).position; var y = crowd.Shown(o).position; if (!first && Mathf.Max(Flat(x, a), Flat(y, b)) > 0.1f + 2f * Mathf.Min(Time.deltaTime, 0.1f)) jumped++; first = false; a = x; b = y; closest = Mathf.Min(closest, Flat(x, y)); if (!shot && closest < 1.6f) { shot = true; yield return Shot("guards-meet"); first = true; } yield return null;
                }
                if (!went) said.Add("LOOK (trades) the way between these two guards is not clear, or this is run with -notrades: they stay"); else Say(crowd.Over(guard) != was && !crowd.Marches(guard) && !crowd.Marches(o) && jumped == 0 && closest > 0.55f, "(trades) two guards changed over: " + jumped + " jumps, never nearer than " + closest.ToString("0.0") + " m"); yield return Shot("guards-after");
            }
        }

        /// <summary>In every class at the sect the third one is still learning (Crowd.cs): out of step now, and with the others after enough hours.</summary>
        IEnumerator Class()
        {
            if (!Array.Exists(crowd.people, q => q.act == Crowd.Act.Drill)) { said.Add("LOOK no class in this land: the one who learns was not looked for (run it with a save in the Foothills)"); yield break; }
            int classes = 0, one = -1; for (int i = 0; i < crowd.people.Length; i++) if (Crowd.Learns(crowd.people[i], i)) { classes++; one = i; }
            Func<float, int> slips = by => { int n = 0; for (int i = 0; i < 400; i++) if (!Crowd.Breath(i) && Crowd.Slip(i, by) > 0) n++; return n; }; int first = slips(0f), half = slips(0.5f), last = slips(1f);
            Say(classes > 0 && first > 120 && half < first * 0.7f && half > 40 && last == 0 && Crowd.Behind(1f) == 0f, classes + " classes have one who learns: of 350 cuts " + first + " go wrong at first, " + half + " half way, " + last + " at the end");
            int run = 0, longest = 0, fewest = 4; for (int i = 0; i < 4000; i++) { bool stands = Crowd.Breath(i) || Crowd.Slip(i, 0f) == 2; run = stands ? run + 1 : 0; longest = Mathf.Max(longest, run); int cuts = 0; for (int j = i; j < i + 4; j++) if (!Crowd.Breath(j) && Crowd.Slip(j, 0f) != 2) cuts++; fewest = Mathf.Min(fewest, cuts); }
            Say(longest == 1 && fewest >= 3, "and never looks frozen: at most " + longest + " beat standing, at least " + fewest + " cuts in any four beats"); if (one < 0) yield break;
            k.clock.hour = crowd.people[one].from + 0.5f; crowd.SettleAll(); k.rig.ReturnNear(crowd.Where(one) + Vector3.right * 6f, 270f); yield return null; yield return Until(() => !k.rig.Holding, 90f); w.enabled = true; yield return new WaitForSeconds(6f); var body = crowd.Shown(one); Say(body != null, "and is there to be seen, " + (Crowd.Learned * 100f).ToString("0") + " in 100 learned"); for (int i = 0; i < 3; i++) { yield return Shot("class-" + i); yield return new WaitForSeconds(1.3f); } k.clock.hour = 10f;
        }

        public IEnumerator Run(SaveKeeper keeper, string file)
        {
            k = keeper; w = k.rig.walker; dir = Path.GetDirectoryName(file); shots = Array.IndexOf(Environment.GetCommandLineArgs(), "-shots") >= 0;
            InputSystem.settings.backgroundBehavior = InputSettings.BackgroundBehavior.IgnoreFocus;
            if (Keyboard.current == null) InputSystem.AddDevice<Keyboard>(); if (Mouse.current == null) InputSystem.AddDevice<Mouse>();
            k.Hud.CloseAll(); k.clock.running = false; k.clock.hour = 10f; var sky = Weather.Here; if (sky != null) sky.Hold("clear");
            var land = Land.At(w.transform.position); crowd = land != null ? land.crowd : null;
            if (crowd == null) { File.WriteAllText(file, "FAIL no crowd where the save stands\n"); Application.Quit(1); yield break; }
            crowd.SettleAll(); yield return new WaitForSeconds(1f);

            // Beside whoever has the most company within a sword's alarm: somebody standing still who would go home.
            int best = -1, most = 0;
            for (int i = 0; i < crowd.people.Length; i++)
            {
                if (!Stands(i) || !crowd.Free(i)) continue; int n = 0;
                for (int j = 0; j < crowd.people.Length; j++) if (crowd.Doing(j) == "Work" && Stands(j) && Flat(crowd.Where(i), crowd.Where(j)) < 6f) n++;
                if (n > most) { most = n; best = i; }
            }
            if (best < 0) { File.WriteAllText(file, "FAIL nobody at work at ten has a home to go to\n"); Application.Quit(1); yield break; }
            var spot = crowd.Where(best); k.rig.ReturnNear(spot + Vector3.right * 1.8f, 0f); yield return null; yield return Until(() => !k.rig.Holding, 90f); w.enabled = true;
            yield return new WaitForSeconds(8f); k.rig.follow.yaw = Quaternion.LookRotation(Vector3.ProjectOnPlane(spot - w.transform.position, Vector3.up)).eulerAngles.y; yield return new WaitForSeconds(1f);
            said.Add("LOOK standing at " + SaveCheck.At(w.transform.position) + " among " + most + " who would go home, " + crowd.LiveCount + " drawn");
            Watch(); yield return new WaitForSeconds(5f); watching = false; float quiet = Median(), quietWorst = Slowest(); yield return Shot("1-before");

            yield return Beast();

            // A sword drawn: heads turn, and that is all.
            if (w.Drawn) { w.ToggleSword(); yield return Until(() => !w.Drawn && !w.figure.Busy, 5f); }
            w.ToggleSword(); int looked = 0; float end = Time.time + 4f; bool taken = false;
            while (Time.time < end) { looked = Mathf.Max(looked, crowd.Watching); if (!taken && Time.time > end - 2f) { taken = true; yield return Shot("2-sword-drawn"); } yield return null; }
            int fled = 0; for (int i = 0; i < crowd.people.Length; i++) if (crowd.Frightened(i)) fled++;
            Say(w.Drawn && looked > 0 && fled == 0, "a drawn sword: " + looked + " looked, " + fled + " took fright" + (w.Drawn ? "" : ", but it was NOT drawn"));
            yield return Until(() => crowd.Watching == 0, 8f); Say(crowd.Watching == 0, "and they go back to what they were at");

            // A cut in the street: those with a door of their own make for it, the rest stay.
            var stay = new List<int>(); for (int i = 0; i < crowd.people.Length; i++) if (!crowd.Shelters(i) && crowd.Shown(i) != null && crowd.Doing(i) == "Work" && Flat(crowd.Where(i), w.transform.position) < 9f) stay.Add(i);
            Watch(); cutting = true; StartCoroutine(Cuts()); var scared = new HashSet<int>(); end = Time.time + 25f; float began = Time.time; int step = 0;
            while (Time.time < end)
            {
                for (int i = 0; i < crowd.people.Length; i++) if (crowd.Frightened(i)) scared.Add(i);
                if (step == 0 && Time.time > began + 1.2f || step == 1 && Time.time > began + 3f || step == 2 && Time.time > began + 6f) { step++; yield return Shot("3-cut-" + step); }
                yield return null;
            }
            float busy = Median(), busyWorst = Slowest(); int went = 0, held = 0; foreach (int i in scared) if (crowd.Doing(i) != "Work") went++; else if (crowd.Held(i)) held++;
            Say(scared.Count > 0 && went > 0 && went + held >= scared.Count * 0.6f, "a cut in the street: " + scared.Count + " took fright, " + went + " of them home or on the way after 25 s, " + held + " waiting because their way leads by you (the rest have a round to finish)");
            // Longer than any fright lasts by itself (90 s): those indoors must not come out into it.
            while (Time.time < began + 110f) yield return null; cutting = false;
            Say(passed == 0 && cameOut == 0, "110 s of cuts: " + passed + " ran close by, " + cameOut + " went out into it" + (passed + cameOut > 0 ? ", the last " + worst : "")); float over = Time.time;
            Told("the cuts"); int left = 0; foreach (int i in stay) if (crowd.Doing(i) != "Work") left++;
            if (stay.Count == 0) said.Add("LOOK no keeper or guard stood within 9 m, so nothing says that they stay"); else Say(left == 0, "keepers, guards and the others who stay: " + stay.Count + " near, " + left + " left");
            said.Add("TIME middle frame " + quiet.ToString("0.0") + " ms before, " + busy.ToString("0.0") + " ms with them running; slowest " + quietWorst.ToString("0.0") + " and " + busyWorst.ToString("0.0") + " ms (pictures are taken in the second)");
            yield return Until(() => !w.figure.Busy, 5f); w.ToggleSword(); yield return Until(() => !w.Drawn, 5f);
            Func<int> back = () => { int n = 0; foreach (int i in scared) if (!crowd.Frightened(i) && crowd.Doing(i) != "Home" && crowd.Doing(i) != "Back") n++; return n; };
            yield return Until(() => back() >= scared.Count * 0.8f, 240f); Say(scared.Count > 0 && back() >= scared.Count * 0.8f, "out again after it: " + back() + " of " + scared.Count + ", " + (Time.time - over).ToString("0") + " s after the last cut"); yield return Shot("4-after");

            // A downpour.
            if (sky == null) said.Add("LOOK no weather in this world, so no rain");
            else
            {
                // Nobody still in a fright, or their running would pass for the rain's.
                Func<bool> calm = () => { for (int i = 0; i < crowd.people.Length; i++) if (crowd.Frightened(i)) return false; return true; };
                yield return Until(calm, 120f); if (!calm()) said.Add("FAIL somebody was still in a fright before the rain");
                Watch(); sky.Hold("violent:rain"); yield return Until(() => ran.Count >= 2, 90f); yield return Shot("5-rain"); yield return new WaitForSeconds(20f); Told("the rain"); sky.Hold("clear");
            }
            yield return Trades();
            yield return Class();
            File.WriteAllText(file, string.Join("\n", said) + "\n"); Application.Quit(said.Exists(s => s.StartsWith("FAIL")) ? 1 : 0);
        }
    }
}
