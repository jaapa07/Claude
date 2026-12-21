// RPG Arcano — efeito sem iluminação: textura × cor × cor de vértice, mistura configurável
// (aditiva para brilhos/partículas/círculos mágicos, alfa para fumaça e marcas de queimado).
Shader "RPGArcano/Efeito"
{
    Properties
    {
        _Textura ("Textura", 2D) = "white" {}
        [HDR] _Cor ("Cor", Color) = (1,1,1,1)
        [HideInInspector] _SrcBlend ("", Float) = 5
        [HideInInspector] _DstBlend ("", Float) = 1
        [Enum(UnityEngine.Rendering.CompareFunction)] _ZTest ("ZTest", Float) = 4
    }
    SubShader
    {
        Tags { "RenderType" = "Transparent" "Queue" = "Transparent" "RenderPipeline" = "UniversalPipeline" "IgnoreProjector" = "True" }
        Pass
        {
            Tags { "LightMode" = "UniversalForward" }
            Blend [_SrcBlend] [_DstBlend]
            ZWrite Off
            ZTest [_ZTest]
            Cull Off
            HLSLPROGRAM
            #pragma vertex vert
            #pragma fragment frag
            #pragma multi_compile_instancing
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
            CBUFFER_START(UnityPerMaterial)
                float4 _Textura_ST; float4 _Cor;
            CBUFFER_END
            TEXTURE2D(_Textura); SAMPLER(sampler_Textura);
            struct Entrada { float4 posOS : POSITION; float2 uv : TEXCOORD0; float4 cor : COLOR; UNITY_VERTEX_INPUT_INSTANCE_ID };
            struct Saida { float4 posCS : SV_POSITION; float2 uv : TEXCOORD0; float4 cor : COLOR; };
            Saida vert(Entrada e)
            {
                Saida s;
                UNITY_SETUP_INSTANCE_ID(e);
                s.posCS = TransformObjectToHClip(e.posOS.xyz);
                s.uv = e.uv * _Textura_ST.xy + _Textura_ST.zw;
                s.cor = e.cor;
                return s;
            }
            half4 frag(Saida s) : SV_Target
            {
                return SAMPLE_TEXTURE2D(_Textura, sampler_Textura, s.uv) * _Cor * s.cor;
            }
            ENDHLSL
        }
    }
}
