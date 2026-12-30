// Whether a hole that is to hold water does (-only holelook -spot "venomJungle:greenEye.ledge" -shots): from a thing of a new place, the ground and the water
// round it on a net of four metres, the nearest water told with how deep it lies, then pictures from where they stand and from its shore.
using System;
using System.Collections;
using System.Globalization;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void HoleLookPart() { More["holelook"] = t => t.HoleLookRun(); }

        IEnumerator HoleLookRun()
        {
            var c = CultureInfo.InvariantCulture; Keys(); if (Weather.Here != null) Weather.Here.Hold("clear"); k.clock.running = false; k.clock.hour = 12f; string who = Route.Arg("-spot"); string head = "holelook " + who + ": ";
            yield return LentPage(head, who, "hole"); k.Hud.CloseAll(); var me = w.transform.position; said.Add("LOOK " + head + "they stand at " + LentAt(me));
            float low = 9999f, near = 9999f, level = 0f; Vector3 lowAt = me, wet = me; int waters = 0, mask = FollowCamera.Solid & ~(1 << 2); string row; bool hot;
            for (int z = -20; z <= 20; z++)
            {
                row = ""; for (int x = -20; x <= 20; x++)
                {
                    var p = me + new Vector3(x * 4f, 0f, z * 4f); RaycastHit h; if (!Physics.Raycast(p + Vector3.up * 60f, Vector3.down, out h, 200f, mask, QueryTriggerInteraction.Ignore)) { row += " ----"; continue; }
                    float over = Waters.Over(h.point, out hot); bool isWet = over > h.point.y + 0.05f; if (h.point.y < low) { low = h.point.y; lowAt = h.point; }
                    row += (isWet ? "~" : " ") + (h.point.y - me.y).ToString("0", c).PadLeft(4); if (!isWet) continue; waters++; float d = Flat_(h.point, me); if (d < near) { near = d; wet = h.point; level = over; }
                }
                said.Add("LOOK net " + row);
            }
            said.Add("LOOK " + head + "lowest ground " + (low - me.y).ToString("0.0", c) + " m at " + LentAt(lowAt) + ", water there " + Waters.Over(lowAt, out hot).ToString("0.0", c));
            Say(waters > 0, head + (waters > 0 ? waters + " points of water; the nearest " + near.ToString("0", c) + " m off at " + LentAt(wet) + ", its face " + (level - me.y).ToString("0.0", c) + " m from their feet, " + (level - wet.y).ToString("0.0", c) + " m deep" : "NO water within eighty metres"));
            k.rig.follow.yaw = Turn_(lowAt - me); yield return new WaitForSeconds(1.5f); Snap("hole-1-from-the-spot"); yield return new WaitForSeconds(0.5f);
            yield return Put(lowAt + Vector3.up * 0.3f, Turn_(me - lowAt)); yield return new WaitForSeconds(1f); Snap("hole-2-from-the-bottom"); yield return new WaitForSeconds(0.5f); k.rig.follow.yaw += 180f; yield return new WaitForSeconds(1.5f); Snap("hole-3-the-other-way"); yield return new WaitForSeconds(0.5f);
        }
        static float Flat_(Vector3 a, Vector3 b) { a.y = b.y = 0f; return Vector3.Distance(a, b); }
    }
}
