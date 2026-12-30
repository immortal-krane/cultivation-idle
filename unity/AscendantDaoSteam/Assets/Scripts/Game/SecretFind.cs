// What a hidden find is found in (the kit's find_ props, put down by the world builder): as it lay until somebody searched it,
// and opened, turned over or dug up ever after. Whether it has been searched is the engine's to say; nothing is kept here.
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class SecretFind : MonoBehaviour
    {
        public string id; public GameObject whole, searched;
        /// <summary>It waits until they are so far off, in metres: nothing rises under anybody's feet or takes them down unasked.</summary>
        public float apart;
        bool open, asked, due; float next;

        void OnEnable() { asked = false; next = Time.time + Random.value; }

        void Update()
        {
            if (open || Time.time < next) return;
            next = Time.time + 0.5f;
            var folk = Folk.Here; if (folk == null) return;
            if (due || folk.Found == id) { due = true; if (apart <= 0f || folk.Body != null && (folk.Body.transform.position - transform.position).sqrMagnitude > apart * apart) Open(); return; }
            if (asked || folk.Engine == null) return;
            var cam = Camera.main; if (cam == null || (cam.transform.position - transform.position).sqrMagnitude > 140f * 140f) return;
            asked = true; folk.Engine.Beside("secret", id, v => { if (v == null) asked = false; else if (this != null && Hunts.B(v, "done")) due = true; });
        }

        void Open() { open = true; if (whole != null) whole.SetActive(false); if (searched != null) searched.SetActive(true); }
    }
}
