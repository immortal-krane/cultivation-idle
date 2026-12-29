// Pushing past a bush: its leaves rustle and one or two are shaken loose. Once for each bush gone into, louder at a run, nothing
// from one who stands, flies or swims. It starts itself; nothing is saved. -nobrush leaves it out.
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class BrushPast : MonoBehaviour
    {
        static readonly string[] Green = { "#6a7c40", "#8a8a48" }; // where the land names no colours of its own (AirBits.cs)
        public static BrushPast Here { get; private set; }
        /// <summary>For the checks: how many bushes have been brushed, and how loud the last was.</summary>
        public int Rustles { get; private set; }
        public float Loud { get; private set; }
        HandBits leaves; Walker walker; Vector3 last; float look, next;

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        static void Boot()
        {
            if (Application.isBatchMode || Here != null || Route.Flag("-nobrush")) return;
            var go = new GameObject("Brushed leaves"); DontDestroyOnLoad(go); Here = go.AddComponent<BrushPast>(); HandSound.Ready(HandSound.Of.Rustle);
        }

        void OnDestroy() { if (leaves != null) leaves.Forget(); if (Here == this) Here = null; }

        void Update()
        {
            if (Time.time < look) return; look = Time.time + 0.1f;
            if (walker == null) { walker = FindAnyObjectByType<Walker>(); if (walker == null) { look = Time.time + 1f; return; } }
            if (walker.Speed < 0.6f || walker.Flying || walker.Swimming || Underground.Now != null) return;
            var feet = walker.transform.position; Vector3 top = default; bool touched = false;
            foreach (var l in Land.All) if (l != null && l.wilds != null && l.wilds.Bush(feet, out top)) { touched = true; break; }
            if (!touched) { last = default; return; }
            // Once for a bush however long one is in it, and in a thicket not for every step.
            if (top == last || Time.time < next) return;
            bool run = walker.Speed > 3.5f; last = top; next = Time.time + (run ? 0.45f : 0.7f);
            Loud = run ? 0.4f : 0.2f; Rustles++; HandSound.Play(HandSound.Of.Rustle, Loud, run ? 1.15f : 0.95f);
            string[] hue; if (!AirBits.Leaves.TryGetValue(TileStreamer.HereId ?? "", out hue)) hue = Green;
            if (leaves == null) leaves = new HandBits();
            leaves.Throw(HandBits.Sort.Petals, top, walker.transform.forward * (run ? 0.6f : 0.25f) + Vector3.down * 0.5f, 0.3f, run ? 0.03f : 0.015f, 0.055f, 3.5f, HandMesh.Ink(hue[0]), HandMesh.Ink(hue[1]), feet.y);
        }

        void LateUpdate() { if (leaves != null) leaves.Draw(0); }
    }
}
