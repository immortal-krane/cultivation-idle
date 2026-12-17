// The wind, the same for everything that grows: gusts that travel over the land, and what walks through it.
// Breeze.cs sets it from the weather.
#ifndef ASCENDANT_BREEZE
#define ASCENDANT_BREEZE
float4 _Breeze;      // which way (x, z), how strong (0 still, 1 a gale), and how far the gusts have travelled, metres
float4 _Feet[8];     // who stands in the grass: where, and how wide
float _FeetCount;

float BreezeHash(float2 p) { float3 q = frac(p.xyx * 0.1031); q += dot(q, q.yzx + 33.33); return frac((q.x + q.y) * q.z); }
float BreezeNoise(float2 p)
{
    float2 i = floor(p), f = frac(p), u = f * f * (3 - 2 * f);
    return lerp(lerp(BreezeHash(i), BreezeHash(i + float2(1, 0)), u.x), lerp(BreezeHash(i + float2(0, 1)), BreezeHash(i + float2(1, 1)), u.x), u.y);
}
// How hard it blows at a place now, 0 to 1 or so: broad gusts with smaller ones in them.
float Gust(float2 p)
{
    p -= _Breeze.xy * _Breeze.w;
    return BreezeNoise(p * 0.045) * 0.7 + BreezeNoise(p * 0.16 + 31) * 0.3;
}
#endif
