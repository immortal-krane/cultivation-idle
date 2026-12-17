// A boat that carries you over the open sea, for the lands no road reaches (the Thousand Isles). Each landing is a spot on a
// pier with a boat by it; it names the landing it sails to. Stand there, press the use key, and after a short fade you step
// off at the other one, mount and all.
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
        public static bool Sailing { get; private set; }

        public string id, to;
        /// <summary>Where it goes, as a player would say it: "Pearlhaven".</summary>
        public string where;
        /// <summary>About where the other landing lies.</summary>
        public Vector3 over;

        const float Reach = 2.6f, Fade = 0.6f, Patience = 90f;
        static Rig rig;

        void OnEnable() { All.Add(this); }
        void OnDisable() { All.Remove(this); if (Near == this) Near = null; }

        /// <summary>Nobody sails to a place that is not in this build of the world.</summary>
        bool Sails { get { var w = TileStreamer.World; return w != null && w.LandAt(over) != null; } }

        void Update()
        {
            if (rig == null) { rig = FindAnyObjectByType<Rig>(); if (rig == null) return; }
            bool here = !Sailing && !rig.Holding && !rig.walker.frozen && !rig.walker.Flying && (rig.walker.transform.position - transform.position).sqrMagnitude < Reach * Reach && Sails;
            if (here) Near = this; else if (Near == this) Near = null;
        }

        /// <summary>Away, from the landing one stands at (Rig's use key).</summary>
        public static void Board() { if (Near != null && !Sailing) rig.StartCoroutine(Near.Sail()); }

        IEnumerator Sail() // runs on the rig: this landing goes out of the world on the way
        {
            Sailing = true; Near = null;
            var w = rig.walker; var world = TileStreamer.World; string there = to; var far = over;
            var back = new Rig.Footing { at = transform.position, facing = transform.eulerAngles.y + 180f };
            if (w.riding != null) w.riding.Leave();
            w.frozen = true;
            yield return Curtain.Draw(1f, Fade);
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
            Sailing = false;
        }
    }
}
