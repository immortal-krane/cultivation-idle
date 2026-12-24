// The great birds that rest on the perches of the Myriad Beast Mountain. They have the bodies the wild ones have, but they are nobody's
// quarry and nobody's to feed: they sit by day, stay away in heavy rain, and are only there while somebody is near. The world builder
// says where the perches are and how large a bird each is made for (Editor/LandParts.cs).
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class Perched : MonoBehaviour
    {
        /// <summary>Each perch, and how tall a bird sits on it (w).</summary>
        public Vector4[] at = new Vector4[0];
        public float[] faces = new float[0];
        /// <summary>Which bird, by the name of its body.</summary>
        public string[] birds = new string[0];
        const float Near = 150f;
        Beast[] here; ResourceRequest coming; int whose = -1; bool[] none; float next;

        void OnDestroy() { if (here != null) foreach (var b in here) if (b != null) Destroy(b.gameObject); }

        void Update()
        {
            if (Time.time < next) return; next = Time.time + 0.6f; var eye = Camera.main; if (eye == null) return; if (here == null) { here = new Beast[at.Length]; none = new bool[at.Length]; }
            float hour = DayClock.Now != null ? DayClock.Now.hour : 12f; bool sits = hour > 5.5f && hour < 19.5f && !(Weather.Here != null && Weather.Here.Now.kind == "storm" && Weather.Here.Falling > 0.4f);
            for (int i = 0; i < at.Length; i++)
            {
                float far = Vector3.Distance(eye.transform.position, at[i]); bool wanted = sits && far < Near;
                // They come and go only where nobody sees it happen.
                if (here[i] != null) { if (far > Near + 40f || !wanted && !here[i].Seen) { Destroy(here[i].gameObject); here[i] = null; } continue; }
                if (!wanted || none[i] || i >= birds.Length || far < 45f && InView(eye, at[i])) continue;
                if (coming == null) { coming = Resources.LoadAsync<GameObject>("Monsters/" + birds[i]); whose = i; return; }
                if (whose != i || !coming.isDone) continue;
                var made = coming.asset as GameObject; coming = null; whose = -1; if (made == null || made.GetComponent<Beast>() == null) { none[i] = true; Debug.Log("[Perched] no body for " + birds[i]); return; }
                var go = Instantiate(made, at[i], Quaternion.Euler(0, i < faces.Length ? faces[i] : 0f, 0), transform); go.name = made.name; var body = go.GetComponent<Beast>();
                foreach (var c in go.GetComponentsInChildren<Collider>()) c.enabled = false; go.transform.localScale *= Mathf.Clamp(at[i].w / Mathf.Max(0.1f, body.tall), 0.2f, 3f); body.hover = 0f; body.Travel(0f, false); here[i] = body; return;
            }
            // The one that was sent for is not wanted any more.
            if (coming != null && whose >= 0 && coming.isDone && (!sits || Vector3.Distance(eye.transform.position, at[whose]) >= Near)) { coming = null; whose = -1; }
        }

        static bool InView(Camera eye, Vector3 p) { var v = eye.WorldToViewportPoint(p); return v.z > 0f && v.x > -0.1f && v.x < 1.1f && v.y > -0.1f && v.y < 1.1f; }
    }
}
