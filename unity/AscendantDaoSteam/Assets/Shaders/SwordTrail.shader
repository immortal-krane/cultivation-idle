// The light a flying sword leaves behind it: soft at its edges, gone at its end, and drawn over nothing nearer than itself.
Shader "AscendantDao/SwordTrail"
{
    Properties { [HDR] _Colour ("Colour", Color) = (0.62, 1.15, 0.95, 1) _Strong ("How strong", Float) = 1 }
    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" "Queue" = "Transparent+20" "RenderType" = "Transparent" "IgnoreProjector" = "True" }
        Pass
        {
            Tags { "LightMode" = "UniversalForward" }
            Blend One OneMinusSrcAlpha ZWrite Off Cull Off
            HLSLPROGRAM
            #pragma vertex Vert
            #pragma fragment Frag
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
            CBUFFER_START(UnityPerMaterial)
                half4 _Colour; float _Strong;
            CBUFFER_END
            struct Attributes { float4 positionOS : POSITION; half4 color : COLOR; float2 uv : TEXCOORD0; };
            struct Varyings { float4 positionCS : SV_POSITION; half4 color : COLOR; float2 uv : TEXCOORD0; float off : TEXCOORD1; };
            Varyings Vert(Attributes v) { Varyings o; o.positionCS = TransformObjectToHClip(v.positionOS.xyz); o.color = v.color; o.uv = v.uv; o.off = distance(TransformObjectToWorld(v.positionOS.xyz), _WorldSpaceCameraPos); return o; }
            half4 Frag(Varyings i) : SV_Target
            {
                float across = abs(i.uv.y * 2 - 1);
                half soft = pow(saturate(1 - across), 1.6), core = pow(saturate(1 - across * 2.6), 2);
                half a = i.color.a * (soft * 0.35 + core * 0.4) * smoothstep(2.5, 7.5, i.off); // it thins towards the eye, or it stands in the picture as a beam
                a = saturate(a * _Strong); return half4((_Colour.rgb * i.color.rgb + core * 0.35 / _Strong) * a, a * 0.35); // half light, half mist: it neither burns nor hides
            }
            ENDHLSL
        }
    }
}
