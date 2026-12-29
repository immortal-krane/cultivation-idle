// The wind over everything that grows (Shaders/Breeze.hlsl): which way it blows, how strong, and who is walking through
// the grass. A light air always stirs; the weather's own wind comes on top.
using System.Collections.Generic;
using UnityEngine;

namespace AscendantDao.Game
{
    [ExecuteAlways]
    public sealed class Breeze : MonoBehaviour
    {
        const int Most = 8;
        static readonly int WindId = Shader.PropertyToID("_Breeze"), FeetId = Shader.PropertyToID("_Feet"), CountId = Shader.PropertyToID("_FeetCount"), StillId = Shader.PropertyToID("_StillTrees"), TightId = Shader.PropertyToID("_TightLeaves");

        struct Foot { public Transform at; public float wide; }
        static readonly List<Foot> feet = new List<Foot>();
        readonly Vector4[] sent = new Vector4[Most];

        /// <summary>The steady stir on a still day, and the wind at its strongest.</summary>
        public float least = 0.16f, full = 0.9f;
        /// <summary>The way it blows, degrees (Unity's yaw): the way the rain is driven (Weather.cs).</summary>
        public float toward = 53f;
        /// <summary>For the checks: a wind held at so much, 0 to 1, whatever the weather. Under 0: the weather's own.</summary>
        public static float Held = -1f;
        float travelled, strength;

        /// <summary>Someone the grass bows away from.</summary>
        public static void Walks(Transform who, float wide) { Leaves(who); feet.Add(new Foot { at = who, wide = wide }); }
        public static void Leaves(Transform who) { feet.RemoveAll(f => f.at == null || f.at == who); }

        internal static int Feet { get { return feet.Count; } }
        internal static Transform FootAt(int i, out float wide) { wide = feet[i].wide; return feet[i].at; }

        void OnEnable() { Shader.SetGlobalFloat(StillId, Route.Flag("-stilltrees") ? 1f : 0f); Shader.SetGlobalFloat(TightId, Route.Flag("-tightleaves") ? 1f : 0f); strength = least; Send(); if (Application.isPlaying && GetComponent<NearGrass>() == null) gameObject.AddComponent<NearGrass>(); if (Application.isPlaying && GetComponent<Trail>() == null) gameObject.AddComponent<Trail>(); }
        void OnDisable() { Shader.SetGlobalVector(WindId, Vector4.zero); Shader.SetGlobalFloat(CountId, 0f); }

        void LateUpdate() { Send(); }

        void Send()
        {
            float dt = Application.isPlaying ? Time.deltaTime : 0f, wind = Held >= 0f ? Held : Weather.Here != null ? Weather.Here.FeltWind : 0f;
            bool held = Application.isPlaying && School.AirHeld; /* a door in Kunlun is held shut: nothing stirs */ strength = Mathf.Lerp(strength, held ? 0f : Mathf.Lerp(least, full, wind), 1f - Mathf.Exp((held ? -3f : -0.5f) * dt)); travelled = Mathf.Repeat(travelled + (held ? 0f : 2.2f + 9f * strength) * dt, 20000f);
            float a = toward * Mathf.Deg2Rad; Shader.SetGlobalVector(WindId, new Vector4(Mathf.Sin(a), Mathf.Cos(a), strength, travelled));
            int n = 0; for (int i = 0; i < feet.Count && n < Most; i++) { var t = feet[i].at; if (t == null || !t.gameObject.activeInHierarchy) continue; var p = t.position; sent[n++] = new Vector4(p.x, p.y, p.z, feet[i].wide); }
            Shader.SetGlobalVectorArray(FeetId, sent); Shader.SetGlobalFloat(CountId, n);
        }
    }
}
