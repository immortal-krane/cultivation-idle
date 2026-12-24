// The dashed ways of the map (boats, ropeways): one mesh for all of them, made again only when the map is laid out again. Which of
// them there are is the engine's word, and where the dashes fall is Core/MapRules.cs.
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.UI;

namespace AscendantDao.Game
{
    [RequireComponent(typeof(CanvasRenderer))]
    public sealed class MapLines : MaskableGraphic
    {
        const float Half = 1.3f, Most = 4000 * 4; // half a line's width; four numbers a dash, well under what one mesh holds
        readonly List<float> dashes = new List<float>();

        /// <summary>Four numbers a dash, from the middle of the screen.</summary>
        public void Set(List<float> now)
        {
            if (now.Count == 0 && dashes.Count == 0) return; dashes.Clear(); dashes.AddRange(now); SetVerticesDirty();
        }

        protected override void OnPopulateMesh(VertexHelper vh)
        {
            vh.Clear(); Color32 ink = color;
            for (int i = 0; i + 3 < dashes.Count && i < Most; i += 4)
            {
                var a = new Vector2(dashes[i], dashes[i + 1]); var b = new Vector2(dashes[i + 2], dashes[i + 3]); var d = b - a; if (d.sqrMagnitude < 0.01f) continue; d.Normalize(); var side = new Vector2(-d.y, d.x) * Half; int k = vh.currentVertCount;
                vh.AddVert(a - side, ink, Vector2.zero); vh.AddVert(a + side, ink, Vector2.up); vh.AddVert(b + side, ink, Vector2.one); vh.AddVert(b - side, ink, Vector2.right); vh.AddTriangle(k, k + 1, k + 2); vh.AddTriangle(k, k + 2, k + 3);
            }
        }
    }
}
