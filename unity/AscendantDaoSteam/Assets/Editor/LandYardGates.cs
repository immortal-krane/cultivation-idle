// The gates of walled yards, with leaves one can shut (Game/YardGate.cs). A yard's gate is picked as ever (compoundGate, compoundGateRich);
// only what is drawn is its bare gatehouse, and two leaves hang in it, open. In the kit's own measure (PIECES, G39): the hinges are 0.9 to
// each side and 0.075 behind the middle, 0.02 over the floor; a leaf is 0.9 wide and runs from its hinge to +x, and the second is turned
// half round. Open, each lies along the passage's wall, to the yard. With -oldyardgates all is as it was, leaves and all in one piece;
// so it is too where the kit has no such pieces, or a land gives its gates a look of their own.
using UnityEngine;
using AscendantDao.Game;

namespace AscendantDao.EditorTools
{
    public static partial class FoothillsBuilder
    {
        const float YardHinge = 0.9f, YardBehind = 0.075f, YardHigh = 2.47f;
        static bool OldYardGates { get { return AscendantDao.Game.Route.Flag("-oldyardgates") || UnityEditor.SessionState.GetBool("-oldyardgates", false); } }

        /// <summary>The bare gatehouse drawn for a yard's gate, and its leaf; or null: drawn as it is.</summary>
        static KitStreet.Variant BareGate(KitPick p, out KitStreet.Variant leaf)
        {
            leaf = null; if (OldYardGates || p.v == null || p.v.name != "compoundGate" && p.v.name != "compoundGateRich" || Worn(p.v.name) != null) return null;
            var bare = AnyVariant(p.v.name + "Bare"); leaf = AnyVariant(p.v.wealth == 2 ? "yardLeafRich" : "yardLeaf");
            if (bare != null && leaf != null) return bare;
            report.Add("    no bare gate or no leaf in the kit for " + p.v.name + ": drawn as it was"); leaf = null; return null;
        }

        static void YardLeaves(KitPick p, KitStreet.Variant made)
        {
            var size = new Vector3(Mathf.Abs(p.sx), HeightOf(p), p.sz); float floor = p.v.floor + 0.02f;
            var root = new GameObject("Yard gate"); root.transform.SetPositionAndRotation(p.at, Quaternion.Euler(0, p.yaw, 0));
            var it = root.AddComponent<YardGate>(); it.leaves = new Transform[2]; it.folded = new[] { -90f, 90f }; it.wide = YardHinge * 2f * size.x; it.middle = Vector3.Scale(ToUnity(0f, YardBehind, floor), size);
            for (int i = 0; i < 2; i++)
            {
                // The kit's +x is Unity's -x, and its +y (to the yard) Unity's -z (ToUnity).
                var leaf = new GameObject(i == 0 ? "Leaf A" : "Leaf B").transform; leaf.SetParent(root.transform, false); leaf.localPosition = Vector3.Scale(ToUnity(i == 0 ? -YardHinge : YardHinge, YardBehind, floor), size);
                var go = KitStreet.Place(leaf, made, kitMat, leaf.position, p.yaw + (i == 0 ? 0f : 180f), false); foreach (var t in go.GetComponentsInChildren<Transform>(true)) t.gameObject.isStatic = false;
                go.transform.localScale = new Vector3(size.x, size.y, 1f); var g = go.GetComponent<LODGroup>(); if (g != null) g.RecalculateBounds(); // as thick as it was made: it turns
                it.leaves[i] = leaf; leaf.localRotation = Quaternion.Euler(0f, it.folded[i], 0f);
            }
            var stop = new GameObject("Shut"); stop.transform.SetParent(root.transform, false); var box = stop.AddComponent<BoxCollider>();
            box.center = it.middle + Vector3.up * (YardHigh * size.y * 0.5f); box.size = new Vector3(it.wide, YardHigh * size.y, 0.1f); box.enabled = false; it.shut = box;
        }
    }
}
