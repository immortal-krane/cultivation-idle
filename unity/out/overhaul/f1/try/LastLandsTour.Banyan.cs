// Trial only, not in the game: somebody just behind a tree of each one-piece kind, with F1's bark (-f1) and the old way (-old).
using System.Collections; using System.Collections.Generic; using System.Reflection; using UnityEngine;
namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        IEnumerator BanyanRun()
        {
            Weather.Here.Hold("clear"); k.clock.hour = 11f; int cut = Shader.PropertyToID("_CutBark"), n = 0; var done = new HashSet<string>(); var any = BindingFlags.Instance | BindingFlags.NonPublic | BindingFlags.Public;
            foreach (var land in new[] { "azureFoothills", "southernWilds", "leviathanCoast", "cloudpiercer" })
            {
                var gate = System.Array.Find(k.places, q => q.region == land && q.id == SaveKeeper.Arrival); if (gate == null) continue; yield return Put(gate.at, gate.facing); yield return Until(() => Land.Of(land) != null, 30f); if (Land.Of(land) == null) continue; yield return new WaitForSeconds(1f);
                var wilds = Land.Of(land).GetComponentInChildren<Wilds>(); if (wilds == null) continue;
                System.Array items; try { items = (System.Array)typeof(Wilds).GetField("items", any).GetValue(wilds).GetType().GetMethod("ToArray").Invoke(typeof(Wilds).GetField("items", any).GetValue(wilds), null); } catch (System.Exception e) { said.Add("LOOK no list: " + e.Message); continue; }
                if (items.Length == 0) continue; var type = items.GetValue(0).GetType(); FieldInfo at = type.GetField("at"), kind = type.GetField("kind"), tall = type.GetField("height"); var best = new Dictionary<int, KeyValuePair<Vector3, float>>(); var near = new Dictionary<int, float>();
                foreach (var i in items)
                {
                    int c = (byte)kind.GetValue(i); string name = wilds.kinds[c].name; if (done.Contains(name) || !(name.EndsWith("banyan") || name.EndsWith("bamboo") || name.EndsWith("Palm") || name.EndsWith("huangshanPine") || name.EndsWith("PineTall"))) continue;
                    float h = (float)tall.GetValue(i); if (h < 6f) continue; var p = (Vector3)at.GetValue(i); float d = (p - gate.at).magnitude; float was; if (near.TryGetValue(c, out was) && was <= d) continue; near[c] = d; best[c] = new KeyValuePair<Vector3, float>(p, h);
                }
                foreach (var b in best)
                {
                    string name = wilds.kinds[b.Key].name; float r = wilds.kinds[b.Key].trunk * b.Value.Value; done.Add(name);
                    foreach (float turn in new[] { 0f, 120f, 240f })
                    {
                        var way = Quaternion.Euler(0f, turn, 0f) * Vector3.forward; var p = b.Value.Key + way * (r + 1.3f); yield return Put(p, turn); k.rig.follow.yaw = turn; yield return new WaitForSeconds(2.5f); string s = "banyan-" + name.Replace("trees/", "") + "-" + turn;
                        said.Add("LOOK " + s + " in " + land + ": " + b.Value.Value.ToString("0.0") + " m tall, trunk " + r.ToString("0.00") + ", camera " + Vector3.Distance(k.rig.follow.transform.position, w.transform.position).ToString("0.0") + " m from the player"); n++;
                        Shader.SetGlobalFloat(cut, 0f); yield return new WaitForSeconds(0.5f); yield return Shot(s + "-f1"); Shader.SetGlobalFloat(cut, 1f); yield return new WaitForSeconds(0.5f); yield return Shot(s + "-old"); Shader.SetGlobalFloat(cut, 0f);
                    }
                }
            }
            Say(n > 0, "banyan: trees of one piece were stood behind, " + done.Count + " kinds");
        }
    }
}
