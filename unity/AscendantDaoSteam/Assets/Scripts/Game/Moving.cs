// A part of a building that moves: a rope wheel, a bell in its frame, a goods car on its rope, a sluice gate, the car of a ride. The world
// builder puts it down (Editor/LandParts.cs) with one way of moving and the places it goes between. It has nothing to run into, and stands
// still while nobody is near enough to see it.
using System.Collections.Generic;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class Moving : MonoBehaviour
    {
        /// <summary>Turns: round and round, or with a ride. Swings: to and fro. Rows: to and fro and up and down, as an oar. Bobs: on water. Carries: between two places and back, with a rest at each. Opens: from one to the other when what the player did says so. Car: a ride's own car, or the one that goes against it.</summary>
        public enum How { Turns, Swings, Rows, Bobs, Carries, Opens, Car }
        public How how;
        /// <summary>What it turns or swings about, in its own directions.</summary>
        public Vector3 axis = Vector3.right;
        /// <summary>Turns: degrees a second, or degrees a metre with a ride. Swings and Rows: how far each way, in degrees. Bobs: metres.</summary>
        public float much = 20f;
        /// <summary>Once there and back, or once from one place to the other.</summary>
        public float seconds = 4f;
        public float rest = 6f;
        /// <summary>The two places, in the world.</summary>
        public Vector3 from, to;
        /// <summary>The ride it goes with ("place.id"), or "".</summary>
        public string ride = "";
        /// <summary>A Car: the one that comes down as the other goes up. Something that Turns: the other way about.</summary>
        public bool against;
        /// <summary>A Car: where on it one stands, and where its rope is made fast, in its own measure.</summary>
        public Vector3 stand, hang;
        /// <summary>Opens: the place, and the id among what is changed there.</summary>
        public string place = "", when = "";

        const float Near = 170f;
        static readonly List<Moving> all = new List<Moving>();
        Vector3 at; Quaternion turned; float next, since, open, struck = -1f; bool near;

        void Awake() { at = transform.position; turned = transform.localRotation; since = Mathf.Repeat(at.x * 0.37f + at.z * 0.71f, 7f); } // no two of them in step
        void OnEnable() { all.Add(this); next = 0f; }
        void OnDisable() { all.Remove(this); }

        /// <summary>The car a ride has of its own, if its part of the world is in.</summary>
        internal static Moving CarOf(string key) { foreach (var m in all) if (m.how == How.Car && !m.against && m.ride == key) return m; return null; }

        /// <summary>Somebody rang here: the bell nearest to it swings.</summary>
        public static void Rung(Vector3 where)
        {
            Moving best = null; float least = 4.5f; foreach (var m in all) if (m.how == How.Swings) { float d = Vector3.Distance(m.at, where); if (d < least) { least = d; best = m; } }
            if (best != null) best.struck = 0f;
        }

        void Update()
        {
            if (Time.time >= next)
            {
                next = Time.time + 1f; var eye = Camera.main; near = eye == null || (eye.transform.position - transform.position).sqrMagnitude < Near * Near;
                if (how == How.Opens) { int now = School.Shows(place, when); if (now >= 0) open = now; }
            }
            if (!near) return;
            float t = Time.time + since, turn = seconds > 0.01f ? t / seconds * Mathf.PI * 2f : 0f;
            switch (how)
            {
                case How.Turns:
                    if (ride.Length == 0) { transform.Rotate(axis, much * Time.deltaTime, Space.Self); break; }
                    var r = Rides.Of(ride); if (r != null) transform.localRotation = turned * Quaternion.AngleAxis((against ? -1f : 1f) * r.at * much, axis);
                    break;
                case How.Swings:
                    float far = much; if (struck >= 0f) { struck += Time.deltaTime; far += 16f * Mathf.Exp(-struck * 0.5f); if (struck > 10f) struck = -1f; }
                    transform.localRotation = turned * Quaternion.AngleAxis(Mathf.Sin(turn) * far, axis);
                    break;
                case How.Rows: transform.localRotation = turned * Quaternion.AngleAxis(Mathf.Sin(turn) * much, axis) * Quaternion.AngleAxis(Mathf.Cos(turn) * much * 0.4f, Vector3.forward); break;
                case How.Bobs: transform.position = at + Vector3.up * (Mathf.Sin(turn) * much); transform.localRotation = turned * Quaternion.Euler(Mathf.Sin(turn * 0.7f) * 1.2f, 0f, Mathf.Cos(turn * 0.9f) * 1.5f); break;
                case How.Carries:
                    float leg = seconds + rest, gone = Mathf.Repeat(t, leg * 2f); bool home = gone > leg; if (home) gone -= leg; gone = Mathf.SmoothStep(0f, 1f, Mathf.Clamp01(gone / Mathf.Max(0.5f, seconds)));
                    transform.position = Vector3.Lerp(from, to, home ? 1f - gone : gone);
                    break;
                case How.Opens: transform.position = Vector3.MoveTowards(transform.position, open > 0.5f ? to : from, Vector3.Distance(from, to) / Mathf.Max(0.5f, seconds) * Time.deltaTime); break;
                case How.Car:
                    if (!against) break; // the ride itself moves that one (Rides.Put)
                    var with = Rides.Of(ride); if (with != null && with.length > 0f) transform.position = Vector3.Lerp(from, to, with.at / with.length); // from: where it is while the other is at the first end
                    break;
            }
        }
    }
}
