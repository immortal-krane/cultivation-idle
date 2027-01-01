// Street dressing in the kit district (art/blender/steamkit/kits.py, "street props"): lanterns on posts along the
// avenues, lanterns strung across the lanes between the houses facing each other, a banner pole and a pile of goods
// by many shop fronts, stone lanterns either side of the grand gates and a fire-water vat by some common ones.
// Every place is chosen from where the layout already put the buildings and roads, the same every build, and
// nothing stands in a road, a doorway or another building.
using System.Collections.Generic;
using UnityEngine;

namespace AscendantDao.EditorTools
{
    public static partial class FoothillsBuilder
    {
        sealed class DressPick { public KitStreet.Variant v; public Vector3 at; public float yaw, scale = 1f; }
        sealed class LanternString { public Vector3 a, b; public bool red; }

        static readonly List<DressPick> dress = new List<DressPick>();
        static readonly List<LanternString> lanternStrings = new List<LanternString>();
        static List<KitStreet.Variant> kitVars;
        static Rect kitAreaEN;

        static KitStreet.Variant PropVariant(string name) { name = OwnPiece(name); return kitVars == null ? null : kitVars.Find(v => v.kit == "prop" && v.name == name); }
        static float Hash01(Vector2 p, float salt) { return Mathf.Abs(Mathf.Sin(p.x * 12.9898f + p.y * 78.233f + salt * 37.719f) * 43758.5453f) % 1f; }
        static bool InKitArea(Vector2 p) { return kitAreaEN.Contains(new Vector2(-p.x, -p.y)); }
        static Vector2 FwdOf(float yaw) { float r = yaw * Mathf.Deg2Rad; return new Vector2(Mathf.Sin(r), Mathf.Cos(r)); }
        /// <summary>A yaw that points the prop's arm (its model's -Z, Blender +Y) along `d`.</summary>
        static float ArmYaw(Vector2 d) { return Mathf.Atan2(-d.x, -d.y) * Mathf.Rad2Deg; }

        static bool InFoot(Foot f, Vector2 p, float r)
        {
            float far = (f.w + f.d) * 0.5f + Mathf.Abs(r) * 2f + 0.1f; if ((p - f.c).sqrMagnitude > far * far) return false; // most are nowhere near
            float yr = f.yaw * Mathf.Deg2Rad;
            var lz = new Vector2(Mathf.Sin(yr), Mathf.Cos(yr)); var lx = new Vector2(Mathf.Cos(yr), -Mathf.Sin(yr));
            var q = p - f.c;
            if (f.round) return q.magnitude < Mathf.Max(f.w, f.d) * 0.5f + r;
            return Mathf.Abs(Vector2.Dot(q, lz)) < f.w * 0.5f + r && Mathf.Abs(Vector2.Dot(q, lx)) < f.d * 0.5f + r;
        }

        /// <summary>Where `p` falls on a kit building: its local x across the front, z out from the middle towards the street.</summary>
        static Vector2 PickLocal(KitPick k, Vector2 p)
        {
            var n = FwdOf(k.yaw); var side = new Vector2(n.y, -n.x); var q = p - k.f.c;
            return new Vector2(Vector2.Dot(q, side), Vector2.Dot(q, n));
        }

        /// <summary>Quickly: `p` is too far from a kit building for any part of it, its walk or its porch to be within `r`.</summary>
        static bool FarFrom(KitPick k, Vector2 p, float r)
        {
            float far = (k.v != null ? (k.v.w * Mathf.Abs(k.sx) + k.v.d * Mathf.Abs(k.sz)) * 0.5f + 1.7f * Mathf.Abs(k.sz) : (k.f.w + k.f.d) * 0.5f) + 1.6f + Mathf.Abs(r) * 2f;
            return (p - k.f.c).sqrMagnitude > far * far;
        }

        static void PickSize(KitPick k, out float halfW, out float halfD, out float walk)
        {
            if (k.v != null) { halfW = k.v.w * k.sx * 0.5f; halfD = k.v.d * k.sz * 0.5f; walk = k.v.kit == "shop" ? 1.7f * k.sz : Porch(k.v); }
            else { halfW = k.f.w * 0.5f; halfD = k.f.d * 0.5f; walk = 0.4f; }
        }

        /// <summary>True when something solid is within `r` of `p`: a footprint, a compound wall, a shop's walk or a prop already placed.</summary>
        static bool Blocked(Vector2 p, float r, Foot except = null, int upTo = int.MaxValue)
        {
            foreach (var f in feet) if (f != except && InFoot(f, p, r)) return true;
            foreach (var f in walls) if (InFoot(f, p, r) && !Through(f, p, r)) return true;
            foreach (var f in fences) if (InFoot(f, p, r)) return true; // the compounds' walls
            if (ByRail(p, r)) return true; // the villages' fences
            foreach (var k in kitPicks)
            {
                if (k.f == except || FarFrom(k, p, r) || Through(k.f, p, r)) continue;
                float hw, hd, walk; PickSize(k, out hw, out hd, out walk);
                var l = PickLocal(k, p);
                if (Mathf.Abs(l.x) < hw + r && l.y > -hd - r && l.y < hd + walk + r) return true;
            }
            for (int i = 0; i < dress.Count && i < upTo; i++) if (Vector2.Distance(new Vector2(dress[i].at.x, dress[i].at.z), p) < r + 0.9f) return true; // upTo: not those put down after it began
            return false;
        }

        static float SegDist(Vector2 p, Vector2 a, Vector2 b)
        {
            var ab = b - a; float t = Mathf.Clamp01(Vector2.Dot(p - a, ab) / Mathf.Max(1e-4f, ab.sqrMagnitude));
            return Vector2.Distance(p, a + ab * t);
        }

        /// <summary>True when `p` is on a road (other than `own`), or within `margin` of its edge.</summary>
        static bool OnRoad(Vector2 p, float margin, Road own = null)
        {
            foreach (var r in roads)
            {
                if (r == own || r.pts.Count < 2) continue;
                for (int i = 0; i < r.pts.Count - 1; i++) if (SegDist(p, r.pts[i], r.pts[i + 1]) < r.width * 0.5f + margin) return true;
            }
            return false;
        }

        /// <summary>Nothing may be put here: something stands there already, or it is the way in at a door.</summary>
        static bool NoRoom(Vector2 p, float r, Foot except = null) { return Blocked(p, r, except) || AtDoor(p, r); }

        static void Dress(string name, Vector2 p, float y, float yaw)
        {
            var v = PropVariant(name);
            if (v == null) return;
            dress.Add(new DressPick { v = v, at = new Vector3(p.x, y, p.y), yaw = yaw });
            Tally("kit district: street props", 1);
        }

        /// <summary>Choose every prop's place, once the kit buildings are chosen (AssignKits).</summary>
        static void StreetDress()
        {
            if (PropVariant("postLanternRed") == null) { report.Add("    street props: none in the kit (run art/blender/steamkit/build.py)"); return; }
            int posts = 0, banners = 0, goods = 0, stoneLanterns = 0, vats = 0;

            // The grand gates first (they want both sides), then shop fronts, then the avenues' lanterns in what room is left.
            foreach (var k in kitPicks)
            {
                if (!InKitArea(k.f.c) || k.v == null || (k.v.kit != "gate" && !(k.v.kit == "res" && k.v.wealth == 2))) continue;
                float hw, hd, walk; PickSize(k, out hw, out hd, out walk);
                var n = FwdOf(k.yaw); var side = new Vector2(n.y, -n.x);
                bool grand = k.v.wealth == 2;
                if (grand)
                {
                    var pa = k.f.c + n * (hd + 0.75f) + side * (hw * 0.5f + 0.9f); var pb = k.f.c + n * (hd + 0.75f) - side * (hw * 0.5f + 0.9f);
                    if (k.v.kit == "gate") { pa = k.f.c + n * (hd + 0.6f) + side * (hw + 0.5f); pb = k.f.c + n * (hd + 0.6f) - side * (hw + 0.5f); }
                    if (!NoRoom(pa, 0.3f, k.f) && !NoRoom(pb, 0.3f, k.f) && !OnRoad(pa, 0.1f) && !OnRoad(pb, 0.1f))
                    {
                        Dress("stoneLantern", pa, Hat(pa.x, pa.y), k.yaw); Dress("stoneLantern", pb, Hat(pb.x, pb.y), k.yaw); stoneLanterns += 2;
                    }
                }
                else if (Hash01(k.f.c, 1) < 0.5f)
                {
                    float s = Hash01(k.f.c, 2) < 0.5f ? 1f : -1f;
                    var p = k.f.c + n * (hd + 0.9f) + side * s * (hw + 0.9f);
                    if (!NoRoom(p, 0.6f, k.f) && !OnRoad(p, 0.1f)) { Dress("waterVat", p, Hat(p.x, p.y), k.yaw); vats++; }
                }
            }

            string[] bannerNames = { "bannerRed", "bannerBlue", "bannerOchre", "bannerGreen" };
            string[] goodsNames = { "goodsCrates", "goodsBarrels", "goodsJars", "goodsBaskets" };
            foreach (var k in kitPicks)
            {
                if (!InKitArea(k.f.c) || k.v == null || k.v.kit != "shop") continue;
                float hw, hd, walk; PickSize(k, out hw, out hd, out walk);
                var n = FwdOf(k.yaw); var side = new Vector2(n.y, -n.x);
                float s = Hash01(k.f.c, 3) < 0.5f ? 1f : -1f;
                // A banner on its pole at the street edge of the walk, the cloth out over the street.
                if (Hash01(k.f.c, 4) < 0.45f)
                {
                    var p = k.f.c + n * (hd + walk + 0.35f) + side * s * (hw - 0.3f);
                    if (NoRoom(p, 0.15f, k.f)) p = k.f.c + n * (hd + walk + 0.35f) - side * s * (hw - 0.3f);
                    if (!NoRoom(p, 0.15f, k.f))
                    { Dress(bannerNames[(int)(Hash01(k.f.c, 5) * 4) % 4], p, Hat(p.x, p.y), ArmYaw(n)); banners++; }
                }
                // Goods stacked on the walk by the other front corner.
                if (Hash01(k.f.c, 6) < 0.55f)
                {
                    // Never across the way in: the other corner then, or none at a narrow shop.
                    float lies = -s * (hw - 0.8f), door = -k.v.doorX * k.sx * (k.mirror ? -1f : 1f);
                    if (Mathf.Abs(lies - door) < 1.35f) lies = -lies;
                    if (Mathf.Abs(lies - door) < 1.35f) continue;
                    var p = k.f.c + n * (hd + 0.5f * k.sz) + side * lies;
                    float sy = 0.95f + 0.13f * Mathf.Abs(Mathf.Sin(k.f.c.x * 3.17f + k.f.c.y * 1.91f)); // as KitTile scales the building
                    float walkTop = k.at.y + (k.v.wealth == 2 ? 0.7f : k.v.wealth == 1 ? 0.45f : 0.3f) * 0.7f * sy;
                    Dress(goodsNames[(int)(Hash01(k.f.c, 7) * 4) % 4], p, walkTop, k.yaw + (Hash01(k.f.c, 8) - 0.5f) * 30f); goods++;
                }
            }

            // Post lanterns along the avenues, every 14 m, side to side, just off the paving.
            foreach (var r in roads)
            {
                if (r.id == null || !r.id.StartsWith("city") || r.kind != "street" || r.pts.Count < 2) continue;
                float hw = r.width * 0.5f, along = 0f; int i = 0;
                for (int seg = 0; seg < r.pts.Count - 1; seg++)
                {
                    Vector2 a = r.pts[seg], b = r.pts[seg + 1]; float len = Vector2.Distance(a, b);
                    var dir = (b - a) / Mathf.Max(1e-4f, len); var left = new Vector2(-dir.y, dir.x);
                    for (; along < len; along += 12f, i++)
                    {
                        var c = a + dir * along;
                        if (!InKitArea(c)) continue;
                        float sgn = i % 2 == 0 ? 1f : -1f;
                        var p = c + left * sgn * (hw + 0.55f);
                        if (OnRoad(p, 0.3f, r) || NoRoom(p, 0.35f)) continue;
                        string nm = Hash01(p, 9) < 0.7f ? "postLanternRed" : "postLanternCream";
                        Dress(nm, p, Hat(p.x, p.y), ArmYaw(-left * sgn)); posts++;
                    }
                    along -= len;
                }
            }

            // Lanterns strung across the lanes and streets, front to front, every 9 m (12 m on a street) where both sides have one.
            int strung = 0, tried = 0, oneSide = 0;
            foreach (var r in roads)
            {
                if (r.id == null || !r.id.StartsWith("city") || r.pts.Count < 2) continue;
                float hw = r.width * 0.5f, along = 4f, step = r.kind == "street" ? 12f : 9f;
                for (int seg = 0; seg < r.pts.Count - 1; seg++)
                {
                    Vector2 a = r.pts[seg], b = r.pts[seg + 1]; float len = Vector2.Distance(a, b);
                    var dir = (b - a) / Mathf.Max(1e-4f, len); var left = new Vector2(-dir.y, dir.x);
                    for (; along < len; along += step)
                    {
                        var c = a + dir * along;
                        if (!InKitArea(c) || Hash01(c, 10) > 0.55f || OnRoad(c, 1f, r)) continue;
                        Vector3 ea, eb; tried++;
                        bool fa = FrontAt(c, left, hw, out ea), fb = FrontAt(c, -left, hw, out eb);
                        if (fa != fb)
                        {
                            // A front on one side only: the rope's other end goes to the top of a lantern post at that edge.
                            var sideDir = fa ? -left : left;
                            var p = c + sideDir * (hw + 0.5f);
                            if (OnRoad(p, 0.3f, r) || NoRoom(p, 0.35f)) continue;
                            oneSide++;
                            Dress(Hash01(p, 9) < 0.7f ? "postLanternRed" : "postLanternCream", p, Hat(p.x, p.y), ArmYaw(-sideDir)); posts++;
                            var top = new Vector3(p.x, Hat(p.x, p.y) + 2.88f, p.y);
                            if (fa) eb = top; else ea = top;
                        }
                        else if (!fa) continue;
                        lanternStrings.Add(new LanternString { a = ea, b = eb, red = Hash01(c, 11) < 0.6f }); strung++;
                    }
                    along -= len;
                }
            }
            // The side streets between yard walls have no fronts to string a lantern from: a post every 20 m or so, side to side, and
            // In Cloudrest this holds for every lane in the city, not only the kit district's (2026-12-19: lanes l1, l2 and l4 had no lamp).
            // here and there a pile of goods or a water vat at the foot of a wall, so that a lane is a street people use and can follow at night.
            int lanePosts = 0, laneGoods = 0;
            foreach (var r in roads)
            {
                if (r.id == null || !r.id.StartsWith("city") || r.kind == "street" || r.pts.Count < 2) continue;
                float hw = r.width * 0.5f, along = 7f; int i = 0;
                for (int seg = 0; seg < r.pts.Count - 1; seg++)
                {
                    Vector2 a = r.pts[seg], b = r.pts[seg + 1]; float len = Vector2.Distance(a, b);
                    var dir = (b - a) / Mathf.Max(1e-4f, len); var left = new Vector2(-dir.y, dir.x);
                    for (; along < len; along += 20f, i++)
                    {
                        var c = a + dir * along;
                        if ((!InKitArea(c) && land.id != "azureFoothills") || OnRoad(c, 1f, r) || lanternStrings.Exists(o => Vector2.Distance(new Vector2((o.a.x + o.b.x) * 0.5f, (o.a.z + o.b.z) * 0.5f), c) < 9f)) continue;
                        float sgn = i % 2 == 0 ? 1f : -1f;
                        var p = c + left * sgn * (hw + 0.5f); if (OnRoad(p, 0.3f, r) || NoRoom(p, 0.35f)) { sgn = -sgn; p = c + left * sgn * (hw + 0.5f); }
                        if (OnRoad(p, 0.3f, r) || NoRoom(p, 0.35f)) continue;
                        Dress(Hash01(p, 9) < 0.5f ? "postLanternRed" : "postLanternCream", p, Hat(p.x, p.y), ArmYaw(-left * sgn)); lanePosts++;
                        if (Hash01(c, 12) > 0.45f) continue;
                        var q = c + dir * 5f - left * sgn * (hw + 0.9f);
                        if (OnRoad(q, 0.5f, r) || NoRoom(q, 0.7f)) continue;
                        Dress(Hash01(q, 13) < 0.3f ? "waterVat" : goodsNames[(int)(Hash01(q, 7) * 4) % 4], q, Hat(q.x, q.y), YawOfDir(left * sgn) + (Hash01(q, 8) - 0.5f) * 30f); laneGoods++;
                    }
                    along -= len;
                }
            }
            report.Add("    side streets: " + lanePosts + " post lanterns and " + laneGoods + " piles of goods or water vats along the lanes and alleys");
            report.Add("    street props: " + posts + " post lanterns (some holding a string's end), " + strung + " lantern strings, " + banners + " banners, " + goods + " goods piles, " +
                       stoneLanterns + " stone lanterns, " + vats + " water vats (strings: " + tried + " places tried, " + oneSide + " of them tied to a post on one side)");
        }

        /// <summary>The first house or shop front out from a lane's middle along `dir` (within 5 m of the lane's edge), at 3 m up.</summary>
        static bool FrontAt(Vector2 c, Vector2 dir, float hw, out Vector3 end)
        {
            end = Vector3.zero;
            for (float t = hw; t < hw + 5f; t += 0.25f)
            {
                var p = c + dir * t;
                foreach (var k in kitPicks)
                {
                    if (k.v == null || (k.v.kit != "res" && k.v.kit != "shop")) continue;
                    float khw, khd, walk; PickSize(k, out khw, out khd, out walk);
                    var l = PickLocal(k, p);
                    float face = k.v.kit == "shop" ? khd - 0.8f * k.sz : khd;
                    if (Mathf.Abs(l.x) < khw - 0.3f && l.y > -khd && l.y < face)
                    {
                        end = new Vector3(p.x, Hat(c.x, c.y) + 3.0f, p.y);
                        return true;
                    }
                }
                foreach (var f in walls) if (InFoot(f, p, 0f)) return false; // a compound wall: nothing to hang from
            }
            return false;
        }

        /// <summary>The street props standing in one tile, and the lantern strings whose middle is in it.</summary>
        static void DressTile(int a, int b)
        {
            GameObject root = null;
            foreach (var d in dress)
            {
                if (!InTile(new Vector2(d.at.x, d.at.z), a, b)) continue;
                if (root == null) { root = new GameObject("Street props"); root.isStatic = true; }
                var go = KitStreet.Place(root.transform, d.v, kitMat, d.at, d.yaw, false); if (d.scale != 1f) go.transform.localScale *= d.scale;
                Cavern(go.transform, d); // a mouth or a hatch: FoothillsPlaces.cs
                if (d.v.name.StartsWith("node_")) { foreach (var c in go.GetComponentsInChildren<Transform>(true)) c.gameObject.isStatic = false; go.AddComponent<AscendantDao.Game.GatherNode>(); }
                if (d.v.name == "rootDoor")
                {
                    // Thin roots hang over it until the hollow has been found; then they are gone for good (SecretFind.cs), and the way in is open (Underground.cs).
                    var hang = PropVariant("rootDoorShut"); var under = go.GetComponent<AscendantDao.Game.Underground>();
                    if (hang == null || under == null) report.Add("    the hollow root has no " + (hang == null ? "rootDoorShut" : "cavern") + ": it stands open or leads nowhere");
                    else
                    {
                        var shut = KitStreet.Place(go.transform, hang, kitMat, d.at, d.yaw, false); foreach (var c in shut.GetComponentsInChildren<Transform>(true)) c.gameObject.isStatic = false;
                        var find = go.AddComponent<AscendantDao.Game.SecretFind>(); find.id = "jungleHollow"; find.whole = shut; under.closed = shut;
                    }
                }
                if (d.v.name == "circleStair")
                {
                    // Plain turf until the thirteenth stone has been found; then the turf is gone for good and the kerb with its steps stands there (SecretFind.cs). Hidden, it leads nowhere and stops nobody.
                    var turf = PropVariant("circleStairShut"); var both = new GameObject(d.v.name); both.transform.SetParent(root.transform, false); both.transform.position = go.transform.position; go.transform.SetParent(both.transform, true);
                    var find = both.AddComponent<AscendantDao.Game.SecretFind>(); find.id = "soulStones"; find.searched = go; find.apart = 4f; go.SetActive(false);
                    if (turf != null) find.whole = KitStreet.Place(both.transform, turf, kitMat, d.at, d.yaw, false); else report.Add("    the Circle's stair has no circleStairShut: bare ground until its find has been met");
                    foreach (var c in both.GetComponentsInChildren<Transform>(true)) c.gameObject.isStatic = false;
                }
                if (d.v.name.StartsWith("find_"))
                {
                    // As it lay, and the same once searched: the second is shown when the engine says so (SecretFind.cs).
                    var after = PropVariant(d.v.name + "Open"); var both = new GameObject(d.v.name); both.transform.SetParent(root.transform, false); both.transform.position = go.transform.position; go.transform.SetParent(both.transform, true);
                    var find = both.AddComponent<AscendantDao.Game.SecretFind>(); find.id = d.v.name.Substring(5); find.whole = go;
                    if (after != null) { find.searched = KitStreet.Place(both.transform, after, kitMat, d.at, d.yaw, false); if (d.scale != 1f) find.searched.transform.localScale *= d.scale; find.searched.SetActive(false); } else find.enabled = false;
                    foreach (var c in both.GetComponentsInChildren<Transform>(true)) c.gameObject.isStatic = false;
                }
                Steam(root.transform, d);
                if (!d.v.name.StartsWith("goods")) continue;
                // Crates, barrels and jars: solid to everyone.
                var mf = go.GetComponentInChildren<MeshFilter>(); if (mf == null) continue;
                var bc = mf.gameObject.AddComponent<BoxCollider>(); var bb = mf.sharedMesh.bounds;
                bc.center = bb.center; bc.size = new Vector3(bb.size.x * 0.9f, bb.size.y, bb.size.z * 0.9f);
            }
            RopesIn(ref root, a, b); // LandLoose.cs
            var red = PropVariant("hangLanternRed"); var cream = PropVariant("hangLanternCream");
            Material rope; mmMats.TryGetValue("mm_darkTimber", out rope);
            int n = 0;
            foreach (var s in lanternStrings)
            {
                var mid = (s.a + s.b) * 0.5f;
                if (!InTile(new Vector2(mid.x, mid.z), a, b) || red == null || cream == null) continue;
                if (root == null) { root = new GameObject("Street props"); root.isStatic = true; }
                var go = new GameObject("Lantern string " + n++); go.transform.SetParent(root.transform, false); go.isStatic = true;
                var rs = new List<Renderer>();
                float span = Vector3.Distance(s.a, s.b), sag = Mathf.Min(0.12f * span, 0.35f); // hung at 3 m: a wide street's lanterns still pass over a head
                System.Func<float, Vector3> at = t => Vector3.Lerp(s.a, s.b, t) + Vector3.down * (sag * 4f * t * (1f - t));
                rs.Add(RopeMesh(go.transform, at, rope ?? kitMat, "Lantern string " + a + " " + b + " " + n));
                int count = Mathf.Clamp(Mathf.RoundToInt(span / 1.4f) - 1, 2, 7);
                for (int i = 1; i <= count; i++)
                {
                    var v = (i % 2 == 0) == s.red ? cream : red;
                    rs.AddRange(PropMeshes(go.transform, v, at(i / (float)(count + 1)) + Vector3.down * 0.02f));
                }
                // One model a string, a part a material: a dozen draws become three, and it looks the same.
                var joined = Join(go.transform, rs, "Lantern string " + a + " " + b + " " + n);
                var g = go.AddComponent<LODGroup>();
                g.SetLODs(new[] { new LOD(0.012f, new[] { joined }) });
                g.RecalculateBounds();
            }
        }

        /// <summary>Joins `rs` (all under `parent`) into one renderer with a part for each material, and removes them.</summary>
        static Renderer Join(Transform parent, List<Renderer> rs, string name)
        {
            var byMat = new List<Material>(); var parts = new List<List<CombineInstance>>();
            var toLocal = parent.worldToLocalMatrix;
            foreach (var r in rs)
            {
                var mesh = r.GetComponent<MeshFilter>().sharedMesh; var mats = r.sharedMaterials;
                for (int i = 0; i < mats.Length && i < mesh.subMeshCount; i++)
                {
                    int k = byMat.IndexOf(mats[i]);
                    if (k < 0) { byMat.Add(mats[i]); parts.Add(new List<CombineInstance>()); k = byMat.Count - 1; }
                    parts[k].Add(new CombineInstance { mesh = mesh, subMeshIndex = i, transform = toLocal * r.localToWorldMatrix });
                }
            }
            var each = new List<CombineInstance>();
            foreach (var list in parts)
            {
                var m = new Mesh { indexFormat = UnityEngine.Rendering.IndexFormat.UInt32 };
                m.CombineMeshes(list.ToArray(), true, true);
                each.Add(new CombineInstance { mesh = m, transform = Matrix4x4.identity });
            }
            int verts = 0; foreach (var c in each) verts += c.mesh.vertexCount;
            // The index size is set before joining: setting it after would merge the parts into one.
            var all = new Mesh { name = name, indexFormat = verts < 65000 ? UnityEngine.Rendering.IndexFormat.UInt16 : UnityEngine.Rendering.IndexFormat.UInt32 };
            all.CombineMeshes(each.ToArray(), false, true);
            all.RecalculateBounds();
            foreach (var c in each) Object.DestroyImmediate(c.mesh);
            // Meshes made for this tile alone (the rope) go with their renderers; the kit's own stay.
            foreach (var r in rs)
            {
                var path = UnityEditor.AssetDatabase.GetAssetPath(r.GetComponent<MeshFilter>().sharedMesh);
                Object.DestroyImmediate(r.gameObject);
                if (path.StartsWith(Out + "Tiles/")) UnityEditor.AssetDatabase.DeleteAsset(path);
            }
            UnityEditor.AssetDatabase.CreateAsset(all, Out + "Tiles/" + name + ".asset");
            var go = new GameObject("Lanterns and rope", typeof(MeshFilter), typeof(MeshRenderer)); go.isStatic = true;
            go.transform.SetParent(parent, false);
            go.GetComponent<MeshFilter>().sharedMesh = all;
            var mr = go.GetComponent<MeshRenderer>(); mr.sharedMaterials = byMat.ToArray(); mr.shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off;
            return mr;
        }

        /// <summary>A prop's near model as plain renderers under `parent` (no LOD group of its own: the string's covers them).</summary>
        static List<Renderer> PropMeshes(Transform parent, KitStreet.Variant v, Vector3 at)
        {
            var list = new List<Renderer>();
            foreach (var mf in v.asset.GetComponentsInChildren<MeshFilter>(true))
            {
                if (mf.name.StartsWith("COL_") || mf.name.EndsWith("_LOD1") || mf.name.EndsWith("_LOD2")) continue;
                var src = mf.GetComponent<MeshRenderer>();
                var go = new GameObject(v.name, typeof(MeshFilter), typeof(MeshRenderer)); go.isStatic = true;
                go.transform.SetParent(parent, false);
                go.transform.SetPositionAndRotation(at, mf.transform.rotation * Quaternion.identity);
                go.transform.localScale = mf.transform.lossyScale;
                go.GetComponent<MeshFilter>().sharedMesh = mf.sharedMesh;
                var own = src.sharedMaterials; var mats = new Material[own.Length];
                for (int i = 0; i < own.Length; i++) mats[i] = (own[i] != null && KitStreet.Resolve != null ? KitStreet.Resolve(own[i].name) : null) ?? kitMat;
                var mr = go.GetComponent<MeshRenderer>(); mr.sharedMaterials = mats; mr.shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off;
                list.Add(mr);
            }
            return list;
        }

        /// <summary>A thin square rope along the curve `at` (t from 0 to 1).</summary>
        static Renderer RopeMesh(Transform parent, System.Func<float, Vector3> at, Material mat, string name)
        {
            const int segs = 12; const float r = 0.018f;
            var verts = new List<Vector3>(); var uvs = new List<Vector2>(); var tris = new List<int>();
            for (int i = 0; i <= segs; i++)
            {
                float t = i / (float)segs; var p = at(t); var fwd = (at(Mathf.Min(1f, t + 0.01f)) - at(Mathf.Max(0f, t - 0.01f))).normalized;
                var right = Vector3.Cross(Vector3.up, fwd).normalized; var up = Vector3.Cross(fwd, right);
                for (int k = 0; k < 4; k++)
                {
                    float ang = k * Mathf.PI * 0.5f + Mathf.PI * 0.25f;
                    verts.Add(p + (right * Mathf.Cos(ang) + up * Mathf.Sin(ang)) * r);
                    uvs.Add(new Vector2(k * 0.25f, t * 4f));
                }
                if (i == 0) continue;
                int b0 = (i - 1) * 4, b1 = i * 4;
                for (int k = 0; k < 4; k++)
                {
                    int k1 = (k + 1) % 4;
                    tris.AddRange(new[] { b0 + k, b1 + k, b0 + k1, b0 + k1, b1 + k, b1 + k1 });
                }
            }
            var mesh = new Mesh { name = name };
            mesh.SetVertices(verts); mesh.SetUVs(0, uvs); mesh.SetTriangles(tris, 0);
            mesh.RecalculateNormals();
            // Faces out from the rope's middle, whichever way it was wound.
            var nm = mesh.normals; var c0 = (verts[0] + verts[2]) * 0.5f;
            if (nm.Length > 0 && Vector3.Dot(nm[0], verts[0] - c0) < 0) { var t = mesh.triangles; for (int i = 0; i < t.Length; i += 3) { int x = t[i]; t[i] = t[i + 1]; t[i + 1] = x; } mesh.triangles = t; mesh.RecalculateNormals(); }
            mesh.RecalculateBounds();
            UnityEditor.AssetDatabase.CreateAsset(mesh, Out + "Tiles/" + name + ".asset");
            var go = new GameObject("Rope", typeof(MeshFilter), typeof(MeshRenderer)); go.isStatic = true;
            go.transform.SetParent(parent, false);
            go.GetComponent<MeshFilter>().sharedMesh = mesh;
            var mr = go.GetComponent<MeshRenderer>(); mr.sharedMaterial = mat; mr.shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off;
            return mr;
        }

        /// <summary>Paper lit from inside: a lantern's paper glows a little even by day (glow_hex).</summary>
        static Material GlowMaterial(string name)
        {
            Color c;
            if (!ColorUtility.TryParseHtmlString("#" + name.Substring(5), out c)) return null;
            System.IO.Directory.CreateDirectory(MMDir + "glow");
            string path = MMDir + "glow/" + name + ".mat";
            var m = UnityEditor.AssetDatabase.LoadAssetAtPath<Material>(path);
            if (m == null) { m = new Material(Shader.Find("Universal Render Pipeline/Lit")); UnityEditor.AssetDatabase.CreateAsset(m, path); }
            m.SetColor("_BaseColor", c);
            m.SetFloat("_Smoothness", 0.2f);
            m.EnableKeyword("_EMISSION");
            m.SetColor("_EmissionColor", new Color(c.r * 0.26f, c.g * 0.18f, c.b * 0.11f));
            m.globalIlluminationFlags = MaterialGlobalIlluminationFlags.RealtimeEmissive; // with None, URP switches the glow off again on import
            UnityEditor.EditorUtility.SetDirty(m);
            mmMats[name] = m;
            return m;
        }
    }
}
