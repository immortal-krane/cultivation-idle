// A thing of a new place that lies at one of several moorings (docs/world-plan/improve/LAYOUT-FIXES.md, order 3): the plan's `changed` says where, with
// "moves": "<model>" and an `at` and a `facing` for each. The layout has the hull among what is afloat and its door among what is on posts, with `up`; both are
// taken out of there, and a whole one is put down at every mooring: hull, door, the cavern under it, and its rudder. Drift.cs shows one of them.
// The moorings are hundreds of metres apart and the ground comes in tiles, so one hull could not be carried from one to another.
using System.Collections.Generic;
using System.Linq;
using AscendantDao.Crossplay;
using AscendantDao.Game;
using UnityEngine;

namespace AscendantDao.EditorTools
{
    public static partial class FoothillsBuilder
    {
        const string Adrift = "spotsAdrift";

        /// <summary>While a land's places are joined: the hull and what stands on it, out of the lists of what stays where it is.</summary>
        static void SetAdrift(JsonValue p, JsonValue e, JsonValue plan)
        {
            var run = p["run"]; if (run == null || run["changed"] == null) return; var to = run["changed"].Items.Where(j => j["moves"] != null && j["at"] != null).ToList(); if (to.Count == 0) return;
            string model = to[0]["moves"].AsString(); var upon = new List<JsonValue>(); if (e["posts"] != null) e["posts"].Items.RemoveAll(j => { if (j["up"] == null || j["id"] != null) return false; upon.Add(j); return true; }); // without its hull a door over the water stands on nothing
            var hull = e["afloat"] != null ? e["afloat"].Items.Find(j => j["model"] != null && j["model"].AsString() == model) : null; if (hull == null) return; e["afloat"].Items.Remove(hull);
            var o = JsonValue.NewObject(); o["spot"] = run["spot"]; o["name"] = p["name"]; o["hull"] = hull; o["upon"] = JsonValue.NewArray(); o["upon"].Items.AddRange(upon); o["to"] = JsonValue.NewArray(); o["to"].Items.AddRange(to); var on = JsonValue.NewArray(); o["carried"] = on;
            foreach (var what in new[] { "marks", "things" }) if (run[what] != null && run[what].IsObject) foreach (string k in run[what].Keys) if (IsOn(run[what][k], model)) on.Items.Add(JsonValue.Of(k));
            if (run["people"] != null) foreach (var j in run["people"].Items) if (j["id"] != null && IsOn(j, model)) on.Items.Add(j["id"]);
            if (plan[Adrift] == null) plan[Adrift] = JsonValue.NewArray(); plan[Adrift].Items.Add(o);
        }
        static bool IsOn(JsonValue j, string model) { return j["on"] != null && j["on"].AsString() == model; }

        /// <summary>A place whose way in lies on such a hull needs no other.</summary>
        static bool DoorAdrift(string spot) { var all = land.plan[Adrift]; return all != null && all.Items.Exists(o => o["spot"].AsString() == spot && o["upon"].Items.Exists(j => j["model"].AsString() == "tombMouth")); }

        /// <summary>No reed and no lotus where it lies or may come to lie.</summary>
        static void KeepMoorings()
        {
            var all = land.plan[Adrift]; if (all == null) return;
            foreach (var o in all.Items) { Vector3 s; if (!ready.TryGetValue(o["hull"]["model"].AsString(), out s)) s = new Vector3(62f, 62f, 8f); var lies = new List<JsonValue> { o["hull"] }; lies.AddRange(o["to"].Items); foreach (var j in lies) { var at = j["at"].Items; float e = (float)at[0].Number, n = (float)at[1].Number, r = Mathf.Max(s.x, s.y) * 0.5f + 1f; Corners(e - r, n - r, e + r, n + r, (k, ee, nn) => { if (used[k] == 0 && (ee - e) * (ee - e) + (nn - n) * (nn - n) < r * r) used[k] = 1; }); } }
        }

        static float WaterLevel(Vector2 c) { float level = waterAt[Cell(c.x, c.y)]; return float.IsNaN(level) ? SeaLevel : level; }

        static void DriftTile(int a, int b)
        {
            var all = land.plan[Adrift]; if (all == null || kitVars == null) return;
            foreach (var o in all.Items)
            {
                string spot = o["spot"].AsString(); var hull = o["hull"]; var v = AnyPiece(hull); if (v == null) { Unmade(hull["model"].AsString()); continue; }
                var lies = new List<JsonValue> { hull }; lies.AddRange(o["to"].Items); var c = lies.ConvertAll(j => U(EN(j["at"]))); var at = c.ConvertAll(q => new Vector3(q.x, WaterLevel(q), q.y)); var yaw = lies.ConvertAll(j => Num(j, "facing", 0f) + 180f);
                for (int i = 0; i < lies.Count; i++)
                {
                    if (!InTile(c[i], a, b)) continue; if (!WaterHere(c[i].x, c[i].y)) report.Add("  " + spot + ": its mooring " + i + " is ON DRY GROUND, " + (-c[i].x).ToString("0") + " E, " + (-c[i].y).ToString("0") + " N");
                    var root = new GameObject("Adrift " + spot + " " + i); root.transform.SetPositionAndRotation(at[i], Quaternion.Euler(0, yaw[i], 0)); KitStreet.Place(root.transform, v, kitMat, at[i], yaw[i], false);
                    foreach (var j in o["upon"].Items)
                    {
                        var piece = AnyPiece(j); if (piece == null) { Unmade(j["model"].AsString()); continue; } var q = U(EN(j["at"])); float x = q.x, z = q.y; Moorings.Shift(at[0].x, at[0].z, yaw[0], at[i].x, at[i].z, yaw[i], ref x, ref z); var stands = new Vector3(x, at[i].y + Num(j, "up", 0f), z); float turn = Num(j, "facing", 0f) + 180f + yaw[i] - yaw[0];
                        KitStreet.Place(root.transform, piece, kitMat, stands, turn, false); if (piece.name == "tombMouth" && HasCavern(spot)) Hatchway(root.transform, spot, o["name"] != null ? o["name"].AsString() : Short(spot), stands, turn);
                    }
                    Rudder(root.transform, v, at[i], yaw[i]); foreach (var t in root.GetComponentsInChildren<Transform>(true)) t.gameObject.isStatic = false;
                    var d = root.AddComponent<Drift>(); d.place = spot; d.which = i; d.when = o["to"].Items.ConvertAll(j => j["id"].AsString()).ToArray(); d.at = at.ToArray(); d.yaw = yaw.ToArray(); d.deep = c.ConvertAll(q => WaterLevel(q) - Hat(q.x, q.y)).ToArray(); d.size = new Vector2(v.w, v.d); d.carried = o["carried"].Items.ConvertAll(j => j.AsString()).ToArray();
                }
            }
        }

        /// <summary>In at the tomb's mouth on the hull, and out again on the deck before it (the same measures as FindDowns has for one on the ground).</summary>
        static void Hatchway(Transform on, string spot, string title, Vector3 at, float yaw)
        {
            var go = new GameObject("Way down " + spot); go.transform.SetParent(on, false); go.transform.SetPositionAndRotation(at, Quaternion.Euler(0, yaw, 0)); var u = go.AddComponent<Underground>();
            u.room = "Rooms/cavern_" + Short(spot); u.place = spot; u.title = title; u.seed = Mathf.Abs(Mathf.RoundToInt(at.x * 13f + at.z * 7f)); u.entry = new Bounds(new Vector3(0, 1.5f, -0.2f), new Vector3(3.2f, 3f, 1.3f)); u.outside = new Vector3(0, 0.1f, 3.4f); u.below = new Vector3(0, lo - at.y - 30f, -0.2f); Below(u);
        }

        static void Rudder(Transform on, KitStreet.Variant hull, Vector3 at, float yaw)
        {
            var q = PointOf(hull, "rudder"); var v = kitVars.Find(k => k.name == "barrowRudder"); if (q == null) return; if (v == null) { Unmade("barrowRudder"); return; } var turn = Quaternion.Euler(0, yaw, 0); float f = q.face * Mathf.Deg2Rad; var way = turn * new Vector3(-Mathf.Sin(f), 0, Mathf.Cos(f)); float to = Mathf.Atan2(way.x, way.z) * Mathf.Rad2Deg; var stands = at + turn * ToUnity(q.x, q.y, q.z);
            var root = new GameObject("Moving barrowRudder"); root.transform.SetParent(on, false); root.transform.SetPositionAndRotation(stands, Quaternion.Euler(0, to, 0)); Loose(KitStreet.Place(root.transform, v, kitMat, stands, to, false)); var m = root.AddComponent<Moving>(); m.how = Moving.How.Swings; m.axis = Vector3.up; m.much = 4f; m.seconds = 13f;
        }
    }
}
