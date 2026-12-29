// What a fight shows at the head of the screen (HuntHud.cs): the name, the line under it in one, two and three rows, the bar and the last blow's number
// never touch, in letters of every size. With -tightplate it must say FAIL. It makes a plate of its own; the player's text size is neither changed nor kept.
using System.Collections;
using UnityEngine;
using UnityEngine.UI;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void FoePlatePart() { More["foeplate"] = t => t.FoePlateRun(); }

        /// <summary>The lowest and the highest dot of the letters themselves on the screen, not of the box they are written in.</summary>
        static Vector2 Ink(Text t)
        {
            var low = new Vector2(float.MaxValue, float.MinValue); var v = t.cachedTextGenerator.verts; float by = 1f / t.pixelsPerUnit;
            for (int i = 0; i + 3 < v.Count; i += 4)
            {
                if (Mathf.Abs(v[i].position.y - v[i + 2].position.y) < 0.5f) continue; // a space
                for (int c = 0; c < 4; c++) { float y = t.transform.TransformPoint(v[i + c].position * by).y; low.x = Mathf.Min(low.x, y); low.y = Mathf.Max(low.y, y); }
            }
            return low;
        }

        IEnumerator FoePlateRun()
        {
            var gate = System.Array.Find(k.places, q => q.region == "azureFoothills" && q.id == SaveKeeper.Arrival); Weather.Here.Hold("clear"); k.clock.hour = 10f; yield return Put(gate.at, gate.facing); yield return Until(() => Land.Of("azureFoothills") != null, 30f);
            var s = Land.Of("azureFoothills").sites.Find("lowerTerraces"); if (s == null) { Say(false, "foeplate: no hunting ground"); yield break; } yield return Put(s.stand, s.yaw); yield return Until(() => Hunts.Here.Herd != null && Hunts.Here.Herd.all.Exists(q => q.Alive), 40f); if (Hunts.Here.Herd == null) { Say(false, "foeplate: no herd came"); yield break; }
            var herd = Hunts.Here.Herd; var one = herd.all.Find(q => q.Alive); if (one == null) { Say(false, "foeplate: none of the herd is alive"); yield break; }
            var real = Hunts.Here.transform.Find("Hunt"); if (real != null) real.gameObject.SetActive(false); // the game's own plate, which may come too when the herd is near
            var own = new GameObject("Plate to look at"); var hud = own.AddComponent<HuntHud>(); hud.Build(k.rig.controls); var foe = hud.transform.Find("Hunt/Plate"); var all = foe.GetComponentsInChildren<Text>(true); Text name = all[0], kind = all[1], blow = all[2]; var bar = (RectTransform)foe.Find("Trough"); var four = new Vector3[4];
            // The words are the engine's (src/steam/terror.ts): none, one more row, and one that needs two more.
            string[] says = { "", "Its venom is in you, 5 of 5. A healing pill or a dish washes it out.", "Its shell has hardened. Wait it out, or crack it: a stun, or an art that breaks armour." };
            foreach (float letters in new[] { 1f, 1.25f, 1.6f })
            {
                hud.letters = letters; float first = 0f, second = 0f;
                for (int i = 0; i < says.Length; i++)
                {
                    hud.habit = says[i]; for (float end = Time.realtimeSinceStartup + 1.2f; Time.realtimeSinceStartup < end;) { hud.Show(null, one, herd, true); yield return null; }
                    hud.Blow("128", false); hud.Show(null, one, herd, true); yield return new WaitForEndOfFrame();
                    float dot = Screen.height / 1080f * letters; int rows = kind.cachedTextGenerator.lineCount; Vector2 n = Ink(name), l = Ink(kind), b = Ink(blow); bar.GetWorldCorners(four); float barLow = four[0].y, barTop = four[1].y; ((RectTransform)foe).GetWorldCorners(four); float over = (n.x - l.y) / dot, under = (l.x - barTop) / dot, last = (barLow - b.y) / dot; string bad = "";
                    if (i == 0) { first = over; second = under; if (rows != 1) bad += " the plain line has " + rows + " rows, so nothing can be told from it;"; else if (((RectTransform)foe).sizeDelta != new Vector2(620, 140) || name.rectTransform.anchoredPosition.y != 34f || kind.rectTransform.anchoredPosition.y != 6f || bar.anchoredPosition.y != -20f || blow.rectTransform.anchoredPosition.y != -42f) bad += " with one row it does not stand as it always did;"; }
                    else { if (rows < i + 1) bad += " only " + rows + " rows, so it was not tried;"; if (over < first - 1.5f) bad += " the name is nearer to the line than with one row;"; if (under < second - 1.5f) bad += " the bar is nearer to the line than with one row;"; }
                    if (over <= 0f) bad += " the name and the line touch;"; if (under <= 0f) bad += " the line and the bar touch;"; if (last <= 0f) bad += " the bar and the number touch;"; if (n.y > four[1].y || b.x < four[0].y || four[1].y > Screen.height) bad += " something stands outside the plate;";
                    Say(bad == "", "foeplate: " + rows + " rows at " + (letters * 100f).ToString("0") + "%: " + over.ToString("0.0") + " between the name and the line, " + under.ToString("0.0") + " between it and the bar, " + last.ToString("0.0") + " under that" + (bad == "" ? "" : ":" + bad)); yield return Shot("foeplate-" + (letters * 100f).ToString("0") + "-" + (i + 1));
                }
            }
            Destroy(own); if (real != null) real.gameObject.SetActive(true);
        }
    }
}
