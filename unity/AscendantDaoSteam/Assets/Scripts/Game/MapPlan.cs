// What the map writes where: which marks and names are worth showing from this far, and on which side of its mark each name
// finds room. No Unity in it, so the same layout is run and looked at outside the game (unity/out/handover/map/preview).
using System;

namespace AscendantDao.Game
{
    public enum MarkKind { Town, Village, Sect, Hall, Place, Under }
    /// <summary>Unknown: not drawn at all. Heard: a hollow mark, spoken of and not reached. Found: they have stood there.</summary>
    public enum MarkState { Unknown, Heard, Found }

    [Serializable]
    public sealed class MapMark
    {
        public string id, region, title;
        public MarkKind kind;
        public float east, north;
        /// <summary>Kept quiet until it is found: a lair, a hermit, a hidden place.</summary>
        public bool secret;
        /// <summary>About how wide its name is written, dots of the screen.</summary>
        [NonSerialized] public float wide;
        [NonSerialized] public MarkState state;
        [NonSerialized] public bool chosen;
        // What Lay decides.
        [NonSerialized] public bool shown, named;
        [NonSerialized] public float x, y, nameX, nameY;
        /// <summary>-1: the name starts at nameX; 0: it is centred there; 1: it ends there.</summary>
        [NonSerialized] public int align;
    }

    [Serializable]
    public sealed class MapLand
    {
        public string id, name;
        public float east, north, room;
        /// <summary>It is in this build of the world, and can be stood on.</summary>
        public bool built;
        /// <summary>What is written below the name: when it opens.</summary>
        [NonSerialized] public string under;
        [NonSerialized] public float wide;
        [NonSerialized] public bool shown;
        [NonSerialized] public float x, y;
    }

    public sealed class MapPlan
    {
        public const float NameTall = 26f, LandTall = 40f;

        /// <summary>The middle of the screen (metres), metres a dot covers, and the screen's size in dots.</summary>
        public float east, north, scale = 9f, width = 1920, height = 1080;

        readonly float[] box = new float[4 * 640], kept = new float[4 * 4];
        int boxes, keeps;

        /// <summary>Where words and buttons of the screen itself lie, in dots from its middle: no name goes under them.</summary>
        public void KeepNone() { keeps = 0; }
        public void Keep(float x0, float y0, float x1, float y1) { if (keeps == 4) return; int k = keeps++ * 4; kept[k] = x0; kept[k + 1] = y0; kept[k + 2] = x1; kept[k + 3] = y1; }

        bool Under(float x0, float y0, float x1, float y1)
        {
            for (int k = 0; k < keeps * 4; k += 4) if (x0 < kept[k + 2] && x1 > kept[k] && y0 < kept[k + 3] && y1 > kept[k + 1]) return true;
            return false;
        }

        /// <summary>A mark under a button or the help cannot be read or pressed: it is not drawn, and comes out as the map is moved.</summary>
        bool Covered(MapMark m) { return Under(m.x - 9f, m.y - 9f, m.x + 9f, m.y + 9f); }

        /// <summary>For the check: marks and names under the screen's own words. The place picked out is shown wherever it lies.</summary>
        public int Hidden(MapLand[] lands, MapMark[] marks)
        {
            int n = 0; float t = NameTall * 0.5f - 1f;
            foreach (var m in marks) if (m.shown && !m.chosen && Covered(m)) n++;
            foreach (var m in marks) if (m.shown && m.named && !m.chosen) { float x = m.align < 0 ? m.nameX : m.align > 0 ? m.nameX - m.wide : m.nameX - m.wide * 0.5f; if (Under(x, m.nameY - t, x + m.wide, m.nameY + t)) n++; }
            foreach (var l in lands) if (l.shown && Under(l.x - l.wide * 0.5f, l.y - LandTall * 0.5f + 1f, l.x + l.wide * 0.5f, l.y + LandTall * 0.5f - 1f)) n++;
            return n;
        }

        bool Free(float x0, float y0, float x1, float y1)
        {
            for (int i = 0; i < boxes; i++) { int k = i * 4; if (x0 < box[k + 2] && x1 > box[k] && y0 < box[k + 3] && y1 > box[k + 1]) return false; }
            return true;
        }

        void Take(float x0, float y0, float x1, float y1)
        {
            if ((boxes + 1) * 4 > box.Length) return;
            int k = boxes++ * 4; box[k] = x0; box[k + 1] = y0; box[k + 2] = x1; box[k + 3] = y1;
        }

        // The middle of the screen is 0, 0; x to the east, y to the north.
        public float X(float e) { return (e - east) / scale; }
        public float Y(float n) { return (n - north) / scale; }
        public float East(float x) { return east + x * scale; }
        public float North(float y) { return north + y * scale; }

        // From how far a kind of place is drawn, and from how far it is named (metres a dot).
        static float MarkFrom(MarkKind k) { return k == MarkKind.Town ? 99f : k == MarkKind.Village || k == MarkKind.Sect ? 5.6f : k == MarkKind.Hall ? 2.2f : 3.2f; }
        static float NameFrom(MarkKind k) { return k == MarkKind.Town ? 6.4f : k == MarkKind.Village || k == MarkKind.Sect ? 4.4f : k == MarkKind.Hall ? 1.5f : 2.3f; }
        static int Turn(MapMark m) { return m.kind == MarkKind.Town ? 2 : m.kind == MarkKind.Village || m.kind == MarkKind.Sect ? 3 : m.state == MarkState.Found ? 4 : 5; }

        bool On(float x, float y, float past) { return Math.Abs(x) < width * 0.5f + past && Math.Abs(y) < height * 0.5f + past; }

        /// <summary>Puts every mark and name in its place. (youX, youY): where the cultivator's own mark stands, kept clear.</summary>
        public void Lay(MapLand[] lands, MapMark[] marks, float youX, float youY)
        {
            boxes = 0; for (int k = 0; k < keeps * 4; k += 4) Take(kept[k], kept[k + 1], kept[k + 2], kept[k + 3]);
            Take(youX - 17, youY - 17, youX + 17, youY + 17);
            // The marks themselves first: a name may go anywhere but over one of them.
            foreach (var m in marks)
            {
                m.x = X(m.east); m.y = Y(m.north); m.named = false;
                m.shown = m.state != MarkState.Unknown && (m.chosen || scale <= MarkFrom(m.kind) && !Covered(m)) && On(m.x, m.y, 20);
                if (m.shown) Take(m.x - 10, m.y - 10, m.x + 10, m.y + 10);
            }
            // Then the names, the ones that matter most first: the one picked out, the lands, towns, villages, places.
            for (int turn = 0; turn < 6; turn++)
            {
                if (turn == 1) { Lands(lands); continue; }
                foreach (var m in marks)
                {
                    if (!m.shown || m.named) continue;
                    if (turn == 0 ? !m.chosen : turn != Turn(m) || scale > NameFrom(m.kind)) continue;
                    float w = m.wide, t = NameTall * 0.5f;
                    if (Try(m, m.x + 15, m.y, -1, m.x + 13, m.y - t, m.x + 17 + w, m.y + t)) continue;
                    if (Try(m, m.x - 15, m.y, 1, m.x - 17 - w, m.y - t, m.x - 13, m.y + t)) continue;
                    if (Try(m, m.x, m.y - 24, 0, m.x - w * 0.5f, m.y - 24 - t, m.x + w * 0.5f, m.y - 24 + t)) continue;
                    Try(m, m.x, m.y + 24, 0, m.x - w * 0.5f, m.y + 24 - t, m.x + w * 0.5f, m.y + 24 + t);
                }
            }
        }

        bool Try(MapMark m, float x, float y, int align, float x0, float y0, float x1, float y1)
        {
            if (!Free(x0, y0, x1, y1) && !m.chosen) return false;
            Take(x0, y0, x1, y1); m.named = true; m.nameX = x; m.nameY = y; m.align = align;
            return true;
        }

        void Lands(MapLand[] lands)
        {
            foreach (var l in lands)
            {
                l.shown = false;
                if (scale < 2.4f) continue; // from so near one land fills the screen, and the heading names it
                float x = X(l.east), y = Y(l.north), w = l.wide * 0.5f, down = string.IsNullOrEmpty(l.under) ? LandTall * 0.5f : LandTall * 0.5f + 22f;
                if (!On(x, y, 60)) continue;
                for (int i = 0; i < 7; i++) // up or down a little, where a town or the cultivator is in the way
                {
                    float at = y + (i + 1) / 2 * (i % 2 == 0 ? 22f : -22f);
                    if (!Free(x - w, at - down, x + w, at + LandTall * 0.5f)) continue;
                    Take(x - w, at - down, x + w, at + LandTall * 0.5f);
                    l.shown = true; l.x = x; l.y = at;
                    break;
                }
            }
        }

        /// <summary>The mark nearest a spot of the screen and within reach of it, or null. Its written name counts as the mark.</summary>
        public MapMark At(MapMark[] marks, float x, float y, float reach)
        {
            MapMark best = null; float near = reach * reach;
            foreach (var m in marks)
            {
                if (!m.shown) continue;
                float dx = m.x - x, dy = m.y - y, d = dx * dx + dy * dy;
                if (m.named)
                {
                    float x0 = m.align < 0 ? m.nameX : m.align > 0 ? m.nameX - m.wide : m.nameX - m.wide * 0.5f;
                    if (x >= x0 && x <= x0 + m.wide && Math.Abs(y - m.nameY) < NameTall * 0.5f) d = Math.Min(d, 36f);
                }
                if (d < near) { near = d; best = m; }
            }
            return best;
        }
    }
}
