// A city's gate that shuts by night: two leaves that turn on their hinges at ten in the evening and stand open again from five. Shut, they
// leave 2.6 m between them, so nobody is ever shut in or out. They wait while the cultivator is where they turn, and nothing is saved.
// The world builder hangs them (Editor/LandNightGates.cs), open. -gatesopen leaves them so.
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class NightGate : MonoBehaviour
    {
        public const float Shuts = 22f, Opens = 5f;
        const float Near = 170f, Slow = 12f, Free = 1f;
        /// <summary>The leaves, and how far each is turned when it is folded open, in degrees.</summary>
        public Transform[] leaves = new Transform[0];
        public float[] folded = new float[0];
        /// <summary>The ground they turn over, in the gate's own frame.</summary>
        public Bounds sweep;
        /// <summary>For the checks: 0 open, 1 shut.</summary>
        public float Shut { get; private set; }
        static Walker walker; float next, to; bool near, begun;
        static readonly bool always = Route.Flag("-gatesopen");

        void Update()
        {
            if (always) return;
            if (Time.time >= next)
            {
                next = Time.time + 0.5f; if (DayClock.Now == null) return; to = DayClock.Within(DayClock.Now.hour, Shuts, Opens) ? 1f : 0f;
                var eye = Camera.main; near = eye != null && (eye.transform.position - transform.position).sqrMagnitude < Near * Near;
                if (!near || !begun) { begun = true; if (Shut != to && !InTheWay()) { Shut = to; Turn(); } return; } // nobody sees it: it is as it should be
            }
            if (!near || Shut == to || InTheWay()) return;
            Shut = Mathf.MoveTowards(Shut, to, Time.deltaTime / Slow); Turn();
        }

        bool InTheWay()
        {
            if (walker == null) walker = FindAnyObjectByType<Walker>(); if (walker == null) return false;
            var at = transform.InverseTransformPoint(walker.transform.position); var room = sweep; room.Expand(Free * 2f); return room.Contains(at);
        }

        void Turn() { float part = Mathf.SmoothStep(0f, 1f, Shut); for (int i = 0; i < leaves.Length; i++) if (leaves[i] != null) leaves[i].localRotation = Quaternion.Euler(0f, folded[i] * (1f - part), 0f); }
    }
}
