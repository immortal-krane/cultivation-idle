// The heads-up card, the prompt, and the menus (idle, map, settings), built in code.
//
// Focus rules (the brief, part 6): opening a menu disables the World controls and selects the menu's
// first control, so keyboard and controller land somewhere; closing it gives the World controls back
// and locks the mouse to the camera again. Back (Esc, East button) closes the top menu. Text scales
// with the text size setting. Colours follow the web game's dark card (ink on paper is a later pass).
using System;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.EventSystems;
using UnityEngine.InputSystem.UI;
using UnityEngine.UI;

namespace AscendantDao.Game
{
    public sealed class Hud : MonoBehaviour
    {
        Font font;
        Canvas canvas;
        CanvasScaler scaler;
        Text cardTitle, cardLines, prompt, toast, syncLine;
        float toastUntil;
        readonly Stack<GameObject> open = new Stack<GameObject>();
        public Controls controls;
        public Action<bool> onMenu;
        public bool MenuOpen { get { return open.Count > 0; } }
        /// <summary>The open menu asks for something that cannot be left unanswered: Back does not close it.</summary>
        public bool mustAnswer;

        static readonly Color Card = new Color(0.07f, 0.06f, 0.06f, 0.86f);
        static readonly Color MenuCard = new Color(0.07f, 0.06f, 0.06f, 0.97f); // read at length, over anything
        static readonly Color Ink = new Color(0.95f, 0.92f, 0.85f, 1f);
        static readonly Color Muted = new Color(0.80f, 0.76f, 0.68f, 1f);
        static readonly Color Gold = new Color(0.86f, 0.70f, 0.38f, 1f);
        static readonly Color ButtonBg = new Color(0.20f, 0.16f, 0.13f, 0.95f);
        static readonly Color ButtonHi = new Color(0.55f, 0.20f, 0.14f, 1f);

        public void Build()
        {
            font = Resources.GetBuiltinResource<Font>("LegacyRuntime.ttf");
            var go = new GameObject("Hud", typeof(Canvas), typeof(CanvasScaler), typeof(GraphicRaycaster));
            go.transform.SetParent(transform, false);
            canvas = go.GetComponent<Canvas>();
            canvas.renderMode = RenderMode.ScreenSpaceOverlay;
            scaler = go.GetComponent<CanvasScaler>();
            scaler.uiScaleMode = CanvasScaler.ScaleMode.ScaleWithScreenSize;
            scaler.referenceResolution = new Vector2(1920, 1080);
            scaler.matchWidthOrHeight = 0.5f;
            if (FindAnyObjectByType<EventSystem>() == null)
            {
                var es = new GameObject("EventSystem", typeof(EventSystem), typeof(InputSystemUIInputModule));
                es.GetComponent<InputSystemUIInputModule>().AssignDefaultActions();
            }
            var card = Panel(go.transform, "Card", new Vector2(0, 1), new Vector2(24, -24), new Vector2(520, 200));
            cardTitle = Label(card, "", 34, Gold, FontStyle.Bold);
            cardLines = Label(card, "", 22, Ink);
            syncLine = Label(card, "", 19, Muted);
            prompt = Label(go.transform, "", 26, Ink, FontStyle.Bold, TextAnchor.MiddleCenter);
            Place(prompt.rectTransform, new Vector2(0.5f, 0), new Vector2(0, 120), new Vector2(900, 50));
            Backdrop(prompt.gameObject);
            toast = Label(go.transform, "", 24, Ink, FontStyle.Normal, TextAnchor.MiddleCenter);
            Place(toast.rectTransform, new Vector2(0.5f, 1), new Vector2(0, -24), new Vector2(760, 96));
            Backdrop(toast.gameObject);
            prompt.gameObject.SetActive(false);
            toast.gameObject.SetActive(false);
            help = Label(go.transform, "", 18, Muted, FontStyle.Normal, TextAnchor.MiddleLeft);
            Place(help.rectTransform, new Vector2(0, 0), new Vector2(24, 24), new Vector2(900, 30));
            var edge = help.gameObject.AddComponent<Outline>(); // no panel behind it: readable on pale stone too
            edge.effectColor = new Color(0, 0, 0, 0.9f); edge.effectDistance = new Vector2(1.5f, -1.5f);
            help.color = Ink;
            ApplyTextScale();
        }

        public void ApplyTextScale() { if (scaler != null) scaler.scaleFactor = 1; scaler.referenceResolution = new Vector2(1920, 1080) / Settings.TextScale; }

        Text help;

        /// <summary>The line of keys at the bottom, named for the device last used.</summary>
        public void Help()
        {
            if (help == null || controls == null) return;
            var c = controls;
            help.text = c.Label(c.IdleMenu) + " card   " + c.Label(c.Map) + " map   " + c.Label(c.Settings) + " settings   " + c.Label(c.Interact) + " use   " + c.Label(c.Draw) + " sword   " + c.Label(c.Run) + " run";
        }

        /// <summary>The same line for the streamed world: its one menu, once there is a cultivator to open it for.</summary>
        public void HelpWorld(bool menu, bool flying)
        {
            if (help == null || controls == null) return;
            var c = controls;
            if (flying) { help.text = "Space up   C down   " + c.Label(c.Run) + " faster   " + c.Label(c.Fly) + " land"; return; }
            help.text = (menu ? c.Label(c.IdleMenu) + " cultivation   " : "") + c.Label(c.Interact) + " ride   " + c.Label(c.Draw) + " sword   " + c.Label(c.Run) + " run" + (Controls.UsingGamepad ? "" : "   " + c.Label(c.Fly) + " fly");
        }

        public void SetCard(string title, string lines, string sync) { cardTitle.text = title; cardLines.text = lines; syncLine.text = sync; }

        public void Prompt(string text)
        {
            bool show = !string.IsNullOrEmpty(text) && !MenuOpen;
            prompt.gameObject.SetActive(show);
            if (show) prompt.text = (controls != null ? controls.Label(controls.Interact) : "E") + "   " + text;
        }

        public void Toast(string text, float seconds = 5f)
        {
            toast.text = text;
            toast.gameObject.SetActive(true);
            toastUntil = Time.unscaledTime + seconds;
        }

        void Update()
        {
            if (toast != null && toast.gameObject.activeSelf && Time.unscaledTime > toastUntil) toast.gameObject.SetActive(false);
            if (controls == null) return;
            if (controls.Back.WasPressedThisFrame() && MenuOpen && !mustAnswer) Close();
            if (MenuOpen) { ByLines(open.Peek().transform); Fit((RectTransform)open.Peek().transform); }
            // Keep keyboard and controller focus inside the open menu.
            if (MenuOpen && EventSystem.current != null && (EventSystem.current.currentSelectedGameObject == null || !EventSystem.current.currentSelectedGameObject.activeInHierarchy))
            {
                var first = open.Peek().GetComponentInChildren<Selectable>();
                if (first != null) EventSystem.current.SetSelectedGameObject(first.gameObject);
            }
        }

        // ------------------------------------------------------------ menus

        /// <summary>Open a menu: a titled panel with rows of controls. The first control takes focus.</summary>
        public Transform OpenMenu(string title, string note = null, float wide = 820)
        {
            var panel = Panel(canvas.transform, title, new Vector2(0.5f, 0.5f), Vector2.zero, new Vector2(wide, 0));
            panel.GetComponent<RectTransform>().pivot = new Vector2(0.5f, 0.5f);
            panel.GetComponent<Image>().color = MenuCard;
            Label(panel, title, 32, Gold, FontStyle.Bold);
            if (note != null) Label(panel, note, 21, Muted);
            open.Push(panel.gameObject);
            prompt.gameObject.SetActive(false);
            controls.MenuOpen(true);
            if (onMenu != null) onMenu(true);
            Cursor.lockState = CursorLockMode.None;
            Cursor.visible = true;
            return panel;
        }

        public void Close()
        {
            if (!MenuOpen) return;
            Destroy(open.Pop());
            if (MenuOpen) return;
            controls.MenuOpen(false);
            if (onMenu != null) onMenu(false);
            if (EventSystem.current != null) EventSystem.current.SetSelectedGameObject(null);
            Cursor.lockState = CursorLockMode.Locked;
            Cursor.visible = false;
        }

        /// <summary>A menu taller than the screen (late in a long life, or large text) is drawn smaller, never cut off.</summary>
        void Fit(RectTransform panel)
        {
            float room = ((RectTransform)canvas.transform).rect.height - 32, tall = panel.rect.height;
            float s = tall > room && room > 0 ? room / tall : 1;
            if (Mathf.Abs(panel.localScale.x - s) > 0.002f) panel.localScale = new Vector3(s, s, 1);
            MenuSize = tall.ToString("0") + " of " + room.ToString("0") + (s < 1 ? ", drawn at " + (s * 100).ToString("0") + "%" : "");
        }

        /// <summary>The open menu's height against the screen's, for the checks.</summary>
        public string MenuSize { get; private set; }

        static readonly List<Selectable> found = new List<Selectable>();
        static readonly List<List<Selectable>> lines = new List<List<Selectable>>();

        /// <summary>
        /// Up and down go a line at a time, left and right along it. Left to itself Unity goes to whichever button it
        /// reckons nearest, and passes whole rows by: from the name to a race, over man or woman.
        /// </summary>
        static void ByLines(Transform panel)
        {
            int n = 0;
            for (int i = 0; i < panel.childCount; i++)
            {
                panel.GetChild(i).GetComponentsInChildren(found);
                found.RemoveAll(cannot);
                if (found.Count == 0) continue;
                if (lines.Count == n) lines.Add(new List<Selectable>());
                lines[n].Clear(); lines[n++].AddRange(found);
            }
            for (int i = 0; i < n; i++)
                for (int j = 0; j < lines[i].Count; j++)
                {
                    var s = lines[i][j];
                    s.navigation = new Navigation
                    {
                        mode = Navigation.Mode.Explicit,
                        selectOnUp = i > 0 ? Under(lines[i - 1], s) : null,
                        selectOnDown = i + 1 < n ? Under(lines[i + 1], s) : null,
                        selectOnLeft = j > 0 ? lines[i][j - 1] : null,
                        selectOnRight = j + 1 < lines[i].Count ? lines[i][j + 1] : null,
                    };
                }
        }

        static readonly Predicate<Selectable> cannot = s => !s.IsInteractable();

        /// <summary>The one in that line most nearly above or below; the first, when two are as near.</summary>
        static Selectable Under(List<Selectable> line, Selectable from)
        {
            Selectable best = null;
            float near = float.MaxValue, x = Middle(from);
            foreach (var s in line) { float d = Mathf.Abs(Middle(s) - x); if (d < near - 1f) { near = d; best = s; } }
            return best;
        }

        static float Middle(Selectable s) { var r = (RectTransform)s.transform; return r.TransformPoint(r.rect.center).x; }

        public void CloseAll() { while (MenuOpen) Close(); }

        public Text Line(Transform panel, string text, Color? colour = null) { return Label(panel, text, 22, colour ?? Ink); }

        public Button Button(Transform panel, string text, Action onClick)
        {
            var go = new GameObject(text, typeof(RectTransform), typeof(Image), typeof(Button), typeof(LayoutElement));
            go.transform.SetParent(panel, false);
            go.GetComponent<LayoutElement>().preferredHeight = 54;
            // White, so the colours below are the colours seen: they are multiplied by the picture's own.
            go.GetComponent<Image>().color = Color.white;
            var b = go.GetComponent<Button>();
            var colours = b.colors;
            colours.normalColor = ButtonBg;
            colours.highlightedColor = ButtonHi;
            colours.selectedColor = ButtonHi;
            colours.pressedColor = new Color(0.40f, 0.14f, 0.10f, 1f);
            colours.disabledColor = new Color(0.13f, 0.11f, 0.10f, 0.95f);
            b.colors = colours;
            b.onClick.AddListener(() => onClick());
            var t = Label(go.transform, text, 24, Ink, FontStyle.Normal, TextAnchor.MiddleCenter);
            Stretch(t.rectTransform);
            if (open.Count > 0 && open.Peek().transform == panel && EventSystem.current != null && panel.GetComponentsInChildren<Selectable>().Length == 1)
                EventSystem.current.SetSelectedGameObject(go);
            return b;
        }

        /// <summary>A line to type in.</summary>
        public InputField Field(Transform panel, string empty, string value, int max, Action<string> onChange)
        {
            var go = new GameObject("Field", typeof(RectTransform), typeof(Image), typeof(InputField), typeof(LayoutElement));
            go.transform.SetParent(panel, false);
            go.GetComponent<LayoutElement>().preferredHeight = 54;
            var text = Label(go.transform, "", 24, Ink, FontStyle.Normal, TextAnchor.MiddleLeft);
            var hint = Label(go.transform, empty, 24, Muted, FontStyle.Italic, TextAnchor.MiddleLeft);
            foreach (var t in new[] { text, hint })
            {
                Stretch(t.rectTransform);
                t.rectTransform.offsetMin = new Vector2(18, 0); t.rectTransform.offsetMax = new Vector2(-18, 0);
                t.horizontalOverflow = HorizontalWrapMode.Overflow;
            }
            text.supportRichText = false;
            var f = go.GetComponent<InputField>();
            f.textComponent = text; f.placeholder = hint; f.characterLimit = max; f.text = value;
            f.customCaretColor = true; f.caretColor = Gold; f.caretWidth = 2;
            var colours = f.colors;
            colours.normalColor = colours.highlightedColor = colours.pressedColor = ButtonBg;
            colours.selectedColor = new Color(0.30f, 0.24f, 0.19f, 1f);
            f.colors = colours;
            f.onValueChanged.AddListener(v => onChange(v));
            if (EventSystem.current != null && panel.GetComponentsInChildren<Selectable>().Length == 1) EventSystem.current.SetSelectedGameObject(go);
            return f;
        }

        /// <summary>Show a button as the one chosen (a gold strip at its side), or not.</summary>
        public static void Chosen(Button b, bool chosen)
        {
            // A strip of its own: an edge on the button itself is tinted by the button's colour, and goes dark with it.
            var mark = b.transform.Find("Chosen");
            if (mark == null)
            {
                if (!chosen) return;
                mark = new GameObject("Chosen", typeof(RectTransform), typeof(Image)).transform;
                mark.SetParent(b.transform, false);
                mark.GetComponent<Image>().color = Gold;
                var r = (RectTransform)mark;
                r.anchorMin = Vector2.zero; r.anchorMax = new Vector2(0, 1); r.pivot = new Vector2(0, 0.5f);
                r.offsetMin = Vector2.zero; r.offsetMax = new Vector2(10, 0);
            }
            if (mark.gameObject.activeSelf != chosen) mark.gameObject.SetActive(chosen);
        }

        /// <summary>A row of controls side by side, sharing the width.</summary>
        public Transform Row(Transform panel)
        {
            var go = new GameObject("Row", typeof(RectTransform), typeof(HorizontalLayoutGroup));
            go.transform.SetParent(panel, false);
            var l = go.GetComponent<HorizontalLayoutGroup>();
            l.spacing = 10; l.childControlWidth = l.childControlHeight = true; l.childForceExpandWidth = true; l.childForceExpandHeight = false;
            return go.transform;
        }

        /// <summary>A bar, 0 to 1, filled with <see cref="Fill"/>.</summary>
        public RectTransform Bar(Transform panel, float part)
        {
            var back = new GameObject("Bar", typeof(RectTransform), typeof(Image), typeof(LayoutElement));
            back.transform.SetParent(panel, false);
            back.GetComponent<LayoutElement>().preferredHeight = 14;
            back.GetComponent<Image>().color = ButtonBg;
            var fill = new GameObject("Fill", typeof(RectTransform), typeof(Image));
            fill.transform.SetParent(back.transform, false);
            fill.GetComponent<Image>().color = Gold;
            var r = fill.GetComponent<RectTransform>();
            Stretch(r);
            Fill(r, part);
            return r;
        }

        public static void Fill(RectTransform bar, float part)
        {
            var to = new Vector2(Mathf.Clamp01(part), 1);
            if (bar.anchorMax != to) { bar.anchorMax = to; bar.offsetMax = Vector2.zero; }
        }

        public Slider Slider(Transform panel, string text, float min, float max, float value, Action<float> onChange)
        {
            Label(panel, text, 20, Muted);
            var go = new GameObject(text + " slider", typeof(RectTransform), typeof(Slider), typeof(LayoutElement));
            go.transform.SetParent(panel, false);
            go.GetComponent<LayoutElement>().preferredHeight = 34;
            var bg = new GameObject("Background", typeof(RectTransform), typeof(Image));
            bg.transform.SetParent(go.transform, false);
            bg.GetComponent<Image>().color = ButtonBg;
            Stretch(bg.GetComponent<RectTransform>());
            var area = new GameObject("Fill Area", typeof(RectTransform));
            area.transform.SetParent(go.transform, false);
            Stretch(area.GetComponent<RectTransform>());
            var fill = new GameObject("Fill", typeof(RectTransform), typeof(Image));
            fill.transform.SetParent(area.transform, false);
            fill.GetComponent<Image>().color = ButtonHi;
            Stretch(fill.GetComponent<RectTransform>());
            var s = go.GetComponent<Slider>();
            s.fillRect = fill.GetComponent<RectTransform>();
            s.targetGraphic = bg.GetComponent<Image>();
            s.minValue = min;
            s.maxValue = max;
            s.value = value;
            s.onValueChanged.AddListener(v => onChange(v));
            var colours = s.colors;
            colours.selectedColor = Gold;
            colours.highlightedColor = Gold;
            s.colors = colours;
            return s;
        }

        // ------------------------------------------------------------ building blocks

        Transform Panel(Transform parent, string name, Vector2 anchor, Vector2 pos, Vector2 size)
        {
            var go = new GameObject(name, typeof(RectTransform), typeof(Image), typeof(VerticalLayoutGroup), typeof(ContentSizeFitter));
            go.transform.SetParent(parent, false);
            go.GetComponent<Image>().color = Card;
            var layout = go.GetComponent<VerticalLayoutGroup>();
            layout.padding = new RectOffset(26, 26, 20, 22);
            layout.spacing = 8;
            layout.childForceExpandHeight = false;
            layout.childControlHeight = true;
            layout.childControlWidth = true;
            var fit = go.GetComponent<ContentSizeFitter>();
            fit.verticalFit = ContentSizeFitter.FitMode.PreferredSize;
            Place(go.GetComponent<RectTransform>(), anchor, pos, size);
            return go.transform;
        }

        Text Label(Transform parent, string text, int size, Color colour, FontStyle style = FontStyle.Normal, TextAnchor align = TextAnchor.UpperLeft)
        {
            var go = new GameObject("Text", typeof(RectTransform), typeof(Text));
            go.transform.SetParent(parent, false);
            var t = go.GetComponent<Text>();
            t.font = font;
            t.text = text;
            t.fontSize = size;
            t.fontStyle = style;
            t.color = colour;
            t.alignment = align;
            t.horizontalOverflow = HorizontalWrapMode.Wrap;
            t.verticalOverflow = VerticalWrapMode.Overflow;
            return t;
        }

        static void Backdrop(GameObject label)
        {
            var bg = new GameObject("Backdrop", typeof(RectTransform), typeof(Image));
            bg.transform.SetParent(label.transform.parent, false);
            bg.transform.SetSiblingIndex(label.transform.GetSiblingIndex());
            bg.GetComponent<Image>().color = Card;
            var r = bg.GetComponent<RectTransform>();
            var l = label.GetComponent<RectTransform>();
            r.anchorMin = l.anchorMin; r.anchorMax = l.anchorMax; r.pivot = l.pivot; r.anchoredPosition = l.anchoredPosition; r.sizeDelta = l.sizeDelta + new Vector2(24, 12);
            label.AddComponent<BackdropFollow>().backdrop = bg;
        }

        static void Place(RectTransform r, Vector2 anchor, Vector2 pos, Vector2 size)
        {
            r.anchorMin = r.anchorMax = r.pivot = anchor;
            r.anchoredPosition = pos;
            r.sizeDelta = size;
        }

        static void Stretch(RectTransform r) { r.anchorMin = Vector2.zero; r.anchorMax = Vector2.one; r.offsetMin = r.offsetMax = Vector2.zero; }
    }

    /// <summary>A label's dark backdrop shows and hides with it.</summary>
    public sealed class BackdropFollow : MonoBehaviour
    {
        public GameObject backdrop;
        void OnEnable() { if (backdrop) backdrop.SetActive(true); }
        void OnDisable() { if (backdrop) backdrop.SetActive(false); }
    }
}
