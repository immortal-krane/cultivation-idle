// The smith at an open smithy. The builder sets the sheds down by a land's plan (World/Regions/*.json, "stands": five about Cinderforge, four in Cloudrest, one at Frostmarch Hold), with a hearth
// that burns, an anvil and a trough, and nobody stood in them. From seven in the morning to half past six somebody forges in the one nearest to you: seven blows, then a turn of the iron
// and a look at it. The hands are led to hammer and tongs (HandArms.cs), for a townsman has no motion for it, so the head comes down on the iron and not beside it.
//
// Nobody one can speak to or buy from, nothing asked of the engine and nothing saved. One body, only near you, coming and going unseen. The anvil is found on the shed itself; where the plan
// has moved it, nobody comes. -noopenforge leaves them out.
using System;
using System.Collections.Generic;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class OpenForge : MonoBehaviour
    {
        const float Shows = 56f, Hides = 70f, Opens = 7f, Shuts = 18.5f, Every = 1.5f, Lands = 0.62f; const int Blows_ = 7, Round = 10;
        /// <summary>Where the plan has them: metres east and north.</summary>
        internal static readonly Dictionary<string, Vector2[]> Sheds = new Dictionary<string, Vector2[]>
        {
            { "emberWastes", new[] { new Vector2(6115.7f, -611.1f), new Vector2(6042.4f, -587.5f), new Vector2(6113.3f, -397.4f), new Vector2(6155.2f, -541.6f), new Vector2(5043.6f, -881.8f) } },
            { "azureFoothills", new[] { new Vector2(-200.7f, -91f), new Vector2(-183.7f, -45.5f), new Vector2(-188.7f, -110f), new Vector2(-161.9f, -79.3f) } }, { "frostpeak", new[] { new Vector2(2828.5f, 2570.5f) } },
        };
        static readonly Collider[] met = new Collider[160];
        static readonly bool Old = Route.Flag("-oldsmith"); // as in World-e4: their hammer stops a foot over the iron
        static readonly float Haft = Old ? 0.33f : 0.4f; // from the hand to the hammer's head

        public static OpenForge Here { get; private set; }
        /// <summary>For the checks: blows struck, how far the hammer's head was from the iron at the last of them, and who strikes.</summary>
        public int Blows { get; private set; }
        public float Missed { get; private set; }
        public Transform Smith { get { return body.t; } }
        public Vector3 Anvil { get { return iron; } }
        internal string Why { get; private set; }
        /// <summary>For the pictures: the hammer stays on the iron.</summary>
        internal bool still;

        readonly Beings.Body body = new Beings.Body("townsman"); readonly HandArms arms = Old ? new HandArms() : new HandArms { low = true, stoop = 14f }; HandBits bits; AudioSource ring; GameObject hammer; Vector3 at, stand, iron, ahead; bool open, looked, found; float look; int beat = -1; Matrix4x4 lies;

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        static void Boot() { if (Application.isBatchMode || Here != null || Route.Flag("-noopenforge")) return; var go = new GameObject("Open forge"); DontDestroyOnLoad(go); Here = go.AddComponent<OpenForge>(); }
        void OnDestroy() { Leave(); if (bits != null) bits.Forget(); if (Here == this) Here = null; }

        void Leave() { if (hammer != null) Destroy(hammer); hammer = null; ring = null; body.Go(); beat = -1; }

        void Update()
        {
            if (Time.time >= look) { look = Time.time + 0.5f; Mind(); } if (!body.Here) return;
            body.Do("Stand", 0.4f); Graphics.DrawMesh(HandMesh.Get("smith's iron", Iron), lies, HandMesh.Paint, 0);
        }

        void Mind()
        {
            Vector3 you; Vector2[] all; bool here = Beings.You(out you); float hour = DayClock.Now != null ? DayClock.Now.hour : 12f;
            if (open && (!here || Beings.Flat(at, you) > Hides)) { Leave(); open = false; } if (!here) return;
            if (!open)
            {
                if (!Sheds.TryGetValue(TileStreamer.HereId ?? "", out all)) return; float near = Shows; foreach (var s in all) { var p = new Vector3(-s.x, you.y, -s.y); float off = Beings.Flat(p, you); if (off < near) { near = off; at = p; open = true; } } if (!open) return; looked = found = false;
            }
            if (!looked) { var world = TileStreamer.World; if (world != null && !world.ReadyRound(at, 14f)) return; looked = true; found = Find(you.y); } if (!found) return;
            bool on = DayClock.Within(hour, Opens, Shuts);
            if (on && !body.Here) { if (Beings.Unseen(stand, 44f) && body.Come(transform, stand, Beings.Yaw(ahead))) Equip(); }
            else if (!on && body.Here && Beings.Unseen(body.t.position, 44f)) Leave();
        }

        /// <summary>The shed by its name in the kit, and from it the anvil (art/blender/steamkit/wayside.py, smithy: the smith stands on its left and looks along it).</summary>
        bool Find(float level)
        {
            int n = Physics.OverlapBoxNonAlloc(new Vector3(at.x, level, at.z), new Vector3(4.5f, 45f, 4.5f), met, Quaternion.identity, Beings.Solid, QueryTriggerInteraction.Ignore); Transform shed = null;
            for (int i = 0; i < n && shed == null; i++) for (var t = met[i].transform; t != null; t = t.parent) if (t.name.StartsWith("smithyFront", StringComparison.Ordinal)) { shed = t; break; } Array.Clear(met, 0, n);
            if (shed == null) { Why = "no shed stands there"; return false; }
            iron = shed.TransformPoint(new Vector3(-1.2f, 0.9f, 0.55f)); ahead = shed.TransformDirection(Vector3.left); ahead.y = 0f; ahead.Normalize(); Vector3 g = iron; Why = null;
            // Near enough to reach it; a step back where something stands in the way.
            foreach (float back in Old ? Back : Near)
            {
                var foot = iron - ahead * back; if (!Beings.Ground(foot + Vector3.down * 0.78f, 0.5f, 0.5f, false, out g)) { Why = "no floor before its anvil"; continue; } float over = iron.y - g.y;
                if (over < (Old ? 0.6f : 0.52f) || over > 1f) { Why = "the floor before its anvil lies " + over.ToString("0.00") + " m under the iron"; continue; }
                if (!Beings.Room(g, back < 0.6f ? 0.2f : 0.22f)) { int k = Physics.OverlapCapsuleNonAlloc(g + Vector3.up * 0.65f, g + Vector3.up * 1.5f, 0.22f, met, Beings.Solid, QueryTriggerInteraction.Ignore); Why = "no room before its anvil: " + (k > 0 ? met[0].name + " of " + met[0].transform.root.name : "?"); Array.Clear(met, 0, k); continue; }
                Why = null; break;
            }
            if (Why != null) return false;
            stand = g; lies = Matrix4x4.TRS(iron, Quaternion.LookRotation(ahead), Vector3.one); Why = null; return true;
        }

        static readonly float[] Near = { 0.54f, 0.62f, 0.7f }, Back = { 0.74f };

        void Equip()
        {
            hammer = new GameObject("Hammer"); hammer.transform.SetParent(body.t, true); hammer.AddComponent<MeshFilter>().sharedMesh = HandMesh.Get("hammer", ForgeScene.Hammer); hammer.AddComponent<MeshRenderer>().sharedMaterial = HandMesh.Paint;
            ring = hammer.AddComponent<AudioSource>(); ring.playOnAwake = false; ring.spatialBlend = 1f; ring.dopplerLevel = 0f; ring.rolloffMode = AudioRolloffMode.Linear; ring.minDistance = 3f; ring.maxDistance = 32f; HandSound.Ready(HandSound.Of.Ring); beat = -1;
        }

        void LateUpdate()
        {
            if (bits != null) bits.Draw(0); if (!body.Here || hammer == null) return; arms.Wear(body.figure, body.t); var r = arms.right; var l = arms.left; if (!r.Ready || !l.Ready) { hammer.SetActive(false); return; }
            if (!Old) r.past = l.past = 0.08f; float time = still ? (Lands + 0.002f) / Every : Time.time / Every; int n = Mathf.FloorToInt(time); float into = (time - n) * Every; bool strikes = n % Round < Blows_;
            // 1: over the shoulder; 0: on the iron. Up slowly, down in an eighth of a second, and a small hop off it.
            float up = !strikes ? 0.12f : into < 0.5f ? Mathf.SmoothStep(0.12f, 1f, into / 0.5f) : into < Lands ? 1f - Mathf.Pow((into - 0.5f) / (Lands - 0.5f), 2f) : 0.12f * Mathf.Clamp01((into - Lands) / 0.12f);
            Vector3 side = Vector3.Cross(Vector3.up, ahead), high = Vector3.up, hit = iron + high * 0.05f; float turn = up * 118f * Mathf.Deg2Rad; Vector3 haft = ahead * Mathf.Cos(turn) + high * Mathf.Sin(turn), face = ahead * Mathf.Sin(turn) - high * Mathf.Cos(turn);
            var low = hit - ahead * Haft + high * 0.03f + side * 0.02f; var top = stand + ahead * 0.16f + high * 1.6f + side * 0.27f; var grip = Vector3.Lerp(low, top, up) + ahead * (0.12f * Mathf.Sin(up * Mathf.PI));
            r.goal = grip; r.weight = 1f; r.aim = l.aim = 0f; r.tool = l.tool = null; l.goal = lies.MultiplyPoint3x4(Handle); l.weight = 1f; arms.Place(); hammer.transform.SetPositionAndRotation(r.Grip + haft * (Haft - 0.33f), Quaternion.LookRotation(face, haft));
            if (!strikes || into < Lands || n == beat) return; bool late = into > Lands + 0.25f; beat = n; if (late) return;
            Blows++; Missed = Vector3.Distance(hammer.transform.TransformPoint(new Vector3(0f, 0.33f, 0.05f)), iron + high * 0.03f); Vector3 you; if (!Beings.You(out you)) return; float off = Beings.Flat(you, iron); if (off > 32f) return;
            ring.pitch = 0.92f + 0.03f * (n * 7 % 5); ring.PlayOneShot(HandSound.Clip(HandSound.Of.Ring), 0.3f); if (off > 22f) return; if (bits == null) bits = new HandBits(); bits.Throw(HandBits.Sort.Sparks, iron + high * 0.05f, high * 1.3f + ahead * 0.4f, 0.8f, 0.35f, 0.011f, 0.5f, Hot, Dim, stand.y);
        }

        static readonly Color Hot = HandMesh.Ink("#ffd07a") * 2.4f, Dim = HandMesh.Ink("#ff8a30") * 2f;
        /// <summary>The iron on the anvil and the tongs that hold it, from its middle: ahead is z; the left hand has them by the end.</summary>
        static readonly Vector3 Handle = Old ? new Vector3(-0.24f, 0.05f, -0.4f) : new Vector3(-0.24f, 0.17f, -0.34f);
        static readonly Action<HandMesh> Iron = h =>
        {
            Color glows = HandMesh.Ink("#d9743a", 0.8f), dark = HandMesh.Ink("#3b3d40"); var to = new Vector3(0.05f, 0.012f, 0.1f); var from = new Vector3(-0.08f, 0.018f, -0.12f); h.Rod(from, to, 0.013f, 0.013f, glows, glows, 6);
            foreach (float s in new[] { 1f, -1f }) h.Rod(Handle + new Vector3(0.02f * s, 0f, -0.01f * s), from + new Vector3(-0.012f * s, 0.004f, 0.007f * s), 0.007f, 0.007f, dark, dark, 5);
        };
    }
}
