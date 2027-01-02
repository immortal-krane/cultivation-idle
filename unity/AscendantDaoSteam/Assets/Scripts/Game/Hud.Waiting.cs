// Lines that wait for each other. Until now whatever was said last took the place of what stood at the head of the screen, read or not.
//
// What answers a key still comes at once. But a longer line that it cut short comes back when it has gone, for as long as it still needs to be
// read; and of two that are said in the same breath the second waits for the first. The names of places found wait likewise, and for a
// menu to close. Few wait, each comes back once, and none that has grown old. -linestogether plays as before.
using System.Collections.Generic;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class Hud
    {
        struct Later { public string text, over; public float seconds, since; public bool again; }

        const int Most = 3; const float Breath = 0.3f, Long = 5.5f, Old = 25f, OldName = 60f, NameRead = 2.6f;
        static readonly bool together = Route.Flag("-linestogether");
        readonly List<Later> lines_ = new List<Later>(), names_ = new List<Later>();
        float laidAt = -100f, laidFor; bool laidAgain; string foundSays = "";

        /// <summary>For the checks: how many lines and how many names wait.</summary>
        public int LinesWaiting { get { return lines_.Count; } }
        public int NamesWaiting { get { return names_.Count; } }

        /// <summary>A line is to be shown: whether it waits. If not, what it takes the place of may come back.</summary>
        bool Waits(string text, float seconds)
        {
            if (together) return false; float now = Time.unscaledTime;
            if (string.IsNullOrEmpty(text)) { lines_.Clear(); Laid(now, 0f, false); return false; } // wiped
            for (int i = lines_.Count - 1; i >= 0; i--) if (lines_[i].text == text) lines_.RemoveAt(i);
            bool up = toast != null && toast.gameObject.activeSelf && now <= toastUntil && toast.text.Length > 0 && toast.text != text;
            if (up)
            {
                if (now - laidAt < Breath && laidFor > 0f) { if (lines_.Count >= Most) lines_.RemoveAt(0); lines_.Add(new Later { text = text, seconds = seconds, since = now }); return true; }
                float left = toastUntil - now; // a short one has been read, or is no longer true
                if (!laidAgain && laidFor >= Long && left > laidFor * 0.35f) { if (lines_.Count >= Most) lines_.RemoveAt(lines_.Count - 1); lines_.Insert(0, new Later { text = toast.text, seconds = Mathf.Max(left, 3.5f), since = now, again = true }); }
            }
            Laid(now, seconds, false); return false;
        }

        void Laid(float now, float seconds, bool again) { laidAt = now; laidFor = seconds; laidAgain = again; }

        /// <summary>The line has had its time: the next one that waits, if it is still worth telling.</summary>
        bool NextLine()
        {
            float now = Time.unscaledTime;
            while (lines_.Count > 0) { var l = lines_[0]; lines_.RemoveAt(0); if (now - l.since > Old) continue; Lay(l.text, l.seconds); Laid(now, l.seconds, l.again); return true; }
            return false;
        }

        bool NameWaits(string over, string name)
        {
            if (together) return false; bool up = Time.unscaledTime - foundAt < FoundIn + FoundHolds + FoundOut; if (!up && !MenuOpen && names_.Count == 0) return false;
            if (up && foundName.text == name) return true;
            foreach (var n in names_) if (n.text == name) return true;
            if (names_.Count >= Most) names_.RemoveAt(0); names_.Add(new Later { text = name, over = over, since = Time.unscaledTime }); return true;
        }

        void NextName()
        {
            if (together) return; float now = Time.unscaledTime, t = now - foundAt;
            if (MenuOpen)
            {
                if (t < FoundIn + 1f && foundName.text.Length > 0) { if (names_.Count >= Most) names_.RemoveAt(names_.Count - 1); names_.Insert(0, new Later { text = foundName.text, over = foundSays, since = now }); } // covered before it could be read
                return; // the menu puts it out (DiscoveryTick)
            }
            if (names_.Count == 0) return;
            if (t < FoundIn + FoundHolds && t > NameRead) { foundAt = now - FoundIn - FoundHolds; return; } // it has been read: it makes room
            if (t < FoundIn + FoundHolds + FoundOut) return;
            while (names_.Count > 0) { var n = names_[0]; names_.RemoveAt(0); if (now - n.since > OldName) continue; Name(n.over, n.text); return; }
        }
    }
}
