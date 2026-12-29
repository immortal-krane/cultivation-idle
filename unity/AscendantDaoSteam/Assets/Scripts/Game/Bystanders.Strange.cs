// Three more by the way (Bystanders.cs, Bystanders.More.cs), each with something to it that nobody explains:
//   hurt     at a roadside, by day, now and then: a porter who sits with a splint on the shin and a bound arm, and a woman who tends them. She gets up when one comes near, and sees to them again;
//   stuck    not far from the seat under the Patriarch's Pine: an old one who sits, gathers a light about them, and loses it in a grey puff. Then they walk to a stone, scratch one more
//            stroke among all the others, and sit down again. It has been going on for a very long time;
//   angler   by the first fishing place of Willowmere, early and late: a fisherman like any other. But seen from far off, when they think themselves alone, they stand out on the water.
//            When one comes they walk back to the bank, and are a fisherman like any other.
//
// No words, nothing to use, win or lose, nothing saved. -nostrangers leaves these three out.
using System;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class Bystanders
    {
        static readonly bool Plain = Route.Flag("-nostrangers"); const string PineLand = "azureFoothills", WaterLand = "willowmere"; const float Alone = 25f, Seen = 21f;
        Transform shinA, shinB; Light gathered; float mote, step; Vector3 rod;

        /// <summary>For the checks: how often the old one has failed, and how far out on the water the fisherman stands, 0 to 1.</summary>
        public int Failed { get; private set; }
        public float Afloat { get { return scene != null && scene.kind == "angler" && scene.parts[0].body.Here ? scene.parts[0].tilt : 0f; } }
        static bool Stranger(string kind) { return kind == "hurt" || kind == "stuck" || kind == "angler"; }

        void Strange(Vector3 you, float hour, ref float near, ref Scene best)
        {
            if (Plain) return; var sites = Sites.Here; var roads = TownWalkers.Here; Vector3 on, along; int which;
            if (May("hurt") && DayClock.Within(hour, 8f, 16.5f) && roads != null && roads.Road(here, you, near, out on, out along, out which) && !none_.Contains("hurt" + which) && (only != null || Chance(which * 17 + here.Length * 5, day) < 0.16f))
            { near = Beings.Flat(on, you); best = new Scene { kind = "hurt", key = "hurt" + which, want = on, fore = along, tries = 40, open = true }; }
            if (sites == null) return;
            if (here == PineLand && May("stuck") && DayClock.Within(hour, 9f, 17.5f) && !none_.Contains("stuck"))
            { var s = sites.Find("seatKnoll"); if (s != null && Beings.Flat(s.stand, you) < near) { near = Beings.Flat(s.stand, you); best = new Scene { kind = "stuck", key = "stuck", site = s, want = s.stand, fore = Quaternion.Euler(0f, s.yaw, 0f) * Vector3.forward, tries = 60 }; } }
            if (here == WaterLand && May("angler") && (DayClock.Within(hour, 5f, 8.6f) || DayClock.Within(hour, 16f, 19.6f)) && !none_.Contains("angler"))
            {
                Sites.Site s = null; foreach (var o in sites.sites) if (o.kind == "fish") { s = o; break; }
                if (s != null && Beings.Flat(s.stand, you) < near) { near = Beings.Flat(s.stand, you); best = new Scene { kind = "angler", key = "angler", site = s, want = s.stand, fore = Quaternion.Euler(0f, s.yaw, 0f) * Vector3.forward, tries = 72, from = hour < 12f ? 5f : 16f }; }
            }
        }

        bool LayStrange(Scene s)
        {
            switch (s.kind)
            {
                case "hurt": s.from = 8f; s.until = 17f; s.parts = new[] { P("porter", 0f, 0f, 0f, Does.Stands), P("townswoman", 0.72f, 0.42f, -120f, Does.Stands) }; s.props = new[] { O("bundles", Bundles, -1.1f, -0.5f, 30f), O("water bowl", Basin, 0.35f, 0.85f) }; return true;
                case "stuck": s.from = 9f; s.until = 18f; s.parts = new[] { P("oldMan", 0f, 0f, 0f, Does.Stands) }; s.props = new[] { O("tally stone", Tally, 1.9f, 1.5f, -20f), O("player's mat", Rush, 0f, 0f) }; HandSound.Ready(HandSound.Of.Hiss, HandSound.Of.Tap); return true;
                case "angler": s.until = s.from + 4f; s.parts = new[] { P("fisherman", 0f, 0f, 0f, Does.Stands) }; s.props = new[] { O("fish basket", Creel, 0.75f, -0.35f) }; return true;
                default: return false;
            }
        }

        bool NextStrange(Scene s, int i, out Vector3 at)
        {
            at = s.want; if (!Stranger(s.kind)) return false;
            if (s.kind == "hurt") { at += s.fore * (4f * (i / 8)) + s.right * ((i % 2 == 0 ? 1f : -1f) * (3.2f + 0.8f * (i % 8 / 2))); return true; }
            at += Quaternion.Euler(0f, (i % 12) * 30f + (i / 12) * 15f, 0f) * Vector3.forward * ((s.kind == "stuck" ? 5.5f : 3.4f) + (s.kind == "stuck" ? 1.8f : 1.5f) * (i / 12)); return true;
        }

        /// <summary>The water's height there, with room under it for more than wet feet.</summary>
        static bool OnWater(Vector3 p, float level, out float top)
        {
            bool hot; top = Waters.Over(p, out hot); if (hot || top < level - 1.6f || top > level) return false; RaycastHit bed; p.y = top + 2.2f; return Physics.Raycast(p, Vector3.down, out bed, 9f, Beings.Solid, QueryTriggerInteraction.Ignore) && bed.point.y < top - 0.25f;
        }

        bool FitsStrange(Scene s, Vector3 mid, float yaw)
        {
            if (s.kind == "stuck")
            {
                var stone = mid + Quaternion.Euler(0f, yaw, 0f) * new Vector3(1.9f, 0f, 1.5f); var side = Quaternion.Euler(0f, yaw - 20f, 0f) * Vector3.back; Vector3 at; if (!Fits(s, stone + side * 0.75f, mid.y, 0.3f, out at) || !Clear(mid, at)) return false; s.line = new[] { mid, at }; s.look = stone; return true;
            }
            if (s.kind != "angler") return true; float top;
            for (int i = 0; i < 16; i++)
            {
                var d = Quaternion.Euler(0f, yaw + (i % 2 == 0 ? 1f : -1f) * 22.5f * ((i + 1) / 2), 0f) * Vector3.forward; bool wet = true; for (float far = 2.1f; far <= 8.2f && wet; far += 1.5f) wet = OnWater(mid + d * far, mid.y, out top); if (!wet) continue;
                var end = mid + d * 6.6f; OnWater(end, mid.y, out top); end.y = top; if (Physics.Linecast(mid + Vector3.up, end + Vector3.up, Beings.Solid, QueryTriggerInteraction.Ignore) || Physics.CheckSphere(end + Vector3.up, 0.8f, Beings.Solid, QueryTriggerInteraction.Ignore)) continue; s.line = new[] { mid, end }; s.look = d; return true;
            }
            return false;
        }

        void EquipStrange(Part p)
        {
            shinA = shinB = null; mote = step = 0f;
            if (scene.kind == "stuck") { p.staff = new GameObject("Gathered light"); p.staff.transform.SetParent(p.body.t, true); p.staff.transform.position = p.body.t.position + Vector3.up * 0.75f; gathered = p.staff.AddComponent<Light>(); gathered.type = LightType.Point; gathered.color = new Color(0.62f, 0.86f, 1f); gathered.range = 5f; gathered.intensity = 0f; gathered.shadows = LightShadows.None; gathered.enabled = false; }
            else if (scene.kind == "angler") { p.arms = new HandArms(); p.staff = new GameObject("Fisherman's rod"); p.staff.transform.SetParent(p.body.t, true); p.staff.AddComponent<MeshFilter>().sharedMesh = HandMesh.Get("fisherman's rod", Cane); p.staff.AddComponent<MeshRenderer>().sharedMaterial = HandMesh.Paint; }
            else if (scene.kind == "hurt" && p == scene.parts[0]) p.arms = new HandArms();
        }

        // ------------------------------------------------------------ what they do

        bool LiveStrange(Part p, int i, Vector3 you)
        {
            float t = Time.time, dt = Time.deltaTime, stood = t - p.since;
            if (scene.kind == "hurt")
            {
                if (i == 0) { p.body.Do("Meditate", 0.4f, 0.8f); return true; } float near = Beings.Flat(you, p.body.t.position); if (near < 3.6f) p.stage = 1; else if (near > 5.5f) p.stage = 0;
                if (p.stage == 1) { p.body.Do("Stand", 0.5f); Turn(p, Beings.Yaw(you - p.body.t.position)); } else { p.body.Do("Crouch", 0.6f); Turn(p, p.yaw); } return true;
            }
            if (scene.kind == "stuck") { Stuck(p, you, stood); return true; }
            if (scene.kind != "angler") return false;

            // From the bank out, when nobody is near; and back in good time, sooner the nearer one is.
            float off = Beings.Flat(you, p.spot); if (off > Alone) p.stage = 1; else if (off < Seen) p.stage = 0; var d = scene.look; float far = Beings.Flat(scene.line[0], scene.line[1]), was = p.tilt; p.tilt = Mathf.MoveTowards(was, p.stage, dt * (p.stage == 0 && off < 14f ? 2.3f : 1.2f) / far); bool walks = p.tilt != was || dt <= 0f && p.tilt > 0f && p.tilt < 1f;
            var at = Vector3.Lerp(scene.line[0], scene.line[1], p.tilt); at.y = scene.line[0].y; Vector3 g; float top = Waters.Over(at, out bool hot); if (!Beings.Ground(at, 0.8f, 1.8f, false, out g)) g.y = float.MinValue; bool wet = top > g.y + 0.02f && top > -1000f && !hot; float want = wet ? top + 0.02f : g.y > float.MinValue ? g.y : at.y;
            if (dt > 0f) { at.y = Mathf.Lerp(p.body.t.position.y, want, 1f - Mathf.Exp(-12f * dt)); p.body.t.position = at; } Turn(p, Beings.Yaw(walks && p.stage == 0 ? -d : d)); p.body.Do(walks ? "Walk" : "Stand", 0.3f, walks && p.stage == 0 && off < 14f ? 1.8f : 1f);
            if (wet && t > step && off < 70f) { step = t + (walks ? 0.55f : 2.6f); if (bits == null) bits = new HandBits(); bits.Throw(HandBits.Sort.Rings, new Vector3(at.x, top + 0.02f, at.z), Vector3.zero, 0f, 1f, walks ? 0.6f : 1.1f, 1.8f, Foam, Foam, top); }
            return true;
        }
        static readonly Color Foam = new Color(0.9f, 0.96f, 1f, 0.5f), Pale = new Color(0.7f, 1.3f, 1.9f, 1f), White = new Color(1.3f, 1.7f, 2f, 1f), Smoke_ = new Color(0.42f, 0.42f, 0.44f);

        /// <summary>Sits, gathers, loses it, sits on a while; to the stone, one stroke more; and back.</summary>
        void Stuck(Part p, Vector3 you, float stood)
        {
            float near = Beings.Flat(you, scene.middle), t = Time.time; var heart = p.body.t.position + Vector3.up * 0.7f; if (bits == null) bits = new HandBits();
            if (p.stage <= 2) { p.body.Do("Meditate", 0.5f); Turn(p, p.yaw); }
            if (p.stage == 0) { if (stood > (p.stroke == 0 ? 10f : 32f)) Next_(p, 1); }
            else if (p.stage == 1)
            {
                float part = Mathf.Clamp01(stood / 14f); if (gathered != null) { gathered.enabled = true; gathered.intensity = 2.6f * part * part * (1f + 0.18f * Mathf.Sin(t * (5f + 14f * part))); }
                if (t > mote && near < 45f) { mote = t + Mathf.Lerp(0.6f, 0.16f, part); bits.Throw(HandBits.Sort.Light, heart - Vector3.up * 0.45f, Vector3.up * (0.35f + 0.5f * part), 0.5f + 0.4f * part, 0.3f + 0.5f * part, 0.014f, 1.5f, Pale, White, heart.y - 1f); }
                if (part < 1f) return; p.stroke++; Failed++; if (near < 45f) { for (int k = 0; k < 3; k++) bits.Throw(HandBits.Sort.Steam, heart + Vector3.up * (0.15f * k), Vector3.up * 0.7f, 0.6f, 0.7f, 0.4f, 3.4f, Smoke_, Smoke_ * 0.7f, heart.y - 0.7f); if (near < 24f) HandSound.Play(HandSound.Of.Hiss, 0.4f * (1f - near / 24f), 0.6f); }
                Next_(p, 2);
            }
            else if (p.stage == 2) { if (gathered != null) { gathered.intensity = Mathf.MoveTowards(gathered.intensity, 0f, Time.deltaTime * 6f); gathered.enabled = gathered.intensity > 0.01f; } if (stood > 5f) Next_(p, 3); }
            else if (p.stage == 3) { if (Goes(p, scene.line[1], 0.8f, you)) Next_(p, 4); }
            else if (p.stage == 4) { Turn(p, Beings.Yaw(scene.look - p.body.t.position)); p.body.Do(stood < 1f || stood > 4f ? "Stand" : "Use", 0.4f, 0.7f); if (stood > 2.2f && mote >= 0f) { mote = -1f; if (near < 16f) HandSound.Play(HandSound.Of.Tap, 0.3f * (1f - near / 16f), 1.5f); } if (stood > 6.5f) { mote = 0f; Next_(p, 5); } }
            else if (Goes(p, scene.line[0], 0.8f, you)) Next_(p, 0);
        }
        static void Next_(Part p, int stage) { p.stage = stage; p.since = Time.time; }

        /// <summary>After their clips: the splint and the bandage lie where the shin and the arm are, the rod in the hand, and its line hangs to the water.</summary>
        bool HandsStrange()
        {
            if (!Stranger(scene.kind)) return false; var p = scene.parts[0]; if (!p.body.Here || p.arms == null) return true; var t = p.body.t; p.arms.Wear(p.body.figure, t); var r = p.arms.right;
            if (scene.kind == "hurt")
            {
                if (shinA == null) { shinA = Figure.Find(t, "LeftLeg"); shinB = Figure.Find(t, "LeftFoot"); }
                if (shinA != null && shinB != null) Along("splint", Splint, shinA.position, shinB.position); if (r.fore != null && r.hand != null) Along("bandage", Wrap, r.fore.position, r.hand.position); return true;
            }
            if (scene.kind != "angler" || p.staff == null || !r.Ready) return true; Vector3 at = t.position, f = t.forward, side = t.right, up = Vector3.up; bool stands = p.tilt <= 0f || p.tilt >= 1f; rod = Vector3.Slerp(rod.sqrMagnitude > 0.1f ? rod : up, (stands ? f * 0.85f + up * 0.45f : up + f * 0.25f).normalized, 1f - Mathf.Exp(-4f * Time.deltaTime)).normalized;
            r.weight = 1f; r.aim = 0f; r.tool = null; r.goal = at + f * 0.34f + side * 0.2f + up * 1.02f; p.arms.left.weight = 0f; p.arms.Place(); p.staff.transform.SetPositionAndRotation(r.Grip, Quaternion.FromToRotation(up, rod)); if (!stands) return true;
            var tip = r.Grip + rod * 2.35f; float top; if (!OnWater(tip, at.y + 0.6f, out top) || tip.y < top) return true; Graphics.DrawMesh(HandMesh.Get("fishing line", Thread), Matrix4x4.TRS(new Vector3(tip.x, top, tip.z), Quaternion.identity, new Vector3(1f, tip.y - top, 1f)), HandMesh.Paint, 0, null, 0, null, false, false); return true;
        }

        static void Along(string name, Action<HandMesh> how, Vector3 a, Vector3 b) { var d = b - a; float l = d.magnitude; if (l > 0.02f) Graphics.DrawMesh(HandMesh.Get(name, how), Matrix4x4.TRS(a, Quaternion.FromToRotation(Vector3.up, d / l), new Vector3(1f, l, 1f)), HandMesh.Paint, 0); }

        // ------------------------------------------------------------ their things

        // Round the shin and the forearm, one long from joint to joint.
        static readonly Action<HandMesh> Splint = h =>
        {
            Color linen = I("#cfc5ad"), wood = I("#8a6a42"); h.Rod(new Vector3(0f, 0.22f, 0f), new Vector3(0f, 0.38f, 0f), 0.076f, 0.074f, linen, linen, 9); h.Rod(new Vector3(0f, 0.62f, 0f), new Vector3(0f, 0.78f, 0f), 0.068f, 0.064f, linen, linen, 9);
            for (int s = -1; s <= 1; s += 2) h.Rod(new Vector3(0.078f * s, 0.12f, 0f), new Vector3(0.07f * s, 0.9f, 0f), 0.011f, 0.01f, wood, wood, 5);
        };
        static readonly Action<HandMesh> Wrap = h => { Color linen = I("#cfc5ad"); h.Rod(new Vector3(0f, 0.2f, 0f), new Vector3(0f, 0.74f, 0f), 0.06f, 0.052f, linen, linen, 9); h.Lump(new Vector3(0.03f, 0.46f, 0.034f), new Vector3(0.05f, 0.14f, 0.045f), I("#7d3a30"), 3); };
        static readonly Action<HandMesh> Basin = h => h.Turned(Vector3.zero, I("#6b5842"), 10, new Vector2(0.07f, 0f), new Vector2(0.14f, 0.06f), new Vector2(0.155f, 0.1f), new Vector2(0.14f, 0.085f), new Vector2(0f, 0.08f));
        static readonly Action<HandMesh> Tally = h =>
        {
            Color stone = I("#6f716b"), cut = I("#b9bab0"); h.Box(new Vector3(0f, 0.42f, 0f), new Vector3(0.86f, 0.96f, 0.2f), stone, Quaternion.identity, 0.86f, 0.8f); var rnd = new System.Random(11);
            for (int row = 0; row < 7; row++) for (int n = 0; n < 5; n++)
                {
                    if (row == 0 && n > 2) continue; float x = -0.3f + 0.135f * n, y = 0.76f - 0.095f * (6 - row), z = -0.103f + 0.025f * y; for (int k = 0; k < 4; k++) h.Box(new Vector3(x + 0.02f * k, y + 0.006f * (float)rnd.NextDouble(), z), new Vector3(0.006f, 0.062f, 0.012f), cut); // four strokes, and one across them
                    h.Box(new Vector3(x + 0.03f, y, z), new Vector3(0.09f, 0.006f, 0.012f), cut, Quaternion.Euler(0f, 0f, 24f));
                }
        };
        static readonly Action<HandMesh> Creel = h => { h.Turned(Vector3.zero, I("#8d7146"), 10, new Vector2(0.13f, 0f), new Vector2(0.19f, 0.12f), new Vector2(0.15f, 0.27f), new Vector2(0.11f, 0.3f), new Vector2(0f, 0.26f)); h.Rod(new Vector3(-0.13f, 0.28f, 0f), new Vector3(0.13f, 0.28f, 0f), 0.012f, 0.012f, I("#5c4527")); };
        static readonly Action<HandMesh> Cane = h => h.Rod(new Vector3(0f, -0.35f, 0f), new Vector3(0f, 2.35f, 0f), 0.014f, 0.004f, I("#8f7a45"));
        static readonly Action<HandMesh> Thread = h => { h.Rod(Vector3.zero, Vector3.up, 0.002f, 0.002f, I("#d8d8cc"), I("#d8d8cc"), 3); };
    }
}
