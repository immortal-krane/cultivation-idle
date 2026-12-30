// The formation in the floor of the Nine Star Pavilion (art/blender/steamkit/guestrooms.py, starHall) is at work: between its two gilt
// rings a third of light goes slowly round whoever sits in the middle, brighter and dimmer as they breathe. Looks only. It is there
// while the room is, one draw, and none anywhere else. Off with -nostars.
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class StarFloor : MonoBehaviour
    {
        const float Middle = 0.98f, Seat = 0.11f, Over = 0.052f, Pace = 4f, Near = 40f; // metres: its radius, the cushion's height, over the star bosses; degrees a second
        public static StarFloor Here { get; private set; }
        /// <summary>For the checks: the ring, while it is there.</summary>
        public Transform Ring { get { return ring != null && ring.gameObject.activeSelf ? ring : null; } }
        Transform ring; MeshRenderer drawn; Doorway hall; MaterialPropertyBlock block; float look;

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        static void Boot() { if (Application.isBatchMode || Here != null || Route.Flag("-nostars")) return; var go = new GameObject("Star floor"); DontDestroyOnLoad(go); Here = go.AddComponent<StarFloor>(); }
        void OnDestroy() { if (Here == this) Here = null; }

        void Update()
        {
            if (Time.unscaledTime >= look) { look = Time.unscaledTime + 1f; Look(); }
            if (hall == null || hall.Plan == null || !hall.Plan.Shown) { if (ring != null && ring.gameObject.activeSelf) ring.gameObject.SetActive(false); return; }
            if (!ring.gameObject.activeSelf) ring.gameObject.SetActive(true);
            ring.localRotation = Quaternion.Euler(0f, Time.time * Pace % 360f, 0f); float breath = 0.75f + 0.35f * Mathf.Sin(Time.time * 0.9f); block.SetColor(HandMesh.Glow, new Color(0.45f, 0.75f, 1.2f) * breath); drawn.SetPropertyBlock(block);
        }

        void Look()
        {
            var eye = Camera.main; if (eye == null) return; Doorway best = null;
            for (int i = 0; i < Doorway.All.Count; i++) { var d = Doorway.All[i]; if (d.use == "starHall" && d.Plan != null && (d.transform.position - eye.transform.position).sqrMagnitude < Near * Near) best = d; }
            if (best == hall) return; hall = null; if (best == null) return;
            foreach (var q in best.Plan.places)
            {
                if (q.act != "meditate" || q.look != "elder") continue; if (ring == null) Make();
                ring.position = best.transform.TransformPoint(q.at + Vector3.up * (Over - Seat)); hall = best; return;
            }
        }

        void Make()
        {
            var go = new GameObject("Ring", typeof(MeshFilter), typeof(MeshRenderer)); ring = go.transform; ring.SetParent(transform, false); block = new MaterialPropertyBlock(); drawn = go.GetComponent<MeshRenderer>(); drawn.sharedMaterial = HandMesh.Paint; drawn.shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off;
            go.GetComponent<MeshFilter>().sharedMesh = HandMesh.Get("star floor", h =>
            {
                var light = HandMesh.Ink("#9cc4ee", 1f); const int parts = 45;
                for (int i = 0; i < parts; i++)
                {
                    var turn = Quaternion.Euler(0f, i * 360f / parts, 0f); bool star = i % 5 == 0; // nine stars, and between them a broken line
                    if (star) h.Box(turn * Vector3.forward * Middle, new Vector3(0.085f, 0.008f, 0.085f), light, turn * Quaternion.Euler(0f, 45f, 0f)); else h.Box(turn * Vector3.forward * Middle, new Vector3(0.09f, 0.006f, 0.016f), light, turn);
                }
            });
        }
    }
}
