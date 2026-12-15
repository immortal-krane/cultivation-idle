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

        static readonly Color Card = new Color(0.07f, 0.06f, 0.06f, 0.86f);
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

        /// <summary>The same line where only the walk itself is in: no menus yet.</summary>
        public void HelpWorld()
        {
            if (help == null || controls == null) return;
            var c = controls;
            help.text = c.Label(c.Interact) + " ride   " + c.Label(c.Draw) + " sword   " + c.Label(c.Run) + " run";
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
            if (controls.Back.WasPressedThisFrame() && MenuOpen) Close();
            // Keep keyboard and controller focus inside the open menu.
            if (MenuOpen && EventSystem.current != null && (EventSystem.current.currentSelectedGameObject == null || !EventSystem.current.currentSelectedGameObject.activeInHierarchy))
            {
                var first = open.Peek().GetComponentInChildren<Selectable>();
                if (first != null) EventSystem.current.SetSelectedGameObject(first.gameObject);
            }
        }

        // ------------------------------------------------------------ menus

        /// <summary>Open a menu: a titled panel with rows of controls. The first control takes focus.</summary>
        public Transform OpenMenu(string title, string note = null)
        {
            var panel = Panel(canvas.transform, title, new Vector2(0.5f, 0.5f), Vector2.zero, new Vector2(820, 0));
            panel.GetComponent<RectTransform>().pivot = new Vector2(0.5f, 0.5f);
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

        public void CloseAll() { while (MenuOpen) Close(); }

        public Text Line(Transform panel, string text, Color? colour = null) { return Label(panel, text, 22, colour ?? Ink); }

        public Button Button(Transform panel, string text, Action onClick)
        {
            var go = new GameObject(text, typeof(RectTransform), typeof(Image), typeof(Button), typeof(LayoutElement));
            go.transform.SetParent(panel, false);
            go.GetComponent<LayoutElement>().preferredHeight = 54;
            var img = go.GetComponent<Image>();
            img.color = ButtonBg;
            var b = go.GetComponent<Button>();
            var colours = b.colors;
            colours.normalColor = ButtonBg;
            colours.highlightedColor = ButtonHi;
            colours.selectedColor = ButtonHi;
            colours.pressedColor = Gold;
            b.colors = colours;
            b.onClick.AddListener(() => onClick());
            var t = Label(go.transform, text, 24, Ink, FontStyle.Normal, TextAnchor.MiddleCenter);
            Stretch(t.rectTransform);
            if (open.Count > 0 && open.Peek().transform == panel && EventSystem.current != null && panel.GetComponentsInChildren<Selectable>().Length == 1)
                EventSystem.current.SetSelectedGameObject(go);
            return b;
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
