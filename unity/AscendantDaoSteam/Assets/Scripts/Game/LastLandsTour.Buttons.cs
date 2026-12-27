// The words on a button lie inside it, with as much room over them as under them, and a long page still fits the screen (Hud.cs, Button and Fit): a made page, the
// furnace's and the forge's own, and the Daos', in letters of the usual size and of the largest.
using System.Collections;
using UnityEngine;
using UnityEngine.UI;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void ButtonsPart() { More["buttons"] = t => t.ButtonsRun(); }

        /// <summary>What is wrong with the page that is open, or "".</summary>
        string Words(out int buttons, out float least)
        {
            string bad = ""; buttons = 0; least = 99f; var hud = k.Hud; var over = new Vector3[4]; RectTransform page = null;
            foreach (var b in hud.GetComponentsInChildren<PaperButton>())
            {
                buttons++; var box = ((RectTransform)b.transform).rect; float top = float.MinValue, foot = float.MaxValue, before = float.MaxValue; if (page == null) { var up = b.transform.parent; while (up.parent != null && up.parent.GetComponent<Canvas>() == null) up = up.parent; page = (RectTransform)up; }
                foreach (var t in b.GetComponentsInChildren<Text>())
                {
                    if (t.text.Length == 0) continue; var r = t.rectTransform.rect; float tall = t.preferredHeight, mid = r.center.y; var how = t.alignment; if (how <= TextAnchor.UpperRight) mid = r.yMax - tall * 0.5f; else if (how >= TextAnchor.LowerLeft) mid = r.yMin + tall * 0.5f;
                    float y = b.transform.InverseTransformPoint(t.transform.TransformPoint(new Vector3(0f, mid, 0f))).y; if (y + tall * 0.5f > before + 0.5f) bad += " two lines of \"" + b.name + "\" lie on each other;"; before = y - tall * 0.5f;
                    top = Mathf.Max(top, y + tall * 0.5f); foot = Mathf.Min(foot, y - tall * 0.5f); least = Mathf.Min(least, t.fontSize * page.localScale.x);
                }
                if (top < foot) continue; float above = box.yMax - top, below = foot - box.yMin; if (above < 6.5f || below < 6.5f || Mathf.Abs(above - below) > 3f) bad += " \"" + b.name.Substring(b.name.LastIndexOf('|') + 1) + "\" has " + above.ToString("0") + " over its words and " + below.ToString("0") + " under;";
            }
            if (page == null) return " no button on it;"; page.GetWorldCorners(over); float wide = (over[2].x - over[0].x) / hud.Dots, high = (over[1].y - over[0].y) / hud.Dots; if (wide > hud.Size.x + 1f || high > hud.Size.y + 1f) bad += " the page is " + wide.ToString("0") + " by " + high.ToString("0") + " on a screen of " + hud.Size.x.ToString("0") + " by " + hud.Size.y.ToString("0") + ";";
            return bad;
        }

        IEnumerator ButtonsRun()
        {
            k.Hud.CloseAll(); yield return null; int real = 0; var scaler = k.Hud.GetComponentInChildren<CanvasScaler>(); var was = scaler.referenceResolution;
            foreach (var letters in new[] { 1f, 1.6f })
            {
                scaler.referenceResolution = new Vector2(1920, 1080) / letters; string size = letters > 1f ? ", largest letters" : ""; yield return null; // the player's own setting is not touched
                foreach (var what in new[] { "made", "craft|bench_alchemy|bench|alchemy|list|0|0", "craft|bench_alchemy|bench|alchemy|list|1|0", "craft|bench_alchemy|bench|alchemy|list|2|0", "craft|bench_smithing|bench|smithing|list|1|0", "dao/" })
                {
                    if (what == "made")
                    {
                        var p = k.Hud.OpenMenu("Buttons", null, 1300); Transform row = null; var names = new[] { "Ready now", "For cultivation", "For fighting", "For breakthroughs and storms", "For a longer life", "For work and fortune" };
                        for (int i = 0; i < names.Length; i++) { if (i % 5 == 0) row = k.Hud.Row(p); k.Hud.Button(row, names[i], () => { }).GetComponentInChildren<Text>().fontSize = 19; } k.Hud.Button(p, "Back", () => { });
                    }
                    else { k.Cultivation.OpenPage(what); yield return Until(() => k.Hud.MenuOpen, 4f); if (!k.Hud.MenuOpen) { said.Add("LOOK buttons: " + what + " does not open for this cultivator"); continue; } if (what.StartsWith("craft")) real++; }
                    yield return new WaitForSecondsRealtime(0.5f); int n; float least; var bad = Words(out n, out least); string name = what == "made" ? "a made page" : k.Hud.Page + " " + what.Substring(what.IndexOf('|') + 1);
                    Say(bad.Length == 0, "buttons: " + name + size + ", " + n + " buttons, page " + k.Hud.MenuSize + ", smallest letters " + (least * letters * 0.6667f).ToString("0.0") + " dots on a screen of 1280 by 720" + (bad.Length > 0 ? ":" + bad : ""));
                    yield return Shot("buttons-" + what.Replace('|', '-').Replace('/', '-') + (letters > 1f ? "-large" : "")); k.Hud.CloseAll(); yield return null; yield return null;
                }
            }
            scaler.referenceResolution = was; if (real == 0) Say(false, "buttons: no furnace or forge page opened, and those were the fault: play it with a cultivator who has one");
        }
    }
}
