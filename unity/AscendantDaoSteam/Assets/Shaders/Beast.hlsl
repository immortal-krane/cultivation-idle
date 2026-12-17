// How a beast without bones bends as it goes: the website's own ways (src/world3d/bodyBend.ts), the same in every pass so its
// shadow moves with it. The body lies along z, head at +z, feet at y 0. Beast.cs turns the stride on, slower the bigger the beast.
#ifndef ASCENDANT_BEAST
#define ASCENDANT_BEAST
#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
TEXTURE2D(_BaseMap); SAMPLER(sampler_BaseMap);
CBUFFER_START(UnityPerMaterial)
    float4 _BaseMap_ST;
    half4 _BaseColor;
    float4 _Lo, _Size; // the still body's box, metres
    float4 _Go;        // the stride's turn (radians), how much it goes (0 stands, 1 runs), how far it has faded, how it bends: 0 legs, 1 slithers, 2 wings, 3 a hem
    half4 _Glow;       // the light a spirit carries of itself
CBUFFER_END

float3 Bend(float3 p)
{
    float3 u = saturate((p - _Lo.xyz) / max(_Size.xyz, 0.001)); float t = _Go.x, g = _Go.y; int plan = (int)(_Go.w + 0.5);
    if (plan == 1) p.x += sin(t - u.z * 7.5) * _Size.z * (0.025 + 0.035 * g) * (0.35 + (1 - u.z));
    else if (plan == 2)
    {
        float far = max(0, abs(u.x - 0.5) - 0.16) * _Size.x, beat = sin(t);
        p.y += far * beat * 0.75; p.x -= sign(u.x - 0.5) * far * abs(beat) * 0.18;
    }
    else if (plan == 3)
    {
        float low = saturate((0.5 - u.y) / 0.5), w = t + u.y * 9;
        p.x += sin(w + u.z * 6) * low * _Size.x * 0.05; p.z += cos(w * 0.8 + u.x * 6) * low * _Size.z * 0.05;
    }
    else
    {
        float leg = saturate((0.34 - u.y) / 0.34), turn = t + ((u.x - 0.5) * (u.z - 0.5) > 0 ? 0 : 3.14159);
        p.z += sin(turn) * leg * _Size.z * 0.09 * g; p.y += max(0, cos(turn)) * leg * _Size.y * 0.06 * g;
    }
    return p;
}

// A body gone back to the earth thins out in specks rather than sinking through it.
void Fade(float4 cs) { if (_Go.z > 0.001) clip(InterleavedGradientNoise(cs.xy, 0) - _Go.z); }
#endif
