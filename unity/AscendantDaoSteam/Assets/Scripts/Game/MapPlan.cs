// What the map writes where: which marks and names are worth showing from this far, and on which side of its mark each name
// finds room. No Unity in it, so the same layout is run and looked at outside the game (unity/out/handover/map/preview, and
// unity/tools/map-check). The four depths, the gathering and the room for names are Core/MapRules.cs.
using System;
using System.Collections.Generic;
using AscendantDao.Crossplay;

namespace AscendantDao.Game
{
    /// <summary>The sheet keeps the number, and the engine the names in the same order (src/steam/mapFacts.ts, PIN_KINDS): a new one goes last.</summary>
    public enum MarkKind { Town, Village, Sect, Hall, Place, Under, Shop, Craft, Drill, Shrine, Boat, Cart, Wild }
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
        // What the engine adds (MapScreen.Marks.cs). Each is one more than its number, so that nothing said is 0.
        [NonSerialized] public int look1, from1, rank1;
        /// <summary>Where the thing in hand leads; shut to them; something is on there today; with a sign of their own; nobody could say quite where.</summary>
        [NonSerialized] public bool goal, barred, today, signed, vague;
        /// <summary>1: it lies above them; -1: below; 0: neither, or not said.</summary>
        [NonSerialized] public int rise;
        public MarkKind Look { get { return look1 > 0 ? (MarkKind)(look1 - 1) : kind; } }
        /// <summary>The depth of the map from which it is seen.</summary>
        public int From { get { return from1 > 0 ? from1 - 1 : kind == MarkKind.Town ? MapZoom.World : kind == MarkKind.Village || kind == MarkKind.Sect ? MapZoom.Region : MapZoom.Local; } }
        public int Rank { get { return goal ? 1 : (rank1 > 0 ? rank1 - 1 : kind == MarkKind.Town ? 1 : kind == MarkKind.Village || kind == MarkKind.Sect ? 2 : kind == MarkKind.Hall ? 5 : kind == MarkKind.Under ? 3 : 4) + (rank1 == 0 && state == MarkState.Heard ? 1 : 0); } }
        // What Lay decides.
        [NonSerialized] public bool shown, named;
        /// <summary>How many others it stands for, and which one stands for it.</summary>
        [NonSerialized] public int with;
        [NonSerialized] public MapMark into;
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

        /// <summary>A filter is on: what it lets through is seen from one depth further out.</summary>
        public bool sought;
        /// <summary>Marks nearer than this to one another, in dots, are one.</summary>
        public const float Near = 25f;

        readonly float[] kept = new float[4 * 4]; int keeps;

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

        readonly MapLabels room = new MapLabels(); MapDot[] dots = new MapDot[0]; MapMark[] marksOf = new MapMark[0]; readonly List<MapMark> seen = new List<MapMark>();
        /// <summary>Names lying over something: none, ever. For the checks.</summary>
        public int Clashes { get { return room.Clashes; } }
        public int Names { get; private set; }
        public int Zoom { get { return MapZoom.At(scale); } }

        // The middle of the screen is 0, 0; x to the east, y to the north.
        public float X(float e) { return (e - east) / scale; }
        public float Y(float n) { return (n - north) / scale; }
        public float East(float x) { return east + x * scale; }
        public float North(float y) { return north + y * scale; }

        bool On(float x, float y, float past) { return Math.Abs(x) < width * 0.5f + past && Math.Abs(y) < height * 0.5f + past; }

        static int Before(MapMark a, MapMark b)
        {
            int by = (a.chosen ? 0 : a.goal ? 1 : 2).CompareTo(b.chosen ? 0 : b.goal ? 1 : 2); if (by != 0) return by;
            by = a.Rank.CompareTo(b.Rank); if (by != 0) return by; by = string.CompareOrdinal(a.region, b.region); return by != 0 ? by : string.CompareOrdinal(a.id, b.id);
        }

        /// <summary>Puts every mark and name in its place. (youX, youY): where the cultivator's own mark stands, kept clear.</summary>
        public void Lay(MapLand[] lands, MapMark[] marks, float youX, float youY)
        {
            int zoom = Zoom, deep = Math.Min(MapZoom.Settlement, zoom + (sought ? 1 : 0)), n = 0; if (dots.Length < marks.Length) { dots = new MapDot[marks.Length + 64]; marksOf = new MapMark[marks.Length + 64]; }
            // What may be seen from this far, wherever it lies, and what of it lies together.
            foreach (var m in marks)
            {
                m.x = X(m.east); m.y = Y(m.north); m.named = m.shown = false; m.with = 0; m.into = null;
                if (m.state == MarkState.Unknown || !m.chosen && !m.goal && deep < m.From) continue;
                marksOf[n] = m; dots[n++] = new MapDot { X = m.east / scale, Y = m.north / scale, Rank = m.Rank, First = m.chosen || m.goal, Lone = m.vague };
            }
            MapGather.Run(dots, n, Near); seen.Clear();
            for (int i = 0; i < n; i++) { var m = marksOf[i]; if (dots[i].Into != i) { m.into = marksOf[dots[i].Into]; continue; } m.with = dots[i].With; if (On(m.x, m.y, m.vague ? 250f / scale : 20f) && (m.chosen || !Covered(m))) seen.Add(m); }
            // Those that matter most, as many as there is a use for.
            seen.Sort(Before); if (seen.Count > MapZoom.Marks(zoom)) seen.RemoveRange(MapZoom.Marks(zoom), seen.Count - MapZoom.Marks(zoom));

            room.Clear(width, height); for (int k = 0; k < keeps * 4; k += 4) room.Block(kept[k], kept[k + 1], kept[k + 2], kept[k + 3]);
            room.Block(youX - 17, youY - 17, youX + 17, youY + 17);
            // The marks themselves first, with what is drawn beside them: a name may go anywhere but over one of them.
            foreach (var m in seen)
            {
                m.shown = true; float x = m.x, y = m.y; room.Block(x - 10, y - 10, x + 10, y + 10);
                if (m.with > 0) room.Block(x + 7, y - 28, x + 29, y - 13);
                if (m.signed) room.Block(x, y + 13, x + 19, y + 30);
                if (m.today) room.Block(x - 19, y + 13, x, y + 30);
                if (m.goal) room.Block(x - 28, y - 9, x - 12, y + 9);
                if (m.rise != 0 && (m.chosen || m.goal)) room.Block(x - 9, y + (m.rise > 0 ? 30 : -46), x + 9, y + (m.rise > 0 ? 46 : -30));
            }
            // Then the names: the one picked out, the lands, and the others as they matter. From furthest off the lands' names are enough.
            int written = 0; bool landsDone = false;
            foreach (var m in seen)
            {
                if (!m.chosen && !m.goal && !landsDone) { Lands(lands); landsDone = true; }
                if (written >= MapZoom.Names(zoom) || scale > 6.4f && !m.chosen && !m.goal && !sought) continue;
                if (room.Place(m.x, m.y, m.wide, NameTall, out m.nameX, out m.nameY, out m.align, m.chosen ? 8f : 0f)) { m.named = true; written++; }
            }
            if (!landsDone) Lands(lands); Names = written;
        }

        static readonly bool narrow = Route.Flag("-narrownames");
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
                    if (!room.Take(x - w, at - down, x + w, at + LandTall * 0.5f)) continue;
                    l.shown = true; l.x = x; l.y = at;
                    break;
                }
                // A land that is shut has a second line, and wants more room than there is over some: then a little to one side. What opens it is to be read.
                if (!l.shown && !narrow && !string.IsNullOrEmpty(l.under)) for (int i = 0; i < 28 && !l.shown; i++)
                {
                    float beside = x + (i / 7 / 2 + 1) * (i / 7 % 2 == 0 ? 45f : -45f), at = y + (i % 7 + 1) / 2 * (i % 2 == 0 ? 22f : -22f);
                    if (room.Take(beside - w, at - down, beside + w, at + LandTall * 0.5f)) { l.shown = true; l.x = beside; l.y = at; }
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
