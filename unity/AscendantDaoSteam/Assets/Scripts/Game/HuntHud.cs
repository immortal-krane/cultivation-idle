// What a fight shows: the animal you are at, its strength and how much is left of it, at the head of the screen; your own
// vitality and qi and the arts on your belt at its foot. It comes with the fight and goes with it. Nothing floats over the
// world, and only the last blow's number is told, beside the bar it moved.
using AscendantDao.Crossplay;
using UnityEngine;
using UnityEngine.UI;

namespace AscendantDao.Game
{
    public sealed class HuntHud : MonoBehaviour
    {
        Controls controls; Canvas canvas; CanvasScaler scaler; CanvasGroup foe, own; Text name_, kind, blow, word, hp, qi, keys; RectTransform life, vital, qiBar; Image vitalFill;
        float blowAt = -9f, wordAt = -9f, hurtAt = -9f, shown = 1f, mine = 1f, mineTo = 1f, qiTo = 1f, qiNow = 1f, nextKeys, nextKind; Quarry last; bool want;
        const float Wide = 460f, Own = 300f, Head = -150f;
        static readonly bool Tight = Route.Flag("-tightplate"); // as it was: a second row ran up into the name and down into the bar
        RectTransform trough; float more;
        /// <summary>For the checks: letters of this size here, whatever the player's own are. 0: the player's own.</summary>
        internal float letters;
        /// <summary>Whose words stand at the head of the screen.</summary>
        public Hud head;

        public void Build(Controls c)
        {
            controls = c; var go = new GameObject("Hunt", typeof(Canvas), typeof(CanvasScaler)); go.transform.SetParent(transform, false); canvas = go.GetComponent<Canvas>(); canvas.renderMode = RenderMode.ScreenSpaceOverlay; canvas.sortingOrder = -1;
            scaler = go.GetComponent<CanvasScaler>(); scaler.uiScaleMode = CanvasScaler.ScaleMode.ScaleWithScreenSize; scaler.matchWidthOrHeight = 0.5f;
            foe = Plate(go.transform, new Vector2(0.5f, 1f), new Vector2(0, -150), new Vector2(620, 140));
            name_ = Label(foe.transform, 26, Paper.Pale, new Vector2(0, 34), 560, TextAnchor.MiddleCenter); kind = Label(foe.transform, 19, Paper.Dim, new Vector2(0, 6), 560, TextAnchor.MiddleCenter);
            life = Bar(foe.transform, new Vector2(0, -20), Wide, 9f, Paper.Cinnabar * 1.25f, out _); blow = Label(foe.transform, 20, Paper.Pale, new Vector2(0, -42), 560, TextAnchor.MiddleCenter); trough = (RectTransform)life.parent;
            own = Plate(go.transform, new Vector2(0f, 0f), new Vector2(250, 150), new Vector2(470, 190));
            hp = Label(own.transform, 19, Paper.Pale, new Vector2(0, 52), 400, TextAnchor.MiddleLeft); vital = Bar(own.transform, new Vector2(-50, 34), Own, 8f, Paper.Cinnabar * 1.25f, out vitalFill);
            qi = Label(own.transform, 19, Paper.Pale, new Vector2(0, 12), 400, TextAnchor.MiddleLeft); qiBar = Bar(own.transform, new Vector2(-50, -6), Own, 8f, Paper.Jade * 1.5f, out _);
            keys = Label(own.transform, 18, Paper.Dim, new Vector2(0, -44), 400, TextAnchor.UpperLeft); keys.rectTransform.sizeDelta = new Vector2(400, 60);
            word = Label(go.transform, 22, Paper.Pale, Vector2.zero, 700, TextAnchor.MiddleCenter); var r = word.rectTransform; r.anchorMin = r.anchorMax = new Vector2(0.5f, 0); r.anchoredPosition = new Vector2(0, 230);
            var edge = word.gameObject.AddComponent<Outline>(); edge.effectColor = new Color(0, 0, 0, 0.9f); edge.effectDistance = new Vector2(1.5f, -1.5f);
            foe.alpha = own.alpha = 0f; word.text = "";
        }

        static CanvasGroup Plate(Transform p, Vector2 anchor, Vector2 at, Vector2 size)
        {
            var g = new GameObject("Plate", typeof(RectTransform), typeof(Image), typeof(CanvasGroup)); g.transform.SetParent(p, false); Paper.AsWash(g.GetComponent<Image>());
            var r = (RectTransform)g.transform; r.anchorMin = r.anchorMax = anchor; r.pivot = new Vector2(0.5f, 0.5f); r.anchoredPosition = at; r.sizeDelta = size; var c = g.GetComponent<CanvasGroup>(); c.blocksRaycasts = c.interactable = false; return c;
        }

        static Text Label(Transform p, int size, Color colour, Vector2 at, float wide, TextAnchor align)
        {
            var g = new GameObject("Text", typeof(RectTransform), typeof(Text)); g.transform.SetParent(p, false); var t = g.GetComponent<Text>(); t.font = Paper.Hand; t.fontSize = size; t.color = colour; t.alignment = align; t.raycastTarget = false;
            t.horizontalOverflow = HorizontalWrapMode.Wrap; t.verticalOverflow = VerticalWrapMode.Overflow; t.rectTransform.anchoredPosition = at; t.rectTransform.sizeDelta = new Vector2(wide, size + 8); return t;
        }

        static RectTransform Bar(Transform p, Vector2 at, float wide, float high, Color colour, out Image fill)
        {
            var back = new GameObject("Trough", typeof(RectTransform), typeof(Image)); back.transform.SetParent(p, false); var b = back.GetComponent<Image>(); b.color = new Color(0.30f, 0.28f, 0.25f, 0.9f); b.raycastTarget = false; b.rectTransform.anchoredPosition = at; b.rectTransform.sizeDelta = new Vector2(wide, high);
            var f = new GameObject("Fill", typeof(RectTransform), typeof(Image)); f.transform.SetParent(back.transform, false); fill = f.GetComponent<Image>(); colour.a = 1f; fill.color = colour; fill.raycastTarget = false;
            var r = fill.rectTransform; r.anchorMin = Vector2.zero; r.anchorMax = Vector2.one; r.offsetMin = r.offsetMax = Vector2.zero; return r;
        }

        void Update() { if (canvas != null && canvas.enabled == Bare.On) canvas.enabled = !Bare.On; Fade(); Rise(); } // by itself: nobody calls Show while a page or another life is on

        public void Word(string line) { word.fontSize = 22; word.text = line; wordAt = Time.unscaledTime; }
        public void Blow(string amount, bool crit) { blow.text = crit ? "<b>" + amount + "</b>, a telling blow" : amount; blowAt = Time.unscaledTime; }
        /// <summary>A wound taken: told at once, before the next full look comes from the engine. `from`: which way the blow came, degrees round from where the picture looks, right of it above 0.</summary>
        public void Hurt(float part, string amount, float from) { mineTo = part; hurtAt = Time.unscaledTime; Word("−" + amount + Side(from)); word.fontSize = 32; Mark(from); }

        Text number; Quarry struck; float struckAt = -9f; const float Stands = 1.1f;
        /// <summary>What a blow of theirs did, large, over the beast it struck: it climbs a little and is gone in a second.</summary>
        public void Struck(Quarry q, string amount, bool crit)
        {
            if (foe == null || q == null) return;
            if (number == null) { number = Label(foe.transform.parent, 38, Paper.Pale, Vector2.zero, 400, TextAnchor.MiddleCenter); number.rectTransform.anchorMin = number.rectTransform.anchorMax = Vector2.zero; var rim = number.gameObject.AddComponent<Outline>(); rim.effectColor = new Color(0, 0, 0, 0.9f); rim.effectDistance = new Vector2(2f, -2f); }
            struck = q; struckAt = Time.unscaledTime; number.text = crit ? "<b>" + amount + "</b>" : amount; number.fontSize = crit ? 54 : 38; Rise();
        }
        /// <summary>For the checks: where on the screen that number stands, or nothing.</summary>
        public Vector2? StruckAt { get { return number != null && number.enabled ? (Vector2?)number.rectTransform.position : null; } }

        void Rise()
        {
            if (number == null) return; float age = Time.unscaledTime - struckAt; var eye = age < Stands && struck != null && struck.beast != null ? Camera.main : null; var at = eye != null ? eye.WorldToScreenPoint(struck.At + Vector3.up * (struck.beast.tall + 0.25f + 0.35f * age)) : Vector3.back;
            bool on = at.z > 0f; if (number.enabled != on) number.enabled = on; if (!on) return; var all = ((RectTransform)foe.transform.parent).rect; float dots = all.height / Mathf.Max(1, Screen.height);
            number.rectTransform.anchoredPosition = new Vector2(Mathf.Clamp(at.x * dots, 80f, all.width - 80f), Mathf.Clamp(at.y * dots, 120f, all.height - 250f - more)); // never under the plate at the head
        }

        /// <summary>In words too, and only when they could not see it: a colour at the edge alone would tell some nothing.</summary>
        internal static string Side(float from) { float off = Mathf.Abs(from); return off > 125f ? ", from behind" : off > 50f ? from > 0f ? ", from the right" : ", from the left" : ""; }

        /// <summary>A stain at the edge of the picture on that side, gone again in half a second.</summary>
        void Mark(float from)
        {
            if (stain == null)
            {
                var g = new GameObject("Struck from", typeof(RectTransform), typeof(Image)); g.transform.SetParent(foe.transform.parent, false); g.transform.SetAsFirstSibling();
                stain = g.GetComponent<Image>(); Paper.AsWash(stain); stain.rectTransform.sizeDelta = new Vector2(620, 150);
            }
            var all = ((RectTransform)foe.transform.parent).rect; float a = from * Mathf.Deg2Rad; stain.rectTransform.anchoredPosition = new Vector2(Mathf.Sin(a) * all.width * 0.47f, Mathf.Cos(a) * all.height * 0.45f);
            stain.rectTransform.localRotation = Quaternion.Euler(0, 0, -from); stained = 1f; stain.gameObject.SetActive(true);
        }

        void Fade()
        {
            if (stained <= 0f) return; stained -= Time.unscaledDeltaTime / 0.5f; var c = Paper.Cinnabar; c.a = 0.7f * Mathf.Clamp01(stained); stain.color = c; if (stained <= 0f) stain.gameObject.SetActive(false);
        }
        Image stain; float stained;

        /// <summary>The line under the name in as many rows as it needs: the plate grows downward by those after the first, and what is under them goes down with it. One row: all as it always was.</summary>
        void Room()
        {
            float tall = kind.preferredHeight; int rows = kind.cachedTextGeneratorForLayout.lineCount; float m = Tight || rows < 2 ? 0f : Mathf.Ceil(tall - tall / rows); if (m == more) return;
            var plate = (RectTransform)foe.transform; plate.anchoredPosition -= new Vector2(0f, (m - more) * 0.5f); more = m; plate.sizeDelta = new Vector2(620f, 140f + m); // its upper edge stays where it is
            name_.rectTransform.anchoredPosition = new Vector2(0f, 34f + m * 0.5f); trough.anchoredPosition = new Vector2(0f, -20f - m * 0.5f); blow.rectTransform.anchoredPosition = new Vector2(0f, -42f - m * 0.5f);
        }

        static string Part(string t, float left) { return left > 0.5f ? t + " (" + Mathf.CeilToInt(left) + " s)" : t; }

        /// <summary>What a terror's habit does now and what answers it, under its name. Empty when it does nothing.</summary>
        internal string habit = "";

        public void Show(JsonValue v, Quarry q, Herd herd, bool fight)
        {
            if (foe == null) return; float dt = Time.unscaledDeltaTime, now = Time.unscaledTime; scaler.referenceResolution = new Vector2(1920, 1080) / (letters > 0f ? letters : Settings.TextScale);
            want = fight && q != null && herd != null; foe.alpha = Mathf.MoveTowards(foe.alpha, want ? 1f : 0f, dt * 4f);
            var plate = (RectTransform)foe.transform; float down = head != null && head.ToastFoot > 0f ? Mathf.Min(Head, -(head.ToastFoot + 62f)) : Head; down -= more * 0.5f; float stands = plate.anchoredPosition.y;
            if (stands != down) plate.anchoredPosition = new Vector2(0, foe.alpha <= 0f ? down : Mathf.MoveTowards(stands, down, dt * 700f)); // below what is told there
            if (want)
            {
                if (last != q) { last = q; nextKind = 0f; shown = q.part; name_.text = "<b>" + q.breed.name + "</b>"; blow.text = ""; }
                if (now >= nextKind) { nextKind = now + 0.5f; kind.text = q.breed.rank + ". " + Hunts.Capital(q.breed.strength) + "." + (habit.Length > 0 ? "\n" + habit : ""); Room(); } shown = Mathf.MoveTowards(shown, q.part, dt * Mathf.Max(0.4f, Mathf.Abs(shown - q.part) * 5f)); life.anchorMax = new Vector2(Mathf.Clamp01(shown), 1f);
                if (now > blowAt + 1.6f) blow.text = "";
            }
            if (now > wordAt + 1.6f && word.text.Length > 0) word.text = "";
            var h = v != null && v.IsObject ? v["hp"] : null; float part = h != null ? Hunts.F(h, "part") : 1f; bool low = h != null && part < 0.995f && herd != null;
            own.alpha = Mathf.MoveTowards(own.alpha, h != null && (fight || low) ? 1f : 0f, dt * 3f);
            if (h == null) return;
            if (now > hurtAt + 0.6f) mineTo = part; mine = Mathf.MoveTowards(mine, mineTo, dt * Mathf.Max(0.4f, Mathf.Abs(mine - mineTo) * 5f)); vital.anchorMax = new Vector2(Mathf.Clamp01(mine), 1f);
            qiTo = Hunts.F(v["qi"], "part"); qiNow = Mathf.MoveTowards(qiNow, qiTo, dt * 1.5f); qiBar.anchorMax = new Vector2(Mathf.Clamp01(qiNow), 1f);
            if (now < nextKeys) return; nextKeys = now + 0.2f;
            hp.text = "Vitality  " + Hunts.S(h, "text"); qi.text = "Qi  " + Hunts.S(v["qi"], "text");
            var b = v["burst"]; string line = controls.Label(controls.Burst) + " " + Part("burst", Hunts.F(b, "wait")) + "   " + controls.Label(controls.Dodge) + " step aside\n";
            foreach (var a in v["arts"].Items) { int i = (int)Hunts.F(a, "slot"); if (i < controls.Arts.Length) line += controls.Label(controls.Arts[i]) + " " + Part(Hunts.S(a, "name"), Hunts.F(a, "wait")) + "   "; }
            if (keys.text != line) keys.text = line;
        }
    }
}
