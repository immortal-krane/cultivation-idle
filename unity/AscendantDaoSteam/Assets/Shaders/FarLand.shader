// The land that is far off: the coarse ground of the square (until its tiles come in) and the mountains and plains
// past it. The builder (Editor/FoothillsFar.cs) gives each point its ground colour and how wooded it is (alpha), the
// height its snow starts at and how dark its rock is; the shader works out rock, snow and tree cover from the slope,
// the height and where each point is, so there is no picture to stretch.
Shader "AscendantDao/FarLand"
{
    Properties
    {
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
            float4 _Snow; float4 _Wood; float4 _WoodLight;
        CBUFFER_END
        struct A { float4 v : POSITION; float3 n : NORMAL; float4 c : COLOR; float2 land : TEXCOORD0; };
        struct V { float4 cs : SV_POSITION; float3 ws : TEXCOORD0; float3 n : TEXCOORD1; float4 c : TEXCOORD2; float3 land : TEXCOORD3; };
        V Vert(A i)
        {
            V o; o.ws = TransformObjectToWorld(i.v.xyz); float3 at = o.ws;
            // The strip under a border between two regions (LandTint.cs SeamTile): the same spot on the screen, 2.5 m further off, so
            // the ground beside it hides it and only a crack shows it. Level with the ground, it stood out of the grass as dark squares.
            if (i.land.y < -0.5) { float3 from = at - _WorldSpaceCameraPos; at += from * (2.5 / max(length(from), 0.1)); }
            o.cs = TransformWorldToHClip(at); o.n = TransformObjectToWorldNormal(i.n);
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
            #include "Rock.hlsl"
            #include "LandTint.hlsl"
            float N(float3 p) { return RockNoise(p); }
            float4 _AirFar; // the sky higher up, at this hour (DayLight.cs)
            static const float3 Painted = float3(0.0452, 0.1878, 0.3015); // FarWater (FoothillsFar.cs), as the mesh holds it
            half4 Frag(V i) : SV_Target
            {
                float3 p = i.ws, n = normalize(i.n);
                float away = distance(p, _WorldSpaceCameraPos);
                float broad = N(p * 0.012), mid = N(p * 0.034 + 7.3), fine = lerp(N(p * 0.13 + 3.1), 0.5, saturate(away / 2600 - 0.4)); // fine grain would shimmer far off
                // Rock where it is steep, its edge ragged; cracks run down it and beds across it.
                float slope = sqrt(saturate(1 - n.y * n.y)) / max(n.y, 0.05);
                float rock = smoothstep(0.6, 0.92, slope + (mid - 0.5) * 0.45 + (fine - 0.5) * 0.3);
                float3 bumped = n; float crack = 0.5; float3 stone = 0;
                if (rock > 0.01) { stone = LandStone(RockLook(p, n, away, i.land.y, bumped, crack), p) * (0.9 + 0.2 * fine); n = normalize(lerp(n, bumped, rock)); }
                float3 c = i.c.rgb * (0.9 + 0.2 * mid) * (0.95 + 0.1 * fine);
                // Woods: dark between the crowns, thinning with the slope and toward the snow.
                float snowAt = i.land.x + (broad - 0.5) * 110 + (mid - 0.5) * 70;
                float wood = smoothstep(0.35, 0.65, i.c.a + (mid - 0.5) * 0.5 + (fine - 0.5) * 0.35) * smoothstep(1.25, 0.8, slope) * smoothstep(20, -70, p.y - snowAt);
                float crown = lerp(N(float3(p.x * 0.24, p.y * 0.1, p.z * 0.24)), 0.45, saturate(away / 2200 - 0.3));
                c = lerp(c, stone, rock);
                c = lerp(c, lerp(_Wood.rgb, _WoodLight.rgb, smoothstep(0.25, 0.8, crown * 0.75 + broad * 0.25)), wood * 0.92);
                // Snow: above its line, where it can lie; the steep ribs stay bare.
                float lies = smoothstep(1.5, 0.85, slope + (0.5 - crack) * -0.5 + (fine - 0.5) * 0.3);
                float snow = smoothstep(-25, 60, p.y - snowAt) * lerp(lies, 1, smoothstep(250, 600, p.y - snowAt) * 0.35);
                snow = max(snow, LandSnow(p, normalize(i.n), 0.7) * (1 - 0.6 * rock * (1 - crack)));
                c = lerp(c, _Snow.rgb * (0.94 + 0.08 * fine), snow);
                Light sun = GetMainLight(TransformWorldToShadowCoord(p));
                float shade = away < 110 ? sun.shadowAttenuation : 1;
                float3 lit = c * (sun.color * saturate(dot(n, sun.direction)) * shade + SampleSH(n));
                // Rivers and lakes are painted on the ground here. They are lit as the real water is far off (Water.shader), or a lake
                // changed its colour along a straight line where the tiles close by end.
                float lake = smoothstep(0.07, 0.03, distance(i.c.rgb, Painted)) * (1 - smoothstep(0.2, 0.5, slope));
                if (lake > 0)
                {
                    float4 w = LandColour(TEXTURE2D_ARGS(_LandWater, sampler_LinearClamp), p); w.rgb *= LandLight(float3(0.1551, 0.4339, 0.4479)) / 0.376;
                    float hour = lerp(0.3, 1, saturate(LandLight(sun.color) * 1.2)), up = saturate((_WorldSpaceCameraPos.y - p.y) / max(away, 1));
                    float3 deep = lerp(float3(0.0152, 0.1006, 0.1626), w.rgb * 0.35, w.a) * hour * (0.55 + 0.45 * saturate(sun.direction.y));
                    float3 sky = lerp(unity_FogColor.rgb, _AirFar.a > 0 ? _AirFar.rgb : float3(0.448, 0.604, 0.747), saturate(up * 1.7));
                    lit = lerp(lit, lerp(deep, sky, (0.03 + 0.97 * pow(1 - up, 4.5)) * 0.9), lake);
                }
                // Under the waterline: the sea's and the marsh's own water is only drawn near by, so here the ground itself is it.
                float wet = smoothstep(0.02, -0.18, p.y);
                if (wet > 0)
                {
                    float4 w = LandColour(TEXTURE2D_ARGS(_LandWater, sampler_LinearClamp), p); float3 deep = lerp(float3(0.05, 0.16, 0.2), w.rgb * 0.45, w.a);
                    float low = 1 - saturate((_WorldSpaceCameraPos.y - p.y) / max(away, 1)); float3 sky = SampleSH(float3(0, 1, 0));
                    lit = lerp(lit, lerp(deep * (sun.color * saturate(sun.direction.y) * 0.8 + sky), sky * 0.9, 0.08 + 0.7 * low * low * low * low), wet);
                }
                return half4(MixFog(lit, i.land.z), 1);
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
