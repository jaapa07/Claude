using System.Collections.Generic;
using System.IO;
using UnityEngine;
using UnityEngine.Rendering;

namespace RPGArcano
{
    /// <summary>Cria os materiais do jogo a partir dos materiais glTF: toon (4 faixas + rim + contorno) na maioria,
    /// água para "water"/"lake", cascata para "stream", toon transparente para vidros/cristais/janelas.
    /// Também carrega as texturas soltas (StreamingAssets/RPGArcano/texturas e vfx).</summary>
    public static class Materiais
    {
        public static Shader Toon, Agua, Cascata, Efeito, Sprite, Escudo, Ceu;
        static readonly Dictionary<string, Texture2D> _texturas = new Dictionary<string, Texture2D>();

        public static string Pasta => Path.Combine(Application.streamingAssetsPath, "RPGArcano");

        public static void Iniciar()
        {
            if (Toon != null) return;
            Toon = Carregar("RPGArcano/Toon");
            Agua = Carregar("RPGArcano/Agua");
            Cascata = Carregar("RPGArcano/Cascata");
            Efeito = Carregar("RPGArcano/Efeito");
            Sprite = Carregar("RPGArcano/Sprite");
            Escudo = Carregar("RPGArcano/Escudo");
            Ceu = Carregar("RPGArcano/Ceu");
        }

        static Shader Carregar(string nome)
        {
            var s = Shader.Find(nome);
            if (s == null) Debug.LogError("Shader não encontrado: " + nome + " (o projeto está usando o URP?)");
            return s;
        }

        /// <summary>Textura de StreamingAssets/RPGArcano/&lt;caminho&gt; (PNG/JPG), em cache.</summary>
        public static Texture2D Textura(string caminho, bool linear = false, bool repetir = false)
        {
            string chave = caminho + (linear ? "|L" : "");
            if (_texturas.TryGetValue(chave, out var t)) return t;
            var arq = Path.Combine(Pasta, caminho);
            t = new Texture2D(2, 2, TextureFormat.RGBA32, true, linear) { name = Path.GetFileNameWithoutExtension(caminho) };
            if (File.Exists(arq)) t.LoadImage(File.ReadAllBytes(arq), false);
            else Debug.LogWarning("Textura não encontrada: " + arq);
            t.wrapMode = repetir ? TextureWrapMode.Repeat : TextureWrapMode.Clamp;
            t.filterMode = FilterMode.Trilinear;
            t.anisoLevel = 4;
            t.Apply(true, true);
            _texturas[chave] = t;
            return t;
        }

        static readonly HashSet<string> MantemBrilho = new HashSet<string> { "glass", "darkGlass", "gold", "iron", "mago_orb", "mago_gem", "mago_magic" };

        /// <summary>Fábrica usada pelo carregador .glb.</summary>
        public static Material DeGlb(GlbMaterial g, bool corVertice, bool contorno)
        {
            Iniciar();
            if (g.nome == "water" || g.nome == "lake") return NovaAgua(g.nome == "lake");
            if (g.nome == "stream")
            {
                var c = new Material(Cascata) { name = "cascata" };
                var tex = Textura("texturas/stream.png", false, true);
                c.SetTexture("_Textura", tex);
                return c;
            }
            var m = NovoToon(g.cor, g.textura, corVertice, contorno);
            m.name = g.nome;
            m.SetVector("_Textura_ST", g.uvST);
            if (g.normal != null)
            {
                m.SetTexture("_MapaNormal", g.normal);
                m.SetFloat("_UsarNormal", 1);
                m.SetFloat("_ForcaNormal", g.forcaNormal);
            }
            var em = g.emissao;
            if (em.maxColorComponent > 0)
            {
                if (MantemBrilho.Contains(g.nome) || g.transparente) em *= 1.6f; // cristais, janelas e o orbe brilham mais (bloom)
                m.SetColor("_Emissao", em);
            }
            if (g.unlit) { m.SetFloat("_SombraMinima", 1); m.SetFloat("_ForcaRim", 0); m.SetColor("_Emissao", g.cor * 0.25f); }
            if (g.duplo) m.SetFloat("_Cull", (float)CullMode.Off);
            if (g.corte > 0) { m.SetFloat("_Corte", g.corte); m.SetFloat("_Cull", (float)CullMode.Off); }
            if (g.transparente) Transparente(m);
            if (g.metal > 0.5f) m.SetFloat("_ForcaRim", 0.55f); // metais: brilho de borda mais forte
            return m;
        }

        public static Material NovoToon(Color cor, Texture2D tex = null, bool corVertice = false, bool contorno = false)
        {
            Iniciar();
            var m = new Material(Toon);
            m.SetColor("_Cor", cor);
            if (tex != null) { m.SetTexture("_Textura", tex); m.SetFloat("_UsarTextura", 1); }
            m.SetFloat("_UsarCorVertice", corVertice ? 1 : 0);
            m.SetFloat("_Contorno", contorno ? 0.022f : 0);
            m.enableInstancing = true;
            return m;
        }

        public static void Transparente(Material m)
        {
            m.SetFloat("_SrcBlend", (float)BlendMode.SrcAlpha);
            m.SetFloat("_DstBlend", (float)BlendMode.OneMinusSrcAlpha);
            m.SetFloat("_ZWrite", 0);
            m.SetFloat("_Contorno", 0);
            m.renderQueue = (int)RenderQueue.Transparent;
            m.SetOverrideTag("RenderType", "Transparent");
            m.SetShaderPassEnabled("ShadowCaster", false);
            m.SetShaderPassEnabled("DepthOnly", false);
            m.SetShaderPassEnabled("DepthNormals", false);
        }

        public static Material NovaAgua(bool lago)
        {
            Iniciar();
            var m = new Material(Agua) { name = lago ? "lago" : "agua" };
            m.SetTexture("_Ondas", Textura("texturas/waterN.png", true, true));
            if (lago)
            {
                m.SetColor("_CorRasa", new Color(0.3f, 0.72f, 0.92f));
                m.SetColor("_CorFunda", new Color(0.08f, 0.36f, 0.62f));
                m.SetColor("_Brilho", new Color(0.02f, 0.12f, 0.25f));
                m.SetFloat("_Escala", 0.08f);
            }
            return m;
        }

        /// <summary>Material de efeito (sem luz). aditivo: brilho que soma; senão, mistura por alfa.</summary>
        public static Material NovoEfeito(Texture tex, Color cor, bool aditivo = true)
        {
            Iniciar();
            var m = new Material(Efeito);
            if (tex != null) m.SetTexture("_Textura", tex);
            m.SetColor("_Cor", cor);
            m.SetFloat("_SrcBlend", (float)BlendMode.SrcAlpha);
            m.SetFloat("_DstBlend", (float)(aditivo ? BlendMode.One : BlendMode.OneMinusSrcAlpha));
            m.enableInstancing = true;
            return m;
        }

        /// <summary>Percorre os renderers e devolve os materiais toon (para piscar/realçar).</summary>
        public static List<Material> Toons(GameObject raiz, bool unicos)
        {
            var lista = new List<Material>();
            foreach (var r in raiz.GetComponentsInChildren<Renderer>())
            {
                var ms = unicos ? r.materials : r.sharedMaterials;
                foreach (var m in ms)
                    if (m != null && m.shader == Toon && !lista.Contains(m)) lista.Add(m);
            }
            return lista;
        }
    }
}
