using System;
using System.IO;
using System.Linq;
using UnityEditor;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.Universal;

namespace RPGArcano.Editor
{
    /// <summary>Configura o projeto para o RPG Arcano na primeira abertura (e pelo menu RPG Arcano → Configurar projeto):
    /// cria/ajusta o asset do URP (sombras 4096 suaves em 4 cascatas, HDR, MSAA 4×, textura de profundidade),
    /// adiciona o SSAO ao renderer, usa espaço de cor linear, liga o Input Manager clássico e cria a cena do jogo.</summary>
    [InitializeOnLoad]
    public static class ConfigurarProjeto
    {
        const string PASTA = "Assets/RPGArcano/Configuracao";
        const string CENA = "Assets/RPGArcano/RPG_Arcano.unity";
        const string CHAVE = "RPGArcano_configurado_v1";

        static ConfigurarProjeto()
        {
            EditorApplication.delayCall += () =>
            {
                if (EditorPrefs.GetBool(CHAVE + "_" + Application.dataPath.GetHashCode())) return;
                Configurar(false);
            };
        }

        [MenuItem("RPG Arcano/Configurar projeto")]
        public static void ConfigurarMenu() => Configurar(true);

        [MenuItem("RPG Arcano/Abrir cena do jogo")]
        public static void AbrirCena()
        {
            if (!File.Exists(CENA)) CriarCena();
            UnityEditor.SceneManagement.EditorSceneManager.OpenScene(CENA);
        }

        static void Configurar(bool avisar)
        {
            var log = new System.Text.StringBuilder();
            // ---- espaço de cor linear (as cores e luzes foram ajustadas em linear)
            if (PlayerSettings.colorSpace != ColorSpace.Linear)
            {
                PlayerSettings.colorSpace = ColorSpace.Linear;
                log.AppendLine("• Espaço de cor: Linear");
            }

            // ---- URP
            var urp = GraphicsSettings.defaultRenderPipeline as UniversalRenderPipelineAsset;
            if (urp == null)
            {
                Directory.CreateDirectory(PASTA);
                var dados = ScriptableObject.CreateInstance<UniversalRendererData>();
                AssetDatabase.CreateAsset(dados, PASTA + "/RPG_Renderer.asset");
                var pp = AssetDatabase.LoadAssetAtPath<PostProcessData>("Packages/com.unity.render-pipelines.universal/Runtime/Data/PostProcessData.asset");
                if (pp != null) dados.postProcessData = pp;
                urp = UniversalRenderPipelineAsset.Create(dados);
                AssetDatabase.CreateAsset(urp, PASTA + "/RPG_URP.asset");
                GraphicsSettings.defaultRenderPipeline = urp;
                for (int i = 0; i < QualitySettings.names.Length; i++)
                {
                    QualitySettings.SetQualityLevel(i, false);
                    QualitySettings.renderPipeline = urp;
                }
                QualitySettings.SetQualityLevel(QualitySettings.names.Length - 1, true);
                log.AppendLine("• Criado o URP (Assets/RPGArcano/Configuracao) e definido como pipeline do projeto");
            }
            var so = new SerializedObject(urp);
            Definir(so, "m_MainLightShadowmapResolution", 4096);
            Definir(so, "m_ShadowDistance", 95f);
            Definir(so, "m_ShadowCascadeCount", 4);
            Definir(so, "m_SoftShadowsSupported", true);
            Definir(so, "m_SupportsHDR", true);
            Definir(so, "m_MSAA", 4);
            Definir(so, "m_RequireDepthTexture", true);
            Definir(so, "m_AdditionalLightsRenderingMode", 1); // por pixel (luzes das magias)
            Definir(so, "m_AdditionalLightsPerObjectLimit", 8);
            so.ApplyModifiedPropertiesWithoutUndo();
            EditorUtility.SetDirty(urp);
            log.AppendLine("• URP: sombras 4096 suaves, 4 cascatas, 95 m, HDR, MSAA 4×");

            // ---- SSAO em todos os renderers do asset
            foreach (var r in Renderers(urp))
                if (AdicionarSSAO(r)) log.AppendLine("• SSAO adicionado a " + r.name);

            // ---- Input Manager clássico (Unity 6 começa só com o Input System novo)
            var ps = AssetDatabase.LoadAllAssetsAtPath("ProjectSettings/ProjectSettings.asset").FirstOrDefault();
            if (ps != null)
            {
                var pso = new SerializedObject(ps);
                var p = pso.FindProperty("activeInputHandler");
                if (p != null && p.intValue == 1)
                {
                    p.intValue = 2; // ambos
                    pso.ApplyModifiedPropertiesWithoutUndo();
                    log.AppendLine("• Entrada: Input Manager + Input System (reinicie o Unity quando pedir)");
                }
            }

            if (avisar && !File.Exists(CENA)) { CriarCena(); log.AppendLine("• Cena criada: " + CENA); }
            AssetDatabase.SaveAssets();
            EditorPrefs.SetBool(CHAVE + "_" + Application.dataPath.GetHashCode(), true);
            Debug.Log("RPG Arcano — projeto configurado:\n" + log);
            if (avisar) EditorUtility.DisplayDialog("RPG Arcano", "Projeto configurado.\n\n" + log + "\nAbra a cena RPG_Arcano e aperte Play.", "OK");
        }

        static void Definir(SerializedObject so, string campo, object valor)
        {
            var p = so.FindProperty(campo);
            if (p == null) return;
            switch (valor)
            {
                case int i: p.intValue = i; break;
                case float f: p.floatValue = f; break;
                case bool b: p.boolValue = b; break;
            }
        }

        static ScriptableRendererData[] Renderers(UniversalRenderPipelineAsset urp)
        {
            var so = new SerializedObject(urp);
            var lista = so.FindProperty("m_RendererDataList");
            if (lista == null) return Array.Empty<ScriptableRendererData>();
            var r = new ScriptableRendererData[lista.arraySize];
            for (int i = 0; i < r.Length; i++) r[i] = lista.GetArrayElementAtIndex(i).objectReferenceValue as ScriptableRendererData;
            return r.Where(x => x != null).ToArray();
        }

        /// <summary>A classe do SSAO é interna no URP: cria por reflexão e registra como sub-asset do renderer.</summary>
        static bool AdicionarSSAO(ScriptableRendererData dados)
        {
            if (dados.rendererFeatures.Any(f => f != null && f.GetType().Name == "ScreenSpaceAmbientOcclusion")) return false;
            var tipo = typeof(UniversalRendererData).Assembly.GetType("UnityEngine.Rendering.Universal.ScreenSpaceAmbientOcclusion");
            if (tipo == null) { Debug.LogWarning("RPG Arcano: SSAO não encontrado nesta versão do URP; adicione pelo renderer."); return false; }
            var feature = (ScriptableRendererFeature)ScriptableObject.CreateInstance(tipo);
            feature.name = "SSAO";
            AssetDatabase.AddObjectToAsset(feature, dados);
            var so = new SerializedObject(dados);
            var lista = so.FindProperty("m_RendererFeatures");
            lista.arraySize++;
            lista.GetArrayElementAtIndex(lista.arraySize - 1).objectReferenceValue = feature;
            var mapa = so.FindProperty("m_RendererFeatureMap");
            if (mapa != null && AssetDatabase.TryGetGUIDAndLocalFileIdentifier(feature, out _, out long id))
            {
                mapa.arraySize++;
                mapa.GetArrayElementAtIndex(mapa.arraySize - 1).longValue = id;
            }
            so.ApplyModifiedPropertiesWithoutUndo();
            // intensidade/raio parecidos com os da versão web
            var fso = new SerializedObject(feature);
            Definir(fso, "m_Settings.Intensity", 1.6f);
            Definir(fso, "m_Settings.Radius", 0.6f);
            Definir(fso, "m_Settings.DirectLightingStrength", 0.35f);
            fso.ApplyModifiedPropertiesWithoutUndo();
            EditorUtility.SetDirty(dados);
            return true;
        }

        static void CriarCena()
        {
            var cena = UnityEditor.SceneManagement.EditorSceneManager.NewScene(UnityEditor.SceneManagement.NewSceneSetup.EmptyScene, UnityEditor.SceneManagement.NewSceneMode.Single);
            new GameObject("RPG Arcano").AddComponent<Jogo>();
            UnityEditor.SceneManagement.EditorSceneManager.SaveScene(cena, CENA);
            var lista = EditorBuildSettings.scenes.ToList();
            if (!lista.Any(s => s.path == CENA)) lista.Insert(0, new EditorBuildSettingsScene(CENA, true));
            EditorBuildSettings.scenes = lista.ToArray();
        }
    }
}
