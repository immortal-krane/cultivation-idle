// The buildings one can go into (docs/STEAM-BUILDING-KITS.md, "Insides"). Where the list below says so, a building is
// drawn with its open version (the same recipe with a real doorway and stairs, art/blender/steamkit/rooms.py) in place
// of the closed one, after everything else in the town has been planned round it: same size, same door, same people.
// Each room model becomes a prefab under Resources, which the door (Doorway.cs) brings in as you walk up to it.
using System.Collections.Generic;
using AscendantDao.Game;
using UnityEditor;
using UnityEngine;

namespace AscendantDao.EditorTools
{
    public static partial class FoothillsBuilder
    {
        /// <summary>The trial street: the plaza's west side from the cloth shop by the teahouse down to the row of houses (metres E, N).</summary>
        static readonly Rect[] OpenAreas = { Rect.MinMaxRect(-98f, -80f, -60f, -5f) };
        const string RoomDir = Out + "Resources/Rooms/";
        static readonly Dictionary<string, int> roomsOf = new Dictionary<string, int>();
        static int opened;

        static Vector3 ToUnity(float x, float y, float z) { return new Vector3(-x, z, -y); }

        /// <summary>The open version of a building that stands in an open area, or null.</summary>
        static KitStreet.Variant OpenOf(KitPick p)
        {
            var en = new Vector2(-p.f.c.x, -p.f.c.y); bool here = false;
            foreach (var r in OpenAreas) if (r.Contains(en)) here = true;
            if (!here) return null;
            string name = p.v != null ? p.v.name : p.f.model;
            return name != null && roomsOf.ContainsKey(name) ? kitVars.Find(v => v.name == name + "Open") : null;
        }

        /// <summary>Every room model as a prefab: its furniture, what stops you, where its people may be and its lamps.</summary>
        static void Rooms()
        {
            roomsOf.Clear(); opened = 0;
            System.IO.Directory.CreateDirectory(RoomDir);
            AssetDatabase.Refresh();
            foreach (var v in kitVars)
            {
                int at = v.name.IndexOf("Room");
                if (v.kit != "room" || at < 0) continue;
                var go = (GameObject)PrefabUtility.InstantiatePrefab(v.asset);
                PrefabUtility.UnpackPrefabInstance(go, PrefabUnpackMode.Completely, InteractionMode.AutomatedAction);
                go.name = v.name;
                foreach (var r in go.GetComponentsInChildren<MeshRenderer>())
                {
                    var own = r.sharedMaterials;
                    for (int i = 0; i < own.Length; i++) own[i] = (own[i] != null ? KitMaterial(own[i].name) : null) ?? kitMat;
                    r.sharedMaterials = own;
                    r.shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off; // the roof already keeps the sun out
                }
                var solid = new GameObject("Solid"); solid.transform.SetParent(go.transform, false);
                foreach (var b in v.sockets.boxes)
                {
                    var c = solid.AddComponent<BoxCollider>(); Vector3 lo = ToUnity(b.x0, b.y0, b.z0), hi = ToUnity(b.x1, b.y1, b.z1);
                    c.center = (lo + hi) * 0.5f; var s = hi - lo; c.size = new Vector3(Mathf.Abs(s.x), Mathf.Abs(s.y), Mathf.Abs(s.z));
                }
                solid.SetActive(false); // Doorway.cs turns it the right way round for a mirrored house, then on
                var plan = go.AddComponent<RoomPlan>(); plan.solid = solid; var places = new List<RoomPlan.Place>(); var lamps = new List<Light>();
                foreach (var s in v.sockets.spots)
                {
                    float f = s.face * Mathf.Deg2Rad; var way = new Vector3[s.way != null ? s.way.Length / 2 : 0];
                    for (int i = 0; i < way.Length; i++) way[i] = ToUnity(s.way[i * 2], s.way[i * 2 + 1], v.floor > 0f ? v.floor : FloorOf(v));
                    places.Add(new RoomPlan.Place { act = s.act, look = s.look, at = ToUnity(s.x, s.y, s.z), facing = new Vector3(-Mathf.Sin(f), 0, Mathf.Cos(f)), way = way });
                }
                foreach (var l in v.sockets.lights)
                {
                    var lamp = new GameObject("Lamp").AddComponent<Light>(); lamp.transform.SetParent(go.transform, false);
                    lamp.transform.localPosition = ToUnity(l.x, l.y, l.z);
                    lamp.type = LightType.Point; lamp.range = l.reach; lamp.color = new Color(1f, 0.8f, 0.55f); lamp.shadows = LightShadows.None; lamps.Add(lamp);
                }
                plan.places = places.ToArray(); plan.lamps = lamps.ToArray();
                PrefabUtility.SaveAsPrefabAsset(go, RoomDir + v.name + ".prefab");
                Object.DestroyImmediate(go);
                string of = v.name.Substring(0, at); int n; roomsOf.TryGetValue(of, out n); roomsOf[of] = n + 1;
            }
            int all = 0, will = 0;
            foreach (var p in kitPicks)
            {
                if (!InCity(p.f.c) || p.v != null && p.v.kit != "res" && p.v.kit != "shop" || p.v == null && p.f.model == null) continue;
                all++; if (OpenOf(p) != null) will++;
            }
            report.Add("  insides: " + roomsOf.Count + " kinds of building have rooms; in Cloudrest " + will + " of " + all + " buildings can be gone into (the trial street)");
        }

        /// <summary>The ground floor of the building a room belongs to.</summary>
        static float FloorOf(KitStreet.Variant room) { var v = kitVars.Find(o => o.name == room.name.Substring(0, room.name.IndexOf("Room")) + "Open"); return v != null ? v.floor : 0f; }

        /// <summary>A building with its door, where it is one of the open ones; false: draw it closed.</summary>
        static bool OpenBuilding(Transform root, KitPick p)
        {
            var v = OpenOf(p); if (v == null) return false;
            bool tea = p.v == null, shop = v.kit == "shop";
            var go = KitStreet.Place(root, v, kitMat, p.at, p.yaw, false);
            if (!tea) go.transform.localScale = new Vector3(p.mirror ? -p.sx : p.sx, HeightOf(p), p.sz);
            go.GetComponent<LODGroup>().RecalculateBounds();
            CameraShape(go.transform, v);

            var d = v.sockets.doors[0]; float half = -d.y; // the front wall, in front of the middle
            var door = go.AddComponent<Doorway>();
            string of = v.name.Substring(0, v.name.Length - 4);
            door.seed = Mathf.Abs(Mathf.RoundToInt(p.f.c.x * 10f) * 31 + Mathf.RoundToInt(p.f.c.y * 10f) * 17);
            door.room = "Rooms/" + of + "Room" + door.seed % roomsOf[of];
            door.kind = tea ? Doorway.Kind.Teahouse : shop ? Doorway.Kind.Shop : Doorway.Kind.Home;
            door.title = of + " at " + (-p.f.c.x).ToString("0") + " E, " + (-p.f.c.y).ToString("0") + " N";
            door.door = new Vector3(-d.x, d.z, half);
            float w = tea ? 9.84f : v.w, depth = half * 2f, top = v.sockets.roofTop > 0f ? v.sockets.roofTop : 3.6f * v.storeys + d.z;
            door.within = new Bounds(new Vector3(0, d.z + top * 0.5f, 0), new Vector3(w - 0.2f, top, depth - 0.3f));
            if (tea) { door.from = 7f; door.until = 23f; } else if (shop) { door.from = Hours(p).x; door.until = Hours(p).y; }

            // What keeps you out while it is shut.
            var stop = new GameObject("Shut").AddComponent<BoxCollider>(); stop.transform.SetParent(go.transform, false);
            stop.center = shop ? new Vector3(0, d.z + 1.31f, half + 0.02f) : new Vector3(-d.x, d.z + d.h * 0.5f, half - 0.12f);
            stop.size = shop ? new Vector3(v.w - 0.3f, 2.62f, 0.12f) : new Vector3(d.w, d.h, 0.16f);
            door.shut = stop;
            if (shop) door.boards = Boards(go.transform, v, half);
            else
            {
                string leaf = tea ? "leafTea" : d.w < 1.4f ? "leafSingle" : "leafDouble";
                var leaves = new List<Transform> { Leaf(go.transform, leaf, new Vector3(-d.x + d.w * 0.5f, d.z, half - 0.1f), 0f) };
                if (leaf != "leafSingle") leaves.Add(Leaf(go.transform, leaf, new Vector3(-d.x - d.w * 0.5f, d.z, half - 0.1f), 180f));
                door.leaves = leaves.ToArray();
            }
            // Nobody rides in.
            var no = new GameObject("Off the beast here"); no.transform.SetParent(go.transform, false);
            var zone = no.AddComponent<BoxCollider>(); zone.isTrigger = true; zone.center = new Vector3(0, d.z + 1.6f, 0.2f); zone.size = new Vector3(w - 0.4f, 3.2f, depth + 0.4f);
            no.AddComponent<NoRide>().why = shop ? "a shop" : "a door";
            opened++;
            return true;
        }

        /// <summary>
        /// The houses of a row stand so close that one's eaves run into the next one's wall. Nobody saw that while they were
        /// solid; whatever of a neighbour is inside an open building is cut out of it, from what is drawn and from what the camera minds.
        /// </summary>
        static void CutNeighbours(Transform root, int a, int b)
        {
            int cut = 0;
            foreach (Transform home in root)
            {
                var door = home.GetComponent<Doorway>(); if (door == null) continue;
                var v = kitVars.Find(o => o.name == home.name); float half = door.door.z, top = v.name == "teahouseOpen" ? 7.75f : v.floor + v.storeys * 3.2f, w = v.name == "teahouseOpen" ? 9.84f : v.w;
                var box = new Bounds(); box.SetMinMax(new Vector3(-w * 0.5f + 0.04f, v.floor, -half + 0.04f), new Vector3(w * 0.5f - 0.04f, top, half - 0.04f));
                foreach (Transform other in root)
                {
                    if (other == home || (other.position - home.position).sqrMagnitude > 900f) continue;
                    var made = new Dictionary<Mesh, Mesh>();
                    System.Func<Mesh, Transform, Mesh> trim = (mesh, t) =>
                    {
                        if (mesh == null) return null;
                        Mesh m; if (made.TryGetValue(mesh, out m)) return m;
                        m = Without(mesh, home.worldToLocalMatrix * t.localToWorldMatrix, box);
                        if (m != null) { m.name = "Cut " + a + "_" + b + "_" + cut++; AssetDatabase.CreateAsset(m, Out + "Tiles/" + m.name + ".asset"); }
                        return made[mesh] = m;
                    };
                    foreach (var f in other.GetComponentsInChildren<MeshFilter>(true)) { var m = trim(f.sharedMesh, f.transform); if (m != null) f.sharedMesh = m; }
                    foreach (var c in other.GetComponentsInChildren<MeshCollider>(true)) { var m = trim(c.sharedMesh, c.transform); if (m != null) c.sharedMesh = m; }
                }
            }
            if (cut > 0) report.Add("    tile " + a + "," + b + ": " + cut + " shapes of neighbouring houses cut back from inside open ones");
        }

        struct Corner { public Vector3 at, normal; public Vector4 tangent; public Vector2 uv; }

        /// <summary>A mesh without what of it lies in a box (`to`: from the mesh's frame to the box's); null when nothing does.</summary>
        static Mesh Without(Mesh mesh, Matrix4x4 to, Bounds box)
        {
            var at = mesh.vertices; var local = new Vector3[at.Length]; for (int i = 0; i < at.Length; i++) local[i] = to.MultiplyPoint3x4(at[i]);
            System.Func<int, int, int, bool> apart = (i, j, k) => { for (int x = 0; x < 3; x++) { float lo = Mathf.Min(local[i][x], Mathf.Min(local[j][x], local[k][x])), hi = Mathf.Max(local[i][x], Mathf.Max(local[j][x], local[k][x])); if (hi <= box.min[x] || lo >= box.max[x]) return true; } return false; };
            bool any = false; var subs = new List<int[]>(); for (int s = 0; s < mesh.subMeshCount; s++) { var t = mesh.GetTriangles(s); subs.Add(t); for (int i = 0; i < t.Length && !any; i += 3) any = !apart(t[i], t[i + 1], t[i + 2]); }
            if (!any) return null;
            var normals = mesh.normals; var tangents = mesh.tangents; var uvs = mesh.uv; var from = to.inverse;
            var v = new List<Vector3>(at); var n = new List<Vector3>(normals); var g = new List<Vector4>(tangents); var u = new List<Vector2>(uvs); var tris = new List<List<int>>();
            foreach (var t in subs)
            {
                var keep = new List<int>(); tris.Add(keep);
                for (int i = 0; i < t.Length; i += 3)
                {
                    if (apart(t[i], t[i + 1], t[i + 2])) { keep.Add(t[i]); keep.Add(t[i + 1]); keep.Add(t[i + 2]); continue; }
                    var rest = new List<Corner>();
                    for (int k = 0; k < 3; k++) { int c = t[i + k]; rest.Add(new Corner { at = local[c], normal = normals.Length > 0 ? normals[c] : Vector3.up, tangent = tangents.Length > 0 ? tangents[c] : Vector4.zero, uv = uvs.Length > 0 ? uvs[c] : Vector2.zero }); }
                    // Off with the part beyond each face of the box in turn (kept); what is left after all six was inside.
                    for (int x = 0; x < 3 && rest.Count > 2; x++)
                        foreach (bool high in new[] { false, true })
                        {
                            var outside = new List<Corner>(); var inside = new List<Corner>();
                            for (int k = 0; k < rest.Count; k++)
                            {
                                Corner p = rest[k], q = rest[(k + 1) % rest.Count]; float dp = high ? p.at[x] - box.max[x] : box.min[x] - p.at[x], dq = high ? q.at[x] - box.max[x] : box.min[x] - q.at[x];
                                (dp > 0 ? outside : inside).Add(p);
                                if (dp > 0 != dq > 0) { float m = dp / (dp - dq); var c = new Corner { at = Vector3.Lerp(p.at, q.at, m), normal = Vector3.Lerp(p.normal, q.normal, m), tangent = Vector4.Lerp(p.tangent, q.tangent, m), uv = Vector2.Lerp(p.uv, q.uv, m) }; outside.Add(c); inside.Add(c); }
                            }
                            if (outside.Count > 2)
                            {
                                int first = v.Count;
                                foreach (var c in outside) { v.Add(from.MultiplyPoint3x4(c.at)); if (normals.Length > 0) n.Add(c.normal); if (tangents.Length > 0) g.Add(c.tangent); if (uvs.Length > 0) u.Add(c.uv); }
                                for (int k = 2; k < outside.Count; k++) { keep.Add(first); keep.Add(first + k - 1); keep.Add(first + k); }
                            }
                            rest = inside; if (rest.Count < 3) break;
                        }
                }
            }
            var made = new Mesh { indexFormat = v.Count > 65000 ? UnityEngine.Rendering.IndexFormat.UInt32 : UnityEngine.Rendering.IndexFormat.UInt16 };
            made.SetVertices(v); if (n.Count > 0) made.SetNormals(n); if (g.Count > 0) made.SetTangents(g); if (u.Count > 0) made.SetUVs(0, u);
            made.subMeshCount = tris.Count; for (int s = 0; s < tris.Count; s++) made.SetTriangles(tris[s], s);
            made.RecalculateBounds(); return made;
        }

        static Transform Leaf(Transform on, string name, Vector3 hinge, float turn)
        {
            var v = kitVars.Find(o => o.name == name); if (v == null) { report.Add("    missing door leaf " + name); return null; }
            var pivot = new GameObject("Door leaf").transform; pivot.SetParent(on, false);
            pivot.localPosition = hinge; pivot.localRotation = Quaternion.Euler(0, turn, 0);
            var go = (GameObject)PrefabUtility.InstantiatePrefab(v.asset, pivot);
            PrefabUtility.UnpackPrefabInstance(go, PrefabUnpackMode.Completely, InteractionMode.AutomatedAction);
            foreach (var r in go.GetComponentsInChildren<MeshRenderer>())
            {
                var own = r.sharedMaterials;
                for (int i = 0; i < own.Length; i++) own[i] = (own[i] != null ? KitMaterial(own[i].name) : null) ?? kitMat;
                r.sharedMaterials = own;
            }
            return pivot;
        }

        static Renderer Boards(Transform on, KitStreet.Variant v, float half)
        {
            string path = Out + "Boards " + v.name + ".asset"; var mesh = AssetDatabase.LoadAssetAtPath<Mesh>(path);
            if (mesh == null)
            {
                var verts = new List<Vector3>(); var uvs = new List<Vector2>(); var tris = new List<int>();
                Hull(Matrix4x4.identity, new Vector3(0, v.floor, half + 0.02f), new Vector2(v.w - 0.3f, 0.07f), new Vector2(v.w - 0.3f, 0.07f), 2.62f, 2f, verts, uvs, tris);
                mesh = new Mesh { name = "Boards " + v.name }; mesh.SetVertices(verts); mesh.SetUVs(0, uvs); mesh.SetTriangles(tris, 0);
                mesh.RecalculateNormals(); mesh.RecalculateTangents(); mesh.RecalculateBounds();
                AssetDatabase.CreateAsset(mesh, path);
            }
            var go = new GameObject("Boards", typeof(MeshFilter), typeof(MeshRenderer)); go.transform.SetParent(on, false);
            go.GetComponent<MeshFilter>().sharedMesh = mesh; var r = go.GetComponent<MeshRenderer>();
            Material boards; r.sharedMaterial = mmMats.TryGetValue("mm_doorsShutters", out boards) ? boards : kitMat; r.enabled = false;
            return r;
        }
    }
}
