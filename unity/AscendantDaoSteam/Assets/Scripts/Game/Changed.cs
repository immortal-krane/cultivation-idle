// An object of a new place that is there, or is not, by what the cultivator has done: a mended board, a boat that is home again. The world
// builder puts it down (Editor/LandSpots.cs); whether it is there is the engine's to say (School.Shows). Until it has said, it is not.
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class Changed : MonoBehaviour
    {
        public string place, id; Renderer[] skins; Collider[] solids; float next; bool shown = true;

        void Awake() { skins = GetComponentsInChildren<Renderer>(true); solids = GetComponentsInChildren<Collider>(true); Show(false); }
        void OnEnable() { next = 0f; }
        void Update() { if (Time.time < next) return; next = Time.time + 0.5f; int now = School.Shows(place, id); if (now >= 0) Show(now > 0); }
        void Show(bool on) { if (on == shown) return; shown = on; foreach (var r in skins) if (r != null) r.enabled = on; foreach (var c in solids) if (c != null) c.enabled = on; }
    }
}
