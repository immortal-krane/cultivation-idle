// The heading and the line of help on the map lie on full paper, not on the fading edge of it (-only mapplate).
using System.Collections;
using UnityEngine;
using UnityEngine.InputSystem;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void MapPlatePart() { More["mapplate"] = t => t.MapPlateRun(); }

        IEnumerator MapPlateRun()
        {
            Keys(); k.Hud.CloseAll(); yield return Press(Key.M, 0.3f); var map = k.GetComponent<MapScreen>(); yield return Until(() => map.Showing, 15f); if (!map.Showing) { Say(false, "mapplate: the map does not open"); yield break; }
            yield return new WaitForSecondsRealtime(1f); Say(map.Backed >= 43.5f, "mapplate: the paper reaches " + map.Backed.ToString("0") + " beyond the words, and fades over 44"); yield return Shot("mapplate-land");
            k.Hud.CloseAll(); yield return Until(() => !map.Showing, 5f);
        }
    }
}
