// What is written on the boards of buildings. Every blank board of the kit is one picture on its sheet (`kitSign`, and each sect's own: `bloodSign`,
// `lampSign`...), so the boards of a model are its near faces that wear that picture. Each gets the name of its place, its town (a gate), or the trade its
// house was dealt (Core/BoardNames.cs); one with no name stays bare. Scripts/Game/Boards.cs writes it, near by only.
using System.Collections.Generic;
using System.IO;
using System.Linq;
using AscendantDao.Crossplay;
using AscendantDao.Game;
using UnityEngine;

namespace AscendantDao.EditorTools
{
    public static partial class FoothillsBuilder
    {
        struct BoardFace { public Vector3 at, face, up, across; public float wide, high; }
        static readonly Dictionary<string, List<BoardFace>> boardsOf = new Dictionary<string, List<BoardFace>>();
        static Dictionary<string, Rect> signOn; // by the material's name: where its board lies on the sheet, 0 to 1

        static void FindSigns()
        {
            boardsOf.Clear(); signOn = new Dictionary<string, Rect>(); string kit = "../../art/models/steam/kit/"; if (!File.Exists(kit + "kit.json")) return;
            System.Action<string, JsonValue, float> take = (name, mats, size) => { foreach (var m in mats.Keys) if (m.EndsWith("Sign")) { var s = mats[m].Items; signOn[name] = new Rect((float)s[0].Number / size, (float)s[1].Number / size, (float)s[2].Number / size, (float)s[2].Number / size); } };
            var all = JsonValue.Parse(File.ReadAllText(kit + "kit.json")); take("steamKit", all["materials"], 4096f);
            if (all["sheets"] != null) foreach (var s in all["sheets"].Items) { string name = s["name"].AsString(), of = kit + "sets/" + name.Substring(SheetPrefix.Length) + ".json"; if (File.Exists(of)) take(name, JsonValue.Parse(File.ReadAllText(of))["materials"], (float)s["size"].Number); }
        }

        /// <summary>The boards of a model, in its own space.</summary>
        static List<BoardFace> BoardsOf(KitStreet.Variant v)
        {
            List<BoardFace> list; if (boardsOf.TryGetValue(v.name, out list)) return list; boardsOf[v.name] = list = new List<BoardFace>(); if (v.asset == null) return list; var home = v.asset.transform.worldToLocalMatrix;
            foreach (var r in v.asset.GetComponentsInChildren<MeshRenderer>(true))
            {
                var f = r.GetComponent<MeshFilter>(); if (f == null || f.sharedMesh == null || r.name.StartsWith("COL_") || r.name.EndsWith("_LOD1") || r.name.EndsWith("_LOD2")) continue; var own = r.sharedMaterials; Vector3[] at = null; Vector2[] uv = null; var to = home * r.transform.localToWorldMatrix;
                for (int k = 0; k < f.sharedMesh.subMeshCount && k < own.Length; k++)
                {
                    Rect s; if (own[k] == null || !signOn.TryGetValue(own[k].name, out s)) continue; if (at == null) { at = f.sharedMesh.vertices; uv = f.sharedMesh.uv; } if (uv.Length != at.Length) break; var t = f.sharedMesh.GetTriangles(k);
                    for (int i = 0; i + 2 < t.Length; i += 3)
                    {
                        // the whole picture on one flat face: its rim wears a corner of it only
                        Vector2 a = Rect.PointToNormalized(s, uv[t[i]]), b = Rect.PointToNormalized(s, uv[t[i + 1]]), c = Rect.PointToNormalized(s, uv[t[i + 2]]); Vector2 lo = Vector2.Min(a, Vector2.Min(b, c)), hi = Vector2.Max(a, Vector2.Max(b, c));
                        if (hi.x - lo.x < 0.7f || hi.y - lo.y < 0.7f || !Inside(s, uv[t[i]]) || !Inside(s, uv[t[i + 1]]) || !Inside(s, uv[t[i + 2]])) continue;
                        Vector3 p = to.MultiplyPoint3x4(at[t[i]]), q = to.MultiplyPoint3x4(at[t[i + 1]]), o = to.MultiplyPoint3x4(at[t[i + 2]]); Vector2 e = b - a, g = c - a; float det = e.x * g.y - e.y * g.x; if (Mathf.Abs(det) < 0.1f) continue;
                        Vector3 du = ((q - p) * g.y - (o - p) * e.y) / det, dv = ((o - p) * e.x - (q - p) * g.x) / det, up = Mathf.Abs(dv.normalized.y) >= Mathf.Abs(du.normalized.y) ? dv : du, across = up == dv ? du : dv;
                        var mid = (lo + hi) * 0.5f; var m = p + du * (mid.x - a.x) + dv * (mid.y - a.y); float wide = across.magnitude * (up == dv ? hi.x - lo.x : hi.y - lo.y), high = up.magnitude * (up == dv ? hi.y - lo.y : hi.x - lo.x); if (up.y < 0f) up = -up;
                        var face = Vector3.Cross(q - p, o - p).normalized; if (list.Exists(z => (z.at - m).sqrMagnitude < 0.0025f && Vector3.Dot(z.face, face) > 0.5f)) continue; // its other half
                        list.Add(new BoardFace { at = m, face = face, up = up.normalized, across = across.normalized, wide = wide, high = high });
                    }
                }
            }
            return list;
        }
        static bool Inside(Rect s, Vector2 uv) { float e = s.width * 0.02f; return uv.x > s.xMin - e && uv.x < s.xMax + e && uv.y > s.yMin - e && uv.y < s.yMax + e; }

        /// <summary>What a building's board says, or null.</summary>
        static string BoardSays(KitPick p, string model)
        {
            var place = places.Find(o => o.foot != null && o.foot == p.f); string says = place != null ? BoardNames.Place(place.name) : null; if (says != null) return says;
            if (model == "villageGate") { Village best = null; float d = float.MaxValue; foreach (var v in villages) { float x = Vector2.Distance(v.c, p.f.c) - v.rad; if (x < d) { d = x; best = v; } } return best != null && d < 40f ? Titled(best.name) : null; }
            if (model == "mountainGate" && Foothills) return "Azure Cloud Sect";
            if (model == "govGate" || model == "govGreatHall") return Titled(land.townName);
            string deal = BecameOf(p); if (deal.Length == 0) deal = DealOf(p); return BoardNames.Trade(deal) ?? (model.StartsWith("govOuter") ? null : BoardNames.Trade(model));
        }
        /// <summary>A town's own name is a name, whatever its letters: "Farming village".</summary>
        static string Titled(string name) { return string.IsNullOrEmpty(name) ? null : BoardNames.Place(char.ToUpperInvariant(name[0]) + name.Substring(1)); }

        /// <summary>The boards of the buildings just stood in a tile. Called with them all in place (KitTile), before the neighbours are cut.</summary>
        static void SignTile(Transform root, int a, int b)
        {
            if (signOn == null || boardsOf.Count == 0) FindSigns(); var list = new List<Boards.One>(); int bare = 0;
            foreach (var p in kitPicks)
            {
                if (p.v == null || !InTile(p.f.c, a, b)) continue; Transform go = null; foreach (Transform t in root) if ((t.position - p.at).sqrMagnitude < 0.0001f) { go = t; break; } if (go == null) continue;
                var v = kitVars.Find(o => o.name == go.name); if (v == null) continue; var faces = BoardsOf(v); if (faces.Count == 0) continue; string model = go.name.EndsWith("Open") ? go.name.Substring(0, go.name.Length - 4) : go.name, says = BoardSays(p, model); if (says == null) { bare++; continue; }
                foreach (var f in faces)
                {
                    Vector3 across = go.TransformVector(f.across), up = go.TransformVector(f.up), face = Vector3.Cross(across, up).normalized; if (Vector3.Dot(face, go.rotation * Vector3.Scale(f.face, new Vector3(Mathf.Sign(go.localScale.x), 1f, 1f))) < 0f) face = -face;
                    float wide = f.wide * across.magnitude, high = f.high * up.magnitude; string text = high > wide * 1.4f ? BoardNames.Down(says) : says; if (text == null) continue;
                    list.Add(new Boards.One { text = text, at = go.TransformPoint(f.at), face = face, up = up.normalized, wide = wide, high = high });
                }
            }
            if (bare > 0) report.Add("    boards: " + bare + " houses of tile " + a + "," + b + " have no name to put up");
            if (list.Count == 0) return; var made = new GameObject("Boards"); made.AddComponent<Boards>().all = list.ToArray();
        }
    }
}
