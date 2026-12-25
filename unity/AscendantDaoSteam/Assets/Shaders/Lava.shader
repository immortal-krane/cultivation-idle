// Molten rock: dark plates of crust riding on it and turning, the fire between them, hotter where it runs fast, pouring in
// bright ropes down a fall. It lights itself, so it is as bright at midnight as at noon.
Shader "AscendantDao/Lava"
{
    Properties
    {
        _Crust ("Crust", Color) = (0.055, 0.040, 0.042, 1)
        _Hot ("Hot", Color) = (1.0, 0.24, 0.03, 1)
        _White ("Hottest", Color) = (1.0, 0.72, 0.26, 1)
        _Bright ("Brightness", Float) = 2.1
    }
    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" "Queue" = "Geometry" "RenderType" = "Opaque" }
        HLSLINCLUDE
        #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
        #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"
        CBUFFER_START(UnityPerMaterial)
            half4 _Crust, _Hot, _White; float _Bright;
        CBUFFER_END
        struct Attributes { float4 positionOS : POSITION; float3 normalOS : NORMAL; };
        struct Varyings { float4 positionCS : SV_POSITION; float3 at : TEXCOORD0; float3 n : TEXCOORD1; float fog : TEXCOORD2; };
        Varyings Vert(Attributes a)
        {
            Varyings v; VertexPositionInputs p = GetVertexPositionInputs(a.positionOS.xyz);
            v.positionCS = p.positionCS; v.at = p.positionWS; v.n = TransformObjectToWorldNormal(a.normalOS); v.fog = ComputeFogFactor(p.positionCS.z); return v;
        }
        ENDHLSL
        Pass
        {
            Name "Lava"
            Tags { "LightMode" = "UniversalForward" }
            HLSLPROGRAM
            #pragma vertex Vert
            #pragma fragment Frag
            #pragma multi_compile_fog

            float Hash(float2 p) { float3 q = frac(p.xyx * 0.1031); q += dot(q, q.yzx + 33.33); return frac((q.x + q.y) * q.z); }
            float Noise(float2 p)
            {
                float2 i = floor(p), f = frac(p), u = f * f * (3 - 2 * f);
                return lerp(lerp(Hash(i), Hash(i + float2(1, 0)), u.x), lerp(Hash(i + float2(0, 1)), Hash(i + float2(1, 1)), u.x), u.y);
            }
            // How far a point lies from the gap between two plates, and which plate it is on.
            float Plates(float2 p, float t, out float id)
            {
                float2 c = floor(p); float a = 9, b = 9; id = 0;
                for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++)
                {
                    float2 q = c + float2(x, y); float h = Hash(q); float2 at = q + 0.5 + 0.36 * float2(sin(t * (0.5 + h) + h * 40), cos(t * (0.4 + h) + h * 71));
                    float d = length(p - at); if (d < a) { b = a; a = d; id = h; } else b = min(b, d);
                }
                return b - a;
            }

            // A rope of it down a face, "many" to the metre across, running at "run". Taken along east and along north, and mixed by which of them the
            // face runs along: measured along the face itself, this far from the world's middle, the least turn of it slides the ropes by metres.
            float Rope(float3 at, float2 part, float many, float along, float run) { float y = at.y * along + run; return Noise(float2(at.x * many, y)) * part.x + Noise(float2(at.z * many + 17.3, y)) * part.y; }

            half4 Frag(Varyings v) : SV_Target
            {
                float t = _Time.y; float3 n = normalize(v.n); float fall = smoothstep(0.95, 0.75, n.y);
                float2 p = v.at.xz + (float2(Noise(v.at.xz * 0.11 + t * 0.02), Noise(v.at.zx * 0.11 - t * 0.02)) - 0.5) * 7 + t * float2(0.16, 0.10);
                float id, small; float gap = Plates(p * 0.21, t * 0.10, id), fine = Plates(p * 0.74 + 9, t * 0.13, small);
                float broad = Noise(p * 0.05 + t * 0.015);              // whole stretches run hotter, and cool again
                float wide = lerp(0.05, 0.34, smoothstep(0.35, 0.8, broad));
                float heat = 1 - smoothstep(wide * 0.35, wide, gap); heat = max(heat, (1 - smoothstep(0.0, 0.12, fine)) * 0.55 * smoothstep(0.25, 0.7, broad + (id - 0.5) * 0.4));
                heat = max(heat, smoothstep(0.80, 0.97, id + broad * 0.22) * 0.75);      // a plate or two just gone under
                // Down a fall it has no crust left to speak of: ropes of it, drawn out by their own weight.
                float2 part = pow(abs(n.zx) + 1e-3, 4); part /= part.x + part.y;
                float rope = Rope(v.at, part, 1.7, 0.10, t * 0.55) * 0.6 + Rope(v.at, part, 5.1, 0.22, t * 0.9) * 0.4;
                heat = lerp(heat, smoothstep(0.22, 0.75, rope), fall);
                Light sun = GetMainLight(); float grain = Noise(p * 3.3) * 0.5 + Noise(p * 9.1) * 0.5;
                half3 crust = _Crust.rgb * (0.65 + 0.8 * grain) * (0.5 + sun.color * saturate(dot(n, sun.direction)) * 1.2);
                half3 fire = lerp(_Hot.rgb * 0.5, _Hot.rgb, smoothstep(0.1, 0.55, heat)); fire = lerp(fire, _White.rgb, smoothstep(0.6, 1.0, heat));
                float pulse = 0.88 + 0.12 * sin(t * 0.7 + broad * 9);
                half3 c = lerp(crust, fire * _Bright * pulse, smoothstep(0.03, 0.35, heat)) + _Hot.rgb * 0.05 * (1 - fall);
                return half4(MixFog(c, v.fog), 1);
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
            #pragma fragment Flat
            half4 Flat(Varyings v) : SV_Target { return v.positionCS.z; }
            ENDHLSL
        }
        Pass
        {
            Name "DepthNormals"
            Tags { "LightMode" = "DepthNormals" }
            HLSLPROGRAM
            #pragma vertex Vert
            #pragma fragment Facing
            half4 Facing(Varyings v) : SV_Target { return half4(normalize(v.n), 0); }
            ENDHLSL
        }
    }
}
