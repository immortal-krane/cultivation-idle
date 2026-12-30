// How a ground's animals live while nobody hunts them, in the packaged game (Herd.Life.cs):
//
//   AscendantDao.exe -savecheck herdlife -testcultivator -account <dir> -out <dir> [-land willowmere] [-shots]
//   the same with -plainherd: no small ones, none about by night alone, none gives way. The lines marked (young), (night) and (way) must say FAIL.
//   The same with -dullherd: they only wander and graze. Then the lines marked (new) must say FAIL, or this check sees nothing.
//
// Eight to fifteen minutes. savecheck-herdlife.txt: PASS, FAIL, LOOK (it could not be tried here, or a picture has to judge) or TIME. A hunter creeps up, rushes and gives up,
// and nothing is wounded by it; they drink where there is water; some sleep, and wake to you from as far off as by day;
// the others start when one is struck; and there are four of them on every ground, all the time.
using System;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class HerdLifeTour : MonoBehaviour
    {
        SaveKeeper k; Walker w; Hunts h; string dir; bool shots, watching; readonly List<string> said = new List<string>(); readonly List<float> frames = new List<float>();
        readonly Dictionary<Herd.Doing, int> began = new Dictionary<Herd.Doing, int>(); readonly Dictionary<Quarry, Herd.Doing> was = new Dictionary<Quarry, Herd.Doing>(); readonly Dictionary<Quarry, Vector3> at = new Dictionary<Quarry, Vector3>();
        int fewest, most, fights, hurt, strays, jumps; float closest; string worst = "";

        int stood; // how often a big one turned on a hunter
        void Say(bool good, string what) { said.Add((good ? "PASS " : "FAIL ") + what); }
        IEnumerator Until(Func<bool> so, float seconds) { float end = Time.realtimeSinceStartup + seconds; while (!so() && Time.realtimeSinceStartup < end) yield return null; }
        IEnumerator Shot(string what) { if (!shots) yield break; ScreenCapture.CaptureScreenshot(Path.Combine(dir, "herdlife-" + what + ".png")); yield return new WaitForSeconds(0.4f); }
        static float Flat(Vector3 a, Vector3 b) { a.y = b.y = 0f; return Vector3.Distance(a, b); }
        int Began(Herd.Doing what) { int n; return began.TryGetValue(what, out n) ? n : 0; }
        void End(string file) { Herd.wish = Herd.Doing.Nothing; File.WriteAllText(file, string.Join("\n", said) + "\n"); Application.Quit(said.Exists(s => s.StartsWith("FAIL")) ? 1 : 0); }
        static bool Creeper(Quarry q) => q.Alive && !q.breed.king && q.beast.way == Beast.Way.Prowls && q.beast.plan != Beast.Plan.Bones && q.beast.hover <= 0f;
        static bool Grazer(Quarry q) => q.Alive && !q.breed.king && q.beast.way == Beast.Way.Grazes && q.beast.hover <= 0f;
        static bool Lying(Quarry q) { return q.Alive && q.doing == Herd.Doing.Sleeps; }

        /// <summary>Every frame, after the herd has moved.</summary>
        void LateUpdate()
        {
            if (!watching || h.Herd == null) return; frames.Add(Time.unscaledDeltaTime * 1000f); var all = h.Herd.all; int n = all.Count(q => q.Alive && !q.breed.king); fewest = Mathf.Min(fewest, n); most = Mathf.Max(most, n);
            foreach (var q in all)
            {
                if (!q.Alive) continue; if (q.Fights) fights++; if (q.part < 1f) hurt++; Herd.Doing before; was.TryGetValue(q, out before); if (q.doing != before && q.doing != Herd.Doing.Nothing) { began[q.doing] = Began(q.doing) + 1; if (q.doing == Herd.Doing.Looks && before != Herd.Doing.Bolts && Grazer(q) && all.Exists(o => o.doing == Herd.Doing.Bolts && Creeper(o) && Herd.StandsTo(o, q))) stood++; } was[q] = q.doing;
                if (!q.breed.king && Flat(q.At, h.Herd.ground.at) > h.Herd.rules.radius + 8f) { strays++; worst = q.breed.id + " " + Flat(q.At, h.Herd.ground.at).ToString("0") + " m from the middle"; }
                Vector3 old; if (at.TryGetValue(q, out old) && Flat(old, q.At) > 0.2f + 6f * Mathf.Min(Time.deltaTime, 0.1f)) { jumps++; worst = q.breed.id + " jumped " + Flat(old, q.At).ToString("0.0") + " m"; } at[q] = q.At;
                if (q.doing == Herd.Doing.Rushes && q.after != null && q.after.Alive) closest = Mathf.Min(closest, Flat(q.At, q.after.At) - q.beast.half - q.after.beast.half);
            }
        }
        void Watch() { began.Clear(); was.Clear(); at.Clear(); frames.Clear(); fewest = 99; most = fights = hurt = strays = jumps = 0; closest = 99f; stood = 0; worst = ""; watching = true; }
        void Told(string when)
        {
            watching = false; frames.Sort(); Say(fewest == 4 && most == 4, when + ": four animals all the time (" + fewest + " to " + most + ")");
            Say(fights == 0 && hurt == 0 && strays == 0 && jumps == 0, when + ": no fight, no wound, none off its ground, none jumps" + (worst != "" ? "; the last " + worst : "") + (fights + hurt > 0 ? "; " + fights + " frames of fighting, " + hurt + " of a wound" : ""));
            if (frames.Count > 0) said.Add("TIME " + when + ": middle frame " + frames[frames.Count / 2].ToString("0.0") + " ms, slowest " + frames[frames.Count - 1].ToString("0.0"));
        }

        IEnumerator Put(Vector3 to, Vector3 look)
        {
            var d = look - to; float yaw = Mathf.Atan2(d.x, d.z) * Mathf.Rad2Deg; k.rig.ReturnNear(to, yaw); yield return null; yield return Until(() => !k.rig.Holding, 90f); w.enabled = true; k.rig.follow.yaw = yaw; k.rig.follow.pitch = 14f; yield return new WaitForSeconds(0.6f);
        }

        /// <summary>Beside a ground, too far off for anything there to mind them, with its four awake.</summary>
        IEnumerator By(Sites.Site s)
        {
            Vector3 to = s.at + Vector3.forward * 34f; float best = float.MaxValue; // where the ground is most nearly level with it
            for (int a = 0; a < 360; a += 30) { var p = s.at + Quaternion.Euler(0, a, 0) * Vector3.forward * 34f; RaycastHit hit; bool hot; if (!Physics.Raycast(p + Vector3.up * 25f, Vector3.down, out hit, 50f, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore) || !(hit.collider is TerrainCollider) || Waters.Over(hit.point, out hot) > hit.point.y) continue; float off = Mathf.Abs(hit.point.y - s.at.y); if (off < best) { best = off; to = hit.point; } }
            yield return Put(to, s.at); yield return Until(() => h.Herd != null && h.Herd.ground.id == s.id && h.Herd.all.Count(q => !q.breed.king) >= 4 && h.Herd.Looked, 40f); yield return new WaitForSeconds(1f);
        }

        /// <summary>The small one, those about by night, and those that give way (Herd.Young.cs). Southern Wilds has all three on one ground: -land southernWilds.</summary>
        IEnumerator Newer(Land land, NamedPlace gate)
        {
            Sites.Site mother = null, late = null, any = null; string[] bears = { "ironbackBoar", "stonehornRam", "ancientTusker" }, nights = { "dustJackal", "mirageFox", "corpseSpider", "canopyWeaver", "shadowTiger", "guCentipede", "sandViper", "emberScorpion", "glassScorpion" };
            foreach (var s in land.sites.sites.Where(s => s.kind == "hunt")) { yield return By(s); if (h.Herd == null) continue; if (h.Herd.breeds.Exists(b => !b.king && bears.Contains(b.id))) mother = s; if (h.Herd.breeds.Exists(b => !b.king && nights.Contains(b.id))) late = s; if (h.Herd.breeds.Exists(b => !b.king && b.Made != null && b.Made.plan != Beast.Plan.Bones && b.Made.way != Beast.Way.Keeps)) any = s; }
            bool may = h.Refused.Length == 0;

            if (mother == null) said.Add("LOOK (young) no kind of this land has small ones: try -land southernWilds");
            else
            {
                Herd.wishYoung = true; for (int i = 0; i < 8; i++) { yield return Put(gate.at, gate.at + Vector3.forward); yield return Until(() => h.Herd == null, 5f); yield return By(mother); if (h.Herd != null && (h.Herd.Young != null || Route.Flag("-plainherd") && h.Herd.all.Exists(q => bears.Contains(q.breed.id)))) break; }
                Herd.wishYoung = false; var y = h.Herd != null ? h.Herd.Young : null; var g = y != null ? h.Herd.Grown : null; Say(y != null, "(young) " + mother.name + ": " + (y != null ? "a " + g.breed.id + " has a small one" : "no small one came"));
                if (y != null)
                {
                    Say(!h.Herd.all.Contains(y) && h.Herd.all.Count(q => q.Alive && !q.breed.king) == 4, "it is not one of the four that are hunted"); Watch(); yield return new WaitForSeconds(40f); Say(y.beast != null && Flat(y.At, g.At) < 12f, "after forty seconds it is " + (y.beast != null ? Flat(y.At, g.At).ToString("0.0") + " m from the grown one" : "gone")); Told("with a small one");
                    if (!may) said.Add("LOOK (young) this cultivator may not hunt here: what it does before you was not tried");
                    else
                    {
                        float edge = h.Herd.rules.aggro - Herd.Bodies + 3f, end = Time.realtimeSinceStartup + 60f; while (Time.realtimeSinceStartup < end && g.Alive && g.mode == Quarry.Mode.Roam && g.Edge(w.transform.position) > edge) { w.steerTo = g.At; w.steerRun = false; yield return null; } w.steerTo = null; yield return new WaitForSeconds(5f);
                        var a = w.transform.position - g.At; var b = y.At - g.At; a.y = b.y = 0f; float turn = Vector3.Angle(a, b); k.rig.follow.yaw = Mathf.Atan2(-a.x, -a.z) * Mathf.Rad2Deg; yield return Shot("5-between");
                        if (g.mode != Quarry.Mode.Roam) said.Add("LOOK (young) another matter came between: the grown one is at " + g.mode); else Say(turn > 120f && Vector3.Angle(g.beast.transform.forward, a) < 40f, "(young) it stands between: the small one is " + turn.ToString("0") + " degrees round from you");
                        g.part = 0f; h.Herd.Fell(g); yield return new WaitForSeconds(2f); k.rig.follow.yaw += 180f; yield return Until(() => h.Herd == null || h.Herd.Young == null, 40f); Say(h.Herd == null || h.Herd.Young == null, "the grown one down, the small one runs off and is gone once out of sight");
                    }
                }
            }

            if (late == null) said.Add("LOOK (night) no kind of this land is about by night alone: try -land southernWilds or redDust");
            else
            {
                k.clock.hour = 12f; for (int i = 0; i < 8; i++) { yield return Put(gate.at, gate.at + Vector3.forward); yield return Until(() => h.Herd == null, 5f); yield return By(late); if (h.Herd != null && h.Herd.all.Exists(q => nights.Contains(q.breed.id))) break; }
                bool One(Quarry q) => Lying(q) && nights.Contains(q.breed.id); Herd.wish = Herd.Doing.Sleeps; yield return Until(() => h.Herd != null && h.Herd.all.Exists(One), 120f); var one = h.Herd != null ? h.Herd.all.Find(One) : null; Say(one != null, "(night) at noon " + (one != null ? "a " + one.breed.id + " lies asleep" : "none of the night kinds lies down"));
                if (one != null) { var d = one.At - w.transform.position; k.rig.follow.yaw = Mathf.Atan2(d.x, d.z) * Mathf.Rad2Deg; yield return new WaitForSeconds(3f); yield return Shot("6-asleep-at-noon"); }
                k.clock.hour = 23f; yield return new WaitForSeconds(140f); Say(h.Herd != null && !h.Herd.all.Exists(One), "(night) at eleven at night none of the night kinds lies down"); Herd.wish = Herd.Doing.Nothing; k.clock.hour = 12f;
            }

            if (any == null || !may) said.Add("LOOK (way) nobody here to give way, or this cultivator may not hunt here");
            else
            {
                yield return Put(gate.at, gate.at + Vector3.forward); yield return Until(() => h.Herd == null, 5f); yield return By(any); Quarry it = null; if (h.Herd != null) it = h.Herd.all.Where(q => q.Alive && !q.breed.king && q != h.Herd.Grown && q.beast.plan != Beast.Plan.Bones && q.beast.way != Beast.Way.Keeps && q.doing != Herd.Doing.Sleeps).OrderBy(q => Flat(q.At, w.transform.position)).FirstOrDefault();
                if (it == null) said.Add("LOOK (way) none of the four at " + any.name + " is a kind that gives way");
                else
                {
                    float gave = 0f, met = -1f, end = Time.realtimeSinceStartup + 60f, limit = it.breed.shy ? 7f : h.Herd.rules.aggro; while (Time.realtimeSinceStartup < end && it.Alive && met < 0f) { it.breed.strength = Herd.FarWeaker; if (Time.time < it.givesTill) gave += Time.deltaTime; if (it.mode != Quarry.Mode.Roam) met = it.Edge(w.transform.position) + Herd.Bodies; w.steerTo = it.At; w.steerRun = false; yield return null; }
                    w.steerTo = null; Say(gave > 0.5f, "(way) a " + it.breed.id + " far weaker than you walked out of your way for " + gave.ToString("0.0") + " s"); Say(met > limit - 0.8f && met < limit + 0.3f, "walked after, it minded you at " + met.ToString("0.0") + " m, as ever (" + limit.ToString("0.0") + ")");
                }
            }
        }

        public IEnumerator Run(SaveKeeper keeper, string file)
        {
            k = keeper; w = k.rig.walker; h = Hunts.Here; dir = Path.GetDirectoryName(file); shots = Route.Flag("-shots"); yield return Until(() => k.Living && !k.rig.Holding, 120f);
            if (h == null || !k.Engine.Hunts) { Say(false, "no hunts in this build"); End(file); yield break; }
            k.Hud.CloseAll(); k.Engine.DismissAway(); k.clock.running = false; k.clock.hour = 12f; if (Weather.Here != null) Weather.Here.Hold("clear"); string region = Route.Arg("-land") ?? "azureFoothills"; var gate = k.Spot(region, SaveKeeper.Arrival);
            if (gate == null) { Say(false, "no land " + region + " in this build"); End(file); yield break; }
            yield return Put(gate.at, gate.at + Vector3.forward); yield return Until(() => Land.Of(region) != null, 60f); yield return new WaitForSeconds(2f); var land = Land.Of(region); if (land == null || land.sites == null) { Say(false, region + " did not come in"); End(file); yield break; }

            // Every ground of the land: its four, and where they can drink.
            Sites.Site wet = null, hunted = null; int unlooked = 0;
            foreach (var s in land.sites.sites.Where(s => s.kind == "hunt"))
            {
                yield return By(s); if (h.Herd == null || h.Herd.ground.id != s.id) { Say(false, s.name + " did not wake"); continue; }
                if (!h.Herd.Looked) unlooked++;
                said.Add("LOOK " + s.name + ": " + string.Join(", ", h.Herd.all.Select(q => q.breed.id)) + "; " + h.Herd.Banks + " places to drink"); if (wet == null && h.Herd.Banks > 0) wet = s;
                if (hunted == null && h.Herd.breeds.Exists(b => b.Made != null && !b.king && b.Made.way == Beast.Way.Prowls && b.Made.plan != Beast.Plan.Bones && b.Made.hover <= 0f) && h.Herd.breeds.Exists(b => b.Made != null && !b.king && b.Made.way == Beast.Way.Grazes && b.Made.hover <= 0f)) hunted = s;
            }

            Say(unlooked == 0, "(new) every ground that woke has looked for water, with its land in" + (unlooked > 0 ? ": " + unlooked + " never did" : ""));

            // A hunter and what it is after. Which four come is chance: away and back until both kinds are among them.
            if (hunted == null) said.Add("LOOK no ground here has both a hunter and a grazer: creeping up not tried");
            else
            {
                bool both = false, fit = false; bool Pair() => h.Herd != null && h.Herd.all.Exists(q => Creeper(q) && h.Herd.all.Exists(o => o != q && Herd.Hunted(q, o)));
                k.clock.hour = 18.5f; yield return Put(gate.at, gate.at + Vector3.forward); yield return Until(() => h.Herd == null, 5f); // the tiger and the great spider sleep by day (Herd.Young.cs)
                for (int i = 0; i < 8; i++) { yield return By(hunted); both |= h.Herd != null && h.Herd.all.Exists(Creeper) && h.Herd.all.Exists(Grazer); if (fit = Pair()) break; yield return Put(gate.at, gate.at + Vector3.forward); yield return Until(() => h.Herd == null, 5f); }
                if (!fit && both) Say(false, "(new) a hunter and a grazer came together, and no hunter there goes for any grazer"); // so it was at Hunters' Trails and the Cloud-Sea Ledges; -nostandsto must say this there
                else if (!fit) said.Add("LOOK (new) eight times no hunter came together with a grazer: creeping up NOT TRIED here, and not proven");
                else
                {
                    Herd.wish = Herd.Doing.Creeps; Watch(); yield return Until(() => Began(Herd.Doing.Creeps) > 0, 90f); var one = h.Herd.all.Find(q => q.doing == Herd.Doing.Creeps); if (one != null) { var d = one.At - w.transform.position; k.rig.follow.yaw = Mathf.Atan2(d.x, d.z) * Mathf.Rad2Deg; yield return new WaitForSeconds(1.5f); yield return Shot("1-creeps"); }
                    int Met() => Began(Herd.Doing.Rushes) + stood; yield return Until(() => Met() > 0, 90f); yield return new WaitForSeconds(0.5f); yield return Shot(stood > 0 ? "2-stands" : "2-rushes"); yield return Until(() => Met() > 1, 90f); yield return new WaitForSeconds(5f);
                    Say(Began(Herd.Doing.Creeps) > 0 && Met() > 0 && Began(Herd.Doing.Bolts) > 0, "(new) a hunter crept up " + Began(Herd.Doing.Creeps) + " times, rushed " + Began(Herd.Doing.Rushes) + ", a big one turned on it " + stood + ", and one of the two ran " + Began(Herd.Doing.Bolts));
                    if (Began(Herd.Doing.Rushes) > 0) Say(closest > 1.2f, "it never got to it: " + closest.ToString("0.0") + " m between them at the least"); Told("the hunt"); Herd.wish = Herd.Doing.Nothing;
                }
                k.clock.hour = 12f;
            }

            // Down to the water.
            if (wet == null) said.Add("LOOK no ground of this land has water to drink from: try -land willowmere");
            else
            {
                yield return By(wet); bool may = h.Herd != null && h.Herd.all.Exists(q => q.Alive && (q.beast.way == Beast.Way.Grazes || q.beast.way == Beast.Way.Prowls) && (q.beast.plan == Beast.Plan.Legs || q.beast.plan == Beast.Plan.Slither));
                if (!may) said.Add("LOOK none of the four at " + wet.name + " is a kind that drinks");
                else
                {
                    Herd.wish = Herd.Doing.Drinks; Watch(); yield return Until(() => Began(Herd.Doing.Drinks) > 0, 240f); var one = h.Herd.all.Find(q => q.doing == Herd.Doing.Drinks); if (one != null) { var d = one.At - w.transform.position; k.rig.follow.yaw = Mathf.Atan2(d.x, d.z) * Mathf.Rad2Deg; }
                    yield return new WaitForSeconds(1.5f); yield return Shot("3-drinks"); Say(one != null, "(new) at " + wet.name + " " + (one != null ? "a " + one.breed.id + " drinks, " + Flat(one.At, wet.at).ToString("0") + " m from the middle" : "none went to drink in 240 s")); Told("the drinking"); Herd.wish = Herd.Doing.Nothing;
                }
            }

            // Night: some lie down; and one that sleeps minds you from as far off as one that is awake.
            var ground = hunted ?? wet ?? land.sites.sites.FirstOrDefault(s => s.kind == "hunt"); if (ground == null) { End(file); yield break; }
            yield return By(ground); k.clock.hour = 23f; Herd.wish = Herd.Doing.Sleeps; Watch(); yield return Until(() => h.Herd != null && h.Herd.all.Exists(Lying), 120f); var asleep = h.Herd != null ? h.Herd.all.Find(Lying) : null; yield return new WaitForSeconds(4f); Told("the night");
            Say(asleep != null, "(new) at eleven at night " + (asleep != null ? "a " + asleep.breed.id + " lies asleep" : "none lies down"));
            if (asleep != null && h.Refused.Length == 0)
            {
                var to = asleep.At - w.transform.position; to.y = 0f; k.rig.follow.yaw = Mathf.Atan2(to.x, to.z) * Mathf.Rad2Deg; yield return Shot("4-asleep"); float edge = -1f, limit = asleep.breed.shy ? 7f - Herd.Bodies : h.Herd.rules.aggro - Herd.Bodies, end = Time.realtimeSinceStartup + 30f;
                while (Time.realtimeSinceStartup < end && asleep.Alive && edge < 0f) { w.steerTo = asleep.At; w.steerRun = false; if (asleep.mode != Quarry.Mode.Roam) edge = asleep.Edge(w.transform.position); yield return null; }
                w.steerTo = null; Say(edge > limit - 0.8f && edge < limit + 0.3f, "walked up to, it wakes at " + edge.ToString("0.0") + " m from its side, as by day (" + limit.ToString("0.0") + ")"); yield return new WaitForSeconds(0.6f); Say(asleep.doing == Herd.Doing.Nothing, "and is on its feet");
            }
            else if (asleep != null) said.Add("LOOK this cultivator may not hunt here: waking not tried");
            Herd.wish = Herd.Doing.Nothing; k.clock.hour = 12f;

            yield return Newer(land, gate);

            // One struck: the others start. The wound is only told to the herd here; whether a blow lands is the hunts check's to prove.
            yield return Put(gate.at, gate.at + Vector3.forward); yield return Until(() => h.Herd == null, 5f); yield return By(ground);
            if (h.Herd != null && h.Herd.all.Count(q => q.Alive && !q.breed.king) > 1)
            {
                var struck = h.Herd.all.First(q => q.Alive && !q.breed.king); var others = h.Herd.all.Where(q => q != struck && q.Alive && !q.breed.king && Flat(q.At, struck.At) < 27f).ToList(); int shy = others.Count(q => q.breed.shy); Watch();
                var before = others.Select(q => q.doing).ToList(); h.Herd.Wounded(struck, 0f); Say(others.Select(q => q.doing).SequenceEqual(before), "a blow that misses starts nobody"); struck.part = 0.95f; h.Herd.Wounded(struck, 0f); int ran = others.Count(q => q.doing == Herd.Doing.Bolts), looked = others.Count(q => q.doing == Herd.Doing.Looks); yield return new WaitForSeconds(0.7f); yield return Shot("5-start");
                if (others.Count == 0) said.Add("LOOK the others were too far off to start"); else Say(ran + looked == others.Count, "(new) one struck: of " + others.Count + " near it " + ran + " ran and " + looked + " looked");
                // A fight goes on: thirteen more wounds in some eight seconds. Nobody runs a second time for those.
                for (int i = 0; i < 13 && h.Herd != null && struck.Alive; i++) { struck.part = 0.92f - 0.03f * i; h.Herd.Wounded(struck, 0f); yield return new WaitForSeconds(0.6f); }
                watching = false; int bolted = Began(Herd.Doing.Bolts), chased = Began(Herd.Doing.Rushes) + stood; Say(bolted <= shy + chased, "fourteen wounds in some eight seconds: the " + shy + " shy ones near it ran " + bolted + " times in all" + (chased > 0 ? ", " + chased + " of them perhaps from a hunter" : "")); yield return new WaitForSeconds(4f);
                Say(h.Herd == null || others.TrueForAll(q => q.doing != Herd.Doing.Bolts), "and it passes");
            }
            End(file);
        }
    }
}
