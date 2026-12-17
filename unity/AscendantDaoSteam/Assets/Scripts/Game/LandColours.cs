// Hands the shaders the pictures of the regions' colours (Shaders/LandTint.hlsl): one for grass, earth, rock and water, each
// of the whole world. They belong to the world, not to a region, so a colour runs on over a border as you walk across.
using UnityEngine;

namespace AscendantDao.Game
{
    [ExecuteAlways]
    public sealed class LandColours : MonoBehaviour
    {
        public Texture2D grass, earth, rock, water, snow;
        /// <summary>The world's corner (x, z), and one over its size.</summary>
        public Vector4 map;

        static readonly int Map = Shader.PropertyToID("_LandMap");

        void OnEnable()
        {
            Shader.SetGlobalTexture("_LandGrass", grass); Shader.SetGlobalTexture("_LandEarth", earth); Shader.SetGlobalTexture("_LandRock", rock); Shader.SetGlobalTexture("_LandWater", water); Shader.SetGlobalTexture("_LandSnow", snow);
            Shader.SetGlobalVector(Map, map);
        }

        void OnDisable() { Shader.SetGlobalVector(Map, Vector4.zero); }
    }
}
