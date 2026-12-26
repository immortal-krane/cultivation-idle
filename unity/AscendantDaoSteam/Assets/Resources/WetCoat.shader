// The wet coat (Scripts/Game/WetCoat.cs): laid over what is drawn already, from how far off each point is. What lies open to the sky and near is darker, and what
// faces up shines with the sky at a low angle. Under a roof, by the rain's own map of what is overhead (_Ceil, a metre a texel), nothing is done.
Shader "AscendantDao/WetCoat"
{
    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" "Queue" = "Transparent-499" "RenderType" = "Transparent" "IgnoreProjector" = "True" }
        Pass
        {
            Tags { "LightMode" = "UniversalForward" }
            Blend One SrcAlpha ColorMask RGB ZWrite Off ZTest Always Cull Off
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex Vert
            #pragma fragment Frag
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/DeclareDepthTexture.hlsl"
            Texture2D<float> _Ceil; float _CoatMuch;

            float4 Vert(float3 at : POSITION) : SV_POSITION { return float4(at.xy, UNITY_NEAR_CLIP_VALUE, 1); }

            float3 Place(int2 dot_)
            {
                dot_ = clamp(dot_, 0, int2(_ScaledScreenParams.xy) - 1); float d = LoadSceneDepth(dot_);
                #if !UNITY_REVERSED_Z
                    d = lerp(UNITY_NEAR_CLIP_VALUE, 1, d);
                #endif
                return ComputeWorldSpacePosition((dot_ + 0.5) / _ScaledScreenParams.xy, d, UNITY_MATRIX_I_VP);
            }

            half4 Frag(float4 cs : SV_POSITION) : SV_Target
            {
                int2 dot_ = int2(cs.xy); float3 p = Place(dot_), eye = _WorldSpaceCameraPos; float far = distance(p, eye), near = 1 - smoothstep(20, 29, far); // the map of what is overhead goes 32 m
                if (near <= 0) return half4(0, 0, 0, 1);
                // Dry a hand's breadth and more under whatever is over that metre; softened between metres, or the edge of a roof would run in squares.
                float2 q = p.xz - 0.5, f = frac(q); int2 c = int2(floor(q)); float4 over = float4(_Ceil.Load(int3(c & 63, 0)), _Ceil.Load(int3((c + int2(1, 0)) & 63, 0)), _Ceil.Load(int3((c + int2(0, 1)) & 63, 0)), _Ceil.Load(int3((c + int2(1, 1)) & 63, 0)));
                float4 bare = 1 - smoothstep(0.5, 0.9, over - p.y); float open = lerp(lerp(bare.x, bare.y, f.x), lerp(bare.z, bare.w, f.x), f.y); open = smoothstep(0.25, 0.75, open); if (open <= 0) return half4(0, 0, 0, 1);
                // Which way it faces, from its neighbours: on each side the nearer of the two, so that no line is drawn round things.
                float3 r = Place(dot_ + int2(1, 0)) - p, l = p - Place(dot_ - int2(1, 0)), u = Place(dot_ + int2(0, 1)) - p, d = p - Place(dot_ - int2(0, 1));
                float3 n = normalize(cross(dot(u, u) < dot(d, d) ? u : d, dot(r, r) < dot(l, l) ? r : l) + float3(0, 1e-7, 0)), to = (eye - p) / max(far, 0.01); if (dot(n, to) < 0) n = -n;
                float up = smoothstep(0.3, 0.8, n.y), wet = _CoatMuch * near * open; half thin = pow(1 - saturate(dot(n, to)), 5);
                half3 shine = SampleSH(float3(0, 1, 0)) * (0.015 + 0.45 * thin) * up * wet; return half4(shine, lerp(1, 0.76, wet * lerp(0.4, 1, up)));
            }
            ENDHLSL
        }
    }
}
