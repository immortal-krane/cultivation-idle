// The window through leaves leaves the bark whole (Through.hlsl, Lens): before a thick trunk the middle of the picture is the same as with no window at all, and with
// -cutbark's old way it is not.
using System.Collections;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void BarkPart() { More["bark"] = t => t.BarkRun(); }

        Color32[] middleOf;
        /// <summary>The middle of the picture, 48 dots square.</summary>
        IEnumerator Middle() { yield return new WaitForSeconds(0.4f); yield return new WaitForEndOfFrame(); var t = ScreenCapture.CaptureScreenshotAsTexture(); var all = t.GetPixels32(); middleOf = new Color32[48 * 48]; for (int y = 0; y < 48; y++) for (int x = 0; x < 48; x++) middleOf[y * 48 + x] = all[(t.height / 2 - 24 + y) * t.width + t.width / 2 - 24 + x]; Destroy(t); }
        static float Apart(Color32[] a, Color32[] b) { float sum = 0f; for (int i = 0; i < a.Length; i++) sum += Mathf.Abs(a[i].r - b[i].r) + Mathf.Abs(a[i].g - b[i].g) + Mathf.Abs(a[i].b - b[i].b); return sum / (a.Length * 3f); }

        IEnumerator BarkRun()
        {
            var gate = System.Array.Find(k.places, q => q.region == "azureFoothills" && q.id == SaveKeeper.Arrival); Weather.Here.Hold("clear"); k.clock.hour = 11f; yield return Put(gate.at, gate.facing); yield return Until(() => Land.Of("azureFoothills") != null, 30f);
            CapsuleCollider trunk = null; Vector3 eye = Vector3.zero, to = Vector3.zero;
            foreach (var s in Land.Of("azureFoothills").sites.sites)
            {
                if (trunk != null) break; if (s.kind != "hunt" && s.kind != "wood" && s.kind != "seat") continue; yield return Put(s.stand, s.yaw); yield return new WaitForSeconds(1f);
                foreach (var c in Physics.OverlapSphere(w.transform.position, 45f, ~0, QueryTriggerInteraction.Ignore))
                {
                    var t = c as CapsuleCollider; if (t == null || t.name != "Trunk" || t.radius * t.transform.lossyScale.x < 0.22f) continue; RaycastHit g; var mid = t.bounds.center; if (!Physics.Raycast(new Vector3(mid.x + 2.4f, mid.y + 6f, mid.z), Vector3.down, out g, 30f, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore) || !(g.collider is TerrainCollider)) continue;
                    eye = g.point + Vector3.up * 1.5f; to = new Vector3(mid.x, eye.y, mid.z); RaycastHit first; if (Physics.Linecast(eye, to, out first, ~0, QueryTriggerInteraction.Ignore) && first.collider == t) { trunk = t; break; }
                }
            }
            if (trunk == null) { Say(false, "bark: no thick trunk to stand before was found"); yield break; }
            var follow = k.rig.follow; follow.enabled = false; follow.transform.SetPositionAndRotation(eye, Quaternion.LookRotation(to - eye)); int at = Shader.PropertyToID("_ThroughEye"), cut = Shader.PropertyToID("_CutBark"); var past = eye + (to - eye).normalized * 7f;
            Shader.SetGlobalVectorArray("_ThroughTo", new[] { new Vector4(past.x, past.y, past.z, 2.2f), Vector4.zero }); Shader.SetGlobalVector("_ThroughLow", new Vector4(eye.y - 1f, 0f, 0f, 0f)); float was = Shader.GetGlobalFloat(cut);
            Shader.SetGlobalVector(at, Vector4.zero); yield return new WaitForSeconds(1f); yield return Middle(); var whole = middleOf; yield return Middle(); float still = Apart(whole, middleOf);
            Shader.SetGlobalVector(at, new Vector4(eye.x, eye.y, eye.z, 1f)); Shader.SetGlobalFloat(cut, 0f); yield return Middle(); float now = Apart(whole, middleOf); yield return Shot("bark-whole"); Shader.SetGlobalFloat(cut, 1f); yield return Middle(); float old = Apart(whole, middleOf); yield return Shot("bark-cut");
            Shader.SetGlobalFloat(cut, was); follow.enabled = true; Say(old > 6f && now < still + 0.35f * old, "bark: before a trunk the picture is " + now.ToString("0.0") + " off that with no window, cut the old way " + old.ToString("0.0") + ", two alike " + still.ToString("0.0"));
        }
    }
}
