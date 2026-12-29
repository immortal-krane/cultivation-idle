// The stone needles of the spire forest and the crags: bedded grey rock, its layers and cracks worked out from
// where each point is, with moss where it faces up. Lit as the ground is.
Shader "AscendantDao/Crag"
{
    Properties
    {
        _BaseColor ("Rock", Color) = (0.56, 0.6, 0.55, 1)
        _Second ("Dark beds", Color) = (0.4, 0.43, 0.41, 1)
        _Moss ("Moss", Color) = (0.36, 0.46, 0.24, 1)
        _Cliff ("As the land's cliffs", Range(0, 1)) = 0
    }
    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" "RenderType" = "Opaque" "Queue" = "Geometry" }
        HLSLINCLUDE
        #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
        #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"
        #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Shadows.hlsl"
        CBUFFER_START(UnityPerMaterial)
            float4 _BaseColor; float4 _Second; float4 _Moss; float _Cliff;
        CBUFFER_END
        struct A { float4 v : POSITION; float3 n : NORMAL; };
        struct V { float4 cs : SV_POSITION; float3 ws : TEXCOORD0; float3 n : TEXCOORD1; float fog : TEXCOORD2; };
        V Vert(A i) { V o; o.ws = TransformObjectToWorld(i.v.xyz); o.cs = TransformWorldToHClip(o.ws); o.n = TransformObjectToWorldNormal(i.n); o.fog = ComputeFogFactor(o.cs.z); return o; }
        ENDHLSL
        Pass
        {
            Name "ForwardLit"
            Tags { "LightMode" = "UniversalForward" }
            HLSLPROGRAM
            #pragma vertex Vert
            #pragma fragment Frag
            #pragma multi_compile _ _MAIN_LIGHT_SHADOWS _MAIN_LIGHT_SHADOWS_CASCADE _MAIN_LIGHT_SHADOWS_SCREEN
            #pragma multi_compile_fragment _ _SHADOWS_SOFT _SHADOWS_SOFT_LOW _SHADOWS_SOFT_MEDIUM _SHADOWS_SOFT_HIGH
            #pragma multi_compile_fog
            #include "LandTint.hlsl"
            #include "Shade.hlsl"
            #include "Rock.hlsl"
            #define ASCENDANT_NO_BANK_EARTH
            #include "Banks.hlsl" // ShoreWet, and with it _PaintBanks and _PaintWetrock
            float H(float3 p) { return frac(sin(dot(p, float3(127.1, 311.7, 74.7))) * 43758.5453); }
            float N(float3 p)
            {
                float3 i = floor(p), f = frac(p), u = f * f * (3 - 2 * f);
                return lerp(lerp(lerp(H(i), H(i + float3(1,0,0)), u.x), lerp(H(i + float3(0,1,0)), H(i + float3(1,1,0)), u.x), u.y),
                            lerp(lerp(H(i + float3(0,0,1)), H(i + float3(1,0,1)), u.x), lerp(H(i + float3(0,1,1)), H(i + float3(1,1,1)), u.x), u.y), u.z);
            }
            half4 Frag(V i) : SV_Target
            {
                float3 p = i.ws, n = normalize(i.n);
                float broad = N(p * float3(0.16, 0.1, 0.16));
                float bed = N(float3(p.x * 0.12, p.y * 1.3 + broad * 3, p.z * 0.12)), crack = N(p * float3(1.7, 0.22, 1.7)), grain = N(p * 5);
                float3 c = lerp(_BaseColor.rgb, _Second.rgb, smoothstep(0.35, 0.8, bed * 0.55 + broad * 0.45));
                c *= lerp(0.72, 1, smoothstep(0.16, 0.34, crack)) * (0.92 + 0.16 * grain);
                c = lerp(c, _Moss.rgb * (0.85 + 0.3 * grain), smoothstep(0.35, 0.75, n.y + (broad - 0.5) * 0.7 + (grain - 0.5) * 0.3));
                if (_Cliff > 0.5) { float3 bumped; float open; c = LandStone(RockLook(p, n, distance(p, _WorldSpaceCameraPos), 0, bumped, open), p) * (0.6 + 0.4 * open); n = normalize(bumped); } // a piece set into a cliff wears what the cliff wears (GroundTerrain.shader)
                else c = LandStone(c, p, 0.26);
                c = lerp(c, SnowWhite, LandSnow(p, n, 0.5));
                float splash = smoothstep(-1.2, -0.3, p.y) * (1 - smoothstep(0.55, 1.05, p.y + (broad - 0.5) * 0.8 + (grain - 0.5) * 0.3)); // rock that stands in the sea is wet as high as the waves splash
                float wet = _PaintBanks * _PaintWetrock > 0 ? max(splash, ShoreWet(p, 1)) : splash; // and rock at a river or a lake too
                c *= lerp(1, lerp(float3(0.42, 0.45, 0.47), float3(0.32, 0.35, 0.38), _PaintWetrock), _PaintBanks * wet);
                Light sun = GetMainLight(TransformWorldToShadowCoord(p));
                float far = distance(p, _WorldSpaceCameraPos), steps = _Shade.x * (1 - smoothstep(160, 250, far)); half3 day = sun.color * sun.shadowAttenuation, sky = SampleSH(n);
                half3 lit = c * (day * StepLight(dot(n, sun.direction), steps) + sky) + c * 0.5 * SoftRim(n, GetWorldSpaceNormalizeViewDir(p), sun.direction, day, sky, far);
                lit += day * (0.16 * _PaintBanks * _PaintWetrock * wet * pow(saturate(dot(n, normalize(sun.direction + GetWorldSpaceNormalizeViewDir(p)))), 32)); // wet stone catches the sun a little
                return half4(MixFog(lit, i.fog), 1);
            }
            ENDHLSL
        }
        Pass
        {
            Name "ShadowCaster"
            Tags { "LightMode" = "ShadowCaster" }
            ColorMask 0
            HLSLPROGRAM
            #pragma vertex Cast
            #pragma fragment Frag
            float3 _LightDirection;
            float4 Cast(A i) : SV_POSITION { return ApplyShadowClamping(TransformWorldToHClip(ApplyShadowBias(TransformObjectToWorld(i.v.xyz), TransformObjectToWorldNormal(i.n), _LightDirection))); }
            half4 Frag() : SV_Target { return 0; }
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
            half Frag(V i) : SV_Target { return i.cs.z; }
            ENDHLSL
        }
        Pass
        {
            Name "DepthNormals"
            Tags { "LightMode" = "DepthNormals" }
            HLSLPROGRAM
            #pragma vertex Vert
            #pragma fragment Frag
            half4 Frag(V i) : SV_Target { return half4(normalize(i.n), 0); }
            ENDHLSL
        }
    }
}
