// Steam off a kettle, a steamer or a hot spring: one upright card that turns to the eye, its wisps drawn here and carried
// off by the same wind as the grass (Breeze.hlsl). The card is made by Editor/FoothillsMarket.cs; uv runs 0 to 1 both ways.
Shader "AscendantDao/Steam"
{
    Properties
    {
        _Colour ("Colour by day", Color) = (0.92, 0.94, 0.95, 0.4)
        _Wide ("How wide for its height", Float) = 1
        _Far ("Gone by (m)", Float) = 60
        _Pace ("How fast it goes", Float) = 1
    }
    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" "Queue" = "Transparent+10" "RenderType" = "Transparent" "IgnoreProjector" = "True" "DisableBatching" = "True" }
        Pass
        {
            Tags { "LightMode" = "UniversalForward" }
            Blend SrcAlpha OneMinusSrcAlpha ZWrite Off Cull Off
            HLSLPROGRAM
            #pragma vertex Vert
            #pragma fragment Frag
            #include_with_pragmas "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Fog.hlsl"
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"
            #include "Breeze.hlsl"
            CBUFFER_START(UnityPerMaterial)
                half4 _Colour;
                float _Wide, _Far, _Pace;
            CBUFFER_END
            struct Attributes { float4 positionOS : POSITION; float2 uv : TEXCOORD0; };
            struct Varyings { float4 positionCS : SV_POSITION; float2 uv : TEXCOORD0; float3 own : TEXCOORD1; half3 light : TEXCOORD2; };

            Varyings Vert(Attributes v)
            {
                Varyings o; float3 root = TransformObjectToWorld(float3(0, 0, 0)), tall = TransformObjectToWorldDir(float3(0, 1, 0), false); float size = length(tall);
                float3 to = _WorldSpaceCameraPos - root; float far = length(to); float3 side = normalize(cross(float3(0, 1, 0), to));
                float up = v.uv.y; float3 p = root + float3(0, up * size, 0) + side * (v.uv.x - 0.5) * size * _Wide * (0.28 + 0.4 * up);
                p.xz += _Breeze.xy * (0.12 + _Breeze.z) * Gust(root.xz) * up * up * size * 1.1;
                o.positionCS = TransformWorldToHClip(p); o.uv = v.uv;
                o.own = float3(BreezeHash(root.xz), saturate((_Far - far) / (_Far * 0.35)) * saturate(far - 0.6), ComputeFogFactor(o.positionCS.z));
                o.light = saturate(GetMainLight().color * 0.45 + SampleSH(float3(0, 1, 0)) * 0.9);
                return o;
            }
            half4 Frag(Varyings i) : SV_Target
            {
                float t = _Time.y * 0.42 * _Pace + i.own.x * 30; float2 p = float2(i.uv.x * 2.6, i.uv.y * 2.4 - t);
                float bend = BreezeNoise(float2(i.uv.y * 2.2 - t * 0.8, i.own.x * 50)) - 0.5;
                p.x += bend * 1.5 * i.uv.y;
                float wisp = BreezeNoise(p + i.own.x * 70) * 0.65 + BreezeNoise(p * 2.3 + 17) * 0.35;
                float across = 1 - abs(i.uv.x * 2 - 1 + bend * 0.5 * i.uv.y);
                half a = smoothstep(0.38, 0.78, wisp) * smoothstep(0, 0.75, across) * smoothstep(0, 0.12, i.uv.y) * pow(saturate(1 - i.uv.y), 1.2);
                return half4(MixFog(_Colour.rgb * i.light, i.own.z), a * _Colour.a * i.own.y * 1.6);
            }
            ENDHLSL
        }
    }
}
