// Fire, and what lies under it. A flame's skin (_Still 0) licks upward and is torn at its edges, white-yellow where one looks through the
// thick of it and red where it is thin; coals (_Still 1) are a dark crust split by heat that slowly breathes. Both hold their own light by day
// and by night. Shapes: art/blender/steamkit/hotworks.py. Materials: Editor/FoothillsFire.cs.
Shader "AscendantDao/Fire"
{
    Properties
    {
        _Still ("Coals (1) or flame (0)", Range(0, 1)) = 0
        _Bright ("How bright", Range(0, 4)) = 1.5
    }
    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" "RenderType" = "TransparentCutout" "Queue" = "AlphaTest" }
        Cull Off
        HLSLINCLUDE
        #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
        #include "Rock.hlsl"
        CBUFFER_START(UnityPerMaterial)
            float _Still, _Bright;
        CBUFFER_END
        struct A { float4 v : POSITION; float3 n : NORMAL; };
        struct V { float4 cs : SV_POSITION; float3 ws : TEXCOORD0; float3 n : TEXCOORD1; float fog : TEXCOORD2; };
        V Vert(A i)
        {
            V o; o.ws = TransformObjectToWorld(i.v.xyz); o.n = TransformObjectToWorldNormal(i.n);
            float t = _Time.y; // the foot moves with the rest, and is buried in the coals
            o.ws.xz += (1 - _Still) * 0.16 * (float2(RockNoise(float3(o.ws.x * 0.7, o.ws.y * 1.3 - t * 2.3, o.ws.z * 0.7)), RockNoise(float3(o.ws.z * 0.7 + 9, o.ws.y * 1.3 - t * 2.1, o.ws.x * 0.7))) - 0.5);
            o.cs = TransformWorldToHClip(o.ws); o.fog = ComputeFogFactor(o.cs.z); return o;
        }
        // How hot the skin is here: 0 at a torn edge.
        float Heat(V i)
        {
            float t = _Time.y; float3 p = i.ws, view = normalize(_WorldSpaceCameraPos - p);
            if (_Still > 0.5)
            {
                float3 b = RockBlocks(p * 2.4); float split = 1 - smoothstep(0.02, 0.24, b.x);
                return saturate(split * 0.85 + 0.38 * RockNoise(p * 0.9 + float3(0, t * 0.12, 0)) + 0.16 * sin(t * 0.8 + b.y * 6.3) - 0.08);
            }
            float lick = RockNoise(float3(p.x * 2.3, p.y * 1.5 - t * 3.1, p.z * 2.3)) * 0.62 + RockNoise(float3(p.x * 5.6, p.y * 3.4 - t * 5.2, p.z * 5.6)) * 0.38;
            return abs(dot(normalize(i.n), view)) * 0.78 + lick * 0.7 - 0.48;
        }
        ENDHLSL
        Pass
        {
            Name "ForwardLit"
            Tags { "LightMode" = "UniversalForward" }
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex Vert
            #pragma fragment Frag
            #include_with_pragmas "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Fog.hlsl"
            half4 Frag(V i) : SV_Target
            {
                float h = Heat(i); if (_Still < 0.5) clip(h);
                half3 c = lerp(half3(0.62, 0.07, 0.01), half3(1, 0.34, 0.04), smoothstep(0.02, 0.26, h)); c = lerp(c, half3(1, 0.78, 0.32), smoothstep(0.26, 0.72, h));
                if (_Still > 0.5) c = lerp(half3(0.045, 0.03, 0.028), c, smoothstep(0.12, 0.5, h));
                return half4(MixFog(c * _Bright, i.fog), 1);
            }
            ENDHLSL
        }
        Pass
        {
            Name "DepthOnly"
            Tags { "LightMode" = "DepthOnly" }
            ColorMask R
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex Vert
            #pragma fragment Frag
            half Frag(V i) : SV_Target { if (_Still < 0.5) clip(Heat(i)); return i.cs.z; }
            ENDHLSL
        }
        // No DepthNormals pass: the ink lines are drawn from it, and fire has no outline.
    }
}
