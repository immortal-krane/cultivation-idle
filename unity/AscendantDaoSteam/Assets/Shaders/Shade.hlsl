// How form is painted by light here: a shadow side, a half tone and a light side with soft edges between them, and a thin
// light along the edge of what stands before the sky. Shade.cs says how much; nothing on Lighter.
#ifndef ASCENDANT_SHADE
#define ASCENDANT_SHADE
float4 _Shade; // how far the light falls in steps (0 evenly, as everywhere else), and how strong the edge light is

// What the eye makes out of a dark thing by night: a little light on people and beasts alone, most on what faces the lens. None by day (DayLight.cs).
float4 _Night;
half3 NightEye(float3 n, float3 view) { return _Night.rgb * (0.55 + 0.45 * saturate(dot(n, view))); }

// The light on a face turned c (the cosine) to its source. As bright over a whole figure as the even kind.
float StepLight(float c, float much)
{
    return lerp(saturate(c), 0.36 * smoothstep(0.02, 0.16, c) + 0.5 * smoothstep(0.5, 0.72, c) + 0.14 * smoothstep(0.72, 1, c), much);
}

// For what URP lights itself: the normal turned toward or away from the light until the even light on it is the stepped one.
float3 StepNormal(float3 n, float3 l, float much)
{
    float c = dot(n, l); float3 side = n - l * c; float s = length(side);
    if (much <= 0.001 || c <= 0 || s < 0.02) return n;
    float to = saturate(StepLight(c, much)); return l * to + side / s * sqrt(1 - to * to);
}

// The edge light: the sky's everywhere, the sun's most when it stands behind. To be multiplied by the surface's own colour.
half3 SoftRim(float3 n, float3 view, float3 toSun, half3 sun, half3 sky, float far)
{
    float edge = smoothstep(0.58, 0.92, 1 - saturate(dot(n, view))) * _Shade.y * (1 - smoothstep(30, 55, far));
    if (edge <= 0.001) return 0;
    return edge * (sun * (0.25 + 0.75 * saturate(-dot(view, toSun))) * saturate(dot(n, toSun) * 0.5 + 0.6) + sky * 0.35);
}
#endif
