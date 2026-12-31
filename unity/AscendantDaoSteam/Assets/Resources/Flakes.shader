// Snow, ash and down at the new places (School.Motes.cs): one soft round flake for each, turned to the eye. They write no depth, for the ink
// is drawn from the depth picture (Shaders/Ink.shader) and makes a black speck of anything so small. The mesh: the flake's middle in position,
// its corner in uv, how large it is in normal.x, and in the colour's alpha how light it is at the least, so that it is still seen by night.
Shader "AscendantDao/Flakes"
{
    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" "Queue" = "Transparent+20" "RenderType" = "Transparent" "IgnoreProjector" = "True" "DisableBatching" = "True" }
        Pass
        {
            Tags { "LightMode" = "UniversalForward" }
            Blend SrcAlpha OneMinusSrcAlpha ZWrite Off Cull Off
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex Vert
            #pragma fragment Frag
            #include_with_pragmas "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Fog.hlsl"
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"
            struct Attributes { float4 at : POSITION; float3 size : NORMAL; float2 corner : TEXCOORD0; float4 colour : COLOR; };
            struct Varyings { float4 cs : SV_POSITION; float3 uv : TEXCOORD0; half4 colour : TEXCOORD1; };

            Varyings Vert(Attributes v)
            {
                Varyings o = (Varyings)0; o.cs = float4(0, 0, -2, 1); if (v.size.x < 0.0005) return o;
                float3 p = TransformObjectToWorld(v.at.xyz), to = _WorldSpaceCameraPos - p; float far = length(to); to /= max(far, 0.01);
                float3 side = normalize(cross(float3(0, 1, 0), to) + float3(0.0001, 0, 0)), up = cross(to, side); float2 c = v.corner * 2 - 1;
                o.cs = TransformWorldToHClip(p + (side * c.x + up * c.y) * v.size.x); o.uv = float3(c, ComputeFogFactor(o.cs.z));
                float3 day = SampleSH(float3(0, 1, 0)) + GetMainLight().color * 0.45;
                o.colour = half4(v.colour.rgb * max(day, v.colour.aaa), smoothstep(0.5, 1.4, far)); // none gets one in the eye
                return o;
            }

            half4 Frag(Varyings i) : SV_Target
            {
                half a = i.colour.a * smoothstep(1, 0.45, length(i.uv.xy)); return half4(MixFog(i.colour.rgb, i.uv.z), a);
            }
            ENDHLSL
        }
    }
}
