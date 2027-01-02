// The waters a place has of its own ("waters" in its plan): where one may swim, and what rises and falls. The land's rivers and its sea are
// built and stand still; this is one more sheet of water that lies at its place, comes up out of them or out of the ground at the hours the
// words speak of, and goes down again so slowly that one sees it only by where the stones have gone. It counts for whoever wades like any
// other water (Waters.cs). Where the plan says "swim", it carries them once it is over their chest (Walker.cs); where it says "dive" too, they can go under.
//
// Compiled, and its sums tested, outside Unity; not seen there yet (docs/world-plan/improve/CLIENT.md).
using System.Collections.Generic;
using AscendantDao.Crossplay;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class School
    {
        /// <summary>`low` and `up`: how far under or over the water or the ground of that spot it stands at its least and its most. Both nothing: only a place to swim in the water that is there.</summary>
        internal sealed class Pool { public When when; public Vector3 at; public float r, low, up, tried, now; public float[] high; public bool swim, dive, moves, known, still; /* in a cavern: whose, and the name of the spot it lies at */ public string inside = "", spot = ""; /* "floor": laid on the lowest floor round the spot; `by`: a spot to go by where the cavern has none called `spot` */ public bool floor; public string by = ""; public Waters.Sheet sheet; public Transform go; }

        static void Pools(Place p, JsonValue v)
        {
            if (!v.Has("waters")) return; foreach (var j in v["waters"].Items)
            {
                var w = new Pool { when = WhenOf(j), at = j.Has("at") ? EN(j["at"]) : p.middle, inside = Whole(p, Hunts.S(j, "inside")), spot = Hunts.S(j, "spot"), floor = Hunts.B(j, "floor"), by = Hunts.S(j, "by"), still = Hunts.B(j, "still"), r = Mathf.Clamp(F(j, "r", 12f), 2f, 90f), low = Hunts.F(j, "low"), up = Hunts.F(j, "up"), swim = Hunts.B(j, "swim"), dive = Hunts.B(j, "dive") }; w.moves = w.low != 0f || w.up != 0f; if (w.inside.Length > 0 && w.spot.Length == 0) { Debug.LogWarning("[School] " + p.name + ": water inside, and no spot for it"); continue; }
                if (j.Has("high")) { var all = j["high"].Items; w.high = new float[all.Count]; for (int i = 0; i < all.Count; i++) w.high[i] = (float)all[i].Number; } p.pools.Add(w);
            }
        }

        static Pool pool; // the one to swim in that they are at, or null
        /// <summary>Whether one may swim there. Nothing is looked for: only the water they are at is asked.</summary>
        internal static bool Swims(Vector3 at) { return pool != null && Under == pool.inside && Flat(pool.at, at) < pool.r; }

        /// <summary>Whether one may go under there: only where the plan says "dive" besides "swim". What lies below has to be worth it, and open.</summary>
        internal static bool Dives(Vector3 at) { return pool != null && pool.dive && Swims(at); }

        static void Dry(Pool w) { if (w.sheet != null) Waters.Sheets.Remove(w.sheet); w.sheet = null; if (w.go != null) Destroy(w.go.gameObject); w.go = null; }
        void Dry() { pool = null; foreach (var p in places) foreach (var w in p.pools) Dry(w); }

        void Wet(Vector3 you, float h)
        {
            CaveWater.Run(); pool = null; string under = Under; if (Underground.Now != null && under.Length == 0) return; float dt = Time.deltaTime;
            for (int i = 0; i < places.Count; i++) for (int k = 0; k < places[i].pools.Count; k++)
                {
                    var p = places[i]; var w = p.pools[k]; if (w.inside != under) { if (w.sheet != null) Dry(w); if (w.inside.Length > 0) w.known = false; continue; }
                    if (w.inside.Length > 0 && !w.known) { Vector3 on; if (!PoolFloor(w, out on)) continue; w.at = on; w.known = true; w.now = float.NaN; } // over that spot's floor, or the lowest by it
                    float d = Flat(w.at, you); if (!p.awake || d > w.r + 170f) { if (w.sheet != null) Dry(w); continue; }
                    if (w.swim && d < w.r + 3f) pool = w; if (!w.moves) continue;
                    if (!w.known) { if (Time.time < w.tried) continue; w.tried = Time.time + 0.7f; Vector3 on; bool hot; if (!Level(w.at, 0f, out on)) continue; float has = Waters.Over(on, out hot); if (hot) continue; w.at.y = Mathf.Max(has, on.y); w.known = true; w.now = float.NaN; }
                    float want = w.when.Now(p, h) ? Tide.Level(h, w.high, w.low, w.up) : w.low; w.now = float.IsNaN(w.now) || Mathf.Abs(want - w.now) > 3f ? want : Mathf.MoveTowards(w.now, want, 0.12f * dt); // a sluice that is opened is seen to fill
                    if (w.now <= 0.03f) { if (w.sheet != null) Dry(w); continue; } // it lies under what is there already
                    if (w.sheet == null) { w.sheet = new Waters.Sheet { at = w.at, r = w.r }; Waters.Sheets.Add(w.sheet); w.go = w.still ? null : Pooled(); if (w.go != null && w.inside.Length > 0) { var deep = CaveWater.Own; if (deep != null) w.go.GetComponent<MeshRenderer>().sharedMaterial = deep; } }
                    w.sheet.level = w.at.y + w.now; w.sheet.drop = w.now + 0.12f; if (w.go != null) { w.go.position = new Vector3(w.at.x, w.sheet.level, w.at.z); w.go.localScale = new Vector3(w.r, w.sheet.drop, w.r); }
                }
        }

        /// <summary>
        /// Where a cavern's water is laid from: over its spot's floor. Where the row says "floor", or the cavern has no spot of that name (then
        /// by the spot `by`), at the height of the lowest floor within 6 m that no wall stands before, down to 1.6 m under the spot's.
        /// `-highpools` leaves every pool at its spot.
        /// </summary>
        static bool PoolFloor(Pool w, out Vector3 on)
        {
            on = w.at; var u = Underground.Now; if (u == null || u.Plan == null) return false;
            bool named = u.Plan.Named(w.spot) >= 0, seek = !Route.Flag("-highpools"); float face; string act;
            if (!Spot(seek && !named && w.by.Length > 0 && u.Plan.Named(w.by) >= 0 ? w.by : w.spot, out on, out face, out act)) return false;
            if (!seek || named && !w.floor) return true;
            var from = on + Vector3.up * 0.9f; float least = on.y; RaycastHit h;
            for (int k = 1; k <= 8; k++) for (int i = 0; i < 12; i++)
                {
                    var way = Quaternion.Euler(0f, i * 30f, 0f) * Vector3.forward; float far = k * 0.75f;
                    if (Physics.Raycast(from, way, far, Solid, QueryTriggerInteraction.Ignore)) continue; // a wall stands before it
                    if (Physics.Raycast(from + way * far, Vector3.down, out h, 2.5f, Solid, QueryTriggerInteraction.Ignore) && h.normal.y > 0.7f) least = Mathf.Min(least, h.point.y);
                }
            on.y = least; return true;
        }

        static Mesh round; static Material wetness;
        /// <summary>The sheet: a disc of one metre, level to near its edge and a metre lower there, drawn as all the land's water is.</summary>
        static Transform Pooled()
        {
            if (wetness == null) { var s = Shader.Find("AscendantDao/Water"); if (s == null) return null; wetness = new Material(s) { name = "Water of a place" }; }
            if (round == null)
            {
                const int Rings = 5, Round = 48; float[] far = { 0.24f, 0.48f, Tide.Flat, 0.86f, 1f }; var v = new Vector3[1 + Rings * Round]; var up = new Vector3[v.Length]; var t = new int[Round * 3 + (Rings - 1) * Round * 6]; int n = 0; up[0] = Vector3.up;
                for (int k = 0; k < Rings; k++) for (int i = 0; i < Round; i++)
                    {
                        float a = i * Mathf.PI * 2f / Round; int at = 1 + k * Round + i, next = 1 + k * Round + (i + 1) % Round; v[at] = new Vector3(Mathf.Sin(a) * far[k], Tide.Edge(far[k]) - 1f, Mathf.Cos(a) * far[k]); up[at] = Vector3.up;
                        if (k == 0) { t[n++] = 0; t[n++] = at; t[n++] = next; } else { t[n++] = at - Round; t[n++] = at; t[n++] = next; t[n++] = at - Round; t[n++] = next; t[n++] = next - Round; } // seen from above
                    }
                round = new Mesh { name = "Water of a place", vertices = v, normals = up, uv = new Vector2[v.Length], triangles = t }; round.RecalculateBounds();
            }
            var go = new GameObject("Water that rises"); go.AddComponent<MeshFilter>().sharedMesh = round; var r = go.AddComponent<MeshRenderer>(); r.sharedMaterial = wetness; r.shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off; r.receiveShadows = false; return go.transform;
        }
    }
}
