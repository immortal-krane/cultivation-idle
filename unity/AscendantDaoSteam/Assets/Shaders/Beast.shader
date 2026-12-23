// The beasts of the hunting grounds that have no bones: the painted picture in soft light, bent by their own gait (Beast.hlsl).
// Where the figures' shader has joined, its steps of light and thin edge are used here too (_Shade, Shade.cs). No gloss.
// Materials: Editor/Monsters.cs. Each living beast has its own copy while it is there (Beast.cs).
Shader "AscendantDao/Beast"
{
    Properties
    {
        [MainTexture] _BaseMap ("Picture", 2D) = "white" {}
        [MainColor] _BaseColor ("Tint", Color) = (1, 1, 1, 1)
        _Lo ("Box, least", Vector) = (-0.5, 0, -0.5, 0)
        _Size ("Box, size", Vector) = (1, 1, 1, 0)
        _Go ("Stride, going, faded, plan", Vector) = (0, 0, 0, 0)
        _Glow ("Own light", Color) = (0, 0, 0, 0)
    }
    SubShader
    {
        Tags { "RenderType" = "Opaque" "RenderPipeline" = "UniversalPipeline" "UniversalMaterialType" = "Lit" "IgnoreProjector" = "True" }
        Cull Off

        Pass
        {
            Name "ForwardLit"
            Tags { "LightMode" = "UniversalForward" }
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex Vert
            #pragma fragment Frag
            #pragma multi_compile _ _MAIN_LIGHT_SHADOWS _MAIN_LIGHT_SHADOWS_CASCADE _MAIN_LIGHT_SHADOWS_SCREEN
            #pragma multi_compile _ _ADDITIONAL_LIGHTS
            #pragma multi_compile _ _CLUSTER_LIGHT_LOOP
            #pragma multi_compile_fragment _ _SHADOWS_SOFT _SHADOWS_SOFT_LOW _SHADOWS_SOFT_MEDIUM _SHADOWS_SOFT_HIGH
            #include_with_pragmas "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Fog.hlsl"
            #include "Beast.hlsl"
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"
            float4 _Shade, _Night; // Shade.hlsl's own, said here too
            struct Attributes { float4 positionOS : POSITION; float3 normalOS : NORMAL; float2 uv : TEXCOORD0; };
            struct Varyings { float4 positionCS : SV_POSITION; float3 positionWS : TEXCOORD0; float3 normalWS : TEXCOORD1; float3 uv : TEXCOORD2; };

            Varyings Vert(Attributes v)
            {
                Varyings o; o.positionWS = TransformObjectToWorld(Bend(v.positionOS.xyz)); o.positionCS = TransformWorldToHClip(o.positionWS);
                o.normalWS = TransformObjectToWorldNormal(v.normalOS); o.uv = float3(TRANSFORM_TEX(v.uv, _BaseMap), ComputeFogFactor(o.positionCS.z)); return o;
            }

            float Fall(float c, float much) { return lerp(saturate(c), 0.36 * smoothstep(0.02, 0.16, c) + 0.5 * smoothstep(0.5, 0.72, c) + 0.14 * smoothstep(0.72, 1, c), much); }

            half4 Frag(Varyings i, bool front : SV_IsFrontFace) : SV_Target
            {
                Fade(i.positionCS);
                half3 albedo = SAMPLE_TEXTURE2D(_BaseMap, sampler_BaseMap, i.uv.xy).rgb * _BaseColor.rgb;
                float3 n = i.normalWS; n = dot(n, n) > 0.0001 ? normalize(n) : float3(0, 1, 0); if (!front) n = -n;
                float3 view = GetWorldSpaceNormalizeViewDir(i.positionWS); float far = distance(i.positionWS, _WorldSpaceCameraPos);
                Light sun = GetMainLight(TransformWorldToShadowCoord(i.positionWS), i.positionWS, 1); half3 day = sun.color * sun.shadowAttenuation, sky = SampleSH(n);
                half3 light = sky + day * Fall(dot(n, sun.direction), _Shade.x) + _Night.rgb * (0.55 + 0.45 * saturate(dot(n, view)));
                #if defined(_ADDITIONAL_LIGHTS)
                    InputData inputData = (InputData)0; inputData.positionWS = i.positionWS; inputData.normalizedScreenSpaceUV = GetNormalizedScreenSpaceUV(i.positionCS);
                    uint pixelLightCount = GetAdditionalLightsCount();
                    LIGHT_LOOP_BEGIN(pixelLightCount)
                        Light l = GetAdditionalLight(lightIndex, i.positionWS);
                        light += l.color * l.distanceAttenuation * Fall(dot(n, l.direction), _Shade.x * 0.7);
                    LIGHT_LOOP_END
                #endif
                float edge = smoothstep(0.58, 0.92, 1 - saturate(dot(n, view))) * _Shade.y * (1 - smoothstep(30, 55, far));
                half3 rim = edge * (day * (0.25 + 0.75 * saturate(-dot(view, sun.direction))) * saturate(dot(n, sun.direction) * 0.5 + 0.6) + sky * 0.35);
                half3 c = albedo * (light + _Glow.rgb) + (albedo + 0.05) * rim;
                return half4(MixFog(c, i.uv.z), 1);
            }
            ENDHLSL
        }
        Pass
        {
            Name "ShadowCaster"
            Tags { "LightMode" = "ShadowCaster" }
            ZWrite On ZTest LEqual ColorMask 0
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex Vert
            #pragma fragment Frag
            #pragma multi_compile_vertex _ _CASTING_PUNCTUAL_LIGHT_SHADOW
            #include "Beast.hlsl"
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Shadows.hlsl"
            float3 _LightDirection, _LightPosition;
            struct Attributes { float4 positionOS : POSITION; float3 normalOS : NORMAL; };
            float4 Vert(Attributes v) : SV_POSITION
            {
                float3 p = TransformObjectToWorld(Bend(v.positionOS.xyz)), n = TransformObjectToWorldNormal(v.normalOS);
                #if _CASTING_PUNCTUAL_LIGHT_SHADOW
                    float3 to = normalize(_LightPosition - p);
                #else
                    float3 to = _LightDirection;
                #endif
                return ApplyShadowClamping(TransformWorldToHClip(ApplyShadowBias(p, n, to)));
            }
            half4 Frag(float4 cs : SV_POSITION) : SV_Target { Fade(cs); return 0; }
            ENDHLSL
        }
        Pass
        {
            Name "DepthOnly"
            Tags { "LightMode" = "DepthOnly" }
            ZWrite On ColorMask R
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex Vert
            #pragma fragment Frag
            #include "Beast.hlsl"
            float4 Vert(float4 p : POSITION) : SV_POSITION { return TransformObjectToHClip(Bend(p.xyz)); }
            half Frag(float4 cs : SV_POSITION) : SV_Target { Fade(cs); return cs.z; }
            ENDHLSL
        }
        Pass
        {
            Name "DepthNormals"
            Tags { "LightMode" = "DepthNormals" }
            ZWrite On
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex Vert
            #pragma fragment Frag
            #include "Beast.hlsl"
            struct Attributes { float4 positionOS : POSITION; float3 normalOS : NORMAL; };
            struct Varyings { float4 positionCS : SV_POSITION; float3 normalWS : TEXCOORD0; };
            Varyings Vert(Attributes v) { Varyings o; o.positionCS = TransformObjectToHClip(Bend(v.positionOS.xyz)); o.normalWS = TransformObjectToWorldNormal(v.normalOS); return o; }
            half4 Frag(Varyings i, bool front : SV_IsFrontFace) : SV_Target
            {
                Fade(i.positionCS); float3 n = i.normalWS; n = dot(n, n) > 0.0001 ? normalize(n) : float3(0, 1, 0); return half4(front ? n : -n, 0);
            }
            ENDHLSL
        }
    }
}
