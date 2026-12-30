// A small dial in the corner: where north is, and which way a place marked on the map lies and how far. Nothing else; it can be
// put away in the settings. Where the height of the place is known it says whether it lies above or below, for on a mountain "300 m" may be the next yard down. It sits on a canvas of its own, so its turning redraws only itself, and it is only touched when it has turned.
using System;
using System.Globalization;
using System.IO;
using AscendantDao.Crossplay;
using UnityEngine;
using UnityEngine.UI;

namespace AscendantDao.Game
{
    public sealed class Compass : MonoBehaviour
    {
        public SaveKeeper keeper;
        /// <summary>The place marked on the map, or null. Kept beside the save on this PC, never in it.</summary>
        public MapMark Goal { get; private set; }

        GameObject all; RectTransform dial, pin; GameObject pinShown; Text words;
        float turned = -999f, pointed = -999f, nextLook, high = float.NaN; int told = -1, side; bool wrongLevel;

        /// <summary>For a spot close by (LentWork.Below): how near one has to come to be there. The whole dial counts in tens of metres.</summary>
        public const float Close = 5.5f;
        const float There = 25f; float there = There;

        bool read;

        /// <summary>`at`: how high the place lies, if anybody knows (MapScreen.Marks.cs); else that of the place itself, once found.</summary>
        public void Mark(MapMark m, float at = float.NaN, float near = There) { read = true; Goal = m; high = at; there = near; side = 0; wrongLevel = false; if (m != null && float.IsNaN(high)) { var p = keeper.Spot(m.region, m.id); if (p != null && !p.underground && keeper.Found(p)) high = p.at.y; } Write(); Show(); }

        void Show() { var m = Goal; told = -1; pointed = -999f; nextLook = 0f; if (all != null) { pinShown.SetActive(m != null); words.text = ""; } }

        void Build()
        {
            all = new GameObject("Compass", typeof(RectTransform), typeof(Canvas)); all.transform.SetParent(keeper.Hud.Root, false); all.transform.SetAsFirstSibling();
            var r = (RectTransform)all.transform; r.anchorMin = r.anchorMax = r.pivot = Vector2.one; r.anchoredPosition = new Vector2(-30, -26); r.sizeDelta = new Vector2(300, 124);
            var wash = Piece("Wash", r, new Vector2(0, 0), 118); Paper.AsWash(wash); wash.color = new Color(Paper.Wash.r, Paper.Wash.g, Paper.Wash.b, 0.45f);
            var d = Piece("Dial", r, new Vector2(-19, -19), 80); d.sprite = MapInk.Dial; d.raycastTarget = false; dial = d.rectTransform; dial.pivot = Vector2.one * 0.5f; dial.anchoredPosition = new Vector2(-59, -59);
            var turn = new GameObject("Way", typeof(RectTransform)); turn.transform.SetParent(dial, false); pin = (RectTransform)turn.transform; pin.sizeDelta = Vector2.zero;
            var p = new GameObject("Pin", typeof(RectTransform), typeof(Image)); p.transform.SetParent(pin, false); var i = p.GetComponent<Image>(); i.sprite = MapInk.Pin; i.raycastTarget = false; i.rectTransform.sizeDelta = Vector2.one * 15; i.rectTransform.anchoredPosition = new Vector2(0, 34); pinShown = p;
            words = keeper.Hud.Written(r, 18, Paper.Pale, FontStyle.Normal, TextAnchor.UpperRight); var edge = words.GetComponent<Outline>(); edge.effectColor = new Color(0, 0, 0, 0.8f); edge.effectDistance = new Vector2(1.2f, -1.2f);
            var w = words.rectTransform; w.anchorMin = w.anchorMax = w.pivot = Vector2.one; w.anchoredPosition = new Vector2(-10, -112); w.sizeDelta = new Vector2(280, 24);
            Show();
        }

        string Kept { get { var s = keeper.Session; return s == null || s.Account == null ? null : Path.Combine(s.Account.Dir, "goal-slot" + s.Slot + ".txt"); } }

        /// <summary>One line: land, id, metres east and north, name. Lost, it is only a mark to set again.</summary>
        void Write()
        {
            var file = Kept; if (file == null) return;
            try { if (Goal == null) File.Delete(file); else File.WriteAllText(file, string.Join("\t", Goal.region, Goal.id, Goal.east.ToString("R", CultureInfo.InvariantCulture), Goal.north.ToString("R", CultureInfo.InvariantCulture), Goal.title)); }
            catch (Exception e) when (e is IOException || e is UnauthorizedAccessException) { Debug.LogWarning("[Compass] the mark is not kept: " + e.Message); }
        }

        /// <summary>The mark of the last visit. Where the land has been built anew since, the place is where it stands now.</summary>
        void Read()
        {
            var file = Kept; if (file == null) return; read = true; there = There;
            try
            {
                if (!File.Exists(file)) return; var w = File.ReadAllText(file).Split('\t'); float e, n;
                if (w.Length != 5 || !float.TryParse(w[2], NumberStyles.Float, CultureInfo.InvariantCulture, out e) || !float.TryParse(w[3], NumberStyles.Float, CultureInfo.InvariantCulture, out n)) return;
                var p = keeper.Spot(w[0], w[1]); if (p != null) { e = -p.centre.x; n = -p.centre.z; } // its middle, as on the map; `at` is only where one is set down
                Goal = new MapMark { region = w[0], id = w[1], east = e, north = n, title = w[4] }; Show();
            }
            catch (Exception e) when (e is IOException || e is UnauthorizedAccessException) { Debug.LogWarning("[Compass] the last mark cannot be read: " + e.Message); }
        }

        /// <summary>For the check: as if the game had just been started.</summary>
        public void Anew() { Goal = null; read = false; Show(); }

        static Image Piece(string name, Transform on, Vector2 at, float size)
        {
            var go = new GameObject(name, typeof(RectTransform), typeof(Image)); go.transform.SetParent(on, false);
            var r = (RectTransform)go.transform; r.anchorMin = r.anchorMax = r.pivot = Vector2.one; r.anchoredPosition = at; r.sizeDelta = Vector2.one * size; return go.GetComponent<Image>();
        }

        void LateUpdate()
        {
            var hud = keeper.Hud; if (hud == null || hud.controls == null) return;
            if (!read) Read();
            bool show = Settings.Compass && !hud.MenuOpen && !Bare.On;
            if (all == null) { if (!show) return; Build(); }
            if (all.activeSelf != show) all.SetActive(show);
            if (!show) return;
            // Unity's x runs west and its z south here, so a camera that looks along +z looks south.
            float heading = keeper.rig.follow.yaw + 180f;
            if (Mathf.Abs(Mathf.DeltaAngle(heading, turned)) > 0.4f) { turned = heading; dial.localEulerAngles = new Vector3(0, 0, heading); }
            if (Goal == null || Time.unscaledTime < nextLook) return;
            nextLook = Time.unscaledTime + 0.25f;
            var at = MapScreen.Standing(keeper.rig); float east = Goal.east + at.x, north = Goal.north + at.z, far = Mathf.Sqrt(east * east + north * north);
            float way = Mathf.Atan2(east, north) * Mathf.Rad2Deg; if (Mathf.Abs(Mathf.DeltaAngle(way, pointed)) > 0.5f) { pointed = way; pin.localEulerAngles = new Vector3(0, 0, -way); }
            int tens = far < 1000f ? Mathf.RoundToInt(far / 10f) * 10 : Mathf.RoundToInt(far / 100f) * 100;
            int lies = float.IsNaN(high) || Goal.region != TileStreamer.HereId ? 0 : there < There ? (Mathf.Abs(high - at.y) < 2f ? 0 : high > at.y ? 1 : -1) : MapHeight.Side(high - at.y);
            if (tens == told && lies == side) return;
            told = tens; side = lies; words.text = Goal.title + "  " + (tens < 1000 ? tens + " m" : (tens / 1000f).ToString("0.0") + " km") + (lies > 0 ? ", above" : lies < 0 ? ", below" : "");
            if (far < 25f && lies != 0) { if (!wrongLevel) hud.Toast(Goal.title + " lies " + (lies > 0 ? "above" : "below") + " you here."); wrongLevel = true; return; } // over it or under it is not there
            if (far < there) { hud.Toast("You have come to " + Goal.title + "."); Mark(null); }
        }
    }
}
