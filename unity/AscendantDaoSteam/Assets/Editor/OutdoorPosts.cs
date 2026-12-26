// What stands before each of the people out of doors who are at work: a well, a forge, a rack of fish, a stall, a boat. The
// builder that put them there knew it; this reads it off again by the kit's own names (Core/Posts.cs, OutOfDoors) and writes it with the
// person, so that the crowd can give each work its own beat and sound and send others there when it is free (Crowd.Day.cs). It
// moves nobody. A land has these from its next build on.
//
// Compiled outside Unity; no land has been built with it yet (docs/world-plan/improve/PEOPLE.md).
using System.Collections.Generic;
using AscendantDao.Game;
using UnityEngine;

namespace AscendantDao.EditorTools
{
    public static partial class FoothillsBuilder
    {
        /// <summary>The hands at a dyer's vats, which had nobody. After everybody else and with their own dice: nobody else moves for them.</summary>
        static void DyeHands()
        {
            int n = 0; further = true; furthest = 480f; // they go home as everybody does
            foreach (var k in kitPicks)
            {
                string m = Bare(k.f.model); if (m != "dyeVatBlue" && m != "dyeVatRed") continue; var rnd = new System.Random(unchecked((int)(k.f.c.x * 73f) * 31 + (int)(k.f.c.y * 73f)) & 0x7fffffff); if (rnd.NextDouble() > 0.6) continue;
                for (int a = 0; a < 8; a++)
                {
                    var d = FwdOf(k.yaw + a * 45f); var p = k.f.c + d * (Mathf.Max(k.f.w, k.f.d) * 0.5f + 0.55f); if (!Stand2(p)) continue;
                    Door door; var way = WayHome(p, 0f, out door); if (way == null) continue; var pts = new List<Vector3> { OnGround(p) }; foreach (var q in way) pts.Add(Along(q)); pts.Add(door.step); pts.AddRange(door.inside); StepRound(pts, pts.Count - door.inside.Length);
                    AddPerson(rnd.NextDouble() < 0.6 ? "washerwoman" : "townsman", Crowd.Act.Keep, rnd, YawOfDir(-d), Rand(rnd, 6.5f, 8f), Rand(rnd, 15.5f, 18f), false, OnGround(p)); n++;
                    var one = folk[folk.Count - 1]; one.home = Often(pts); folk[folk.Count - 1] = one; break;
                }
            }
            further = false;
            if (n > 0) report.Add("At the dyers' vats: " + n);
        }

        static string Bare(string model) { return model == null ? null : model.StartsWith("kit:") ? model.Substring(4) : model; }

        /// <summary>For each who works where they stand, the nearest thing with a use, within a step and an arm of its edge.</summary>
        static void Posted()
        {
            var many = new SortedDictionary<string, int>(); int none = 0;
            for (int i = 0; i < folk.Count; i++)
            {
                var one = folk[i]; if (one.path.Length > 1 || one.act != Crowd.Act.Keep && one.act != Crowd.Act.Crouch && one.act != Crowd.Act.Lift && !(one.act == Crowd.Act.Wait && lookNames[one.look] == "fisherman")) continue;
                var p = new Vector2(one.path[0].x, one.path[0].z); var best = PostKind.None; float least = 1.3f;
                foreach (var d in dress) Nearer(d.v.name, Vector2.Distance(new Vector2(d.at.x, d.at.z), p) - Mathf.Min(d.v.w, d.v.d) * 0.5f * d.scale, ref best, ref least);
                foreach (var g in plants) if (g.model.EndsWith("Well")) Nearer("Well", Vector2.Distance(new Vector2(g.at.x, g.at.z), p) - 0.7f, ref best, ref least);
                foreach (var k in kitPicks) { var l = PickLocal(k, p); float x = Mathf.Max(0f, Mathf.Abs(l.x) - k.f.w * 0.5f), y = Mathf.Max(0f, Mathf.Abs(l.y) - k.f.d * 0.5f); if (x < 2f && y < 2f) Nearer(Bare(k.f.model), new Vector2(x, y).magnitude, ref best, ref least); }
                if (best == PostKind.None) foreach (var b in boatAt) if (Vector2.Distance(b.Key, p) < 4.5f) best = PostKind.Boat;
                if (best == PostKind.None) { none++; continue; } one.post = best; folk[i] = one; int had; many.TryGetValue(best.ToString(), out had); many[best.ToString()] = had + 1;
            }
            var said = new List<string>(); foreach (var m in many) said.Add(m.Key + " " + m.Value); report.Add("Posts out of doors: " + (said.Count > 0 ? string.Join(", ", said.ToArray()) : "none") + (none > 0 ? "; " + none + " at work with nothing named by them" : ""));
        }
        static void Nearer(string thing, float off, ref PostKind best, ref float least) { if (off >= least) return; var kind = Posts.OutOfDoors(thing); if (kind == PostKind.None) return; least = off; best = kind; }
    }
}
