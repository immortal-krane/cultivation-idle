// Lanterns strung across a street (Editor/FoothillsDress.cs) hang between the player and the camera behind them: seen from there, one
// covers the head. A string that comes into that view is left undrawn until the camera has passed under it. The strings cast no shadow, so nothing on the ground changes.
// It starts itself and keeps nothing.
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.SceneManagement;

namespace AscendantDao.Game
{
    [DefaultExecutionOrder(500)] // after the camera has found its place
    public sealed class Overhead : MonoBehaviour
    {
        const float Wide = 0.3f, Behind = 0.45f, Rest = 0.2f; // half a lantern and a little; how far behind the lens still counts; how long the view must be free before it is drawn again
        sealed class Line { public Renderer drawn; public Bounds box; public bool off; public float free; }
        readonly List<Line> lines = new List<Line>(); FollowCamera eye;

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        static void Boot() { var go = new GameObject("Overhead"); DontDestroyOnLoad(go); go.AddComponent<Overhead>(); }

        void OnEnable()
        {
            SceneManager.sceneLoaded += Came; lines.Clear();
            for (int i = 0; i < SceneManager.sceneCount; i++) { var s = SceneManager.GetSceneAt(i); if (s.isLoaded) Came(s, LoadSceneMode.Additive); }
        }
        void OnDisable() { SceneManager.sceneLoaded -= Came; foreach (var l in lines) if (l.drawn != null && l.off) l.drawn.forceRenderingOff = false; lines.Clear(); }

        void Came(Scene s, LoadSceneMode how)
        {
            foreach (var root in s.GetRootGameObjects())
            {
                if (root.name != "Street props") continue;
                foreach (Transform t in root.transform)
                {
                    if (!t.name.StartsWith("Lantern string", System.StringComparison.Ordinal)) continue;
                    foreach (var r in t.GetComponentsInChildren<Renderer>(true)) lines.Add(new Line { drawn = r, box = r.bounds });
                }
            }
        }

        void LateUpdate()
        {
            if (lines.Count == 0) return;
            if (eye == null) { eye = FindAnyObjectByType<FollowCamera>(); if (eye == null) return; }
            bool on = eye.isActiveAndEnabled && eye.target != null; Vector3 cam = eye.transform.position, feet = on ? eye.target.position : cam;
            for (int i = lines.Count - 1; i >= 0; i--)
            {
                var l = lines[i]; if (l.drawn == null) { lines.RemoveAt(i); continue; } // its tile has gone
                bool hides = on && (l.box.center - cam).sqrMagnitude < 400f && Between(l.box, cam, feet);
                if (hides) { l.free = 0f; if (!l.off) { l.off = true; l.drawn.forceRenderingOff = true; } }
                else if (l.off && (l.free += Time.deltaTime) > Rest) { l.off = false; l.drawn.forceRenderingOff = false; }
            }
        }

        /// <summary>
        /// Whether a string hangs in the view of the player from head to foot. It runs from one corner of its box to the opposite one, seen from
        /// above; which two, the box does not say, so both ways are asked (across a straight street they are the same).
        /// </summary>
        static bool Between(Bounds box, Vector3 cam, Vector3 feet)
        {
            Vector2 c = new Vector2(cam.x, cam.z), to = new Vector2(feet.x, feet.z) - c; float far = to.magnitude; if (far < 0.3f) return false; to /= far;
            for (int k = 0; k < 2; k++)
            {
                float x = k == 0 ? box.extents.x : -box.extents.x; Vector2 a = new Vector2(box.center.x - x, box.center.z - box.extents.z), ab = new Vector2(2f * x, 2f * box.extents.z);
                float turn = to.x * ab.y - to.y * ab.x; if (Mathf.Abs(turn) < 0.05f * ab.magnitude) continue; // it runs along the view
                Vector2 ca = a - c; float s = (ca.x * ab.y - ca.y * ab.x) / turn, t = (ca.x * to.y - ca.y * to.x) / turn, spare = Wide / Mathf.Max(0.5f, ab.magnitude);
                if (s < -Behind || s > far - 0.2f || t < -spare || t > 1f + spare) continue;
                float q = Mathf.Clamp01(s / far), top = Mathf.Lerp(cam.y, feet.y + 1.9f, q), low = Mathf.Lerp(cam.y, feet.y, q);
                if (box.min.y < top + 0.2f && box.max.y > low - 0.2f) return true;
            }
            return false;
        }
    }
}
