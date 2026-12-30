// Every wall its own marks (Shaders/Plaster.hlsl), or with -sameplaster the one picture side by side as it was, to compare looks and frames.
using UnityEngine;

namespace AscendantDao.Game
{
    public static class PlasterMarks
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)]
        static void Begin() { Shader.SetGlobalFloat("_SamePlaster", Route.Flag("-sameplaster") ? 1f : 0f); }
    }
}
