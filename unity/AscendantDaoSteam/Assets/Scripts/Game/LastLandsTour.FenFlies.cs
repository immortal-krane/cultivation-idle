// In the Ghostlight Fens after dusk the fireflies are many and wide enough to be seen (-only fenflies). FAILS with -nofenflies.
using System.Collections;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void FenFliesPart() { More["fenflies"] = t => t.FenFliesRun(); }

        IEnumerator FenFliesRun()
        {
            var life = SmallLife.Here; if (life == null) { Say(false, "fenflies: there is no small life here"); yield break; }
            k.Hud.CloseAll(); var was = w.transform.position; var wasYaw = w.transform.eulerAngles.y; var wasHour = k.clock.hour; k.clock.hour = 21f; if (Weather.Here != null) Weather.Here.Hold("clear");
            int tried = 0, most = 0, asked = 0; float size = 0f;
            foreach (var p in k.places)
            {
                if (tried >= 4 || most >= 12 || p.region != "ghostlightFens" || p.underground) continue; tried++;
                yield return Put(p.at, p.facing); yield return new WaitForSeconds(8f);
                asked = Mathf.Max(asked, life.FirefliesAsked); size = life.FireflySize; if (life.Fireflies > most) { most = life.Fireflies; yield return Shot("fenflies"); }
            }
            int usual = Mathf.CeilToInt(60 * (Settings.Preset == 0 ? 1f : 0.5f));
            Say(most > 0 && asked > usual && size > 0.1f, "fenflies: " + (tried == 0 ? "no place in the fens" : most + " seen at once, room for " + asked + " where the other lands have " + usual + ", each " + size.ToString("0.000") + " m"));
            k.clock.hour = wasHour; yield return Put(was, wasYaw);
        }
    }
}
