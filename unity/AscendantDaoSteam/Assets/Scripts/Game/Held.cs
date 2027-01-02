// What is carried out in the world for somebody, by the word the task has for it (src/steam/tasks/types.ts, `holding`). There are more
// words than shapes: a letter, a map and a debt are all a folded sheet, and an unknown thing is a parcel. Each shape says how it is
// held: upright beside them, in both hands before them, on the shoulder, or in one hand to work with. The four of Willow Staff Hall
// (broom, yoke, lantern, staff) are drawn in Errand.cs.
using System;
using System.Collections.Generic;
using UnityEngine;

namespace AscendantDao.Game
{
    public static class Held
    {
        /// <summary>The words by what they look like. Longer words are found by their end ("eelBasket" is a basket).</summary>
        static readonly string[][] Likes =
        {
            new[] { "broom", "broom" },
            new[] { "rake", "rake", "hoe", "spade", "shovel", "fork" },
            new[] { "staff", "staff", "cane", "pole", "stick", "crook", "crowbar", "bow", "spear", "harpoon", "rod" },
            new[] { "oar", "oar", "paddle" },
            new[] { "yoke", "yoke" },
            new[] { "lantern", "lantern", "lamp" },
            new[] { "taper", "taper", "torch", "candle", "incense" },
            new[] { "basket", "basket" },
            new[] { "stove", "stove" },
            new[] { "tray", "tray", "hat", "cage", "sieve", "kite" },
            new[] { "blade", "sword", "blade" },
            new[] { "jar", "jar", "jars", "flask", "can", "drum", "pot", "jug", "skin", "bottle", "bucket", "pail", "tin", "kettle" },
            new[] { "compass", "compass" },
            new[] { "bowl", "bowl", "bowls", "pan", "pans", "cup", "cups", "dish", "basin", "soup", "salve", "embers", "egg", "lens", "comb" },
            new[] { "paper", "paper", "papers", "letter", "letters", "badge", "blanket", "gloves", "map", "book", "scroll", "tablet", "note", "cloth", "robe", "coat", "servant" },
            new[] { "coil", "rope", "net", "string", "thread", "line", "reel", "chain", "cord", "threads", "ribbon", "hemp" },
            new[] { "plank", "plank", "board", "ladder", "beam", "log", "firewood", "timber", "post", "door", "frame", "screen", "bier" },
            new[] { "sack", "sack", "bundle", "load", "clay", "bag", "salt", "straw", "seed" },
            new[] { "sprig", "seedling", "flower", "flowers", "branch", "herb", "bough", "feather" },
            new[] { "tool", "needle", "brush", "ladle", "knife", "mallet", "hammer", "saw", "sickle", "rib", "pick", "spoon", "chisel", "bell", "shears", "inkstick" },
            new[] { "", "cart", "plough", "hoof" }, // pushed, led or held up where it is: nothing to carry,
        };
        static readonly Dictionary<string, string> known = new Dictionary<string, string>();

        /// <summary>The shape for a word, or "" for none. Asked every picture, worked out once.</summary>
        public static string Shape(string holding)
        {
            if (string.IsNullOrEmpty(holding)) return ""; string shape; if (known.TryGetValue(holding, out shape)) return shape;
            shape = "box"; var low = holding.ToLowerInvariant(); int most = 0;
            foreach (var like in Likes) for (int i = 1; i < like.Length; i++) if (like[i].Length > most && low.EndsWith(like[i], StringComparison.Ordinal)) { most = like[i].Length; shape = like[0]; }
            return known[holding] = shape;
        }

        public static bool BothHands(string shape) { return Array.IndexOf(Wide, shape) >= 0; }
        static readonly string[] Wide = { "basket", "tray", "box", "jar", "bowl", "paper", "coil", "sack", "plank", "compass" };
        public static bool Small(string shape) { return shape == "tool" || shape == "blade" || shape == "sprig" || shape == "taper"; }
        /// <summary>Worked over the ground before them, to and fro.</summary>
        public static bool Sweeps(string shape) { return shape == "broom" || shape == "rake"; }

        /// <summary>Too heavy for the hands: it rides on the back by two straps, and gives a little with the step.</summary>
        public static Vector3 OnBack(HandArms arms, Transform body, float speed)
        {
            var high = arms.right.Ready && arms.left.Ready ? (arms.right.Shoulder + arms.left.Shoulder) * 0.5f : body.position + Vector3.up * 1.4f;
            return high - body.forward * 0.3f + Vector3.up * (-0.28f + Mathf.Sin(Time.time * 7f) * 0.012f * Mathf.Clamp01(speed / 2.4f));
        }

        /// <summary>In both hands before them, and down to the ground as it is set there; a plank lies on the shoulder, with one hand up to it.</summary>
        public static void Before(string shape, HandArms arms, Transform held, Transform body, bool down, float speed)
        {
            if (!arms.right.Ready || !arms.left.Ready) return; Vector3 fwd = body.forward, side = body.right; float step = Mathf.Sin(Time.time * 7f) * 0.015f * Mathf.Clamp01(speed / 2.4f);
            if (shape == "plank")
            {
                var on = arms.right.Shoulder + Vector3.up * (0.1f + step) + side * 0.03f; arms.right.goal = on + fwd * 0.34f + Vector3.up * 0.02f; arms.right.weight = 1f; arms.Place(); held.SetPositionAndRotation(on, Quaternion.LookRotation(fwd, Vector3.up)); return;
            }
            float wide = shape == "bowl" || shape == "compass" ? 0.09f : shape == "paper" ? 0.12f : shape == "jar" ? 0.15f : shape == "coil" ? 0.16f : 0.22f;
            var at = body.position + Vector3.up * ((down ? 0.72f : shape == "bowl" || shape == "compass" || shape == "paper" ? 1.14f : 1.02f) + step) + fwd * (down ? 0.5f : 0.38f);
            arms.right.goal = at + side * wide; arms.left.goal = at - side * wide; arms.right.weight = arms.left.weight = 1f; arms.Place(); held.SetPositionAndRotation(at, Quaternion.LookRotation(fwd, Vector3.up));
        }

        // Tools lie along +Y from the grip, as every tool is (HandMesh.cs). What is held in both hands has its middle between them, and +Z forward.
        static readonly Color Wood = HandMesh.Ink("#8a6a45"), Dark = HandMesh.Ink("#4a3626"), Straw = HandMesh.Ink("#b99a5b"), Cord = HandMesh.Ink("#6e4b32"), Clay = HandMesh.Ink("#7d5a48"), Cloth = HandMesh.Ink("#a89878"), Iron = HandMesh.Ink("#4c4f52"), Leaf = HandMesh.Ink("#5f7a4a"), Glaze = HandMesh.Ink("#7f96a0");

        public static Action<HandMesh> Shapes(string shape)
        {
            switch (shape)
            {
                case "rake": return h =>
                {
                    h.Rod(new Vector3(0, -0.6f, 0), new Vector3(0, 0.92f, 0), 0.015f, 0.017f, Wood).Rod(new Vector3(-0.19f, 0.92f, 0), new Vector3(0.19f, 0.92f, 0), 0.014f, 0.014f, Dark);
                    for (int i = 0; i < 8; i++) { float x = -0.175f + i * 0.05f; h.Rod(new Vector3(x, 0.92f, 0), new Vector3(x, 0.96f, 0.09f), 0.006f, 0.004f, Dark, Dark, 4); }
                };
                case "stove": return h =>
                {
                    h.Box(Vector3.zero, new Vector3(0.36f, 0.4f, 0.28f), Iron).Box(new Vector3(0, 0.215f, 0), new Vector3(0.4f, 0.03f, 0.32f), Dark).Box(new Vector3(0, -0.02f, -0.145f), new Vector3(0.17f, 0.15f, 0.015f), Dark).Rod(new Vector3(0.1f, 0.22f, 0), new Vector3(0.1f, 0.52f, 0), 0.045f, 0.045f, Iron);
                    foreach (int x in new[] { -1, 1 }) { foreach (int z in new[] { -1, 1 }) h.Rod(new Vector3(x * 0.15f, -0.2f, z * 0.1f), new Vector3(x * 0.16f, -0.28f, z * 0.11f), 0.018f, 0.014f, Dark); h.Rod(new Vector3(x * 0.14f, 0.18f, 0.14f), new Vector3(x * 0.14f, 0.3f, 0.3f), 0.018f, 0.018f, Cord).Rod(new Vector3(x * 0.14f, 0.3f, 0.3f), new Vector3(x * 0.15f, 0.1f, 0.42f), 0.018f, 0.018f, Cord).Rod(new Vector3(x * 0.15f, 0.1f, 0.42f), new Vector3(x * 0.14f, -0.16f, 0.14f), 0.018f, 0.018f, Cord); }
                };
                case "oar": return h => h.Rod(new Vector3(0, -0.75f, 0), new Vector3(0, 0.7f, 0), 0.02f, 0.018f, Wood).Rod(new Vector3(-0.07f, -0.75f, 0), new Vector3(0.07f, -0.75f, 0), 0.016f, 0.016f, Wood).Box(new Vector3(0, 0.98f, 0), new Vector3(0.15f, 0.56f, 0.02f), Straw, Quaternion.identity, 0.7f, 1f);
                case "taper": return h => { h.Rod(new Vector3(0, -0.08f, 0), new Vector3(0, 0.3f, 0), 0.012f, 0.009f, Straw); var flame = Paper.Gold.linear; flame.a = 1f; h.Turned(new Vector3(0, 0.3f, 0), flame, 7, new Vector2(0.006f, 0f), new Vector2(0.016f, 0.02f), new Vector2(0.01f, 0.045f), new Vector2(0f, 0.08f)); };
                case "basket": return h =>
                {
                    h.Turned(new Vector3(0, -0.14f, 0), Straw, 14, new Vector2(0.15f, 0f), new Vector2(0.19f, 0.1f), new Vector2(0.215f, 0.22f), new Vector2(0.195f, 0.22f), new Vector2(0.17f, 0.1f), new Vector2(0f, 0.06f));
                    for (int i = 0; i < 3; i++) { float y = -0.1f + i * 0.075f, r = 0.172f + i * 0.02f; h.Turned(new Vector3(0, y, 0), Cord, 14, new Vector2(r, 0f), new Vector2(r + 0.012f, 0.008f), new Vector2(r + 0.006f, 0.018f)); }
                };
                case "tray": return h => h.Turned(new Vector3(0, -0.03f, 0), Straw, 16, new Vector2(0.2f, 0f), new Vector2(0.23f, 0.05f), new Vector2(0.215f, 0.05f), new Vector2(0.19f, 0.015f), new Vector2(0f, 0.012f));
                case "blade": return h => h.Rod(new Vector3(0, -0.09f, 0), new Vector3(0, 0.08f, 0), 0.014f, 0.014f, Cord).Box(new Vector3(0, 0.09f, 0), new Vector3(0.11f, 0.022f, 0.035f), Dark).Box(new Vector3(0, 0.46f, 0), new Vector3(0.032f, 0.72f, 0.008f), Iron, Quaternion.identity, 0.4f, 1f);
                case "jar": return h => h.Turned(new Vector3(0, -0.17f, 0), Clay, 14, new Vector2(0.08f, 0f), new Vector2(0.14f, 0.1f), new Vector2(0.145f, 0.2f), new Vector2(0.09f, 0.3f), new Vector2(0.075f, 0.33f), new Vector2(0.09f, 0.35f)).Turned(new Vector3(0, 0.18f, 0), Cloth, 12, new Vector2(0.098f, -0.02f), new Vector2(0.094f, 0.01f), new Vector2(0f, 0.03f));
                case "compass": return h => // a dish of brass with a ring of marks, and a peg for the needle (Errand.Make)
                {
                    Color brass = HandMesh.Ink("#a08a4c"), dark = HandMesh.Ink("#5d4d28"), face = HandMesh.Ink("#d8ceb0"); h.Turned(new Vector3(0, -0.02f, 0), brass, 20, new Vector2(0.05f, 0f), new Vector2(0.1f, 0.012f), new Vector2(0.108f, 0.04f), new Vector2(0.1f, 0.04f), new Vector2(0.097f, 0.026f)).Turned(new Vector3(0, -0.02f, 0), face, 20, new Vector2(0.097f, 0.026f), new Vector2(0f, 0.027f));
                    for (int i = 0; i < 8; i++) { var q = Quaternion.Euler(0f, i * 45f, 0f); h.Box(q * new Vector3(0f, 0.008f, 0.08f), new Vector3(i % 2 == 0 ? 0.008f : 0.004f, 0.002f, i % 2 == 0 ? 0.022f : 0.014f), dark, q); } h.Rod(new Vector3(0, 0.006f, 0), new Vector3(0, 0.022f, 0), 0.004f, 0.002f, dark, dark, 6);
                };
                case "bowl": return h => h.Turned(new Vector3(0, -0.03f, 0), Glaze, 14, new Vector2(0.035f, 0f), new Vector2(0.04f, 0.012f), new Vector2(0.08f, 0.045f), new Vector2(0.095f, 0.085f), new Vector2(0.088f, 0.085f), new Vector2(0.07f, 0.06f), new Vector2(0f, 0.055f));
                case "paper": return h => { h.Box(new Vector3(0, 0, 0), new Vector3(0.24f, 0.018f, 0.17f), HandMesh.Ink("#d8cdb4")).Box(new Vector3(0, 0.012f, 0), new Vector3(0.03f, 0.008f, 0.175f), HandMesh.Ink("#8f3a30")); };
                case "coil": return h => { for (int i = 0; i < 4; i++) for (int k = 0; k < 14; k++) { float a = k * Mathf.PI / 7f, b = (k + 1) * Mathf.PI / 7f, r = 0.15f - 0.008f * (i % 2), y = -0.045f + i * 0.03f; h.Rod(new Vector3(Mathf.Cos(a) * r, y, Mathf.Sin(a) * r), new Vector3(Mathf.Cos(b) * r, y, Mathf.Sin(b) * r), 0.016f, 0.016f, Straw, Straw, 5); } };
                case "plank": return h => h.Box(new Vector3(0, 0.03f, 0), new Vector3(0.2f, 0.045f, 2.3f), Wood).Box(new Vector3(0.012f, 0.072f, 0.05f), new Vector3(0.18f, 0.038f, 2.1f), Straw);
                case "sack": return h => h.Lump(new Vector3(0, 0.02f, 0), new Vector3(0.44f, 0.34f, 0.32f), Cloth, 11).Rod(new Vector3(0, 0.16f, 0), new Vector3(0, 0.25f, 0), 0.035f, 0.06f, Cloth).Rod(new Vector3(0, 0.17f, 0), new Vector3(0, 0.19f, 0), 0.043f, 0.043f, Cord);
                case "sprig": return h => { h.Rod(new Vector3(0, -0.1f, 0), new Vector3(0, 0.2f, 0), 0.006f, 0.004f, Leaf, Leaf, 5); for (int i = 0; i < 6; i++) { float a = i * 2.4f; h.Leaf(new Vector3(0, 0.04f + i * 0.03f, 0), Vector3.up, new Vector3(Mathf.Cos(a), 0, Mathf.Sin(a)), 0.13f, 0.05f, Leaf, Straw); } };
                case "tool": return h => h.Rod(new Vector3(0, -0.07f, 0), new Vector3(0, 0.13f, 0), 0.012f, 0.01f, Wood).Rod(new Vector3(0, 0.13f, 0), new Vector3(0, 0.25f, 0), 0.008f, 0.004f, Iron);
                default: return h => h.Box(new Vector3(0, 0, 0), new Vector3(0.42f, 0.26f, 0.3f), Cloth).Box(new Vector3(0, 0, 0), new Vector3(0.028f, 0.272f, 0.312f), Cord).Box(new Vector3(0, 0, 0), new Vector3(0.432f, 0.272f, 0.028f), Cord);
            }
        }
    }
}
