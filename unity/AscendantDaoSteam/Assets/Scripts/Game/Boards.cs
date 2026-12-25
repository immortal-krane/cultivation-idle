// The writing on the boards of buildings: town gates, shops, halls. The kit's boards are blank and shared by many houses, so the words are not in the models;
// Editor/LandSigns.cs found every board as the land was built and says what stands on it (Core/BoardNames.cs). Written a centimetre before the wood, only near.
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.UI;

namespace AscendantDao.Game
{
    public sealed class Boards : MonoBehaviour
    {
        [System.Serializable] public struct One { public string text; public Vector3 at, face, up; /* outward from the wood, and up along it */ public float wide, high; }
        public One[] all = new One[0];

        const float Near = 34f, Off = 40f, Clear = 0.01f, Unit = 0.005f; const int Most = 12; // in one tile at a time
        Text[] made; float next; int shown;

        void OnEnable() { next = Time.time + Random.value * 0.5f; }

        /// <summary>Paint does not shine: by night it is as dark as the wood round it.</summary>
        static Color Paint()
        {
            float h = DayClock.Now != null ? DayClock.Now.hour : 10f, day = Mathf.Min(Mathf.InverseLerp(4.5f, 8f, h), Mathf.InverseLerp(20.5f, 16.5f, h)); var c = Paper.Gold * Mathf.Lerp(0.26f, 0.9f, day); c.a = 1f; return c;
        }

        void Update()
        {
            if (Time.time < next) return; next = Time.time + 0.5f; var cam = Camera.main; if (cam == null || all.Length == 0) return; if (made == null) made = new Text[all.Length];
            var eye = cam.transform.position; var paint = Paint();
            for (int i = 0; i < all.Length; i++)
            {
                var to = eye - all[i].at; float d = to.magnitude; bool on = made[i] != null && made[i].enabled, want = d < (on ? Off : Near) && Vector3.Dot(to, all[i].face) > 0f && (on || shown < Most);
                if (want != on) { if (made[i] == null) made[i] = Write(all[i]); made[i].enabled = want; shown += want ? 1 : -1; } if (want) made[i].color = paint;
            }
        }

        Text Write(One b)
        {
            var go = new GameObject("Board: " + b.text.Replace("\n", "")); go.transform.SetParent(transform, false); go.transform.SetPositionAndRotation(b.at + b.face * Clear, Quaternion.LookRotation(-b.face, b.up)); go.transform.localScale = Vector3.one * Unit;
            var c = go.AddComponent<Canvas>(); c.renderMode = RenderMode.WorldSpace; var t = new GameObject("Words").AddComponent<Text>(); t.transform.SetParent(go.transform, false);
            var r = t.rectTransform; r.sizeDelta = new Vector2(b.wide * 0.84f, b.high * 0.78f) / Unit; ((RectTransform)go.transform).sizeDelta = r.sizeDelta;
            t.font = Paper.Hand; t.text = b.text; t.alignment = TextAnchor.MiddleCenter; t.raycastTarget = false; t.resizeTextForBestFit = true; t.resizeTextMinSize = 8; t.resizeTextMaxSize = 150; t.horizontalOverflow = HorizontalWrapMode.Wrap; t.verticalOverflow = VerticalWrapMode.Truncate; t.lineSpacing = b.text.IndexOf('\n') > 0 ? 0.8f : 0.9f; return t;
        }
    }
}
