// A lantern in somebody's hand, lit when it grows dark: whoever keeps a watch, or walks at night, at the new places (School.cs). It
// hangs from the hand, whatever the arm is doing, and goes when its bearer goes.
using UnityEngine;

namespace AscendantDao.Game
{
    [DefaultExecutionOrder(70)] // after the clips
    public sealed class WatchLamp : MonoBehaviour
    {
        Transform hand, lamp; Light lit; Renderer skin; MaterialPropertyBlock glow;

        /// <summary>Into the hand of a figure that stands in the world. Once each.</summary>
        internal static void Give(GameObject to)
        {
            var w = to.AddComponent<WatchLamp>(); w.hand = Figure.Find(to.transform, "LeftHand") ?? Figure.Find(to.transform, "RightHand"); if (w.hand == null) { Destroy(w); return; }
            var go = new GameObject("Watch lantern"); go.transform.SetParent(to.transform, false); go.AddComponent<MeshFilter>().sharedMesh = HandMesh.Get("held lantern", Errand.Lantern); w.lamp = go.transform;
            w.skin = go.AddComponent<MeshRenderer>(); w.skin.sharedMaterial = HandMesh.Paint; w.glow = new MaterialPropertyBlock();
            var l = new GameObject("Light"); l.transform.SetParent(go.transform, false); l.transform.localPosition = new Vector3(0, 0.36f, 0); w.lit = l.AddComponent<Light>(); w.lit.type = LightType.Point; w.lit.range = 8f; w.lit.color = new Color(1f, 0.76f, 0.46f); w.lit.shadows = LightShadows.None; go.SetActive(false); // it is lit as it is first shown
        }

        void LateUpdate()
        {
            if (lamp == null || hand == null) return; float dark = DayClock.Now != null ? DayClock.Evening(DayClock.Now.hour) : 0f; bool on = dark > 0.3f; if (lamp.gameObject.activeSelf != on) { lamp.gameObject.SetActive(on); if (on) { glow.SetColor(HandMesh.Glow, Paper.Gold * 1.6f); skin.SetPropertyBlock(glow); } }
            if (!on) return; lamp.SetPositionAndRotation(hand.position, Quaternion.Euler(0, transform.eulerAngles.y, 180f)); // the mesh rises from the grip: here it hangs
            lit.intensity = 2.4f * dark;
        }
    }
}
