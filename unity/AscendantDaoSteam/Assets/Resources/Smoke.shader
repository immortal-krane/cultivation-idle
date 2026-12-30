// Smoke over the roofs at cooking hours (Hearths.cs): forty-eight mouths at the most, twenty-four puffs to each, all of it in one draw and
// worked out here from the clock. It leans with the same wind as the grass (Shaders/Breeze.hlsl). The mesh: a seed in position, the
// puff's corner in uv, and in uv2 which mouth it is of and its place in the line. Each puff is lumpy, bright towards the sun and grey
// on its far side: a plain pale one is lost against roofs, sky and snow alike.
Shader "AscendantDao/Smoke"
{
    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" "Queue" = "Transparent+10" "RenderType" = "Transparent" "IgnoreProjector" = "True" }
        Pass
        {
            Tags { "LightMode" = "UniversalForward" }
            Blend One OneMinusSrcAlpha ZWrite Off Cull Off
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex Vert
            #pragma fragment Frag
            #include_with_pragmas "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Fog.hlsl"
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"
            #define MOST 48
            float4 _Breeze;       // which way (x, z), how strong, how far the gusts have gone (Breeze.cs)
            float4 _Mouth[MOST];  // where, and a number of its own
            float4 _Burn[MOST];   // how strong (0 to 1), how wide a puff begins, how dark (0 white, 1 soot), how high it climbs
            float _SmokeNow, _SmokeAlike; // Alike 1: every column leans the same way, as it was (-oldsmoke)
            struct Attributes { float3 seed : POSITION; float2 corner : TEXCOORD0; float2 which : TEXCOORD1; };
            struct Varyings { float4 cs : SV_POSITION; float4 uv : TEXCOORD0; half4 colour : TEXCOORD1; float3 sun : TEXCOORD2; }; // uv: from the puff's middle as one sees it, and where in the lumps; sun: from which side, and the fog

            float Chance(float2 p) { float3 q = frac(p.xyx * 0.1031); q += dot(q, q.yzx + 33.33); return frac((q.x + q.y) * q.z); }
            float Lumps(float2 p)
            {
                float2 i = floor(p), f = frac(p), u = f * f * (3 - 2 * f);
                return lerp(lerp(Chance(i), Chance(i + float2(1, 0)), u.x), lerp(Chance(i + float2(0, 1)), Chance(i + float2(1, 1)), u.x), u.y);
            }

            Varyings Vert(Attributes v)
            {
                Varyings o = (Varyings)0; o.cs = float4(0, 0, -2, 1); int i = (int)(v.which.x + 0.5); float4 at = _Mouth[i], burn = _Burn[i];
                if (burn.x < 0.01) return o;
                float gap = distance(at.xyz, _WorldSpaceCameraPos), seen = 1 - smoothstep(190, 240, gap); if (seen <= 0) return o;
                float age = frac(_SmokeNow / 9 + v.which.y + at.w), t = age * 9; float3 s = v.seed;
                float wind = 0.35 + 3.2 * _Breeze.z;                                  // metres a second, once it is clear of the roof
                float3 p = at.xyz + float3(0, burn.w * (1 - (1 - age) * (1 - age)) / (1 + 0.5 * _Breeze.z), 0);
                float own = (frac(at.w * 7.31) - 0.5) * 0.9 * (1 - _SmokeAlike); wind *= lerp(0.75 + 0.5 * frac(at.w * 3.7), 1, _SmokeAlike); float2 blow = float2(_Breeze.x * cos(own) - _Breeze.y * sin(own), _Breeze.x * sin(own) + _Breeze.y * cos(own)); // round each roof the wind goes a little its own way
                p.xz += blow * wind * t * smoothstep(0, 0.35, age) + (s.xz - 0.5) * (0.5 + 1.6 * age) + 0.25 * age * float2(sin(t * 0.9 + s.y * 20), cos(t * 0.7 + s.x * 20));
                float size = burn.y * (1 + 4.5 * age) * (0.75 + 0.5 * s.y), turn = s.x * 6.3 + t * (s.z - 0.5) * 0.5;
                float2 k = float2(cos(turn), sin(turn)), c = v.corner * 2 - 1, q = float2(c.x * k.x - c.y * k.y, c.x * k.y + c.y * k.x);
                float3 to = normalize(_WorldSpaceCameraPos - p), side = normalize(cross(float3(0, 1, 0), to)), up = cross(to, side);
                seen *= smoothstep(1, 4, distance(p, _WorldSpaceCameraPos)); // nobody gets a whole puff in the eye
                o.cs = TransformWorldToHClip(p + (side * q.x + up * q.y) * size); o.uv = float4(q, c * 1.7 + float2(s.x * 37 + age, s.y * 53));
                Light sun = GetMainLight(); o.sun = float3(dot(sun.direction, side), dot(sun.direction, up), ComputeFogFactor(o.cs.z));
                half3 day = SampleSH(float3(0, 1, 0)) + sun.color * 0.4;
                o.colour = half4(lerp(half3(1.10, 1.09, 1.07), half3(0.30, 0.28, 0.27), burn.z) * day, burn.x * seen * smoothstep(0, 0.06, age) * pow(1 - age, 1.3) * lerp(0.8, 0.36, burn.z));
                return o;
            }

            half4 Frag(Varyings i) : SV_Target
            {
                float off = length(i.uv.xy); if (off >= 1) return 0;
                float lump = Lumps(i.uv.zw) * 0.65 + Lumps(i.uv.zw * 2.3 + 9) * 0.35 - 0.5; half a = i.colour.a * smoothstep(0, 0.8, (1 - off) * 1.25 + lump * 1.1) * saturate((1 - off) * 4);
                half lit = saturate(0.5 + 0.42 * dot(i.uv.xy, i.sun.xy) + lump * 1.3); half3 colour = i.colour.rgb * lerp(half3(0.36, 0.39, 0.45), half3(1, 1, 1), lit);
                return half4(MixFog(colour, i.sun.z) * a, a);
            }
            ENDHLSL
        }
    }
}
