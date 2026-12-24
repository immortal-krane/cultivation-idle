// Being taken to another place of the land by somebody who does it for a living: a ferry, an ox cart, a basket on a rope. The page has
// the button and takes the fare (src/steam/works/ride.ts, "goes"). Here the picture fades, what is said on the way stands on the dark
// for as long as it takes to read, or until the use key, and they step off where one comes into that place (School.WaysInto).
//
// Until they stand there it counts as being carried (Rides.Aboard), so nothing is saved, spoken or worked meanwhile. If no footing there will
// hold them, Rig.Return puts them back where they last stood, and they are told.
using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.UI;

namespace AscendantDao.Game
{
    public static class Crossing
    {
        static Rig by; static bool on;
        /// <summary>On the way. A world that has been left carries nobody.</summary>
        public static bool Out { get { return on && by != null; } }

        /// <summary>What it sounds like to set out: the oar, the rope, the wheel, the runners.</summary>
        static HandSound.Of Sound(string with)
        {
            switch (with)
            {
                case "ferry": case "raft": case "boat": case "ship": return HandSound.Of.Splash;
                case "lift": case "basket": return HandSound.Of.Reel;
                case "sled": case "camel": return HandSound.Of.Rustle;
                default: return HandSound.Of.Wood;
            }
        }

        /// <summary>Why they cannot be taken anywhere now, or null.</summary>
        static string No(SaveKeeper keeper)
        {
            var rig = keeper.rig; var hunts = Hunts.Here; if (hunts != null && hunts.Threatened) return "Not while something is after you.";
            return !keeper.Living || rig == null || rig.Holding || Ferry.Sailing || !rig.walker.enabled || rig.walker.frozen || rig.walker.Flying || Acts.Working || Stories.Speaking ? "Not now." : null;
        }

        /// <summary>To the place of this id ("land:place"), by this. False when they stay where they are, and then it is said why.</summary>
        public static bool Go(SaveKeeper keeper, string place, string with, string talk)
        {
            var hud = keeper.Hud; string no = No(keeper); var ways = no == null ? School.WaysInto(place) : null; if (no == null && ways == null) { no = "Nobody can find the way there today."; Debug.LogWarning("[Crossing] this land has no place called " + place); }
            if (no != null) { hud.Toast(no); return false; }
            by = keeper.rig; on = true; by.StartCoroutine(Take(keeper, place, ways, with, talk ?? "")); return true;
        }

        static IEnumerator Take(SaveKeeper keeper, string place, List<Rig.Footing> ways, string with, string talk) // on the rig, as a night in a bed is
        {
            var rig = by; var w = rig.walker; w.frozen = true; var from = new Rig.Footing { at = w.transform.position, facing = w.transform.eulerAngles.y }; HandSound.Play(Sound(with), 0.5f, 0.8f);
            yield return Curtain.Draw(1f, 0.7f);
            var words = Words(keeper.Hud, talk); ways.Add(from); rig.Return(ways); yield return null;
            float until = Time.unscaledTime + (talk.Length > 0 ? Mathf.Clamp(1.8f + talk.Length * 0.05f, 3f, 14f) : 1.2f), next = Time.unscaledTime + 0.7f;
            while (rig.Holding || Time.unscaledTime < until)
            {
                if (rig.controls != null && rig.controls.Interact.WasPressedThisFrame()) until = 0f;
                if (Time.unscaledTime >= next) { next = Time.unscaledTime + 1.6f; HandSound.Play(Sound(with), 0.18f, 0.7f); }
                yield return null;
            }
            if (words != null) Object.Destroy(words); School.Soon(); w.frozen = false; on = false; // before it is light, so that nothing that goes wrong with the picture keeps them there
            if (School.Off(place, w.transform.position)) { Debug.LogWarning("[Crossing] nowhere to stand on the way into " + place + ": " + rig.Landed); keeper.Hud.Toast("They turn back half way. There is no getting there today."); }
            yield return Curtain.Draw(0f, 0.9f);
        }

        /// <summary>What is said on the way, on the dark: the curtain is over everything else on the screen.</summary>
        static GameObject Words(Hud hud, string talk)
        {
            if (talk.Length == 0) return null; var go = new GameObject("On the way", typeof(Canvas), typeof(CanvasScaler)); var canvas = go.GetComponent<Canvas>(); canvas.renderMode = RenderMode.ScreenSpaceOverlay; canvas.sortingOrder = 501;
            var scale = go.GetComponent<CanvasScaler>(); scale.uiScaleMode = CanvasScaler.ScaleMode.ScaleWithScreenSize; scale.referenceResolution = new Vector2(1920, 1080) / Settings.TextScale; scale.matchWidthOrHeight = 0.5f; // as the rest of the screen (Hud.cs)
            var t = hud.Written(go.transform, 26, Paper.Pale, FontStyle.Normal, TextAnchor.MiddleCenter); Object.Destroy(t.GetComponent<Outline>()); /* its edge is for bright ground */ t.text = talk; t.horizontalOverflow = HorizontalWrapMode.Wrap; t.verticalOverflow = VerticalWrapMode.Overflow; t.lineSpacing = 1.15f;
            var r = t.rectTransform; r.anchorMin = r.anchorMax = r.pivot = new Vector2(0.5f, 0.5f); r.anchoredPosition = Vector2.zero; r.sizeDelta = new Vector2(900, 400); return go;
        }
    }
}
