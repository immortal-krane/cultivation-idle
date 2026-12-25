// The cave abode's hall as a prefab the game brings in (Scripts/Game/AbodeHome.cs): the kit's hall (art/blender/steamkit/abode.py),
// and in it one of every furniture kind at its real size (shared/layout/abode.json). A kind with no model stands as a plain
// block and is named in unity/out/abode-hall.txt. No land is built again for it.
using System.Collections.Generic;
using System.IO;
using AscendantDao.Crossplay;
using AscendantDao.Game;
using UnityEditor;
using UnityEngine;

namespace AscendantDao.EditorTools
{
    public static class AbodeHall
    {
        const string Home = "Assets/World/Abode/";

        [MenuItem("Ascendant Dao/World/Make the cave abode")]
        public static void Make()
        {
            var report = new List<string>(); var shared = JsonValue.Parse(File.ReadAllText("Assets/StreamingAssets/shared/layout/abode.json"));
            float d = (float)shared["room"]["d"].Number, ez = (float)shared["room"]["entry"]["z"].Number;
            Directory.CreateDirectory(Home + "Resources/Rooms"); AssetDatabase.Refresh();
            var plain = Paint("abode-no-model", "#8a7a66", 0.1f);

            // The room is the kit's own (art/blender/steamkit/abode.py), as "Make the rooms again" left it. Nothing is made without it.
            var hall = AssetDatabase.LoadAssetAtPath<GameObject>(FoothillsBuilder.RoomDir + "cavernAbode.prefab");
            if (hall == null) { Tell("NOT MADE: there is no cavernAbode among the rooms. Build the kit with --set abode, then \"Make the rooms again\", then this."); return; }
            var root = Object.Instantiate(hall); root.name = "abodeHall"; var plan = root.GetComponent<RoomPlan>();
            // Its way in and out must be where the website has them, or furniture could be set across it.
            Vector3 arrive = Vector3.zero, leave = Vector3.zero; foreach (var p in plan.places) { if (p.act == "arrive") arrive = p.at; else if (p.act == "leave") leave = p.at; }
            if (Mathf.Abs(arrive.x) > 0.05f || Mathf.Abs(arrive.z + ez) > 0.05f || leave.z < d / 2) { Object.DestroyImmediate(root); Tell("NOT MADE: one comes in at " + arrive + " and leaves at " + leave + ", and the website's way in is at " + -ez); return; }
            // The website's door is in the wall at -z; a cavern is left towards +z (Underground.cs). So its floor is turned about.
            var room = new GameObject("Room").transform; room.SetParent(root.transform, false); room.localRotation = Quaternion.Euler(0, 180f, 0);

            var store = new GameObject("Furniture").transform; store.SetParent(room, false); var kinds = new List<string>(); var templates = new List<GameObject>();
            foreach (var kind in shared["furniture"].Keys)
            {
                var def = shared["furniture"][kind]; var size = new Vector3((float)def["w"].Number, (float)def["h"].Number, (float)def["d"].Number);
                var t = new GameObject(kind); t.transform.SetParent(store, false); var model = AssetDatabase.LoadAssetAtPath<GameObject>("Assets/Models/" + (kind == "cauldron" ? "buildings/" : "furniture/") + kind + ".gltf");
                if (model == null) { Block(t.transform, Vector3.up * size.y / 2, size, plain); report.Add("no model: " + kind); }
                else
                {
                    // Fitted inside its footprint and height, on the floor, as the website fits it (RoomMode.tsx, loadModel): not by its height alone.
                    var inst = (GameObject)PrefabUtility.InstantiatePrefab(model); inst.transform.SetPositionAndRotation(Vector3.zero, Quaternion.Euler(0, 180f, 0) * inst.transform.rotation);
                    // A generator's model faces +z and the room's pieces face the door, at -z: turned half round before it is measured, as the website does.
                    var box = SceneBuilder.BoundsOf(inst);
                    float s = Mathf.Min(size.x / Mathf.Max(0.01f, box.size.x), size.z / Mathf.Max(0.01f, box.size.z), size.y / Mathf.Max(0.01f, box.size.y));
                    inst.transform.SetParent(t.transform, false); inst.transform.localScale *= s; inst.transform.localPosition = new Vector3(-box.center.x * s, -box.min.y * s, -box.center.z * s);
                }
                // What stops them is the footprint the website counts, so the way through is the same way.
                if (def["solid"].Bool) { var c = t.AddComponent<BoxCollider>(); c.size = size; c.center = Vector3.up * size.y / 2; }
                t.SetActive(false); kinds.Add(kind); templates.Add(t);
            }

            var abode = root.AddComponent<Abode>(); abode.room = room; abode.kinds = kinds.ToArray(); abode.templates = templates.ToArray();
            PrefabUtility.SaveAsPrefabAsset(root, Home + "Resources/Rooms/abodeHall.prefab"); Object.DestroyImmediate(root); AssetDatabase.SaveAssets();
            report.Insert(0, "The cave abode's hall: " + kinds.Count + " furniture kinds, " + report.Count + " with no model"); File.WriteAllLines("../out/abode-hall.txt", report); Debug.Log("[AbodeHall] " + report[0]);
        }

        static void Tell(string wrong) { File.WriteAllText("../out/abode-hall.txt", wrong + "\n"); Debug.LogError("[AbodeHall] " + wrong); }

        /// <summary>Furniture under a metre and a half every way: seen small, so its picture is kept at 512 (ModelTextures.cs).</summary>
        static readonly HashSet<string> little = new HashSet<string> { "stand", "teaPuppet", "guqin", "spiritPine", "starFragment", "willowVase", "magpieBridge", "lotusLantern", "jadeRabbit", "chrysanthemum", "cushion", "incense", "plant", "nest", "glyphStone" };
        public static bool Little(string path)
        {
            int at = path.IndexOf("/furniture/"); if (at < 0) return false; string name = Path.GetFileNameWithoutExtension(path.Substring(at + 11)); int end = name.IndexOfAny(new[] { '_', '-', '.' }); return little.Contains(end < 0 ? name : name.Substring(0, end));
        }

        static void Block(Transform parent, Vector3 at, Vector3 size, Material m)
        {
            var go = GameObject.CreatePrimitive(PrimitiveType.Cube); go.name = "No model yet"; go.transform.SetParent(parent, false); go.transform.localPosition = at; go.transform.localScale = size;
            go.GetComponent<MeshRenderer>().sharedMaterial = m; Object.DestroyImmediate(go.GetComponent<BoxCollider>());
        }

        static Material Paint(string name, string hex, float smooth)
        {
            string path = Home + name + ".mat"; var m = AssetDatabase.LoadAssetAtPath<Material>(path); if (m != null) return m;
            Color c; ColorUtility.TryParseHtmlString(hex, out c); m = new Material(Shader.Find("Universal Render Pipeline/Lit")) { name = name, enableInstancing = true }; m.SetColor("_BaseColor", c); m.SetFloat("_Smoothness", smooth);
            AssetDatabase.CreateAsset(m, path); return m;
        }
    }
}
