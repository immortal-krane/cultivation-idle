// A tuft of grass: lit as the ground under it is, its colour the land's own, darker at the root. It leans with the gusts,
// bows away from whoever walks through it, and sinks into the ground before it is too far to be drawn. Made as terrain
// details by Editor/FoothillsPlants.cs; the height of a blade is in uv.y.
Shader "AscendantDao/Grass"
{
    Properties
    {
        _BaseColor ("Colour where the land lends none", Color) = (0.4, 0.5, 0.25, 1)
        _Bright ("How light against the ground", Float) = 1
        _Far ("Gone by (m)", Float) = 72
    }
    SubShader
    {
        // After the solid world, and left out of its depth, so no ink line is drawn round every blade.
        Tags { "RenderPipeline" = "UniversalPipeline" "Queue" = "AlphaTest+60" "RenderType" = "Opaque" "IgnoreProjector" = "True" }
        Pass
        {
            Name "ForwardLit"
            Tags { "LightMode" = "UniversalForward" }
            Cull Off ZWrite On
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex Vert
            #pragma fragment Frag
            #pragma multi_compile_instancing
            #pragma multi_compile _ _MAIN_LIGHT_SHADOWS _MAIN_LIGHT_SHADOWS_CASCADE _MAIN_LIGHT_SHADOWS_SCREEN
            #pragma multi_compile _ _ADDITIONAL_LIGHTS
            #pragma multi_compile _ _CLUSTER_LIGHT_LOOP
            #pragma multi_compile_fragment _ _SHADOWS_SOFT _SHADOWS_SOFT_LOW _SHADOWS_SOFT_MEDIUM _SHADOWS_SOFT_HIGH
            #include_with_pragmas "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Fog.hlsl"
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"
            #include "LandTint.hlsl"
            #include "Breeze.hlsl"
            #include "Trail.hlsl"

            float _GrassWide; // how much wider the far tufts are, where fewer stand (NearGrass.cs)
            float4 _GrassClear; // round the player's own beds none grows (Fields.cs): where, east and north, and how far; 0: nowhere
            CBUFFER_START(UnityPerMaterial)
                half4 _BaseColor;
                float _Bright, _Far;
            CBUFFER_END

            struct Attributes { float4 positionOS : POSITION; float2 uv : TEXCOORD0; UNITY_VERTEX_INPUT_INSTANCE_ID };
            struct Varyings
            {
                float4 positionCS : SV_POSITION;
                float3 positionWS : TEXCOORD0;
                float2 up : TEXCOORD1;    // how far up the blade, and the fog
                half3 colour : TEXCOORD2;
                UNITY_VERTEX_OUTPUT_STEREO
            };

            Varyings Vert(Attributes v)
            {
                Varyings o; UNITY_SETUP_INSTANCE_ID(v); UNITY_INITIALIZE_VERTEX_OUTPUT_STEREO(o);
                float3 root = TransformObjectToWorld(float3(0, 0, 0)), p = TransformObjectToWorld(v.positionOS.xyz);
                float own = BreezeHash(root.xz * 3.7), up = v.uv.y, tall = max(0.001, p.y - root.y);

                // Each tuft sinks away at a distance of its own, so no edge is seen to travel with you.
                float far = distance(root, _WorldSpaceCameraPos), stand = 1 - smoothstep(0.55, 1, far / (_Far * (0.72 + 0.28 * own)));
                if (_GrassClear.z > 0) { float kept = smoothstep(_GrassClear.z, _GrassClear.z + 0.6, distance(root.xz, _GrassClear.xy) + own * 0.4); stand *= kept; p.y -= 0.3 * (1 - kept); }
                p.y -= tall * (1 - stand); p.xz += (p.xz - root.xz) * _GrassWide * smoothstep(12, 45, far);

                float gust = Gust(root.xz), sway = sin(_Time.y * (2.2 + own * 1.6) + own * 40) * 0.25 + 0.75;
                float2 lean = _Breeze.xy * (0.08 + _Breeze.z * 1.15) * gust * sway + float2(own - 0.5, frac(own * 17) - 0.5) * 0.12 * sin(_Time.y * 1.7 + own * 60);
                float here = 0;
                for (int k = 0; k < (int)_FeetCount; k++)
                {
                    float3 away = root - _Feet[k].xyz; float d = length(away.xz), near = saturate(1 - d / _Feet[k].w) * step(abs(away.y), 1.2);
                    lean += away.xz / max(d, 0.05) * near * near * 1.7; here = max(here, near);
                }
                if (far < 26) lean += TrailLean(root.xz, own) * (1 - here); // and where they have been
                float bent = min(1.35, length(lean)); lean *= bent / max(0.0001, length(lean));
                p.xz += lean / max(0.0001, bent) * sin(bent) * tall * up * stand; p.y -= tall * up * (1 - cos(bent)) * stand; // a blade keeps its length

                float4 lent = LandColour(TEXTURE2D_ARGS(_LandGrass, sampler_LinearClamp), root); lent.rgb *= LandPatch(lent.rgb, root);
                float broad = BreezeNoise(root.xz * 0.11 + 7) - 0.5;
                half3 c = lerp(_BaseColor.rgb * (lent.a < 0.996 ? LandOwnLawn(root) : 1), lent.rgb * _Bright, lent.a);
                c *= 1 + broad * 0.22 + (own - 0.5) * 0.2; c = lerp(c, c * half3(1.22, 1.06, 0.72), saturate(broad * 1.6)); // a drier patch here and there
                c = lerp(c, SnowWhite, LandSnow(root, float3(0, 1, 0), 0.8) * up * 0.8);
                o.colour = c; o.positionWS = p; o.positionCS = TransformWorldToHClip(p); o.up = float2(up, ComputeFogFactor(o.positionCS.z));
                return o;
            }

            half4 Frag(Varyings i) : SV_Target
            {
                float3 view = GetWorldSpaceNormalizeViewDir(i.positionWS); half3 n = half3(0, 1, 0);
                Light sun = GetMainLight(TransformWorldToShadowCoord(i.positionWS), i.positionWS, 1);
                half root = lerp(0.62, 1.14, i.up.x); half3 albedo = i.colour * root;
                half lit = saturate(dot(n, sun.direction)) * sun.shadowAttenuation;
                half3 c = albedo * (SampleSH(n) + sun.color * lit);
                // Against the sun the tips let it through.
                c += albedo * half3(1.1, 1.15, 0.5) * sun.color * sun.shadowAttenuation * pow(saturate(dot(-view, sun.direction)), 5) * i.up.x * 0.9;
                #if defined(_ADDITIONAL_LIGHTS)
                    InputData inputData = (InputData)0; inputData.positionWS = i.positionWS; inputData.normalizedScreenSpaceUV = GetNormalizedScreenSpaceUV(i.positionCS);
                    uint pixelLightCount = GetAdditionalLightsCount();
                    LIGHT_LOOP_BEGIN(pixelLightCount)
                        Light l = GetAdditionalLight(lightIndex, i.positionWS);
                        c += albedo * l.color * l.distanceAttenuation * (0.35 + 0.65 * saturate(dot(n, l.direction)));
                    LIGHT_LOOP_END
                #endif
                return half4(MixFog(c, i.up.y), 1);
            }
            ENDHLSL
        }
    }
}
