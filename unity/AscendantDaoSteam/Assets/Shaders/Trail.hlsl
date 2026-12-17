// The way somebody came through the grass: each quarter metre of ground remembers how it was pressed, and the grass there
// lies over a moment, swings back past upright and settles. Trail.cs writes it, 32 m to a side and used again and again;
// each mark carries the number of its own 32 m square, so an old one is never read somewhere else.
#ifndef ASCENDANT_TRAIL
#define ASCENDANT_TRAIL
TEXTURE2D_FLOAT(_Trail);  // how it was pressed (x, z), when (s), and which square it belongs to
float4 _TrailNow;         // the time now, and 1 when there is a trail to read

// The same as Trail.Left in Trail.cs.
float TrailLeft(float age) { float a = max(0, age - 0.6); return exp(-1.3 * a) * cos(2.2 * a); }

// How far the grass at a place still lies over; own (0 to 1) is the tuft's, so they do not all rise as one.
float2 TrailLean(float2 at, float own)
{
    if (_TrailNow.y < 0.5) return 0;
    int2 cell = (int2)floor(at * 4), page = (cell >> 7) & 2047;
    float4 mark = LOAD_TEXTURE2D_LOD(_Trail, cell & 127, 0);
    if (mark.w != page.x + page.y * 2048.0 + 1) return 0;
    float age = _TrailNow.x - mark.z - own * 0.35;
    return age > 6 ? 0 : mark.xy * TrailLeft(age);
}
#endif
