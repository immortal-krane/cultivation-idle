// One's own flute: a key takes it out, five notes are on five keys, and after the fifth the engine says whether that was a tune, and
// whether the place answers it (src/steam/doorTune.ts). Any step, a fight, a menu or the same key puts it away. Whoever has none is told
// nothing: nobody has said yet that there is one to be had.
using AscendantDao.Crossplay;
using UnityEngine;

namespace AscendantDao.Game
{
    [DefaultExecutionOrder(64)] // after the clips, and after what is carried (Errand, 62)
    public sealed class Flute : MonoBehaviour
    {
        public static Flute Here { get; private set; }
        public SaveKeeper keeper;
        /// <summary>It is at their lips.</summary>
        public static bool Out { get { return Here != null && Here.on; } }

        static readonly string[] Names = { "low", "halfLow", "middle", "halfHigh", "high" }, Said = { "low", "half low", "middle", "half high", "high" };
        static readonly float[] Pitch = { 0.75f, 0.84375f, 1f, 1.125f, 1.265625f }; // five of the old scale
        bool on, asking; int count, last = -1; float since; string played = "", heard = "", line = "", keys = ""; Transform pipe; readonly HandArms arms = new HandArms();

        void Awake() { Here = this; }
        void OnDestroy() { if (Here == this) Here = null; Away(); }

        bool Able(Rig rig, Walker w) { return keeper.Living && keeper.Engine.Hands && !rig.Holding && !Ferry.Sailing && w.enabled && !w.Flying && w.riding == null && !keeper.Hud.MenuOpen && !Acts.Working && !Stories.Speaking && !(Hunts.Here != null && Hunts.Here.Threatened); }

        void Update()
        {
            var rig = keeper.rig; if (rig == null || rig.controls == null) return; var w = rig.walker; var c = rig.controls;
            if (!on)
            {
                if (asking || !c.World.enabled || !c.Flute.WasPressedThisFrame() || !Able(rig, w) || w.frozen || w.handsFull) return;
                if (w.Drawn && Controls.UsingGamepad) return; // with a sword out, the stick's button is their fourth art
                Ask(rig, w); return;
            }
            if (!Able(rig, w) || c.Flute.WasPressedThisFrame() || c.Draw.WasPressedThisFrame() || c.Move.ReadValue<Vector2>().sqrMagnitude > 0.1f) { Away(); return; }
            for (int i = 0; i < c.Notes.Length && count < 5; i++) if (c.Notes[i].WasPressedThisFrame()) { Note(w, i); break; }
            keeper.Hud.Say(line, keys, false);
        }

        void Ask(Rig rig, Walker w) // by itself: what it keeps for the answer would else be made anew in every picture
        {
            asking = true; since = Time.unscaledTime;
            keeper.Engine.Beside("flute", At(w), v => { asking = false; if (this != null && v != null && Hunts.B(v, "key") && Time.unscaledTime < since + 2f && Able(rig, w) && !w.frozen && !w.handsFull) Take(rig, w); });
        }

        void Take(Rig rig, Walker w)
        {
            on = true; w.frozen = true; w.handsFull = true; if (w.Drawn) w.Sheath(true); Clear(); line = "Your flute"; var c = rig.controls; var all = "";
            for (int i = 0; i < c.Notes.Length; i++) all += c.Label(c.Notes[i]) + " " + Said[i] + "     "; keys = all + c.Label(c.Flute) + " put it away";
            pipe = new GameObject("Flute").transform; pipe.gameObject.AddComponent<MeshFilter>().sharedMesh = HandMesh.Get("flute", Shape); pipe.gameObject.AddComponent<MeshRenderer>().sharedMaterial = HandMesh.Paint;
        }

        void Clear() { count = 0; played = heard = ""; }

        void Away()
        {
            if (!on) return; on = false; var w = keeper != null && keeper.rig != null ? keeper.rig.walker : null; if (w != null) { w.frozen = false; w.handsFull = false; }
            if (pipe != null) Destroy(pipe.gameObject); pipe = null; if (keeper != null && keeper.Hud != null) keeper.Hud.Say(null, null, false);
        }

        void Note(Walker w, int i)
        {
            HandSound.Note(Pitch[i]); last = i; since = Time.time; played += (count > 0 ? "." : "") + Names[i]; heard += (count > 0 ? ", " : "") + Said[i]; line = heard; if (++count < 5) return;
            keeper.Engine.Reply("flute", At(w), "play:" + played, v =>
            {
                if (this == null) return; Clear(); line = "Your flute"; var p = v != null ? v["page"] : null; if (p == null || !p.IsObject) return;
                var all = ""; foreach (var l in p["text"].Items) all += (all.Length > 0 ? "\n" : "") + l.AsString(); if (all.Length > 0) keeper.Hud.Toast(all, Mathf.Clamp(3f + all.Length * 0.055f, 5f, 18f)); School.Soon();
            });
        }

        /// <summary>The new place they are in, as the engine calls it, or nothing.</summary>
        static string At(Walker w) { var p = School.PlaceAt(w.transform.position); return (p != null ? p.name : "") + "@" + School.Hour; }

        void LateUpdate()
        {
            if (!on || pipe == null) return; var w = keeper.rig.walker; arms.Wear(w); if (!arms.right.Ready || !arms.left.Ready) return; var b = w.transform; Vector3 side = b.right, fwd = b.forward;
            // Across, to their right, at the lips, and a breath up and down with each note.
            var mouth = (arms.right.Shoulder + arms.left.Shoulder) * 0.5f + Vector3.up * (0.2f + 0.012f * Mathf.Sin(Time.time * 1.7f)) + fwd * 0.16f; float tap = last >= 0 ? 0.012f * Mathf.Exp(-6f * (Time.time - since)) : 0f;
            pipe.SetPositionAndRotation(mouth, Quaternion.LookRotation(fwd, side)); arms.left.goal = mouth + side * 0.16f + fwd * 0.02f + Vector3.down * 0.02f; arms.right.goal = mouth + side * (0.32f + tap) + Vector3.down * 0.02f;
            arms.right.weight = arms.left.weight = 1f; arms.right.aim = arms.left.aim = 0f; arms.right.tool = arms.left.tool = null; arms.Place();
        }

        static void Shape(HandMesh h)
        {
            Color cane = HandMesh.Ink("#a98a4e"), cord = HandMesh.Ink("#7a3b2c"), dark = HandMesh.Ink("#3a2c20"); h.Rod(new Vector3(0, -0.1f, 0), new Vector3(0, 0.52f, 0), 0.012f, 0.011f, cane, cane, 8);
            foreach (float y in new[] { -0.06f, 0.1f, 0.46f }) h.Rod(new Vector3(0, y, 0), new Vector3(0, y + 0.018f, 0), 0.0135f, 0.0135f, cord, cord, 8); for (int i = 0; i < 6; i++) h.Box(new Vector3(0, 0.2f + i * 0.04f, 0.0115f), new Vector3(0.007f, 0.009f, 0.003f), dark);
        }
    }
}
