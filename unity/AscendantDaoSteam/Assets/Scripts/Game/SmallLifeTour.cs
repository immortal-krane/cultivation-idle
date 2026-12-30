// Whether the small life of a meadow comes and goes as it should, in the packaged game (SmallLife.cs):
//
//   AscendantDao.exe -savecheck smalllife -account <dir> -out <dir> [-shots]
//
// Four to eight minutes. savecheck-smalllife.txt: PASS or FAIL for butterflies at noon, fireflies at night, neither in rain, both with
// clear air and no slope in the round they fly, none in the barren lands, and that their shader runs here; TIME for the frames with and without them. How they look is for the pictures.
using System;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class SmallLifeTour : MonoBehaviour
    {
        SaveKeeper k; Walker w; string dir; bool shots; readonly List<string> said = new List<string>(); float middle;

        void Say(bool good, string what) { said.Add((good ? "PASS " : "FAIL ") + what); }
        IEnumerator Until(Func<bool> so, float seconds) { float end = Time.realtimeSinceStartup + seconds; while (!so() && Time.realtimeSinceStartup < end) yield return null; }
        IEnumerator Shot(string what) { if (!shots) yield break; ScreenCapture.CaptureScreenshot(Path.Combine(dir, "smalllife-" + what + ".png")); yield return new WaitForSeconds(0.5f); }
        IEnumerator Put(Vector3 at, float yaw) { k.rig.ReturnNear(at, yaw); yield return null; yield return Until(() => !k.rig.Holding, 90f); w.enabled = true; yield return new WaitForSeconds(1f); }
        IEnumerator Frames() { var ms = new List<float>(); float end = Time.realtimeSinceStartup + 4f; while (Time.realtimeSinceStartup < end) { yield return null; ms.Add(Time.unscaledDeltaTime * 1000f); } ms.Sort(); middle = ms[ms.Count / 2]; }
        IEnumerator Again(string when, float with, Func<bool> back) { float without = middle; yield return Until(back, 20f); yield return new WaitForSeconds(2f); yield return Frames(); said.Add("TIME " + when + ": middle frame " + with.ToString("0.00") + " ms with them, " + without.ToString("0.00") + " ms without, " + middle.ToString("0.00") + " ms with them again (the first may only be slower for being first)"); }

        /// <summary>From three and a half metres off, where one can see what it is: the whole round it flies is in the picture. Whoever plays stays where they are.</summary>
        IEnumerator Near(SmallLife l, string what)
        {
            if (!shots) yield break; var follow = k.rig.follow; int mask = FollowCamera.Solid & ~(1 << 2); Vector3 at; Vector2 lean;
            for (int i = 0; i < 64; i++)
            {
                if (!l.Place(true, i, out at, out lean)) continue; var off = at - w.transform.position; off.y = 0f; if (off.magnitude > 8f) continue; // further off they are drawn smaller
                for (int c = 0; c < 8; c++)
                {
                    var to = at + Vector3.up * 1.1f; var eye = to + Quaternion.Euler(0f, c * 45f, 0f) * Vector3.forward * 3.4f + Vector3.up * 0.8f; if (Physics.Linecast(to, eye, mask, QueryTriggerInteraction.Ignore) || Physics.CheckSphere(eye, 0.3f, mask, QueryTriggerInteraction.Ignore)) continue;
                    follow.enabled = false; follow.transform.SetPositionAndRotation(eye, Quaternion.LookRotation(to - eye)); yield return new WaitForSeconds(0.5f);
                    for (int n = 1; n <= 3; n++) { yield return Shot(what + "-" + n); yield return new WaitForSeconds(0.4f); }
                    follow.enabled = true; yield return new WaitForSeconds(0.5f); yield break;
                }
            }
            said.Add("LOOK no butterfly with a clear view of it: no near picture was taken");
        }
        static string Both(SmallLife l) { return l.Butterflies + " butterflies, " + l.Fireflies + " fireflies"; }

        /// <summary>Not by the rule that chose the places: what is really there on the round each flies. A beast or a passer-by may stand in one or two.</summary>
        void Grounds(SmallLife l, bool butterfly)
        {
            int all = 0, blocked = 0, sunk = 0; Vector3 at; Vector2 lean; var under = new Dictionary<string, int>(); string last = ""; int mask = FollowCamera.Solid & ~(1 << 2);
            for (int i = 0; i < 64; i++)
            {
                if (!l.Place(butterfly, i, out at, out lean)) continue; all++; bool hit = false, low = false;
                for (int c = 0; c < 8; c++)
                {
                    float a = c * Mathf.PI / 4f, x = Mathf.Sin(a) * SmallLife.Round, z = Mathf.Cos(a) * SmallLife.Round; var p = new Vector3(at.x + x, at.y + x * lean.x + z * lean.y, at.z + z);
                    foreach (var o in Physics.OverlapSphere(p + Vector3.up, 0.2f, mask, QueryTriggerInteraction.Ignore)) if (!(o is TerrainCollider)) { hit = true; last = o.name; }
                    foreach (var h in Physics.RaycastAll(p + Vector3.up * 4f, Vector3.down, 8f, mask, QueryTriggerInteraction.Ignore)) if (h.collider is TerrainCollider && h.point.y > p.y + 0.35f) low = true; // the lowest butterfly flies 0.4 m up
                }
                if (hit) blocked++; if (low) sunk++;
                foreach (var h in Physics.RaycastAll(at + Vector3.up * 3f, Vector3.down, 6f, mask, QueryTriggerInteraction.Ignore))
                {
                    var g = h.collider as TerrainCollider; if (g == null) continue; var d = g.terrainData; var q = h.point - g.transform.position; int best = 0;
                    var mix = d.GetAlphamaps(Mathf.Clamp((int)(q.x / d.size.x * d.alphamapWidth), 0, d.alphamapWidth - 1), Mathf.Clamp((int)(q.z / d.size.z * d.alphamapHeight), 0, d.alphamapHeight - 1), 1, 1);
                    for (int m = 1; m < mix.GetLength(2); m++) if (mix[0, 0, m] > mix[0, 0, best]) best = m;
                    string name = d.terrainLayers.Length > best && d.terrainLayers[best] != null ? d.terrainLayers[best].name : "paint " + best; int n; under.TryGetValue(name, out n); under[name] = n + 1; break;
                }
            }
            var names = new List<string>(); foreach (var u in under) names.Add(u.Value + " " + u.Key); string who = butterfly ? "butterflies" : "fireflies";
            Say(all > 0 && blocked <= 2 && sunk == 0, who + ", the round each flies: " + all + " looked at, " + blocked + " with something in it" + (last != "" ? " (the last " + last + ")" : "") + ", " + sunk + " going under the ground");
            said.Add("LOOK " + who + " over: " + string.Join(", ", names) + " (roads and yards should not be here)");
        }

        public IEnumerator Run(SaveKeeper keeper, string file)
        {
            k = keeper; w = k.rig.walker; dir = Path.GetDirectoryName(file); shots = Array.IndexOf(Environment.GetCommandLineArgs(), "-shots") >= 0;
            var life = SmallLife.Here; var sky = Weather.Here; k.Hud.CloseAll(); k.clock.running = false;
            if (life == null || sky == null) { File.WriteAllText(file, "FAIL no small life or no weather in this world\n"); Application.Quit(1); yield break; }
            sky.Hold("clear"); k.clock.hour = 12f; yield return new WaitForSeconds(1f);

            // A seat with a view over grass, the first where they come.
            int tried = 0; string where = "";
            if (Sites.Here != null) foreach (var s in Sites.Here.sites)
            {
                if (s.kind != "seat" || tried >= 6) continue; tried++; yield return Put(s.stand, s.yaw); yield return Until(() => life.Butterflies >= 7, 15f);
                if (life.Butterflies >= 7) { where = s.id; break; }
            }
            Say(where != "", "a meadow with butterflies at noon: " + (where != "" ? where : "none") + " after " + tried + " seats, " + Both(life)); if (where == "") { yield return End(file); yield break; }
            yield return new WaitForSeconds(4f); Say(life.Fireflies == 0, "at noon: " + Both(life)); Grounds(life, true); yield return Shot("1-noon"); yield return Near(life, "1-noon-near"); Say(life.Drawn, "their shader is in the game and runs on this machine");
            QualitySettings.vSyncCount = 0; Application.targetFrameRate = -1; yield return Frames(); float with = middle;
            life.none = true; yield return Until(() => life.Butterflies == 0, 8f); yield return Shot("1-noon-without"); yield return Frames(); life.none = false; yield return Again("by day", with, () => life.Butterflies >= 14);

            k.clock.hour = 22f; yield return Until(() => life.Fireflies >= 20 && life.Butterflies == 0, 30f); yield return new WaitForSeconds(3f);
            Say(life.Fireflies >= 20 && life.Butterflies == 0, "at ten at night: " + Both(life)); Grounds(life, false); yield return Shot("2-night"); yield return new WaitForSeconds(1.2f); yield return Shot("3-night");
            yield return Frames(); with = middle; life.none = true; yield return Until(() => life.Fireflies == 0, 8f); yield return Shot("3-night-without"); yield return Frames(); life.none = false; yield return Again("by night", with, () => life.Fireflies >= 40);

            yield return Until(() => life.Fireflies >= 20, 20f); int before = life.Fireflies; sky.Hold("violent:rain"); yield return Until(() => life.Fireflies == 0, 15f); int night = life.Fireflies;
            k.clock.hour = 12f; yield return new WaitForSeconds(10f); Say(before >= 20 && night == 0 && life.Butterflies == 0, "in a downpour: " + before + " fireflies before, " + night + " in it, and at noon " + Both(life));
            sky.Hold("clear"); yield return Until(() => life.Butterflies >= 7, 20f); Say(life.Butterflies >= 7, "back when it clears: " + Both(life));

            string wrong = ""; foreach (var land in new[] { "emberWastes", "fallenBattlefield", "soulValley", "frostpeak", "mirageSands", "cloudpiercer" }) if (SmallLife.Lives(land)) wrong += " " + land;
            Say(wrong == "" && SmallLife.Lives("azureFoothills") && SmallLife.Lives("ghostlightFens"), "the six barren lands are left out" + (wrong != "" ? ", but not" + wrong : ""));
            // And in one of them that has grass, where nothing but that rule keeps them away.
            bool shown = false;
            foreach (var land in new[] { "soulValley", "cloudpiercer", "fallenBattlefield" })
            {
                var to = Array.Find(k.places, q => q.region == land); if (to == null) continue; yield return Put(to.at, to.facing); yield return Until(() => TileStreamer.HereId == land, 20f); yield return new WaitForSeconds(8f);
                int grass = 0; for (int i = 0; i < 300; i++) { var off = UnityEngine.Random.insideUnitCircle * 25f; Vector3 at; Vector2 lean; if (SmallLife.Clear(w.transform.position + new Vector3(off.x, 0f, off.y), out at, out lean)) grass++; }
                if (grass < 10) continue; shown = true; Say(TileStreamer.HereId == land && life.Butterflies + life.Fireflies == 0, "in " + land + ", with room for them in " + grass + " of 300 spots: " + Both(life)); break;
            }
            if (!shown) said.Add("LOOK no barren land with grass by its first place, so only the list says that they stay away");
            yield return Midges(life, sky); yield return End(file);
        }

        /// <summary>The swarms over still water: in the marsh, by a bank, at five in the afternoon and not at midnight.</summary>
        IEnumerator Midges(SmallLife life, Weather sky)
        {
            Say(SmallLife.Swarming("blackwindMarsh") && !SmallLife.Swarming("azureFoothills") && !SmallLife.Swarming("emberWastes"), "midges are for the wet lands only");
            var to = Array.Find(k.places, q => q.region == "blackwindMarsh"); if (to == null) { Say(false, "the marsh has a place to arrive at"); yield break; }
            sky.Hold("clear"); k.clock.hour = 17f; yield return Put(to.at, to.facing); yield return Until(() => TileStreamer.HereId == "blackwindMarsh", 20f); Vector3 at = Vector3.zero;
            var sites = Sites.Here; int tried = 0; if (sites != null) foreach (var s in sites.sites) { if (s.kind != "fish" || tried >= 5) continue; tried++; yield return Put(s.stand, s.yaw); yield return Until(() => life.Swarms >= 2, 20f); if (life.Swarms >= 2) break; }
            yield return new WaitForSeconds(3f); int all = 0, dry = 0; bool hot; float nearest = 99f; Vector3 best = Vector3.zero;
            for (int i = 0; i < 64; i++) { if (!life.Swarm(i, out at)) continue; all++; if (Mathf.Abs(Waters.Over(at, out hot) - at.y) > 0.05f || hot) dry++; float d = Vector3.Distance(at, w.transform.position); if (d < nearest) { nearest = d; best = at; } }
            Say(all >= 1 && dry == 0, "in the marsh at five: " + all + " swarms after " + tried + " fishing banks, " + dry + " of them not over water"); if (all == 0) yield break;
            var follow = k.rig.follow; var mid = best + Vector3.up * 1.3f; var off = w.transform.position - best; off.y = 0f; follow.enabled = false; follow.transform.SetPositionAndRotation(mid + off.normalized * 3.2f + Vector3.up * 0.3f, Quaternion.LookRotation(mid - (mid + off.normalized * 3.2f + Vector3.up * 0.3f))); yield return new WaitForSeconds(0.6f); yield return Shot("5-midges"); yield return Shot("5-midges-2"); follow.enabled = true;
            yield return Frames(); float with = middle; life.none = true; yield return Until(() => life.Swarms == 0, 8f); Say(life.Swarms == 0, "none are left when there should be none: " + life.Swarms); yield return Frames(); life.none = false; yield return Again("in the marsh", with, () => life.Swarms >= 1);
            k.clock.hour = 23.5f; yield return Until(() => life.Swarms == 0, 15f); Say(life.Swarms == 0, "in the dark the midges are gone: " + life.Swarms);
        }

        IEnumerator End(string file) { File.WriteAllText(file, string.Join("\n", said) + "\n"); Application.Quit(said.Exists(s => s.StartsWith("FAIL")) ? 1 : 0); yield break; }
    }
}
