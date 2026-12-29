// The new places on the map (docs/world-plan/night/LIVING.md, 3): known, heard of, or only guessed at, by the engine's word
// (src/steam/doorPlace.ts). One they know or have heard of is a mark like the others. Of one that nobody could place there is a wide pale
// patch, whose middle is not where the place lies (the engine never says where that is), with the words that were said of it. Beside any of them can be a sign of their own.
// A place the engine does not name is left to the map's own rule, and none is hinted at.
using System;
using System.Collections.Generic;
using AscendantDao.Crossplay;
using UnityEngine;
using UnityEngine.UI;

namespace AscendantDao.Game
{
    public sealed partial class MapScreen
    {
        const float Wide = 250f, Moved = 150f;
        readonly Dictionary<MapMark, JsonValue> placesTold = new Dictionary<MapMark, JsonValue>(); readonly Dictionary<string, MapMark> extras = new Dictionary<string, MapMark>(); readonly Dictionary<MapMark, Image> flags = new Dictionary<MapMark, Image>();
        MapMark[] all; JsonValue placePage; int placeTurns, placePick; Text pointed; bool placeBusy;

        /// <summary>The sheet's own marks, and those of new places that have none on it.</summary>
        MapMark[] Marks { get { return all ?? sheet.marks; } }
        JsonValue PlaceTold(MapMark m) { JsonValue v; return m != null && placesTold.TryGetValue(m, out v) ? v : null; }
        bool Extra(MapMark m) { return m != null && extras.ContainsValue(m); }
        bool Vague(MapMark m) { return S(PlaceTold(m), "depth") == "guessed"; }

        void Forget() { placesTold.Clear(); extras.Clear(); flags.Clear(); all = null; placePage = null; placePick = 0; pointed = null; placeBusy = false; }

        /// <summary>What the engine says of the new places, laid over the marks. With its guide each has a pin that says where, and one without a pin is never set on the map.</summary>
        void Lay(JsonValue list, JsonValue guide)
        {
            placesTold.Clear(); Bare(guide); bool guided = guide != null && guide.IsObject; if (!guided && (list == null || !list.IsArray || list.Items.Count == 0)) return; var known = new List<MapMark>(sheet.marks); var mine = new List<MapMark>(reached0);
            if (list != null && list.IsArray) foreach (var v in list.Items)
            {
                string id = S(v, "id"), region = S(v, "land"), key = id.Substring(id.IndexOf(':') + 1), name = S(v, "name"), depth = S(v, "depth");
                JsonValue pin; pinsTold.TryGetValue(id, out pin); if (guided && pin == null) continue; string on = S(pin, "on"); if (on == "") on = key;
                var own = Array.Find(sheet.marks, m => m.region == region && m.id == on); var spot = own ?? (sheet.spots != null ? Array.Find(sheet.spots, m => m.region == region && m.id == key) : null);
                float pe, pn; if (At(pin, "at", out pe, out pn) && (own == null || depth == "guessed")) spot = new MapMark { east = pe, north = pn, title = name != "" ? name : spot != null ? spot.title : S(pin, "name") }; if (spot == null || spot.title == "") continue;
                if (depth == "guessed")
                {
                    if (own != null && own.state == MarkState.Found) continue; if (own != null) { own.state = MarkState.Unknown; mine.Remove(own); own = null; }
                    if (pin == null) { int h = 17; foreach (char c in id) h = unchecked(h * 31 + c); float a = (h & 1023) / 1023f * Mathf.PI * 2f, r = Moved * (0.45f + 0.55f * ((h >> 10) & 255) / 255f); // the same way every time
                    spot = new MapMark { east = spot.east + Mathf.Sin(a) * r, north = spot.north + Mathf.Cos(a) * r, title = name }; }
                }
                MapMark mark = own;
                if (mark == null)
                {
                    string at = depth == "guessed" ? id + "?" : id; if (!extras.TryGetValue(at, out mark)) { string title = name.Length > 0 ? name : spot.title; extras[at] = mark = new MapMark { id = key, region = region, title = title, kind = MarkKind.Place, east = spot.east, north = spot.north, wide = title.Length * 10.5f }; }
                    mark.east = spot.east; mark.north = spot.north; Vector3 now; if (region == here && depth != "guessed" && School.Moved(id, out now)) { mark.east = -now.x; mark.north = -now.z; } known.Add(mark); // one that moves is marked where it stands today
                }
                mark.state = depth == "known" || mark.state == MarkState.Found ? MarkState.Found : MarkState.Heard; placesTold[mark] = v; mark.signed = S(v, "sign") != ""; if (pin != null) Wear(mark, pin, own != null); if (!mine.Contains(mark)) mine.Add(mark);
            }
            Streets(guide, known, mine); all = known.ToArray(); drawn = all; reached = mine.ToArray(); float e = youE, n = youN; Array.Sort(reached, (a, b) => a.goal != b.goal ? (a.goal ? -1 : 1) : Far(a, e, n).CompareTo(Far(b, e, n))); order = reached;
            // What was there a moment ago and is not now (a mark the thing in hand led to, a stall that has gone home) is put away.
            foreach (var x in extras.Values) { View v; if (known.Contains(x)) continue; x.shown = x.named = false; if (views.TryGetValue(x, out v)) { v.sign.enabled = v.name.enabled = false; Undress(x); Beside(x, v); } if (chosen == x) Choose(null, -1); }
            Rises();
        }

        /// <summary>How a mark of theirs looks: the patch as wide as it is on the ground, and the player's own sign beside it.</summary>
        void Dress(MapMark m, View v)
        {
            if (placesTold.Count == 0) return; var t = PlaceTold(m); bool vague = t != null && S(t, "depth") == "guessed";
            if (vague) { v.sign.sprite = MapInk.Haze; v.sign.rectTransform.sizeDelta = Vector2.one * (2f * Wide / plan.scale); }
            Image f; bool has = flags.TryGetValue(m, out f), signed = t != null && S(t, "sign").Length > 0; if (!signed) { if (has) f.enabled = false; return; }
            if (!has) flags[m] = f = Piece("Sign", layer, MapInk.Flag, 18); f.enabled = true; f.rectTransform.anchoredPosition = new Vector2(m.x + 10f, m.y + 21f);
        }
        void Undress(MapMark m) { Image f; if (flags.TryGetValue(m, out f)) f.enabled = false; }

        /// <summary>The words of a sign, while the pointer is on it or on its mark.</summary>
        void Point()
        {
            if (flags.Count == 0) return; string says = ""; Vector2 at = Vector2.zero;
            if (!byKeys && !dragging && !Over()) { var p = Pointer(); foreach (var f in flags) if (f.Value.enabled && Vector2.Distance(p, new Vector2(f.Key.x + 6f, f.Key.y + 12f)) < 20f) { says = S(PlaceTold(f.Key), "sign"); at = new Vector2(f.Key.x + 24f, f.Key.y + 30f); } }
            if (pointed == null) { if (says == "") return; pointed = hud.Written(layer, 19, Paper.Cinnabar, FontStyle.Italic, TextAnchor.MiddleLeft); pointed.rectTransform.sizeDelta = new Vector2(420, 26); pointed.rectTransform.pivot = new Vector2(0f, 0.5f); }
            pointed.enabled = says != ""; if (says != "") { if (pointed.text != says) pointed.text = says; pointed.rectTransform.anchoredPosition = at; pointed.transform.SetAsLastSibling(); }
        }

        /// <summary>A patch is pointed at anywhere in it, not only in its middle.</summary>
        MapMark InPatch(float x, float y)
        {
            foreach (var m in drawn) if (m.shown && Vague(m) && (m.x - x) * (m.x - x) + (m.y - y) * (m.y - y) < Wide * Wide / (plan.scale * plan.scale)) return m; return null;
        }

        // ------------------------------------------------------------ its card

        void AskPlace(MapMark m)
        {
            placePage = null; placePick = 0; placeTurns++; var t = PlaceTold(m); if (t == null || !keeper.Living) return; keeper.Engine.Speak("place", S(t, "id"), v => Turned(m, v));
        }
        void Turned(MapMark m, JsonValue v) { placeBusy = false; if (root == null || chosen != m) return; var p = v?["page"]; placePage = p != null && p.IsObject ? p : null; placePick = 0; placeTurns++; cardSays = null; }
        void PressPlace(string button)
        {
            var m = chosen; var t = PlaceTold(m); if (t == null || placeBusy) return; placeBusy = true;
            keeper.Engine.Reply("place", S(t, "id"), button, v => { Turned(m, v); if (v?["error"] != null) hud.Toast(S(v, "toast").Length > 0 ? S(v, "toast") : "That could not be done just now."); if (button.StartsWith("sign:", StringComparison.Ordinal) && keeper.Living) keeper.Engine.AskMapWords(); });
        }
        /// <summary>The list of signs is open.</summary>
        bool Signing { get { return placePage != null && placePage["buttons"] != null && placePage["buttons"].Items.Count > 1; } }

        void PlaceLines()
        {
            if (placePage == null) return; foreach (var l in placePage["text"].Items) if (l.AsString().Length > 0) hud.Line(card, l.AsString()); foreach (var l in placePage["notes"].Items) hud.CardAside(card, l.AsString());
        }

        /// <summary>One button, or the whole list of signs: with the mouse any of them, with the keys one after the other and then that one.</summary>
        void PlaceButtons()
        {
            if (placePage == null || placePage["buttons"] == null) return; var list = placePage["buttons"].Items; int n = list.Count; if (n == 0) return; placePick = Mathf.Clamp(placePick, 0, n - 1);
            if (n > 1) hud.CardAside(card, hud.controls.Label(second) + "  the next     " + hud.controls.Label(go) + "  take it");
            for (int i = 0; i < n; i++)
            {
                string id = S(list[i], "id"), label = S(list[i], "label"); bool key = n == 1 && other == null; if (key) other = () => PressPlace(id);
                var b = hud.Button(card, (key ? hud.controls.Label(second) + "   " : "") + label, () => { if (!busy && !Carried) PressPlace(id); }); if (n > 1) Hud.Chosen(b, i == placePick);
            }
            if (n > 1) { other = () => { placePick = (placePick + 1) % n; placeTurns++; cardSays = null; }; first = () => PressPlace(S(list[placePick], "id")); }
        }
    }
}
