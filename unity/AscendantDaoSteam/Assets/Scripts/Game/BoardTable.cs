// A game of chess, played: the whole screen is the board, seen from above, and beside it a sheet with who sits across, what they said and what
// can be done besides moving. Everything it knows it was told by the engine (src/steam/works/board/pages.ts); it sends back a move or the button of a
// page and draws what comes of it. While they think it asks again and again, a little time apart, for the engine looks only so far at once.
//
// Keys: the arrows, W A S D, the left stick or the cross move the cursor; Enter, E or the south button takes a piece up and puts it down; Tab or a
// shoulder button goes over to the sheet and back; Back puts a piece down again, and then leaves the table. The mouse points and clicks. A
// game that is left stands as it is: every move is in the save as it is made.
using System;
using System.Collections.Generic;
using AscendantDao.Crossplay;
using UnityEngine;
using UnityEngine.EventSystems;
using UnityEngine.InputSystem;
using UnityEngine.UI;

namespace AscendantDao.Game
{
    [DefaultExecutionOrder(-40)] // as the map: after Rig, before the menus look at the same keys
    public sealed class BoardTable : MonoBehaviour
    {
        /// <summary>The time a move takes to slide, before they are asked for the first time, and between askings; and after how long an answer that never came is not waited for.</summary>
        const float Slides = 0.22f, First = 0.55f, Again = 0.3f, Lost = 12f, Unread = 0.3f;

        static BoardTable here;
        SaveKeeper keeper; Hud hud; string kind, id; Action<JsonValue> back;
        InputActionMap keys; InputAction move, use, other, click;
        RectTransform root; BoardInk ink; Transform sheet; BoardView view; JsonValue page; Text point; readonly List<UnityEngine.UI.Button> buttons = new List<UnityEngine.UI.Button>();
        string words = "", pointed, wanted; bool asking, onSheet; float askAt, askedAt, came, shown, gap, held; Vector2 size, step, mouse; int asked;

        /// <summary>A board is on the screen.</summary>
        public static bool Up { get { return here != null && here.root != null; } }

        /// <summary>
        /// Lays the board of a page on the table. `v` is the engine's whole answer, whose page has a `board`; `kind` and `id` are whom it was asked of; `back`
        /// is given the first answer that has no board on it, when the table has been cleared: the page that shows next.
        /// </summary>
        public static bool Open(SaveKeeper keeper, string kind, string id, JsonValue v, Action<JsonValue> back)
        {
            var p = v != null ? v["page"] : null; if (keeper == null || keeper.Hud == null || BoardView.Of(p, null) == null) return false;
            if (here == null) { here = keeper.gameObject.AddComponent<BoardTable>(); here.Keys(); }
            here.Clear(); here.keeper = keeper; here.hud = keeper.Hud; here.kind = kind; here.id = id; here.back = back; here.words = ""; here.onSheet = false;
            here.root = here.hud.OpenWhole("Board", here.Back); here.keys.Enable(); here.Show(p); return true;
        }

        void Keys()
        {
            keys = new InputActionMap("Board"); move = keys.AddAction("Move", InputActionType.Value);
            move.AddCompositeBinding("2DVector").With("Up", "<Keyboard>/w").With("Down", "<Keyboard>/s").With("Left", "<Keyboard>/a").With("Right", "<Keyboard>/d");
            move.AddCompositeBinding("2DVector").With("Up", "<Keyboard>/upArrow").With("Down", "<Keyboard>/downArrow").With("Left", "<Keyboard>/leftArrow").With("Right", "<Keyboard>/rightArrow");
            move.AddBinding("<Gamepad>/leftStick"); move.AddBinding("<Gamepad>/dpad");
            use = keys.AddAction("Use", InputActionType.Button); foreach (var b in new[] { "<Keyboard>/enter", "<Keyboard>/numpadEnter", "<Keyboard>/e", "<Keyboard>/space", "<Gamepad>/buttonSouth" }) use.AddBinding(b);
            other = keys.AddAction("Sheet", InputActionType.Button); foreach (var b in new[] { "<Keyboard>/tab", "<Gamepad>/rightShoulder", "<Gamepad>/leftShoulder" }) other.AddBinding(b);
            click = keys.AddAction("Click", InputActionType.Button, "<Mouse>/leftButton");
        }

        void OnDestroy() { if (keys != null) keys.Dispose(); if (here == this) here = null; }

        void Clear() { if (keys != null) keys.Disable(); root = null; view = null; ink = null; wanted = null; sheet = null; point = null; buttons.Clear(); asking = false; asked++; }

        /// <summary>Back: first what is in the hand is put down, then the board has the keys again, then the table is left.</summary>
        bool Back()
        {
            if (view != null && view.Drop()) { Draw(); return true; }
            if (onSheet) { Turn(false); return true; }
            return false;
        }

        // ------------------------------------------------------------ what the engine says

        void Show(JsonValue p)
        {
            var before = view; page = p; view = BoardView.Of(p, before); if (before != null && before.Thinking && view.Thinking && before.moves == view.moves) { askAt = Time.unscaledTime + Again; ink.Show(view, gap, !onSheet); return; }
            came = Time.unscaledTime;
            // What somebody said stays until the next move of one's own, or until they say something else.
            var said = ""; foreach (var l in Items(p, "text")) said += (said.Length > 0 ? "\n\n" : "") + l.AsString(); if (said.Length > 0) words = said;
            bool moved = view.to >= 0 && before != null && view.moves > before.moves; shown = moved && !Settings.CalmCamera ? came : came - 9f; if (moved) SoundBook.Play("act.page");
            askAt = came + First; pointed = null; Sheet(); Draw();
        }

        static readonly List<JsonValue> nothing = new List<JsonValue>();
        static List<JsonValue> Items(JsonValue p, string list) { var v = p[list]; return v != null && v.IsArray ? v.Items : nothing; }
        static string S(JsonValue v, string key) { var x = v != null ? v[key] : null; return x != null ? x.AsString() ?? "" : ""; }

        /// <summary>One press at a time; one that is made while an answer is on its way is not lost, but waits for it. What comes of it is drawn, or, when it has no board on it, belongs to whoever opened the table.</summary>
        void Press(string button)
        {
            if (button.Length == 0) return; if (asking) { if (button != view.think) wanted = button; return; } asking = true; askedAt = Time.unscaledTime; int mine = ++asked;
            keeper.Engine.Reply(kind, id, button, v =>
            {
                if (mine != asked || root == null) return; asking = false; if (v == null) { askAt = Time.unscaledTime + 1f; return; }
                var p = v["page"]; string toast = S(v, "toast"); if (BoardView.Of(p, null) != null) { if (toast.Length > 0) hud.Toast(toast); Show(p); if (wanted != null) { string next = wanted; wanted = null; Press(next); } return; }
                if (p == null || !p.IsObject) { if (toast.Length > 0) { hud.Toast(toast); askAt = Time.unscaledTime + 1f; return; } }
                var then = back; Leave(); if (then != null) then(v);
            });
        }

        void Leave() { bool mine = hud.WholeOpen; Clear(); if (mine) hud.Close(); }

        // ------------------------------------------------------------ what is seen

        /// <summary>The sheet beside the board. It is made anew with every page, but not while they only think on.</summary>
        void Sheet()
        {
            if (sheet != null) { sheet.gameObject.SetActive(false); Destroy(sheet.gameObject); } buttons.Clear(); point = null; size = hud.Size; float wide = Mathf.Clamp(size.x * 0.29f, 360f, 560f);
            float room = Mathf.Min((size.x - wide - 108f) / 9.3f, (size.y - 56f) / 10.3f); gap = Mathf.Max(24f, room);
            if (ink == null) { var go = new GameObject("Board", typeof(RectTransform), typeof(CanvasRenderer), typeof(BoardInk)); go.transform.SetParent(root, false); ink = go.GetComponent<BoardInk>(); ink.raycastTarget = false; }
            var r = ink.rectTransform; r.anchorMin = r.anchorMax = new Vector2(0, 0.5f); r.pivot = new Vector2(0.5f, 0.5f); r.anchoredPosition = new Vector2((size.x - wide - 36f) * 0.5f, 0); r.sizeDelta = new Vector2(gap * 9.3f, gap * 10.3f);
            sheet = hud.Side(root, S(page, "title"), wide);
            hud.Line(sheet, view.Thinking ? "They are thinking…" : S(page, "sub"), view.Yours ? Paper.Cinnabar : Paper.Ink); if (words.Length > 0) hud.Line(sheet, words);
            foreach (var n in Items(page, "notes")) hud.Aside(sheet, n.AsString());
            if (view.took.Length > 0) hud.Aside(sheet, "You have lost " + view.Lost(true) + ". They have lost " + view.Lost(false) + ".");
            point = hud.Line(sheet, " ", Paper.Jade);
            foreach (var b in Items(page, "buttons"))
            {
                string to = S(b, "id"), under = S(b, "under"); if (to == view.think) continue; var can = b["can"];
                var go = hud.Button(sheet, S(b, "label"), () => { if (Time.unscaledTime >= came + Unread) Press(to); }); go.name = to; go.interactable = can != null && can.Kind == JsonKind.Bool && can.Bool; if (go.interactable) buttons.Add(go); if (under.Length > 0) hud.Aside(sheet, under);
            }
            for (int i = 0; i < buttons.Count; i++) buttons[i].navigation = new Navigation { mode = Navigation.Mode.Explicit, selectOnUp = i > 0 ? buttons[i - 1] : null, selectOnDown = i + 1 < buttons.Count ? buttons[i + 1] : null };
            hud.Aside(sheet, Controls.UsingGamepad ? "Stick or cross: the cursor.   South: take up, put down.   Shoulder: these words." : "Arrows or mouse: the cursor.   Enter: take up, put down.   Tab: these words.");
            Turn(view.Over || onSheet && !view.Yours);
        }

        /// <summary>The keys go over to the sheet, or back to the board. On the sheet they are the menus' own.</summary>
        void Turn(bool toSheet)
        {
            onSheet = toSheet && buttons.Count > 0; if (EventSystem.current != null) EventSystem.current.SetSelectedGameObject(onSheet ? buttons[0].gameObject : null); Draw();
        }

        void Draw()
        {
            if (ink == null || view == null) return; ink.Show(view, gap, !onSheet);
            string w = view.Words(view.Cursor), say = view.Said.Length > 0 ? view.Said : w.Length == 0 ? view.Goes(view.Cursor) ? "It may go here." : " " : view.Held >= 0 && view.Goes(view.Cursor) ? w + ". You can take it." : w + ". " + BoardView.How(view.at[view.Cursor]);
            if (point != null && say != pointed) { point.text = pointed = say; }
        }

        // ------------------------------------------------------------ the keys

        void Update()
        {
            if (view == null) return;
            if (root == null) { Clear(); return; } // closed by Back, or by something that closes every menu
            if (!hud.WholeOpen) return; // something lies over it
            float now = Time.unscaledTime; ink.Slide(Mathf.Clamp01((now - shown) / Slides));
            if ((hud.Size - size).sqrMagnitude > 1f) { Sheet(); Draw(); } // the window or the size of the letters is another
            Fit();
            if (asking && now > askedAt + Lost) { asking = false; asked++; askAt = now; }
            if (!asking && view.Thinking && now >= askAt) { Press(view.think); return; }
            if (other.WasPressedThisFrame()) { Turn(!onSheet); return; }
            Point(); if (onSheet) return; Step(now);
            if (use.WasPressedThisFrame()) Take();
        }

        void Take()
        {
            if (asking || Time.unscaledTime < came + Unread * 0.5f) return; string to = view.Use(); Draw(); if (to == null) return; words = ""; Press(to);
        }

        /// <summary>One point at a press, and on and on while it is held.</summary>
        void Step(float now)
        {
            var v = move.ReadValue<Vector2>(); var to = new Vector2(Mathf.Abs(v.x) > 0.5f ? Mathf.Sign(v.x) : 0f, Mathf.Abs(v.y) > 0.5f ? Mathf.Sign(v.y) : 0f);
            if (to == Vector2.zero) { step = to; return; } if (to == step && now < held) return; held = now + (to == step ? 0.11f : 0.32f); step = to; view.Step((int)to.x, (int)to.y); Draw();
        }

        void Point()
        {
            var m = Mouse.current; if (m == null) return; var at = m.position.ReadValue(); bool pressed = click.WasPressedThisFrame(); if (!pressed && (at - mouse).sqrMagnitude < 1f) return; mouse = at; Vector2 local;
            if (!RectTransformUtility.ScreenPointToLocalPointInRectangle(ink.rectTransform, at, null, out local)) return; int p = ink.PointAt(local); if (p < 0) return;
            if (onSheet) { if (!pressed) return; Turn(false); } if (p != view.Cursor) { view.Point(p); Draw(); } if (pressed) Take();
        }

        /// <summary>Words that are longer than the screen is high, with large letters, are drawn smaller and not cut off.</summary>
        void Fit()
        {
            if (sheet == null) return; var r = (RectTransform)sheet; float room = size.y - 72f, tall = r.rect.height, s = tall > room && room > 0f ? room / tall : 1f; if (Mathf.Abs(r.localScale.x - s) > 0.002f) r.localScale = new Vector3(s, s, 1f);
        }
    }
}
