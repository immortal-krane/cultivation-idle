// What of the new places is under the ground, and the days on which something is on (docs/world-plan/night/LIVING.md). A place whose cavern
// the kit has (`cavern_<place>`, art/blender/steamkit/undergrounds.py) gets one way down: the mouth that stands there, or else two cellar
// doors by its house, or by the nearest firm ground where it lies under water. Whoever and whatever is `inside` is School.Inside.cs's.
//
// A layout may say where the way down is: "down": { "at": [E, N], "facing": 90 } in the run, facing the way one comes out.
using System.Collections.Generic;
using System.Linq;
using AscendantDao.Crossplay;
using AscendantDao.Game;
using UnityEditor;
using UnityEngine;

namespace AscendantDao.EditorTools
{
    public static partial class FoothillsBuilder
    {
        sealed class WayDown { public string place, title, when = ""; public Vector3 at; public float yaw, z, step; public bool hatch, stone, second, level; /* on a floor, not on the ground */ }
        static readonly List<WayDown> downs = new List<WayDown>(); static readonly Dictionary<string, string> spotOf = new Dictionary<string, string>(); static LandPlan spotsOf;

        /// <summary>A mouth that nobody has built has one of the kit's own in its stead.</summary>
        static readonly Dictionary<string, string> Instead = new Dictionary<string, string> { { "caveMouth", "caveDen" }, { "tunnelMouth", "mineMouth" }, { "barrowMound", "caveHermit" } };
        static string InsteadOf(string model) { string other; return !ready.ContainsKey(model) && Instead.TryGetValue(model, out other) && ready.ContainsKey(other) ? other : model; }

        static string Short(string place) { return place.Substring(place.IndexOf(':') + 1); }
        static bool HasCavern(string place) { return place != null && caverns.Contains("cavern_" + Short(place)); }

        /// <summary>The new place a building belongs to, or null.</summary>
        static string SpotAt(Foot f)
        {
            if (!HasSpots || f == null) return null;
            if (spotsOf != land)
            {
                spotsOf = land; spotOf.Clear();
                foreach (var p in land.plan[Joined].Items) { var e = p["entries"]; if (p["run"] != null && e != null && e["places"] != null) foreach (var j in e["places"].Items) if (j["id"] != null) spotOf[j["id"].AsString()] = p["run"]["spot"].AsString(); }
            }
            var here = places.Find(o => o.foot == f); string of; return here != null && spotOf.TryGetValue(here.id, out of) ? of : null;
        }

        /// <summary>What a day brings (`events`) is put with the rest of the place: whether it is there is the engine's to say. What the place has by that name already stays as it is.</summary>
        static void Days(JsonValue run)
        {
            var all = run["events"]; if (all == null || !all.IsObject) return;
            foreach (string day in all.Keys)
            {
                var d = all[day]; Crowded(run, d);
                foreach (string what in new[] { "people", "changed" }) if (d[what] != null)
                    {
                        if (run[what] == null) run[what] = JsonValue.NewArray(); foreach (var j in d[what].Items) if (!run[what].Items.Exists(o => o["id"] != null && o["id"].AsString() == j["id"].AsString())) run[what].Items.Add(j);
                    }
                foreach (string what in new[] { "things", "marks" }) if (d[what] != null) { if (run[what] == null) run[what] = JsonValue.NewObject(); foreach (string k in d[what].Keys) if (run[what][k] == null) run[what][k] = d[what][k]; }
            }
            run.Remove("events");
        }

        /// <summary>People come to look on such a day: a ring of them round its first thing (`gather`, Scripts/Game/School.Beasts.cs), at the hours its own people keep. Not where that is in a cavern, nor where the plan has said who gathers.</summary>
        static void Crowded(JsonValue run, JsonValue d)
        {
            var first = d["changed"] != null ? d["changed"].Items.FirstOrDefault() : null; if (first == null || first["at"] == null || first["id"] == null) return;
            if (run["gather"] == null) run["gather"] = JsonValue.NewArray(); string after = first["id"].AsString(); if (run["gather"].Items.Exists(o => o["after"] != null && o["after"].AsString() == after)) return;
            var g = JsonValue.NewObject(); g["after"] = first["id"]; g["at"] = first["at"]; if (first["up"] != null) g["up"] = first["up"];
            var turn = d["people"] == null ? null : d["people"].Items.Where(p => p["day"] != null && p["day"].IsArray).SelectMany(p => p["day"].Items).FirstOrDefault(t => t["hours"] != null); if (turn != null) g["hours"] = turn["hours"]; run["gather"].Items.Add(g);
        }

        /// <summary>Its nameless people who are inside belong to the cavern's own spots, not to the land's crowd.</summary>
        static void CrowdInside(JsonValue run)
        {
            if (run["crowd"] == null) return; int n = 0; var gone = run["crowd"].Items.Where(j => j["inside"] != null).ToList(); if (gone.Count == 0) return; if (run["people"] == null) run["people"] = JsonValue.NewArray();
            foreach (var j in gone) { run["crowd"].Items.Remove(j); n++; if (j["spot"] == null) j["spot"] = JsonValue.Of("crowd" + n); j.Remove("id"); run["people"].Items.Add(j); }
        }

        static void FindDowns()
        {
            downs.Clear(); foreach (var p in land.plan[Joined].Items)
            {
                var run = p["run"]; if (run == null) continue; string id = run["spot"].AsString(); if (!HasCavern(id)) { if (run.Stringify().Contains("\"inside\":\"")) report.Add("  " + id + ": somebody or something is INSIDE, and there is no cavern_" + Short(id) + " (run art/blender/steamkit/build.py)"); continue; }
                var stand = kitPicks.Where(k => k.v != null && SpotAt(k.f) == id).ToList(); if (stand.Exists(k => Leads(k.v.name)) || DoorAdrift(id)) continue; // Cavern() opens it, or Hatchway()
                var w = new WayDown { place = id, title = p["name"] != null ? p["name"].AsString() : Short(id), hatch = true, z = 0.9f, step = 3f }; var c = U(EN(p["at"]));
                var said = run["down"]; var stump = run["changed"] != null ? run["changed"].Items.Find(j => j["model"] != null && j["model"].AsString() == "towerStumpOpen" && j["at"] != null) : null; var mouth = stand.Find(k => k.v.name == "tombMouth" || k.v.name == "iceDen");
                if (said != null && said["at"] != null) { w.at = OnGround(U(EN(said["at"]))); w.yaw = Num(said, "facing", 0f) + 180f; }
                else if (mouth != null) { bool tomb = mouth.v.name == "tombMouth"; w.hatch = false; w.at = mouth.at; w.yaw = mouth.yaw; w.z = (tomb ? -0.2f : -2.2f) * mouth.sz; w.step = (tomb ? 3.4f : 2.2f) * mouth.sz; }
                else if (stump != null) { w.hatch = false; w.when = stump["id"].AsString(); w.at = OnGround(U(EN(stump["at"]))); w.yaw = Num(stump, "facing", 0f) + 180f; w.z = 1.9f; w.step = 3.7f; }
                else if (InTower(stand, w)) { }
                else if (!BySide(stand, w) && !Firm(c, w)) { report.Add("  " + id + ": NO WAY DOWN to its cavern: no firm ground within " + FirmFar.ToString("0") + " m"); continue; }
                downs.Add(w); Second(run, w); report.Add("  the way down to " + id + ": " + (w.when.Length > 0 ? "at " + w.when : w.hatch ? (w.stone ? "a stone stair" : "cellar doors") : "in at " + mouth.v.name) + ", " + (-w.at.x).ToString("0") + " E, " + (-w.at.z).ToString("0") + " N, " + Vector2.Distance(new Vector2(w.at.x, w.at.z), c).ToString("0") + " m from its middle");
            }
        }

        /// <summary>The layout's better way in (`downBest`), as well as the first: a window in a roof out on a lake. It has the height of the roof there, which says of itself where one ties up; else the layout's.</summary>
        static void Second(JsonValue run, WayDown first)
        {
            var j = run["downBest"]; if (j == null || j["at"] == null) return; var c = U(EN(j["at"])); float skip, best = 6f; var at = OnFloor(c, Num(j, "up", 0f));
            foreach (var p in kitPicks) { var q = p.v != null ? PointOf(p.v, "moor") : null; float d = Vector2.Distance(p.f.c, c); if (q != null && d < best) { best = d; at.y = PointAt(p, q, out skip, true).y; } }
            downs.Add(new WayDown { place = first.place, title = first.title, at = at, yaw = Num(j, "facing", 0f) + 180f, z = 0f, step = 1.7f, hatch = true, stone = true, second = true }); report.Add("  and another way into " + first.place + " at " + (-c.x).ToString("0") + " E, " + (-c.y).ToString("0") + " N, " + at.y.ToString("0.0") + " m up");
        }

        /// <summary>In a burnt-out tower one walks in at its door, and the stair down is at the back of it, on its floor (redland.py, salt_tower: the floor 1.62 m up, 6 m from wall to wall).</summary>
        static bool InTower(List<KitPick> stand, WayDown w)
        {
            var p = stand.Find(k => k.v.name == "saltTower"); if (p == null) return false;
            w.at = p.at + Quaternion.Euler(0, p.yaw, 0) * new Vector3((p.mirror ? -0.9f : 0.9f) * p.sx, 1.62f * HeightOf(p), -2.45f * p.sz); w.yaw = p.yaw; w.stone = w.level = true; w.step = 2.7f; return true;
        }

        /// <summary>Beside a house: at a side wall or behind it, never before its door. The well, where that is all there is.</summary>
        static bool BySide(List<KitPick> stand, WayDown w)
        {
            foreach (var p in stand.OrderBy(k => k.v.kit == "land" ? 1 : 0))
            {
                var front = FrontOf(p.f); var side = new Vector2(-front.y, front.x);
                foreach (var way in new[] { side, -side, -front })
                {
                    float half = way == -front ? p.f.d * 0.5f : p.f.w * 0.5f; var q = p.f.c + way * (half + 0.75f); if (!Clear(q + way * 1.6f, 1.6f, p.f)) continue;
                    w.at = OnGround(q); w.yaw = Mathf.Atan2(way.x, way.y) * Mathf.Rad2Deg; w.stone = p.v.kit == "land"; return true;
                }
            }
            return false;
        }

        const float FirmFar = 900f;
        /// <summary>The firm ground nearest to a place, looking away from it: where it lies under water one goes down from the bank.</summary>
        static bool Firm(Vector2 c, WayDown w)
        {
            for (float r = 0f; r < FirmFar; r += r < 60f ? 3f : 8f)
                for (int i = 0; i < 48; i++)
                {
                    var way = FwdOf(i * 7.5f); var q = c + way * r; if (q.x < X0 + 12 || q.y < Z0 + 12 || q.x > X0 + FW - 12 || q.y > Z0 + FH - 12 || used[Cell(q.x, q.y)] != 0 || !Clear(q, 2.2f, null) || !Clear(q + way * 2.6f, 1.2f, null)) continue;
                    w.at = OnGround(q); w.yaw = Mathf.Atan2(way.x, way.y) * Mathf.Rad2Deg; w.stone = true; return true;
                }
            return false;
        }

        /// <summary>Dry, nearly level, no road, and nothing stands there.</summary>
        static bool Clear(Vector2 q, float r, Foot but)
        {
            float y = Hat(q.x, q.y);
            for (int i = 0; i < 9; i++) { var s = i == 8 ? q : q + FwdOf(i * 45f) * r; int k = Cell(s.x, s.y); if (!float.IsNaN(waterAt[k]) || roadAt[k] > 0.25f || Mathf.Abs(Hat(s.x, s.y) - y) > 0.6f) return false; }
            foreach (var f in feet) { if (f == but || (f.c - q).sqrMagnitude > 3600f) continue; var d = q - f.c; if (Mathf.Abs(Vector2.Dot(d, Az(f.yaw))) < f.w * 0.5f + r && Mathf.Abs(Vector2.Dot(d, Ax(f.yaw))) < f.d * 0.5f + r) return false; }
            return true;
        }

        static void DownTile(System.Func<Vector3, bool> inside)
        {
            BackWays(inside); // LandBackways.cs
            foreach (var w in downs)
            {
                if (!inside(w.at)) continue; var go = new GameObject("Way down " + w.place); go.transform.SetPositionAndRotation(w.at, Quaternion.Euler(0, w.yaw, 0)); var u = go.AddComponent<Underground>(); var foot = go.transform.TransformPoint(new Vector3(0, 0, w.step));
                u.room = "Rooms/cavern_" + Short(w.place); u.place = w.place; u.title = w.title; u.when = w.when; u.second = w.second; u.hatch = w.hatch; u.stone = w.stone; u.seed = Mathf.Abs(Mathf.RoundToInt(w.at.x * 13f + w.at.z * 7f));
                u.entry = new Bounds(new Vector3(0, 1.5f, w.z), new Vector3(w.hatch ? 2f : 3.2f, 3f, 1.3f)); u.outside = new Vector3(0, w.second || w.level ? 0.1f : Hat(foot.x, foot.z) - w.at.y + 0.1f, w.step); u.below = new Vector3(0, lo - w.at.y - 30f, w.z); Below(u);
            }
        }

        /// <summary>The things in an inside that come and go: at the spot of their own name in it.</summary>
        static void Below(Underground u)
        {
            FindParts(); var run = SpotRuns().FirstOrDefault(r => r["spot"].AsString() == u.place); var room = AssetDatabase.LoadAssetAtPath<GameObject>(RoomDir + u.room.Substring(6) + ".prefab"); if (run == null || run["changed"] == null && run["motions"] == null || room == null) return; var plan = room.GetComponent<RoomPlan>();
            foreach (var j in (run["changed"] != null ? run["changed"].Items : new List<JsonValue>()).Concat(Motioned(run)))
            {
                if (j["inside"] == null) continue; string id = j["id"].AsString(); var v = AnyPiece(j); int k = plan.Named(j["piece"] != null ? j["piece"].AsString() : id); bool beside = false; if (k < 0 && j["by"] != null) { string by = j["by"].AsString(); k = plan.Named(RoomSide.Root(by, n => StandsBy(run, n), n => plan.Named(n) >= 0)); beside = k >= 0 && !(OnWall.Contains(j["model"] != null ? j["model"].AsString() : "") && plan.Named(by) == k); } if (k < 0) k = plan.Any(id); if (v == null || k < 0) { unplaced.Add(u.place + " " + id); continue; }
                var q = plan.places[k]; var root = new GameObject("Changed " + u.place + " " + id); root.transform.SetParent(u.transform, false); root.transform.localPosition = u.below + q.at; root.transform.localRotation = Quaternion.LookRotation(q.facing);
                if (beside) SetBeside(root.transform, u, room, plan, q, v, id);
                Come(root, v, root.transform.eulerAngles.y, u.place, id);
            }
        }

        /// <summary>What hangs on the wall or closes the way it is named for goes there itself, and not beside it.</summary>
        static readonly HashSet<string> OnWall = new HashSet<string> { "tombDoorAjar", "levelSluiceGate", "coolWallPlug", "clayHands", "markBand", "lampNicheLit" };

        /// <summary>By whom or what somebody or something of a place's plan stands, or null.</summary>
        static string StandsBy(JsonValue run, string name)
        {
            foreach (string what in run.Keys) if (run[what] != null && run[what].IsArray) foreach (var j in run[what].Items) if (j.IsObject && j["by"] != null && (j["id"] != null && j["id"].AsString() == name || j["id"] == null && j["name"] != null && j["name"].AsString() == name)) return j["by"].AsString(); return null;
        }

        /// <summary>1.2 m from the one it belongs to, on the floor, its back to the nearest wall (Core/RoomSide.cs).</summary>
        static void SetBeside(Transform it, Underground u, GameObject room, RoomPlan plan, RoomPlan.Place q, KitStreet.Variant v, string id)
        {
            var tris = new List<float>(); System.Action<Vector3> put = p => { tris.Add(p.x); tris.Add(p.y); tris.Add(p.z); };
            foreach (var m in plan.solid.GetComponents<MeshCollider>()) if (m.sharedMesh != null) { var at = m.sharedMesh.vertices; foreach (int i in m.sharedMesh.triangles) put(at[i]); }
            foreach (var b in plan.solid.GetComponents<BoxCollider>())
            {
                Vector3 c = b.center, h = b.size * 0.5f; for (int axis = 0; axis < 3; axis++) for (int s = -1; s <= 1; s += 2)
                    { var n = Vector3.zero; n[axis] = s * h[axis]; Vector3 e = Vector3.zero, f = Vector3.zero; e[(axis + 1) % 3] = h[(axis + 1) % 3]; f[(axis + 2) % 3] = h[(axis + 2) % 3]; var o = c + n; put(o - e - f); put(o + e - f); put(o + e + f); put(o - e - f); put(o + e + f); put(o - e + f); }
            }
            var keep = new List<float>(); foreach (var p in plan.places) if (Mathf.Abs(p.at.y - q.at.y) < 2f) { keep.Add(p.at.x); keep.Add(p.at.z); }
            foreach (Transform o in u.transform) if (o != it && o.name.StartsWith("Changed ")) { keep.Add(o.localPosition.x - u.below.x); keep.Add(o.localPosition.z - u.below.z); }
            var got = RoomSide.Seek(tris, q.at.x, q.at.y, q.at.z, Mathf.Clamp(v.d * 0.5f, 0.05f, 1f), keep); if (!got.any) { report.Add("    " + u.place + " " + id + ": no room beside " + q.id + ", it stands on that spot"); return; }
            it.localPosition = u.below + new Vector3(got.x, got.y, got.z); it.localRotation = Quaternion.Euler(0, got.turn, 0);
        }

        /// <summary>The kit's piece for a thing that comes and goes: any, not only the small ones.</summary>
        static KitStreet.Variant AnyPiece(JsonValue j) { string model = j["model"] != null ? j["model"].AsString() : null; return model == null || kitVars == null ? null : kitVars.Find(v => v.name == model); }

        /// <summary>A piece of the kit that is there or not by what the player did.</summary>
        static GameObject Come(GameObject root, KitStreet.Variant v, float yaw, string place, string id)
        {
            var go = KitStreet.Place(root.transform, v, kitMat, root.transform.position, yaw, false); foreach (var t in go.GetComponentsInChildren<Transform>(true)) t.gameObject.isStatic = false;
            if (v.name == "kilnFire") { var l = new GameObject("Light").AddComponent<Light>(); l.transform.SetParent(go.transform, false); l.transform.localPosition = new Vector3(0f, 0.6f, 0f); l.type = LightType.Point; l.range = 7f; l.color = new Color(1f, 0.6f, 0.3f); l.shadows = LightShadows.None; }
            var it = root.AddComponent<Changed>(); it.place = place; it.id = id; it.dark = v.name == "towerStumpOpen"; return go;
        }

        // ------------------------------------------------------------ an open grave

        static bool IsPit(KitPick p) { return p.v != null && p.v.name == "openGrave"; }

        /// <summary>The ground has no holes, so it is dug out under an open grave, before it is cut into tiles. It has a point to a metre, so the rim is made good by a flat ring of trodden earth (Pit.cs).</summary>
        static void Pits()
        {
            if (!HasSpots) return;
            foreach (var p in kitPicks) if (IsPit(p)) for (int x = -3; x <= 3; x++) for (int z = -3; z <= 3; z++)
                        {
                            float gx = Mathf.Round(p.at.x) + x, gz = Mathf.Round(p.at.z) + z; var q = Quaternion.Euler(0, -p.yaw, 0) * new Vector3(gx - p.at.x, 0, gz - p.at.z); if (Mathf.Abs(q.x) < 0.72f && Mathf.Abs(q.z) < 1.3f) { int k = Cell(gx, gz); field[k] = Mathf.Min(field[k], p.at.y - 1.75f); }
                        }
        }

        static void PitTile(System.Func<Vector3, bool> inside)
        {
            foreach (var p in kitPicks)
            {
                if (!IsPit(p) || !inside(p.at)) continue; var go = new GameObject("Trodden earth"); go.transform.SetPositionAndRotation(p.at, Quaternion.Euler(0, p.yaw, 0)); go.AddComponent<Pit>();
                var way = new GameObject("Out of it").AddComponent<BoxCollider>(); way.transform.SetParent(go.transform, false); way.size = new Vector3(1f, 0.1f, 2.2f); way.transform.localRotation = Quaternion.Euler(43f, 0, 0); way.transform.localPosition = new Vector3(0, -0.8f, -0.32f); // the ladder's end is behind (-Z): one can walk up out of it
            }
        }
    }
}
