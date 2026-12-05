// Builds the Windows player (Mono, x64) into unity/Builds/Windows.
//   Unity.exe -batchmode -projectPath AscendantDaoSteam -executeMethod AscendantDao.EditorTools.BuildPlayer.Windows -quit
using System.IO;
using UnityEditor;
using UnityEditor.Build.Reporting;
using UnityEngine;

namespace AscendantDao.EditorTools
{
    public static class BuildPlayer
    {
        public static void Windows()
        {
            SceneBuilder.BuildAll();
            var dir = Path.GetFullPath("../Builds/Windows");
            Directory.CreateDirectory(dir);
            var options = new BuildPlayerOptions
            {
                scenes = new[] { "Assets/Scenes/Cloudrest.unity", "Assets/Scenes/BlackwindBench.unity" },
                locationPathName = Path.Combine(dir, "AscendantDao.exe"),
                target = BuildTarget.StandaloneWindows64,
                options = BuildOptions.None,
            };
            var report = BuildPipeline.BuildPlayer(options);
            var s = report.summary;
            Debug.Log("[Build] " + s.result + ": " + (s.totalSize / 1048576) + " MB in " + s.totalTime.TotalSeconds.ToString("0") + " s, " + s.totalErrors + " errors -> " + options.locationPathName);
            if (s.result != BuildResult.Succeeded) EditorApplication.Exit(1);
        }
    }
}
