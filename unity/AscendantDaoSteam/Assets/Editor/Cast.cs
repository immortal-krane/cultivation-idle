// The people with a name (Folk.cs): the website's own figures for the wanderers and the rivals (art/models/cast), and the
// townsfolk's for elders and travellers, as on the website. One prefab each under Resources, so a figure is only in memory
// where its person lives. Heights are looks alone.
using System.Collections.Generic;
using System.IO;
using AscendantDao.Game;
using UnityEditor;
using UnityEngine;

namespace AscendantDao.EditorTools
{
    public static class Cast
    {
        const string Dir = "Assets/World/Built/Common/Resources/Cast/";

        /// <summary>The model, and how tall they stand.</summary>
        static readonly Dictionary<string, KeyValuePair<string, float>> All = new Dictionary<string, KeyValuePair<string, float>>();

        static Cast()
        {
            foreach (var n in "muChengfeng anQiyue luoQingtian gengWuyou tuobaYe duZhanhun shenYue fengXiao linTian guWenshu xueWuhen".Split(' ')) All[n] = new KeyValuePair<string, float>("cast/" + n, 1.78f);
            foreach (var n in "yunQingxuan huaLian heiYao baiLuoxue shangYinniang lanRuoxi weiZhaoyan qiaoWanqing meiQingshan qinMuyao yanHongluan".Split(' ')) All[n] = new KeyValuePair<string, float>("cast/" + n, 1.67f);
            // As tall as the same figures are in the towns (FoothillsPeople.cs).
            foreach (var n in new Dictionary<string, float> { { "sectElder", 1.76f }, { "oldWoman", 1.55f }, { "discipleMale", 1.77f }, { "discipleFemale", 1.68f }, { "childBoy", 1.22f }, { "scholar", 1.75f }, { "porter", 1.76f }, { "townswoman", 1.64f }, { "farmer", 1.74f },
                { "teaMaster", 1.72f }, { "washerwoman", 1.63f }, { "townsman", 1.74f }, { "oldMan", 1.66f }, { "youthMale", 1.56f }, { "youthFemale", 1.52f }, // these six for the people of a school (School.cs)
                { "monk", 1.74f }, { "merchant", 1.75f }, { "stallholder", 1.72f }, { "host", 1.66f }, { "auctioneer", 1.76f }, { "guard", 1.82f }, { "fisherman", 1.73f }, { "childGirl", 1.16f } }) // and these for the new places
                All[n.Key] = new KeyValuePair<string, float>("people/" + n.Key, n.Value);
        }

        [MenuItem("Ascendant Dao/World/Make the people with a name again")]
        public static void Again() { var log = new List<string>(); Build(log); AssetDatabase.SaveAssets(); Debug.Log("[Cast] " + string.Join("\n", log)); }

        /// <summary>Everybody whose model is here. The world's build calls it (LandBuild.BuildWorld).</summary>
        internal static void Build(List<string> log)
        {
            Directory.CreateDirectory(Dir); AssetDatabase.Refresh(); int made = 0; var none = new List<string>();
            foreach (var kv in All)
            {
                var root = Make(kv.Key, "Assets/Models/" + kv.Value.Key + ".gltf", kv.Value.Value);
                if (root == null) { none.Add(kv.Key); continue; }
                PrefabUtility.SaveAsPrefabAsset(root, Dir + kv.Key + ".prefab"); Object.DestroyImmediate(root); made++;
            }
            log.Add("People with a name: " + made + " of " + All.Count + (none.Count > 0 ? "; no model for " + string.Join(", ", none) + " (tools/sync-models.mjs)" : ""));
        }

        static GameObject Make(string id, string path, float tall)
        {
            var model = AssetDatabase.LoadAssetAtPath<GameObject>(path); if (model == null) return null;
            var clips = new List<AnimationClip>();
            foreach (var o in AssetDatabase.LoadAllAssetsAtPath(path)) { var c = o as AnimationClip; if (c != null && !c.name.StartsWith("__preview")) clips.Add(c); }
            var root = new GameObject(id); var inst = (GameObject)PrefabUtility.InstantiatePrefab(model); inst.transform.SetParent(root.transform, false);
            // The townsfolk have a lighter second mesh for a crowd (person-far.mjs): these few are drawn near or not at all.
            SkinnedMeshRenderer body = null;
            foreach (var r in inst.GetComponentsInChildren<SkinnedMeshRenderer>()) { if (r.name.EndsWith("_far")) { r.gameObject.SetActive(false); continue; } if (body == null || r.sharedMesh.vertexCount > body.sharedMesh.vertexCount) body = r; }
            if (body == null) { Object.DestroyImmediate(root); return null; }
            // Their real height, standing: the pose the file is kept in has the arms out and is no guide.
            foreach (var c in clips) if (c.name == "Stand") c.SampleAnimation(inst, 0f);
            var baked = new Mesh(); body.BakeMesh(baked, true); float lo = float.MaxValue, hi = float.MinValue;
            foreach (var v in baked.vertices) { float y = body.transform.TransformPoint(v).y; lo = Mathf.Min(lo, y); hi = Mathf.Max(hi, y); }
            Object.DestroyImmediate(baked);
            float s = tall / Mathf.Max(0.1f, hi - lo); inst.transform.localScale = inst.transform.localScale * s; inst.transform.localPosition = new Vector3(0, -lo * s, 0);
            var fig = inst.AddComponent<Figure>(); fig.clips = clips.ToArray();
            var anim = inst.GetComponent<Animator>(); if (anim == null) anim = inst.AddComponent<Animator>(); anim.cullingMode = AnimatorCullingMode.CullCompletely; anim.applyRootMotion = false;
            var solid = root.AddComponent<CapsuleCollider>(); solid.center = new Vector3(0, tall * 0.5f, 0); solid.height = tall; solid.radius = 0.26f;
            foreach (var t in root.GetComponentsInChildren<Transform>(true)) t.gameObject.layer = 2; // the camera looks past people
            return root;
        }
    }
}
