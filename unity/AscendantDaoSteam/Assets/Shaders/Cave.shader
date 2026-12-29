// Rock under the ground: cave walls and trodden floors, worked out from where each point is, so no two stretches are alike and
// nothing smears or shows a seam between the carved shell's triangles. Broken blocks and chips on the walls, packed earth and small
// stones on the floor, dark wet streaks that shine where a lamp catches them, moss where a wall leans back. Lit by the lamps and by the
// light down a shaft, for there is no sun here. Materials: Editor/FoothillsPlants.cs (OwnMaterial).
Shader "AscendantDao/Cave"
{
    Properties
    {
        _BaseColor ("Rock", Color) = (0.53, 0.55, 0.51, 1)
        _Floor ("A floor (1) or a wall (0)", Range(0, 1)) = 0
        _Damp ("Damp", Range(0, 1)) = 0.6
        _Moss ("Moss", Range(0, 1)) = 0.6
        _Cut ("How it breaks: blocks a metre each way, and how much it lies in beds", Vector) = (0.62, 0.45, 0.62, 0)
    }
    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" "RenderType" = "Opaque" "Queue" = "Geometry" }
        HLSLINCLUDE
        #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
        CBUFFER_START(UnityPerMaterial)
            float4 _BaseColor, _Cut; float _Floor, _Damp, _Moss;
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
            #pragma target 3.5
            #pragma vertex Vert
            #pragma fragment Frag
            #pragma multi_compile _ _ADDITIONAL_LIGHTS
            #pragma multi_compile _ _CLUSTER_LIGHT_LOOP
            #include_with_pragmas "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Fog.hlsl"
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"
            #include "Rock.hlsl"
            #include "Shade.hlsl"

            // How far the face stands out. x: the height, y: the number of the block it is on.
            float2 Wall(float3 p, float3 bend)
            {
                float3 b = RockBlocks((p + bend) * _Cut.xyz), s = RockBlocks(p.zyx * _Cut.zyx * float3(3.387, 3.333, 3.387) + 7.7); // in the Foothills' rock 2.1, 1.5, 2.1
                float h = smoothstep(0, 0.2, b.x) * 0.34 + b.z * 0.55 + b.y * 0.16 + smoothstep(0, 0.22, s.x) * 0.09 + s.z * 0.14;
                [branch] if (_Cut.w > 0) { float y = (p.y + bend.y * 0.22) * 1.9, bed = frac(y); h += _Cut.w * (smoothstep(0, 0.16, bed) * (1 - 0.6 * bed) - 0.4 + 0.5 * (RockHash(float3(floor(y), 3.1, 7.7)) - 0.5)); } // each bed stands out over the one below by its own much
                return float2(h, b.y);
            }
            float2 Ground(float3 p)
            {
                float3 s = RockBlocks(float3(p.x * 3.4, 0.5, p.z * 3.4)); float stone = step(0.72, s.y) * smoothstep(0.06, 0.3, s.x); // one cell in four holds a pebble
                return float2(stone * 0.1 + RockNoise(p * 2.3) * 0.12 + RockNoise(p * 7.1) * 0.03, stone);
            }
            float2 Face(float3 p, float3 bend) { return _Floor > 0.5 ? Ground(p) : Wall(p, bend); }

            half4 Frag(V i) : SV_Target
            {
                float3 p = i.ws, n = normalize(i.n), view = GetWorldSpaceNormalizeViewDir(p), n0 = n; float away = distance(p, _WorldSpaceCameraPos);
                float broad = RockNoise(p * 0.31 + 3.7), mid = RockNoise(p * 0.9 + 11.3), grain = RockNoise(p * 6.3);
                float3 bend = float3(mid * 0.9, broad * 1.6, broad * 0.9 - mid * 0.6); float2 h = Face(p, bend);
                float near = saturate(1.35 - away / 26);
                if (near > 0.01)
                {
                    float e = 0.045; float3 side = abs(n.y) < 0.98 ? normalize(float3(n.z, 0, -n.x)) : float3(1, 0, 0), up = cross(side, n);
                    float a = (Face(p + side * e, bend).x - h.x) / e, b = (Face(p + up * e, bend).x - h.x) / e;
                    n = normalize(n - (side * clamp(a, -1.6, 1.6) + up * clamp(b, -1.6, 1.6)) * (_Floor > 0.5 ? 0.55 : 0.42) * near);
                }
                // Water comes down a wall in streaks, and lies about a floor in patches. By the place alone, never by the way the wall faces: this far
                // from the world's middle the least turn of the wall would slide the streaks by metres, and rule it with fine lines.
                float streak = RockNoise(float3(p.x * 1.1, p.y * 0.13, p.z * 1.1 + broad * 2)), pool = RockNoise(p * float3(0.42, 0.2, 0.42) + 19.1);
                float wet = _Damp * lerp(smoothstep(0.52, 0.74, streak), smoothstep(0.5, 0.7, pool), _Floor);
                float moss = _Moss * (1 - _Floor) * smoothstep(0.45, 0.75, broad * 0.6 + mid * 0.25 + n0.y * 0.45 + wet * 0.15);

                float3 c = _BaseColor.rgb * (_Floor > 0.5 ? lerp(0.82, 1.18, broad) * lerp(1, 1.45, h.y) : lerp(0.72, 1.28, h.y * 0.6 + broad * 0.4) * lerp(0.5, 1.06, smoothstep(0.02, 0.36, h.x)));
                c *= 0.86 + 0.28 * grain; c = lerp(c, RockMoss * (0.7 + 0.6 * grain), moss * 0.75); c *= lerp(1, 0.6, wet);
                float gloss = wet * (1 - moss);

                Light sun = GetMainLight(); half3 light = SampleSH(n) + sun.color * saturate(dot(n, sun.direction)), shine = 0;
                #if defined(_ADDITIONAL_LIGHTS)
                    InputData inputData = (InputData)0; inputData.positionWS = p; inputData.normalizedScreenSpaceUV = GetNormalizedScreenSpaceUV(i.cs);
                    uint pixelLightCount = GetAdditionalLightsCount();
                    LIGHT_LOOP_BEGIN(pixelLightCount)
                        Light l = GetAdditionalLight(lightIndex, p); half3 comes = l.color * l.distanceAttenuation;
                        light += comes * StepLight(dot(n, l.direction), _Shade.x * 0.4);
                        shine += comes * pow(saturate(dot(n, normalize(l.direction + view))), 48) * 0.5;
                    LIGHT_LOOP_END
                #endif
                return half4(MixFog(c * light + shine * gloss, i.fog), 1);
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
