// Smoke comes out of what has an opening for it. A kit piece says where that is, as a point `smoke` or in its list of chimneys (`smoke`: across, back, up);
// Scripts/Game/Flues.cs keeps those going. What a new place's plan says of smoke that begins or stops ("changed", kinds smoke and smokeOff, with `of`: the
// piece it comes out of) is put at that same opening, and only where the piece has none at the plan's own spot and height.
using System.Collections.Generic;
using System.Linq;
using AscendantDao.Crossplay;
using AscendantDao.Game;
using UnityEngine;

namespace AscendantDao.EditorTools
{
    public static partial class FoothillsBuilder
    {
        const float SmokeNear = 16f; // the plan's spot is by the piece's middle, or at its back

        /// <summary>Where smoke leaves a piece as it stands.</summary>
        static List<Vector3> Openings(KitPick p)
        {
            var list = new List<Vector3>(); if (p.v == null) return list; var q = PointOf(p.v, "smoke"); if (q != null) list.Add(OfPick(p, q.x, q.y, q.z)); foreach (var t in KitStreet.Rows(p.v.name, "smoke")) list.Add(OfPick(p, t[0], t[1], t[2])); return list;
        }

        /// <summary>A house that has gone under burns nothing, and a raft's pan is the plan's to light.</summary>
        static bool Cold(string model) { return model.StartsWith("drowned") || model == "poisonRaft"; }

        /// <summary>The opening of the piece a changed smoke belongs to: the one it is said to come out of (`of`), else the nearest that has one.</summary>
        static bool SmokeFrom(JsonValue j, Vector2 c, out Vector3 at)
        {
            at = Vector3.zero; string of = j["of"] != null ? j["of"].AsString() : null; float best = SmokeNear; bool any = false;
            foreach (var p in kitPicks) { if (p.v == null || of != null && p.v.name != of && p.v.name != of + "Open" || (p.f.c - c).sqrMagnitude > SmokeNear * SmokeNear * 4f) continue; foreach (var o in Openings(p)) { float d = Mathf.Min(Vector2.Distance(new Vector2(o.x, o.z), c), Vector2.Distance(p.f.c, c)); if (d < best) { best = d; at = o; any = true; } } }
            return any;
        }

        static void FlueTile(int a, int b)
        {
            var at = new List<Vector3>(); var kitchen = new List<bool>(); var told = new List<Vector2>(); // where the plan has the say
            foreach (var run in SpotRuns()) foreach (var j in ComesAndGoes(run)) if (j["at"] != null && j["kind"] != null && j["kind"].AsString() != null && j["kind"].AsString().StartsWith("smoke")) { Vector3 o; var c = U(EN(j["at"])); told.Add(SmokeFrom(j, c, out o) ? new Vector2(o.x, o.z) : c); }
            foreach (var p in kitPicks)
            {
                if (p.v == null || Cold(p.v.name) || !InTile(p.f.c, a, b)) continue;
                foreach (var o in Openings(p)) { if (told.Exists(q => Vector2.Distance(q, new Vector2(o.x, o.z)) < 1f)) continue; at.Add(o); kitchen.Add(p.v.name.Contains("Kitchen") || p.v.name.Contains("Refectory")); }
            }
            if (at.Count == 0) return; var go = new GameObject("Chimneys"); go.transform.position = at[0]; var f = go.AddComponent<Flues>(); f.at = at.ToArray(); f.kitchen = kitchen.ToArray();
        }
    }
}
