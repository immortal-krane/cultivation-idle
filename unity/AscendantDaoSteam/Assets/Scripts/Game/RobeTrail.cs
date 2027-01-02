// Speed on the robe and the hair: at a run, in the saddle and on the sword, what hangs behind the cultivator is drawn back a few
// centimetres and flutters. Figure.shader does it, for the painted figure within an arm's length of the cultivator's hips; this
// tells it where they are, which way they go and how fast. Their shadow keeps its shape. It starts itself; nothing is
// saved, and it has no sound. -stiffrobe leaves it out.
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class RobeTrail : MonoBehaviour
    {
        static readonly int RushId = Shader.PropertyToID("_Rush"), AtId = Shader.PropertyToID("_RushAt"), LeanId = Shader.PropertyToID("_RushLean");
        public static RobeTrail Here { get; private set; }
        /// <summary>For the checks: how strongly it blows, 0 at a stand.</summary>
        public float Strong { get; private set; }

        Walker walker; Figure worn; Transform hips, head; Vector3 last, going; float look, clock;

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        static void Boot()
        {
            Shader.SetGlobalVector(RushId, Vector4.zero); if (Application.isBatchMode || Here != null || Route.Flag("-stiffrobe")) return;
            var go = new GameObject("Robe in the wind"); DontDestroyOnLoad(go); Here = go.AddComponent<RobeTrail>();
        }

        void OnDestroy() { if (Here != this) return; Here = null; Still(); }

        void Still() { going = Vector3.zero; Strong = 0f; Shader.SetGlobalVector(RushId, Vector4.zero); }

        void LateUpdate()
        {
            float dt = Time.deltaTime; if (dt <= 0f) return; // the game is held: it hangs as it was
            if (walker == null) { if (Time.time < look) return; look = Time.time + 1f; walker = FindAnyObjectByType<Walker>(); if (walker == null) { if (Strong > 0f) Still(); return; } last = walker.transform.position; worn = null; }
            if (worn != walker.figure || hips == null)
            {
                worn = walker.figure; hips = worn != null ? Figure.Find(worn.transform, "Hips") : null; head = worn != null ? Figure.Find(worn.transform, "Head") : null;
                if (hips == null) { if (Strong > 0f) Still(); last = walker.transform.position; return; }
            }
            var now = walker.transform.position; var step = (now - last) / dt; last = now; step.y = 0f;
            if (step.sqrMagnitude > 60f * 60f || walker.Swimming) step = Vector3.zero; // set down elsewhere, not gone there
            going = Vector3.Lerp(going, step, 1f - Mathf.Exp(-6f * dt)); float fast = going.magnitude;
            float strong = Mathf.InverseLerp(1.5f, 6f, fast) + 0.5f * Mathf.InverseLerp(6f, 20f, fast);
            if (strong < 0.01f) { if (Strong > 0f) { Strong = 0f; Shader.SetGlobalVector(RushId, Vector4.zero); } return; }
            Strong = strong; clock = Mathf.Repeat(clock + dt * (7f + 5f * strong), Mathf.PI * 20f);
            Vector3 way = going / fast, lean = head != null ? head.position - hips.position : Vector3.up * 0.6f;
            Shader.SetGlobalVector(AtId, new Vector4(hips.position.x, hips.position.y, hips.position.z, walker.riding != null ? 0.05f : 0.75f)); // in the saddle nothing under the hips: that is the mount
            Shader.SetGlobalVector(LeanId, new Vector4(lean.x, lean.y, lean.z, clock)); Shader.SetGlobalVector(RushId, new Vector4(way.x, 0f, way.z, strong));
        }
    }
}
