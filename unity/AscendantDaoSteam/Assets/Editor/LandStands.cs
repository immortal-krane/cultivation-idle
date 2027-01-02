// What a land's plan puts down exactly, after everything the builder finds places for. None of it throws the builder's dice, so nothing that stands
// moves; without these keys a land is built as before.
//
//   "stands"   [{ set, things: [{ what, at: [east, north], face (the bearing its front looks), paved, late, height, size, up }] }]: any piece of the kit,
//              a "stage" (a landing of 11 m: `at` is on the bank, `face` over the water), or a trees/ or nature/ model (height, size).
//              `paved`: may stand on a street. `late`: a stall that keeps the latest hours. What has no room is told in the report and left out.
//   "quarters" [{ name, road, reach, herbs: [trades], craft: [trades]... }]: the houses along a street are dealt these trades, by the wares on their shelves
//   "views"    [{ from, to, half }]: no tree grows between the two; `half` is how wide on each side at the far end
//   "ditches"  [{ id, points, sluice (metres from one gate to the next) }]: a field ditch 0.7 m deep, in still lengths
//   things of "stands" with "wet": they stand in water, their foot that many metres over (or, below zero, under) its face; "lean" in degrees
//   "beds"     [{ at, half ([east, north]), many, high ([low, high]) }] or [{ along (a walk's id), many, high }]: reeds in open water, on both sides of a walk
//              and never on it. With "mouth": [east, north] they stand across it there too, but for a gap one pushes through
//   "pieces"   { "oreHeap": "oreHeapRed" }: a piece of the land's own in place of the common one, wherever that is put out
//   "wears"    { "tombMouth": "tombMouthTurf" }: how a piece looks in this land. It keeps its name, its size and its place
//   "lotus"    0: none grows wild here.   "woods": { "city": [kinds] }: these are swapped inside a walled city too
//   a walk's   "swap" [{ at, as }]: the length of a boardwalk nearest to `at` is this piece (boardwalkOpen where a bay hangs on, boardwalkGap where boards are gone);
//              "with": a piece of "stands" in the water within 8 m of it, without which the board is left as it was (the bay brings the rail)
//   a place's  "waystone": the stone where its path leaves the road stands only on the left as one goes to the place (1), only on the right (-1), or not at all (0)
//   things of "stands" with "on": "hmFrostHouseA": they belong to a building that stands. They go to the nearest of that model within 6 m of `at` ("within": another
//              reach) and take its place, height, turn, stretch and mirror; no ground of their own and no look for room. "off": [a, b] in that building's own frame, as in
//              an "about" (a along the model's +X, the left of its front; b metres in front), "turn" in degrees. `face` says nothing then
//   things of "stands" with "cut" (and "up": 0): a mouth in a rock wall by water. The ground is cut away under its hole, down to that many metres over the water beside it
//   "floor"    0 to 1: how thickly twigs, leaves, stumps, mushrooms and young trees are sown in the woods
using System.Collections.Generic;
using System.Linq;
using AscendantDao.Crossplay;
using AscendantDao.Game;
using UnityEngine;

namespace AscendantDao.EditorTools
{
    public static partial class FoothillsBuilder
    {
        // ------------------------------------------------------------------ stands

        static IEnumerable<KeyValuePair<string, JsonValue>> StandList()
        {
            var list = land.plan["stands"]; if (list == null) yield break;
            foreach (var s in list.Items) foreach (var t in s["things"].Items) yield return new KeyValuePair<string, JsonValue>(s["set"].AsString(), t);
        }
        static string ToldAt(string set, JsonValue t) { var a = t["at"].Items; return t["what"].AsString() + " (" + set + ") at " + a[0].Number.ToString("0.0") + " E, " + a[1].Number.ToString("0.0") + " N"; }
        static Vector2 LooksTo(JsonValue t) { return (U(Bearing(Num(t, "face", 180))) - U(Vector2.zero)).normalized; }
        static KitStreet.Variant AnyVariant(string name)
        {
            if (kitVars == null) { var log = new List<string>(); KitStreet.CopyKit(log); kitVars = KitStreet.LoadVariants(log); }
            return kitVars.Find(v => v.name == name);
        }
        static void ToldStands(string what, int put, List<string> none) { report.Add("  " + what + ": " + put + (none.Count > 0 ? "; NO ROOM FOR " + none.Count + ":" : "")); foreach (var s in none) report.Add("    " + s); }

        /// <summary>The pieces that are houses to the builder (a stall, a smithy, a well, a shrine), and the landings: with the lone places, before the ground is levelled under them.</summary>
        static void StandFeet()
        {
            wets = null; ons = null; standPads.Clear(); int put = 0, moved = 0; var none = new List<string>(); if (land.plan["stands"] == null) return;
            foreach (var s in StandList())
            {
                var t = s.Value; string what = t["what"].AsString(); var c = U(EN(t["at"])); var front = LooksTo(t); if (what.StartsWith("trees/") || what.StartsWith("nature/") || t["wet"] != null || t["on"] != null) continue;
                if (what == "stage") { if (Jetty(c, front)) put++; else none.Add(ToldAt(s.Key, t)); continue; }
                var v = AnyVariant(what); if (v == null) { none.Add(ToldAt(s.Key, t) + ": NOT IN THE KIT"); continue; } if (v.kit == "prop") continue;
                var f = new Foot { c = c, yaw = Mathf.Atan2(-front.y, front.x) * Mathf.Rad2Deg, w = v.w, d = v.d, height = 3f, roof = 1f, cat = "shrine", face = 1, fixedY = true, y = Hat(c.x, c.y), model = Drawn + what };
                bool opens = what == "smithyFront"; // it takes the place of the yard wall along its front
                var planned = c; bool ok = false; foreach (var by in Nudges) { if (ok) break; ok = true; c = planned + front * by.x + new Vector2(front.y, -front.x) * by.y; int na = Mathf.CeilToInt(v.w / 0.4f), nb = Mathf.CeilToInt(v.d / 0.4f); for (int ia = 0; ia <= na && ok; ia++) for (int ib = 0; ib <= nb && ok; ib++) // closer than a wall is thick
                    {
                        float a = ia / (float)na - 0.5f, b = ib / (float)nb - 0.5f; var q = c + Az(f.yaw) * v.w * a + front * v.d * b; int k = Cell(q.x, q.y);
                        ok = float.IsNaN(waterAt[k]) && (t["paved"] != null || roadAt[k] < 0.2f) && !feet.Exists(o => InFoot(o, q, 0.1f)) && !walls.Exists(o => InFoot(o, q, 0.1f)) && !fences.Exists(o => InFoot(o, q, 0.1f) && !(opens && Mathf.Abs(Vector2.Dot(Az(o.yaw), Az(f.yaw))) > 0.9f));
                    } }
                if (!ok) { none.Add(ToldAt(s.Key, t)); continue; } if (c != planned) { f.c = c; f.y = Hat(c.x, c.y); moved++; } if (opens) OpenWall(f, front);
                if (t["late"] != null) f.use = "late"; feet.Add(f); newFeet.Add(f); if (t["paved"] == null) standPads.Add(f); put++;
            }
            ToldStands("set down by the plan, as buildings and landings", put, none); if (moved > 0) report.Add("    " + moved + " of them a step beside the planned spot, off the street or a wall"); WetThings(true);
        }

        /// <summary>The yard walls that run along a shed's front, or up to 2.5 m before it, end at its sides.</summary>
        static void OpenWall(Foot f, Vector2 front)
        {
            var along = Az(f.yaw);
            for (int i = fences.Count - 1; i >= 0; i--)
            {
                var w = fences[i]; var axis = Az(w.yaw); if (Mathf.Abs(Vector2.Dot(axis, along)) <= 0.9f || Vector2.Distance(w.c, f.c) > w.w * 0.5f + f.w + f.d) continue; float lo = float.MaxValue, hi = float.MinValue;
                for (float t = -w.w * 0.5f; t <= w.w * 0.5f; t += 0.1f) { var o = w.c + axis * t - f.c; float out_ = Vector2.Dot(o, front); if (Mathf.Abs(Vector2.Dot(o, along)) < f.w * 0.5f && out_ > -f.d * 0.5f - 0.3f && out_ < f.d * 0.5f + 2.5f) { lo = Mathf.Min(lo, t); hi = Mathf.Max(hi, t); } }
                if (lo > hi) continue; fences.RemoveAt(i);
                foreach (var part in new[] { new Vector2(-w.w * 0.5f, lo), new Vector2(hi, w.w * 0.5f) })
                    if (part.y - part.x > 0.6f) fences.Add(new Foot { c = w.c + axis * ((part.x + part.y) * 0.5f), yaw = w.yaw, w = part.y - part.x, d = w.d, y = w.y, height = w.height, roof = w.roof, cat = w.cat, lot = w.lot });
            }
        }

        /// <summary>Where a building of the plan may stand when its own spot is over the street's edge or a yard wall by a hand's breadth: metres to its front and to its side, the nearest first.</summary>
        static readonly Vector2[] Nudges = (from x in new[] { 0f, -0.25f, -0.5f, -0.75f, -1f, 0.25f, 0.5f } from y in new[] { 0f, 1f, -1f, 2f, -2f, 3f, -3f } orderby Mathf.Abs(x) + Mathf.Abs(y) * 0.7f select new Vector2(x, y)).ToArray();

        static readonly List<Foot> standPads = new List<Foot>();

        /// <summary>The ground made level under them, last of all the pads and never within a metre of another's house: `fixedY` keeps the other pads and streets from minding them, so nothing that stood before moves.</summary>
        static void StandPads()
        {
            MouthCuts(); if (standPads.Count == 0) return; float most = 0f; var of = Vector2.zero;
            foreach (var f in standPads)
            {
                var ex = Ax(f.yaw); var ez = Az(f.yaw); float sum = 0, lo = float.MaxValue, hi = float.MinValue; int n = 0;
                for (float u = -0.5f; u <= 0.5f; u += 0.1f) for (float v = -0.5f; v <= 0.5f; v += 0.1f) { var p = f.c + ex * (u * f.d) + ez * (v * f.w); float h = Hat(p.x, p.y); sum += h; n++; lo = Mathf.Min(lo, h); hi = Mathf.Max(hi, h); }
                f.y = sum / n; if (hi - lo > most) { most = hi - lo; of = f.c; } float reach = (f.w + f.d) * 0.5f + 5f; var near = feet.FindAll(o => o != f && Vector2.Distance(o.c, f.c) < reach + (o.w + o.d) * 0.5f); near.AddRange(lots.FindAll(o => Vector2.Distance(o.c, f.c) < reach + (o.w + o.d) * 0.5f));
                for (float x = Mathf.Floor(f.c.x - reach); x <= f.c.x + reach; x++) for (float z = Mathf.Floor(f.c.y - reach); z <= f.c.y + reach; z++)
                    {
                        var p = new Vector2(x, z); int k = Cell(x, z); if (!float.IsNaN(waterAt[k])) continue; var o = p - f.c;
                        float away = Mathf.Max(Mathf.Abs(Vector2.Dot(o, ex)) - f.d * 0.5f - 1f, Mathf.Abs(Vector2.Dot(o, ez)) - f.w * 0.5f - 1f); if (away > 3f || away > -1f && roadAt[k] > 0.5f || near.Exists(q => InFoot(q, p, 1f))) continue;
                        field[k] = away <= 0 ? f.y : Mathf.Lerp(f.y, field[k], Mathf.SmoothStep(0, 1, away / 3f));
                    }
            }
            report.Add("  levelled under " + standPads.Count + " of them; the ground differed most, by " + most.ToString("0.0") + " m, at " + (-of.x).ToString("0") + " E, " + (-of.y).ToString("0") + " N");
        }

        /// <summary>The ground has no holes, so a mouth set into a cliff gets a cleft as wide as its hole and 3.6 m deep; its own rocks roof it. Water and what lies to either side stay as they are; a cliff counts as water at its foot (the water goes on under it), so the ground's own height is asked.</summary>
        static void MouthCuts()
        {
            if (land.plan["stands"] == null) return;
            foreach (var s in StandList())
            {
                var t = s.Value; if (t["cut"] == null || AnyVariant(t["what"].AsString()) == null) continue; var c = U(EN(t["at"])); var front = LooksTo(t); var side = new Vector2(front.y, -front.x); float level = float.NaN, near = 8f, deep = 0f; int cells = 0;
                for (int x = -8; x <= 8; x++) for (int z = -8; z <= 8; z++) { var o = new Vector2(x, z); float w = waterAt[Cell(c.x + x, c.y + z)]; if (float.IsNaN(w) || o.magnitude >= near || Vector2.Dot(o, front) < 0f) continue; near = o.magnitude; level = w; }
                if (float.IsNaN(level)) { report.Add("  " + ToldAt(s.Key, t) + ": NO WATER before it, so nothing is cut"); continue; }
                float sill = level + Num(t, "cut", 0.25f);
                for (float x = Mathf.Floor(c.x - 6f); x <= c.x + 6f; x++) for (float z = Mathf.Floor(c.y - 6f); z <= c.y + 6f; z++)
                    {
                        var o = new Vector2(x, z) - c; float ahead = Vector2.Dot(o, front); int k = Cell(x, z); if (!float.IsNaN(waterAt[k]) && field[k] < waterAt[k] + 0.3f || Mathf.Abs(Vector2.Dot(o, side)) > 1.2f || ahead < -3.6f || ahead > 4f) continue;
                        float y = ahead < 0.6f ? sill : Mathf.Lerp(sill, level + 0.05f, (ahead - 0.6f) / 2.4f); deep = Mathf.Max(deep, field[k] - y); field[k] = y; used[k] = 1; soilAt[k] = Mathf.Max(soilAt[k], 0.6f); cells++;
                    }
                report.Add("  " + ToldAt(s.Key, t) + ": " + cells + " m2 cut out for it, " + deep.ToString("0.0") + " m at the deepest, its sill " + (sill - level).ToString("0.00") + " m over the water");
            }
        }

        /// <summary>The rest, when everything else has been put out: each looks a stride along its own front for room before it is given up.</summary>
        static void StandProps()
        {
            int put = 0; var none = new List<string>(); if (land.plan["stands"] == null) return; var rnd = new System.Random(8841);
            foreach (var s in StandList())
            {
                var t = s.Value; string what = t["what"].AsString(); var c = U(EN(t["at"])); var front = LooksTo(t); var side = new Vector2(front.y, -front.x); if (what == "stage" || t["wet"] != null || t["on"] != null) continue;
                bool grown = what.StartsWith("trees/") || what.StartsWith("nature/"), up = t["up"] != null; var v = grown ? null : AnyVariant(what); if (!grown && (v == null || v.kit != "prop")) continue; float r = grown ? 0.4f : Mathf.Clamp(Mathf.Min(v.w, v.d) * 0.45f, 0.2f, 1.2f); bool done = false;
                foreach (float step in up ? new[] { 0f } : new[] { 0f, 0.8f, -0.8f, 1.6f, -1.6f })
                {
                    var q = c + side * step; int k = Cell(q.x, q.y); if (!up && (!float.IsNaN(waterAt[k]) || t["paved"] == null && roadAt[k] > 0.2f || NoRoom(q, r) || dress.Exists(d => (new Vector2(d.at.x, d.at.z) - q).magnitude < r + Mathf.Min(d.v.w, d.v.d) * 0.45f) || ByPlant(q, r))) continue;
                    if (what.StartsWith("trees/")) Grow(what, q, Num(t, "height", 7), rnd); else if (grown) Grow(what, q, Num(t, "size", 1), rnd, -0.05f);
                    else { float yaw = YawOfDir(front); if (up) Stand(what, q, yaw, Hat(q.x, q.y) + Num(t, "up", 0)); else Stand(what, q, yaw); }
                    put++; done = true; break;
                }
                if (!done) none.Add(ToldAt(s.Key, t));
            }
            ToldStands("set down by the plan, as things", put, none); OnThings();
        }

        // ------------------------------------------------------------------ on a building that stands

        struct OnThing { public KitStreet.Variant v; public KitPick of; public Vector3 off; public float turn; }
        static List<OnThing> ons;

        /// <summary>The mouths of the sect's forges and furnaces were drawn as flat orange boards. Each gets a deep one with coals and flames set before it (sect.py: forge, furnace).</summary>
        static void FireMouths()
        {
            var forge = AnyVariant("mouthFire"); var furnace = AnyVariant("mouthFireLow"); int forges = 0, furnaces = 0;
            foreach (var k in kitPicks)
            {
                if (k.v == null) continue; string m = k.v.name.EndsWith("Open") ? k.v.name.Substring(0, k.v.name.Length - 4) : k.v.name;
                if (m == "artifactForge" && forge != null) { ons.Add(new OnThing { v = forge, of = k, off = new Vector3(-2.7f, 0.9f, -1.24f) }); forges++; }
                if (m != "alchemyFurnace" || furnace == null) continue; furnaces++;
                for (int i = 0; i < 4; i++) { float a = 45f + 90f * i; var d = FwdOf(a) * 2.42f; ons.Add(new OnThing { v = furnace, of = k, off = new Vector3(d.x, 3.45f, d.y), turn = a }); }
            }
            if (forges + furnaces > 0) report.Add("  fire in the mouths of " + forges + " forges and " + furnaces + " furnaces" + (forge == null || furnace == null ? "; mouthFire or mouthFireLow is NOT IN THE KIT" : ""));
        }

        /// <summary>Found once every building has its model; where it stands is asked again when it is drawn.</summary>
        static List<OnThing> OnThings()
        {
            if (ons != null) return ons; ons = new List<OnThing>(); FireMouths(); int fires = ons.Count; var none = new List<string>(); if (land.plan["stands"] == null) return ons;
            foreach (var s in StandList())
            {
                var t = s.Value; if (t["on"] == null) continue; var v = AnyVariant(t["what"].AsString()); if (v == null) { none.Add(ToldAt(s.Key, t) + ": NOT IN THE KIT"); continue; }
                string on = t["on"].AsString(); var c = U(EN(t["at"])); KitPick best = null; float near = Num(t, "within", 6f), any = float.MaxValue;
                foreach (var p in kitPicks) { if (p.v == null || p.v.name != on && p.v.name != on + "Open") continue; float d = Vector2.Distance(new Vector2(p.at.x, p.at.z), c); any = Mathf.Min(any, d); if (d <= near) { near = d; best = p; } }
                if (best == null) { none.Add(ToldAt(s.Key, t) + ": no " + on + (any == float.MaxValue ? " in this land" : " there, the nearest is " + any.ToString("0") + " m off")); continue; }
                float a = 0f, b = 0f; if (t["off"] != null) { a = (float)t["off"].Items[0].Number; b = (float)t["off"].Items[1].Number; } ons.Add(new OnThing { v = v, of = best, off = new Vector3(-a, 0f, b), turn = Num(t, "turn", 0) });
            }
            if (ons.Count - fires + none.Count > 0) ToldStands("set down by the plan, on buildings that stand", ons.Count - fires, none); return ons;
        }

        // ------------------------------------------------------------------ lived in: moss and broken tiles, ridge beasts, awnings, and a trade's things by its door (set lived.py)

        static List<OnThing> livedIn;

        /// <summary>
        /// In every land but one whose plan's "layout" says "lived": false. No house changes: each gets a second model over it, made for that very house. The most worn of HouseLook.Wear get moss and slid tiles, in a dry or cold land dust and lost plaster instead (aged.py),
        /// never two within 14 m; halls of the government and every other rich house their ridge beasts; every other plain shop an awning; and a house dealt a craft the things of that craft beside its door, where the street leaves room; a shop or workshop dealt a trade its sign on a pole.
        /// </summary>
        static void Lived()
        {
            var all = OnThings(); if (livedIn == all) return; livedIn = all;
            var lay = land.plan["layout"]; if (lay != null && lay["lived"] != null && !lay["lived"].Bool) return;
            var wet = HouseLook.Of(land.id); bool moist = wet != HouseLook.Climate.Dry && wet != HouseLook.Climate.Cold ; string aged = moist ? "worn" : "dry"; // no moss in the desert or under snow; nothing where the plan keeps its houses as built
            int worn = 0, crests = 0, cloths = 0, doors = 0, tight = 0, signs = 0, unsigned = 0; var old = new List<Vector2>(); var none = new HashSet<string>();
            foreach (var k in kitPicks)
            {
                if (k.v == null || k.model != null) continue; string m = k.v.name.EndsWith("Open") ? k.v.name.Substring(0, k.v.name.Length - 4) : k.v.name, cap = char.ToUpperInvariant(m[0]) + m.Substring(1);
                float share = HouseLook.Share(-k.f.c.x, -k.f.c.y, 41u);
                var crest = AnyVariant("crest" + cap); if (crest != null && (k.v.kit != "res" && k.v.kit != "shop" || share < 0.5f)) { all.Add(new OnThing { v = crest, of = k }); crests++; }
                var cloth = AnyVariant("cloth" + cap); if (cloth != null && share < 0.5f) { all.Add(new OnThing { v = cloth, of = k }); cloths++; }
                var moss = AnyVariant(aged + cap); if (!Unworn() && moss != null && HouseLook.Wear(k.v.wealth, -k.f.c.x, -k.f.c.y) == 2 && !old.Exists(o => (o - k.f.c).sqrMagnitude < 196f)) { all.Add(new OnThing { v = moss, of = k }); old.Add(k.f.c); worn++; }
                string deal = DealOf(k), sold = SignOf(deal.Split(' ')[0]); if (sold != null && (k.v.kit == "res" || k.v.kit == "shop"))
                {
                    var p = AnyVariant(sold); if (p == null) none.Add(sold); else if (Signed(all, k, p)) signs++; else unsigned++;
                }
                if (k.v.kit != "res") continue; string thing = TradeDoor(deal.Split(' ')[0]); if (thing == null) continue;
                var t = AnyVariant(thing); if (t == null) { none.Add(thing); continue; }
                bool stood = false; float first = k.v.doorX > 0f ? -1f : 1f; // the wider side of the door first
                for (int i = 0; i < 2 && !stood; i++)
                {
                    float a = k.v.doorX + (i == 0 ? first : -first) * (0.75f + t.w * 0.5f); if (Mathf.Abs(a) + t.w * 0.5f > k.v.w * 0.5f + 0.1f) continue;
                    var off = new Vector3(-a, 0f, k.v.d * 0.5f + t.d * 0.5f + 0.35f); bool free = true;
                    foreach (float s in new[] { -0.5f, 0f, 0.5f })
                    {
                        var q = k.at + Quaternion.Euler(0, k.yaw, 0) * Vector3.Scale(off + new Vector3(s * t.w, 0f, t.d * 0.5f), new Vector3(k.mirror ? -k.sx : k.sx, 1f, k.sz)); var g = new Vector2(q.x, q.z);
                        if (roadAt[Cell(g.x, g.y)] > 0.05f || !float.IsNaN(waterAt[Cell(g.x, g.y)]) || Blocked(g, 0.1f, k.f) || Mathf.Abs(Gr(g, 0f).y - k.at.y) > 0.3f) { free = false; break; }
                    }
                    if (!free) continue; all.Add(new OnThing { v = t, of = k, off = off }); doors++; stood = true;
                }
                if (!stood) tight++;
            }
            report.Add("  lived in: " + worn + (moist ? " houses with moss and slid tiles, " : " houses with dust and lost plaster, no moss in this land, ") + crests + " ridges with beasts, " + cloths + " shops with an awning, " + doors + " crafts with their things by the door (" + tight + " more had no room), " + signs + " signs on poles (" + unsigned + " more had no room)" + (none.Count > 0 ? "; NOT IN THE KIT: " + string.Join(", ", new List<string>(none).ToArray()) : ""));
        }

        /// <summary>The sign of a trade, a thing and no letter (aged.py), or null: a mixed shop has none.</summary>
        static string SignOf(string word)
        {
            switch (word)
            {
                case "pharmacy": case "doctor": case "pillShop": return "signPostGourd";
                case "cloth": case "tailorShop": case "dyer": case "workshop": return "signPostCloth";
                case "forge": case "armourShop": case "weapons": case "swordShop": return "signPostSword";
                case "wineShop": return "signPostCup";
                case "pottery": case "potteryWorkshop": return "signPostPot";
                case "moneychanger": case "pawnshop": return "signPostCoin";
                case "fishmonger": case "netShop": return "signPostFish";
                case "lanternMaker": case "paperMaker": case "paperMill": return "signPostLantern";
                default: return null;
            }
        }

        /// <summary>A shop's stands on its own step, before the awning's corner on the side away from the way in, so it takes nothing from the street. A workshop's stands before its eaves, where the ground is free.</summary>
        static bool Signed(List<OnThing> all, KitPick k, KitStreet.Variant sign)
        {
            float side = k.v.doorX > 0f ? -1f : 1f;
            if (k.v.kit == "shop") { all.Add(new OnThing { v = sign, of = k, off = new Vector3(-side * (k.v.w * 0.5f - 0.15f), 0f, k.v.d * 0.5f + 1.47f) }); return true; }
            for (int i = 0; i < 2; i++, side = -side)
            {
                var off = new Vector3(-side * (k.v.w * 0.5f - 0.3f), 0f, k.v.d * 0.5f + 1.75f); var q = k.at + Quaternion.Euler(0, k.yaw, 0) * Vector3.Scale(off, new Vector3(k.mirror ? -k.sx : k.sx, 1f, k.sz)); var g = new Vector2(q.x, q.z);
                if (roadAt[Cell(g.x, g.y)] > 0.3f || !float.IsNaN(waterAt[Cell(g.x, g.y)]) || Blocked(g, 0.15f, k.f) || Mathf.Abs(Gr(g, 0f).y - k.at.y) > 0.3f) continue;
                all.Add(new OnThing { v = sign, of = k, off = off }); return true;
            }
            return false;
        }

        /// <summary>What stands by the door of a craft (HouseTrades.cs has the words). A healer's and a fisher's for a shop are set by the plan, a "stands" with "on" and "off": a shop's front is its counter.</summary>
        static string TradeDoor(string word)
        {
            switch (word)
            {
                case "forge": case "armourShop": return "doorSmith";
                case "joiner": case "carpenter": return "doorJoiner";
                case "potteryWorkshop": return "doorPotter";
                case "dyer": return "doorDyer";
                case "netShop": return "doorFisher";
                case "workshop": return "doorWeaver";
                default: return null;
            }
        }

        /// <summary>Drawn with the building's tile, stretched and mirrored as it is (KitTile).</summary>
        static void OnTile(int a, int b)
        {
            NightGates(a, b); // LandNightGates.cs
            GameObject root = null; Lived();
            foreach (var o in OnThings())
            {
                var p = o.of; if (!InTile(p.f.c, a, b)) continue; if (root == null) { root = new GameObject("On the buildings"); root.isStatic = true; }
                var size = new Vector3(p.mirror ? -p.sx : p.sx, HeightOf(p), p.sz); var at = p.at + Quaternion.Euler(0, p.yaw, 0) * Vector3.Scale(o.off, size);
                var go = KitStreet.Place(root.transform, o.v, kitMat, at, p.yaw + (p.mirror ? -o.turn : o.turn), false); go.transform.localScale = size; var g = go.GetComponent<LODGroup>(); if (g != null) g.RecalculateBounds(); CameraShape(go.transform, o.v);
                if (p.mirror) foreach (var c in go.GetComponentsInChildren<BoxCollider>(true)) if (c.transform != go.transform) { var s = c.transform.localScale; s.x = -s.x; c.transform.localScale = s; var m = c.center; m.x = -m.x; c.center = m; } // a box cannot be turned inside out
            }
        }

        // ------------------------------------------------------------------ in the water

        struct WetThing { public string what; public Vector2 at; public float y, yaw, lean; }
        static List<WetThing> wets;

        static List<WetThing> WetThings(bool tell = false)
        {
            if (wets != null && !tell) return wets; wets = new List<WetThing>(); var none = new List<string>(); if (land.plan["stands"] == null) return wets;
            foreach (var s in StandList())
            {
                var t = s.Value; if (t["wet"] == null) continue; string what = t["what"].AsString(); var c = U(EN(t["at"])); float level = waterAt[Cell(c.x, c.y)];
                if (AnyVariant(what) == null) { none.Add(ToldAt(s.Key, t) + ": NOT IN THE KIT"); continue; } if (float.IsNaN(level)) { none.Add(ToldAt(s.Key, t) + ": no water there"); continue; }
                wets.Add(new WetThing { what = what, at = c, y = level + Num(t, "wet", 0), yaw = YawOfDir(LooksTo(t)), lean = Num(t, "lean", 0) });
            }
            if (tell && wets.Count + none.Count > 0) ToldStands("set down by the plan, in the water", wets.Count, none); return wets;
        }

        static void SwapBoard(JsonValue walk, List<Vector3> line, int i, List<Vector2> flat)
        {
            var list = walk["swap"]; if (list == null) return;
            foreach (var j in list.Items)
            {
                var p = U(EN(j["at"])); int best = 1; float near = float.MaxValue;
                for (int k = 1; k < line.Count; k++) { var m = (line[k - 1] + line[k]) / 2; float d = Vector2.Distance(new Vector2(m.x, m.z), p); if (d < near) { near = d; best = k; } }
                if (best != i) continue; string what = j["as"].AsString(); if (AnyVariant(what) == null) { report.Add("    boardwalks: " + what + " is NOT IN THE KIT"); continue; }
                if (j["with"] != null && !WetThings().Exists(w => w.what == j["with"].AsString() && Vector2.Distance(w.at, p) < 8f)) { report.Add("    boardwalks: no " + j["with"].AsString() + " at " + (-p.x).ToString("0") + " E, " + (-p.y).ToString("0") + " N, so the walk there KEEPS ITS RAILS"); continue; }
                var b = boards[boards.Count - 1]; b.model = what; if (what == "boardwalkGap") b.wide = 1f; boards[boards.Count - 1] = b;
                report.Add("    " + walk["name"].AsString() + ": " + what + " at " + (-p.x).ToString("0") + " E, " + (-p.y).ToString("0") + " N" + (near > 6f ? " IS " + near.ToString("0") + " m OFF THE WALK" : ""));
                if (what != "boardwalkGap") continue; var way = (line[i] - line[i - 1]).normalized; var side = new Vector2(way.z, -way.x) * 0.86f; // the sound planks lie to the right: who walks here keeps to them
                flat[flat.Count - 2] += side; flat[flat.Count - 1] += side;
            }
        }

        static void ReedBeds(int reed)
        {
            var list = land.plan["beds"]; if (list == null) return; var rnd = new System.Random(3307); int put = 0; var ways = new List<Vector2[]>(); foreach (var w in walkedWays) ways.Add(w.Value);
            foreach (var j in list.Items)
            {
                int many = (int)Num(j, "many", 40); float low = 1.5f, high = 2.4f; if (j["high"] != null) { low = (float)j["high"].Items[0].Number; high = (float)j["high"].Items[1].Number; }
                Vector2[] on = null; if (j["along"] != null) { string id = j["along"].AsString(); foreach (var w in land.plan["walks"].Items) if (w["id"] != null && w["id"].AsString() == id) foreach (var q in walkedWays) if (q.Key == w["name"].AsString()) on = q.Value; if (on == null) { report.Add("    reeds: NO WALK " + id); continue; } }
                // "line": [[E, N], ...], "near", "wide": an unbroken bed on both sides of a shore or a bank, in the water only. "solid": no gaps in a bed of the old kind.
                List<Vector2> line = null; float whole = 0f, near = Num(j, "near", 2.6f), wide = Num(j, "wide", 8f);
                if (j["line"] != null) { line = new List<Vector2>(); foreach (var q in j["line"].Items) line.Add(U(EN(q))); for (int i = 1; i < line.Count; i++) whole += Vector2.Distance(line[i - 1], line[i]); }
                for (int n = 0, t = 0; n < many && t < many * 12; t++)
                {
                    Vector2 p; bool mouth = j["mouth"] != null && t % 6 == 0;
                    if (mouth) p = U(EN(j["mouth"])) + FwdOf(Rand(rnd, 0, 360)) * Rand(rnd, 1.1f, 5f);
                    else if (on != null) { int k = rnd.Next(1, on.Length); var d = (on[k] - on[k - 1]).normalized; p = Vector2.Lerp(on[k - 1], on[k], (float)rnd.NextDouble()) + new Vector2(d.y, -d.x) * Rand(rnd, 1.9f, 5.5f) * (rnd.Next(2) == 0 ? 1 : -1); }
                    else if (line != null) { float s = (float)rnd.NextDouble() * whole; int i = 1; while (i < line.Count - 1 && s > Vector2.Distance(line[i - 1], line[i])) { s -= Vector2.Distance(line[i - 1], line[i]); i++; } var d = (line[i] - line[i - 1]).normalized; p = line[i - 1] + d * s + new Vector2(d.y, -d.x) * Rand(rnd, near, wide) * (rnd.Next(2) == 0 ? 1 : -1); }
                    else { var h = EN(j["half"]); p = U(EN(j["at"])) + new Vector2(Rand(rnd, -h.x, h.x), Rand(rnd, -h.y, h.y)); if (j["solid"] == null && Perlin(p, 9f, 517f) < 0.45f) continue; }
                    int c = Cell(p.x, p.y); if (float.IsNaN(waterAt[c]) && on == null && !mouth || roadAt[c] > 0.3f || Blocked(p, 0.8f) || ways.Exists(w => OnLine(w, p, mouth ? 0.9f : 1.8f))) continue;
                    AddWild(reed, p, (float.IsNaN(waterAt[c]) ? Hat(p.x, p.y) : Mathf.Max(Hat(p.x, p.y), waterAt[c] - 0.6f)) - 0.05f, Rand(rnd, low, high), rnd); put++; n++;
                }
            }
            report.Add("    reed beds of the plan: " + put + " clumps");
        }

        static bool NoLotus() { return Num(land.plan, "lotus", 1) <= 0; }
        static bool CitySwaps(string model) { var w = land.plan["woods"]; if (w == null || w["city"] == null) return false; return w["city"].Items.Exists(k => "trees/" + k.AsString() == model); }
        static KitStreet.Variant Worn(string name) { var p = land == null || land.plan == null ? null : land.plan["wears"]; return p == null || p[name] == null || kitVars == null ? null : kitVars.Find(v => v.name == p[name].AsString()); }
        /// <summary>The tone of the ore that lies about a land's mine (mouths.py, yonder.py), where the plan's "pieces" name none.</summary>
        static readonly Dictionary<string, string> OreTone = new Dictionary<string, string>
        {
            { "redDust", "Red" }, { "emberWastes", "Rust" }, { "frostpeak", "Frost" }, { "cloudpiercer", "Frost" }, { "fallenBattlefield", "Black" }, { "mirageSands", "Gold" }, { "kunlun", "Gold" }, { "soulValley", "Jade" }, { "leviathanCoast", "Jade" }
        };
        /// <summary>The way into a land's mine in its own rock, where the kit has one (mouths.py).</summary>
        static string OwnMouth(string name) { string own = name + "_" + (land == null ? "" : land.id); return name == "mineMouth" && kitVars != null && kitVars.Exists(v => v.name == own) ? own : name; }
        /// <summary>What a piece of a land's own stands in for, so that people work at it all the same.</summary>
        static string CommonPiece(string name) { return name.StartsWith("oreHeap") ? "oreHeap" : name.StartsWith("oreCart") ? "oreCart" : name; }
        static string OwnPiece(string name) { if (land == null || land.plan == null) return name; var p = land.plan["pieces"]; string tone, own = p != null && p[name] != null ? p[name].AsString() : (name == "oreHeap" || name == "oreCart") && OreTone.TryGetValue(land.id, out tone) ? name + tone : null; if (own == null) return name; return kitVars != null && kitVars.Exists(v => v.name == own) ? own : name; }

        // ------------------------------------------------------------------ quarters

        /// <summary>After the trades are dealt: the houses along the named streets have theirs changed, in turn. A shelf keeps its wares, so a shop of cloth is never made a pharmacy, and a town keeps the last house of any trade it has.</summary>
        static void Quarters(Dictionary<HouseTrades.House, KitPick> of)
        {
            var list = land.plan["quarters"]; if (list == null) return; string id_, sort_; Vector2 mid_; float rad_; System.Func<HouseTrades.House, string> town = h => TownOf(of[h].f.c, out id_, out sort_, out mid_, out rad_), first = h => h.deal.Split(' ')[0]; var count = new Dictionary<string, int>();
            foreach (var h in of.Keys) { string k = town(h) + "|" + first(h); int c; count.TryGetValue(k, out c); count[k] = c + 1; }
            foreach (var j in list.Items)
            {
                string id = j["road"].AsString(); var ways = roads.Where(r => r.id != null && (r.id == id || r.id.StartsWith(id + "_"))).ToList(); float reach = Num(j, "reach", 9f); var turn = new Dictionary<string, int>(); var told = new SortedDictionary<string, int>(System.StringComparer.Ordinal);
                if (ways.Count == 0) { report.Add("  " + j["name"].AsString() + ": NO STREET " + id); continue; }
                foreach (var h in of.Keys.OrderBy(o => o.east).ThenBy(o => o.north).ToList())
                {
                    string kind = h.lives == "craft" ? "craft" : h.wares; if (j[kind] == null) continue; var p = of[h]; float near = float.MaxValue; foreach (var r in ways) for (int i = 1; i < r.pts.Count; i++) near = Mathf.Min(near, SegDist(p.f.c, r.pts[i - 1], r.pts[i]) - r.width * 0.5f);
                    if (near > reach) continue; var deal = j[kind].Items; int n; turn.TryGetValue(kind, out n); string word = deal[n % deal.Count].AsString(), had = town(h) + "|" + first(h);
                    if (first(h) != word && count[had] < 2) continue; turn[kind] = n + 1; count[had]--; h.deal = HouseTrades.Chain(word, h.wares); dealt[p] = h.deal; string has = town(h) + "|" + first(h); int c; count.TryGetValue(has, out c); count[has] = c + 1; int m; told.TryGetValue(first(h), out m); told[first(h)] = m + 1;
                }
                report.Add("  " + j["name"].AsString() + ": " + (told.Count == 0 ? "NO HOUSE THERE HAS SUCH WARES" : string.Join(", ", told.Select(o => o.Key + " " + o.Value).ToArray())));
            }
        }

        // ------------------------------------------------------------------ ditches

        /// <summary>Dug once the roads are cut, and again when the ground has settled; the pieces of the kit are laid in them by DitchPieces.</summary>
        static void Ditches(bool again)
        {
            var list = land.plan["ditches"]; if (list == null) return;
            foreach (var j in list.Items)
            {
                int cells = 0, kept_ = 0; var lengths = DitchLengths(j); foreach (var l in lengths)
                {
                    float bed = l.y - 0.7f; var lo = Vector2.Min(l.a, l.b) - Vector2.one * 4f; var hi = Vector2.Max(l.a, l.b) + Vector2.one * 4f;
                    for (float x = Mathf.Floor(lo.x); x <= hi.x; x++) for (float z = Mathf.Floor(lo.y); z <= hi.y; z++)
                        {
                            var p = new Vector2(x, z); float d = SegDist(p, l.a, l.b); if (d > 3.4f || lengths.Exists(o => SegDist(p, o.a, o.b) < d - 0.001f)) continue; /* the length nearest to it alone: the next one filled in the end of the last */ int k = Cell(x, z); if (roadAt[k] > 0.05f || !float.IsNaN(waterAt[k]) && !ditchWet.Contains(k)) { kept_++; continue; }
                            if (d < 0.6f) { field[k] = bed; waterAt[k] = l.y - 0.35f; ditchWet.Add(k); cells++; } else if (d < 1.42f) field[k] = bed; /* no corner of the ground stands in the ditch: its own turf lies over the edge */ else if (d > 2.1f) field[k] = Mathf.Lerp(l.y, field[k], Mathf.SmoothStep(0, 1, (d - 2.1f) / 1.3f)); else field[k] = l.y;
                            if (used[k] == 0) used[k] = 1;
                        }
                }
                if (!again) report.Add("  " + j["id"].AsString() + ": " + cells + " m2 of ditch dug" + (kept_ > 0 ? ", " + kept_ + " corners left to a road or older water" : ""));
            }
        }

        static readonly HashSet<int> ditchWet = new HashSet<int>();
        struct DitchLength { public Vector2 a, b; public float y; public bool gate; }
        static readonly Dictionary<string, List<DitchLength>> ditchKept = new Dictionary<string, List<DitchLength>>();

        /// <summary>The ditch cut into lengths of 6 m. All between two gates lie level, a hand under the lowest ground along them; heights are taken once, before the first is dug.</summary>
        static List<DitchLength> DitchLengths(JsonValue j)
        {
            float deep = 0f; string id = land.id + j["id"].AsString(); List<DitchLength> all; if (ditchKept.TryGetValue(id, out all)) return all; all = ditchKept[id] = new List<DitchLength>(); var pts = Resample(j["points"].Items.ConvertAll(p => U(EN(p))), 6f); int each = Mathf.Max(1, Mathf.RoundToInt(Num(j, "sluice", 48f) / 6f));
            for (int i = 0; i + 1 < pts.Count; i += each)
            {
                float y = float.MaxValue; for (int k = i; k <= Mathf.Min(i + each, pts.Count - 1); k++) y = Mathf.Min(y, Hat(pts[k].x, pts[k].y)); for (int k = i; k <= Mathf.Min(i + each, pts.Count - 1); k++) deep = Mathf.Max(deep, Hat(pts[k].x, pts[k].y) - y + 0.75f);
                for (int k = i; k < Mathf.Min(i + each, pts.Count - 1); k++) all.Add(new DitchLength { a = pts[k], b = pts[k + 1], y = y - 0.05f, gate = k == i && i > 0 });
            }
            report.Add("  " + j["id"].AsString() + ": its deepest cut is " + deep.ToString("0.0") + " m" + (deep > 1.8f ? ", TOO DEEP: more gates, or another line" : "")); return all;
        }

        static void DitchPieces()
        {
            var list = land.plan["ditches"]; if (list == null) return; int laid = 0, gates = 0, none = 0;
            foreach (var j in list.Items) foreach (var l in DitchLengths(j))
                {
                    var mid = (l.a + l.b) * 0.5f; var d = (l.b - l.a).normalized; if (roadAt[Cell(mid.x, mid.y)] > 0.05f || Blocked(mid, 1f)) { none++; continue; }
                    Stand("ditchLength", mid, YawOfDir(new Vector2(-d.y, d.x)), l.y); laid++; if (l.gate) { Stand("fieldSluice", l.a, YawOfDir(d), l.y); gates++; }
                }
            report.Add("  field ditches: " + laid + " lengths laid, " + gates + " sluice gates" + (none > 0 ? ", " + none + " lengths left out at a road or a wall" : ""));
        }

        // ------------------------------------------------------------------ views and the floor of the woods

        static void AddViews(List<KeyValuePair<Vector2, Vector2>> looks, List<float> wide)
        {
            var list = land.plan["views"]; if (list == null) return;
            foreach (var j in list.Items) { looks.Add(new KeyValuePair<Vector2, Vector2>(U(EN(j["from"])), U(EN(j["to"])))); wide.Add(Num(j, "half", 8f)); }
        }

        /// <summary>Twigs and leaves under the trees, a stump or a clump of mushrooms here and there, and young trees at the wood's edge. After all that grows, with dice of its own.</summary>
        static void WoodFloor(float[] road, float[] water, float[] built, System.Func<Vector2, bool> city)
        {
            float much = Num(land.plan, "floor", 0f); if (much <= 0f) return; var rnd = new System.Random(6121); const float F = 3.7f; int litter = 0, stumps = 0, caps = 0, young = 0;
            for (float z = Z0 + 12; z < Z0 + FH - 14; z += F) for (float x = X0 + 12; x < X0 + FW - 14; x += F)
                {
                    var p = new Vector2(x + Rand(rnd, 0, F), z + Rand(rnd, 0, F)); double r = rnd.NextDouble(), q = rnd.NextDouble(); float size = (float)rnd.NextDouble(); int k = Cell(p.x, p.y); float w = woodAt[k];
                    if (w < 0.12f || road[k] < 1.5f || built[k] < 3f || water[k] < 1.5f || city(p) || SlopeAt(p) > 0.6f || Kept(p)) continue; float y = Hat(p.x, p.y);
                    if (w < 0.45f) { if (r > 0.05f * much || ByWild(p, 1f)) continue; float h; int kind = TreeFor(p, y, rnd, out h); AddTree(kind, p, y - 0.08f, h * Mathf.Lerp(0.25f, 0.4f, size), rnd); young++; continue; }
                    if (r < 0.34f * much) { bool leaf = q < 0.6; AddWild(WK(leaf ? "litterLeaves" : q < 0.85 ? "litterTwigs" : "litterBark"), p, y, leaf ? 0.05f : 0.06f, rnd); litter++; }
                    else if (r < 0.35f * much && !ByWild(p, 1f)) { AddWild(WK(q < 0.6 ? "stumpOld" : "stumpFresh"), p, y - 0.06f, Mathf.Lerp(0.4f, 0.65f, size), rnd); stumps++; }
                    else if (r < 0.37f * much) { AddWild(WK("mushroomsFloor"), p, y - 0.02f, Mathf.Lerp(0.14f, 0.24f, size), rnd); caps++; }
                }
            report.Add("    the floor of the woods: " + litter + " twigs and leaves, " + stumps + " stumps, " + caps + " clumps of mushrooms, " + young + " young trees");
        }
    }
}
