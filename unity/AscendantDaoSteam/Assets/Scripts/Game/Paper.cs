// What the menus are drawn on and with: rice paper with its fibres, a ruled border as in a thread-bound manual, ink, cinnabar
// for what is chosen next and jade for what grows. Over the world itself only a wash of ink, soft at its edges, so it covers
// little. Everything is made in code at the start, once; Hud.cs lays it out.
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.UI;

namespace AscendantDao.Game
{
    public static class Paper
    {
        // On paper.
        public static readonly Color Sheet = new Color(0.905f, 0.865f, 0.775f), Ink = new Color(0.125f, 0.105f, 0.095f), Worn = new Color(0.335f, 0.285f, 0.235f);
        /// <summary>As it was, to compare (-faint): grey words in the worn ink, and nothing behind the line of keys.</summary>
        public static readonly bool Faint = Route.Flag("-faint");
        /// <summary>The quieter words. The worn ink they had measured 3.3 to 3.7 to 1 in the pictures, its thin letters paler still than the ink; it is left for buttons that are off and for the signs on the map.</summary>
        public static readonly Color Faded = Faint ? Worn : new Color(0.188f, 0.157f, 0.130f);
        public static readonly Color Cinnabar = new Color(0.575f, 0.155f, 0.105f), Jade = new Color(0.165f, 0.415f, 0.345f), Field = new Color(0.835f, 0.785f, 0.680f), Trough = new Color(0.760f, 0.705f, 0.600f);
        // Over the world.
        public static readonly Color Pale = new Color(0.96f, 0.93f, 0.86f), Dim = new Color(0.84f, 0.80f, 0.72f), Gold = new Color(0.92f, 0.77f, 0.46f), Wash = new Color(0.055f, 0.050f, 0.050f, 0.80f);

        static Sprite frame, grain, wash, button; static Font hand;

        /// <summary>A book face with figures that stand level, from the computer; its plain one where none of these is there.</summary>
        public static Font Hand { get { return hand != null ? hand : hand = Font.CreateDynamicFontFromOSFont(new[] { "Palatino Linotype", "Book Antiqua", "URW Palladio L", "P052", "Noto Serif", "DejaVu Serif", "Georgia", "Arial" }, 24); } }

        static float Noise(float x, float y) { return Mathf.PerlinNoise(x + 31.7f, y + 12.3f); }

        static Sprite Make(int size, float border, System.Func<int, int, Color> at)
        {
            var t = new Texture2D(size, size, TextureFormat.RGBA32, true) { wrapMode = TextureWrapMode.Repeat, filterMode = FilterMode.Bilinear, hideFlags = HideFlags.HideAndDontSave }; var px = new Color[size * size];
            for (int y = 0; y < size; y++) for (int x = 0; x < size; x++) px[y * size + x] = at(x, y);
            t.SetPixels(px); t.Apply(true, true); var s = Sprite.Create(t, new Rect(0, 0, size, size), new Vector2(0.5f, 0.5f), 100f, 0, SpriteMeshType.FullRect, Vector4.one * border); s.hideFlags = HideFlags.HideAndDontSave; return s;
        }

        /// <summary>The sheet: a little darker at the edge, and inside it a thick rule and a thin one.</summary>
        static Sprite Frame { get { if (frame == null) frame = Make(96, 40f, (x, y) =>
        {
            float d = Mathf.Min(Mathf.Min(x, 95 - x), Mathf.Min(y, 95 - y)) + 0.5f; var c = Color.Lerp(Sheet * 0.80f, Sheet, Mathf.SmoothStep(0f, 1f, d / 30f));
            float rule = Mathf.Max(Mathf.Clamp01(1.5f - Mathf.Abs(d - 10f)) * 0.75f, Mathf.Clamp01(1.0f - Mathf.Abs(d - 15f)) * 0.55f); c = Color.Lerp(c, Ink, rule); c.a = Mathf.Clamp01(d); return c;
        }); return frame; } }

        /// <summary>Fibres and clouding, laid over the sheet; it joins itself at every edge.</summary>
        static Sprite Grain { get { if (grain == null)
        {
            const int N = 256; var lie = new float[N * N]; var rnd = new System.Random(11);
            for (int i = 0; i < 420; i++)
            {
                float x = (float)rnd.NextDouble() * N, y = (float)rnd.NextDouble() * N, way = (float)rnd.NextDouble() * 6.283f, bend = ((float)rnd.NextDouble() - 0.5f) * 0.09f, dark = 0.25f + 0.75f * (float)rnd.NextDouble(); int long_ = 12 + rnd.Next(46);
                for (int k = 0; k < long_; k++) { lie[((int)y & 255) * N + ((int)x & 255)] += dark * 0.5f; x += Mathf.Cos(way); y += Mathf.Sin(way); way += bend; }
            }
            grain = Make(N, 0f, (x, y) =>
            {
                float u = x / (float)N, v = y / (float)N, cloud = 0f; // the cloud fades into its own copy a sheet away, so there is no seam
                for (int a = 0; a < 2; a++) for (int b = 0; b < 2; b++) cloud += Noise((u + a) * 3f, (v + b) * 3f) * (a == 0 ? u : 1 - u) * (b == 0 ? v : 1 - v);
                return new Color(0.30f, 0.21f, 0.11f, Mathf.Clamp01(Mathf.Min(0.5f, lie[y * N + x]) * 0.20f + Mathf.Max(0f, cloud - 0.42f) * 0.22f));
            });
        } return grain; } }

        /// <summary>A wash of ink, gone to nothing at its edges.</summary>
        static Sprite WashOf { get { if (wash == null) wash = Make(96, 44f, (x, y) =>
        {
            float dx = Mathf.Max(0f, 40f - Mathf.Min(x, 95 - x)) / 40f, dy = Mathf.Max(0f, 40f - Mathf.Min(y, 95 - y)) / 40f, d = Mathf.Sqrt(dx * dx + dy * dy) + (Noise(x * 0.11f, y * 0.11f) - 0.5f) * 0.22f * Mathf.Max(dx, dy);
            return new Color(1, 1, 1, Mathf.SmoothStep(1f, 0f, d));
        }); return wash; } }

        /// <summary>A button: a thin line round a plain field, its corners just broken.</summary>
        static Sprite Plate { get { if (button == null) button = Make(32, 12f, (x, y) =>
        {
            float ex = Mathf.Min(x, 31 - x) + 0.5f, ey = Mathf.Min(y, 31 - y) + 0.5f, d = Mathf.Min(Mathf.Min(ex, ey), (ex + ey - 4f) * 0.7071f); float line = Mathf.Clamp01(1.6f - Mathf.Abs(d - 1.4f)); return new Color(1 - 0.38f * line, 1 - 0.40f * line, 1 - 0.42f * line, Mathf.Clamp01(d));
        }); return button; } }

        public static void AsSheet(Image i)
        {
            i.sprite = Frame; i.type = Image.Type.Sliced; i.color = Color.white; var go = new GameObject("Grain", typeof(RectTransform), typeof(Image), typeof(LayoutElement)); go.transform.SetParent(i.transform, false); go.GetComponent<LayoutElement>().ignoreLayout = true;
            var g = go.GetComponent<Image>(); g.sprite = Grain; g.type = Image.Type.Tiled; g.raycastTarget = false; var r = g.rectTransform; r.anchorMin = Vector2.zero; r.anchorMax = Vector2.one; r.offsetMin = Vector2.one * 2f; r.offsetMax = Vector2.one * -2f;
        }

        public static void AsWash(Image i) { i.sprite = WashOf; i.type = Image.Type.Sliced; i.color = Wash; i.raycastTarget = false; }
        public static void AsPlate(Image i) { i.sprite = Plate; i.type = Image.Type.Sliced; i.color = Color.white; }
    }

    /// <summary>A button on paper: ink on a plain field; cinnabar, with pale letters, under the pointer or the keys.</summary>
    public sealed class PaperButton : Button
    {
        protected override void DoStateTransition(SelectionState state, bool instant)
        {
            base.DoStateTransition(state, instant); foreach (var t in GetComponentsInChildren<Text>(true)) // the small print under the name too
            t.color = state == SelectionState.Disabled ? Paper.Worn : state == SelectionState.Normal || state == SelectionState.Highlighted && !Two ? Paper.Ink : Paper.Pale;
        }

        /// <summary>As it was, to compare: red under the pointer and red in hand (-twored).</summary>
        public static readonly bool Two = Route.Flag("-twored");

        /// <summary>A pointer that moves onto it takes the hand along, so that one button is red and not two. One that only lies there while a list moves under it does not, and nobody is taken out of a line they are typing.</summary>
        public override void OnPointerEnter(UnityEngine.EventSystems.PointerEventData how)
        {
            base.OnPointerEnter(how); var all = UnityEngine.EventSystems.EventSystem.current; if (all == null || Two || how.delta.sqrMagnitude < 0.01f || !IsInteractable() || all.alreadySelecting) return;
            var from = how.position - how.delta; if (from.x < 0f || from.y < 0f) return; // let go as a page opens, the pointer jumps in from outside the picture: nobody moved it
            var now = all.currentSelectedGameObject; if (now == gameObject || now != null && now.GetComponent<InputField>() != null) return; all.SetSelectedGameObject(gameObject);
        }
    }
}
