// Where a tile's water is heard from, and how loud: a murmur along a river, a roar at the foot of a fall.
// Put there by Editor/FoothillsGround.cs, heard by Soundscape.cs.
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class WaterSound : MonoBehaviour
    {
        /// <summary>The place, and how loud in w (0 to 1).</summary>
        public Vector4[] at = new Vector4[0];
        [HideInInspector] public Vector3 middle;
        /// <summary>All that are in now (WaterHow.cs).</summary>
        public static readonly System.Collections.Generic.List<WaterSound> All = new System.Collections.Generic.List<WaterSound>();
        void OnEnable() { middle = Vector3.zero; foreach (var p in at) middle += (Vector3)p / at.Length; Soundscape.Add(this); All.Add(this); }
        void OnDisable() { Soundscape.Remove(this); All.Remove(this); }
    }
}
