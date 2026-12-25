// A short fade to black and back, for the few ways that are not walked all the way (Underground.cs).
using System.Collections;
using UnityEngine;
using UnityEngine.UI;

namespace AscendantDao.Game
{
    public static class Curtain
    {
        static CanvasGroup cloth; static int hand;

        /// <summary>The picture goes dark or is dark: they are being taken somewhere, and the use key does nothing (Rig). Over as soon as it comes back.</summary>
        public static bool Closing { get; private set; }

        static CanvasGroup Cloth()
        {
            if (cloth != null) return cloth;
            var go = new GameObject("Curtain", typeof(Canvas), typeof(CanvasGroup));
            var canvas = go.GetComponent<Canvas>(); canvas.renderMode = RenderMode.ScreenSpaceOverlay; canvas.sortingOrder = 500;
            var sheet = new GameObject("Black", typeof(Image)).GetComponent<Image>(); sheet.transform.SetParent(go.transform, false); sheet.color = Color.black; sheet.raycastTarget = false;
            var r = sheet.rectTransform; r.anchorMin = Vector2.zero; r.anchorMax = Vector2.one; r.offsetMin = r.offsetMax = Vector2.zero;
            cloth = go.GetComponent<CanvasGroup>(); cloth.alpha = 0f; cloth.blocksRaycasts = cloth.interactable = false;
            return cloth;
        }

        public static IEnumerator Draw(float to, float seconds)
        {
            var c = Cloth(); int mine = ++hand; Closing = to > 0.5f;
            while (mine == hand && !Mathf.Approximately(c.alpha, to)) { c.alpha = Mathf.MoveTowards(c.alpha, to, Time.unscaledDeltaTime / seconds); yield return null; }
        }
    }
}
