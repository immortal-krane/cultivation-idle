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

        static void PutWeather(Transform root, DayLight light, Rig rig)
        {
            var w = new GameObject("Weather").AddComponent<Weather>(); w.transform.SetParent(root, false); w.light = light; w.rig = rig; w.region = Region;
            var wet = new List<Weather.Wettable>();
            foreach (var m in mmMats) if (m.Value != null && System.Array.Exists(WetStone, n => m.Key == "mm_" + n || m.Key.StartsWith("mm_" + n + "_"))) wet.Add(new Weather.Wettable { material = m.Value, dry = m.Value.GetColor("_BaseColor"), smooth = m.Value.GetFloat("_Smoothness") });
            w.wettable = wet.ToArray();
            string path = Out + "Fall.mat"; var fall = AssetDatabase.LoadAssetAtPath<Material>(path);
            if (fall == null) { fall = new Material(Shader.Find("AscendantDao/Fall")); AssetDatabase.CreateAsset(fall, path); }
            w.fall = fall;
            report.Add("Weather: " + wet.Count + " materials get wet");
        }

        /// <summary>The weather put in again by itself, to try a change without building the world.</summary>
        [MenuItem("Ascendant Dao/World/Put the weather in again")]
        public static void WeatherAgain()
        {
            var log = new List<string>(); KitStreet.CopyKit(log); kitVars = KitStreet.LoadVariants(log); kitMat = KitStreet.SharedMaterial(); LoadMaterials();
            var scene = UnityEditor.SceneManagement.EditorSceneManager.OpenScene(Out + "Foothills.unity"); var old = Object.FindAnyObjectByType<Weather>(); if (old != null) Object.DestroyImmediate(old.gameObject);
            var light = Object.FindAnyObjectByType<DayLight>(); PutWeather(light.transform.parent, light, Object.FindAnyObjectByType<Rig>());
            AssetDatabase.SaveAssets(); UnityEditor.SceneManagement.EditorSceneManager.SaveScene(scene);
        }
    }
}
