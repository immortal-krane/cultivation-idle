// The map's sheet: rice paper, washes of ink for the rise of the land, a faint colour for what grows there, a brushed shore,
// and roads and borders that keep their width however near one looks. It is one picture on the screen: MapScreen.cs says
// which part of the world it shows, and everything is worked out from three small pictures (Editor/MapDraft.cs).
Shader "AscendantDao/Map"
{
    Properties
    {
        [PerRendererData] _MainTex ("Nothing: the Image asks for one", 2D) = "white" {}
        _Lines ("Light, water, roads, paths", 2D) = "white" {}
        _Ground ("The land's colour, borders", 2D) = "white" {}
        _Lands ("Whose land", 2D) = "white" {}
        _World ("The south-west corner (metres), then one over the width and the height", Vector) = (0, 0, 1, 1)
        _View ("The middle of the screen (metres), then half its size", Vector) = (0, 0, 8000, 4500)
        _Scale ("Metres a dot of the screen covers", Float) = 9
        _Chosen ("The land picked out", Float) = -1
    }
    SubShader
    {
        Tags { "Queue" = "Transparent" "RenderType" = "Transparent" "IgnoreProjector" = "True" "PreviewType" = "Plane" }
        Cull Off ZWrite Off ZTest [unity_GUIZTestMode] Blend SrcAlpha OneMinusSrcAlpha
        Pass
        {
            HLSLPROGRAM
            #pragma vertex Vert
            #pragma fragment Frag
            #pragma target 3.5
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
            #include "Packages/com.unity.render-pipelines.core/ShaderLibrary/Color.hlsl"

            TEXTURE2D(_Lines); SAMPLER(sampler_Lines);
            TEXTURE2D(_Ground); SAMPLER(sampler_Ground);
            TEXTURE2D(_Lands); SAMPLER(sampler_Lands);
            float _Torn; float4 _World, _View, _Lines_TexelSize, _Ground_TexelSize; float _Scale, _Chosen;
            float _Faint[16]; // how far each land is faded into the paper: 1 for one that is not in this build of the world

            struct In { float4 at : POSITION; float2 uv : TEXCOORD0; };
            struct Mid { float4 at : SV_POSITION; float2 uv : TEXCOORD0; };
            Mid Vert(In i) { Mid o; o.at = TransformObjectToHClip(i.at.xyz); o.uv = i.uv; return o; }

            float Hash(float2 p) { return frac(sin(dot(p, float2(12.9898, 78.233))) * 43758.5453); }
            float Noise(float2 p)
            {
                float2 i = floor(p), f = p - i; f = f * f * (3 - 2 * f);
                return lerp(lerp(Hash(i), Hash(i + float2(1, 0)), f.x), lerp(Hash(i + float2(0, 1)), Hash(i + float2(1, 1)), f.x), f.y);
            }

            // unity/out/handover/map/preview/Preview.cs holds the same lines in C#, to look at them outside Unity. Change both.
            half4 Frag(Mid i) : SV_Target
            {
                float2 at = _View.xy + (i.uv * 2 - 1) * _View.zw; // metres east and north
                float px = _Scale;
                float2 uv = (at - _World.xy) * _World.zw, inside = min(uv, 1 - uv);
                float torn = Noise(at / 420.0) * 0.55 + Noise(at / 130.0) * 0.3 + Noise(at / 45.0) * 0.15, sheet = saturate((min(inside.x / _World.z, inside.y / _World.w) - torn * 200.0 * _Torn) / lerp(220.0, 110.0, _Torn)); // whole again 310 m in: the nearest mark lies 338 m from the side // the edge of what has been charted: ragged, as far as the brush went
                // A brush is never quite steady.
                float2 sway = (float2(Noise(at / 46.0), Noise(at / 46.0 + 37.0)) - 0.5) * min(12.0, px * 1.6) * _World.zw;
                float4 l = SAMPLE_TEXTURE2D_LOD(_Lines, sampler_Lines, uv + sway, 0);
                float2 guv = (uv * _Lines_TexelSize.zw * 0.5 + 0.25) * _Ground_TexelSize.xy; // two dots of the one to each of the other
                float4 g = SAMPLE_TEXTURE2D_LOD(_Ground, sampler_Ground, guv, 0);
                float whose = floor(SAMPLE_TEXTURE2D_LOD(_Lands, sampler_Lands, guv, 0).r * 255.0 + 0.5);
                float water = (l.g * 2 - 1) * 190.0, road = l.b * 120.0, way = l.a * 60.0, border = g.a * 480.0;

                float3 paper = float3(0.905, 0.865, 0.775), ink = float3(0.125, 0.105, 0.095);
                float grain = Noise(at / px / 2.3) * 0.5 + Noise(at / px / 37.0) * 0.5; paper *= 0.965 + 0.05 * grain;

                // The land: its own colour, most of the way back to paper, then light and shade as washes of ink.
                float grey = dot(g.rgb, float3(0.35, 0.45, 0.2)); float3 own = lerp(grey.xxx, g.rgb, 0.8); own = 0.62 + 0.62 * (own - 0.35);
                float3 land = lerp(paper, paper * own, 0.62); float shade = l.r - 0.62;
                land = shade < 0 ? lerp(land, ink, min(0.62, -shade * 1.45)) : lerp(land, float3(0.97, 0.945, 0.88), min(0.6, shade * 1.15));

                // The water: pale at the shore and deeper off it, with the lines a brush draws along a coast, each fainter than the last.
                float off = -water; float3 sea = lerp(float3(0.735, 0.765, 0.725), float3(0.60, 0.665, 0.655), saturate(off / 170.0)) * (0.97 + 0.04 * grain);
                float gap = max(26.0, px * 7.0), ring = abs(frac(off / gap) - 0.5) * gap;
                sea = lerp(sea, float3(0.33, 0.42, 0.43), (1 - smoothstep(px * 0.5, px * 1.3, gap * 0.5 - ring)) * step(gap * 0.5, off) * 0.34 * saturate(1 - off / (gap * 3.6)));
                float3 c = lerp(sea, land, smoothstep(-px * 0.6, px * 0.6, water));

                // Borders: a soft band of ink, broken as it is drawn. Not over water.
                float dry = smoothstep(0.0, px * 2.0, water);
                c = lerp(c, ink, (1 - smoothstep(px, px * 2.6, border)) * 0.34 * dry * smoothstep(0.32, 0.5, Noise(at / px / 9.0)));

                // Not in this build: most of the way back to bare paper, its shore still there. And the land picked out.
                bool known = whose < 15.5; float fade = 0; if (known) fade = _Faint[(uint)whose];
                c = lerp(c, paper * 1.01, fade * smoothstep(0.0, 60.0, border) * smoothstep(0.0, 20.0, water) * 0.58);
                if (known && abs(whose - _Chosen) < 0.5) c = lerp(c, float3(0.99, 0.94, 0.80), 0.30 * smoothstep(0.0, px * 3.0, border) * dry);

                // The shore's own line, heavier where the brush pressed.
                float width = max(1.6, px * 0.85) * (0.65 + 0.7 * Noise(at / 150.0));
                c = lerp(c, float3(0.16, 0.20, 0.21), (1 - smoothstep(width * 0.5, width * 0.5 + px * 0.9, abs(water + width * 0.3))) * 0.80);

                // Roads: pale with a dark edge once there is room to draw both; paths only from near.
                float broad = max(5.6, px * 0.95), far = saturate((px - 3.5) / 3.0); float3 earth = lerp(float3(0.955, 0.895, 0.755), float3(0.46, 0.255, 0.165), far);
                c = lerp(c, float3(0.36, 0.235, 0.165), (1 - smoothstep(broad + px * 0.7, broad + px * 1.5, road)) * 0.75 * (1 - far));
                c = lerp(c, earth, (1 - smoothstep(broad - px * 0.3, broad + px * 0.5, road)) * lerp(0.95, 0.80, far));
                float thin = max(3.9, px * 0.55);
                c = lerp(c, float3(0.40, 0.27, 0.19), (1 - smoothstep(thin, thin + px * 0.8, way)) * 0.55 * (1 - smoothstep(3.6, 5.2, px)) * smoothstep(broad, broad + px * 2.0, road));

                c = lerp(paper * 0.985, c, smoothstep(0.0, 1.0, sheet)); c = lerp(c, ink, _Torn * 4.0 * sheet * (1.0 - sheet) * (0.12 + 0.3 * Noise(at / 130.0 + 5.0)));
                #ifndef UNITY_COLORSPACE_GAMMA
                c = SRGBToLinear(c); // mixed as paint looks, handed on as light is counted
                #endif
                return half4(c, 1);
            }
            ENDHLSL
        }
    }
}
