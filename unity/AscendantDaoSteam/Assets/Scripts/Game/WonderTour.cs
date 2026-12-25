// Whether the hidden places do what is told of them, in the packaged game (Wonders.cs and the files beside it):
//
//   AscendantDao.exe -savecheck wonders -account <dir> -out <dir> [-only pool|road|gulls|boats] [-shots]
//
// One to three minutes a place. savecheck-wonders.txt: PASS or FAIL for each thing a place should do, TIME for the frames with and without it.
//   pool  the Pool Without a Reflection: its mirror opens near it and is shut far off; the cultivator is not in it, and would be if they were let
//   road  the lights on the funeral road: lit by night, out beside the cultivator and lit again behind them, none by day or in another land
//   gulls  the small gulls: over open water at the Coast and the Isles by day, in clear air, gone by night, in rain and inland
//   boats  the fishing boats of Tidewatch and Pearlhaven: nothing stands in their way out, they go at first light and are home by dark, one lies out at night with a lamp
using System;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class WonderTour : MonoBehaviour
    {
        SaveKeeper k; Walker w; string dir; bool shots; readonly List<string> said = new List<string>(); float middle;

        void Say(bool good, string what) { said.Add((good ? "PASS " : "FAIL ") + what); }
        IEnumerator Until(Func<bool> so, float seconds) { float end = Time.realtimeSinceStartup + seconds; while (!so() && Time.realtimeSinceStartup < end) yield return null; }
        IEnumerator Shot(string what) { if (!shots) yield break; ScreenCapture.CaptureScreenshot(Path.Combine(dir, "wonder-" + what + ".png")); yield return new WaitForSecondsRealtime(0.6f); }
        IEnumerator Put(Vector3 at, float yaw) { k.rig.ReturnNear(at, yaw); yield return null; yield return Until(() => !k.rig.Holding, 90f); w.enabled = true; yield return new WaitForSeconds(1f); }
        IEnumerator Frames() { var ms = new List<float>(); float end = Time.realtimeSinceStartup + 4f; while (Time.realtimeSinceStartup < end) { yield return null; ms.Add(Time.unscaledDeltaTime * 1000f); } ms.Sort(); middle = ms[ms.Count / 2]; }
        /// <summary>A kept place of a land, once that land and the ground there are in.</summary>
        IEnumerator Go(string land, string id, Action<Sites.Site> found)
        {
            var to = Array.Find(k.places, q => q.region == land); if (to == null) yield break; yield return Put(to.at, to.facing);
            yield return Until(() => { var l = Land.Of(land); return l != null && l.sites != null; }, 30f); var here = Land.Of(land); var s = here != null && here.sites != null ? here.sites.Find(id) : null;
            if (s == null) yield break; yield return Put(s.stand, s.yaw); yield return new WaitForSeconds(2f); found(s);
        }

        public IEnumerator Run(SaveKeeper keeper, string file)
        {
            k = keeper; w = k.rig.walker; dir = Path.GetDirectoryName(file); shots = Route.Flag("-shots"); string only = Route.Arg("-only");
            k.Hud.CloseAll(); k.clock.running = false; k.clock.hour = 10f; if (Weather.Here != null) Weather.Here.Hold("clear"); QualitySettings.vSyncCount = 0; Application.targetFrameRate = -1;
            if (only == null || only == "pool") yield return Pool();
            if (only == null || only == "road") yield return Road();
            if (only == null || only == "gulls") yield return SmallGulls();
            if (only == null || only == "boats") yield return Boats();
            if (said.Count == 0) Say(false, "there is no place called " + only); File.WriteAllText(file, string.Join("\n", said) + "\n"); Application.Quit(said.Exists(s => s.StartsWith("FAIL")) ? 1 : 0);
        }

        // ---------------------------------------------------------------- the Pool Without a Reflection

        IEnumerator Pool()
        {
            Sites.Site s = null; yield return Go("soulValley", "reflectionlessPool", x => s = x); if (s == null) { Say(false, "the pool has a place in Soul Valley"); yield break; }
            yield return Until(() => StillPool.Here != null, 20f); var pool = StillPool.Here; Say(pool != null, "the pool is awake"); if (pool == null) yield break;
            // Seen from the other side of the water, so that whoever stands there would show in it.
            var follow = k.rig.follow; var over = s.at - w.transform.position; over.y = 0f; float off = over.magnitude; over = over.normalized;
            var from = new Vector3(s.at.x, pool.Level + 2.2f, s.at.z) + over * 7f; follow.enabled = false; follow.transform.SetPositionAndRotation(from, Quaternion.LookRotation(new Vector3(s.at.x, pool.Level + 0.2f, s.at.z) - over * 1.5f - from));
            yield return Until(() => pool.Open && pool.Shows > 0.99f, 5f); yield return new WaitForSeconds(1f); Say(pool.Open && pool.Shows > 0.99f, "the mirror is open from 7 m, the cultivator " + off.ToString("0.0") + " m from its middle");
            if (pool.Open)
            {
                Time.timeScale = 0f; yield return new WaitForSecondsRealtime(0.5f); // nothing moves but what is asked to
                Color[] as_ = null, with = null, gone = null; yield return Look(pool, c => as_ = c); yield return Shot("pool-1-day");
                StillPool.ShowsYou = true; yield return new WaitForSecondsRealtime(0.3f); yield return Look(pool, c => with = c); yield return Shot("pool-2-if-it-showed-you"); StillPool.ShowsYou = false;
                var all = new List<Renderer>(); w.GetComponentsInChildren(false, all); all.RemoveAll(r => !r.enabled); foreach (var r in all) r.enabled = false;
                yield return new WaitForSecondsRealtime(0.3f); yield return Look(pool, c => gone = c); foreach (var r in all) r.enabled = true; Time.timeScale = 1f; yield return null;
                int you = Differ(as_, with), left = Differ(as_, gone), lit = 0; foreach (var c in as_) if (c.maxColorComponent > 0.02f) lit++;
                Say(lit > as_.Length / 4, "something shows in it: " + (100 * lit / as_.Length) + " in 100 points are not black");
                Say(you > 60, "it can tell: let show, the cultivator changes " + you + " points of the picture"); Say(left * 10 < you, "the cultivator is not in it: " + left + " points differ from a picture with nobody there");
                int unseen = 0; foreach (var r in all) if (r != null && r.forceRenderingOff) unseen++; Say(unseen == 0, "and they are seen beside it as ever: " + unseen + " of " + all.Count + " parts left undrawn");
            }
            yield return Frames(); float open = middle; StillPool.Off = true; yield return new WaitForSeconds(1f); Say(!pool.Open, "switched off, it is shut"); yield return Shot("pool-3-without"); yield return Frames(); StillPool.Off = false;
            said.Add("TIME at the pool: middle frame " + open.ToString("0.00") + " ms with the mirror, " + middle.ToString("0.00") + " ms without"); follow.enabled = true; yield return new WaitForSeconds(1f);
            yield return Shot("pool-4-behind"); k.clock.hour = 22f; yield return new WaitForSeconds(3f); yield return Shot("pool-5-night"); k.clock.hour = 10f;
            follow.enabled = false; follow.transform.SetPositionAndRotation(new Vector3(s.at.x, pool.Level + 3f, s.at.z) + over * 30f, Quaternion.LookRotation(-over)); yield return new WaitForSeconds(0.5f);
            Say(StillPool.Here == null || !StillPool.Here.Open, "from 30 m it is shut, and costs nothing"); follow.enabled = true; yield return null;
        }

        // ---------------------------------------------------------------- the lights on the funeral road

        IEnumerator Road()
        {
            var l = FuneralLights.Here; Say(l != null, "the lights of the funeral road are in this world"); if (l == null) yield break;
            Sites.Site s = null; yield return Go("soulValley", "shelter_soulValley_10", x => s = x); if (s == null) { Say(false, "the shelter on the road from the Foothills has a place"); yield break; }
            yield return new WaitForSeconds(3f); Say(l.Lit == 0, "at ten in the morning none is lit: " + l.Lit); k.clock.hour = 22f; yield return Until(() => l.Lit >= 8, 25f); yield return new WaitForSeconds(4f);
            Say(l.Lit >= 8, "at ten at night " + l.Lit + " are lit, of " + l.Places + " places on the road"); Say(l.Nearest > 6.5f, "the nearest is " + l.Nearest.ToString("0.0") + " m off"); yield return Shot("road-1-night");
            Vector3 one; bool any = l.Bright(w.transform.position, 18f, out one); Say(any, "there is a bright one to walk up to");
            if (any)
            {
                var from = w.transform.position; float before = l.At(one); yield return Put(one, w.transform.eulerAngles.y); yield return new WaitForSeconds(3f); float beside = l.At(one);
                Say(before > 0.5f && beside >= 0f && beside < 0.05f, "it goes out as one stands by it: " + before.ToString("0.00") + " before, " + beside.ToString("0.00") + " beside it"); Say(l.Lit >= 6, "the others stay lit: " + l.Lit); yield return Shot("road-2-beside");
                yield return Put(from, w.transform.eulerAngles.y); yield return Until(() => l.At(one) > 0.5f, 10f); Say(l.At(one) > 0.5f, "and it is lit again when one has gone: " + l.At(one).ToString("0.00"));
            }
            yield return Frames(); float with = middle; l.none = true; yield return Until(() => l.Lit == 0, 8f); Say(l.Lit == 0, "switched off, all go out"); yield return Shot("road-3-without"); yield return Frames(); l.none = false;
            said.Add("TIME on the funeral road at night: middle frame " + with.ToString("0.00") + " ms with the lights, " + middle.ToString("0.00") + " ms without");
            var home = Array.Find(k.places, q => q.region == "azureFoothills"); if (home != null) { yield return Put(home.at, home.facing); yield return new WaitForSeconds(5f); Say(l.Lit == 0, "in the Azure Foothills at night none is lit: " + l.Lit); }
            k.clock.hour = 10f;
        }

        // ---------------------------------------------------------------- the small gulls

        IEnumerator SmallGulls()
        {
            var g = Gulls.Here; Say(g != null, "the gulls are in this world"); if (g == null) yield break; var sky = Weather.Here; int mask = FollowCamera.Solid & ~(1 << 2);
            Func<int> near = () => { int n = 0; Vector3 p; for (int i = 0; i < g.Room; i++) if (g.Where(i, out p)) n++; return n; };
            foreach (var land in new[] { "leviathanCoast", "thousandIsles" })
            {
                string spot = land == "leviathanCoast" ? "tidewatchPier" : "pearlQuay"; Sites.Site s = null; k.clock.hour = 10f; yield return Go(land, spot, x => s = x); if (s == null) { Say(false, spot + " has a place"); continue; }
                yield return Until(() => near() >= 4, 60f); int seen = near(); Say(seen >= 4, land + ": " + seen + " gulls over the water by day"); if (seen < 4) continue;
                int before = g.Dips, looked = 0, blocked = 0, under = 0; float end = Time.realtimeSinceStartup + 40f; bool shot = false;
                while (Time.realtimeSinceStartup < end)
                {
                    int first = -1; Vector3 at = default, p;
                    for (int i = 0; i < g.Room; i++) { if (!g.Where(i, out p)) continue; if (first < 0) { first = i; at = p; } looked++; if (Physics.CheckSphere(p, 0.3f, mask, QueryTriggerInteraction.Ignore)) blocked++; bool hot; if (Waters.Over(p, out hot) > p.y) under++; }
                    if (!shot && first >= 0) { shot = true; var f = k.rig.follow; f.enabled = false; f.transform.rotation = Quaternion.LookRotation(at - f.transform.position); yield return null; yield return Shot("gulls-" + land); f.enabled = true; }
                    yield return new WaitForSeconds(0.25f);
                }
                Say(looked > 0 && blocked == 0 && under == 0, land + ": looked at " + looked + " times, " + blocked + " in something solid, " + under + " under the water"); Say(g.Dips > before, land + ": " + (g.Dips - before) + " went down to the water in 40 s");
                if (land != "leviathanCoast") continue;
                yield return Frames(); float with = middle; g.none = true; yield return Until(() => g.Flying == 0, 20f); Say(g.Flying == 0, "switched off, all fly away"); yield return Frames(); g.none = false;
                said.Add("TIME with the gulls: middle frame " + with.ToString("0.00") + " ms, " + middle.ToString("0.00") + " ms without");
                yield return Until(() => near() >= 4, 60f); int here = near(); if (sky != null) sky.Hold("violent:rain"); yield return Until(() => g.Flying == 0, 40f); Say(here >= 4 && g.Flying == 0, "before a downpour " + here + ", in it " + g.Flying); if (sky != null) sky.Hold("clear");
                yield return Until(() => near() >= 4, 90f); here = near(); k.clock.hour = 22f; yield return Until(() => g.Flying == 0, 20f); Say(here >= 4 && g.Flying == 0, "by day " + here + ", at ten at night " + g.Flying);
            }
            k.clock.hour = 10f; var home = Array.Find(k.places, q => q.region == "azureFoothills"); if (home != null) { yield return Put(home.at, home.facing); yield return new WaitForSeconds(15f); Say(g.Flying == 0, "none in the Azure Foothills: " + g.Flying); }
        }

        // ---------------------------------------------------------------- the fishing boats

        IEnumerator Boats()
        {
            var b = FishingBoats.Here; Say(b != null, "the fishing boats are in this world"); if (b == null) yield break; int mask = FollowCamera.Solid & ~(1 << 2); Vector3 p, q; float u;
            foreach (var land in new[] { "leviathanCoast", "thousandIsles" })
            {
                string spot = land == "leviathanCoast" ? "tidewatchPier" : "pearlQuay"; Sites.Site s = null; k.clock.hour = 12f; yield return Go(land, spot, x => s = x); if (s == null) { Say(false, spot + " has a place"); continue; }
                k.clock.hour = 23f; yield return new WaitForSeconds(10f); yield return Until(() => b.Tried > 100f, 30f); Say(b.Tried > 100f && b.Blocked < 0f, land + ": the way out is " + b.Length.ToString("0") + " m, " + b.Tried.ToString("0") + " of it tried, " + (b.Blocked < 0f ? "nothing in it" : "something in it after " + b.Blocked.ToString("0") + " m"));
                bool one = b.Where(0, out p, out u) && u < 0.001f, two = b.Where(1, out q, out u) && u < 0.001f; b.Where(2, out q, out u); Say(one && two && u > 0.999f && b.Lit(2) && !b.Lit(0), land + " at eleven at night: two at their berths and dark, the third " + (100f * u).ToString("0") + " in 100 out with its lamp " + (b.Lit(2) ? "lit" : "out"));
                var f = k.rig.follow; b.Where(2, out q, out u); f.enabled = false; f.transform.rotation = Quaternion.LookRotation(q - f.transform.position); yield return null; yield return Shot("boats-" + land + "-1-night");
                // Out at first light, by the clock as it runs.
                b.Where(0, out p, out u); k.clock.hour = 5.35f; k.clock.running = true; float end = Time.realtimeSinceStartup + 50f, fastest = 0f; int solid = 0, looked = 0; Vector3 last = p; float at = Time.time; bool shot = false, manned = false;
                while (Time.realtimeSinceStartup < end)
                {
                    yield return new WaitForSeconds(0.5f); b.Where(0, out q, out u); float went = Vector3.Distance(q, last) / Mathf.Max(0.01f, Time.time - at); fastest = Mathf.Max(fastest, went); last = q; at = Time.time; looked++; manned |= b.Manned(0);
                    if (Physics.CheckCapsule(q + Vector3.up * 1.4f, q + Vector3.up * 4.2f, 0.9f, mask, QueryTriggerInteraction.Ignore)) solid++; f.transform.rotation = Quaternion.LookRotation(q + Vector3.up * 1.5f - f.transform.position);
                    if (!shot && Vector3.Distance(p, q) > 35f) { shot = true; yield return Shot("boats-" + land + "-2-dawn"); }
                }
                k.clock.running = false; f.enabled = true; float far = Vector3.Distance(p, q); Say(far > 60f && fastest < 9f && solid == 0, land + ": at first light the first is " + far.ToString("0") + " m out after 50 s, at most " + fastest.ToString("0.0") + " m a second, in something solid " + solid + " of " + looked + " times");
                Say(manned, land + ": somebody stands in it"); k.clock.hour = 12f; yield return new WaitForSeconds(1.5f); b.Where(0, out q, out u); bool out0 = u > 0.999f; b.Where(1, out q, out u); bool out1 = u > 0.999f; b.Where(2, out q, out u); Say(out0 && out1 && u < 0.001f, land + " at noon: two out at sea, the third home");
                k.clock.hour = 20.5f; yield return new WaitForSeconds(1.5f); b.Where(0, out q, out u); bool in0 = u < 0.001f; b.Where(1, out q, out u); Say(in0 && u < 0.001f, land + " at half past eight in the evening: both are home");
                if (land != "leviathanCoast") continue; k.clock.hour = 12f; yield return Frames(); float with = middle; b.none = true; yield return new WaitForSeconds(2f); bool any = false; for (int i = 0; i < FishingBoats.Many; i++) any |= b.Where(i, out q, out u); Say(!any, "switched off, there are none"); yield return Frames(); b.none = false;
                said.Add("TIME with the boats: middle frame " + with.ToString("0.00") + " ms, " + middle.ToString("0.00") + " ms without");
            }
            k.clock.hour = 10f;
        }

        /// <summary>What the second eye sees now, a quarter as fine.</summary>
        IEnumerator Look(StillPool pool, Action<Color[]> seen)
        {
            yield return new WaitForEndOfFrame(); var big = pool.Picture; int x = big.width / 4, y = big.height / 4; var small = RenderTexture.GetTemporary(x, y, 0, RenderTextureFormat.ARGBFloat, RenderTextureReadWrite.Linear); Graphics.Blit(big, small);
            var was = RenderTexture.active; RenderTexture.active = small; var t = new Texture2D(x, y, TextureFormat.RGBAFloat, false, true); t.ReadPixels(new Rect(0, 0, x, y), 0, 0); RenderTexture.active = was; RenderTexture.ReleaseTemporary(small);
            seen(t.GetPixels()); Destroy(t);
        }

        static int Differ(Color[] a, Color[] b) { int n = 0; for (int i = 0; i < a.Length && i < b.Length; i++) if (Mathf.Abs(a[i].r - b[i].r) + Mathf.Abs(a[i].g - b[i].g) + Mathf.Abs(a[i].b - b[i].b) > 0.03f) n++; return n; }
    }
}
