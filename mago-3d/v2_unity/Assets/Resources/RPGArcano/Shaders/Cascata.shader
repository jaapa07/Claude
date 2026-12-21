// RPG Arcano — filetes de água da fonte e da cachoeira: textura rolando ao longo do comprimento.
Shader "RPGArcano/Cascata"
{
    Properties
    {
        _Textura ("Textura", 2D) = "white" {}
        _Cor ("Cor", Color) = (0.75, 0.92, 1, 1)
        _Velocidade ("Velocidade", Float) = 1.2
    }
    SubShader
    {
        Tags { "RenderType" = "Transparent" "Queue" = "Transparent" "RenderPipeline" = "UniversalPipeline" }
        Pass
        {
            Tags { "LightMode" = "UniversalForward" }
            Blend SrcAlpha OneMinusSrcAlpha
            ZWrite Off
            Cull Off
            HLSLPROGRAM
            #pragma vertex vert
            #pragma fragment frag
            #pragma multi_compile_fog
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
            CBUFFER_START(UnityPerMaterial)
                float4 _Textura_ST; float4 _Cor; float _Velocidade;
            CBUFFER_END
            TEXTURE2D(_Textura); SAMPLER(sampler_Textura);
            struct Entrada { float4 posOS : POSITION; float2 uv : TEXCOORD0; };
            struct Saida { float4 posCS : SV_POSITION; float2 uv : TEXCOORD0; float neblina : TEXCOORD1; };
            Saida vert(Entrada e)
            {
                Saida s;
                s.posCS = TransformObjectToHClip(e.posOS.xyz);
                s.uv = e.uv;
                s.neblina = ComputeFogFactor(s.posCS.z);
                return s;
            }
            half4 frag(Saida s) : SV_Target
            {
                // V do Unity é invertido em relação ao glTF: o sentido do rolamento também
                float4 t = SAMPLE_TEXTURE2D(_Textura, sampler_Textura, s.uv + float2(0, _Time.y * _Velocidade));
                float3 c = _Cor.rgb * (0.85 + t.rgb * 0.5);
                return half4(MixFog(c, s.neblina), saturate(t.a * _Cor.a * 0.9 + 0.15));
            }
            ENDHLSL
        }
    }
}
