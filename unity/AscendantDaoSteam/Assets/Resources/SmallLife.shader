// Fireflies and butterflies (SmallLife.cs): one draw for each kind, and every wander, blink and wingbeat worked out here from the clock.
// Midges are squares as fireflies are, many to one place, small, dark and quick.
// The processor only says where each has its place (_Seats: the ground there, and how much of it is to be seen; _Leans: how the ground falls away round it). They give way to whoever
// walks into them. The mesh: a firefly is a square, a butterfly two wings; uv.x is which one, uv.y its own chance, uv2 a corner or a side and a shade.
Shader "AscendantDao/SmallLife"
{
    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" "Queue" = "Transparent+10" "RenderType" = "Transparent" "IgnoreProjector" = "True" }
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
            float4 _Seats[96]; // as many as SmallLife.cs has room for
            float4 _Leans[96]; // how much the ground rises for each metre along x and z
            float4 _You;    // whoever walks there, and the clock in seconds
            float4 _Sort;   // 0 a firefly, 1 a butterfly, 2 a midge; how large in metres; how far off it begins to fade, and is gone
            float4 _Tints[4];
            struct Attributes { float3 at : POSITION; float2 which : TEXCOORD0; float2 more : TEXCOORD1; };
            struct Varyings { float4 cs : SV_POSITION; float2 uv : TEXCOORD0; half4 colour : TEXCOORD1; float fog : TEXCOORD2; };

            Varyings Vert(Attributes v)
            {
                Varyings o = (Varyings)0; o.cs = float4(0, 0, -2, 1); int n = (int)(v.which.x + 0.5); float4 seat = _Seats[n]; if (seat.w <= 0.001) return o;
                float own = v.which.y, own2 = frac(own * 57.31), quick = 0.7 + 0.6 * frac(own * 13.7), t = _You.w, phase = own * 6.283; bool wings = _Sort.x > 0.5 && _Sort.x < 1.5, midge = _Sort.x > 1.5;
                float3 p = seat.xyz; float a = t * 0.5 * quick + phase;
                if (wings) { p.xz += float2(sin(a), sin(a * 0.7)) * 1.7; p.y += 0.6 + own2 * 1.1 + sin(t * 2.3 + phase) * 0.2; }
                else if (midge)
                {
                    // A loose ball a metre across that drifts as one, each darting about in it.
                    float2 drift = float2(sin(t * 0.23 + seat.x), cos(t * 0.19 + seat.z)) * 0.5; float h = own2 * 2 - 1, wide = 0.55 * sqrt(1 - h * h * 0.8), b = t * (1.7 + 2.2 * frac(own * 91.7)) * (own > 0.5 ? 1 : -1) + phase;
                    p.xz += drift + float2(sin(b), cos(b * 0.83 + phase)) * wide * (0.45 + 0.55 * frac(own * 23.9)); p.y += 1.4 + h * 0.6 + sin(t * 2.9 * quick + phase) * 0.12;
                }
                else { p.xz += float2(sin(t * 0.35 * quick + phase), cos(t * 0.28 * quick + phase * 1.7)) * 1.4; p.y += 0.55 + own2 * 1.9 + sin(t * 0.8 + phase) * 0.3; }
                float2 off = p.xz - _You.xz; float r = length(off), give = saturate(1 - r / 2.4); give *= give; p.xz += off / max(r, 0.05) * give * 2.0; if (wings) p.y += give * 1.1;
                p.y += dot(p.xz - seat.xz, _Leans[n].xy); // as high over a slope as over the flat
                float lens = distance(p, _WorldSpaceCameraPos), seen = seat.w * smoothstep(_Sort.w, _Sort.z, r) * smoothstep(0.7, 1.8, lens); if (seen <= 0.001) return o;
                half3 tint = _Tints[(int)(own * 3.999)].rgb;
                if (wings)
                {
                    // Hinged on the body's line: the wings go up and down together, with a glide now and then.
                    float beat = 0.5 + 0.5 * sin(t * 13 * quick + phase), glide = smoothstep(0.75, 0.95, sin(t * 0.6 * quick + phase * 3)), up = lerp(-0.25 + 1.45 * beat, 0.25, glide);
                    float2 way = normalize(float2(cos(a), 0.7 * cos(a * 0.7)) + 0.0001); float3 fore = float3(way.x, 0, way.y), side = float3(way.y, 0, -way.x); float s = _Sort.y * (0.8 + 0.4 * own2) * seen;
                    p += (side * v.at.x * v.more.x * cos(up) + float3(0, 1, 0) * v.at.x * sin(up) + fore * v.at.z) * s;
                    half3 day = SampleSH(float3(0, 1, 0)) + GetMainLight().color * 0.45; o.colour = half4(tint * day * max(v.more.y, 0.55 * smoothstep(5, 12, lens)), 1); // far off the dark rim would swallow the colour
                }
                else if (midge)
                {
                    float3 to = normalize(_WorldSpaceCameraPos - p), side = normalize(cross(float3(0, 1, 0), to)), up = cross(to, side); p += (side * v.more.x + up * v.more.y) * _Sort.y;
                    o.colour = half4(tint * (SampleSH(float3(0, 1, 0)) + 0.15), 0.85 * seen);
                }
                else
                {
                    // A slow pulse with the dark between, each in its own time.
                    float pulse = saturate(sin(t * 1.3 * quick + phase)); float3 to = normalize(_WorldSpaceCameraPos - p), side = normalize(cross(float3(0, 1, 0), to)), up = cross(to, side);
                    p += (side * v.more.x + up * v.more.y) * _Sort.y; o.colour = half4(tint * 2, pulse * pulse * seen);
                }
                o.uv = v.more; o.cs = TransformWorldToHClip(p); o.fog = ComputeFogFactor(o.cs.z); return o;
            }

            half4 Frag(Varyings i) : SV_Target
            {
                if (_Sort.x > 1.5) { half dot_ = i.colour.a * smoothstep(1, 0.4, length(i.uv)); return half4(MixFog(i.colour.rgb, i.fog) * dot_, dot_); }
                if (_Sort.x > 0.5) return half4(MixFog(i.colour.rgb, i.fog), 1);
                half soft = saturate(1 - length(i.uv)), a = i.colour.a * (soft * soft * 0.35 + smoothstep(0.78, 0.9, soft));
                return half4(MixFog(i.colour.rgb, i.fog) * a, a * 0.1);
            }
            ENDHLSL
        }
    }
}
