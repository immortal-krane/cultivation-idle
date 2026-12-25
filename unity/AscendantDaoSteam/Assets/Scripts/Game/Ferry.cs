// A boat that carries you over the open sea, for the lands no road reaches (the Thousand Isles). Each landing is a spot on a
// pier with a boat by it; it names the landing it sails to. Stand there, press the use key, and after a short fade you step
// off at the other one, mount and all.
//
// A small boat lies by the landing where there is open water for one, and it is seen to leave: three seconds of sail before the
// fade, which the use key cuts short. Where no such water is found there is no boat, and one goes as before.
//
// The two landings are in different regions, and the other is not in until you are near it: so a landing knows only the other's
// name and about where it lies, and the exact place to stand is asked of it once its ground has come.
using System.Collections;
using System.Collections.Generic;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class Ferry : MonoBehaviour
    {
        /// <summary>Every landing of the tiles that are in.</summary>
        public static readonly List<Ferry> All = new List<Ferry>();
        /// <summary>The landing the cultivator could sail from now, or null.</summary>
        public static Ferry Near { get; private set; }
        /// <summary>On the way over; and in everything else that is like it: carried along a line, in one's own boat, or asleep. Nobody saves, works, talks or opens the map then.</summary>
        public static bool Sailing { get { return sailing || Rides.Aboard || OwnBoat.Out || Bed.Asleep; } }
        static bool sailing;

        public string id, to;
        /// <summary>Where it goes, as a player would say it: "Pearlhaven".</summary>
        public string where;
        /// <summary>About where the other landing lies.</summary>
        public Vector3 over;

        const float Reach = 2.6f, Fade = 0.6f, Patience = 90f;
        static Rig rig;

        void OnEnable() { All.Add(this); }
        void OnDisable() { All.Remove(this); if (Near == this) Near = null; }
        void OnDestroy() { if (boat != null) Destroy(boat.gameObject); }

        /// <summary>Nobody sails to a place that is not in this build of the world.</summary>
        bool Sails { get { var w = TileStreamer.World; return w != null && w.LandAt(over) != null; } }

        void Update()
        {
            if (rig == null) { rig = FindAnyObjectByType<Rig>(); if (rig == null) return; }
            bool here = !Sailing && !rig.Holding && !rig.walker.frozen && !rig.walker.Flying && (rig.walker.transform.position - transform.position).sqrMagnitude < Reach * Reach && Sails;
            if (here) Near = this; else if (Near == this) Near = null;
            if (!away) Lie((rig.walker.transform.position - transform.position).sqrMagnitude < 110f * 110f);
        }

        // ================================================================ the boat that is seen to leave

        const float Leaves = 3f, Run = 24f, Deck = 0.37f, Stands = -1.1f; // seconds of sail, the clear water it needs, how high and how far aft one stands
        Transform boat; Vector3 berth, course; float again; int looked; bool away;

        void Lie(bool near)
        {
            if (boat == null && near && looked < 32 && Time.time >= again && Sails) { again = Time.time + 0.6f; if (Berth(4.5f + 1.5f * (looked++ % 4))) boat = Build(); } // one distance at a time: it is some hundreds of rays
            if (boat == null) return;
            if (boat.gameObject.activeSelf != near) boat.gameObject.SetActive(near); if (near) Float(berth);
        }

        void Float(Vector3 p)
        {
            float t = Time.time; boat.SetPositionAndRotation(p + Vector3.up * (0.05f * Mathf.Sin(t * 1.1f)), Quaternion.LookRotation(course) * Quaternion.Euler(1.2f * Mathf.Sin(t * 0.9f), 0f, 1.8f * Mathf.Sin(t * 0.7f + 1f)));
        }

        /// <summary>Beside the landing, bow out, with nothing in its way: straight off the end of the pier first, then further and further round.</summary>
        bool Berth(float off)
        {
            for (int k = 0; k < 16; k++)
            {
                var way = Quaternion.Euler(0f, (k % 2 == 0 ? 1 : -1) * ((k + 1) / 2) * 22.5f, 0f) * -transform.forward; var p = transform.position + way * off; float level; bool open = true;
                if (!Afloat(p, float.NaN, out level) || transform.position.y - level > 4f) continue;
                var side = Vector3.Cross(Vector3.up, way) * 1.3f; float same;
                for (float s = -2.8f; s <= Run && open; s += 2f) open = Afloat(p + way * s, level, out same) && Afloat(p + way * s + side, level, out same) && Afloat(p + way * s - side, level, out same);
                if (!open) continue;
                berth = new Vector3(p.x, level, p.z); course = way; return true;
            }
            return false;
        }

        /// <summary>Water here, as high as it is by the landing, a metre deep and with nothing over it.</summary>
        static bool Afloat(Vector3 p, float as_, out float level)
        {
            bool hot; level = Waters.Over(p, out hot); if (hot || level < -500f || Mathf.Abs(level - as_) > 0.3f) return false; RaycastHit hit;
            return !Physics.Raycast(new Vector3(p.x, level + 7f, p.z), Vector3.down, out hit, 8f, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore);
        }

        internal static Transform Build()
        {
            var mesh = HandMesh.Get("ferry-skiff", h =>
            {
                Color hull = HandMesh.Ink("#6b4a33"), rail = HandMesh.Ink("#8a6444"), deck = HandMesh.Ink("#9c7a55"), sail = HandMesh.Ink("#b98a58"), spar = HandMesh.Ink("#5a4030");
                h.Box(new Vector3(0, 0f, 0), new Vector3(1.3f, 0.7f, 4.6f), hull, Quaternion.identity, 1.3f, 1.2f); h.Box(new Vector3(0, 0.36f, 0), new Vector3(1.55f, 0.02f, 5.3f), deck);
                for (int s = -1; s <= 1; s += 2) { h.Box(new Vector3(s * 0.82f, 0.48f, 0), new Vector3(0.08f, 0.26f, 5.4f), rail); h.Box(new Vector3(0, 0.52f, s * 2.7f), new Vector3(1.7f, 0.34f, 0.1f), rail); }
                h.Rod(new Vector3(0, 0.3f, 0.9f), new Vector3(0, 4.7f, 0.9f), 0.07f, 0.045f, spar); // the mast, and a sail on battens
                for (int k = 0; k < 4; k++)
                {
                    float y = 1.5f + k * 0.72f, w = 1.25f - k * 0.13f, v = w - 0.13f; h.Rod(new Vector3(-w * 0.5f, y, 0.98f), new Vector3(w, y + 0.1f, 1.1f), 0.025f, 0.025f, spar, spar, 5); if (k == 3) break;
                    h.Quad(new Vector3(-w * 0.5f, y, 0.98f), new Vector3(-v * 0.5f, y + 0.72f, 0.98f), new Vector3(v, y + 0.82f, 1.1f), new Vector3(w, y + 0.1f, 1.1f), sail);
                }
                h.Rod(new Vector3(0.25f, 0.9f, -2.0f), new Vector3(0.55f, -0.5f, -4.0f), 0.035f, 0.03f, spar); // the steering oar
            });
            var go = new GameObject("Ferry boat", typeof(MeshFilter), typeof(MeshRenderer)); go.GetComponent<MeshFilter>().sharedMesh = mesh; go.GetComponent<MeshRenderer>().sharedMaterial = HandMesh.Paint; return go.transform; // no collider: nobody is stopped by it or left on it
        }

        /// <summary>
        /// Aboard and out over the water, until the picture has faded. Whatever stops it (no boat, the use key, the boat gone) the journey goes
        /// on: Sail sets them down at the other side, and Walker.Teleport gives them their body back.
        /// </summary>
        IEnumerator Leave(Walker w)
        {
            if (boat == null || !boat.gameObject.activeSelf) yield break;
            away = true; yield return Curtain.Draw(1f, 0.25f);
            var body = w.GetComponent<CharacterController>(); w.enabled = false; if (body != null) body.enabled = false;
            if (w.figure != null) w.figure.Loop("Idle", 0.1f);
            float t = 0f; bool closing = false; rig.StartCoroutine(Curtain.Draw(0f, 0.3f));
            while (t < Leaves + Fade && boat != null)
            {
                Float(berth + course * (1.5f * t * t)); w.transform.SetPositionAndRotation(boat.TransformPoint(0f, Deck, Stands), Quaternion.LookRotation(course));
                if (!closing && (t >= Leaves || t > 0.5f && rig.controls != null && rig.controls.Interact.WasPressedThisFrame())) { closing = true; t = Mathf.Min(t, Leaves); rig.StartCoroutine(Curtain.Draw(1f, Fade)); shut = Time.unscaledTime + Fade; }
                if (closing && Time.unscaledTime >= shut) break;
                yield return null; t += Mathf.Min(Time.unscaledDeltaTime, 0.05f);
            }
        }
        float shut;

        /// <summary>Away, from the landing one stands at (Rig's use key).</summary>
        public static void Board() { if (Near != null && !Sailing) rig.StartCoroutine(Near.Sail()); }

        IEnumerator Sail() // runs on the rig: this landing goes out of the world on the way
        {
            sailing = true; Near = null;
            var w = rig.walker; var world = TileStreamer.World; string there = to; var far = over;
            var back = new Rig.Footing { at = transform.position, facing = transform.eulerAngles.y + 180f };
            if (w.riding != null) w.riding.Leave();
            w.frozen = true;
            yield return Leave(w);
            yield return Curtain.Draw(1f, Fade);
            away = false;
            w.enabled = false; w.Teleport(far + Vector3.up * 3f, w.transform.eulerAngles.y);
            yield return null;
            float late = Time.unscaledTime + Patience; Ferry landing = null;
            while (landing == null && Time.unscaledTime < late)
            {
                if (world.ReadyRound(far, 120f)) { landing = All.Find(f => f.id == there); if (landing == null) break; }
                yield return null;
            }
            if (landing == null) Debug.LogError("[Ferry] no landing called " + there + "; sailed back");
            rig.Return(new List<Rig.Footing> { landing != null ? new Rig.Footing { at = landing.transform.position, facing = landing.transform.eulerAngles.y } : back });
            while (rig.Holding) yield return null;
            w.frozen = false;
            yield return null; yield return null; // the camera has come round behind them
            yield return Curtain.Draw(0f, Fade);
            sailing = false;
        }
    }
}
