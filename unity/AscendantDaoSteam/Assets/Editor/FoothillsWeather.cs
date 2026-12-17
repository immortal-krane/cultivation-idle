// Puts a region's weather in the world (Scripts/Game/Weather.cs does the rest): which land it is, for the website's own
// rule, and the stone and tiles that shine when wet.
using System.Collections.Generic;
using AscendantDao.Game;
using UnityEditor;
using UnityEngine;

namespace AscendantDao.EditorTools
{
    public static partial class FoothillsBuilder
    {
        /// <summary>The Material Maker sets that lie out in the rain; timber, plaster and cloth are used indoors too.</summary>
        static readonly string[] WetStone = { "roofTiles", "avenuePaving", "alleyPaving", "dirtRoad", "stoneFoundation" };

        /// <summary>The stone and tiles of what has been built that shine when wet.</summary>
        static Weather.Wettable[] Wets()
        {
            var wet = new List<Weather.Wettable>();
            foreach (var m in mmMats) if (m.Value != null && System.Array.Exists(WetStone, n => m.Key == "mm_" + n || m.Key.StartsWith("mm_" + n + "_"))) wet.Add(new Weather.Wettable { material = m.Value, dry = m.Value.GetColor("_BaseColor"), smooth = m.Value.GetFloat("_Smoothness") });
            return wet.ToArray();
        }

        static void PutWeather(Transform root, DayLight light, Rig rig, List<LandFile> lands)
        {
            var w = new GameObject("Weather").AddComponent<Weather>(); w.transform.SetParent(root, false); w.light = light; w.rig = rig;
            var wet = new List<Weather.Wettable>(); foreach (var l in lands) foreach (var m in l.wets) if (m.material != null && !wet.Exists(o => o.material == m.material)) wet.Add(m);
            w.wettable = wet.ToArray();
            string path = SharedDir + "Fall.mat"; var fall = AssetDatabase.LoadAssetAtPath<Material>(path);
            if (fall == null) { fall = new Material(Shader.Find("AscendantDao/Fall")); AssetDatabase.CreateAsset(fall, path); }
            w.fall = fall;
            var heard = new GameObject("Sounds").AddComponent<Soundscape>(); heard.transform.SetParent(root, false); heard.rig = rig; var clips = new List<AudioClip>();
            foreach (var id in AssetDatabase.FindAssets("t:AudioClip", new[] { "Assets/Models/sounds" }))
            {
                // The long loops stay packed in memory; a footstep must be there at once.
                var file = AssetDatabase.GUIDToAssetPath(id); var how = (AudioImporter)AssetImporter.GetAtPath(file); var set = how.defaultSampleSettings; var want = file.Contains("/amb-") ? AudioClipLoadType.CompressedInMemory : AudioClipLoadType.DecompressOnLoad;
                if (set.loadType != want) { set.loadType = want; how.defaultSampleSettings = set; how.SaveAndReimport(); }
                clips.Add(AssetDatabase.LoadAssetAtPath<AudioClip>(file));
            }
            heard.clips = clips.ToArray(); if (clips.Count == 0) report.Add("Sounds: none (run node unity/tools/sync-models.mjs)");
            report.Add("Weather: " + wet.Count + " materials get wet");
        }

        /// <summary>The weather put in again by itself, to try a change without building the world.</summary>
        [MenuItem("Ascendant Dao/World/Put the weather in again")]
        public static void WeatherAgain()
        {
            var log = new List<string>(); KitStreet.CopyKit(log); kitVars = KitStreet.LoadVariants(log); kitMat = KitStreet.SharedMaterial(); LoadMaterials();
            var scene = UnityEditor.SceneManagement.EditorSceneManager.OpenScene(WorldScene); var old = Object.FindAnyObjectByType<Weather>(); if (old != null) Object.DestroyImmediate(old.gameObject);
            var light = Object.FindAnyObjectByType<DayLight>(); PutWeather(light.transform.parent, light, Object.FindAnyObjectByType<Rig>(), BuiltLands());
            AssetDatabase.SaveAssets(); UnityEditor.SceneManagement.EditorSceneManager.SaveScene(scene);
        }
    }
}
