// What is done at the new places out in the world (docs/world-plan/night/UNITY.md), beyond coming to a mark: the work of the hands there,
// the wrong ones among the right ones, waiting, and what spoils it. A task has a word of its own for how it is spoilt ("spilt",
// "strayed", "seen"), and there are fifty of them; the body has only a few ways of going wrong. So each word is known here by its way,
// and a way is told to the engine by whichever word the task has for it. The posts and the errands of Willow Staff Hall do not come here.
using System;
using System.Collections;
using System.Collections.Generic;
using AscendantDao.Crossplay;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class Errand
    {
        /// <summary>Stays: gone from where one was to stay. Keeps: off the way between one mark and the next. Runs: in a hurry. Stops: standing about. Falls: down from where one was, or into the water. Drops: hands wanted for something else. Speaks. Seen: by somebody on watch. Breathes: hurried, or come up out of the water before it was done.</summary>
        enum Way_ { Stays, Keeps, Runs, Stops, Falls, Drops, Speaks, Seen, Breathes }
        static readonly Dictionary<string, Way_> Slips = new Dictionary<string, Way_>
        {
            { "left", Way_.Stays }, { "moved", Way_.Stays }, { "snapped", Way_.Stays }, { "early", Way_.Stays }, { "up", Way_.Stays }, { "stood", Way_.Stays },
            { "on", Way_.Stays }, { "out", Way_.Stays }, { "back", Way_.Stays }, { "stirred", Way_.Stays }, { "looked", Way_.Stays }, { "opened", Way_.Stays }, { "flew", Way_.Stays }, { "stole", Way_.Stays }, { "slept", Way_.Stays }, { "awake", Way_.Stays }, { "cough", Way_.Stays }, { "sneezed", Way_.Stays }, { "shook", Way_.Stays }, { "drifted", Way_.Stays }, { "counted", Way_.Stays },
            { "strayed", Way_.Keeps }, { "lost", Way_.Keeps }, { "road", Way_.Keeps }, { "off", Way_.Keeps }, { "loud", Way_.Keeps }, { "upwind", Way_.Keeps }, { "turned", Way_.Keeps },
            { "ran", Way_.Runs }, { "spilt", Way_.Runs }, { "startled", Way_.Runs }, { "touched", Way_.Runs }, { "hurried", Way_.Runs }, { "fast", Way_.Runs }, { "slipped", Way_.Runs }, { "slack", Way_.Runs }, { "rung", Way_.Runs }, { "knocked", Way_.Runs }, { "trod", Way_.Runs }, { "whipped", Way_.Runs }, { "broke", Way_.Runs }, { "woke", Way_.Runs }, { "slid", Way_.Runs }, { "rang", Way_.Runs }, { "clang", Way_.Runs }, { "over", Way_.Runs },
            { "pulled", Way_.Runs }, { "rushed", Way_.Runs }, { "spoons", Way_.Runs }, { "ahead", Way_.Runs }, { "dark", Way_.Runs }, { "splash", Way_.Runs }, { "tore", Way_.Runs }, { "bitten", Way_.Runs },
            { "sank", Way_.Stops }, { "slow", Way_.Stops }, { "stuck", Way_.Stops }, { "stopped", Way_.Stops }, { "knelt", Way_.Stops }, { "red", Way_.Stops }, { "washed", Way_.Stops }, { "rolled", Way_.Stops }, { "cold", Way_.Stops },
            { "fell", Way_.Falls }, { "wet", Way_.Falls }, { "drowned", Way_.Falls }, { "landed", Way_.Falls },
            { "breath", Way_.Breathes }, { "air", Way_.Breathes }, // nobody can dive: in the water it is wading, and one comes up by walking out
            { "soon", Way_.Stays }, { "stepped", Way_.Keeps }, { "wall", Way_.Keeps }, { "aground", Way_.Keeps }, { "lay", Way_.Stops },
            { "rippled", Way_.Runs }, { "jolted", Way_.Runs }, { "splashed", Way_.Runs }, { "stamped", Way_.Runs }, { "dragged", Way_.Runs }, { "thrown", Way_.Runs }, { "kicked", Way_.Runs }, { "cart", Way_.Runs },
            // The second layer's words. What has no way of the body in it ("enough", "yellow", "nice") is not here, and is only told where the plan has something lying about for it.
            { "flinched", Way_.Stays }, { "let", Way_.Stays }, { "hands", Way_.Stays }, { "late", Way_.Stops }, { "sat", Way_.Stops }, { "grounded", Way_.Keeps }, { "capsized", Way_.Falls },
            { "tipped", Way_.Runs }, { "cracked", Way_.Runs }, { "clicked", Way_.Runs }, { "swung", Way_.Runs }, { "creaked", Way_.Runs }, { "shaken", Way_.Runs }, { "rattled", Way_.Runs }, { "struck", Way_.Runs }, { "torn", Way_.Runs }, { "bent", Way_.Runs }, { "trodden", Way_.Runs }, { "pricked", Way_.Runs },
            { "down", Way_.Drops }, { "dropped", Way_.Drops }, { "drew", Way_.Drops },
            { "spoke", Way_.Speaks }, { "quiet", Way_.Speaks }, { "aah", Way_.Speaks }, { "talked", Way_.Speaks }, { "laughed", Way_.Speaks },
            { "seen", Way_.Seen }, { "seen2", Way_.Seen }, { "caught", Way_.Seen }, { "chased", Way_.Seen }, { "heard", Way_.Seen },
        };
        /// <summary>Told when the engine does not say which words a task has: the likeliest one of each way, and never again in the same task once it had no answer.</summary>
        static readonly Dictionary<Way_, string> Likeliest = new Dictionary<Way_, string> { { Way_.Stays, "left" }, { Way_.Runs, "spilt" }, { Way_.Falls, "fell" }, { Way_.Drops, "down" }, { Way_.Seen, "seen" } };

        School.Place spot; string[] spoils; readonly HashSet<string> deaf = new HashSet<string>();
        bool slip, notYet, spoke; School.Mark bait; float runs, stops, waded, aside, dry; bool soaked;
        /// <summary>What is in hand is done at one of the new places.</summary>
        internal bool AtSpot { get { return spot != null; } }
        bool Mounted { get { return !rig.Holding && !Ferry.Sailing && walker.enabled && !walker.Flying && walker.riding != null; } }
        bool taking;

        /// <summary>Another thing in hand: nothing of the last is remembered.</summary>
        void Fresh() { var p = School.PlaceOf(id); spot = p != null && p.Spot ? p : null; deaf.Clear(); notYet = spoke = soaked = false; backs = 0; dry = 0f; bait = null; runs = stops = waded = aside = unseen = 0f; }
        /// <summary>A place is known once its land is there, which may be long after the thing was taken in hand.</summary>
        void AtLast() { var p = School.PlaceOf(id); if (p == null || !p.Spot) return; spot = p; poll = 0f; } // asked again at once: the hours of its marks go with the place

        /// <summary>The words this part of it can be spoilt by, if this engine tells them; else null, and it is guessed.</summary>
        void Spoils(JsonValue v)
        {
            var list = v != null ? v["spoils"] : null; if (list == null || !list.IsArray) { spoils = null; return; }
            if (spoils != null && spoils.Length == list.Items.Count) { bool same = true; for (int i = 0; i < spoils.Length; i++) same &= spoils[i] == list.Items[i].AsString(); if (same) return; }
            spoils = new string[list.Items.Count]; for (int i = 0; i < spoils.Length; i++) spoils[i] = list.Items[i].AsString() ?? "";
        }

        /// <summary>From when until when a mark can be done, where the engine tells it ("opens": { mark: [from, until] }): then one can sit there until it is time.</summary>
        void Opens(JsonValue v)
        {
            var all = v != null ? v["opens"] : null; if (all == null || !all.IsObject || spot == null) return;
            foreach (string k in all.Keys) { School.Mark m; var h = all[k]; if (h.IsArray && h.Items.Count == 2 && spot.marks.TryGetValue(k, out m)) { m.wait = (float)h.Items[0].Number; m.waits = (float)h.Items[1].Number; } }
        }

        /// <summary>The task's own word for going wrong in this way, or null when that does not matter to it.</summary>
        string Word(Way_ way)
        {
            if (spoils != null) { foreach (var w in spoils) { Way_ of; if (Slips.TryGetValue(w, out of) && of == way && !Laid(w)) return w; } return null; }
            string one; return Likeliest.TryGetValue(way, out one) && !deaf.Contains(one) ? one : null;
        }
        /// <summary>The plan has something lying about that this word is for: then it is that, and not how they walk.</summary>
        bool Laid(string word) { if (spot != null) foreach (var m in spot.marks.Values) if (m.wrong == word) return true; return false; }
        bool Slipped(Way_ way) { var w = Word(way); return w != null && (Again(way) || Tell(w, true)); }

        // A flag is a place to go on from. Against the clock whoever falls, strays or stands too long is set down at the last one they
        // reached, and the clock goes on: that is what it costs. Three times in a run; then the word is told, and it is over as before. On a
        // course by marks, where how far one came is all that counts, only a mark that the plan calls a flag does it, and twice.
        int backs; bool Again(Way_ way) { return Course && !ByMarks && did > 0 && (way == Way_.Falls || way == Way_.Keeps || way == Way_.Stops) && Back(3); }
        bool Back(int most)
        {
            if (backs >= most || last == null || last.at.y == 0f || taking || !Afoot || walker.frozen || Acts.Working) return false;
            backs++; runs = stops = waded = aside = 0f; Taken(last.at, last.up); hud.Toast(course == "time" ? "Back to the last flag. The clock goes on." : "Back to the last flag."); return true;
        }

        /// <summary>What a load, or a way that grows heavier, leaves of one's pace. Not against any clock: nobody is made late by it.</summary>
        float Burdened(Vector3 you)
        {
            if (id.Length == 0) return 1f; if (ByMarks && goal != null && goal.heavy + (last != null ? last.heavy : 0f) > 0f) { float from = last != null ? Flat(you, last.at) : 0f, to = Flat(you, goal.at); return Burden.On(last != null ? last.heavy : 0f, goal.heavy, from + to > 0.1f ? from / (from + to) : 0f); }
            if (Course || ends >= 0f || NotYetTaken) return 1f; if (!ReferenceEquals(holding, weighed)) { weighed = holding; weight = Burden.Of(holding); } return weight;
        }
        string weighed; float weight = 1f;

        /// <summary>What came of a word that was told. A slip that counted begins the part again, and may set them down elsewhere.</summary>
        void After(string word, string said, bool slips)
        {
            notYet = !slips && said.StartsWith("Not yet", StringComparison.Ordinal); if (!slips || id.Length == 0) return; // a course by marks is over by it, and that is its result: they stay where they are
            if (said.Length == 0) { deaf.Add(word); return; }
            last = null; tried = ""; stood = false; backs = 0; runs = stops = waded = aside = 0f; Way_ way; Vector3 to;
            if (spot == null || !Slips.TryGetValue(word, out way) || way != Way_.Seen && way != Way_.Keeps && way != Way_.Falls) return;
            if (spot.outs.TryGetValue(word, out to) || way != Way_.Falls && spot.outs.TryGetValue("", out to)) Taken(to);
        }

        /// <summary>Each picture, while one is at it and nothing is worked on by the hands.</summary>
        void Slipping(Vector3 you)
        {
            if (job != null || open.Count == 0 || Telling || rig.Holding || Ferry.Sailing || Underground.Now != null && !School.Below(spot) || !walker.enabled && walker.riding == null) return;
            if (taking) { runs = stops = waded = aside = 0f; return; } float dt = Time.deltaTime; bool begun = Begun, under = Underground.Now != null; // under the ground no water of the land is over them, and no way is straight
            if (begun && spoke) { spoke = false; if (Slipped(Way_.Speaks)) return; }
            if (!begun) { runs = stops = waded = aside = 0f; return; }
            if (Down(you, dt, under)) return; bool raised = Course ? last != null && last.up > 0.3f && goal != null && goal.up > 0.3f : last != null && last.up > 1f && goal != null && goal.up > 1f; // the posts of a course may be low
            bool hurries = walker.Speed >= 3.4f || walker.Flying; bool carries = holding.Length > 0 || spoils != null;
            if (Course && !ByMarks && !Full(Held.Shape(holding))) hurries = false; // against the clock one runs: only what can spill is spilt by it
            runs = hurries && carries ? runs + dt : 0f; if (runs > 0.5f && Slipped(Way_.Runs)) { runs = 0f; if (Full(Held.Shape(holding))) HandSound.Play(HandSound.Of.Splash, 0.6f, 0.85f); return; }
            // The breath held: on dry ground hurrying loses it. In the water it is lost by walking out of it while there is more to do there.
            if (Word(Way_.Breathes) != null)
            {
                bool hold = Under(goal) || Under(last); if (!hold) { if (hurries && runs > 0.5f && Slipped(Way_.Breathes)) { runs = 0f; return; } }
                else if (!under && Waters.Over(you, out bool _) - you.y > 0.35f) { soaked = true; dry = 0f; } else if (soaked && Under(goal) && (dry += dt) > 1.5f) { soaked = false; dry = 0f; if (Slipped(Way_.Breathes)) return; }
            }
            // On the way from one mark to the next they may stand for a breath, and no longer. At a mark they are waiting for something, or reading what was said at the last.
            stops = near == null && goal != null && !Early(goal) && !(last != null && Flat(last.at, you) <= last.reach + 1f) && walker.Speed < 0.3f ? stops + dt : 0f; if (stops > 4f && Slipped(Way_.Stops)) { stops = 0f; return; }
            if ((holding.Length > 0 || spoils != null) && !NotYetTaken && (walker.Drawn || walker.riding != null || walker.Flying) && Slipped(Way_.Drops)) return; if (ByMarks) return; // what else ends such a course was looked at above
            bool hot; waded = !under && !((Course || School.Swims(you)) && (Under(last) || Under(goal))) && Waters.Over(you, out hot) - you.y > 0.75f ? waded + dt : 0f; bool below = raised && last.at.y != 0f && you.y < Mathf.Min(last.at.y, goal.at.y) - (Course ? 0.3f : 0.7f) && near == null;
            if ((waded > 0.4f || below && walker.Speed < 6f) && Slipped(Way_.Falls)) { waded = 0f; return; }
            if (last == null || School.Away(last) || School.Away(goal) || under && !(goal != null && Flat(goal.at, last.at) < 8f)) { aside = 0f; return; }
            // Where they are to stay: as far as the plan says, or a few steps when what comes next is at the same place.
            // Where the next is farther off than that, going there is the task: then it is the way there they are to stay by.
            float from = goal != null ? Beside(last.at, goal.at, you) : Flat(last.at, you); bool here = goal != null && Flat(goal.at, last.at) < 8f; float most = last.leave > 0f ? last.leave : here ? Mathf.Max(6f, last.reach + 3f, goal.reach + 3f) : 0f;
            if ((most > 0f && from > most && !(goal != null && Flat(goal.at, you) <= goal.reach) || goal == null && marks.Count == 0 && from > 200f) && Slipped(Way_.Stays)) return;
            // And the way they are to keep to: straight from the last mark to the next, and some room beside it.
            aside = goal != null && Beside(last.at, goal.at, you) > Mathf.Max(9f, 0.18f * Flat(last.at, goal.at)) ? aside + dt : 0f; if (aside > 1.5f && Slipped(Way_.Keeps)) aside = 0f;
        }

        static bool Full(string shape) { return shape == "jar" || shape == "bowl" || shape == "yoke"; }

        /// <summary>This part of it is under way: a mark of it is done, or they are waiting at the first. The last mark of the part before does not count.</summary>
        bool Begun { get { return did > 0 || last != null && open.Contains(last.id); } }
        /// <summary>A mark that lies in water one stands in.</summary>
        static bool Under(School.Mark m) { return m != null && m.at.y != 0f && m.inside.Length == 0 && Waters.Over(m.at, out bool _) - m.at.y > 0.3f; }
        /// <summary>It is not yet the hour for this mark.</summary>
        static bool Early(School.Mark m) { return m.wait >= 0f && DayClock.Now != null && !DayClock.Within(DayClock.Now.hour, m.wait, m.waits >= 0f ? m.waits : Mathf.Repeat(m.wait + 3f, 24f)); }

        /// <summary>How far they are from the line between two places.</summary>
        static float Beside(Vector3 a, Vector3 b, Vector3 p) { a.y = b.y = p.y = 0f; var d = b - a; float t = d.sqrMagnitude < 0.01f ? 0f : Mathf.Clamp01(Vector3.Dot(p - a, d) / d.sqrMagnitude); return Vector3.Distance(p, a + d * t); }

        // ------------------------------------------------------------ going unseen (School.Eyes.cs)

        /// <summary>What is in hand is not to be noticed: somebody on watch there looks out for them.</summary>
        internal bool Hides { get { return spot != null && open.Count > 0 && !hud.MenuOpen && !taking && !Telling && !rig.Holding && !Ferry.Sailing && Time.time >= unseen && Word(Way_.Seen) != null; } }
        float unseen;
        /// <summary>Somebody has seen them.</summary>
        internal bool Caught() { if (!Slipped(Way_.Seen)) return false; unseen = Time.time + 15f; return true; } // time to get out of sight before it can happen again

        /// <summary>Out again, past the thorn or back to the edge of the wood: a blink, and they stand where the plan has it. Whatever stops it on the way, they are given back their legs.</summary>
        void Taken(Vector3 to, float up = 0f) { if (!taking && Afoot && !Acts.Working && !walker.frozen) rig.StartCoroutine(Take(to, up)); }
        IEnumerator Take(Vector3 to, float up)
        {
            taking = true; var w = walker; w.frozen = true; yield return Curtain.Draw(1f, 0.35f);
            // They may have gone somewhere by the map in that time: then they stay there.
            if (!rig.Holding && w.enabled)
            {
                Vector3 on; if (!School.About(to, up, out on)) { on = to; on.y = rig.streamer != null ? rig.streamer.CoarseHeight(to.x, to.z) : w.transform.position.y; }
                rig.Return(new List<Rig.Footing> { new Rig.Footing { at = on + Vector3.up * 0.05f, facing = w.transform.eulerAngles.y } }); while (rig.Holding) yield return null;
            }
            w.frozen = false; taking = false; yield return Curtain.Draw(0f, 0.5f);
        }

        // ------------------------------------------------------------ the work of the hands

        sealed class Craft { public string word, pose; public float lasts; public HandSound.Of? sound; }
        /// <summary>By the shape of what is held, or by the word itself where that says more. What is only carried has nothing to do at a mark but come to it.</summary>
        static readonly Dictionary<string, Craft> Crafts = new Dictionary<string, Craft>
        {
            { "broom", new Craft { word = "Sweep here", lasts = 2.8f, sound = HandSound.Of.Rustle } }, { "rake", new Craft { word = "Work the ground here", lasts = 2.8f, sound = HandSound.Of.Rustle } },
            { "basket", new Craft { word = "Set the basket down here", lasts = 2.4f, pose = "Kneel", sound = HandSound.Of.Rustle } }, { "bowls", new Craft { word = "Set one down here", lasts = 1.8f, pose = "Kneel", sound = HandSound.Of.Tap } },
            { "net", new Craft { word = "Let the net down here", lasts = 2.4f, sound = HandSound.Of.Reel } }, { "tool", new Craft { word = "Work here", lasts = 2.8f, sound = HandSound.Of.Tap } },
            { "needle", new Craft { word = "Mend it here", lasts = 3f, pose = "Kneel" } }, { "brush", new Craft { word = "Use the brush here", lasts = 2.6f } }, { "taper", new Craft { word = "Light it", lasts = 1.4f, sound = HandSound.Of.Hiss } },
            { "sprig", new Craft { word = "Set it down here", lasts = 2.6f, pose = "Kneel", sound = HandSound.Of.Rustle } }, { "mallet", new Craft { word = "Knock it in here", lasts = 2.2f, sound = HandSound.Of.Wood } }, { "hammer", new Craft { word = "Hammer it here", lasts = 2.2f, sound = HandSound.Of.Rock } },
            { "ladle", new Craft { word = "Fill one here", lasts = 1.8f, sound = HandSound.Of.Plop } }, { "bell", new Craft { word = "Hang it here", lasts = 1.6f, sound = HandSound.Of.Ring } }, { "sickle", new Craft { word = "Cut here", lasts = 2.2f, pose = "Kneel", sound = HandSound.Of.Snip } }, { "saw", new Craft { word = "Saw here", lasts = 3f, sound = HandSound.Of.Wood } },
            { "feather", new Craft { word = "Brush it clean here", lasts = 2.4f, pose = "Kneel", sound = HandSound.Of.Rustle } }, { "branch", new Craft { word = "Pick it up", lasts = 1.6f, pose = "Kneel", sound = HandSound.Of.Rustle } }, { "thornBough", new Craft { word = "Stop the hole here", lasts = 2.6f, pose = "Kneel", sound = HandSound.Of.Rustle } },
            { "flowers", null }, // looks like a sprig, and is only carried
        };

        /// <summary>The work at a mark of a new place: waiting for an hour, what the thing in hand is for, or a choice among some that look alike.</summary>
        Job WorkAt(string mark)
        {
            if (Course) return null; // one runs through its marks, whatever is in the hand
            School.Mark m; if (spot.marks.TryGetValue(mark, out m) && Early(m)) return new Job { mark = mark, till = m.wait, word = m.wait > 3f && m.wait < 12f ? "Rest here until the morning" : "Wait here until the evening" };
            if (NotYetTaken && mark == open[0]) return new Job { mark = mark, word = "Pick it up", lasts = 1.2f, pose = "Kneel", sound = HandSound.Of.Rustle };
            // A bell is hung where there is a hook for it, or at the end of its way; everywhere else it is only rung.
            if (Held.Shape(holding) == "tool" && holding.EndsWith("bell", StringComparison.OrdinalIgnoreCase) && !(mark == "hook" || mark == "hang" || mark == "second")) return new Job { mark = mark, word = "Ring it here", lasts = 1.6f, sound = HandSound.Of.Ring };
            Craft c; if (holding.Length > 0 && Crafts.TryGetValue(holding, out c) || holding.Length > 0 && Crafts.TryGetValue(Held.Shape(holding), out c)) { if (c != null) return new Job { mark = mark, word = c.word, lasts = c.lasts, pose = c.pose, sound = c.sound }; }
            return Among() ? new Job { mark = mark, word = "This one", lasts = 0.7f } : null;
        }
        Job Wrong(School.Mark m) { var j = WorkAt(m.id) ?? new Job { word = "This one", lasts = 0.7f }; j.mark = m.wrong; j.wrong = true; j.till = -1f; return j; }

        bool Counts(School.Mark m) { return m.wrong.Length > 0 && spoils != null && Array.IndexOf(spoils, m.wrong) >= 0; }
        /// <summary>Some of what lies about here is the wrong one: then the right ones are to be chosen as well, and not only come to.</summary>
        bool Among() { foreach (var m in spot.marks.Values) if (!m.zone && Counts(m)) return true; return false; }

        /// <summary>The wrong one they stand at, if it is nearer than a right one. A place that may not be trodden on at all is told at once.</summary>
        void Baits(Vector3 you, float than)
        {
            bait = null; if (spoils == null || spoils.Length == 0) return;
            foreach (var m in spot.marks.Values)
            {
                if (!Counts(m)) continue; School.Put(m); if (School.Away(m)) continue; float d = Flat(m.at, you); if (d < 60f && m.inside.Length == 0) { Vector3 on; if (School.About(m.at, m.up, out on)) m.at = on; }
                if (d > m.reach || Mathf.Abs(m.at.y - you.y) > 3f) continue; if (m.zone || Course) { if (Begun && Afoot) Tell(m.wrong, true); } else if (d < than) { than = d; bait = m; }
            }
        }

        /// <summary>The first thing to do is to fetch what will be carried: until then the hands are empty.</summary>
        bool NotYetTaken { get { return spot != null && did == 0 && open.Count > 0 && holding.StartsWith(open[0], StringComparison.OrdinalIgnoreCase); } }

        string Telltale() { float h = School.Heed; return h > 0.12f ? "\n" + (School.HeedsBeast ? h > 0.6f ? "It has turned its head this way." : "It has gone quite still." : h > 0.6f ? "Somebody has turned round." : "Somebody is looking this way.") : notYet && near != null ? "\nStay a while." : ""; }
    }
}
