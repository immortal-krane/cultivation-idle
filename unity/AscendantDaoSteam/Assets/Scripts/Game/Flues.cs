// The chimneys the kit's own pieces have (art/blender/steamkit, `smoke`): the furnace houses of the Hundred Pills, a bell foundry, the long kilns of Kilnrow.
// The land's build says where each opens (Editor/LandSmoke.cs), so that the smoke comes out of the chimney and not beside it. Hearths.cs draws it.
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class Flues : MonoBehaviour
    {
        /// <summary>Where each opens, in the world.</summary>
        public Vector3[] at = new Vector3[0];
        /// <summary>Those of a kitchen smoke by day only; a kiln never stops.</summary>
        public bool[] kitchen = new bool[0];

        Transform[] mouths; bool[] on; float next;

        void Awake()
        {
            mouths = new Transform[at.Length]; on = new bool[at.Length];
            for (int i = 0; i < at.Length; i++) { mouths[i] = new GameObject("Flue").transform; mouths[i].SetParent(transform, false); mouths[i].position = at[i]; }
        }

        void Update()
        {
            if (Time.time < next) return; next = Time.time + 2f; float hour = DayClock.Now != null ? DayClock.Now.hour : 10f;
            for (int i = 0; i < mouths.Length; i++) { bool want = i >= kitchen.Length || !kitchen[i] || DayClock.Within(hour, 5.5f, 20.5f); if (want != on[i] && Hearths.Smoke(mouths[i], want)) on[i] = want; }
        }

        void OnDisable() { if (on == null) return; for (int i = 0; i < on.Length; i++) if (on[i]) { on[i] = false; if (mouths[i] != null) Hearths.Smoke(mouths[i], false); } next = 0f; }
    }
}
