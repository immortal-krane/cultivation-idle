// The upper floors of the houses one can go into: works out what stands there for whom (Core/UpperFloors.cs) on every room model with the building
// round it, and writes it on the room's prefab for the house to take its own (Scripts/Game/UpperDress.cs). The room's own beds and tables stay where
// the kit has them. The report has a line for every floor that gets nothing, and why.
using System.Collections.Generic;
using System.Linq;
using AscendantDao.Game;
using UnityEngine;

namespace AscendantDao.EditorTools
{
    public static partial class FoothillsBuilder
    {
        static readonly Dictionary<string, HouseKinds.Size?> pieceSize = new Dictionary<string, HouseKinds.Size?>(); static int upDressed, upFloors;

        /// <summary>How large a piece is as its prefab was made (HouseDeal.cs, Pieces), or null.</summary>
        static HouseKinds.Size? MadeSize(string model)
        {
            HouseKinds.Size? s; if (pieceSize.TryGetValue(model, out s)) return s; var g = UnityEditor.AssetDatabase.LoadAssetAtPath<GameObject>(PieceDir + model + ".prefab"); var box = g != null ? g.GetComponent<BoxCollider>() : null;
            return pieceSize[model] = box == null ? (HouseKinds.Size?)null : new HouseKinds.Size { w = box.size.x, d = box.size.z, h = box.center.y + box.size.y * 0.5f };
        }

        static HouseKinds.Box KindBox(Vector3 a, Vector3 b) { var lo = Vector3.Min(a, b); var hi = Vector3.Max(a, b); return new HouseKinds.Box { x0 = lo.x, y0 = lo.y, z0 = lo.z, x1 = hi.x, y1 = hi.y, z1 = hi.z }; }
        static HouseKinds.Box KindBox(KitStreet.KitBox b) { return KindBox(ToUnity(b.x0, b.y0, b.z0), ToUnity(b.x1, b.y1, b.z1)); }

        /// <summary>A building's own walls, floors and stairs, in the frame of its rooms.</summary>
        static void ShellOf(KitStreet.Variant open, List<HouseKinds.Box> boxes, List<float[]> ramps)
        {
            var root = open.asset.transform.worldToLocalMatrix;
            foreach (var f in open.asset.GetComponentsInChildren<MeshFilter>(true))
            {
                if (!f.name.StartsWith("COL_") || f.sharedMesh == null) continue; var to = root * f.transform.localToWorldMatrix; var points = f.sharedMesh.vertices; if (points.Length == 0) continue;
                for (int i = 0; i < points.Length; i++) points[i] = to.MultiplyPoint3x4(points[i]);
                if (f.name.Contains("RAMP")) { var r = new float[points.Length * 3]; for (int i = 0; i < points.Length; i++) { r[i * 3] = points[i].x; r[i * 3 + 1] = points[i].y; r[i * 3 + 2] = points[i].z; } ramps.Add(r); continue; }
                if (f.name.Contains("MESH")) continue; Vector3 lo = points[0], hi = lo; foreach (var p in points) { lo = Vector3.Min(lo, p); hi = Vector3.Max(hi, p); } boxes.Add(KindBox(lo, hi));
            }
        }

        /// <summary>Dresses a room's upper floors, where its building has any.</summary>
        static void DressUpstairs(GameObject go, KitStreet.Variant v, string of)
        {
            var open = kitVars.Find(o => o.name == of + "Open"); if (open == null || open.sockets.storeys == null || open.sockets.storeys.Length < 2 || v.sockets.boxes == null || v.sockets.spots == null) return;
            var boxes = v.sockets.boxes.Select(b => KindBox(b)).ToList(); int lies = boxes.Count; var ramps = new List<float[]>(); ShellOf(open, boxes, ramps);
            var marks = v.sockets.spots.Select(s => { var at = ToUnity(s.x, s.y, s.z); return new HouseKinds.Mark { act = s.act, look = s.look, x = at.x, y = at.y, z = at.z }; }).ToArray();
            var windows = new List<HouseKinds.Box>(); foreach (var q in KitStreet.Rows(open.name, "windows")) if (q.Length > 5) { bool side = Mathf.Abs(q[5]) == 90f; float hw = q[3] * 0.5f, x = side ? 0.5f : hw, y = side ? hw : 0.5f; windows.Add(KindBox(ToUnity(q[0] - x, q[1] - y, q[2] - q[4] * 0.5f), ToUnity(q[0] + x, q[1] + y, q[2] + q[4] * 0.5f))); }
            KitStreet.KitInside inside = null; if (Deep(open)) { int which = int.Parse(v.name.Substring(v.name.IndexOf("Room") + 4)); inside = System.Array.Find(open.sockets.insides, i => i.room == which); if (inside == null) return; }
            var sets = new List<UpperDress.Set>(); var st = open.sockets.storeys;
            for (int k = 1; k < st.Length; k++)
            {
                float y = st[k]; var within = new[] { -open.w * 0.5f, -open.d * 0.5f, open.w * 0.5f, open.d * 0.5f }; string tower = UpperFloors.Tower(of, k); if (tower == "") continue;
                if (inside != null)
                {
                    var here = inside.within.Select(b => KindBox(b)).Where(b => Mathf.Abs(b.y0 - y) < 0.12f).ToArray(); if (here.Length == 0) continue;
                    within = new[] { here.Min(b => b.x0) - 0.2f, here.Min(b => b.z0) - 0.2f, here.Max(b => b.x1) + 0.2f, here.Max(b => b.z1) + 0.2f };
                }
                upFloors++; bool any = false; string why = "no room for more";
                foreach (var purpose in tower != null ? new[] { tower } : UpperFloors.Houses) for (int variant = 0; variant < 2; variant++)
                {
                    var solid = new List<HouseKinds.Box>(boxes); var heads = UpperFloors.Stairs(ramps, y, solid); var storey = new UpperFloors.Storey(solid.ToArray(), lies, marks, heads, windows, y, within);
                    if (!storey.Any) { why = "nobody can walk to it"; break; } var put = storey.Dress(purpose, variant, MadeSize); if (put.Count == 0) continue; any = true;
                    sets.Add(new UpperDress.Set { of = tower != null ? "" : purpose, variant = variant, things = put.Select(p => new UpperDress.Thing { model = p.model, at = new Vector3(p.x, p.y, p.z), yaw = p.yaw }).ToArray() });
                }
                if (any) upDressed++; else report.Add("  upstairs: " + v.name + " floor " + k + " gets nothing of its own: " + why);
            }
            if (sets.Count == 0) return; var dress = go.AddComponent<UpperDress>(); dress.sets = sets.ToArray();
            // Who lives there, by what stands downstairs: as RoomThings.Words counts it.
            float floor = float.MaxValue; foreach (var m in marks) { if (m.act != "use") floor = Mathf.Min(floor, m.act == "sleep" ? m.y - 0.5f : m.y); if (m.act == "sleep") dress.beds++; }
            if (string.IsNullOrEmpty(v.sockets.use) || v.sockets.use == "house") for (int i = 0; i < lies; i++) { string piece = HouseKinds.Piece(boxes[i], floor); if (piece == "loom") dress.looms++; else if (piece == "books") dress.books++; }
        }
    }
}
