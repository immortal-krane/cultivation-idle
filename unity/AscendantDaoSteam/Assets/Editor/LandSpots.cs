// The new places of a land (src/steam/spots), switched on one by one: a region's plan names them in "spots", by their id
// ("heronwatch"), and each is then joined into the plan from shared/world/spots/<region>.json, which scripts/spots-layout.py
// writes. Its ground, lane, houses, posts and boardwalks go behind the land's own and are built by the same code. Its nameless
// people join the crowd last, by dice of their own. Its people, things and marks are kept on the Land for School.cs, and what
// is there or gone by what the player did is put down with a Changed. A plan that names none builds as it always did.
//
//   "spots"     ["heronwatch", ...]
//   "landings"  [{ id, name, at, facing }]: more places where a boat of one's own can lie, besides the plan's "ferries"
//
// More of this is in docs/world-plan/night/UNITY.md.
using System.Collections.Generic;
using System.IO;
using System.Linq;
using AscendantDao.Crossplay;
using AscendantDao.Game;
using UnityEditor;
using UnityEngine;

namespace AscendantDao.EditorTools
{
    public static partial class FoothillsBuilder
    {
        const string SpotFiles = "../../shared/world/spots/", Joined = "spotsJoined", Notes = "spotsSaid";

        /// <summary>The land being built has new places switched on.</summary>
        static bool HasSpots { get { return land.plan[Joined] != null; } }

        /// <summary>Joins the places a plan has switched on into it. The plan is only changed in memory.</summary>
        static void JoinSpots(string id, JsonValue plan)
        {
            var asked = plan["spots"]; if (asked == null || !asked.IsArray || asked.Items.Count == 0) return;
            var said = JsonValue.NewArray(); var joined = JsonValue.NewArray(); plan[Notes] = said; string path = SpotFiles + id + ".json";
            if (!File.Exists(path)) { said.Items.Add(JsonValue.Of("no " + path + " (scripts/spots-layout.py " + id + ")")); return; }
            var all = JsonValue.Parse(File.ReadAllText(path))["places"]; var seen = new HashSet<string>(); if (plan["places"] != null) foreach (var j in plan["places"].Items) if (j["id"] != null) seen.Add(j["id"].AsString());
            foreach (var a in asked.Items)
            {
                string key = a.AsString(); if (key == null) continue; key = key.Substring(key.IndexOf(':') + 1); var p = all[key];
                if (p == null) { said.Items.Add(JsonValue.Of(key + ": NOT LAID OUT")); continue; }
                if (p["status"] != null && p["status"].AsString() == "impossible") { said.Items.Add(JsonValue.Of(key + ": left out, its layout does not work")); continue; }
                var e = p["entries"]; if (e != null)
                {
                    var twice = e["places"] == null ? null : e["places"].Items.Find(j => seen.Contains(j["id"].AsString())); if (twice != null) { said.Items.Add(JsonValue.Of(key + ": left out, the land has a place called " + twice["id"].AsString())); continue; }
                    if (e["places"] != null) foreach (var j in e["places"].Items) seen.Add(j["id"].AsString());
                    foreach (var what in new[] { "sites", "mounds", "places", "posts", "afloat", "walks" }) if (e[what] != null) { if (plan[what] == null) plan[what] = JsonValue.NewArray(); plan[what].Items.AddRange(e[what].Items); }
                    if (e["roads"] != null) foreach (var r in e["roads"].Items) { var kinds = plan["roads"]["kinds"]; if (kinds[r["kind"].AsString()] == null) said.Items.Add(JsonValue.Of(key + ": no road of kind " + r["kind"].AsString() + " here")); else plan["roads"]["list"].Items.Add(r); }
                    if (e["waiting"] != null) foreach (var j in e["waiting"].Items) said.Items.Add(JsonValue.Of(key + ": NO MODEL YET for " + j["model"].AsString()));
                }
                joined.Items.Add(p);
            }
            if (joined.Items.Count > 0) plan[Joined] = joined;
        }

        static IEnumerable<JsonValue> SpotRuns() { if (HasSpots) foreach (var p in land.plan[Joined].Items) if (p["run"] != null) yield return p["run"]; }

        /// <summary>The Foothills' lone places are built by hand (Places), so the houses of new places there are put down after them. Everywhere else they are in the plan's own list.</summary>
        static void SpotsAfterPlaces()
        {
            if (!HasSpots) return; OnPosts(); Boardwalks();
            if (land.plan["places"] != null) foreach (var j in land.plan["places"].Items) if (j["exact"] != null) Exactly(j);
        }

        /// <summary>What the game reads of them while it runs.</summary>
        static void SpotsOn(Land me)
        {
            var list = new List<Land.Spot>();
            foreach (var run in SpotRuns())
            {
                float wide; var kept = run.DeepCopy(); kept.Remove("crowd"); var at = School.Middle(kept, out wide); if (at == Vector3.zero) { report.Add("  " + run["spot"].AsString() + ": NOBODY AND NOTHING in it"); continue; }
                list.Add(new Land.Spot { id = run["spot"].AsString(), at = at, wide = wide, nears = Mathf.Max(200f, wide + 130f), run = kept.Stringify() });
            }
            me.spots = list.ToArray(); me.landings = Landings(); if (land.plan[Notes] != null) foreach (var n in land.plan[Notes].Items) report.Add("  new places: " + n.AsString());
            if (list.Count > 0) report.Add("New places switched on: " + string.Join(", ", list.Select(s => s.id.Substring(s.id.IndexOf(':') + 1)).ToArray()));
        }

        /// <summary>Where each landing of the plan's ferries came to stand (FerryTile).</summary>
        static readonly Dictionary<string, Vector3> landed = new Dictionary<string, Vector3>();

        static Land.Landing[] Landings()
        {
            var list = new List<Land.Landing>(); var ferries = land.plan["ferries"];
            if (ferries != null) foreach (var j in ferries.Items)
            {
                Vector3 at; string id = j["id"].AsString(), name = null; if (!landed.TryGetValue(id, out at)) continue;
                foreach (var o in ferries.Items) if (o["to"].AsString() == id) name = o["where"].AsString(); // what the boats that come here call it
                if (name == null) { Place best = null; foreach (var p in places) if (best == null || (p.c - new Vector2(at.x, at.z)).sqrMagnitude < (best.c - new Vector2(at.x, at.z)).sqrMagnitude) best = p; name = best != null ? "the landing by " + best.name : land.title; }
                list.Add(new Land.Landing { id = id, name = name, at = at, facing = Num(j, "facing", 0) + 180f });
            }
            if (land.plan["landings"] != null) foreach (var j in land.plan["landings"].Items) { var c = U(EN(j["at"])); list.Add(new Land.Landing { id = j["id"].AsString(), name = j["name"].AsString(), at = OnGround(c, 0.05f), facing = Num(j, "facing", 0) + 180f }); }
            foreach (var same in list.GroupBy(l => l.name).Where(g => g.Count() > 1).ToList()) report.Add("  two landings of one name: " + same.Key);
            return list.ToArray();
        }

        /// <summary>The nameless people of the new places, after everybody else and with their own dice, so that nobody who already stands in the land moves for them.</summary>
        static void SpotPeople()
        {
            if (!HasSpots) return; int first = folk.Count, asked = 0; var strange = new HashSet<string>();
            foreach (var run in SpotRuns())
            {
                if (run["crowd"] == null) continue; string id = run["spot"].AsString(); int seed = 9007; foreach (char ch in id) seed = unchecked(seed * 31 + ch); var rnd = new System.Random(seed & 0x7fffffff); int drill = -1; // each place its own: one switched on later moves nobody of another
                foreach (var j in run["crowd"].Items)
                {
                    asked++; string look = j["look"].AsString(), does = j["does"] != null ? j["does"].AsString() : "stands"; if (does == "sleeps") continue; if (lookNames.IndexOf(look) < 0) { strange.Add(look); continue; }
                    float from = j["hours"] != null ? (float)j["hours"].Items[0].Number : 0f, until = j["hours"] != null ? (float)j["hours"].Items[1].Number : 0f, up = Num(j, "up", 0f); var way = j["walk"];
                    if (way != null && way.Items.Count > 1)
                    {
                        // Along it and back: the round has to close.
                        var pts = new List<Vector3>(); foreach (var q in way.Items) pts.Add(OnGround(U(EN(q)), up)); for (int i = pts.Count - 2; i >= 0; i--) pts.Add(pts[i]);
                        AddPerson(look, Crowd.Act.Stroll, rnd, 0f, from, until, false, Often(pts)); continue;
                    }
                    if (j["at"] == null) continue; var act = does == "sits" ? Crowd.Act.Sit : does == "kneels" ? Crowd.Act.Crouch : does == "works" ? Crowd.Act.Lift : does == "drills" ? Crowd.Act.Drill : Crowd.Act.Wait;
                    AddPerson(look, act, rnd, Num(j, "facing", 0f) + 180f, from, until, false, OnGround(U(EN(j["at"])), up));
                    if (act == Crowd.Act.Drill) { if (drill < 0) drill = folk.Count - 1; var one = folk[folk.Count - 1]; one.with = drill; folk[folk.Count - 1] = one; } // all by the first one's count
                }
            }
            report.Add("People of the new places, without names: " + (folk.Count - first) + " of " + asked + (strange.Count > 0 ? "; NO FIGURE for " + string.Join(", ", strange.ToArray()) : ""));
        }

        /// <summary>In each tile, the objects that are there or not by what the player did. One needs a `model` in the plan to be put down.</summary>
        static void SpotTile(int a, int b)
        {
            foreach (var run in SpotRuns())
            {
                if (run["changed"] == null) continue;
                foreach (var j in run["changed"].Items)
                {
                    if (j["at"] == null) continue; var c = U(EN(j["at"])); if (!InTile(c, a, b)) continue; string id = run["spot"].AsString() + " " + j["id"].AsString();
                    var v = j["model"] != null ? PropVariant(j["model"].AsString()) : null; if (v == null) { report.Add("    NOT PUT DOWN, no model: " + id); continue; }
                    float y = Hat(c.x, c.y) + Num(j, "up", 0f); if (j["on"] != null && j["on"].AsString() == "water") { float level = waterAt[Cell(c.x, c.y)]; y = (float.IsNaN(level) ? SeaLevel : level) + Num(j, "up", 0f); }
                    var root = new GameObject("Changed " + id); root.transform.position = new Vector3(c.x, y, c.y);
                    var go = KitStreet.Place(root.transform, v, kitMat, root.transform.position, Num(j, "facing", 0f) + 180f, false); foreach (var t in go.GetComponentsInChildren<Transform>(true)) t.gameObject.isStatic = false; // it comes and goes
                    var it = root.AddComponent<Changed>(); it.place = run["spot"].AsString(); it.id = j["id"].AsString();
                }
            }
        }
    }
}
