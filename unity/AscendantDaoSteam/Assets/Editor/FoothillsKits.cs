// The Blender kit buildings in one Cloudrest district (foothills.json, layout.city.kitDistrict): every shop,
// inn, workshop, house and stall footprint there is drawn with the kit model that fits it best, facing the
// street it stands on, in place of its temporary box. The layout itself does not change: the kit only takes
// the footprint the layout already chose. Other districts keep their boxes until this one is the standard.
using System.Collections.Generic;
using AscendantDao.Crossplay;
using AscendantDao.Game;
using UnityEngine;

namespace AscendantDao.EditorTools
{
    public static partial class FoothillsBuilder
    {
        sealed class KitPick { public Foot f; public KitStreet.Variant v; public Vector3 at; public float yaw, sx, sz; public bool mirror, closed; /* closed: houses stand on every side of it, so it stays scenery */ public GameObject model; public Bounds local; }
        const string ModelDir = "Assets/Models/buildings/";

        static readonly List<KitPick> kitPicks = new List<KitPick>();
        static readonly HashSet<Foot> kitted = new HashSet<Foot>();
        static Material kitMat;

        /// <param name="city">what has the "kitDistrict": the city, or the layout of a land without one</param>
        static void AssignKits(JsonValue city)
        {
            kitPicks.Clear(); kitted.Clear(); dress.Clear(); lanternStrings.Clear();
            var kd = city != null ? city["kitDistrict"] : null;
            if (kd == null) throw new System.Exception("the plan's layout has no kitDistrict: where the street dressing goes");
            Vector2 a = EN(kd["from"]), b = EN(kd["to"]);
            var area = Rect.MinMaxRect(Mathf.Min(a.x, b.x), Mathf.Min(a.y, b.y), Mathf.Max(a.x, b.x), Mathf.Max(a.y, b.y));
            var log = new List<string>();
            KitStreet.CopyKit(log);
            var vars = KitStreet.LoadVariants(log);
            if (vars.Count == 0) { report.Add("  kit district: no kit models (run art/blender/steamkit/build.py)"); return; }
            kitVars = vars; kitAreaEN = area;
            bool all = kd["buildings"] != null; // the whole map's buildings from the kits; people and street dressing stay in the district
            kitMat = KitStreet.SharedMaterial();

            if (all) Terraces();
            BackFromBridges();
            var used = new SortedDictionary<string, int>(); var missed = new SortedDictionary<string, int>();
            int seen = 0;
            foreach (var f in feet)
            {
                var en = new Vector2(-f.c.x, -f.c.y);
                if (!all && !area.Contains(en) || f.round && f.model == null) continue;
                if (f.model != null) seen++;
                if (f.model != null && f.model.StartsWith("kit:"))
                {
                    // A kit model the layout names (the drum tower's gateway): as it is, where the layout put it.
                    if (f.model == Drawn) { kitted.Add(f); continue; } // part of another landmark's model
                    var kv = vars.Find(v => v.name == OwnMouth(f.model.Substring(4)));
                    if (kv != null)
                    {
                        kitPicks.Add(NamedPick(f, kv));
                        kitted.Add(f); int u1; used.TryGetValue(kv.name, out u1); used[kv.name] = u1 + 1;
                    }
                    else report.Add("    missing kit model " + f.model.Substring(4));
                    continue;
                }
                if (f.model != null)
                {
                    var mp = ModelFit(f, f.model);
                    if (mp != null) { kitPicks.Add(mp); kitted.Add(f); int u0; used.TryGetValue(f.model, out u0); used[f.model] = u0 + 1; }
                    continue;
                }
                // Landmarks that have a model of their own: gateway arches in the city, wayside shrines anywhere.
                if (all && (f.cat == "shrine" || f.cat == "cultivation" && InCity(f.c)))
                {
                    float thin = Mathf.Min(f.w, f.d), wide = Mathf.Max(f.w, f.d); string own = null;
                    if (thin <= 2.5f && wide >= 4.5f && f.height > 4f) own = "memorialArch";
                    else if (f.cat == "shrine" && f.lift <= 0.01f && f.height > 3f) own = "waysideShrine";
                    float along, back; var small = vars.Find(v => v.name == own);
                    var lm = own == null ? null : small != null ? NamedPick(Named(f, own, U(Front(f, out along, out back))), small) : ModelFit(f, own);
                    if (lm != null) { seen++; kitPicks.Add(lm); kitted.Add(f); int ul; used.TryGetValue(own, out ul); used[own] = ul + 1; continue; }
                }
                bool hall = f.cat == "cultivation" && f.height >= 4f && Mathf.Min(f.w, f.d) >= 4f || f.cat == "government" && terraced.Contains(f) || f.cat == "government" && f.height >= 5f && f.height <= 7f;
                if (f.lift > 0.01f && !(hall && f.height > 8f)) continue;
                bool stall = (f.w <= 3.6f || f.face != 0) && f.d <= 2.8f && f.height <= 2.6f;
                string[] pools;
                if (stall) pools = new[] { "stall" };
                else if (f.cat == "shop" || f.cat == "inn" || f.cat == "craft") pools = new[] { "shop", "res" };
                else if (hall || f.cat == "guard" || f.cat == "home" || f.cat == "noble" || f.cat == "farm") pools = new[] { "res", "shop" };
                else if (f.cat == "gate") pools = new[] { "gate" };
                else { string plainKey = "plain " + f.cat; int pn; missed.TryGetValue(plainKey, out pn); missed[plainKey] = pn + 1; continue; }
                seen++;
                int wealth = f.cat == "inn" || f.cat == "noble" || hall ? 2 : f.cat == "craft" || f.cat == "farm" ? 0 : 1;
                if (f.cat == "gate" && Mathf.Abs(Mathf.Sin(f.c.x * 7.13f + f.c.y * 3.71f)) < 0.25f) wealth = 2; // one gate in four lacquered red
                int storeys = f.height > 5f ? 2 : 1;

                var pick = Fit(f, stall, pools, vars, wealth, storeys);
                if (pick == null && !stall) pick = Fit(f, false, pools, vars, wealth, storeys, 0.62f, 1.6f); // halls and odd plots: nearer the plot than the model
                string key = stall ? "stall" : f.cat;
                if (pick == null && f.cat == "inn") pick = ModelFit(f, "inn"); // an inn too big for the kits: the inn model
                if (pick == null) { int n; missed.TryGetValue(key, out n); missed[key] = n + 1; continue; }
                kitPicks.Add(pick); kitted.Add(f);
                string uk = pick.v != null ? pick.v.name : pick.model.name; int u; used.TryGetValue(uk, out u); used[uk] = u + 1;
            }
            Reopen();
            WallPicks();
            BridgePicks();
            SectSpanPicks();
            foreach (var f in feet) if (!kitted.Contains(f) && InCity(f.c)) report.Add("    plain in the city: " + f.cat + " " + f.w.ToString("0.0") + " x " + f.d.ToString("0.0") + " h " + f.height.ToString("0.0") + " at (" + (-f.c.x).ToString("0") + " E, " + (-f.c.y).ToString("0") + " N)" + (f.round ? " round" : "") + (f.lift > 0.01f ? " raised" : ""));
            report.Add("  kit district (" + area.xMin.ToString("0") + " to " + area.xMax.ToString("0") + " E, " + area.yMin.ToString("0") + " to " + area.yMax.ToString("0") + " N): " + kitPicks.Count + " of " + seen + " shop, inn, workshop, house, stall and named footprints drawn from the kits and models");
            LoadMaterials();
            var sb = new System.Text.StringBuilder("    models used:");
            foreach (var kv in used) sb.Append(" " + kv.Key + " " + kv.Value);
            report.Add(sb.ToString());
            if (missed.Count > 0)
            {
                sb = new System.Text.StringBuilder("    no kit model fits (kept as boxes):");
                foreach (var kv in missed) sb.Append(" " + kv.Key + " " + kv.Value);
                report.Add(sb.ToString());
            }
            Tally("kit district: buildings from the kits", kitPicks.Count);
            Doorsteps();
            TowersWalledIn(); RailsClear(); GateLandings();
            MarketDress();
            StreetDress();
            Gardens();
        }

        static readonly HashSet<Foot> terraced = new HashSet<Foot>();

        /// <summary>Barracks, long workshops and the government's wings are far longer than any one building: each becomes a row of them.</summary>
        static void Terraces()
        {
            terraced.Clear();
            for (int i = feet.Count - 1; i >= 0; i--)
            {
                var f = feet[i]; float len = Mathf.Max(f.w, f.d), deep = Mathf.Min(f.w, f.d);
                if (f.round || f.model != null || f.lift > 0.01f || deep < 4f || len < 17.9f || len / deep < 2.1f || !(f.cat == "guard" || f.cat == "craft" || f.cat == "government")) continue;
                int n = Mathf.Max(2, Mathf.RoundToInt(len / 11.5f)); float yr = f.yaw * Mathf.Deg2Rad;
                var along = f.w >= f.d ? new Vector2(Mathf.Sin(yr), Mathf.Cos(yr)) : new Vector2(Mathf.Cos(yr), -Mathf.Sin(yr));
                feet.RemoveAt(i);
                for (int k = 0; k < n; k++)
                {
                    var g = new Foot { c = f.c + along * (len * ((k + 0.5f) / n - 0.5f)), yaw = f.yaw, w = f.w >= f.d ? len / n : f.w, d = f.w >= f.d ? f.d : len / n, y = f.y, height = Mathf.Min(f.height, 6.9f), roof = f.roof, cat = f.cat, lot = f.lot, fixedY = f.fixedY, path = f.path && k == n / 2, door = f.door, doorTo = f.doorTo, face = f.face };
                    feet.Add(g); terraced.Add(g);
                }
            }
            report.Add("  long buildings made into rows: " + terraced.Count + " houses");
        }

        /// <summary>The side of a footprint facing a street (the most road just outside it): its outward normal, and the footprint's width along it and depth back from it.</summary>
        static Vector2 Front(Foot f, out float W, out float D)
        {
            float yr = f.yaw * Mathf.Deg2Rad;
            var lz = new Vector2(Mathf.Sin(yr), Mathf.Cos(yr)); // the footprint's w runs along local z
            var lx = new Vector2(Mathf.Cos(yr), -Mathf.Sin(yr)); // and its d along local x
            Vector2 bestN = lx; float bestRoad = -1f; W = f.w; D = f.d;
            if (f.face != 0) return lx * f.face; // the layout named the facing (market stalls onto their aisle)
            foreach (var n in new[] { lx, -lx, lz, -lz })
            {
                bool acrossX = Mathf.Abs(Vector2.Dot(n, lx)) > 0.5f;
                float halfDepth = (acrossX ? f.d : f.w) * 0.5f, halfWidth = (acrossX ? f.w : f.d) * 0.5f;
                var side = new Vector2(-n.y, n.x); float road = 0; int k = 0;
                for (float t = -halfWidth; t <= halfWidth; t += 1f, k++)
                {
                    var q = f.c + n * (halfDepth + 2.5f) + side * t;
                    road += roadAt[Cell(q.x, q.y)];
                }
                road /= Mathf.Max(1, k);
                if (!acrossX) road -= 0.05f; // ties keep the layout's own frontage
                road -= 3f * Shut(f, n, halfDepth); // a house in a walled court turns its door to the court, not to the wall
                if (road > bestRoad) { bestRoad = road; bestN = n; W = acrossX ? f.w : f.d; D = acrossX ? f.d : f.w; }
            }

            return bestN;
        }

        /// <summary>How much of the ground just before one side of a house is taken by a wall, another house or water (0 to 1).</summary>
        static float Shut(Foot f, Vector2 n, float halfDepth)
        {
            var side = new Vector2(-n.y, n.x); float taken = 0; int all = 0;
            foreach (float far in new[] { 0.7f, 1.4f, 2.1f })
                foreach (float t in new[] { -0.8f, 0f, 0.8f })
                {
                    var q = f.c + n * (halfDepth + far) + side * t; all++;
                    bool shut = !float.IsNaN(waterAt[Cell(q.x, q.y)]) || f.y - Hat(q.x, q.y) > 0.6f, yard = false;
                    foreach (var b in beams) if (!shut && b.deck && Flat2(b.c - new Vector3(q.x, 0, q.y)) < b.size.z + 4f) { var l = Quaternion.Inverse(b.rot) * (new Vector3(q.x, b.c.y, q.y) - b.c); if (Mathf.Abs(l.x) < b.size.x * 0.5f + 1f && Mathf.Abs(l.z) < b.size.z * 0.5f + 1f) shut = true; } // a bridge's side
                    foreach (var w in fences) if (!yard && InFoot(w, q, 0.3f)) yard = true;
                    foreach (var w in walls) if (!shut && InFoot(w, q, 0.3f) && !Through(w, q, 0.3f)) shut = true;
                    foreach (var o in feet) if (!shut && o != f && InFoot(o, q, 0.1f) && !(newFeet.Contains(o) && !newFeet.Contains(f))) shut = true; // a new thing turns no house of today: four homes of Cinderforge turned from the smithies set before them and became shops
                    taken += shut ? 1f : yard ? 0.4f : 0f; // a wall can have a gateway made in it
                }
            return taken / all;
        }

        static float Flat2(Vector3 v) { v.y = 0; return v.magnitude; }

        /// <summary>A gap 2.2 m wide in a yard wall, `at` along it from its middle.</summary>
        static void Gateway(int i, float at)
        {
            var w = fences[i]; var axis = Az(w.yaw); fences.RemoveAt(i);
            foreach (var part in new[] { new Vector2(-w.w * 0.5f, at - 1.1f), new Vector2(at + 1.1f, w.w * 0.5f) })
                if (part.y - part.x > 0.6f) fences.Add(new Foot { c = w.c + axis * ((part.x + part.y) * 0.5f), yaw = w.yaw, w = part.y - part.x, d = w.d, y = w.y, height = w.height, roof = w.roof, cat = w.cat, lot = w.lot });
        }

        /// <summary>Where the door of a building one can go into stands: out from its middle by x along its front (PickLocal's).</summary>
        static float DoorX(KitPick k) { return k.v == null ? 0f : -k.v.doorX * k.sx * (k.mirror ? -1f : 1f); }

        /// <summary>The way in to a building of the city, which nothing may stand in.</summary>
        static bool AtDoor(Vector2 p, float r)
        {
            foreach (var k in kitPicks)
            {
                bool far = (p - k.f.c).sqrMagnitude > 400f; if (far && (k.v == null || k.v.kit != "land") || FarFrom(k, p, r + 2.5f)) continue;
                var way = OpenOf(k); if (way == null) continue; if (Deep(way)) { if (AtGreatDoor(k, way, p, r)) return true; continue; }
                if (far) continue;
                float hw, hd, walk; PickSize(k, out hw, out hd, out walk); var l = PickLocal(k, p);
                if (Mathf.Abs(l.x - DoorX(k)) < 0.8f + r && l.y > hd - 0.5f && l.y < hd + walk + 1.6f + r) return true;
            }
            return false;
        }

        /// <summary>More steps down to a street, from `foot` metres out before `front`, where the building's own end at `y`; none where the street lies less than `least` below.</summary>
        static bool StepsDown(Vector2 front, Vector2 n, float yaw, float y, float foot, float wide, float least, string mat = "stone")
        {
            float before = y; bool more = false;
            for (int i = 0; i < 12; i++)
            {
                float top = y + 0.02f - i * 0.18f; var q = front + n * (foot + 0.15f + i * 0.3f); float low = Hat(q.x, q.y); if (i == 0) { var q1 = front + n * (foot + 0.45f); low = Mathf.Min(low, Hat(q1.x, q1.y)); }
                if (before - low < least) break;
                more = true; before = top; beams.Add(new Beam { c = new Vector3(q.x, (top + low - 0.4f) * 0.5f, q.y), rot = Quaternion.Euler(0, yaw, 0), size = new Vector3(wide, top - low + 0.4f, 0.32f), mat = mat });
            }
            return more;
        }

        /// <summary>A stilt house's gangway is made for a level shore: 5.2 m out from its deck, ending 0.36 m over the house's own ground (willow.py stilt_house). On a slope it ended in the air: from there log steps go down, into the shallows too, so that one can climb out. Not over deep water.</summary>
        static bool Gangway(KitPick k)
        {
            float hw, hd, walk; PickSize(k, out hw, out hd, out walk); var n = FwdOf(k.yaw); var end = k.f.c + n * (hd + 5.2f); if (WaterHere(end.x, end.y) && Hat(end.x, end.y) < waterAt[Cell(end.x, end.y)] - 1.5f) return false;
            return StepsDown(end, n, k.yaw, k.at.y + 0.36f, 0f, 1.5f, 0.2f, "mm_darkTimber");
        }

        /// <summary>
        /// The ground before each door one can go in at is level with the house. Where that is a street, which keeps its slope,
        /// a house that would lie below it is raised on a foundation instead.
        /// </summary>
        static void Doorsteps()
        {
            int eased = 0, raised = 0, stepped = 0, gates = 0;
            foreach (var k in kitPicks)
            {
                if (HasSpots && k.v != null && k.v.name.StartsWith("stiltHouse") && Gangway(k)) stepped++;
                if (OpenOf(k) == null || k.v != null && k.v.kit == "land" || k.f.aloft) continue; // a great hall stands on a terrace and steps of its own
                float street = InCity(k.f.c) ? 0.5f : 0.75f; // outside the wall a trodden path to a door (HousePaths) is levelled with the rest
                float hw, hd, walk; PickSize(k, out hw, out hd, out walk);
                var n = FwdOf(k.yaw); var side = new Vector2(n.y, -n.x); float x = DoorX(k), was = k.at.y; bool did = false;
                var front = k.f.c + n * hd + side * x;
                // A yard wall right before the door has a gateway in it.
                for (int i = fences.Count - 1; i >= 0; i--)
                {
                    var w = fences[i]; var axis = Az(w.yaw); if (Mathf.Abs(Vector2.Dot(axis, n)) > 0.3f) continue;
                    float off = Vector2.Dot(w.c - front, n), at = Vector2.Dot(front - w.c, axis); if (off < -0.4f || off > walk + 1.9f || Mathf.Abs(at) > w.w * 0.5f + 1.1f) continue;
                    Gateway(i, at); gates++;
                }
                // A street in front that runs higher than the house lifts it.
                float g = float.MinValue; foreach (float o in new[] { 0.3f, 0.9f, 1.5f }) { var q = front + n * (walk + o); if (roadAt[Cell(q.x, q.y)] > street) g = Mathf.Max(g, Hat(q.x, q.y)); } if (!InCity(k.f.c)) foreach (float o in new[] { 2.1f, 2.7f }) { var q = front + n * (walk + o); if (roadAt[Cell(q.x, q.y)] > street && Hat(q.x, q.y) - was > 0.7f) g = Mathf.Max(g, Hat(q.x, q.y)); } // below a country road's bank
                float y = k.at.y = g - was > 0.1f ? g : was;
                if (y > was)
                {
                    raised++;
                    Underpin(k, was, y, hw, hd); // HouseWear.cs
                }
                var mid = front + n * (walk * 0.5f + 1.1f); float deep = walk * 0.5f + 1.5f;
                for (int gz = Mathf.FloorToInt(mid.y - Z0) - 8; gz <= Mathf.CeilToInt(mid.y - Z0) + 8; gz++)
                    for (int gx = Mathf.FloorToInt(mid.x - X0) - 8; gx <= Mathf.CeilToInt(mid.x - X0) + 8; gx++)
                    {
                        if (gz < 0 || gx < 0 || gz >= FH || gx >= FW) continue; int c = gz * FW + gx; if (roadAt[c] > street || !float.IsNaN(waterAt[c])) continue;
                        var q = new Vector2(X0 + gx, Z0 + gz) - mid;
                        float off = Mathf.Max(Mathf.Abs(Vector2.Dot(q, side)) - 1.6f, Mathf.Abs(Vector2.Dot(q, n)) - deep), ease = InCity(k.f.c) ? 1.5f : Mathf.Clamp(Mathf.Abs(field[c] - y) * 3f, 1.5f, 4.5f); if (off > ease) continue; // a hillside is dug away further out
                        float to = off <= 0f ? y : Mathf.Lerp(y, field[c], off / ease); if (Mathf.Abs(to - field[c]) > 0.03f) did = true; field[c] = to;
                    }
                if (did) eased++;
                // And where the street runs lower, more steps go down to it from the house's own.
                float foot = k.v == null ? walk + 1.2f : k.v.kit == "shop" ? walk + (k.v.wealth == 2 ? 0.3f : 0f) : k.v.wealth == 2 ? 1.5f : 1.1f;
                if (StepsDown(front, n, k.yaw, y, foot, k.v != null && k.v.kit == "shop" ? 2.4f : 1.8f, 0.14f)) stepped++; // the house's own lowest step is 0.15 m up, more on a taller house, and one steps up 0.3 m
            }
            // A courtyard's gate is let be where it stands, but its floor and steps are solid (kits.py, gate_cols), and the lowest is 0.15 m up: a street
            // lower than that by more than a hand's breadth would shut it.
            int gated = 0;
            foreach (var k in kitPicks)
            {
                if (k.v == null || k.v.kit != "gate" || k.f.aloft) continue;
                float hw, hd, walk; PickSize(k, out hw, out hd, out walk); var n = FwdOf(k.yaw);
                if (StepsDown(k.f.c + n * hd, n, k.yaw, k.at.y, (k.v.wealth == 2 ? 1.55f : 0.95f) * k.sz, 2.2f, 0.13f)) gated++;
            }
            // And a great building's door at the street (a city gate's guardroom), where the street lies lower than one can step.
            foreach (var k in kitPicks)
            {
                var great = OpenOf(k); if (!Deep(great) || k.f.aloft) continue; var n = FwdOf(k.yaw); var side = new Vector2(n.y, -n.x) * (k.mirror ? -1f : 1f);
                foreach (var s in great.sockets.insides)
                {
                    if (!HasDoors(s)) continue;
                    foreach (var d in s.doors)
                    {
                        if (d.z > 0.5f) continue; float f = d.face * Mathf.Deg2Rad; var to = n * Mathf.Cos(f) - side * Mathf.Sin(f);
                        if (StepsDown(k.f.c - side * (d.x * k.sx) - n * (d.y * k.sz), to, Mathf.Atan2(to.x, to.y) * Mathf.Rad2Deg, k.at.y + d.z, 0f, d.w + 0.4f, 0.26f)) gated++;
                    }
                }
            }
            // No ground comes up through a floor (it is drawn a metre at a time, so a metre round each house counts too).
            int lowered = 0;
            foreach (var k in kitPicks)
            {
                var within = OpenOf(k); if (within == null) continue; if (Deep(within)) { if (GroundUnder(k, within)) lowered++; continue; }
                float hw, hd, walk; PickSize(k, out hw, out hd, out walk); bool did = false; int reach = Mathf.CeilToInt(hw + hd) + 2;
                int cx = Mathf.RoundToInt(k.f.c.x - X0), cz = Mathf.RoundToInt(k.f.c.y - Z0);
                for (int gz = cz - reach; gz <= cz + reach; gz++)
                    for (int gx = cx - reach; gx <= cx + reach; gx++)
                    {
                        var l = PickLocal(k, new Vector2(X0 + gx, Z0 + gz)); if (Mathf.Abs(l.x) > hw + 0.8f || Mathf.Abs(l.y) > hd + 0.8f) continue;
                        if (gz < 0 || gx < 0 || gz >= FH || gx >= FW) continue; int c = gz * FW + gx; float most = k.at.y + (Mathf.Abs(l.x) < hw && Mathf.Abs(l.y) < hd ? 0f : 0.12f); if (field[c] > most) { if (field[c] > most + 0.1f) did = true; field[c] = most; }
                    }
                if (did) lowered++;
            }
            report.Add("    doorsteps: the ground before " + eased + " doors levelled, " + raised + " houses raised to their street, " + stepped + " given more steps down to it, " + gates + " gateways made in yard walls, " + lowered + " houses with the ground under them lowered, " + gated + " gates given steps down to their street");
            FromTheStreets();
        }

        /// <summary>From every street and lane of the city on foot, half a metre at a time: every door can be walked to. Where only a yard
        /// wall is in the way it gets a gateway; a house that others stand round on every side stays scenery.</summary>
        static void FromTheStreets()
        {
            if (!hasCity) return;
            const float C = 0.5f; int w = Mathf.CeilToInt(cityBox.width / C), h = Mathf.CeilToInt(cityBox.height / C);
            bool[] shut = null, yard = null; var queue = new LinkedList<int>(); int made = 0, total = 0; var cut = new List<string>();
            System.Action<Vector2, float, float, float, Foot> stamp = (c, yaw, hx, hz, gate) => // hx along the local x
            {
                var ex = Ax(yaw); var ez = Az(yaw); float reach = hx + hz;
                for (int iz = Mathf.Max(0, (int)((-c.y - reach - cityBox.yMin) / C)); iz < h && cityBox.yMin + iz * C < -c.y + reach; iz++)
                    for (int ix = Mathf.Max(0, (int)((-c.x - reach - cityBox.xMin) / C)); ix < w && cityBox.xMin + ix * C < -c.x + reach; ix++)
                    {
                        var p = new Vector2(-cityBox.xMin - ix * C, -cityBox.yMin - iz * C); var q = p - c;
                        if (Mathf.Abs(Vector2.Dot(q, ex)) < hx && Mathf.Abs(Vector2.Dot(q, ez)) < hz && (gate == null || gate == YardWall || !Through(gate, p, 0.3f))) (gate == YardWall ? yard : shut)[iz * w + ix] = true;
                    }
            };
            bool narrow = false; // first gateways enough to come by every house's base with room to spare; then who is still shut in, where a body may just squeeze by (RoomCheck.cs walks it)
            for (int round = 0; round < 90; round++)
            {
                shut = new bool[w * h]; yard = new bool[w * h]; var from = new int[w * h]; var cost = new int[w * h]; queue.Clear();
                foreach (var f in fences) stamp(f.c, f.yaw, f.d * 0.5f + 0.35f, f.w * 0.5f + 0.35f, YardWall);
                foreach (var f in walls) stamp(f.c, f.yaw, f.d * 0.5f + 0.35f, f.w * 0.5f + 0.35f, f);
                foreach (var k in kitPicks) { if (k.v != null && k.v.kit == "gate" || k.v == null && (k.model == null || k.model.name == "memorialArch")) continue; float hw, hd, walk; PickSize(k, out hw, out hd, out walk); float foot = !narrow && k.v != null && (k.v.kit == "res" || k.v.kit == "shop") ? 0.65f : 0.35f; stamp(k.f.c, k.yaw, hw + foot, hd + foot, null); } // a house's stone base stands out 0.35 m past its walls
                for (int i = 0; i < shut.Length; i++)
                {
                    cost[i] = int.MaxValue; int c = Cell(-cityBox.xMin - i % w * C, -cityBox.yMin - i / w * C);
                    if (roadAt[c] > 0.6f && !shut[i] && !yard[i]) { cost[i] = 0; from[i] = i; queue.AddLast(i); } else if (!float.IsNaN(waterAt[c])) shut[i] = true;
                }
                while (queue.Count > 0) // the fewest steps through yard walls
                {
                    int i = queue.First.Value, x = i % w, z = i / w; queue.RemoveFirst();
                    for (int d = 0; d < 4; d++)
                    {
                        int x2 = x + (d == 0 ? 1 : d == 1 ? -1 : 0), z2 = z + (d == 2 ? 1 : d == 3 ? -1 : 0); if (x2 < 0 || z2 < 0 || x2 >= w || z2 >= h) continue;
                        int j = z2 * w + x2, more = yard[j] ? 1 : 0; if (shut[j] || cost[j] <= cost[i] + more) continue;
                        cost[j] = cost[i] + more; from[j] = i; if (more == 0) queue.AddFirst(j); else queue.AddLast(j);
                    }
                }
                int walled = -1; total = 0; cut.Clear();
                foreach (var k in kitPicks)
                {
                    k.closed = (k.f.c + new Vector2(238, -149)).sqrMagnitude < 2f; // the way out of its door is up a bank too steep to walk ("Check the insides", 2026-12-23)
                    if (OpenOf(k) == null || !InCity(k.f.c) || Deep(OpenOf(k))) continue; // a great building's doors are gone to by "Check the insides"
                    float hw, hd, walk; PickSize(k, out hw, out hd, out walk); var n = FwdOf(k.yaw); int best = -1; total++;
                    float stand = k.v == null ? walk + 1.6f : k.v.kit == "shop" ? walk + 0.5f : k.v.wealth == 2 ? 1.8f : 1.35f; foreach (float o in new[] { stand, stand + 0.25f }) { var q = k.f.c + n * (hd + o) + new Vector2(n.y, -n.x) * DoorX(k); int ix = Mathf.RoundToInt((-q.x - cityBox.xMin) / C), iz = Mathf.RoundToInt((-q.y - cityBox.yMin) / C); if (ix < 0 || iz < 0 || ix >= w || iz >= h) continue; int i = iz * w + ix; if (cost[i] < int.MaxValue && (best < 0 || cost[i] < cost[best])) best = i; }
                    if (best < 0) { k.closed = true; cut.Add((k.v != null ? k.v.name : k.f.model) + " " + (-k.f.c.x).ToString("0") + " E " + (-k.f.c.y).ToString("0") + " N"); }
                    else if (cost[best] > 0 && walled < 0) walled = best;
                }
                if (walled < 0) { if (narrow) break; narrow = true; continue; }
                // Through the first wall on the way to that door; then look again, as one gateway often opens a whole court.
                var crossed = new List<int>(); for (int i = walled; from[i] != i; i = from[i]) if (yard[i]) crossed.Add(i);
                int last = crossed.Count - 1, first = last; while (first > 0 && cost[crossed[first - 1]] == cost[crossed[first]] + 1) first--;
                var at = crossed[(first + last) / 2]; var here = new Vector2(-cityBox.xMin - at % w * C, -cityBox.yMin - at / w * C); bool any = false;
                for (int i = fences.Count - 1; i >= 0; i--) if (InFoot(fences[i], here, 0.4f)) { Gateway(i, Vector2.Dot(here - fences[i].c, Az(fences[i].yaw))); any = true; }
                if (!any) { report.Add("    no wall found to open at " + here); break; }
                made++;
            }
            report.Add("    on foot from the streets: " + (total - cut.Count) + " of " + total + " doors, " + made + " gateways made for it" + (cut.Count > 0 ? "; houses on every side of " + string.Join(", ", cut) : ""));
        }
        static readonly Foot YardWall = new Foot();

        /// <summary>A house of Cloudrest whose door a body could not get to, and what gives it room: `other` puts its door at the other end of
        /// its front, `about` turns it round and moves it that many metres toward where its front was, `cut` opens a yard wall there.</summary>
        sealed class Tight { public string house; public Vector2 at, cut; public bool other; public float about; }
        static readonly Tight[] Tights = {
            new Tight { house = "resPoorC", at = new Vector2(151, 49), other = true },
            new Tight { house = "shopPoorB", at = new Vector2(215, 138), about = 1.6f }, // to face south
            new Tight { house = "resRichC", at = new Vector2(73, 179), about = 1.4f }, // to face west
            new Tight { house = "shopCommonA", at = new Vector2(-238, -30), cut = new Vector2(-244.25f, -26.7f) }, // the yard's north wall ended right before its door
        };

        /// <summary>Once every house is chosen, so that the same ones stand here and beside them; before doorsteps, gateways, grass and people.</summary>
        static void Reopen()
        {
            if (land.id != "azureFoothills") return;
            foreach (var t in Tights)
            {
                string who = t.house + " " + t.at.x + " E " + t.at.y + " N";
                var k = kitPicks.Find(o => o.v != null && o.v.name == t.house && (o.f.c + t.at).sqrMagnitude < 2f);
                if (k == null) { report.Add("    NOT FOUND, so its door is not eased: " + who); continue; }
                if (t.other) k.mirror = !k.mirror;
                if (t.about > 0f)
                {
                    k.f.c += FwdOf(k.yaw) * t.about; k.at = new Vector3(k.f.c.x, k.at.y, k.f.c.y); k.yaw += 180f;
                }
                if (t.cut != Vector2.zero)
                {
                    int i = fences.FindIndex(w => InFoot(w, U(t.cut), 0.4f)); if (i < 0) { report.Add("    NO YARD WALL to open by " + who); continue; }
                    Gateway(i, Vector2.Dot(U(t.cut) - fences[i].c, Az(fences[i].yaw)));
                }
                report.Add("    its door given room: " + who + (t.other ? ", mirrored" : t.about > 0f ? ", turned about, now " + (-k.f.c.x).ToString("0.0") + " E " + (-k.f.c.y).ToString("0.0") + " N" : ", the yard wall opened"));
            }
        }

        /// <summary>A whole model (the web game's buildings) on a footprint: facing the street, scaled evenly to fill it.</summary>
        static KitPick ModelFit(Foot f, string name)
        {
            var asset = UnityEditor.AssetDatabase.LoadAssetAtPath<GameObject>(ModelDir + name + ".gltf");
            if (asset == null) { report.Add("    missing model " + name); return null; }
            var rs = asset.GetComponentsInChildren<Renderer>(true);
            if (rs.Length == 0) return null;
            var bb = rs[0].bounds; foreach (var r in rs) bb.Encapsulate(r.bounds);
            float W, D; Vector2 n;
            if (name == "memorialArch")
            {
                float yr = f.yaw * Mathf.Deg2Rad; bool byW = f.w >= f.d; W = byW ? f.w : f.d; D = 99f; // it spans the long side
                n = byW ? new Vector2(Mathf.Cos(yr), -Mathf.Sin(yr)) : new Vector2(Mathf.Sin(yr), Mathf.Cos(yr));
            }
            else n = Front(f, out W, out D);
            float s = Mathf.Clamp(Mathf.Min(W / bb.size.x, D / bb.size.z), name == "memorialArch" ? 0.5f : 0.7f, 1.6f);
            return new KitPick { f = f, model = asset, local = bb, sx = s, sz = s, at = new Vector3(f.c.x, f.y + f.lift, f.c.y), yaw = Mathf.Atan2(n.x, n.y) * Mathf.Rad2Deg };
        }

        /// <summary>
        /// The side of the footprint that faces a street (the most road just outside it), then the kit model whose
        /// width along that side and depth back from it are nearest the footprint's, stretched at most a fifth.
        /// </summary>
        static KitPick Fit(Foot f, bool stall, string[] pools, List<KitStreet.Variant> vars, int wealth, int storeys, float least = 0.8f, float most = 1.25f)
        {
            // In a dry land's walled city most build of its rammed earth, and only where none of those houses fits does tile stand after all (HouseLook.cs).
            if (Mixed() && !stall && !Office(f) && DustCountry() && !townStyle.ContainsKey(f) && HouseLook.Share(-f.c.x, -f.c.y, 73u) < HouseLook.EarthShare(wealth)) { var earth = Fitting(f, false, pools, vars, wealth, storeys, least, most, true); if (earth != null) return earth; }
            return Fitting(f, stall, pools, vars, wealth, storeys, least, most, false);
        }

        static KitPick Fitting(Foot f, bool stall, string[] pools, List<KitStreet.Variant> vars, int wealth, int storeys, float least, float most, bool earthen)
        {
            float W, D; var bestN = Front(f, out W, out D);
            // A styled town (FoothillsSettle.cs TownFeet): about three plots in five take one of the town's own houses, the heavier ones toward its middle.
            Vector3 town_; bool styled = townStyle.TryGetValue(f, out town_) && (!keepsMarket.Contains(town_) || Mixed() && !stall && !Office(f) && HouseLook.Share(-f.c.x, -f.c.y, 71u) < HouseLook.OwnShare(pools[0] == "res", wealth)), ownHere = styled && Hash01(f.c, 71) < 0.62f; float far = OutOfTown(f);
            string styleHere = null; if (styled) styleName.TryGetValue(town_, out styleHere); bool dusty = styleHere == "dustVillage"; string set = HomesOf(styleHere); if (earthen) dusty = styled = true; if (dusty || set != null) ownHere = true; // a dust village's streets are all its own earth houses
            var offers = new List<HouseLook.Offer>(); var offered = new List<KitStreet.Variant>();

            KitStreet.Variant best = null; float bestScore = float.MaxValue, bsx = 1, bsz = 1;
            for (int pi = 0; pi < pools.Length; pi++)
                foreach (var v in vars)
                {
                    bool dustOwn = dusty && !stall && v.name.StartsWith("wtDust");
                    bool setOwn = !stall && HomesHouse(v, set); if (IsHomes(v.name) && !setOwn) continue; // a land's own houses (FoothillsHomes.cs): only where a plan asks for that set
                    if (v.kit != pools[pi] || Rural(v.name) && !dustOwn && !setOwn || KitStreet.Opens(v)) continue; // the country's houses are placed by name
                    if ((dusty && !dustOwn || set != null && !setOwn) && !stall && (v.kit == "res" || v.kit == "shop")) continue; // no grey tile among them: an odd plot takes the nearest of its own (the second call's wider bounds)
                    if (!stall && (v.kit == "res" || v.kit == "shop") && !vars.Exists(o => o.name == v.name + "Open")) continue; // one can go into every house
                    float sx = W / v.w, sz = D / v.d;
                    if (sx < least || sx > most || sz < least || sz > most) continue;
                    float score = Mathf.Abs(Mathf.Log(sx)) + Mathf.Abs(Mathf.Log(sz)) + pi * 0.3f;
                    if (!stall) score += 2f * Mathf.Max(0f, 0.9f - Mathf.Min(sx, sz)); // a squeezed house has squeezed rooms
                    if (!stall) score += Mathf.Abs(v.wealth - wealth) * 0.12f + (v.storeys != storeys ? 0.15f : 0f);
                    bool own = v.name.StartsWith("wt") || setOwn; // a water town's own (watertown.py): only where a plan asks for them
                    if (own && !styled) continue;
                    if (own && !setOwn && v.name.StartsWith("wtDust") != dusty) continue; // each style keeps to its own family
                    if (own && ownHere) score -= 0.45f * (v.name == "wtBoardHouse" || v.name == "wtShopLow" || v.name == "wtDustLongHouse" || v.name == "wtDustShopLow" || setOwn && (v.name == set + "LongHouse" || v.name == set + "ShopLow") ? (far < 0.35f ? 0.6f : 1f) : far > 0.8f ? 0.6f : 1f);
                    else if (own) score += 1f;
                    // A little variety between neighbours of the same size.
                    float jitter = Mathf.Abs(Mathf.Sin(f.c.x * 12.9898f + f.c.y * 78.233f + NameSeed(v.name)));
                    score += jitter * (stall ? 0.8f : 0.08f); // stalls of a size are all alike, so pick among them freely
                    if (score < bestScore) { bestScore = score; best = v; bsx = sx; bsz = sz; }
                    offers.Add(new HouseLook.Offer { name = v.name, score = score }); offered.Add(v);
                }
            if (best == null) return null; bool held = stall || !Mixed() || Held(f); KitPick twin = null;
            if (!held)
            {
                // Of those that fit about as well, the one that does not stand next door already.
                var near = Neighbours(f); int c = Office(f) ? offered.IndexOf(best) : HouseLook.Choose(offers, near); best = offered[c]; bsx = W / best.w; bsz = D / best.d; twin = Twin(f, best.name);
            }
            if (stall)
            {
                // Stalls of a size are all alike to the street, so every stall model that fits takes an even share,
                // chosen by where the stall stands (the same stall every build).
                var fits = vars.FindAll(v => v.kit == "stall" && W / v.w >= 0.9f && W / v.w <= 1.1f && D / v.d >= 0.9f && D / v.d <= 1.12f);
                if (fits.Count == 0) fits = vars.FindAll(v => v.kit == "stall" && W / v.w >= 0.8f && W / v.w <= 1.25f && D / v.d >= 0.8f && D / v.d <= 1.25f);
                uint k = (uint)(Mathf.RoundToInt(f.c.x * 4f) * 73856093) ^ (uint)(Mathf.RoundToInt(f.c.y * 4f) * 19349663);
                best = fits[(int)(k % (uint)fits.Count)]; bsx = W / best.w; bsz = D / best.d;
            }
            int h = Mathf.Abs(Mathf.RoundToInt(f.c.x * 7.3f + f.c.y * 3.7f));
            return new KitPick
            {
                f = f, v = best, sx = bsx, sz = bsz, mirror = twin != null ? !twin.mirror : h % 2 == 0, // two alike side by side are at least each other's mirror
                at = new Vector3(f.c.x, f.y + f.lift, f.c.y),
                yaw = Mathf.Atan2(bestN.x, bestN.y) * Mathf.Rad2Deg, // the kit's front is its +z
            };
        }

        static float NameSeed(string s) { uint h = 2166136261; foreach (char ch in s) { h ^= ch; h *= 16777619; } return (h % 1000) * 0.7371f; } // not a fraction of 2 pi, or names share phases

        // -- The Material Maker materials ----------------------------------------------------------------------
        // Every kit building's near model (art/blender/steamkit/build.py material_target) names its parts' materials:
        // mm_<material> wears the Material Maker export in art/steam-materials/<material>/ (Unity/URP export), and
        // mm_<material>_<hex> a copy tinted by that colour over the texture's own. A material not exported yet shows
        // as a plain colour. The city's roads wear the paving (PavingTile).
        const string KitModels = "Assets/Models/steam/kit/";
        const string MMDir = "Assets/World/Materials/MaterialMaker/";
        static readonly string[] MMNames = { "plaster", "darkTimber", "roofTiles", "redLacquer", "stoneFoundation", "avenuePaving", "alleyPaving", "dirtRoad", "doorsShutters", "canopyFabric" };
        static readonly Dictionary<string, Material> mmMats = new Dictionary<string, Material>();
        // The colour each texture was made in: a tinted copy multiplies the texture by (its colour / this).
        static readonly Dictionary<string, string> TintRef = new Dictionary<string, string> {
            { "plaster", "e6dfcd" }, { "darkTimber", "6f4827" }, { "redLacquer", "9c3027" }, { "roofTiles", "48525e" }, { "stoneFoundation", "8d8a80" }, { "avenuePaving", "99948a" }, { "alleyPaving", "7d786e" } };

        static void LoadMaterials()
        {
            mmMats.Clear(); wornOf.Clear();
            var plain = new Dictionary<string, Color> {
                { "plaster", new Color(0.89f, 0.86f, 0.79f) }, { "darkTimber", new Color(0.27f, 0.19f, 0.12f) }, { "roofTiles", new Color(0.28f, 0.3f, 0.33f) },
                { "redLacquer", new Color(0.55f, 0.2f, 0.16f) }, { "stoneFoundation", new Color(0.55f, 0.53f, 0.49f) }, { "avenuePaving", new Color(0.6f, 0.58f, 0.54f) },
                { "alleyPaving", new Color(0.49f, 0.47f, 0.43f) }, { "dirtRoad", new Color(0.57f, 0.49f, 0.38f) }, { "doorsShutters", new Color(0.42f, 0.31f, 0.22f) },
                { "canopyFabric", new Color(0.92f, 0.9f, 0.86f) } };
            foreach (var n in MMNames) mmMats["mm_" + n] = MMMaterial(n, plain[n]);
            KitStreet.Resolve = KitMaterial; KitStreet.Wears = Worn;
        }

        /// <summary>The material for a kit part's material name: mm_name, a tinted mm_name_hex, or null (the atlas).</summary>
        static Material KitMaterial(string name)
        {
            Material m;
            if (name.StartsWith("glow_")) return mmMats.TryGetValue(name, out m) ? m : GlowMaterial(name);
            if (name.StartsWith("own_")) return mmMats.TryGetValue(name, out m) ? m : Hotwork(name) ? HotMaterial(name) : OwnMaterial(name);
            if (name.StartsWith(SheetPrefix)) return mmMats.TryGetValue(name, out m) ? m : SheetMaterial(name); // a later region's own sheet (KitSheets.cs)
            if (!name.StartsWith("mm_")) return null;
            string own; if (regional.TryGetValue(name, out own)) name = own;
            if (mmMats.TryGetValue(name, out m)) return m;
            int cut = name.LastIndexOf('_');
            if (cut <= 3) return null;
            string bas = name.Substring(0, cut), hex = name.Substring(cut + 1);
            Material baseMat;
            if (!mmMats.TryGetValue(bas, out baseMat)) return null;
            Color c;
            if (!ColorUtility.TryParseHtmlString("#" + hex, out c)) return baseMat;
            bool textured = baseMat.GetTexture("_BaseMap") != null;
            string material = bas.Substring(3), refHex;
            Color tint;
            if (material == "canopyFabric") tint = textured ? Color.Lerp(c, Color.white, 0.12f) : c; // pale linen: the stall colour lifted a little
            else if (TintRef.TryGetValue(material, out refHex) && textured)
            {
                Color r; ColorUtility.TryParseHtmlString("#" + refHex, out r);
                float most = material == "roofTiles" ? 3f : 1.6f; // gold glaze over grey-blue tiles asks for more red than the texture has
                tint = new Color(Mathf.Min(most, c.r / Mathf.Max(0.05f, r.r)), Mathf.Min(most, c.g / Mathf.Max(0.05f, r.g)), Mathf.Min(most, c.b / Mathf.Max(0.05f, r.b)), 1f);
            }
            else tint = c;
            string path = MMDir + material + "/" + material + "_" + hex + ".mat";
            m = UnityEditor.AssetDatabase.LoadAssetAtPath<Material>(path);
            if (m == null) { m = new Material(baseMat); UnityEditor.AssetDatabase.CreateAsset(m, path); }
            else { m.shader = baseMat.shader; m.CopyPropertiesFromMaterial(baseMat); }
            m.SetColor("_BaseColor", tint);
            if (name == "mm_stoneFoundation_8a6a58") m.SetFloat("_BumpScale", 0.45f); // the brown brick of hearths and chimneys: cut as deep as the blocks of a foundation, a fire beside it lit only the edges
            UnityEditor.EditorUtility.SetDirty(m);
            mmMats[name] = m;
            return m;
        }

        /// <summary>A URP Lit material from a Material Maker Unity/URP export (art/steam-materials/name/name_*.png), copied into
        /// the project and imported as 2048 masters: albedo (sRGB), normal map, metal and smoothness, occlusion.</summary>
        static Material MMMaterial(string name, Color plain)
        {
            string src = System.IO.Path.GetFullPath("../../art/steam-materials/" + name), dst = MMDir + name + "/";
            System.IO.Directory.CreateDirectory(dst);
            var maps = new Dictionary<string, Texture2D>();
            foreach (var part in new[] { "albedo", "normal", "metal_smoothness", "occlusion", "height" })
            {
                string from = System.IO.Path.Combine(src, name + "_" + part + ".png"), to = dst + name + "_" + part + ".png";
                if (!System.IO.File.Exists(from)) continue;
                if (!System.IO.File.Exists(to) || System.IO.File.GetLastWriteTimeUtc(to) < System.IO.File.GetLastWriteTimeUtc(from)) System.IO.File.Copy(from, to, true);
                UnityEditor.AssetDatabase.ImportAsset(to);
                var ti = (UnityEditor.TextureImporter)UnityEditor.AssetImporter.GetAtPath(to);
                bool normal = part == "normal", colour = part == "albedo";
                var want = normal ? UnityEditor.TextureImporterType.NormalMap : UnityEditor.TextureImporterType.Default;
                if (ti.textureType != want || ti.sRGBTexture != colour || ti.maxTextureSize != 2048 || ti.anisoLevel != 8)
                {
                    ti.textureType = want; ti.sRGBTexture = colour; ti.maxTextureSize = 2048; ti.anisoLevel = 8; ti.mipmapEnabled = true;
                    ti.wrapMode = TextureWrapMode.Repeat;
                    ti.textureCompression = UnityEditor.TextureImporterCompression.CompressedHQ;
                    ti.SaveAndReimport();
                }
                maps[part] = UnityEditor.AssetDatabase.LoadAssetAtPath<Texture2D>(to);
            }
            string matPath = dst + name + ".mat";
            var mat = UnityEditor.AssetDatabase.LoadAssetAtPath<Material>(matPath);
            if (mat == null) { mat = new Material(Shader.Find("Universal Render Pipeline/Lit")); UnityEditor.AssetDatabase.CreateAsset(mat, matPath); }
            mat.shader = Shader.Find(name == "roofTiles" ? "AscendantDao/Snowy" : name == "plaster" ? PlasterWalls.Wears : "Universal Render Pipeline/Lit");
            Texture2D t;
            mat.SetColor("_BaseColor", maps.ContainsKey("albedo") ? Color.white : plain);
            mat.SetTexture("_BaseMap", maps.TryGetValue("albedo", out t) ? t : null);
            mat.SetTexture("_BumpMap", maps.TryGetValue("normal", out t) ? t : null);
            mat.SetFloat("_BumpScale", name == "canopyFabric" ? 0.25f : 1f); // linen is woven, not tiled
            if (t != null) mat.EnableKeyword("_NORMALMAP"); else mat.DisableKeyword("_NORMALMAP");
            mat.SetTexture("_MetallicGlossMap", maps.TryGetValue("metal_smoothness", out t) ? t : null);
            if (t != null) mat.EnableKeyword("_METALLICSPECGLOSSMAP"); else mat.DisableKeyword("_METALLICSPECGLOSSMAP");
            mat.SetFloat("_Metallic", 0f);
            // With the map, smoothness is the map's alpha times this. Fired clay reads as metal at full gloss on the
            // big plain roof slopes (bright stripes down every tile row), so the roof keeps a third of it.
            mat.SetFloat("_Smoothness", t != null ? (name == "roofTiles" ? 0.35f : 1f) : 0.15f);
            mat.SetFloat("_SmoothnessTextureChannel", 0f);
            mat.SetTexture("_OcclusionMap", maps.TryGetValue("occlusion", out t) ? t : null);
            mat.SetFloat("_OcclusionStrength", name == "canopyFabric" ? 0.3f : 1f);
            if (t != null) mat.EnableKeyword("_OCCLUSIONMAP"); else mat.DisableKeyword("_OCCLUSIONMAP");
            mat.enableInstancing = false; // SRP Batcher
            UnityEditor.EditorUtility.SetDirty(mat);
            report.Add("  material: " + name + (maps.Count == 0 ? ": not exported yet (art/steam-materials/" + name + "/), shown as a plain colour" : ": " + string.Join(", ", new List<string>(maps.Keys).ToArray())));
            return mat;
        }

        /// <summary>The city's paving, laid over the ground along each city road, 4 cm above it with world-space UVs at
        /// the texture's own size: the streets in large avenue slabs, the lanes and alleys in small uneven setts. Lanes
        /// sit a little lower than streets, so where they meet the street's slabs win. The other roads, the market
        /// square and the banks wear the packed dirt through the ground's earth layer (FoothillsBuilder.Layers).</summary>
        static void PavingTile(int a, int b)
        {
            Material avenue, alley;
            if (!mmMats.TryGetValue("mm_avenuePaving", out avenue) || !mmMats.TryGetValue("mm_alleyPaving", out alley)) return;
            avenue = KitMaterial("mm_avenuePaving") ?? avenue; alley = KitMaterial("mm_alleyPaving") ?? alley; // this land's own, if its plan names them (LandLook.cs)
            GameObject root = null; int pieces = 0;
            var paved = new List<Road>(roads); paved.AddRange(sectWays); // and the sect's ways (FoothillsSect.cs)
            foreach (var r in paved)
            {
                if (r.id == null || !r.id.StartsWith("city") && !r.id.StartsWith("sectWay") && r.kind != "avenue") continue;
                bool street = r.kind == "street" || r.kind == "avenue"; // the avenues from gate to gate; through the market square they are narrower, with packed earth either side
                var mat = street ? avenue : alley; float size = street ? 2f : 2f, lift = street ? 0.045f : 0.035f;
                // The road resampled every metre, in runs that start inside this tile.
                var pts = new List<Vector2>();
                for (int i = 0; i < r.pts.Count - 1; i++)
                {
                    float len = Vector2.Distance(r.pts[i], r.pts[i + 1]); int n = Mathf.Max(1, Mathf.CeilToInt(len)); // a metre at a time, as the ground is
                    for (int k = 0; k < n; k++) pts.Add(Vector2.Lerp(r.pts[i], r.pts[i + 1], k / (float)n));
                }
                pts.Add(r.pts[r.pts.Count - 1]);
                var run = new List<Vector2>(); bool narrow = false;
                System.Action flush = () =>
                {
                    if (run.Count >= 2)
                    {
                        if (root == null) { root = new GameObject("Paving"); root.isStatic = true; }
                        Ribbon(root.transform, r.id + " " + a + "," + b + " " + pieces, run, narrow ? MarketWay : r.width * 0.5f, lift, size, mat); pieces++;
                    }
                    run = new List<Vector2>();
                };
                for (int i = 0; i < pts.Count; i++)
                {
                    bool inside = InTile(pts[i], a, b) && !OnBridge(pts[i]), market = r.kind == "avenue" && squareRect.Contains(new Vector2(-pts[i].x, -pts[i].y));
                    if (run.Count > 0 && market != narrow) { run.Add(pts[i]); flush(); }
                    if (run.Count == 0) narrow = market;
                    if (inside || (run.Count > 0)) run.Add(pts[i]);
                    if (!inside && run.Count > 0) flush();
                }
                flush();
            }
        }

        /// <summary>Half the width of the avenues' paving where they cross the market.</summary>
        const float MarketWay = 3.4f;

        /// <summary>
        /// The ground's height as it is drawn round a point of the paving: the highest within half a metre, at most 10 cm over the point itself.
        /// Between two of the paving's points the ground, folded along its own metres, otherwise comes up through the slabs beside a bank.
        /// </summary>
        static float Top(Vector2 q)
        {
            float here = Hat(q.x, q.y), top = here;
            for (int i = 0; i < 8; i++) { float a = i * 0.785398f; top = Mathf.Max(top, Hat(q.x + Mathf.Cos(a) * 0.5f, q.y + Mathf.Sin(a) * 0.5f)); }
            return Mathf.Min(top, here + 0.1f);
        }

        static void Ribbon(Transform root, string name, List<Vector2> pts, float hw, float lift, float size, Material mat)
        {
            int across = Mathf.Max(5, Mathf.CeilToInt(hw * 2f / 0.9f) + 1);
            var verts = new List<Vector3>(); var uvs = new List<Vector2>(); var tris = new List<int>();
            var mid = pts[pts.Count / 2]; float nx = Mathf.Round(mid.x / size), nz = Mathf.Round(mid.y / size); // whole slabs from the middle of the world, so pieces still meet: the packed build keeps few bits of a large number, and far out the slabs tore
            for (int i = 0; i < pts.Count; i++)
            {
                var dir = (pts[Mathf.Min(i + 1, pts.Count - 1)] - pts[Mathf.Max(i - 1, 0)]).normalized;
                var side = new Vector2(-dir.y, dir.x);
                for (int k = 0; k < across; k++)
                {
                    var q = pts[i] + side * hw * (2f * k / (across - 1) - 1f);
                    verts.Add(new Vector3(q.x, Top(q) + lift, q.y));
                    uvs.Add(new Vector2(q.x / size - nx, q.y / size - nz));
                }
                if (i == 0) continue;
                int b0 = (i - 1) * across, b1 = i * across;
                for (int k = 0; k < across - 1; k++)
                    tris.AddRange(new[] { b0 + k, b1 + k, b0 + k + 1, b0 + k + 1, b1 + k, b1 + k + 1 });
            }
            var mesh = new Mesh { name = "Paving " + name };
            mesh.SetVertices(verts); mesh.SetUVs(0, uvs); mesh.SetTriangles(tris, 0);
            mesh.RecalculateNormals();
            // Wind the faces up whichever way the road runs.
            var nm = mesh.normals; if (nm.Length > 0 && nm[0].y < 0) { var t = mesh.triangles; for (int i = 0; i < t.Length; i += 3) { int x = t[i]; t[i] = t[i + 1]; t[i + 1] = x; } mesh.triangles = t; mesh.RecalculateNormals(); }
            mesh.RecalculateTangents(); mesh.RecalculateBounds();
            UnityEditor.AssetDatabase.CreateAsset(mesh, Out + "Tiles/Paving " + name + ".asset");
            var go = new GameObject(name, typeof(MeshFilter), typeof(MeshRenderer));
            go.transform.SetParent(root, false);
            go.GetComponent<MeshFilter>().sharedMesh = mesh;
            var mr = go.GetComponent<MeshRenderer>(); mr.sharedMaterial = mat; mr.shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off;
            go.isStatic = true;
        }

        /// <summary>A shape only the camera minds (FollowCamera.OnlyLayer), on a child of its own.</summary>
        static GameObject ForCamera(Transform at, Mesh mesh)
        {
            var go = new GameObject("Camera shape") { layer = FollowCamera.OnlyLayer, isStatic = true };
            go.transform.SetParent(at, false);
            if (mesh != null) go.AddComponent<MeshCollider>().sharedMesh = mesh;
            return go;
        }

        /// <summary>What a kit building's walls leave out: a house's eaves and roof (its far model), a shop's awning, a stall's cloth and wares.</summary>
        static void CameraShape(Transform go, KitStreet.Variant v)
        {
            MeshFilter near = null, far = null, gate = null;
            foreach (var f in go.GetComponentsInChildren<MeshFilter>())
            {
                if (f.name.EndsWith("_LOD0")) near = f; else if (f.name.EndsWith("_LOD1")) gate = f; else if (f.name.EndsWith("_LOD2")) far = f;
            }
            // What the simple shapes below leave out (a hanging cloth, a sign, an eave's end): the camera keeps its lens off the true outline.
            if (near != null) ForCamera(near.transform, near.sharedMesh).layer = FollowCamera.OutlineLayer;
            if (v.kit == "stall")
            {
                if (near == null) return;
                var b = near.sharedMesh.bounds; // the front is +z
                bool sloped = v.form != "tent" && v.form != "parasol";
                float top = v.eave > 0f ? v.eave + 0.46f : b.max.y, back = -v.d * 0.5f, front = b.max.z, drop = 0.55f;
                var cloth = ForCamera(go, null).AddComponent<BoxCollider>();
                if (sloped)
                {
                    cloth.transform.localPosition = new Vector3(0, top - 0.1f - drop * 0.5f, (front + back) * 0.5f);
                    cloth.transform.localRotation = Quaternion.Euler(Mathf.Atan2(drop, front - back) * Mathf.Rad2Deg, 0, 0);
                    cloth.size = new Vector3(b.size.x, 0.16f, front - back + 0.1f);
                }
                else
                {
                    cloth.center = new Vector3(0, v.eave + 0.12f, b.center.z); cloth.size = new Vector3(b.size.x, 0.6f, b.size.z);
                    var crown = ForCamera(go, null).AddComponent<BoxCollider>();
                    crown.center = new Vector3(0, v.eave + 0.6f, b.center.z); crown.size = new Vector3(b.size.x * 0.45f, 0.5f, b.size.z * 0.45f);
                }
                var wares = ForCamera(go, null).AddComponent<BoxCollider>();
                wares.center = new Vector3(0, 1.05f, v.d * 0.5f - 0.55f); wares.size = new Vector3(v.w - 0.3f, 0.55f, 0.85f);
                if (v.form != "parasol") foreach (float x in new[] { -1f, 1f }) foreach (float z in new[] { -1f, 1f })
                    {
                        var post = ForCamera(go, null).AddComponent<BoxCollider>();
                        post.center = new Vector3(x * (v.w * 0.5f - 0.1f), top * 0.5f, z * (v.d * 0.5f - 0.1f)); post.size = new Vector3(0.1f, top, 0.1f);
                    }
                return;
            }
            if (v.kit == "gate" || KitStreet.Opens(v) && v.kit != "shop") { if (gate != null) ForCamera(gate.transform, gate.sharedMesh); return; }
            if (KitStreet.Opens(v)) { if (gate != null) ForCamera(gate.transform, gate.sharedMesh); }
            else if (far != null) ForCamera(far.transform, far.sharedMesh);
            if (v.kit == "shop")
            {
                var awning = ForCamera(go, null).AddComponent<BoxCollider>();
                awning.transform.localPosition = new Vector3(0, v.floor + 2.5f, v.d * 0.5f + 0.65f);
                awning.transform.localRotation = Quaternion.Euler(23f, 0, 0);
                awning.size = new Vector3(v.w + 0.2f, 0.16f, 1.5f);
                // The shutters folded back at both sides, and the hanging sign of the better-off (the side away from the way in).
                foreach (float s in new[] { -1f, 1f })
                {
                    if (KitStreet.Opens(v) && s * -v.sockets.doors[0].x > 0f) continue; // nothing stands in an open shop's way in
                    var shutter = ForCamera(go, null).AddComponent<BoxCollider>();
                    shutter.center = new Vector3(s * (v.w * 0.5f - 0.35f), v.floor + 1.3f, v.d * 0.5f + 0.3f); shutter.size = new Vector3(0.56f, 2.6f, 0.66f);
                }
                if (v.wealth >= 1)
                {
                    var sign = ForCamera(go, null).AddComponent<BoxCollider>();
                    sign.center = new Vector3(Mathf.Sign(v.doorX) * (v.w * 0.5f - 0.5f), v.floor + 1.5f, v.d * 0.5f + 1.3f); sign.size = new Vector3(0.2f, 1.9f, 0.6f);
                }
            }
        }

        /// <summary>The Island That Breathes goes up and down (Breathing.cs), so nothing of it is static.</summary>
        static void Breathes(GameObject go) { Freed(go); go.AddComponent<AscendantDao.Game.Breathing>(); }

        /// <summary>Nothing of it is static, so that a script of the game can move it: Grandfather Reef lies still until one does.</summary>
        static void Freed(GameObject go)
        {
            foreach (var t in go.GetComponentsInChildren<Transform>(true)) t.gameObject.isStatic = false;
            var body = go.AddComponent<Rigidbody>(); body.isKinematic = true; body.useGravity = false;
        }

        /// <summary>The kit buildings standing in one tile, into the tile's scene.</summary>
        static void KitTile(int a, int b)
        {
            GameObject root = null; int roofs = 0;
            foreach (var p in kitPicks)
            {
                if (!InTile(p.f.c, a, b)) continue;
                if (root == null) { root = new GameObject("Kit buildings"); root.isStatic = true; }
                if (OpenBuilding(root.transform, p)) continue;
                if (p.model != null)
                {
                    var m = (GameObject)UnityEditor.PrefabUtility.InstantiatePrefab(p.model, root.transform);
                    UnityEditor.PrefabUtility.UnpackPrefabInstance(m, UnityEditor.PrefabUnpackMode.Completely, UnityEditor.InteractionMode.AutomatedAction);
                    m.transform.SetPositionAndRotation(p.at, Quaternion.Euler(0, p.yaw, 0));
                    m.transform.localScale = Vector3.one * p.sx;
                    foreach (var t in m.GetComponentsInChildren<Transform>(true)) t.gameObject.isStatic = true;
                    if (p.model.name == "memorialArch") { foreach (var f in m.GetComponentsInChildren<MeshFilter>()) f.gameObject.AddComponent<MeshCollider>().sharedMesh = f.sharedMesh; continue; } // you walk through it
                    // One box to stand against: the model's walls, not its eaves.
                    var col = new GameObject("Collider"); col.transform.SetParent(m.transform, false); col.isStatic = true;
                    var bc = col.AddComponent<BoxCollider>();
                    bc.center = p.local.center;
                    bc.size = new Vector3(p.local.size.x * 0.82f, p.local.size.y, p.local.size.z * 0.82f);
                    foreach (var f in m.GetComponentsInChildren<MeshFilter>()) ForCamera(f.transform, f.sharedMesh); // its eaves
                    continue;
                }
                KitStreet.Variant yardLeaf; var bareGate = BareGate(p, out yardLeaf); // LandYardGates.cs
                var go = KitStreet.Place(root.transform, bareGate ?? p.v, kitMat, p.at, p.yaw, false); if (bareGate != null) { go.name = p.v.name; YardLeaves(p, yardLeaf); }
                go.transform.localScale = new Vector3(p.mirror ? -p.sx : p.sx, HeightOf(p), p.sz);
                var g = go.GetComponent<LODGroup>();
                if (g != null) g.RecalculateBounds();
                CameraShape(go.transform, p.v); if (WardRoof(go, p)) roofs++; Weathered(go, p); PutOut(go, p); // FoothillsRoofs.cs before HouseWear.cs: what is worn is the ward's own tile
                Cavern(go.transform, p);
                if (p.v.name == "turtleIsle") Breathes(go); else if (p.v.name == "grandfatherReef") Freed(go);
            }
            if (roofs > 0) report.Add("  " + roofs + " closed houses under their ward's own tiles in tile " + a + "_" + b);
            if (root != null) SignTile(root.transform, a, b); // LandSigns.cs
            if (root != null) CutNeighbours(root.transform, a, b);
        }
    }
}
