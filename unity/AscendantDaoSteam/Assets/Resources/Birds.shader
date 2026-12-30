// The small birds of a street (Birds.cs, BirdShape.cs), all of them in one draw. The processor says where each is, which way it looks, how
// far its wings are open and how deep it bends; the wingbeat is worked out here.
Shader "AscendantDao/Birds"
{
    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" "Queue" = "Geometry+20" "RenderType" = "Opaque" "IgnoreProjector" = "True" }
        Pass
        {
            Tags { "LightMode" = "UniversalForward" }
            Cull Off
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex Vert
            #pragma fragment Frag
            #pragma multi_compile _ _MAIN_LIGHT_SHADOWS _MAIN_LIGHT_SHADOWS_CASCADE
            #include_with_pragmas "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Fog.hlsl"
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"
            float4 _At[24];    // where, and which way it looks in radians
            float4 _How[24];   // wings open 0 to 1, bent forward in radians, metres long (0: not there), the wing's angle in radians
            float4 _Coats[96]; // four colours each: back, belly, head, wing
            struct Attributes { float3 spread : POSITION; float3 up : NORMAL; float2 which : TEXCOORD0; float4 folded : TEXCOORD1; };
            struct Varyings { float4 cs : SV_POSITION; half3 colour : TEXCOORD0; float fog : TEXCOORD1; };

            Varyings Vert(Attributes v)
            {
                Varyings o = (Varyings)0; o.cs = float4(0, 0, -2, 1); int n = (int)(v.which.x + 0.5); float4 at = _At[n], how = _How[n]; if (how.z <= 0.001) return o;
                float3 p = lerp(v.folded.xyz, v.spread, how.x), up = v.up;
                if (v.which.y > 0.5 && v.which.y < 1.5)
                {
                    // Hinged at the shoulder.
                    float side = sign(p.x), out_ = max(0, abs(p.x) - 0.1), a = how.w * how.x; p.x = side * (min(abs(p.x), 0.1) + out_ * cos(a)); p.y += out_ * sin(a);
                    up = normalize(lerp(float3(side, 0.4, 0), float3(-side * sin(a), cos(a), 0), how.x));
                }
                if (v.which.y > 1.5) p.y = lerp(p.y, 0.24, how.x); // legs drawn up
                else { float s = sin(how.y), c = cos(how.y); float2 q = float2(p.y - 0.28, p.z); p.y = 0.28 + q.x * c - q.y * s; p.z = q.x * s + q.y * c; float2 m = up.yz; up.y = m.x * c - m.y * s; up.z = m.x * s + m.y * c; }
                float sy = sin(at.w), cy = cos(at.w); p = float3(p.x * cy + p.z * sy, p.y, -p.x * sy + p.z * cy); up = float3(up.x * cy + up.z * sy, up.y, -up.x * sy + up.z * cy);
                float3 world = at.xyz + p * how.z; int slot = (int)(v.folded.w + 0.5); half3 coat = slot > 3 ? half3(0.09, 0.06, 0.04) : _Coats[n * 4 + min(slot, 3)].rgb;
                Light sun = GetMainLight(TransformWorldToShadowCoord(at.xyz + float3(0, 0.1, 0)));
                o.colour = coat * (SampleSH(up) + sun.color * sun.shadowAttenuation * saturate(dot(up, sun.direction) * 0.8 + 0.2)); o.cs = TransformWorldToHClip(world); o.fog = ComputeFogFactor(o.cs.z); return o;
            }

            half4 Frag(Varyings i) : SV_Target { return half4(MixFog(i.colour, i.fog), 1); }
            ENDHLSL
        }
    }
}
