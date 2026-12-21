using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.Universal;

namespace RPGArcano
{
    /// <summary>Visual do RPG Arcano no URP (mesmos valores do script de visual enviado para o Godot):
    /// sol estilizado #FFF1D6 com sombras suaves em 4 cascatas, céu em degradê, luz ambiente do céu, névoa
    /// azulada #C2DAF0, pós-processamento (bloom, ACES, contraste 1,08, saturação 1,12, vinheta leve) e SMAA.
    /// O SSAO é um "renderer feature" do URP: o script de editor (RPG Arcano → Configurar projeto) o adiciona.</summary>
    public static class Visual
    {
        public static Light Sol;
        public static Volume Volume;

        public static void Aplicar(Camera cam, Vector3 dirSolGltf)
        {
            // ---- sol: a direção exportada aponta PARA o sol, no sistema do glTF
            var paraSol = Mundo.U(dirSolGltf.x, dirSolGltf.y, dirSolGltf.z).normalized;
            var go = new GameObject("SolEstilizado");
            Sol = go.AddComponent<Light>();
            Sol.type = LightType.Directional;
            Sol.color = new Color32(0xff, 0xf1, 0xd6, 255);
            Sol.intensity = 1.25f;
            Sol.shadows = LightShadows.Soft;
            Sol.shadowStrength = 0.85f;
            Sol.shadowBias = 0.05f;
            Sol.shadowNormalBias = 0.4f;
            go.transform.rotation = Quaternion.LookRotation(-paraSol);
            RenderSettings.sun = Sol;

            // ---- céu e luz ambiente
            var ceu = new Material(Materiais.Ceu);
            ceu.SetVector("_DirSol", paraSol);
            RenderSettings.skybox = ceu;
            var sh = new SphericalHarmonicsL2();
            sh.AddAmbientLight(new Color(0.36f, 0.42f, 0.5f));
            sh.AddDirectionalLight(Vector3.up, new Color(0.34f, 0.42f, 0.55f), 0.9f);
            sh.AddDirectionalLight(Vector3.down, new Color(0.2f, 0.22f, 0.14f), 0.5f);
            RenderSettings.ambientMode = AmbientMode.Custom;
            RenderSettings.ambientProbe = sh;
            RenderSettings.reflectionIntensity = 0.5f;

            // ---- névoa (mesma cor/densidade da versão web)
            RenderSettings.fog = true;
            RenderSettings.fogMode = FogMode.ExponentialSquared;
            RenderSettings.fogColor = new Color32(0xc2, 0xda, 0xf0, 255);
            RenderSettings.fogDensity = 0.0034f;

            // ---- qualidade do URP (sombras e anti-serrilhado)
            if (GraphicsSettings.currentRenderPipeline is UniversalRenderPipelineAsset urp)
            {
                urp.shadowDistance = 95;
                urp.shadowCascadeCount = 4;
                urp.supportsHDR = true;
                urp.msaaSampleCount = 4;
            }
            else Debug.LogWarning("RPG Arcano: o projeto não está usando o URP. Use o menu RPG Arcano → Configurar projeto.");

            // ---- câmera
            cam.allowHDR = true;
            cam.clearFlags = CameraClearFlags.Skybox;
            var dados = cam.GetUniversalAdditionalCameraData();
            dados.renderPostProcessing = true;
            dados.antialiasing = AntialiasingMode.SubpixelMorphologicalAntiAliasing;
            dados.antialiasingQuality = AntialiasingQuality.High;
            dados.renderShadows = true;

            // ---- pós-processamento
            var vgo = new GameObject("AmbienteRPG");
            Volume = vgo.AddComponent<Volume>();
            Volume.isGlobal = true;
            Volume.priority = 10;
            var perfil = ScriptableObject.CreateInstance<VolumeProfile>();
            var tone = perfil.Add<Tonemapping>(true);
            tone.mode.Override(TonemappingMode.ACES);
            var cor = perfil.Add<ColorAdjustments>(true);
            cor.postExposure.Override(0.35f);
            cor.contrast.Override(8f);
            cor.saturation.Override(14f);
            var bloom = perfil.Add<Bloom>(true);
            bloom.threshold.Override(1.05f);
            bloom.intensity.Override(0.55f);
            bloom.scatter.Override(0.65f);
            bloom.highQualityFiltering.Override(true);
            var vin = perfil.Add<Vignette>(true);
            vin.intensity.Override(0.18f);
            vin.smoothness.Override(0.45f);
            var wb = perfil.Add<WhiteBalance>(true);
            wb.temperature.Override(4f);
            Volume.profile = perfil;
        }

        /// <summary>Qualidade adaptativa (tecla P mostra o painel; Q/E giram a câmera): 0 = alta, 1 = média, 2 = baixa.</summary>
        public static void Qualidade(int nivel)
        {
            if (GraphicsSettings.currentRenderPipeline is UniversalRenderPipelineAsset urp)
            {
                urp.shadowDistance = nivel == 0 ? 95 : nivel == 1 ? 70 : 45;
                urp.shadowCascadeCount = nivel == 0 ? 4 : 2;
                urp.msaaSampleCount = nivel == 0 ? 4 : nivel == 1 ? 2 : 1;
                urp.renderScale = nivel == 2 ? 0.8f : 1f;
            }
            if (Volume != null && Volume.profile.TryGet<Bloom>(out var b)) b.active = nivel < 2;
        }
    }
}
