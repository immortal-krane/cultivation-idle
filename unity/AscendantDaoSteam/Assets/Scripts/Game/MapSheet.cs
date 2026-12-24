// The map as the world's build left it (Editor/LandMap.cs): three small pictures of the land, the lands by name and the
// marks to set on it. It lies in a Resources folder, so it comes in when the map is opened and goes when it is closed.
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class MapSheet : ScriptableObject
    {
        public const string Path = "MortalMap";

        public Texture2D lines, ground, lands;
        public Shader shader;
        /// <summary>The south-west edge of the drawing, its width and its height (metres).</summary>
        public Vector4 world;
        /// <summary>In the order the pictures count them.</summary>
        public MapLand[] names;
        public MapMark[] marks;
        /// <summary>Where each new place that is switched on lies, by its short name, for those that have no mark of their own among these (MapScreen.Places.cs).</summary>
        public MapMark[] spots = new MapMark[0];
        /// <summary>Whose land each sample is, for the pointer: the `lands` picture is not kept readable.</summary>
        public byte[] whose; public int whoseW, whoseH;

        public int LandAt(float east, float north)
        {
            int x = Mathf.FloorToInt((east - world.x) / world.z * whoseW), y = Mathf.FloorToInt((north - world.y) / world.w * whoseH);
            if (x < 0 || y < 0 || x >= whoseW || y >= whoseH) return -1;
            int k = whose[y * whoseW + x]; return k < names.Length ? k : -1;
        }
    }
}
