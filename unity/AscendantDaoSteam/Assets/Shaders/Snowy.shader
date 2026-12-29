// URP's Lit shader with snow lying on what faces up, as high as each region says (LandTint.hlsl): roofs and trees wear it.
// Away from snow it draws as Lit does. The properties and the other passes are Lit's; the forward pass is made from
// URP's Lit.shader without what this game never uses (parallax, detail maps, lightmaps, decals). If URP is upgraded, compare the two.
// Two of Lit's own numbers that nothing else here uses: _Parallax 1 says that the picture's alpha marks where snow may lie,
// _ClearCoatMask 1 that this is a plant, whose leaves have two sides; 2 a bush, which the window through leaves takes whole or not at all. _ClearCoatSmoothness: how far they stir in the wind, metres;
// over 0.1 for a tree of one piece, where only what is away from the trunk moves.
// _DetailAlbedoMap's tiling and offset, for a tree that bends as a whole (Breeze.hlsl, Lean): its model's height, -, how far, where its foot is (FoothillsPlants.cs).
// _DetailAlbedoMapScale 2 that its model's corners have colours of their own. _DetailNormalMapScale 2 that all of it is bark, which wears moss (Bark.hlsl).
Shader "AscendantDao/Snowy"
{
    Properties
    {
        // Specular vs Metallic workflow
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

        [ToggleOff] _SpecularHighlights("Specular Highlights", Float) = 1.0
        [ToggleOff] _EnvironmentReflections("Environment Reflections", Float) = 1.0
        [ToggleOff] _ScreenSpaceReflections("Screen Space Reflections", Float) = 1.0
        [ToggleOff] _ScreenSpaceReflectionsContributeTransparent("Screen Space Reflections Contribute Transparent", Float) = 1.0

        _BumpScale("Scale", Float) = 1.0
        _BumpMap("Normal Map", 2D) = "bump" {}

        _Parallax("Snow only where the picture says", Range(0, 1)) = 0
        _ParallaxMap("Height Map", 2D) = "black" {}

        _OcclusionStrength("Strength", Range(0.0, 1.0)) = 1.0
        _OcclusionMap("Occlusion", 2D) = "white" {}

        [HDR] _EmissionColor("Color", Color) = (0,0,0)
        _EmissionMap("Emission", 2D) = "white" {}

        _DetailMask("Detail Mask", 2D) = "white" {}
        _DetailAlbedoMapScale("Scale", Range(0.0, 2.0)) = 1.0
        _DetailAlbedoMap("Detail Albedo x2", 2D) = "linearGrey" {}
        _DetailNormalMapScale("Scale", Range(0.0, 2.0)) = 1.0
        [Normal] _DetailNormalMap("Normal Map", 2D) = "bump" {}

        // SRP batching compatibility for Clear Coat (Not used in Lit)
        [HideInInspector] _ClearCoatMask("_ClearCoatMask", Float) = 0.0
        [HideInInspector] _ClearCoatSmoothness("_ClearCoatSmoothness", Float) = 0.0

        // Blending state
        _Surface("__surface", Float) = 0.0
        _Blend("__blend", Float) = 0.0
        _Cull("__cull", Float) = 2.0
        [ToggleUI] _AlphaClip("__clip", Float) = 0.0
        [HideInInspector] _SrcBlend("__src", Float) = 1.0
        [HideInInspector] _DstBlend("__dst", Float) = 0.0
        [HideInInspector] _SrcBlendAlpha("__srcA", Float) = 1.0
        [HideInInspector] _DstBlendAlpha("__dstA", Float) = 0.0
        [HideInInspector] _ZWrite("__zw", Float) = 1.0
        [HideInInspector] _BlendModePreserveSpecular("_BlendModePreserveSpecular", Float) = 1.0
        [HideInInspector] _AlphaToMask("__alphaToMask", Float) = 0.0
        [HideInInspector] _AddPrecomputedVelocity("_AddPrecomputedVelocity", Float) = 0.0
        [HideInInspector] _XRMotionVectorsPass("_XRMotionVectorsPass", Float) = 1.0

        [ToggleUI] _ReceiveShadows("Receive Shadows", Float) = 1.0
        // Editmode props
        _QueueOffset("Queue offset", Float) = 0.0

        // ObsoleteProperties
        [HideInInspector] _MainTex("BaseMap", 2D) = "white" {}
        [HideInInspector] _Color("Base Color", Color) = (1, 1, 1, 1)
        [HideInInspector] _GlossMapScale("Smoothness", Float) = 0.0
        [HideInInspector] _Glossiness("Smoothness", Float) = 0.0
        [HideInInspector] _GlossyReflections("EnvironmentReflections", Float) = 0.0

        [HideInInspector][NoScaleOffset]unity_Lightmaps("unity_Lightmaps", 2DArray) = "" {}
        [HideInInspector][NoScaleOffset]unity_LightmapsInd("unity_LightmapsInd", 2DArray) = "" {}
        [HideInInspector][NoScaleOffset]unity_ShadowMasks("unity_ShadowMasks", 2DArray) = "" {}
    }

    SubShader
    {
        Tags { "RenderType" = "Opaque" "RenderPipeline" = "UniversalPipeline" "UniversalMaterialType" = "Lit" "IgnoreProjector" = "True" }
        LOD 300

        Pass
        {
            // Lightmode matches the ShaderPassName set in UniversalRenderPipeline.cs. SRPDefaultUnlit and passes with
            // no LightMode tag are also rendered by Universal Render Pipeline
            Name "ForwardLit"
            Tags
            {
                "LightMode" = "UniversalForward"
            }

            // -------------------------------------
            // Render State Commands
            Blend[_SrcBlend][_DstBlend], [_SrcBlendAlpha][_DstBlendAlpha]
            ZWrite[_ZWrite]
            Cull[_Cull]
            AlphaToMask[_AlphaToMask]

            HLSLPROGRAM
            #pragma target 3.5

            // -------------------------------------
            // Shader Stages
            #pragma vertex SnowVertex
            #pragma fragment SnowFragment

            // -------------------------------------
            // Material Keywords
            #pragma shader_feature_local _NORMALMAP
            #pragma shader_feature_local _RECEIVE_SHADOWS_OFF
            #pragma shader_feature_local_fragment _SURFACE_TYPE_TRANSPARENT
            #pragma shader_feature_local_fragment _ALPHATEST_ON
            #pragma shader_feature_local_fragment _EMISSION
            #pragma shader_feature_local_fragment _METALLICSPECGLOSSMAP
            #pragma shader_feature_local_fragment _SMOOTHNESS_TEXTURE_ALBEDO_CHANNEL_A
            #pragma shader_feature_local_fragment _OCCLUSIONMAP
            #pragma shader_feature_local_fragment _SPECULARHIGHLIGHTS_OFF
            #pragma shader_feature_local_fragment _ENVIRONMENTREFLECTIONS_OFF
            #pragma shader_feature_local_fragment _SCREENSPACEREFLECTIONS_OFF

            // -------------------------------------
            // Universal Pipeline keywords
            #pragma multi_compile _ _MAIN_LIGHT_SHADOWS _MAIN_LIGHT_SHADOWS_CASCADE _MAIN_LIGHT_SHADOWS_SCREEN
            #pragma multi_compile _ _ADDITIONAL_LIGHTS_VERTEX _ADDITIONAL_LIGHTS
            #pragma multi_compile _ EVALUATE_SH_MIXED EVALUATE_SH_VERTEX
            #pragma multi_compile_fragment _ _ADDITIONAL_LIGHT_SHADOWS
            #pragma multi_compile_fragment _ _REFLECTION_PROBE_BLENDING
            #pragma multi_compile_fragment _ _REFLECTION_PROBE_BOX_PROJECTION
            #pragma multi_compile_fragment _ _REFLECTION_PROBE_ATLAS
            #pragma multi_compile_fragment _ _SCREEN_SPACE_REFLECTION
            #pragma multi_compile_fragment _ _SHADOWS_SOFT _SHADOWS_SOFT_LOW _SHADOWS_SOFT_MEDIUM _SHADOWS_SOFT_HIGH
            #pragma multi_compile_fragment _ _SCREEN_SPACE_OCCLUSION
            #pragma multi_compile_fragment _ _SCREEN_SPACE_IRRADIANCE
            #pragma multi_compile_fragment _ _LIGHT_COOKIES
            #pragma multi_compile _ _LIGHT_LAYERS
            #pragma multi_compile _ _CLUSTER_LIGHT_LOOP
            #include_with_pragmas "Packages/com.unity.render-pipelines.core/ShaderLibrary/FoveatedRenderingKeywords.hlsl"
            #include_with_pragmas "Packages/com.unity.render-pipelines.universal/ShaderLibrary/RenderingLayers.hlsl"


            // -------------------------------------
            // Unity defined keywords
            #pragma multi_compile_fragment _ REFLECTION_PROBE_ROTATION
            #pragma multi_compile _ LOD_FADE_CROSSFADE
            #include_with_pragmas "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Fog.hlsl"
            #include_with_pragmas "Packages/com.unity.render-pipelines.universal/ShaderLibrary/ProbeVolumeVariants.hlsl"

            //--------------------------------------
            // GPU Instancing
            #pragma multi_compile_instancing
            #pragma instancing_options renderinglayer

            #include "Packages/com.unity.render-pipelines.universal/Shaders/LitInput.hlsl"
            #include "Packages/com.unity.render-pipelines.universal/Shaders/LitForwardPass.hlsl"
            #include "LandTint.hlsl"
            #include "Bark.hlsl"
            #include "Stir.hlsl"
            #include "Through.hlsl"

            // URP's own LitPassVertex, with the plant moved by the wind first (Stir.hlsl).
            // `still`: where it would be in no wind, for the snow, which must not run over it.
            Varyings StirVertex(Attributes input, out float3 still)
            {
                if (_ClearCoatMask > 1.5)
                {
                    UNITY_SETUP_INSTANCE_ID(input);
                    float3 foot = TransformObjectToWorld(float3(0, 0, 0)); float top = TransformObjectToWorld(float3(0, 1.35, 0)).y; // every bush here is one shape: 1.35 high over its middle, 0.95 round it
                    input.positionOS.xyz *= Bush(foot, top, (top - foot.y) * 0.7);
                }
                UNITY_SETUP_INSTANCE_ID(input); still = TransformObjectToWorld(input.positionOS.xyz); input.positionOS.xyz = Stirred(input.positionOS.xyz);
                return LitPassVertex(input);
            }

            struct SnowVaryings { Varyings lit; half3 tint : COLOR0; float3 still : COLOR1; float through : SV_ClipDistance0; }; // cut by the card itself, not in the fragment: what is hidden is still thrown out early
            SnowVaryings SnowVertex(Attributes input, half4 colour : COLOR) { SnowVaryings o; o.lit = StirVertex(input, o.still); o.tint = _DetailAlbedoMapScale > 1.5 ? colour.rgb : half3(1, 1, 1); bool bark = _ClearCoatSmoothness < 0.0001 && _DetailAlbedoMapScale > 1.5 && _CutBark < 0.5; /* bark apart from its leaves; a tree of one piece has its crown in the same material, and opens as ever */ o.through = _ClearCoatMask > 0.5 ? bark ? Lens(o.lit.positionWS) : Through(o.lit.positionWS) : 1; return o; }

            // URP's own LitPassFragment, with snow laid on the surface before it is lit.
            half4 SnowFragment(SnowVaryings i, bool front : SV_IsFrontFace) : SV_Target
            {
                Varyings input = i.lit;
                UNITY_SETUP_INSTANCE_ID(input);
                SurfaceData surface; InitializeStandardLitSurfaceData(input.uv, surface); surface.albedo *= i.tint;
                #ifdef LOD_FADE_CROSSFADE
                    LODFadeCrossFade(input.positionCS);
                #endif
                if (!(dot(input.normalWS, input.normalWS) > 0.0001)) input.normalWS = float3(0, 1, 0); // a few leaf corners face nowhere: they would come out as not a number, and the glow would spread it over the screen
                if (_ClearCoatMask > 0.5 && !front) input.normalWS = -input.normalWS; // a leaf has two sides
                InputData data; InitializeInputData(input, surface.normalTS, data);
                [branch] if (_DetailNormalMapScale > 1.5) surface.albedo = BarkMoss(surface.albedo, i.still, data.normalWS);
                // Only where the picture's alpha says it may lie, if the material asks for that (_Parallax 1): the roofs of a house, not its tables.
                half white = (_ClearCoatMask > 0.5 ? LandSnowPads(i.still, data.normalWS, 0.5, 1.5, 0.5) : LandSnowPads(input.positionWS, data.normalWS, 0.5, 0.35, lerp(0.52, 0.94, saturate((surface.alpha - 0.75) * 5) * _Parallax))) * lerp(1, saturate(surface.alpha * 2), _Parallax) * 0.96; // near 1: reed, which carries it whole
                surface.albedo = lerp(surface.albedo, SnowWhite, white); surface.smoothness = lerp(surface.smoothness, 0.12, white); surface.metallic *= 1 - white; surface.occlusion = lerp(surface.occlusion, 1, white * 0.7);
                InitializeBakedGIData(input, data);
                half4 color = UniversalFragmentPBR(data, surface); if (AnyIsNaN(color.rgb) || AnyIsInf(color.rgb)) color.rgb = surface.albedo * 0.5;
                return half4(MixFog(color.rgb, data.fogCoord), 1);
            }
            ENDHLSL
        }
        // Lit's own, bent and stirred as what is seen; with -stilltrees neither, as Lit's were. Left out of Lit's: DOTS, _PARALLAXMAP, the detail maps (their
        // slot is ours), rendering layers, and _WRITE_SMOOTHNESS, which _SCREEN_SPACE_REFLECTION would want of the normals if it is ever turned on.
        Pass
        {
            Name "ShadowCaster"
            Tags { "LightMode" = "ShadowCaster" }
            ZWrite On Cull[_Cull] ZTest LEqual ColorMask 0
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex Vert
            #pragma fragment ShadowPassFragment
            #pragma shader_feature_local _ALPHATEST_ON
            #pragma shader_feature_local_fragment _SMOOTHNESS_TEXTURE_ALBEDO_CHANNEL_A
            #pragma multi_compile_instancing
            #pragma multi_compile _ LOD_FADE_CROSSFADE
            #pragma multi_compile_vertex _ _CASTING_PUNCTUAL_LIGHT_SHADOW
            #include "Packages/com.unity.render-pipelines.universal/Shaders/LitInput.hlsl"
            #include "Packages/com.unity.render-pipelines.universal/Shaders/ShadowCasterPass.hlsl"
            #include "Stir.hlsl"
            Varyings Vert(Attributes input) { UNITY_SETUP_INSTANCE_ID(input); [branch] if (_StillTrees < 0.5) input.positionOS.xyz = Stirred(input.positionOS.xyz); return ShadowPassVertex(input); }
            ENDHLSL
        }
        // Lit's own, bent and stirred as what is seen.
        Pass
        {
            Name "DepthOnly"
            Tags { "LightMode" = "DepthOnly" }
            ZWrite On Cull[_Cull] ColorMask R
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex Vert
            #pragma fragment DepthOnlyFragment
            #pragma shader_feature_local _ALPHATEST_ON
            #pragma shader_feature_local_fragment _SMOOTHNESS_TEXTURE_ALBEDO_CHANNEL_A
            #pragma multi_compile_instancing
            #pragma multi_compile _ LOD_FADE_CROSSFADE
            #include "Packages/com.unity.render-pipelines.universal/Shaders/LitInput.hlsl"
            #include "Packages/com.unity.render-pipelines.universal/Shaders/DepthOnlyPass.hlsl"
            #include "Stir.hlsl"
            Varyings Vert(Attributes input) { UNITY_SETUP_INSTANCE_ID(input); [branch] if (_StillTrees < 0.5) input.position.xyz = Stirred(input.position.xyz); return DepthOnlyVertex(input); }
            ENDHLSL
        }
        // Lit's own, bent and stirred as what is seen.
        Pass
        {
            Name "DepthNormals"
            Tags { "LightMode" = "DepthNormals" }
            ZWrite On Cull[_Cull]
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex Vert
            #pragma fragment DepthNormalsFragment
            #pragma shader_feature_local _ALPHATEST_ON
            #pragma shader_feature_local_fragment _SMOOTHNESS_TEXTURE_ALBEDO_CHANNEL_A
            #pragma multi_compile_instancing
            #pragma multi_compile _ LOD_FADE_CROSSFADE
            #pragma multi_compile_fragment _ _GBUFFER_NORMALS_OCT
            #pragma shader_feature_local _NORMALMAP
            #include "Packages/com.unity.render-pipelines.universal/Shaders/LitInput.hlsl"
            #include "Packages/com.unity.render-pipelines.universal/Shaders/LitDepthNormalsPass.hlsl"
            #include "Stir.hlsl"
            Varyings Vert(Attributes input) { UNITY_SETUP_INSTANCE_ID(input); [branch] if (_StillTrees < 0.5) input.positionOS.xyz = Stirred(input.positionOS.xyz); return DepthNormalsVertex(input); }
            ENDHLSL
        }
    }
}
