using System.IO;
using System.Linq;
using AscendantDao.Game;
using UnityEditor;
using UnityEditor.Build.Reporting;
using UnityEditor.SceneManagement;
using UnityEngine;
using UnityEngine.SceneManagement;

namespace AscendantDao.EditorTools
{
    public static class CharacterCheckBuild
    {
        // A separate Windows output. No changes to the open scenes, build settings or regular game.
        [MenuItem("Ascendant Dao/Checks/Build character check")]
        public static void Build() => Make(false);

        [MenuItem("Ascendant Dao/Checks/Build world with character check")]
        public static void World() => Make(true);

        static void Make(bool world)
        {
            const string scenePath = "Assets/Generated/CharacterCheck.unity";
            Directory.CreateDirectory("Assets/Generated");
            var previous = SceneManager.GetActiveScene();
            var scene = EditorSceneManager.NewScene(NewSceneSetup.EmptyScene,
                Application.isBatchMode ? NewSceneMode.Single : NewSceneMode.Additive);
            try
            {
                SceneManager.SetActiveScene(scene);
                var check = new GameObject("Character check").AddComponent<CharacterCheck>();
                check.includeWorld = world;
                check.jian = SceneBuilder.Model("gear/jian");
                check.scabbard = SceneBuilder.Model("gear/scabbard");
                check.qi = AssetDatabase.LoadAssetAtPath<Material>("Assets/Generated/SwordQi-Cloudrest.mat");
                var actors = new System.Collections.Generic.List<Figure>();
                foreach (string file in Directory.GetFiles("Assets/Models", "*.gltf", SearchOption.AllDirectories).OrderBy(x => x))
                {
                    var path = file.Replace('\\', '/');
                    var clips = AssetDatabase.LoadAllAssetsAtPath(path).OfType<AnimationClip>()
                        .Where(c => !c.name.StartsWith("__preview")).OrderBy(c => c.name).ToArray();
                    if (clips.Length == 0) continue;
                    var model = AssetDatabase.LoadAssetAtPath<GameObject>(path);
                    var body = (GameObject)PrefabUtility.InstantiatePrefab(model, scene);
                    body.name = path.Substring("Assets/Models/".Length).Replace(".gltf", "").Replace('/', '-');
                    body.SetActive(false);
                    var fig = body.AddComponent<Figure>();
                    fig.clips = clips;
                    actors.Add(fig);
                }
                check.figures = actors.ToArray();
                if (actors.Count == 0 || !EditorSceneManager.SaveScene(scene, scenePath))
                    throw new System.InvalidOperationException("Could not assemble character check");
                Debug.Log($"Character check: {actors.Count} figures, {actors.Sum(a => a.clips.Length)} clips");
            }
            finally
            {
                if (!Application.isBatchMode)
                {
                    if (previous.IsValid()) SceneManager.SetActiveScene(previous);
                    EditorSceneManager.CloseScene(scene, true);
                }
            }
            var scenes = new System.Collections.Generic.List<string> { scenePath };
            if (world) scenes.AddRange(FoothillsBuilder.Scenes());
            string dir = Path.GetFullPath("../Builds/" + (world ? "CharacterWorld" : "CharacterCheck"));
            Directory.CreateDirectory(dir);
            var result = BuildPipeline.BuildPlayer(new BuildPlayerOptions {
                scenes = scenes.ToArray(), locationPathName = Path.Combine(dir, "AscendantDao.exe"),
                target = BuildTarget.StandaloneWindows64, options = BuildOptions.None
            }).summary;
            if (result.result != BuildResult.Succeeded) throw new System.Exception("Character build " + result.result);
            Debug.Log("Character build complete " + dir);
        }
    }
}
