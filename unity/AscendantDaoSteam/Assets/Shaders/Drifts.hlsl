// Snow the wind has worked: low ridges across its way with a steep lee side, and fine ripples between them. Bumps only, the ground stays level.
#ifndef ASCENDANT_DRIFTS
#define ASCENDANT_DRIFTS

float _PaintDrifts; // Paint.cs

float DriftHigh(float2 p, float fine)
{
    const float2 w = float2(0.829, 0.559); float2 q = float2(dot(p, w), dot(p, float2(-w.y, w.x))); // along the wind, across it: a fixed way, so no measure slips far from the world's middle
    float bend = SnowNoise(q * float2(0.045, 0.07) + 4.4) * 2.6 + SnowNoise(q * float2(0.2, 0.31) + 9.7) * 0.35, a = q.x * 0.30 + bend, f = frac(a), ridge = smoothstep(0, 0.62, f) * (1 - smoothstep(0.62, 1, f)); // slow up, quicker down
    float h = ridge * smoothstep(0.34, 0.70, SnowNoise(q * float2(0.05, 0.16) + floor(a) * 7.37 + 12.1)) * 0.36; // one ridge ends, another begins
    if (fine > 0.01) h += (sin((q.x * 1.9 + SnowNoise(q * float2(0.8, 0.45)) * 1.7) * 6.2832) * 0.5 + 0.5) * 0.020 * fine * SnowNoise(q * 0.3 + 7.9);
    return h;
}

// Leans the snow's face, and says how light it is: a little brighter on a ridge, bluer behind it.
float3 Drifts(float3 p, inout float3 n, float white, float away)
{
    float near = _PaintDrifts * white * (1 - smoothstep(50, 100, away)) * smoothstep(0.75, 0.92, n.y); [branch] if (near < 0.01) return 1;
    float fine = 1 - smoothstep(9, 26, away), e = max(0.05, away * 0.003), h = DriftHigh(p.xz, fine);
    float2 lean = float2(DriftHigh(p.xz + float2(e, 0), fine) - h, DriftHigh(p.xz + float2(0, e), fine) - h) / e; lean = clamp(lean, -0.6, 0.6);
    n = normalize(n - float3(lean.x, 0, lean.y) * near); return lerp(1, lerp(float3(0.85, 0.90, 0.97), float3(1.05, 1.05, 1.03), saturate(h * 4.2)), near);
}
#endif
