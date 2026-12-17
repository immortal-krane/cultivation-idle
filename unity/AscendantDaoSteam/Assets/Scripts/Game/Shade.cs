// How much form is painted in soft steps, and how strong the light along an edge is (Shaders/Shade.hlsl): people, beasts
// and rock. Kept low: it should be felt, not seen. On Lighter, none.
using UnityEngine;

namespace AscendantDao.Game
{
    public static class Shade
    {
        /// <summary>For measuring (-try noshade).</summary>
        public static bool Off;
        const float Steps = 0.55f, Edge = 0.4f;
        static readonly int Id = Shader.PropertyToID("_Shade");

        public static void Apply() { Shader.SetGlobalVector(Id, !Off && Settings.Preset == 0 ? new Vector4(Steps, Edge, 0, 0) : Vector4.zero); }
    }
}
