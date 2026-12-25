// A boat of one's own (Own.cs says whether they have one). It lies wherever a boat can: at any landing of a land the use key opens a page
// with the land's other landings, and the ferry's own way beside them, and after a short fade they step off there. To sit in it and row is
// for later.
using System.Collections;
using System.Collections.Generic;
using UnityEngine;

namespace AscendantDao.Game
{
    [DefaultExecutionOrder(-52)] // before the rig, which asks what the use key is for
    public sealed class OwnBoat : MonoBehaviour
    {
        public static OwnBoat Here { get; private set; }
        public SaveKeeper keeper; const float Reach = 3f; Land.Landing near; bool said, sails; float again; Ferry with; readonly HashSet<string> been = new HashSet<string>(); float asked = -60f;

        /// <summary>A landing they are not told of: the plan hides it, and the engine knows of no visit to its place (mapWords, "places"). An engine that has not answered yet, or cannot, keeps the secret.</summary>
        bool Secret(Land land, Land.Landing l)
        {
            if (!l.hidden || been.Contains(l.id)) return false; var told = keeper.Engine != null ? keeper.Engine.MapWords : null; if (told == null || told["places"] == null) return true;
            string of = land.id + ":" + (l.id.EndsWith("Landing", System.StringComparison.Ordinal) ? l.id.Substring(0, l.id.Length - 7) : l.id);
            foreach (var p in told["places"].Items) if (Hunts.S(p, "id") == of) { if (Hunts.S(p, "depth") != "known") return true; been.Add(l.id); return false; } return true;
        }
        /// <summary>At a landing of a land with a secret one, the engine is asked where they have been, seldom.</summary>
        void Learn(Land land) { if (Time.unscaledTime - asked < 60f) return; foreach (var l in land.landings) if (l.hidden && !been.Contains(l.id)) { asked = Time.unscaledTime; keeper.Engine.AskMapWords(); return; } }

        /// <summary>On the water, as on the ferry.</summary>
        public static bool Out { get { return Here != null && Here.sails; } }
        public static bool Says { get { return Here != null && Here.said; } }

        void Awake() { Here = this; }
        void OnDestroy() { if (Here == this) Here = null; }

        void Update()
        {
            near = null; var land = Land.Now; var rig = keeper.rig;
            if (Own.Boat.Length > 0 && land != null && land.landings.Length > 1 && rig != null && Able(rig)) { var you = rig.walker.transform.position; foreach (var l in land.landings) if (Flat(l.at, you) < Reach && Mathf.Abs(l.at.y - you.y) < 2.5f) near = l; }
            if (near != null) { if (near.hidden) been.Add(near.id); Learn(land); if (said && with == Ferry.Near && Time.unscaledTime < again) return; said = true; with = Ferry.Near; again = Time.unscaledTime + 0.5f; keeper.Hud.Say("Take " + Own.Boat, Ferry.Near != null ? "Or the boat to " + Ferry.Near.where : null, true); }
            else if (said) { said = false; keeper.Hud.Say(null, null, false); }
        }
        static float Flat(Vector3 a, Vector3 b) { a.y = b.y = 0f; return Vector3.Distance(a, b); }
        bool Able(Rig rig) { var w = rig.walker; return keeper.Living && !keeper.Hud.MenuOpen && !rig.Holding && !Ferry.Sailing && w.enabled && !w.frozen && !w.Flying && Underground.Now == null && !Acts.Working && !(Acts.Here != null && Acts.Here.Says) && !Stories.Speaking && !(Hunts.Here != null && Hunts.Here.Threatened); }

        public static bool Press() { var h = Here; if (h == null || h.near == null) return false; h.Choose(h.near); return true; }

        void Choose(Land.Landing at)
        {
            var hud = keeper.Hud; var land = Land.Now; var sheet = hud.OpenMenu("Where to?", Own.Boat, 700); var ferry = Ferry.Near;
            if (ferry != null) hud.Button(sheet, "With the ferry, to " + ferry.where, () => { hud.CloseAll(); if (Ferry.Near == ferry) Ferry.Board(); });
            foreach (var l in land.landings) { if (l == at || Secret(land, l)) continue; var to = l; hud.Button(sheet, to.name, () => { hud.CloseAll(); if (Land.Now == land && !sails && Able(keeper.rig)) StartCoroutine(Sail(at, to)); }); }
            hud.Button(sheet, "Stay here", () => hud.Close());
        }

        /// <summary>There, with the place they left to come back to if the other cannot be stood on (Rig.Return). They are given back their legs before it is light.</summary>
        IEnumerator Sail(Land.Landing from, Land.Landing to)
        {
            sails = true; var rig = keeper.rig; var w = rig.walker; if (w.riding != null) w.riding.Leave(); w.frozen = true; HandSound.Play(HandSound.Of.Splash, 0.5f, 0.8f);
            yield return Curtain.Draw(1f, 0.7f);
            rig.Return(new List<Rig.Footing> { new Rig.Footing { at = to.at, facing = to.facing }, new Rig.Footing { at = from.at, facing = from.facing } });
            while (rig.Holding) yield return null;
            w.frozen = false; sails = false; yield return null;
            yield return Curtain.Draw(0f, 0.7f);
        }
    }
}
