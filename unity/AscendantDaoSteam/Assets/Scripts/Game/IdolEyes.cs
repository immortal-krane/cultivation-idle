// The Beast Ancestor's Idol (Southern Wilds) knows who comes with a beast. For somebody who stands before it with an animal at their heels, or with the one they ride, its two dark eyes take
// light, slowly, and go out again when they leave. For anybody else they stay dark. No word is said of it, and nothing is asked, given or saved. -noidoleyes leaves it out.
//
// Its place and the way it looks are the land's plan's (World/Regions/southernWilds.json: beastIdol, facing 280); where the eyes are is the model's (art/blender/steamkit/wildwood.py, beast_idol).
using System;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class IdolEyes : MonoBehaviour
    {
        const string Land_ = "southernWilds", Place = "beastAncestorIdol"; const float Near = 24f, With = 9f, Faces = 280f;
        Sites.Site idol; MaterialPropertyBlock block; float look, lit; bool wants; Vector3 left, right;

        public static IdolEyes Here { get; private set; }
        /// <summary>For the checks: how bright they are, 0 to 1; as if a beast were with one, or none; and none of this at all.</summary>
        public float Lit { get { return lit; } }
        [NonSerialized] public bool? pretend;
        [NonSerialized] public bool none;

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        static void Boot()
        {
            if (Application.isBatchMode || Here != null || Route.Flag("-noidoleyes")) return;
            var go = new GameObject("Idol's eyes"); DontDestroyOnLoad(go); Here = go.AddComponent<IdolEyes>();
        }
        void OnDestroy() { if (Here == this) Here = null; }

        /// <summary>Their own animal, which is always at their heels where it can be (Pet.cs), or the one they ride, under them or by them.</summary>
        static bool Beast(Vector3 you) { return Own.Beast.Length > 0 || Mount.Here != null && Mount.Here.isActiveAndEnabled && (Mount.Here.Ridden || Beings.Flat(Mount.Here.transform.position, you) < With); }

        void Update()
        {
            if (Time.time >= look)
            {
                look = Time.time + 0.4f; wants = false; Vector3 you;
                if (!none && TileStreamer.HereId == Land_ && Beings.You(out you))
                {
                    if (idol == null) { idol = Sites.Here != null ? Sites.Here.Find(Place) : null; if (idol != null) { float a = Faces * Mathf.Deg2Rad; var front = new Vector3(-Mathf.Sin(a), 0f, -Mathf.Cos(a)); var side = new Vector3(front.z, 0f, -front.x); var mid = idol.at + front * 2.19f + Vector3.up * 10.8f; left = mid - side * 0.62f; right = mid + side * 0.62f; } }
                    wants = idol != null && Beings.Flat(you, idol.at) < Near && (pretend ?? Beast(you));
                }
                else if (TileStreamer.HereId != Land_) idol = null;
            }
            if (!wants && lit <= 0f) return; lit = Mathf.MoveTowards(lit, wants ? 1f : 0f, Time.deltaTime * (wants ? 0.4f : 0.7f)); if (lit <= 0f) return; if (block == null) block = new MaterialPropertyBlock();
            block.SetColor(HandMesh.Glow, new Color(1f, 0.72f, 0.3f) * (2.4f * lit * (0.93f + 0.07f * Mathf.Sin(Time.time * 1.9f)))); var mesh = HandMesh.Get("idol eye", Eye); float s = Mathf.Lerp(0.6f, 1f, lit);
            Graphics.DrawMesh(mesh, Matrix4x4.TRS(left, Quaternion.identity, Vector3.one * s), HandMesh.Paint, 0, null, 0, block, false, false); Graphics.DrawMesh(mesh, Matrix4x4.TRS(right, Quaternion.identity, Vector3.one * s), HandMesh.Paint, 0, null, 0, block, false, false);
        }

        static readonly Action<HandMesh> Eye = h => h.Turned(new Vector3(0f, -0.2f, 0f), HandMesh.Ink("#caa05a", 1f), 9, new Vector2(0.001f, 0f), new Vector2(0.14f, 0.06f), new Vector2(0.2f, 0.2f), new Vector2(0.14f, 0.34f), new Vector2(0.001f, 0.4f));
    }
}
