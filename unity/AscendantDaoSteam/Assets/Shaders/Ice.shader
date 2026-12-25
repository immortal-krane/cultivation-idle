// Frozen water: lakes one can walk on and falls that stopped in the air. Worked out from where each point is: long pale
// cracks and the fine ones between them, deeper blue where it is clear, snow blown across it, and on a steep face the
// curtains and columns of an icefall. Takes the sun's shadows, as the ground does.
Shader "AscendantDao/Ice"
{
    Properties
    {
        _Clear ("Clear ice", Color) = (0.17, 0.46, 0.56, 1)
        _Pale ("Pale ice", Color) = (0.55, 0.80, 0.86, 1)
        _Sky ("Sky", Color) = (0.70, 0.80, 0.88, 1)
    }
    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" "RenderType" = "Opaque" "Queue" = "Geometry" }
        HLSLINCLUDE
        #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
        #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"
        #include "LandTint.hlsl"
        CBUFFER_START(UnityPerMaterial)
            half4 _Clear, _Pale, _Sky;
        CBUFFER_END
        struct A { float4 v : POSITION; float3 n : NORMAL; };
        struct V { float4 cs : SV_POSITION; float3 ws : TEXCOORD0; float3 n : TEXCOORD1; float fog : TEXCOORD2; };
        V Vert(A i) { V o; o.ws = TransformObjectToWorld(i.v.xyz); o.cs = TransformWorldToHClip(o.ws); o.n = TransformObjectToWorldNormal(i.n); o.fog = ComputeFogFactor(o.cs.z); return o; }
        ENDHLSL
        Pass
        {
            Name "ForwardLit"
            Tags { "LightMode" = "UniversalForward" }
            HLSLPROGRAM
            #pragma vertex Vert
            #pragma fragment Frag
            #pragma multi_compile _ _MAIN_LIGHT_SHADOWS _MAIN_LIGHT_SHADOWS_CASCADE _MAIN_LIGHT_SHADOWS_SCREEN
            #pragma multi_compile_fragment _ _SHADOWS_SOFT _SHADOWS_SOFT_LOW _SHADOWS_SOFT_MEDIUM _SHADOWS_SOFT_HIGH
            #pragma multi_compile_fog
            float2 Seed(float2 c) { return 0.15 + 0.7 * float2(SnowHash(c), SnowHash(c + 37.7)); }
            // How near the line between two plates this is, in plates, and the plate's own number.
            float2 Plates(float2 p)
            {
                float2 i = floor(p); float a = 9, b = 9, id = 0;
                for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++)
                {
                    float2 c = i + float2(x, y), d = c + Seed(c) - p; float m = dot(d, d);
                    if (m < a) { b = a; a = m; id = SnowHash(c + 5.3); } else b = min(b, m);
                }
                return float2(sqrt(b) - sqrt(a), id);
            }
            // What hangs down a face, "many" to the metre across it and "along" down it. Taken along east and along north, and mixed by which of them
            // the face runs along. Never measured along the face itself: this far from the world's middle the least turn of it would slide
            // the pattern by metres, and rule it with fine lines.
            float Hung(float3 p, float2 part, float many, float along) { return SnowNoise(float2(p.x * many, p.y * along)) * part.x + SnowNoise(float2(p.z * many + 17.3, p.y * along)) * part.y; }
            half4 Frag(V i) : SV_Target
            {
                float3 p = i.ws, n = normalize(i.n), view = GetWorldSpaceNormalizeViewDir(p); float away = distance(p, _WorldSpaceCameraPos);
                float steep = smoothstep(0.93, 0.7, n.y), broad = SnowNoise(p.xz * 0.06), mid = SnowNoise(p.xz * 0.35);
                float2 bend = (float2(SnowNoise(p.xz * 0.12 + 9), SnowNoise(p.xz * 0.12 + 31)) - 0.5) * 5;
                float2 large = Plates((p.xz + bend) * 0.075), small = Plates((p.xz + bend * 0.4) * 0.34); float wide = fwidth(p.x) + fwidth(p.z);
                float crack = (1 - smoothstep(0.004, 0.018 + wide * 0.05, large.x)) * 0.9, hair = (1 - smoothstep(0.004, 0.03 + wide * 0.2, small.x)) * 0.5 * saturate(1.3 - away / 60) * step(0.45, large.y);
                float3 c = lerp(_Clear.rgb, _Pale.rgb, saturate(0.12 + broad * 0.5 + (large.y - 0.5) * 0.3 + (mid - 0.5) * 0.2));
                c = lerp(c, float3(0.82, 0.92, 0.95), max(crack, hair));
                // An icefall: curtains hanging down it, bright on their ridges and blue between.
                float2 part = pow(abs(n.zx) + 1e-3, 4); part /= part.x + part.y; float hang = Hung(p, part, 0.9, 0.06) * 0.6 + Hung(p, part, 3.1, 0.16) * 0.4;
                c = lerp(c, lerp(_Clear.rgb * 1.15, float3(0.78, 0.91, 0.95), smoothstep(0.3, 0.68, hang)), steep);
                float drift = smoothstep(0.56, 0.72, broad * 0.65 + SnowNoise(p.xz * float2(0.11, 0.3)) * 0.35) * (1 - steep);
                drift = max(drift, steep * smoothstep(0.62, 0.8, Hung(p, part, 0.3, 0.5))); c = lerp(c, SnowWhite, drift * 0.9);
                Light sun = GetMainLight(TransformWorldToShadowCoord(p)); float gloss = 1 - drift;
                float fresnel = pow(1 - saturate(dot(n, view)), 4) * 0.7 * gloss, glint = pow(saturate(dot(n, normalize(sun.direction + view))), 140) * gloss * sun.shadowAttenuation;
                float3 lit = c * (sun.color * saturate(dot(n, sun.direction)) * sun.shadowAttenuation + SampleSH(n));
                lit = lerp(lit, _Sky.rgb, fresnel) + glint * sun.color * 0.8;
                return half4(MixFog(lit, i.fog), 1);
            }
            ENDHLSL
        }
        Pass
        {
            Name "DepthOnly"
            Tags { "LightMode" = "DepthOnly" }
            ColorMask R
            HLSLPROGRAM
            #pragma vertex Vert
            #pragma fragment Frag
            half Frag(V i) : SV_Target { return i.cs.z; }
            ENDHLSL
        }
        Pass
        {
            Name "DepthNormals"
            Tags { "LightMode" = "DepthNormals" }
            HLSLPROGRAM
            #pragma vertex Vert
            #pragma fragment Frag
            half4 Frag(V i) : SV_Target { return half4(normalize(i.n), 0); }
            ENDHLSL
        }
    }
}
