// RPG Arcano — sprites de magia do kit: billboard sempre de frente para a câmera, com giro e opacidade.
// A escala vem do Transform (uniforme).
Shader "RPGArcano/Sprite"
{
    Properties
    {
        _Textura ("Textura", 2D) = "white" {}
        _Tint ("Tinta", Color) = (1,1,1,1)
        _Opacidade ("Opacidade", Range(0,1)) = 1
        _Giro ("Giro (rad)", Float) = 0
        _Brilho ("Brilho", Float) = 1.5
    }
    SubShader
    {
        Tags { "RenderType" = "Transparent" "Queue" = "Transparent+10" "RenderPipeline" = "UniversalPipeline" }
        Pass
        {
            Tags { "LightMode" = "UniversalForward" }
            Blend SrcAlpha One
            ZWrite Off
            Cull Off
            HLSLPROGRAM
            #pragma vertex vert
            #pragma fragment frag
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
            CBUFFER_START(UnityPerMaterial)
                float4 _Textura_ST; float4 _Tint; float _Opacidade; float _Giro; float _Brilho;
            CBUFFER_END
            TEXTURE2D(_Textura); SAMPLER(sampler_Textura);
            struct Entrada { float4 posOS : POSITION; float2 uv : TEXCOORD0; };
            struct Saida { float4 posCS : SV_POSITION; float2 uv : TEXCOORD0; };
            Saida vert(Entrada e)
            {
                Saida s;
                float4x4 m = GetObjectToWorldMatrix();
                float3 centro = float3(m._m03, m._m13, m._m23);
                float esc = length(float3(m._m00, m._m10, m._m20));
                float c = cos(_Giro), sn = sin(_Giro);
                float2 q = float2(c * e.posOS.x - sn * e.posOS.y, sn * e.posOS.x + c * e.posOS.y) * esc;
                float3 direita = UNITY_MATRIX_V[0].xyz;
                float3 cima = UNITY_MATRIX_V[1].xyz;
                s.posCS = TransformWorldToHClip(centro + direita * q.x + cima * q.y);
                s.uv = e.uv;
                return s;
            }
            half4 frag(Saida s) : SV_Target
            {
                float4 t = SAMPLE_TEXTURE2D(_Textura, sampler_Textura, s.uv);
                return half4(t.rgb * _Tint.rgb * _Brilho, t.a * _Opacidade);
            }
            ENDHLSL
        }
    }
}
