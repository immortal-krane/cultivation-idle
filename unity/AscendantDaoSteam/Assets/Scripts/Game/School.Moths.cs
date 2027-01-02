// The soul moths that fly at the new places (the Loom Trees of the Venom Jungle, from six in the evening) have a little light of their own: their wings shine pale as it gets dark, and one of them
// lights the leaves round it. Without it they could not be seen at dusk (FAULTS.md). By day nothing of it is there. -darkmoths leaves it out.
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class School
    {
        const string Moth = "soulMoth"; static readonly bool darkMoths = Route.Flag("-darkmoths"); static readonly Color MothPale = new Color(0.62f, 0.86f, 0.8f, 0f);

        static void Glows(Wild w, float h)
        {
            if (darkMoths || w.beast == null) return; float dark = DayClock.Evening(h); if (Mathf.Abs(dark * 1.5f - w.shone) < 0.02f) return; w.shone = dark * 1.5f; w.beast.Shine(MothPale * w.shone); if (w.nth != 0) return;
            var lit = w.go.GetComponentInChildren<Light>(true);
            if (lit == null) { var go = new GameObject("Moth light"); go.transform.SetParent(w.go.transform, false); lit = go.AddComponent<Light>(); lit.type = LightType.Point; lit.color = new Color(0.72f, 1f, 0.9f); lit.range = 6f; lit.shadows = LightShadows.None; }
            lit.intensity = 1.6f * dark; lit.enabled = dark > 0.02f;
        }

        /// <summary>For the check: how many of them are drawn, how brightly the least of them shines, and where one is.</summary>
        internal static int MothsOut(out float least, out Vector3 at)
        {
            least = 99f; at = Vector3.zero; int n = 0; if (Here != null) foreach (var p in Here.places) foreach (var w in p.wilds) if (w.body == Moth && w.beast != null) { n++; least = Mathf.Min(least, w.beast.Shines); if (n == 1 || w.nth == 0) at = w.go.transform.position; } return n;
        }
    }
}
