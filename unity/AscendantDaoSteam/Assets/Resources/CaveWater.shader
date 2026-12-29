// Still water under the ground: dark, with the lamps in it and a little of the lit rock round it, and no sky. The ponds outside wear
// Unity's own shiny material, which mirrors the day's sky wherever it lies: down here that shone like a hole into daylight.
// Put on by CaveWater.cs as a cavern comes in.
Shader "AscendantDao/CaveWater"
{
    Properties { _BaseColor ("Water", Color) = (0.18, 0.28, 0.26, 1) }
    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" "RenderType" = "Opaque" "Queue" = "Geometry" }
        HLSLINCLUDE
        #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
        CBUFFER_START(UnityPerMaterial)
            float4 _BaseColor;
        CBUFFER_END
        float _CaveRun; // 1: the surface moves along (CaveWater.Run)
        struct A { float4 v : POSITION; };
        struct V { float4 cs : SV_POSITION; float3 ws : TEXCOORD0; float fog : TEXCOORD1; float3 along : TEXCOORD2; };
        V Vert(A i) { V o; o.ws = TransformObjectToWorld(i.v.xyz); o.cs = TransformWorldToHClip(o.ws); o.fog = ComputeFogFactor(o.cs.z); o.along = TransformObjectToWorldDir(float3(0, 0, 1)); return o; }
        ENDHLSL
        Pass
        {
            Name "ForwardLit"
            Tags { "LightMode" = "UniversalForward" }
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex Vert
            #pragma fragment Frag
            #pragma multi_compile _ _ADDITIONAL_LIGHTS
            #pragma multi_compile _ _CLUSTER_LIGHT_LOOP
            #include_with_pragmas "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Fog.hlsl"
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"
            #include "Assets/Shaders/Rock.hlsl"

            half4 Frag(V i) : SV_Target
            {
                float3 p = i.ws, view = GetWorldSpaceNormalizeViewDir(p); float away = distance(p, _WorldSpaceCameraPos);
                // Hardly a ripple, and none far off, where it would only flicker.
                // And it is carried slowly along the cavern (the sheet's own +Z), about a hand a second.
                float2 g = p.xz - i.along.xz * (_CaveRun * _Time.y * 0.12);
                float3 q = float3(g.x * 1.7 + _Time.y * 0.11, _Time.y * 0.16, g.y * 1.7); float e = 0.12, h = RockNoise(q), calm = 0.05 * saturate(1.3 - away / 24);
                float3 n = normalize(float3((h - RockNoise(q + float3(e, 0, 0))) / e * calm, 1, (h - RockNoise(q + float3(0, 0, e))) / e * calm));
                float mirror = 0.02 + 0.98 * pow(1 - saturate(dot(n, view)), 5); // how much of what is over it shows in it, more the flatter one looks
                half3 light = SampleSH(n), about = light, shine = 0;
                #if defined(_ADDITIONAL_LIGHTS)
                    InputData inputData = (InputData)0; inputData.positionWS = p; inputData.normalizedScreenSpaceUV = GetNormalizedScreenSpaceUV(i.cs);
                    uint pixelLightCount = GetAdditionalLightsCount();
                    LIGHT_LOOP_BEGIN(pixelLightCount)
                        Light l = GetAdditionalLight(lightIndex, p); half3 comes = l.color * l.distanceAttenuation; float glint = saturate(dot(n, normalize(l.direction + view)));
                        light += comes * saturate(dot(n, l.direction)) * 0.5; about += comes * 0.5;
                        shine += comes * (pow(glint, 420) * 3 + pow(glint, 60) * 0.12);
                    LIGHT_LOOP_END
                #endif
                // `about`: the rock round it, as bright as the lamps make it here. The 0.12 is what keeps a pool from being a black hole where no lamp reaches.
                half3 c = _BaseColor.rgb * (light + 0.12) + RockMid * about * mirror + min(shine, 4);
                return half4(MixFog(c, i.fog), 1);
            }
            ENDHLSL
        }
        Pass
        {
            Name "DepthOnly"
            Tags { "LightMode" = "DepthOnly" }
            ColorMask R
            HLSLPROGRAM
            #pragma vertex Vert
            #pragma fragment Frag
            half Frag(V i) : SV_Target { return i.cs.z; }
            ENDHLSL
        }
        Pass
        {
            Name "DepthNormals"
            Tags { "LightMode" = "DepthNormals" }
            HLSLPROGRAM
            #pragma vertex Vert
            #pragma fragment Frag
            half4 Frag(V i) : SV_Target { return half4(0, 1, 0, 0); }
            ENDHLSL
        }
    }
}
