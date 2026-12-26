// Whether the hidden places do what is told of them, in the packaged game (Wonders.cs and the files beside it):
//
//   AscendantDao.exe -savecheck wonders -account <dir> -out <dir> [-only pool|road|gulls|boats|return|sky|isle] [-shots]
//
// One to three minutes a place. savecheck-wonders.txt: PASS or FAIL for each thing a place should do, TIME for the frames with and without it.
//   pool  the Pool Without a Reflection: its mirror opens near it and is shut far off; the cultivator is not in it, and would be if they were let
//   road  the lights on the funeral road: lit by night, out beside the cultivator and lit again behind them, none by day or in another land
//   gulls  the small gulls: over open water at the Coast and the Isles by day, in clear air, gone by night, in rain and inland
//   boats  the fishing boats of Tidewatch and Pearlhaven: nothing stands in their way out, they go at first light and are home by dark, one lies out at night with a lamp
//   return  a place found before has a few stones beside it when they come back, and has none on the visit it is found
//           Throwaway account only: it finds secrets for good.
//   isle  the island at the Bridge of Lanterns: there on its nights only, walked to and back, and never gone from under anybody
//   sky  the great moon of Mid-Autumn and the falling stars: by night only, none by day, and the moon wider than on other nights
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
        /// <summary>Somebody with a lantern on a height, far off (FarLantern.cs): none by day, there at dusk in more than one land, gone when one comes near.</summary>
        IEnumerator Far()
        {
            var far = FarLantern.Here; if (far == null) { Say(false, "somebody far off: there is nobody to look for them"); yield break; } k.clock.hour = 12f; far.Soon(); yield return new WaitForSeconds(4f); Say(!far.Stands, "far off, by day, nobody stands with a lantern");
            int seen = 0; string where = "", others = ""; var follow = k.rig.follow; k.clock.hour = 20f;
            // Low places with heights 120 to 210 m off, by the built ground: where one arrives there are none in the Foothills and Red Dust, and few in Frostpeak.
            foreach (var spot in new[] { "azureFoothills/seatRiver", "frostpeak/seatLakeIce", "redDust/fish_redDust_2" })
            {
                string land = spot.Split('/')[0]; Sites.Site low = null; yield return Go(land, spot.Split('/')[1], s => low = s); if (low == null) { Say(false, "somebody far off: no place " + spot + " to look from"); continue; } far.Soon(); yield return Until(() => far.Stands && far.Lit > 0.99f, 60f); said.Add("LOOK the far lantern in " + land + ": " + far.Told); if (!far.Stands) { others += " none in " + land + " after a minute;"; continue; }
                if (FarLantern.Hidden(w.transform.position + Vector3.up * 1.7f, far.At)) { others += " behind trees in " + land + ";"; continue; }
                seen++; float off = Vector3.Distance(far.At, w.transform.position), up = far.At.y - w.transform.position.y; where += " " + land + " " + off.ToString("0") + " m off and " + up.ToString("0") + " m up;"; follow.enabled = false; follow.transform.rotation = Quaternion.LookRotation(far.At + Vector3.up - follow.transform.position); yield return Shot("far-" + land);
                var at = far.At; follow.transform.SetPositionAndRotation(at + (w.transform.position - at).normalized * 9f + Vector3.up * 2f, Quaternion.LookRotation(at + Vector3.up * 1.2f - (at + (w.transform.position - at).normalized * 9f + Vector3.up * 2f))); yield return Shot("far-" + land + "-close"); follow.enabled = true;
                if (seen > 1) continue; yield return Put(at + (w.transform.position - at).normalized * 40f, 0f); yield return new WaitForSeconds(3f); Say(!far.Stands && far.Lit <= 0f, "one comes nearer, and the light is out and nobody there");
            }
            Say(seen >= 2, "somebody with a lantern on a height at dusk, in " + seen + " of 3 lands:" + where + others); k.clock.hour = 10f;
        }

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
            if (only == null || only == "far") yield return Far();
            if (only == null || only == "pool") yield return Pool();
            if (only == null || only == "road") yield return Road();
            if (only == null || only == "gulls") yield return SmallGulls();
            if (only == null || only == "boats") yield return Boats();
            if (only == null || only == "return") yield return ComeBack();
            if (only == null || only == "sky") yield return Sky();
            if (only == null || only == "isle") yield return Isle();
            if (said.Count == 0) Say(false, "there is no place called " + only); File.WriteAllText(file, string.Join("\n", said) + "\n"); Application.Quit(said.Exists(s => s.StartsWith("FAIL")) ? 1 : 0);
        }

        // ---------------------------------------------------------------- the island under the lights

        /// <summary>The slabs and the rock at the Bridge of Lanterns (LightIsle.cs): there on such a night, gone by day and on another, walked to and back, and never gone from under anybody.</summary>
        IEnumerator Isle()
        {
            Sites.Site s = null; yield return Go("ghostlightFens", "hpLanternBridge", x => s = x); if (s == null) { Say(false, "the Bridge of Lanterns has a place"); yield break; }
            yield return Until(() => LightIsle.Pieces >= 40, 30f); int all = LightIsle.Pieces; Say(all >= 40, all + " pieces lie in the water at the Bridge of Lanterns"); if (all < 2) yield break;
            var way = LightIsle.Way(); var isle = way[way.Count - 1]; var end = way[0] + (way[0] - way[1]).normalized * 3f; float steep = 0f; for (int i = 1; i < way.Count; i++) steep = Mathf.Max(steep, Mathf.Abs(way[i].y - way[i - 1].y)); bool hot;
            LightIsle.wish = 1; k.clock.hour = 12f; yield return new WaitForSeconds(2f); Say(!LightIsle.Up && LightIsle.Seen == 0 && LightIsle.Firm == 0, "at noon nothing is seen of it, and nothing can be stood on");
            LightIsle.wish = -1; k.clock.hour = 23f; yield return new WaitForSeconds(6f); Say(!LightIsle.Up && LightIsle.Seen == 0, "nor at eleven on another night"); yield return Shot("isle-1-another-night");
            LightIsle.wish = 1; yield return new WaitForSeconds(5f); int some = LightIsle.Seen; Say(some > 0 && some < all, "on its own night they come up one after the other: " + some + " of " + all + " after 5 s"); yield return Shot("isle-2-rising");
            yield return Until(() => LightIsle.Firm == all, 40f); Say(LightIsle.Firm == all, LightIsle.Firm + " of " + all + " are up and can be stood on"); yield return Shot("isle-3-up");
            // There on foot.
            yield return Put(end + Vector3.up * 0.3f, s.yaw); bool there = false; float deepest = 0f; yield return Along(way, ok => there = ok, d => deepest = d);
            Say(there, "one walks from the causeway to the rock" + (there ? "" : ", but stops at " + w.transform.position.ToString("0.0")) + "; the deepest water on the way " + deepest.ToString("0.0") + " m"); if (!there) yield return Put(isle + Vector3.up * 0.3f, 0f);
            yield return Shot("isle-4-on-the-rock");
            // Morning comes while they are on it.
            k.clock.hour = 9f; yield return new WaitForSeconds(20f); var p = w.transform.position; Say(LightIsle.Up && LightIsle.Firm == all && Waters.Over(p, out hot) < p.y, "by day it stays while somebody stands on it"); yield return Shot("isle-5-by-day");
            // Set down there again, as from a save.
            yield return Put(isle + Vector3.up * 0.1f, 0f); p = w.transform.position; Say(Waters.Over(p, out hot) < p.y, "set down there again, they stand dry, " + Vector3.Distance(p, isle).ToString("0.0") + " m from its middle");
            // On the bank between, and back.
            way.Reverse(); bool back = false; Vector3 gap = Vector3.zero; float widest = 0f; for (int i = 1; i < way.Count; i++) { float d = Flat(way[i], way[i - 1]); if (i > 1 && d > widest) { widest = d; gap = (way[i] + way[i - 1]) * 0.5f; } }
            if (widest > 6f) { yield return Put(gap + Vector3.up * 0.8f, 0f); yield return new WaitForSeconds(15f); Say(LightIsle.Up && LightIsle.Firm == all, "nor does it go while they are on the bank behind the bridge"); yield return Put(isle + Vector3.up * 0.1f, 0f); }
            way.Add(end); yield return Along(way, ok => back = ok, d => deepest = d); Say(back, "one walks back to the causeway" + (back ? "" : ", but stops at " + w.transform.position.ToString("0.0")));
            if (!back) yield return Put(end + Vector3.up * 0.3f, 0f); yield return Until(() => LightIsle.Seen == 0, 40f); p = w.transform.position; Say(LightIsle.Seen == 0 && LightIsle.Firm == 0, "then it goes, " + LightIsle.Seen + " pieces are left"); Say(Waters.Over(p, out hot) - p.y < 0.2f, "and they stand dry on the causeway");
            // Put there by day with the land already in, as after a lost fight.
            LightIsle.wish = -1; k.clock.hour = 12f; yield return new WaitForSeconds(1f); int before = LightIsle.Seen; yield return Put(isle + Vector3.up * 0.1f, 0f); p = w.transform.position;
            Say(before == 0 && LightIsle.Firm == all && Waters.Over(p, out hot) < p.y && Flat(p, isle) < 6f, "put on the rock by day, they find it up: " + LightIsle.Firm + " of " + all + ", " + Flat(p, isle).ToString("0.0") + " m from its middle");
            yield return Put(end + Vector3.up * 0.3f, 0f); yield return Until(() => LightIsle.Seen == 0, 40f); before = LightIsle.Seen; yield return Put(gap + Vector3.up * 0.8f, 0f); Say(widest > 6f && before == 0 && LightIsle.Firm == all, "put on the bank by day, they find the way back up: " + LightIsle.Firm + " of " + all + ", and " + before + " before");
            // The shore south of the rock is another one.
            yield return Put(end + Vector3.up * 0.3f, 0f); yield return Until(() => LightIsle.Seen == 0, 40f); yield return Put(new Vector3(3585f, isle.y + 1f, 5475f), 0f); p = w.transform.position; Say(LightIsle.Seen == 0, "on the shore south of the rock (" + p.ToString("0") + ") nothing comes up by day");
            // Their beast left on the rock, and they far away until the land has gone.
            var beast = k.rig.mount;
            if (beast == null) said.Add("LOOK no beast here: one left on the rock was not tried");
            else
            {
                Sites.Site far = null; yield return Go("soulValley", "reflectionlessPool", x => far = x); yield return Until(() => LightIsle.Pieces == 0, 60f); int gone = LightIsle.Pieces; beast.ReturnTo(isle, Quaternion.identity); int most = 0;
                k.rig.ReturnNear(end + Vector3.up * 0.3f, s.yaw); yield return null; float till = Time.realtimeSinceStartup + 90f; while (k.rig.Holding && Time.realtimeSinceStartup < till) { most = Mathf.Max(most, LightIsle.Firm); yield return null; } w.enabled = true;
                Say(far != null && gone == 0 && most == all, "a beast left on the rock finds it up when the land comes in again: " + most + " of " + all);
            }
            LightIsle.wish = 0; k.clock.hour = 10f; said.Add("LOOK steepest step on the way " + steep.ToString("0.00") + " m (over the rock's own edge it is climbed in four)");
        }

        static float Flat(Vector3 a, Vector3 b) { a.y = b.y = 0f; return Vector3.Distance(a, b); }

        /// <summary>On foot from one point to the next. It fails where they come no nearer for four seconds.</summary>
        IEnumerator Along(List<Vector3> way, Action<bool> came, Action<float> deepest)
        {
            float most = 0f; bool good = true, hot;
            foreach (var to in way)
            {
                float near = float.MaxValue, since = Time.time; w.steerTo = to; w.steerRun = false;
                while (Flat(w.transform.position, to) > 0.6f)
                {
                    yield return null; var p = w.transform.position; most = Mathf.Max(most, Waters.Over(p, out hot) - p.y); float d = Flat(p, to); if (d < near - 0.05f) { near = d; since = Time.time; }
                    if (Time.time - since > 4f) { good = false; break; }
                }
                if (!good) break;
            }
            w.steerTo = null; came(good); deepest(most);
        }

        // ---------------------------------------------------------------- the night sky

        /// <summary>How many points of the picture are as bright as the moon.</summary>
        IEnumerator Lit(Action<int> many)
        {
            yield return new WaitForEndOfFrame(); var t = ScreenCapture.CaptureScreenshotAsTexture(); int n = 0; foreach (var c in t.GetPixels32()) if (c.r + c.g + c.b > 420) n++; Destroy(t); many(n);
        }

        IEnumerator Sky()
        {
            var e = Heavens.Here; Say(e != null, "the night sky is awake"); var gate = Array.Find(k.places, q => q.region == "azureFoothills"); if (gate == null) yield break; yield return Put(gate.at, gate.facing);
            var told = k.Engine.SkyOver(Weather.Here.region); Say(told != null && told["feast"] != null, "the engine says which festival it is today: " + (told != null && told["feast"] != null ? "\"" + told["feast"].AsString() + "\"" : "it does not say"));
            k.clock.hour = 23f; var follow = k.rig.follow; follow.enabled = false; var moon = Quaternion.Euler(52f, 120f, 0f) * Vector3.back; // where DayHours has it by night
            follow.transform.SetPositionAndRotation(w.transform.position + Vector3.up * 40f, Quaternion.LookRotation(moon)); yield return new WaitForSeconds(3f); int plain = 0, great = 0; yield return Lit(n => plain = n); yield return Shot("sky-1-moon-as-ever");
            Heavens.wishMoon = true; yield return new WaitForSeconds(1f); yield return Lit(n => great = n); yield return Shot("sky-2-great-moon"); Say(plain > 0 && great > plain * 2, "the great moon is wider: " + great + " bright points, " + plain + " on another night");
            Heavens.wishMoon = false; Heavens.wishShower = true; follow.transform.rotation = Quaternion.Euler(-38f, 300f, 0f); yield return new WaitForSeconds(1f); Say(e != null && e.Shower > 0.99f, "stars fall at eleven at night"); yield return Frames(); float with = middle;
            for (int i = 0; i < 12; i++) yield return Shot("sky-3-falling-" + i.ToString("00")); said.Add("LOOK a falling star has to be seen in one of the twelve pictures sky-3-falling");
            Heavens.wishShower = false; yield return new WaitForSeconds(0.5f); yield return Frames(); said.Add("TIME under the falling stars: middle frame " + with.ToString("0.00") + " ms, " + middle.ToString("0.00") + " ms without");
            Heavens.wishMoon = Heavens.wishShower = true; k.clock.hour = 12f; yield return new WaitForSeconds(1f); Say(e != null && e.Shower == 0f && e.Moon == 0f, "neither by day"); Heavens.wishMoon = Heavens.wishShower = false; k.clock.hour = 10f; follow.enabled = true; yield return null;
        }

        // ---------------------------------------------------------------- a place found before

        IEnumerator Known(Sites.Site s, Action<bool> said_) { bool back = false, done = false; k.Engine.Beside(s.kind, s.id, a => { back = true; done = a != null && Hunts.B(a, "done"); }); yield return Until(() => back, 5f); said_(done); }

        IEnumerator ComeBack()
        {
            var gate = Array.Find(k.places, q => q.region == "azureFoothills"); if (gate == null) { Say(false, "there is a way into the Foothills"); yield break; } yield return Put(gate.at, gate.facing);
            yield return Until(() => Sites.Here != null && Land.Now != null && Land.Now.id == "azureFoothills", 30f); if (Sites.Here == null) { Say(false, "the Foothills have their places"); yield break; }
            int tried = 0;
            foreach (var s in Sites.Here.sites)
            {
                if (s.kind != "hidden" && s.kind != "secret") continue; bool before = false, after = false; yield return Known(s, d => before = d);
                yield return Put(s.stand, s.yaw); yield return Until(() => Returns.Here != null && Returns.Here.Near(s.id), 5f); yield return new WaitForSeconds(3f);
                if (!before && s.kind == "secret") for (int i = 0; i < 4 && !after; i++) { yield return Until(() => Folk.Here.Says && Folk.Here.Near_ == "secret|" + s.id, 3f); if (Folk.Here.Near_ == "secret|" + s.id && !Stories.Before()) Folk.Press(); yield return new WaitForSeconds(1.5f); yield return Known(s, d => after = d); }
                yield return Known(s, d => after = d); k.Hud.CloseAll(); bool stones = Returns.Here != null && Returns.Here.Stones(s.id) != null;
                if (!before) Say(!stones, s.id + (after ? " is found now, and has no stones yet" : " is not found, and has no stones")); if (!after) continue;
                tried++; if (!before) { var away = Array.Find(k.places, q => q.region == gate.region && !q.underground && Vector3.Distance(q.at, s.stand) > 200f); if (away == null) { Say(false, "there is somewhere to go from " + s.id); continue; } yield return Put(away.at, away.facing); yield return Until(() => Returns.Here == null || !Returns.Here.Near(s.id), 5f); yield return Put(s.stand, s.yaw); yield return new WaitForSeconds(5f); stones = Returns.Here != null && Returns.Here.Stones(s.id) != null; }
                Say(stones, s.id + " was found before, and has its stones" + (stones ? ", " + Vector3.Distance(Returns.Here.Stones(s.id).transform.position, s.stand).ToString("0.0") + " m from where one stands" : "")); yield return Shot("return-" + s.id);
            }
            if (tried == 0) Say(false, "one place of the Foothills could be found and come back to");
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
                k.clock.hour = 23f; yield return new WaitForSeconds(10f); yield return Until(() => b.Tried > 100f && b.Tried >= b.Length - 8f, 30f); Say(b.Tried > 100f && b.Tried >= b.Length - 8f && b.Blocked < 0f, land + ": the way out is " + b.Length.ToString("0") + " m, " + b.Tried.ToString("0") + " of it tried, " + (b.Blocked < 0f ? "nothing in it" : "something in it after " + b.Blocked.ToString("0") + " m"));
                if (land == "leviathanCoast")
                {
                    said.Add("LOOK " + land + ": the boats lie " + (b.Outside ? "outside the Sea Gate, for its harbour is shut by a bar of sand" : "at the pier, and go out through the Sea Gate"));
                    var tower = Array.Find(k.places, q_ => q_.region == land && q_.id == "northTower"); if (b.Outside && tower != null) { yield return Put(tower.at, tower.facing); yield return new WaitForSeconds(2f); } // from the pier nobody is near enough to see who is in them
                }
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
            yield return new WaitForEndOfFrame(); var big = pool.Picture; int x = big.width / 2, y = big.height / 2; /* at a quarter of its size the cultivator was 23 points in all, too few to tell by */ var small = RenderTexture.GetTemporary(x, y, 0, RenderTextureFormat.ARGBFloat, RenderTextureReadWrite.Linear); Graphics.Blit(big, small);
            var was = RenderTexture.active; RenderTexture.active = small; var t = new Texture2D(x, y, TextureFormat.RGBAFloat, false, true); t.ReadPixels(new Rect(0, 0, x, y), 0, 0); RenderTexture.active = was; RenderTexture.ReleaseTemporary(small);
            seen(t.GetPixels()); Destroy(t);
        }

        static int Differ(Color[] a, Color[] b) { int n = 0; for (int i = 0; i < a.Length && i < b.Length; i++) if (Mathf.Abs(a[i].r - b[i].r) + Mathf.Abs(a[i].g - b[i].g) + Mathf.Abs(a[i].b - b[i].b) > 0.03f) n++; return n; }
    }
}
