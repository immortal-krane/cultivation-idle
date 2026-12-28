// Three things townsfolk do with the motions they have. A keeper with nobody to serve bends to the goods beside them now and then,
// takes something up and sets it right. A disciple who stands at the anvil of a real forge beats the iron: the hammer is the
// player's own (HandForge.cs), the blow the first cut of the sword form, which goes straight up and straight down. And at six in
// the morning and at six in the evening two guards who keep one gate change over: each walks to the other's post, and half way they stop for a word.
//
// Nobody new comes and nobody goes: who can be spoken to, bought from or found is as before. Off with -notrades.
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class Crowd
    {
        static bool NoTrades { get { return noTrades ?? (noTrades = Route.Flag("-notrades")).Value; } } static bool? noTrades;

        // ------------------------------------------------------------ guards who change over

        const float MarchPace = 1.15f, Beside_ = 0.45f, Meets = 0.75f, Word = 2.4f;
        int[] mate;                      // of each, the other guard of the gate, or -1
        bool[] over, marches, worded;       // stands at the other's post; is on the way; has had the word half way
        float[] gone, halt, bow; int[] changed; // metres of the way done; until when they stand talking; the change they have done
        /// <summary>For the checks: change over now, wherever it can be.</summary>
        internal static bool wishChange;
        internal int Mate(int i) { Gates(); return mate[i]; }
        internal bool Over(int i) { Gates(); return over[i]; }
        /// <summary>For the checks: how far out in front of the gate the two of them must go to change over: 0 straight past each other, -1 no way at all.</summary>
        internal float WayRound(int i) { Gates(); return mate[i] < 0 ? -1f : Round(people[i].path[0], people[mate[i]].path[0], people[i].yaw); }
        internal bool Marches(int i) { return marches != null && marches[i]; }

        /// <summary>Guards who stand day and night, two to a gate: the nearest to each other, looking the same way.</summary>
        void Gates()
        {
            if (mate != null) return; int n = people.Length; mate = new int[n]; over = new bool[n]; marches = new bool[n]; worded = new bool[n]; gone = new float[n]; halt = new float[n]; bow = new float[n]; changed = new int[n]; for (int i = 0; i < n; i++) mate[i] = -1;
            if (NoTrades) return; var near = new int[n]; for (int i = 0; i < n; i++) near[i] = Fellow(i); for (int i = 0; i < n; i++) if (near[i] >= 0 && near[near[i]] == i) mate[i] = near[i];
        }

        bool AtGate(int i) { var p = people[i]; return p.act == Act.Guard && p.from == p.until && p.path.Length == 1; }
        int Fellow(int i)
        {
            if (!AtGate(i)) return -1; int best = -1; float most = 14f; var at = people[i].path[0];
            for (int k = 0; k < people.Length; k++)
            {
                if (k == i || !AtGate(k)) continue; var to = people[k].path[0]; if (Mathf.Abs(to.y - at.y) > 0.4f || Mathf.Abs(Mathf.DeltaAngle(people[k].yaw, people[i].yaw)) > 40f) continue;
                float d = Flat(to - at); if (d > 3f && d < most) { most = d; best = k; }
            }
            return best;
        }

        /// <summary>Whose post they keep now: their own, or the other's.</summary>
        int PostOf(int i) { return mate != null && over[i] ? mate[i] : i; }

        /// <summary>Four times a second: whether it is time, and both are there to be seen doing it. Unseen, everything stays as it was: one guard is as good as the other.</summary>
        void Change()
        {
            Gates(); if (NoTrades) return; float h = Hour; int now = wishChange ? 3 : h >= 6f && h < 6.5f ? 1 : h >= 18f && h < 18.5f ? 2 : 0;
            foreach (var l in live)
            {
                int i = l.id, o = mate[i]; if (o < i) continue; if (now == 0) { changed[i] = 0; continue; }
                if (changed[i] == now || marches[i] || marches[o] || liveOf[o] == null || Time.time < alarm || Heeding(l) || Heeding(liveOf[o])) continue;
                changed[i] = now; float out_ = Round(people[i].path[0], people[o].path[0], people[i].yaw); if (out_ < 0f) continue; bow[i] = bow[o] = out_;
                over[i] = !over[i]; over[o] = over[i]; marches[i] = marches[o] = true; worded[i] = worded[o] = false; gone[i] = gone[o] = halt[i] = halt[o] = 0f;
            }
        }

        const int Firm = FollowCamera.Solid & ~(1 << 2);

        /// <summary>Whether two can walk past each other from one post to the other: even ground, and nothing in the way.</summary>
        static bool Clear(Vector3 a, Vector3 b, Vector3 front, float bow)
        {
            var way = b - a; float len = Flat(way); way.y = 0f; way.Normalize(); var right = new Vector3(way.z, 0f, -way.x); for (int k = 0; k < 4; k++) if (Wilds.Grown(a + way * (len * k / 4f) + front * (bow * Out(k / 4f)), a + way * (len * (k + 1) / 4f) + front * (bow * Out((k + 1) / 4f)), 1f)) return false;
            foreach (float s in new[] { -1f, 1f })
            {
                float y = a.y;
                float pace = bow > 0f ? 0.2f : 0.5f; for (float d = pace; d < len; d += pace)
                {
                    RaycastHit hit; var p = a + way * d + right * (s * Aside(d / len)) + front * (bow * Out(d / len)); p.y = y + 1f; if (!Physics.Raycast(p, Vector3.down, out hit, 1.4f, Firm, QueryTriggerInteraction.Ignore) || hit.normal.y < 0.8f || Mathf.Abs(hit.point.y - y) > 0.25f) return false;
                    y = hit.point.y; if (Physics.CheckCapsule(hit.point + Vector3.up * 0.65f, hit.point + Vector3.up * 1.5f, 0.3f, Firm, QueryTriggerInteraction.Ignore)) return false;
                }
                if (Mathf.Abs(y - b.y) > 0.3f) return false;
            }
            return true;
        }

        /// <summary>Straight past each other where that can be; else in a bow out in front of the gate, round what stands between them. -1: no way.</summary>
        static float Round(Vector3 a, Vector3 b, float yaw)
        {
            var way = b - a; way.y = 0f; way.Normalize(); var front = Quaternion.Euler(0f, yaw, 0f) * Vector3.forward; front -= way * Vector3.Dot(front, way); front.Normalize();
            foreach (float bow in Bows) if (Clear(a, b, front, bow)) return bow; return -1f;
        }
        static readonly float[] Bows = { 0f, 1f, 2f, 3f };
        static float Out(float part) { return Mathf.Sin(Mathf.PI * Mathf.Clamp01(part)); }
        /// <summary>How far to their right of the straight line they walk, so that neither walks through the other.</summary>
        static float Aside(float part) { return Beside_ * Mathf.SmoothStep(0f, 1f, Mathf.Min(part, 1f - part) * 4f); }

        /// <summary>Somebody in the way of a guard, or something to look at.</summary>
        bool Waits(Live l, float near) { return Heeding(l) || near < 1.6f; }

        void March(Live l, Transform t, float near, float dt)
        {
            int i = l.id, o = mate[i]; Vector3 to = people[PostOf(i)].path[0], from = people[over[i] ? i : o].path[0], way = to - from; float len = Flat(way); way.y = 0f; way.Normalize(); var other = liveOf[o]; float want;
            if (Waits(l, near)) { Do(l, "Stand"); want = YawTo(t.position, me, l.yaw); } // somebody in the way, or something to look at: they wait
            else if (other != null && marches[o] && Time.time < halt[i]) { Do(l, i < o == (halt[i] - Time.time > Word * 0.5f) ? "Talk" : "Stand", 0.3f); want = YawTo(t.position, other.body.go.transform.position, l.yaw); }
            else if (!worded[i] && other != null && marches[o] && Flat(other.body.go.transform.position - t.position) < Meets * 2f) { worded[i] = worded[o] = true; halt[i] = halt[o] = Time.time + Word; want = l.yaw; }
            else
            {
                var front = Quaternion.Euler(0f, people[i].yaw, 0f) * Vector3.forward; front -= way * Vector3.Dot(front, way); front.Normalize(); float bend = bow[i] * Mathf.PI / Mathf.Max(0.1f, len) * Mathf.Cos(Mathf.PI * gone[i] / Mathf.Max(0.1f, len)); // how much they go outward for each metre across
                gone[i] = Mathf.Min(len, gone[i] + MarchPace * dt / Mathf.Sqrt(1f + bend * bend)); Do(l, "Walk"); var ahead = way + front * bend; want = Mathf.Atan2(ahead.x, ahead.z) * Mathf.Rad2Deg;
                var p = from + way * gone[i] + new Vector3(way.z, 0f, -way.x) * Aside(gone[i] / len) + front * (bow[i] * Out(gone[i] / len)); RaycastHit hit; p.y = t.position.y + 1f; p.y = Physics.Raycast(p, Vector3.down, out hit, 1.6f, Firm, QueryTriggerInteraction.Ignore) ? hit.point.y : Mathf.Lerp(from.y, to.y, gone[i] / len);
                t.position = p; if (gone[i] >= len) marches[i] = false;
            }
            l.yaw = Mathf.LerpAngle(l.yaw, want, 1f - Mathf.Exp(-5f * dt)); t.rotation = Quaternion.Euler(0f, l.yaw, 0f);
        }

        // ------------------------------------------------------------ the goods, and the iron

        sealed class Smith { public int forges; public float near; public bool looked; public Vector3 anvil; public bool real; public GameObject hammer; public AudioSource ring; public int beat = -1, part; }
        Smith[] smiths; static bool rings;
        /// <summary>For the checks: blows struck, goods seen to, and who stands at an anvil.</summary>
        internal int Blows { get; private set; }
        internal int Tended { get; private set; }
        /// <summary>For the checks: how far the one at the iron stands from the middle of the anvil, and by how many degrees they look past it.</summary>
        internal bool AtAnvil(int i, out float off, out float past)
        {
            off = past = 999f; var t = Shown(i); if (!Beats(i) || t == null) return false; var to = smiths[i].anvil - t.position; off = Flat(to); past = Mathf.Abs(Mathf.DeltaAngle(t.eulerAngles.y, Mathf.Atan2(to.x, to.z) * Mathf.Rad2Deg)); return true;
        }
        /// <summary>For the checks: what came of looking for their forge.</summary>
        internal string Sought(int i)
        {
            if (Shown(i) == null) return "they are not drawn"; var s = smiths != null ? smiths[i] : null; if (s == null || !s.looked) return "their forge was not looked for yet"; if (s.forges == 0) return "no forge lies within 14 m of them";
            if (s.near > 900f) return s.forges + " forge near them, and no real one: its anvil was not found"; return "the nearest anvil is " + s.near.ToString("0.00") + " m from their spot (1.70 at most)" + (s.real ? ", and it is theirs" : "");
        }
        internal bool Beats(int i) { return smiths != null && smiths[i] != null && smiths[i].hammer != null; }
        internal static bool wishTend;

        /// <summary>A keeper alone. True when their hands are busy; `want` is where they look.</summary>
        bool Busy(Live l, Person p, ref float want)
        {
            if (NoTrades || p.act != Act.Keep) return false; if (Beat(l, ref want)) return true;
            // Every minute or so, each at their own time: down to the goods at their side, something lifted, and back.
            float round = 50f + 40f * Chance(l.id, 211), t = Mathf.Repeat(Time.time + round * Chance(l.id, 97), round); if (wishTend) t = Mathf.Repeat(t, 14f); if (t >= 8.5f) { if (l.turn == 77) l.turn = -1; return false; }
            want = p.yaw + (Chance(l.id, 53) < 0.5f ? -70f : 70f); if (t < 5f) { Do(l, "Crouch", 0.5f); l.turn = -1; return true; }
            Do(l, "Stand", 0.4f); if (l.turn != 77 && t > 5.6f) { l.turn = 77; l.body.figure.Once("Lift", 0.25f); Tended++; } l.until = Time.time + 6f; return true;
        }

        bool Beat(Live l, ref float want)
        {
            if (!l.body.figure.Has("SwordCut1")) return false; if (smiths == null) smiths = new Smith[people.Length]; var s = smiths[l.id] ?? (smiths[l.id] = new Smith()); var at = people[l.id].path[0];
            if (!s.looked)
            {
                if (Sites.Here == null || Flat(at - me) > 40f) return false; var world = TileStreamer.World; if (world != null && !world.ReadyRound(at, 14f)) return false; // whoever is set down close by is here before the forge is: a look then finds no anvil
                s.looked = true; s.near = 999f;
                foreach (var b in Sites.Here.sites) if (b.look == "forging" && Flat(b.at - at) < 14f) { var f = HandSpots.ForgeOf(b); s.forges++; if (f.real) s.near = Mathf.Min(s.near, Flat(f.anvil - at)); if (f.real && Flat(f.anvil - at) < 1.7f) { s.real = true; s.anvil = f.anvil; } }
            }
            if (!s.real) return false;
            if (s.hammer == null)
            {
                var hand = Figure.Find(l.body.go.transform, "SwordHand"); if (hand == null) { s.real = false; return false; }
                s.hammer = new GameObject("Hammer"); s.hammer.transform.SetParent(hand, false); s.hammer.transform.localRotation = Quaternion.Euler(0f, -45f, 0f); s.hammer.transform.localScale = Vector3.one / Mathf.Max(1e-4f, hand.lossyScale.x); // the socket's own up is where a blade points; turned so that the head comes down on its face
                s.hammer.AddComponent<MeshFilter>().sharedMesh = HandMesh.Get("hammer", ForgeScene.Hammer); s.hammer.AddComponent<MeshRenderer>().sharedMaterial = HandMesh.Paint;
                s.ring = s.hammer.AddComponent<AudioSource>(); s.ring.playOnAwake = false; s.ring.spatialBlend = 1f; s.ring.dopplerLevel = 0f; s.ring.rolloffMode = AudioRolloffMode.Linear; s.ring.minDistance = 3f; s.ring.maxDistance = 32f; if (!rings) { rings = true; HandSound.Ready(HandSound.Of.Ring); }
            }
            // Seven blows, then a look at the work for as long as three.
            const float Every = 1.5f, Lands = 0.45f, Reach = 0.76f; // measured on the clip: the hammer's head ends 0.74 m ahead of them and 0.95 m up
            var body = l.body.go.transform; want = YawTo(body.position, s.anvil, l.yaw); var off = at - s.anvil; off.y = 0f; var by = s.anvil + off.normalized * Reach; by.y = at.y; body.position = Vector3.MoveTowards(body.position, by, 2.2f * Mathf.Min(Time.deltaTime, 0.1f)); // Move draws them back to their own spot, by less
            float time = Time.time / Every + 10f * Chance(l.id, 5); int n = Mathf.FloorToInt(time); float into = (time - n) * Every; if (n % 10 >= 7) { Do(l, "Stand", 0.4f); return true; }
            Do(l, "SwordReady", 0.25f); int part = into < 0.03f ? 0 : into < Lands ? 1 : into < 0.62f ? 2 : 3; if (n != s.beat) { if (part > 1) return true; s.beat = n; s.part = 0; } // come in half way through a beat: wait for the next
            if (part <= s.part) return true;
            if (s.part == 0) l.body.figure.Once("SwordCut1", 0.08f, 0.8f);
            if (part >= 2 && s.part < 2) { Blows++; if (!Application.isBatchMode) { s.ring.pitch = 0.94f + 0.1f * Chance(l.id, n); s.ring.PlayOneShot(HandSound.Clip(HandSound.Of.Ring), 0.3f); } }
            if (part == 3) l.body.figure.Once("SwordRecover1", 0.08f, 0.7f); s.part = part; return true;
        }

        /// <summary>They are no longer drawn: the body goes back among the others of its look, without the hammer.</summary>
        void PutDown(Live l)
        {
            if (marches != null && marches[l.id]) marches[l.id] = false;
            var s = smiths != null ? smiths[l.id] : null; if (s == null || s.hammer == null) return; Destroy(s.hammer); s.hammer = null; s.beat = -1;
        }
    }
}
