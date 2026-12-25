// The face of the Pool Without a Reflection (StillPool.cs): what a second eye under the water sees, laid over the pool's own black water.
// It is as still as glass, and shows more the flatter one looks along it.
Shader "AscendantDao/PoolMirror"
{
    Properties
    {
        [NoScaleOffset] _Seen ("What shows in it", 2D) = "black" {}
        _Show ("How much of it shows", Range(0, 1)) = 0
    }
    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" "RenderType" = "Transparent" "Queue" = "Transparent-20" "IgnoreProjector" = "True" }
        Pass
        {
            Name "ForwardLit"
            Tags { "LightMode" = "UniversalForward" }
            Blend SrcAlpha OneMinusSrcAlpha
            ZWrite Off
            Cull Back
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex Vert
            #pragma fragment Frag
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
            CBUFFER_START(UnityPerMaterial)
                float _Show;
            CBUFFER_END
            TEXTURE2D(_Seen);
            float4x4 _PoolSees; // from the world into the second eye's picture

            struct Attributes { float4 positionOS : POSITION; };
            struct Varyings { float4 positionCS : SV_POSITION; float3 positionWS : TEXCOORD0; };

            Varyings Vert(Attributes v) { Varyings o; o.positionWS = TransformObjectToWorld(v.positionOS.xyz); o.positionCS = TransformWorldToHClip(o.positionWS); return o; }

            half4 Frag(Varyings i) : SV_Target
            {
                // A point of the water is its own reflection: where the second eye sees it is where the picture has what is mirrored there.
                float4 p = mul(_PoolSees, float4(i.positionWS, 1)); float2 uv = p.xy / p.w * 0.5 + 0.5;
                half3 seen = min(SAMPLE_TEXTURE2D(_Seen, sampler_LinearClamp, uv).rgb, 8) * half3(0.9, 0.93, 1);
                float flat_ = 1 - saturate(normalize(_WorldSpaceCameraPos - i.positionWS).y);
                return half4(seen, _Show * lerp(0.55, 0.94, flat_ * flat_ * flat_));
            }
            ENDHLSL
        }
    }
}
