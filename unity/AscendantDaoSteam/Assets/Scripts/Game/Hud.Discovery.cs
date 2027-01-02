// The moment a place is found: its name across the upper screen for a few breaths, under a small word saying what kind
// of thing it is. What is told of it (the tale, what the Dao takes from it) is the engine's and comes as it always has,
// in the words at the head of the screen (Folk.cs). Nothing is paid here and nothing is kept: the engine finds a place
// once in a life, and this is shown when it does.
using UnityEngine;
using UnityEngine.UI;

namespace AscendantDao.Game
{
    public sealed partial class Hud
    {
        const float FoundIn = 0.7f, FoundHolds = 3.8f, FoundOut = 1.6f;
        CanvasGroup foundGroup; Text foundOver, foundName; RectTransform foundRule; float foundAt = -100f;

        /// <summary>For the checks: how many have been shown, and the last name.</summary>
        public int Discoveries { get; private set; }
        public string Discovery { get; private set; } = "";
        public bool DiscoveryUp { get { return foundGroup != null && foundGroup.alpha > 0.02f; } }

        /// <param name="over">The small word over it: "Discovered", "A hidden place", "Found".</param>
        public void Discovered(string over, string name)
        {
            if (foundGroup == null)
            {
                var go = new GameObject("Discovered", typeof(RectTransform), typeof(CanvasGroup)); go.transform.SetParent(canvas.transform, false);
                Place((RectTransform)go.transform, new Vector2(0.5f, 1), new Vector2(0, -230), new Vector2(1200, 150));
                foundGroup = go.GetComponent<CanvasGroup>(); foundGroup.blocksRaycasts = false; foundGroup.interactable = false; foundGroup.alpha = 0f;
                foundOver = Label(go.transform, "", 21, Paper.Gold, FontStyle.Normal, TextAnchor.MiddleCenter); Place(foundOver.rectTransform, new Vector2(0.5f, 1), new Vector2(0, -6), new Vector2(1200, 30));
                foundName = Label(go.transform, "", 56, Paper.Pale, FontStyle.Bold, TextAnchor.MiddleCenter); Place(foundName.rectTransform, new Vector2(0.5f, 1), new Vector2(0, -40), new Vector2(1200, 76));
                foundName.horizontalOverflow = HorizontalWrapMode.Overflow;
                foreach (var t in new[] { foundOver, foundName }) { var s = t.gameObject.AddComponent<Shadow>(); s.effectColor = new Color(0f, 0f, 0f, 0.75f); s.effectDistance = new Vector2(2.5f, -2.5f); t.raycastTarget = false; }
                var rule = new GameObject("Rule", typeof(RectTransform), typeof(Image)); rule.transform.SetParent(go.transform, false); foundRule = (RectTransform)rule.transform;
                Place(foundRule, new Vector2(0.5f, 1), new Vector2(0, -124), new Vector2(10, 2)); foundRule.pivot = new Vector2(0.5f, 1f); var line = rule.GetComponent<Image>(); line.color = Paper.Gold; line.raycastTarget = false;
            }
            Discoveries++; Discovery = name; if (!NameWaits(over, name)) Name(over, name); // Hud.Waiting.cs
        }

        void Name(string over, string name) { foundSays = over; foundOver.text = Spaced(over); foundName.text = name; foundAt = Time.unscaledTime; }

        static string Spaced(string s) { var b = new System.Text.StringBuilder(); foreach (char c in s.ToUpperInvariant()) { b.Append(c); b.Append(c == ' ' ? "  " : " "); } return b.ToString().TrimEnd(); }

        void DiscoveryTick()
        {
            if (foundGroup == null) return; NextName(); float t = Time.unscaledTime - foundAt, whole = FoundIn + FoundHolds + FoundOut;
            if (t > whole || MenuOpen) { if (foundGroup.alpha > 0f) foundGroup.alpha = 0f; if (MenuOpen) foundAt = -100f; return; }
            float a = t < FoundIn ? t / FoundIn : t < FoundIn + FoundHolds ? 1f : 1f - (t - FoundIn - FoundHolds) / FoundOut; foundGroup.alpha = Mathf.SmoothStep(0f, 1f, a);
            // Under whatever is being told at the head of the screen, never across it; and the rule is drawn out from the middle as the name comes.
            ((RectTransform)foundGroup.transform).anchoredPosition = new Vector2(0, -Mathf.Max(230f, ToastFoot + 70f));
            foundRule.sizeDelta = new Vector2(Mathf.Min(foundName.preferredWidth * 0.8f, 760f) * Mathf.SmoothStep(0f, 1f, Mathf.Clamp01(t / 1.4f)), 2f);
        }
    }
}
