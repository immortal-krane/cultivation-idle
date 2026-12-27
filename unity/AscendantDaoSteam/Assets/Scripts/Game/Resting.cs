// Beasts that are somewhere because of what the cultivator did: the crane with the crooked toe beside the hide, three calves back with
// their herd (Changed.cs, kinds "crane" and "calves"). They have the bodies the wild ones have, and are nobody's quarry. They look for
// free, level ground round their place by themselves, and are only there while somebody is near.
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class Resting : MonoBehaviour
    {
        const float Near = 110f;
        string body; int many; float tall; Beast[] here; ResourceRequest coming; bool none; float next;
        /// <summary>Whether they are to be there now (Changed.cs).</summary>
        internal bool wanted;
        /// <summary>For the checks: how many stand there.</summary>
        public int Here { get { int n = 0; if (here != null) foreach (var b in here) if (b != null) n++; return n; } }

        /// <summary>The body, how many and how tall, for a kind of changed thing; false if it is none of these.</summary>
        internal static bool Is(string kind) { return kind == "crane" || kind == "calves"; }
        internal static Resting On(GameObject at, string kind)
        {
            var r = at.AddComponent<Resting>(); bool crane = kind == "crane"; r.body = crane ? "cloudCrane" : "waterBuffalo"; r.many = crane ? 1 : 3; r.tall = crane ? 1.5f : 0.95f; return r;
        }

        void OnDisable() { Away(); coming = null; }
        void Away() { if (here != null) foreach (var b in here) if (b != null) Destroy(b.gameObject); here = null; }

        void Update()
        {
            if (none || Time.time < next) return; next = Time.time + 0.5f; var eye = Camera.main; if (eye == null) return; float far = Vector3.Distance(eye.transform.position, transform.position);
            if (!wanted || far > Near + 30f) { Away(); coming = null; return; }
            if (here != null || far > Near) return;
            if (coming == null) { coming = Resources.LoadAsync<GameObject>("Monsters/" + body); return; }
            if (!coming.isDone) return; var made = coming.asset as GameObject; coming = null; if (made == null || made.GetComponent<Beast>() == null) { none = true; Debug.Log("[Resting] no body for " + body); return; }
            var spots = new Vector3[many]; int got = 0; for (int k = 0; k < 48 && got < many; k++) { Vector3 p; if (Free(k, spots, got, out p)) spots[got++] = p; }
            if (got == 0) { next = Time.time + 5f; return; } // the land round it may still be coming in
            here = new Beast[got];
            for (int i = 0; i < got; i++)
            {
                var go = Instantiate(made, spots[i], Quaternion.Euler(0f, transform.eulerAngles.y + (i * 137f + 40f) % 360f, 0f), transform); go.name = made.name; foreach (var c in go.GetComponentsInChildren<Collider>()) c.enabled = false;
                var b = go.GetComponent<Beast>(); go.transform.localScale *= Mathf.Clamp(tall * (1f - 0.07f * i) / Mathf.Max(0.1f, b.tall), 0.2f, 3f); b.hover = 0f; b.Travel(0f, true); here[i] = b;
            }
        }

        /// <summary>Level ground at the height of the place, with nothing on it and none of the others.</summary>
        bool Free(int k, Vector3[] taken, int n, out Vector3 p)
        {
            var from = transform.position; float turn = (transform.eulerAngles.y + k * 22.5f) * Mathf.Deg2Rad, out_ = 2.2f + 1.2f * (k / 16); p = from + new Vector3(Mathf.Sin(turn), 0f, Mathf.Cos(turn)) * out_; RaycastHit hit;
            if (!Physics.Raycast(p + Vector3.up * 2.5f, Vector3.down, out hit, 5f, ~0, QueryTriggerInteraction.Ignore) || hit.normal.y < 0.85f || Mathf.Abs(hit.point.y - from.y) > 0.8f) return false; p = hit.point;
            for (int i = 0; i < n; i++) if ((taken[i] - p).sqrMagnitude < 2.6f) return false;
            return !Physics.CheckSphere(p + Vector3.up * 1f, 0.65f, ~0, QueryTriggerInteraction.Ignore);
        }
    }
}
