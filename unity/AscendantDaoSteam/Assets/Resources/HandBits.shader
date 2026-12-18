// What flies off the work: chips, sparks, steam, drops, a ring on the water, embers from a fire that is fed, and a little light gathering where
// something is finished. One draw for each burst, all of it worked out here from its age: nothing is moved by the processor (HandBits.cs).
// The mesh: a seed in position, the corner in uv.
Shader "AscendantDao/HandBits"
{
    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" "Queue" = "Transparent+20" "RenderType" = "Transparent" "IgnoreProjector" = "True" }
        Pass
        {
            Tags { "LightMode" = "UniversalForward" }
            Blend One OneMinusSrcAlpha ZWrite Off Cull Off
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex Vert
            #pragma fragment Frag
            #include_with_pragmas "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Fog.hlsl"
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"
            float4 _From;   // where, and its age in seconds
            float4 _Way;    // which way and how fast, metres a second, and how wide it spreads (0 to 1)
            float4 _Sort;   // what it is, how many of the seeds (0 to 1), how large in metres, how long it lasts
            float4 _Tint, _Tint2; // between these two; alpha: how much of it is its own light
            float4 _Low;    // the height it lands on
            struct Attributes { float3 seed : POSITION; float2 corner : TEXCOORD0; };
            struct Varyings { float4 cs : SV_POSITION; float2 uv : TEXCOORD0; half4 colour : TEXCOORD1; float2 sort : TEXCOORD2; float fog : TEXCOORD3; };

            Varyings Vert(Attributes v)
            {
                Varyings o = (Varyings)0; o.cs = float4(0, 0, -2, 1); float kind = _Sort.x; float2 c = v.corner * 2 - 1; float3 s = v.seed;
                float own = frac(s.x * 91.7 + s.y * 37.3 + s.z * 11.9); if (own > _Sort.y) return o;
                float life = _Sort.w * (0.55 + 0.45 * s.y), t = _From.w, age = t / life; if (age >= 1) return o;
                float3 round = normalize(s * 2 - 1 + 0.001), p = _From.xyz, vel = lerp(_Way.xyz, round * length(_Way.xyz), _Way.w * (0.35 + 0.65 * own)) * (0.55 + 0.75 * s.z);
                float size = _Sort.z * (0.5 + s.x), a = 1; float3 side, up, to = normalize(_WorldSpaceCameraPos - p);
                if (kind > 3.5 && kind < 4.5)
                {
                    // Rings on the water: the first few seeds only, one after another, flat.
                    float nth = floor(v.seed.x * 64 + 0.5); if (nth > 2.5) return o; age = (t - nth * 0.16) / _Sort.w; if (age <= 0 || age >= 1) return o;
                    float r = _Sort.z * (0.15 + 0.85 * sqrt(age)); p += float3(c.x * r, 0.015, c.y * r); a = (1 - age) * (1 - age);
                }
                else
                {
                    float g = kind < 0.5 || kind > 2.5 && kind < 3.5 ? 9.8 : kind < 1.5 ? 6 : 0;
                    if (kind > 1.5 && kind < 2.5) { p += vel * t * (1 - 0.35 * age) + float3(sin(t * 1.7 + own * 30), 0, cos(t * 1.3 + own * 20)) * 0.05 * age; size *= 0.5 + 2.2 * age; a = smoothstep(0, 0.2, age) * (1 - age); }
                    else if (kind > 4.5 && kind < 5.5) { p += round * 0.1 + vel * t + float3(sin(t * 5 + own * 40), 0, cos(t * 4 + own * 30)) * 0.04; a = 1 - age; }
                    else if (kind > 6.5)
                    {
                        // Petals: let go anywhere in a wide crown (_Way.w across), falling slowly and swaying, to lie where they land.
                        p += round * float3(1, 0.3, 1) * _Way.w + _Way.xyz * t * (0.6 + 0.8 * own) + float3(sin(t * 1.3 + own * 40), 0, cos(t * 1.1 + own * 30)) * 0.3;
                        if (p.y < _Low.x) p.y = _Low.x + 0.02; a = smoothstep(0, 0.1, age) * smoothstep(1, 0.8, age);
                    }
                    else if (kind > 5.5) { float in_ = 1 - age; p += round * float3(1, 0.7, 1) * length(_Way.xyz) * in_ * in_; a = smoothstep(0, 0.25, age) * smoothstep(1, 0.8, age); }
                    else { p += vel * t - float3(0, 0.5 * g * t * t, 0); vel.y -= g * t; if (p.y < _Low.x) { p.y = _Low.x + 0.004; vel = 0; if (kind > 2.5) return o; } a = kind < 0.5 ? smoothstep(1, 0.85, age) : 1 - age * age; }
                    side = normalize(cross(float3(0, 1, 0), to)); up = cross(to, side); float2 q = c * size;
                    if (kind < 0.5) { float turn = (own * 6.3 + t * (6 + 9 * s.z) * step(0.0001, dot(vel, vel))); float2 k = float2(cos(turn), sin(turn)); q = float2(q.x * k.x - q.y * k.y * 0.5, q.x * k.y + q.y * k.x * 0.5); }
                    else if (kind > 6.5) { float turn = own * 6.3 + t * (1.2 + 2 * s.z); float2 k = float2(cos(turn), sin(turn)); q = float2(q.x * k.x - q.y * k.y * 0.45, q.x * k.y + q.y * k.x * 0.45); }
                    else if (kind < 1.5 || kind > 2.5 && kind < 3.5) { float2 run = float2(dot(vel, side), dot(vel, up)); float fast = length(run); run = fast > 0.01 ? run / fast : float2(0, 1); q = run * c.y * size * (1 + fast * (kind < 1.5 ? 1.6 : 0.5)) + float2(-run.y, run.x) * c.x * size * 0.5; }
                    p += side * q.x + up * q.y;
                }
                o.cs = TransformWorldToHClip(p); o.uv = c; o.sort = float2(kind, own); o.fog = ComputeFogFactor(o.cs.z);
                half4 tint = lerp(_Tint, _Tint2, frac(own * 7.3)); half3 day = SampleSH(float3(0, 1, 0)) + GetMainLight().color * 0.45;
                o.colour = half4(tint.rgb * lerp(day, half3(1, 1, 1), saturate(tint.a)), a);
                return o;
            }

            half4 Frag(Varyings i) : SV_Target
            {
                float r = length(i.uv), kind = i.sort.x; half a = i.colour.a, own = 0;
                if (kind < 0.5 || kind > 6.5) { a *= step(abs(i.uv.x) * 0.8 + abs(i.uv.y), 0.95); }
                else if (kind < 1.5) { a *= saturate(1 - abs(i.uv.x)) * smoothstep(1, 0.4, abs(i.uv.y)); own = 1; }
                else if (kind < 2.5) { half soft = saturate(1 - r); a *= soft * soft * 0.5; }
                else if (kind < 3.5) { a *= smoothstep(1, 0.5, r) * 0.75; }
                else if (kind < 4.5) { a *= smoothstep(0.8, 0.95, r) * smoothstep(1, 0.96, r) * 0.6; }
                else { half soft = saturate(1 - r); a *= soft * soft + smoothstep(0.4, 0.1, r); own = 1; }
                half3 c = MixFog(i.colour.rgb, i.fog) * a;
                return half4(c, own > 0.5 ? a * 0.15 : a);
            }
            ENDHLSL
        }
    }
}
