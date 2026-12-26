// The lair of a land's terror, before and after. While the terror lives no small bird and no butterfly comes near its lair; once it is dead they come back,
// and somebody has piled a few stones there. The stones are never seen to appear: they are laid while one looks away.
// It asks the engine what it asks already for the lair (EngineHost.Beside), and only near one. Nothing is saved. -nolairs leaves it out.
using System;
using AscendantDao.Crossplay;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class LairKeeper : MonoBehaviour
    {
        const float Near = 220f, Hush = 65f;

        Sites.Site den; string land = "", asked = ""; bool known, dead, sought; float look, asks; GameObject stones; Vector3 spot; Walker walker;

        public static LairKeeper Here { get; private set; }
        /// <summary>For the checks: whether the engine has said how it is with the terror here, whether it is dead, whether the stones lie there and where, and a way to have none.</summary>
        public bool Known { get { return known; } }
        public bool Dead { get { return known && dead; } }
        public bool Laid { get { return stones != null; } }
        public Vector3 Spot { get { return spot; } }
        [NonSerialized] public bool none;
        /// <summary>For the checks: as if it were dead, or alive.</summary>
        [NonSerialized] public bool? pretend;

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        static void Boot()
        {
            if (Application.isBatchMode || Here != null) return;
            var go = new GameObject("Lairs"); DontDestroyOnLoad(go); Here = go.AddComponent<LairKeeper>(); Here.none = Route.Flag("-nolairs");
        }

        void OnDestroy() { if (Here == this) Here = null; }

        /// <summary>Whether small life keeps away from a place: near the lair of a terror that lives.</summary>
        public static bool Quiet(Vector3 p) { var h = Here; return h != null && !h.none && h.den != null && h.known && !h.dead && Flat(h.den.at, p) < Hush; }

        static float Flat(Vector3 a, Vector3 b) { a.y = b.y = 0f; return Vector3.Distance(a, b); }
        static bool Yes(JsonValue v, string key) { var x = v != null ? v[key] : null; return x != null && x.Kind == JsonKind.Bool && x.Bool; }

        void Update()
        {
            if (stones != null) Graphics.DrawMesh(HandMesh.Get("lair cairn", Piled), stones.transform.localToWorldMatrix, HandMesh.Paint, 0);
            if (Time.time < look) return; look = Time.time + 1f; if (walker == null) { walker = FindAnyObjectByType<Walker>(); if (walker == null) return; }
            var here = Land.Now; string id = here != null ? here.id : "";
            if (id != land || none) { land = none ? "" : id; den = null; known = dead = sought = false; asks = 0f; if (stones != null) Destroy(stones); stones = null; if (none) return; }
            if (den == null) { den = here != null && here.sites != null ? here.sites.Find("terror_" + id) : null; if (den == null) return; }
            var you = walker.transform.position; if (Flat(den.at, you) > Near) return;
            if (pretend.HasValue) { known = true; dead = pretend.Value; }
            else if (Time.time >= asks)
            {
                var folk = Folk.Here; var engine = folk != null && folk.keeper != null && folk.keeper.Living ? folk.keeper.Engine : null; if (engine == null) return; asks = Time.time + 12f; asked = den.id;
                engine.Beside("lair", den.id, v => { if (den == null || den.id != asked || v == null || pretend.HasValue) return; var line = v["line"]; known = line != null && line.Kind == JsonKind.String && line.AsString().Length > 0; dead = Yes(v, "done"); });
            }
            if (!known) return;
            if (!dead) { if (stones != null) { Destroy(stones); stones = null; } return; } // another life: it is back
            if (stones != null) return; if (!sought) { sought = true; if (!Place()) { spot = Vector3.zero; Debug.Log("[Lairs] no dry, level spot for the stones by " + den.id); } }
            if (spot == Vector3.zero || InView(spot)) return;
            stones = new GameObject("Stones by the lair"); stones.transform.SetPositionAndRotation(spot, Quaternion.Euler(0f, den.yaw + 20f, 0f)); var c = stones.AddComponent<CapsuleCollider>(); c.radius = 0.34f; c.height = 1.1f; c.center = Vector3.up * 0.5f;
        }

        static bool InView(Vector3 p) { var eye = Camera.main; if (eye == null) return true; var v = eye.WorldToViewportPoint(p + Vector3.up * 0.5f); return v.z > 0f && v.z < 90f && v.x > -0.1f && v.x < 1.1f && v.y > -0.1f && v.y < 1.1f; }

        /// <summary>To one side of where one stands before the lair, out of the way in: the ground itself, dry and level, with nothing there.</summary>
        bool Place()
        {
            var turn = Quaternion.Euler(0f, den.yaw, 0f);
            for (float r = 3.5f; r <= 11f; r += 1.5f) for (int i = 0; i < 10; i++)
                {
                    float a = (60f + (i >> 1) * 20f) * ((i & 1) == 0 ? 1f : -1f); Vector3 at; if (!Birds.Ground(den.stand + turn * Quaternion.Euler(0f, a, 0f) * Vector3.forward * r, out at) || Mathf.Abs(at.y - den.stand.y) > 2f) continue;
                    if (Physics.CheckSphere(at + Vector3.up * 0.95f, 0.6f, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore) || OnWay(at)) continue; spot = at; return true;
                }
            return false;
        }

        bool OnWay(Vector3 p)
        {
            if (den.way == null) return false; var last = den.stand;
            for (int i = den.way.Length - 1; i >= 0; i--) { var a = last; var b = den.way[i]; last = b; a.y = b.y = p.y; var d = b - a; float t = d.sqrMagnitude > 0.01f ? Mathf.Clamp01(Vector3.Dot(p - a, d) / d.sqrMagnitude) : 0f; if (Vector3.Distance(p, a + d * t) < 1.5f) return true; if (i < den.way.Length - 3) break; }
            return false;
        }

        static readonly Action<HandMesh> Piled = Cairn;
        /// <summary>Eleven field stones, the broad ones under the small ones.</summary>
        static void Cairn(HandMesh h)
        {
            string[] hue = { "#7d7a72", "#6f6c66", "#8a867a", "#646a64" }; var rnd = new System.Random(17); float y = 0.02f;
            for (int row = 0; row < 5; row++)
            {
                int many = new[] { 4, 3, 2, 1, 1 }[row]; float wide = 0.44f - row * 0.06f, tall = 0.24f - row * 0.02f, out_ = new[] { 0.26f, 0.19f, 0.12f, 0f, 0f }[row];
                for (int i = 0; i < many; i++) { float a = i * Mathf.PI * 2f / many + row * 0.8f; h.Lump(new Vector3(Mathf.Cos(a) * out_, y + tall * 0.45f, Mathf.Sin(a) * out_), new Vector3(wide * (0.85f + 0.3f * (float)rnd.NextDouble()), tall, wide * (0.75f + 0.3f * (float)rnd.NextDouble())), HandMesh.Ink(hue[rnd.Next(hue.Length)]), 40 + row * 5 + i); }
                y += tall * 0.82f;
            }
        }
    }
}
