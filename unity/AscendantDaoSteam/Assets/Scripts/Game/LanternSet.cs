// Where one tile's lanterns hang, for DayLight's few real lights. Made by the world builder from the
// glowing paper in the tile's models, lanterns close together counted as one.
using System.Collections.Generic;
using UnityEngine;

namespace AscendantDao.Game
{
    [ExecuteAlways]
    public sealed class LanternSet : MonoBehaviour
    {
        public static readonly List<LanternSet> All = new List<LanternSet>();
        /// <summary>The place, and how many lanterns hang there (w).</summary>
        public Vector4[] at;
        void OnEnable() { if (!All.Contains(this)) All.Add(this); }
        void OnDisable() { All.Remove(this); }
    }
}
