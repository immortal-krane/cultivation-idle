// Something of their own beside each of the named, and what they do with it when nobody is by. What it is comes from what the game tells of them already
// (src/data/companions.ts and rivals.ts: their title and what they love); it says nothing new. By day, at their own place, they turn to it now and then, go
// down to it for a while and stand up again; whoever comes up to them has their eye as before.
//
// It lies on whichever side of them is level and free, away from the two places they walk to, and is there when they are. It can be neither used nor
// taken, and one can step over it. Two figures have only what lies there: nothing they could do with it is among their motions. -nothings leaves it out.
using System;
using System.Collections.Generic;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class Folk
    {
        sealed class Belonging { public string name, act; public Action<HandMesh> how; public GameObject of; public bool lies; public Vector3 at; public float yaw; public bool busy; }
        static Belonging T(string name, string act, Action<HandMesh> how) { return new Belonging { name = "own " + name, act = act, how = how }; }
        static Color Hue(string hex) { return HandMesh.Ink(hex); }
        static bool Without { get { return without ?? (without = Route.Flag("-nothings")).Value; } } static bool? without;
        /// <summary>For measuring and the check.</summary>
        internal static bool noThings; internal static bool nowBusy;
        internal static int Belongings { get { return Without ? 0 : Owned.Count; } }
        internal static bool Lies(Person p, out Vector3 at) { Belonging b; at = Vector3.zero; if (!Owned.TryGetValue(p.id, out b) || !b.lies || b.of != p.go) return false; at = b.at; return true; }
        internal static bool Owns(string id) { return !Without && Owned.ContainsKey(id); }
        /// <summary>Whether they do anything with it, and whether they stand by it now and not at another of their places.</summary>
        internal static bool Habit(string id) { Belonging b; return !Without && Owned.TryGetValue(id, out b) && b.act.Length > 0; }
        internal static bool ByIt(Person p) { return p.day == null || p.day.spot == 0 && !p.day.walks; }
        internal static bool AtIt(Person p) { Belonging b; return Owned.TryGetValue(p.id, out b) && b.busy; }

        static readonly Dictionary<string, Belonging> Owned = new Dictionary<string, Belonging>
        {
            { "yunQingxuan", T("zither", "Kneel", h => { h.Box(new Vector3(0f, 0.3f, 0f), new Vector3(1.15f, 0.06f, 0.2f), Hue("#4a2f22"), Quaternion.identity, 0.98f, 0.8f); h.Box(new Vector3(-0.42f, 0.14f, 0f), new Vector3(0.05f, 0.28f, 0.2f), Hue("#5a4030")); h.Box(new Vector3(0.42f, 0.14f, 0f), new Vector3(0.05f, 0.28f, 0.2f), Hue("#5a4030")); for (int i = 0; i < 7; i++) h.Box(new Vector3(0f, 0.336f, -0.054f + 0.018f * i), new Vector3(1.04f, 0.003f, 0.003f), Hue("#cfc6ae")); }) },
            { "huaLian", T("herb basket", "Crouch", h => { h.Turned(Vector3.zero, Hue("#97794a"), 10, new Vector2(0.15f, 0f), new Vector2(0.22f, 0.2f), new Vector2(0.2f, 0.26f), new Vector2(0.17f, 0.2f), new Vector2(0f, 0.2f)); for (int i = 0; i < 9; i++) { float a = i * 0.7f; h.Leaf(new Vector3(Mathf.Cos(a) * 0.1f, 0.2f, Mathf.Sin(a) * 0.1f), Vector3.up, new Vector3(Mathf.Cos(a), 0f, Mathf.Sin(a)), 0.2f, 0.05f, Hue("#4f6b36"), Hue(i % 3 == 0 ? "#a9566a" : "#7f9a4e"), 3); } }) },
            { "muChengfeng", T("pole and rope", "Crouch", h => { h.Rod(new Vector3(-1.5f, 0.03f, 0.25f), new Vector3(1.6f, 0.05f, 0.2f), 0.025f, 0.02f, Hue("#7d683f")); for (int i = 0; i < 3; i++) Coil(h, new Vector3(0f, 0.02f + 0.035f * i, -0.1f), 0.17f - 0.012f * i, 0.018f, Hue("#a08a5c")); }) },
            { "heiYao", T("black lotus bowl", "Kneel", h => { Dish(h, 0.2f, 0.12f, Hue("#2f3338"), Hue("#29404a")); for (int k = 0; k < 2; k++) for (int i = 0; i < 7; i++) { float a = i * 0.9f + k * 0.45f; h.Leaf(new Vector3(0f, 0.1f, 0f), Vector3.up * (0.5f + 0.4f * k), new Vector3(Mathf.Cos(a), 0f, Mathf.Sin(a)), 0.12f, 0.055f, Hue("#2a2030"), Hue("#6a4a78"), 3); } }) },
            { "anQiyue", T("small anvil", "Crouch", h => { h.Turned(Vector3.zero, Hue("#5a4634"), 9, new Vector2(0.17f, 0f), new Vector2(0.16f, 0.3f), new Vector2(0f, 0.3f)); h.Box(new Vector3(0f, 0.34f, 0f), new Vector3(0.12f, 0.08f, 0.1f), Hue("#3c3e42")); h.Box(new Vector3(0f, 0.42f, 0f), new Vector3(0.34f, 0.08f, 0.13f), Hue("#4a4d52")); h.Rod(new Vector3(-0.1f, 0.475f, 0.02f), new Vector3(0.18f, 0.475f, -0.05f), 0.012f, 0.012f, Hue("#7b5a36")); h.Box(new Vector3(-0.12f, 0.49f, 0.025f), new Vector3(0.05f, 0.05f, 0.1f), Hue("#2f3134")); }) },
            { "luoQingtian", T("kite", "Crouch", h => { Vector3 n = new Vector3(0f, 0.05f, 0.5f), s = new Vector3(0f, 0.03f, -0.55f), e = new Vector3(0.45f, 0.05f, 0.12f), w = new Vector3(-0.45f, 0.05f, 0.12f); h.Quad(w, n, e, s, Hue("#a8432f")); h.Rod(n, s, 0.007f, 0.007f, Hue("#6e5a36")); h.Rod(w, e, 0.007f, 0.007f, Hue("#6e5a36")); for (int i = 0; i < 4; i++) h.Box(new Vector3(0.05f * (i % 2 * 2 - 1), 0.02f, -0.7f - 0.16f * i), new Vector3(0.1f, 0.012f, 0.05f), Hue(i % 2 == 0 ? "#d8c48a" : "#4d6d8c"), Quaternion.Euler(0f, 30f * i, 0f)); Coil(h, new Vector3(0.45f, 0.04f, -0.35f), 0.05f, 0.03f, Hue("#d5cdb8")); }) },
            { "baiLuoxue", T("ice staff and rope", "Crouch", h => { h.Rod(new Vector3(-0.8f, 0.03f, 0.2f), new Vector3(0.75f, 0.04f, 0.16f), 0.018f, 0.018f, Hue("#6f5b41")); h.Rod(new Vector3(0.75f, 0.04f, 0.16f), new Vector3(0.95f, 0.04f, 0.155f), 0.018f, 0.002f, Hue("#7d858c")); for (int i = 0; i < 3; i++) Coil(h, new Vector3(0f, 0.02f + 0.03f * i, -0.1f), 0.15f - 0.01f * i, 0.015f, Hue("#c9c3b2")); }) },
            { "shangYinniang", T("crate and ledger", "Crouch", h => { h.Box(new Vector3(0f, 0.2f, 0f), new Vector3(0.6f, 0.4f, 0.42f), Hue("#8a6d45")); for (int s = -1; s <= 1; s += 2) h.Box(new Vector3(0.24f * s, 0.2f, 0f), new Vector3(0.06f, 0.42f, 0.44f), Hue("#6b5233")); h.Box(new Vector3(0f, 0.43f, 0f), new Vector3(0.3f, 0.03f, 0.2f), Hue("#e2d8bf"), Quaternion.Euler(0f, 12f, 0f)); h.Box(new Vector3(0f, 0.447f, 0f), new Vector3(0.012f, 0.006f, 0.2f), Hue("#8d8166"), Quaternion.Euler(0f, 12f, 0f)); }) },
            { "duZhanhun", T("strongbox and tallies", "Crouch", h => { h.Box(new Vector3(0f, 0.13f, 0f), new Vector3(0.42f, 0.26f, 0.28f), Hue("#4d2f25")); h.Box(new Vector3(0f, 0.2f, 0f), new Vector3(0.44f, 0.025f, 0.3f), Hue("#8a7440")); h.Box(new Vector3(0f, 0.17f, 0.145f), new Vector3(0.07f, 0.08f, 0.02f), Hue("#a3874a")); for (int i = 0; i < 5; i++) h.Box(new Vector3(0.32f + 0.035f * i, 0.012f, 0.05f), new Vector3(0.025f, 0.012f, 0.24f), Hue("#c2ab7a"), Quaternion.Euler(0f, 4f * i - 8f, 0f)); }) },
            { "shenYue", T("moon bowl", "Kneel", h => { Dish(h, 0.24f, 0.11f, Hue("#c9ced2"), Hue("#3f5a70")); h.Turned(new Vector3(0.05f, 0.088f, 0.02f), Hue("#e9ecdf"), 12, new Vector2(0.06f, 0f), new Vector2(0f, 0.001f)); }) },
            { "gengWuyou", T("array lines", "Crouch", h => { for (int r = 0; r < 2; r++) { float o = 0.34f + 0.26f * r; for (int i = 0; i < 24; i++) { if (r == 1 && i > 20) continue; /* it is nearly right */ float a = i * Mathf.PI / 12f; h.Box(new Vector3(Mathf.Cos(a) * o, 0.012f, Mathf.Sin(a) * o), new Vector3(0.02f, 0.008f, o * 0.25f), Hue("#d9d4c4"), Quaternion.Euler(0f, -a * Mathf.Rad2Deg, 0f)); } } for (int i = 0; i < 9; i++) { float a = i * Mathf.PI * 2f / 9f; h.Lump(new Vector3(Mathf.Cos(a) * 0.47f, 0.03f, Mathf.Sin(a) * 0.47f), Vector3.one * 0.06f, Hue("#5c7a86"), i); } }) },
            { "tuobaYe", T("gu jars", "Crouch", h => { for (int i = 0; i < 3; i++) { var o = new Vector3((i - 1) * 0.27f, 0f, i == 1 ? 0.1f : 0f); h.Turned(o, Hue(i == 1 ? "#6e4a34" : "#57503f"), 9, new Vector2(0.07f, 0f), new Vector2(0.115f, 0.1f), new Vector2(0.1f, 0.2f), new Vector2(0.07f, 0.23f), new Vector2(0f, 0.23f)); h.Turned(o + Vector3.up * 0.23f, Hue("#8c3f2f"), 8, new Vector2(0.085f, -0.01f), new Vector2(0.07f, 0.02f), new Vector2(0f, 0.03f)); } }) },
            { "lanRuoxi", T("feed bowl and lead", "Crouch", h => { Dish(h, 0.19f, 0.1f, Hue("#6d5338"), Hue("#a48a56")); for (int i = 0; i < 2; i++) Coil(h, new Vector3(0.4f, 0.02f + 0.025f * i, 0f), 0.11f, 0.013f, Hue("#7a4b30")); }) },
            { "fengXiao", T("gourd and dumplings", "Kneel", h => { h.Turned(new Vector3(-0.2f, 0f, 0f), Hue("#a8713a"), 10, new Vector2(0.05f, 0f), new Vector2(0.1f, 0.08f), new Vector2(0.045f, 0.17f), new Vector2(0.065f, 0.23f), new Vector2(0.02f, 0.28f), new Vector2(0.02f, 0.31f), new Vector2(0f, 0.31f)); h.Box(new Vector3(0.12f, 0.01f, 0f), new Vector3(0.36f, 0.015f, 0.3f), Hue("#55703f")); for (int i = 0; i < 5; i++) h.Lump(new Vector3(0.04f + 0.08f * (i % 3), 0.045f, i < 3 ? -0.05f : 0.05f), new Vector3(0.075f, 0.065f, 0.075f), Hue("#e6dcc6"), i); }) },
            { "weiZhaoyan", T("nine spears", "", h => { for (int s = -1; s <= 1; s += 2) h.Box(new Vector3(0.62f * s, 0.45f, 0f), new Vector3(0.06f, 0.9f, 0.3f), Hue("#4a3527"), Quaternion.identity, 1f, 0.3f); h.Box(new Vector3(0f, 0.8f, 0f), new Vector3(1.3f, 0.05f, 0.06f), Hue("#5b4230")); for (int i = 0; i < 9; i++) { float x = -0.52f + 0.13f * i; h.Rod(new Vector3(x, 0.02f, 0.22f), new Vector3(x, 1.85f, -0.22f), 0.013f, 0.012f, Hue("#6e2f28")); h.Rod(new Vector3(x, 1.85f, -0.22f), new Vector3(x, 2.05f, -0.268f), 0.022f, 0.001f, Hue("#8e959b"), Hue("#8e959b"), 4); } }) },
            { "qiaoWanqing", T("rubbing", "Crouch", h => { h.Box(new Vector3(0f, 0.05f, 0f), new Vector3(0.42f, 0.1f, 0.55f), Hue("#77756c")); h.Box(new Vector3(0f, 0.104f, 0.02f), new Vector3(0.36f, 0.006f, 0.46f), Hue("#d9d1bb")); for (int c = 0; c < 3; c++) for (int r = 0; r < 4; r++) h.Box(new Vector3(-0.1f + 0.1f * c, 0.108f, -0.12f + 0.1f * r), new Vector3(0.055f, 0.003f, 0.06f), Hue("#3a3a3a"), Quaternion.Euler(0f, 9f * (c - r), 0f)); h.Turned(new Vector3(0.32f, 0f, 0.1f), Hue("#2b2b2e"), 8, new Vector2(0.05f, 0f), new Vector2(0.05f, 0.05f), new Vector2(0f, 0.04f)); }) },
            { "linTian", T("sword stand", "", h => { for (int s = -1; s <= 1; s += 2) { h.Box(new Vector3(0.3f * s, 0.02f, 0f), new Vector3(0.05f, 0.04f, 0.26f), Hue("#2f2623")); h.Box(new Vector3(0.3f * s, 0.2f, 0f), new Vector3(0.04f, 0.36f, 0.05f), Hue("#3a2e29")); } h.Rod(new Vector3(-0.42f, 0.4f, 0f), new Vector3(0.38f, 0.4f, 0f), 0.018f, 0.018f, Hue("#2f4f74")); h.Rod(new Vector3(0.38f, 0.4f, 0f), new Vector3(0.4f, 0.4f, 0f), 0.045f, 0.045f, Hue("#a68b4c")); h.Rod(new Vector3(0.4f, 0.4f, 0f), new Vector3(0.58f, 0.4f, 0f), 0.015f, 0.015f, Hue("#20222a")); }) },
            { "guWenshu", T("writing table", "Kneel", h => { Desk(h); h.Box(new Vector3(-0.05f, 0.305f, 0f), new Vector3(0.36f, 0.006f, 0.26f), Hue("#e4dcc6")); for (int i = 0; i < 4; i++) h.Box(new Vector3(-0.17f + 0.07f * i, 0.309f, 0f), new Vector3(0.018f, 0.003f, 0.2f - 0.03f * i), Hue("#2f2f30")); }) },
            { "meiQingshan", T("painting table", "Kneel", h => { Desk(h); h.Box(new Vector3(-0.05f, 0.305f, 0f), new Vector3(0.46f, 0.006f, 0.26f), Hue("#e8e1cd")); for (int i = 0; i < 4; i++) h.Tri(new Vector3(-0.26f + 0.1f * i, 0.31f, -0.05f), new Vector3(-0.2f + 0.1f * i, 0.31f, 0.02f + 0.03f * (i % 2)), new Vector3(-0.13f + 0.1f * i, 0.31f, -0.05f), Hue(i % 2 == 0 ? "#6f7f84" : "#94a19c")); }) },
        };

        static void Coil(HandMesh h, Vector3 mid, float wide, float thick, Color c) { for (int i = 0; i < 12; i++) { float a = i * Mathf.PI / 6f, b = a + Mathf.PI / 6f; h.Rod(mid + new Vector3(Mathf.Cos(a), 0f, Mathf.Sin(a)) * wide, mid + new Vector3(Mathf.Cos(b), 0f, Mathf.Sin(b)) * wide, thick, thick, c, c, 5); } }
        static void Dish(HandMesh h, float wide, float tall, Color clay, Color inside) { h.Turned(Vector3.zero, clay, 12, new Vector2(wide * 0.5f, 0f), new Vector2(wide * 0.9f, tall * 0.6f), new Vector2(wide, tall), new Vector2(wide * 0.92f, tall * 0.95f)); h.Turned(Vector3.zero, inside, 12, new Vector2(wide * 0.92f, tall * 0.95f), new Vector2(wide * 0.88f, tall * 0.78f), new Vector2(0f, tall * 0.78f)); }
        static void Desk(HandMesh h) { h.Box(new Vector3(0f, 0.285f, 0f), new Vector3(0.8f, 0.035f, 0.36f), Hue("#5a3d2b")); for (int i = 0; i < 4; i++) h.Box(new Vector3((i & 1) == 0 ? -0.35f : 0.35f, 0.135f, (i & 2) == 0 ? -0.14f : 0.14f), new Vector3(0.045f, 0.27f, 0.045f), Hue("#4b3223")); h.Turned(new Vector3(0.28f, 0.302f, 0.05f), Hue("#26272b"), 8, new Vector2(0.045f, 0f), new Vector2(0.045f, 0.025f), new Vector2(0f, 0.018f)); h.Rod(new Vector3(0.24f, 0.31f, -0.08f), new Vector3(0.36f, 0.315f, -0.1f), 0.006f, 0.003f, Hue("#8a6a3c")); }

        static readonly float[] Beside_ = { 80f, -80f, 110f, -110f, 50f, -50f, 145f, -145f };

        /// <summary>A free, level spot beside their own place, not on the way to where they stand in the morning or the evening.</summary>
        static bool Lay(Person p, Belonging b)
        {
            var own = OwnPlace(p); float yaw = p.day != null ? p.day.yaw[0] : p.yaw; RaycastHit hit; bool hot;
            foreach (float turn in Beside_)
            {
                float a = yaw + turn; if (p.day != null && (p.day.has[1] && Mathf.Abs(Mathf.DeltaAngle(a, p.day.yaw[1])) < 45f || p.day.has[2] && Mathf.Abs(Mathf.DeltaAngle(a, p.day.yaw[2])) < 45f)) continue; var at = own + Quaternion.Euler(0f, a, 0f) * Vector3.forward * 0.95f;
                if (!Physics.Raycast(at + Vector3.up * 0.9f, Vector3.down, out hit, 1.5f, Solid, QueryTriggerInteraction.Ignore) || hit.normal.y < 0.94f || Mathf.Abs(hit.point.y - own.y) > 0.2f || Waters.Over(hit.point, out hot) > hit.point.y - 0.02f) continue;
                if (Physics.CheckSphere(hit.point + Vector3.up * 0.6f, 0.42f, Solid, QueryTriggerInteraction.Ignore) || Wilds.Grown(own, hit.point, 0.4f)) continue; b.at = hit.point; b.yaw = a; return true;
            }
            return false;
        }

        /// <summary>From Draw, for each who is there: what is theirs is drawn, and whether they are at it now is settled for this frame.</summary>
        void Keeps(Person p, Vector3 you, float far)
        {
            Belonging b; if (Without || !Owned.TryGetValue(p.id, out b)) return; if (b.of != p.go) { b.of = p.go; b.busy = false; b.lies = p.go != null && Lay(p, b); }
            if (!b.lies || noThings) { b.busy = false; return; } if (far < 45f) Graphics.DrawMesh(HandMesh.Get(b.name, b.how), Matrix4x4.TRS(b.at, Quaternion.Euler(0f, b.yaw, 0f), Vector3.one), HandMesh.Paint, 0);
            bool may = b.act.Length > 0 && far > (b.busy ? 4.2f : 5.5f) && far < 40f && (p.day == null || p.day.spot == 0 && !p.day.walks) && Time.unscaledTime >= p.talks && DayClock.Within(keeper.clock.hour, 7f, 19f) && p.figure != null && p.figure.Has(b.act);
            b.busy = may && (nowBusy || Mathf.Repeat(Time.time + b.at.x * 1.7f, 34f) < 13f);
        }
        static float Facing(Person p) { Belonging b; return !Without && Owned.TryGetValue(p.id, out b) && b.busy ? b.yaw : p.yaw; }
        static string Own(Person p) { Belonging b; return !Without && Owned.TryGetValue(p.id, out b) && b.busy ? b.act : null; }
    }
}
