// The air between the eye and the world, laid over the finished picture before its grade: mist that lies in the low ground
// and spills round whatever stands in it, and the far hills turning cool and pale. DayLight.cs says how much at this hour,
// Editor/LandMist.cs where the low ground is. The near field stays clear.
Shader "AscendantDao/Air"
{
    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" }
        ZWrite Off Cull Off ZTest Always
        Blend One OneMinusSrcAlpha
        Pass
        {
            Name "Air"
            HLSLPROGRAM
            #pragma vertex Vert
            #pragma fragment Frag
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
            #include "Packages/com.unity.render-pipelines.core/Runtime/Utilities/Blit.hlsl"
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/DeclareDepthTexture.hlsl"
            #include "LandTint.hlsl"

            TEXTURE2D(_LandFloor);  // red: the height of the low ground round about, metres; green: how much of a hollow it is
            float4 _AirMist;        // colour; alpha: how much lies now
            float4 _AirSun;         // what the sun adds to it, looking that way
            float4 _AirFar;         // the far hills' colour; alpha: how far they turn to it
            float4 _AirTowards;     // towards the sun
            float4 _AirLow;         // x: how much of the shallow mist lies on the water near by (DayLight.cs); y: by night it begins further off, so that the edge one walks by is seen; 0 without -lowmist or -nightmist
            TEXTURE2D(_NearWater); float4 _NearWaterAt; // how high the water stands round the eye (WatersNear.cs); x the height times y, y how much of it is known

            float4 _NearWaterSpan; // x: the lowest water in that picture, y: the highest

            static const int Steps = 10;
            static const float Nearest = 35, Farthest = 2600, Deep = 13; // metres; Deep: how quickly it thins with height

            // The shallow mist on rivers, ponds and lakes within a hundred metres: thick at the water's face, gone two metres over it, in drifting patches with clear
            // water between them. It goes by the water's own height, so it lies as flat on a tarn as on the marsh, and a little way over the bank.
            // Only the part of a look that runs between the lowest water and two and a half metres over the highest is walked: the sky and the hills cost next to nothing.
            // The samples lie at set distances from where that part begins (5, 15, 30, 50, 75 m on), and the last one at its end: a short look takes two or three, a level one
            // seven, and none jumps in or out as one moves, which would draw rings on the water.
            float LowMist(float3 eye, float3 dir, float end)
            {
                const float Thin = 0.75, Reach = 104; float tilt = abs(dir.y) < 0.0001 ? 0.0001 : dir.y, p0 = (_NearWaterSpan.x - 0.1 - eye.y) / tilt, p1 = (_NearWaterSpan.y + 2.5 - eye.y) / tilt;
                float begins = lerp(3, 8, _AirLow.y), from = max(begins, min(p0, p1)); end = min(min(end, Reach), max(p0, p1)); if (end <= from) return 0; // nearer than it begins there is none
                float thick = 0, was = from, wasUp = 0, wasMuch = 0;
                [loop] for (int k = 0; k < 8; k++)
                {
                    float at = min(end, from + 2.5 * k * (k + 1)); float3 p = eye + dir * at; float2 h = SAMPLE_TEXTURE2D_LOD(_NearWater, sampler_LinearClamp, (p.xz - _NearWaterAt.xy) * _NearWaterAt.z, 0).rg;
                    float patch = 0.5; [branch] if (h.y > 0.02) // no patches are worked out where no water is
                    {
                        float2 drift = p.xz * 0.05 + _Time.y * float2(0.022, 0.011); patch = SnowNoise(drift) * 0.65; float fine = 0.5;
                        [branch] if (at < 50) fine = lerp(SnowNoise(drift * 3.1 + 4.7), 0.5, smoothstep(30, 50, at)); patch += fine * 0.35; // the small ones are lost from further off
                    }
                    float up = h.y > 0.02 ? (p.y - h.x / h.y) / (Thin * (0.6 + 0.8 * patch)) : 8, much = h.y * smoothstep(0.28, 0.72, patch) * smoothstep(begins, lerp(16, 26, _AirLow.y), at) * smoothstep(Reach, 60, at);
                    if (k > 0 && max(wasUp, up) > 0)
                    {
                        // Under the water's face there is none: only the part of the step over it counts.
                        float a = max(0, wasUp), b = max(0, up), d = b - a, over = max(a, b) / max(max(a, b) - min(0, min(wasUp, up)), 0.0001);
                        thick += (at - was) * over * (wasMuch + much) * 0.5 * (abs(d) < 0.02 ? exp(-a) : (exp(-a) - exp(-b)) / d);
                    }
                    was = at; wasUp = up; wasMuch = much; if (at >= end) break;
                }
                return thick;
            }

            half4 Frag(Varyings i) : SV_Target
            {
                UNITY_SETUP_STEREO_EYE_INDEX_POST_VERTEX(i);
                float raw = SampleSceneDepth(i.texcoord);
                #if UNITY_REVERSED_Z
                    bool sky = raw <= 0.0000001; float clip = max(raw, 0.0000001);
                #else
                    bool sky = raw >= 0.9999999; float clip = min(lerp(UNITY_NEAR_CLIP_VALUE, 1, raw), 0.9999999);
                #endif
                float3 eye = _WorldSpaceCameraPos, to = ComputeWorldSpacePosition(i.texcoord, clip, UNITY_MATRIX_I_VP) - eye;
                float far = length(to); float3 dir = to / far;
                // Water leaves no depth: what is read there is its bed, or nothing at all past the map's edge, where the sea goes on without
                // one. Both end at the water's face instead, or the mist went on filling under the open sea and drew that edge on it.
                bool open = eye.y > 0.1 && dir.y < -0.00001 && (sky || eye.y + dir.y * far < 0);
                if (open) far = eye.y / -dir.y; else if (sky) far = Farthest;

                // Cooler and paler with distance, before the haze proper closes in.
                float fade = sky && !open ? 0 : _AirFar.a * (1 - exp(-max(0, far - 220) / 1500));
                if (open) fade *= 1 - smoothstep(1000, 3000, far); // the sea goes over into the sky's own haze, with no line where they meet

                // The mist: from sample to sample the height above the low ground is taken to change evenly, so its flat top stays smooth.
                float thick = 0, end = min(far, Farthest);
                if (_AirMist.a > 0.002 && end > Nearest && _LandMap.z != 0)
                {
                    float was = Nearest, wasUp = 0, wasMuch = 0;
                    for (int k = 0; k <= Steps; k++)
                    {
                        float s = (float)k / Steps, at = lerp(Nearest, end, s * s); float3 p = eye + dir * at;
                        float4 low = LandColour(TEXTURE2D_ARGS(_LandFloor, sampler_LinearClamp), p);
                        float2 drift = p.xz * 0.006 + _Time.y * float2(0.006, 0.0025);
                        float patch = SnowNoise(drift) * 0.65 + SnowNoise(drift * 2.7 + 9.1) * 0.35;
                        float up = (p.y - low.r) / Deep - patch * 1.1, much = low.a * (0.16 + low.g) * smoothstep(0.12, 0.75, patch + low.g * 0.35) * smoothstep(Nearest, 190, at);
                        if (k > 0)
                        {
                            float a = max(0, wasUp), b = max(0, up), d = b - a;
                            thick += (at - was) * (wasMuch + much) * 0.5 * (abs(d) < 0.02 ? exp(-a) : (exp(-a) - exp(-b)) / d);
                        }
                        was = at; wasUp = up; wasMuch = much;
                    }
                }
                float lies = 0.82 * (1 - exp(-thick * _AirMist.a * 0.011));
                [branch] if (_AirLow.x > 0.004 && _NearWaterAt.z > 0) lies = 1 - (1 - lies) * (1 - 0.66 * (1 - exp(-LowMist(eye, dir, far) * _AirLow.x * 0.13)));
                float sunward = pow(saturate(dot(dir, _AirTowards.xyz) * 0.5 + 0.5), 6);
                float3 mist = _AirMist.rgb + _AirSun.rgb * sunward;
                // Premultiplied: the mist over the far tint.
                return half4(mist * lies + _AirFar.rgb * fade * (1 - lies), 1 - (1 - lies) * (1 - fade));
            }
            ENDHLSL
        }
    }
}
