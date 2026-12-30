// A bush is never cut open by the window through leaves (Through.hlsl, Bush): one that hides the player goes whole, one that stands aside or low stays whole.
// A real bush is set before the player and the picture taken with it and without it, with no window and with one: how much of what it covered is still the bush?
using System.Collections;
using UnityEngine;
using UnityEngine.Rendering;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void BushPart() { More["bush"] = t => t.BushRun(); }

        Color32[] wholePicture; float keptOf; int coveredBy;
        IEnumerator Picture() { yield return new WaitForSecondsRealtime(0.25f); yield return new WaitForEndOfFrame(); var t = ScreenCapture.CaptureScreenshotAsTexture(); wholePicture = t.GetPixels32(); Destroy(t); }
        static bool Differs(Color32 a, Color32 b) { return Mathf.Abs(a.r - b.r) + Mathf.Abs(a.g - b.g) + Mathf.Abs(a.b - b.b) > 24; }

        /// <summary>The share of the bush that is still drawn with the window open: 1 whole, 0 gone, between them cut.</summary>
        IEnumerator Kept(GameObject bush, Vector4 window)
        {
            int at = Shader.PropertyToID("_ThroughEye"); Shader.SetGlobalVector(at, Vector4.zero); bush.SetActive(false); yield return Picture(); var bare = wholePicture; bush.SetActive(true); yield return Picture(); var stands = wholePicture;
            Shader.SetGlobalVector(at, window); yield return Picture(); var open = wholePicture; bush.SetActive(false); yield return Picture(); var openBare = wholePicture; bush.SetActive(true);
            coveredBy = 0; int kept = 0; for (int i = 0; i < bare.Length; i++) if (Differs(bare[i], stands[i])) { coveredBy++; if (Differs(open[i], openBare[i])) kept++; } keptOf = kept / Mathf.Max(1f, coveredBy);
        }

        IEnumerator BushRun()
        {
            var gate = System.Array.Find(k.places, q => q.region == "azureFoothills" && q.id == SaveKeeper.Arrival); Weather.Here.Hold("clear"); k.clock.hour = 11f; yield return Put(gate.at, gate.facing); yield return Until(() => Land.Of("azureFoothills") != null, 30f);
            var land = Land.Of("azureFoothills"); var kind = System.Array.Find(land.wilds.kinds, x => x.name == "nature/bushGreen"); if (kind == null) { Say(false, "bush: the wilds have no green bush"); yield break; }
            // The card is only asked about the green one below; that every other bush is marked as one is read here.
            int marked = 0; string not = ""; System.Action<string, Material[]> mark = (of, mats) => { foreach (var m in mats) { marked++; if ((m == null || !m.HasProperty("_ClearCoatMask") || m.GetFloat("_ClearCoatMask") < 1.5f) && !not.Contains(of)) not += " " + of + (m != null ? " (" + m.name + ")" : ""); } };
            foreach (var x in land.wilds.kinds) if (x.name.StartsWith("nature/bush")) foreach (var pc in x.pieces) mark(x.name, pc.mats); int wild = marked;
            foreach (var r in FindObjectsByType<MeshRenderer>(FindObjectsInactive.Include, FindObjectsSortMode.None)) if (r.transform.parent != null && r.transform.parent.name.StartsWith("bush") && r.transform.parent.parent != null && r.transform.parent.parent.name == "Plants") mark(r.transform.parent.name, r.sharedMaterials);
            if (marked == wild) said.Add("LOOK bush: no garden bush stood in the tiles that were in, so only the wild ones were read"); Say(wild > 0 && not.Length == 0, "bush: every bush is marked as one, " + wild + " materials in the wilds and " + (marked - wild) + " in the town" + (not.Length > 0 ? "; not so:" + not : ""));
            const float Back = 4.2f, Before = 1.7f; int mask = FollowCamera.Solid & ~(1 << 2); Vector3 feet = Vector3.zero, fwd = Vector3.zero, side = Vector3.zero, ahead = Vector3.zero, beside = Vector3.zero; bool stood = false;
            System.Func<Vector3, Vector3?> ground = p => { RaycastHit g; return Physics.Raycast(p + Vector3.up * 5f, Vector3.down, out g, 12f, mask, QueryTriggerInteraction.Ignore) && g.collider is TerrainCollider && Mathf.Abs(g.point.y - feet.y) < 0.3f ? g.point : (Vector3?)null; };
            foreach (var s in land.sites.sites)
            {
                if (stood) break; if (s.kind != "hunt" && s.kind != "wood" && s.kind != "seat") continue; yield return Put(s.stand, s.yaw); yield return new WaitForSeconds(1f); feet = w.transform.position;
                for (int a = 0; a < 360 && !stood; a += 30)
                {
                    fwd = Quaternion.Euler(0f, a, 0f) * Vector3.forward; side = new Vector3(fwd.z, 0f, -fwd.x); var one = ground(feet - fwd * Before); var two = ground(feet - fwd * Before + side * 2.1f); var eyeAt = ground(feet - fwd * Back);
                    if (one == null || two == null || eyeAt == null || Physics.Linecast(feet - fwd * Back + Vector3.up * 2.3f, feet - fwd * 0.6f + Vector3.up * 1.2f, mask, QueryTriggerInteraction.Ignore) || Wilds.Grown(feet - fwd * Back, feet - fwd * 0.6f, 1f)) continue; ahead = one.Value; beside = two.Value; stood = true;
                }
            }
            if (!stood) { Say(false, "bush: no level, open ground was found to set one on"); yield break; }
            var bush = new GameObject("Bush for the check"); foreach (var pc in kind.pieces)
            {
                var g = new GameObject("mesh", typeof(MeshFilter), typeof(MeshRenderer)); g.transform.SetParent(bush.transform, false); g.transform.localPosition = pc.place.GetColumn(3); g.transform.localRotation = pc.place.rotation; g.transform.localScale = pc.place.lossyScale;
                g.GetComponent<MeshFilter>().sharedMesh = pc.mesh; var r = g.GetComponent<MeshRenderer>(); r.sharedMaterials = pc.mats; r.shadowCastingMode = ShadowCastingMode.Off; // its shadow stays, as a cut tree's does, and is not what is asked
            }
            var eye = feet - fwd * Back + Vector3.up * 2.3f; var follow = k.rig.follow; follow.enabled = false; follow.transform.SetPositionAndRotation(eye, Quaternion.LookRotation(feet + Vector3.up * 1f - eye)); int old = Shader.PropertyToID("_CutBush"); float was = Shader.GetGlobalFloat(old);
            Shader.SetGlobalVectorArray("_ThroughTo", new[] { new Vector4(feet.x, feet.y + 1.2f, feet.z, 2.2f), Vector4.zero }); Shader.SetGlobalVector("_ThroughLow", new Vector4(feet.y + 0.9f, 0f, 0f, 0f)); var window = new Vector4(eye.x, eye.y, eye.z, 1f); yield return new WaitForSeconds(2f); Time.timeScale = 0f; // no leaf stirs between two pictures
            bool half = false; foreach (var c in new[] { new { what = "before", at = ahead, tall = 1.9f, whole = false }, new { what = "beside", at = beside, tall = 1.9f, whole = true }, new { what = "low", at = ahead, tall = 0.8f, whole = true } })
            {
                bush.transform.position = c.at; bush.transform.localScale = Vector3.one * c.tall; Shader.SetGlobalFloat(old, 0f); yield return Kept(bush, window); float now = keptOf; int dots = coveredBy; Shader.SetGlobalVector(Shader.PropertyToID("_ThroughEye"), window); yield return Look("bush-" + c.what);
                Shader.SetGlobalFloat(old, 1f); yield return Kept(bush, window); float then = keptOf; Shader.SetGlobalVector(Shader.PropertyToID("_ThroughEye"), window); yield return Look("bush-" + c.what + "-cut"); half |= then > 0.05f && then < 0.95f;
                Say(dots > 2000 && (c.whole ? now > 0.95f : now < 0.03f), "bush: " + c.what + " the player, " + c.tall.ToString("0.0") + " m tall, it is " + (c.whole ? "whole" : "gone") + ": " + (now * 100f).ToString("0") + "% of it drawn, the old way " + (then * 100f).ToString("0") + "% (" + dots + " dots)");
            }
            Time.timeScale = 1f; Shader.SetGlobalFloat(old, was); Destroy(bush); follow.enabled = true; Say(half, "bush: the old way cuts at least one of them, so the check can tell");
        }

        /// <summary>A picture while the world stands still.</summary>
        IEnumerator Look(string what) { if (!shots) yield break; yield return new WaitForEndOfFrame(); ScreenCapture.CaptureScreenshot(System.IO.Path.Combine(dir, "lastlands-" + what + ".png")); yield return new WaitForSecondsRealtime(0.5f); }
    }
}
