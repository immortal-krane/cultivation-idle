// Hunts in the packaged game, by key presses:
//
//   AscendantDao.exe -savecheck hunts -account <dir> -out <dir> [-shots]
//
// unity/out/handover/hunts/hunts-check.py makes the save (a young cultivator in the Foothills) and reads the file this writes.
// savecheck-hunts.txt: PASS or FAIL for each thing a hunter would notice, then the frame times beside a live ground.
using System;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using UnityEngine;
using UnityEngine.InputSystem;
using UnityEngine.InputSystem.LowLevel;

namespace AscendantDao.Game
{
    /// <summary>A page that comes up by itself in the middle of a fight: under it neither side strikes, and a check that does not see it finds a beast that only stands. It fails by the page's name, and the page is shut so that the rest can be tried.</summary>
    internal sealed class PageWatch
    {
        /// <summary>The check has opened a page itself; whether any fight was watched; the pages found.</summary>
        public bool own, fought; public readonly List<string> found = new List<string>();
        static bool Fighting(Hunts h, Vector3 you) { if (h == null || h.Herd == null) return false; foreach (var q in h.Herd.all) if (q.Alive && (q.Fights || q.breed.king && q.Edge(you) < 30f)) return true; return false; }

        public IEnumerator Run(SaveKeeper k, Action<string> note)
        {
            while (true)
            {
                yield return null; if (own || !Fighting(Hunts.Here, k.rig.walker.transform.position)) continue; fought = true; if (!k.Hud.MenuOpen) continue;
                var page = k.Hud.Page; if (!found.Contains(page)) { found.Add(page); note("FAIL a page opened in the middle of a fight, and under it neither side strikes: \"" + page + "\""); } k.Hud.CloseAll();
            }
        }

        /// <summary>What to say at the end, or null.</summary>
        public string Clean { get { return fought && found.Count == 0 ? "PASS no page opened by itself in the middle of a fight" : null; } }
    }

    public sealed class HuntsTour : MonoBehaviour
    {
        /// <summary>`-lair <land>`, with -den or -perch: that land's terror instead of the Foothills' (lairs-check.py).</summary>
        static readonly string home = Route.Arg("-lair") ?? "azureFoothills"; static bool elsewhere { get { return Route.Arg("-lair") != null; } }
        SaveKeeper k; Walker w; Hunts h; string dir; bool shots; readonly List<string> said = new List<string>();

        readonly PageWatch pages = new PageWatch();

        internal static IEnumerator Tap(Key key, float after = 0.5f)
        {
            InputSystem.QueueStateEvent(Keyboard.current, new KeyboardState(key)); yield return new WaitForSeconds(0.08f);
            InputSystem.QueueStateEvent(Keyboard.current, new KeyboardState()); yield return new WaitForSeconds(after);
        }

        static IEnumerator Click(MouseButton b)
        {
            InputSystem.QueueStateEvent(Mouse.current, new MouseState().WithButton(b)); yield return new WaitForSeconds(0.06f);
            InputSystem.QueueStateEvent(Mouse.current, new MouseState()); yield return new WaitForSeconds(0.06f);
        }

        IEnumerator Until(Func<bool> so, float seconds) { float end = Time.realtimeSinceStartup + seconds; while (!so() && Time.realtimeSinceStartup < end) yield return null; }
        IEnumerator Shot(string what) { if (!shots) yield break; ScreenCapture.CaptureScreenshot(Path.Combine(dir, "hunts-" + what + ".png")); yield return new WaitForSeconds(0.5f); }
        void Say(bool good, string what) { said.Add((good ? "PASS " : "FAIL ") + what); }

        /// <summary>The picture, and whether it shows what it is of: a whole fight was once filmed inside a tree, and passed. With a beast, both must be in it at one moment.</summary>
        IEnumerator Shows(string what, Quarry q, float yours, float theirs, float seconds)
        {
            if (Seen.Can) { bool good = false; string told = ""; yield return Seen.Both(w.figure.transform, yours, q != null ? () => q.beast != null ? q.beast.transform : null : (Func<Transform>)null, theirs, seconds, (g, t) => { good = g; told = t; }); Say(good, "the picture \"" + what + "\" shows it: " + told); }
            else said.Add("LOOK nothing is drawn in this run: whether " + what + " can be seen was not judged");
            yield return Shot(what);
        }

        /// <summary>Where Put last stood them, when it could not stand them where it was asked; null when it could.</summary>
        string strayed;

        // The spot is tried up and down (ReturnNear): a point beside a beast on a slope is seldom at the beast's own height,
        // and a lone footing that cannot be stood on sends them back to where the game began.
        IEnumerator Put(Vector3 at, float yaw)
        {
            k.rig.ReturnNear(at, yaw); yield return null;
            yield return Until(() => !k.rig.Holding, 90f); w.enabled = true; k.rig.follow.yaw = yaw; yield return new WaitForSeconds(0.6f);
            float off = Flat(w.transform.position - at).magnitude;
            strayed = off > 8f ? "FAIL the check could not stand them where it meant to: " + off.ToString("0") + " m from it, at " + w.transform.position.ToString("0") + " (" + k.rig.Landed + ")" : null;
        }

        static Vector3 Flat(Vector3 v) { v.y = 0f; return v; }
        static float Yaw(Vector3 d) { return Mathf.Atan2(d.x, d.z) * Mathf.Rad2Deg; }

        /// <summary>Wait for a terror, looking at its place; after 25 s, looking away from it. Where there is no way in for it, it comes only behind their back (Herd.King).</summary>
        internal static IEnumerator Await(SaveKeeper k, Func<bool> there, float seconds)
        {
            float began = Time.realtimeSinceStartup; bool turned = false;
            while (!there() && Time.realtimeSinceStartup - began < seconds) { if (!turned && Time.realtimeSinceStartup - began > 25f) { turned = true; k.rig.follow.yaw += 180f; } yield return null; }
        }

        /// <summary>Whether any of a body, or of its shadow, is in the picture: by points all through what is drawn, not by those the game itself asked (Herd.Glimpsed). What is in it, or null.</summary>
        static string InPicture(Beast b)
        {
            var cam = Camera.main; if (cam == null) return null; int solid = FollowCamera.Solid & ~(1 << 2); var day = FindAnyObjectByType<DayLight>(); var light = day != null ? day.sun : null;
            bool shines = light != null && light.isActiveAndEnabled && light.intensity >= 0.02f && light.shadowStrength >= 0.02f;
            Func<Vector3, bool> seen = p => { var v = cam.WorldToViewportPoint(p); return v.z > 0f && v.x > 0f && v.x < 1f && v.y > 0f && v.y < 1f && !Physics.Linecast(cam.transform.position, p, solid, QueryTriggerInteraction.Ignore); };
            foreach (var r in b.GetComponentsInChildren<Renderer>())
            {
                var skin = r as SkinnedMeshRenderer; if (!r.enabled || skin == null && !(r is MeshRenderer)) continue;
                var box = r.localBounds; var turn = skin != null && skin.rootBone != null ? skin.rootBone.localToWorldMatrix : r.localToWorldMatrix; // a skin's box is its root bone's
                int up = 0; for (int i = 1; i < 3; i++) if (Mathf.Abs(((Vector3)turn.GetColumn(i)).normalized.y) > Mathf.Abs(((Vector3)turn.GetColumn(up)).normalized.y)) up = i; // which of the box's own ways stands upright: a bone may lie on its side
                for (int i = 0; i < 5; i++) for (int j = 0; j < 3; j++) for (int l = 0; l < 5; l++)
                {
                    float x = i * 0.5f - 1f, z = l * 0.5f - 1f; if (x * x + z * z > 1.001f) continue; // the box's corners are empty: no body fills them
                    var at = Vector3.zero; at[up] = j - 1f; at[(up + 1) % 3] = x; at[(up + 2) % 3] = z; var p = turn.MultiplyPoint3x4(box.center + Vector3.Scale(box.extents, at));
                    if (seen(p)) return r.name; RaycastHit hit;
                    if (shines && r.shadowCastingMode != UnityEngine.Rendering.ShadowCastingMode.Off && Physics.Raycast(p, light.transform.forward, out hit, 200f, solid, QueryTriggerInteraction.Ignore) && seen(hit.point + hit.normal * 0.1f)) return "the shadow of " + r.name;
                }
            }
            return null;
        }

        /// <summary>Somewhere near a place one can stand: the ground itself, a step to each side if it is taken.</summary>
        static Vector3 Beside(Vector3 at, Vector3 from, float far) { var d = Flat(from - at); if (d.sqrMagnitude < 1f) d = Vector3.forward; return at + d.normalized * far; }

        /// <summary>Walk up to one, on the feet, as a player does.</summary>
        IEnumerator Up(Quarry q, float gap, float seconds)
        {
            float end = Time.realtimeSinceStartup + seconds;
            while (q != null && q.Alive && q.Edge(w.transform.position) > gap && Time.realtimeSinceStartup < end) { w.steerTo = q.At; w.steerRun = q.Edge(w.transform.position) > 6f || q.mode == Quarry.Mode.Flee; yield return null; } // a runner is run after, as a player would
            w.steerTo = null; w.steerRun = false;
        }

        /// <summary>One picture a tenth of a second after a blow has told on it: the light of a blow is gone in less than half a second.</summary>
        IEnumerator AtHit(Quarry q, string what)
        {
            float had = q.part; yield return Until(() => q.beast == null || !q.Alive || q.part < had - 0.0001f, 8f); if (q.beast == null || q.Alive && q.part >= had - 0.0001f) { said.Add("LOOK " + what + ": no blow told on it in eight seconds"); yield break; }
            yield return new WaitForSecondsRealtime(0.1f); ScreenCapture.CaptureScreenshot(Path.Combine(dir, "hunts-" + what + ".png"));
        }

        /// <summary>Where the beasts that were set for TwoAtOnce stood, and where they were going.</summary>
        sealed class Stood { public Vector3 at, goal; }

        /// <summary>The second set down so that one can stand between the two: seldom do two happen to. Level ground with nothing on it, or false.</summary>
        bool Set(Quarry a, Quarry b, Dictionary<Quarry, Stood> moved)
        {
            float far = a.beast.half + b.beast.half + 4f, r = Mathf.Min(b.beast.half, 1.2f); int solid = FollowCamera.Solid & ~(1 << 2);
            for (int i = 0; i < 8; i++)
            {
                var way = Quaternion.Euler(0f, i * 45f, 0f) * Vector3.forward; var p = a.At + way * far; RaycastHit hit; bool hot;
                if (!Physics.Raycast(p + Vector3.up * 4f, Vector3.down, out hit, 10f, solid, QueryTriggerInteraction.Ignore) || !(hit.collider is TerrainCollider) || hit.normal.y < 0.85f || Mathf.Abs(hit.point.y - a.At.y) > 1.2f) continue;
                if (Waters.Over(hit.point, out hot) - hit.point.y > 0.2f || Physics.CheckSphere(hit.point + Vector3.up * (r + 0.6f), r, solid, QueryTriggerInteraction.Ignore)) continue;
                foreach (var q in new[] { a, b }) if (!moved.ContainsKey(q)) moved[q] = new Stood { at = q.At, goal = q.goal };
                // Side on to the line between them, so that their lengths lie out of the way; and both stand a while where they are.
                var side = Quaternion.LookRotation(Vector3.Cross(way, Vector3.up));
                b.beast.transform.SetPositionAndRotation(hit.point, side); a.beast.transform.rotation = side;
                foreach (var q in new[] { a, b }) { q.goal = q.At; q.timer = 20f; q.feeds = false; q.doing = Herd.Doing.Nothing; }
                return true;
            }
            return false;
        }

        /// <summary>Between two beasts: the blow goes to the one they look at, and after turning round to the other.</summary>
        IEnumerator TwoAtOnce()
        {
            var moved = new Dictionary<Quarry, Stood>(); yield return Between(moved);
            // Put back where they stood.
            foreach (var m in moved) { var q = m.Key; if (!q.Alive) continue; q.beast.transform.position = m.Value.at; q.goal = m.Value.goal; q.timer = 0f; }
        }

        IEnumerator Between(Dictionary<Quarry, Stood> moved)
        {
            for (int tried = 0; tried < 4; tried++)
            {
                if (h.Herd == null) break; yield return Until(() => h.Herd == null || h.Herd.all.Count(q => q.Alive) >= 2, 45f); if (h.Herd == null) break; Quarry a = null, b = null; float near = float.MaxValue;
                foreach (var p in h.Herd.all) foreach (var q in h.Herd.all) if (p != q && p.Alive && q.Alive && Flat(p.At - q.At).magnitude < near) { near = Flat(p.At - q.At).magnitude; a = p; b = q; }
                if (a == null) { yield return new WaitForSeconds(5f); continue; } if (!w.Drawn) yield return Tap(Key.Q, 1.6f);
                if (!a.Alive || !b.Alive || h.Herd == null) continue; if (!Set(a, b, moved)) { yield return new WaitForSeconds(5f); continue; } // no level room beside this one: they walk on
                var way = Flat(b.At - a.At).normalized; float gap = Mathf.Max(0.8f, a.Edge(a.At + way * 3f) - 3f + 1.2f); w.Teleport(a.At + way * (3f - a.Edge(a.At + way * 3f) + 1f) + Vector3.up * 0.2f, Yaw(-way)); k.rig.follow.yaw = Yaw(-way); yield return new WaitForSeconds(0.15f);
                if (!a.Alive || !b.Alive || a.Edge(w.transform.position) > 2.5f || b.Edge(w.transform.position) > 6f || b.Edge(w.transform.position) <= 0.5f) continue; /* nearer than that, the one behind may rightly be struck */ float edgeA = a.Edge(w.transform.position), edgeB = b.Edge(w.transform.position), hadA = a.part, hadB = b.part;
                yield return Click(MouseButton.Left); yield return Until(() => !a.Alive || !b.Alive || a.part < hadA || b.part < hadB, 1.5f); bool one = !a.Alive || a.part < hadA, wrong = !b.Alive || b.part < hadB; if (!one && !wrong) continue;
                yield return Until(() => !w.figure.Busy, 2f); if (!b.Alive || h.Herd == null) { Say(one && !wrong, "between two beasts the blow goes to the one ahead"); yield break; }
                yield return Up(b, 1.2f, 6f); var turn = Yaw(Flat(b.At - w.transform.position)); w.transform.rotation = Quaternion.Euler(0f, turn, 0f); k.rig.follow.yaw = turn; bool other = false, tight = false;
                for (int blow = 0; blow < 4 && !other && !tight && b.Alive && h.Herd != null; blow++) // a blow can miss
                {
                    if (a.Alive && a.Edge(w.transform.position) <= 0.5f) { tight = true; break; } hadB = b.part; yield return Click(MouseButton.Left); yield return Until(() => !b.Alive || b.part < hadB, 1.5f); other = !b.Alive || b.part < hadB; yield return Until(() => !w.figure.Busy, 2f);
                }
                if (tight && one && !wrong) continue;
                Say(one && !wrong && other, "between two beasts (" + a.breed.name + " " + edgeA.ToString("0.0") + " m ahead, " + b.breed.name + " " + edgeB.ToString("0.0") + " m behind) the blow goes to the one ahead" + (wrong ? ": no, the other was struck" : "") + ", and after turning round to the other" + (other ? "" : ": no")); yield break;
            }
            said.Add("LOOK two beasts could not be had, four times over, with one between them and neither at one's heels: the blow between two was not tried");
        }

        /// <summary>
        /// The kings of this land's hunting grounds, each fought once until it falls or drives them off (the save must be let into the land, as for the terror). One after another on one save: whoever was driven off may begin the next weaker, so the KING line ends with how much of their life they began with:
        ///   python lairs-check.py --lairs kunlun -kings
        /// </summary>
        IEnumerator Kings(string file, Land land)
        {
            int met = 0;
            foreach (var ground in land.sites.sites.Where(s => s.kind == "hunt").ToArray())
            {
                var place = land.sites.Find(ground.id + "King"); if (place == null) { said.Add("LOOK " + ground.name + " has no king"); continue; }
                yield return Put(ground.stand, ground.yaw); yield return new WaitForSeconds(2f); yield return Put(place.stand, place.yaw); if (strayed != null) said.Add(strayed);
                yield return Await(k, () => h.Herd != null && h.Herd.all.Exists(q => q.breed.king) || h.Refused.Length > 0, 60f); var king = h.Herd != null ? h.Herd.all.Find(q => q.breed.king) : null;
                if (king == null) { if (h.Refused.Length > 0) said.Add("LOOK " + ground.name + ": its king is not to be hunted on this save: " + h.Refused); else Say(false, ground.name + ": no king came to its place in a minute"); continue; }
                met++; yield return Up(king, 8f, 20f); yield return Until(() => h.Says, 2f); bool words = h.Says; if (!w.Drawn) yield return Tap(Key.Q, 1.6f); float before = Time.realtimeSinceStartup, first = king.Edge(w.transform.position); var presses = new int[1]; var life = k.Engine.View?["hunt"]?["hp"]; float whole = life != null ? Hunts.F(life, "part") : -1f; int felled = h.Felled, off = h.DrivenOff, blows = king.blows;
                StartCoroutine(King(king)); yield return Fight(king, 180f, presses); bool fell = h.Felled > felled, driven = h.DrivenOff > off; float took = Time.realtimeSinceStartup - before;
                Say(words && (fell || driven), "the king of " + ground.name + ", " + king.breed.name + " (" + king.breed.rank + ", " + king.breed.strength + "): " + (words ? "named at the foot of the screen" : "not named") + ", " + (fell ? "falls" : driven ? "drives them off" : "neither falls nor drives them off") + " after " + took.ToString("0") + " s and " + presses[0] + " presses; it struck " + (king.blows - blows) + " times" + (wound ? ", each shown before" : ", and was never seen to draw back first"));
                said.Add("KING " + home + "|" + ground.id + "|" + king.breed.id + "|" + took.ToString("0") + "|" + presses[0] + "|" + (king.blows - blows) + "|" + king.part.ToString("0.00") + "|" + (fell ? "fell" : driven ? "drove them off" : "neither") + "|" + (whole < 0f ? "life not told" : "life " + (whole * 100f).ToString("0") + "%")); yield return Until(() => !k.rig.Holding, 60f); yield return new WaitForSeconds(2f); k.Hud.CloseAll();
            }
            if (met == 0) said.Add("LOOK no king was met in " + home); Done(file, null);
        }
        bool wound;
        IEnumerator King(Quarry q) { wound = false; bool taken = false; while (q.beast != null && q.Alive && h.Herd != null) { if (q.mode == Quarry.Mode.Wind) { wound = true; if (!taken && shots) { taken = true; ScreenCapture.CaptureScreenshot(Path.Combine(dir, "hunts-king-" + q.breed.id + ".png")); } } yield return null; } }

        /// <summary>Strike until it lies still, going after it when it is out of reach. Says how long it took and how many presses.</summary>
        IEnumerator Fight(Quarry q, float seconds, int[] presses)
        {
            float end = Time.realtimeSinceStartup + seconds;
            while (q != null && q.Alive && h.Herd != null && Time.realtimeSinceStartup < end)
            {
                if (q.Edge(w.transform.position) > 1.6f) yield return Up(q, 1.2f, 4f);
                if (q == null || q.beast == null) break; // it went with its herd while they were walking up to it
                var d = Flat(q.At - w.transform.position); k.rig.follow.yaw = Yaw(d); yield return Click(MouseButton.Left); presses[0]++;
                yield return new WaitForSeconds(0.35f);
            }
        }

        public IEnumerator Run(SaveKeeper keeper, string file)
        {
            report = file; Application.logMessageReceived += Broke; StartCoroutine(Limit());
            k = keeper; w = k.rig.walker; dir = Path.GetDirectoryName(file); shots = Array.IndexOf(Environment.GetCommandLineArgs(), "-shots") >= 0;
            InputSystem.settings.backgroundBehavior = InputSettings.BackgroundBehavior.IgnoreFocus;
            if (Keyboard.current == null) InputSystem.AddDevice<Keyboard>(); if (Mouse.current == null) InputSystem.AddDevice<Mouse>();
            yield return Until(() => k.Living && !k.rig.Holding, 120f);
            if (!k.Living) { Done(file, "FAIL the engine is not running: " + (k.Engine != null ? k.Engine.Failure : "none")); yield break; }
            yield return new WaitForSeconds(1.5f); k.Hud.CloseAll(); k.Engine.DismissAway(); k.clock.running = false; k.clock.hour = 10f; h = Hunts.Here;
            if (h == null || !k.Engine.Hunts) { Done(file, "FAIL this build's engine does not know the hunts: applyhuntsengine.py was not run before it was packed"); yield break; }
            StartCoroutine(pages.Run(k, said.Add));
            var gate = Array.Find(k.places, q => q.region == home && q.id == SaveKeeper.Arrival); if (gate == null) { Done(file, "FAIL no land called " + home + " in this build"); yield break; }
            yield return Put(gate.at, gate.facing); yield return Until(() => Land.Of(home) != null, 90f);
            var land = Land.Of(home); var near = land != null && land.sites != null ? land.sites.Find("lowerTerraces") : null; var far = near != null ? land.sites.Find("moonshadowRidge") : null; var lair = near != null ? land.sites.Find("moonshadowRidgeKing") : null;
            if (land != null && land.sites != null && elsewhere) { if (Route.Flag("-kings")) yield return Kings(file, land); else if (Route.Flag("-yard")) yield return Yard(file, land); else if (Array.IndexOf(Environment.GetCommandLineArgs(), "-perch") >= 0) yield return Perch(file, land, null); else yield return Den(file, land, gate.at, gate.facing); yield break; }
            if (near == null || far == null || lair == null) { Done(file, "FAIL the Foothills' hunting grounds are not in this build"); yield break; }
            Say(h.Herd == null, "no animals away from a ground");
            if (Array.IndexOf(Environment.GetCommandLineArgs(), "-feel") >= 0) { yield return Feel(file, near, land.sites.Find("terror_azureFoothills"), gate.at, gate.facing); yield break; }
            if (Array.IndexOf(Environment.GetCommandLineArgs(), "-perch") >= 0) { yield return Perch(file, land, near); yield break; }
            if (Array.IndexOf(Environment.GetCommandLineArgs(), "-den") >= 0) { yield return Den(file, land, gate.at, gate.facing); yield break; }

            // The near ground: what lives there, from a fair way off and close to.
            yield return Put(near.stand, near.yaw); yield return Until(() => h.Herd != null && h.Herd.all.Count >= h.Herd.rules.herd, 30f);
            int came = h.Herd != null ? h.Herd.all.Count : 0; Say(came == 4, "the Lower Terraces have their four: " + came + " (" + (h.Herd != null ? string.Join(", ", h.Herd.all.Select(q => q.breed.id)) : "asleep") + ")");
            if (h.Herd == null) { Done(file, null); yield break; }
            foreach (var q in h.Herd.all) { RaycastHit hit; bool on = Physics.Raycast(q.At + Vector3.up * 3f, Vector3.down, out hit, 8f, FollowCamera.Solid & ~(1 << 2)) && Mathf.Abs(hit.point.y - q.At.y) < 0.5f; if (!on) said.Add("FAIL " + q.breed.id + " does not stand on the ground"); }
            yield return Shot("terraces"); yield return Frames("beside a live ground");

            var shy = h.Herd.all.Find(q => q.breed.shy); // the rabbit: it runs
            if (shy != null)
            {
                yield return Put(Beside(shy.At, w.transform.position, 12f), Yaw(shy.At - w.transform.position)); if (strayed != null) { Done(file, strayed); yield break; }
                bool ranOff = false; float end = Time.realtimeSinceStartup + 12f;
                while (Time.realtimeSinceStartup < end && !ranOff) { if (shy.beast == null) { ranOff = h.Herd != null; break; } w.steerTo = shy.At; w.steerRun = false; ranOff = shy.mode == Quarry.Mode.Flee; yield return null; }
                w.steerTo = null; Say(ranOff, shy.breed.name + " keeps its distance");
            }
            else said.Add("LOOK no shy one came this time");

            var prey = h.Herd.all.Where(q => q.Alive && !q.breed.shy).OrderBy(q => h.Herd.breeds.IndexOf(q.breed)).FirstOrDefault() ?? h.Herd.all.First(q => q.Alive);
            yield return Put(Beside(prey.At, w.transform.position, 14f), Yaw(prey.At - w.transform.position)); if (strayed != null) { Done(file, strayed); yield break; }
            if (h.Herd == null) { Done(file, "FAIL the ground went to sleep with them " + Flat(w.transform.position - near.at).magnitude.ToString("0") + " m from it"); yield break; }
            // The words come within 9 m of its edge (2.5 m less when it is not ahead), and a grazing animal drifts: stopping at
            // 8.2 m and reading once left it to chance. Walk in to 6 m, as a player looking at it would, and give the words a second.
            yield return Up(prey, 8.2f, 10f); yield return new WaitForSeconds(0.25f);
            bool told0 = h.Says; float edge0 = prey.Edge(w.transform.position); var to0 = prey.At - w.transform.position; to0.y = 0f;
            string first = "first read at " + edge0.ToString("0.0") + " m, " + (Vector3.Dot(to0.normalized, w.transform.forward) < 0.1f ? "not ahead" : "ahead") + ": " + (told0 ? "words" : "none");
            yield return Up(prey, 6f, 6f); yield return Until(() => h.Says, 1.5f);
            bool told = h.Says; yield return Shot("prompt"); Say(told, "the foot of the screen says what it is: " + prey.breed.name + ", " + prey.breed.rank + ", " + prey.breed.strength + " (" + first + "; then " + prey.Edge(w.transform.position).ToString("0.0") + " m)");
            if (!w.Drawn) yield return Tap(Key.E, 1.6f); Say(w.Drawn, "the use key draws the sword beside an animal");
            yield return Until(() => prey.Fights || !prey.Alive, 6f); Say(prey.Fights || prey.breed.shy, prey.breed.name + " stands up to them");
            yield return Shows("fight", prey, 0.4f, 0.25f, 3f); if (shots) StartCoroutine(AtHit(prey, "hit-cut")); var presses = new int[1]; float began = Time.realtimeSinceStartup; int felled = h.Felled; yield return Fight(prey, 150f, presses);
            Say(h.Felled > felled, prey.breed.name + " falls after " + presses[0] + " strikes and " + (Time.realtimeSinceStartup - began).ToString("0") + " s: " + h.LastGot); yield return Shows("fallen", null, 0.4f, 1f, 2f);

            // The heavy blow and an art, at whatever comes next.
            Say(h.Herd != null, "the ground stays awake while they stand in it, after the first is down");
            // The sword asked for in the very moment of a blow: it comes once the flinch is over, with no second press.
            if (w.Drawn) { yield return Until(() => !w.figure.Busy, 4f); yield return Tap(Key.Q, 0f); yield return Until(() => !w.Drawn && !w.figure.Busy, 5f); }
            if (w.Drawn) Say(false, "(new) the sword can be put away after a fight");
            else
            {
                var key = h.Says ? Key.E : Key.Q; w.figure.Once("Flinch", 0.06f); yield return null; bool struck = w.figure.Busy && w.figure.TargetClip == "Flinch"; yield return Tap(key, 0f); bool early = w.Drawn; yield return Until(() => w.Drawn && !w.figure.Busy, 4f);
                Say(struck && !early && w.Drawn, "(new) " + (key == Key.E ? "the use key" : "the sword key") + " pressed in a flinch draws the sword when it is over: flinching " + struck + ", drawn " + w.Drawn);
            }
            // A newborn cultivator comes out of a long first fight nearly spent; the next one would only drive them off. Stand back
            // at the edge of the ground and let the vitality come back, as a hunter would, before the heavy blow.
            System.Func<float> hp = () => { var v = k.Engine.View?["hunt"]?["hp"]; return v != null ? Hunts.F(v, "part") : 1f; };
            if (hp() < 0.6f) { float low = hp(), began2 = Time.realtimeSinceStartup; yield return Put(near.stand, near.yaw); yield return Until(() => hp() > 0.6f, 240f); said.Add("LOOK vitality " + low.ToString("0.00") + " after the first, " + hp().ToString("0.00") + " after " + (Time.realtimeSinceStartup - began2).ToString("0") + " s standing back"); }
            // The herd is drawn by chance: three rabbits and a wolf leave no second fighter once the wolf is down, and these lines
            // were then skipped without a word. Wait for one to come in its place; failing that, the blow and art go at a rabbit.
            System.Func<Quarry> fighter = () => h.Herd == null ? null : h.Herd.all.Where(q => q.Alive && !q.breed.shy).OrderBy(q => h.Herd.breeds.IndexOf(q.breed)).FirstOrDefault();
            if (h.Herd != null && fighter() == null) yield return Until(() => fighter() != null, 30f);
            var next = fighter() ?? (h.Herd == null ? null : h.Herd.all.FirstOrDefault(q => q.Alive));
            if (next == null) said.Add("FAIL nothing left in the ground for the heavy blow and the art");
            if (next != null)
            {
                if (!w.Drawn) yield return Tap(Key.Q, 1.6f); yield return Up(next, 1.1f, 15f); float had = next.part; if (shots) StartCoroutine(AtHit(next, "hit-burst")); yield return Click(MouseButton.Right); yield return new WaitForSeconds(0.2f); yield return Shows("burst", null, 0.3f, 1f, 0f); yield return new WaitForSeconds(1.4f);
                var wait = k.Engine.View?["hunt"]?["burst"]; Say(wait != null && Hunts.F(wait, "wait") > 0f, "the heavy blow is paid for and waits its time; it left " + next.breed.name + " at " + next.part.ToString("0.00") + " of " + had.ToString("0.00"));
                yield return Up(next, 1.1f, 8f); if (shots) StartCoroutine(AtHit(next, "hit-art")); yield return Tap(Key.Digit1, 1f); var arts = k.Engine.View?["hunt"]?["arts"]; Say(arts != null && arts.Items.Any(a => Hunts.F(a, "wait") > 0f) || !next.Alive, "the art on the first key is cast, and waits"); yield return Shows("art", null, 0.3f, 1f, 0f);
                yield return Fight(next, 120f, presses);
            }

            yield return TwoAtOnce();

            // A step aside: gone by the time the blow comes down.
            // It is taken backwards, the way they do not look: with their back to open ground, as a hunter would have it, and
            // what room there was is said, so a short step can be told from one a bank or a tree cut short.
            float room0 = Room(-w.transform.forward), room = room0; if (room0 < 6f) for (int i = 1; i < 8 && room < 6f; i++) { var back = Quaternion.Euler(0, i * 45f, 0) * -w.transform.forward; float r = Room(back); if (r > room) { room = r; w.transform.rotation = Quaternion.LookRotation(-back); } }
            if (room < 6f) said.Add("LOOK no six clear metres to step aside into: " + room.ToString("0.0") + " m at the most");
            var v0 = w.transform.position; yield return Tap(Key.Space, 0.75f); float moved = Flat(w.transform.position - v0).magnitude; Say(moved > 2.5f && moved < 6f, "a step aside goes " + moved.ToString("0.0") + " m (behind them " + room0.ToString("0.0") + " m were clear" + (room != room0 ? ", so they turned their back to " + room.ToString("0.0") : "") + ")"); Say(!w.frozen && w.steerTo == null, "and they have their own feet again");
            int before = h.Herd != null ? h.Herd.all.Count(q => q.Alive) : 0; yield return Until(() => h.Herd != null && h.Herd.all.Count(q => q.Alive) >= 4, 60f); Say(h.Herd != null && h.Herd.all.Count(q => q.Alive) == 4, "another comes in its place: " + before + " then " + (h.Herd != null ? h.Herd.all.Count(q => q.Alive) : 0));

            // Away from it, and it sleeps.
            yield return Put(gate.at, gate.facing); yield return Until(() => h.Herd == null || h.Herd.ground.id != "lowerTerraces", 10f); Say(h.Herd == null || h.Herd.ground.id != "lowerTerraces", "the ground sleeps when they have gone");

            // The king in its lair, and being driven off by it.
            yield return Put(far.stand, far.yaw); yield return Until(() => h.Herd != null && h.Herd.all.Exists(q => q.breed.king), 20f); // it comes while they are still far off, as for one who walks there
            yield return Put(lair.stand, lair.yaw); yield return Until(() => h.Herd != null && h.Herd.all.Exists(q => q.breed.king), 30f);
            var king = h.Herd != null ? h.Herd.all.Find(q => q.breed.king) : null; Say(king != null, "the king is in its lair"); yield return Shot("king");
            if (king != null)
            {
                Say(king.beast.tall > 1.8f, king.breed.name + " stands " + king.beast.tall.ToString("0.0") + " m high"); int off = h.DrivenOff; yield return Up(king, 1.2f, 10f); float end = Time.realtimeSinceStartup + 180f; bool struck = false;
                // With it on them there is no way out by air: the F key was a free escape from any fight.
                yield return Until(() => h.Threatened || h.DrivenOff > off, 8f); if (h.Threatened) { yield return Tap(Key.F, 0.4f); Say(!w.Flying, "with " + king.breed.name + " on them, the fly key does not lift them out of the fight"); if (w.Flying) w.Fly(); }
                while (h.DrivenOff == off && Time.realtimeSinceStartup < end) { if (king.Alive && king.Edge(w.transform.position) > 1.4f && !k.rig.Holding) yield return Up(king, 1f, 3f); if (!struck && king.mode == Quarry.Mode.Wind) { struck = true; yield return Shot("wind"); } yield return null; }
                Say(h.DrivenOff > off, king.breed.name + " drives them off"); yield return new WaitForSeconds(2.5f); yield return Until(() => !k.rig.Holding, 60f); yield return new WaitForSeconds(1.5f);
                var d = Flat(w.transform.position - gate.at).magnitude; Say(d < 12f, "and they come to where they arrived: " + d.ToString("0.0") + " m from it"); Say(w.enabled && !w.frozen, "on their own feet"); yield return Shot("driven");
            }
            k.Save(); yield return new WaitForSeconds(1f); k.Session.Flush(); Done(file, null);
        }

        // ------------------------------------------------------------ the den: what a fight cannot be got out of
        //
        //   python lairs-check.py [--lairs <land>,...]   the same at the other lands' lairs
        //   python hunts-check.py -den [-shots]     on a save with the Foothills' lair found and a cultivator fit to fight its terror
        //
        // Nothing wakes for one who flies over; the terror walks home; a page opened over its blow does not begin the blow
        // again; the cave behind it lets nobody in while it is on them, and does once it lies dead; a ground high above or
        // far below is a long way round, and sleeps.

        // ------------------------------------------------------------ the warning before a blow: watched through every fight of the den, adding none
        int winds, unshown, backward, wrongReach, wrongTime, unlike; float shortest = 99f, longest;

        /// <summary>Whether each blow of this one was told by its ring: there from the first frame, filling without a step back, as wide as the blow lands, full when it falls, and the wind-up no longer or shorter than the engine's.</summary>
        IEnumerator WatchRings(Quarry q)
        {
            var rings = BlowRings.Here; if (rings == null) yield break; var was = h.Herd.Blow; float full = 0f; bool known = false;
            h.Herd.Blow = (b, near) => { if (b == q && known) { bool inside = h.Herd.InBlow(q, w.transform.position); if (inside != near && !(q.lane && q.way.run > 0f)) unlike++; } was(b, near); };
            while (q.Alive && h.Herd != null)
            {
                if (q.mode != Quarry.Mode.Wind) { yield return null; continue; }
                winds++; known = true; float began = Time.time, last = 0f, part, reach; bool paged = false, shown = false; yield return new WaitForEndOfFrame();
                while (q.Alive && q.mode == Quarry.Mode.Wind && h.Herd != null)
                {
                    paged |= k.Hud.MenuOpen; bool up = rings.Showing(q, out part, out reach); shown |= up;
                    if (up) { if (part < last - 0.02f && !paged) backward++; last = part; if (Mathf.Abs(reach - (q.lane ? q.laneHalf : q.lands)) > 0.01f) wrongReach++; }
                    yield return new WaitForEndOfFrame();
                }
                if (!shown) unshown++; full = Time.time - began; if (paged || q.mode != Quarry.Mode.Recover || h.Herd == null || last < 0.5f) continue; // cut short: no length to hold it to
                shortest = Mathf.Min(shortest, full); longest = Mathf.Max(longest, full); if (Mathf.Abs(full - q.winds) > 0.12f) wrongTime++;
            }
        }

        int blows;

        /// <summary>How far one could go that way on their feet: nothing standing in it, the ground neither rising nor falling away, no deep water.</summary>
        float Room(Vector3 way)
        {
            way.y = 0f; way.Normalize(); var from = w.transform.position; RaycastHit hit; float far = 6f;
            if (Physics.CapsuleCast(from + Vector3.up * 0.45f, from + Vector3.up * 1.5f, 0.28f, way, out hit, 6f, FollowCamera.Solid, QueryTriggerInteraction.Ignore)) far = hit.distance;
            float y = from.y;
            for (float d = 0.5f; d <= far; d += 0.5f)
            {
                var p = from + way * d; if (!Physics.Raycast(new Vector3(p.x, y + 1.5f, p.z), Vector3.down, out hit, 3f, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore) || Mathf.Abs(hit.point.y - y) > 0.3f || hit.normal.y < 0.82f) return d - 0.5f;
                bool hot; if (Waters.Over(hit.point, out hot) > hit.point.y + 0.5f) return d - 0.5f; y = hit.point.y;
            }
            return far;
        }

        // ------------------------------------------------------------ a lair beside a hunting ground
        //
        //   python lairs-check.py --lairs kunlun --only yard            into the yard and out again: the terror, then the ground's own herd, one change each way
        //   python lairs-check.py --lairs kunlun --only yard -slain     the same walk with the terror dead: the ground's herd stays

        IEnumerator Yard(string file, Land land)
        {
            var den = land.sites.Find("terror_" + home); if (den == null) { Done(file, "FAIL the terror's lair has its place"); yield break; }
            var by = land.sites.sites.Where(s => s.kind == "hunt").OrderBy(s => Vector3.Distance(s.at, den.stand)).First(); bool slain = Route.Flag("-slain"); var way = Flat(by.at - den.stand).normalized; int changes = 0, seen = 0; string at = null; bool was = false; bool over = false;
            yield return Put(by.stand, by.yaw); yield return Until(() => h.Herd != null && h.Herd.ground.id == by.id && h.Herd.all.Count > 0, 60f);
            if (h.Herd == null || h.Herd.ground.id != by.id) { Done(file, "FAIL " + by.id + " did not wake with them in it"); yield break; }
            Say(true, by.id + " is awake, " + Vector3.Distance(by.at, den.stand).ToString("0") + " m from the lair"); at = by.id;
            IEnumerator Watch() { while (!over) { var now = h.Herd == null ? null : h.Herd.ground.id; if (now != null) { if (now != at) { changes++; if (was) seen++; at = now; } was = h.Herd.InSight(); } yield return new WaitForEndOfFrame(); } } // after the camera has moved: what the next choice will see
            StartCoroutine(Watch());
            IEnumerator Go(Vector3 to, float near, float seconds) { float end = Time.realtimeSinceStartup + seconds; while (Flat(to - w.transform.position).magnitude > near && Time.realtimeSinceStartup < end) { w.steerTo = to; w.steerRun = true; k.rig.follow.yaw = Yaw(Flat(to - w.transform.position)); yield return null; } w.steerTo = null; w.steerRun = false; }

            // Set down at the foot of the yard, and into it on their feet; what lives on the ground may be in the picture until then.
            yield return Put(den.stand + way * 34f, Yaw(-way)); yield return Go(den.stand, 12f, 30f); float to0 = Flat(w.transform.position - den.stand).magnitude; if (to0 > 24f) { over = true; Done(file, "LOOK they came no nearer than " + to0.ToString("0") + " m to the lair on foot: nothing tried"); yield break; }
            yield return Until(() => h.Herd != null && h.Herd.ground.id == den.id && h.Herd.all.Exists(q => q.breed.id == den.id), slain ? 40f : 90f); bool came = h.Herd != null && h.Herd.ground.id == den.id;
            if (slain) { over = true; Say(!came && changes == 0, "with the terror dead, " + by.id + "'s herd stays all the while in its yard (" + changes + " changes)"); Done(file, null); yield break; }
            Say(came && h.Herd.all.Exists(q => q.breed.id == den.id), "in the yard, " + Flat(w.transform.position - den.stand).magnitude.ToString("0") + " m from its place, the land's own terror comes" + (came ? "" : ": it is still " + at)); yield return Shot("yard");
            if (came) { yield return Go(by.at, 6f, 60f); yield return Until(() => h.Herd != null && h.Herd.ground.id == by.id, 60f); Say(h.Herd != null && h.Herd.ground.id == by.id, "and out again, " + Flat(w.transform.position - den.stand).magnitude.ToString("0") + " m off, " + by.id + " has its herd back"); }
            over = true; Say(changes == 2, "one change each way (" + changes + ")"); Say(seen == 0, "and nothing alive was in the picture at either (" + seen + ")"); Done(file, null);
        }

        IEnumerator Den(string file, Land land, Vector3 gateAt, float gateFacing)
        {
            var den = land.sites.Find("terror_" + home); if (den == null) { Done(file, "FAIL the terror's lair has its place"); yield break; }
            var fwd = Quaternion.Euler(0, den.yaw, 0) * Vector3.forward; var out_ = Flat(gateAt - den.stand).normalized; System.Func<float> now = () => Time.realtimeSinceStartup;

            // Nothing wakes for somebody passing overhead.
            bool quiet = false; float from = 0f;
            for (int i = 0; i < 6 && !quiet; i++)
            {
                var way = Quaternion.Euler(0, i * 60f, 0) * out_; yield return Put(den.stand + way * 280f, Yaw(-way));
                from = Flat(w.transform.position - den.stand).magnitude; if (from < 230f || from > 330f) continue; // no ground to stand on out that way
                yield return new WaitForSeconds(3f); quiet = h.Herd == null;
            }
            if (!quiet) said.Add("LOOK nowhere quiet some 280 m from the den to take off from");
            else
            {
                float ground = w.transform.position.y; w.Fly(); InputSystem.QueueStateEvent(Keyboard.current, new KeyboardState(Key.Space)); yield return new WaitForSeconds(6f); InputSystem.QueueStateEvent(Keyboard.current, new KeyboardState());
                bool flew = w.Flying, woke = false; float rose = w.transform.position.y - ground, nearest = 999f, end = now() + 70f;
                while (now() < end && w.Flying)
                {
                    float d = Flat(w.transform.position - den.at).magnitude; nearest = Mathf.Min(nearest, d); woke |= h.Herd != null; if (d < 5f) break;
                    w.steerTo = den.at; w.steerRun = true; k.rig.follow.yaw = Yaw(Flat(den.at - w.transform.position)); yield return null;
                }
                w.steerTo = null; w.steerRun = false; float over = w.transform.position.y - den.at.y; yield return new WaitForSeconds(2.5f); woke |= h.Herd != null; yield return Shot("over-den");
                if (!flew || nearest > 12f && !woke) said.Add("LOOK could not fly to the den: took off " + flew + ", rose " + rose.ToString("0") + " m, came within " + nearest.ToString("0") + " m of it");
                else Say(!woke && w.Flying, "flown from " + from.ToString("0") + " m off to " + nearest.ToString("0") + " m from the den, " + over.ToString("0") + " m over it: " + (woke ? "its ground woke" : "nothing wakes for one who passes overhead"));
            }

            // On their feet at the lair, it wakes; and its terror, never seen to appear, walks home.
            foreach (var off in new[] { -fwd, fwd, Quaternion.Euler(0, 90f, 0) * fwd, Quaternion.Euler(0, -90f, 0) * fwd })
            { yield return Put(den.stand + off * 14f, Yaw(-off)); float d = Flat(w.transform.position - den.stand).magnitude; if (d > 8f && d < 19.5f) break; }
            // Looked at for 25 s, then with their back to it: read in the very frame it comes, before the picture moves on. -noroad: as if it had no way in, so that this can be tried at any lair.
            Quarry terror = null; float till = now() + 60f, turn = now() + 25f; bool turned = false, placed = false; string shown = null;
            while (terror == null && now() < till)
            {
                if (!turned && now() > turn) { turned = true; k.rig.follow.yaw += 180f; }
                if (h.Herd != null) terror = h.Herd.all.Find(q => q.breed.king && q.breed.id == den.id); if (terror != null) { placed = terror.mode != Quarry.Mode.Home; shown = InPicture(terror.beast); break; } yield return null;
            }
            if (placed) Say(shown == null, "(new) " + terror.breed.name + " is at its place, " + Flat(terror.At - w.transform.position).magnitude.ToString("0") + " m from them, and when it came " + (shown == null ? "nothing of it or its shadow was in the picture" : shown + " was in the picture"));
            if (terror != null && Route.Flag("-noroad")) { if (!placed) Say(false, "(new) with no way in, it came on its feet all the same"); else if (turned) Say(true, "(new) with no way in, it came once their back was to its place"); else said.Add("LOOK with no way in, it came before they turned their back: something hides its place from where they stood"); }
            Say(h.Herd != null, "on their feet " + Flat(w.transform.position - den.stand).magnitude.ToString("0") + " m from the lair, it wakes");
            if (terror == null) { Done(file, "FAIL no terror came to the lair in 60 s" + (h.Refused.Length > 0 ? ": " + h.Refused : "") + (h.Herd != null ? "; " + h.Herd.Sought : "")); yield break; }
            var was = h.Herd.Blow; h.Herd.Blow = (q, near) => { blows++; was(q, near); }; StartCoroutine(WatchRings(terror));
            {
                bool home = terror.mode == Quarry.Mode.Home; float first = Flat(terror.At - den.stand).magnitude, you = Flat(terror.At - w.transform.position).magnitude, jump = 0f, walked = 0f, next = 0f, t0 = now(); var last = terror.At; int n = 0;
                while (terror.Alive && terror.mode == Quarry.Mode.Home && now() - t0 < 70f)
                {
                    float step = Flat(terror.At - last).magnitude; jump = Mathf.Max(jump, step); walked += step; last = terror.At; k.rig.follow.yaw = Yaw(Flat(terror.At - w.transform.position));
                    if (shots && now() - t0 >= next && n < 7) { next += 2.5f; ScreenCapture.CaptureScreenshot(Path.Combine(dir, "hunts-walk-home-" + n++ + ".png")); }
                    yield return null;
                }
                float left = Flat(terror.At - den.stand).magnitude; yield return Shot("walk-home-end");
                if (!home) said.Add("LOOK " + terror.breed.name + " was at its place already, " + first.ToString("0") + " m from the lair: there was no walk home to see");
                else Say(terror.Alive && terror.mode != Quarry.Mode.Home && jump < 1f && walked > 8f && left < 12f, terror.breed.name + " walks home: first " + first.ToString("0") + " m from its place and " + you.ToString("0") + " m from them, " + walked.ToString("0") + " m on its feet in " + (now() - t0).ToString("0") + " s (longest step in a frame " + jump.ToString("0.00") + " m), and stands " + left.ToString("0") + " m from its place");
            }

            // A page opened over its blow: the blow waits, drawn back, and comes down when the page shuts. It is not begun again.
            int off0 = h.DrivenOff; bool tried = false; float endC = now() + 90f;
            while (!tried && terror.Alive && h.DrivenOff == off0 && now() < endC)
            {
                if (terror.mode != Quarry.Mode.Wind) { w.steerTo = terror.Edge(w.transform.position) > 1.3f ? terror.At : (Vector3?)null; yield return null; continue; }
                w.steerTo = null; pages.own = true; InputSystem.QueueStateEvent(Keyboard.current, new KeyboardState(Key.Tab)); yield return Until(() => k.Hud.MenuOpen || terror.mode != Quarry.Mode.Wind, 0.5f); InputSystem.QueueStateEvent(Keyboard.current, new KeyboardState());
                if (!k.Hud.MenuOpen || terror.mode != Quarry.Mode.Wind) { yield return new WaitForSeconds(0.3f); k.Hud.CloseAll(); pages.own = false; continue; } // the blow came first: the next one, then
                tried = true; int had = blows; yield return Shot("page-over-blow"); yield return new WaitForSeconds(3f);
                bool waits = terror.mode == Quarry.Mode.Wind && blows == had; float kept = terror.timer + (terror.lane && terror.way.run > 0f ? terror.laneLong / terror.way.run : 0f); k.Hud.CloseAll(); pages.own = false; float shut = now(); yield return Until(() => blows > had || !terror.Alive, 3f); float took = now() - shut;
                Say(waits && blows > had && took < kept + 0.25f, "a page held open 3.5 s over " + terror.breed.name + "'s blow: " + (waits ? "it waits, drawn back" : "it did not wait (" + terror.mode + ", " + (blows - had) + " blows fell)") + ", and comes down " + took.ToString("0.00") + " s after the page shuts, with " + kept.ToString("0.00") + " s of it left (drawn back anew, as it once was, it would take " + (0.4f + h.Herd.rules.windup).ToString("0.00") + " s and more)");
            }
            w.steerTo = null; if (!tried) said.Add("LOOK no blow of the terror's was caught under a page (" + (h.DrivenOff > off0 ? "driven off first" : terror.Alive ? "it never drew back" : "it fell") + ")");

            // The cave behind it: no way out of the fight.
            Underground u = null; foreach (var o in Underground.All) if (u == null || Flat(o.transform.position - den.at).sqrMagnitude < Flat(u.transform.position - den.at).sqrMagnitude) u = o;
            if (u != null && Flat(u.transform.position - den.at).magnitude > 60f) u = null;
            if (u == null) said.Add("LOOK no cave mouth within 60 m of the lair");
            else
            {
                // The noon tomb is shut at ten: at noon it is the terror that keeps them out, and nothing else.
                if (u.room.EndsWith("cavernNoonTomb")) k.clock.hour = 12f;
                yield return Until(() => u.Loaded, 10f); float inside = 0f, endD = now() + 25f; bool went = false, pinned = false; var mouth = u.transform.TransformPoint(new Vector3(0, 0, -9f)); int fell0 = h.Felled; string state = "";
                // It must be on them first: walked up to until it comes for them.
                float endA = now() + 30f; while (now() < endA && !h.Threatened && h.DrivenOff == off0 && terror.Alive) { w.steerTo = terror.Edge(w.transform.position) > 1.3f ? terror.At : (Vector3?)null; yield return null; }
                while (now() < endD && h.DrivenOff == off0 && terror.Alive && inside < 1.5f && !went)
                {
                    w.steerTo = mouth; w.steerRun = true; if (Underground.Now != null) { went = true; break; }
                    pinned = h.Threatened; state = terror.mode + ", " + terror.Edge(w.transform.position).ToString("0") + " m off";
                    if (u.Loaded && pinned && u.entry.Contains(u.transform.InverseTransformPoint(w.transform.position + Vector3.up * 0.5f))) inside += Time.deltaTime;
                    yield return null;
                }
                w.steerTo = null; w.steerRun = false; yield return Shot("cave-refused"); bool down = went || Underground.Now != null;
                if (down && pinned) Say(false, "with " + terror.breed.name + " on them the cave took them in");
                else if (down) said.Add("LOOK they walked into the cave with nothing on them (the terror: " + state + "): the refusal was not tried");
                else if (inside < 0.5f) said.Add("LOOK could not stand in the cave's mouth with the terror on them (" + inside.ToString("0.0") + " s there; " + (h.DrivenOff > off0 ? "driven off" : !terror.Alive ? "it fell" : "not reached") + ")");
                else Say(true, "with " + terror.breed.name + " on them, " + inside.ToString("0.0") + " s in the mouth of " + u.title + " and it does not take them in");

                // And with it dead, the same mouth does.
                if (!down && h.DrivenOff == off0 && terror.Alive) { if (!w.Drawn) yield return Tap(Key.Q, 1.6f); var presses = new int[1]; float began = now(); yield return Fight(terror, 300f, presses); said.Add("LOOK the fight: " + presses[0] + " strikes in " + (now() - began).ToString("0") + " s, " + (terror.Alive ? "it still stands at " + terror.part.ToString("0.00") : "it fell: " + h.LastGot)); }
                if (!down && h.Felled > fell0 && h.DrivenOff == off0)
                {
                    yield return new WaitForSeconds(2f); if (w.Drawn) yield return Tap(Key.Q, 1.2f); w.steerTo = u.transform.TransformPoint(new Vector3(0, 0, 14f)); yield return new WaitForSeconds(8f); w.steerTo = mouth; yield return Until(() => Underground.Now == u, 30f); w.steerTo = null; yield return new WaitForSeconds(1.5f);
                    Say(Underground.Now == u, "with it dead, the same mouth takes them in"); yield return Shot("cave-after");
                }
                else said.Add("LOOK the terror was not brought down (" + (down ? "they were below" : h.DrivenOff > off0 ? "they were driven off" : "it stands at " + terror.part.ToString("0.00")) + "): the mouth was not tried without it");
            }

            // Every blow of all that was told by a ring.
            if (BlowRings.Here == null) Say(false, "blows are told by a ring on the ground"); else if (winds == 0) said.Add("LOOK the terror never drew back for a blow: the rings were not seen");
            else Say(unshown + backward + wrongReach + wrongTime + unlike == 0, winds + " blows drawn back for, each told by a ring that fills to the blow's own reach" + (longest > 0f ? ", in " + shortest.ToString("0.00") + " to " + longest.ToString("0.00") + " s" : "") + " (not shown " + unshown + ", filled backwards " + backward + ", wrong reach " + wrongReach + ", wrong length " + wrongTime + ", blow and ring disagreed " + unlike + ")");

            // Height is distance: a place near on the map but far above or below the lair wakes nothing.
            foreach (var off in new[] { -fwd, fwd, Quaternion.Euler(0, 90f, 0) * fwd, Quaternion.Euler(0, -90f, 0) * fwd })
            { yield return Put(den.stand + off * 30f, Yaw(-off)); float d = Flat(w.transform.position - den.stand).magnitude; if (d > 12f && d < 45f) break; }
            yield return new WaitForSeconds(2f);
            System.Func<Vector3, float> far = p => { float m = 9999f; foreach (var s in land.sites.sites) if (s.kind == "hunt" || s.kind == "lair") m = Mathf.Min(m, Hunts.Far(s, s.kind == "lair" ? null : land.sites.Find(s.id + "King"), p)); return m; };
            Vector3 high = Vector3.zero, level = Vector3.zero; float best = 0f, flatHigh = 0f; bool hasLevel = false; int looked = 0;
            for (float r = 40f; r <= 150f; r += 10f)
                for (float a = 0f; a < 360f; a += 10f)
                {
                    var p = den.at + Quaternion.Euler(0, a, 0) * Vector3.forward * r; RaycastHit hit;
                    if (!Physics.Raycast(p + Vector3.up * 300f, Vector3.down, out hit, 600f, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore) || !(hit.collider is TerrainCollider) || hit.normal.y < 0.9f) continue;
                    bool hot; if (Waters.Over(hit.point, out hot) > hit.point.y - 0.2f) continue; looked++;
                    float f = far(hit.point);
                    if (f > 185f && f - r > best) { best = f - r; high = hit.point; flatHigh = r; }
                    else if (!hasLevel && r >= 100f && f < 150f && Mathf.Abs(hit.point.y - den.at.y) < 10f) { hasLevel = true; level = hit.point; }
                }
            if (best <= 0f) said.Add("LOOK of " + looked + " places looked at within 150 m of the lair, none lies high or low enough to be a long way round");
            else
            {
                yield return Put(gateAt, gateFacing); yield return Until(() => h.Herd == null, 15f);
                yield return Put(high, Yaw(den.at - high)); yield return new WaitForSeconds(5f); var at = w.transform.position;
                if (Flat(at - high).magnitude > 6f || Mathf.Abs(at.y - high.y) > 3f || far(at) < 180f) said.Add("LOOK could not stand at the high place found (" + high.ToString("0") + "; stood at " + at.ToString("0") + ")");
                else Say(h.Herd == null, Flat(at - den.at).magnitude.ToString("0") + " m from the lair across the flat, and " + Mathf.Abs(at.y - den.at.y).ToString("0") + " m " + (at.y > den.at.y ? "above" : "below") + " it (" + far(at).ToString("0") + " m as the way round is counted): " + (h.Herd == null ? "nothing wakes" : h.Herd.ground.id + " woke"));
                yield return Shot("high");
                if (hasLevel)
                {
                    yield return Put(gateAt, gateFacing); yield return Until(() => h.Herd == null, 15f); yield return Put(level, Yaw(den.at - level)); yield return Until(() => h.Herd != null, 8f); at = w.transform.position;
                    if (Flat(at - level).magnitude > 6f) said.Add("LOOK could not stand at the level place found"); else Say(h.Herd != null, Flat(at - den.at).magnitude.ToString("0") + " m from the lair on its own level (" + Mathf.Abs(at.y - den.at.y).ToString("0") + " m of height): it wakes");
                }
                else said.Add("LOOK no level ground 100 m and more from the lair to set beside it");
            }
            yield return Put(gateAt, gateFacing); k.Save(); yield return new WaitForSeconds(1f); k.Session.Flush(); Done(file, null);
        }

        // ------------------------------------------------------------ somewhere a beast cannot get to
        //
        //   python hunts-check.py -den -perch [-shots]     the same save as -den: a hunter of the Lower Terraces first, then the terror
        //
        // Walked round, or with a wall between them that it can go round, it does not give up. On a block it cannot climb it
        // gives up after three seconds, is whole again, keeps off, and takes no lasting harm from there; and once they are
        // down on its own ground it hunts them as before.

        IEnumerator Perch(string file, Land land, Sites.Site near)
        {
            if (near != null) yield return Put(near.stand, near.yaw); System.Func<Quarry> hunter = () => h.Herd == null ? null : h.Herd.all.Where(q => q.Alive && !q.breed.shy && !q.breed.king).OrderBy(q => Flat(q.At - w.transform.position).sqrMagnitude).FirstOrDefault();
            if (near != null) yield return Until(() => hunter() != null, 60f); var one = near != null ? hunter() : null; if (near == null) said.Add("LOOK only the terror here: the hunter on a block is the Foothills' own check"); else if (one == null) said.Add("LOOK no hunter came to the Lower Terraces in a minute"); else yield return Perched(one);
            var den = land.sites.Find("terror_" + home); if (den == null) { Done(file, "FAIL the terror's lair has its place"); yield break; }
            yield return Put(den.stand - Quaternion.Euler(0, den.yaw, 0) * Vector3.forward * 14f, den.yaw); System.Func<Quarry> terror = () => h.Herd == null ? null : h.Herd.all.Find(q => q.breed.king && q.breed.id == den.id && q.mode != Quarry.Mode.Home);
            yield return Await(k, () => terror() != null, 90f); one = terror(); if (one == null) said.Add("LOOK no terror stood at its lair in a minute and a half" + (h.Refused.Length > 0 ? ": " + h.Refused : "")); else yield return Perched(one);
            Done(file, null);
        }

        /// <summary>The height of the ground itself there, whatever stands on it.</summary>
        static float Earth(Vector3 p) { float y = p.y; foreach (var g in Physics.RaycastAll(p + Vector3.up * 30f, Vector3.down, 60f, FollowCamera.Solid, QueryTriggerInteraction.Ignore)) if (g.collider is TerrainCollider) y = g.point.y; return y; }

        static GameObject Block(string name, Vector3 middle, float yaw, Vector3 size)
        {
            var go = new GameObject(name); go.transform.SetPositionAndRotation(middle, Quaternion.Euler(0, yaw, 0)); go.AddComponent<BoxCollider>().size = size; return go;
        }

        /// <summary>A block before it that it cannot climb, with the ground all round: its middle, and how high the ground under it comes. Null where that is too steep.</summary>
        static GameObject Perch(Vector3 at, Vector3 to, float arm, float wide, out Vector3 middle, out float high)
        {
            middle = at + to * (arm + 1f + wide * 0.5f); high = -9999f; float low = 9999f;
            for (int i = 0; i < 9; i++) { float y = Earth(middle + Quaternion.Euler(0, Yaw(to), 0) * new Vector3((i % 3 - 1) * wide * 0.5f, 0, (i / 3 - 1) * wide * 0.5f)); high = Mathf.Max(high, y); low = Mathf.Min(low, y); }
            if (high - low > 3f) return null;
            middle.y = (high + 1.6f + low - 1f) * 0.5f; var block = Block("A perch", middle, Yaw(to), new Vector3(wide, high + 1.6f - (low - 1f), wide)); Physics.SyncTransforms(); return block;
        }

        /// <summary>Whether a beast could walk round a wall 5 m wide that way, by the check's own look and not by the beast's word: on one side at least, dry, even ground with nothing on it, past the wall's end and on to them. Which side, or null.</summary>
        static string Open(Quarry q, Vector3 to, float arm)
        {
            var b = q.beast; float body = Mathf.Max(0.6f, b.half); var goal = q.At + to * (arm + 9f);
            foreach (var side in new[] { 90f, -90f })
            {
                var end = q.At + to * (arm + 4f) + Quaternion.Euler(0, side, 0) * to * (2.5f + body + 1.2f); bool good = true; float y = Earth(q.At);
                foreach (var leg in new[] { new[] { q.At, end }, new[] { end, goal } })
                {
                    int n = Mathf.CeilToInt(Flat(leg[1] - leg[0]).magnitude);
                    for (int i = 0; i <= n && good; i++)
                    {
                        var p = Vector3.Lerp(leg[0], leg[1], i / (float)n); p.y = y; float was = y; p.y = y = Earth(p); bool hot; float deep = Waters.Over(p, out hot) - y;
                        good = (i == 0 || Mathf.Abs(y - was) < 0.8f) && deep < 0.2f && !(hot && deep > -0.1f); // beasts keep off molten rock just under its crust too
                        if (good && (i > 0 || leg[0] != q.At)) foreach (var c in Physics.OverlapSphere(p + Vector3.up * (body + 0.5f), body, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore)) if (!(c is TerrainCollider) && !(c is CharacterController) && !c.transform.IsChildOf(b.transform)) good = false;
                    }
                }
                if (good) return side > 0f ? "right" : "left";
            }
            return null;
        }

        IEnumerator Perched(Quarry q)
        {
            string who = q.breed.name; int off = h.DrivenOff; System.Func<float> now = () => Time.time; System.Func<bool> lost = () => h.DrivenOff > off || !q.Alive || h.Herd == null;
            // It is only there while its ground is awake. Should that go to sleep in the middle, what was being tried is said, it fails, and no more is asked of a beast that is gone.
            var place = h.Herd.ground; System.Func<string, bool> asleep = when => { if (h.DrivenOff > off || h.Herd != null && h.Herd.all.Contains(q)) return false; said.Add("FAIL " + who + "'s ground went to sleep " + when + ", with them " + Flat(w.transform.position - place.stand).magnitude.ToString("0") + " m from it, at " + w.transform.position.ToString("0") + (h.Herd != null ? " (it is awake again)" : "") + ": the rest was not tried"); return true; };
            System.Func<string, bool> over = when => { if (h.DrivenOff <= off) return asleep(when); said.Add("LOOK " + who + " drove them off " + when + ": the rest was not tried"); return true; };
            float arm = q.beast.half + Mathf.Max(0f, q.beast.deep * 0.5f - q.beast.half); // from its middle to its nose
            yield return Up(q, 5f, 20f); yield return Until(() => q.Fights || lost(), 8f); if (asleep("as they walked up to it")) yield break; if (!q.Fights) { said.Add("LOOK " + who + " did not come for them (" + q.mode + "): nothing tried with it"); yield break; }

            // Round it, out of its blow's reach.
            bool gave = false; float most = 0f, end = now() + 7f;
            while (now() < end && !lost()) { var d = Flat(w.transform.position - q.At).normalized; w.steerTo = q.At + Quaternion.Euler(0, 40f, 0) * d * (arm + 4f); w.steerRun = true; gave |= q.mode == Quarry.Mode.Home; most = Mathf.Max(most, q.Baffled); yield return null; }
            w.steerTo = null; w.steerRun = false;
            if (h.DrivenOff > off) { said.Add("LOOK " + who + " drove them off as they went round it: the rest was not tried"); yield break; } if (asleep("as they went round it")) yield break;
            Say(!gave, who + " does not give up on somebody who walks round it for 7 s (at the most " + most.ToString("0.0") + " s without a way)");

            // A wall between, which it can go round.
            yield return Until(() => q.mode == Quarry.Mode.Chase || lost(), 6f); if (over("before the wall was set")) yield break; var to = Flat(w.transform.position - q.At).normalized; string open = null; var first = to;
            for (int i = 0; i < 12 && open == null; i++) { to = Quaternion.Euler(0, i * 30f, 0) * first; open = Open(q, to, arm); } if (open == null) to = first; // where it can get by, if there is such a side at all
            var from = q.At; var stand = from + to * (arm + 9f); stand.y = Earth(stand);
            w.Teleport(stand + Vector3.up * 0.3f, Yaw(-to)); var mid = from + to * (arm + 4f); mid.y = Earth(mid); var wall = Block("A wall between", mid, Yaw(to), new Vector3(5f, 5f, 0.5f));
            float t0 = now(); yield return Until(() => q.mode == Quarry.Mode.Wind || q.mode == Quarry.Mode.Home || lost(), 15f); bool came = q.mode == Quarry.Mode.Wind, let = q.mode == Quarry.Mode.Home && q.LetsBe, sound = q.part >= 1f; float behind = now() - t0; yield return Shot("wall-" + q.breed.id); Destroy(wall);
            if (h.DrivenOff > off) { said.Add("LOOK " + who + " drove them off at the wall: the rest was not tried"); yield break; } if (asleep("while the wall stood")) yield break;
            if (came) Say(true, who + " goes round a wall 5 m wide to them, in " + behind.ToString("0.0") + " s");
            else if (let)
            {
                // Giving up where the check itself found a way round is a fault. Where there is none (a bank, water) the rule is that it gives up after three seconds, goes home whole and lets them be. With the wall gone it has to come again.
                if (open != null) Say(false, who + " gave up behind a wall 5 m wide after " + behind.ToString("0.0") + " s, and past its " + open + " end, as the beast looks at them (" + Yaw(to).ToString("0") + " degrees), it is open: dry, even ground with nothing on it. Look in the picture for something between the beast and that end first"); else said.Add("LOOK " + who + " found no way round a wall 5 m wide, and the check found none either, whichever way the wall was set");
                if (open == null) Say(behind >= 2.9f && sound, "so it gives up after " + behind.ToString("0.0") + " s, as on anybody it cannot get to, and is " + (sound ? "whole again" : "not whole: " + q.part.ToString("0.00")));
                yield return Up(q, 4f, 20f); yield return Until(() => q.Fights || lost(), 10f); if (over("as they went to it with the wall gone")) yield break;
                Say(q.Fights, "with the wall gone and them before it, it hunts them again (" + q.mode + ")"); if (!q.Fights) yield break;
            }
            else said.Add((q.mode == Quarry.Mode.Home ? "FAIL " : "LOOK ") + who + " did not get round a wall 5 m wide in " + behind.ToString("0.0") + " s: " + q.mode);

            // Up on a block it cannot climb, with the ground all round it.
            float Wide = Mathf.Max(8f, 2f * (arm + 1.3f)); Vector3 middle; float high; // so wide that a dragon's neck or flank does not hang over them
            if (Wide > 8f)
            {
                // First the block every other one gets: so long a beast may reach them on it. Then its blow has to land; going round for ever without one would be the free perch.
                yield return Until(() => q.mode == Quarry.Mode.Chase || lost(), 6f); if (over("before the block of 8 m was set")) yield break; to = Flat(w.transform.position - q.At).normalized; var small = Perch(q.At, to, arm, 8f, out middle, out high);
                if (small == null) said.Add("LOOK the ground by " + who + " is too steep for a block of 8 m: only the wide one is tried");
                else
                {
                    int struck = 0; float from8 = now(); var was = h.Herd.Blow; h.Herd.Blow = (o, near) => { if (o == q && near && now() - from8 > 1.5f) struck++; was(o, near); }; // not one begun before they stood up there
                    w.Teleport(new Vector3(middle.x, high + 1.7f, middle.z), Yaw(-to)); yield return Until(() => struck > 0 || q.mode == Quarry.Mode.Home && q.LetsBe || lost(), 15f); bool gives = q.mode == Quarry.Mode.Home && q.LetsBe; float in8 = now() - from8;
                    if (h.Herd != null) h.Herd.Blow = was; bool off8 = h.DrivenOff > off; if (asleep("with them on the block of 8 m")) yield break;
                    Say(struck > 0 || gives || off8, "(new) " + who + ", with them on a block of 8 m that so long a beast reaches over, " + (struck > 0 || off8 ? "strikes them there after " : gives ? "gives up after " : "neither strikes nor gives up in ") + in8.ToString("0.0") + " s"); Destroy(small);
                    if (off8) { said.Add("LOOK they were driven off there: the wide block was not tried"); yield break; } if (lost()) yield break;
                    yield return null; var down = middle - to * 5f; down.y = Earth(down); w.Teleport(down + Vector3.up * 0.3f, Yaw(-to)); yield return new WaitForSeconds(1f); yield return Up(q, 4f, 20f); yield return Until(() => q.Fights || lost(), 10f);
                }
            }
            yield return Until(() => q.mode == Quarry.Mode.Chase || lost(), 6f); if (over("before the block was set")) yield break; to = Flat(w.transform.position - q.At).normalized; var block = Perch(q.At, to, arm, Wide, out middle, out high);
            if (block == null) { said.Add("LOOK the ground by " + who + " is too steep to set a block on: the perch was not tried"); yield break; }
            w.Teleport(new Vector3(middle.x, high + 1.7f, middle.z), Yaw(-to)); t0 = now(); yield return Until(() => q.mode == Quarry.Mode.Home || lost(), 15f); float took = now() - t0; var did = q.mode; bool lets = q.LetsBe; yield return Shows("perch-" + q.breed.id, null, 0.4f, 1f, 0f); // read before the picture: a terror by its own lair is home, and roams, within it
            if (asleep("with them on the block")) yield break;
            Say(did == Quarry.Mode.Home && lets && took >= 2.9f && took < 9f, who + ", with them on a block it cannot climb, " + (did == Quarry.Mode.Home ? "gives up after " + took.ToString("0.0") + " s" : "is still at it after " + took.ToString("0.0") + " s (" + did + ")"));
            Say(q.part >= 1f, "and is whole again: " + q.part.ToString("0.00"));
            bool back = false; end = now() + 6f; while (now() < end && !lost()) { back |= q.Fights; yield return null; } if (over("while they stayed up there")) yield break; Say(!back, "it lets them be while they stay up there");
            q.part = 0.4f; h.Herd.Wounded(q, 0f); Say(q.part >= 1f && !q.Fights, "and a wound from up there does not last: " + q.part.ToString("0.00") + " left of it, " + q.mode);

            // Down again: everything is as it was.
            Destroy(block); yield return null; var foot = middle - to * (Wide * 0.5f + 1f); foot.y = Earth(foot); w.Teleport(foot + Vector3.up * 0.3f, Yaw(-to)); yield return new WaitForSeconds(1f); yield return Up(q, 4f, 20f); yield return Until(() => q.Fights || lost(), 10f);
            if (asleep("as they came down again")) yield break;
            Say(q.Fights || h.DrivenOff > off, "down on its own ground, it hunts them again (" + q.mode + ")");
            if (q.Fights && !lost()) yield return Struck(q, who, arm, Wide, lost, over);
        }

        /// <summary>They strike it from wherever they are, more than twice a second, until it goes home or the time is up. A wound each time, and never the last one.</summary>
        IEnumerator Strikes(Quarry q, float seconds, System.Func<bool> lost)
        {
            float end = Time.time + seconds, next = 0f;
            while (Time.time < end && !lost() && q.mode != Quarry.Mode.Home) { if (Time.time >= next) { next = Time.time + 0.4f; q.part = Mathf.Max(0.3f, q.part - 0.02f); h.Herd.Wounded(q, 0f); } yield return null; }
        }

        /// <summary>
        /// Hits and giving up (Herd.Wounded). One that can come never goes home for being hit, nor one that is kept off for a moment;
        /// one that is hit from where it cannot come goes home whole, and stays whole on its way. The old way last, or the check would prove nothing.
        /// </summary>
        IEnumerator Struck(Quarry q, string who, float arm, float wide, System.Func<bool> lost, System.Func<string, bool> over)
        {
            bool gave = false; float end = Time.time + 6f, next = 0f;
            while (Time.time < end && !lost())
            {
                var d = Flat(w.transform.position - q.At).normalized; w.steerTo = q.At + Quaternion.Euler(0, 40f, 0) * d * (arm + 6f); w.steerRun = true; gave |= q.mode == Quarry.Mode.Home;
                if (Time.time >= next) { next = Time.time + 0.4f; q.part = Mathf.Max(0.3f, q.part - 0.02f); h.Herd.Wounded(q, 0f); } yield return null;
            }
            w.steerTo = null; w.steerRun = false; if (over("as they struck it on open ground")) yield break;
            Say(!gave, "(hits) " + who + ", struck for 6 s by somebody it can come to, does not go home");
            for (int old = 0; old < 2; old++)
            {
                yield return Until(() => q.mode == Quarry.Mode.Chase || lost(), 8f); if (over("before the block for the hits was set")) yield break;
                Vector3 middle; float high; var to = Flat(w.transform.position - q.At).normalized; var block = Perch(q.At, to, arm, wide, out middle, out high); if (block == null) { said.Add("LOOK (hits) the ground by " + who + " is too steep to set a block on: hits from above were not tried"); yield break; }
                var top = new Vector3(middle.x, high + 1.7f, middle.z); var foot = middle - to * (wide * 0.5f + 1f); foot.y = Earth(foot);
                if (old == 0)
                {
                    w.Teleport(top, Yaw(-to)); yield return Strikes(q, 1.8f, lost); bool stayed = q.mode != Quarry.Mode.Home; w.Teleport(foot + Vector3.up * 0.3f, Yaw(-to)); yield return Until(() => q.mode == Quarry.Mode.Home || lost(), 1.5f); if (over("as they came down after a moment")) { Destroy(block); yield break; }
                    Say(stayed && q.mode != Quarry.Mode.Home, "(hits) kept off for 1.8 s and struck meanwhile, it does not go home (" + q.mode + ")"); yield return Until(() => q.mode == Quarry.Mode.Chase || lost(), 8f);
                }
                Herd.HitsRenew = old == 1; w.Teleport(top, Yaw(-to)); float t0 = Time.time; yield return Strikes(q, old == 0 ? 12f : 6f, lost); float took = Time.time - t0; Herd.HitsRenew = false; if (over("as they struck it from the block")) { Destroy(block); yield break; }
                if (old == 1) { Say(q.mode != Quarry.Mode.Home, "(hits) the old way it is still there to be cut down after " + took.ToString("0.0") + " s of it (" + q.mode + "): the check can tell the two apart"); Destroy(block); yield break; }
                Say(q.mode == Quarry.Mode.Home && took >= 2.4f && took < 9f, "(hits) struck all the while from where it cannot come, it " + (q.mode == Quarry.Mode.Home ? "goes home after " + took.ToString("0.0") + " s" : "is still at it after " + took.ToString("0.0") + " s (" + q.mode + ")"));
                Say(q.part >= 1f, "(hits) and all its wounds close: " + q.part.ToString("0.00") + " of it"); bool whole = true; for (int i = 0; i < 4 && !lost(); i++) { q.part = 0.5f; h.Herd.Wounded(q, 0f); whole &= q.part >= 1f && !q.Fights; yield return new WaitForSeconds(0.4f); }
                if (over("as they struck it on its way home")) { Destroy(block); yield break; } Say(whole, "(hits) struck from up there on its way home, it is whole again after every blow");
                Destroy(block); yield return null; w.Teleport(foot + Vector3.up * 0.3f, Yaw(-to)); yield return new WaitForSeconds(1f); yield return Up(q, 4f, 20f); yield return Until(() => q.Fights || lost(), 10f); if (over("as they came down for the old way")) yield break;
                if (!q.Fights) { Say(false, "(hits) down again, it hunts them (" + q.mode + ")"); yield break; }
            }
        }

        // ------------------------------------------------------------ what a blow feels like
        //
        //   python hunts-check.py -den -feel [-shots]     the same save as -den: a cultivator fit to fight, on the Lower Terraces
        //
        // Every kind without bones draws back and strikes in its own way, before the lens: its feet stay where they are, its tail
        // out of the ground, its lunge inside its blow's reach. Then a fight with nothing felt and one with all of it: blows
        // meet as far apart in both, or it has changed how hard a fight is. And people and beasts by night.

        IEnumerator Feel(string file, Sites.Site near, Sites.Site den, Vector3 gate, float gateYaw)
        {
            yield return Put(near.stand, near.yaw); yield return Until(() => h.Herd != null && h.Herd.all.Count > 0, 40f); if (h.Herd == null) { Done(file, "FAIL the ground is asleep"); yield break; }
            float lands = h.Herd.Lands, windup = h.Herd.rules.windup;
            // The bodies are looked at where nothing hunts, and nothing else walks into the pictures.
            yield return Put(gate, gateYaw); yield return Until(() => h.Herd == null, 20f); Say(h.Herd == null, "nothing hunts them while the bodies are looked at"); yield return Kinds(lands, windup);
            // Against the terror, which stands over two hundred blows: the terraces' beasts fall to this cultivator in one or two, and too few followed on each other to judge by.
            if (den == null) { Done(file, "FAIL the terror's lair has its place"); yield break; }
            yield return Put(den.stand + Quaternion.Euler(0, den.yaw, 0) * Vector3.back * 14f, den.yaw); yield return Await(k, () => h.Herd != null && h.Herd.all.Any(q => q.breed.king && q.breed.id == den.id && q.Alive && q.mode != Quarry.Mode.Home), 60f);
            if (h.Herd == null || !h.Herd.all.Any(q => q.breed.king && q.breed.id == den.id)) { Done(file, "FAIL the terror did not come"); yield break; }

            var bare = new List<float>(); var felt = new List<float>(); float stood = 0f, stop = 0f, push = 0f; int bites = h.Bites;
            h.plain = true; yield return Cuts_(bare, (s, p) => stood = Mathf.Max(stood, s)); h.plain = false; Say(h.Bites == bites && stood <= 0f, "with nothing felt, nothing is felt, and no blow stands still: " + (h.Bites - bites) + ", " + stood.ToString("0.000") + " s");
            yield return Cuts_(felt, (s, p) => { stop = Mathf.Max(stop, s); push = Mathf.Max(push, p); }); int hits = h.Bites - bites;
            Say(bare.Count >= 4 && felt.Count >= 4 && hits > 0, "enough blows to judge by: " + bare.Count + " and " + felt.Count + ", " + hits + " of the second lot met");
            if (bare.Count > 0 && felt.Count > 0) { float a = Middle(bare), b = Middle(felt); Say(Mathf.Abs(a - b) < 0.04f, "blows meet " + a.ToString("0.000") + " s apart with nothing felt and " + b.ToString("0.000") + " s with it: a fight is no slower and no faster"); }
            Say(stop > 0.015f && stop < 0.13f, "the longest the clip itself stood still: " + stop.ToString("0.000") + " s"); Say(push > 0.01f && push <= 0.121f, "the picture gives " + (push * 100f).ToString("0.0") + " cm at the most");
            yield return Free(); yield return Aside();

            var follow = k.rig.follow; bool calm = follow.calm; follow.calm = true; yield return null; yield return null; follow.Nudge(Vector3.right * 0.1f); Say(follow.Nudged <= 0f, "in the calm setting the picture does not give"); follow.calm = calm;
            Say(HuntHud.Side(0f) == "" && HuntHud.Side(170f) == ", from behind" && HuntHud.Side(-170f) == ", from behind" && HuntHud.Side(90f) == ", from the right" && HuntHud.Side(-90f) == ", from the left", "a wound from out of sight says which side it came from");
            yield return Frames("in the fight's own ground, after it");

            float hour = k.clock.hour; int id = Shader.PropertyToID("_Night"); k.clock.hour = 12f; yield return new WaitForSeconds(1f); float noon = Shader.GetGlobalVector(id).magnitude; yield return Shot("noon");
            k.clock.hour = 23.5f; yield return new WaitForSeconds(1f); float dark = Shader.GetGlobalVector(id).magnitude; yield return Shot("night"); Say(noon < 0.0001f && dark > 0.08f, "the night's light on people and beasts: " + noon.ToString("0.000") + " at noon, " + dark.ToString("0.000") + " at half past eleven"); k.clock.hour = hour;
            Done(file, null);
        }

        static float Middle(List<float> of) { of.Sort(); return of[of.Count / 2]; }

        /// <summary>Whether the clip under way has moved since the last frame's end: asked of the clip, not of Halted, which would only say what was meant.</summary>
        string clipWas; float throughWas;
        bool Stands() { var f = w.figure; string clip = f.Busy ? f.TargetClip : null; float now = clip != null ? f.Through(clip) : 0f; bool same = clip != null && clip == clipWas && Mathf.Abs(now - throughWas) < 0.00001f && Time.deltaTime > 0f; clipWas = clip; throughWas = now; return same; }

        Quarry Foe() { return h.Herd == null ? null : h.Herd.all.Where(o => o.Alive && !o.breed.shy).OrderBy(o => o.Edge(w.transform.position)).FirstOrDefault() ?? h.Herd.all.FirstOrDefault(o => o.Alive); }

        /// <summary>One blow at a time: how long after it has met a burst or an art could follow. No longer for having been stopped.</summary>
        IEnumerator Free()
        {
            var bare = new List<float>(); var felt = new List<float>(); float give = Time.time + 75f;
            while ((bare.Count < 4 || felt.Count < 4) && Time.time < give)
            {
                var q = Foe(); if (q == null) { yield return new WaitForSeconds(1f); continue; }
                h.plain = bare.Count <= felt.Count; yield return Up(q, 1.1f, 8f); yield return new WaitForSeconds(1.4f); if (!q.Alive) continue; // after that long it is the first cut again, each time
                k.rig.follow.yaw = Yaw(Flat(q.At - w.transform.position)); float met = h.MetAt; int bites = h.Bites; yield return Click(MouseButton.Left); yield return Until(() => h.MetAt != met, 2f); if (h.MetAt == met) continue;
                var clip = w.figure.TargetClip; yield return Until(() => !w.figure.Busy || w.figure.TargetClip != clip, 3f); if (w.figure.Busy) continue; // struck, and flinching
                float took = Time.time - h.MetAt; if (h.plain) bare.Add(took); else if (h.Bites > bites) felt.Add(took);
            }
            h.plain = false; if (bare.Count < 4 || felt.Count < 4) { Say(false, "too few single blows to say when a burst could follow: " + bare.Count + " and " + felt.Count); yield break; }
            float a = Middle(bare), b = Middle(felt); Say(b - a < 0.025f, "a burst or an art can follow " + a.ToString("0.000") + " s after a blow has met with nothing felt, " + b.ToString("0.000") + " s with it");
        }

        /// <summary>A step aside in the very moment a blow meets: the answer comes in the middle of it, and must not stop it.</summary>
        IEnumerator Aside()
        {
            int late = 0; float froze = 0f, give = Time.time + 60f;
            for (int tries = 0; tries < 12 && late < 3 && Time.time < give; tries++)
            {
                var q = Foe(); if (q == null) { yield return new WaitForSeconds(1f); continue; }
                yield return Up(q, 1.1f, 8f); yield return new WaitForSeconds(1.2f); if (!q.Alive) continue;
                k.rig.follow.yaw = Yaw(Flat(q.At - w.transform.position)); float met = h.MetAt; StartCoroutine(Click(MouseButton.Left)); while (w.figure.Through("SwordCut1") < 0.6f || !w.figure.Busy) { if (Time.time > give) break; yield return null; }
                yield return Until(() => h.MetAt != met, 2f); int bites = h.Bites; StartCoroutine(Tap(Key.Space, 0f)); float end = Time.time + 0.8f, stood = 0f; bool seen = false; clipWas = null;
                while (Time.time < end) { yield return new WaitForEndOfFrame(); bool stands = Stands(); if (!h.Dodging) { bites = seen ? bites : h.Bites; continue; } seen = true; if (stands) stood += Time.deltaTime; if (h.Bites > bites) { bites = h.Bites; late++; } }
                froze = Mathf.Max(froze, stood);
            }
            Say(froze <= 0f, "a step aside is never stopped by the blow before it: " + froze.ToString("0.000") + " s"); if (late == 0) said.Add("LOOK no answer came in the middle of a step aside, so that was not tried");
        }

        /// <summary>The strike key as fast as it is taken, for ten seconds: how far apart the blows meet, while one follows on another.</summary>
        IEnumerator Cuts_(List<float> apart, Action<float, float> watch)
        {
            if (h.Herd == null) yield break; var q = Foe(); if (q == null) yield break;
            if (!w.Drawn) yield return Tap(Key.Q, 1.6f); yield return Up(q, 1.1f, 20f); float end = Time.time + 10f, met = h.MetAt, press = 0f, still = 0f; bool first = true; clipWas = null;
            while (Time.time < end && h.Herd != null)
            {
                if (!q.Alive) { q = h.Herd.Nearest(w.transform.position, 30f); if (q == null) break; first = true; yield return Up(q, 1.1f, 8f); end += 2f; met = h.MetAt; continue; }
                if (Time.time >= press) { press = Time.time + 0.15f; k.rig.follow.yaw = Yaw(Flat(q.At - w.transform.position)); StartCoroutine(Click(MouseButton.Left)); }
                still = Stands() ? still + Time.deltaTime : 0f; watch?.Invoke(still, k.rig.follow.Nudged);
                if (h.MetAt != met) { if (!first && h.MetAt - met < 1f) apart.Add(h.MetAt - met); first = false; met = h.MetAt; }
                yield return new WaitForEndOfFrame(); // the clips have moved by then
            }
        }

        IEnumerator Kinds(float lands, float windup)
        {
            var ahead = w.transform.forward; ahead.y = 0f; ahead.Normalize(); var pictured = new HashSet<Manner>(); int n = 0, wrong = 0, missing = 0, unjudged = 0, small = 0; string smallest = ""; float deepest = 0f, furthest = 0f, drop = 0f; string worst = "", dropper = "";
            if (shots) { k.rig.follow.yaw += 32f; yield return new WaitForSeconds(0.6f); } // from aside: a small one straight ahead stood hidden behind them
            foreach (var id in BeastManner.Known)
            {
                var load = Resources.LoadAsync<GameObject>("Monsters/" + id); yield return load; var made = load.asset as GameObject; if (made == null) { missing++; said.Add("FAIL no body for " + id); continue; }
                var at = w.transform.position + ahead * Mathf.Max(7f, made.GetComponent<Beast>().deep + 3f); at.y = Earth(at); RaycastHit paved; if (Physics.Raycast(new Vector3(at.x, w.transform.position.y + 1.5f, at.z), Vector3.down, out paved, 4f, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore)) at.y = Mathf.Max(at.y, paved.point.y); /* on the gate's paving, not under it: a crab was never seen */ var go = Instantiate(made, at, Quaternion.LookRotation(-ahead)); var b = go.GetComponent<Beast>(); yield return new WaitForEndOfFrame(); yield return new WaitForEndOfFrame();
                if (b.figure != null) { said.Add("FAIL " + id + " has bones, and a way of its own beside them"); wrong++; }
                // `middle`: over the ground, past where it floats of itself. `fell`: the most it comes down from one frame to the next.
                bool shot = shots && pictured.Add(b.Kind), taken = false, slow = false; float low = 0f, far = 0f, middle = 0f, fell = 0f, rest = b.body.localPosition.y, was = rest;
                System.Action look = () =>
                {
                    foreach (var z in new[] { -0.5f, 0.5f }) low = Mathf.Min(low, b.body.TransformPoint(new Vector3(0f, 0f, z * b.deep)).y - at.y);
                    var p = b.body.localPosition; far = Mathf.Max(far, Mathf.Abs(p.z)); middle = Mathf.Max(middle, p.y - rest); if (Time.deltaTime > 0.025f) slow = true; else fell = Mathf.Max(fell, was - p.y); was = p.y;
                };
                b.Wind(windup, false); float end = Time.time + windup; while (Time.time < end) { yield return new WaitForEndOfFrame(); look(); if (shot && !taken && Time.time > end - 0.12f) { taken = true; ScreenCapture.CaptureScreenshot(Path.Combine(dir, "hunts-kind-" + b.Kind + "-back.png")); } }
                b.Strike(); end = Time.time + 0.4f; taken = false; while (Time.time < end) { yield return new WaitForEndOfFrame(); look(); if (shot && !taken && Time.time > end - 0.22f) { taken = true; ScreenCapture.CaptureScreenshot(Path.Combine(dir, "hunts-kind-" + b.Kind + "-strike.png")); } }
                bool stays = Flat(go.transform.position - at).magnitude < 0.001f, floats = b.Kind == Manner.Stamp && middle > 0.12f; float part = fell / b.tall; n++;
                if (slow) unjudged++; if (part > drop) { drop = part; dropper = id; } if (low < deepest) { deepest = low; worst = id; } furthest = Mathf.Max(furthest, far);
                if (!stays || floats || part > 0.08f || low < -0.35f || far < 0.05f || far > lands || b.Kind == Manner.Plain) { wrong++; said.Add("FAIL " + id + " (" + b.Kind + "): its end " + (-low).ToString("0.00") + " m into the ground, its middle raised " + middle.ToString("0.00") + ", down by " + (part * 100f).ToString("0.0") + "% of its height in one frame, " + far.ToString("0.00") + " m out" + (stays ? "" : ", and its feet moved")); }
                // Whoever looks must see it coming: these four were told apart from standing still only by those who knew.
                if (b.Kind == Manner.Rear || b.Kind == Manner.Gape || b.Kind == Manner.Lift || b.Kind == Manner.Stamp) { var back = BeastManner.Wind(b.Kind, 1f, b.tall, Mathf.Min(b.deep, 2.5f)); if (Mathf.Abs(back.high - 1f) < 0.17f || -back.fore < 0.2f * Mathf.Min(b.deep, 2.5f)) { small++; smallest = id; } }
                Destroy(go); yield return null;
            }
            Say(small == 0, "a drawing back is large enough to be seen: " + small + " kinds hardly move" + (small > 0 ? " (" + smallest + ")" : ""));
            Say(wrong == 0 && missing == 0 && n > 40, n + " kinds draw back and strike, " + pictured.Count + " ways pictured: at the most " + (-deepest).ToString("0.00") + " m of an end in the ground (" + worst + "), " + (drop * 100f).ToString("0.0") + "% of its height down in one frame (" + dropper + "), " + furthest.ToString("0.00") + " m out, where a blow lands at " + lands.ToString("0.00"));
            if (unjudged > 0) said.Add("LOOK " + unjudged + " of them had a frame of over 25 ms, whose drop was not judged");
        }

        IEnumerator Frames(string where)
        {
            var t = new List<float>(); float end = Time.realtimeSinceStartup + 6f; while (Time.realtimeSinceStartup < end) { t.Add(Time.unscaledDeltaTime * 1000f); yield return null; }
            t.Sort(); said.Add("TIME " + where + ": middle " + t[t.Count / 2].ToString("0.0") + " ms, 99th " + t[(int)(t.Count * 0.99f)].ToString("0.0") + " ms, longest " + t[t.Count - 1].ToString("0.0") + " ms");
        }

        string report; bool done;

        /// <summary>An error in the check itself ends its run without a word, and the game stood open for half an hour. It is a FAIL that says where, and the game closes.</summary>
        void Broke(string what, string where, LogType type)
        {
            if (type != LogType.Exception || where == null || !where.Contains("HuntsTour")) return;
            Done(report, "FAIL the check itself broke, and the rest was not tried: " + what + " (" + where.Split('\n')[0].Trim() + ")" + (h != null && h.Herd == null ? "; no ground is awake" : ""));
        }

        /// <summary>However a wait goes wrong, the game closes by itself, before the script that started it gives up on it (hunts-check.py after 25 minutes, lairs-check.py after 30).</summary>
        IEnumerator Limit() { yield return new WaitForSecondsRealtime(20f * 60f); Done(report, "FAIL the check was not through after 20 minutes: the rest was not tried"); }

        void OnDestroy() { Application.logMessageReceived -= Broke; }

        void Done(string file, string instead) { if (done) return; done = true; Application.logMessageReceived -= Broke; if (instead != null) said.Add(instead); if (pages.Clean != null) said.Add(pages.Clean); File.WriteAllLines(file, said); Debug.Log("[Hunts] " + string.Join("\n", said)); Application.Quit(); }
    }
}
