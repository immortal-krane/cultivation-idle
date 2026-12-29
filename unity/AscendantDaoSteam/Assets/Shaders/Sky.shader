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
        _Stars ("Stars", Range(0, 1)) = 0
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
                float _CloudCover, _Disc, _Stars;
                float4 _SunAt;
            CBUFFER_END
            float _Shower, _GreatMoon; // Scripts/Game/Heavens.cs; 0 on most nights
            float _Storm, _Downpour; // Scripts/Game/SkyClouds.cs; 0 but in a storm, and in hard rain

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
                if (_GreatMoon > 0.001)
                {
                    // The moon of Mid-Autumn: nearly twice as wide, pale gold, with its dim seas and a ring of light in the air.
                    float3 side = normalize(cross(s, float3(0, 1, 0.01))); float2 face = float2(dot(d, side), dot(d, cross(side, s))) * 75;
                    float seas = smoothstep(0.42, 0.7, Fbm(face * 0.9 + 4.3)) * 0.34; float3 gold = lerp(_Glow.rgb, float3(1, 0.9, 0.68), _GreatMoon);
                    c += gold * _Disc * (1 - seas * _GreatMoon) * smoothstep(lerp(0.99955, 0.9986, _GreatMoon), lerp(0.99985, 0.99882, _GreatMoon), towards);
                    c += gold * _Disc * _GreatMoon * (pow(towards, 260) * 0.16 + pow(towards, 40) * 0.05);
                }
                else c += _Glow.rgb * _Disc * smoothstep(0.99955, 0.99985, towards);
                if (_Stars > 0.01 && d.y > 0.03)
                {
                    // Stars: one in some of the squares of a net over the sky, each with its own size and its own slow flicker.
                    float3 q = d * 150; float3 cell = floor(q); float h = Hash(cell.xy + cell.z * 17.3);
                    float3 at = cell + 0.5 + 0.3 * (float3(Hash(cell.yz + 3.1), Hash(cell.zx + 5.7), Hash(cell.xy + 9.2)) - 0.5);
                    float big = step(0.972, h) * (0.35 + 0.65 * frac(h * 913.7)), twinkle = 0.8 + 0.2 * sin(_Time.y * (1.3 + 3 * frac(h * 77)) + h * 400);
                    c += float3(0.85, 0.92, 1) * big * twinkle * _Stars * exp(-dot(q - at, q - at) * 26) * smoothstep(0.03, 0.3, d.y) * 1.5;
                }
                if (_Shower * _Stars > 0.01 && d.y > 0.06)
                {
                    // Falling stars, all out of one place in the sky: each of three runs its own few seconds, and burns for less than one.
                    const float3 out_ = float3(0.29, 0.83, -0.48);
                    for (int k = 0; k < 3; k++)
                    {
                        float t = _Time.y / (2.7 + 1.3 * k) + k * 0.37, f = frac(t) / 0.26; float2 n = float2(fmod(floor(t), 509) * 0.0137, k * 0.31 + 0.11);
                        if (f >= 1 || Hash(n) < 0.3) continue;
                        float turn = Hash(n + 0.23) * 6.2832, high = lerp(0.5, 1.25, Hash(n + 0.57)), len = lerp(0.2, 0.42, Hash(n + 0.71));
                        float3 a = float3(cos(high) * cos(turn), sin(high), cos(high) * sin(turn)), v = normalize(a - out_ * dot(a, out_) + 0.0001);  v = normalize(v - a * dot(v, a));
                        float across = dot(d, cross(a, v)) / 0.0016, back = len * f - atan2(dot(d, v), dot(d, a)); // back: how far behind its head
                        c += float3(0.9, 0.95, 1) * exp(-across * across) * smoothstep(-0.004, 0, back) * saturate(1 - back / 0.13) * sin(f * 3.1416) * _Shower * _Stars * smoothstep(0.06, 0.25, d.y) * 1.8;
                    }
                }
                if (d.y > 0.02)
                {
                    // High thin cloud on a flat sheet overhead, stretched along the wind, gone before the horizon.
                    float2 p = d.xz / (d.y + 0.12) * float2(1.1, 2.3) + _Time.y * float2(0.004, 0.0015);
                    float n = Fbm(p + Fbm(p * 1.7) * 0.6);
                    float m = smoothstep(1 - _CloudCover, 1.25 - _CloudCover * 0.6, n + 0.22) * smoothstep(0.02, 0.28, d.y);
                    float3 body = _Cloud.rgb;
                    // A storm's cloud is not one grey: broad heavy and thin masses that move across it.
                    if (_Storm > 0.01) body *= 1 + _Storm * 0.6 * (Noise(p * 0.55 + _Time.y * float2(0.02, 0.008)) + 0.5 * Noise(p * 1.3 - _Time.y * float2(0.012, 0.004)) - 0.75);
                    c = lerp(c, body + _Glow.rgb * pow(towards, 5) * 0.2, m * 0.75);
                }
                if (_Downpour > 0.01 && d.y > 0 && d.y < 0.32)
                {
                    // Rain hanging far off: darker curtains low in the sky, streaked and slanting, slowly moving. None in the haze band.
                    float2 round = d.xz / max(length(d.xz), 0.001);
                    float2 q = round * 4.5 + _Time.y * float2(0.012, 0.005);
                    float hangs = smoothstep(0.5, 0.72, Noise(q) * 0.7 + Noise(q * 3.1 + 5.3) * 0.3);
                    float streak = 0.75 + 0.5 * Noise(round * 55 + d.y * float2(9, 4));
                    c *= 1 - 0.24 * _Downpour * hangs * streak * smoothstep(0, 0.07, d.y) * (1 - smoothstep(0.1, 0.32, d.y));
                }
                return half4(c, 1);
            }
            ENDHLSL
        }
    }
}
