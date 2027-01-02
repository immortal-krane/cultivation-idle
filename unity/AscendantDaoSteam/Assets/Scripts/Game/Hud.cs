// The heads-up card, the prompt, and the menus (idle, map, settings), built in code.
//
// Focus rules (the brief, part 6): opening a menu disables the World controls and selects the menu's
// first control, so keyboard and controller land somewhere; closing it gives the World controls back
// and locks the mouse to the camera again. Back (Esc, East button) closes the top menu. Text scales
// with the text size setting. How it all looks is in Paper.cs: menus on rice paper, a wash of ink over the world.
using System;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.EventSystems;
using UnityEngine.InputSystem.UI;
using UnityEngine.UI;

namespace AscendantDao.Game
{
    public sealed partial class Hud : MonoBehaviour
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
        /// <summary>Drawn or not; what is written goes on being written (Bare.cs).</summary>
        public bool Shown { get { return canvas != null && canvas.enabled; } set { if (canvas != null) canvas.enabled = value; } }
        /// <summary>The card says that something is wrong with the save.</summary>
        public bool Trouble { get; private set; }
        /// <summary>The title of the page on top, or nothing (for the checks).</summary>
        public string Page { get { return open.Count > 0 && open.Peek() != null ? open.Peek().name : ""; } }
        /// <summary>The open menu asks for something that cannot be left unanswered: Back does not close it.</summary>
        public bool mustAnswer;

        public void Build()
        {
            font = Paper.Hand;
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
            var card = Panel(go.transform, "Card", new Vector2(0, 1), new Vector2(2, -2), new Vector2(560, 200));
            Paper.AsWash(card.GetComponent<Image>()); Inset(card, 40, 34);
            cardTitle = Label(card, "", 34, Paper.Gold, FontStyle.Bold);
            cardLines = Label(card, "", 22, Paper.Pale);
            syncLine = Label(card, "", 19, Paper.Dim);
            prompt = Label(go.transform, "", 26, Paper.Pale, FontStyle.Normal, TextAnchor.MiddleCenter);
            Place(prompt.rectTransform, new Vector2(0.5f, 0), new Vector2(0, 120), new Vector2(900, 50));
            Backdrop(prompt.gameObject);
            toast = Label(go.transform, "", 24, Paper.Pale, FontStyle.Normal, TextAnchor.MiddleCenter);
            Place(toast.rectTransform, new Vector2(0.5f, 1), new Vector2(0, -36), new Vector2(760, 72));
            Backdrop(toast.gameObject);
            prompt.gameObject.SetActive(false);
            toast.gameObject.SetActive(false);
            help = Label(go.transform, "", 18, Paper.Pale, FontStyle.Normal, TextAnchor.MiddleLeft);
            Place(help.rectTransform, new Vector2(0, 0), new Vector2(24, 24), new Vector2(900, 30));
            if (!Paper.Faint) { Backdrop(help.gameObject); keysOn = help.GetComponent<BackdropFollow>().backdrop.GetComponent<Image>(); var ink = Paper.Wash; ink.a = 0.88f; keysOn.color = ink; keysOn.enabled = false; } // over bright sand and snow an edge round the letters was not enough
            var edge = help.gameObject.AddComponent<Outline>();
            edge.effectColor = new Color(0, 0, 0, 0.9f); edge.effectDistance = new Vector2(1.5f, -1.5f);
            ApplyTextScale();
        }

        public void ApplyTextScale() { if (scaler != null) scaler.scaleFactor = 1; scaler.referenceResolution = new Vector2(1920, 1080) / Settings.TextScale; }

        Text help; Image keysOn; float keysAt;

        /// <summary>The line of keys, and the soft dark ground under it: as long as the words, and full dark as far as they reach (its edge fades over 44). Asked for on every picture: measured only when the words or their size are new.</summary>
        void Keys(string says)
        {
            if (help.text == says && keysAt == canvas.scaleFactor) return; help.text = says; keysAt = canvas.scaleFactor; if (keysOn == null) return; keysOn.enabled = says.Length > 0; if (!keysOn.enabled) return;
            float wide = Mathf.Min(900f, help.preferredWidth), tall = Mathf.Max(24f, help.preferredHeight); var r = keysOn.rectTransform; var size = new Vector2(wide + 88f, tall + 88f);
            r.sizeDelta = size; r.anchoredPosition = new Vector2(24f - 44f, 24f + 15f - size.y * 0.5f);
        }

        /// <summary>The line of keys at the bottom, named for the device last used.</summary>
        public void Help()
        {
            if (help == null || controls == null) return;
            var c = controls;
            Keys(c.Label(c.IdleMenu) + " card   " + c.Label(c.Map) + " map   " + c.Label(c.Settings) + " settings   " + c.Label(c.Interact) + " use   " + c.Label(c.Draw) + " sword   " + c.Label(c.Run) + " run");
        }

        /// <summary>The same line for the streamed world: its one menu, once there is a cultivator to open it for.</summary>
        public void HelpWorld(bool menu, bool flying, string use, bool flies = true)
        {
            if (help == null || controls == null) return;
            inWorld = true; helpMenu = menu; helpFlying = flying; helpUse = use; helpFlies = flies; if (Asking) use = ""; // the prompt says what the key does
            var c = controls;
            if (KnownKeys.Never || !KnownKeys.Wanted && !flying) { Keys(use == "ride" && !flying ? c.Label(c.Interact) + " ride" : ""); return; } // nothing else says that the beast can be mounted here
            if (flying) { Keys("Space up   C down   " + c.Label(c.Run) + " faster   " + c.Label(c.Fly) + " land"); return; }
            Keys((menu ? c.Label(c.IdleMenu) + " cultivation   " : "") + (string.IsNullOrEmpty(use) ? "" : c.Label(c.Interact) + " " + use + "   ") + c.Label(c.Draw) + " sword   " + c.Label(c.Run) + " run   " + c.Label(c.Map) + " map   " + c.Label(c.Settings) + " settings" + (Controls.UsingGamepad || !flies ? "" : "   " + c.Label(c.Fly) + " fly"));
        }

        bool inWorld, helpMenu, helpFlying, helpFlies = true, asked; string helpUse;
        /// <summary>The prompt offers something the use key does.</summary>
        bool Asking { get { return prompt != null && prompt.gameObject.activeSelf && !string.IsNullOrEmpty(saidKey); } }
        /// <summary>The line of keys and the lines of the card, as they are written now (the check asks).</summary>
        public string Helped { get { return help != null ? help.text : ""; } }
        public string Carded { get { return cardLines != null ? cardLines.text : ""; } }

        const float CardRests = 12f;
        string cardSaid; float cardSince;

        /// <summary>
        /// Who they are, always; where they are, what they are at and when it was saved for twelve seconds after any of it has changed or a page
        /// was closed. Numbers that only count on change nothing. What is wrong with the save stays, and so does all of it with `stay`.
        /// </summary>
        public void SetCard(string title, string lines, string sync, bool stay = false)
        {
            var plain = new System.Text.StringBuilder(title).Append('\n'); foreach (char c in lines) if (!char.IsDigit(c)) plain.Append(c); var says = plain.ToString();
            if (says != cardSaid) { cardSaid = says; cardSince = Time.unscaledTime; }
            bool rests = !stay && Time.unscaledTime - cardSince > CardRests, well = sync == "" || sync.StartsWith("Sav", StringComparison.Ordinal); int first = lines.IndexOf('\n'); Trouble = !well;
            cardTitle.text = title; cardLines.text = rests && first >= 0 ? lines.Substring(0, first) : lines; syncLine.text = sync;
            bool shown = !rests || !well; if (syncLine.gameObject.activeSelf != shown) syncLine.gameObject.SetActive(shown);
        }

        public void Prompt(string text)
        {
            Say(text, null, true);
        }

        /// <summary>What is here, and under it in smaller words what it asks or what has come of it. `key`: the use key does it.</summary>
        public void Say(string line, string under, bool key)
        {
            bool show = !string.IsNullOrEmpty(line) && !MenuOpen;
            if (prompt.gameObject.activeSelf != show) prompt.gameObject.SetActive(show);
            if (!show) { Reask(); return; }
            var press = !key ? "" : controls != null ? controls.Label(controls.Interact) : "E";
            if (written != null && line == saidLine && under == saidUnder && press == saidKey) { Reask(); return; } // asked on every picture: put together only when something in it is new
            saidLine = line; saidUnder = under; saidKey = press; Write((key ? press + "   " : "") + line, under); Reask();
        }

        /// <summary>The line of keys is written again as a prompt comes or goes, and not only at the next look round.</summary>
        void Reask() { if (Asking == asked) return; asked = !asked; if (inWorld) HelpWorld(helpMenu, helpFlying, helpUse, helpFlies); }

        string written, saidLine, saidUnder, saidKey;
        void Write(string line, string under)
        {
            var all = "<b>" + line + "</b>" + (string.IsNullOrEmpty(under) ? "" : "\n<size=19>" + under + "</size>");
            if (written == all) return;
            prompt.text = written = all;
            // The wash behind it grows with the words, upwards: its foot stays where it is.
            var size = new Vector2(900, Mathf.Max(50f, prompt.preferredHeight + 4f)); prompt.rectTransform.sizeDelta = size;
            ((RectTransform)prompt.GetComponent<BackdropFollow>().backdrop.transform).sizeDelta = size + new Vector2(90, 56);
        }

        /// <summary>How far down from the top the words there reach, with the wash behind them; 0 when there are none.</summary>
        public float ToastFoot { get { return toast != null && toast.gameObject.activeSelf ? 64f + toast.rectTransform.sizeDelta.y : 0f; } }

        /// <summary>The words at the head of the screen now, or "".</summary>
        public string Toasted { get { return toast != null && toast.gameObject.activeSelf ? toast.text : ""; } }

        public void Toast(string text, float seconds = 5f)
        {
            if (Waits(text, seconds)) return; // Hud.Waiting.cs
            Lay(text, seconds);
        }

        void Lay(string text, float seconds)
        {
            toast.text = text;
            var room = new Vector2(760, Mathf.Max(72f, toast.preferredHeight + 8f)); toast.rectTransform.sizeDelta = room;
            ((RectTransform)toast.GetComponent<BackdropFollow>().backdrop.transform).sizeDelta = room + new Vector2(90, 56);
            toast.gameObject.SetActive(true);
            toastUntil = Time.unscaledTime + seconds;
        }

        void Update()
        {
            if (toast != null && toast.gameObject.activeSelf && Time.unscaledTime > toastUntil && !NextLine()) toast.gameObject.SetActive(false);
            DiscoveryTick();
            if (controls == null) return; KnownKeys.Look(controls);
            if (controls.Back.WasPressedThisFrame() && MenuOpen && !mustAnswer && !Inside()) Close();
            if (WholeOpen) return; // it has keys of its own (Hud.Map.cs)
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
            Paper.AsSheet(panel.GetComponent<Image>()); Inset(panel, 48, 40);
            Label(panel, title, 36, Paper.Cinnabar, FontStyle.Bold);
            if (note != null) Label(panel, note, 21, Paper.Faded, FontStyle.Italic);
            else { var gap = new GameObject("Gap", typeof(RectTransform), typeof(LayoutElement)); gap.transform.SetParent(panel, false); gap.GetComponent<LayoutElement>().preferredHeight = 8; } // with no note under it the first line ran up into the title
            open.Push(panel.gameObject);
            prompt.gameObject.SetActive(false);
            controls.MenuOpen(true);
            if (onMenu != null) onMenu(true);
            Cursor.lockState = CursorLockMode.None;
            Cursor.visible = true; locks = false;
            return panel;
        }
        /// <summary>The last menu is closed. The mouse is taken back only when the frame is over: a page that opens the next one leaves the pointer where it was.</summary>
        bool locks;
        void LateUpdate() { if (!locks) return; locks = false; if (MenuOpen || WholeOpen) return; Cursor.lockState = CursorLockMode.Locked; Cursor.visible = false; }

        public void Close()
        {
            if (!MenuOpen) return;
            var top = open.Pop(); Gone(top); Destroy(top);
            if (MenuOpen) return;
            controls.MenuOpen(false); cardSince = Time.unscaledTime;
            if (onMenu != null) onMenu(false);
            if (EventSystem.current != null) EventSystem.current.SetSelectedGameObject(null);
            locks = true;
        }

        /// <summary>A menu taller or wider than the screen (late in a long life, or large text) is drawn smaller, never cut off.</summary>
        void Fit(RectTransform panel)
        {
            var screen = ((RectTransform)canvas.transform).rect; float room = screen.height - 32, tall = panel.rect.height, across = screen.width - 32, wide = panel.rect.width;
            float s = tall > room && room > 0 ? room / tall : 1; if (wide * s > across && across > 0) s = across / wide;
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

        public Text Line(Transform panel, string text, Color? colour = null) { return Label(panel, text, 22, colour ?? Paper.Ink); }

        /// <summary>What a button above it does, or why not: fainter than the rest.</summary>
        public Text Aside(Transform panel, string text) { return Label(panel, text, 20, Paper.Faded); }

        /// <summary>The same on the map's card, as large as the lines beside it: at 20 the thin letters came out at 3.9 to 1 on the paper. Whoever has set the text larger has large letters already, and the card its full height: there it stays at 20.</summary>
        public Text CardAside(Transform panel, string text) { return Label(panel, text, Paper.Faint || scaler.referenceResolution.y < 985f ? 20 : 22, Paper.Faded); }

        /// <summary>A sheet at the side that is taller than the screen is drawn smaller, as a page is, and keeps its corner. `fresh`: it was made in this very frame, and nothing has measured it yet.</summary>
        public void FitSide(Transform sheet, bool fresh)
        {
            var r = (RectTransform)sheet; if (fresh) LayoutRebuilder.ForceRebuildLayoutImmediate(r);
            float room = Size.y + 2f * r.anchoredPosition.y, tall = r.rect.height, s = tall > room && room > 0f ? room / tall : 1f;
            if (Mathf.Abs(r.localScale.x - s) > 0.002f) r.localScale = new Vector3(s, s, 1f);
        }

        public Button Button(Transform panel, string text, Action onClick)
        {
            var go = new GameObject(text, typeof(RectTransform), typeof(Image), typeof(PaperButton), typeof(LayoutElement), typeof(VerticalLayoutGroup));
            go.transform.SetParent(panel, false);
            // As tall as its words need, with the same room over and under them. How wide it is does not hang on them: those in a row share it evenly.
            var size = go.GetComponent<LayoutElement>(); size.minHeight = 54; size.minWidth = size.preferredWidth = 0;
            // Between a name and its small print: a line's box ends about where its letters stand, and tails hang 0.28 of the size out of it (7 under a name, 6 under small print). Boxes that only met had the words 6 into each other, and 11 between them left less than 1 of clear paper.
            var inside = go.GetComponent<VerticalLayoutGroup>(); inside.padding = new RectOffset(14, 14, 11, 11); inside.spacing = 13; inside.childAlignment = TextAnchor.MiddleCenter; inside.childControlWidth = inside.childControlHeight = inside.childForceExpandWidth = true; inside.childForceExpandHeight = false;
            Paper.AsPlate(go.GetComponent<Image>()); // white, so the colours below are the colours seen
            var b = go.GetComponent<Button>();
            var colours = b.colors;
            colours.normalColor = Paper.Field; colours.selectedColor = Paper.Cinnabar; colours.highlightedColor = PaperButton.Two ? Paper.Cinnabar : Color.Lerp(Paper.Field, Paper.Ink, 0.14f); /* red is only where the hand is (PaperButton) */ colours.pressedColor = new Color(0.42f, 0.10f, 0.07f); colours.disabledColor = Paper.Sheet; colours.fadeDuration = 0.06f;
            b.colors = colours;
            b.onClick.AddListener(() => onClick());
            Label(go.transform, text, 24, Paper.Ink, FontStyle.Normal, TextAnchor.MiddleCenter);
            if (open.Count > 0 && open.Peek().transform == panel && EventSystem.current != null && panel.GetComponentsInChildren<Selectable>().Length == 1)
                EventSystem.current.SetSelectedGameObject(go);
            return b;
        }

        /// <summary>Small print under the name on a button, which grows to hold both.</summary>
        public Text Under(Button b, string text) { return Label(b.transform, text, 20, b.GetComponentInChildren<Text>().color, FontStyle.Normal, TextAnchor.MiddleCenter); }

        /// <summary>A line to type in.</summary>
        public InputField Field(Transform panel, string empty, string value, int max, Action<string> onChange)
        {
            var go = new GameObject("Field", typeof(RectTransform), typeof(Image), typeof(InputField), typeof(LayoutElement));
            go.transform.SetParent(panel, false);
            go.GetComponent<LayoutElement>().preferredHeight = 54; Paper.AsPlate(go.GetComponent<Image>());
            var text = Label(go.transform, "", 24, Paper.Ink, FontStyle.Normal, TextAnchor.MiddleLeft);
            var hint = Label(go.transform, empty, 24, Paper.Faded, FontStyle.Italic, TextAnchor.MiddleLeft);
            foreach (var t in new[] { text, hint })
            {
                Stretch(t.rectTransform);
                t.rectTransform.offsetMin = new Vector2(18, 0); t.rectTransform.offsetMax = new Vector2(-18, 0);
                t.horizontalOverflow = HorizontalWrapMode.Overflow;
            }
            text.supportRichText = false;
            var f = go.GetComponent<InputField>();
            f.textComponent = text; f.placeholder = hint; f.characterLimit = max; f.text = value;
            f.customCaretColor = true; f.caretColor = Paper.Cinnabar; f.caretWidth = 2;
            var colours = f.colors;
            colours.normalColor = colours.highlightedColor = colours.pressedColor = Paper.Field;
            colours.selectedColor = new Color(0.965f, 0.935f, 0.865f);
            f.colors = colours;
            f.onValueChanged.AddListener(v => onChange(v));
            if (EventSystem.current != null && panel.GetComponentsInChildren<Selectable>().Length == 1) EventSystem.current.SetSelectedGameObject(go);
            return f;
        }

        /// <summary>Show a button as the one chosen (a jade strip at its side), or not.</summary>
        public static void Chosen(Button b, bool chosen)
        {
            // A strip of its own: an edge on the button itself is tinted by the button's colour, and goes dark with it.
            var mark = b.transform.Find("Chosen");
            if (mark == null)
            {
                if (!chosen) return;
                mark = new GameObject("Chosen", typeof(RectTransform), typeof(Image), typeof(LayoutElement)).transform; mark.GetComponent<LayoutElement>().ignoreLayout = true;
                mark.SetParent(b.transform, false);
                mark.GetComponent<Image>().color = Paper.Jade;
                var r = (RectTransform)mark;
                r.anchorMin = Vector2.zero; r.anchorMax = new Vector2(0, 1); r.pivot = new Vector2(0, 0.5f);
                r.offsetMin = Vector2.zero; r.offsetMax = new Vector2(10, 0);
            }
            if (mark.gameObject.activeSelf != chosen) mark.gameObject.SetActive(chosen);
        }

        /// <summary>A row of controls side by side, sharing the width, all as tall as the tallest.</summary>
        public Transform Row(Transform panel)
        {
            var go = new GameObject("Row", typeof(RectTransform), typeof(HorizontalLayoutGroup));
            go.transform.SetParent(panel, false);
            var l = go.GetComponent<HorizontalLayoutGroup>();
            l.spacing = 10; l.childControlWidth = l.childControlHeight = true; l.childForceExpandWidth = l.childForceExpandHeight = true;
            return go.transform;
        }

        /// <summary>A bar, 0 to 1, filled with <see cref="Fill"/>.</summary>
        public RectTransform Bar(Transform panel, float part)
        {
            var back = new GameObject("Bar", typeof(RectTransform), typeof(Image), typeof(LayoutElement));
            back.transform.SetParent(panel, false);
            back.GetComponent<LayoutElement>().preferredHeight = 14;
            back.GetComponent<Image>().color = Paper.Trough;
            var fill = new GameObject("Fill", typeof(RectTransform), typeof(Image));
            fill.transform.SetParent(back.transform, false);
            fill.GetComponent<Image>().color = Paper.Jade;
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
            var named = Label(panel, "", 21, Paper.Ink); Action<float> say = v => named.text = text + ":  " + Mathf.RoundToInt(v * 100f) + "%"; say(value);
            var go = new GameObject(text + " slider", typeof(RectTransform), typeof(Slider), typeof(LayoutElement));
            go.transform.SetParent(panel, false);
            go.GetComponent<LayoutElement>().preferredHeight = 34;
            var bg = new GameObject("Background", typeof(RectTransform), typeof(Image));
            bg.transform.SetParent(go.transform, false);
            bg.GetComponent<Image>().color = Paper.Trough;
            Stretch(bg.GetComponent<RectTransform>());
            var area = new GameObject("Fill Area", typeof(RectTransform));
            area.transform.SetParent(go.transform, false);
            Stretch(area.GetComponent<RectTransform>());
            var fill = new GameObject("Fill", typeof(RectTransform), typeof(Image));
            fill.transform.SetParent(area.transform, false);
            fill.GetComponent<Image>().color = Paper.Jade;
            Stretch(fill.GetComponent<RectTransform>());
            var s = go.GetComponent<Slider>();
            s.fillRect = fill.GetComponent<RectTransform>();
            s.transition = Selectable.Transition.None; go.AddComponent<FocusRing>().Round(bg);
            s.minValue = min;
            s.maxValue = max;
            s.value = value;
            s.onValueChanged.AddListener(v => { say(v); onChange(v); });
            return s;
        }

        // ------------------------------------------------------------ building blocks

        Transform Panel(Transform parent, string name, Vector2 anchor, Vector2 pos, Vector2 size)
        {
            var go = new GameObject(name, typeof(RectTransform), typeof(Image), typeof(VerticalLayoutGroup), typeof(ContentSizeFitter));
            go.transform.SetParent(parent, false);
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

        static void Inset(Transform panel, int side, int top) { panel.GetComponent<VerticalLayoutGroup>().padding = new RectOffset(side, side, top, top); }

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
            Paper.AsWash(bg.GetComponent<Image>());
            var r = bg.GetComponent<RectTransform>();
            var l = label.GetComponent<RectTransform>();
            r.anchorMin = l.anchorMin; r.anchorMax = l.anchorMax; r.pivot = l.pivot; r.anchoredPosition = l.anchoredPosition; r.sizeDelta = l.sizeDelta + new Vector2(90, 56); r.anchoredPosition += new Vector2(0, 28f * (2f * l.pivot.y - 1f));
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

    /// <summary>A cinnabar line round a slider while the keys or the pointer are on it.</summary>
    public sealed class FocusRing : MonoBehaviour, ISelectHandler, IDeselectHandler
    {
        Outline ring;
        public void Round(GameObject what) { ring = what.AddComponent<Outline>(); ring.effectColor = Paper.Cinnabar; ring.effectDistance = new Vector2(3, -3); ring.enabled = false; }
        public void OnSelect(BaseEventData e) { ring.enabled = true; }
        public void OnDeselect(BaseEventData e) { ring.enabled = false; }
    }

    /// <summary>A label's dark backdrop shows and hides with it.</summary>
    public sealed class BackdropFollow : MonoBehaviour
    {
        public GameObject backdrop;
        void OnEnable() { if (backdrop) backdrop.SetActive(true); }
        void OnDisable() { if (backdrop) backdrop.SetActive(false); }
    }
}
