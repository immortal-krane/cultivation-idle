// The ring a beast's blow is told by (BlowRings.cs): how far it will reach, and a line that travels out to meet that edge.
// Pale between two dark lines, so it is read by its shape on snow, on earth and at night, and by nobody's sense of colour.
// The mesh: how far a point lies from the beast's middle line, and how far the edge does, in metres, in uv.
Shader "AscendantDao/BlowRing"
{
    Properties
    {
        _Pale ("Pale", Color) = (1, 1, 1, 1)
        _Ink ("Ink", Color) = (0, 0, 0, 1)
    }
    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" "Queue" = "Transparent+5" "RenderType" = "Transparent" "IgnoreProjector" = "True" }
        Pass
        {
            Tags { "LightMode" = "UniversalForward" }
            Blend One OneMinusSrcAlpha ZWrite Off ZTest LEqual Cull Off
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex Vert
            #pragma fragment Frag
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"
            float4 _Pale, _Ink;
            float4 _Blow; // how far the travelling line is, how much of it is shown, where the beast's side is

            struct Attributes { float4 positionOS : POSITION; float2 uv : TEXCOORD0; };
            struct Varyings { float4 cs : SV_POSITION; float2 uv : TEXCOORD0; };

            Varyings Vert(Attributes v)
            {
                Varyings o; float3 p = TransformObjectToWorld(v.positionOS.xyz); o.cs = TransformWorldToHClip(p); o.uv = v.uv;
                // Judged as if it lay a little nearer the eye: grass and small bumps of the ground do not hide it, a rock or a body does.
                float3 to = _WorldSpaceCameraPos - p; float far = length(to); float4 near = TransformWorldToHClip(p + to / max(far, 0.001) * min(0.3, far * 0.2));
                o.cs.z = near.z / near.w * o.cs.w; return o;
            }

            float Line(float d, float half_, float soft) { half_ = max(half_, soft * 0.8); return 1 - smoothstep(half_ - soft * 0.5, half_ + soft * 0.5, abs(d)); }

            half4 Frag(Varyings i) : SV_Target
            {
                float r = i.uv.x, edge = i.uv.y, soft = max(fwidth(r), 0.002), front = _Blow.x;
                float pale = max(Line(r - edge, 0.03, soft), Line(r - front, 0.02, soft) * 0.85), dark = max(Line(r - edge, 0.085, soft), Line(r - front, 0.06, soft) * 0.85);
                float inside = step(_Blow.z * 0.9, r) * (1 - smoothstep(front - soft, front + soft, r)); // what has filled
                // It takes the light of the hour, but never sinks into the dark.
                half3 day = SampleSH(float3(0, 1, 0)) + GetMainLight().color * 0.45; half lit = clamp(dot(day, half3(0.3, 0.6, 0.1)), 0.3, 1.2);
                half bright = max(pale * 0.7, inside * 0.13), shade = dark * (1 - pale) * 0.5; half a = saturate(bright + shade);
                return half4(_Pale.rgb * lit * bright + _Ink.rgb * lit * shade, a) * saturate(_Blow.y);
            }
            ENDHLSL
        }
    }
}
