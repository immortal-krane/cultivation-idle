// What is left on the ground: boot and paw prints where it is soft, char, and the circle of a breakthrough. Each is a box
// laid over the ground, all 128 in one draw (Marks.cs); what is painted is found from the picture of distances, so a mark
// follows every stone and stair under it. Prints only darken, so they need no light of their own.
Shader "AscendantDao/Marks"
{
    SubShader
    {
        // After the picture of distances is taken, before the grass.
        Tags { "RenderPipeline" = "UniversalPipeline" "Queue" = "AlphaTest+55" "RenderType" = "Transparent" "IgnoreProjector" = "True" }
        Pass
        {
            Name "Marks"
            Tags { "LightMode" = "UniversalForward" }
            Cull Front ZTest GEqual ZWrite Off Blend One OneMinusSrcAlpha
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex Vert
            #pragma fragment Frag
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/DeclareDepthTexture.hlsl"
            #include "LandTint.hlsl"
            #define MOST 128
            float4 _MarkAt[MOST];   // the middle, and half its size (less than nothing: a left foot)
            float4 _MarkWay[MOST];  // which way it points, and when it was made
            float4 _MarkUp[MOST];   // away from the ground, and how long it lasts
            float4 _MarkMore[MOST]; // kind (0 boot, 1 paw, 2 char, 3 circle, 4 a wet foot, 5 a keel's furrow), how soft the soil is (under nought: bare earth's share in hundredths, and behind the point the dune's), how strong, seconds to fade
            float _MarkNow;

            struct Attributes { float4 positionOS : POSITION; float2 uv : TEXCOORD0; };
            struct Varyings
            {
                float4 positionCS : SV_POSITION;
                nointerpolation float4 at : TEXCOORD0;
                nointerpolation float4 side : TEXCOORD1; // and the kind
                nointerpolation float4 up : TEXCOORD2;   // and how strong now
                nointerpolation float4 way : TEXCOORD3;  // and how old
                nointerpolation float high : TEXCOORD4;
            };

            // How far the land's grass is sand's yellow there: 1 on the dunes, 0 in the green of an oasis.
            float Sandy(float3 p) { float4 g = LandColour(TEXTURE2D_ARGS(_LandGrass, sampler_LinearClamp), p); return g.a * smoothstep(1.2, 1.42, g.r / max(g.g, 0.01)); }

            Varyings Vert(Attributes v)
            {
                Varyings o = (Varyings)0; int i = (int)(v.uv.x + 0.5);
                float4 at = _MarkAt[i], way = _MarkWay[i], up = _MarkUp[i], more = _MarkMore[i]; float age = _MarkNow - way.w, size = abs(at.w);
                float much = more.z * (1 - smoothstep(up.w - more.w, up.w, age)) * step(age, up.w); bool print = more.x < 1.5, damp = more.x > 3.5;
                if (much > 0 && print) much *= max(LandSnow(at.xyz, up.xyz, 0.72), more.y < 0 ? floor(-more.y) * 0.01 + frac(-more.y) * Sandy(at.xyz) : more.y) * (1 - smoothstep(28, 42, distance(at.xyz, _WorldSpaceCameraPos)));
                if (damp) much *= 1 - smoothstep(28, 42, distance(at.xyz, _WorldSpaceCameraPos));
                if (much < 0.03) { o.positionCS = float4(0, 0, 0, 1); return o; } // nothing to see: the box is one point
                float3 side = cross(up.xyz, way.xyz); float high = print || damp && more.x < 4.5 ? 0.12 : 0.35;
                float3 p = at.xyz + (side * v.positionOS.x + way.xyz * v.positionOS.z) * size + up.xyz * v.positionOS.y * high;
                o.positionCS = TransformWorldToHClip(p); o.at = at; o.side = float4(side, more.x); o.up = float4(up.xyz, much); o.way = float4(way.xyz, age); o.high = high; return o;
            }

            float Round(float2 q, float2 c, float2 r) { return 1 - length((q - c) / r); } // over 0 inside
            float Boot(float2 q) { return max(max(Round(q, float2(0.06, 0.36), float2(0.36, 0.56)), Round(q, float2(-0.02, -0.56), float2(0.28, 0.36))), Round(q, float2(0, -0.2), float2(0.25, 0.6))); }
            float Paw(float2 q)
            {
                float s = Round(q, float2(0, -0.28), float2(0.5, 0.4)); q.x = abs(q.x);
                return max(s, max(Round(q, float2(0.2, 0.52), float2(0.17, 0.26)), Round(q, float2(0.58, 0.2), float2(0.17, 0.25))));
            }
            float Line(float d, float half_, float soft) { return 1 - smoothstep(half_ - soft, half_ + soft, abs(d)); }

            half4 Circle(float2 q, float age)
            {
                static const uint Lines[8] = { 7, 6, 2, 4, 0, 1, 5, 3 }; // the eight trigrams as Fu Xi set them round, the lowest line innermost
                float r = length(q), turn = atan2(q.x, q.y) / TWO_PI, soft = max(0.004, fwidth(r)); turn += turn < 0 ? 1 : 0;
                float drawn = saturate((age / 1.1 - turn) * 6); // it is drawn once round, as a brush would
                float ink = max(Line(r - 0.93, 0.014, soft), max(Line(r - 0.87, 0.005, soft) * 0.7, Line(r - 0.5, 0.008, soft)));
                float eighth = turn * 8; uint which = (uint)(eighth + 0.5) % 8; float along = (eighth - floor(eighth + 0.5)) * TWO_PI / 8 * r; // along the arc, from the sign's middle
                for (uint k = 0; k < 3; k++)
                {
                    float bar = Line(r - (0.61 + 0.075 * k), 0.018, soft) * Line(along, 0.13, soft);
                    if (((Lines[which] >> k) & 1) == 0) bar *= smoothstep(0.022 - soft, 0.022 + soft, abs(along));
                    ink = max(ink, bar);
                }
                float glow = saturate(1 - r); glow *= glow * 0.16; float breath = 0.86 + 0.14 * sin(age * 2.6);
                return half4(half3(0.30, 0.80, 0.60) * (ink * 0.85 * breath + glow) * drawn, (ink * 0.6 + glow * 0.3) * drawn);
            }

            half4 Char(float2 q, float2 seed, float age)
            {
                float r = length(q); float2 out_ = q / max(r, 0.001);
                float rag = SnowNoise(out_ * 2.3 + seed) * 0.6 + SnowNoise(out_ * 6.1 + seed) * 0.4, fine = SnowNoise(q * 9 + seed);
                float edge = 0.5 + 0.42 * rag, dark = 1 - smoothstep(edge * 0.45, edge, r + (fine - 0.5) * 0.16);
                half3 ember = half3(0.95, 0.30, 0.06) * smoothstep(0.72, 0.9, SnowNoise(q * 23 + seed)) * smoothstep(0.15, 0.6, dark) * exp(-age * 0.55) * 0.9;
                return half4(half3(0.016, 0.013, 0.011) * dark + ember, dark * (0.72 + 0.16 * fine));
            }

            half4 Frag(Varyings i) : SV_Target
            {
                float2 uv = GetNormalizedScreenSpaceUV(i.positionCS); float raw = SampleSceneDepth(uv);
                #if UNITY_REVERSED_Z
                    if (raw <= 0.000001) discard;
                #else
                    if (raw >= 0.999999) discard; raw = lerp(UNITY_NEAR_CLIP_VALUE, 1, raw);
                #endif
                float3 p = ComputeWorldSpacePosition(uv, raw, UNITY_MATRIX_I_VP), d = p - i.at.xyz, face = cross(ddy(p), ddx(p));
                float size = abs(i.at.w), up = dot(d, i.up.xyz); float2 q = float2(dot(d, i.side.xyz), dot(d, i.way.xyz)) / size;
                // Only on what lies as the ground does: not up a wall, nor up the legs of whoever stands there.
                float much = i.up.w * (1 - smoothstep(i.high * 0.5, i.high, abs(up))) * smoothstep(0.35, 0.65, abs(dot(face, i.up.xyz)) / max(length(face), 1e-9));
                if (max(abs(q.x), abs(q.y)) > 1 || much < 0.01) discard;
                float kind = i.side.w;
                if (kind > 3.5)
                {
                    // Water that soaked in: a dark shape with a ragged rim, drying from the rim inwards. A furrow is long and narrow, deepest where the bow lay.
                    if (i.at.w < 0) q.x = -q.x; float rag = SnowNoise(p.xz * 31) - 0.5;
                    float wet = kind > 4.5 ? (1 - abs(q.x) / 0.075) * smoothstep(1, 0.7, abs(q.y)) + rag * 0.5 : Boot(q) + rag * 0.35 - (1 - saturate(i.up.w)) * 0.3; wet = smoothstep(0, 0.22, wet); if (wet < 0.01) discard;
                    return half4(0, 0, 0, wet * (kind > 4.5 ? 0.42 : 0.38) * saturate(much * 1.4));
                }
                if (kind > 2.5) return Circle(q, i.way.w) * much;
                if (kind > 1.5) return Char(q, frac(i.at.xz * 0.37) * 50, i.way.w) * much;
                if (i.at.w < 0) q.x = -q.x;
                float deep = kind > 0.5 ? Paw(q) : Boot(q), soft = max(0.1, fwidth(deep)), pit = smoothstep(0, soft * 2, deep); if (pit < 0.01) discard;
                // The wall of the print on the sun's side is in shade, the far one catches it.
                float3 l = _MainLightPosition.xyz; float2 from = float2(dot(l, i.side.xyz), dot(l, i.way.xyz)); if (i.at.w < 0) from.x = -from.x;
                float rim = pit * (1 - smoothstep(0.1, 0.5, deep)), shade = 0.26 + rim * clamp(dot(normalize(q + 0.0001), from), -0.6, 0.8) * 0.3;
                return half4(0, 0, 0, pit * max(0.08, shade) * much);
            }
            ENDHLSL
        }
    }
}
