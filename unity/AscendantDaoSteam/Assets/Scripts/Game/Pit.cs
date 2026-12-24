// The trodden earth round an open grave (Editor/LandInsides.cs): the ground dips a little beyond the rim of the hole, and this lies over it.
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class Pit : MonoBehaviour
    {
        void Awake() { gameObject.AddComponent<MeshFilter>().sharedMesh = HandMesh.Get("pit", Ring); gameObject.AddComponent<MeshRenderer>().sharedMaterial = HandMesh.Paint; }

        /// <summary>From the model's own rim out to where the ground is whole again, sinking into it at its edge.</summary>
        static void Ring(HandMesh h)
        {
            Color earth = HandMesh.Ink("#7a6850"); const float X = 0.78f, Z = 1.4f, Out = 1.5f, Up = 0.05f, Low = -0.12f;
            Vector3[] a = { new Vector3(-X, Up, -Z), new Vector3(X, Up, -Z), new Vector3(X, Up, Z), new Vector3(-X, Up, Z) }, b = { new Vector3(-X - Out, Low, -Z - Out), new Vector3(X + Out, Low, -Z - Out), new Vector3(X + Out, Low, Z + Out), new Vector3(-X - Out, Low, Z + Out) };
            for (int i = 0; i < 4; i++) { int j = (i + 1) % 4; h.Quad(b[i], b[j], a[j], a[i], earth); }
        }
    }
}
