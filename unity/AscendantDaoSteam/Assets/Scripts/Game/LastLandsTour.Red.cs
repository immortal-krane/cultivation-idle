// One red button, where the hand is (Paper.cs, PaperButton): the pointer takes it along, and what the pointer only lies on is not red.
using UnityEngine.EventSystems;
using UnityEngine.UI;
using System.Collections;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void RedPart() { More["red"] = t => t.RedRun(); }

        IEnumerator RedRun()
        {
            var es = EventSystem.current; if (es == null) { Say(false, "red: nothing listens to the pointer"); yield break; } var was = es.currentSelectedGameObject; var page = new GameObject("Red", typeof(RectTransform), typeof(Canvas)); var a = k.Hud.Button(page.transform, "One", () => { }); var b = k.Hud.Button(page.transform, "Two", () => { });
            es.SetSelectedGameObject(a.gameObject); yield return null; var still = new PointerEventData(es); ExecuteEvents.Execute(b.gameObject, still, ExecuteEvents.pointerEnterHandler); yield return new WaitForSecondsRealtime(0.2f); System.Func<Button, bool> red = o => { var c = o.targetGraphic.canvasRenderer.GetColor(); return c.r - c.g > 0.25f; };
            Say(red(a) && !red(b), "red: a pointer that lies still takes nothing, and only the button in hand is red"); ExecuteEvents.Execute(b.gameObject, still, ExecuteEvents.pointerExitHandler); var moved = new PointerEventData(es) { delta = new Vector2(3f, 0f), position = new Vector2(400f, 400f) }; ExecuteEvents.Execute(b.gameObject, moved, ExecuteEvents.pointerEnterHandler); yield return new WaitForSecondsRealtime(0.2f);
            Say(!red(a) && red(b) && es.currentSelectedGameObject == b.gameObject, "red: a pointer that moves takes the red along"); es.SetSelectedGameObject(was); Destroy(page);
            // From the world, where the pointer is held: a page opens under it, and what comes first stays in hand.
            k.Hud.CloseAll(); Cursor.lockState = CursorLockMode.Locked; yield return null; yield return null; var panel = k.Hud.OpenMenu("Red"); var first = k.Hud.Button(panel, "1", () => { }); for (int i = 2; i < 12; i++) k.Hud.Button(panel, i.ToString(), () => { }); for (int i = 0; i < 4; i++) yield return null;
            yield return new WaitForSecondsRealtime(0.3f); var held = es.currentSelectedGameObject; Say(held == first.gameObject, "red: a page opens with its first button in hand" + (held == first.gameObject ? "" : ", not " + (held != null ? held.name : "none"))); if (!Application.isFocused) said.Add("LOOK red: the window was not in front, so the pointer may never have come in"); k.Hud.CloseAll();
        }
    }
}
