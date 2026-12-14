// The land that is far off: the coarse ground of the square (until its tiles come in) and the mountains and plains
// past it. The builder (Editor/FoothillsFar.cs) gives each point its ground colour and how wooded it is (alpha), the
// height its snow starts at and how dark its rock is; the shader works out rock, snow and tree cover from the slope,
// the height and where each point is, so there is no picture to stretch.
Shader "AscendantDao/FarLand"
{
    Properties
    {
        _Rock ("Rock", Color) = (0.486, 0.525, 0.482, 1)
        _RockDark ("Dark rock", Color) = (0.27, 0.275, 0.31, 1)
        _Snow ("Snow", Color) = (0.86, 0.89, 0.93, 1)
        _Wood ("Woods", Color) = (0.17, 0.27, 0.15, 1)
        _WoodLight ("Woods, lit crowns", Color) = (0.3, 0.41, 0.2, 1)
    }
    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" "RenderType" = "Opaque" "Queue" = "Geometry" }
        HLSLINCLUDE
        #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
        #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"
        #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Shadows.hlsl"
        CBUFFER_START(UnityPerMaterial)
            float4 _Rock; float4 _RockDark; float4 _Snow; float4 _Wood; float4 _WoodLight;
        CBUFFER_END
        struct A { float4 v : POSITION; float3 n : NORMAL; float4 c : COLOR; float2 land : TEXCOORD0; };
        struct V { float4 cs : SV_POSITION; float3 ws : TEXCOORD0; float3 n : TEXCOORD1; float4 c : TEXCOORD2; float3 land : TEXCOORD3; };
        V Vert(A i)
        {
            V o; o.ws = TransformObjectToWorld(i.v.xyz); o.cs = TransformWorldToHClip(o.ws); o.n = TransformObjectToWorldNormal(i.n);
            o.c = i.c; o.land = float3(i.land, ComputeFogFactor(o.cs.z)); return o;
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
            #pragma multi_compile_fragment _ _SHADOWS_SOFT _SHADOWS_SOFT_LOW _SHADOWS_SOFT_MEDIUM _SHADOWS_SOFT_HIGH
            #pragma multi_compile_fog
            float H(float3 p) { p = frac(p * float3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return frac((p.x + p.y) * p.z); }
            float N(float3 p)
            {
                float3 i = floor(p), f = frac(p), u = f * f * (3 - 2 * f);
                return lerp(lerp(lerp(H(i), H(i + float3(1,0,0)), u.x), lerp(H(i + float3(0,1,0)), H(i + float3(1,1,0)), u.x), u.y),
                            lerp(lerp(H(i + float3(0,0,1)), H(i + float3(1,0,1)), u.x), lerp(H(i + float3(0,1,1)), H(i + float3(1,1,1)), u.x), u.y), u.z);
            }
            half4 Frag(V i) : SV_Target
            {
                float3 p = i.ws, n = normalize(i.n);
                float away = distance(p, _WorldSpaceCameraPos);
                float broad = N(p * 0.012), mid = N(p * 0.034 + 7.3), fine = lerp(N(p * 0.13 + 3.1), 0.5, saturate(away / 2600 - 0.4)); // fine grain would shimmer far off
                // Rock where it is steep, its edge ragged; cracks run down it and beds across it.
                float slope = sqrt(saturate(1 - n.y * n.y)) / max(n.y, 0.05);
                float rock = smoothstep(0.6, 0.92, slope + (mid - 0.5) * 0.45 + (fine - 0.5) * 0.3);
                float crack = N(float3(p.x * 0.07, p.y * 0.016, p.z * 0.07)), bed = N(float3(p.x * 0.01, p.y * 0.07 + mid * 2, p.z * 0.01));
                float3 stone = lerp(_Rock.rgb, _RockDark.rgb, saturate(i.land.y * (0.75 + 0.5 * bed)));
                stone *= lerp(0.5, 1.08, smoothstep(0.2, 0.62, crack)) * (0.8 + 0.4 * fine);
                float3 c = i.c.rgb * (0.9 + 0.2 * mid) * (0.95 + 0.1 * fine);
                // Woods: dark between the crowns, thinning with the slope and toward the snow.
                float snowAt = i.land.x + (broad - 0.5) * 110 + (mid - 0.5) * 70;
                float wood = smoothstep(0.35, 0.65, i.c.a + (mid - 0.5) * 0.5 + (fine - 0.5) * 0.35) * smoothstep(1.25, 0.8, slope) * smoothstep(20, -70, p.y - snowAt);
                float crown = lerp(N(float3(p.x * 0.24, p.y * 0.1, p.z * 0.24)), 0.45, saturate(away / 2200 - 0.3));
                c = lerp(c, stone, rock);
                c = lerp(c, lerp(_Wood.rgb, _WoodLight.rgb, smoothstep(0.25, 0.8, crown * 0.75 + broad * 0.25)), wood * 0.92);
                // Snow: above its line, where it can lie; the steep ribs stay bare.
                float lies = smoothstep(1.5, 0.85, slope + (crack - 0.5) * 0.9 + (fine - 0.5) * 0.3);
                float snow = smoothstep(-25, 60, p.y - snowAt) * lerp(lies, 1, smoothstep(250, 600, p.y - snowAt) * 0.35);
                c = lerp(c, _Snow.rgb * (0.94 + 0.08 * fine), snow);
                Light sun = GetMainLight(TransformWorldToShadowCoord(p));
                float shade = away < 110 ? sun.shadowAttenuation : 1;
                return half4(MixFog(c * (sun.color * saturate(dot(n, sun.direction)) * shade + SampleSH(n)), i.land.z), 1);
            }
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
