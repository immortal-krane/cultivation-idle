// The embedded engine against the website's: the same lines unity/tools/engine-check.mjs prints.
//
//   AscendantDao.exe -enginecheck <repository folder> -out <file>
//
// The shared engine vectors, then a current save and an older one, each carried through the migrations and
// three hours away. The hashes cover every value of the save, so equal lines are equal saves.
using System;
using System.Diagnostics;
using System.IO;
using System.Text;
using AscendantDao.Crossplay;
using Microsoft.ClearScript;
using UnityEngine;

namespace AscendantDao.Game
{
    public static class EngineCheck
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)]
        static void Boot()
        {
            var repo = Route.Arg("-enginecheck");
            if (repo == null) return;
            string told;
            try { told = Run(repo, s => UnityEngine.Debug.Log("[Engine check] " + s)); } catch (Exception e) { told = "FAIL " + e; }
            File.WriteAllText(Route.Arg("-out"), told);
            Application.Quit();
        }

        public static string Run(string repo, Action<string> timing)
        {
            EngineHost.FindV8();
            var text = new StringBuilder();
            var clock = Stopwatch.StartNew();
            ScriptObject api;
            using (var v8 = EngineHost.Load(EngineHost.ScriptPath, out api))
            {
                timing("loaded in " + clock.ElapsedMilliseconds + " ms");
                text.Append("save version ").Append(api.InvokeMethod("saveVersion")).Append('\n');
                text.Append(api.InvokeMethod("selfCheck", File.ReadAllText(Path.Combine(repo, "shared/vectors/engine.json")))).Append('\n');
                foreach (var name in new[] { "late-game-two-lives", "older-save-158" })
                {
                    var data = JsonValue.Parse(File.ReadAllText(Path.Combine(repo, "shared/fixtures/" + name + ".json")))["data"];
                    clock.Restart();
                    text.Append(name).Append(", version ").Append(data["version"].Number).Append(", 3 h away: ").Append(api.InvokeMethod("replay", data.Stringify(), 3)).Append('\n');
                    timing(name + " in " + clock.ElapsedMilliseconds + " ms");
                }
                var said = (string)api.InvokeMethod("takeSaid");
                if (said.Length > 0) text.Append("FAIL the engine complained: ").Append(said).Append('\n');
            }
            return text.ToString();
        }
    }
}
