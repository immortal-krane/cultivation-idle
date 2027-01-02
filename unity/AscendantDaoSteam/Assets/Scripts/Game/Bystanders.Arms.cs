// More by the way (Bystanders.cs, Bystanders.More.cs). Three are of people who carry arms, and one of people who carry sacks (Bystanders.Loads.cs):
//   drill    in the arena of Cloudrest, from six to nine in the morning: four who go through the same cuts together, and two who spar with staves beside them;
//   stores   before the two storehouses of Red Dust City that have a loading ramp, from six in the morning to nine in the evening: two guards, who look at whoever comes close;
//   wagons   on a road of the Red Dust, while the one lives who takes toll there: a wagon that was stopped, its driver down beside it, and a guard and a robber at blows, another of each
//            facing one another. When somebody comes near the robbers look up, and a few seconds later they run for it.
//
// To be seen, not fought (the owner's yes, QUESTIONS.md): nobody here can be struck, robbed, helped or paid, nothing is saved and nothing asked of the engine.
// The blows are the bout's own (Bout), with its sound. -noarmed leaves them all out.
using System;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class Bystanders
    {
        static readonly bool Unarmed = Route.Flag("-noarmed"); const float CutEvery = 2.1f, Startled = 9f, Runs = 3.5f;
        internal static readonly Vector3 Arena = new Vector3(198f, 0f, -168f); // World/Regions/foothills.json: -198 E, 168 N, 30 m round
        /// <summary>The two loading ramps (World/Regions/redDust.json) and the way each looks.</summary>
        internal static readonly Vector4[] Ramps = { new Vector4(-2120.7f, 0f, 1054.5f, 300f), new Vector4(-2120.3f, 0f, 1256.8f, 240f) };
        /// <summary>For the check: cuts made at drill.</summary>
        public int Cut { get; private set; }

        static bool Armed(string kind) { return kind == "drill" || kind == "stores" || kind == "wagons" || kind == "loads"; }
        /// <summary>The first two of it are at blows.</summary>
        static bool Pairs(string kind) { return kind == "drill" || kind == "wagons"; }

        void Arms(Vector3 you, float hour, ref float near, ref Scene best)
        {
            if (Unarmed) return;
            if (here == PineLand && May("drill") && DayClock.Within(hour, 6f, 8.7f) && !none_.Contains("drill") && Beings.Flat(Arena, you) < near && (only != null || Chance(day, 41) < 0.85f))
            { near = Beings.Flat(Arena, you); best = new Scene { kind = "drill", key = "drill", want = Arena, fore = Vector3.forward, tries = 60, open = true }; }
            Loads(you, hour, ref near, ref best); if (here != Dust) return;
            if (May("stores") && DayClock.Within(hour, 6f, 20.6f)) for (int i = 0; i < Ramps.Length; i++)
                {
                    var at = new Vector3(Ramps[i].x, 0f, Ramps[i].z); float off = Beings.Flat(at, you); if (off >= near || none_.Contains(i == 0 ? "stores0" : "stores1")) continue;
                    near = off; best = new Scene { kind = "stores", key = i == 0 ? "stores0" : "stores1", want = at, fore = Quaternion.Euler(0f, Ramps[i].w + 180f, 0f) * Vector3.forward, tries = 48, open = true };
                }
            var roads = TownWalkers.Here; Vector3 on, along; int which;
            if (May("wagons") && DayClock.Within(hour, 8.5f, 16f) && roads != null && !roads.Slain && roads.Road(here, you, near, out on, out along, out which) && !none_.Contains("wagons" + which) && (only != null || Chance(which * 19 + 7, day) < 0.3f))
            { near = Beings.Flat(on, you); best = new Scene { kind = "wagons", key = "wagons" + which, want = on, fore = along, tries = 48, open = true }; }
        }

        bool LayArms(Scene s)
        {
            switch (s.kind)
            {
                case "drill":
                    s.from = 6f; s.until = 9f; HandSound.Ready(HandSound.Of.Wood); s.props = Nothing;
                    s.parts = new[] { P("discipleMale", -0.95f, -2.6f, 90f, Does.Fights), P("discipleFemale", 0.95f, -2.6f, -90f, Does.Fights), P("discipleMale", -1.3f, 1f, 0f, Does.Stands), P("discipleFemale", 1.3f, 1f, 0f, Does.Stands), P("discipleFemale", -1.3f, 3.4f, 0f, Does.Stands), P("discipleMale", 1.3f, 3.4f, 0f, Does.Stands) }; return true;
                case "stores": s.from = 6f; s.until = 21f; s.props = Nothing; s.parts = new[] { P("guard", -1.3f, 0f, 8f, Does.Stands), P("guard", 1.3f, 0f, -8f, Does.Stands) }; return true;
                case "wagons":
                    s.from = 8.5f; s.until = 16.5f; HandSound.Ready(HandSound.Of.Wood);
                    s.parts = new[] { P("guard", -0.95f, -1.6f, 90f, Does.Fights), P("townsman", 0.95f, -1.6f, -90f, Does.Fights), P("guard", -1.1f, -3.9f, 90f, Does.Stands), P("farmer", 1.2f, -3.9f, -90f, Does.Stands), P("merchant", -1.7f, 1.5f, 120f, Does.Stands) };
                    s.props = new[] { O("stopped wagon", Wagon, 0f, 1.7f, 74f) }; return true;
                default: return LayLoads(s);
            }
        }

        bool NextArms(Scene s, int i, out Vector3 at)
        {
            at = s.want; if (!Armed(s.kind)) return false;
            if (s.kind == "wagons") at += s.fore * (5f * (i / 8)) + s.right * ((i % 2 == 0 ? 1f : -1f) * (4.2f + 1f * (i % 8 / 2))); // at the roadside, as the quarrel
            else if (s.kind == "stores") at += s.fore * (1.2f + 0.9f * (i / 8)) + s.right * Off[i % 8];
            else at += Quaternion.Euler(0f, i % 12 * 30f + i / 12 * 15f, 0f) * Vector3.forward * (2.2f * (i / 12) + 0.5f);
            return true;
        }

        /// <summary>0: none of these. 1: done here. -1: as the bout has it.</summary>
        int LiveArms(Part p, int i, Vector3 you)
        {
            if (!Armed(scene.kind)) return 0; var t = p.body.t; float near = Beings.Flat(you, t.position);
            if (scene.kind == "loads") { Lugs(p, i, you); return 1; }
            if (scene.kind == "stores") { bool looks = near < 5f; Turn(p, looks ? Beings.Yaw(you - t.position) : p.yaw); p.body.Do(looks || (Mathf.FloorToInt(Time.time / 11f) + i) % 3 != 0 ? "Stand" : "Wait", 0.5f); return 1; }
            if (scene.kind == "drill")
            {
                if (i < 2) return -1; if (p.stage == 0) { p.stage = 1; p.stroke = -1; Arm(p); } Turn(p, p.yaw); p.body.Do("SwordReady", 0.25f); int n = Mathf.FloorToInt(Time.time / CutEvery); if (n == p.stroke || p.staff == null) return 1;
                bool first = p.stroke < 0; p.stroke = n; if (!first && n % 9 != 8) { p.body.figure.Once(Cuts[n % 4], 0.12f, 0.7f); if (i == 2) Cut++; } return 1; // all at once, and a breath after eight
            }
            bool robber = i == 1 || i == 3; if (scene.met <= 0f && Beings.Flat(you, scene.middle) < Startled) scene.met = Time.time; float since = scene.met > 0f ? Time.time - scene.met : -1f;
            if (i >= 2 && i < 4 && p.stage == 0) { p.stage = 1; Arm(p); }
            if (since > Runs)
            {
                none_.Add(scene.key); if (robber) { Send(p, you, i == 1 ? 20f : -20f, true); return 1; }
                if (i == 4) { Turn(p, Beings.Yaw(you - t.position)); p.body.Do(since > 9f ? "Wait" : "Stand", 0.5f); return 1; } Turn(p, since < 9f ? Beings.Yaw(scene.middle + scene.right * 6f - t.position) : Beings.Yaw(you - t.position)); p.body.Do(since < 9f ? "SwordReady" : "Stand", 0.5f); return 1;
            }
            if (i == 4) { Turn(p, p.yaw); p.body.Do("Crouch", 0.4f); return 1; } if (i >= 2) { Turn(p, since > 0f && robber ? Beings.Yaw(you - t.position) : p.yaw); p.body.Do("SwordReady", 0.3f); return 1; } return -1;
        }

        static readonly Action<HandMesh> Wagon = h => { School.CartWagon(h); h.Lump(new Vector3(-0.25f, 0.9f, -0.5f), new Vector3(0.62f, 0.5f, 0.7f), I("#8b7350"), 3); h.Lump(new Vector3(0.28f, 0.86f, 0.3f), new Vector3(0.58f, 0.44f, 0.66f), I("#a08a60"), 5); h.Lump(new Vector3(1.15f, 0.17f, -0.5f), new Vector3(0.56f, 0.36f, 0.5f), I("#8b7350"), 7); };
    }
}
