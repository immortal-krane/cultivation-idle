// The wet coat (WetCoat.cs): out in the rain what lies there is darker with it than without; under a roof there is no difference; and what it costs.
using System.Collections;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void CoatPart() { More["coat"] = t => t.CoatRun(); }

        float lightThere;
        /// <summary>How light the middle of the picture is, over a third of it each way.</summary>
        IEnumerator Light() { yield return new WaitForSeconds(0.3f); yield return new WaitForEndOfFrame(); var t = ScreenCapture.CaptureScreenshotAsTexture(); var all = t.GetPixels32(); double sum = 0; int n = 0; for (int y = t.height / 3; y < t.height * 2 / 3; y += 3) for (int x = t.width / 3; x < t.width * 2 / 3; x += 3) { var c = all[y * t.width + x]; sum += c.r + c.g + c.b; n++; } lightThere = (float)(sum / (n * 3)); Destroy(t); }

        IEnumerator CoatRun()
        {
            var h = WetCoat.Here; if (h == null) { Say(false, "coat: none in this world"); yield break; }
            var gate = System.Array.Find(k.places, q => q.region == "azureFoothills" && q.id == SaveKeeper.Arrival); k.clock.hour = 12f; yield return Put(gate.at, gate.facing); Weather.Here.Hold("rain"); Weather.Here.stilled = 1f; yield return new WaitForSeconds(3f); Say(h.Shown > 0.9f, "coat: all is wet in the rain, " + h.Shown.ToString("0.00"));
            // They are no roof themselves, standing or walking.
            { int roofs = 0, looked = 0; for (int s = 0; s < 3; s++) { if (s > 0) { w.steerTo = w.transform.position + w.transform.forward * 3f; yield return new WaitForSeconds(1.5f); w.steerTo = null; } yield return new WaitForSeconds(1.2f); for (int x = -2; x <= 2; x++) for (int z = -2; z <= 2; z++) { var p = w.transform.position + new Vector3(x, 0f, z); float over = Weather.Here.OverheadAt(p) - p.y; looked++; if (over > 1.2f && over < 2.2f) roofs++; } } Say(roofs == 0, "coat: they are no roof for themselves (" + roofs + " of " + looked + " metres round them)"); }
            var follow = k.rig.follow; follow.enabled = false; var you = w.transform.position; Vector3 open = Vector3.zero, under = Vector3.zero;
            for (int i = 0; i < 400 && (open == Vector3.zero || under == Vector3.zero); i++)
            {
                float a = i * 2.4f, far = 2f + i * 0.045f; RaycastHit g; if (!Physics.Raycast(you + new Vector3(Mathf.Sin(a) * far, 1.7f, Mathf.Cos(a) * far), Vector3.down, out g, 4f, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore)) continue; int dry = 0; for (int s = 0; s < 9; s++) if (Weather.Here.Sheltered(g.point + new Vector3(s % 3 - 1, 0f, s / 3 - 1))) dry++;
                if (dry == 9 && under == Vector3.zero) under = g.point; if (dry == 0 && open == Vector3.zero) open = g.point;
            }
            foreach (bool roof in new[] { false, true })
            {
                var at = roof ? under : open; if (at == Vector3.zero) { said.Add("LOOK coat: no " + (roof ? "dry" : "open") + " ground within 20 m of the gate"); continue; }
                follow.transform.SetPositionAndRotation(at + new Vector3(0f, 1.5f, -0.5f), Quaternion.LookRotation(new Vector3(0f, -1.5f, 0.5f))); h.none = true; yield return Light(); float dry = lightThere; h.none = false; yield return Light(); float wet = lightThere;
                Say(roof ? Mathf.Abs(wet - dry) < dry * 0.03f : wet < dry * 0.93f, "coat: " + (roof ? "under a roof " : "in the open ") + wet.ToString("0") + " with it, " + dry.ToString("0") + " without");
            }
            follow.enabled = true; Weather.Here.stilled = 0f; var eye = you + new Vector3(5f, 3f, 5f); yield return From(eye, you, "coat"); h.none = true; yield return From(eye, you, "coat-without"); h.none = false; yield return Cost("the wet coat", off => h.none = off, eye, you); Weather.Here.Hold("clear");
        }
    }
}
