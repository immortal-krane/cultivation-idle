// The way people and beasts came through the grass (Shaders/Trail.hlsl): everyone Breeze knows of presses it down as they
// pass, and so does a sword flown low. It rises again by itself: nothing is updated but the ground stepped on.
using System.Collections.Generic;
using Unity.Collections;
using UnityEngine;

namespace AscendantDao.Game
{
    [DefaultExecutionOrder(60)] // after everyone has moved
    public sealed class Trail : MonoBehaviour
    {
        /// <summary>For measuring (-try notrail).</summary>
        public static bool Off;
        const int Side = 128, Ground = FollowCamera.Solid & ~(1 << 2);
        const float Cell = 0.25f, Step = 0.2f, Low = 3.5f; // a sword higher than Low over the ground stirs nothing
        static readonly int MapId = Shader.PropertyToID("_Trail"), NowId = Shader.PropertyToID("_TrailNow");

        sealed class Way { public Transform who; public Walker flier; public Vector3 last; }
        readonly List<Way> ways = new List<Way>();
        Texture2D map;
        NativeArray<Vector4> marks;
        bool pressed;

        static bool On { get { return !Off && Settings.Preset == 0; } }

        void OnEnable()
        {
            map = new Texture2D(Side, Side, TextureFormat.RGBAFloat, false, true) { name = "Trail", filterMode = FilterMode.Point, wrapMode = TextureWrapMode.Repeat, hideFlags = HideFlags.DontSave };
            marks = map.GetRawTextureData<Vector4>(); for (int i = 0; i < marks.Length; i++) marks[i] = Vector4.zero;
            map.Apply(false); Shader.SetGlobalTexture(MapId, map);
        }

        void OnDisable() { Shader.SetGlobalVector(NowId, Vector4.zero); if (map != null) Destroy(map); ways.Clear(); }

        void LateUpdate()
        {
            Shader.SetGlobalVector(NowId, new Vector4(Time.time, On ? 1f : 0f, 0, 0));
            if (!On) { ways.Clear(); return; }
            for (int i = ways.Count - 1; i >= 0; i--) if (ways[i].who == null || !ways[i].who.gameObject.activeInHierarchy) ways.RemoveAt(i);
            for (int i = 0; i < Breeze.Feet; i++)
            {
                float wide; var who = Breeze.FootAt(i, out wide); if (who == null || !who.gameObject.activeInHierarchy) continue;
                Way way = null; foreach (var w in ways) if (w.who == who) way = w;
                if (way == null) { ways.Add(new Way { who = who, flier = who.GetComponent<Walker>(), last = who.position }); continue; }
                Follow(way, wide);
            }
            if (pressed) { pressed = false; map.Apply(false); }
        }

        void Follow(Way way, float wide)
        {
            var p = way.who.position; var gone = p - way.last; gone.y = 0; float far = gone.magnitude;
            if (far > 6f) { way.last = p; return; } // set down somewhere else
            if (far < Step) return;
            var along = gone / far; float force = 1f; bool flying = way.flier != null && way.flier.Flying;
            // Only the land's own ground grows grass: not a bridge, a floor or a roof.
            RaycastHit hit;
            if (!Physics.Raycast(p + Vector3.up * 0.5f, Vector3.down, out hit, flying ? Low + 0.5f : 1.6f, Ground, QueryTriggerInteraction.Ignore) || !(hit.collider is TerrainCollider)) { way.last = p; return; }
            if (flying) { float high = Mathf.Max(0f, hit.distance - 0.5f); force = 0.85f * (1f - high / Low); wide = 1.1f + high * 0.35f; } // the wind under the sword, wider and softer the higher it is
            int steps = Mathf.Min(30, (int)(far / Step));
            for (int s = 1; s <= steps; s++) Press(way.last + along * (Step * s), along, wide, force);
            way.last += along * (Step * steps); way.last.y = p.y;
        }

        void Press(Vector3 at, Vector3 along, float wide, float force)
        {
            float now = Time.time;
            int x0 = Mathf.FloorToInt((at.x - wide) / Cell), x1 = Mathf.FloorToInt((at.x + wide) / Cell), z0 = Mathf.FloorToInt((at.z - wide) / Cell), z1 = Mathf.FloorToInt((at.z + wide) / Cell);
            for (int z = z0; z <= z1; z++)
                for (int x = x0; x <= x1; x++)
                {
                    float dx = (x + 0.5f) * Cell - at.x, dz = (z + 0.5f) * Cell - at.z, d = Mathf.Sqrt(dx * dx + dz * dz); if (d >= wide) continue;
                    float k = 1f - d / wide; k *= force * (2f - k); float side = 0.75f / Mathf.Max(d, 0.1f);
                    var press = new Vector2((along.x * 0.6f + dx * side) * k, (along.z * 0.6f + dz * side) * k);
                    int i = (z & (Side - 1)) * Side + (x & (Side - 1)); float page = ((x >> 7) & 2047) + ((z >> 7) & 2047) * 2048 + 1; var old = marks[i];
                    // A weaker press leaves a stronger one lying, as long as it still does.
                    if (old.w == page) { float left = Left(now - old.z); if ((old.x * old.x + old.y * old.y) * left * left > press.sqrMagnitude) continue; }
                    marks[i] = new Vector4(press.x, press.y, now, page); pressed = true;
                }
        }

        /// <summary>How much of a press is left after so many seconds: held a moment, past upright once, then still (Trail.hlsl).</summary>
        public static float Left(float age) { float a = Mathf.Max(0f, age - 0.6f); return Mathf.Exp(-1.3f * a) * Mathf.Cos(2.2f * a); }
    }
}
