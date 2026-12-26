// What falls out of the sky: rain, snow, blown sand or ash (Weather.cs says which). One mesh of loose quads, placed here
// in a box that stays round the camera, so nothing is simulated. Nothing is drawn lower than the roof or ground under
// it (_Ceil, a metre a texel, round and round), which is what shelters a porch. A quarter of the quads are the rings
// where drops land.
Shader "AscendantDao/Fall"
{
    Properties
    {
        _Look ("Speed, width, length, wander", Vector) = (11, 0.011, 0.55, 0)
        _Tint ("Colour", Color) = (0.82, 0.88, 0.94, 0.34)
        _Fall ("How hard", Range(0, 1)) = 0
        _Wind ("Wind (m/s)", Vector) = (0, 0, 0, 0)
        _Blown ("How far it has carried (m)", Vector) = (0, 0, 0, 0)
    }
    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" "Queue" = "Transparent+50" "RenderType" = "Transparent" }
        Pass
        {
            Tags { "LightMode" = "UniversalForward" }
            Blend SrcAlpha OneMinusSrcAlpha
            ZWrite Off
            Cull Off
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex Vert
            #pragma fragment Frag
            #pragma multi_compile_fog
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"

            CBUFFER_START(UnityPerMaterial)
                float4 _Look, _Wind, _Blown;
                half4 _Tint;
                float _Fall;
            CBUFFER_END
            Texture2D<float> _Ceil;

            static const float3 Wide = float3(34, 18, 34); // Weather.cs wraps the wind's carry at 34

            struct Attributes { float3 seed : POSITION; float3 corner : TEXCOORD0; };
            struct Varyings { float4 cs : SV_POSITION; float4 uv : TEXCOORD0; half4 c : TEXCOORD1; float fog : TEXCOORD2; };

            float Ceiling(float2 p) { int2 c = int2(floor(p)) & 63; return _Ceil.Load(int3(c, 0)); }

            Varyings Vert(Attributes a)
            {
                Varyings o = (Varyings)0; o.cs = float4(0, 0, -2, 1); // out of sight unless it is placed
                float3 eye = _WorldSpaceCameraPos, seed = a.seed; float own = frac(seed.x * 91.7 + seed.y * 37.3 + seed.z * 11.9);
                if (own > _Fall) return o;
                bool slow = _Look.x < 5; float3 Box = slow ? Wide * 0.5 : Wide; // what drifts is small: closer together, and not seen so far
                float2 corner = a.corner.xy - float2(0.5, 0); float t = _Time.y; float3 p; half alpha;
                if (a.corner.z > 0.5)
                {
                    if (slow) return o; // only rain splashes
                    // A ring that spreads and fades, each time somewhere else.
                    float life = t * 2.6 + own * 17, n = floor(life), age = life - n;
                    float2 q = frac(seed.xz + n * float2(0.618, 0.755)) * 20;
                    q = eye.xz + (frac((q - eye.xz) / 20) - 0.5) * 20;
                    p = float3(q.x, Ceiling(q) + 0.03, q.y); float r = 0.012 + age * 0.05;
                    p.xz += (a.corner.xy * 2 - 1) * r; alpha = (1 - age) * 0.6;
                }
                else
                {
                    float speed = _Look.x * (0.85 + 0.3 * own); float3 v = float3(_Wind.x, -speed, _Wind.z);
                    float3 q = seed * Box + float3(_Blown.x, -speed * t, _Blown.z); q.xz += _Look.w * float2(sin(t * 0.9 + own * 40), cos(t * 0.7 + own * 63));
                    p = eye + (frac((q - eye) / Box) - 0.5) * Box + float3(0, slow ? 1.5 : 4, 0);
                    float roof = Ceiling(p.xz); if (p.y < roof) return o;
                    float3 to = p - eye; float d = length(to); float3 along = normalize(v), across = normalize(cross(along, to));
                    bool streak = _Look.z > 4 * _Look.y; float one = streak ? 0.6 + 0.8 * frac(own * 57.3) : 1, thin = _Look.y * one, wide = max(thin, d * 0.0011); // each a little its own; never thinner than a pixel or so, only fainter
                    p += across * corner.x * wide * 2 + -along * corner.y * _Look.z * one; p.y = max(p.y, roof);
                    alpha = saturate(streak ? (d - 1) / 3.5 : (d - 0.8) / 1.2) * saturate(slow ? (8.5 - d) / 3 : (16 - d) / 6) * thin / wide;
                }
                o.cs = TransformWorldToHClip(p); o.uv = float4(a.corner.xy * 2 - 1, a.corner.z, _Look.z / _Look.y);
                Light sun = GetMainLight(); half3 lit = _Tint.rgb * (SampleSH(half3(0, 1, 0)) * 0.9 + sun.color * 0.25 + 0.04);
                o.c = half4(lit, _Tint.a * alpha); o.fog = ComputeFogFactor(o.cs.z);
                return o;
            }

            half4 Frag(Varyings i) : SV_Target
            {
                half a = i.c.a;
                if (i.uv.z > 0.5) { float r = length(i.uv.xy); a *= smoothstep(0.55, 0.8, r) * smoothstep(1, 0.85, r); } // a ring
                else if (i.uv.w < 4) a *= smoothstep(1, 0.4, length(i.uv.xy)); // a flake
                else a *= (1 - i.uv.x * i.uv.x) * (1 - i.uv.y * i.uv.y); // a streak
                return half4(MixFog(i.c.rgb, i.fog), a);
            }
            ENDHLSL
        }
    }
}
