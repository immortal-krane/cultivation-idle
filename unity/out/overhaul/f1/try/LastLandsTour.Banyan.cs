// Trial only, not in the game: somebody behind a big banyan, with F1's bark and with the old way.
using System.Collections;
using UnityEngine;
namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void BanyanPart() { More["banyan"] = t => t.BanyanRun(); }
        IEnumerator BanyanRun()
        {
            Weather.Here.Hold("clear"); k.clock.hour = 11f; int cut = Shader.PropertyToID("_CutBark"), n = 0;
            foreach (var land in new[] { "southernWilds", "venomJungle", "azureFoothills" })
            {
                var gate = System.Array.Find(k.places, q => q.region == land && q.id == SaveKeeper.Arrival); if (gate == null) continue; yield return Put(gate.at, gate.facing); yield return Until(() => Land.Of(land) != null, 30f); if (Land.Of(land) == null) continue;
                var tree = Land.Of(land).sites.Find("cut_world_tree_heartwood"); if (tree == null) continue;
                yield return Put(tree.stand, tree.yaw); n++; said.Add("LOOK banyan: in " + land + ", one stands " + Vector3.Distance(tree.at, tree.stand).ToString("0.0") + " m from it");
                foreach (float off in new[] { 3f, 6f }) foreach (float turn in new[] { 0f, 70f })
                {
                    var way = Quaternion.Euler(0f, tree.yaw + 180f + turn, 0f) * Vector3.forward; var mid = tree.at; float far = Mathf.Max(off, Vector3.Distance(tree.at, tree.stand) * off / 3f);
                    yield return Put(mid + way * far, tree.yaw + 180f + turn); k.rig.follow.yaw = tree.yaw + 180f + turn; yield return new WaitForSeconds(2.5f); string s = "banyan-" + off + "-" + turn;
                    Shader.SetGlobalFloat(cut, 0f); yield return new WaitForSeconds(0.5f); yield return Shot(s + "-f1"); Shader.SetGlobalFloat(cut, 1f); yield return new WaitForSeconds(0.5f); yield return Shot(s + "-old"); Shader.SetGlobalFloat(cut, 0f);
                }
                break;
            }
            Say(n > 0, "banyan: the great tree was found");
        }
    }
}
