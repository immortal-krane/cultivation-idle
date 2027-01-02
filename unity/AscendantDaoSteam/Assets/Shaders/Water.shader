// The Steam world's rivers and lakes. No picture is used: the ripples are noise in the world, carried along by the stream
// (its way and its speed are in the mesh's uv, FoothillsGround.cs WaterSheet), faster and whiter where it runs steep, and
// streaming down where it falls. Coloured by how deep it is over the ground (from the camera's depth), with foam that comes
// and goes along the shore. At a low look the sky is in it, and on High the banks and trees too, found in the picture
// already drawn (_WaterMirror, Settings.cs). Water at the sea's own height has no stream but a swell, and waves that come in
// over the shallows and break. Transparent, so the shallows show their bed.
Shader "AscendantDao/Water"
{
    Properties
    {
        _Shallow ("Shallow", Color) = (0.43, 0.69, 0.70, 1)
        _Deep ("Deep", Color) = (0.13, 0.35, 0.44, 1)
        _Sky ("Sky", Color) = (0.70, 0.80, 0.88, 1)
        _Clear ("Depth to full colour (m)", Float) = 2.5
        _Ripple ("Ripple strength", Range(0, 1)) = 0.35
        _Flow ("Ripple speed", Float) = 0.6
    }
    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" "Queue" = "Transparent" "RenderType" = "Transparent" }
        Pass
        {
            Name "Water"
            Tags { "LightMode" = "UniversalForward" }
            Blend SrcAlpha OneMinusSrcAlpha
            ZWrite Off
            Cull Back
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex Vert
            #pragma fragment Frag
            #pragma multi_compile _ _MAIN_LIGHT_SHADOWS _MAIN_LIGHT_SHADOWS_CASCADE _MAIN_LIGHT_SHADOWS_SCREEN
            #include_with_pragmas "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Fog.hlsl"
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/DeclareDepthTexture.hlsl"
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/DeclareOpaqueTexture.hlsl"
            #include "LandTint.hlsl"
            #include "Breeze.hlsl"

            CBUFFER_START(UnityPerMaterial)
                half4 _Shallow, _Deep, _Sky;
                float _Clear, _Ripple, _Flow;
            CBUFFER_END
            float _PaintFoam; // Paint.cs: 1 foam at a shore is thin and broken; 0 as before, a white line round everything that stands in water
            float _RainOnWater, _NoRainRings; // Weather.cs
            float _PaintCoral; // Paint.cs: 1 the sea is clear over the Isles' reefs
            static const float4 CoralSea = float4(-9790, 2770, 1050, 1300); // Thousand Isles: 9790 E, -2770 N as the world lies, and half its width each way, with every coral of thousandIsles.json in it
            // The reefs themselves: x, z, how wide. The clear water is kept to them: over plain sand it took the sea's own colour away, all through Pearlhaven's harbour.
            static const float3 Reefs[8] = { float3(-9906, 2291, 64), float3(-10006, 2432, 64), float3(-9973, 2546, 64), float3(-9771, 2401, 52), float3(-9603, 2263, 84), float3(-9750, 3240, 48), float3(-9650, 3280, 48), float3(-9118, 3026, 50) };
            float Reef(float2 p)
            {
                float2 off = abs(p - CoralSea.xy); [branch] if (_PaintCoral <= 0 || off.x > CoralSea.z || off.y > CoralSea.w) return 0;
                float best = 9; for (int k = 0; k < 8; k++) best = min(best, length(p - Reefs[k].xy) / Reefs[k].z);
                [branch] if (best > 1.2) return 0; return _PaintCoral * (1 - smoothstep(0.7, 1.05, best + (BreezeNoise(p * 0.06) - 0.5) * 0.3)); // no circle drawn with compasses
            }
            float _WaterMirror; // 1: the banks are seen in it (Settings.cs)
            float _SurfOnShelves; // 1: surf is drawn over a level bed too, as it was (Settings.cs, -oldsurf)
            float4 _AirFar;     // the sky higher up, at this hour (DayLight.cs)
            float4 _WaterHow;   // WaterHow.cs: x glitter that is smooth far off, y foam where a fall lands, z a sea that follows the weather; all 0: as before
            float4 _SeaHow;     // how high the sea goes (1: as always), and how many white tops more
            float4 _FallLands[4]; // where falls land: x, height, z, and how wide the water is stirred there; w 0: none
            float _SeaEndsHard; // WaterHow.cs: 1 as it was (-hardsea)
            float4 _StillMarsh; // WaterHow.cs: x, z and half its width each way of a marsh that stands at the sea's height, where no surf runs in; 0: none
            float4 _Stirred, _StirredHow; // one spot where the water stirs (StirredWater.cs): x, z, how wide, metres drawn back; rings, boil, its height, seconds

            struct Attributes { float4 positionOS : POSITION; float3 normalOS : NORMAL; float2 stream : TEXCOORD0; };
            struct Varyings
            {
                float4 positionCS : SV_POSITION;
                float3 positionWS : TEXCOORD0;
                float4 screen : TEXCOORD1;
                float2 stream : TEXCOORD2; // metres a second
                float3 normalWS : TEXCOORD3;
                float3 fromEye : TEXCOORD4; // from the camera: small enough that its slope from point to point is exact, thousands of metres from the world's middle
            };

            Varyings Vert(Attributes a)
            {
                Varyings v;
                VertexPositionInputs p = GetVertexPositionInputs(a.positionOS.xyz);
                v.positionCS = p.positionCS;
                v.positionWS = p.positionWS;
                v.screen = ComputeScreenPos(p.positionCS);
                v.stream = a.stream;
                v.normalWS = TransformObjectToWorldNormal(a.normalOS);
                v.fromEye = p.positionWS - _WorldSpaceCameraPos;
                return v;
            }

            // Noise with its slope: (height, dh/dx, dh/dz), so one look at it gives both.
            float3 Swell(float2 p)
            {
                float2 i = floor(p), f = frac(p), u = f * f * (3 - 2 * f), du = 6 * f * (1 - f);
                float a = BreezeHash(i), b = BreezeHash(i + float2(1, 0)), c = BreezeHash(i + float2(0, 1)), d = BreezeHash(i + float2(1, 1));
                float k = a - b - c + d;
                return float3(a + (b - a) * u.x + (c - a) * u.y + k * u.x * u.y, du * float2(b - a + k * u.y, c - a + k * u.x));
            }
            float3 Waves(float2 p, float t, float fine)
            {
                float3 a = Swell(p * 0.45 + float2(t * 0.6, t * 0.35)), b = Swell(p * 1.3 - float2(t * 0.4, -t * 0.7));
                float3 w = float3(a.x * 0.6 + b.x * 0.3, a.yz * 0.27 + b.yz * 0.39);
                if (fine > 0.01) { float3 c = Swell(p * 3.1 + float2(-t, t * 0.8)); w += float3(c.x * 0.1, c.yz * 0.31) * fine; }
                return w;
            }

            // The sea's long waves: crests running two ways across each other.
            float SeaSwell(float2 p, float t)
            {
                float2 bend = float2(BreezeNoise(p / 47), BreezeNoise(p / 47 + 19.7)) * 14;
                float a = sin((dot(p + bend, float2(0.94, 0.34)) / 11 + t * 0.55)), b = sin((dot(p - bend, float2(-0.42, 0.91)) / 17 - t * 0.4));
                return pow(a * 0.5 + 0.5, 2) * 0.62 + pow(b * 0.5 + 0.5, 2) * 0.38;
            }

            // A sheet of falling water seen face on: long threads, fine across and long down, each layer dropping at its own speed.
            // h is the world's x or z, whichever runs across the face: never a measure along the stream (see the streaks below).
            float Veil(float h, float y, float t)
            {
                float a = BreezeNoise(float2(h * 3.1, (y + t * 7.0) * 0.22)), b = BreezeNoise(float2(h * 7.3 + 11.7, (y + t * 10.0) * 0.35)), c = BreezeNoise(float2(h * 1.1 + 5.3, (y + t * 4.5) * 0.12));
                return a * 0.45 + b * 0.3 + c * 0.25;
            }

            // What the water shows of the bank: along the mirrored look, the first thing already drawn in the way. w: how sure.
            half4 Mirror(float3 from, float3 dir, float jitter)
            {
                float3 p = from; float stride = 0.35;
                [loop] for (int i = 0; i < 18; i++)
                {
                    p += dir * stride * (i == 0 ? 0.4 + jitter : 1); stride *= 1.24;
                    float4 c = TransformWorldToHClip(p); if (c.w < 0.1) break;
                    float4 s = ComputeScreenPos(c); float2 uv = s.xy / s.w; if (any(uv < 0.002) || any(uv > 0.998)) break;
                    float scene = LinearEyeDepth(SAMPLE_TEXTURE2D_X_LOD(_CameraDepthTexture, sampler_PointClamp, uv, 0).r, _ZBufferParams), behind = c.w - scene;
                    if (behind > 0 && behind < stride * 1.6 + 0.4)
                    {
                        // Back by halves to where it was met.
                        float3 lo = p - dir * stride / 1.24, hi = p;
                        for (int k = 0; k < 4; k++)
                        {
                            float3 m = (lo + hi) * 0.5; c = TransformWorldToHClip(m); s = ComputeScreenPos(c); uv = s.xy / s.w;
                            if (c.w > LinearEyeDepth(SAMPLE_TEXTURE2D_X_LOD(_CameraDepthTexture, sampler_PointClamp, uv, 0).r, _ZBufferParams)) hi = m; else lo = m;
                        }
                        float2 edge = smoothstep(0, 0.12, uv) * smoothstep(0, 0.12, 1 - uv);
                        return half4(SAMPLE_TEXTURE2D_X_LOD(_CameraOpaqueTexture, sampler_LinearClamp, uv, 0).rgb, edge.x * edge.y * saturate(2.2 - i / 9.0));
                    }
                }
                return 0;
            }

            // Drops on still water: every cell has its own drop at its own time, a thin ring that widens and fades within a second. xy: how it leans, z: its crest.
            float3 RainRings(float2 p, float rain)
            {
                float3 rings = 0;
                [unroll] for (int k = 0; k < 2; k++)
                {
                    float2 q = k == 0 ? p / 0.95 : float2(p.x * 0.8 - p.y * 0.6, p.x * 0.6 + p.y * 0.8) / 0.67 + 0.43, cell = floor(q), at = q - cell; // the second lies across the first, or one would see the squares
                    float own = BreezeHash(cell + k * 31.7), beat = _Time.y * (0.85 + 0.4 * own) + own * 7, turn = floor(beat), age = beat - turn;
                    float2 seed = cell + float2(turn * 1.37, turn * 2.11); if (BreezeHash(seed + 5.3) > 0.25 + 0.6 * rain) continue; // not every cell every time
                    float2 off = at - (0.37 + 0.26 * float2(BreezeHash(seed + 11.9), BreezeHash(seed + 23.1))); float d = length(off), w = (d - 0.02 - age * 0.33) / 0.04, on = exp(-w * w) * (1 - age) * (1 - age);
                    rings += float3(off / max(d, 0.01) * w, 1) * on;
                }
                return rings;
            }

            half4 Frag(Varyings v) : SV_Target
            {
                float3 view = GetWorldSpaceNormalizeViewDir(v.positionWS); float far = v.screen.w, t = _Time.y * _Flow; float2 p = v.positionWS.xz;
                // Where a river comes in the sea ends by and by: with one height for it, its foam ended in a straight line across the mouth.
                float sea = (_SeaEndsHard > 0.5 ? step(v.positionWS.y, 0.12) : 1 - smoothstep(0.06, 0.4, v.positionWS.y)) * step(0.0002, abs(length(v.stream) - 0.0005)); // a marsh at the sea's height is marked, and lies still
                float2 stream = v.stream * (1 - sea); float speed = length(stream), steep = 1 - saturate(normalize(v.normalWS).y); float2 along = stream / max(0.001, speed);
                float calm = saturate(1 - far / 420), fine = saturate(1 - far / 70);

                // Two drawings of the ripples, each carried down the stream and let go before it is pulled out of shape: where neighbouring
                // water goes another way or at another time the drawing stretches, so it is never carried far.
                float turn = _Time.y * 0.8 + BreezeNoise(p * 0.03) * 0.8, f0 = frac(turn), f1 = frac(turn + 0.5), w1 = abs(1 - 2 * f0); float2 carried = min(speed, 2.4) * along / 0.8;
                float3 wave = speed > 0.05 ? lerp(Waves(p - carried * f0, t, fine), Waves(p - carried * f1 + 37.3, t, fine), w1) : Waves(p, t + _Breeze.w * 0.02, fine);
                float rough = _Ripple * (0.75 + 0.5 * _Breeze.z + 0.25 * saturate(speed * 0.4)) * (0.25 * saturate(1.6 - far / 600) + 0.75 * calm); // level to the eye well before the painted water of the far land takes over (FarLand.shader)
                float2 slope = wave.yz * rough; float swell = 0;
                if (sea > 0.001)
                {
                    swell = SeaSwell(p, _Time.y); slope += sea * float2(SeaSwell(p + float2(0.8, 0), _Time.y) - swell, SeaSwell(p + float2(0, 0.8), _Time.y) - swell) / 0.8 * 1.5 * saturate(1 - far / 1600) * (_WaterHow.z > 0 ? lerp(1, _SeaHow.x, _WaterHow.z) : 1);
                }
                float3 n = normalize(normalize(v.normalWS) + float3(-slope.x, 0, -slope.y));
                float drawn = 0, boil = 0;
                if (_Stirred.z > 0.01 && abs(v.positionWS.y - _StirredHow.z) < 1.5)
                {
                    float2 off = p - _Stirred.xy; float d = length(off), within = 1 - smoothstep(_Stirred.z * 0.4, _Stirred.z, d);
                    float ring = cos(d * 2.4 - _StirredHow.w * 3.4) * 0.34 * _StirredHow.x * within * calm; n = normalize(n - float3(off.x, 0, off.y) / max(d, 0.5) * ring);
                    drawn = _Stirred.w * within; boil = _StirredHow.y * (1 - smoothstep(_Stirred.z * 0.08, _Stirred.z * 0.3, d));
                }
                if (_WaterHow.y > 0 && far < 160)
                {
                    [loop] for (int k = 0; k < 4; k++)
                    {
                        float4 f = _FallLands[k]; if (f.w <= 0 || abs(v.positionWS.y - f.y) > 0.8) continue; float2 off = p - f.xz; float d = length(off); if (d > f.w * 2.2) continue;
                        float ring = cos(d * 3.1 - _Time.y * 5.2) * 0.3 * (1 - smoothstep(f.w * 0.8, f.w * 2.2, d)) * calm * _WaterHow.y; n = normalize(n - float3(off.x, 0, off.y) / max(d, 0.5) * ring);
                        boil = max(boil, (1 - smoothstep(f.w * 0.35, f.w, d)) * _WaterHow.y);
                    }
                }
                float crest = 0;
                if (_RainOnWater > 0.01 && far < 45) // drops: rings close by, and a jitter further out, where a ring is thinner than a point of the picture
                {
                    float near = _RainOnWater * saturate(1 - far / 45), close = saturate(1.4 - far / 18) * saturate(1 - steep * 5) * (_NoRainRings > 0.5 ? 0 : 1); float2 q = p * 7; float s = floor(_Time.y * 12);
                    n = normalize(n + float3(BreezeNoise(q + s * 3.7) - 0.5, 0, BreezeNoise(q - s * 5.1) - 0.5) * 0.5 * near * (1 - 0.75 * close));
                    if (close > 0) { float3 rings = RainRings(p, saturate(_RainOnWater)) * close; n = normalize(n + float3(rings.x, 0, rings.y) * 0.55); crest = rings.z; }
                }

                // How much water is under this point, along the look, then roughly straight down.
                float2 uv = v.screen.xy / far; float scene = LinearEyeDepth(SampleSceneDepth(uv), _ZBufferParams);
                float depth = max(0, scene - far) * saturate(abs(view.y) + 0.15); depth = max(0, depth - drawn); // drawn back: the bed lies bare where little stood on it

                Light sun = GetMainLight(TransformWorldToShadowCoord(v.positionWS), v.positionWS, 1); half shade = lerp(0.72, 1, sun.shadowAttenuation);
                float4 lent = LandColour(TEXTURE2D_ARGS(_LandWater, sampler_LinearClamp), v.positionWS); lent.rgb *= LandLight(_Shallow.rgb) / 0.376; // the region's water, as bright as the hour leaves it
                // Over the reefs one sees some eight metres down, and red goes last of all here: true water would take it first, and with it all that coral is for.
                float reef = sea * Reef(p), clear = _Clear * (1 + 2.6 * reef);
                half3 water = lerp(lerp(_Shallow.rgb, lent.rgb, lent.a), lerp(_Deep.rgb, lent.rgb * 0.35, lent.a), saturate(depth / clear)) * (0.55 + 0.45 * saturate(sun.direction.y)) * shade;
                water *= 1 + (wave.x - 0.45) * 0.35 * calm + (swell - 0.4) * 0.22 * sea; // light through the backs of the waves

                float fresnel = 0.03 + 0.97 * pow(1 - saturate(dot(n, view)), 4.5); float3 back = reflect(-view, normalize(float3(n.x * 0.6, n.y, n.z * 0.6))); back.y = abs(back.y);
                half3 sky = lerp(unity_FogColor.rgb, _AirFar.a > 0 ? _AirFar.rgb : _Sky.rgb, saturate(back.y * 1.7));
                if (_WaterMirror > 0.5 && far < 160 && steep < 0.2)
                {
                    half4 bank = Mirror(v.positionWS, back, BreezeHash(v.positionCS.xy) * 0.5); sky = lerp(sky, bank.rgb, bank.a * saturate(2 - far / 80));
                }
                // Far off one point of the picture holds many ripples: their glitter is one broad, soft shine there, not the slope of whichever ripple the point fell on.
                float broad = smoothstep(60, 420, far) * _WaterHow.x; float3 shines = normalize(lerp(n, normalize(v.normalWS), broad * 0.75));
                float glint = pow(saturate(dot(shines, normalize(sun.direction + view))), lerp(220, 60, broad)) * lerp(1.6, 0.5, broad) * sun.shadowAttenuation;
                half3 colour = lerp(water, sky, fresnel * 0.9) + glint * sun.color;

                // White water: long streaks where it hurries, more of them the steeper it goes, all of it where it falls.
                half3 pale = half3(0.9, 0.95, 0.96) * (SampleSH(float3(0, 1, 0)) + sun.color * (0.25 + 0.5 * saturate(sun.direction.y)) * sun.shadowAttenuation) * 0.8;
                float hurry = smoothstep(1.4, 4.5, speed), fall = smoothstep(0.12, 0.45, steep), white = 0;
                // How steep this very face stands. The normals are smoothed over the lip and the foot, and by them half of a fall was no fall:
                // the river's streaks were drawn on it, as slanted bands across the falling water (Foothills, 582 E, 681 N).
                float3 stands = cross(ddx(v.fromEye), ddy(v.fromEye)); float upright = 1 - abs(stands.y) / max(1e-12, length(stands));
                float sheet = smoothstep(0.55, 0.8, max(steep, upright)); // a true fall: the sheet stands near upright
                if (hurry + fall > 0.01 && sheet < 1) // a sheet fully upright shows only its threads below: the streaks would be drawn for nothing
                {
                    // Streaks: noise smeared along the stream. Never noise measured along and across it, for a hair's turn of the
                    // stream would move such a measure by metres this far from the world's middle.
                    float2 q = p - along * v.positionWS.y * 1.2 * fall, run = along * min(1.2 + 2.5 * fall + speed * 0.4, 4.5) / 0.8; float s0 = 0, s1 = 0;
                    [unroll] for (int k = -2; k <= 2; k++)
                    {
                        float2 at = along * k * 0.42; s0 += BreezeNoise((q + at - run * f0) * 2.6); s1 += BreezeNoise((q + at - run * f1) * 2.6 + 41.7);
                    }
                    float s = lerp(s0, s1, w1) * 0.2; s = saturate(0.5 + (s - 0.5) * 2.1); // smeared noise is pale: its strength again
                    white = smoothstep(0.66 - 0.4 * max(hurry * 0.6, fall), 0.95 - 0.35 * fall, s) * max(hurry * 0.7, fall);
                }
                if (sheet > 0.01)
                {
                    float3 nn = normalize(v.normalWS); float2 face = abs(nn.xz) / max(0.001, abs(nn.x) + abs(nn.z));
                    float veil = (face.y > 0 ? Veil(p.x, v.positionWS.y, _Time.y) * face.y : 0) + (face.x > 0 ? Veil(p.y, v.positionWS.y, _Time.y) * face.x : 0); // a face square to x or z needs only its own
                    white = lerp(white, 0.22 + 0.78 * smoothstep(0.34, 0.66, veil), sheet); // threads of white with the water's own colour between them
                }
                // Along the shore: a broken edge, and a thinner line that comes in after it.
                float lace = BreezeNoise(p * 2.1 + t * 0.6) * 0.6 + BreezeNoise(p * 5.3 - t) * 0.4, lap = 0.16 + 0.07 * sin(_Time.y * 0.8 + BreezeNoise(p * 0.3) * 9);
                float shore = (1 - smoothstep(lap * 0.4, lap, depth)) * smoothstep(0.25, 0.6, lace) + (1 - smoothstep(0.02, 0.05, abs(depth - lap * 1.9))) * smoothstep(0.5, 0.75, lace) * 0.6 * (1 - _PaintFoam);
                float stretch = smoothstep(0.36, 0.66, BreezeNoise(p * 0.17 + _Time.y * 0.03) * 0.65 + BreezeNoise(p * 0.61 - _Time.y * 0.05) * 0.35); // some stretches of a shore have it, then others
                float line_ = (1 - smoothstep(lap * 0.35, lap * 0.75, depth)) * (0.3 + 0.4 * lace) * (0.6 + 0.4 * stretch); // and all along, at the very edge, a thin pale line: without it the bare corners of the bed show
                shore = lerp(shore, max(shore * 0.75 * stretch, line_), _PaintFoam);
                float foam = saturate(shore * 0.75 * (0.4 + 0.6 * calm) + white);
                // How the bed leans: over a shelf all of one depth a line of surf has no way to run, and the whole of it turned white at once (Heronwatch).
                float lies = max(0, scene - far) * max(0.02, abs(view.y)), leans = length(float2(ddx(lies), ddy(lies))) / max(1e-4, length(fwidth(p)));
                if (sea > 0.001)
                {
                    float fresh = foam; // the river's own
                    // In a marsh behind the coast there is none, and no white tops: there a line of surf stood round every shallow like a loop. The edge at the bank stays.
                    float surfs = _StillMarsh.z > 0 ? smoothstep(1.02, 1.14, length((p - _StillMarsh.xy) / _StillMarsh.zw)) : 1;
                    // Lines of surf: each is born where the bed comes up to it, and runs in and thins out on the sand.
                    float still = max(0, lies - drawn), run = frac(still * 0.72 + _Time.y * 0.085 + BreezeNoise(p / 23) * 0.9);
                    float surf = smoothstep(0.80, 0.97, run) * (1 - smoothstep(lerp(0.97, 0.90, _PaintFoam), 1.0, run)) * smoothstep(2.6, 0.9, still) * smoothstep(0.25, 0.6, lace + 0.15) * max(_SurfOnShelves, smoothstep(0.012, 0.045, leans));
                    float edge = (1 - smoothstep(0.0, 0.16, still)) * (0.55 + 0.4 * lace);
                    if (_PaintFoam > 0) { surf *= lerp(1, 0.8 * smoothstep(0.3, 0.62, BreezeNoise(p * 0.085 + _Time.y * 0.021)) * (0.45 + 0.55 * smoothstep(0.3, 0.62, lace)), _PaintFoam); edge = lerp(edge, (1 - smoothstep(0.0, 0.12, still)) * smoothstep(0.36, 0.68, lace) * (0.3 + 0.7 * stretch) * 0.9, _PaintFoam); edge = max(edge, _PaintFoam * (1 - smoothstep(0.05, 0.11, still)) * (0.34 + 0.36 * lace) * (0.55 + 0.45 * stretch)); }
                    foam = max(surf * 1.35 * surfs, edge);
                    foam = saturate(max(foam, smoothstep(0.80 - 0.22 * _SeaHow.y * _WaterHow.z, 0.95 - 0.12 * _SeaHow.y * _WaterHow.z, swell) * smoothstep(0.62, 0.8, lace) * lerp(0.4, 0.75, _SeaHow.y * _WaterHow.z) * saturate(1 - far / 500) * surfs)); // a few white tops
                    foam = lerp(fresh, foam, sea);
                }
                if (boil > 0.01) foam = max(foam, boil * smoothstep(0.42, 0.72, BreezeNoise(p * 1.7 + _Time.y * 1.3) * 0.6 + BreezeNoise(p * 4.1 - _Time.y * 2.1) * 0.4));
                colour = lerp(colour, pale, max(foam, crest * 0.3));
                float alpha = max(max(lerp(saturate(0.3 + depth / (_Clear * 0.6)), 0.2 + 0.8 * (1 - exp(-depth * 0.23)), reef), fresnel * 0.92), foam);
                float haze = ComputeFogFactor(TransformWorldToHClip(v.positionWS).z); // here, not at the corners: the open sea is laid in pieces kilometres long, and one with all its corners past the haze was drawn as pale as the sky
                return half4(MixFog(colour, haze), saturate(alpha * 0.95 + 0.05) * smoothstep(0, 0.035, depth + steep));
            }
            ENDHLSL
        }
    }
}
