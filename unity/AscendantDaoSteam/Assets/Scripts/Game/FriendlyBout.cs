// A friendly bout that is fought and not read: whoever they chose from the list steps up, and they cross blunt blades where they stand
// (Sparring.cs). How many blows each can take comes from the engine, by how good the other is and by the way they chose to meet them
// (src/steam/works/spar.ts, "bout"). Only won or lost goes back, and the engine writes it down and pays as it does for a bout on a page.
// Nobody is hurt, and nothing is kept here. Walking off is losing. Closing the game in the middle of it is as if it had not begun.
using System;
using System.Collections;
using AscendantDao.Crossplay;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class FriendlyBout : MonoBehaviour
    {
        static FriendlyBout now;
        /// <summary>Two people are at it: the use key and the pages wait.</summary>
        public static bool On { get { return now != null; } }

        const float Apart = 4.2f, Waits = 45f, After = 2.2f;
        SaveKeeper keeper; Action<bool> back; Sparring spar; Walker rival; GameObject blade;

        /// <summary>False when it cannot be fought here and now; why has been said, and it has not counted.</summary>
        public static bool Begin(SaveKeeper keeper, JsonValue bout, Action<bool> back)
        {
            if (On || keeper == null || keeper.rig == null || keeper.rig.walker == null) return false;
            var w = keeper.rig.walker; string no = w.handsFull ? "Put down what you are carrying first." : w.riding != null || w.Flying || w.Swimming ? "They wait until you stand on your own feet." : w.sword == null ? "You have no blade with you." : null;
            // Only the sects' disciples have the movements for it (people/disciple*.gltf): the engine names one of those.
            var cast = Resources.Load<GameObject>("Cast/" + Hunts.S(bout, "look")); var fig = cast != null ? cast.GetComponentInChildren<Figure>() : null; Vector3 at = Vector3.zero;
            if (no == null && (fig == null || !System.Array.Exists(fig.clips, c => c != null && c.name == "SwordCut1"))) { Debug.LogError("[FriendlyBout] nobody can fight who looks like " + Hunts.S(bout, "look")); no = "They are not here just now."; }
            if (no == null && !Room(w.transform, out at)) no = "There is not enough room here.";
            if (no != null) { keeper.Hud.Toast(no); return false; }
            var go = new GameObject("Friendly bout"); now = go.AddComponent<FriendlyBout>(); now.keeper = keeper; now.back = back;
            now.Set(w, cast, at, Hunts.S(bout, "name"), (int)Hunts.F(bout, "you"), (int)Hunts.F(bout, "them")); return true;
        }

        /// <summary>A level place a few steps off, ahead first, then to the sides: nothing between, and no drop.</summary>
        static bool Room(Transform you, out Vector3 at)
        {
            foreach (float far in new[] { Apart, 3.2f, 2.4f }) foreach (int turn in new[] { 0, 35, -35, 70, -70, 120, -120, 180 }) // closer together where the ground is small
            {
                var to = Quaternion.Euler(0, turn, 0) * you.forward; to.y = 0f; var want = you.position + to.normalized * far;
                if (!School.Level(want, 0f, out at) || Mathf.Abs(at.y - you.position.y) > 0.6f) continue;
                if (Physics.CheckCapsule(at + Vector3.up * 0.75f, at + Vector3.up * 1.5f, 0.45f, FollowCamera.Solid, QueryTriggerInteraction.Ignore)) continue;
                if (Physics.Linecast(you.position + Vector3.up * 1.1f, at + Vector3.up * 1.1f, FollowCamera.Solid, QueryTriggerInteraction.Ignore)) continue;
                return true;
            }
            at = Vector3.zero; return false;
        }

        void Set(Walker w, GameObject cast, Vector3 at, string name, int you, int they)
        {
            var enemy = new GameObject("Friendly rival"); enemy.transform.SetParent(transform, true); enemy.transform.position = at;
            var body = enemy.AddComponent<CharacterController>(); body.height = 1.8f; body.radius = 0.35f; body.center = Vector3.up * 0.9f; body.skinWidth = 0.04f;
            var visual = new GameObject("visual").transform; visual.SetParent(enemy.transform, false);
            var copy = Instantiate(cast, visual, false); copy.transform.localPosition = Vector3.zero; copy.transform.localRotation = Quaternion.identity;
            foreach (var c in copy.GetComponentsInChildren<Collider>()) Destroy(c);
            rival = enemy.AddComponent<Walker>(); blade = Instantiate(w.sword.gameObject); rival.sword = blade.transform; rival.SetFigure(copy.GetComponentInChildren<Figure>());
            var d = w.transform.position - at; rival.Teleport(at, Mathf.Atan2(d.x, d.z) * Mathf.Rad2Deg);
            spar = gameObject.AddComponent<Sparring>(); spar.quiet = true; spar.toWin = Mathf.Clamp(you, 1, 12); spar.toLose = Mathf.Clamp(they, 1, 12); spar.Begin(w, rival); rival.figure.BeginLoop("Stand", 0f);
            keeper.Hud.Toast(w.Drawn ? name + " is ready." : name + " waits for you to draw.", 4f); StartCoroutine(Fought());
        }

        IEnumerator Fought()
        {
            float until = Time.time + Waits; var w = keeper.rig.walker;
            while (spar != null && !spar.Finished) { if (spar.State == Sparring.Phase.Waiting && (Time.time > until || spar.Gap > 12f)) { Away(); yield break; } yield return null; } // they never drew: it has not been a bout
            if (spar == null) yield break; bool won = spar.State == Sparring.Phase.Victory; if (won && !rival.figure.Has("Kneel")) rival.figure.Once("Crouch", 0.3f); float rest = Time.time + (spar.State == Sparring.Phase.Left ? 0.2f : After); while (Time.time < rest) yield return null;
            var said = back; Away(); if (said != null) said(won);
        }

        void Away() { Destroy(gameObject); }

        void OnDestroy() // also when the world is left in the middle of it
        {
            if (now == this) now = null; if (blade != null) Destroy(blade);
            var w = keeper != null && keeper.rig != null ? keeper.rig.walker : null; if (w == null) return; w.frozen = false; if (w.controls != null && !keeper.Hud.MenuOpen) w.controls.World.Enable();
        }
    }
}
