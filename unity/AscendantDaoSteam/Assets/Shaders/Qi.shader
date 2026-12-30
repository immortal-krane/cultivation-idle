// Qi gathering to the cultivator: motes that come in out of the air on slow spirals and sink into the body, few when they
// only stand and breathe, many in the moments of a breakthrough; and, when one comes, a ring that runs out over the ground.
// The mesh is made by QiSigns.cs (a seed in position, the corner in uv; uv.z 1 for the ring); it stays at the body's middle.
Shader "AscendantDao/Qi"
{
    Properties { [HDR] _Colour ("Colour", Color) = (0.75, 1.5, 1.25, 1) }
    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" "Queue" = "Transparent+30" "RenderType" = "Transparent" "IgnoreProjector" = "True" }
        Pass
        {
            Tags { "LightMode" = "UniversalForward" }
            Blend One OneMinusSrcAlpha ZWrite Off Cull Off
            HLSLPROGRAM
            #pragma vertex Vert
            #pragma fragment Frag
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
            CBUFFER_START(UnityPerMaterial)
                half4 _Colour;
            CBUFFER_END
            float4 _Qi;     // how many of the motes (0 to 1), how fast the draught, the ring's age (0 to 1, less than 0 none), how bright
            float4 _QiTint; // the colour of the ground they sit on, and how much of all this is meant (0: the plain look)
            float4 _QiFrom; // where the motes set out there: how high over the body's middle, over how much height, how far out, how much they turn
            float4 _QiShape; // what they are there: x 0 motes, 1 embers, 2 flakes of frost, 3 wisps, 4 rings as on water among the motes; y how large; z how much of what lies behind they cover; w 1 with the calm setting: no flicker, and slow turning and waving
            struct Attributes { float3 seed : POSITION; float3 corner : TEXCOORD0; };
            struct Varyings { float4 cs : SV_POSITION; float3 uv : TEXCOORD0; half a : TEXCOORD1; };

            Varyings Vert(Attributes v)
            {
                Varyings o = (Varyings)0; o.cs = float4(0, 0, -2, 1); float3 mid = TransformObjectToWorld(float3(0, 0, 0)); float2 c = v.corner.xy * 2 - 1;
                if (v.corner.z > 0.5)
                {
                    if (_Qi.z < 0) return o; float r = 0.4 + 8.5 * (1 - pow(1 - _Qi.z, 2.2));
                    o.cs = TransformWorldToHClip(mid + float3(c.x * r, -0.82, c.y * r)); o.uv = float3(c, 1); o.a = (1 - _Qi.z) * (1 - _Qi.z); return o;
                }
                float own = frac(v.seed.x * 91.7 + v.seed.y * 37.3 + v.seed.z * 11.9); if (own > _Qi.x) return o;
                float life = frac(_Time.y * (0.1 + 0.06 * v.seed.y) * _Qi.y + own * 13.1), in_ = life * life * (3 - 2 * life);
                float3 way0 = lerp(float3((v.seed.y - 0.35) * 2.6, 1, 1), float3(_QiFrom.x + v.seed.y * _QiFrom.y, _QiFrom.z, _QiFrom.w), _QiTint.w);
                float far = lerp((1.6 + 1.6 * v.seed.x) * way0.y, 0.12, in_), turn = v.seed.z * 6.283 + in_ * (2.2 + own * 2.6) * way0.z, high = lerp(way0.x, 0.1, in_) + 0.12 * sin(_Time.y * 1.1 + own * 30) * (1 - in_);
                float3 p = mid + float3(cos(turn) * far, high, sin(turn) * far), to = normalize(_WorldSpaceCameraPos - p), side = normalize(cross(float3(0, 1, 0), to)), up = cross(to, side);
                // Drawn out a little along its way as it hurries in.
                float3 way = float3(-sin(turn), 0, cos(turn)); float size = 0.016 + 0.016 * v.seed.y; float2 run = float2(dot(way, side), dot(way, up));
                float2 q = c * size; q += run * dot(c, normalize(run + 1e-4)) * size * 1.4 * in_; float flicker = 1;
                [branch] if (_QiShape.x > 0.5)
                {
                    float what = _QiShape.x; size *= _QiShape.y; float2 along = normalize(run + float2(0.001, 0));
                    if (what < 1.5) { q = c * size * float2(0.75, 1.7 - 0.5 * in_); flicker = _QiShape.w > 0.5 ? 0.8 : 0.7 + 0.3 * sin(_Time.y * 17 + own * 50); }
                    else if (what < 2.5) { float s, k; sincos(_Time.y * (own - 0.5) * (_QiShape.w > 0.5 ? 0.4 : 1.6) + own * 40, s, k); q = float2(c.x * k - c.y * s, c.x * s + c.y * k) * size * (1 - 0.5 * in_); }
                    else if (what < 3.5) q = (along * c.x * 5.5 + float2(-along.y, along.x) * c.y * 1.2) * size;
                    else if (frac(own * 57.3) < 0.2)
                    {
                        // One in five opens as a ring where it set out, flat and low, and does not travel.
                        float r = 0.06 + 0.42 * life, turn0 = v.seed.z * 6.283; float3 lies = mid + float3(cos(turn0) * (0.6 + 1.1 * v.seed.x), -0.74, sin(turn0) * (0.6 + 1.1 * v.seed.x));
                        o.cs = TransformWorldToHClip(lies + float3(c.x * r, 0, c.y * r)); o.uv = float3(c, 5); o.a = smoothstep(0, 0.1, life) * (1 - life) * (1 - life); return o;
                    }
                    else { what = 0; q = c * size * 0.6; }
                    o.cs = TransformWorldToHClip(p + side * q.x + up * q.y); o.uv = float3(c, what > 0 ? what + 1 : 6); o.a = flicker * smoothstep(0, 0.18, life) * smoothstep(0.92, 0.62, life) * saturate(distance(p, _WorldSpaceCameraPos) - 0.8); return o;
                }
                o.cs = TransformWorldToHClip(p + side * q.x + up * q.y); o.uv = float3(c, 0); o.a = smoothstep(0, 0.18, life) * smoothstep(0.92, 0.62, life) * saturate(distance(p, _WorldSpaceCameraPos) - 0.8);
                return o;
            }
            half4 Frag(Varyings i) : SV_Target
            {
                float r = length(i.uv.xy); half a;
                [branch] if (i.uv.z > 1.5)
                {
                    float2 c = i.uv.xy;
                    if (i.uv.z < 2.5) { float e = length(float2(c.x * (1.7 + 0.9 * c.y), c.y)); a = saturate(1 - e); a = a * a * 0.6 + smoothstep(0.55, 0.15, e); } // an ember: round below, drawn to a point above
                    else if (i.uv.z < 3.5)
                    {
                        // Six arms, each with a pair of barbs.
                        float t = abs(frac(atan2(c.y, c.x) / 1.0472 + 0.5) - 0.5) * 1.0472; float2 arm = float2(cos(t), sin(t)) * r;
                        a = smoothstep(0.13, 0.04, arm.y) * smoothstep(1, 0.85, r); a = max(a, smoothstep(0.12, 0.04, abs(arm.y - (arm.x - 0.42) * 0.8)) * step(0.42, arm.x) * smoothstep(0.8, 0.7, arm.x)); a = max(a, saturate(1 - r) * 0.25);
                    }
                    else if (i.uv.z < 4.5) { float y = c.y + 0.35 * sin(c.x * 3.2 + _Time.y * (_QiShape.w > 0.5 ? 0.3 : 1.3)); a = exp(-y * y * 14) * saturate(1 - c.x * c.x) * 0.8; } // a wisp: a thread that waves
                    else if (i.uv.z < 5.5) a = smoothstep(0.74, 0.9, r) * smoothstep(1, 0.92, r) + smoothstep(0.4, 0.52, r) * smoothstep(0.62, 0.55, r) * 0.45, a *= 0.65; // a ring, and a fainter one in it
                    else a = saturate(1 - r) * 0.6 + smoothstep(0.4, 0.15, r) * 0.6;
                    a = saturate(a * i.a); return half4(_QiTint.rgb * a * _Qi.w, a * _QiShape.z * saturate(_Qi.w));
                }
                if (i.uv.z > 0.5) a = (smoothstep(0.8, 0.97, r) * smoothstep(1, 0.985, r) + smoothstep(0.55, 1, r) * step(r, 1) * 0.16) * i.a * 0.8;
                else { half soft = saturate(1 - r); a = (soft * soft * 0.7 + smoothstep(0.35, 0.1, r)) * i.a * 0.85; }
                return half4(lerp(_Colour.rgb, _QiTint.rgb, _QiTint.w) * a * _Qi.w, a * 0.3);
            }
            ENDHLSL
        }
    }
}
