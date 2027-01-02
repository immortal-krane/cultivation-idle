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
        internal const string RoomDir = SharedDir + "Resources/Rooms/";
        /// <summary>The rooms there are for each building, by what each room is for ("": a home or a shop).</summary>
        static readonly Dictionary<string, List<string>> roomsOf = new Dictionary<string, List<string>>();
        /// <summary>The same building under another roof has the same rooms.</summary>
        static readonly Dictionary<string, string> SameInside = new Dictionary<string, string> { { "sectHallSideGreen", "sectHallSide" }, { "scriptureTowerGreen", "scriptureTower" } };
        static readonly HashSet<string> caverns = new HashSet<string>();
        static int opened;

        static Vector3 ToUnity(float x, float y, float z) { return new Vector3(-x, z, -y); }

        /// <summary>The open version of a building, or null.</summary>
        static KitStreet.Variant OpenOf(KitPick p)
        {
            string name = p.v != null ? p.v.name : p.model != null ? p.model.name : p.f.model;
            if (p.closed) return null;
            return name != null ? kitVars.Find(v => v.name == name + "Open") : null;
        }

        /// <summary>Only the rooms and caverns, from the kit as it is now: to look at one again without building the world.
        /// The world must still be built after a change to a door or to where a room stands.</summary>
        [MenuItem("Ascendant Dao/World/Make the rooms again")]
        public static void RoomsAgain()
        {
            var log = new List<string>(); KitStreet.CopyKit(log); kitVars = KitStreet.LoadVariants(log); kitMat = KitStreet.SharedMaterial(); LoadMaterials(); Rooms(); AssetDatabase.SaveAssets();
        }

        /// <summary>Every room model as a prefab: its furniture, what stops you, where its people may be and its lamps.</summary>
        static void Rooms()
        {
            roomsOf.Clear(); caverns.Clear(); opened = 0; upDressed = upFloors = 0; pieceSize.Clear();
            System.IO.Directory.CreateDirectory(RoomDir);
            AssetDatabase.Refresh(); Pieces(); // HouseDeal.cs: the upper floors are measured for them
            foreach (var v in kitVars)
            {
                int at = v.name.IndexOf("Room");
                bool cavern = v.kit == "cavern"; if (!cavern && (v.kit != "room" || at < 0)) continue;
                var go = (GameObject)PrefabUtility.InstantiatePrefab(v.asset);
                PrefabUtility.UnpackPrefabInstance(go, PrefabUnpackMode.Completely, InteractionMode.AutomatedAction);
                go.name = v.name;
                Mesh shell = null; // a cavern is stood on as it is drawn
                if (cavern) foreach (var f in go.GetComponentsInChildren<MeshFilter>()) if (f.name.StartsWith("COL_")) { shell = f.sharedMesh; Object.DestroyImmediate(f.gameObject); break; }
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
                if (shell != null) solid.AddComponent<MeshCollider>().sharedMesh = shell;
                solid.SetActive(false); // Doorway.cs turns it the right way round for a mirrored house, then on
                var plan = go.AddComponent<RoomPlan>(); plan.solid = solid; var places = new List<RoomPlan.Place>(); var lamps = new List<Light>(); var sky = new List<Light>();
                foreach (var s in v.sockets.spots)
                {
                    float f = s.face * Mathf.Deg2Rad; var way = new Vector3[s.way != null ? s.way.Length / 2 : 0];
                    for (int i = 0; i < way.Length; i++) way[i] = ToUnity(s.way[i * 2], s.way[i * 2 + 1], v.floor > 0f ? v.floor : cavern ? Mathf.Min(0f, s.act == "sleep" ? s.z - 0.2f : s.z) /* a cavern whose floor lies lower than its door */ : FloorOf(v));
                    places.Add(new RoomPlan.Place { act = s.act, look = s.look, id = s.id, kind = s.kind, at = ToUnity(s.x, s.y, s.z), facing = new Vector3(-Mathf.Sin(f), 0, Mathf.Cos(f)), way = way });
                }
                // What can be used in it, by its name: where one stands for it (School.Stands).
                if (v.sockets.things != null) foreach (var t in v.sockets.things)
                    {
                        var to = t.stand != null && t.stand.Length > 2 ? t.stand : t.at; if (to == null || to.Length < 3 || places.Exists(q => q.act == "use" && q.look == t.id)) continue;
                        float f = t.face * Mathf.Deg2Rad; places.Add(new RoomPlan.Place { act = "use", look = t.id, at = ToUnity(to[0], to[1], to[2]), facing = new Vector3(-Mathf.Sin(f), 0, Mathf.Cos(f)), way = new Vector3[0] });
                    }
                foreach (var l in v.sockets.lights)
                {
                    var lamp = new GameObject("Lamp").AddComponent<Light>(); lamp.transform.SetParent(go.transform, false);
                    lamp.transform.localPosition = ToUnity(l.x, l.y, l.z);
                    lamp.type = LightType.Point; lamp.range = l.reach; lamp.color = new Color(1f, 0.8f, 0.55f); lamp.shadows = LightShadows.None; (l.day ? sky : lamps).Add(lamp);
                }
                plan.places = places.ToArray(); plan.lamps = lamps.ToArray(); plan.skylights = sky.ToArray();
                if (!cavern) DressUpstairs(go, v, v.name.Substring(0, at)); // UpperRooms.cs
                PrefabUtility.SaveAsPrefabAsset(go, RoomDir + v.name + ".prefab");
                Object.DestroyImmediate(go); if (cavern) { caverns.Add(v.name); continue; }
                string of = v.name.Substring(0, at); List<string> rooms; if (!roomsOf.TryGetValue(of, out rooms)) roomsOf[of] = rooms = new List<string>();
                int which = int.Parse(v.name.Substring(at + 4)); while (rooms.Count <= which) rooms.Add("");
                rooms[which] = v.sockets.use ?? "";
            }
            int all = 0, will = 0; var shut = new SortedDictionary<string, int>();
            foreach (var p in kitPicks)
            {
                if (!InCity(p.f.c) || p.v != null && p.v.kit != "res" && p.v.kit != "shop" || p.v == null && (p.model == null || p.model.name == "memorialArch")) continue;
                all++; if (OpenOf(p) != null) { will++; continue; }
                string name = p.v != null ? p.v.name : p.model.name; int n; shut.TryGetValue(name, out n); shut[name] = n + 1;
            }
            var closed = new System.Text.StringBuilder("  insides: still scenery in the city:"); foreach (var kv in shut) closed.Append(" " + kv.Key + " " + kv.Value); report.Add(closed.ToString());
            var uses = new SortedDictionary<string, int>();
            foreach (var p in kitPicks) if (InCity(p.f.c) && (p.v == null || p.v.kit == "res" || p.v.kit == "shop")) { string k = p.f.cat + ": " + (p.v != null ? p.v.name : p.model.name); int n; uses.TryGetValue(k, out n); uses[k] = n + 1; }
            var line = new System.Text.StringBuilder("  what stands on which plots:"); foreach (var kv in uses) line.Append(" " + kv.Key + " " + kv.Value + ";"); report.Add(line.ToString());
            // And outside the wall, place by place.
            var towns = new SortedDictionary<string, int[]>(); var kept = new SortedDictionary<string, SortedDictionary<string, int>>();
            foreach (var p in kitPicks)
            {
                string name = p.v != null ? p.v.name : p.model != null ? p.model.name : null;
                if (InCity(p.f.c) || InSect(p.f.c) || name == null || p.v != null && p.v.kit != "res" && p.v.kit != "shop" && name != "countryStore" || p.v == null && name == "memorialArch") continue;
                string at = "farms, roads and gate suburbs"; foreach (var v in villages) if (Vector2.Distance(v.c, p.f.c) < v.rad * 1.5f + 20f) at = v.name;
                int[] n; if (!towns.TryGetValue(at, out n)) { towns[at] = n = new int[2]; kept[at] = new SortedDictionary<string, int>(); }
                n[1]++; if (OpenOf(p) != null) { n[0]++; continue; }
                int c; kept[at].TryGetValue(name, out c); kept[at][name] = c + 1;
            }
            foreach (var kv in towns) { var not = new System.Text.StringBuilder(); foreach (var o in kept[kv.Key]) not.Append(" " + o.Key + " " + o.Value); report.Add("  insides: " + kv.Key + ": " + kv.Value[0] + " of " + kv.Value[1] + " buildings can be gone into" + (not.Length > 0 ? "; scenery:" + not : "")); }
            int halls = 0, open = 0; foreach (var p in kitPicks) if (p.f.use != null && InSect(p.f.c)) { halls++; if (OpenOf(p) != null) open++; }
            report.Add("  insides: the sect: " + open + " of " + halls + " halls, dormitories and towers can be gone into");
            DealHouses(); // HouseDeal.cs
            report.Add("  upstairs: " + upDressed + " of " + upFloors + " upper floors of the rooms get something of their own");
            report.Add("  insides: " + roomsOf.Count + " kinds of building have rooms; in Cloudrest " + will + " of " + all + " buildings can be gone into");
        }

        /// <summary>The ground floor of the building a room belongs to.</summary>
        static float FloorOf(KitStreet.Variant room)
        {
            int at = room.name.IndexOf("Room"); var v = kitVars.Find(o => o.name == room.name.Substring(0, at) + "Open");
            if (Deep(v)) foreach (var s in v.sockets.insides) if (s.room == int.Parse(room.name.Substring(at + 4))) return EntryOf(s).z;
            return v != null ? v.floor : 0f;
        }

        /// <summary>The room a building keeps: one made for what it is (a barracks, a hall, an office), otherwise one of the ordinary ones.</summary>
        static int RoomOf(string of, Foot f, int seed)
        {
            string cat = f.cat, use = f.use != null ? f.use : cat == "guard" ? "guard" : cat == "cultivation" ? "hall" : cat == "government" ? "office" : "";
            var rooms = roomsOf[of]; var fit = new List<int>();
            for (int i = 0; i < rooms.Count; i++) if (rooms[i] == use) fit.Add(i);
            if (fit.Count == 0) for (int i = 0; i < rooms.Count; i++) if (rooms[i] == "") fit.Add(i);
            if (fit.Count == 0) { if (use.Length > 0) report.Add("    insides: no room for " + of + " as " + use); for (int i = 0; i < rooms.Count; i++) fit.Add(i); } // every one of its rooms is for something (a dormitory, a hall): any of them
            return fit[seed % fit.Count];
        }

        /// <summary>A building with its door, where it is one of the open ones; false: draw it closed.</summary>
        static bool OpenBuilding(Transform root, KitPick p)
        {
            var v = OpenOf(p); if (v == null) return false;
            if (Deep(v)) return GreatBuilding(root, p, v);
            if (v.sockets.doors == null || v.sockets.doors.Length == 0) { report.Add("    insides: " + v.name + " has no door: drawn closed"); return false; }
            string of = v.name.Substring(0, v.name.Length - 4);
            bool tea = of == "teahouse", inn = of == "inn", eat = of == "restaurant", shop = v.kit == "shop", great = v.kit == "land"; string same; if (SameInside.TryGetValue(of, out same)) of = same;
            var go = KitStreet.Place(root, v, kitMat, p.at, p.yaw, false);
            if (inn) go.transform.localScale = Vector3.one * (p.sx / 1.19f); // lodging.py K
            else if (eat) go.transform.localScale = Vector3.one * (p.sx * 9.1f / 14f); // eatery.py K
            else if (!tea) go.transform.localScale = new Vector3(p.mirror ? -p.sx : p.sx, HeightOf(p), p.sz);
            go.GetComponent<LODGroup>().RecalculateBounds();
            CameraShape(go.transform, v); WardRoof(go, p); Weathered(go, p); PutOut(go, p); // HouseWear.cs

            var d = v.sockets.doors[0]; float half = -d.y; // the front wall, in front of the middle
            var door = go.AddComponent<Doorway>(); door.left = LeftHouse(p);
            door.seed = Mathf.Abs(Mathf.RoundToInt(p.f.c.x * 10f) * 31 + Mathf.RoundToInt(p.f.c.y * 10f) * 17);
            int room = RoomOf(of, p.f, door.seed); door.room = "Rooms/" + of + "Room" + room; door.use = roomsOf[of][room];
            door.kind = tea || eat ? Doorway.Kind.Teahouse /* a keeper, and a guest to every seat */ : inn ? Doorway.Kind.Inn : shop ? Doorway.Kind.Shop : Doorway.Kind.Home;
            door.trade = p.f.cat ?? ""; door.deal = DealOf(p); door.became = BecameOf(p); door.title = v.name.Substring(0, v.name.Length - 4) + (great ? " (" + door.use + ")" : "") + " at " + (-p.f.c.x).ToString("0") + " E, " + (-p.f.c.y).ToString("0") + " N";
            door.door = new Vector3(-d.x, d.z, half);
            float w = tea ? 9.84f : v.w, depth = half * 2f, top = v.sockets.roofTop > 0f ? v.sockets.roofTop : 3.6f * v.storeys + d.z;
            door.within = new Bounds(new Vector3(0, d.z + top * 0.5f, 0), new Vector3(w - 0.2f, top, depth - 0.3f));
            if (v.sockets.within != null && v.sockets.within.Length > 0)
            {
                var b = v.sockets.within[0]; Vector3 lo = ToUnity(b.x0, b.y0, b.z0), hi = ToUnity(b.x1, b.y1, b.z1);
                door.within = new Bounds((lo + hi) * 0.5f, new Vector3(Mathf.Abs(hi.x - lo.x) - 0.2f, hi.y - lo.y, Mathf.Abs(hi.z - lo.z) - 0.3f));
            }
            if (tea || eat) { door.from = 7f; door.until = 23f; } else if (inn) { door.from = 5f; door.until = 23.95f; } else if (shop) { door.from = Hours(p).x; door.until = Hours(p).y; } else if (great) { door.from = 5f; door.until = 22f; } // the sect rises early

            // What keeps you out while it is shut.
            var stop = new GameObject("Shut").AddComponent<BoxCollider>(); stop.transform.SetParent(go.transform, false);
            stop.center = shop ? new Vector3(0, d.z + 1.31f, half + 0.02f) : new Vector3(-d.x, d.z + d.h * 0.5f, half - 0.12f);
            stop.size = shop ? new Vector3(v.w - 0.3f, 2.62f, 0.12f) : new Vector3(d.w, d.h, 0.16f);
            door.shut = stop;
            if (shop) door.boards = Boards(go.transform, v, half);
            else
            {
                string leaf = of == "countryStore" ? "leafSingle" /* a granary's are of plank */ : great ? "leafHall" : tea ? "leafTea" : inn ? "leafInn" : d.w < 1.4f ? "leafSingle" : "leafDouble";
                var leaves = new List<Transform> { Leaf(go.transform, leaf, new Vector3(-d.x + d.w * 0.5f, d.z, half - 0.1f), 0f) };
                if (leaf != "leafSingle" || great) leaves.Add(Leaf(go.transform, leaf, new Vector3(-d.x - d.w * 0.5f, d.z, half - 0.1f), 180f));
                if (great) foreach (var l in leaves) l.localScale = leaf == "leafSingle" ? new Vector3(d.w * 0.5f / 1.1f, d.h / 2.3f, 1f) : new Vector3(d.w * 0.5f, d.h / 3f, 1f); // one pattern of leaf, made to each doorway
                door.leaves = leaves.ToArray();
                // Far off, where the plain model has no doorway, the leaves go with the rest of the near one.
                var group = go.GetComponent<LODGroup>(); var lods = group.GetLODs(); var hung = new List<Renderer>(); foreach (var l in leaves) hung.AddRange(l.GetComponentsInChildren<Renderer>());
                for (int i = 0; i < 2 && i < lods.Length; i++) { var rs = new List<Renderer>(lods[i].renderers); rs.AddRange(hung); lods[i].renderers = rs.ToArray(); }
                group.SetLODs(lods);
            }
            // Nobody rides in.
            var no = new GameObject("Off the beast here"); no.transform.SetParent(go.transform, false);
            var zone = no.AddComponent<BoxCollider>(); zone.isTrigger = true; zone.center = new Vector3(0, d.z + 1.6f, door.within.center.z + 0.2f); zone.size = new Vector3(door.within.size.x - 0.2f, 3.2f, door.within.size.z + 0.7f);
            no.AddComponent<NoRide>().why = shop ? "a shop" : "a door";
            opened++;
            return true;
        }

        /// <summary>A mirrored house's boxes are turned to the same place by hand: a box cannot be mirrored, and the game would say so of each as it loads.</summary>
        static void Unmirror(Transform root)
        {
            foreach (var c in root.GetComponentsInChildren<BoxCollider>(true))
            {
                var t = c.transform; if (t.lossyScale.x >= 0f || t.childCount > 0 || t.GetComponent<Renderer>() != null) continue;
                var all = t.GetComponents<BoxCollider>(); if (all[0] != c || t.GetComponents<Collider>().Length != all.Length) continue;
                var s = t.localScale; s.x = -s.x; t.localScale = s;
                foreach (var o in all) { var at = o.center; at.x = -at.x; o.center = at; }
            }
        }

        /// <summary>
        /// The houses of a row stand so close that one's eaves run into the next one's wall. Nobody saw that while they were
        /// solid; whatever of a neighbour comes through into an open building's rooms is cut out of it: from its near model (from
        /// in there one never sees another), and from its outline for the camera, which after that is the middle model's.
        /// </summary>
        static void CutNeighbours(Transform root, int a, int b)
        {
            Unmirror(root);
            int cut = 0; var near = new Dictionary<Transform, MeshFilter>(); var plain = new Dictionary<Transform, MeshFilter>();
            foreach (Transform t in root) foreach (var f in t.GetComponentsInChildren<MeshFilter>()) if (f.name.EndsWith("_LOD0")) near[t] = f; else if (f.name.EndsWith("_LOD1")) plain[t] = f;
            foreach (Transform home in root)
            {
                var door = home.GetComponent<Doorway>(); if (door == null) continue;
                var v = kitVars.Find(o => o.name == home.name); bool whole = door.kind == Doorway.Kind.Teahouse || door.kind == Doorway.Kind.Inn || v.kit == "land";
                // To the walls' inner faces; a shop's front is open.
                var box = new Bounds(); Vector3 lo = door.within.min, hi = door.within.max;
                box.SetMinMax(new Vector3(lo.x + 0.09f, door.door.y, lo.z + 0.04f), new Vector3(hi.x - 0.09f, whole ? hi.y - 0.1f : v.floor + v.storeys * 3.2f - 0.05f, hi.z + (door.kind == Doorway.Kind.Shop ? 0.1f : -0.04f)));
                var about = new Bounds(home.TransformPoint(box.center), Vector3.zero);
                for (int k = 0; k < 8; k++) about.Encapsulate(home.TransformPoint(box.center + Vector3.Scale(box.extents, new Vector3((k & 1) * 2 - 1, (k & 2) - 1, (k & 4) / 2 - 1))));
                foreach (Transform other in root)
                {
                    MeshFilter f; if (other == home || !near.TryGetValue(other, out f) || !f.GetComponent<Renderer>().bounds.Intersects(about)) continue;
                    System.Func<Mesh, Transform, Mesh> trim = (mesh, t) =>
                    {
                        var m = Without(mesh, home.worldToLocalMatrix * t.localToWorldMatrix, box); if (m == null) return null;
                        m.name = "Cut " + a + "_" + b + "_" + cut++; AssetDatabase.CreateAsset(m, Out + "Tiles/" + m.name + ".asset"); return m;
                    };
                    var kept = trim(f.sharedMesh, f.transform); if (kept == null) continue;
                    if (AssetDatabase.GetAssetPath(f.sharedMesh).Contains("/Cut ")) AssetDatabase.DeleteAsset(AssetDatabase.GetAssetPath(f.sharedMesh)); // cut once already, for the house on its other side
                    f.sharedMesh = kept;
                    MeshFilter far; if (!plain.TryGetValue(other, out far)) continue;
                    foreach (var c in other.GetComponentsInChildren<MeshCollider>(true))
                    {
                        if (c.convex) continue; // a stair
                        var was = c.sharedMesh; bool again = was != null && AssetDatabase.GetAssetPath(was).Contains("/Cut ");
                        c.sharedMesh = trim(again ? was : far.sharedMesh, c.transform) ?? (again ? was : far.sharedMesh);
                        if (again && c.sharedMesh != was) AssetDatabase.DeleteAsset(AssetDatabase.GetAssetPath(was));
                    }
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
            string path = SharedDir + "Boards " + v.name + ".asset"; var mesh = AssetDatabase.LoadAssetAtPath<Mesh>(path);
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
