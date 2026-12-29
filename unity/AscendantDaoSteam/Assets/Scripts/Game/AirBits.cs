// Small things in the air. Under trees a leaf or two comes down, more in a wind, in the colours of the land, and petals under a tree in blossom; after rain the crowns drip for as long as
// the ground is wet; and over a forge that is being worked sparks go up. Only by those who stand there, never under a roof or below.
// It starts itself; nothing is saved. -noairbits leaves it out.
using System;
using System.Collections.Generic;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class AirBits : MonoBehaviour
    {
        internal static readonly Dictionary<string, string[]> Leaves = new Dictionary<string, string[]>
        {
            { "azureFoothills", new[] { "#8a9a4a", "#b08a3a" } }, { "willowmere", new[] { "#9aa858", "#c0b060" } }, { "soulValley", new[] { "#8f86a8", "#b9a8c4" } }, { "kunlun", new[] { "#8f8a5a", "#6f7a4c" } },
            { "cloudpiercer", new[] { "#7a8a58", "#a89a5a" } }, { "venomJungle", new[] { "#5f7a3a", "#8a7a34" } }, { "ghostlightFens", new[] { "#6f7450", "#8a7a50" } }, { "blackwindMarsh", new[] { "#6a7048", "#80704a" } }, { "southernWilds", new[] { "#5f7038", "#7a5a2c" } },
        };

        HandBits leaves, drops; float look, leaf, drip, spark; bool crown, bloom, wet, lit; Vector3 mouth, foot; string forge = "", forgeIn = ""; float forgeAt; Walker walker;

        public static AirBits Here { get; private set; }
        /// <summary>For the checks: how many times leaves, drips and sparks were let go, and a way to have none.</summary>
        public int Fell { get; private set; }
        public int Petals { get; private set; }
        public int Dripped { get; private set; }
        /// <summary>Whether a tree of that name is in blossom: plum and peach.</summary>
        public static bool Blossoms(string tree) { return tree != null && tree.IndexOf("blossom", StringComparison.OrdinalIgnoreCase) >= 0; }
        bool plain;
        public int Sparked { get; private set; }
        [NonSerialized] public bool none;

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        static void Boot()
        {
            if (Application.isBatchMode || Here != null) return;
            var go = new GameObject("Bits in the air"); DontDestroyOnLoad(go); Here = go.AddComponent<AirBits>(); Here.none = Route.Flag("-noairbits"); Here.plain = Route.Flag("-nopetals");
        }

        void OnDestroy() { if (leaves != null) leaves.Forget(); if (drops != null) drops.Forget(); if (Here == this) Here = null; }

        void Update()
        {
            float now = Time.time; if (now >= look) { look = now + 0.6f; Look(); }
            if (!crown && !lit) return; if (leaves == null) { leaves = new HandBits(); drops = new HandBits(); }
            float wind = Weather.Here != null ? Weather.Here.FeltWind : 0.1f;
            if (crown && now >= leaf)
            {
                leaf = now + Mathf.Lerp(4.5f, 1.6f, wind) * (bloom ? 0.45f : 1f); string[] hue; if (Leaves.TryGetValue(TileStreamer.HereId ?? "", out hue))
                {
                    float turn = UnityEngine.Random.value * 6.283f; var at = foot + new Vector3(Mathf.Sin(turn), 0f, Mathf.Cos(turn)) * 4f; var blow = new Vector3(0.8f, 0f, 0.6f) * (0.2f + 2.2f * wind);
                    leaves.Throw(HandBits.Sort.Petals, at - blow * 2f + Vector3.up * 5.5f, blow + Vector3.down * (bloom ? 0.7f : 1.05f), 6f, 0.05f + 0.16f * wind, bloom ? 0.045f : 0.075f, bloom ? 10f : 8f, HandMesh.Ink(bloom ? "#f3c6d0" : hue[0]), HandMesh.Ink(bloom ? "#fff0f2" : hue[1]), foot.y); Fell++; if (bloom) Petals++; // small and light: they are longer on the way
                }
            }
            if (crown && wet && now >= drip)
            {
                drip = now + 0.22f; float turn = UnityEngine.Random.value * 6.283f, far = 1.5f + 5f * UnityEngine.Random.value;
                drops.Throw(HandBits.Sort.Drops, foot + new Vector3(Mathf.Sin(turn) * far, 4.5f, Mathf.Cos(turn) * far), Vector3.down * 0.3f, 0f, 0.03f, 0.014f, 1.6f, new Color(0.8f, 0.88f, 0.94f, 0f), new Color(0.8f, 0.88f, 0.94f, 0f), foot.y); Dripped++;
            }
            if (lit && now >= spark) { spark = now + UnityEngine.Random.Range(0.8f, 2.2f); leaves.Throw(HandBits.Sort.Embers, mouth, Vector3.up * 0.9f, 0.45f, 0.14f, 0.012f, 2.2f, new Color(2.4f, 1.1f, 0.3f, 1f), new Color(2f, 0.6f, 0.15f, 1f), mouth.y - 1f); Sparked++; }
        }

        void LateUpdate() { if (leaves == null) return; leaves.Draw(0); drops.Draw(0); }

        void Look()
        {
            crown = bloom = lit = false; if (walker == null) walker = FindAnyObjectByType<Walker>(); var land = Land.Now; if (none || walker == null || land == null || Underground.Now != null || walker.Flying) return; var you = walker.transform.position; var sky = Weather.Here;
            if (land.wilds != null && Leaves.ContainsKey(land.id) && !(sky != null && sky.Sheltered(you)))
            {
                int over = 0; for (int i = 0; i < 6 && over == 0; i++) { var p = you + (i == 0 ? Vector3.zero : Quaternion.Euler(0f, i * 72f, 0f) * Vector3.forward * 3.5f); for (float h = 3f; h < 13f && over == 0; h += 2.5f) { var tree = land.wilds.Crown(p + Vector3.up * h); if (tree == null) continue; over++; bloom = !plain && Blossoms(tree); } }
                crown = over > 0; foot = you; wet = sky != null && sky.Wet > 0.35f && sky.Falling < 0.05f && !LandColours.Snowy(you);
            }
            if (land.sites == null || DayClock.Now == null || !DayClock.Within(DayClock.Now.hour, 6f, 17f)) return;
            foreach (var s in land.sites.sites)
            {
                if (s.look != "forging" || (s.at - you).sqrMagnitude > 40f * 40f) continue;
                string id = s.id; if (forge != id || forgeIn != land.id) { if (Time.time < forgeAt) return; forgeAt = Time.time + 5f; var f = HandSpots.ForgeOf(s); if (!f.real) return; forge = id; forgeIn = land.id; mouth = f.mouth; }
                lit = true; return;
            }
        }
    }
}
