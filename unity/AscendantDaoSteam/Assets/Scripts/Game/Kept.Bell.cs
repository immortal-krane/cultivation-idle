// The dog of Lampfold is called Ding, for the bell he wears (Kept.cs stands him there, in the body of a small grey wolf). Here is the bell: a red cord that lies round his neck as the
// neck is, measured from the body itself, and a bronze bell under his throat that swings when he turns. -nobell leaves it out.
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class Kept
    {
        const string Ding = "soulValley:townLampfold.dog", DingsBody = "greyWolf"; static readonly bool noBell = Route.Flag("-nobell");
        /// <summary>How far the neck goes from its middle, sixteen ways round from the nape over his right side, as parts of his height.</summary>
        static readonly float[] Neck = { 0.25f, 0.245f, 0.245f, 0.24f, 0.24f, 0.29f, 0.26f, 0.22f, 0.225f, 0.22f, 0.2f, 0.19f, 0.18f, 0.22f, 0.23f, 0.235f };
        /// <summary>For the check: the bell, if the dog is there and has it.</summary>
        internal static Transform Bell { get; private set; }

        static void Belled(Bit b)
        {
            if (noBell || b.look != DingsBody || b.id != Ding) return; var skin = b.beast.GetComponentInChildren<MeshFilter>(); if (skin == null || skin.sharedMesh == null) return; var on = skin.transform; var whole = skin.sharedMesh.bounds;
            if (Vector3.Dot(on.up, b.go.transform.up) < 0.9f || Vector3.Dot(on.forward, b.go.transform.forward) < 0.9f) { Debug.Log("[Kept] the dog's body lies otherwise in its model: no bell"); return; }
            float high = whole.size.y; var neck = new GameObject("Bell cord"); neck.transform.SetParent(on, false); neck.transform.localPosition = new Vector3(whole.center.x, whole.min.y + 0.62f * high, whole.min.z + 0.846f * whole.size.z); neck.transform.localScale = Vector3.one * high;
            neck.AddComponent<MeshFilter>().sharedMesh = HandMesh.Get("dog's cord", Cord); neck.AddComponent<MeshRenderer>().sharedMaterial = HandMesh.Paint;
            var bell = new GameObject("Bell"); bell.transform.SetParent(neck.transform, false); bell.transform.localPosition = new Vector3(0f, -0.235f, 0.01f); bell.AddComponent<MeshFilter>().sharedMesh = HandMesh.Get("dog's bell", Bronze); bell.AddComponent<MeshRenderer>().sharedMaterial = HandMesh.Paint; bell.AddComponent<Swings>(); Bell = bell.transform;
        }
        static void Cord(HandMesh h)
        {
            var red = HandMesh.Ink("#8f3326"); Vector3 first = Vector3.zero, last = Vector3.zero;
            for (int i = 0; i <= 16; i++) { float a = i * Mathf.PI / 8f, r = Neck[i % 16] + 0.008f; var p = new Vector3(Mathf.Sin(a) * r, Mathf.Cos(a) * r, 0.03f * Mathf.Cos(a)); if (i > 0) h.Rod(last, p, 0.017f, 0.017f, red, red, 6); else first = p; last = p; }
        }
        static void Bronze(HandMesh h)
        {
            Color bronze = HandMesh.Ink("#b88a3e"), dark = HandMesh.Ink("#5c4320"); h.Rod(new Vector3(0f, -0.02f, 0f), new Vector3(0f, 0.012f, 0f), 0.011f, 0.011f, dark, dark, 6);
            h.Turned(new Vector3(0f, -0.125f, 0f), bronze, 12, new Vector2(0.052f, 0f), new Vector2(0.058f, 0.006f), new Vector2(0.043f, 0.03f), new Vector2(0.036f, 0.07f), new Vector2(0.022f, 0.098f), new Vector2(0f, 0.107f)); h.Lump(new Vector3(0f, -0.128f, 0f), new Vector3(0.028f, 0.028f, 0.028f), dark, 2);
        }

        /// <summary>It hangs straight down and swings on for a moment after he has turned.</summary>
        sealed class Swings : MonoBehaviour
        {
            float was, lean, pace;
            void OnEnable() { was = transform.parent != null ? transform.parent.eulerAngles.y : 0f; }
            void LateUpdate()
            {
                float dt = Mathf.Min(Time.deltaTime, 0.05f); if (dt <= 0f || transform.parent == null) return; float now = transform.parent.eulerAngles.y; pace += Mathf.Clamp(Mathf.DeltaAngle(was, now) / dt, -200f, 200f) * 2.2f * dt; was = now;
                pace -= (lean * 90f + pace * 2.4f) * dt; lean = Mathf.Clamp(lean + pace * dt, -35f, 35f); var f = transform.parent.forward; f.y = 0f; if (f.sqrMagnitude > 0.01f) transform.rotation = Quaternion.LookRotation(f) * Quaternion.Euler(0f, 0f, lean);
            }
        }
    }
}
