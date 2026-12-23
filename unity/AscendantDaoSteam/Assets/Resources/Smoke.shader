// Smoke over the roofs at cooking hours (Hearths.cs): sixteen mouths at the most, fourteen puffs to each, all of it in one draw and
// worked out here from the clock. It leans with the same wind as the grass (Shaders/Breeze.hlsl). The mesh: a seed in position, the
// puff's corner in uv, and in uv2 which mouth it is of and its place in the line.
Shader "AscendantDao/Smoke"
{
    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" "Queue" = "Transparent+10" "RenderType" = "Transparent" "IgnoreProjector" = "True" }
        Pass
        {
            Tags { "LightMode" = "UniversalForward" }
            Blend One OneMinusSrcAlpha ZWrite Off Cull Off
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex Vert
            #pragma fragment Frag
            #include_with_pragmas "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Fog.hlsl"
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"
            #define MOST 16
            float4 _Breeze;       // which way (x, z), how strong, how far the gusts have gone (Breeze.cs)
            float4 _Mouth[MOST];  // where, and a number of its own
            float4 _Burn[MOST];   // how strong (0 to 1), how wide a puff begins, how dark (0 white, 1 soot), how high it climbs
            float _SmokeNow;
            struct Attributes { float3 seed : POSITION; float2 corner : TEXCOORD0; float2 which : TEXCOORD1; };
            struct Varyings { float4 cs : SV_POSITION; float2 uv : TEXCOORD0; half4 colour : TEXCOORD1; float fog : TEXCOORD2; };

            Varyings Vert(Attributes v)
            {
                Varyings o = (Varyings)0; o.cs = float4(0, 0, -2, 1); int i = (int)(v.which.x + 0.5); float4 at = _Mouth[i], burn = _Burn[i];
                if (burn.x < 0.01) return o;
                float gap = distance(at.xyz, _WorldSpaceCameraPos), seen = 1 - smoothstep(190, 240, gap); if (seen <= 0) return o;
                float age = frac(_SmokeNow / 9 + v.which.y + at.w), t = age * 9; float3 s = v.seed;
                float wind = 0.35 + 3.2 * _Breeze.z;                                  // metres a second, once it is clear of the roof
                float3 p = at.xyz + float3(0, burn.w * (1 - (1 - age) * (1 - age)) / (1 + 0.5 * _Breeze.z), 0);
                p.xz += _Breeze.xy * wind * t * smoothstep(0, 0.35, age) + (s.xz - 0.5) * (0.5 + 1.6 * age) + 0.25 * age * float2(sin(t * 0.9 + s.y * 20), cos(t * 0.7 + s.x * 20));
                float size = burn.y * (1 + 4.5 * age) * (0.75 + 0.5 * s.y), turn = s.x * 6.3 + t * (s.z - 0.5) * 0.5;
                float2 k = float2(cos(turn), sin(turn)), c = v.corner * 2 - 1, q = float2(c.x * k.x - c.y * k.y, c.x * k.y + c.y * k.x) * size;
                float3 to = normalize(_WorldSpaceCameraPos - p), side = normalize(cross(float3(0, 1, 0), to)), up = cross(to, side);
                o.cs = TransformWorldToHClip(p + side * q.x + up * q.y); o.uv = c; o.fog = ComputeFogFactor(o.cs.z);
                half3 day = SampleSH(float3(0, 1, 0)) + GetMainLight().color * 0.4;
                o.colour = half4(lerp(half3(0.78, 0.79, 0.80), half3(0.17, 0.16, 0.155), burn.z) * day, burn.x * seen * smoothstep(0, 0.12, age) * pow(1 - age, 1.4) * 0.42);
                return o;
            }

            half4 Frag(Varyings i) : SV_Target
            {
                half soft = saturate(1 - length(i.uv)), a = i.colour.a * soft * soft * (3 - 2 * soft);
                return half4(MixFog(i.colour.rgb, i.fog) * a, a);
            }
            ENDHLSL
        }
    }
}
