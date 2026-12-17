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
        void OnEnable() { middle = Vector3.zero; foreach (var p in at) middle += (Vector3)p / at.Length; Soundscape.Add(this); }
        void OnDisable() { Soundscape.Remove(this); }
    }
}
