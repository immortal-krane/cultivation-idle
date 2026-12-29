// The owner's houses (shared/world/house-kinds.json, "approved") put into a land that is built already, without building it anew. What a house
// has become is two words at its door (Doorway.deal, Doorway.became) and the name on its board; the room is dressed as one walks up. So the land is
// laid out in memory as its build does it, the houses are dealt, and the doors in its tiles are told. Every other door is compared with what was
// dealt here: where one differs, the land is not the one that was built, and nothing at all is saved.
using System.Collections.Generic;
using System.IO;
using System.Linq;
using AscendantDao.Game;
using UnityEditor.SceneManagement;
using UnityEngine;

namespace AscendantDao.EditorTools
{
    public static partial class FoothillsBuilder
    {
        /// <param name="file">what was done, or why nothing was</param>
        public static bool HousesAgain(string id, string file)
        {
            report.Clear(); Take(id); LoadRough(); tints = null; ReadEdges(); Field(); report.Clear();
            roomsOf.Clear(); foreach (var v in kitVars)
            {
                int at = v.name.IndexOf("Room"), which; if (at <= 0 || v.name.StartsWith("cavern") || v.sockets == null || !int.TryParse(v.name.Substring(at + 4), out which)) continue;
                string of = v.name.Substring(0, at); List<string> rooms; if (!roomsOf.TryGetValue(of, out rooms)) roomsOf[of] = rooms = new List<string>(); while (rooms.Count <= which) rooms.Add(""); rooms[which] = v.sockets.use ?? "";
            }
            DealHouses(); var said = new List<string>(report); report.Clear();

            // What every door should say, by its title: the title is the house's model and its spot (FoothillsRooms.OpenBuilding, GreatInsides.GreatBuilding).
            var deals = new Dictionary<string, string>(); var new_ = new Dictionary<string, string>(); var at_ = new Dictionary<string, KitPick>(); var twice = new HashSet<string>();
            foreach (var p in kitPicks)
            {
                var v = OpenOf(p); if (v == null) continue; string end = " at " + (-p.f.c.x).ToString("0") + " E, " + (-p.f.c.y).ToString("0") + " N", of = v.name.Substring(0, v.name.Length - 4); int insides = Deep(v) ? v.sockets.insides.Length : 1;
                for (int i = 0; i < insides; i++) { string key = of + end + "|" + i; if (deals.ContainsKey(key)) { twice.Add(key); continue; } deals[key] = DealOf(p, i); new_[key] = BecameOf(p, i); at_[key] = p; }
            }
            var found = new HashSet<string>(); var differ = new List<string>(); var todo = new SortedDictionary<string, List<string>>(System.StringComparer.Ordinal); int doors = 0, before = 0;
            foreach (var t in land.own.OrderBy(q => q.y).ThenBy(q => q.x))
            {
                string scene = TileScene(t.x, t.y); if (!File.Exists(scene) || !File.ReadAllText(scene).Contains("Rooms/")) continue; EditorSceneManager.OpenScene(scene, OpenSceneMode.Single);
                foreach (var d in Object.FindObjectsByType<Doorway>(FindObjectsInactive.Include, FindObjectsSortMode.None))
                {
                    string key = KeyOf(d.title); if (key == null || twice.Contains(key) || !deals.ContainsKey(key)) continue; doors++; found.Add(key);
                    if (new_[key].Length > 0) { List<string> l; if (!todo.TryGetValue(scene, out l)) todo[scene] = l = new List<string>(); l.Add(key); if (d.became == new_[key]) before++; }
                    else if ((d.deal ?? "") != deals[key] || !string.IsNullOrEmpty(d.became)) differ.Add("    " + d.title + ": built \"" + d.deal + "\", dealt here \"" + deals[key] + "\"");
                }
            }
            var lost = new_.Where(o => o.Value.Length > 0 && !found.Contains(o.Key)).Select(o => "    " + o.Key + " should be " + o.Value + " and has no door in the land" + (twice.Contains(o.Key) ? " of its own" : "")).ToList();
            said.Insert(0, id + ": " + doors + " doors compared, " + differ.Count + " differ; " + new_.Count(o => o.Value.Length > 0) + " houses become something, " + before + " were it already, " + lost.Count + " not found"); said.AddRange(differ.Take(40)); said.AddRange(lost);
            if (doors == 0 || differ.Count > 0 || lost.Count > 0) { said.Insert(1, "NOTHING IS CHANGED"); File.WriteAllLines(file, said.ToArray()); Debug.Log("[Houses] " + said[0] + ": nothing is changed"); return false; }

            int told = 0, boards = 0;
            foreach (var kv in todo)
            {
                var s = EditorSceneManager.OpenScene(kv.Key, OpenSceneMode.Single); var changed = new List<KitPick>();
                foreach (var d in Object.FindObjectsByType<Doorway>(FindObjectsInactive.Include, FindObjectsSortMode.None)) { string key = KeyOf(d.title); if (key == null || !kv.Value.Contains(key)) continue; d.deal = deals[key]; d.became = new_[key]; UnityEditor.EditorUtility.SetDirty(d); told++; changed.Add(at_[key]); }
                // The boards of the tile are written anew as the build writes them; none may be lost by it.
                var root = s.GetRootGameObjects().FirstOrDefault(o => o.name == "Kit buildings"); var old = Object.FindObjectsByType<Boards>(FindObjectsInactive.Include, FindObjectsSortMode.None).FirstOrDefault();
                if (root != null)
                {
                    var was = old != null ? old.all : new Boards.One[0]; var here = changed[0].f.c; int a = Mathf.FloorToInt(here.x / Size), b = Mathf.FloorToInt(here.y / Size); string name = "T" + a + "_" + b; if (!Path.GetFileNameWithoutExtension(kv.Key).Equals(name)) { said.Add("    boards: " + kv.Key + " is not " + name + ": left as they were"); }
                    else
                    {
                        UnityEngine.SceneManagement.SceneManager.SetActiveScene(s); SignTile(root.transform, a, b); var now = Object.FindObjectsByType<Boards>(FindObjectsInactive.Include, FindObjectsSortMode.None).FirstOrDefault(o => o != old); var all = now != null ? now.all : new Boards.One[0];
                        int gone = was.Count(o => !all.Any(n => (n.at - o.at).sqrMagnitude < 0.01f)), other = all.Count(n => { var o = was.FirstOrDefault(w => (w.at - n.at).sqrMagnitude < 0.01f); return (o.text != n.text) && !changed.Any(p => (p.at - n.at).sqrMagnitude < 900f); });
                        if (gone > 0 || other > 0) { said.Add("    boards: in " + name + " " + gone + " would go and " + other + " far from these houses would change: left as they were"); if (now != null) Object.DestroyImmediate(now.gameObject); }
                        else { foreach (var n in all) { var o = was.FirstOrDefault(w => (w.at - n.at).sqrMagnitude < 0.01f); if (o.text != n.text) { boards++; said.Add("    board: \"" + o.text + "\" is now \"" + n.text + "\""); } } if (old != null) Object.DestroyImmediate(old.gameObject); }
                    }
                }
                EditorSceneManager.MarkSceneDirty(s); EditorSceneManager.SaveScene(s);
            }
            said.Insert(1, "told " + told + " doors in " + todo.Count + " tiles; " + boards + " boards changed"); File.WriteAllLines(file, said.ToArray()); Debug.Log("[Houses] " + said[0] + "; " + said[1]); return true;
        }

        /// <summary>"resRichC (hall) at 12 E, 34 N, inside 1" is "resRichC at 12 E, 34 N|1".</summary>
        static string KeyOf(string title)
        {
            if (string.IsNullOrEmpty(title)) return null; int inside = 0, cut = title.IndexOf(", inside "); if (cut > 0) { int.TryParse(title.Substring(cut + 9), out inside); title = title.Substring(0, cut); }
            int at = title.IndexOf(" at "), use = title.IndexOf(" ("); if (at < 0) return null; return (use > 0 && use < at ? title.Substring(0, use) : title.Substring(0, at)) + title.Substring(at) + "|" + inside;
        }
    }
}
