// What the settings page says of time is so (-only pageopen): the hour moves on behind an open page.
using System.Collections;
using System.Linq;
using UnityEngine;
using UnityEngine.UI;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void PageOpenPart() { More["pageopen"] = t => t.PageOpenRun(); }

        IEnumerator PageOpenRun()
        {
            k.Hud.CloseAll(); yield return null; bool ran = k.clock.running; k.clock.hour = 10f; k.clock.running = true; Menus.SettingsMenu(k.Hud, k.rig.controls, k.rig.follow); yield return new WaitForSecondsRealtime(0.5f);
            bool told = k.Hud.Root.GetComponentsInChildren<Text>().Any(t => t.text.StartsWith("The day, its people and your qi go on")); Say(told, "pageopen: the settings page says that time goes on");
            float from = k.clock.hour; yield return new WaitForSecondsRealtime(3f); float went = (k.clock.hour - from) * k.clock.HourSeconds; Say(k.Hud.MenuOpen && went > 2f, "pageopen: in three seconds behind the open page the day went on by " + went.ToString("0.0") + " seconds");
            yield return Shot("pageopen"); k.Hud.CloseAll(); k.clock.running = ran; k.clock.hour = 10f;
        }
    }
}
