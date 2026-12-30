// Sand (or loose snow) that the wind carries along the ground in long low wisps, and off the crests where the ground falls away behind
// them (Weather.cs says how much). Soft quads in a box round the camera, all in one draw and placed here. They follow the same map of what
// is overhead as the rain (_Ceil, a metre a texel, round and round), so none blows through a roofed room.
Shader "AscendantDao/Drift"
{
    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" "Queue" = "Transparent+20" "RenderType" = "Transparent" "IgnoreProjector" = "True" }
        Pass
        {
            Tags { "LightMode" = "UniversalForward" }
            Blend SrcAlpha OneMinusSrcAlpha ZWrite Off Cull Off
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex Vert
            #pragma fragment Frag
            #include_with_pragmas "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Fog.hlsl"
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"
            #include "../Shaders/LandTint.hlsl"
            float4 _DriftHow;    // how much (0 to 1), 1 for snow, how far it has been carried (x, z; it wraps at BOX)
            half4 _DriftTint;
            Texture2D<float> _Ceil;
            #define BOX 52.0     // Weather.cs wraps the carry at this
            #define DOWNWIND float2(0.8, 0.6) // Weather.cs: every wind blows this way

            struct Attributes { float3 seed : POSITION; float2 corner : TEXCOORD0; };
            struct Varyings { float4 cs : SV_POSITION; float4 uv : TEXCOORD0; half4 c : TEXCOORD1; float fog : TEXCOORD2; };

            // The ground there, evenly between the map's metres; steps: how uneven those four are (the edge of a roof or a wall).
            float Ground(float2 p, out float steps)
            {
                p -= 0.5; int2 i = int2(floor(p)); float2 f = p - i;
                float a = _Ceil.Load(int3(i & 63, 0)), b = _Ceil.Load(int3((i + int2(1, 0)) & 63, 0)), c = _Ceil.Load(int3((i + int2(0, 1)) & 63, 0)), d = _Ceil.Load(int3((i + 1) & 63, 0));
                steps = max(max(a, b), max(c, d)) - min(min(a, b), min(c, d)); return lerp(lerp(a, b, f.x), lerp(c, d, f.x), f.y);
            }

            Varyings Vert(Attributes v)
            {
                Varyings o = (Varyings)0; o.cs = float4(0, 0, -2, 1); // out of sight unless it is placed
                float3 eye = _WorldSpaceCameraPos, s = v.seed; float own = frac(s.x * 91.7 + s.y * 37.3 + s.z * 11.9);
                // They come in sheets, with bare ground between them: the sheets are part of what is carried, so they move with it.
                float sheet = smoothstep(0.35, 0.7, SnowNoise(s.xz * 9 + 3) * 0.7 + own * 0.3 + (_DriftHow.x - 0.5) * 0.5);
                if (own > _DriftHow.x * 1.2 + 0.1 || sheet < 0.02) return o;
                float2 off = (frac((s.xz * BOX + _DriftHow.zw * (0.75 + 0.5 * floor(own * 3)) - eye.xz) / BOX) - 0.5) * BOX, at = eye.xz + off;
                float edge = saturate((BOX * 0.5 - length(off)) / 7); if (edge <= 0) return o;

                float u0, u1, u2; float here = Ground(at, u0), back = Ground(at - DOWNWIND * 3, u1), far = Ground(at - DOWNWIND * 6, u2);
                if (here < -500 || u0 > 1.6) return o;
                float over = 0; if (u1 < 1.6 && back - here < 2.8) over = max(over, back - 0.3 - here); if (u2 < 1.6 && far - here < 4.5) over = max(over, far - 0.9 - here); // it flies on level from a crest, and sinks
                float crest = saturate(over / 0.9), high = here + over + 0.06 + s.y * s.y * lerp(0.35, 1.3, max(crest, _DriftHow.x * _DriftHow.x));
                float3 p = float3(at.x, high, at.y);

                // Where it can be picked up: snow where snow lies, sand where the land's ground is no green.
                float loose; if (_DriftHow.y > 0.5) loose = LandSnow(p, float3(0, 1, 0), 0.72); else { float4 g = LandColour(TEXTURE2D_ARGS(_LandGrass, sampler_LinearClamp), p); loose = g.a * smoothstep(1.0, 1.25, g.r / max(g.g, 0.01)); }
                if (loose < 0.02) return o;

                float3 to = p - eye; float d = length(to), size = 0.7 + 0.6 * own; float3 along = normalize(float3(DOWNWIND.x, -0.05 - 0.12 * crest, DOWNWIND.y)), across = normalize(cross(along, to / max(d, 0.01)) + float3(0, 0.001, 0));
                float2 c = v.corner - 0.5; p += along * c.x * 5.5 * size + across * c.y * 0.85 * size;
                float alpha = edge * sheet * loose * saturate((d - 1.5) / 3) * lerp(0.55, 1, crest) * (0.25 + 0.75 * _DriftHow.x);
                o.cs = TransformWorldToHClip(p); o.uv = float4(v.corner * 2 - 1, v.corner.x * 5 + own * 57, v.corner.y * 1.6 + s.x * 31); o.fog = ComputeFogFactor(o.cs.z);
                Light sun = GetMainLight(); o.c = half4(_DriftTint.rgb * (SampleSH(half3(0, 1, 0)) * 0.9 + sun.color * 0.35 + 0.02), _DriftTint.a * alpha);
                return o;
            }

            half4 Frag(Varyings i) : SV_Target
            {
                float2 k = 1 - i.uv.xy * i.uv.xy; half wisp = smoothstep(0.25, 0.8, SnowNoise(i.uv.zw) * 0.65 + SnowNoise(i.uv.zw * float2(1.7, 3.1) + 9) * 0.35);
                return half4(MixFog(i.c.rgb, i.fog), i.c.a * k.x * k.y * wisp);
            }
            ENDHLSL
        }
    }
}
