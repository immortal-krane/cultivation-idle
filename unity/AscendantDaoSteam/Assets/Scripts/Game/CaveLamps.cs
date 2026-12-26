// Lamps a cavern wants besides those it was built with: a paper lantern set down on the floor by something one is asked to look at, where the
// nearest hanging one is too far off to show it. It is one of the plan's own lamps from then on, lit and put out with them.
using System.Collections.Generic;
using UnityEngine;

namespace AscendantDao.Game
{
    public static class CaveLamps
    {
        /// <summary>For the check: from how far a lamp shows a small thing on the floor.</summary>
        public const float Near = 3f;

        /// <summary>In the plan's own frame, over the floor: Kilnrow's broken jar, at the end of the cold vault. The nearest lamp hangs five metres off.</summary>
        static readonly Dictionary<string, Vector3[]> Wanted = new Dictionary<string, Vector3[]> { { "cavern_kilnrow", new[] { new Vector3(13.4f, -0.8f, -46f) } } };

        /// <summary>One let down on a cord from a pole lashed to a rail, where the thing to look at is water far below: the pole's foot, and the lantern. Gorgehead's stream, three metres under the opening one looks down from.</summary>
        static readonly Dictionary<string, Vector3[]> Hung = new Dictionary<string, Vector3[]> { { "cavern_soulValley", new[] { new Vector3(-5.15f, 0.35f, -31.15f), new Vector3(-3.6f, -2.1f, -31.15f) } } };

        /// <summary>Before the plan is first shown, so that the lantern is hidden and lit with the rest. `-darkjar` leaves it out, to see that the check can fail.</summary>
        public static void Dress(RoomPlan plan, string cavern)
        {
            Vector3[] at; if (plan.lamps.Length == 0 || Route.Flag("-darkjar")) return; Vector3[] rope; bool hung = Hung.TryGetValue(cavern, out rope); if (!Wanted.TryGetValue(cavern, out at)) { if (!hung) return; at = new[] { rope[1] }; } var all = new List<Light>(plan.lamps);
            if (hung)
            {
                Vector3 foot = rope[0], tip = new Vector3(rope[1].x, foot.y + 0.3f, foot.z), top = rope[1] + Vector3.up * 0.36f; var pole = new GameObject("Lantern pole", typeof(MeshFilter), typeof(MeshRenderer)); pole.transform.SetParent(plan.transform, false);
                pole.GetComponent<MeshFilter>().sharedMesh = HandMesh.Get("cave-pole-" + cavern, h => { Color wood = HandMesh.Ink("#4a3626"), cord = HandMesh.Ink("#b59a6a"); var back = foot + (foot - tip).normalized * 0.35f; h.Rod(back, tip, 0.045f, 0.03f, wood, wood); h.Rod(tip, top, 0.012f, 0.012f, cord, cord, 5); });
                var pr = pole.GetComponent<MeshRenderer>(); pr.sharedMaterial = HandMesh.Paint; pr.shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off;
            }
            foreach (var p in at)
            {
                var go = new GameObject("Lantern", typeof(MeshFilter), typeof(MeshRenderer)); go.transform.SetParent(plan.transform, false); go.transform.localPosition = p;
                go.GetComponent<MeshFilter>().sharedMesh = HandMesh.Get("cave-lantern", h =>
                {
                    Color paper = HandMesh.Ink("#ffd9a0", 1f), wood = HandMesh.Ink("#4a3626");
                    h.Turned(Vector3.zero, wood, 8, new Vector2(0.001f, 0f), new Vector2(0.11f, 0f), new Vector2(0.11f, 0.03f), new Vector2(0.001f, 0.03f));
                    h.Turned(new Vector3(0f, 0.03f, 0f), paper, 8, new Vector2(0.09f, 0f), new Vector2(0.14f, 0.1f), new Vector2(0.14f, 0.2f), new Vector2(0.09f, 0.3f));
                    h.Turned(new Vector3(0f, 0.33f, 0f), wood, 8, new Vector2(0.001f, 0f), new Vector2(0.1f, 0f), new Vector2(0.1f, 0.03f), new Vector2(0.001f, 0.03f));
                });
                var r = go.GetComponent<MeshRenderer>(); r.sharedMaterial = HandMesh.Paint; r.shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off; var block = new MaterialPropertyBlock(); block.SetColor(HandMesh.Glow, new Color(1f, 0.7f, 0.36f) * 0.9f); r.SetPropertyBlock(block);
                var lit = new GameObject("Light"); lit.transform.SetParent(go.transform, false); lit.transform.localPosition = new Vector3(0f, hung ? -0.25f : 0.75f, 0f); var l = lit.AddComponent<Light>(); // over it, or it would light nothing but the floor beside it
                l.type = LightType.Point; l.color = plan.lamps[0].color; l.range = hung ? 7.5f : 6f; l.intensity = 3.4f; l.shadows = LightShadows.None; all.Add(l);
            }
            plan.lamps = all.ToArray();
        }

        /// <summary>For the check: where this file says a thing wants a lantern of its own, a lamp stands near enough to show it.</summary>
        public static bool Seen(RoomPlan plan, string cavern, Vector3 thing)
        {
            Vector3[] at_; if (!(Wanted.TryGetValue(cavern, out at_) && System.Array.Exists(at_, p => Vector3.Distance(p, thing) < 1.5f)) && !(Hung.TryGetValue(cavern, out at_) && Vector2.Distance(new Vector2(at_[1].x, at_[1].z), new Vector2(thing.x, thing.z)) < Near)) return true; float best = float.MaxValue; var at = plan.transform.TransformPoint(thing); foreach (var l in plan.lamps) best = Mathf.Min(best, Vector3.Distance(l.transform.position, at)); return best < Near;
        }
    }
}
