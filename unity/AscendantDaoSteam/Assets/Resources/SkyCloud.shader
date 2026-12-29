// Clouds one can fly into (SkyClouds.cs): each is a heap of soft round puffs, flat below and rounded above, drawn from far to near
// in one draw. A puff lets go of the eye before the eye can touch it, and fades where a mountain stands in it, so nothing is
// ever cut by an edge; the whiteness inside a cloud is the air's own haze (DayLight.cs), not these. No picture.
Shader "AscendantDao/SkyCloud"
{
    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" "Queue" = "Transparent+2" "RenderType" = "Transparent" "IgnoreProjector" = "True" }
        Pass
        {
            Tags { "LightMode" = "UniversalForward" }
            Blend One OneMinusSrcAlpha ZWrite Off Cull Off
            HLSLPROGRAM
            #pragma target 4.5
            #pragma vertex Vert
            #pragma fragment Frag
            #pragma multi_compile_fog
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/DeclareDepthTexture.hlsl"
            #include "Assets/Shaders/LandTint.hlsl"

            struct Puff { float4 at; float4 look; }; // where and how wide | how thick, how high in its cloud (0 to 1; 2 blown sand, which has sand's colour), a number of its own, 1 for a wisp close by
            StructuredBuffer<Puff> _Puffs;
            float _Stormy; // how dark they are below
            float4 _FromAbove, _FromBelow; // the light in the shade, from the sky and from the ground

            struct V { float4 cs : SV_POSITION; float2 uv : TEXCOORD0; nointerpolation float4 look : TEXCOORD1; float3 ws : TEXCOORD2; float2 fogWide : TEXCOORD3; };

            V Vert(uint id : SV_VertexID)
            {
                static const float2 Corner[6] = { float2(-1, -1), float2(-1, 1), float2(1, 1), float2(-1, -1), float2(1, 1), float2(1, -1) };
                V o; Puff p = _Puffs[id / 6]; float2 c = Corner[id % 6];
                float3 right = UNITY_MATRIX_V[0].xyz, up = UNITY_MATRIX_V[1].xyz; // the camera's own ways: it never rolls, so neither do they
                o.ws = p.at.xyz + (right * c.x + up * c.y * lerp(0.85, 0.4, p.look.w)) * p.at.w;
                o.cs = TransformWorldToHClip(o.ws); o.uv = c; o.look = p.look; o.fogWide = float2(ComputeFogFactor(o.cs.z), p.at.w); return o;
            }

            half4 Frag(V i) : SV_Target
            {
                float r = length(i.uv); if (r >= 1) discard;
                float own = i.look.z * 61.7, t = _Time.y * 0.035;
                float torn = SnowNoise(i.uv * 2.1 + own + t) * 0.62 + SnowNoise(i.uv * 5.3 - own - t * 1.7) * 0.38;
                float body = smoothstep(0.02, 0.55, 1 - r - (1 - torn) * 0.42), eye = i.cs.w, wide = i.fogWide.y;
                float behind = LinearEyeDepth(SampleSceneDepth(GetNormalizedScreenSpaceUV(i.cs)), _ZBufferParams) - eye;
                float soft = saturate(behind / max(2, wide * 0.6)), near = i.look.w > 0.5 ? smoothstep(3, 12, eye) : smoothstep(wide * 0.3, wide * 1.3, eye);
                float a = body * soft * near * i.look.x; clip(a - 0.003);

                Light sun = GetMainLight(); float3 right = UNITY_MATRIX_V[0].xyz, up = UNITY_MATRIX_V[1].xyz, to = UNITY_MATRIX_V[2].xyz;
                float3 n = normalize(right * i.uv.x + up * i.uv.y + to * sqrt(saturate(1 - r * r)) + float3(0, 0.35, 0));
                float high = saturate(i.look.y + i.uv.y * 0.22 + (torn - 0.5) * 0.3), wrap = saturate(dot(n, sun.direction) * 0.6 + 0.4);
                float rim = pow(saturate(dot(-to, sun.direction)), 4) * (1 - body) * 0.5; // thin edges shine, looking toward the sun
                float3 c = lerp(lerp(half3(0.64, 0.68, 0.74), half3(0.42, 0.48, 0.58), _Stormy), half3(0.80, 0.82, 0.85), smoothstep(0.1, 0.8, high)) * lerp(1, lerp(0.5, 0.8, high), _Stormy);
                wrap = lerp(lerp(0.6, 1, wrap), wrap, _Stormy); // a fair day's cloud lets the light through: its far side is never dark, only a storm's
                if (i.look.y > 1.5) c *= half3(1.0, 0.80, 0.56);
                c *= sun.color * (wrap * 0.8 + rim) + lerp(_FromBelow.rgb, _FromAbove.rgb, n.y * 0.5 + 0.5) * 0.8;
                return half4(MixFog(c, i.fogWide.x) * a, a);
            }
            ENDHLSL
        }
    }
}
