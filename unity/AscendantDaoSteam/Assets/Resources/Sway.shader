// What hangs in a street and swings in the wind: strung lanterns, the lantern on its post, a shop's banner. Put on by Sway.cs over the
// piece's own material while somebody is near, so everything else is lit as URP's Lit does. Whatever is below the hook leans with the wind
// (Breeze.hlsl) and swings back, the more the lower it hangs; its shadow goes with it.
// _DetailAlbedoMap_ST, which nothing here uses for its own purpose, says how: the way it swings (x, z), the hook's height, and how loose
// it hangs: under nought it is cloth, which ripples as well.
Shader "AscendantDao/Sway"
{
    Properties
    {
        _WorkflowMode("WorkflowMode", Float) = 1.0
        [MainTexture] _BaseMap("Albedo", 2D) = "white" {}
        [MainColor] _BaseColor("Color", Color) = (1,1,1,1)
        _Cutoff("Alpha Cutoff", Range(0.0, 1.0)) = 0.5
        _Smoothness("Smoothness", Range(0.0, 1.0)) = 0.5
        _SmoothnessTextureChannel("Smoothness texture channel", Float) = 0
        _Metallic("Metallic", Range(0.0, 1.0)) = 0.0
        _MetallicGlossMap("Metallic", 2D) = "white" {}
        _SpecColor("Specular", Color) = (0.2, 0.2, 0.2)
        _SpecGlossMap("Specular", 2D) = "white" {}
        _BumpScale("Scale", Float) = 1.0
        _BumpMap("Normal Map", 2D) = "bump" {}
        _Parallax("Scale", Float) = 0
        _OcclusionStrength("Strength", Range(0.0, 1.0)) = 1.0
        _OcclusionMap("Occlusion", 2D) = "white" {}
        [HDR] _EmissionColor("Color", Color) = (0,0,0)
        _EmissionMap("Emission", 2D) = "white" {}
        _DetailAlbedoMapScale("Scale", Float) = 1.0
        _DetailAlbedoMap("Its tiling and offset: how it hangs", 2D) = "linearGrey" {}
        _DetailNormalMapScale("Scale", Float) = 1.0
        [HideInInspector] _ClearCoatMask("_ClearCoatMask", Float) = 0.0
        [HideInInspector] _ClearCoatSmoothness("_ClearCoatSmoothness", Float) = 0.0
        _Cull("__cull", Float) = 2.0
    }
    HLSLINCLUDE
    #define _NORMALMAP 1
    #define _EMISSION 1
    #define _OCCLUSIONMAP 1
    #include "Packages/com.unity.render-pipelines.universal/Shaders/LitInput.hlsl"
    #include "Assets/Shaders/Breeze.hlsl"
    float3 Swung(float3 at)
    {
        float3 p = TransformObjectToWorld(at); float4 how = _DetailAlbedoMap_ST; float loose = abs(how.w), drop = max(0, how.z - p.y);
        float near = smoothstep(33, 26, distance(p, _WorldSpaceCameraPos)); // at rest before it is let go
        if (loose < 0.0001 || drop <= 0) return at;
        float t = _Time.y, gust = Gust(p.xz), own = dot(p.xz, float2(0.23, 0.31)); bool cloth = how.w < 0;
        float lean = gust * 0.9 + 0.5 * sin(t * (cloth ? 1.9 : 3.1) + own) * (0.35 + gust); if (cloth) lean += 0.22 * sin(t * 4.3 - drop * 2.6 + own) * (0.3 + gust);
        p.xz += how.xy * lean * loose * drop * (0.35 + 2 * _Breeze.z) * near; return TransformWorldToObject(p);
    }
    ENDHLSL
    SubShader
    {
        Tags { "RenderType" = "Opaque" "RenderPipeline" = "UniversalPipeline" "UniversalMaterialType" = "Lit" "IgnoreProjector" = "True" }
        LOD 300
        Pass
        {
            Name "ForwardLit"
            Tags { "LightMode" = "UniversalForward" }
            Cull [_Cull]
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex Vert
            #pragma fragment Frag
            #pragma multi_compile_local_fragment _ _METALLICSPECGLOSSMAP
            #pragma multi_compile _ _MAIN_LIGHT_SHADOWS _MAIN_LIGHT_SHADOWS_CASCADE _MAIN_LIGHT_SHADOWS_SCREEN
            #pragma multi_compile _ _ADDITIONAL_LIGHTS_VERTEX _ADDITIONAL_LIGHTS
            #pragma multi_compile_fragment _ _ADDITIONAL_LIGHT_SHADOWS
            #pragma multi_compile_fragment _ _REFLECTION_PROBE_BLENDING
            #pragma multi_compile_fragment _ _REFLECTION_PROBE_BOX_PROJECTION
            #pragma multi_compile_fragment _ _REFLECTION_PROBE_ATLAS
            #pragma multi_compile_fragment _ _SHADOWS_SOFT _SHADOWS_SOFT_LOW _SHADOWS_SOFT_MEDIUM _SHADOWS_SOFT_HIGH
            #pragma multi_compile_fragment _ _SCREEN_SPACE_OCCLUSION
            #pragma multi_compile _ _CLUSTER_LIGHT_LOOP
            #pragma multi_compile _ LOD_FADE_CROSSFADE
            #include_with_pragmas "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Fog.hlsl"
            #include_with_pragmas "Packages/com.unity.render-pipelines.universal/ShaderLibrary/ProbeVolumeVariants.hlsl"
            #include "Packages/com.unity.render-pipelines.universal/Shaders/LitForwardPass.hlsl"
            Varyings Vert(Attributes a) { a.positionOS.xyz = Swung(a.positionOS.xyz); return LitPassVertex(a); }
            half4 Frag(Varyings i) : SV_Target
            {
                SurfaceData surface; InitializeStandardLitSurfaceData(i.uv, surface);
                #ifdef LOD_FADE_CROSSFADE
                    LODFadeCrossFade(i.positionCS);
                #endif
                InputData data; InitializeInputData(i, surface.normalTS, data); InitializeBakedGIData(i, data);
                half4 colour = UniversalFragmentPBR(data, surface); return half4(MixFog(colour.rgb, data.fogCoord), 1);
            }
            ENDHLSL
        }
        Pass
        {
            Name "ShadowCaster"
            Tags { "LightMode" = "ShadowCaster" }
            ZWrite On ZTest LEqual ColorMask 0 Cull [_Cull]
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex Vert
            #pragma fragment Frag
            #pragma multi_compile_vertex _ _CASTING_PUNCTUAL_LIGHT_SHADOW
            #include "Packages/com.unity.render-pipelines.universal/Shaders/ShadowCasterPass.hlsl"
            Varyings Vert(Attributes a) { a.positionOS.xyz = Swung(a.positionOS.xyz); return ShadowPassVertex(a); }
            half4 Frag(Varyings i) : SV_Target { return 0; }
            ENDHLSL
        }
        Pass
        {
            Name "DepthOnly"
            Tags { "LightMode" = "DepthOnly" }
            ZWrite On ColorMask R Cull [_Cull]
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex Vert
            #pragma fragment Frag
            #pragma multi_compile _ LOD_FADE_CROSSFADE
            #include "Packages/com.unity.render-pipelines.universal/Shaders/DepthOnlyPass.hlsl"
            Varyings Vert(Attributes a) { a.position.xyz = Swung(a.position.xyz); return DepthOnlyVertex(a); }
            half4 Frag(Varyings i) : SV_Target { return DepthOnlyFragment(i); }
            ENDHLSL
        }
        Pass
        {
            Name "DepthNormals"
            Tags { "LightMode" = "DepthNormals" }
            ZWrite On Cull [_Cull]
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex Vert
            #pragma fragment Frag
            #pragma multi_compile _ LOD_FADE_CROSSFADE
            #pragma multi_compile_fragment _ _GBUFFER_NORMALS_OCT
            #include "Packages/com.unity.render-pipelines.universal/Shaders/LitDepthNormalsPass.hlsl"
            Varyings Vert(Attributes a) { a.positionOS.xyz = Swung(a.positionOS.xyz); return DepthNormalsVertex(a); }
            void Frag(Varyings i, out half4 normal : SV_Target0) { DepthNormalsFragment(i, normal); }
            ENDHLSL
        }
    }
}
