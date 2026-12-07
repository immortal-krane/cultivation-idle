// Ground that is not one flat colour: grass, worn earth and paving vary across the world in broad
// patches and fine grain, worked out in the shader from where each point is (no picture), as the web
// walk's ground shader does. Lit by the sun with its shadows, the sky's light, and the fog.
Shader "AscendantDao/Ground"
{
    Properties
    {
        _BaseColor ("Colour", Color) = (0.33, 0.45, 0.24, 1)
        _Second ("Second colour (broad patches)", Color) = (0.42, 0.47, 0.25, 1)
        _Broad ("Broad patch size, metres", Float) = 18
        _Grain ("Fine grain strength", Range(0, 0.5)) = 0.12
        _Stones ("Paving stones, metres (0: none)", Float) = 0
    }
    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" "RenderType" = "Opaque" "Queue" = "Geometry" }
        Pass
        {
            Name "ForwardLit"
            Tags { "LightMode" = "UniversalForward" }
            HLSLPROGRAM
            #pragma vertex Vert
            #pragma fragment Frag
            #pragma multi_compile _ _MAIN_LIGHT_SHADOWS _MAIN_LIGHT_SHADOWS_CASCADE _MAIN_LIGHT_SHADOWS_SCREEN
            #pragma multi_compile_fragment _ _SHADOWS_SOFT _SHADOWS_SOFT_LOW _SHADOWS_SOFT_MEDIUM _SHADOWS_SOFT_HIGH
            #pragma multi_compile_fog
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"

            CBUFFER_START(UnityPerMaterial)
                float4 _BaseColor;
                float4 _Second;
                float _Broad;
                float _Grain;
                float _Stones;
            CBUFFER_END

            struct Attributes { float4 positionOS : POSITION; float3 normalOS : NORMAL; };
            struct V2F { float4 positionCS : SV_POSITION; float3 positionWS : TEXCOORD0; float3 normalWS : TEXCOORD1; float fog : TEXCOORD2; };

            V2F Vert(Attributes i)
            {
                V2F o;
                o.positionWS = TransformObjectToWorld(i.positionOS.xyz);
                o.positionCS = TransformWorldToHClip(o.positionWS);
                o.normalWS = TransformObjectToWorldNormal(i.normalOS);
                o.fog = ComputeFogFactor(o.positionCS.z);
                return o;
            }

            float Hash(float2 p) { return frac(sin(dot(p, float2(127.1, 311.7))) * 43758.5453); }
            float Noise(float2 p)
            {
                float2 i = floor(p), f = frac(p);
                float2 u = f * f * (3 - 2 * f);
                return lerp(lerp(Hash(i), Hash(i + float2(1, 0)), u.x), lerp(Hash(i + float2(0, 1)), Hash(i + float2(1, 1)), u.x), u.y);
            }

            half4 Frag(V2F i) : SV_Target
            {
                float2 p = i.positionWS.xz;
                float broad = Noise(p / _Broad) * 0.65 + Noise(p / (_Broad * 0.37)) * 0.35;
                float3 albedo = lerp(_BaseColor.rgb, _Second.rgb, smoothstep(0.3, 0.75, broad));
                float grain = (Noise(p * 1.7) - 0.5) + (Noise(p * 6.3) - 0.5) * 0.5;
                albedo *= 1 + grain * _Grain;
                if (_Stones > 0)
                {
                    // Flagstones in courses: each stone its own shade, a dark joint between.
                    float2 q = p / _Stones;
                    q.x += floor(q.y) * 0.5;
                    float2 cell = floor(q), f = frac(q);
                    float joint = smoothstep(0.0, 0.06, min(min(f.x, 1 - f.x), min(f.y, 1 - f.y)));
                    albedo *= (0.88 + 0.2 * Hash(cell)) * lerp(0.62, 1, joint);
                }
                float3 n = normalize(i.normalWS);
                Light sun = GetMainLight(TransformWorldToShadowCoord(i.positionWS));
                float3 lit = albedo * (sun.color * saturate(dot(n, sun.direction)) * sun.shadowAttenuation + SampleSH(n));
                return half4(MixFog(lit, i.fog), 1);
            }
            ENDHLSL
        }
        UsePass "Universal Render Pipeline/Lit/DEPTHONLY"
        UsePass "Universal Render Pipeline/Lit/DEPTHNORMALS"
    }
}
