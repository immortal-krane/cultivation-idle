// What one sees under the water of a cavern (Walker.cs, Dived): a dim green film over the picture while the camera is under, deeper the further down it is.
// It lies under everything the Hud writes. Made at the first dive, and it goes again with the walker's scene.
using UnityEngine;
using UnityEngine.UI;

namespace AscendantDao.Game
{
    public sealed class DiveFilm : MonoBehaviour
    {
        static DiveFilm here; Image film; float shown;

        public static void Ready()
        {
            if (here != null || Application.isBatchMode || Route.Flag("-nofilm")) return;
            var go = new GameObject("Under water"); here = go.AddComponent<DiveFilm>(); var c = go.AddComponent<Canvas>(); c.renderMode = RenderMode.ScreenSpaceOverlay; c.sortingOrder = -50;
            var on = new GameObject("film", typeof(RectTransform)); on.transform.SetParent(go.transform, false); var r = (RectTransform)on.transform; r.anchorMin = Vector2.zero; r.anchorMax = Vector2.one; r.offsetMin = r.offsetMax = Vector2.zero;
            here.film = on.AddComponent<Image>(); here.film.raycastTarget = false; here.film.enabled = false;
        }

        void LateUpdate()
        {
            var eye = Camera.main; float want = 0f; bool hot; if (eye != null) { float over = Waters.Over(eye.transform.position, out hot) - eye.transform.position.y; if (!hot && over > 0f) want = Mathf.Lerp(0.38f, 0.66f, over / 5f); }
            shown = want <= 0f ? 0f : shown <= 0f ? want : Mathf.MoveTowards(shown, want, Time.deltaTime * 0.4f); // the surface is crossed at once; the dark comes slowly
            film.enabled = shown > 0f; if (film.enabled) film.color = new Color(0.03f, 0.17f, 0.18f, shown);
        }
    }
}
