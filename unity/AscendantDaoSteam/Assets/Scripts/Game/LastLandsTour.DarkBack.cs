// The back that goes by before a terror of the water is seen (DarkBack.cs), at each of the four lairs. Its shape as drawn is measured, corner by corner, against the water as the
// shader draws it (_Stirred, the same smoothstep as in Water.shader): out of it in the middle of its way, too deep to be seen at both ends, over deep water all along. Here it is
// sent by the check, for a cultivator whose terror is not at home. With -noback it must say FAIL.
using System.Collections;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void DarkBackPart() { More["darkback"] = t => t.DarkBackRun(); }

        IEnumerator DarkBackRun()
        {
            var water = StirredWater.Here; if (water == null) { Say(false, "darkback: no water stirs"); yield break; } Weather.Here.Hold("clear"); k.clock.hour = 10f; int went = 0, own = 0;
            foreach (var land in new[] { "leviathanCoast", "blackwindMarsh", "willowmere", "thousandIsles" })
            {
                var gate = System.Array.Find(k.places, q => q.region == land && q.id == SaveKeeper.Arrival); if (gate == null) { Say(false, "darkback: no place in " + land); continue; } yield return Put(gate.at, gate.facing); yield return Until(() => Land.Of(land) != null && Sites.Here != null, 60f); var lair = Sites.Here != null ? Sites.Here.Find("terror_" + land) : null; if (lair == null) { Say(false, "darkback: no lair in " + land); continue; }
                int sent = DarkBack.Sent; yield return Put(lair.stand, lair.yaw); yield return new WaitForSeconds(3f); yield return Until(() => !water.Stirring, StirredWater.Lasts + 2f); if (DarkBack.Sent > sent) own++; float wide, back; Vector3 at; if (!StirredWater.Knows(lair.id, out wide, out back) || !water.Find(lair, out at)) { said.Add("LOOK darkback: no deep water by the lair in " + land); continue; }
                var you = w.transform.position; k.rig.follow.yaw = Beings.Yaw(at - you); k.rig.follow.pitch = 14f; yield return new WaitForSeconds(1f); if (!water.Begin(at, wide, back)) { said.Add("LOOK darkback: the water in " + land + " would not stir"); continue; } DarkBack.Pass(lair.id, at, wide, you);
                float most = -99f, first = 99f, last = 99f; int frames = 0, dry = 0; Vector3[] corners = null; bool shot = false; float end = Time.realtimeSinceStartup + 60f; while (water.Stirring && water.Age < DarkBack.Until + 0.5f && Time.realtimeSinceStartup < end) { yield return null; if (!DarkBack.Goes) continue; if (corners == null) corners = DarkBack.Corners; last = OverWater(water, corners, ref dry); if (frames++ == 0) first = last; most = Mathf.Max(most, last); if (!shot && water.Age > 4.8f) { shot = true; StartCoroutine(Shot("darkback-" + land)); } }
                if (frames == 0) { said.Add("LOOK darkback: " + (DarkBack.Found ? "it had a way and did not go in " : "no way through deep water in ") + land); continue; } went++;
                Say(most > 0.3f && most < 3f && first < -0.9f && last < -0.9f, "darkback: " + land + ", its highest corner is " + most.ToString("0.0") + " m over the water in the middle, " + first.ToString("0.0") + " m as it comes and " + last.ToString("0.0") + " m as it goes, " + Beings.Flat(at, you).ToString("0") + " m off"); Say(dry == 0, "darkback: " + land + ", " + dry + " corners stood out where there is no deep water");
            }
            Say(went > 0, "darkback: it went by in " + went + " of 4 lands"); if (own == 0) said.Add("LOOK darkback: no terror was at home, so it never went by itself: come to a lair on a save where one is");
        }

        /// <summary>How far the highest corner of the shape stands over the water drawn there; and how many of those over it have no water under them.</summary>
        static float OverWater(StirredWater water, Vector3[] corners, ref int dry)
        {
            Vector4 s = Shader.GetGlobalVector("_Stirred"), h = Shader.GetGlobalVector("_StirredHow"); float most = -99f; int n = 0;
            foreach (var v in corners)
            {
                var p = DarkBack.Where.MultiplyPoint3x4(v); float x = Mathf.Clamp01((new Vector2(p.x - s.x, p.z - s.y).magnitude - s.z * 0.4f) / (s.z * 0.6f)), over = p.y - (h.z - s.w * (1f - x * x * (3f - 2f * x))); most = Mathf.Max(most, over);
                if (over > 0f && n++ % 20 == 0) { float top; if (water.Depth(new Vector3(p.x, h.z, p.z), out top) < 0.3f) dry++; }
            }
            return most;
        }
    }
}
