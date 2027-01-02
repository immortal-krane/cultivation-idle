// Two roof colours to a ward (ledger L1491). The houses of Azure Crossing wear five clay tiles by their kind, the same mix in every ward, so from the
// walls the town was one grey sheet. Each ward has a pair of its own, no ward the pair of the one beside it. The colours are squares the shared texture has already
// (art/blender/steamkit), so there is no new model and no new texture: near by the tiles wear the tinted material, farther off a copy of the
// small model points at the other square. Green, gold and reed roofs, and whatever stands outside the wards, keep what they have.
using System.Collections.Generic;
using AscendantDao.Crossplay;
using UnityEditor;
using UnityEngine;

namespace AscendantDao.EditorTools
{
    public static partial class FoothillsBuilder
    {
        static readonly string[] ClayTiles = { "48525e", "3d434b", "45484a", "5a4c41", "4a443d" }; // the first is the plain material, without a name of its own
        static readonly string[][] WardTiles = { new[] { "48525e", "45484a" }, new[] { "3d434b", "5a4c41" }, new[] { "48525e", "4a443d" }, new[] { "45484a", "5a4c41" } };
        const float SheetSize = 4096f, SheetMargin = 6f; // atlas.py: SIZE, MARGIN

        static JsonValue sheetSquares; static Ward roofsOf; // the build these belong to: a new one lays its wards out anew
        static readonly Dictionary<string, Mesh> roofMeshes = new Dictionary<string, Mesh>();

        /// <summary>The tiles a house of the city wears: one of its ward's two; null outside the wards, and in a land with roof colours of its own.</summary>
        static string WardTile(Foot f)
        {
            if (wards.Count == 0 || regional.ContainsKey("mm_roofTiles")) return null; if (roofsOf != wards[0]) { roofMeshes.Clear(); sheetSquares = null; roofsOf = wards[0]; } var en = new Vector2(-f.c.x, -f.c.y);
            foreach (var w in wards) if (w.r.Contains(en)) return WardTiles[(w.i + 2 * w.j) % WardTiles.Length][Hash01(f.c, 1491) < 0.6f ? 0 : 1];
            return null;
        }

        static string TileName(string hex) { return hex == ClayTiles[0] ? "mm_roofTiles" : "mm_roofTiles_" + hex; }

        /// <summary>Lays the ward's tiles on a placed house. True where they are other than its own.</summary>
        static bool WardRoof(GameObject go, KitPick p)
        {
            if (p.v == null || p.v.kit != "res" && p.v.kit != "shop") return false;
            string hex = WardTile(p.f); if (hex == null) return false;
            var clay = new List<Material>(); foreach (var c in ClayTiles) if (c != hex) clay.Add(KitMaterial(TileName(c))); var own = KitMaterial(TileName(hex)); if (own == null) return false;
            bool any = false;
            foreach (var r in go.GetComponentsInChildren<MeshRenderer>(true))
            {
                var mats = r.sharedMaterials; bool near = false; for (int i = 0; i < mats.Length; i++) if (mats[i] != null && clay.Contains(mats[i])) { mats[i] = own; near = true; }
                if (near) { r.sharedMaterials = mats; any = true; }
                var f = r.GetComponent<MeshFilter>(); if (f == null || f.sharedMesh == null) continue;
                var other = RoofMesh(f.sharedMesh, mats, hex); if (other != null) { f.sharedMesh = other; any = true; }
            }
            return any;
        }

        /// <summary>Where a tile colour lies on the shared texture: its corner and its side, in pixels; a side of nothing where it is not there.</summary>
        static Vector3 Square(string hex) { var q = sheetSquares["tile" + hex]; return q == null ? Vector3.zero : new Vector3((float)q.Items[0].Number, (float)q.Items[1].Number, (float)q.Items[2].Number); }

        /// <summary>A copy of a kit model whose clay tiles look at the square of `hex`; null where it has none, or wears that colour already.</summary>
        static Mesh RoofMesh(Mesh mesh, Material[] mats, string hex)
        {
            string key = mesh.name + " " + hex; Mesh made; if (roofMeshes.TryGetValue(key, out made) && (made != null || ReferenceEquals(made, null))) return made;
            if (sheetSquares == null) sheetSquares = JsonValue.Parse(System.IO.File.ReadAllText("../../art/models/steam/kit/kit.json"))["materials"];
            var to = Square(hex); var from = new List<Vector3>(); foreach (var c in ClayTiles) if (c != hex) { var q = Square(c); if (q.z > 0f) from.Add(q); }
            if (to.z <= 0f) { report.Add("    ward roofs: no square for " + hex); roofMeshes[key] = null; return null; }
            var uv = mesh.uv; var done = new HashSet<int>();
            for (int s = 0; s < mesh.subMeshCount && s < mats.Length; s++)
            {
                if (mats[s] != kitMat) continue; // the near model's tiles lie in metres, not on the sheet
                foreach (int k in mesh.GetTriangles(s))
                {
                    if (done.Contains(k)) continue; float x = uv[k].x * SheetSize, y = uv[k].y * SheetSize;
                    foreach (var a in from)
                    {
                        if (x < a.x || y < a.y || x > a.x + a.z || y > a.y + a.z) continue; float scale = (to.z - 2f * SheetMargin) / (a.z - 2f * SheetMargin);
                        uv[k] = new Vector2(to.x + SheetMargin + (x - a.x - SheetMargin) * scale, to.y + SheetMargin + (y - a.y - SheetMargin) * scale) / SheetSize; done.Add(k); break;
                    }
                }
            }
            if (done.Count == 0) { roofMeshes[key] = null; return null; }
            made = Object.Instantiate(mesh); made.name = key; made.uv = uv; if (!System.IO.Directory.Exists(Out + "Roofs")) { System.IO.Directory.CreateDirectory(Out + "Roofs"); AssetDatabase.Refresh(); }
            AssetDatabase.CreateAsset(made, Out + "Roofs/" + key + ".asset"); return roofMeshes[key] = made;
        }
    }
}
