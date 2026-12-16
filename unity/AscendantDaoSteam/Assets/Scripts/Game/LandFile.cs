// What the world has to know of a region before its heart is in: which tiles it owns, its places that a save can
// return to, and the lie of its ground for flight. Written by the region's build, read when the world scene is made.
using System;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class LandFile : ScriptableObject
    {
        [Serializable] public struct Tile { public int a, b; public string scene; public Mesh far; }

        public string id, title, heart;
        public Tile[] tiles;
        public NamedPlace[] places;
        /// <summary>Where one arrives here with no better place to stand.</summary>
        public Vector3 arrival; public float arrivalFacing;
        /// <summary>Each tile's ground every 16 m (17 by 17), tile after tile.</summary>
        public float[] coarse;
        public Material farLook;
        /// <summary>What of its buildings glows at dusk, and what shines in the rain: the colours it painted for itself.</summary>
        public DayLight.Swatch[] glows; public Weather.Wettable[] wets;
    }
}
