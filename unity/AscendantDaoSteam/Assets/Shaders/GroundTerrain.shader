// The ground of the tiles: URP's own terrain shader, except that its third layer, rock, is worked out in space
// (Rock.hlsl) instead of being a picture laid on from above. Made from URP's TerrainLit.shader; if URP is upgraded,
// compare the two. Everything else (the other layers, the lantern lights, shadows) is URP's, included, not copied.
Shader "AscendantDao/GroundTerrain"
{
    Properties
    {
        [HideInInspector] [ToggleUI] _EnableHeightBlend("EnableHeightBlend", Float) = 0.0
        _HeightTransition("Height Transition", Range(0, 1.0)) = 0.0
        // Layer count is passed down to guide height-blend enable/disable, due
        // to the fact that heigh-based blend will be broken with multipass.
        [HideInInspector] [PerRendererData] _NumLayersCount ("Total Layer Count", Float) = 1.0

        // set by terrain engine
        [HideInInspector] _Control("Control (RGBA)", 2D) = "red" {}
        [HideInInspector] _Splat3("Layer 3 (A)", 2D) = "grey" {}
        [HideInInspector] _Splat2("Layer 2 (B)", 2D) = "grey" {}
        [HideInInspector] _Splat1("Layer 1 (G)", 2D) = "grey" {}
        [HideInInspector] _Splat0("Layer 0 (R)", 2D) = "grey" {}
        [HideInInspector] _Normal3("Normal 3 (A)", 2D) = "bump" {}
        [HideInInspector] _Normal2("Normal 2 (B)", 2D) = "bump" {}
        [HideInInspector] _Normal1("Normal 1 (G)", 2D) = "bump" {}
        [HideInInspector] _Normal0("Normal 0 (R)", 2D) = "bump" {}
        [HideInInspector] _Mask3("Mask 3 (A)", 2D) = "grey" {}
        [HideInInspector] _Mask2("Mask 2 (B)", 2D) = "grey" {}
        [HideInInspector] _Mask1("Mask 1 (G)", 2D) = "grey" {}
        [HideInInspector] _Mask0("Mask 0 (R)", 2D) = "grey" {}
        [HideInInspector][Gamma] _Metallic0("Metallic 0", Range(0.0, 1.0)) = 0.0
        [HideInInspector][Gamma] _Metallic1("Metallic 1", Range(0.0, 1.0)) = 0.0
        [HideInInspector][Gamma] _Metallic2("Metallic 2", Range(0.0, 1.0)) = 0.0
        [HideInInspector][Gamma] _Metallic3("Metallic 3", Range(0.0, 1.0)) = 0.0
        [HideInInspector] _Smoothness0("Smoothness 0", Range(0.0, 1.0)) = 0.5
        [HideInInspector] _Smoothness1("Smoothness 1", Range(0.0, 1.0)) = 0.5
        [HideInInspector] _Smoothness2("Smoothness 2", Range(0.0, 1.0)) = 0.5
        [HideInInspector] _Smoothness3("Smoothness 3", Range(0.0, 1.0)) = 0.5

        // used in fallback on old cards & base map
        [HideInInspector] _MainTex("BaseMap (RGB)", 2D) = "grey" {}
        [HideInInspector] _BaseColor("Main Color", Color) = (1,1,1,1)

        [HideInInspector] _TerrainHolesTexture("Holes Map (RGB)", 2D) = "white" {}

        // The grass trial round Cloudrest (Turf.cs, Editor/TurfTrial.cs): both change nothing where they are not set.
        [HideInInspector] _Turf("Turf", 2D) = "linearGrey" {}
        [HideInInspector] _TurfNormal("Turf Normal", 2D) = "bump" {}

        [ToggleUI] _EnableInstancedPerPixelNormal("Enable Instanced per-pixel normal", Float) = 1.0
    }

    HLSLINCLUDE

    #pragma multi_compile_fragment __ _ALPHATEST_ON

    ENDHLSL

    SubShader
    {
        // Drawn after every other solid thing, not before them: so the mark below stays only where the ground itself is seen,
        // and what stands in front of it is not worked out twice. Grass and the drawn marks come later still (2505, 2510).
        Tags { "Queue" = "AlphaTest+49" "RenderType" = "Opaque" "RenderPipeline" = "UniversalPipeline" "UniversalMaterialType" = "Lit" "IgnoreProjector" = "False" "TerrainCompatible" = "True"}

        Pass
        {
            Name "ForwardLit"
            Tags { "LightMode" = "UniversalForward" }
            Stencil { Ref 1 WriteMask 1 Comp Always Pass Replace } // the ink keeps off bare ground (Ink.shader)
            HLSLPROGRAM
            #pragma target 3.0

            #pragma vertex SplatmapVert
            #pragma fragment GroundFragment

            #define _METALLICSPECGLOSSMAP 1
            #define _SMOOTHNESS_TEXTURE_ALBEDO_CHANNEL_A 1

            // -------------------------------------
            // Universal Pipeline keywords
            #pragma multi_compile _ _MAIN_LIGHT_SHADOWS _MAIN_LIGHT_SHADOWS_CASCADE _MAIN_LIGHT_SHADOWS_SCREEN
            #pragma multi_compile _ _ADDITIONAL_LIGHTS_VERTEX _ADDITIONAL_LIGHTS
            #pragma multi_compile _ _LIGHT_LAYERS
            #pragma multi_compile _ _CLUSTER_LIGHT_LOOP
            #pragma multi_compile _ EVALUATE_SH_MIXED EVALUATE_SH_VERTEX
            #pragma multi_compile_fragment _ _ADDITIONAL_LIGHT_SHADOWS
            #pragma multi_compile_fragment _ _REFLECTION_PROBE_BLENDING
            #pragma multi_compile_fragment _ _REFLECTION_PROBE_ATLAS
            #pragma multi_compile_fragment _ _SHADOWS_SOFT _SHADOWS_SOFT_LOW _SHADOWS_SOFT_MEDIUM _SHADOWS_SOFT_HIGH
            #pragma multi_compile_fragment _ _SCREEN_SPACE_OCCLUSION
            #include_with_pragmas "Packages/com.unity.render-pipelines.core/ShaderLibrary/FoveatedRenderingKeywords.hlsl"
            #include_with_pragmas "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Fog.hlsl"
            #include_with_pragmas "Packages/com.unity.render-pipelines.universal/ShaderLibrary/RenderingLayers.hlsl"

            // -------------------------------------
            // Unity defined keywords
            #pragma multi_compile_fragment _ REFLECTION_PROBE_ROTATION
            #include_with_pragmas "Packages/com.unity.render-pipelines.universal/ShaderLibrary/ProbeVolumeVariants.hlsl"
            #pragma multi_compile_instancing
            #pragma instancing_options assumeuniformscaling nomatrices nolightprobe nolightmap

            #pragma shader_feature_local_fragment _TERRAIN_BLEND_HEIGHT
            #pragma multi_compile_local _ _NORMALMAP
            #pragma multi_compile_local_fragment _ _MASKMAP
            // Sample normal in pixel shader when doing instancing
            #pragma shader_feature_local _TERRAIN_INSTANCED_PERPIXEL_NORMAL

            #if USE_DYNAMIC_BRANCH_FOG_KEYWORD && SHADER_API_VULKAN && SHADER_API_MOBILE
            #define SKIP_SHADOWS_LIGHT_INDEX_CHECK 1
            #endif

            #include "Packages/com.unity.render-pipelines.universal/Shaders/Terrain/TerrainLitInput.hlsl"
            #include "Packages/com.unity.render-pipelines.universal/Shaders/Terrain/TerrainLitPasses.hlsl"
            #include "Rock.hlsl"
            #include "LandTint.hlsl"
            #include "Drifts.hlsl"
            #include "Moss.hlsl"
            #include "Banks.hlsl"
            #include "Shade.hlsl"
            #include "Mud.hlsl"
            #include "Ruts.hlsl"
            #include "Cracks.hlsl"
            float _Wet; // Weather.cs
            float4 _TurfHow; // Turf.cs: the grain's strength, the normal's, how far round the world's middle, and over how many metres it ends there; all 0: off
            TEXTURE2D(_Turf); TEXTURE2D(_TurfNormal);

            // Light and dark in the grass near the eye, round Cloudrest, which stands at the world's middle. x: what the colour is multiplied by; yz: how the ground leans.
            half3 Turf(float3 p, half green)
            {
                half much = _TurfHow.x + _TurfHow.y > 0 ? green * (1 - smoothstep(_TurfHow.z, _TurfHow.z + _TurfHow.w, length(p.xz))) * (1 - smoothstep(12, 40, distance(p, _WorldSpaceCameraPos))) : 0;
                float2 a = p.xz / 2.5, dx = ddx(a), dy = ddy(a); half3 turf = half3(1, 0, 0); // 2.5 m: the photo's own size
                [branch] if (much > 0.01)
                {
                    // Read twice, turned and larger, in patches of a few metres, so that no square shows.
                    const float2x2 turn = float2x2(0.8, -0.6, 0.6, 0.8); float2 b = mul(turn, a) * 0.73 + 0.37, bx = mul(turn, dx) * 0.73, by = mul(turn, dy) * 0.73;
                    half pick = smoothstep(0.35, 0.65, SnowNoise(p.xz * 0.35));
                    turf.x = lerp(1, lerp(SAMPLE_TEXTURE2D_GRAD(_Turf, sampler_Splat0, a, dx, dy).r, SAMPLE_TEXTURE2D_GRAD(_Turf, sampler_Splat0, b, bx, by).r, pick) * 2, much * _TurfHow.x);
                    [branch] if (_TurfHow.y > 0)
                    {
                        half2 na = UnpackNormal(SAMPLE_TEXTURE2D_GRAD(_TurfNormal, sampler_Splat0, a, dx, dy)).xy, nb = mul(UnpackNormal(SAMPLE_TEXTURE2D_GRAD(_TurfNormal, sampler_Splat0, b, bx, by)).xy, (half2x2)turn); // turned back again
                        turf.yz = lerp(na, nb, pick) * much * _TurfHow.y;
                    }
                }
                return turf;
            }

            // The way the ground itself looks here, without the bumps of what is laid on it.
            half3 GroundFacing(Varyings IN)
            {
                #if defined(ENABLE_TERRAIN_PERPIXEL_NORMAL)
                    float2 at = (IN.uvMainAndLM.xy / _TerrainHeightmapRecipSize.zw + 0.5f) * _TerrainHeightmapRecipSize.xy;
                    return TransformObjectToWorldNormal(normalize(SAMPLE_TEXTURE2D(_TerrainNormalmapTexture, sampler_TerrainNormalmapTexture, at).rgb * 2 - 1));
                #else
                    return normalize(IN.normal.xyz);
                #endif
            }

            half4 GroundFragment(Varyings IN) : SV_Target
            {
                #ifdef _ALPHATEST_ON
                    ClipHoles(IN.uvMainAndLM.xy);
                #endif
                half3 normalTS = half3(0, 0, 1);
                half4 hasMask = half4(_LayerHasMask0, _LayerHasMask1, _LayerHasMask2, _LayerHasMask3), masks[4];
                ComputeMasks(masks, hasMask, IN.uvSplat01, IN.uvSplat23);
                float2 splatUV = (IN.uvMainAndLM.xy * (_Control_TexelSize.zw - 1) + 0.5) * _Control_TexelSize.xy;
                half4 splat = SAMPLE_TEXTURE2D(_Control, sampler_Control, splatUV), diffuse, shine; half weight;
                SplatmapMix(IN.uvMainAndLM, IN.uvSplat01, IN.uvSplat23, splat, weight, diffuse, shine, normalTS);
                // Earth and sand: the picture's half-metre blotches are what repeat as a grid from afar, so past a few metres
                // they are evened out, and the land's own broad patches take their place. Near, the picture is as it was.
                half3 facing = GroundFacing(IN); half steep = BankSteep(facing); float3 dx = ddx(IN.positionWS), dy = ddy(IN.positionWS);
                if (splat.a > 0.02)
                {
                    float level = log2(max(_Splat3_TexelSize.z, 1)), even = smoothstep(4, 16, distance(IN.positionWS, _WorldSpaceCameraPos));
                    half3 laid = SAMPLE_TEXTURE2D(_Splat3, sampler_Splat0, IN.uvSplat23.zw).rgb, fine = laid;
                    [branch] if (steep > 0.01) fine = lerp(laid, BankEarth(IN.positionWS, facing, dx, dy), steep); // on a bank it is laid on from the side
                    half blot = dot(SAMPLE_TEXTURE2D_LOD(_Splat3, sampler_Splat0, IN.uvSplat23.zw, level - 3).rgb, half3(0.299, 0.587, 0.114));
                    half3 average = SAMPLE_TEXTURE2D_LOD(_Splat3, sampler_Splat0, IN.uvSplat23.zw, level).rgb; half whole = dot(average, half3(0.299, 0.587, 0.114)); blot = lerp(blot, whole, steep);
                    float far = smoothstep(25, 70, distance(IN.positionWS, _WorldSpaceCameraPos)); // from the air even the grain repeats: only its average is kept
                    half broad = 0.93 + 0.14 * (SnowNoise(IN.positionWS.xz * 0.05) * 0.65 + SnowNoise(IN.positionWS.xz * 0.013 + 7) * 0.35);
                    diffuse.rgb += splat.a * _DiffuseRemapScale3.rgb * (lerp(fine, lerp(fine * (whole / max(blot, 0.02)), average, far) * broad, even) - laid);
                }
                half3 albedo = LandGround(diffuse.rgb, splat, IN.positionWS);
                half2 across; half4 rut = Ruts(IN.positionWS, splat.a, distance(IN.positionWS, _WorldSpaceCameraPos), across);
                [branch] if (rut.w > 0)
                {
                    half3 grass = LandGround(SAMPLE_TEXTURE2D_LOD(_Splat0, sampler_Splat0, IN.uvSplat01.xy, 4).rgb * _DiffuseRemapScale0.rgb, half4(1, 0, 0, 0), IN.positionWS);
                    albedo = lerp(albedo * (1 - 0.42 * rut.x), grass * 0.92, rut.y * (1 - 0.5 * _Wet)); // in rain it lies flat and muddy
                }
                half3 turf = Turf(IN.positionWS, splat.r + splat.g); albedo *= turf.x; normalTS = normalize(normalTS + half3(turf.yz, 0));
                normalTS.xy *= 1 - steep; // bumps laid on from above are drawn out into streaks down a bank, and the rock took its own shape from them
                half smoothness = dot(splat, lerp(shine, half4(masks[0].a, masks[1].a, masks[2].a, masks[3].a), hasMask));
                half4 open4 = half4(_MaskMapRemapScale0.g + _MaskMapRemapOffset0.g, _MaskMapRemapScale1.g + _MaskMapRemapOffset1.g, _MaskMapRemapScale2.g + _MaskMapRemapOffset2.g, _MaskMapRemapScale3.g + _MaskMapRemapOffset3.g);
                half occlusion = dot(splat, lerp(open4, half4(masks[0].g, masks[1].g, masks[2].g, masks[3].g), hasMask));
                InputData input; InitializeInputData(IN, normalTS, input);
                input.normalWS = normalize(input.normalWS - half3(across.x, 0, across.y) * rut.z * 0.75);
                half mud = Mud(IN.positionWS, facing) * (1 - splat.b);
                [branch] if (mud > 0.004) { albedo = lerp(albedo, MudColour(IN.positionWS), mud); smoothness = lerp(smoothness, 0.52, mud); input.normalWS = normalize(lerp(input.normalWS, facing, mud * 0.7)); }
                half2 split = Cracks(IN.positionWS, dx.xz, dy.xz, (1 - splat.b) * (1 - 0.8 * rut.w) * (1 - mud) * smoothstep(0.75, 0.92, facing.y));
                albedo *= (1 - 0.78 * split.x) * (1 + 0.16 * split.y); occlusion *= 1 - 0.6 * split.x;
                float steps = 0; // how far its light falls in steps: rock only, and near
                if (splat.b > 0.02)
                {
                    float3 p = IN.positionWS, bumped; float open, away = distance(p, _WorldSpaceCameraPos);
                    float rock = smoothstep(0.22, 0.72, splat.b + (RockNoise(p * 0.5) - 0.5) * 0.7 * saturate(splat.b * (1 - splat.b) * 5)); // a ragged edge
                    float3 stone = LandStone(RockLook(p, input.normalWS, away, 0, bumped, open), p);
                    stone = StoneMoss(stone, p, input.normalWS, away, open);
                    albedo = lerp(albedo, stone, rock); smoothness *= 1 - rock; occlusion *= lerp(1, 0.6 + 0.4 * open, rock);
                    input.normalWS = normalize(lerp(input.normalWS, bumped, rock)); steps = _Shade.x * rock * (1 - smoothstep(160, 250, away));
                }
                // Snow: trodden thin on the roads, and only on the ledges of a cliff.
                float white = LandSnow(IN.positionWS, input.normalWS, 0.72) * (1 - 0.72 * smoothstep(0.35, 0.9, splat.a)) * (1 - 0.6 * rut.x);
                float3 leant = input.normalWS, driven = Drifts(IN.positionWS, leant, white, distance(IN.positionWS, _WorldSpaceCameraPos)); input.normalWS = leant;
                albedo = lerp(albedo, SnowWhite * driven, white); occlusion = lerp(occlusion, 1, white * 0.7);
                half shore = ShoreWet(IN.positionWS, splat.b) * saturate(splat.a + splat.b) * (1 - white) * (1 - mud);
                half wetStone = smoothstep(0.3, 0.7, splat.b) * _PaintWetrock;
                albedo *= min(lerp(1, 0.72, _Wet * (1 - white)), lerp(1, lerp(0.6, 0.42, wetStone), shore)); smoothness = lerp(smoothness, max(smoothness, 0.55 * (splat.a + splat.b * 0.6)), max(_Wet * saturate(input.normalWS.y), shore)); // wet earth and rock darken and shine, wet grass darkens
                smoothness = lerp(smoothness, max(smoothness, 0.55), shore * wetStone); // and rock at the water shines a little more
                InitializeBakedGIData(IN, input);
                if (steps > 0.001) input.normalWS = StepNormal(input.normalWS, _MainLightPosition.xyz, steps * (1 - white));
                half4 color = UniversalFragmentPBR(input, albedo, 0, half3(0, 0, 0), smoothness, occlusion, half3(0, 0, 0), 1);
                SplatmapFinalColor(color, input.fogCoord);
                return half4(color.rgb, 1);
            }
            ENDHLSL
        }

        Pass
        {
            Name "ShadowCaster"
            Tags{"LightMode" = "ShadowCaster"}

            ZWrite On
            ColorMask 0

            HLSLPROGRAM
            #pragma target 2.0

            #pragma vertex ShadowPassVertex
            #pragma fragment ShadowPassFragment

            #pragma multi_compile_instancing
            #pragma instancing_options assumeuniformscaling nomatrices nolightprobe nolightmap

            // -------------------------------------
            // Universal Pipeline keywords

            // This is used during shadow map generation to differentiate between directional and punctual light shadows, as they use different formulas to apply Normal Bias
            #pragma multi_compile_vertex _ _CASTING_PUNCTUAL_LIGHT_SHADOW

            #include "Packages/com.unity.render-pipelines.universal/Shaders/Terrain/TerrainLitInput.hlsl"
            #include "Packages/com.unity.render-pipelines.universal/Shaders/Terrain/TerrainLitPasses.hlsl"
            ENDHLSL
        }

        Pass
        {
            Name "DepthOnly"
            Tags{"LightMode" = "DepthOnly"}

            ZWrite On
            ColorMask R

            HLSLPROGRAM
            #pragma target 2.0

            #pragma vertex DepthOnlyVertex
            #pragma fragment DepthOnlyFragment

            #pragma multi_compile_instancing
            #pragma instancing_options assumeuniformscaling nomatrices nolightprobe nolightmap

            #include "Packages/com.unity.render-pipelines.universal/Shaders/Terrain/TerrainLitInput.hlsl"
            #include "Packages/com.unity.render-pipelines.universal/Shaders/Terrain/TerrainLitPasses.hlsl"
            ENDHLSL
        }

        // This pass is used when drawing to a _CameraNormalsTexture texture
        Pass
        {
            Name "DepthNormals"
            Tags{"LightMode" = "DepthNormals"}

            ZWrite On

            HLSLPROGRAM
            #pragma target 2.0
            #pragma vertex DepthNormalOnlyVertex
            #pragma fragment DepthNormalOnlyFragment

            #pragma shader_feature_local _NORMALMAP
            #pragma multi_compile _ _WRITE_SMOOTHNESS
            #pragma multi_compile_fragment _ _GBUFFER_NORMALS_OCT
            #include_with_pragmas "Packages/com.unity.render-pipelines.universal/ShaderLibrary/RenderingLayers.hlsl"

            #pragma multi_compile_instancing
            #pragma instancing_options assumeuniformscaling nomatrices nolightprobe nolightmap

            #include "Packages/com.unity.render-pipelines.universal/Shaders/Terrain/TerrainLitInput.hlsl"
            #include "Packages/com.unity.render-pipelines.universal/Shaders/Terrain/TerrainLitDepthNormalsPass.hlsl"
            ENDHLSL
        }

        Pass
        {
            Name "SceneSelectionPass"
            Tags { "LightMode" = "SceneSelectionPass" }

            HLSLPROGRAM
            #pragma target 2.0

            #pragma vertex DepthOnlyVertex
            #pragma fragment DepthOnlyFragment

            #pragma multi_compile_instancing
            #pragma instancing_options assumeuniformscaling nomatrices nolightprobe nolightmap

            #define SCENESELECTIONPASS
            #include "Packages/com.unity.render-pipelines.universal/Shaders/Terrain/TerrainLitInput.hlsl"
            #include "Packages/com.unity.render-pipelines.universal/Shaders/Terrain/TerrainLitPasses.hlsl"
            ENDHLSL
        }

    }
    Dependency "AddPassShader" = "Hidden/Universal Render Pipeline/Terrain/Lit (Add Pass)"
    Dependency "BaseMapShader" = "Hidden/Universal Render Pipeline/Terrain/Lit (Base Pass)"
    Dependency "BaseMapGenShader" = "Hidden/Universal Render Pipeline/Terrain/Lit (Basemap Gen)"

    Fallback "Hidden/Universal Render Pipeline/FallbackError"
}
