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
            #include "Breeze.hlsl"
            float N(float3 p) { return RockNoise(p); }
            float4 _AirFar; // the sky higher up, at this hour (DayLight.cs)
            static const float3 Painted = float3(0.0452, 0.1878, 0.3015); // FarWater (FoothillsFar.cs), as the mesh holds it
            float _WaterHour; // how far the water has gone over to its evening colours (DayLight.cs)

            // The water of Water.shader as it is some hundreds of metres off, where only its long swell still shows: the same colours,
            // the same sky and the same sun in it, so that no edge shows where the one takes over from the other. Change them together.
            float SeaSwell(float2 p, float t)
            {
                float2 bend = float2(BreezeNoise(p / 47), BreezeNoise(p / 47 + 19.7)) * 14;
                float a = sin((dot(p + bend, float2(0.94, 0.34)) / 11 + t * 0.55)), b = sin((dot(p - bend, float2(-0.42, 0.91)) / 17 - t * 0.4));
                return pow(a * 0.5 + 0.5, 2) * 0.62 + pow(b * 0.5 + 0.5, 2) * 0.38;
            }
            float3 AtHour(float3 day) { return SRGBToLinear(day * lerp(float3(1, 1, 1), float3(0.28, 0.3, 0.42), _WaterHour)); } // FoothillsLight.cs WaterSwatches
            float3 Water(float3 p, float depth, float sea, Light sun, out float covers)
            {
                float3 view = normalize(_WorldSpaceCameraPos - p); float far = TransformWorldToHClip(p).w, swell = 0.4; float2 slope = 0;
                if (sea > 0)
                {
                    float s = SeaSwell(p.xz, _Time.y); swell = lerp(0.4, s, sea);
                    slope = float2(SeaSwell(p.xz + float2(0.8, 0), _Time.y) - s, SeaSwell(p.xz + float2(0, 0.8), _Time.y) - s) / 0.8 * 1.5 * saturate(1 - far / 1600) * sea;
                }
                float3 n = normalize(float3(-slope.x, 1, -slope.y)), shallow = AtHour(float3(0.43, 0.69, 0.70)), deep = AtHour(float3(0.13, 0.35, 0.44));
                float4 lent = LandColour(TEXTURE2D_ARGS(_LandWater, sampler_LinearClamp), p); lent.rgb *= LandLight(shallow) / 0.376;
                float3 water = lerp(lerp(shallow, lent.rgb, lent.a), lerp(deep, lent.rgb * 0.35, lent.a), saturate(depth / 2.5)) * (0.55 + 0.45 * saturate(sun.direction.y)) * (1 + (swell - 0.4) * 0.22);
                float fresnel = 0.03 + 0.97 * pow(1 - saturate(dot(n, view)), 4.5); float3 back = reflect(-view, normalize(float3(n.x * 0.6, n.y, n.z * 0.6)));
                float3 sky = lerp(unity_FogColor.rgb, _AirFar.a > 0 ? _AirFar.rgb : float3(0.448, 0.604, 0.747), saturate(abs(back.y) * 1.7));
                float glint = pow(saturate(dot(n, normalize(sun.direction + view))), 220) * 1.6;
                covers = saturate(max(saturate(0.3 + depth / 1.5), fresnel * 0.92) * 0.95 + 0.05) * smoothstep(0, 0.035, depth);
                return lerp(water, sky, fresnel * 0.9) + glint * sun.color;
            }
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
                float4 grass = LandColour(TEXTURE2D_ARGS(_LandGrass, sampler_LinearClamp), p);
                float3 c = i.c.rgb * lerp(LandOwnLawn(p), LandPatch(grass.rgb, p), grass.a) * (0.9 + 0.2 * mid) * (0.95 + 0.1 * fine);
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
                // Rivers and lakes are painted on the ground here, and the sea, the great lakes and the marshes lie over ground that is under
                // the waterline: the water itself is only drawn near by. Both are given its look as it is far off, at its face, not at its bed.
                float lake = smoothstep(0.07, 0.03, distance(i.c.rgb, Painted)) * (1 - smoothstep(0.2, 0.5, slope)), haze = i.land.z;
                if (lake > 0 || p.y < 0)
                {
                    float3 eye = _WorldSpaceCameraPos, face = p; float depth = 9; bool under = p.y < 0;
                    if (under && eye.y > 0.05) { face = lerp(eye, p, eye.y / (eye.y - p.y)); depth = (TransformWorldToHClip(p).w - TransformWorldToHClip(face).w) * saturate(normalize(eye - face).y + 0.15); }
                    float covers; float3 look = Water(face, depth, smoothstep(3.2, 5, -p.y), sun, covers); // a marsh and its river are shallower than that, and have no swell
                    if (under) haze = ComputeFogFactor(TransformWorldToHClip(face).z);
                    lit = lerp(lit, look, under ? max(covers, lake) : lake);
                }
                return half4(MixFog(lit, haze), 1);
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
