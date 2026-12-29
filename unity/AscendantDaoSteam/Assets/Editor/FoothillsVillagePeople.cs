// The people of the villages and farms (Crowd.cs draws and moves them, as it does Cloudrest's): hands in the fields
// and at the kitchen beds, somebody at the wood, the nets, the hides and the ore, keepers at the few stalls, guards at
// the mountain village's gates, neighbours talking, children, and walkers along each village's roads. At night they
// go home to the nearest house with room.
using System.Collections.Generic;
using AscendantDao.Game;
using UnityEngine;

namespace AscendantDao.EditorTools
{
    public static partial class FoothillsBuilder
    {
        static readonly Dictionary<string, string[]> VillageLooks = new Dictionary<string, string[]>
        {
            { "farming", new[] { "farmer", "farmer", "farmer", "townswoman", "oldMan", "oldWoman", "youthMale", "youthFemale", "porter" } },
            { "hunter", new[] { "townsman", "porter", "farmer", "townswoman", "youthMale", "oldMan", "guard" } },
            { "mining", new[] { "porter", "porter", "townsman", "youthMale", "washerwoman", "farmer" } },
            { "riverside", new[] { "fisherman", "fisherman", "porter", "townswoman", "washerwoman", "oldMan", "merchant", "youthFemale" } },
            { "merchant", new[] { "merchant", "merchant", "porter", "porter", "townsman", "townswoman", "scholar", "farmer", "stallholder" } },
            { "mountainVillage", new[] { "farmer", "townswoman", "townsman", "oldMan", "oldWoman", "monk", "youthFemale", "porter" } }
        };

        static bool DustVillageAt(Vector2 c) { foreach (var t in styleName) if (t.Value == "dustVillage" && (new Vector2(t.Key.x, t.Key.y) - c).sqrMagnitude < t.Key.z * t.Key.z) return true; return false; }

        /// <summary>The ground of a village or a farm, where its people may walk.</summary>
        static bool InCountry(Vector2 p)
        {
            foreach (var v in villages) if ((v.c - p).sqrMagnitude < v.rad * v.rad * 2.25f) return true;
            foreach (var f in steads) if ((f.c - p).sqrMagnitude < 3600f) return true;
            foreach (var m in moreMines) if ((m.Key.c - p).sqrMagnitude < 2500f) return true;
            return mineFoot != null && (mineFoot.c - p).sqrMagnitude < 2500f;
        }

        static string FolkNear(Vector2 p, System.Random rnd)
        {
            Village best = null; float d = float.MaxValue; foreach (var v in villages) { float m = (v.c - p).magnitude - v.rad * 1.5f; if (m < d) { d = m; best = v; } }
            return Pick(rnd, d < 0 && best != null ? VillageLooks[best.kind] : VillageLooks["farming"]);
        }

        static bool Stand2(Vector2 p) { return !ByBuilding(p, 0.35f) && !ByPlant(p, 0.35f) && !ByRail(p, 0.1f) && !ByPerson(p, 0.8f) && !WaterHere(p.x, p.y) && Rise(p, 0.4f) < 0.6f; }

        static void VillagePeople()
        {
            if (villages.Count == 0 || PropVariant("woodPile") == null) return;
            var rnd = new System.Random(3307); int before = folk.Count, was = before; var parts = new List<string>();
            System.Action<string> count = n => { parts.Add(folk.Count - was + " " + n); was = folk.Count; };
            FieldHands(rnd); count("in the fields");
            YardWork(rnd); count("at work in the yards");
            QuayFolk(); count("at the landing by the east gate");
            VillageStalls(rnd); count("at the stalls");
            GateGuards(rnd); count("at the gates");
            foreach (var v in villages) { Neighbours(v, rnd); VillageChildren(v, rnd); }
            count("neighbours and children");
            foreach (var v in villages)
                foreach (var r in roads)
                {
                    if (r.kind == "trail" || r.kind == "avenue" || r.id.StartsWith("city")) continue;
                    foreach (var run in VillageRuns(v, r)) if (run.Count >= 8) WalkersOn(run, true, 0f, rnd, VillageLooks[v.kind], DustVillageAt(v.c) ? 26f : 46f); // a dust village has no fields to be out in: more of its people are on its street
                }
            count("walking the roads");
            report.Add("The villages' people: " + (folk.Count - before) + " (" + string.Join(", ", parts.ToArray()) + ")");
        }

        /// <summary>
        /// The pupils of a school who have no name (the plan's "run"): each in their place for the morning drill, all in one time, and home to the
        /// pupils' houses after it. Those with a name are School.cs's.
        /// </summary>
        static void SchoolPeople()
        {
            var run = land.plan["run"]; if (run == null) return;
            var rnd = new System.Random(8117); int first = folk.Count, homes = 0; var beds = new Dictionary<Door, int>();
            foreach (var j in run["pupils"].Items)
            {
                var p = U(EN(j["at"])); AddPerson(rnd.NextDouble() < 0.55 ? "staffMale" : "staffFemale", Crowd.Act.Drill, rnd, Num(j, "facing", 0f) + 180f, (float)j["hours"].Items[0].Number, (float)j["hours"].Items[1].Number, false, OnGround(p, Num(j, "up", 0f)));
                var one = folk[folk.Count - 1]; one.with = first; folk[folk.Count - 1] = one; // all by the first one's count
            }
            foreach (var k in kitPicks) if (k.v != null && k.f.use == "pupils" && !doors.Exists(d => d.foot == k.f)) doors.Add(DoorOf(k)); // the first look for doors can pass the sleeping houses by
            foreach (var d in doors) { beds[d] = d.room; d.room = d.foot != null && d.foot.use == "pupils" ? d.living + 8 : 0; } // half in each house: those with a name have some of the nine beds
            further = true; perMetre = 1; furthest = 200f; MoreDoors(false); // a school lies by itself: the first look knows only the villages' ground
            var stair = run["stair"]; Vector3 top = OnGround(U(EN(stair["top"])), Num(stair, "up", 0f)), foot = OnGround(U(EN(stair["foot"])));
            string why = ""; for (int i = first; i < folk.Count; i++)
            {
                Door door; var way = WayHome(new Vector2(foot.x, foot.z), 0f, out door); if (way == null) { why = noWay; continue; }
                var pts = new List<Vector3> { folk[i].path[0], top, foot }; foreach (var q in way) pts.Add(Along(q)); pts.Add(door.step); pts.AddRange(door.inside);
                StepRound(pts, pts.Count - door.inside.Length); var one = folk[i]; one.home = Often(pts); folk[i] = one; homes++;
            }
            foreach (var kv in beds) kv.Key.room = kv.Value; further = false;
            report.Add("The school's pupils: " + (folk.Count - first) + " at the drill, " + homes + " with a bed of their own" + (homes < folk.Count - first ? "; the rest have NO WAY HOME: " + why : ""));
        }

        static void FieldHands(System.Random rnd)
        {
            foreach (var f in fields)
            {
                if (f.crop == "orchard" || rnd.NextDouble() > 0.7) continue;
                float gap = f.crop == "cabbage" ? 1.0f : f.crop == "greens" ? 0.85f : 0.75f; int rows = Mathf.FloorToInt((f.d - 0.9f) / gap);
                for (int i = 0; i < (f.w > 17f ? 2 : 1); i++)
                {
                    var p = f.c + f.al * f.w * Rand(rnd, -0.42f, 0.42f) + f.inw * (-f.d * 0.5f + 0.5f + gap * (rnd.Next(1, Mathf.Max(2, rows)) - 0.5f)); // in the furrow between two rows
                    if (!Stand2(p) || ByProp(p, 1.2f)) continue;
                    AddPerson(Pick(rnd, "farmer", "farmer", "townswoman", "oldMan", "youthMale"), Crowd.Act.Crouch, rnd, YawOfDir(f.inw) + (i == 0 ? 0f : 180f), Rand(rnd, 5f, 7f), Rand(rnd, 16f, 18.5f), false, OnGround(p));
                }
            }
            foreach (var t in terraces)
                for (int i = 0, got = 0; i < 80 && got < 7 && t.paddies.Count > 0; i++)
                {
                    var q = t.paddies[rnd.Next(t.paddies.Count)]; var p = new Vector2(q.x, q.z); if (ByPerson(p, 5f)) continue;
                    AddPerson(Pick(rnd, "farmer", "townswoman", "youthFemale"), Crowd.Act.Crouch, rnd, YawOfDir(-t.down), Rand(rnd, 5f, 7f), Rand(rnd, 15f, 18f), false, new Vector3(q.x, q.y, q.z)); got++;
                }
        }

        static void YardWork(System.Random rnd)
        {
            foreach (var d in dress)
            {
                var c = new Vector2(d.at.x, d.at.z); if (InCity(c) || SectBounds(c) || !InCountry(c)) continue;
                float chance; Crowd.Act act = Crowd.Act.Keep; float off = d.v.d * 0.5f + 0.4f;
                switch (CommonPiece(d.v.name))
                {
                    case "vegBed": chance = 0.5f; act = Crowd.Act.Crouch; break;
                    case "woodPile": chance = 0.25f; act = Crowd.Act.Lift; break;
                    case "chopBlock": chance = 0.5f; act = Crowd.Act.Crouch; break;
                    case "hideRack": case "fishRack": case "netRack": chance = 0.45f; break;
                    case "oreHeap": chance = 0.7f; act = Crowd.Act.Lift; break;
                    case "oreCart": chance = 0.5f; break;
                    case "stoneQuern": chance = 0.6f; break;
                    case "campFire": chance = 1f; act = Crowd.Act.Crouch; off = 1.15f; break;
                    case "goodsCrates": case "goodsBarrels": case "goodsCartSacks": chance = 0.35f; act = Crowd.Act.Lift; off = Mathf.Max(d.v.w, d.v.d) * 0.5f + 0.6f; break; // a round stack is as wide as it is deep: stood at its depth, a lifter's way home brushed it
                    default: continue;
                }
                if (rnd.NextDouble() > chance) continue;
                var n = FwdOf(d.yaw);
                foreach (float s in new[] { 1f, -1f })
                {
                    var p = c + n * s * off; if (!Stand2(p) || d.v.name.StartsWith("goods") && ByBuilding(p, 0.95f)) continue; // room to turn round with a load: in the slot between a stack and a wall the way home goes through the wall
                    AddPerson(d.v.name == "fishRack" || d.v.name == "netRack" ? "fisherman" : FolkNear(p, rnd), act, rnd, YawOfDir(-n * s), Rand(rnd, 6f, 9f), Rand(rnd, 15f, 19f), false, OnGround(p)); break;
                }
            }
        }

        static void VillageStalls(System.Random rnd)
        {
            foreach (var k in kitPicks)
            {
                if (k.v == null || k.v.kit != "stall" || InCity(k.f.c) || !InCountry(k.f.c)) continue;
                float hw, hd, walk; PickSize(k, out hw, out hd, out walk); var n = FwdOf(k.yaw); var side = new Vector2(n.y, -n.x); var p = k.f.c + n * (hd - 1.45f) + side * Rand(rnd, -0.5f, 0.5f);
                AddPerson(Pick(rnd, "stallholder", "townswoman", "farmer", "merchant"), Crowd.Act.Keep, rnd, YawOfDir(n), Hours(k).x - 0.25f, Hours(k).y, false, new Vector3(p.x, k.at.y, p.y));
                float s = Vector2.Dot(p - k.f.c, side) < 0 ? -1f : 1f; var g = k.f.c + side * s * (hw + 0.38f); leaving[folk.Count - 1] = new[] { OnGround(g + n * (hd - 1.45f)), OnGround(g + n * (hd + 0.7f)) };
                var q = k.f.c + n * (hd + 0.75f); if (rnd.NextDouble() > 0.65 || !Stand2(q) || ByProp(q, 0.6f)) continue;
                float came = Hours(k).x + Rand(rnd, 0.5f, 4f); AddPerson(FolkNear(q, rnd), Crowd.Act.Chat, rnd, YawOfDir(-n), came, Mathf.Min(came + Rand(rnd, 4f, 8f), Hours(k).y - 0.2f), false, OnGround(q)); Pair();
            }
            // A village's shop fronts (a dust village's deep street plots, FoothillsVillages.cs): somebody stands at each, as at a town's
            // (FoothillsPeople.cs Keepers, which only looks inside a kit district). Dice of their own, so nobody else moves for them.
            var own = new System.Random(6311);
            foreach (var k in kitPicks)
            {
                if (k.v == null || k.v.kit != "shop" || InCity(k.f.c) || InKitArea(k.f.c) || !InCountry(k.f.c)) continue;
                float hw, hd, walk; PickSize(k, out hw, out hd, out walk); var n = FwdOf(k.yaw); var side = new Vector2(n.y, -n.x);
                float sy = 0.95f + 0.13f * Mathf.Abs(Mathf.Sin(k.f.c.x * 3.17f + k.f.c.y * 1.91f)); // as KitTile scales the building
                float top = k.at.y + (k.v.wealth == 2 ? 0.7f : k.v.wealth == 1 ? 0.45f : 0.3f) * 0.7f * sy;
                float s = Hash01(k.f.c, 3) < 0.5f ? 1f : -1f; var p = k.f.c + n * (hd + 0.45f * k.sz) + side * s * hw * 0.3f;
                if (ByProp(p, 0.8f)) continue;
                p = OffProps(p);
                bool kept = OpenOf(k) != null; // an open shop has its own keeper behind the counter (Household.cs): whoever stands out here has come to buy
                AddPerson(kept ? Pick(own, Buyers) : Pick(own, "merchant", "stallholder", "townsman", "townswoman"), kept ? Crowd.Act.Wait : Crowd.Act.Keep, own, YawOfDir(kept ? -n : n), kept ? Hours(k).x + 0.3f + 3f * Hash01(k.f.c, 31) : Hours(k).x - 0.1f, kept ? Hours(k).y - 0.3f - 3f * Hash01(k.f.c, 32) : Hours(k).y + 0.1f, false, new Vector3(p.x, top, p.y));
                leaving[folk.Count - 1] = new[] { OnGround(k.f.c + n * (hd + walk + 0.4f) + side * s * hw * 0.3f) };
            }
        }

        static void GateGuards(System.Random rnd)
        {
            foreach (var f in walls)
            {
                if (f.model != Drawn + "villageGate") continue;
                var o = Ax(f.yaw) * f.face; var s = new Vector2(-o.y, o.x);
                foreach (float e in new[] { -1f, 1f }) { var p = f.c + o * (f.d * 0.5f + 1f) + s * e * 3.6f * f.w / 9.4f; if (Stand2(p)) AddPerson("guard", Crowd.Act.Guard, rnd, YawOfDir(o), 0, 0, false, OnGround(p)); }
            }
        }

        static void Neighbours(Village v, System.Random rnd)
        {
            int got = 0; Vector2 q, dir;
            for (int t = 0; t < 400 && got < 5; t++)
            {
                float a = Rand(rnd, 0, Mathf.PI * 2f); var c = v.c + new Vector2(Mathf.Cos(a), Mathf.Sin(a)) * Rand(rnd, 4f, v.rad * 0.8f);
                if (!NearRoad(c, 12f, out q, out dir)) continue;
                c = q + (c - q).normalized * 0.9f; var p0 = c - dir * 0.5f; var p1 = c + dir * 0.5f;
                if (!Stand2(p0) || !Stand2(p1) || Blocked(c, 0.7f)) continue;
                float came = Rand(rnd, 7f, 14f), gone = came + Rand(rnd, 3f, 6f);
                AddPerson(Pick(rnd, VillageLooks[v.kind]), Crowd.Act.Chat, rnd, YawOfDir(dir), came, gone, false, OnGround(p0)); AddPerson(Pick(rnd, VillageLooks[v.kind]), Crowd.Act.Chat, rnd, YawOfDir(-dir), came, gone, false, OnGround(p1)); Pair(); got++;
            }
        }

        static void VillageChildren(Village v, System.Random rnd)
        {
            for (int tries = 0, rounds = 0; tries < 500 && rounds < 2; tries++)
            {
                float a0 = Rand(rnd, 0, Mathf.PI * 2f), rad = Rand(rnd, 2.2f, 3.4f); var c = v.c + new Vector2(Mathf.Cos(a0), Mathf.Sin(a0)) * Rand(rnd, 5f, v.rad * 0.8f); if (Rise(c, rad) > 0.9f) continue;
                int n = Mathf.RoundToInt(rad * 4f); var pts = new Vector3[n]; bool ok = true;
                for (int i = 0; i < n && ok; i++) { float a = i * Mathf.PI * 2f / n; var p = c + new Vector2(Mathf.Cos(a), Mathf.Sin(a)) * rad * (1f + 0.2f * Mathf.Sin(a * 3f + tries)); pts[i] = OnGround(p); ok = Clear(p, 0.3f) && !Blocked(p, 0.35f) && !ByPlant(p, 0.3f) && !ByPerson(p, 0.9f) && !ByRail(p, 0.9f); } // a fence can pass between two points of the ring, so it is kept well off
                if (!ok) continue;
                rounds++;
                for (int i = 0; i < 3; i++) { AddPerson(i == 1 ? "childGirl" : "childBoy", Crowd.Act.Play, rnd, 0, 8f, 17.5f, false, pts); var last = folk[folk.Count - 1]; last.phase = i * 0.16f; last.coat = i; folk[folk.Count - 1] = last; }
            }
        }

        static bool NearBridge(Vector2 p, float r) { foreach (var b in bridgeLog) if (SegDist(p, b.a, b.b) < r) return true; return false; }

        static List<List<Vector2[]>> VillageRuns(Village v, Road r)
        {
            var runs = new List<List<Vector2[]>>(); var run = new List<Vector2[]>(); float off = Mathf.Min(r.width * 0.28f, 1.3f);
            for (int i = 0; i <= r.pts.Count; i++)
            {
                if (i < r.pts.Count && Vector2.Distance(r.pts[i], v.c) < v.rad * 1.15f && !NearBridge(r.pts[i], 5f))
                {
                    var dir = (r.pts[Mathf.Min(i + 1, r.pts.Count - 1)] - r.pts[Mathf.Max(i - 1, 0)]).normalized; var left = new Vector2(-dir.y, dir.x); Vector2 p, q;
                    if (Beside(r.pts[i], left, off, out p) && Beside(r.pts[i], -left, off, out q)) { run.Add(new[] { p, q }); continue; }
                }
                if (run.Count > 0) runs.Add(run);
                run = new List<Vector2[]>();
            }
            return runs;
        }
    }
}
