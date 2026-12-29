// The shaft of the Well Into the Sky (Wonders.cs, SkyWell): one level disc under the rim, and in each dot of it the way of the eye is followed
// down. The walls draw together and darken course by course; at the bottom is a noon sky with its clouds going by, and its light comes a
// little way up the stones. Nothing is really there: no hole in the ground, and no more than the disc is drawn.
Shader "AscendantDao/WellShaft"
{
    Properties { _Middle ("Its middle, and how wide", Vector) = (0, 0, 0, 1.6) }
    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" "RenderType" = "Opaque" "Queue" = "Geometry" }
        Pass
        {
            Tags { "LightMode" = "UniversalForward" }
            Cull Off
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex Vert
            #pragma fragment Frag
            #pragma multi_compile_fog
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"
            #include "Assets/Shaders/LandTint.hlsl"
            CBUFFER_START(UnityPerMaterial)
                float4 _Middle;
            CBUFFER_END
            static const float Deep = 17, Narrow = 0.045; // how far down the sky is, and how much the shaft draws in for each metre down

            struct V { float4 cs : SV_POSITION; float3 ws : TEXCOORD0; float fog : TEXCOORD1; };
            V Vert(float4 v : POSITION) { V o; o.ws = TransformObjectToWorld(v.xyz); o.cs = TransformWorldToHClip(o.ws); o.fog = ComputeFogFactor(o.cs.z); return o; }

            half4 Frag(V i) : SV_Target
            {
                float3 o = i.ws - _Middle.xyz, d = normalize(i.ws - _WorldSpaceCameraPos); d.y = min(d.y, -0.02); float r = _Middle.w, m = -d.y * Narrow;
                // Where the way of the eye meets a wall that leans in: |o + d t| = r - m t.
                float A = dot(d.xz, d.xz) - m * m, B = dot(o.xz, d.xz) + r * m, C = min(dot(o.xz, o.xz) - r * r, -0.0001), under = B * B - A * C, root = B + sqrt(max(under, 0));
                float wall = under < 0 || root <= 0.00001 ? 1e5 : -C / root, floor_ = Deep / -d.y, t = min(wall, floor_); float3 p = o + d * t; float down = -d.y * t;

                float narrow = r - Deep * Narrow; float2 q = p.xz / narrow, drift = float2(0.021, 0.013) * _Time.y;
                float puff = SnowNoise(q * 1.7 + drift * 6 + 3.7) * 0.55 + SnowNoise(q * 3.9 + drift * 9 + 11.1) * 0.3 + SnowNoise(q * 8.3 + drift * 12) * 0.15;
                float3 noon = lerp(float3(0.30, 0.62, 1.0), float3(0.12, 0.40, 0.88), saturate(1 - dot(q, q) * 0.6)); noon = lerp(noon, float3(1.15, 1.18, 1.22), smoothstep(0.5, 0.72, puff));

                float a = atan2(p.z, p.x) / 6.2832, course = down / 0.42, row = floor(course), along = (a + 0.5) * 22 + row * 0.5; float2 stone = float2(frac(along), frac(course)), own = float2(floor(along) - 22 * floor(floor(along) / 22), row); // twenty-two stones round, and the last is the first again
                float seam = min(min(stone.x, 1 - stone.x) * 0.42, min(stone.y, 1 - stone.y) * 0.42), joint = lerp(0.45, 1, smoothstep(0.012, 0.045 + 0.004 * down, seam));
                Light sun = GetMainLight(); float3 day = (sun.color * 0.35 + SampleSH(float3(0, 1, 0))) * exp(-down * 0.42), below = float3(0.16, 0.42, 0.85) * exp((down - Deep) * 0.36);
                float3 rock = float3(0.40, 0.43, 0.47) * (0.8 + 0.4 * SnowHash(own)) * joint * (day + below);

                float3 c = wall < floor_ ? rock : noon * smoothstep(1, 0.86, length(q));
                c *= lerp(0.55, 1, smoothstep(0, 0.22, r - length(o.xz))); // the rim's own shade
                return half4(MixFog(c, i.fog), 1);
            }
            ENDHLSL
        }
        Pass
        {
            Name "DepthOnly"
            Tags { "LightMode" = "DepthOnly" }
            Cull Off ColorMask R
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex Vert
            #pragma fragment Frag
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
            CBUFFER_START(UnityPerMaterial)
                float4 _Middle;
            CBUFFER_END
            float4 Vert(float4 v : POSITION) : SV_POSITION { return TransformObjectToHClip(v.xyz); }
            half4 Frag() : SV_Target { return 0; }
            ENDHLSL
        }
    }
}
