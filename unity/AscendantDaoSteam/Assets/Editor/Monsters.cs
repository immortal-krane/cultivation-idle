// The website's monsters as the Steam world meets them: each model at a size a real beast might have, its middle on the ground,
// its bones' clips if it has any and its own way of bending if not (Shaders/Beast.shader). One prefab each under Resources, so
// a hunting ground brings in only what lives there (Hunts.cs). Names and kinds are the website's; only the sizes are set here,
// and they are looks alone: what a beast can do and what it pays is the engine's.
using System.Collections.Generic;
using System.IO;
using AscendantDao.Game;
using UnityEditor;
using UnityEngine;

namespace AscendantDao.EditorTools
{
    public static class Monsters
    {
        const string Dir = "Assets/World/Built/Common/Resources/Monsters/", Parts = "Assets/World/Built/Common/Monsters/";

        sealed class Make { public float tall, deep; public Beast.Plan plan; public Beast.Way way; public float hover, glow; }

        // Metres: `tall` how high it stands, or `deep` how long it is from nose to tail, whichever one thinks of it by.
        static Make Legs(Beast.Way way, float tall = 0f, float deep = 0f) { return new Make { tall = tall, deep = deep, way = way }; }
        static Make Coils(Beast.Way way, float tall = 0f, float deep = 0f) { return new Make { tall = tall, deep = deep, plan = Beast.Plan.Slither, way = way }; }
        static Make Wings(float tall, float hover, Beast.Way way = Beast.Way.Prowls) { return new Make { tall = tall, hover = hover, plan = Beast.Plan.Wings, way = way }; }
        static Make Spirit(float tall, float hover, float glow) { return new Make { tall = tall, hover = hover, glow = glow, plan = Beast.Plan.Hem, way = Beast.Way.Prowls }; }
        static Make Man(float tall) { return new Make { tall = tall, plan = Beast.Plan.Bones, way = Beast.Way.Keeps }; }

        static readonly Dictionary<string, Make> All = new Dictionary<string, Make>
        {
            // The Azure Dragon Foothills
            { "spiritRabbit", Legs(Beast.Way.Grazes, 0.5f) }, { "greyWolf", Legs(Beast.Way.Prowls, 0f, 1.6f) }, { "greenSerpent", Coils(Beast.Way.Prowls, 0f, 1.4f) },
            { "ironbackBoar", Legs(Beast.Way.Grazes, 0f, 2.1f) }, { "rogueCultivator", Man(1.8f) }, { "moonshadowWolfKing", Legs(Beast.Way.Prowls, 0f, 3.2f) },
            // Willowmere Plains
            { "paddyCrab", Legs(Beast.Way.Grazes, 0f, 0.8f) }, { "willowGoose", Legs(Beast.Way.Grazes, 0.95f) }, { "waterBuffalo", Legs(Beast.Way.Grazes, 0f, 2.8f) },
            { "walkingScarecrow", Man(2f) }, { "goldenCarpKing", Coils(Beast.Way.Swims, 0f, 3.6f) },
            // Blackwind Marsh
            { "marshToad", Legs(Beast.Way.Swims, 0f, 1.3f) }, { "blackwindPython", Coils(Beast.Way.Swims, 0f, 3f) }, { "corpseSpider", Legs(Beast.Way.Prowls, 0f, 2.4f) },
            { "bloodMoonDisciple", Man(1.78f) }, { "blackwaterCrocKing", Legs(Beast.Way.Swims, 0f, 6f) },
            // The Ember Wastes
            { "emberScorpion", Legs(Beast.Way.Prowls, 0f, 2.2f) }, { "flameWisp", Spirit(1.4f, 0.5f, 0.5f) }, { "scorchGolem", Man(3.2f) },
            { "ashenCultivator", Man(1.82f) }, { "salamanderKing", Legs(Beast.Way.Prowls, 0f, 5.5f) },
            // Frostpeak
            { "frostWolf", Legs(Beast.Way.Prowls, 0f, 2.1f) }, { "thunderEagle", Wings(1.9f, 0.45f) }, { "iceWraith", Spirit(2.3f, 0.3f, 0.2f) },
            { "yetiElder", Man(3.2f) }, { "frostWyrm", Coils(Beast.Way.Prowls, 0f, 8f) },
            // The Leviathan Coast
            { "tideSerpent", Coils(Beast.Way.Swims, 3f) }, { "demonicElder", Man(1.9f) }, { "abyssalLeviathan", Coils(Beast.Way.Swims, 0f, 9f) },
            // The Valley of Weeping Souls
            { "wailingGhost", Spirit(1.8f, 0.3f, 0.2f) }, { "soulMoth", Wings(1.1f, 0.6f, Beast.Way.Grazes) }, { "hollowArmor", Man(2.1f) }, { "ghostKing", Spirit(3.6f, 0.25f, 0.2f) },
            // The Venom Jungle
            { "venomFrog", Legs(Beast.Way.Swims, 0f, 1.2f) }, { "guCentipede", Coils(Beast.Way.Prowls, 0f, 2.2f) }, { "jungleShaman", Man(1.7f) }, { "venomMother", Legs(Beast.Way.Prowls, 3f) },
            // The Fallen Battlefield
            { "revenantSoldier", Man(1.85f) }, { "godbloodWraith", Spirit(2.8f, 0.3f, 0.2f) }, { "fallenGeneral", Legs(Beast.Way.Keeps, 2.9f) }, { "godCorpse", Man(6.5f) },
            // The Red Dust road
            { "dustJackal", Legs(Beast.Way.Prowls, 0f, 1.3f) }, { "roadBandit", Man(1.8f) }, { "sandViper", Coils(Beast.Way.Prowls, 0f, 1.5f) },
            { "counterfeitImmortal", Man(1.85f) }, { "banditCaptain", Man(1.9f) }, { "tollKing", Man(2.3f) },
            // Kunlun
            { "stonehornRam", Legs(Beast.Way.Grazes, 1.5f) }, { "ruinSentinel", Man(2.6f) }, { "highlandVulture", Wings(1.3f, 0.45f) },
            { "unquietDisciple", Man(1.78f) }, { "brokenSwordPatriarch", Man(2.3f) },
            // The Mirage Sands
            { "glassScorpion", Legs(Beast.Way.Prowls, 0f, 2.4f) }, { "mirageFox", Legs(Beast.Way.Prowls, 0.95f) }, { "duneWurm", Coils(Beast.Way.Prowls, 4f) },
            { "tombGuardian", Man(2.4f) }, { "sandQueen", Man(2.5f) },
            // The Thousand Isles
            { "coralCrab", Legs(Beast.Way.Swims, 0f, 2.2f) }, { "reefShark", Coils(Beast.Way.Swims, 0f, 3.2f) }, { "pearlDiver", Man(1.7f) },
            { "islePirate", Man(1.85f) }, { "isleTurtle", Legs(Beast.Way.Swims, 0f, 6f) },
            // The Ghostlight Fens
            { "fenLight", Spirit(0.9f, 0.5f, 0.6f) }, { "mireLeech", Coils(Beast.Way.Swims, 0f, 1.6f) }, { "bogCorpse", Man(1.8f) }, { "paleBride", Man(1.75f) }, { "lanternKeeper", Man(2.3f) },
            // Cloudpiercer
            { "cloudCrane", Wings(1.7f, 0f, Beast.Way.Grazes) }, { "snowLeopard", Legs(Beast.Way.Prowls, 1.35f) }, { "failedAscendant", Man(1.9f) }, { "cliffApe", Legs(Beast.Way.Keeps, 3.4f) }, { "stairGatekeeper", Man(3.2f) },
            // The Southern Wilds
            { "ancientTusker", Legs(Beast.Way.Grazes, 0f, 7f) }, { "canopyWeaver", Legs(Beast.Way.Prowls, 0f, 4.5f) }, { "shadowTiger", Legs(Beast.Way.Prowls, 0f, 3.2f) },
            { "walkingElder", Legs(Beast.Way.Keeps, 4f) }, { "whiteStag", Legs(Beast.Way.Grazes, 4f) },
        };

        /// <summary>Each land's terror (data/terrors.ts): grown from its lord, whose model it wears, this much larger.</summary>
        static readonly Dictionary<string, string> Terrors = new Dictionary<string, string>
        {
            { "azureFoothills", "moonshadowWolfKing" }, { "willowmere", "goldenCarpKing" }, { "blackwindMarsh", "blackwaterCrocKing" }, { "redDust", "tollKing" },
            { "emberWastes", "salamanderKing" }, { "frostpeak", "frostWyrm" }, { "kunlun", "brokenSwordPatriarch" }, { "mirageSands", "sandQueen" },
            { "leviathanCoast", "abyssalLeviathan" }, { "soulValley", "ghostKing" }, { "venomJungle", "venomMother" }, { "thousandIsles", "isleTurtle" },
            { "ghostlightFens", "lanternKeeper" }, { "fallenBattlefield", "fallenGeneral" }, { "cloudpiercer", "stairGatekeeper" }, { "southernWilds", "whiteStag" },
        };
        const float Older = 1.3f;

        /// <summary>The great ones, whose picture is kept at its full size (ModelTextures.cs): the rest are never that large on the screen.</summary>
        internal static bool Great(string texture)
        {
            foreach (var kv in All) if ((kv.Value.tall > 2.2f || kv.Value.deep > 3f) && texture.Contains("/" + kv.Key + "-tex")) return true;
            return false;
        }

        [MenuItem("Ascendant Dao/World/Make the hunting grounds' beasts again")]
        public static void Again() { var log = new List<string>(); Build(log); AssetDatabase.SaveAssets(); Debug.Log("[Monsters] " + string.Join("\n", log)); }

        /// <summary>Every beast whose model is here, as a prefab. The world's build calls it (LandBuild.BuildWorld).</summary>
        internal static void Build(List<string> log)
        {
            Directory.CreateDirectory(Dir); Directory.CreateDirectory(Parts); AssetDatabase.Refresh();
            int made = 0; var none = new List<string>();
            foreach (var kv in All)
            {
                var model = AssetDatabase.LoadAssetAtPath<GameObject>("Assets/Models/monsters/" + kv.Key + ".gltf");
                if (model == null) { none.Add(kv.Key); continue; }
                var root = kv.Value.plan == Beast.Plan.Bones ? WithBones(kv.Key, kv.Value) : Boneless(kv.Key, kv.Value, model);
                if (root == null) { none.Add(kv.Key); continue; }
                PrefabUtility.SaveAsPrefabAsset(root, Dir + kv.Key + ".prefab"); Object.DestroyImmediate(root); made++;
            }
            // The terrors, each under its own name (terror_<land>), the lord's model older and larger.
            int grown = 0;
            foreach (var t in Terrors)
            {
                Make lord; string name = "terror_" + t.Key; if (!All.TryGetValue(t.Value, out lord)) { none.Add(name); continue; }
                var model = AssetDatabase.LoadAssetAtPath<GameObject>("Assets/Models/monsters/" + t.Value + ".gltf");
                if (model == null) { none.Add(name); continue; }
                var m = new Make { tall = lord.tall * Older, deep = lord.deep * Older, plan = lord.plan, way = lord.way, hover = lord.hover, glow = lord.glow };
                var root = m.plan == Beast.Plan.Bones ? WithBones(t.Value, m, name) : Boneless(name, m, model);
                if (root == null) { none.Add(name); continue; }
                PrefabUtility.SaveAsPrefabAsset(root, Dir + name + ".prefab"); Object.DestroyImmediate(root); grown++;
            }
            log.Add("Beasts of the hunting grounds: " + made + " of " + All.Count + "; terrors: " + grown + " of " + Terrors.Count + (none.Count > 0 ? "; no model for " + string.Join(", ", none) + " (tools/sync-models.mjs)" : ""));
        }

        static void Fill(Beast b, Make m, Bounds box)
        {
            b.plan = m.plan; b.way = m.way; b.hover = m.hover; b.tall = box.size.y; b.half = Mathf.Clamp(box.size.x * 0.32f, 0.2f, box.size.z * 0.5f + 0.1f); b.deep = Mathf.Max(b.half * 2f, box.size.z * 0.85f);
            if (m.plan == Beast.Plan.Bones || m.plan == Beast.Plan.Hem) { b.half = b.tall * 0.17f; b.deep = b.half * 2f; } // a body's width, not its arms'
            if (m.plan == Beast.Plan.Wings) { b.half = b.tall * 0.3f; b.deep = Mathf.Max(b.half * 2f, box.size.z * 0.7f); }
        }

        static GameObject WithBones(string id, Make m, string name = null)
        {
            var root = new GameObject(name ?? id); var fig = SceneBuilder.Animated("monsters/" + id, root.transform, m.tall, "Body");
            if (fig == null) { Object.DestroyImmediate(root); return null; }
            var beast = root.AddComponent<Beast>(); beast.figure = fig; beast.body = fig.transform.parent;
            Fill(beast, m, SceneBuilder.BoundsOf(root)); Quiet(root); return root;
        }

        static GameObject Boneless(string id, Make m, GameObject model)
        {
            // Every piece brought into one body at its own size, feet at nothing: the shader bends it by where it is in that box.
            var inst = (GameObject)PrefabUtility.InstantiatePrefab(model); inst.transform.position = Vector3.zero; var parts = new List<CombineInstance>(); Material from = null;
            foreach (var f in inst.GetComponentsInChildren<MeshFilter>())
                for (int s = 0; s < f.sharedMesh.subMeshCount; s++) { parts.Add(new CombineInstance { mesh = f.sharedMesh, subMeshIndex = s, transform = f.transform.localToWorldMatrix }); if (from == null) from = f.GetComponent<Renderer>().sharedMaterial; }
            var whole = new Mesh { name = id }; if (parts.Count > 0) whole.CombineMeshes(parts.ToArray(), true, true); Object.DestroyImmediate(inst);
            if (whole.vertexCount == 0 || from == null) return null;
            var box = whole.bounds; float k = m.tall > 0f ? m.tall / box.size.y : m.deep / box.size.z; var v = whole.vertices; var mid = new Vector3(box.center.x, box.min.y, box.center.z);
            for (int i = 0; i < v.Length; i++) v[i] = (v[i] - mid) * k;
            whole.vertices = v; whole.RecalculateBounds(); box = whole.bounds;
            // A stride reaches a little past the still body: never dropped from the picture while a wing is in it.
            whole.bounds = new Bounds(box.center, box.size * 1.25f);
            string at = Parts + id + ".asset"; var old = AssetDatabase.LoadAssetAtPath<Mesh>(at);
            if (old == null) AssetDatabase.CreateAsset(whole, at); else { EditorUtility.CopySerialized(whole, old); Object.DestroyImmediate(whole); whole = old; }

            var mat = new Material(Shader.Find("AscendantDao/Beast")) { name = id };
            var tex = from.HasProperty("baseColorTexture") ? from.GetTexture("baseColorTexture") : from.mainTexture; mat.SetTexture("_BaseMap", tex);
            if (from.HasProperty("baseColorTexture")) { mat.SetTextureScale("_BaseMap", from.GetTextureScale("baseColorTexture")); mat.SetTextureOffset("_BaseMap", from.GetTextureOffset("baseColorTexture")); }
            if (from.HasProperty("baseColorFactor")) mat.SetColor("_BaseColor", from.GetColor("baseColorFactor"));
            mat.SetVector("_Lo", box.min); mat.SetVector("_Size", box.size); mat.SetVector("_Go", new Vector4(0, 0, 0, (int)m.plan)); mat.SetColor("_Glow", new Color(m.glow, m.glow, m.glow, 0));
            at = Parts + id + ".mat"; var was = AssetDatabase.LoadAssetAtPath<Material>(at);
            if (was == null) AssetDatabase.CreateAsset(mat, at); else { EditorUtility.CopySerialized(mat, was); Object.DestroyImmediate(mat); mat = was; }

            var root = new GameObject(id); var body = new GameObject("Body"); body.transform.SetParent(root.transform, false);
            body.AddComponent<MeshFilter>().sharedMesh = whole; body.AddComponent<MeshRenderer>().sharedMaterial = mat;
            var beast = root.AddComponent<Beast>(); beast.body = body.transform; Fill(beast, m, box); Quiet(root); return root;
        }

        /// <summary>Two blows' worth of room for its body, on the people's layer: one walks round it, and the camera looks past.</summary>
        static void Quiet(GameObject root)
        {
            var b = root.GetComponent<Beast>(); var c = root.AddComponent<CapsuleCollider>();
            c.direction = b.deep > b.tall ? 2 : 1; c.radius = b.half; c.height = c.direction == 2 ? b.deep : b.tall; c.center = new Vector3(0, c.direction == 2 ? Mathf.Max(b.half, b.tall * 0.5f) : b.tall * 0.5f, 0);
            var r = root.AddComponent<Rigidbody>(); r.isKinematic = true; r.useGravity = false;
            foreach (var t in root.GetComponentsInChildren<Transform>(true)) t.gameObject.layer = 2;
        }
    }
}
