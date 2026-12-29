// A small bird that goes ahead of one. Out on the open land, on some days, it comes down a few steps in front, looks back, and flies on a little way when one comes up to it; and on,
// and on, to a nest on the ground. Something lies in the nest that no bird laid: a button, a bead, a scrap of blue. It sits by it and lets one look. That is all: nothing can be taken,
// nothing is paid, told or saved, and it leads to no secret of the land's (those are for whoever finds them). Whoever does not follow is left alone, and it is off till another day.
//
// A bird by code, as the owner allowed (Birds.cs), and no longer than those. The whole way is tried before it comes: dry, open ground, no steep step. -noleadbird leaves it out.
using System;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class LeadBird : MonoBehaviour
    {
        const int Legs = 6; const float Leg = 12f, Long = 0.21f, Shy = 5.5f, Lost = 34f, Homes = 45f, Rare = 0.45f;
        static readonly int AtId = Shader.PropertyToID("_At"), HowId = Shader.PropertyToID("_How"), CoatsId = Shader.PropertyToID("_Coats");
        static readonly string[] Coat = { "#7a6a3c", "#e2c65a", "#4f4a34", "#5a4d2f" }; // no land's flocks have a yellow breast: one knows it again
        enum Now { Away, Tries, Comes, Waits, Flies, Home, Goes }

        readonly Vector3[] stops = new Vector3[Legs + 1]; readonly Vector4[] ats = new Vector4[1], hows = new Vector4[1], coats = new Vector4[4]; Mesh mesh; Material paint; MaterialPropertyBlock block; Walker walker;
        Now now = Now.Away; int leg, tried, day = -1; float heading, look, rests, began, lasts, yaw, dips, alone, hourWas; Vector3 at, from, mid, to, was; string land = ""; Matrix4x4 nest; int odd; float pace;

        public static LeadBird Here { get; private set; }
        /// <summary>For the checks and for measuring: none at all; at once and on every day.</summary>
        [NonSerialized] public bool none, eager;
        public bool Leads { get { return now == Now.Waits || now == Now.Flies || now == Now.Comes; } }
        public bool AtHome { get { return now == Now.Home; } }
        public Vector3 At { get { return at; } }
        public Vector3 Nest { get { return stops[Legs]; } }
        public int Flown { get { return leg; } }

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        static void Boot()
        {
            if (Application.isBatchMode || Here != null || Route.Flag("-noleadbird")) return;
            var go = new GameObject("Lead bird"); DontDestroyOnLoad(go); Here = go.AddComponent<LeadBird>(); Here.day = UnityEngine.Random.Range(0, 1000);
        }
        void OnDestroy() { if (Here == this) Here = null; if (mesh != null) Destroy(mesh); if (paint != null) Destroy(paint); }

        static bool Chance(int d) { uint h = (uint)(d * 374761393 + 77); h = (h ^ (h >> 13)) * 1274126177u; return ((h ^ (h >> 16)) & 0xffff) / 65536f < Rare; }

        /// <summary>By day, in the dry, on foot, out of town, with nobody fighting, in a land that has small birds.</summary>
        bool Welcome(Vector3 you)
        {
            var clock = DayClock.Now; if (none || clock == null || walker == null || walker.Flying || walker.riding != null || Ferry.Sailing || Hunts.Pressed || Birds.Of(land) == null || !DayClock.Within(clock.hour, 7f, 17f) || LairKeeper.Quiet(you)) return false;
            return Weather.Here == null || Weather.Here.Falling < 0.1f && Weather.Here.Wind < 0.6f;
        }
        static bool Town(Vector3 p) { foreach (var d in Doorway.All) if (d != null && Mathf.Abs(d.transform.position.x - p.x) < 60f && Mathf.Abs(d.transform.position.z - p.z) < 60f) return true; return false; }
        static bool Hunted(Vector3 p) { var s = Sites.Here; if (s != null) foreach (var o in s.sites) if ((o.kind == "hunt" || o.kind == "king" || o.kind == "lair") && Beings.Flat(o.at, p) < Mathf.Max(o.room, 20f) + 15f || o.kind == "secret" && Beings.Flat(o.at, p) < 25f) return true; return false; } // it leads nobody among beasts, nor to what is to be found

        void Update()
        {
            Vector3 you; if (!Beings.You(out you)) { if (now != Now.Away) Off(); return; } float dt = Time.deltaTime; if (dt <= 0f) { Draw(you); return; } float step = Beings.Flat(you, was); pace = step > 4f ? 0f : Mathf.Lerp(pace, step / dt, 1f - Mathf.Exp(-4f * dt)); was = you;
            if (Time.time >= look)
            {
                look = Time.time + 0.5f; if (walker == null) walker = FindAnyObjectByType<Walker>(); float hour = DayClock.Now != null ? DayClock.Now.hour : 12f; if (hour < hourWas - 12f) { day++; rests = 0f; } hourWas = hour;
                if ((TileStreamer.HereId ?? "") != land) { land = TileStreamer.HereId ?? ""; Off(); rests = Time.time + 20f; } bool welcome = Welcome(you);
                if (now == Now.Away && welcome && Time.time >= rests && pace > 0.5f && pace < 8f && (eager || Chance(day)) && !Town(you)) { now = Now.Tries; tried = 0; heading = Beings.Yaw(walker.transform.forward) + UnityEngine.Random.Range(-40f, 40f); leg = 0; }
                else if (now == Now.Waits && (!welcome || Beings.Flat(you, at) > Lost)) { alone += 0.5f; if (!welcome || alone > 14f) Leave(you); } else if (now == Now.Waits) alone = 0f; else if (now == Now.Home && (!welcome || Beings.Flat(you, at) > Homes)) Leave(you);
            }
            if (now == Now.Away) return; // on most days this is all it costs
            if (now == Now.Tries) { Try(you); return; }
            Live(you, dt); Draw(you);
        }

        void Off() { now = Now.Away; leg = 0; alone = 0f; }

        /// <summary>One stop of the way looked for in a frame; the whole of it is known before it comes.</summary>
        void Try(Vector3 you)
        {
            if (tried++ > 60) { Off(); rests = Time.time + 25f; return; }
            var last = leg == 0 ? you : stops[leg - 1]; float far = leg == 0 ? 9f : Leg * UnityEngine.Random.Range(0.85f, 1.2f), turn = heading + UnityEngine.Random.Range(-32f, 32f); var p = last + Quaternion.Euler(0f, turn, 0f) * Vector3.forward * far; Vector3 g;
            if (!Birds.Ground(p, out g) || Mathf.Abs(g.y - last.y) > 3f || !Walkable(last, g) || !Free(last, g) || Hunted(g) || leg == Legs && Wilds.Grown(g, g, 0.6f)) return;
            stops[leg++] = g; if (leg <= Legs) return;
            if (!Beings.Unseen(stops[Legs] + Vector3.down, 40f)) { Off(); rests = Time.time + 10f; return; } // the nest was there all along
            leg = 0; now = Now.Comes; alone = 0f; odd = Mathf.Abs(day) % 3; nest = Matrix4x4.TRS(stops[Legs], Quaternion.Euler(0f, heading * 3f, 0f), Vector3.one); var off = stops[0] - you; off.y = 0f; Fly(stops[0] + off.normalized * 16f + Vector3.up * 11f, stops[0], 2.4f);
        }

        static bool Walkable(Vector3 a, Vector3 b)
        {
            float y = a.y; bool hot; for (int i = 1; i <= 6; i++) { var p = Vector3.Lerp(a, b, i / 6f); p.y = y; Vector3 g; if (!Beings.Ground(p, 1.6f, 1.6f, false, out g) || Waters.Over(g, out hot) > g.y - 0.02f || !Beings.Room(g)) return false; y = g.y; }
            return true;
        }
        static bool Free(Vector3 a, Vector3 b) { var top = (a + b) * 0.5f + Vector3.up * 2.6f; return !Physics.Linecast(a + Vector3.up * 0.3f, top, Beings.Solid, QueryTriggerInteraction.Ignore) && !Physics.Linecast(top, b + Vector3.up * 0.3f, Beings.Solid, QueryTriggerInteraction.Ignore); }

        void Fly(Vector3 a, Vector3 b, float seconds) { from = at = a; to = b; mid = (a + b) * 0.5f + Vector3.up * (now == Now.Comes ? 0.5f : 3.2f); began = Time.time; lasts = seconds; dips = 0f; }
        void Leave(Vector3 you) { now = Now.Goes; var off = at - you; off.y = 0f; off = off.sqrMagnitude > 0.01f ? off.normalized : Vector3.forward; Fly(at, at + off * 30f + Vector3.up * 16f, 3f); mid = at + off * 8f + Vector3.up * 8f; day++; rests = Time.time + 1500f; }

        float open, bend, beat, size = 1f;
        void Live(Vector3 you, float dt)
        {
            float t = Time.time; open = bend = beat = 0f; size = 1f;
            if (now == Now.Comes || now == Now.Flies || now == Now.Goes)
            {
                float s = Mathf.Clamp01((t - began) / lasts), e = now == Now.Goes ? s * s * 0.45f + s * 0.55f : 1f - (1f - s) * (1f - s) * 0.6f - (1f - s) * 0.4f; var before = at; at = Vector3.Lerp(Vector3.Lerp(from, mid, e), Vector3.Lerp(mid, to, e), e); var d = at - before; if (d.x * d.x + d.z * d.z > 1e-6f) yaw = Mathf.Atan2(d.x, d.z);
                open = Mathf.Min(1f, Mathf.Min((t - began) / 0.12f, now == Now.Goes ? 1f : (1f - s) * lasts / 0.15f)); beat = 0.25f + 0.95f * Mathf.Sin(t * 9f * 6.283f); bend = Mathf.Clamp(-d.normalized.y, -0.6f, 0.35f) * open; if (now == Now.Goes) size = Mathf.Clamp01((1f - s) * 5f);
                if (s < 1f) return; if (now == Now.Goes) { Off(); return; } now = leg >= Legs ? Now.Home : Now.Waits; alone = 0f; began = t; return;
            }
            // It looks back at whoever follows, bobs, and looks on to where it means to go.
            float rests_ = t - began; bool back = now == Now.Home || rests_ % 5f < 3.2f; var way = back ? you - at : stops[Mathf.Min(leg + 1, Legs)] - at; if (now == Now.Home && rests_ % 7f > 4f) way = stops[Legs] - at; float want = Mathf.Atan2(way.x, way.z); yaw += Mathf.DeltaAngle(yaw * Mathf.Rad2Deg, want * Mathf.Rad2Deg) * Mathf.Deg2Rad * (1f - Mathf.Exp(-9f * dt));
            dips = Mathf.Repeat(rests_, 1.7f); bend = dips < 0.5f ? Mathf.Sin(dips * 2f * Mathf.PI) * 0.35f : 0f;
            if (now != Now.Waits || Beings.Flat(you, at) > Shy) return; leg++; now = Now.Flies; var goal = stops[leg]; if (leg == Legs) { Vector3 g; var side = at - goal; side.y = 0f; var by = goal + side.normalized * 0.55f; if (Beings.Ground(by, 0.6f, 0.6f, false, out g)) goal = g; } // beside the nest, not in it
            Fly(at, goal, 0.7f + Beings.Flat(at, goal) / 8f);
        }

        void Draw(Vector3 you)
        {
            if (now == Now.Away || now == Now.Tries) return;
            if (mesh == null) { mesh = BirdShape.Many(1); paint = new Material(Resources.Load<Shader>("Birds")) { name = "Lead bird" }; block = new MaterialPropertyBlock(); for (int c = 0; c < 4; c++) { Color k; ColorUtility.TryParseHtmlString(Coat[c], out k); coats[c] = k.linear; } }
            ats[0] = new Vector4(at.x, at.y, at.z, yaw); hows[0] = new Vector4(open, bend, Long * size, beat); block.SetVectorArray(AtId, ats); block.SetVectorArray(HowId, hows); block.SetVectorArray(CoatsId, coats); Graphics.DrawMesh(mesh, Matrix4x4.Translate(at), paint, 0, null, 0, block, false, true);
            if (Beings.Flat(you, stops[Legs]) < 60f) Graphics.DrawMesh(HandMesh.Get(Names[odd], Things[odd]), nest, HandMesh.Paint, 0);
        }

        // ------------------------------------------------------------ the nest, and the one thing in it that does not belong

        static void Woven(HandMesh h)
        {
            Color a = HandMesh.Ink("#7d6440"), b = HandMesh.Ink("#5e4a2e"), egg = HandMesh.Ink("#c9d3c4"); h.Turned(new Vector3(0f, -0.02f, 0f), b, 12, new Vector2(0.06f, 0f), new Vector2(0.15f, 0.03f), new Vector2(0.17f, 0.085f), new Vector2(0.14f, 0.1f), new Vector2(0.1f, 0.06f), new Vector2(0f, 0.045f));
            for (int i = 0; i < 26; i++) { float s = i * 2.399f, y = 0.02f + 0.003f * (i % 20); var p = new Vector3(Mathf.Cos(s) * 0.16f, y, Mathf.Sin(s) * 0.16f); var along = new Vector3(-Mathf.Sin(s), 0.12f * Mathf.Sin(i * 1.3f), Mathf.Cos(s)); h.Rod(p - along * 0.08f, p + along * 0.08f, 0.004f, 0.003f, i % 3 == 0 ? b : a, a, 3); }
            for (int i = 0; i < 3; i++) h.Lump(new Vector3(0.045f * Mathf.Cos(i * 1.5f), 0.045f, 0.045f * Mathf.Sin(i * 1.5f)), new Vector3(0.036f, 0.034f, 0.05f), egg, 9);
        }
        static readonly Action<HandMesh> Button = h => { Woven(h); h.Turned(new Vector3(-0.045f, 0.045f, -0.035f), HandMesh.Ink("#b08a3e"), 10, new Vector2(0.026f, 0f), new Vector2(0.026f, 0.007f), new Vector2(0.018f, 0.009f), new Vector2(0f, 0.006f)); };
        static readonly Action<HandMesh> Bead = h => { Woven(h); h.Lump(new Vector3(-0.045f, 0.055f, -0.035f), Vector3.one * 0.036f, HandMesh.Ink("#4e9a78"), 2); };
        static readonly Action<HandMesh> Blue = h => { Woven(h); Color c = HandMesh.Ink("#3b5f94"); h.Quad(new Vector3(-0.09f, 0.055f, -0.05f), new Vector3(-0.02f, 0.05f, -0.07f), new Vector3(-0.005f, 0.06f, -0.02f), new Vector3(-0.075f, 0.066f, 0f), c); h.Quad(new Vector3(-0.09f, 0.055f, -0.05f), new Vector3(-0.075f, 0.066f, 0f), new Vector3(-0.17f, 0.07f, -0.02f), new Vector3(-0.19f, 0.05f, -0.06f), c); };
        static readonly string[] Names = { "nest with a button", "nest with a bead", "nest with a scrap" }; static readonly Action<HandMesh>[] Things = { Button, Bead, Blue };
    }
}
