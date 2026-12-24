// The beds of the rooms that nobody can get into, for a land's report: the same look the game takes when a room comes in
// (WorkPost.cs), so what is written here is what stands empty at night. RoomCheck.cs walks the player's body there over the real
// colliders and stays the judge; this takes a second and needs no world open.
//
// Compiled outside Unity, not run there yet (docs/world-plan/improve/PEOPLE.md).
using System.Collections.Generic;
using System.IO;
using AscendantDao.Game;
using UnityEditor;
using UnityEngine;

namespace AscendantDao.EditorTools
{
    public static class PeopleReport
    {
        /// <summary>For the land's report, once its rooms are made: a line for each bed nobody can reach, one for those no way is told to, and one in all.</summary>
        public static List<string> Beds()
        {
            var o = new List<string>(); int beds = 0, bad = 0; var untold = new List<string>();
            foreach (var guid in AssetDatabase.FindAssets("t:Prefab", new[] { FoothillsBuilder.RoomDir.TrimEnd('/') }))
            {
                var go = AssetDatabase.LoadAssetAtPath<GameObject>(AssetDatabase.GUIDToAssetPath(guid)); var plan = go != null ? go.GetComponent<RoomPlan>() : null; var find = plan != null ? WorkPost.Beds(plan) : null; if (find == null) continue;
                var why = find(); int no = 0;
                for (int i = 0; i < why.Length; i++)
                {
                    if (plan.places[i].act != "sleep") continue; beds++; if (plan.places[i].way == null || plan.places[i].way.Length < 2) no++; if (why[i] == null) continue; bad++; var at = plan.places[i].at;
                    o.Add("    UNREACHED: a bed of " + go.name + " at " + at.ToString("0.0") + ": " + why[i] + ". Nobody sleeps in it");
                }
                if (no > 0) untold.Add(go.name + " " + no);
            }
            if (untold.Count > 0) o.Add("    beds with no way told from the door (people are only ever found in them, never seen going): " + string.Join(", ", untold));
            o.Insert(0, "  beds: " + beds + " in the kit's rooms, " + bad + " that nobody can reach"); return o;
        }

        [MenuItem("Ascendant Dao/World/Which beds nobody can reach")]
        public static void Write() { var o = Beds(); Directory.CreateDirectory("../out"); File.WriteAllLines("../out/beds-report.txt", o); Debug.Log("[People] " + o[0].Trim() + "; unity/out/beds-report.txt"); }
    }
}
