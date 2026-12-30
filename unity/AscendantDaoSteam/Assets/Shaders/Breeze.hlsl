// The wind, the same for everything that grows: gusts that travel over the land, and what walks through it.
// Breeze.cs sets it from the weather.
#ifndef ASCENDANT_BREEZE
#define ASCENDANT_BREEZE
float4 _Breeze;      // which way (x, z), how strong (0 still, 1 a gale), and how far the gusts have travelled, metres
float4 _Feet[8];     // who stands in the grass: where, and how wide
float _FeetCount;
float _StillTrees;   // 1: only leaves stir, no tree bends, as it was (-stilltrees)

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
// How far a whole tree bends at a place `part` of the way up it (0 its foot, 1 its top): over with the wind, and back by its own
// weight. One gust and one beat for all of it, taken at its foot, so trunk, leaves, shadow and far picture go together.
// `high`: its height, metres. `much`: how far its top goes in a gale, as a share of that; 0 a stone.
float3 Lean(float3 foot, float high, float part, float much)
{
    if (much <= 0 || part <= 0 || _StillTrees > 0.5) return 0;
    float gust = Gust(foot.xz), t = _Time.y, own = dot(foot.xz, float2(0.31, 0.27)), loose = 0.2 + 0.5 * gust;
    float over = 0.7 * gust + loose * (0.7 * sin(t * 1.3 + own) + 0.3 * sin(t * 2.3 + own * 1.7)), aside = 0.25 * loose * sin(t * 1.7 + own * 2.3);
    return float3(_Breeze.x * over - _Breeze.y * aside, 0, _Breeze.y * over + _Breeze.x * aside) * (high * much * pow(min(part, 1.1), 1.7) * (0.1 + _Breeze.z));
}
#endif
