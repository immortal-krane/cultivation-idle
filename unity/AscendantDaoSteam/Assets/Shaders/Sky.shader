// The Steam world's sky: the haze's own colour at the horizon (so far hills melt into it), deepening
// upward, a glow round the sun, its soft disc, and thin high cloud drifting. No picture. DayLight.cs
// sets the colours for the hour.
Shader "AscendantDao/Sky"
{
    Properties
    {
        _Horizon ("Horizon (the haze)", Color) = (0.78, 0.84, 0.88, 1)
        _Zenith ("Overhead", Color) = (0.36, 0.55, 0.78, 1)
        _Glow ("Glow round the sun", Color) = (1, 0.9, 0.7, 1)
        _Cloud ("Cloud", Color) = (1, 0.98, 0.95, 1)
        _CloudCover ("Cloud cover", Range(0, 1)) = 0.45
        _Disc ("Sun's disc", Range(0, 4)) = 2
        _SunAt ("Towards the sun", Vector) = (0.3, 0.6, 0.6, 0)
    }
    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" "Queue" = "Background" "RenderType" = "Background" "PreviewType" = "Skybox" }
        Cull Off ZWrite Off
        Pass
        {
            HLSLPROGRAM
            #pragma vertex Vert
            #pragma fragment Frag
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"

            CBUFFER_START(UnityPerMaterial)
                half4 _Horizon, _Zenith, _Glow, _Cloud;
                float _CloudCover, _Disc;
                float4 _SunAt;
            CBUFFER_END

            struct Varyings { float4 positionCS : SV_POSITION; float3 dir : TEXCOORD0; };
            Varyings Vert(float4 p : POSITION)
            {
                Varyings o;
                o.positionCS = TransformObjectToHClip(p.xyz);
                o.dir = p.xyz;
                return o;
            }

            float Hash(float2 p) { p = frac(p * float2(123.34, 456.21)); p += dot(p, p + 45.32); return frac(p.x * p.y); }
            float Noise(float2 p)
            {
                float2 i = floor(p), f = frac(p);
                float2 u = f * f * (3 - 2 * f);
                return lerp(lerp(Hash(i), Hash(i + float2(1, 0)), u.x), lerp(Hash(i + float2(0, 1)), Hash(i + float2(1, 1)), u.x), u.y);
            }
            float Fbm(float2 p)
            {
                float a = 0.5, s = 0;
                for (int k = 0; k < 5; k++) { s += a * Noise(p); p = p * 2.03 + 17.7; a *= 0.5; }
                return s;
            }

            half4 Frag(Varyings i) : SV_Target
            {
                float3 d = normalize(i.dir), s = normalize(_SunAt.xyz);
                float up = saturate(d.y);
                float3 c = lerp(_Horizon.rgb, _Zenith.rgb, 1 - pow(1 - up, 2.6));
                // Warm towards the sun, low in the sky most of all.
                float towards = saturate(dot(d, s));
                c += _Glow.rgb * (pow(towards, 6) * 0.22 * pow(1 - up, 2) + pow(towards, 60) * 0.25) * smoothstep(0.0, 0.07, d.y); // not in the haze band, where the last hills melt away
                c += _Glow.rgb * _Disc * smoothstep(0.99955, 0.99985, towards);
                if (d.y > 0.02)
                {
                    // High thin cloud on a flat sheet overhead, stretched along the wind, gone before the horizon.
                    float2 p = d.xz / (d.y + 0.12) * float2(1.1, 2.3) + _Time.y * float2(0.004, 0.0015);
                    float n = Fbm(p + Fbm(p * 1.7) * 0.6);
                    float m = smoothstep(1 - _CloudCover, 1.25 - _CloudCover * 0.6, n + 0.22) * smoothstep(0.02, 0.28, d.y);
                    c = lerp(c, _Cloud.rgb + _Glow.rgb * pow(towards, 5) * 0.2, m * 0.75);
                }
                return half4(c, 1);
            }
            ENDHLSL
        }
    }
}
