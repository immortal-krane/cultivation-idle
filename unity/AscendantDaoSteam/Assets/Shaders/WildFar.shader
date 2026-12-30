// The wild land's trees, bushes, reeds and stones beyond the reach of their real models, and all their shadows:
// each is one flat picture (baked from its own model by FoothillsWilds.cs, from 8 sides and 3 heights) turned to
// whoever looks, the eye or the sun, and lit as the model is. Wilds.cs draws the real model inside its "near"
// distance, and the picture steps aside there. Nothing is moved by the CPU.
Shader "AscendantDao/WildFar"
{
    Properties
    {
        [NoScaleOffset] _BaseMap ("Pictures", 2D) = "white" {}
        [NoScaleOffset] _Normals ("Surface directions", 2D) = "bump" {}
        _Rows ("Rows of pictures", Float) = 18
    }
    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" "RenderType" = "TransparentCutout" "Queue" = "AlphaTest" }
        Cull Off
        HLSLINCLUDE
        #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
        #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"
        #include "LandTint.hlsl"
        #include "Through.hlsl"
        #include "Breeze.hlsl"
        TEXTURE2D(_BaseMap); SAMPLER(sampler_BaseMap); TEXTURE2D(_Normals);
        CBUFFER_START(UnityPerMaterial)
            float _Rows;
        CBUFFER_END
        float4 _WildKinds[64]; // half size at 1 m tall, near, far, how far it bends (Breeze.hlsl, Lean)
        float4 _WildSight;     // near multiplier, how many are kept far off, 0, 0
        float3 _LightDirection;

        struct A { float3 at : POSITION; float4 what : TEXCOORD0; float2 size : TEXCOORD1; }; // corner xy, kind, yaw (turns) | height, chance
        struct V { float4 cs : SV_POSITION; float4 uv : TEXCOORD1; float4 side : TEXCOORD2; float3 right : TEXCOORD3; float3 up : TEXCOORD4; float3 lit : TEXCOORD5; float2 blend : TEXCOORD6; float3 at : TEXCOORD7; float3 still : TEXCOORD8; }; // still: where it would be in no wind, for the snow

        V Place(A i, bool shade)
        {
            V o = (V)0; o.cs = float4(2, 2, 2, 1);
            float4 k = _WildKinds[(int)(i.what.z + 0.5)]; float h = i.size.x, d = distance(_WorldSpaceCameraPos, i.at);
            float reach = k.z * (0.75 + 0.5 * i.size.y);
            if (d > reach || (d > 220 && i.size.y > _WildSight.y) || (!shade && d < k.y * _WildSight.x)) return o;
            h *= saturate((reach - d) / (reach * 0.12));
            float R = k.x * h; float3 mid = i.at + float3(0, h * 0.5, 0);
            float3 b = shade ? _LightDirection : normalize(_WorldSpaceCameraPos - mid);
            b = normalize(float3(b.x, clamp(b.y, -0.3, 0.97), b.z) + float3(1e-4, 0, 0));
            float3 right = normalize(cross(b, float3(0, 1, 0))), up = cross(right, b);
            if (shade) mid -= b * R * 0.3;
            float3 bent = 0; [branch] if (d < 300 && k.w > 0 && _StillTrees < 0.5) bent = Lean(i.at, i.size.x, 0.5 + i.what.y * k.x / max(up.y, 0.4), k.w); // as its model bends, so neither is seen to give way to the other; further off it is less than a point
            o.still = mid + (right * i.what.x + up * i.what.y) * R; o.at = o.still + bent; o.cs = TransformWorldToHClip(o.at);
            float turn = frac(atan2(b.x, b.z) / 6.2831853 - i.what.w + 2) * 8, t0 = floor(turn);
            float tall = degrees(asin(saturate(b.y))) + (i.size.y - 0.5) * 10;
            float row = tall > 46 ? 2 : tall > 19 ? 1 : 0, kind = floor(i.what.z + 0.5);
            float2 slot = float2(fmod(kind, 4) * 8, floor(kind / 4) * 3 + row), c = i.what.xy * 0.5 + 0.5;
            o.uv = float4((slot.x + fmod(t0, 8) + c.x) / 32, (slot.y + c.y) / _Rows, (slot.x + fmod(t0 + 1, 8) + c.x) / 32, (slot.y + c.y) / _Rows);
            // Past the reach of the sun's shadows a crown is darker towards its foot, as its neighbours would make it, and each has a tone of its own.
            float deep = saturate((d - 55) / 110) * step(2.5, i.size.x);
            o.blend = float2(turn - t0, lerp(1, (i.what.y > 0 ? 1.06 : 0.45) * (0.86 + 0.28 * frac(i.size.y * 7.3)), deep)); o.right = right; o.up = up; o.side = float4(b, ComputeFogFactor(o.cs.z));
            o.lit = mid + _MainLightPosition.xyz * R * 0.9;
            return o;
        }
        // The side that is nearer to the eye's own angle weighs more, sharply, so twigs do not double.
        half Mix(V i) { return smoothstep(0.3, 0.7, i.blend.x); }
        half4 Picture(V i)
        {
            half4 c = lerp(SAMPLE_TEXTURE2D(_BaseMap, sampler_BaseMap, i.uv.xy), SAMPLE_TEXTURE2D(_BaseMap, sampler_BaseMap, i.uv.zw), Mix(i));
            clip(c.a - 0.45); return c;
        }
        float3 Facing(V i)
        {
            float3 n = lerp(SAMPLE_TEXTURE2D(_Normals, sampler_BaseMap, i.uv.xy), SAMPLE_TEXTURE2D(_Normals, sampler_BaseMap, i.uv.zw), Mix(i)).xyz * 2 - 1;
            return normalize(i.right * n.x + i.up * n.y + i.side.xyz * max(n.z, 0.05));
        }
        ENDHLSL

        Pass
        {
            Name "ForwardLit"
            Tags { "LightMode" = "UniversalForward" }
            HLSLPROGRAM
            #pragma vertex Vert
            #pragma fragment Frag
            #pragma multi_compile _ _MAIN_LIGHT_SHADOWS _MAIN_LIGHT_SHADOWS_CASCADE _MAIN_LIGHT_SHADOWS_SCREEN
            #pragma multi_compile_fog
            V Vert(A i) { return Place(i, false); }
            half4 Frag(V i) : SV_Target
            {
                clip(Through(i.at)); half3 c = Picture(i).rgb; float3 n = Facing(i); c = lerp(c, SnowWhite, LandSnowPads(i.still, n, 0.45, 1.1, 0.52) * 0.92);
                Light sun = GetMainLight(TransformWorldToShadowCoord(i.lit));
                half3 lit = c * (sun.color * saturate(dot(n, sun.direction)) * sun.shadowAttenuation + SampleSH(n));
                return half4(MixFog(lit * i.blend.y, i.side.w), 1);
            }
            ENDHLSL
        }
        Pass
        {
            Name "ShadowCaster"
            Tags { "LightMode" = "ShadowCaster" }
            ColorMask 0
            HLSLPROGRAM
            #pragma vertex Vert
            #pragma fragment Frag
            V Vert(A i)
            {
                V o = Place(i, true);
                #if UNITY_REVERSED_Z
                    o.cs.z = min(o.cs.z, UNITY_NEAR_CLIP_VALUE);
                #else
                    o.cs.z = max(o.cs.z, UNITY_NEAR_CLIP_VALUE);
                #endif
                return o;
            }
            half4 Frag(V i) : SV_Target { Picture(i); return 0; }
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
            V Vert(A i) { return Place(i, false); }
            half Frag(V i) : SV_Target { clip(Through(i.at)); Picture(i); return i.cs.z; }
            ENDHLSL
        }
        Pass
        {
            Name "DepthNormals"
            Tags { "LightMode" = "DepthNormals" }
            HLSLPROGRAM
            #pragma vertex Vert
            #pragma fragment Frag
            V Vert(A i) { return Place(i, false); }
            half4 Frag(V i) : SV_Target { clip(Through(i.at)); Picture(i); return half4(Facing(i), 0); }
            ENDHLSL
        }
    }
}
