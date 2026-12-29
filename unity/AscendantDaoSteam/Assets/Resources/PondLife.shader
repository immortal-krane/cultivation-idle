// Dragonflies, moths and the rings on still water (PondLife.cs): one draw for each kind. The processor says where each one is and which way it looks; the wingbeat is worked out here.
// The mesh: uv.x is which one, uv.y how light it is; uv2.x the side of a wing (0: the body or a ring), uv2.y the front pair or the hind one, uv2.z how far it can be seen through.
Shader "AscendantDao/PondLife"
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
            float4 _Seats[16]; // where, and which way it looks in radians
            float4 _Hows[16];  // metres long (0: not there), how much of it is to be seen, its colour (0 to 3), its own time
            float4 _Tints[4];
            float4 _Sort;      // 0 a dragonfly, 1 a moth, 2 a ring; the clock in seconds; a lamp's light on it
            struct Attributes { float3 at : POSITION; float2 which : TEXCOORD0; float3 more : TEXCOORD1; };
            struct Varyings { float4 cs : SV_POSITION; half4 colour : TEXCOORD0; float fog : TEXCOORD1; };

            Varyings Vert(Attributes v)
            {
                Varyings o = (Varyings)0; o.cs = float4(0, 0, -2, 1); int n = (int)(v.which.x + 0.5); float4 seat = _Seats[n], how = _Hows[n]; if (how.x <= 0.0001 || how.y <= 0.001) return o;
                float3 p = v.at; float t = _Sort.y; bool ring = _Sort.x > 1.5, moth = _Sort.x > 0.5 && !ring;
                if (abs(v.more.x) > 0.5)
                {
                    // Four wings of a dragonfly shiver, the pairs one against the other; a moth's go right up and down.
                    float beat = sin(t * (moth ? 47 : 88) + how.w * 6.283 + v.more.y * 2.6), up = moth ? 0.35 + 0.95 * beat : 0.08 + 0.34 * beat;
                    p.y += p.x * sin(up); p.x *= v.more.x * cos(up);
                }
                float s = sin(seat.w), c = cos(seat.w); p *= how.x; p = float3(p.x * c + p.z * s, p.y, p.z * c - p.x * s) + seat.xyz;
                half3 light = SampleSH(float3(0, 1, 0)) + GetMainLight().color * 0.45 + half3(1, 0.68, 0.42) * _Sort.z; half a = v.more.z * how.y;
                half3 tint = ring ? half3(0.8, 0.88, 0.9) : _Tints[(int)(how.z + 0.5)].rgb; if (!ring && !moth && abs(v.more.x) > 0.5) tint = half3(0.75, 0.82, 0.84); // clear wings
                o.colour = half4(tint * light * v.which.y, a); o.cs = TransformWorldToHClip(p); o.fog = ComputeFogFactor(o.cs.z); return o;
            }

            half4 Frag(Varyings i) : SV_Target { return half4(MixFog(i.colour.rgb, i.fog) * i.colour.a, i.colour.a); }
            ENDHLSL
        }
    }
}
