// Proves the save in the packaged game, by itself:
//
//   AscendantDao.exe -savecheck walk -to <east,north,height> -account <dir> -out <dir>
//     opens the save, sets the cultivator down there, walks them ten steps on, and quits as a player would
//   AscendantDao.exe -savecheck look -account <dir> -out <dir>
//     opens it again and only looks
//
// Each writes savecheck-<name>.txt (what it opened with, where they ended, what the screen says) and a picture.
using System.Collections;
using System.Globalization;
using System.IO;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class SaveCheck : MonoBehaviour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        static void Boot() { if (Route.Arg("-savecheck") != null) new GameObject("Save check").AddComponent<SaveCheck>(); }

        static string At(Vector3 p) { return string.Format(CultureInfo.InvariantCulture, "{0:0.00} E, {1:0.00} N, {2:0.00} m", -p.x, -p.z, p.y); }

        IEnumerator Start()
        {
            string mode = Route.Arg("-savecheck"), dir = Route.Arg("-out") ?? Application.persistentDataPath;
            Directory.CreateDirectory(dir);
            var file = Path.Combine(dir, "savecheck-" + (Route.Arg("-name") ?? mode) + ".txt");
            var k = FindAnyObjectByType<SaveKeeper>();
            if (k == null || k.Session == null) { File.WriteAllText(file, "no save keeper in this scene\n"); Application.Quit(1); yield break; }
            var w = k.rig.walker;
            float until = Time.realtimeSinceStartup + 60f;
            while (k.rig.Holding && Time.realtimeSinceStartup < until) yield return null;
            yield return new WaitForSeconds(1.5f);
            var text = "state " + k.Session.State + "\nopened " + At(w.transform.position) + ", facing " + w.transform.eulerAngles.y.ToString("0", CultureInfo.InvariantCulture)
                + ", hour " + k.clock.hour.ToString("0.00", CultureInfo.InvariantCulture) + "\nfooting " + k.rig.Landed + "\ntold " + (k.Told ?? "nothing") + "\nfigure " + w.figure.transform.parent.name + "\n";
            var to = Route.Arg("-to");
            if (to != null)
            {
                var n = to.Split(',');
                var p = new Vector3(-float.Parse(n[0], CultureInfo.InvariantCulture), float.Parse(n[2], CultureInfo.InvariantCulture), -float.Parse(n[1], CultureInfo.InvariantCulture));
                k.rig.Return(new System.Collections.Generic.List<Rig.Footing> { new Rig.Footing { at = p, facing = 180f } });
                until = Time.realtimeSinceStartup + 60f;
                yield return null;
                while (k.rig.Holding && Time.realtimeSinceStartup < until) yield return null;
                text += "set down " + At(w.transform.position) + ", " + k.rig.Landed + "\n";
                w.steerTo = w.transform.position + w.transform.forward * 3f;
                yield return new WaitForSeconds(2.5f);
                w.steerTo = null;
            }
            // Where they are when they leave, once they have stood still: what the next opening must give back.
            yield return new WaitForSeconds(1.5f);
            var shot = Path.Combine(dir, "savecheck-" + (Route.Arg("-name") ?? mode) + ".png");
            ScreenCapture.CaptureScreenshot(shot);
            yield return new WaitForSeconds(1f);
            text += "left " + At(w.transform.position) + "\nsays " + k.Line() + "\nfound " + string.Join(",", k.Session.FoundInSave()) + "\n";
            File.WriteAllText(file, text);
            Application.Quit();
        }
    }
}
