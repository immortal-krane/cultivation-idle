// Dry ground split into plates: wide cracks some two and a half metres apart, and finer ones within each plate. Worked out from the place alone,
// so no land has to be built again. CracksHow.cs says where: in Ember alone.
#ifndef ASCENDANT_CRACKS
#define ASCENDANT_CRACKS

float _PaintCracks; // Paint.cs
float4 _NearCracks; // CracksHow.cs: x how much

float2 CrackSeed(float2 c) { float3 q = frac(c.xyx * float3(0.1031, 0.1030, 0.0973)); q += dot(q, q.yzx + 33.33); return frac((q.xx + q.yz) * q.zy); }

// How far a place is from the nearest seam between two plates, in cells.
float CrackSeam(float2 p)
{
    float2 i = floor(p), f = p - i; float a = 9, b = 9;
    for (uint k = 0; k < 9; k++)
    {
        float2 c = float2(k % 3, k / 3) - 1, d = c + 0.12 + 0.76 * CrackSeed(i + c) - f; float m = dot(d, d);
        if (m < a) { b = a; a = m; } else if (m < b) b = m;
    }
    return (sqrt(b) - sqrt(a)) * 0.5;
}

// x: how deep in a crack; y: the pale lip beside a wide one. bare: how much of dry level ground it is. dx, dy: how the place changes from one pixel to the next.
half2 Cracks(float3 p, float2 dx, float2 dy, half bare)
{
    [branch] if (_PaintCracks * _NearCracks.x * bare < 0.01) return 0;
    float away = distance(p, _WorldSpaceCameraPos); [branch] if (away > 130 || p.y < 0.6) return 0;
    float here = smoothstep(0.30, 0.52, SnowNoise(p.xz * 0.021 + 13.7) * 0.7 + SnowNoise(p.xz * 0.09 + 4.1) * 0.3); // some stretches are split, others whole
    [branch] if (here < 0.01) return 0;
    float dot_ = max(length(dx), length(dy)); float2 q = p.xz + (float2(SnowNoise(p.xz * 0.8 + 2.3), SnowNoise(p.xz * 0.8 + 27.9)) - 0.5) * 0.8;
    float wide = 0.055 + 0.07 * SnowNoise(p.xz * 0.33 + 8.1), far = CrackSeam(q * 0.40) * 2.5, w = max(wide, dot_); // metres; never thinner than a dot of the screen, but fainter
    half deep = (1 - smoothstep(w * 0.45, w, far)) * saturate(wide / w), lip = (1 - smoothstep(w, w + 0.16, far)) * (1 - deep) * saturate(1.4 - away / 30);
    [branch] if (away < 45)
    {
        float thin = 0.022, v = max(thin, dot_), fine = CrackSeam(q * 1.45 + 7.3) * 0.69;
        deep = max(deep, (1 - smoothstep(v * 0.4, v, fine)) * saturate(thin / v) * 0.7 * smoothstep(45, 25, away));
    }
    return half2(deep, lip) * (_PaintCracks * _NearCracks.x * bare * here * smoothstep(130, 80, away));
}
#endif
