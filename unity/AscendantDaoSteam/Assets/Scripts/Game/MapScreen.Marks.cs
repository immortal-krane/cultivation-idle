// What the engine lets the map show beside its own sheet (src/steam/mapMarks.ts, docs/world-plan/improve/MAP.md): what sort of place
// each is, from how far it is seen, what is on there today, what is shut and why, who keeps what in the streets, the boats and lifts,
// and where the thing in hand leads. Whatever the engine leaves out is not known to them, and nothing here hints at it.
// With an engine packed before there is no guide, and the map is as it was.
//
// How high a place lies is the one thing worked out here, since the engine does not know where they stand.
using System;
using System.Collections.Generic;
using AscendantDao.Crossplay;
using UnityEngine;
using UnityEngine.UI;

namespace AscendantDao.Game
{
    public sealed partial class MapScreen
    {
        /// <summary>One filter: what its button says, which of the engine's groups it lets through, and the older words for them (the tags of a mark, the lines under a land).</summary>
        sealed class Sort { public string says; public string[] groups, tags, unders; }
        static readonly Sort[] Filters =
        {
            new Sort { says = "Trade, travel", groups = new[] { "trade", "travel" }, tags = new[] { "services" }, unders = new[] { "services" } },
            new Sort { says = "Craft, training", groups = new[] { "craft", "train" }, tags = new string[0], unders = new string[0] },
            new Sort { says = "Sects, people", groups = new[] { "sect", "people" }, tags = new[] { "people" }, unders = new[] { "people" } },
            new Sort { says = "The wilds", groups = new[] { "resources", "danger" }, tags = new[] { "resources", "danger" }, unders = new[] { "resources", "danger" } },
            new Sort { says = "Yours", groups = new[] { "mine" }, tags = new[] { "business" }, unders = new[] { "business" } },
        };
        const int Travel = 0, Mine = 4; const string Kept = "mapFilters";

        sealed class Line { public float e0, n0, e1, n1; public int zoom; }
        sealed class Climb { public string name, place; public string[] marks; public MapClimb way; }

        readonly Dictionary<string, JsonValue> pinsTold = new Dictionary<string, JsonValue>(); readonly Dictionary<MapMark, JsonValue> pinOf = new Dictionary<MapMark, JsonValue>();
        readonly Dictionary<string, int> sheetSorts = new Dictionary<string, int>(); readonly Dictionary<MapMark, int> sorts = new Dictionary<MapMark, int>(); readonly HashSet<MapMark> small = new HashSet<MapMark>(); readonly Dictionary<MapMark, Doorway> doors = new Dictionary<MapMark, Doorway>();
        readonly List<Line> lines = new List<Line>(); readonly List<Climb> climbs = new List<Climb>(); readonly List<float> dashes = new List<float>(); MapLines paths; JsonValue goalTold; MapMark goalMark; int footZoom = -1;

        void ForgetMarks() { pinsTold.Clear(); pinOf.Clear(); sheetSorts.Clear(); sorts.Clear(); small.Clear(); doors.Clear(); lines.Clear(); climbs.Clear(); dashes.Clear(); paths = null; goalTold = null; goalMark = null; footZoom = -1; }

        static float F(JsonValue v, string key, float without) { var x = v?[key]; return x != null && x.Kind == JsonKind.Number ? (float)x.Number : without; }
        static bool At(JsonValue v, string key, out float e, out float n)
        {
            e = n = 0f; var x = v?[key]; if (x == null || !x.IsArray || x.Items.Count < 2) return false; e = (float)x.Items[0].Number; n = (float)x.Items[1].Number; return true;
        }
        static MarkKind KindOf(string name) { MarkKind k; return Enum.TryParse(name, true, out k) ? k : MarkKind.Place; }

        // ------------------------------------------------------------ the filters

        static int Sorts(JsonValue words, bool older)
        {
            int all = 0; if (words == null || !words.IsArray) return 0;
            foreach (var w in words.Items) for (int i = 0; i < Filters.Length; i++) if (Array.IndexOf(older ? Filters[i].tags : Filters[i].groups, w.AsString()) >= 0) all |= 1 << i;
            return all;
        }
        int SortsOf(MapMark m)
        {
            int k; if (sorts.TryGetValue(m, out k)) return k;
            if (sheetSorts.TryGetValue(Of(m.region, m.id), out k)) return k; return sheetSorts.Count > 0 ? 0 : Sorts(Told(m)?["tags"], true);
        }
        int FiltersOn { get { int n = 0; for (int i = 0; i < filters.Length; i++) if (filters[i]) n |= 1 << i; return n; } }
        void Recall() { int n = PlayerPrefs.GetInt(Kept, 0); for (int i = 0; i < filters.Length; i++) filters[i] = (n & (1 << i)) != 0; }
        void Remember() { PlayerPrefs.SetInt(Kept, FiltersOn); }

        // ------------------------------------------------------------ what the engine's guide says

        /// <summary>All as the sheet has it: before the guide is laid over it, for the first time or anew.</summary>
        void Bare(JsonValue guide)
        {
            pinsTold.Clear(); pinOf.Clear(); sheetSorts.Clear(); sorts.Clear(); small.Clear(); doors.Clear(); lines.Clear(); climbs.Clear(); goalTold = null; goalMark = null;
            foreach (var m in Marks) { m.look1 = m.from1 = m.rank1 = m.rise = 0; m.goal = m.barred = m.today = m.signed = m.vague = false; }
            if (guide == null || !guide.IsObject) return;
            if (guide["pins"] != null) foreach (var p in guide["pins"].Items) pinsTold[S(p, "id")] = p;
            if (guide["groups"] != null) foreach (var g in guide["groups"].Items) { var at = Of(S(g, "land"), S(g, "id")); int k; sheetSorts.TryGetValue(at, out k); sheetSorts[at] = k | Sorts(g["groups"], false); }
        }

        /// <summary>What the engine says of one place, on its mark. `own`: the sheet had a mark for it, whose kind stays while it has only been heard of.</summary>
        void Wear(MapMark m, JsonValue pin, bool own)
        {
            pinOf[m] = pin; bool known = S(pin, "state") == "known"; m.vague = S(pin, "state") == "about"; m.barred = S(pin, "shut") != ""; m.today = S(pin, "today") != "";
            if (known || !own) { m.look1 = 1 + (int)KindOf(S(pin, "kind")); m.from1 = 1 + (int)F(pin, "zoom", MapZoom.Local); m.rank1 = 1 + (int)F(pin, "rank", 4); }
            int k = Sorts(pin["groups"], false), had; if (sheetSorts.TryGetValue(Of(m.region, m.id), out had) && own) k |= had; sorts[m] = k;
        }

        /// <summary>A mark the sheet has not: made once, and kept while the map is open.</summary>
        MapMark Another(string at, string id, string region, string title, MarkKind kind, float e, float n)
        {
            MapMark m; if (!extras.TryGetValue(at, out m)) extras[at] = m = new MapMark { id = id, region = region, title = title, kind = kind, wide = title.Length * 10.5f };
            m.east = e; m.north = n; m.look1 = m.from1 = m.rank1 = m.rise = 0; m.goal = m.barred = m.today = m.signed = m.vague = false; return m;
        }

        /// <summary>The streets of the places they know, the doors that take visitors, the ways over water and up, and the thing in hand.</summary>
        void Streets(JsonValue guide, List<MapMark> known, List<MapMark> mine)
        {
            if (guide == null || !guide.IsObject) return; float e, n;
            foreach (var p in pinsTold.Values)
            {
                if (S(p, "part") == "" || !At(p, "at", out e, out n)) continue; string id = S(p, "id");
                var m = Another(id, id.Substring(id.IndexOf(':') + 1), S(p, "land"), S(p, "name"), KindOf(S(p, "kind")), e, n); m.state = MarkState.Found; Wear(m, p, false); small.Add(m); known.Add(m);
            }
            // A town's own shops, tea houses and inns are the world's, and it holds only those near them. Of a town they have not found, none.
            foreach (var d in Doorway.All)
            {
                if (d == null || d.kind == Doorway.Kind.Home || d.joined || string.IsNullOrEmpty(d.title)) continue; var at = d.transform.position; bool theirs = false;
                foreach (var p in keeper.places) if (p.region == here && Flat(p.centre, at) < p.reach && keeper.Found(p)) { theirs = true; break; }
                if (!theirs) continue;
                var m = Another("door|" + Mathf.RoundToInt(at.x) + "|" + Mathf.RoundToInt(at.z), "door", here, d.title, MarkKind.Shop, -at.x, -at.z); m.state = MarkState.Found; m.from1 = 1 + MapZoom.Settlement; m.rank1 = 1 + 5; sorts[m] = 1 << Travel; doors[m] = d; small.Add(m); known.Add(m);
            }
            if (guide["lines"] != null) foreach (var l in guide["lines"].Items)
            {
                float e1, n1; if (!At(l, "from", out e, out n) || !At(l, "to", out e1, out n1) || !Stood(l["marks"])) continue; lines.Add(new Line { e0 = e, n0 = n, e1 = e1, n1 = n1, zoom = (int)F(l, "zoom", MapZoom.Region) });
            }
            if (guide["ways"] != null) foreach (var w in guide["ways"].Items)
            {
                if (S(w, "land") != here || w["ends"] == null || w["ends"].Items.Count < 2) continue; var a = w["ends"].Items[0]; var b = w["ends"].Items[1]; float e1, n1; if (!At(a, "at", out e, out n) || !At(b, "at", out e1, out n1)) continue;
                bool stair = S(w, "kind") == "stair", been = !stair; if (stair && w["marks"] != null) foreach (var id in w["marks"].Items) if (HasFound(here, id.AsString())) been = true; if (!been) continue;
                string name = S(w, "name"); if (name.StartsWith("The ", StringComparison.Ordinal)) name = "the " + name.Substring(4);
                if (name == "") { MapMark of = null; foreach (var x in pinOf) if (S(x.Value, "id") == S(w, "place")) of = x.Key; name = "the lift" + (of != null ? " at " + of.title : ""); }
                climbs.Add(new Climb { name = name, way = new MapClimb { Name = name, E0 = e, N0 = n, U0 = Stands(a, e, n), E1 = e1, N1 = n1, U1 = Stands(b, e1, n1) } });
            }
            goalTold = guide["goal"]; if (goalTold == null || !goalTold.IsObject) { goalTold = null; return; }
            foreach (var x in pinOf) if (S(x.Value, "id") == S(goalTold, "place")) goalMark = x.Key;
            if (At(goalTold, "at", out e, out n) && (goalMark == null || goalMark.vague || Mathf.Abs(goalMark.east - e) + Mathf.Abs(goalMark.north - n) > 60f))
            {
                goalMark = Another("goal|" + S(goalTold, "id") + "|" + e + "|" + n, "goal", S(goalTold, "land"), S(goalTold, "title"), MarkKind.Place, e, n); goalMark.state = MarkState.Found; goalMark.from1 = 1 + MapZoom.World; goalMark.rank1 = 1 + 1; sorts[goalMark] = 1 << Mine; small.Add(goalMark); known.Add(goalMark);
            }
            if (goalMark != null) { goalMark.goal = true; mine.Remove(goalMark); mine.Add(goalMark); }
        }

        bool HasFound(string region, string id) { var p = keeper.Spot(region, id); return p != null && keeper.Found(p); }
        /// <summary>No marks named: the engine has seen to it. Else they must have stood at one of them.</summary>
        bool Stood(JsonValue marks)
        {
            if (marks == null || !marks.IsArray || marks.Items.Count == 0) return true; foreach (var m in marks.Items) if (HasFound(S(m, "land"), S(m, "id"))) return true; return false;
        }
        float Stands(JsonValue end, float e, float n) { return F(end, "up", Ground(e, n) + F(end, "lift", 0f)); }
        static float Ground(float e, float n) { return TileStreamer.World != null ? TileStreamer.World.CoarseHeight(-e, -n) : 0f; }

        // ------------------------------------------------------------ above and below

        /// <summary>How much higher a mark lies than they stand. False where nobody could say: another land, a guess, a place only heard of whose height nobody told.</summary>
        bool Over(MapMark m, out float up)
        {
            up = 0f; if (m == null || m.vague || m.region != here || TileStreamer.World == null || sheetSorts.Count == 0) return false; float mine = Standing(rig).y, at = float.NaN; JsonValue pin;
            var p = small.Contains(m) ? null : keeper.Spot(m.region, m.id); if (p != null && !p.underground) at = p.at.y; else if (pinOf.TryGetValue(m, out pin)) at = F(pin, "up", float.NaN);
            if (float.IsNaN(at)) { if (m.state != MarkState.Found) return false; at = Ground(m.east, m.north); }
            up = at - mine; return true;
        }
        /// <summary>The arrows beside the mark that is chosen and the one the thing in hand leads to.</summary>
        void Rises()
        {
            float up; if (chosen != null) { int r = Over(chosen, out up) ? MapHeight.Side(up) : 0; if (chosen.rise != r) { chosen.rise = r; dirty = true; } }
            if (goalMark != null && goalMark != chosen) { int r = Over(goalMark, out up) ? MapHeight.Side(up) : 0; if (goalMark.rise != r) { goalMark.rise = r; dirty = true; } }
        }
        string HeightWords(MapMark m)
        {
            float up; if (!Over(m, out up)) return ""; int side = MapHeight.Side(up); if (side == 0) return "";
            var ways = new List<MapClimb>(); foreach (var c in climbs) ways.Add(c.way); var at = Standing(rig); bool first; int k = MapHeight.Best(ways, -at.x, -at.z, at.y, m.east, m.north, at.y + up, out first);
            return MapHeight.Words(up) + (k >= 0 ? " " + MapHeight.By_(ways[k], first, -at.x, -at.z) : "");
        }

        // ------------------------------------------------------------ on the card

        static string Clock(float hour) { int m = Mathf.RoundToInt(hour * 60f); return (m / 60 % 24).ToString("00") + ":" + (m % 60).ToString("00"); }

        /// <summary>What sort of thing the chosen mark is, in a few words.</summary>
        string KindWords(MapMark m)
        {
            if (m == goalMark && small.Contains(m)) return "Where the thing in hand leads"; Doorway d; if (doors.TryGetValue(m, out d)) return d != null && d.kind == Doorway.Kind.Inn ? "Inn" : d != null && d.kind == Doorway.Kind.Teahouse ? "Tea house" : "Shop"; return Kinds[(int)m.Look];
        }

        /// <summary>Shut and why, what is on, where a moving place stands, how high it lies and by what one gets there, and what lies under the same mark.</summary>
        void MarkLines()
        {
            var m = chosen; JsonValue pin; Doorway d;
            if (pinOf.TryGetValue(m, out pin))
            {
                if (S(pin, "part") != "") { foreach (var x in pinOf) if (S(x.Value, "id") == S(pin, "part")) { hud.CardAside(card, "At " + x.Key.title + "."); break; } }
                // The land's own warning says it already where the whole land is shut.
                if (S(pin, "shut") != "" && Lock(m.region) == null) hud.Line(card, S(pin, "shut"), Paper.Cinnabar);
                string today = S(pin, "today"); bool said = false; var notes = placePage?["notes"]; if (notes != null) foreach (var x in notes.Items) if (today != "" && x.AsString().IndexOf("today", StringComparison.OrdinalIgnoreCase) >= 0) said = true;
                if (today != "" && !said) hud.Line(card, "On there today: " + today + "."); int soon = (int)F(pin, "soon", -1f); if (soon > 0 && (notes == null || notes.Items.Count == 0)) hud.CardAside(card, soon == 1 ? "Something is on there tomorrow." : "Something is on there in " + soon + " days.");
                if (pin["notes"] != null) foreach (var x in pin["notes"].Items) hud.CardAside(card, x.AsString());
            }
            if (doors.TryGetValue(m, out d) && d != null) hud.CardAside(card, "Open from " + Clock(d.from) + " to " + Clock(d.until) + ".");
            if (m.goal && goalTold != null) hud.Line(card, (small.Contains(m) ? "" : "In hand, " + S(goalTold, "title") + ": ") + S(goalTold, "says"));
            var high = HeightWords(m); if (high != "") hud.Line(card, high);
            var also = Gathered(m); if (also != "") hud.CardAside(card, also);
        }
        string Gathered(MapMark m)
        {
            if (m.with == 0) return ""; var s = ""; int n = 0; foreach (var x in drawn) if (x.into == m && x != m) { if (n < 6) s += (n > 0 ? ", " : "") + x.title; n++; }
            return n == 0 ? "" : "Close by: " + s + (n > 6 ? " and " + (n - 6) + " more" : "") + ". Go closer to see them apart.";
        }
        /// <summary>What the card would read of all this: it is made again when that changes.</summary>
        string MarkSays { get { return chosen == null ? "" : HeightWords(chosen) + Gathered(chosen) + (chosen.goal ? "goal" : ""); } }

        // ------------------------------------------------------------ on the sheet

        /// <summary>The ways over water, under the marks.</summary>
        void Paths()
        {
            if (paths == null) { if (lines.Count == 0) return; var go = new GameObject("Ways", typeof(RectTransform), typeof(MapLines)); go.transform.SetParent(layer, false); go.transform.SetAsFirstSibling(); paths = go.GetComponent<MapLines>(); paths.raycastTarget = false; paths.color = Paper.Faded; Fill(paths.rectTransform); }
            dashes.Clear(); bool any = !Filtering || filters[Travel]; float w = plan.width * 0.5f, h = plan.height * 0.5f;
            if (any) foreach (var l in lines)
            {
                if (plan.Zoom < l.zoom) continue; float x0 = plan.X(l.e0), y0 = plan.Y(l.n0), x1 = plan.X(l.e1), y1 = plan.Y(l.n1); if (MapDash.Clip(ref x0, ref y0, ref x1, ref y1, w, h)) MapDash.Of(x0, y0, x1, y1, 9f, 7f, dashes);
            }
            paths.Set(dashes);
        }

        void Put(ref Image i, bool on, Sprite s, float size, float x, float y)
        {
            if (!on) { if (i != null) i.enabled = false; return; } if (i == null) i = Piece("Beside", layer, s, size); i.enabled = true; i.sprite = s; i.rectTransform.anchoredPosition = new Vector2(x, y);
        }
        /// <summary>What is drawn beside a mark, in the room MapPlan.Lay kept for it.</summary>
        void Beside(MapMark m, View v)
        {
            bool on = m.shown; Put(ref v.bar, on && m.barred && !m.vague, MapInk.Bar, 24, m.x, m.y); Put(ref v.lamp, on && m.today, MapInk.Lamp, 17, m.x - 10f, m.y + 21f); Put(ref v.lead, on && m.goal, MapInk.Lead, 17, m.x - 20f, m.y);
            bool rise = on && m.rise != 0 && (m.chosen || m.goal); Put(ref v.high, rise, MapInk.Rise, 17, m.x, m.y + m.rise * 38f); if (rise) v.high.rectTransform.localEulerAngles = new Vector3(0, 0, m.rise > 0 ? 0f : 180f);
            Put(ref v.disc, on && m.with > 0, MapInk.Disc, 20, m.x + 18f, m.y - 20.5f); if (v.disc == null || !v.disc.enabled) { if (v.number != null) v.number.enabled = false; return; }
            if (v.number == null) { v.number = hud.Written(layer, 14, Paper.Ink, FontStyle.Bold, TextAnchor.MiddleCenter); v.number.rectTransform.sizeDelta = new Vector2(24, 18); } v.number.enabled = true; var n = m.with > 98 ? "99" : (m.with + 1).ToString(); if (v.number.text != n) v.number.text = n; v.number.rectTransform.anchoredPosition = new Vector2(m.x + 18f, m.y - 20.5f);
        }

        // ------------------------------------------------------------ for the checks (MapTour.cs)

        public int Depth { get { return plan.Zoom; } }
        /// <summary>Names lying over a mark or over one another: none, ever.</summary>
        public int Clashes { get { return plan.Clashes; } }
        public int FilterBits { get { return FiltersOn; } }
        /// <summary>This build's engine tells the map more than its own sheet does.</summary>
        public bool Guided { get { return sheetSorts.Count > 0; } }
        public MapMark GoalIs { get { return goalMark; } }
    }
}
