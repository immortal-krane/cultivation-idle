// The ground's paint: rock and banks close to, the wet edge of the sea, and patches of straw and ash in red country (Banks.hlsl, Rock.hlsl,
// LandTint.hlsl). It is all worked out as it is drawn, so no land has to be built again for it.
//
// THE SWITCH is Usual: at 0 every bit of ground is what it was. For pictures of both in one pack, start the game with
//   -ground 0          without any of it
//   -ground 1,0,0      only the rock and the banks (then the shore, then the red country)
//   -ground test       as usual, and each view says how much of its picture this changes
using System.Globalization;
using UnityEngine;
using UnityEngine.Rendering;

namespace AscendantDao.Game
{
    public static class GroundHow
    {
        public static readonly Vector4 Usual = new Vector4(1f, 1f, 1f, 0f);
        static readonly int How = Shader.PropertyToID("_GroundHow");
        static string asked; static Vector4 now;

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)]
        static void Boot()
        {
            now = Usual; asked = Route.Arg("-ground");
            if (asked != null && asked != "test")
            {
                var t = asked.Split(','); float v = 0f;
                for (int i = 0; i < 3; i++) { if (i < t.Length && !float.TryParse(t[i], NumberStyles.Float, CultureInfo.InvariantCulture, out v)) v = 0f; now[i] = Mathf.Clamp01(v); }
            }
            Shader.SetGlobalVector(How, now);
        }

        /// <summary>For the views (ViewTour.cs), when -ground was asked for: how much of each is on. With "test" the same moment is drawn with it and without it; a view where nothing differs says FAIL.</summary>
        public static string Said(Camera lens)
        {
            if (asked == null) return ""; string said = string.Format(CultureInfo.InvariantCulture, "; ground {0:0.##}, {1:0.##}, {2:0.##}", now.x, now.y, now.z); if (asked != "test") return said;
            float share, restless; Compare(lens, () => Shader.SetGlobalVector(How, Vector4.zero), () => Shader.SetGlobalVector(How, now), out share, out restless);
            return said + string.Format(CultureInfo.InvariantCulture, "; {0} it changes {1:0.0}% of the picture ({2:0.0}% differs by itself)", share >= 0.5f ? "PASS" : "FAIL", share, restless);
        }

        /// <summary>The same moment drawn as it is, with something taken off, and as it was again: how much of the picture differs, and how much does so by itself, in hundredths.</summary>
        public static void Compare(Camera lens, System.Action off, System.Action on, out float share, out float restless)
        {
            var film = new RenderTexture(480, 270, 24); var sheet = new Texture2D(480, 270, TextureFormat.RGB24, false); var go = new GameObject("GroundEye"); var eye = go.AddComponent<Camera>(); eye.CopyFrom(lens); eye.enabled = false; eye.targetTexture = film; eye.aspect = 480f / 270f;
            var with = Take(eye, film, sheet); off(); var without = Take(eye, film, sheet); on(); var again = Take(eye, film, sheet);
            int other = 0, moved = 0; for (int i = 0; i < with.Length; i++) { if (Differ(with[i], without[i])) other++; if (Differ(with[i], again[i])) moved++; }
            eye.targetTexture = null; Object.Destroy(go); Object.Destroy(film); Object.Destroy(sheet); share = 100f * (other - moved) / with.Length; restless = 100f * moved / with.Length;
        }

        static bool Differ(Color32 a, Color32 b) { return Mathf.Abs(a.r - b.r) + Mathf.Abs(a.g - b.g) + Mathf.Abs(a.b - b.b) > 18; }

        static Color32[] Take(Camera eye, RenderTexture film, Texture2D sheet)
        {
            RenderPipeline.SubmitRenderRequest(eye, new RenderPipeline.StandardRequest { destination = film });
            var was = RenderTexture.active; RenderTexture.active = film; sheet.ReadPixels(new Rect(0, 0, sheet.width, sheet.height), 0, 0); RenderTexture.active = was; return sheet.GetPixels32();
        }
    }
}
