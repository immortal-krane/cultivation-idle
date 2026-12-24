// Ropes that hang between two places: from a goods station to its pylons, from one bank to the other. The world builder says from where to
// where and how deep each sags (Editor/LandParts.cs); they are drawn once, when their tile comes in.
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class Rope : MonoBehaviour
    {
        /// <summary>In pairs, in the world: one end and the other.</summary>
        public Vector3[] ends = new Vector3[0];
        /// <summary>How far each hangs down in its middle, in metres.</summary>
        public float[] sags = new float[0];
        public float thick = 0.022f;
        static readonly Color Cord = HandMesh.Ink("#6e4b32");
        Mesh mesh;

        void Start()
        {
            if (ends.Length < 2) return; var o = transform.position; mesh = HandMesh.Asset("Rope", h => Lay(h, o)); gameObject.AddComponent<MeshFilter>().sharedMesh = mesh; var r = gameObject.AddComponent<MeshRenderer>(); r.sharedMaterial = HandMesh.Paint; r.shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off;
        }
        void OnDestroy() { if (mesh != null) Destroy(mesh); }

        void Lay(HandMesh h, Vector3 o)
        {
            for (int i = 0; i + 1 < ends.Length; i += 2)
            {
                Vector3 a = ends[i] - o, b = ends[i + 1] - o, last = a; float sag = i / 2 < sags.Length ? sags[i / 2] : 0f; int n = sag < 0.05f ? 1 : 10;
                for (int k = 1; k <= n; k++) { float t = k / (float)n; var p = Vector3.Lerp(a, b, t) + Vector3.down * (sag * 4f * t * (1f - t)); h.Rod(last, p, thick, thick, Cord, Cord, 4); last = p; }
            }
        }
    }
}
