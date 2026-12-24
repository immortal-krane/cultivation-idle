// The people of the Azure Cloud Sword Sect (Crowd.cs draws and moves them, as it does Cloudrest's): guards with
// their swords at the gates and the Supreme Hall, classes drilling their forms before an elder, a bout on the trial
// ring with others looking on, disciples at meditation round the sword stone, in the pavilions and at the peaks'
// edges, hands at the furnace, the forges and the beast yards, pairs talking beside the ways, and walkers up and down
// the grand stair and over the sky bridges. At night they go home to the dormitories. Nobody goes near the ruins.
using System.Collections.Generic;
using AscendantDao.Crossplay;
using AscendantDao.Game;
using UnityEngine;

namespace AscendantDao.EditorTools
{
    public static partial class FoothillsBuilder
    {
        /// <summary>Looks that share a townsperson's model and carry a jian: drawn in the hand, or in its scabbard at the hip.</summary>
        static readonly Dictionary<string, KeyValuePair<string, bool>> Armed = new Dictionary<string, KeyValuePair<string, bool>>
        {
            { "drillMale", new KeyValuePair<string, bool>("discipleMale", true) }, { "drillFemale", new KeyValuePair<string, bool>("discipleFemale", true) },
            { "swordMale", new KeyValuePair<string, bool>("discipleMale", false) }, { "swordFemale", new KeyValuePair<string, bool>("discipleFemale", false) },
            { "staffMale", new KeyValuePair<string, bool>("discipleMale", true) }, { "staffFemale", new KeyValuePair<string, bool>("discipleFemale", true) } // a staff, not a jian: Staff
        };

        /// <summary>The sword (and its scabbard) on a figure's own sockets, life size whatever scale its bones are kept in.</summary>
        static List<Renderer> Arm(GameObject figure, bool drawn)
        {
            var got = new List<Renderer>();
            foreach (var part in new[] { "jian", "scabbard" })
            {
                var asset = UnityEditor.AssetDatabase.LoadAssetAtPath<GameObject>("Assets/Models/gear/" + part + ".gltf");
                var socket = Figure.Find(figure.transform, drawn && part == "jian" ? "SwordHand" : "SwordHip");
                if (asset == null || socket == null) { report.Add("    people: no " + part + " or no socket for it on " + figure.name); continue; }
                var g = (GameObject)UnityEditor.PrefabUtility.InstantiatePrefab(asset);
                g.transform.SetParent(socket, false);
                g.transform.localPosition = Vector3.zero; g.transform.localRotation = Quaternion.Euler(90f, 0f, 0f);
                g.transform.localScale = Vector3.one / Mathf.Max(1e-4f, socket.lossyScale.x);
                got.AddRange(g.GetComponentsInChildren<Renderer>());
            }
            return got;
        }

        /// <summary>A willow staff in the right hand, the one the cultivator is given there (Errand.cs), life size.</summary>
        static List<Renderer> Staff(GameObject figure)
        {
            var got = new List<Renderer>(); var socket = Figure.Find(figure.transform, "SwordHand"); if (socket == null) { report.Add("    people: no hand for a staff on " + figure.name); return got; }
            string at = SharedDir + "People/Staff.asset"; var mesh = UnityEditor.AssetDatabase.LoadAssetAtPath<Mesh>(at); if (mesh == null) { mesh = HandMesh.Asset("Staff", Errand.Staff); UnityEditor.AssetDatabase.CreateAsset(mesh, at); }
            var g = new GameObject("Staff"); g.transform.SetParent(socket, false); g.transform.localScale = Vector3.one / Mathf.Max(1e-4f, socket.lossyScale.x); // along the socket's +Y, as the tools are
            g.AddComponent<MeshFilter>().sharedMesh = mesh; var r = g.AddComponent<MeshRenderer>(); r.sharedMaterial = Keep(new Material(Shader.Find("AscendantDao/Hand")) { name = "Staff" }, SharedDir + "People/Staff.mat"); got.Add(r); return got;
        }

        // ------------------------------------------------------------------ where they can be

        static readonly Dictionary<string, float> SectFloor = new Dictionary<string, float>
        {
            { "sectPavilion", 0.5f }, { "sectPavilionGreen", 0.5f }, { "summitPavilion", 0.6f }, { "scriptureTower", 1.1f }, { "scriptureTowerGreen", 1.1f }, { "supremeHall", 2.7f },
            { "alchemyFurnace", 0.9f }, { "trialRing", 1.03f }, { "artifactForge", 0.4f }, { "beastYard", 0f }, { "mountainGate", 0f }, { "innerGate", 0f },
            { "sectDorm", 0.45f }, { "sectDormGreen", 0.45f }
        };

        static bool SectBounds(Vector2 p) { if (sectData == null) return false; float e = -p.x, n = -p.y; return e > 420f && e < 1240f && n > 620f && n < 1420f; }

        static bool InSect(Vector2 p)
        {
            if (!SectBounds(p) || Hat(p.x, p.y) < 48f) return false;
            foreach (var s in sectSpans) if (s.kind == "grand" && SegDist(p, s.a, s.b) < s.width * 0.5f + 1.6f) return false; // the stairs are for walkers of their own
            return true;
        }

        /// <summary>Which of the sect's models this is, or null for anything else (the city has pavilions and halls of its own).</summary>
        static string SectModel(KitPick k)
        {
            if (k.f.model == null || !k.f.model.StartsWith("kit:") || k.v == null || k.v.kit != "land" || !SectBounds(k.f.c)) return null;
            string m = k.f.model.Substring(4); return m == "swordStone" || SectFloor.ContainsKey(m) ? m : null;
        }

        /// <summary>A place on a sect model's floor: metres across its front and out from its middle.</summary>
        static Vector3 OnFloor(KitPick k, float side, float fwd, float floor)
        {
            var n = FwdOf(k.yaw); var p = k.f.c + n * fwd + new Vector2(n.y, -n.x) * side;
            return new Vector3(p.x, floor > 0f ? k.at.y + floor : Hat(p.x, p.y), p.y);
        }

        /// <summary>The dormitories' doors, for the way home: in to the common room, where Household.cs finds each a bed.</summary>
        static void SectDoors()
        {
            foreach (var k in kitPicks)
            {
                string m = SectModel(k); if (m == null) continue;
                if (!m.StartsWith("sectDorm")) continue;
                var within = OpenOf(k); var room = within != null ? kitVars.Find(v => v.name == m + "Room0") : null; if (room == null) continue;
                int beds = 0; foreach (var s in room.sockets.spots) if (s.act == "sleep") beds++;
                float x = -within.sockets.doors[0].x * k.sx * (k.mirror ? -1f : 1f), foot = Mathf.Clamp(x, -1.1f, 1.1f); // its stair is in the middle, 3 m wide
                float hd = k.v.d * 0.5f * k.sz, z = SectFloor[m], run = (Mathf.Ceil(z / 0.16f) - 1f) * 0.32f;
                var d = new Door { foot = k.f, room = beds - 1, step = OnFloor(k, foot, hd + run + 0.7f, 0) }; // one bed for whoever minds the house
                d.inside = new[] { OnFloor(k, foot, hd + run, 0), OnFloor(k, foot, hd, z), OnFloor(k, x, hd - 1.2f, z), OnFloor(k, x, hd - 3.2f, z) };
                int cell; if (!NearestOpen(new Vector2(d.step.x, d.step.z), 3f, out cell) || doorAt.ContainsKey(cell)) continue;
                doorAt[cell] = d; doors.Add(d);
            }
        }

        static bool SectFree(Vector2 p, float r, float level, bool offWays = true)
        {
            if (Mathf.Abs(Hat(p.x, p.y) - level) > 0.8f || Rise(p, 0.5f) > 0.5f || offWays && roadAt[Cell(p.x, p.y)] > 0.25f) return false;
            return !Blocked(p, r) && !ByPlant(p, 0.45f) && !ByPerson(p, 0.95f);
        }

        // ------------------------------------------------------------------ everybody

        static void SectPeople()
        {
            if (sectData == null) return;
            var rnd = new System.Random(5171); int before = folk.Count, was = before; var parts = new List<string>();
            System.Action<string> count = n => { parts.Add(folk.Count - was + " " + n); was = folk.Count; };
            var up = (EN(sectData["axis"]["to"]) - EN(sectData["axis"]["from"])).normalized;
            SectGuards(rnd); count("on guard");
            SectWork(rnd); count("at the furnace, forges and beast yards");
            Bout(rnd); count("at the trial ring");
            // Morning classes and afternoon ones; the sword peak's drill all day.
            Class("outerLow", 4, 3, 6f, 11.5f, up, rnd); Class("inner", 4, 3, 6.5f, 12f, up, rnd); Class("outerMid", 4, 3, 13f, 18.5f, up, rnd); Class("outerHigh", 4, 2, 8f, 15f, up, rnd);
            Class("entrance", 3, 2, 14f, 18f, up, rnd); Class("sword", 3, 2, 7f, 18f, up, rnd); count("drilling, with their teachers");
            Meditating(rnd); count("at meditation");
            SectTalkers(rnd); count("talking");
            SectWalkers(rnd); count("walking the ways, stairs and bridges");
            report.Add("The sect's people: " + (folk.Count - before) + " (" + string.Join(", ", parts.ToArray()) + ")");
        }

        static string Disciple(System.Random rnd, string kind = null) { bool he = rnd.NextDouble() < 0.55; return (kind ?? (rnd.NextDouble() < 0.6 ? "sword" : "disciple")) + (he ? "Male" : "Female"); }

        static void SectGuards(System.Random rnd)
        {
            foreach (var k in kitPicks)
            {
                string m = SectModel(k); if (m == null) continue;
                float yaw = YawOfDir(FwdOf(k.yaw)), hd = k.v.d * 0.5f * k.sz;
                foreach (float s in new[] { -1f, 1f })
                {
                    if (m == "mountainGate" || m == "innerGate") AddPerson(s < 0 ? "swordMale" : "swordFemale", Crowd.Act.Guard, rnd, yaw, 0, 0, false, OnFloor(k, s * 4.6f, 2.3f, 0));
                    else if (m == "supremeHall")
                    {
                        AddPerson("swordMale", Crowd.Act.Guard, rnd, yaw, 0, 0, false, OnFloor(k, s * 5f, 11.6f, SectFloor[m]));
                        AddPerson("swordFemale", Crowd.Act.Guard, rnd, yaw, 5, 22, false, OnFloor(k, s * 8.5f, 24f, 0));
                    }
                    else if (m.StartsWith("scriptureTower")) AddPerson(s < 0 ? "swordFemale" : "swordMale", Crowd.Act.Guard, rnd, yaw, 0, 0, false, OnFloor(k, s * 2.9f, hd - 0.75f, SectFloor[m]));
                }
            }
        }

        static void SectWork(System.Random rnd)
        {
            int forges = 0, yards = 0;
            foreach (var k in kitPicks)
            {
                string m = SectModel(k); if (m == null) continue; var n = FwdOf(k.yaw); float z; SectFloor.TryGetValue(m, out z);
                System.Func<float, float, Vector3> spot = (s, f) => OnFloor(k, s, f, z); System.Func<Vector3, float> inward = p => YawOfDir(k.f.c - new Vector2(p.x, p.z));
                if (m == "alchemyFurnace")
                {
                    int i = 0;
                    foreach (float a in new[] { 25f, 155f, 215f, 325f })
                    {
                        var p = spot(Mathf.Cos(a * Mathf.Deg2Rad) * 4.3f, Mathf.Sin(a * Mathf.Deg2Rad) * 4.3f);
                        AddPerson(i % 2 == 0 ? "discipleFemale" : "discipleMale", i == 2 ? Crowd.Act.Crouch : Crowd.Act.Keep, rnd, inward(p), i < 2 ? 5f : 11f, i < 2 ? 14f : 21f, false, p);
                        leaving[folk.Count - 1] = new[] { spot(Mathf.Sign(p.x - k.f.c.x) * 0f, 5f), OnFloor(k, 0, k.v.d * 0.5f + 1.6f, 0) }; i++;
                    }
                    var e = spot(-1.6f, 4.9f); AddPerson("sectElder", Crowd.Act.Wait, rnd, inward(e), 7f, 19f, false, e);
                    leaving[folk.Count - 1] = new[] { OnFloor(k, 0, k.v.d * 0.5f + 1.6f, 0) };
                }
                else if (m == "artifactForge")
                {
                    float off = forges++ * 1.5f;
                    AddPerson("discipleMale", Crowd.Act.Keep, rnd, YawOfDir(-n), 6f + off, 17f + off, false, spot(-0.15f, 1.15f)); leaving[folk.Count - 1] = new[] { spot(0.6f, 4f), OnFloor(k, 0.6f, k.v.d * 0.5f + 1.7f, 0) };
                    AddPerson("discipleFemale", Crowd.Act.Crouch, rnd, YawOfDir(-n), 7f + off, 15f + off, false, spot(-2.8f, -0.1f)); leaving[folk.Count - 1] = new[] { spot(-2f, 2.2f), spot(0f, 4f), OnFloor(k, 0f, k.v.d * 0.5f + 1.7f, 0) };
                }
                else if (m == "beastYard")
                {
                    float off = yards++ * 2f;
                    AddPerson("discipleFemale", Crowd.Act.Crouch, rnd, YawOfDir(-n) + 20f, 6f + off, 11f + off, false, spot(3.6f, 2.2f)); leaving[folk.Count - 1] = new[] { spot(0, 4.6f), spot(0, k.v.d * 0.5f + 1.2f) };
                    AddPerson("discipleMale", Crowd.Act.Keep, rnd, YawOfDir(-n) - 25f, 9f + off, 17f + off, false, spot(-3.4f, 2.6f)); leaving[folk.Count - 1] = new[] { spot(0, 4.6f), spot(0, k.v.d * 0.5f + 1.2f) };
                }
            }
        }

        /// <summary>Two at swords in the middle of the trial ring, an elder judging, and a ring of others watching.</summary>
        static void Bout(System.Random rnd)
        {
            foreach (var k in kitPicks)
            {
                if (SectModel(k) != "trialRing") continue;
                float z = SectFloor["trialRing"]; var n = FwdOf(k.yaw); var side = new Vector2(n.y, -n.x); var off = new[] { OnFloor(k, 0, 8f, z), OnFloor(k, 0, k.v.d * 0.5f + 2.2f, 0) };
                AddPerson("drillMale", Crowd.Act.Spar, rnd, YawOfDir(side), 8f, 18f, false, OnFloor(k, -0.95f, 0, z)); leaving[folk.Count - 1] = off;
                AddPerson("drillFemale", Crowd.Act.Spar, rnd, YawOfDir(-side), 8f, 18f, false, OnFloor(k, 0.95f, 0, z)); leaving[folk.Count - 1] = off;
                Pair();
                AddPerson("sectElder", Crowd.Act.Wait, rnd, YawOfDir(n), 8f, 18f, false, OnFloor(k, 0, -4.6f, z)); leaving[folk.Count - 1] = new[] { OnFloor(k, 3.4f, 0, z), off[0], off[1] };
                for (int i = 0; i < 14; i++)
                {
                    float a = i * Mathf.PI * 2f / 14f + 0.22f; var p3 = OnFloor(k, Mathf.Cos(a) * 11.6f, Mathf.Sin(a) * 11.6f, 0); var p = new Vector2(p3.x, p3.z);
                    if (i % 7 == 5 || Mathf.Abs(Mathf.Cos(a) * 11.6f) < 3f || !SectFree(p, 0.35f, k.at.y, false)) continue;
                    float came = Rand(rnd, 8f, 11f); AddPerson(Disciple(rnd), Crowd.Act.Wait, rnd, YawOfDir(k.f.c - p), came, Mathf.Min(17.8f, came + Rand(rnd, 4f, 8f)), false, p3);
                }
            }
        }

        /// <summary>A class at its forms: ranks facing their teacher, all on one count.</summary>
        static void Class(string place, int wide, int deep, float from, float until, Vector2 up, System.Random rnd)
        {
            Vector2 c; float level, r; if (!SectPlace(sectData, place, out c, out level, out r)) return;
            const float gap = 2.3f; var west = new Vector2(-up.y, up.x);
            for (float far = 0; far < 60f; far += 2f)
                for (int k = 0, n = far < 1f ? 1 : Mathf.CeilToInt(far * 1.6f); k < n; k++)
                {
                    float a = k * Mathf.PI * 2f / n; var mid = c + new Vector2(Mathf.Cos(a), Mathf.Sin(a)) * far;
                    foreach (var look in new[] { -up, west, -west, up })
                    {
                        var across = new Vector2(-look.y, look.x); var spots = new List<Vector2>(); bool ok = true;
                        for (int i = 0; i < wide && ok; i++) for (int j = 0; j < deep && ok; j++)
                            {
                                var p = U(mid + across * ((i - (wide - 1) * 0.5f) * gap) - look * (j * gap)); spots.Add(p); ok = SectFree(p, 1f, level);
                            }
                        var teacher = U(mid + look * 3.4f); if (!ok || !SectFree(teacher, 0.6f, level)) continue;
                        int first = folk.Count; float yaw = YawOfDir(U(look));
                        foreach (var p in spots)
                        {
                            AddPerson(Disciple(rnd, "drill"), Crowd.Act.Drill, rnd, yaw, from, until, false, OnGround(p));
                            var one = folk[folk.Count - 1]; one.with = first; folk[folk.Count - 1] = one;
                        }
                        AddPerson("sectElder", Crowd.Act.Wait, rnd, YawOfDir(-U(look)), from - 0.3f, until + 0.2f, false, OnGround(teacher));
                        return;
                    }
                }
            report.Add("    the sect: no level ground for a class at " + place);
        }

        static void Meditating(System.Random rnd)
        {
            foreach (var k in kitPicks)
            {
                string m = SectModel(k); if (m == null) continue; var n = FwdOf(k.yaw);
                if (m == "swordStone")
                    for (int i = 0; i < 9; i++)
                    {
                        float a = (i + 0.5f) * Mathf.PI * 2f / 9f; var p3 = OnFloor(k, Mathf.Cos(a) * 8.6f, Mathf.Sin(a) * 8.6f, 0); var p = new Vector2(p3.x, p3.z);
                        if (!SectFree(p, 0.45f, k.at.y) || ByPerson(p, 3.2f)) continue; // clear of the class's blades
                        AddPerson(i == 3 ? "sectElder" : Disciple(rnd), Crowd.Act.Meditate, rnd, YawOfDir(k.f.c - p), i % 3 == 0 ? 0f : i % 3 == 1 ? 5f : 10f, i % 3 == 0 ? 0f : i % 3 == 1 ? 15f : 22f, false, p3);
                    }
                else if (m.Contains("Pavilion") && rnd.NextDouble() < 0.6)
                {
                    float came = rnd.NextDouble() < 0.5 ? Rand(rnd, 4.5f, 7f) : Rand(rnd, 10f, 15f);
                    AddPerson(m == "summitPavilion" && rnd.NextDouble() < 0.6 ? "sectElder" : Disciple(rnd), Crowd.Act.Meditate, rnd, YawOfDir(-n) + Rand(rnd, -6, 6), came, came + Rand(rnd, 5f, 7f), false, OnFloor(k, 0, 1.65f, SectFloor[m])); // before the incense burner
                    leaving[folk.Count - 1] = new[] { OnFloor(k, 0, k.v.d * 0.5f * k.sz - 0.1f, SectFloor[m]), OnFloor(k, 0, k.v.d * 0.5f * k.sz + 1.5f, 0) };
                }
            }
            // At the peaks' edges, looking out over the drop.
            foreach (var pj in sectData["peaks"].Items)
            {
                string id = pj["id"].AsString(); if (id == "abandoned") continue;
                var c = EN(pj["at"]); float level = Num(pj, "terrace", 150), reach = Num(pj, "radius", 40) + 14f; int got = 0;
                for (int t = 0; t < 600 && got < 2; t++)
                {
                    float a = Rand(rnd, 0, Mathf.PI * 2f); var d = new Vector2(Mathf.Cos(a), Mathf.Sin(a));
                    for (float s = reach; s > 8f; s -= 1f)
                    {
                        var p = U(c + d * s); if (Mathf.Abs(Hat(p.x, p.y) - level) > 0.8f) continue;
                        var over = U(c + d * (s + 9f)); // the drop begins within a few steps
                        if (Hat(over.x, over.y) > level - 9f) break;
                        p = U(c + d * (s - 1.6f)); if (!SectFree(p, 1.2f, level) || ByPerson(p, 9f)) break;
                        // And a way back in off the rim: a ledge outside the terrace's rail or hedge is a seat nobody could go home from.
                        bool shut = false;
                        for (float back = 0.5f; back <= 10f && !shut; back += 0.5f) { var q = U(c + d * (s - 1.6f - back)); shut = Mathf.Abs(Hat(q.x, q.y) - level) > 0.8f || Rise(q, 0.5f) >= 0.7f || Blocked(q, 0.35f) || ByPlant(q, 0.25f) || ByRail(q, 0f); }
                        if (shut) break;
                        AddPerson(Disciple(rnd), Crowd.Act.Meditate, rnd, YawOfDir(U(d)), got == 0 ? 4.5f : 14f, got == 0 ? 13f : 21.5f, false, OnGround(p)); got++; break;
                    }
                }
            }
        }

        static void SectTalkers(System.Random rnd)
        {
            foreach (var w in sectWays)
            {
                float hw = w.width * 0.5f, along = Rand(rnd, 5f, 10f);
                for (int i = 0; i + 1 < w.pts.Count; i++)
                {
                    Vector2 a = w.pts[i], b = w.pts[i + 1]; float len = Vector2.Distance(a, b); var dir = (b - a) / Mathf.Max(1e-4f, len); var left = new Vector2(-dir.y, dir.x);
                    for (; along < len; along += Rand(rnd, 9f, 17f))
                    {
                        float s = rnd.Next(2) == 0 ? 1f : -1f; var m = a + dir * along + left * s * (hw + 1.8f); Vector2 p = m + dir * 0.55f, q = m - dir * 0.55f; float level = Hat(m.x, m.y);
                        if (!SectFree(p, 1.3f, level, false) || !SectFree(q, 1.3f, level, false) || ByProp(p, 0.7f) || ByProp(q, 0.7f) || ByPerson(m, 3f)) continue;
                        bool onWay = false; foreach (var o in sectWays) for (int j = 0; j + 1 < o.pts.Count && !onWay; j++) onWay = SegDist(m, o.pts[j], o.pts[j + 1]) < o.width * 0.5f + 0.5f;
                        if (onWay) continue;
                        float came = rnd.NextDouble() < 0.3 ? Rand(rnd, 15f, 17.5f) : Rand(rnd, 6.5f, 11f), gone = Mathf.Min(21.8f, came + Rand(rnd, 5f, 9f));
                        string one = rnd.NextDouble() < 0.14 ? "sectElder" : rnd.NextDouble() < 0.08 ? "scholar" : Disciple(rnd), two = Disciple(rnd);
                        AddPerson(one, Crowd.Act.Chat, rnd, YawOfDir(-dir) + Rand(rnd, -12, 12), came, gone, false, OnGround(p));
                        AddPerson(two, Crowd.Act.Chat, rnd, YawOfDir(dir) + Rand(rnd, -12, 12), came, gone, false, OnGround(q)); Pair();
                    }
                    along -= len;
                }
            }
        }

        // ------------------------------------------------------------------ the walkers

        /// <summary>Along a way on the ground, a point every 2 m, `side` metres right of its middle.</summary>
        static void AlongWay(List<Vector3> to, List<Vector2> pts, float side)
        {
            for (int i = 0; i + 1 < pts.Count; i++)
            {
                Vector2 a = pts[i], b = pts[i + 1]; float len = Vector2.Distance(a, b); if (len < 0.2f) continue; var d = (b - a) / len; var r = new Vector2(d.y, -d.x) * side; int n = Mathf.Max(1, Mathf.CeilToInt(len / 2f));
                for (int k = i == 0 ? 0 : 1; k <= n; k++) to.Add(OnGateFloor(OnGround(Vector2.Lerp(a, b, k / (float)n) + r, 0.04f)));
            }
        }

        /// <summary>Up on the stone floor of a bridge's gate, where that is under them.</summary>
        static Vector3 OnGateFloor(Vector3 v)
        {
            foreach (var k in kitPicks)
            {
                if (k.f.model == null || !k.f.model.StartsWith("kit:spanGate")) continue;
                var l = PickLocal(k, new Vector2(v.x, v.z));
                if (Mathf.Abs(l.x) < k.f.w * 0.5f + 0.15f && Mathf.Abs(l.y) < k.f.d * 0.5f + 0.15f) v.y = Mathf.Max(v.y, k.at.y + 0.07f);
            }
            return v;
        }

        /// <summary>A way without its first and last few metres (the foot of a stair is there).</summary>
        static List<Vector2> Within(List<Vector2> pts, float off)
        {
            var o = new List<Vector2>(pts); int n = o.Count; if (n < 2 || Vector2.Distance(o[0], o[1]) < off * 2f + 1f || Vector2.Distance(o[n - 1], o[n - 2]) < off * 2f + 1f) return o;
            Vector2 a = (pts[1] - pts[0]).normalized * off, b = (pts[n - 2] - pts[n - 1]).normalized * off; o[0] += a; o[n - 1] += b; return o;
        }

        /// <summary>Along one length of stair or bridge, from a to b, on its treads or its deck.</summary>
        static void AlongSpan(List<Vector3> to, SectSpan s, float side)
        {
            var flat = s.b - s.a; float span = flat.magnitude; var d = flat / span; var r = new Vector2(d.y, -d.x) * side;
            System.Action<float, float> add = (x, y) => { var p = s.a + d * x + r; to.Add(new Vector3(p.x, y, p.y)); };
            if (s.kind == "chain")
            {
                int n = Mathf.CeilToInt(span / 2f);
                for (int k = 0; k <= n; k++) { float x = Mathf.Clamp(span * k / n, 0.05f, span - 0.05f), t = x / span; var p = s.a + d * x + r; float y = Mathf.Lerp(s.ya, s.yb, t) + s.rise * 4f * t * (1 - t); add(x, DeckTop(s.name, p, y)); }
                return;
            }
            float tread = (span - s.steps / Flight * s.land) / s.steps, rise = (s.yb - s.ya) / s.steps, at = 0, h = s.ya;
            for (int k = 0; k < s.steps; k += Flight)
            {
                int n = Mathf.Min(Flight, s.steps - k);
                add(at, h + rise * 0.6f); add(at + (n - 0.6f) * tread, h + rise * n); // up the flight on the noses of its steps, then level across the landing
                at += n * tread; h += rise * n; if (n == Flight) { at += s.land; add(at - 0.25f, h); }
            }
        }

        static float DeckTop(string name, Vector2 p, float near)
        {
            float best = near;
            foreach (var b in beams)
            {
                if (b.bridge != name || Mathf.Min(b.size.x, b.size.z) < 0.3f) continue;
                var inv = Quaternion.Inverse(b.rot); var o = inv * (new Vector3(p.x, near + 3f, p.y) - b.c); float t;
                if (new Bounds(Vector3.zero, b.size).IntersectRay(new Ray(o, inv * Vector3.down), out t)) return near + 3f - t;
            }
            return best;
        }

        /// <summary>Some walkers on a round: out along these lines on one side and back on the other.</summary>
        static void SectRound(System.Action<List<Vector3>, float> line, float side, int groups, System.Random rnd, float stroll = 0.12f)
        {
            for (int g = 0; g < groups; g++)
            {
                int many = rnd.NextDouble() < 0.4 ? 2 : 1; float phase = (g + Rand(rnd, 0.1f, 0.9f)) / groups, came = Rand(rnd, 5f, 8.5f), gone = Rand(rnd, 18.5f, 22f); bool owl = rnd.NextDouble() < 0.1, slow = rnd.NextDouble() < stroll;
                for (int m = 0; m < many; m++)
                {
                    float s = Mathf.Max(0.3f, side - m * 0.8f); var there = new List<Vector3>(); var back = new List<Vector3>(); line(there, s); line(back, -s); back.Reverse(); there.AddRange(back);
                    AddPerson(slow && m == 0 ? "sectElder" : Disciple(rnd), slow ? Crowd.Act.Stroll : Crowd.Act.Walk, rnd, 0, owl ? 0 : came, owl ? 0 : gone, false, there.ToArray());
                    var p = folk[folk.Count - 1]; p.phase = phase; folk[folk.Count - 1] = p;
                }
            }
        }

        static void SectWalkers(System.Random rnd)
        {
            var climbs = sectSpans.FindAll(s => s.kind == "grand");
            // Each climb with the paved way below it and above it.
            for (int i = 0; i < climbs.Count && i + 1 < sectWays.Count; i++)
            {
                var s = climbs[i]; var below = sectWays[i]; var above = sectWays[i + 1];
                SectRound((to, side) => { AlongWay(to, below.pts, side); AlongSpan(to, s, side); AlongWay(to, above.pts, side); }, 1.9f, 3, rnd);
            }
            // Each bridge, from just inside one gate to just inside the other.
            var seen = new HashSet<string>();
            foreach (var s0 in sectSpans)
            {
                if (s0.kind == "grand" || s0.name.StartsWith("place")) continue; string name = s0.name.Substring(0, s0.name.LastIndexOf('_') + 1); if (!seen.Add(name)) continue;
                var all = sectSpans.FindAll(s => s.name.StartsWith(name)); var d = (all[all.Count - 1].b - all[0].a).normalized; var a = all[0].a; var b = all[all.Count - 1].b;
                SectRound((to, side) => { AlongWay(to, new List<Vector2> { a - d * 8.5f, a - d * 0.2f }, side); foreach (var s in all) AlongSpan(to, s, side); AlongWay(to, new List<Vector2> { b + d * 0.2f, b + d * 8.5f }, side); }, 0.6f, all.Count > 1 ? 2 : 1, rnd, 0.08f);
            }
            // The peaks' own paths, and the forecourt of the Supreme Hall.
            for (int i = climbs.Count + 1; i < sectWays.Count; i++)
            {
                var w = sectWays[i]; float len = 0; for (int k = 1; k < w.pts.Count; k++) len += Vector2.Distance(w.pts[k - 1], w.pts[k]);
                if (len < 14f) continue;
                var pts = w.width > 12f ? Within(w.pts, 4.5f) : w.pts;
                SectRound((to, side) => AlongWay(to, pts, side), Mathf.Min(w.width * 0.5f - 0.6f, 6f), w.width > 12f ? 3 : 1, rnd, w.width > 12f ? 0.7f : 0.15f);
            }
        }
    }
}
