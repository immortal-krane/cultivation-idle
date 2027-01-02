// The face of the Pool Without a Reflection (StillPool.cs): what a second eye under the water sees, laid over the pool's own black water.
// It is as still as glass, and shows more the flatter one looks along it.
Shader "AscendantDao/PoolMirror"
{
    Properties
    {
        [NoScaleOffset] _Seen ("What shows in it", 2D) = "black" {}
        _Show ("How much of it shows", Range(0, 1)) = 0
        _Dark ("Black water of its own under it", Range(0, 1)) = 0 // BlackPool.cs: it lies in the open marsh, and has no pool of stone
        _Wide ("Half its width", Float) = 4.55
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
            #include_with_pragmas "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Fog.hlsl"
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
            CBUFFER_START(UnityPerMaterial)
                float _Show, _Dark, _Wide;
            CBUFFER_END
            TEXTURE2D(_Seen);
            float4x4 _PoolSees; // from the world into the second eye's picture

            struct Attributes { float4 positionOS : POSITION; };
            struct Varyings { float4 positionCS : SV_POSITION; float3 positionWS : TEXCOORD0; float2 from : TEXCOORD1; };

            Varyings Vert(Attributes v) { Varyings o; o.from = v.positionOS.xz; o.positionWS = TransformObjectToWorld(v.positionOS.xyz); o.positionCS = TransformWorldToHClip(o.positionWS); return o; }

            half4 Frag(Varyings i) : SV_Target
            {
                // A point of the water is its own reflection: where the second eye sees it is where the picture has what is mirrored there.
                float4 p = mul(_PoolSees, float4(i.positionWS, 1)); float2 uv = p.xy / p.w * 0.5 + 0.5;
                half3 seen = min(SAMPLE_TEXTURE2D(_Seen, sampler_LinearClamp, uv).rgb, 8) * half3(0.9, 0.93, 1);
                float flat_ = 1 - saturate(normalize(_WorldSpaceCameraPos - i.positionWS).y);
                float shows = _Show * lerp(0.55, 0.94, flat_ * flat_ * flat_);
                if (_Dark <= 0) return half4(seen, shows);
                // The black one: dark to its bed, and out into the marsh's own water with no line between them.
                float r = length(i.from) / _Wide, a = atan2(i.from.y, i.from.x), edge = smoothstep(1, 0.7, r + 0.06 * sin(a * 3 + 1.1) + 0.04 * sin(a * 7 + 0.4));
                half3 black = MixFog(half3(0.006, 0.009, 0.010), ComputeFogFactor(TransformWorldToHClip(i.positionWS).z));
                return half4(lerp(black, seen, shows), edge * _Dark);
            }
            ENDHLSL
        }
    }
}
