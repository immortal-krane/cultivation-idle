// The air over molten rock (HeatShimmer.cs): a few upright sheets that turn to the lens, in one draw. Each shows what was drawn behind it,
// a little out of its place, more near the rock than above, and nothing at its rim. What stands before a sheet is left alone.
// It needs the picture already drawn (_CameraOpaqueTexture), which only High keeps.
Shader "AscendantDao/HeatShimmer"
{
    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" "Queue" = "Transparent-40" "RenderType" = "Transparent" "IgnoreProjector" = "True" }
        Pass
        {
            Tags { "LightMode" = "UniversalForward" }
            Blend SrcAlpha OneMinusSrcAlpha ZWrite Off Cull Off
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex Vert
            #pragma fragment Frag
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/DeclareDepthTexture.hlsl"
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/DeclareOpaqueTexture.hlsl"
            #include "Assets/Shaders/Breeze.hlsl"
            float4 _Seats[6]; // the rock's top there, and how much of it is to be seen
            float4 _Sheet;    // how wide, how high, how far the picture is moved at the most (a part of its height), seconds
            struct Attributes { float3 at : POSITION; };
            struct Varyings { float4 cs : SV_POSITION; float2 uv : TEXCOORD0; float4 screen : TEXCOORD1; float2 more : TEXCOORD2; };

            Varyings Vert(Attributes v)
            {
                Varyings o = (Varyings)0; o.cs = float4(0, 0, -2, 1); int n = (int)(v.at.z + 0.5); float4 seat = _Seats[n]; if (seat.w <= 0.001) return o;
                float2 to = _WorldSpaceCameraPos.xz - seat.xz; float far = length(to); to /= max(far, 0.01);
                float3 p = seat.xyz + float3(-to.y, 0, to.x) * (v.at.x - 0.5) * _Sheet.x + float3(0, v.at.y * _Sheet.y, 0);
                o.uv = v.at.xy; o.cs = TransformWorldToHClip(p); o.screen = ComputeScreenPos(o.cs); o.more = float2(seat.w * smoothstep(3, 7, far) * smoothstep(48, 34, far), n * 17.3); return o;
            }

            half4 Frag(Varyings i) : SV_Target
            {
                float side = 1 - abs(i.uv.x * 2 - 1), much = i.more.x * smoothstep(0, 0.45, side) * smoothstep(0, 0.12, i.uv.y) * smoothstep(1, 0.25, i.uv.y); if (much < 0.01) discard;
                float t = _Sheet.w; float2 p = float2(i.uv.x * _Sheet.x, i.uv.y * _Sheet.y);
                float2 bend = float2(BreezeNoise(float2(p.x * 2.6 + i.more.y, p.y * 1.7 - t * 2.3)), BreezeNoise(float2(p.x * 3.4 - i.more.y, p.y * 2.2 - t * 3.1))) - 0.5; bend += (float2(BreezeNoise(p * 6.1 - float2(0, t * 5)), BreezeNoise(p * 5.3 + float2(9, -t * 4.4))) - 0.5) * 0.45;
                float2 uv = i.screen.xy / i.screen.w, off = bend * _Sheet.z * much * float2(_ScreenParams.y / _ScreenParams.x, 1) * saturate(14 / i.screen.w), to = saturate(uv + off);
                if (LinearEyeDepth(SampleSceneDepth(to), _ZBufferParams) < i.screen.w) to = uv; // somebody stands before it there
                return half4(SampleSceneColor(to), saturate(much * 1.6));
            }
            ENDHLSL
        }
    }
}
