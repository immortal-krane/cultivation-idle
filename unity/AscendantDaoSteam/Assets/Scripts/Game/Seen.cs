// For the checks: how much of somebody the picture really shows. A ray cannot say, as leaves have no shape to hit, so they are
// drawn in one loud colour, small and in the same moment. Where the picture shows it, they are seen. The same again with
// nothing else in the world says how much there was to see. What the page or the words on the screen cover is not counted.
using System;
using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.Rendering;

namespace AscendantDao.Game
{
    [DefaultExecutionOrder(2000)] // after the camera and the woods (Wilds, 1000): their trees are asked for frame by frame, and are gone when it ends
    public sealed class Seen : MonoBehaviour
    {
        const int Wide = 480, Alone = 31; // the last layer: nothing uses it
        static readonly int Mist = Shader.PropertyToID("_AirMist"), Far = Shader.PropertyToID("_AirFar");
        static Seen here;
        Transform who; float part; bool asked; Texture2D sheet; Material pink, black;

        /// <summary>False in a run that draws nothing: then there is nothing to judge.</summary>
        public static bool Can { get { return SystemInfo.graphicsDeviceType != GraphicsDeviceType.Null; } }

        /// <summary>Tells the share of their body that can be seen, 0 to 1; 0 too when they are out of the picture, or a speck in it.</summary>
        public static IEnumerator Of(Transform who, Action<float> tell)
        {
            if (here == null) here = new GameObject("Seen").AddComponent<Seen>();
            here.who = who; here.part = 0f; here.asked = who != null; while (here.asked) yield return null;
            tell(here.part);
        }

        /// <summary>Waits, for up to `seconds`, for a moment in which this much of both can be seen; tells the best there was. A beast steps behind them now and then: that alone is no fault.</summary>
        public static IEnumerator Both(Transform you, float yours, Func<Transform> them, float theirs, float seconds, Action<bool, string> tell)
        {
            float end = Time.realtimeSinceStartup + seconds, a = 0f, b = 0f, bestA = 0f, bestB = 0f, most = -1f; bool good = false;
            while (true)
            {
                yield return Of(you, v => a = v); var other = them != null ? them() : null; b = 1f; if (them != null) yield return Of(other, v => b = v);
                float worst = Mathf.Min(a / yours, them != null ? b / theirs : 9f); if (worst > most) { most = worst; bestA = a; bestB = b; }
                good = worst >= 1f; if (good || Time.realtimeSinceStartup > end) break; yield return new WaitForSeconds(0.15f);
            }
            tell(good, "the player " + (bestA * 100f).ToString("0") + "%" + (them != null ? ", the other " + (bestB * 100f).ToString("0") + "%" : "") + " in view");
        }

        void LateUpdate()
        {
            if (!asked) return; asked = false; var eye = Camera.main; if (eye == null || who == null || !Can) return;
            if (pink == null) { pink = Flat(Color.magenta); black = Flat(Color.black); }
            var skins = new List<Renderer>(); foreach (var r in who.GetComponentsInChildren<Renderer>()) if (r.enabled && (r is MeshRenderer || r is SkinnedMeshRenderer)) skins.Add(r);
            var mats = new List<Material[]>(); var layers = new List<int>(); foreach (var r in skins) { mats.Add(r.sharedMaterials); layers.Add(r.gameObject.layer); }
            int tall = Mathf.Max(1, Wide * Screen.height / Mathf.Max(1, Screen.width)), mask = eye.cullingMask; var film = RenderTexture.GetTemporary(Wide, tall, 24, RenderTextureFormat.ARGB32);
            if (sheet == null || sheet.height != tall) sheet = new Texture2D(Wide, tall, TextureFormat.RGBA32, false);
            Vector4 mist = Shader.GetGlobalVector(Mist), far = Shader.GetGlobalVector(Far);
            try
            {
                // The haze is off while it looks: it goes by the depth, which these flat colours do not write, and would lie over them as over the far sky.
                Shader.SetGlobalVector(Mist, Vector4.zero); Shader.SetGlobalVector(Far, Vector4.zero);
                // One picture of the world, and the first: the woods are drawn for one only.
                Paint(skins, pink); var a = Take(eye, film);
                foreach (var r in skins) r.gameObject.layer = Alone; eye.cullingMask = 1 << Alone;
                var b = Take(eye, film); Paint(skins, black); var c = Take(eye, film);
                int whole = 0, seen = 0; for (int i = 0; i < a.Length; i++) if (Differ(b[i], c[i])) { whole++; if (!Differ(a[i], b[i])) seen++; }
                part = whole < 60 ? 0f : seen / (float)whole;
                if (Route.Flag("-seenshots")) Keep(who.name, a, b, c);
                Debug.Log("[Seen] " + who.name + ": " + skins.Count + " skins, " + whole + " points alone, " + seen + " of them seen");
            }
            finally
            {
                Shader.SetGlobalVector(Mist, mist); Shader.SetGlobalVector(Far, far);
                eye.cullingMask = mask; for (int i = 0; i < skins.Count; i++) { skins[i].sharedMaterials = mats[i]; skins[i].gameObject.layer = layers[i]; }
                RenderTexture.ReleaseTemporary(film);
            }
        }

        // Its own shader, from Resources as a borrowed one may be cut from a pack. Drawn last of all, against the depth of the world: behind leaves it does not show.
        static Material Flat(Color c) { var m = new Material(Resources.Load<Shader>("SeenFlat")) { renderQueue = 3999 }; m.SetColor("_Flat", c); return m; }

        /// <summary>With `-seenshots`: the three small pictures it judges by, for finding out why it says what it says.</summary>
        void Keep(string name, params Color32[][] all)
        {
            string dir = Route.Arg("-out"); if (dir == null) return; for (int i = 0; i < 3; i++) { sheet.SetPixels32(all[i]); System.IO.File.WriteAllBytes(System.IO.Path.Combine(dir, "seen-" + name + "-" + "abc"[i] + ".png"), sheet.EncodeToPNG()); }
        }

        static void Paint(List<Renderer> skins, Material with) { foreach (var r in skins) { var all = new Material[r.sharedMaterials.Length]; for (int i = 0; i < all.Length; i++) all[i] = with; r.sharedMaterials = all; } }
        static bool Differ(Color32 a, Color32 b) { return Mathf.Abs(a.r - b.r) + Mathf.Abs(a.g - b.g) + Mathf.Abs(a.b - b.b) > 150; }

        Color32[] Take(Camera eye, RenderTexture film)
        {
            RenderPipeline.SubmitRenderRequest(eye, new RenderPipeline.StandardRequest { destination = film });
            var was = RenderTexture.active; RenderTexture.active = film; sheet.ReadPixels(new Rect(0, 0, sheet.width, sheet.height), 0, 0); RenderTexture.active = was; return sheet.GetPixels32();
        }
    }
}
