// At the Lip where names come back one calls one's own name, and at last somebody says it behind one's back, "quite clearly, and as a
// question" (soulValley:lipWhereNamesComeBack.own). Here it is seen: the cultivator's own name, as it was typed, comes up once and is gone.
// Nothing new is asked, said or saved. -nonameecho leaves it out.
using UnityEngine;
using UnityEngine.UI;

namespace AscendantDao.Game
{
    public sealed class NameEcho : MonoBehaviour
    {
        const string Of = "soulValley:lipWhereNamesComeBack.own", Last = "turn"; const float After = 2.5f, Lasts = 5f;
        Text words; float began;
        /// <summary>For the checks: what came back last.</summary>
        public static string Came { get; private set; } = "";

        /// <summary>A mark was told and counted.</summary>
        internal static void Told(string task, string mark)
        {
            if (task != Of || mark != Last || Route.Flag("-nonameecho")) return; var k = FindAnyObjectByType<SaveKeeper>(); var h = k != null && k.Session != null ? k.Session.Hero : null; if (h == null || string.IsNullOrWhiteSpace(h.Name)) return;
            var go = new GameObject("Name that came back", typeof(Canvas), typeof(CanvasScaler)); var c = go.GetComponent<Canvas>(); c.renderMode = RenderMode.ScreenSpaceOverlay; c.sortingOrder = -1; var s = go.GetComponent<CanvasScaler>(); s.uiScaleMode = CanvasScaler.ScaleMode.ScaleWithScreenSize; s.referenceResolution = new Vector2(1920, 1080); s.matchWidthOrHeight = 1f;
            var t = new GameObject("Name", typeof(RectTransform), typeof(Text), typeof(Shadow)).GetComponent<Text>(); t.transform.SetParent(go.transform, false); t.rectTransform.sizeDelta = new Vector2(1500, 160); t.rectTransform.anchoredPosition = new Vector2(0, 190);
            t.supportRichText = false; t.raycastTarget = false; t.font = Paper.Hand; t.fontSize = 62; t.fontStyle = FontStyle.Italic; t.alignment = TextAnchor.MiddleCenter; t.resizeTextForBestFit = true; t.resizeTextMinSize = 28; t.resizeTextMaxSize = 62; t.text = Came = h.Name.Trim() + "?"; t.color = Clear(0f);
            var it = go.AddComponent<NameEcho>(); it.words = t; it.began = Time.time + After;
        }

        static Color Clear(float a) { return new Color(0.93f, 0.95f, 0.92f, a); }

        void Update()
        {
            float at = Time.time - began; if (at > Lasts) { Destroy(gameObject); return; } if (at < 0f) return;
            words.color = Clear(0.95f * Mathf.SmoothStep(0f, 1f, at / 0.5f) * (1f - Mathf.SmoothStep(0f, 1f, (at - 2.5f) / 2.5f))); // said clearly, and then it dies away
        }
    }
}
