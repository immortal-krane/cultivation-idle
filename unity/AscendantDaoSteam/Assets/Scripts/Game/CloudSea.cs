// Where the world's seas of cloud lie, so that the air thickens as you go down into one (DayLight) and nothing under it
// is drawn through it. Made by the world build (Editor/LandClouds.cs) with the cloud itself.
using System;
using UnityEngine;

namespace AscendantDao.Game
{
    [ExecuteAlways]
    public sealed class CloudSea : MonoBehaviour
    {
        /// <summary>One basin: its middle and half sizes over the ground, its turn in degrees, and how high the cloud stands in it.</summary>
        [Serializable] public struct Basin { public Vector2 middle, half; public float turn, level; }

        public Basin[] basins = new Basin[0];
        /// <summary>The cloud's height in red and its cover in alpha, laid over the world as the regions' colours are (LandTint.hlsl).</summary>
        public Texture2D map;

        static CloudSea now;
        static readonly Basin[] None = new Basin[0];
        /// <summary>The basins of the world that is open, for the banks that climb out of them (SkyClouds.cs).</summary>
        public static Basin[] Seas { get { return now != null ? now.basins : None; } }

        void OnEnable() { now = this; if (map != null) Shader.SetGlobalTexture("_LandClouds", map); }
        void OnDisable() { if (now == this) { now = null; Shader.SetGlobalTexture("_LandClouds", Texture2D.blackTexture); } }

        /// <summary>How deep in cloud a place is: 0 in clear air, 1 with none to be seen out of.</summary>
        public static float Depth(Vector3 p)
        {
            float most = 0f; if (now == null) return most;
            foreach (var b in now.basins)
            {
                float under = Mathf.Clamp01((b.level + 5f - p.y) / 16f); if (under <= most) continue;
                var d = new Vector2(p.x, p.z) - b.middle; float a = b.turn * Mathf.Deg2Rad, c = Mathf.Cos(a), s = Mathf.Sin(a);
                var q = new Vector2((d.x * c + d.y * s) / b.half.x, (d.y * c - d.x * s) / b.half.y);
                most = Mathf.Max(most, under * Mathf.Clamp01((1.05f - q.magnitude) * 5f));
            }
            return most;
        }
    }
}
