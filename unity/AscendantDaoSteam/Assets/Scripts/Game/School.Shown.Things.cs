// What is shown at which place (School.Shown.cs), and the shapes of it. All of them are plain ones, made here.
using System;
using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.InputSystem;

namespace AscendantDao.Game
{
    public sealed partial class School
    {
        static readonly Color Warm = new Color(1f, 0.72f, 0.4f), Pale = new Color(0.55f, 1f, 0.78f);

        static readonly Dictionary<string, Show[]> Shown = new Dictionary<string, Show[]>
        {
            // ---- Ghostlight Fens
            { "ghostlightFens:marketOfTheSnuffedLamp", new[] {
                new Show { by = "hook", name = "hook post", mesh = HookPost, right = 0.9f },
                new Show { by = "hook", name = "lamp", right = 0.9f, from = 20f, until = 5f, seen = 80f, moves = OwnLamp } } },
            { "ghostlightFens:grandfatherPeatsFarm", new[] {
                Cut("cut1", 1, "peatCut", "did:cut1"), Cut("cut2", 2, "peatCut", "did:cut2"), Cut("cut3", 3, "peatCut", "did:cut3"),
                Turves("stack1", "did:stack1"), Turves("stack2", "did:stack2"), Turves("stack3", "did:stack3") } },
            { "ghostlightFens:townLampwick", new[] { new Show { name = "thirty-first pole", e = -2128.06f, n = -5110.39f, face = 122f, seen = 90f, any = If("twoCans"), mesh = TwoCans, glow = Warm * 1.5f } } },
            { "ghostlightFens:unlitQuarter", new[] { new Show { by = "hook", name = "wall by ear", seen = 120f, moves = ByEar, gone = Quiet } } },

            // ---- Blackwind Marsh
            { "blackwindMarsh:whereTheWindIsBlack", new[] {
                Kite(0, "#a83a2c"), Kite(1, "#3b5f8c"), Kite(2, "#a88d5a"),
                new Show { by = "top", name = "gust", from = 17f, until = 20f, seen = 70f, moves = Gust, gone = GustGone } } },
            { "blackwindMarsh:otherLampwick", new[] { new Show { name = "town in the water", e = -2599.6f, n = -4487.9f, face = 306f /* the way the bench looks, over open water */, on = On.Water, up = 0.03f, from = 20f, until = 4f, seen = 70f, mesh = OtherTown, glow = Warm * 1.5f, moves = OnlyFromTheShore } } },

            // ---- Kunlun
            { "kunlun:brineSpring", new[] { Welling(0, "plank"), Welling(1, "lift"), Welling(2, "set") } },
            { "kunlun:townUnderfall", new[] { new Show { by = "spray", name = "signs", seen = 45f, moves = Signs } } },

            // ---- The Fallen Battlefield. By night there is nothing on any of the hooks.
            { "fallenBattlefield:washingStone", new[] {
                new Show { by = "hooks", name = "hooks", face = 0f, mesh = Hooks }, Shirt(-1.9f, "#d9d2c0", 5f), Shirt(-1.05f, "#8d9aa0", 7f), Shirt(0.2f, "#c9b48a", 16f), Shirt(1.05f, "#a7664f", 6f), Shirt(1.9f, "#dedbd0", 8f) } },

            // ---- Frostpeak: each is redder than the one before, and at nine the sun is over the edge
            { "frostpeak:redSnow", new[] { Stain("pink", "#e6b4b8", "#efd3d3", 1), Stain("rose", "#d28894", "#e6b9bd", 2), Stain("wine", "#a24a5e", "#cf8d98", 3), Stain("deepest", "#742236", "#ae5a69", 4) } },

            // ---- The Azure Foothills: whose prints lie in the strip goes by the day
            { "azureFoothills:townHunter", new[] { Prints(0, Hoofs), Prints(1, Paws), Prints(2, Hare), Prints(3, Boots) } },

            // ---- Soul Valley
            { "soulValley:lanternVixenWood", new[] { new Show { by = "nearest", name = "false lights", from = 19f, until = 5f, seen = 110f, moves = FalseLights } } },
            { "soulValley:spadeCamp", new[] { Trench(1, "trench1+not:trench2+not:pitTurfed"), Trench(2, "trench2+not:trench3+not:pitTurfed"), Trench(3, "trench3+not:pitTurfed") } },
            { "soulValley:wickhouse", new[] { new Show { by = "shed", name = "burnt beams", right = 2.6f, ahead = -1.4f, mesh = Burnt } } },

            // ---- The Venom Jungle
            { "venomJungle:hundredDrips", new[] { new Show { by = "drop1", name = "puddle", ahead = 1.3f, up = 0.02f, seen = 45f, mesh = Puddle, moves = Drips } } },
            { "venomJungle:glowingRain", new[] { Trunk("log", 7.5f), Trunk("longLog", 11f), Trunk("splitTrunk", 6f), Caps("log"), Caps("longLog"), Caps("splitTrunk"), Caps("firstCap"), Caps("mossBridge"), Caps("ridgeEnd") } },

            // ---- The Ember Wastes: six vents, one after another
            { "emberWastes:emberVents", new[] { Vent(0, 5088.49f, -181.46f), Vent(1, 5078.09f, -209.98f), Vent(2, 5069.74f, -190.23f), Vent(3, 5099.55f, -190.68f), Vent(4, 5070.16f, -214.24f), Vent(5, 5079.23f, -183.71f) } },

            // ---- The Mirage Sands
            { "mirageSands:duneThatRuns", new[] { new Show { by = "dune", name = "running sand", seen = 45f, moves = Slides } } },
            { "mirageSands:townGreenEdge", new[] { new Show { name = "green bed", e = 6173.91f, n = -4005.74f, any = If("twelfthPeg", "furrowOut"), laid = GreenBed } } },
            { "mirageSands:townNinewells", new[] { new Show { name = "sheet", e = 6555.83f, n = -3864.64f, face = 33f, from = 18f, until = 23f, only = () => TownNews.Day >= 0 && TownNews.Day % 6 == 1, mesh = Sheet, glow = Warm * 0.55f, moves = ShadowPlay } } },

            // ---- The Thousand Isles
            { "thousandIsles:ninePosts", new[] { new Show { by = "marks", name = "leaning wind", seen = 80f, moves = Leans } } },
            { "thousandIsles:tenThousandWings", new[] { new Show { by = "ledge", name = "wings", seen = 150f, moves = Wings, gone = WingsGone } } },

            // ---- The Southern Wilds: six drops that beat, and a breath
            { "southernWilds:drumHoles", new[] { new Show { by = "hands", name = "beat", under = true, moves = Beat } } },

            // ---- Willowmere and Red Dust
            { "willowmere:twoLanternCrossing", new[] { new Show { name = "spliced rope", e = -2671.64f, n = 210.85f, face = 45f, seen = 70f, any = If("newRope"), mesh = Spliced } } },
            { "redDust:twinRopes", new[] {
                new Show { by = "rock", name = "rock in midstream", face = 45f, on = On.Water, seen = 160f, mesh = Midstream },
                new Show { by = "rock", name = "leather on the rock", face = 45f, on = On.Water, seen = 80f, any = If("ropeLeather"), mesh = Leather } } },
            { "willowmere:shrineOfTheWhisker", new[] { new Show { name = "whisker gleam", e = -4087.39f, n = -3.74f, face = 51.3f, up = 1.3f, seen = 40f, any = If("did:still"), moves = Gleam } } },
            { "redDust:compassThatWillNotSettle", new[] { new Show { by = "inlay", name = "needle peg", mesh = h => h.Rod(Vector3.zero, new Vector3(0f, 0.34f, 0f), 0.05f, 0.03f, HandMesh.Ink("#7c6a3a"), HandMesh.Ink("#a08a4c")), moves = Needle } } },
            { "redDust:mapMendersRoof", new[] { new Show { name = "roof of the lands", e = 440f, n = -1814.2f, laid = LandsOnRoof, seen = 130f } } },
        };

        // ------------------------------------------------------------ laid over the ground

        /// <summary>How high the ground is there, over or under `at`.</summary>
        static float Ground(Vector3 at, float x, float z) { Vector3 on; return Level(at + new Vector3(x, 0f, z), 0f, out on) ? Mathf.Clamp(on.y - at.y, -1.2f, 1.2f) : 0f; }

        static Show Stain(string mark, string mid, string rim, int seed)
        {
            return new Show { by = mark, name = "red snow", from = 5f, until = 9f, laid = (at, yaw) => HandMesh.Asset("red snow", h =>
            {
                const int Round = 18, Rings = 5; const float Wide = 5.2f; var rnd = new System.Random(seed); Color a = HandMesh.Ink(mid), b = HandMesh.Ink(rim); var was = new Vector3[Round];
                for (int j = 0; j <= Rings; j++)
                {
                    var now = new Vector3[Round]; for (int i = 0; i < Round; i++)
                    {
                        float s = i * Mathf.PI * 2f / Round, r = Wide * j / Rings * (j == Rings ? 0.7f + 0.55f * (float)rnd.NextDouble() : 0.92f + 0.12f * (float)rnd.NextDouble()), x = Mathf.Cos(s) * r, z = Mathf.Sin(s) * r; now[i] = new Vector3(x, Ground(at, x, z) + 0.05f, z);
                    }
                    if (j > 0) for (int i = 0; i < Round; i++) { int k = (i + 1) % Round; h.Quad(was[i], now[i], now[k], was[k], Color.Lerp(a, b, (j - 1f) / (Rings - 1f))); } was = now;
                }
                for (int i = 0; i < 46; i++) // what the wind has carried off its edge
                {
                    float s = (float)rnd.NextDouble() * Mathf.PI * 2f, r = Wide * (0.95f + 0.6f * (float)rnd.NextDouble()), q = 0.05f + 0.13f * (float)rnd.NextDouble(), x = Mathf.Cos(s) * r, z = Mathf.Sin(s) * r; var c = new Vector3(x, Ground(at, x, z) + 0.05f, z);
                    h.Quad(c + new Vector3(-q, 0f, 0f), c + new Vector3(0f, 0f, q), c + new Vector3(q * 1.3f, 0f, 0f), c + new Vector3(0f, 0f, -q), b);
                }
            }) };
        }

        /// <summary>A cut in the ground, darker the deeper it is, with what came out of it along its sides. The ground itself stays whole: it is painted on, and the clods hide its edge.</summary>
        static Action<HandMesh> Pit(Vector3 at, float yaw, float wide, float length, int deep, string side, string floor, string clod)
        {
            return h =>
            {
                Color a = HandMesh.Ink(side), b = HandMesh.Ink(floor), c = HandMesh.Ink(clod); var turn = Quaternion.Euler(0f, yaw, 0f); var rnd = new System.Random(deep * 7 + 1);
                Func<float, float, float, Vector3> on = (x, z, up) => { var q = turn * new Vector3(x, 0f, z); q.y = Ground(at, q.x, q.z) + up; return q; };
                for (int k = 0; k <= deep; k++) // step by step into the dark
                {
                    float w = wide * 0.5f * (1f - 0.24f * k), l = length * 0.5f * (1f - 0.12f * k), up = 0.03f + 0.012f * k; var col = Color.Lerp(a, b, k / (float)deep);
                    for (int i = 0; i < 4; i++) { float z0 = Mathf.Lerp(-l, l, i / 4f), z1 = Mathf.Lerp(-l, l, (i + 1) / 4f); h.Quad(on(-w, z0, up), on(-w, z1, up), on(w, z1, up), on(w, z0, up), col); }
                }
                for (int i = 0; i < 18 + 6 * deep; i++)
                {
                    float s = i % 2 == 0 ? -1f : 1f, z = ((float)rnd.NextDouble() - 0.5f) * length * 1.05f, x = s * (wide * 0.5f + 0.02f + 0.22f * (float)rnd.NextDouble()), q = 0.12f + 0.1f * deep * (float)rnd.NextDouble(); h.Lump(on(x, z, q * 0.22f), new Vector3(q * 1.5f, q, q * 1.3f), c, i + deep * 50);
                }
            };
        }
        static Show Cut(string mark, int deep, params string[] any) { return new Show { by = mark, name = "peat cut", right = 1.5f, any = If(any), laid = (at, yaw) => HandMesh.Asset("peat cut", Pit(at, yaw, 1.1f, 3.2f, deep, "#4a3626", "#17110c", "#3a2a1d")) }; }
        static Show Trench(int deep, string when) { return new Show { by = "pit", name = "trench", ahead = 2.2f, any = If(when), laid = (at, yaw) => HandMesh.Asset("trench", Pit(at, yaw, 1f + 0.2f * deep, 2.6f + 0.5f * deep, deep, "#8a6a48", "#2c2018", "#77593b")) }; }
        /// <summary>Turves set up so that the wind can get in.</summary>
        static Show Turves(string mark, string did)
        {
            return new Show { by = mark, name = "turves", right = 1.3f, any = If("peatCut", did), mesh = h =>
            {
                Color a = HandMesh.Ink("#3b2b1e"), b = HandMesh.Ink("#4b3827"); for (int row = 0; row < 3; row++) for (int i = 0; i < 4 - row; i++) for (int s = -1; s <= 1; s += 2)
                    h.Box(new Vector3(s * (0.16f - 0.02f * row), 0.13f + 0.21f * row, (i - (3 - row) * 0.5f) * 0.3f), new Vector3(0.12f, 0.22f, 0.24f), (i + row) % 2 == 0 ? a : b, Quaternion.Euler(0f, 6f * i - 8f, -s * 16f));
            } };
        }

        static Mesh GreenBed(Vector3 at, float yaw)
        {
            return HandMesh.Asset("green bed", h =>
            {
                Color earth = HandMesh.Ink("#5a4431"), low = HandMesh.Ink("#4f7a35"), tip = HandMesh.Ink("#8fb552"); for (int r = 0; r < 5; r++) for (int i = 0; i < 12; i++)
                {
                    float x = (r - 2) * 0.62f, z = (i - 5.5f) * 0.42f; var foot = new Vector3(x, Ground(at, x, z), z); h.Lump(foot + Vector3.up * 0.02f, new Vector3(0.4f, 0.14f, 0.5f), earth, r * 20 + i);
                    for (int k = 0; k < 4; k++) h.Leaf(foot + Vector3.up * 0.06f, Vector3.up, Quaternion.Euler(0f, k * 90f + i * 37f + r * 11f, 0f) * Vector3.forward, 0.24f + 0.05f * ((i + r) % 3), 0.07f, low, tip, 3);
                }
            });
        }

        // The tiles of the map mender's roof have the colours of the lands, sixteen of them, four by four, north to the north.
        static readonly string[] LandInks = { "#dfe6ea", "#a9b8c4", "#7f9a8a", "#8fae6b", "#b9a06a", "#a9603c", "#c98f4e", "#d9bd7a", "#5f7f5a", "#4f6b57", "#6b6f86", "#8a5a4a", "#3f6f5f", "#5b8f9a", "#3f6a8a", "#87674b" };
        static bool Even(Vector3 at, float x, float z, float y) { RaycastHit on; return Physics.Raycast(at + new Vector3(x, 22f, z), Vector3.down, out on, 21f, Solid, QueryTriggerInteraction.Ignore) && Mathf.Abs(on.point.y - y) < 0.05f; }
        static Mesh LandsOnRoof(Vector3 at, float yaw)
        {
            const float Tile = 0.62f, Half = 7.5f, Rim = 0.52f, Tamped = 0.33f; /* a dust house is solid up to its walls; the earth of its roof lies 0.3 m over that */ int laid = 0; var mesh = HandMesh.Asset("roof of the lands", h =>
            {
                for (float x = -Half; x <= Half; x += Tile) for (float z = -Half; z <= Half; z += Tile)
                {
                    RaycastHit on; if (!Physics.Raycast(at + new Vector3(x, 22f, z), Vector3.down, out on, 21f, Solid, QueryTriggerInteraction.Ignore) || on.collider is TerrainCollider || on.point.y < at.y + 2.4f || on.normal.y < 0.35f) continue;
                    bool flat = on.normal.y > 0.985f; if (flat && !(Even(at, x - Rim, z, on.point.y) && Even(at, x + Rim, z, on.point.y) && Even(at, x, z - Rim, on.point.y) && Even(at, x, z + Rim, on.point.y))) continue; // inside the low wall only
                    float wide = flat ? 3.9f : Half, deep = flat ? 2.4f : Half; int col = Mathf.Clamp((int)((wide - x) / (2f * wide) * 4f), 0, 3), row = Mathf.Clamp((int)((z + deep) / (2f * deep) * 4f), 0, 3); // east is Unity's -x, north its -z
                    var ink = HandMesh.Ink(LandInks[row * 4 + col]) * (0.9f + 0.2f * Mathf.Repeat(laid * 0.618034f, 1f)); ink.a = 0f; var mid = on.point - at + on.normal * (flat ? Tamped : 0.05f); Vector3 across = Vector3.Cross(on.normal, Vector3.forward).normalized * Tile * 0.46f, down = Vector3.Cross(on.normal, across).normalized * Tile * 0.46f;
                    h.Quad(mid - across - down, mid + across - down, mid + across + down, mid - across + down, ink); laid++;
                }
            });
            if (laid >= 30) return mesh; Destroy(mesh); return null; // the house is not in yet
        }

        // ------------------------------------------------------------ prints

        static Show Prints(int day, Action<HandMesh> how) { return new Show { name = "prints " + day, e = -785.57f, n = 634.39f, face = 14f, up = 0.052f, seen = 40f, any = If("trackStrip"), only = () => TownNews.Day >= 0 && TownNews.Day % 4 == day, mesh = how }; }
        static readonly Color Dent = new Color(0.42f, 0.35f, 0.22f, 0f), Edge = new Color(0.7f, 0.62f, 0.42f, 0f);
        /// <summary>One hollow: dark within, with a lighter lip where the sand was pushed up. `long_` runs the way it went.</summary>
        static void Hollow(HandMesh h, float x, float z, float long_, float wide, float turn)
        {
            for (int k = 0; k < 2; k++)
            {
                float a = (k == 0 ? 1.25f : 1f) * long_ * 0.5f, b = (k == 0 ? 1.35f : 1f) * wide * 0.5f; const int Round = 9; var q = Quaternion.Euler(0f, turn, 0f); var mid = new Vector3(x, 0.002f + 0.004f * k, z);
                for (int i = 0; i < Round; i++) { float s = i * Mathf.PI * 2f / Round, t = (i + 1) * Mathf.PI * 2f / Round; h.Tri(mid, mid + q * new Vector3(Mathf.Cos(s) * a, 0f, Mathf.Sin(s) * b), mid + q * new Vector3(Mathf.Cos(t) * a, 0f, Mathf.Sin(t) * b), k == 0 ? Edge : Dent); }
            }
        }
        static void Hoofs(HandMesh h) { for (int i = 0; i < 9; i++) { float x = -2.5f + i * 0.6f, z = (i % 2 == 0 ? 0.13f : -0.13f) + 0.08f * Mathf.Sin(i * 1.9f); Hollow(h, x, z + 0.022f, 0.085f, 0.032f, 5f); Hollow(h, x, z - 0.022f, 0.085f, 0.032f, -5f); } }
        static void Paws(HandMesh h)
        {
            for (int i = 0; i < 10; i++) { float x = -2.6f + i * 0.56f; Hollow(h, x, 0f, 0.07f, 0.085f, 0f); for (int t = 0; t < 4; t++) Hollow(h, x + 0.065f - 0.012f * Mathf.Abs(t - 1.5f), (t - 1.5f) * 0.034f, 0.034f, 0.024f, 0f); }
        }
        static void Hare(HandMesh h) { for (int i = 0; i < 5; i++) { float x = -2.4f + i * 1.12f; Hollow(h, x, 0.02f, 0.05f, 0.035f, 0f); Hollow(h, x + 0.14f, -0.02f, 0.05f, 0.035f, 0f); Hollow(h, x + 0.36f, 0.09f, 0.14f, 0.045f, 4f); Hollow(h, x + 0.36f, -0.09f, 0.14f, 0.045f, -4f); } }
        static void Boots(HandMesh h) { for (int i = 0; i < 7; i++) { float x = -2.4f + i * 0.78f, z = i % 2 == 0 ? 0.12f : -0.12f; Hollow(h, x + 0.05f, z, 0.17f, 0.095f, i % 2 == 0 ? -6f : 6f); Hollow(h, x - 0.1f, z, 0.08f, 0.07f, 0f); if (i % 2 == 0) Hollow(h, x + 0.3f, 0.38f, 0.035f, 0.035f, 0f); } } // and a stick

        // ------------------------------------------------------------ pieces that only stand there

        static void HookPost(HandMesh h) { Color wood = HandMesh.Ink("#4b3a2c"), iron = HandMesh.Ink("#2c2c2e"); h.Rod(new Vector3(0f, -0.4f, 0f), new Vector3(0f, 2.15f, 0f), 0.07f, 0.055f, wood, wood).Rod(new Vector3(0f, 2.02f, 0f), new Vector3(-0.42f, 2.06f, 0f), 0.018f, 0.014f, iron, iron).Rod(new Vector3(-0.42f, 2.06f, 0f), new Vector3(-0.42f, 1.96f, 0f), 0.012f, 0.012f, iron, iron); }

        /// <summary>The ferry's new rope between two posts: one piece is lighter than the rest, with a splice in it as long as an arm.</summary>
        static void Spliced(HandMesh h)
        {
            Color wood = HandMesh.Ink("#5a4433"), old = HandMesh.Ink("#7a6447"), fresh = HandMesh.Ink("#cdb27a"), knot = HandMesh.Ink("#b3945a"); const int Parts = 12;
            for (int s = -1; s <= 1; s += 2) h.Rod(new Vector3(s * 2f, -0.4f, 0f), new Vector3(s * 2f, 1.12f, 0f), 0.09f, 0.075f, wood).Rod(new Vector3(s * 2f, 0.86f, 0f), new Vector3(s * 2f, 1.02f, 0f), 0.14f, 0.14f, old);
            System.Func<int, Vector3> on = i => { float x = i / (float)Parts * 2f - 1f; return new Vector3(x * 2f, 0.94f - 0.2f * (1f - x * x), 0f); };
            for (int i = 0; i < Parts; i++) h.Rod(on(i), on(i + 1), 0.045f, 0.045f, i > 2 && i < 9 ? fresh : old);
            for (int i = 0; i < 6; i++) { var a = Vector3.Lerp(on(5), on(7), i / 6f); h.Lump(a, new Vector3(0.15f, 0.125f, 0.125f), i % 2 == 0 ? knot : fresh, i + 3); }
        }

        /// <summary>The rock that both ropes of the ferries rub on, with the groove they have cut. It looks out of the water by half a metre.</summary>
        static void Midstream(HandMesh h) { Color a = HandMesh.Ink("#8d7c68"), b = HandMesh.Ink("#75654f"); h.Lump(new Vector3(0f, -0.55f, 0f), new Vector3(2.6f, 2.1f, 2.1f), a, 11).Lump(new Vector3(-1.2f, -0.6f, 0.4f), new Vector3(1.4f, 1.5f, 1.3f), b, 4).Box(new Vector3(0f, 0.42f, 0f), new Vector3(1.5f, 0.3f, 0.95f), a, Quaternion.identity, 0.86f, 0.8f).Box(new Vector3(0f, 0.575f, 0f), new Vector3(1.28f, 0.012f, 0.14f), HandMesh.Ink("#4c4034")); }
        /// <summary>A strip of leather over the groove, held down with nails: half of the heads are blue, and half of them brown.</summary>
        static void Leather(HandMesh h)
        {
            h.Box(new Vector3(0f, 0.595f, 0f), new Vector3(1.24f, 0.035f, 0.46f), HandMesh.Ink("#7b4526"));
            for (int i = 0; i < 6; i++) for (int s = -1; s <= 1; s += 2) h.Lump(new Vector3(-0.5f + 0.2f * i, 0.62f, s * 0.18f), new Vector3(0.075f, 0.05f, 0.075f), HandMesh.Ink(s < 0 ? "#3f6fa8" : "#3d2616"), i + 7);
        }

        /// <summary>The pole that nobody had counted, with a can on each side.</summary>
        static void TwoCans(HandMesh h)
        {
            Color wood = HandMesh.Ink("#4b3a2c"), iron = HandMesh.Ink("#2c2c2e"), lit = HandMesh.Ink("#f0bd6a", 1f); h.Rod(new Vector3(0f, -0.4f, 0f), new Vector3(0f, 2.7f, 0f), 0.08f, 0.06f, wood).Rod(new Vector3(-0.5f, 2.45f, 0f), new Vector3(0.5f, 2.45f, 0f), 0.025f, 0.025f, iron);
            for (int s = -1; s <= 1; s += 2) h.Rod(new Vector3(s * 0.45f, 2.45f, 0f), new Vector3(s * 0.45f, 2.24f, 0f), 0.01f, 0.01f, iron).Rod(new Vector3(s * 0.45f, 2.2f, 0f), new Vector3(s * 0.45f, 2.25f, 0f), 0.13f, 0.05f, iron).Rod(new Vector3(s * 0.45f, 1.96f, 0f), new Vector3(s * 0.45f, 2.2f, 0f), 0.1f, 0.1f, lit, lit, 9).Rod(new Vector3(s * 0.45f, 1.92f, 0f), new Vector3(s * 0.45f, 1.96f, 0f), 0.12f, 0.12f, iron);
        }

        static void Burnt(HandMesh h)
        {
            Color coal = HandMesh.Ink("#1d1a19"), grey = HandMesh.Ink("#57524e"), ash = HandMesh.Ink("#7a756f"); h.Mound(Vector3.zero, 1.15f, 0.1f, ash, 14, 3);
            h.Rod(new Vector3(-1f, 0.06f, -0.5f), new Vector3(0.7f, 0.34f, 0.35f), 0.08f, 0.05f, coal, grey).Rod(new Vector3(0.9f, 0.05f, -0.6f), new Vector3(-0.5f, 0.42f, 0.4f), 0.075f, 0.035f, coal, grey).Rod(new Vector3(-0.2f, 0.05f, -0.9f), new Vector3(0.15f, 0.12f, 0.95f), 0.07f, 0.06f, coal, coal).Box(new Vector3(0.45f, 0.1f, 0.6f), new Vector3(0.5f, 0.04f, 0.18f), coal, Quaternion.Euler(8f, 35f, 0f));
        }

        static void Hooks(HandMesh h)
        {
            Color wood = HandMesh.Ink("#6d563f"), iron = HandMesh.Ink("#3a3836"); for (int s = -1; s <= 1; s += 2) h.Rod(new Vector3(s * 2.55f, -0.4f, 0f), new Vector3(s * 2.55f, 1.98f, 0f), 0.06f, 0.05f, wood, wood);
            h.Rod(new Vector3(-2.75f, 1.9f, 0f), new Vector3(2.75f, 1.9f, 0f), 0.04f, 0.04f, wood, wood); for (int i = 0; i < 12; i++) h.Rod(new Vector3(-2.33f + i * 0.424f, 1.88f, 0.03f), new Vector3(-2.33f + i * 0.424f, 1.79f, 0.05f), 0.01f, 0.008f, iron, iron, 5);
        }
        /// <summary>One shirt on its hook. There is no wind in the red south, and they move all the same, one of them more than the rest.</summary>
        static Show Shirt(float right, string ink, float by)
        {
            return new Show { by = "hooks", name = "shirt " + ink, face = 0f, right = right, up = 1.8f, from = 5f, until = 20f, seen = 60f, mesh = h =>
            {
                Color a = HandMesh.Ink(ink), b = a * 0.86f; b.a = 0f; h.Box(new Vector3(0f, -0.4f, 0.05f), new Vector3(0.44f, 0.72f, 0.05f), a, Quaternion.identity, 0.8f, 1f); for (int s = -1; s <= 1; s += 2) h.Box(new Vector3(s * 0.3f, -0.32f, 0.05f), new Vector3(0.13f, 0.52f, 0.045f), b, Quaternion.Euler(0f, 0f, s * 13f));
            }, moves = (s, p, o, you, hour, dt) => { float t = Time.time * 0.9f + right * 1.7f; o.go.rotation = Quaternion.Euler(0f, o.yaw, 0f) * Quaternion.Euler(by * Mathf.Sin(t) * (0.55f + 0.45f * Mathf.Sin(t * 0.23f)), by * 0.6f * Mathf.Sin(t * 0.61f), 0f); } };
        }

        static Show Trunk(string mark, float length)
        {
            return new Show { by = mark, name = "fallen trunk " + length, right = 1.7f, seen = 140f, solid = new Vector3(0.95f, 0.95f, length), mesh = h =>
            {
                Color bark = HandMesh.Ink("#4a3b2e"), inner = HandMesh.Ink("#8a6d4c"), moss = HandMesh.Ink("#4f6b3a"); float l = length * 0.5f; h.Rod(new Vector3(0f, 0.42f, -l), new Vector3(0.12f, 0.36f, l), 0.56f, 0.4f, bark, inner, 11);
                for (int i = 0; i < (int)(length * 1.6f); i++) h.Lump(new Vector3(0.22f * Mathf.Sin(i * 2.3f), 0.84f - 0.02f * i / length, -l + 0.4f + i * 0.6f), new Vector3(0.62f, 0.16f, 0.66f), moss, i); for (int i = 0; i < 3; i++) { float z = -l * 0.5f + i * l * 0.55f; h.Rod(new Vector3(0f, 0.5f, z), new Vector3(i % 2 == 0 ? 0.9f : -0.85f, 0.95f, z + 0.35f), 0.1f, 0.05f, bark, inner, 6); }
            } };
        }
        /// <summary>Caps in the wood. By day they are pale; as it grows dark they shine, and in the rain more than otherwise.</summary>
        static Show Caps(string mark)
        {
            return new Show { by = mark, name = "caps", right = 0.95f, seen = 110f, mesh = h =>
            {
                Color stem = HandMesh.Ink("#cfd8c4", 0.25f), cap = HandMesh.Ink("#8fd0b4", 1f); for (int i = 0; i < 15; i++)
                {
                    float s = i * 2.39996f, r = 0.12f * Mathf.Sqrt(i) + 0.05f, tall = 0.1f + 0.16f * Mathf.Repeat(i * 0.618034f, 1f), wide = 0.06f + 0.4f * tall * 0.5f; var foot = new Vector3(Mathf.Cos(s) * r * 0.8f, 0f, Mathf.Sin(s) * r * 1.7f); h.Rod(foot, foot + Vector3.up * tall, 0.018f, 0.014f, stem, stem, 5);
                    h.Turned(foot + Vector3.up * tall, cap, 9, new Vector2(wide, -0.02f), new Vector2(wide * 0.75f, wide * 0.42f), new Vector2(0f, wide * 0.6f));
                }
            }, moves = (s, p, o, you, hour, dt) =>
            {
                var w = Weather.Here; bool rains = w != null && w.Now.falls == Weather.Falls.Rain && w.Falling > 0.05f; float want = DayClock.Evening(hour) * (rains ? 1.5f : 0.7f); o.a = Mathf.MoveTowards(o.a, want, 0.4f * dt); Shines(o.skin, new Color(0.35f, 1f, 0.72f) * (o.a * (0.85f + 0.15f * Mathf.Sin(Time.time * 0.8f + o.at.x))));
            } };
        }

        // ------------------------------------------------------------ the other Lampwick

        /// <summary>Lampwick as it lies in the water: the quay farthest off, its roofs toward whoever looks. Nine lights in the top row, seven in the middle, five along the quay, and a gap: the third from the bridge, which is to the right.</summary>
        static readonly bool sixBoards = Route.Flag("-sixboards");
        /// <summary>
        /// A row of roofs on a lit shore that is not there, upside down in the water: one dark line of houses, eaves to eaves, cut by the water into strips that slip to either side and grow
        /// thinner and further apart toward whoever looks. Nothing in it has a straight edge longer than a hand's breadth of the picture.
        /// </summary>
        static void OtherTown(HandMesh h)
        {
            if (sixBoards) { SixBoards(h); return; }
            Color wall = HandMesh.Ink("#17212b"), roof = HandMesh.Ink("#0f161e"), lit = HandMesh.Ink("#f0bd6a", 1f), dim = HandMesh.Ink("#c78d45", 0.55f); const float Far = 7f, Half = 15.5f; var rnd = new System.Random(3131); float[] mid = new float[9], half = new float[9], deep = new float[9];
            for (int i = 0; i < 9; i++) { mid[i] = -14f + 3.5f * i + ((float)rnd.NextDouble() - 0.5f) * 0.9f; half[i] = 1.7f + 0.6f * (float)rnd.NextDouble(); deep[i] = 5.2f + 1.5f * ((i * 4) % 5); }
            Func<float, float> tall = x => { float best = 1.1f; for (int i = 0; i < 9; i++) { float o = Mathf.Abs(x - mid[i]) / half[i]; if (o < 1f) best = Mathf.Max(best, deep[i]); else if (o < 1.35f) best = Mathf.Max(best, deep[i] * 0.8f); if (o < 1.35f) best = Mathf.Max(best, deep[i] + 2.1f * (1f - o / 1.35f)); } return best; };
            for (int row = 0; row < 46; row++)
            {
                float d = row * 0.28f, gone = d / 12.9f, thick = 0.27f * (1f - 0.55f * gone), slip = (0.1f + 0.35f * gone) * Mathf.Sin(row * 1.9f) + 0.12f * ((float)rnd.NextDouble() - 0.5f), from = float.NaN, last = 0f;
                for (float x = -Half; x <= Half + 0.01f; x += 0.25f)
                {
                    bool there = x < Half - 0.3f && tall(x) > d && !(gone > 0.35f && Mathf.Sin(x * 2.7f + row * 2.1f) > 1.35f - gone); if (there && float.IsNaN(from)) from = x; if (there) { last = x; continue; } if (float.IsNaN(from)) continue;
                    float a = from + slip + 0.1f * ((float)rnd.NextDouble() - 0.5f), b = last + 0.25f + slip + 0.1f * ((float)rnd.NextDouble() - 0.5f), z = Far - d, m = (a + b) * 0.5f; var ink = d > 5f ? roof : wall; // each strip runs out to a point at both ends
                    h.Quad(new Vector3(a + 0.12f, 0f, z), new Vector3(b - 0.12f, 0f, z), new Vector3(b - 0.12f, 0f, z - thick), new Vector3(a + 0.12f, 0f, z - thick), ink).Tri(new Vector3(a + 0.12f, 0f, z), new Vector3(a + 0.12f, 0f, z - thick), new Vector3(a - 0.16f, 0f, z - thick * 0.5f), ink).Tri(new Vector3(b - 0.12f, 0f, z - thick), new Vector3(b - 0.12f, 0f, z), new Vector3(b + 0.16f, 0f, z - thick * 0.5f), ink); from = float.NaN;
                }
            }
            for (int i = 0; i < 9; i++) { if (i == 3) continue; for (int n = 0; n < 1 + i % 2; n++) Streak(h, mid[i] + (n == 0 ? -0.45f : 0.65f), Far - 1.3f, 0.2f + 0.05f * (i % 3), lit, dim); if (deep[i] > 7f) Streak(h, mid[i] + 0.2f, Far - 4.2f, 0.17f, lit, dim); }
        }
        static void SixBoards(HandMesh h)
        {
            Color wall = HandMesh.Ink("#17212b"), roof = HandMesh.Ink("#0f161e"), lit = HandMesh.Ink("#f0bd6a", 1f), dim = HandMesh.Ink("#c78d45", 0.55f);
            for (int i = 0; i < 6; i++)
            {
                float x = 12.5f - 5f * i, w = 2.15f, deep = 9.5f + 1.7f * ((i * 3) % 4); h.Quad(new Vector3(x - w, 0f, 7f), new Vector3(x + w, 0f, 7f), new Vector3(x + w, 0f, 7f - deep), new Vector3(x - w, 0f, 7f - deep), wall); h.Tri(new Vector3(x - w * 1.25f, 0.004f, 7f - deep), new Vector3(x + w * 1.25f, 0.004f, 7f - deep), new Vector3(x, 0.004f, 7f - deep - 2.6f), roof);
                if (i != 2) Streak(h, x, 5.2f, 0.42f, lit, dim);
            }
            for (int i = 0; i < 7; i++) Streak(h, 12.9f - 4.3f * i, 1.7f, 0.3f, lit, dim); for (int i = 0; i < 9; i++) Streak(h, 13.2f - 3.3f * i, -1.6f, 0.24f, lit, dim);
        }
        /// <summary>One window, drawn out toward the shore and broken by the water.</summary>
        static void Streak(HandMesh h, float x, float z, float w, Color lit, Color dim)
        {
            for (int k = 0; k < 4; k++) { float q = w * (1f - 0.16f * k), z0 = z - 0.52f * k, s = 0.09f * Mathf.Sin(x * 3.1f + k * 2.4f); h.Quad(new Vector3(x - q + s, 0.01f, z0), new Vector3(x + q + s, 0.01f, z0), new Vector3(x + q * 0.9f + s, 0.01f, z0 - 0.34f), new Vector3(x - q * 0.9f + s, 0.01f, z0 - 0.34f), k == 0 ? lit : dim); }
        }
        static void OnlyFromTheShore(School s, Place p, Shaped o, Vector3 you, float hour, float dt)
        {
            foreach (var t in p.things) if (t.id == "shore") { o.a = Mathf.MoveTowards(o.a, Flat(t.at, you) < 20f ? 1f : 0f, 0.5f * dt); break; } if (o.skin.enabled != o.a > 0.02f) o.skin.enabled = o.a > 0.02f; if (!o.skin.enabled) return;
            float way = Mathf.Sin(Time.time * 0.7f); o.go.localScale = new Vector3(1f + 0.004f * way, 1f, Mathf.Max(0.05f, o.a) * (1f + 0.012f * Mathf.Sin(Time.time * 1.1f))); Shines(o.skin, Warm * (1.5f * o.a * (0.94f + 0.06f * Mathf.Sin(Time.time * 2.3f))));
        }

        // ------------------------------------------------------------ the black wind

        static Show Kite(int day, string ink)
        {
            return new Show { by = "hoist", name = "kite " + day, from = 17f, until = 20f, seen = 130f, only = () => TownNews.Day >= 0 && TownNews.Day % 3 == day, mesh = h =>
            {
                Color a = HandMesh.Ink(ink), b = a * 0.75f, stick = HandMesh.Ink("#8a6a42"); b.a = 0f; Vector3 up = new Vector3(0f, 0.75f, 0f), lo = new Vector3(0f, -1.05f, 0f), l = new Vector3(-0.7f, 0.2f, 0.06f), r = new Vector3(0.7f, 0.2f, 0.06f); h.Tri(up, l, lo, a).Tri(up, lo, r, b).Rod(up, lo, 0.012f, 0.012f, stick, stick, 4).Rod(l, r, 0.01f, 0.01f, stick, stick, 4);
                for (int i = 0; i < 7; i++) { float y = -1.2f - 0.34f * i, x = 0.16f * Mathf.Sin(i * 1.3f); h.Quad(new Vector3(x - 0.08f, y, 0f), new Vector3(x + 0.08f, y + 0.09f, 0f), new Vector3(x + 0.08f, y - 0.09f, 0f), new Vector3(x - 0.08f, y, 0f), i % 2 == 0 ? a : b); }
            }, moves = Flies };
        }
        static void Flies(School s, Place p, Shaped o, Vector3 you, float hour, float dt)
        {
            if (o.parts == null) o.parts = new[] { Part(o, "kite string", h => h.Rod(Vector3.zero, Vector3.up, 0.008f, 0.008f, HandMesh.Ink("#d8d0b8"), HandMesh.Ink("#d8d0b8"), 4), Color.clear) };
            float t = Time.time; var foot = o.at + Vector3.up; var at = foot + new Vector3(2.4f * Mathf.Sin(t * 0.37f) + 0.8f * Mathf.Sin(t * 1.3f), 17f + 1.6f * Mathf.Sin(t * 0.53f), -13f + Mathf.Sin(t * 0.41f)); // to the north, as the reeds are combed
            var line = foot - at; o.go.SetPositionAndRotation(at, Quaternion.Euler(-28f + 5f * Mathf.Sin(t * 1.1f), 0f, 12f * Mathf.Sin(t * 0.8f))); o.parts[0].SetPositionAndRotation(at, Quaternion.FromToRotation(Vector3.up, line)); o.parts[0].localScale = new Vector3(1f, line.magnitude, 1f);
        }

        const float GustEvery = 26f, GustLasts = 8f, GustReach = 46f;
        /// <summary>The wind that everybody else has not had today: it comes over the reeds out of the south, and one sees it come. They bow before it as before somebody walking (Breeze.cs).</summary>
        static void Gust(School s, Place p, Shaped o, Vector3 you, float hour, float dt)
        {
            if (o.parts == null)
            {
                o.parts = new Transform[4]; for (int i = 0; i < 3; i++) { var go = new GameObject("gust " + i); go.transform.SetParent(o.go, false); go.SetActive(false); o.parts[i] = go.transform; Breeze.Walks(go.transform, 5f); }
                o.parts[3] = Part(o, "black ash", h => { Color a = HandMesh.Ink("#1c1a1a"), b = HandMesh.Ink("#3a3533"); for (int i = 0; i < 130; i++) { float own = Mathf.Repeat(i * 0.618034f, 1f), two = Mathf.Repeat(i * 0.754878f, 1f), three = Mathf.Repeat(i * 0.569840f, 1f), q = 0.03f + 0.05f * three; h.Box(new Vector3((own - 0.5f) * 22f, 0.2f + 3.6f * two * two, (three - 0.5f) * 9f), new Vector3(q, q * 0.3f, q * 2.4f), i % 2 == 0 ? a : b, Quaternion.Euler(own * 70f, two * 50f, 0f)); } }, Color.clear); o.parts[3].gameObject.SetActive(false);
            }
            o.a = Mathf.Repeat(Time.time, GustEvery); bool on = o.a < GustLasts; int step = on ? 1 : 0; if (step != o.step) { o.step = step; for (int i = 0; i < 4; i++) o.parts[i].gameObject.SetActive(on); if (on) HandSound.Play(HandSound.Of.Blow, 0.5f, 0.45f); } if (!on) return;
            float z = Mathf.Lerp(GustReach, -GustReach, o.a / GustLasts); for (int i = 0; i < 3; i++) o.parts[i].position = OnLand(o, (i - 1) * 7f, z + 1.5f * Mathf.Abs(i - 1)); o.parts[3].position = OnLand(o, 0f, z); o.parts[3].localScale = Vector3.one * Mathf.Clamp01(Mathf.Min(o.a, GustLasts - o.a));
        }
        static Vector3 OnLand(Shaped o, float x, float z) { var q = o.at + new Vector3(x, 0f, z); if (Here.rig.streamer != null) q.y += Here.rig.streamer.CoarseHeight(q.x, q.z) - Here.rig.streamer.CoarseHeight(o.at.x, o.at.z); return q; }
        static void GustGone(Shaped o) { if (o.parts != null) for (int i = 0; i < 3; i++) if (o.parts[i] != null) Breeze.Leaves(o.parts[i]); }

        // ------------------------------------------------------------ one's own lamp, at the market of the snuffed lamp

        /// <summary>It burns in the hand on the way there; it hangs dark on the hook while one is there; and it is in the hand again on the way home, and does not burn in the colour that it had.</summary>
        static void OwnLamp(School s, Place p, Shaped o, Vector3 you, float hour, float dt)
        {
            bool asked = InHand == p.name + ".dark", hung = p.did.Contains("did:hook"); if (hung) o.a = 1f; int want = o.a > 0f ? (hung || asked) && Flat(o.at, you) < 26f || o.step == 2 && Flat(o.at, you) < 26f ? 2 : 3 : asked ? 1 : 0; if (asked && !hung && o.a > 0f) { o.a = 0f; want = 1; } // blown out too soon: from the beginning
            if (want != o.step)
            {
                if (o.parts == null) { o.parts = new[] { Part(o, "own lamp", Errand.Lantern, Color.clear), null, Figure.Find(s.walker.transform, "LeftHand") ?? s.walker.transform }; var l = new GameObject("Light").AddComponent<Light>(); l.transform.SetParent(o.parts[0], false); l.transform.localPosition = new Vector3(0f, 0.36f, 0f); l.type = LightType.Point; l.range = 7f; o.parts[1] = l.transform; }
                if (o.step == 1 && want == 2) HandSound.Play(HandSound.Of.Hiss, 0.35f, 1.4f); o.step = want; bool lit = want == 1 || want == 3; var ink = want == 3 ? Pale : Warm; Shines(o.parts[0].GetComponent<Renderer>(), lit ? ink * 1.4f : Color.clear); var light = o.parts[1].GetComponent<Light>(); light.enabled = lit; light.color = ink; light.intensity = 2.2f;
            }
            if (o.parts == null) return; bool free = Errand.Here == null || Errand.Here.Holding.Length == 0; bool seen = o.step == 2 || o.step != 0 && free && !s.walker.Drawn && !s.walker.Flying && s.walker.riding == null; if (o.parts[0].gameObject.activeSelf != seen) o.parts[0].gameObject.SetActive(seen); if (!seen) return;
            if (o.step == 2) o.parts[0].SetPositionAndRotation(o.at + Quaternion.Euler(0f, o.yaw, 0f) * new Vector3(-0.42f, 1.94f, 0f), Quaternion.Euler(0f, o.yaw, 180f)); else if (o.parts[2] != null) o.parts[0].SetPositionAndRotation(o.parts[2].position, Quaternion.Euler(0f, s.walker.transform.eulerAngles.y, 180f)); // the mesh rises from the grip: here it hangs
        }

        // ------------------------------------------------------------ the wall without a light

        /// <summary>Where the next hold is can be heard: a tap, louder and higher the nearer one is. And each hold that is found is felt in the pad.</summary>
        static void ByEar(School s, Place p, Shaped o, Vector3 you, float hour, float dt)
        {
            if (InHand != p.name + ".wall") { o.step = 0; return; } var e = Errand.Here; if (e.Did != o.step) { if (e.Did > o.step) Tremble(s, 0.35f, 0.22f); o.step = e.Did; }
            if (Time.time < o.a || e.Open.Count == 0) return; Mark m; if (!p.marks.TryGetValue(e.Open[0], out m)) { o.a = Time.time + 1f; return; } float near = 1f - Mathf.Clamp01(Flat(m.at, you) / 45f); o.a = Time.time + Mathf.Lerp(2.6f, 0.9f, near); HandSound.Play(HandSound.Of.Tap, 0.12f + 0.4f * near, 0.7f + 0.6f * near);
        }
        static void Quiet(Shaped o) { if (Gamepad.current != null) Gamepad.current.ResetHaptics(); }
        /// <summary>A short tremble of the pad. None with the calm setting, and none where there is no pad.</summary>
        static void Tremble(School s, float strong, float seconds) { if (Settings.CalmCamera || Gamepad.current == null || !s.isActiveAndEnabled) return; s.StartCoroutine(Trembles(Gamepad.current, strong, seconds)); }
        static IEnumerator Trembles(Gamepad pad, float strong, float seconds) { pad.SetMotorSpeeds(strong * 0.6f, strong); yield return new WaitForSecondsRealtime(seconds); pad.ResetHaptics(); }

        // ------------------------------------------------------------ hands that speak, and lights that do not wait

        /// <summary>At the foot of the falls nobody can hear anybody: they talk with their hands.</summary>
        static void Signs(School s, Place p, Shaped o, Vector3 you, float hour, float dt)
        {
            if (Time.time < o.a) return; o.a = Time.time + 2.6f; int n = p.people.Count; if (n == 0) return; o.step++; var one = p.people[o.step % n]; if (one.body == null || one.body.go == null || one.body.figure == null || one.body.figure.Busy || one.body.leaving || Flat(one.body.at, you) > 30f) return;
            string clip = (o.step / n) % 2 == 0 ? "Talk" : "Use"; if (one.body.figure.Has(clip)) one.body.figure.Once(clip, 0.3f);
        }

        /// <summary>One comes within four metres of a light that is none, and it is out. After a minute it is there again.</summary>
        static void FalseLights(School s, Place p, Shaped o, Vector3 you, float hour, float dt)
        {
            for (int i = 0; i < p.stirs.Count; i++) { var q = p.stirs[i]; if (q.piece == null || q.veiled || !q.id.StartsWith(Always + "false", StringComparison.Ordinal) || Flat(q.piece.transform.position, you) > 4f) continue; q.away = Time.time + 60f; q.next = 0f; HandSound.Play(HandSound.Of.Blow, 0.12f, 1.6f); }
        }

        // ------------------------------------------------------------ what falls, and what spits

        static void Puddle(HandMesh h) { h.Turned(Vector3.zero, HandMesh.Ink("#3f5a52"), 20, new Vector2(1.15f, 0f), new Vector2(0.95f, 0.006f)).Turned(Vector3.zero, HandMesh.Ink("#56766a"), 20, new Vector2(0.95f, 0.006f), new Vector2(0f, 0.008f)); }
        static void Ring(HandMesh h) { h.Turned(Vector3.zero, HandMesh.Ink("#a9c9bd"), 24, new Vector2(1f, 0f), new Vector2(0.94f, 0.012f), new Vector2(0.86f, 0f)); }
        static void Bead(HandMesh h) { h.Lump(Vector3.zero, new Vector3(0.05f, 0.11f, 0.05f), HandMesh.Ink("#bfe0d2", 0.3f), 3); }
        const float DripEvery = 3f, DripFalls = 0.7f, RingLasts = 1.7f;
        /// <summary>A drop, and the ring that opens where it fell: every three seconds, which is the time of the drill. It is the plain beat; while it is asked which of the day's drops is out of step (Folk.cs, a page that `shows`), six fall in a ring, and the one is to be seen.</summary>
        static void Drips(School s, Place p, Shaped o, Vector3 you, float hour, float dt)
        {
            if (Odd.Length > 0 && OddDay == TownNews.Day && !oneDrip) { Six(o, you); return; } var six = o.more as Transform[]; if (six != null) foreach (var q in six) if (q.gameObject.activeSelf) q.gameObject.SetActive(false);
            if (o.parts == null) o.parts = new[] { Part(o, "drip bead", Bead, Color.clear), Part(o, "drip ring", Ring, Color.clear) }; float t = Mathf.Repeat(Time.time, DripEvery); bool falls = t < DripFalls, open = !falls && t < DripFalls + RingLasts;
            if (o.parts[0].gameObject.activeSelf != falls) { o.parts[0].gameObject.SetActive(falls); if (!falls && Flat(o.at, you) < 14f) HandSound.Play(HandSound.Of.Plop, 0.22f, 1.3f); } if (o.parts[1].gameObject.activeSelf != open) o.parts[1].gameObject.SetActive(open);
            if (falls) { float k = t / DripFalls; o.parts[0].localPosition = new Vector3(0f, 3.4f * (1f - k * k), 0f); } else if (open) { float k = (t - DripFalls) / RingLasts, r = Mathf.Lerp(0.06f, 1.02f, 1f - (1f - k) * (1f - k)); o.parts[1].localPosition = new Vector3(0f, 0.012f, 0f); o.parts[1].localScale = new Vector3(r, 1f - k, r); }
        }

        static readonly bool oneDrip = Route.Flag("-onedrip"); static string Odd = ""; static int OddDay = -1;
        /// <summary>What is the matter with the day's odd drop, as the page that asks it says it in words: late, two, thick, slant or none. It is seen in the puddle until the day is over.</summary>
        internal static void Shows(string odd) { Odd = odd ?? ""; OddDay = TownNews.Day; }

        /// <summary>Six drops and their six rings, and one of them not like the others.</summary>
        static void Six(Shaped o, Vector3 you)
        {
            if (o.parts != null) foreach (var q in o.parts) if (q.gameObject.activeSelf) q.gameObject.SetActive(false);
            var p = o.more as Transform[]; if (p == null) { p = new Transform[14]; for (int i = 0; i < 7; i++) { p[i] = Part(o, "drip bead", Bead, Color.clear); p[7 + i] = Part(o, "drip ring", Ring, Color.clear); } foreach (var q in p) q.gameObject.SetActive(false); o.more = p; }
            const int One = 2; float every = DripEvery * 1.35f, now = Mathf.Repeat(Time.time, every);
            for (int i = 0; i < 7; i++)
            {
                bool odd = i == One, extra = i == 6; int at = extra ? One : i; float a = at * Mathf.PI / 3f + 0.3f, t = now - (odd && Odd == "late" ? 1.15f : extra ? 0.42f : 0f); bool any = extra ? Odd == "two" : !(odd && Odd == "none");
                bool falls = any && t >= 0f && t < DripFalls, open = any && t >= DripFalls && t < DripFalls + RingLasts; if (p[i].gameObject.activeSelf != falls) { p[i].gameObject.SetActive(falls); if (!falls && any && t >= DripFalls && (i == 0 || odd || extra) && Flat(o.at, you) < 14f) HandSound.Play(HandSound.Of.Plop, 0.2f, odd && Odd == "thick" ? 0.85f : 1.3f); } if (p[7 + i].gameObject.activeSelf != open) p[7 + i].gameObject.SetActive(open);
                var on = new Vector3(Mathf.Cos(a) * 0.66f, 0f, Mathf.Sin(a) * 0.66f); bool thick = odd && Odd == "thick", slant = odd && Odd == "slant";
                if (falls) { float k = t / DripFalls; p[i].localPosition = on + new Vector3(slant ? 0.9f * (1f - k) : 0f, 3.4f * (1f - k * k), 0f); p[i].localScale = Vector3.one * (thick ? 2.2f : 1f); }
                else if (open) { float k = (t - DripFalls) / RingLasts, r = Mathf.Lerp(0.03f, thick ? 0.46f : extra ? 0.16f : 0.3f, 1f - (1f - k) * (1f - k)); p[7 + i].localPosition = on + Vector3.up * (extra ? 0.016f : 0.012f); p[7 + i].localRotation = Quaternion.identity; p[7 + i].localScale = new Vector3(slant ? r * 1.5f : r, thick ? 3f * (1f - k) * (1f - k) + 0.3f : 1f - k, slant ? r * 0.7f : r); }
            }
        }

        const float BeatEvery = 7f;
        /// <summary>In the caves behind the drum holes: six times in seven a drop falls and the sand on the floor jumps with it; the seventh is only a breath.</summary>
        static void Beat(School s, Place p, Shaped o, Vector3 you, float hour, float dt)
        {
            if (o.parts == null)
            {
                o.parts = new[] { Part(o, "drip bead", Bead, Color.clear), Part(o, "drip ring", Ring, Color.clear), Part(o, "beaten sand", h => { Color a = HandMesh.Ink("#b9a272"), b = HandMesh.Ink("#94805a"); for (int r = 0; r < 4; r++) for (int i = 0; i < 6 + 6 * r; i++) { float w = i * Mathf.PI * 2f / (6 + 6 * r), q = 0.16f + 0.2f * r; h.Lump(new Vector3(Mathf.Cos(w) * q, 0f, Mathf.Sin(w) * q), new Vector3(0.09f, 0.05f, 0.07f), (r + i) % 2 == 0 ? a : b, r * 40 + i); } }, Color.clear) };
                o.parts[0].localPosition = o.parts[1].localPosition = new Vector3(0.95f, 0.02f, 0.3f); o.parts[2].localPosition = new Vector3(-0.8f, 0.02f, 0.3f);
            }
            float t = Mathf.Repeat(Time.time, BeatEvery); int n = (int)t; float k = t - n; bool beats = n < 6, falls = beats && k < 0.45f, open = beats && !falls; if (o.parts[0].gameObject.activeSelf != falls) o.parts[0].gameObject.SetActive(falls); if (o.parts[1].gameObject.activeSelf != open) { o.parts[1].gameObject.SetActive(open); if (open) HandSound.Play(HandSound.Of.Plop, 0.2f, n == 5 ? 0.6f : 0.9f); }
            if (falls) { float q = k / 0.45f; o.parts[0].localPosition = new Vector3(0.95f, 2.3f * (1f - q * q), 0.3f); } else if (open) { float q = (k - 0.45f) / 0.55f, r = Mathf.Lerp(0.05f, n == 5 ? 0.55f : 0.35f, q); o.parts[1].localScale = new Vector3(r, 1f - q, r); }
            float jump = open ? Mathf.Sin(Mathf.PI * Mathf.Clamp01((k - 0.45f) / 0.3f)) * (n == 5 ? 0.09f : 0.045f) : 0f, breath = beats ? 0f : Mathf.Sin(Mathf.PI * k); o.parts[2].localPosition = new Vector3(-0.8f, 0.02f + jump, 0.3f); o.parts[2].localScale = Vector3.one * (1f + 0.07f * breath);
        }

        const float VentEvery = 90f, VentLasts = 4.5f;
        static readonly bool paperVents = Route.Flag("-papervents"); // as it was: hard white lumps, drawn thin at the end
        /// <summary>The sparks in it: what is left of the shape when the cloud is smoke.</summary>
        static void VentSparks(HandMesh h) { Color fire = HandMesh.Ink("#ff8a3a", 1f); for (int i = 0; i < 26; i++) { float k = Mathf.Repeat(i * 0.618034f, 1f), a = i * 1.7f, r = 0.3f + 0.9f * k; h.Lump(new Vector3(Mathf.Cos(a) * r, 0.1f + 0.85f * k, Mathf.Sin(a) * r), new Vector3(0.09f, 0.012f, 0.09f), fire, i); } }
        static Show Vent(int nth, float e, float n)
        {
            return new Show { name = paperVents ? "vent" : "vent sparks", e = e, n = n, up = 1.1f, seen = 150f, glow = new Color(1f, 0.42f, 0.14f) * 1.6f, mesh = !paperVents ? VentSparks : (Action<HandMesh>)(h =>
            {
                Color white = HandMesh.Ink("#ece6de"), grey = HandMesh.Ink("#cfc6bc"), fire = HandMesh.Ink("#ff8a3a", 1f); // a metre high, and drawn out as it goes up
                for (int i = 0; i < 16; i++) { float k = i / 15f, a = i * 2.39996f, r = 0.16f + 0.5f * k * k; h.Lump(new Vector3(Mathf.Cos(a) * r * 0.6f, k, Mathf.Sin(a) * r * 0.6f), new Vector3(0.5f + 1.1f * k, 0.16f, 0.5f + 1.1f * k), i % 2 == 0 ? white : grey, i); }
                for (int i = 0; i < 26; i++) { float k = Mathf.Repeat(i * 0.618034f, 1f), a = i * 1.7f, r = 0.3f + 0.9f * k; h.Lump(new Vector3(Mathf.Cos(a) * r, 0.1f + 0.85f * k, Mathf.Sin(a) * r), new Vector3(0.09f, 0.012f, 0.09f), fire, i); }
            }), moves = (s, p, o, you, hour, dt) =>
            {
                float t = Mathf.Repeat(Time.time - nth * VentEvery / 6f, VentEvery); bool on = t < VentLasts, soon = t > VentEvery - 2f; int step = on ? 2 : soon ? 1 : 0; float near = 1f - Mathf.Clamp01(Flat(o.at, you) / 70f);
                if (step != o.step) { o.step = step; if (near > 0f && step == 1) HandSound.Play(HandSound.Of.Hiss, 0.5f * near, 0.7f); else if (near > 0f && step == 2) HandSound.Play(HandSound.Of.Blow, 0.9f * near, 0.5f); } if (o.skin.enabled != on) o.skin.enabled = on; if (!on) return;
                float k = t / VentLasts, up = 1f - (1f - k) * (1f - k), thin = 1f - Mathf.InverseLerp(0.55f, 1f, k);
                if (!paperVents)
                {
                    // The same height and the same time; it comes thick, spreads, and fades where it stands. The sparks are gone before it is.
                    Hearths.Column(o.at, Mathf.Clamp01(t / 0.35f) * (1f - Mathf.SmoothStep(0f, 1f, Mathf.InverseLerp(0.4f, 1f, k))), 0.34f, 1f + 14f * up, nth * 0.17f, t * 3f, 0.3f); thin = 1f; if (k > 0.6f) o.skin.enabled = false;
                } o.go.localScale = new Vector3((0.7f + 1.1f * k) * Mathf.Max(0.02f, thin), 1f + 11f * up, (0.7f + 1.1f * k) * Mathf.Max(0.02f, thin)); o.go.rotation = Quaternion.Euler(0f, 40f * t, 0f); Shines(o.skin, new Color(1f, 0.42f, 0.14f) * (1.8f * (1f - k)));
            } };
        }

        // ------------------------------------------------------------ what pushes. Both are off with the calm setting.

        /// <summary>Whether they can be pushed now: on their own feet, and nobody is showing them anything.</summary>
        bool Pushed { get { return !Settings.CalmCamera && !walker.Flying && !walker.Swimming && walker.riding == null && !rig.Holding && !keeper.Hud.MenuOpen; } }

        /// <summary>The dune runs down as fast as one runs up, half as quick again when it blows, and only while one is trying.</summary>
        static void Slides(School s, Place p, Shaped o, Vector3 you, float hour, float dt)
        {
            string id = InHand; bool dust = id == p.name + ".dust"; if (!dust && id != p.name + ".bell" || !s.Pushed) return; RaycastHit on; if (!Physics.Raycast(you + Vector3.up * 0.4f, Vector3.down, out on, 0.9f, Solid, QueryTriggerInteraction.Ignore) || !(on.collider is TerrainCollider)) return;
            var down = Vector3.ProjectOnPlane(Vector3.down, on.normal); if (down.magnitude < 0.12f) return; if (o.more == null) o.more = s.walker.GetComponent<CharacterController>(); float pace = (dust ? 1.35f : 0.9f) * Mathf.Clamp01(down.magnitude / 0.35f);
            ((CharacterController)o.more).Move((down.normalized * pace + Vector3.down * 1.5f) * dt); if (Time.time > o.a) { o.a = Time.time + 2.2f; HandSound.Play(HandSound.Of.Rustle, 0.16f, 0.6f); }
        }

        /// <summary>It leans on whoever is in the air between two posts, for four seconds in seven. One hears it a moment before.</summary>
        static void Leans(School s, Place p, Shaped o, Vector3 you, float hour, float dt)
        {
            if (InHand != p.name + ".blow") return; float t = Mathf.Repeat(Time.time, 7f); int step = t < 0.8f ? 1 : t < 4.8f ? 2 : 0; if (step != o.step) { o.step = step; if (step == 1) HandSound.Play(HandSound.Of.Blow, 0.55f, 0.6f); } if (step != 2 || !s.Pushed) return;
            if (Physics.Raycast(you + Vector3.up * 0.3f, Vector3.down, 0.75f, Solid, QueryTriggerInteraction.Ignore)) return; if (o.more == null) o.more = s.walker.GetComponent<CharacterController>(); // whoever stands is let stand
            var way = Quaternion.Euler(0f, 53f, 0f) * Vector3.forward; ((CharacterController)o.more).Move(way * (1.1f * dt)); // the way the rain is driven (Breeze.cs)
        }

        // ------------------------------------------------------------ the whisker, and the salt water that comes up somewhere else

        /// <summary>After the still night a pale gleam in the whisker comes along to where they stand, and trembles when they are close.</summary>
        static void Gleam(School s, Place p, Shaped o, Vector3 you, float hour, float dt)
        {
            if (o.parts == null) o.parts = new[] { Part(o, "whisker gleam", h => { Color c = HandMesh.Ink("#e6d9ae", 1f); h.Rod(new Vector3(-0.3f, 0f, 0f), Vector3.zero, 0.005f, 0.05f, c, c); h.Rod(Vector3.zero, new Vector3(0.3f, 0f, 0f), 0.05f, 0.005f, c, c); }, Color.clear) };
            float d = Flat(o.at, you), near = 1f - Mathf.InverseLerp(4f, 11f, d), want = near > 0f ? Mathf.Clamp(o.go.InverseTransformPoint(you).x, -3.9f, 3.9f) : 0f; o.a = Mathf.Lerp(o.a, want, 1f - Mathf.Exp(-0.9f * dt)); o.b = Mathf.Lerp(o.b, near, 1f - Mathf.Exp(-1.2f * dt));
            o.parts[0].localPosition = new Vector3(o.a, d < 3.5f && !Settings.CalmCamera ? 0.015f * Mathf.Sin(Time.time * 23f) : 0f, 0f); Shines(o.parts[0].GetComponent<Renderer>(), new Color(0.9f, 0.85f, 0.6f) * (0.1f + 0.9f * o.b));
        }

        /// <summary>A small pool with a rim of salt: on every third day it is this one.</summary>
        static Show Welling(int day, string mark) { return new Show { by = mark, name = "salt pool", right = 1.6f, up = 0.02f, seen = 60f, only = () => TownNews.Day >= 0 && TownNews.Day % 3 == day, mesh = h => h.Turned(Vector3.zero, HandMesh.Ink("#e4dfd2"), 20, new Vector2(1f, 0f), new Vector2(0.8f, 0.03f), new Vector2(0.72f, 0.008f)).Turned(Vector3.zero, HandMesh.Ink("#5d7d80"), 20, new Vector2(0.74f, 0.008f), new Vector2(0f, 0.012f)) }; }

        // ------------------------------------------------------------ the needle, and the play behind the sheet

        /// <summary>It goes round after nothing, stops, thinks better of it; and beside the stones it trembles.</summary>
        static void Needle(School s, Place p, Shaped o, Vector3 you, float hour, float dt)
        {
            if (o.parts == null) o.parts = new[] { Part(o, "needle", h => { Color a = HandMesh.Ink("#8f3b2c"), b = HandMesh.Ink("#c9c2ae"); h.Tri(new Vector3(-0.06f, 0f, 0f), new Vector3(0f, 0f, 0.62f), new Vector3(0.06f, 0f, 0f), a).Tri(new Vector3(-0.06f, 0f, 0f), new Vector3(0.06f, 0f, 0f), new Vector3(0f, 0f, -0.62f), b); }, Color.clear) };
            float t = Time.time, want = 150f * Mathf.Sin(t * 0.17f) + 60f * Mathf.Sin(t * 0.43f + 1f); Mark m; bool stone = p.marks.TryGetValue("hare", out m) && Flat(m.at, you) < 4f; if (stone) want = o.b + 7f * Mathf.Sin(t * 31f); else o.b = o.a; o.a = Mathf.LerpAngle(o.a, want, 1f - Mathf.Exp(-(stone ? 14f : 1.6f) * dt)); o.parts[0].localPosition = new Vector3(0f, 0.36f, 0f); o.parts[0].localRotation = Quaternion.Euler(0f, o.a, 0f);
        }

        static void Sheet(HandMesh h)
        {
            Color cloth = HandMesh.Ink("#e9dcb8", 1f), wood = HandMesh.Ink("#5c4430"); for (int s = -1; s <= 1; s += 2) h.Rod(new Vector3(s * 1.6f, -0.3f, 0f), new Vector3(s * 1.6f, 2.45f, 0f), 0.045f, 0.04f, wood, wood); h.Rod(new Vector3(-1.7f, 2.4f, 0f), new Vector3(1.7f, 2.4f, 0f), 0.03f, 0.03f, wood, wood); h.Box(new Vector3(0f, 1.55f, 0f), new Vector3(3.1f, 1.6f, 0.02f), cloth); h.Box(new Vector3(0f, 0.38f, -0.02f), new Vector3(3.1f, 0.74f, 0.03f), HandMesh.Ink("#5a2f2a"));
        }
        static readonly Color Dark = new Color(0.02f, 0.015f, 0.012f, 0f);
        static void Cutout(HandMesh h, params float[] xy) { for (int i = 2; i + 3 < xy.Length; i += 2) h.Tri(new Vector3(xy[0], xy[1], 0f), new Vector3(xy[i], xy[i + 1], 0f), new Vector3(xy[i + 2], xy[i + 3], 0f), Dark); }
        /// <summary>A fox, with rather a lot of tail.</summary>
        static void FoxShade(HandMesh h) { Cutout(h, -0.2f, 0.12f, 0.2f, 0.12f, 0.24f, 0.26f, 0f, 0.29f, -0.2f, 0.24f); Cutout(h, 0.2f, 0.18f, 0.44f, 0.27f, 0.32f, 0.36f, 0.31f, 0.44f, 0.25f, 0.36f, 0.2f, 0.28f); Cutout(h, -0.18f, 0.2f, -0.3f, 0.3f, -0.46f, 0.52f, -0.62f, 0.5f, -0.56f, 0.3f, -0.34f, 0.14f); foreach (float x in new[] { -0.17f, -0.09f, 0.1f, 0.18f }) Cutout(h, x - 0.02f, 0f, x + 0.02f, 0f, x + 0.025f, 0.14f, x - 0.025f, 0.14f); }
        static void WellShade(HandMesh h) { Cutout(h, -0.18f, 0f, 0.18f, 0f, 0.2f, 0.2f, -0.2f, 0.2f); Cutout(h, -0.17f, 0.2f, -0.13f, 0.2f, -0.13f, 0.52f, -0.17f, 0.52f); Cutout(h, 0.13f, 0.2f, 0.17f, 0.2f, 0.17f, 0.52f, 0.13f, 0.52f); Cutout(h, -0.28f, 0.5f, 0.28f, 0.5f, 0f, 0.66f); }
        static void WalkerShade(HandMesh h) { Cutout(h, -0.09f, 0.2f, 0.1f, 0.2f, 0.06f, 0.5f, -0.05f, 0.5f); Cutout(h, -0.05f, 0.5f, 0.05f, 0.5f, 0.06f, 0.6f, 0f, 0.64f, -0.06f, 0.6f); Cutout(h, -0.15f, 0.59f, 0.15f, 0.59f, 0f, 0.71f); Cutout(h, -0.09f, 0f, -0.03f, 0f, 0.02f, 0.22f, -0.07f, 0.22f); Cutout(h, 0.06f, 0f, 0.12f, 0f, 0.07f, 0.22f, 0f, 0.22f); Cutout(h, 0.17f, 0f, 0.19f, 0f, 0.13f, 0.5f, 0.11f, 0.5f); }
        /// <summary>The fox goes from well to well, and somebody with a stick goes after it. Each turns round at the edge of the cloth.</summary>
        static void ShadowPlay(School s, Place p, Shaped o, Vector3 you, float hour, float dt)
        {
            if (o.parts == null) { o.parts = new[] { Part(o, "well shade", WellShade, Color.clear), Part(o, "fox shade", FoxShade, Color.clear), Part(o, "walker shade", WalkerShade, Color.clear) }; o.parts[0].localPosition = new Vector3(0.95f, 0.86f, 0.03f); }
            float t = Time.time; bool back; float x = Watch.ToAndFro(t * 0.32f, 2.2f, out back) - 1.15f; Slip(o.parts[1], x, 0.025f * Mathf.Abs(Mathf.Sin(t * 5f)), back); x = Watch.ToAndFro(t * 0.21f + 0.7f, 2.3f, out back) - 1.2f; Slip(o.parts[2], x, 0.012f * Mathf.Abs(Mathf.Sin(t * 3.4f)), back); Shines(o.skin, Warm * (0.55f + 0.05f * Mathf.Sin(t * 6.1f) * Mathf.Sin(t * 2.3f)));
        }
        static void Slip(Transform t, float x, float hop, bool back) { t.localPosition = new Vector3(x, 0.86f + hop, 0.035f); t.localScale = new Vector3(back ? -1f : 1f, 1f, 1f); }

        // ------------------------------------------------------------ ten thousand wings, or as many of them as one counts before one of them moves

        const int ManyBirds = 260, CornersEach = 54;
        sealed class Flock { public Vector3[] seat = new Vector3[ManyBirds], v = new Vector3[ManyBirds * CornersEach], n = new Vector3[ManyBirds * CornersEach]; public float[] own = new float[ManyBirds], face = new float[ManyBirds], up = new float[ManyBirds]; public int set; public Mesh mesh; public float calm; public bool still; }
        /// <summary>They sit on the ledges. If one goes up they all go up: for whoever stands and runs there, or comes through the air. When it has been quiet for a while they come down again, each to its own place.</summary>
        static void Wings(School s, Place p, Shaped o, Vector3 you, float hour, float dt)
        {
            var f = o.more as Flock; if (f == null) o.more = f = new Flock();
            if (f.set < ManyBirds) // the ledges are looked over a few at a time
            {
                for (int i = 0; i < 26 && f.set < ManyBirds; i++) { int n = f.set++; float a = n * 2.39996f, r = 1.6f + 15f * Mathf.Sqrt(n / (float)ManyBirds); Vector3 on; var q = o.at + new Vector3(Mathf.Cos(a) * r, 0f, Mathf.Sin(a) * r); f.own[n] = Mathf.Repeat(n * 0.618034f, 1f); f.face[n] = f.own[n] * 6.28f + n; f.seat[n] = Level(q, 0f, out on) ? on - o.at : new Vector3(0f, float.NaN, 0f); }
                if (f.set < ManyBirds) return; f.mesh = new Mesh { name = "wings" }; f.mesh.MarkDynamic(); var ink = new Color[f.v.Length]; var tri = new int[f.v.Length]; Color white = HandMesh.Ink("#e9e7df"), grey = HandMesh.Ink("#8d949a"), slate = HandMesh.Ink("#6c7379"), tip = HandMesh.Ink("#33363a");
                for (int i = 0; i < f.v.Length; i++) { int k = i % CornersEach; bool dull = (i / CornersEach) % 3 == 0; tri[i] = i; ink[i] = k < 24 ? dull ? grey : white : k < 42 ? k < 36 && k % 3 == 0 ? tip : dull ? grey : white : k == 44 || k == 46 || k == 49 || k == 53 ? tip : dull ? slate : grey; }
                Draw(f, 0f); f.mesh.vertices = f.v; f.mesh.normals = f.n; f.mesh.colors = ink; f.mesh.triangles = tri; f.mesh.bounds = new Bounds(Vector3.up * 14f, new Vector3(90f, 60f, 90f)); o.skin = Skin(o.go.gameObject, f.mesh, Color.clear); f.still = true;
            }
            float near = Flat(o.at, you); bool scared = near < 24f && (s.walker.Speed > 3.4f || s.walker.Flying) || o.a > 0f && near < 8f && s.walker.Speed > 2.6f; if (scared) { if (o.a <= 0f) { HandSound.Play(HandSound.Of.Rustle, 0.9f, 0.55f); HandSound.Play(HandSound.Of.Blow, 0.6f, 0.7f); } f.calm = Time.time + 13f; }
            bool goes = Time.time < f.calm; o.a = Mathf.MoveTowards(o.a, goes ? 1f : 0f, dt / (goes ? 2.2f : 6f)); if (o.a <= 0f && f.still) return; Draw(f, o.a); f.mesh.vertices = f.v; f.mesh.normals = f.n; f.still = o.a <= 0f;
        }
        static void Draw(Flock f, float air)
        {
            float t = Time.time; for (int i = 0; i < ManyBirds; i++)
            {
                int n = i * CornersEach; var seat = f.seat[i]; if (float.IsNaN(seat.y)) { for (int k = 0; k < CornersEach; k++) f.v[n + k] = Vector3.zero; continue; }
                float own = f.own[i], rise = Mathf.Clamp01((air - 0.25f * own) / 0.75f), up = rise * rise * (3f - 2f * rise), a = t * (0.42f + 0.3f * own) * (i % 5 == 0 ? -1f : 1f) + i, r = 9f + 20f * own; var fly = new Vector3(Mathf.Cos(a) * r, 9f + 15f * Mathf.Repeat(own * 7f, 1f) + 1.4f * Mathf.Sin(t * 0.7f + i), Mathf.Sin(a) * r); var at = Vector3.Lerp(seat, fly, up);
                float face = up > 0.02f ? (i % 5 == 0 ? -a : -a + Mathf.PI) : f.face[i]; Vector3 fwd = new Vector3(Mathf.Sin(face), 0f, Mathf.Cos(face)), side = new Vector3(fwd.z, 0f, -fwd.x); float beat = up > 0.02f ? Mathf.Sin(t * (9f + 3f * own) + i) : 0f; Vector3 high = Vector3.up, mid = at + high * 0.1f;
                // The body: a breast, a tail and four sides between them, so that it is a bird from above as well as from beside.
                Vector3 breast = mid + fwd * 0.17f + high * 0.04f, tail = mid - fwd * 0.3f + high * 0.03f, back = mid + high * 0.1f, belly = mid - high * 0.09f, right = mid + side * 0.085f, left = mid - side * 0.085f;
                Three(f, n, breast, right, back, fwd, side, high); Three(f, n + 3, breast, belly, right, fwd, -high, side); Three(f, n + 6, breast, left, belly, fwd, -side, -high); Three(f, n + 9, breast, back, left, fwd, high, -side);
                Three(f, n + 12, tail, back, right, high, high, side); Three(f, n + 15, tail, right, belly, high, side, -high); Three(f, n + 18, tail, belly, left, high, -high, -side); Three(f, n + 21, tail, left, back, high, -side, high);
                // The head: held up while it sits, stretched forward while it flies.
                Vector3 head = mid + fwd * Mathf.Lerp(0.16f, 0.22f, up) + high * Mathf.Lerp(0.17f, 0.07f, up), beak = head + fwd * 0.12f - high * 0.012f, crown = head + high * 0.045f, chin = head - high * 0.045f, cheek = head + side * 0.042f, other = head - side * 0.042f, nape = mid + fwd * 0.05f + high * 0.07f;
                Three(f, n + 24, beak, cheek, crown, fwd, side, high); Three(f, n + 27, beak, chin, cheek, fwd, -high, side); Three(f, n + 30, beak, other, chin, fwd, -side, -high); Three(f, n + 33, beak, crown, other, fwd, high, -side);
                Three(f, n + 36, nape, crown, cheek, high, high, side); Three(f, n + 39, nape, other, crown, high, -side, high);
                // The wings: laid along the flanks, their tips over the tail, or spread and beating.
                Vector3 lift = high * (0.34f * beat * up + 0.05f * up);
                for (int w = 0; w < 2; w++)
                {
                    float hand = w == 0 ? 1f : -1f; var way = side * hand; Vector3 fore = mid + way * 0.05f + fwd * 0.1f + high * 0.075f, hind = mid + way * 0.03f - fwd * 0.12f + high * 0.085f, bend = Vector3.Lerp(mid + way * 0.1f + fwd * 0.03f + high * 0.02f, mid + way * 0.34f + fwd * 0.09f + lift * 0.6f + high * 0.05f, up), end = Vector3.Lerp(mid + way * 0.03f - fwd * 0.33f + high * 0.06f, mid + way * 0.66f - fwd * 0.07f + lift + high * 0.04f, up), lean = Vector3.Lerp(way, high, up);
                    if (w == 0) { Three(f, n + 42, fore, bend, end, high, lean, high); Three(f, n + 45, fore, end, hind, high, high, high); } else { Three(f, n + 48, fore, end, bend, high, high, lean); Three(f, n + 51, fore, hind, end, high, high, high); }
                }
            }
        }
        static void Three(Flock f, int n, Vector3 a, Vector3 b, Vector3 c, Vector3 na, Vector3 nb, Vector3 nc) { f.v[n] = a; f.v[n + 1] = b; f.v[n + 2] = c; f.n[n] = na; f.n[n + 1] = nb; f.n[n + 2] = nc; }
        static void WingsGone(Shaped o) { var f = o.more as Flock; if (f != null && f.mesh != null) Destroy(f.mesh); }
    }
}
