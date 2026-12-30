// Leads the arms of the figure to the work after its clip has played: each hand to a place in the world, the back bent as far as the arm
// falls short, and the tool turned to what it strikes. What it is told each frame is all there is to it; nothing is kept in the figure.
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class HandArms
    {
        public sealed class Arm
        {
            internal Transform upper, fore, hand, grip;
            internal float length;
            /// <summary>Where the grip is to be, and how much (0: the clip's own place for it).</summary>
            public Vector3 goal; public float weight;
            /// <summary>The way a held tool points, and where its edge looks, as far as `aim` says; else it lies as the hand does.</summary>
            public Vector3 point = Vector3.up, edge = Vector3.forward; public float aim;
            public Transform tool;
            /// <summary>How far past the wrist the palm lies, for a hand that has no socket of its own (the townsfolk's): 0 leaves everything at the wrist or the socket.</summary>
            public float past;
            public bool Ready { get { return grip != null; } }
            public Vector3 Grip { get { return grip == null ? goal : past <= 0f ? grip.position : grip.position + (hand.position - fore.position).normalized * past; } }
            public Vector3 Shoulder { get { return upper != null ? upper.position : goal; } }
        }

        public readonly Arm right = new Arm(), left = new Arm();
        Transform spine, body; Figure worn;
        /// <summary>The cultivator's "Spine" is the lowest joint of the back, the townsfolk's the highest, which brings no shoulder nearer: with this they bend at the lowest. Said before the first Wear.</summary>
        public bool low;
        /// <summary>How far they stoop over the work at all times, degrees.</summary>
        public float stoop;

        /// <summary>The figure may be changed for another at any time.</summary>
        public void Wear(Walker w) { Wear(w.figure, w.transform); }
        /// <summary>The same for somebody who is not the cultivator: their figure, and what stands on the ground.</summary>
        public void Wear(Figure figure, Transform stands)
        {
            if (worn == figure) return; worn = figure; body = stands; spine = null; if (worn == null) return;
            var f = worn.transform; spine = Figure.Find(f, "Spine"); if (low) while (spine != null && spine.parent != null && spine.parent.name.StartsWith("Spine", System.StringComparison.Ordinal)) spine = spine.parent; Bind(right, f, "Right", "SwordHand"); Bind(left, f, "Left", "LeftMiddle1"); // the palm, as the sword's socket is for the right
        }

        static void Bind(Arm a, Transform f, string side, string socket)
        {
            a.upper = Figure.Find(f, side + "Arm"); a.fore = Figure.Find(f, side + "ForeArm"); a.hand = Figure.Find(f, side + "Hand"); a.grip = (socket != null ? Figure.Find(f, socket) : null) ?? a.hand;
            if (a.upper == null || a.fore == null || a.hand == null) { a.grip = null; return; }
            a.length = Vector3.Distance(a.upper.position, a.fore.position) + Vector3.Distance(a.fore.position, a.hand.position);
        }

        /// <summary>After the clip, before anything looks at the hands.</summary>
        public void Place()
        {
            Bend(); Lead(right); Lead(left); Hold(right); Hold(left);
        }

        /// <summary>Over towards whatever is out of reach, no further than half way down.</summary>
        void Bend()
        {
            if (spine == null) return; float bent = stoop; if (stoop > 0f) spine.rotation = Quaternion.AngleAxis(stoop, Vector3.Cross(Vector3.up, body.forward)) * spine.rotation;
            for (int i = 0; i < 3; i++) // what is still short after the first is made up by the next
            {
                float most = 0f; Vector3 to = Vector3.zero; Want(right, ref most, ref to); Want(left, ref most, ref to); most = Mathf.Min(most, 55f - bent); if (most < 0.5f) return; bent += most;
                to -= body.position; to.y = 0f; if (to.sqrMagnitude < 0.01f) to = body.forward;
                spine.rotation = Quaternion.AngleAxis(most, Vector3.Cross(Vector3.up, to.normalized)) * spine.rotation;
            }
        }

        static void Want(Arm a, ref float most, ref Vector3 to)
        {
            if (!a.Ready || a.weight <= 0f) return; float far = Vector3.Distance(a.upper.position, a.goal) - a.length * 0.9f - a.past; if (far <= 0f) return;
            float turn = far / 0.42f * Mathf.Rad2Deg * 0.8f * a.weight; if (turn > most) { most = turn; to = a.goal; } // the shoulder is some 0.42 m over the waist
        }

        static void Lead(Arm a)
        {
            if (!a.Ready || a.weight <= 0.001f) return; var to = Vector3.Lerp(a.Grip, a.goal, a.weight);
            // The grip turns with the arm as it is led, so once is not enough where it lies off the wrist.
            for (int i = 0; i < (a.grip == a.hand && a.past <= 0f ? 1 : 4); i++) Lead(a, to);
        }

        static void Lead(Arm a, Vector3 to)
        {
            // The grip lies in the palm, a little past the wrist: the wrist is led so that the grip comes to the goal.
            var goal = to - (a.Grip - a.hand.position);
            Vector3 s = a.upper.position, e = a.fore.position, h = a.hand.position; float up = Vector3.Distance(s, e), low = Vector3.Distance(e, h), d = Mathf.Clamp(Vector3.Distance(s, goal), Mathf.Abs(up - low) + 0.01f, up + low - 0.005f);
            var axis = Vector3.Cross(h - s, e - s); if (axis.sqrMagnitude < 1e-7f) axis = Vector3.Cross(h - s, Vector3.down); if (axis.sqrMagnitude < 1e-7f) axis = Vector3.right; axis.Normalize();
            float was = Vector3.Angle(h - s, e - s), now = Corner(up, d, low), bent = Vector3.Angle(s - e, h - e), bend = Corner(up, low, d);
            a.upper.rotation = Quaternion.AngleAxis(now - was, axis) * a.upper.rotation;
            a.fore.rotation = Quaternion.AngleAxis(bend - bent, axis) * a.fore.rotation;
            a.upper.rotation = Quaternion.FromToRotation(a.hand.position - s, goal - s) * a.upper.rotation;
        }

        /// <summary>The angle between sides a and b of a triangle, in degrees, across from c.</summary>
        static float Corner(float a, float b, float c) { return Mathf.Acos(Mathf.Clamp((a * a + b * b - c * c) / (2f * a * b), -1f, 1f)) * Mathf.Rad2Deg; }

        void Hold(Arm a)
        {
            if (a.tool == null || !a.Ready) return;
            // As the hand has it: along the socket, its edge to the front and down.
            Vector3 along = a.grip.up, edge = Flat(body.forward - Vector3.up * 0.4f, along);
            var lies = Quaternion.LookRotation(edge, along);
            if (a.aim > 0f) lies = Quaternion.Slerp(lies, Quaternion.LookRotation(Flat(a.edge, a.point), a.point), a.aim);
            a.tool.SetPositionAndRotation(a.grip.position, lies);
        }

        static Vector3 Flat(Vector3 v, Vector3 off) { v = Vector3.ProjectOnPlane(v, off); return v.sqrMagnitude > 1e-5f ? v : Vector3.ProjectOnPlane(Vector3.right, off); }
    }
}
