// Spray that one can see at the foot of a fall. The world's build sets cards of it there already (Editor/FoothillsMarket.cs, Spray), but close against the sheet of the fall: white before
// white, so all one saw was a hard line where the fall meets the pool. For each of those cards this lays a wider, thicker one a stride out over the pool, low, and throws drops off the foot.
// The place, the size and the picture come from the card that stands there; nothing of the land is built again. Only near falls, and never below ground.
//
// At the foot of a fall of eight metres and more a slow cloud stands besides, higher than a house and thin, and is seen from farther off (-nofallcloud: none).
//
// -nofallspray leaves it as it was.
using System.Collections.Generic;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class FallSpray : MonoBehaviour
    {
        const float Far = 85f, Near = 34f, Wide = 180f, High = 6f; /* the card of a fall is three quarters of its height */ const int Most = 14, Clouds = 6;
        struct Puff { public Vector3 foot, away; public float tall, cloud; public Mesh mesh; }
        static readonly Puff[] None = new Puff[0]; static readonly Color Foam = new Color(1.02f, 1.05f, 1.08f, 0f), Glint = new Color(0.9f, 0.97f, 1.02f, 0f);

        readonly Dictionary<WaterSound, Puff[]> known = new Dictionary<WaterSound, Puff[]>(); readonly Dictionary<WaterSound, float> again = new Dictionary<WaterSound, float>(); readonly List<WaterSound> gone = new List<WaterSound>();
        readonly Puff[] now = new Puff[Most]; readonly float[] off = new float[Most]; Material paint, slow; bool flat; HandBits bits; float look, next; int many, turn; bool none;

        public static FallSpray Here { get; private set; }
        /// <summary>For the checks: how many are drawn now, the nearest foot, which way is away from its fall, and how often drops flew.</summary>
        public int Many { get { return none ? 0 : many; } }
        public Vector3 Foot { get { return many > 0 ? now[0].foot : Vector3.zero; } }
        public Vector3 Away { get { return many > 0 ? now[0].away : Vector3.forward; } }
        public int Thrown { get; private set; }
        internal void Hide(bool hide) { none = hide; }

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        static void Boot()
        {
            if (Application.isBatchMode || Here != null || Route.Flag("-nofallspray")) return;
            var go = new GameObject("Spray of the falls"); DontDestroyOnLoad(go); Here = go.AddComponent<FallSpray>(); Here.flat = Route.Flag("-nofallcloud");
        }
        void OnDestroy() { if (Here == this) Here = null; if (paint != null) Destroy(paint); if (slow != null) Destroy(slow); if (bits != null) bits.Forget(); }

        void LateUpdate()
        {
            if (Time.time >= look) { look = Time.time + 0.5f; Look(); }
            if (none) return; for (int i = 0; i < many; i++) { var p = now[i]; Graphics.DrawMesh(p.mesh, Matrix4x4.TRS(p.foot, Quaternion.identity, Vector3.one * p.tall), paint, 0, null, 0, null, false, false); }
            for (int i = 0, n = 0; i < many && n < Clouds; i++) { var p = now[i]; if (p.cloud <= 0f) continue; n++; Graphics.DrawMesh(p.mesh, Matrix4x4.TRS(p.foot + p.away * p.cloud * 0.3f - Vector3.up * 0.4f, Quaternion.identity, Vector3.one * p.cloud), slow, 0, null, 0, null, false, false); }
            if (many > 0 && off[0] < Near * Near && Time.time >= next && Time.deltaTime > 0f)
            {
                next = Time.time + 0.16f; int close = 1; while (close < many && off[close] < Near * Near) close++; var p = now[turn++ % close]; if (bits == null) bits = new HandBits(); // each foot in its turn; seven or so bursts are in the air at once
                var side = new Vector3(p.away.z, 0f, -p.away.x) * (Random.value - 0.5f) * p.tall * 0.5f; bits.Throw(HandBits.Sort.Drops, p.foot + side - p.away * 0.5f + Vector3.up * 0.25f, p.away * 1.1f + Vector3.up * (1.9f + 0.25f * p.tall), 0.55f, 0.45f, 0.03f, 1.1f, Foam, Glint, p.foot.y + 0.2f); Thrown++;
            }
            if (bits != null) bits.Draw(0);
        }

        /// <summary>The nearest feet of falls. Each tile's are worked out once; one whose water was not in yet is asked again.</summary>
        void Look()
        {
            many = 0; var cam = Camera.main; if (cam == null || Underground.Now != null) return; var eye = cam.transform.position;
            gone.Clear(); foreach (var k in known.Keys) if (k == null) gone.Add(k); foreach (var k in gone) { known.Remove(k); again.Remove(k); }
            foreach (var w in WaterSound.All)
            {
                if (w == null) continue; Puff[] all; if (!known.TryGetValue(w, out all) || all == null && Time.time > again[w]) { if (Beings.Flat(w.middle, eye) > 420f) continue; known[w] = all = Read(w); again[w] = Time.time + 5f; } if (all == null) continue;
                for (int i = 0; i < all.Length; i++)
                {
                    float d = (all[i].foot - eye).sqrMagnitude; if (d > (all[i].cloud > 0f ? Wide * Wide : Far * Far) || many == Most && d >= off[Most - 1]) continue; int k = many < Most ? many++ : Most - 1; while (k > 0 && off[k - 1] > d) { off[k] = off[k - 1]; now[k] = now[k - 1]; k--; } off[k] = d; now[k] = all[i];
                }
            }
        }

        /// <summary>From the cards of one tile's water; null while its heights are not in.</summary>
        Puff[] Read(WaterSound w)
        {
            var t = w.transform; List<Puff> all = null; bool cards = false, hot;
            for (int i = 0; i < t.childCount; i++)
            {
                var c = t.GetChild(i); if (c.name != "Spray") continue; var f = c.GetComponent<MeshFilter>(); var r = c.GetComponent<MeshRenderer>(); if (f == null || r == null || f.sharedMesh == null || r.sharedMaterial == null) continue; cards = true;
                if (paint == null) { paint = new Material(r.sharedMaterial) { name = "Spray over the pool" }; paint.SetColor("_Colour", new Color(1f, 1f, 1f, 0.78f)); paint.SetFloat("_Wide", 3f); paint.SetFloat("_Far", Far); slow = new Material(r.sharedMaterial) { name = "Cloud at a fall's foot" }; slow.SetColor("_Colour", new Color(0.97f, 0.99f, 1f, 0.26f)); slow.SetFloat("_Wide", 3.6f); slow.SetFloat("_Far", Wide); slow.SetFloat("_Pace", 0.22f); }
                // The high water lies on the side the fall is on.
                Vector3 foot = c.position + Vector3.up * 0.25f, high = Vector3.zero; for (int a = 0; a < 16; a++) for (float s = 1f; s < 3.1f; s += 1f) { var d = new Vector3(Mathf.Sin(a * Mathf.PI / 8f), 0f, Mathf.Cos(a * Mathf.PI / 8f)); float top = Waters.Over(foot + d * s, out hot); if (top > foot.y + 0.5f) high += d / s; }
                if (high.sqrMagnitude < 0.04f) continue; float size = c.localScale.y; var away = -high.normalized; float step = Mathf.Clamp(0.35f * size, 0.8f, 2f); Vector3 at = foot + away * step; float level = Waters.Over(at, out hot); if (hot || Mathf.Abs(level - foot.y) > 0.6f) { at = foot + away * 0.6f; level = foot.y; }
                at.y = level - 0.2f; if (all == null) all = new List<Puff>(); all.Add(new Puff { foot = at, away = away, tall = Mathf.Clamp(size * 0.8f, 1.6f, 6f), cloud = flat || size < High ? 0f : size * 1.5f, mesh = f.sharedMesh });
            }
            return all != null ? all.ToArray() : cards ? null : None;
        }
    }
}
