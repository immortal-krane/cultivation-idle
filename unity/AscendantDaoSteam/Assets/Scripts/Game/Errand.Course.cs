// A course: marks in their order, run again and again, the best written down (src/steam/tasks/types.ts, "course"). By time a clock counts from
// the first mark to the last. By marks what counts is how far they came before they came down, and coming down is no failure: the word
// that spoils it is told to the engine as it is, and the engine answers with the result (src/steam/tasks/run.ts).
//
// The clock is the engine's: here it is only counted on between two answers. Nothing is taken in the hand on a course, one runs through its marks.
using System.Collections.Generic;
using AscendantDao.Crossplay;
using UnityEngine;
using UnityEngine.UI;

namespace AscendantDao.Game
{
    public sealed partial class Errand
    {
        string course = "", best = ""; float set = -1f; Text clock; float clocked; string read = "";

        /// <summary>A course is in hand at one of the new places.</summary>
        bool Course { get { return course.Length > 0 && spot != null; } }
        bool ByMarks { get { return course == "marks" && spot != null; } }

        /// <summary>What the engine says of the course, and since when the clock runs (`gone`: seconds, -1 before the first mark). Its own clock is only put right when it is out by more than the way there and back takes.</summary>
        void Clocks(JsonValue v)
        {
            course = Hunts.S(v, "course"); best = Hunts.S(v, "best"); hand = Hunts.S(v, "hand"); float gone = v != null && v.Has("gone") ? Hunts.F(v, "gone") : -1f;
            if (gone < 0f) set = -1f; else if (set < 0f || Mathf.Abs(Time.unscaledTime - gone - set) > 0.4f) set = Time.unscaledTime - gone; clocked = 0f;
        }

        /// <summary>The clock, or how many marks, large in the middle at the top; under it their best. Ten times a second, and nothing when no course is in hand.</summary>
        void Clock()
        {
            bool on = Course && id.Length > 0 && hud != null && !hud.MenuOpen;
            if (clock == null)
            {
                if (!on || hud.Root == null) return; clock = hud.Written(hud.Root, 24, Paper.Pale, FontStyle.Normal, TextAnchor.UpperCenter); clock.name = "Course"; clock.transform.SetAsFirstSibling(); clock.lineSpacing = 0.95f;
                var edge = clock.GetComponent<Outline>(); edge.effectColor = new Color(0, 0, 0, 0.85f); edge.effectDistance = new Vector2(1.5f, -1.5f);
                var r = clock.rectTransform; r.anchorMin = r.anchorMax = r.pivot = new Vector2(0.5f, 1f); r.anchoredPosition = new Vector2(0, -124); r.sizeDelta = new Vector2(520, 130); // under where the toasts are
            }
            if (clock.gameObject.activeSelf != on) clock.gameObject.SetActive(on); if (!on || Time.unscaledTime < clocked) return; clocked = Time.unscaledTime + 0.1f;
            string big = course == "time" ? (set < 0f ? 0f : Time.unscaledTime - set).ToString("0.0", System.Globalization.CultureInfo.InvariantCulture) : did + " of " + of;
            string all = "<size=52>" + big + "</size>\n" + (course == "time" && did == 0 ? "The clock starts at the first mark" : course == "time" ? did + " of " + of : did == 0 ? "How far can you get?" : ByHand && !Playing ? "Go on where you began" : "Keep going"); if (best.Length > 0) all += "\nYour best: " + best; if (all != read) clock.text = read = all;
        }

        /// <summary>Whether they are at the height of a mark. On a course the post itself counts, and not the ground beside it.</summary>
        bool AtHeight(School.Mark m, Vector3 you)
        {
            if (walker.Swimming && Under(m)) return true; float over = you.y - m.at.y; if (High(m)) return Mathf.Abs(over + 0.9f) < Mathf.Max(3f, m.reach); if (Course && !m.ring && m.up > 0.3f) return over > -0.3f && over < 1.7f; return Mathf.Abs(over) < (m.floor && m.up > 1f ? 1.7f : 3f);
        }
        /// <summary>A ring to fly through, over the ground.</summary>
        static bool High(School.Mark m) { return m != null && m.ring && m.up > 2.5f; }
        /// <summary>Such a ring hangs where the plan has it, whatever is under it.</summary>
        static bool Hung(School.Mark m, out Vector3 on) { if (!High(m)) return School.About(m.at, m.up, out on); if (!School.Level(m.at, 0f, out on)) return false; on.y += m.up; return true; }
        /// <summary>In the saddle or on the sword through a ring, where one may be on foot as well.</summary>
        bool Through(School.Mark m) { return m != null && m.ring && (Mounted || !rig.Holding && !Ferry.Sailing && walker.enabled && walker.Flying); }

        /// <summary>The word that ends a course by marks: its own for what they did, else the one for falling or one that no body has a way for ("missed"), else its first. Something always ends it, or everybody would get to the last mark.</summary>
        string Ends(Way_ way)
        {
            var w = Word(way); if (w != null || spoils == null) return w; foreach (var q in spoils) { if (Laid(q)) continue; Way_ of; if (!Slips.TryGetValue(q, out of) || of == Way_.Falls) return q; if (w == null) w = q; } return w;
        }

        /// <summary>
        /// A course by marks, each picture: down from the posts, into the water, off the line between two marks, or standing about between them, ends it. True when it did.
        /// On level ground, where nobody can fall, the line is what counts, and is held to more strictly.
        /// </summary>
        bool Down(Vector3 you, float dt, bool under)
        {
            if (!ByMarks || last == null || goal == null || School.Away(last) || School.Away(goal)) return false; bool raised = last.up > 0.3f || goal.up > 0.3f; string word = null; bool hot;
            waded = !under && !Under(last) && !Under(goal) && Waters.Over(you, out hot) - you.y > 0.6f ? waded + dt : 0f; if (waded > 0.3f) word = Ends(Way_.Falls);
            if (word == null && raised && last.at.y != 0f && goal.at.y != 0f && you.y < Mathf.Min(last.at.y, goal.at.y) - 0.3f && near == null) word = Ends(Way_.Falls);
            float off = under ? 0f : Beside(last.at, goal.at, you); aside = off > (raised ? 5f : Mathf.Max(3f, last.reach + 1f)) ? aside + dt : 0f; if (word == null && aside > 0.5f) word = Ends(Way_.Keeps);
            stops = near == null && Flat(last.at, you) > last.reach && walker.Speed < 0.3f ? stops + dt : 0f; if (word == null && stops > 3f) word = Ends(Way_.Stops);
            if (word != null && last.flag && Back(2)) return true; if (word == null || !Tell(word, true)) return false; aside = stops = waded = 0f; HandSound.Play(HandSound.Of.Tap, 0.5f, 0.6f); return true;
        }

        /// <summary>A post to come to on a course: a pole with a band at the top, seen from farther off than a ring on the ground.</summary>
        static void Post(HandMesh h)
        {
            var c = Paper.Gold.linear; c.a = 1f; h.Rod(Vector3.zero, new Vector3(0, 1.9f, 0), 0.03f, 0.03f, Wood, Wood, 8).Rod(new Vector3(0, 1.55f, 0), new Vector3(0, 1.8f, 0), 0.05f, 0.05f, c, c, 8);
        }
    }
}
