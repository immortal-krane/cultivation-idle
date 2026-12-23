// For the checks alone (Seen.cs): one flat colour, unlit, drawn against the world's depth. Its own, as a borrowed shader may be cut from the pack.
Shader "AscendantDao/SeenFlat"
{
    Properties { _Flat ("Colour", Color) = (1, 1, 1, 1) }
    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" "Queue" = "Transparent" "RenderType" = "Transparent" }
        Pass
        {
            Name "Flat"
            Tags { "LightMode" = "UniversalForward" }
            ZWrite Off ZTest LEqual Cull Off Blend Off
            HLSLPROGRAM
            #pragma vertex Vert
            #pragma fragment Frag
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
            CBUFFER_START(UnityPerMaterial)
                float4 _Flat;
            CBUFFER_END
            float4 Vert(float3 at : POSITION) : SV_POSITION { return TransformObjectToHClip(at); }
            half4 Frag() : SV_Target { return half4(_Flat.rgb, 1); }
            ENDHLSL
        }
    }
}
