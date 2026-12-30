// Builds the Windows player (Mono, x64) into unity/Builds/Windows.
//   Unity.exe -batchmode -projectPath AscendantDaoSteam -executeMethod AscendantDao.EditorTools.BuildPlayer.Windows -quit
using System;
using System.Diagnostics;
using System.IO;
using System.Linq;
using UnityEditor;
using UnityEditor.Build.Reporting;
using UnityEngine;
using Debug = UnityEngine.Debug;

namespace AscendantDao.EditorTools
{
    public static class BuildPlayer
    {
        /// <summary>
        /// The shared export, written again from the website's engine as it is now, then copied in. The build stops
        /// when that fails or the export is for another save version: such a client opens every cultivator read only.
        /// </summary>
        public static void Shared()
        {
            var unity = Path.GetFullPath("..");
            var start = new ProcessStartInfo("cmd.exe", "/c node tools\\sync-shared.mjs --fresh 2>&1") { WorkingDirectory = unity, UseShellExecute = false, RedirectStandardOutput = true, CreateNoWindow = true };
            string said;
            using (var p = Process.Start(start)) { said = p.StandardOutput.ReadToEnd(); p.WaitForExit(); if (p.ExitCode != 0) throw new InvalidOperationException("[Build] stopped: the shared export is not current.\n" + said); }
            AssetDatabase.Refresh();
            Debug.Log("[Build] made from " + File.ReadAllText("Assets/StreamingAssets/shared/build.json").Replace("\n", " "));
        }

        public static void Windows()
        {
            Shared();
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

        /// <summary>
        /// The Steam world's foundations on their own (the streamed Foothills and the test tile) into
        /// unity/Builds/World, for measuring: AscendantDao.exe -bench foothills | testtile -out dir.
        /// </summary>
        public static void World() { WorldTo("../Builds/World"); }

        /// <summary>The same game into another folder, so that a new pack never lies over the one being played.</summary>
        public static void WorldTo(string folder)
        {
            Shared();
            if (!File.Exists(FoothillsBuilder.WorldScene)) FoothillsBuilder.BuildAll();
            var dir = Path.GetFullPath(folder);
            Directory.CreateDirectory(dir);
            PlasterWalls.Put(); // lands that are not built again wear it too
            PlayerSettings.bakeCollisionMeshes = true; // the shapes one stands on are worked out here, not while walking
            var options = new BuildPlayerOptions
            {
                // The kits' test street rides along when it has been built (KitStreet.Build).
                scenes = FoothillsBuilder.Scenes().Concat(File.Exists(KitStreet.ScenePath) ? new[] { KitStreet.ScenePath } : new string[0]).ToArray(),
                locationPathName = Path.Combine(dir, "AscendantDao.exe"),
                target = BuildTarget.StandaloneWindows64,
                options = BuildOptions.CompressWithLz4HC, // packed in pieces, unpacked as a land comes in: half the size on disk
            };
            var report = BuildPipeline.BuildPlayer(options);
            var s = report.summary;
            Debug.Log("[Build] world " + s.result + ": " + (s.totalSize / 1048576) + " MB in " + s.totalTime.TotalSeconds.ToString("0") + " s, " + s.totalErrors + " errors -> " + options.locationPathName);
        }
    }
}
