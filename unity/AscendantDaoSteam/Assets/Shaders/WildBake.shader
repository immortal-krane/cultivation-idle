// Used by the world builder only: draws a plant model's plain colour (pass 0) or its surface directions as seen
// from the camera (pass 1), for the flat pictures WildFar draws beyond the reach of the real models.
Shader "Hidden/AscendantDao/WildBake"
{
    Properties { _Tex ("t", 2D) = "white" {} _Tint ("c", Color) = (1,1,1,1) _Cut ("cut", Float) = 0.5 }
    SubShader
    {
        Cull Off ZWrite On ZTest LEqual
        CGINCLUDE
        #include "UnityCG.cginc"
        sampler2D _Tex; float4 _Tex_ST; float4 _Tint; float _Cut; float4 _Right, _Up, _Back;
        struct A { float4 v : POSITION; float3 n : NORMAL; float2 uv : TEXCOORD0; float4 c : COLOR; };
        struct F { float4 p : SV_POSITION; float3 n : TEXCOORD0; float2 uv : TEXCOORD1; float4 c : COLOR; };
        F vert(A a) { F o; o.p = UnityObjectToClipPos(a.v); o.n = UnityObjectToWorldNormal(a.n); o.uv = a.uv * _Tex_ST.xy + _Tex_ST.zw; o.c = a.c; return o; }
        float4 Col(F i) { float4 c = tex2D(_Tex, i.uv) * _Tint; c.rgb *= i.c.rgb; clip(c.a - _Cut); return float4(c.rgb, 1); }
        ENDCG
        Pass
        {
            CGPROGRAM
            #pragma vertex vert
            #pragma fragment frag
            float4 frag(F i) : SV_Target { return Col(i); }
            ENDCG
        }
        Pass
        {
            CGPROGRAM
            #pragma vertex vert
            #pragma fragment frag
            float4 frag(F i) : SV_Target { Col(i); float3 n = normalize(i.n); if (dot(n, _Back.xyz) < 0) n = -n; return float4(float3(dot(n, _Right.xyz), dot(n, _Up.xyz), dot(n, _Back.xyz)) * 0.5 + 0.5, 1); }
            ENDCG
        }
    }
}
