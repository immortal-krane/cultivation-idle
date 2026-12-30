// Plaster that is not the same on every wall. The picture is 3 m wide, holds five cracks and a dozen peeled spots, and does not meet
// itself at its edges (its normal map has a hard line all round): laid side by side it showed the same marks every 3 m, and dead
// straight lines between. Here each stretch of wall of about 1.8 m takes its own piece of it, some of them turned left to right,
// by the house, the wall and the place on the wall; the pieces run into each other over 20 cm, and the picture's edges are never shown.
// Nearly everywhere that is one look into each picture, as before; where two pieces meet it is two, at a corner more.
#ifndef PLASTER_INCLUDED
#define PLASTER_INCLUDED
float _SamePlaster; // 1: the one picture side by side, as it was (-sameplaster)

uint WallMix(uint h) { h ^= h >> 16; h *= 0x7feb352du; h ^= h >> 15; h *= 0x846ca68bu; return h ^ (h >> 16); }
uint WallMix(uint seed, int2 at) { return WallMix(WallMix(seed + (uint)at.x * 0x9e3779b9u) + (uint)at.y * 0x85ebca6bu); }

// Which wall of which house: the same number for all of one flat wall, another for the next wall, for its other side and for the same house elsewhere.
// How far the wall stands off is counted in half metres with a remainder no house of whole 5 cm can fall between.
uint WallSeed(float3 positionOS, float3 normalOS)
{
    float3 house = floor(TransformObjectToWorld(float3(0, 0, 0)) * 8), n = floor(normalize(normalOS) * 4 + 0.37); float off = floor(dot(positionOS, normalize(normalOS)) * 2 + 0.137);
    uint h = WallMix((uint)(int)house.x); h = WallMix(h + (uint)(int)house.y * 3u); h = WallMix(h + (uint)(int)house.z * 5u);
    h = WallMix(h + (uint)(int)n.x * 7u); h = WallMix(h + (uint)(int)n.y * 11u); h = WallMix(h + (uint)(int)n.z * 13u); return WallMix(h + (uint)(int)off * 17u);
}

struct Plaster { half4 albedo; half3 normalTS; half occlusion; };

void WallLook(float2 uv, float2 dx, float2 dy, half much, half turned, inout Plaster all)
{
    all.albedo += much * SAMPLE_TEXTURE2D_GRAD(_BaseMap, sampler_BaseMap, uv, dx, dy);
    #ifdef _NORMALMAP
        half3 n = UnpackNormalScale(SAMPLE_TEXTURE2D_GRAD(_BumpMap, sampler_BumpMap, uv, dx, dy), _BumpScale); n.x *= turned; all.normalTS += much * n;
    #else
        all.normalTS += much * half3(0, 0, 1);
    #endif
    #ifdef _OCCLUSIONMAP
        all.occlusion += much * LerpWhiteTo(SAMPLE_TEXTURE2D_GRAD(_OcclusionMap, sampler_OcclusionMap, uv, dx, dy).g, _OcclusionStrength);
    #else
        all.occlusion += much;
    #endif
}

Plaster WallPlaster(float2 uv, uint seed)
{
    Plaster all = (Plaster)0; float2 dx = ddx(uv), dy = ddy(uv);
    const float piece = 0.6, meet = 0.12, edge = 0.012, soft = 0.035; // of the picture's 3 m; `meet` of a piece
    float2 own = float2(seed & 1023u, (seed >> 10) & 1023u) * (6.2832 / 1024);
    float2 c = uv / piece + 0.13 * sin(uv.yx * float2(8.3, 7.1) + own) + 0.05 * sin(uv.yx * float2(24.7, 28.1) + own.yx) + own; // no piece ends in a straight line
    float row = floor(c.y), up = smoothstep(1 - meet, 1, c.y - row); bool same = _SamePlaster > 0.5; if (same) WallLook(uv, dx, dy, 1, 1, all);
    [loop] for (int r = 0; r < 2; r++)
    {
        float wr = r ? up : 1 - up; [branch] if (same || wr <= 0.002) continue;
        int y = (int)row + r; float x = c.x + (WallMix(seed, int2(y, 77)) & 1023u) / 1024.0, col = floor(x), on = smoothstep(1 - meet, 1, x - col);
        [loop] for (int k = 0; k < 2; k++)
        {
            float w = wr * (k ? on : 1 - on); [branch] if (w <= 0.002) continue;
            uint h = WallMix(seed, int2((int)col + k, y)); float turned = (h & 1u) ? -1 : 1;
            float2 p = float2(uv.x * turned, uv.y) + float2((h >> 1) & 4095u, (h >> 13) & 4095u) / 4096.0, d = float2(dx.x * turned, dx.y), e = float2(dy.x * turned, dy.y);
            // At the picture's own edge, what lies half a picture further on: first across, then up.
            float2 f = frac(p), near = smoothstep(edge, edge + soft, min(f, 1 - f));
            [loop] for (int s = 0; s < 4; s++)
            {
                float2 half_ = float2(s & 1, s >> 1); float2 part = lerp(near, 1 - near, half_); float ws = w * part.x * part.y;
                [branch] if (ws > 0.002) WallLook(p + half_ * 0.5, d, e, ws, turned, all);
            }
        }
    }
    return all;
}
#endif
