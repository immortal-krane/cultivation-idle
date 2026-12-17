// A menu that is the whole screen: the map (MapScreen.cs). It counts as an open menu like the rest (the world stops listening,
// Back leaves it), but it keeps its own keys, so the rows-and-focus work of the other menus passes it by.
using System;
using UnityEngine;
using UnityEngine.EventSystems;
using UnityEngine.UI;

namespace AscendantDao.Game
{
    public sealed partial class Hud
    {
        GameObject whole;
        Func<bool> inside; // what Back closes inside it first; true when there was something

        /// <summary>The whole-screen menu is the one on top.</summary>
        public bool WholeOpen { get { return whole != null && open.Count > 0 && open.Peek() == whole; } }

        /// <summary>Opens it: an empty sheet over the world, under the messages. `back` is asked before Back closes it.</summary>
        public RectTransform OpenWhole(string name, Func<bool> back)
        {
            whole = new GameObject(name, typeof(RectTransform), typeof(Image), typeof(CanvasGroup)); inside = back;
            whole.transform.SetParent(canvas.transform, false); whole.transform.SetAsFirstSibling(); Stretch((RectTransform)whole.transform);
            var i = whole.GetComponent<Image>(); i.color = Paper.Sheet; i.raycastTarget = false;
            open.Push(whole); Rest(false);
            prompt.gameObject.SetActive(false);
            controls.MenuOpen(true);
            if (onMenu != null) onMenu(true);
            if (EventSystem.current != null) EventSystem.current.SetSelectedGameObject(null);
            Cursor.lockState = CursorLockMode.None; Cursor.visible = true;
            return (RectTransform)whole.transform;
        }

        /// <summary>The card and the line of keys belong to the walk.</summary>
        void Rest(bool show) { cardTitle.transform.parent.gameObject.SetActive(show); help.gameObject.SetActive(show); }

        /// <summary>What was on top has been closed: if that was the whole screen, the walk's own signs come back.</summary>
        void Gone(GameObject what) { if (what != whole) return; whole = null; inside = null; Rest(true); }

        /// <summary>Back was pressed on it. True when only something inside it closed.</summary>
        bool Inside() { return WholeOpen && inside != null && inside(); }

        /// <summary>A sheet at the right of the whole screen, for words and buttons.</summary>
        public Transform Side(RectTransform on, string title, float wide)
        {
            var p = Panel(on, "Card", new Vector2(1, 1), new Vector2(-36, -36), new Vector2(wide, 0));
            Paper.AsSheet(p.GetComponent<Image>()); Inset(p, 40, 34); Label(p, title, 30, Paper.Cinnabar, FontStyle.Bold);
            return p;
        }

        /// <summary>Words set where they are put, in ink with a pale edge so they read over any ground.</summary>
        public Text Written(Transform on, int size, Color ink, FontStyle style, TextAnchor align)
        {
            var t = Label(on, "", size, ink, style, align); t.raycastTarget = false; t.horizontalOverflow = HorizontalWrapMode.Overflow;
            var edge = t.gameObject.AddComponent<Outline>(); edge.effectColor = new Color(Paper.Sheet.r, Paper.Sheet.g, Paper.Sheet.b, 0.55f); edge.effectDistance = new Vector2(1.6f, -1.6f);
            return t;
        }

        /// <summary>The canvas's own size, in the units things are laid out in, and how many of the screen's dots one is.</summary>
        public Vector2 Size { get { return ((RectTransform)canvas.transform).rect.size; } }
        public float Dots { get { return canvas.scaleFactor; } }
        public Transform Root { get { return canvas.transform; } }
    }
}
