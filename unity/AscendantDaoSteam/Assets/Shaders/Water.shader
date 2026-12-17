// The Steam world's rivers and lakes: rippled (no texture: value noise in world space, moving), coloured
// by how deep the water is over the ground (from the camera's depth), pale foam where it laps the shore,
// the sky in it at a glancing look, and the sun's glint. Transparent, so the shallows show their bed.
Shader "AscendantDao/Water"
{
    Properties
    {
        _Shallow ("Shallow", Color) = (0.43, 0.69, 0.70, 1)
        _Deep ("Deep", Color) = (0.13, 0.35, 0.44, 1)
        _Sky ("Sky", Color) = (0.70, 0.80, 0.88, 1)
        _Clear ("Depth to full colour (m)", Float) = 2.5
        _Ripple ("Ripple strength", Range(0, 1)) = 0.35
        _Flow ("Ripple speed", Float) = 0.6
    }
    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" "Queue" = "Transparent" "RenderType" = "Transparent" }
        Pass
        {
            Name "Water"
            Tags { "LightMode" = "UniversalForward" }
            Blend SrcAlpha OneMinusSrcAlpha
            ZWrite Off
            Cull Back
            HLSLPROGRAM
            #pragma vertex Vert
            #pragma fragment Frag
            #pragma multi_compile_fog
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/DeclareDepthTexture.hlsl"
            #include "LandTint.hlsl"

            CBUFFER_START(UnityPerMaterial)
                half4 _Shallow, _Deep, _Sky;
                float _Clear, _Ripple, _Flow;
            CBUFFER_END
            float _RainOnWater; // Weather.cs

            struct Attributes { float4 positionOS : POSITION; };
            struct Varyings
            {
                float4 positionCS : SV_POSITION;
                float3 positionWS : TEXCOORD0;
                float4 screen : TEXCOORD1;
                float fog : TEXCOORD2;
            };

            Varyings Vert(Attributes a)
            {
                Varyings v;
                VertexPositionInputs p = GetVertexPositionInputs(a.positionOS.xyz);
                v.positionCS = p.positionCS;
                v.positionWS = p.positionWS;
                v.screen = ComputeScreenPos(p.positionCS);
                v.fog = ComputeFogFactor(p.positionCS.z);
                return v;
            }

            float Hash(float2 p) { return frac(sin(dot(p, float2(127.1, 311.7))) * 43758.5453); }
            float Noise(float2 p)
            {
                float2 i = floor(p), f = frac(p);
                float2 u = f * f * (3 - 2 * f);
                return lerp(lerp(Hash(i), Hash(i + float2(1, 0)), u.x), lerp(Hash(i + float2(0, 1)), Hash(i + float2(1, 1)), u.x), u.y);
            }
            float Waves(float2 p, float t)
            {
                return Noise(p * 0.45 + float2(t * 0.6, t * 0.35)) * 0.6
                     + Noise(p * 1.3 - float2(t * 0.4, -t * 0.7)) * 0.3
                     + Noise(p * 3.1 + float2(-t, t * 0.8)) * 0.1;
            }

            half4 Frag(Varyings v) : SV_Target
            {
                float t = _Time.y * _Flow;
                float2 p = v.positionWS.xz;
                const float e = 0.15;
                float h = Waves(p, t), hx = Waves(p + float2(e, 0), t), hz = Waves(p + float2(0, e), t);
                float3 n = normalize(float3(-(hx - h) / e * _Ripple, 1, -(hz - h) / e * _Ripple));
                if (_RainOnWater > 0.01) // drops: a jitter of small rings close by
                {
                    float near = _RainOnWater * saturate(1 - v.screen.w / 45); float2 q = p * 7; float s = floor(_Time.y * 12);
                    n = normalize(n + float3(Noise(q + s * 3.7) - 0.5, 0, Noise(q - s * 5.1) - 0.5) * 0.5 * near);
                }
                float3 view = GetWorldSpaceNormalizeViewDir(v.positionWS);

                // How much water is under this point, along the look, then roughly straight down.
                float2 uv = v.screen.xy / v.screen.w;
                float scene = LinearEyeDepth(SampleSceneDepth(uv), _ZBufferParams);
                float depth = max(0, scene - v.screen.w) * saturate(abs(view.y) + 0.15);

                Light sun = GetMainLight();
                float4 lent = LandColour(TEXTURE2D_ARGS(_LandWater, sampler_LinearClamp), v.positionWS); lent.rgb *= LandLight(_Shallow.rgb) / 0.376; // the region's water, as bright as the hour leaves it
                half3 water = lerp(lerp(_Shallow.rgb, lent.rgb, lent.a), lerp(_Deep.rgb, lent.rgb * 0.35, lent.a), saturate(depth / _Clear)) * (0.55 + 0.45 * saturate(sun.direction.y));
                float fresnel = pow(1 - saturate(dot(n, view)), 4);
                float glint = pow(saturate(dot(n, normalize(sun.direction + view))), 180) * 1.4;
                half3 colour = lerp(water, _Sky.rgb, fresnel * 0.85) + glint * sun.color;
                float foam = (1 - smoothstep(0.0, 0.35, depth)) * (0.5 + 0.5 * Noise(p * 2.3 + t));
                colour = lerp(colour, half3(0.92, 0.95, 0.95), foam * 0.45);
                float alpha = max(saturate(0.35 + depth / (_Clear * 0.6)), fresnel * 0.9);
                return half4(MixFog(colour, v.fog), saturate(alpha * 0.95 + 0.05));
            }
            ENDHLSL
        }
    }
}
