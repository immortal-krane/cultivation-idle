// Hands the shaders the pictures of the regions' colours (Shaders/LandTint.hlsl): one for grass, earth, rock and water, each
// of the whole world. They belong to the world, not to a region, so a colour runs on over a border as you walk across.
using UnityEngine;

namespace AscendantDao.Game
{
    [ExecuteAlways]
    public sealed class LandColours : MonoBehaviour
    {
        public Texture2D grass, earth, rock, water, snow;
        /// <summary>The height of the low ground everywhere, for the mist (Shaders/Air.shader).</summary>
        public Texture2D low;
        /// <summary>The world's corner (x, z), and one over its size.</summary>
        public Vector4 map;

        static LandColours now;

        /// <summary>Whether snow lies on the ground at a place (the rule of LandSnow in Shaders/LandTint.hlsl, without its ragged edge).</summary>
        public static bool Snowy(Vector3 p)
        {
            if (now == null || now.snow == null || !now.snow.isReadable) return false;
            var s = now.snow.GetPixelBilinear((p.x - now.map.x) * now.map.z, (p.z - now.map.y) * now.map.w); return s.a > 0.4f && p.y - s.r * 512f > 15f;
        }

        static readonly int Map = Shader.PropertyToID("_LandMap");

        void OnEnable()
        {
            now = this;
            Shader.SetGlobalTexture("_LandGrass", grass); Shader.SetGlobalTexture("_LandEarth", earth); Shader.SetGlobalTexture("_LandRock", rock); Shader.SetGlobalTexture("_LandWater", water); Shader.SetGlobalTexture("_LandSnow", snow); Shader.SetGlobalTexture("_LandFloor", low);
            Shader.SetGlobalVector(Map, map);
        }

        void OnDisable() { Shader.SetGlobalVector(Map, Vector4.zero); }
    }
}
