// Cloudrest's people: who stands, works, sits and walks where (Crowd.cs draws and moves them). Placed from the
// layout like the props and gardens, the same every build: keepers behind their stalls and at shop doors,
// people looking over the goods, pairs talking at the street's edge, the old on the benches under the banyans,
// guards at the gates and the drum tower, washing at the wells, hands in the kitchen beds, children chasing
// round the open ground, and walkers going down one side of each street and back up the other.
// The models are the owner's townsfolk (art/models/townsfolk and children), copied in as people/<name> with a
// lighter far mesh by tools/sync-models.mjs.
using System.Collections.Generic;
using AscendantDao.Game;
using UnityEditor;
using UnityEngine;

namespace AscendantDao.EditorTools
{
    public static partial class FoothillsBuilder
    {
        static readonly Dictionary<string, float> PersonHeight = new Dictionary<string, float>
        {
            { "townsman", 1.74f }, { "townswoman", 1.64f }, { "oldMan", 1.66f }, { "oldWoman", 1.55f }, { "porter", 1.76f }, { "merchant", 1.75f }, { "scholar", 1.75f },
            { "monk", 1.74f }, { "farmer", 1.74f }, { "washerwoman", 1.63f }, { "stallholder", 1.72f }, { "teaMaster", 1.72f }, { "host", 1.66f }, { "auctioneer", 1.76f },
            { "guard", 1.82f }, { "discipleMale", 1.77f }, { "discipleFemale", 1.68f }, { "sectElder", 1.76f }, { "fisherman", 1.73f },
            { "childBoy", 1.22f }, { "childGirl", 1.16f }, { "youthMale", 1.56f }, { "youthFemale", 1.52f },
            { "drillMale", 1.77f }, { "drillFemale", 1.68f }, { "swordMale", 1.77f }, { "swordFemale", 1.68f }, // the sect's, with their swords (FoothillsSectPeople.cs)
            { "staffMale", 1.77f }, { "staffFemale", 1.68f } // the pupils of a staff hall, only where there is one (People)
        };
        static readonly string[] Passers =
        {
            "townsman", "townsman", "townsman", "townsman", "townswoman", "townswoman", "townswoman", "townswoman", "porter", "merchant", "scholar", "scholar", "farmer", "farmer",
            "oldMan", "oldWoman", "youthMale", "youthFemale", "washerwoman", "monk", "fisherman", "discipleMale", "discipleFemale", "stallholder"
        };

        /// <summary>Who stands at an open shop's counter. They may live over it, so nobody of the sect or the temple.</summary>
        static readonly string[] Buyers = { "townsman", "townswoman", "scholar", "farmer", "washerwoman", "porter" };

        static readonly List<Crowd.Person> folk = new List<Crowd.Person>();
        static readonly List<Vector2> standing = new List<Vector2>();
        static List<string> lookNames;

        static void AddPerson(string look, Crowd.Act act, System.Random rnd, float yaw, float from, float until, bool browses, params Vector3[] path)
        {
            int i = lookNames.IndexOf(look); if (i < 0 || path.Length == 0) return;
            folk.Add(new Crowd.Person { look = i, coat = rnd.Next(3), scale = Rand(rnd, 0.965f, 1.035f), yaw = yaw, phase = (float)rnd.NextDouble(), act = act, from = from, until = until, with = -1, browses = browses, path = path, home = new Vector3[0] });
            if (act > Crowd.Act.Play) standing.Add(new Vector2(path[0].x, path[0].z));
        }

        /// <summary>The last two added are a pair: they talk to each other, or one serves the other.</summary>
        static void Pair()
        {
            int a = folk.Count - 2, b = folk.Count - 1;
            var p = folk[a]; p.with = b; folk[a] = p; p = folk[b]; p.with = a; folk[b] = p;
        }

        /// <summary>An avenue's lift: its paving's thickness, but nothing in the market square, where it is packed earth.</summary>
        const float AvenueLift = -1f;
        static Vector3 OnGround(Vector2 p, float lift = 0f) { if (lift == AvenueLift) lift = squareRect.Contains(new Vector2(-p.x, -p.y)) && Mathf.Min(Mathf.Abs(-p.x - squareRect.center.x), Mathf.Abs(-p.y - squareRect.center.y)) > MarketWay ? 0f : 0.045f; return new Vector3(p.x, Hat(p.x, p.y) + lift, p.y); }
        static float YawOfDir(Vector2 d) { return Mathf.Atan2(d.x, d.y) * Mathf.Rad2Deg; }
        static bool ByPerson(Vector2 p, float r) { foreach (var s in standing) if ((s - p).sqrMagnitude < r * r) return true; return false; }
        static bool ByProp(Vector2 p, float r) { foreach (var d in dress) if ((new Vector2(d.at.x, d.at.z) - p).sqrMagnitude < r * r) return true; return false; }

        /// <summary>In a bush, or against a trunk.</summary>
        static bool ByPlant(Vector2 p, float r, object but = null)
        {
            if (ByWild(p, r)) return true;
            foreach (var g in plants)
            {
                float x = g.at.x - p.x, z = g.at.z - p.y; if (x * x + z * z > (r + 0.9f) * (r + 0.9f) || ReferenceEquals(g, but)) continue; // the wide part first: most are nowhere near
                float room = g.model.StartsWith("trees/") ? (g.height > 3f ? 0.45f : 0.9f) : 0.5f;
                if ((new Vector2(g.at.x, g.at.z) - p).sqrMagnitude < (r + room) * (r + room)) return true;
            }
            return false;
        }

        static Crowd People(Transform root)
        {
            folk.Clear(); wallAt.Clear(); propFeet.Clear(); ForgetSquares(); standing.Clear(); leaving.Clear(); livesIn.Clear(); lookNames = new List<string>(PersonHeight.Keys);
            if (land.plan["run"] == null) lookNames.RemoveAll(n => n.StartsWith("staff"));
            var looks = PersonLooks();
            if (looks == null) { report.Add("People: no models (run node unity/tools/sync-models.mjs)"); return null; }
            var rnd = new System.Random(4243);
            var parts = new List<string>(); int was = 0;
            System.Action<string> count = n => { parts.Add(folk.Count - was + " " + n); was = folk.Count; };
            Keepers(rnd); count("keepers and customers");
            Doors(rnd); count("at doors");
            Guards(rnd); count("guards");
            Seated(rnd); count("on benches");
            TeaCompany(new System.Random(611)); count("at the tea seller's and the herb trays");
            Working(rnd); count("at wells, beds and goods");
            Talkers(rnd); count("talking");
            Children(rnd); count("children");
            Walkers(rnd); count("walking the streets");
            Patrols(rnd); count("guards on patrol");
            Browsers(rnd); count("going round the stalls");
            Travellers(rnd); count("on the road to the sect");
            int town = folk.Count; SectPeople(); VillagePeople();
            WaysHome(rnd);
            SchoolPeople(); // last, with dice and ways of their own: nobody else in the land stands or lives anywhere new for them
            SpotPeople(); // and after them those of the new places that are switched on (LandSpots.cs)
            DyeHands(); Posted(); // what each stands at (OutdoorPosts.cs)

            var crowd = new GameObject("People").AddComponent<Crowd>();
            crowd.transform.SetParent(root, false);
            crowd.looks = looks; crowd.people = folk.ToArray();
            report.Add("People: " + town + " in Cloudrest (" + string.Join(", ", parts.ToArray()) + ")");
            return crowd;
        }

        // ------------------------------------------------------------------ the models

        static Crowd.Look[] PersonLooks()
        {
            System.IO.Directory.CreateDirectory(SharedDir + "People");
            var list = new List<Crowd.Look>();
            foreach (var name in lookNames)
            {
                KeyValuePair<string, bool> armed; bool sword = Armed.TryGetValue(name, out armed);
                string path = "Assets/Models/people/" + (sword ? armed.Key : name) + ".gltf";
                var model = AssetDatabase.LoadAssetAtPath<GameObject>(path);
                if (model == null) return null;
                var clips = new List<AnimationClip>();
                foreach (var o in AssetDatabase.LoadAllAssetsAtPath(path)) { var c = o as AnimationClip; if (c != null && !c.name.StartsWith("__preview")) clips.Add(c); }
                var top = new GameObject(name);
                var inst = (GameObject)PrefabUtility.InstantiatePrefab(model);
                inst.transform.SetParent(top.transform, false);

                // The body is the biggest mesh; the boy's hair buns are meshes of their own.
                SkinnedMeshRenderer near = null; var nears = new List<Renderer>(); var fars = new List<Renderer>();
                foreach (var r in inst.GetComponentsInChildren<SkinnedMeshRenderer>())
                {
                    if (r.name.EndsWith("_far")) { fars.Add(r); continue; }
                    nears.Add(r); if (near == null || r.sharedMesh.vertexCount > near.sharedMesh.vertexCount) near = r;
                }
                // Their real height, standing: the pose the file is kept in has the arms out and is no guide.
                foreach (var c in clips) if (c.name == "Stand") c.SampleAnimation(inst, 0f);
                var baked = new Mesh(); near.BakeMesh(baked, true);
                float lo = float.MaxValue, hi = float.MinValue;
                foreach (var v in baked.vertices) { float y = near.transform.TransformPoint(v).y; lo = Mathf.Min(lo, y); hi = Mathf.Max(hi, y); }
                Object.DestroyImmediate(baked);
                float s = PersonHeight[name] / Mathf.Max(0.1f, hi - lo);
                inst.transform.localScale = inst.transform.localScale * s;
                inst.transform.localPosition = new Vector3(0, -lo * s, 0);

                // Through a step: how high the lower foot is.
                var lift = new float[0];
                var strollLift = new float[0];
                foreach (var c in clips)
                {
                    if (c.name != "Walk" && c.name != "Stroll") continue;
                    var samples = new float[24]; var step = new Mesh();
                    if (c.name == "Walk") lift = samples; else strollLift = samples;
                    for (int k = 0; k < samples.Length; k++)
                    {
                        c.SampleAnimation(inst, c.length * k / samples.Length); near.BakeMesh(step, true); float low = float.MaxValue;
                        foreach (var v in step.vertices) low = Mathf.Min(low, near.transform.TransformPoint(v).y);
                        samples[k] = Mathf.Clamp(low, -0.05f, 0.12f);
                    }
                    Object.DestroyImmediate(step);
                }
                foreach (var c in clips) if (c.name == "Stand") c.SampleAnimation(inst, 0f);

                if (sword) { var gear = name.StartsWith("staff") ? Staff(inst) : Arm(inst, armed.Value); nears.AddRange(gear); if (fars.Count > 0) fars.AddRange(gear); }

                var fig = inst.AddComponent<Figure>(); fig.clips = clips.ToArray();
                var anim = inst.GetComponent<Animator>(); if (anim == null) anim = inst.AddComponent<Animator>();
                anim.cullingMode = AnimatorCullingMode.CullCompletely; anim.applyRootMotion = false;
                var solid = top.AddComponent<CapsuleCollider>(); solid.center = new Vector3(0, PersonHeight[name] * 0.5f, 0); solid.height = PersonHeight[name]; solid.radius = 0.26f;
                foreach (var t in top.GetComponentsInChildren<Transform>()) t.gameObject.layer = 2; // Ignore Raycast: the camera looks past people
                var g = top.AddComponent<LODGroup>();
                // Near model to about 14 m, then the light one, gone by 100 m (High; nearer on Lighter).
                g.SetLODs(new[] { new LOD(0.25f, nears.ToArray()), new LOD(0.034f, (fars.Count > 0 ? fars : nears).ToArray()) });
                g.RecalculateBounds();

                // Three coats of one cloth: as painted, a little darker and warmer, a little cooler.
                var coats = new List<Material>(); int n = 0;
                foreach (var tint in new[] { Color.white, new Color(0.88f, 0.80f, 0.72f), new Color(0.80f, 0.88f, 0.95f) })
                {
                    var m = new Material(near.sharedMaterial) { name = name + " " + n };
                    if (m.HasProperty("baseColorFactor")) m.SetColor("baseColorFactor", tint);
                    m = FigureLook.Take(m);
                    coats.Add(Keep(m, SharedDir + "People/" + name + " " + n++ + ".mat"));
                }
                var cloth = near.sharedMaterial;
                foreach (var r in inst.GetComponentsInChildren<SkinnedMeshRenderer>()) { if (r.sharedMaterial == cloth) r.sharedMaterial = coats[0]; r.updateWhenOffscreen = false; r.skinnedMotionVectors = false; }
                var prefab = PrefabUtility.SaveAsPrefabAsset(top, SharedDir + "People/" + name + ".prefab");
                Object.DestroyImmediate(top);
                list.Add(new Crowd.Look { name = name, prefab = prefab, coats = coats.ToArray(), lift = lift, strollLift = strollLift });
            }
            return list.ToArray();
        }

        // ------------------------------------------------------------------ those who stay in one place

        static void Keepers(System.Random rnd)
        {
            foreach (var k in kitPicks)
            {
                if (!InKitArea(k.f.c) || k.v == null || k.v.kit != "stall" || rnd.NextDouble() > (k.f.face != 0 ? 0.72 : 0.42)) continue;
                float hw, hd, walk; PickSize(k, out hw, out hd, out walk);
                var n = FwdOf(k.yaw); var side = new Vector2(n.y, -n.x);
                var p = k.f.c + n * (hd - 1.45f) + side * Rand(rnd, -0.6f, 0.6f);
                AddPerson(Pick(rnd, "stallholder", "stallholder", "townswoman", "merchant", "farmer", "oldWoman", "townsman"), Crowd.Act.Keep, rnd, YawOfDir(n), Hours(k).x - 0.25f, Hours(k).y, false, new Vector3(p.x, k.at.y, p.y));
                {
                    // Out from behind the counter by the gap beside the stall, whichever side they stand nearer.
                    float s = Vector2.Dot(p - k.f.c, side) < 0 ? -1f : 1f; var g = k.f.c + side * s * (hw + 0.38f);
                    leaving[folk.Count - 1] = new[] { OnGround(g + n * (hd - 1.45f)), OnGround(g + n * (hd + 0.7f)) };
                }
                if (rnd.NextDouble() > 0.68) continue;
                var q = k.f.c + n * (hd + 0.75f) + side * Rand(rnd, -0.8f, 0.8f);
                if (ByProp(q, 0.6f)) continue;
                q = OffProps(q);
                float came = Hours(k).x + Rand(rnd, 0.5f, 5f);
                AddPerson(Pick(rnd, Passers), Crowd.Act.Chat, rnd, YawOfDir(-n) + Rand(rnd, -18, 18), came, Mathf.Min(came + Rand(rnd, 5f, 10f), Hours(k).y - 0.2f), false, OnGround(q));
                Pair();
                // At a wide stall, or a busy one, somebody else is looking over the wares.
                if (rnd.NextDouble() > (hw > 2f ? 0.75 : 0.3)) continue;
                var q2 = q + side * (Vector2.Dot(q - k.f.c, side) > 0 ? -1f : 1f) * Rand(rnd, 1f, hw > 2f ? 1.9f : 1.15f);
                if (ByProp(q2, 0.6f) || ByPerson(q2, 0.7f)) continue;
                q2 = OffProps(q2);
                came = Hours(k).x + Rand(rnd, 0.5f, 6f);
                AddPerson(Pick(rnd, Passers), Crowd.Act.Wait, rnd, YawOfDir(-n) + Rand(rnd, -14, 14), came, Mathf.Min(came + Rand(rnd, 4f, 9f), Hours(k).y - 0.2f), false, OnGround(q2));
            }
            foreach (var k in kitPicks)
            {
                if (!InKitArea(k.f.c) || k.v == null || k.v.kit != "shop" || rnd.NextDouble() > 0.5) continue;
                float hw, hd, walk; PickSize(k, out hw, out hd, out walk);
                var n = FwdOf(k.yaw); var side = new Vector2(n.y, -n.x);
                float sy = 0.95f + 0.13f * Mathf.Abs(Mathf.Sin(k.f.c.x * 3.17f + k.f.c.y * 1.91f)); // as KitTile scales the building
                float top = k.at.y + (k.v.wealth == 2 ? 0.7f : k.v.wealth == 1 ? 0.45f : 0.3f) * 0.7f * sy;
                float s = Hash01(k.f.c, 3) < 0.5f ? 1f : -1f; // the banner's side: the goods are at the other corner
                var p = k.f.c + n * (hd + 0.45f * k.sz) + side * s * hw * 0.3f;
                if (ByProp(p, 0.8f)) continue;
                p = OffProps(p);
                bool kept = OpenOf(k) != null; // an open shop has its own keeper behind the counter (Household.cs): whoever stands out here has come to buy
                AddPerson(kept ? Pick(rnd, Buyers) : Pick(rnd, "merchant", "stallholder", "host", "townsman", "townswoman", "teaMaster"), kept ? Crowd.Act.Wait : Crowd.Act.Keep, rnd, YawOfDir(kept ? -n : n), kept ? Hours(k).x + 0.3f + 3f * Hash01(k.f.c, 31) : Hours(k).x - 0.1f, kept ? Hours(k).y - 0.3f - 3f * Hash01(k.f.c, 32) : Hours(k).y + 0.1f, false, new Vector3(p.x, top, p.y));
                if (rnd.NextDouble() < 0.6) livesIn[folk.Count - 1] = DoorOf(k);
                else leaving[folk.Count - 1] = new[] { OnGround(k.f.c + n * (hd + walk + 0.4f) + side * s * hw * 0.3f) };
            }
        }

        static void Doors(System.Random rnd)
        {
            foreach (var k in kitPicks)
            {
                if (!InKitArea(k.f.c) || k.model == null || k.f.model == null) continue;
                string m = k.f.model, who = m.Contains("tea") ? (OpenOf(k) != null ? "host" : "teaMaster") : m.Contains("inn") || m.Contains("restaurant") || m.Contains("wine") ? "host" : null;
                if (who == null) continue;
                var n = FwdOf(k.yaw); var side = new Vector2(n.y, -n.x);
                float reach = Mathf.Max(k.f.d, k.local.size.z * k.sx) * 0.5f + 0.9f;
                var p = k.f.c + n * reach + side * 1.6f;
                if (!ByProp(p, 0.7f)) AddPerson(who, Crowd.Act.Wait, rnd, YawOfDir(n), 7f, 23f, false, OnGround(p));
            }
        }

        static void Guards(System.Random rnd)
        {
            // Two on each side of the drum tower's passages.
            foreach (var f in feet)
            {
                if (f.model != "kit:drumTowerBase") continue;
                foreach (var d in new[] { new Vector2(1, 0), new Vector2(-1, 0), new Vector2(0, 1), new Vector2(0, -1) })
                    foreach (float s in new[] { -1f, 1f })
                        AddPerson("guard", Crowd.Act.Guard, rnd, YawOfDir(d), 0, 0, false, OnGround(f.c + d * (f.w * 0.5f + 0.9f) + new Vector2(-d.y, d.x) * s * 3.8f));
                foreach (float s in new[] { -1f, 1f }) AddPerson("guard", Crowd.Act.Guard, rnd, YawOfDir(new Vector2(0, s)), 0, 0, false, new Vector3(f.c.x + s * 2.4f, f.y + f.height, f.c.y + s * 8.2f)); // and the watch by the drum
            }
            // Two inside and two outside each city gate, at the road's edge.
            foreach (var r in roads)
            {
                if (r.kind != "avenue") continue;
                for (int i = 1; i < r.pts.Count; i++)
                {
                    if (InCity(r.pts[i]) == InCity(r.pts[i - 1])) continue;
                    var dir = (r.pts[i] - r.pts[i - 1]).normalized; var left = new Vector2(-dir.y, dir.x);
                    foreach (float s in new[] { -1f, 1f })
                        foreach (float e in new[] { -1f, 1f })
                            for (float outBy = 4f; outBy < 16f; outBy += 1f)
                            {
                                var p = r.pts[i] + dir * e * outBy + left * s * (r.width * 0.5f + 0.2f);
                                if (Blocked(p, 0.4f) || ByPerson(p, 2f)) continue;
                                AddPerson("guard", Crowd.Act.Guard, rnd, YawOfDir(dir * e), 0, 0, false, OnGround(p));
                                break;
                            }
                }
            }
        }

        static void Seated(System.Random rnd)
        {
            foreach (var d in dress)
            {
                if (d.v.name != "stoneBench" || rnd.NextDouble() > 0.6) continue;
                var c = new Vector2(d.at.x, d.at.z); var n = FwdOf(d.yaw); var side = new Vector2(n.y, -n.x);
                bool two = rnd.NextDouble() < 0.4; float came = Rand(rnd, 7f, 11f), gone = came + Rand(rnd, 6f, 10f);
                for (int i = 0; i < (two ? 2 : 1); i++)
                {
                    var p = c + side * (two ? (i == 0 ? -0.42f : 0.42f) : Rand(rnd, -0.3f, 0.3f)) + n * 0.12f;
                    AddPerson(Pick(rnd, "oldMan", "oldMan", "oldWoman", "oldWoman", "townsman", "townswoman", "scholar"), two ? Crowd.Act.SitTalk : Crowd.Act.Sit, rnd,
                        d.yaw + (two ? (i == 0 ? 14f : -14f) : 0f), came, gone, false, new Vector3(p.x, d.at.y, p.y));
                    leaving[folk.Count - 1] = new[] { OnGround(p + n * 0.7f) };
                }
                if (two) Pair();
            }
        }

        /// <summary>Where a point of a prop's own model (Blender's x and y, front to -y) stands on the ground.</summary>
        static Vector2 PropPoint(DressPick d, float x, float y) { var n = FwdOf(d.yaw); return new Vector2(d.at.x, d.at.z) - n * y - new Vector2(n.y, -n.x) * x; }

        /// <summary>Where somebody at a tea table steps out to: straight back from their stool, or to the side of it where a stall stands right behind.</summary>
        static Vector2 FromTable(DressPick d, float yaw)
        {
            var mid = new Vector2(d.at.x, d.at.z); var seat = mid + FwdOf(yaw) * 0.66f; MakeSquares();
            foreach (float far in new[] { 1.5f, 1.2f, 1.8f }) foreach (float turn in new[] { 0f, 30f, -30f, 55f, -55f, 80f, -80f, 105f, -105f }) { var q = mid + FwdOf(yaw + turn) * far; if (!ByWall(Vector2.Lerp(seat, q, 0.5f), q)) return q; }
            return mid + FwdOf(yaw) * 1.5f;
        }

        /// <summary>
        /// Whether a cloth roof stands at a new place where everybody with a name comes only by night (the Moth Market), and from when until when they are
        /// there: its sellers and guests keep the same hours. They stood there from six in the morning, at a market nobody is to see by day.
        /// </summary>
        static bool NightMarket(DressPick d, out Vector2 night)
        {
            night = Vector2.zero; if (!HasSpots) return false;
            foreach (var p in land.plan[Joined].Items)
            {
                var run = p["run"]; if (run == null || run["people"] == null || run["people"].Items.Count == 0 || p["at"] == null) continue;
                if (Vector2.Distance(U(EN(p["at"])), new Vector2(d.at.x, d.at.z)) > Num(p, "reach", 30f) + 4f) continue;
                float from = 24f, until = 0f; bool all = true;
                foreach (var one in run["people"].Items) if (one["day"] != null) foreach (var part in one["day"].Items)
                    {
                        if (part["hours"] == null) { all = false; continue; }
                        float a = (float)part["hours"].Items[0].Number, b = (float)part["hours"].Items[1].Number; if (a < 18f || b > 6f) { all = false; continue; }
                        from = Mathf.Min(from, a); until = Mathf.Max(until, b);
                    }
                if (all && until > 0f) { night = new Vector2(from, until); return true; }
            }
            return false;
        }

        /// <summary>The tea seller and whoever has stopped for a cup, and the gatherer among the drying trays.</summary>
        static void TeaCompany(System.Random rnd)
        {
            foreach (var d in dress)
            {
                var n = FwdOf(d.yaw);
                if (d.v.name == "teaAwning")
                {
                    var p = PropPoint(d, -0.5f, 1.48f); Vector2 night; bool late = NightMarket(d, out night);
                    AddPerson("teaMaster", Crowd.Act.Keep, rnd, YawOfDir(n), late ? night.x : 6f, late ? night.y : 21.5f, false, OnGround(p)); leaving[folk.Count - 1] = new[] { OnGround(PropPoint(d, -2.75f, 1.4f)), OnGround(PropPoint(d, -2.9f, -0.6f)) };
                    p = PropPoint(d, -1.3f, -0.05f); AddPerson(Pick(rnd, Passers), Crowd.Act.Chat, rnd, YawOfDir(-n), late ? Mathf.Repeat(night.x + 1.5f, 24f) : 7.5f, late ? Mathf.Repeat(night.y - 1.5f, 24f) : 12.5f, false, OnGround(p)); leaving[folk.Count - 1] = new[] { OnGround(PropPoint(d, -1.3f, -1.9f)) }; Pair(); // out from under the awning to the street side first
                }
                else if (d.v.name == "herbTrays")
                {
                    var p = PropPoint(d, -2.0f, -0.42f); AddPerson("oldWoman", Crowd.Act.Sit, rnd, YawOfDir(n), 6.5f, 18.5f, false, OnGround(p)); leaving[folk.Count - 1] = new[] { OnGround(PropPoint(d, -2f, -1.2f)) };
                    p = PropPoint(d, 0.4f, -1.25f); AddPerson(Pick(rnd, "scholar", "townswoman", "merchant"), Crowd.Act.Wait, rnd, YawOfDir(-n), 8f, 16f, false, OnGround(p));
                }
                else if (d.v.name == "noticeBoard")
                    foreach (float x in new[] { -0.55f, 0.45f })
                        AddPerson(Pick(rnd, Passers), Crowd.Act.Wait, rnd, YawOfDir(-n) + x * 14f, x < 0 ? 7f : 9.5f, x < 0 ? 12f : 17f, false, OnGround(PropPoint(d, x, -1.05f)));
                else if (d.v.name == "teaTable")
                {
                    // Two who came together sit across from each other; a third by themselves, at some tables.
                    float came = Rand(rnd, 6.5f, 9f), gone = came + Rand(rnd, 7f, 11f); int turn = rnd.Next(4), many = rnd.NextDouble() < 0.45 ? 3 : 2;
                    for (int i = 0; i < many; i++)
                    {
                        float a = (turn + (i == 1 ? 2 : i == 2 ? 1 : 0)) * 90f; var out_ = FwdOf(d.yaw + a); var p = new Vector2(d.at.x, d.at.z) + out_ * 0.66f;
                        AddPerson(Pick(rnd, "oldMan", "townsman", "townswoman", "scholar", "merchant", "farmer"), i < 2 ? Crowd.Act.SitTalk : Crowd.Act.Sit, rnd, YawOfDir(-out_), came, gone, false, new Vector3(p.x, d.at.y, p.y));
                        leaving[folk.Count - 1] = new[] { OnGround(FromTable(d, d.yaw + a)) };
                        if (i == 1) Pair();
                    }
                }
            }
        }

        /// <summary>
        /// Somebody at goods stands at the pile's own height, on a shop's walk or level ground. Where the pile stands on the ground and that falls away in
        /// front of it (a road's bank), they go to its other side, or down onto the ground when neither is level. Throws no dice.
        /// </summary>
        static void OffTheDrop(DressPick d, ref Vector2 n, ref Vector2 p, ref float floor)
        {
            var c = new Vector2(d.at.x, d.at.z); if (d.at.y - Hat(c.x, c.y) > 0.15f || Mathf.Abs(Hat(p.x, p.y) - d.at.y) <= 0.3f) return;
            var q = c + c - p; if (!ByBuilding(q, 0.95f) && !ByPlant(q, 0.4f) && Mathf.Abs(Hat(q.x, q.y) - d.at.y) <= 0.3f) { p = q; n = -n; }
            floor = Hat(p.x, p.y);
        }

        static void Working(System.Random rnd)
        {
            foreach (var w in plants)
            {
                var c = new Vector2(w.at.x, w.at.z);
                if (!w.model.EndsWith("Well") || InCountry(c) && !InCity(c)) continue; // the villages' are in FoothillsVillagePeople.cs
                for (int i = 0; i < 8; i++)
                {
                    float a = i * Mathf.PI * 0.25f + w.yaw; var p = c + new Vector2(Mathf.Cos(a), Mathf.Sin(a)) * 1.5f;
                    if (ByBuilding(p, 0.45f) || ByProp(p, 0.6f) || ByPlant(p, 0.4f, w)) continue;
                    AddPerson("washerwoman", Crowd.Act.Crouch, rnd, YawOfDir(c - p), Rand(rnd, 6f, 8f), Rand(rnd, 11f, 15f), false, OnGround(p)); break;
                }
            }
            foreach (var d in dress)
            {
                var c = new Vector2(d.at.x, d.at.z);
                bool bed = d.v.name == "vegBed", goods = d.v.name.StartsWith("goods");
                if (!bed && !goods || InCountry(c) && !InCity(c) || rnd.NextDouble() > (bed ? 0.45 : 0.14)) continue;
                var n = FwdOf(d.yaw);
                var p = c + n * (bed ? d.v.d * 0.5f + 0.35f : d.v.name == "goodsBarrels" ? 1.04f : 0.95f); // the barrels reach 0.75 m out: any nearer and the lifter starts inside their room, and StepRound leaves them out of the way home
                float floor = d.at.y; if (goods) OffTheDrop(d, ref n, ref p, ref floor);
                if (bed && (ByBuilding(p, 0.35f) || ByPlant(p, 0.4f))) { p = c - n * (d.v.d * 0.5f + 0.35f); n = -n; if (ByBuilding(p, 0.35f) || ByPlant(p, 0.4f)) continue; }
                AddPerson(bed ? Pick(rnd, "farmer", "oldWoman", "townswoman") : "porter", bed ? Crowd.Act.Crouch : Crowd.Act.Lift, rnd, YawOfDir(-n), Rand(rnd, 5.5f, 7.5f), Rand(rnd, 15f, 18f), false, new Vector3(p.x, bed ? Hat(p.x, p.y) : floor, p.y));
            }
        }

        static void Talkers(System.Random rnd)
        {
            foreach (var r in roads)
            {
                if (r.pts.Count < 2 || r.kind != "avenue" && !r.id.StartsWith("city")) continue;
                float step = r.kind == "lane" ? 40f : 24f, along = Rand(rnd, 4f, 14f), hw = r.width * 0.5f;
                for (int i = 0; i < r.pts.Count - 1; i++)
                {
                    Vector2 a = r.pts[i], b = r.pts[i + 1]; float len = Vector2.Distance(a, b); var dir = (b - a) / Mathf.Max(1e-4f, len); var left = new Vector2(-dir.y, dir.x);
                    for (; along < len; along += step * Rand(rnd, 0.7f, 1.4f))
                    {
                        var c = a + dir * along; if (!InKitArea(c)) continue;
                        float s = rnd.Next(2) == 0 ? 1f : -1f;
                        foreach (float off in new[] { hw + 1.1f, hw - 0.5f })
                        {
                            var m = c + left * s * off; Vector2 p = m + dir * 0.55f, q = m - dir * 0.55f;
                            if (Blocked(p, 0.3f) || Blocked(q, 0.3f) || ByPlant(p, 0.3f) || ByPlant(q, 0.3f) || ByPerson(m, 2.5f) || OnCrossRoad(m, 0.6f, dir) || Rise(m, 0.6f) > 0.3f || OverWater(p) || OverWater(q)) continue; // the ground under a bridge is the canal's bed
                            float lift = off >= hw ? 0f : r.kind == "avenue" ? AvenueLift : 0.045f; // Most meet by day, one pair in four of an evening.
                            float came = rnd.NextDouble() < 0.25 ? Rand(rnd, 14.5f, 17.5f) : Rand(rnd, 7f, 11f), gone = Mathf.Min(22.5f, came + Rand(rnd, 5f, 9f));
                            string w1 = Pick(rnd, Passers), w2 = Pick(rnd, Passers); if (w1 == w2) w2 = w1 == "townswoman" ? "oldWoman" : "townswoman";
                            AddPerson(w1, Crowd.Act.Chat, rnd, YawOfDir(-dir) + Rand(rnd, -12, 12), came, gone, false, OnGround(p, lift));
                            AddPerson(w2, Crowd.Act.Chat, rnd, YawOfDir(dir) + Rand(rnd, -12, 12), came, gone, false, OnGround(q, lift));
                            Pair();
                            break;
                        }
                    }
                    along -= len;
                }
            }
        }

        /// <summary>Two or three children chasing round a patch of open ground.</summary>
        static void Children(System.Random rnd)
        {
            int rounds = 0; var kept = new List<Vector2>();
            for (int tries = 0; tries < 4000 && rounds < 9; tries++)
            {
                var c = U(new Vector2(Rand(rnd, kitAreaEN.xMin, kitAreaEN.xMax), Rand(rnd, kitAreaEN.yMin, kitAreaEN.yMax))); float rad = Rand(rnd, 2.4f, 3.8f);
                bool ok = !InLot(c, 0.5f) && Rise(c, rad) < 0.9f; foreach (var k in kept) if (Vector2.Distance(k, c) < 38f) ok = false;
                if (!ok) continue;
                int n = Mathf.RoundToInt(rad * 4f); var pts = new Vector3[n];
                for (int i = 0; i < n && ok; i++)
                {
                    float a = i * Mathf.PI * 2f / n, rr = rad * (1f + 0.22f * Mathf.Sin(a * 3f + tries));
                    var p = c + new Vector2(Mathf.Cos(a), Mathf.Sin(a)) * rr; pts[i] = OnGround(p);
                    if (Blocked(p, 0.35f) || ByPlant(p, 0.3f) || OnRoad(p, 0.2f) || ByPerson(p, 0.9f) || ByRail(p, 0.9f) || !float.IsNaN(waterAt[Cell(p.x, p.y)])) ok = false; // a fence can pass between two points of the ring, so it is kept well off
                }
                if (!ok) continue;
                kept.Add(c); rounds++;
                int many = 2 + rnd.Next(2);
                for (int i = 0; i < many; i++)
                {
                    AddPerson(i == 1 ? "childGirl" : "childBoy", Crowd.Act.Play, rnd, 0, 8f, 17.5f, false, pts);
                    var last = folk[folk.Count - 1]; last.phase = i * 0.16f; last.coat = i; folk[folk.Count - 1] = last; // one after another
                }
            }
        }

        // ------------------------------------------------------------------ those who walk

        /// <summary>A walker's place beside the middle of their way: their own side, or nearer the middle where something stands there.</summary>
        static bool Beside(Vector2 c, Vector2 side, float off, out Vector2 p)
        {
            foreach (float k in new[] { 1f, 0.65f, 0.3f, 1.3f }) { p = c + side * off * k; if (!Blocked(p, 0.3f) && !ByPlant(p, 0.25f) && !ByPerson(p, 0.8f) && float.IsNaN(waterAt[Cell(p.x, p.y)])) return true; }
            p = c; return false;
        }

        static void Walkers(System.Random rnd)
        {
            foreach (var r in roads)
            {
                // An open town whose plan names no lanes (Reedmoor Landing): the roads through its kit district are its streets.
                bool openTown = !hasCity && r.id != null && r.kind != "trail" && !r.id.StartsWith("place") && !roads.Exists(o => o.id != null && o.id.StartsWith("cityTown")) && r.pts.Exists(p => InKitArea(p));
                if (r.pts.Count < 2 || r.kind != "avenue" && !(r.id != null && r.id.StartsWith("city")) && !openTown) continue;
                bool lane = r.kind == "lane" || r.width < 3.5f; float hw = r.width * 0.5f;
                float off = lane ? 0.65f : Mathf.Min(hw * 0.55f, 2.6f), lift = r.kind == "avenue" ? AvenueLift : r.kind == "street" ? 0.045f : 0.035f;
                foreach (var run in ClearRuns(r, off)) if (run.Count >= 8) WalkersOn(run, lane, lift, rnd);
            }
        }

        /// <summary>The stretches of a city road with room to walk down both sides, `off` from its middle.</summary>
        static List<List<Vector2[]>> ClearRuns(Road r, float off)
        {
            var runs = new List<List<Vector2[]>>(); var run = new List<Vector2[]>();
            for (int i = 0; i <= r.pts.Count; i++)
            {
                if (i < r.pts.Count)
                {
                    var c = r.pts[i]; Vector2 p, q;
                    var dir = (r.pts[Mathf.Min(i + 1, r.pts.Count - 1)] - r.pts[Mathf.Max(i - 1, 0)]).normalized; var left = new Vector2(-dir.y, dir.x);
                    if ((InCity(c) || !hasCity && InKitArea(c)) && Beside(c, left, off, out p) && Beside(c, -left, off, out q)) { run.Add(new[] { p, q }); continue; }
                }
                if (run.Count > 0) runs.Add(run);
                run = new List<Vector2[]>();
            }
            return runs;
        }

        /// <summary>A round with a point at every metre or so, each on the ground.</summary>
        static Vector3[] Closer(Vector3[] round)
        {
            var o = new List<Vector3>();
            for (int i = 0; i < round.Length; i++)
            {
                Vector3 a = round[i], b = round[(i + 1) % round.Length]; int n = Mathf.Max(1, Mathf.CeilToInt(Vector3.Distance(a, b) / 0.9f));
                o.Add(a); for (int k = 1; k < n; k++) { var p = Vector3.Lerp(a, b, k / (float)n); o.Add(OnGround(new Vector2(p.x, p.z))); }
            }
            return o.ToArray();
        }

        static void WalkersOn(List<Vector2[]> run, bool lane, float lift, System.Random rnd, string[] looks = null, float spread = 60f)
        {
            bool town = InKitArea(run[run.Count / 2][0]);
            float every = town ? (lane ? 30f : 13f) : spread; int many = Mathf.Max(1, Mathf.RoundToInt(run.Count * 2f / every));
            for (int k = 0; k < many; k++)
            {
                int len = Mathf.Min(run.Count, 14 + rnd.Next(30)), from = rnd.Next(run.Count - len + 1);
                string who = Pick(rnd, looks ?? Passers); bool slow = who == "oldMan" || who == "oldWoman" || who == "monk" || who == "scholar";
                bool owl = rnd.NextDouble() < 0.08; float came = Rand(rnd, 5.5f, 9.5f), gone = Rand(rnd, 18f, 22.5f); bool pair = !lane && rnd.NextDouble() < 0.22;
                for (int two = 0; two < (pair ? 2 : 1); two++)
                {
                    // Down one side and back up the other.
                    var path = new Vector3[len * 2];
                    for (int i = 0; i < len; i++)
                    {
                        var s = run[from + i]; var mid = (s[0] + s[1]) * 0.5f;
                        path[i] = OnGround(s[0] + (mid - s[0]).normalized * 0.75f * two, lift);
                        path[len * 2 - 1 - i] = OnGround(s[1] + (mid - s[1]).normalized * 0.75f * two, lift);
                    }
                    if (looks != null) path = Closer(path); // the villages' roads are uneven
                    if (two == 1) who = who == "townswoman" ? "youthFemale" : who == "discipleMale" ? "discipleFemale" : "townswoman";
                    AddPerson(who, slow ? Crowd.Act.Stroll : Crowd.Act.Walk, rnd, 0, owl ? 0 : came, owl ? 0 : gone, false, path);
                    if (two == 1) { var a = folk[folk.Count - 2]; var b = folk[folk.Count - 1]; b.phase = a.phase; folk[folk.Count - 1] = b; }
                }
            }
        }

        /// <summary>Up and down the aisles of the market, stopping at the stalls.</summary>
        static void Browsers(System.Random rnd)
        {
            if (wheel) { WheelBrowsers(rnd); return; } // LandCity.cs
            var c0 = squareRect.center;
            foreach (int qe in new[] { -1, 1 })
                foreach (int qn in new[] { -1, 1 })
                    for (float n0 = 12f; n0 + 2.6f <= squareRect.height * 0.5f - 6f; n0 += 10f)
                    {
                        float mid = n0 + 6.3f, e1 = squareRect.width * 0.5f - 7f;
                        var there = new List<Vector3>(); var back = new List<Vector3>();
                        for (float e = 11f; e <= e1; e += 2f)
                        {
                            Vector2 p = U(c0 + new Vector2(qe * e, qn * (mid - 0.6f))), q = U(c0 + new Vector2(qe * e, qn * (mid + 0.6f)));
                            if (Blocked(p, 0.25f) || Blocked(q, 0.25f) || ByPerson(p, 0.6f) || ByPerson(q, 0.6f)) continue;
                            there.Add(OnGround(p)); back.Add(OnGround(q));
                        }
                        if (there.Count < 6) continue;
                        back.Reverse(); there.AddRange(back);
                        int many = Mathf.Max(2, there.Count / 6);
                        for (int k = 0; k < many; k++)
                        {
                            AddPerson(Pick(rnd, Passers), Crowd.Act.Walk, rnd, 0, Rand(rnd, 7f, 10.5f), Rand(rnd, 17f, 21f), true, there.ToArray());
                            var a = folk[folk.Count - 1]; a.phase = (k + 0.5f * (float)rnd.NextDouble()) / many; folk[folk.Count - 1] = a;
                        }
                    }
        }
    }
}
