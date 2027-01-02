// The leaves that shut a city's gates by night (Game/NightGate.cs). In the kit's own measure (PIECES, G17): zero of a leaf is its hinge's
// foot; A hangs on the left and runs to +x, B on the right and runs to -x; turned by 0 they are shut. Folded they lie along the way's walls.
//   a city's own gates have them (cityGateGrand, redGate); a gate over a road (LandGorge.cs, "gates") where the plan says "night": true.
// With -gatesbare the builder hangs none.
using System.Collections.Generic;
using UnityEngine;
using AscendantDao.Game;

namespace AscendantDao.EditorTools
{
    public static partial class FoothillsBuilder
    {
        static bool GatesBare { get { return AscendantDao.Game.Route.Flag("-gatesbare") || UnityEditor.SessionState.GetBool("-gatesbare", false); } }

        /// <summary>Which leaves a gate takes, how far out its hinges are, and how far before its middle.</summary>
        static bool LeavesOf(string gate, out string a, out string b, out float x, out float y)
        {
            if (gate.EndsWith("Open")) gate = gate.Substring(0, gate.Length - 4); a = "gateLeafA"; b = "gateLeafB"; x = 4.72f; y = -3.1f;
            if (gate == "cinderGate") { a = "cinderLeafA"; b = "cinderLeafB"; x = 3.55f; y = -1.9f; return true; }
            return gate == "cityGateGrand" || gate == "redGate";
        }

        static void NightGates(int a, int b)
        {
            if (GatesBare) return;
            foreach (var p in kitPicks) { string l, r; float x, y; if (p.v != null && p.model == null && InTile(p.f.c, a, b) && LeavesOf(p.v.name, out l, out r, out x, out y)) NightLeaves(p.v.name, p.at, p.yaw, new Vector3(p.sx, HeightOf(p), p.sz)); }
        }

        static void NightLeaves(string gate, Vector3 at, float yaw, Vector3 size)
        {
            string left, right; float x, y; if (GatesBare || !LeavesOf(gate, out left, out right, out x, out y)) return;
            var a = AnyVariant(left); var b = AnyVariant(right); if (a == null || b == null) { report.Add("    no leaves in the kit for the gate " + gate + ": " + left + ", " + right); return; }
            var root = new GameObject("Night gate"); root.transform.SetPositionAndRotation(at, Quaternion.Euler(0, yaw, 0)); var it = root.AddComponent<NightGate>(); it.leaves = new Transform[2]; it.folded = new[] { -90f, 90f };
            float lowX = float.MaxValue, highX = float.MinValue, lowZ = float.MaxValue, highZ = float.MinValue;
            for (int i = 0; i < 2; i++)
            {
                // The kit's +x is Unity's -x, and its -y Unity's +z (ToUnity).
                var hinge = Vector3.Scale(ToUnity(i == 0 ? -x : x, y, 0f), size); var leaf = new GameObject(i == 0 ? "Leaf A" : "Leaf B").transform; leaf.SetParent(root.transform, false); leaf.localPosition = hinge;
                var go = KitStreet.Place(leaf, i == 0 ? a : b, kitMat, leaf.position, yaw, false); foreach (var t in go.GetComponentsInChildren<Transform>(true)) t.gameObject.isStatic = false;
                // A leaf turns, so it is as thick as it was made: only its length and its height go with the gate.
                go.transform.localScale = new Vector3(size.x, size.y, 1f); var g = go.GetComponent<LODGroup>(); if (g != null) g.RecalculateBounds();
                var body = leaf.gameObject.AddComponent<Rigidbody>(); body.isKinematic = true; body.useGravity = false; // solid things that move
                float far = (i == 0 ? a : b).w * size.x; lowX = Mathf.Min(lowX, hinge.x); highX = Mathf.Max(highX, hinge.x); lowZ = Mathf.Min(lowZ, hinge.z - far); highZ = Mathf.Max(highZ, hinge.z + 0.4f);
                it.leaves[i] = leaf; leaf.localRotation = Quaternion.Euler(0f, it.folded[i], 0f);
            }
            it.sweep = new Bounds(new Vector3((lowX + highX) * 0.5f, 3f, (lowZ + highZ) * 0.5f), new Vector3(highX - lowX, 9f, highZ - lowZ));
            report.Add("    a gate that shuts by night: " + gate + ", " + (-at.x).ToString("0") + " E, " + (-at.z).ToString("0") + " N");
        }
    }
}
